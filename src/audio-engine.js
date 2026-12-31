export function midiToFrequency(midi) {
  if (!Number.isInteger(midi) || midi < 0 || midi > 127) throw new TypeError('Nota MIDI inválida.');
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function detectIOS() {
  if (typeof navigator === 'undefined') return false;
  const userAgent = navigator.userAgent || '';
  const isAppleMobile = /iPhone|iPad|iPod/i.test(userAgent);
  const isTouchMac = navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1;
  return isAppleMobile || isTouchMac;
}

export class GuitarAudio {
  constructor({ AudioContextClass, audioElement, isIOS } = {}) {
    this.AudioContextClass = AudioContextClass || globalThis.AudioContext || globalThis.webkitAudioContext;
    this.audioElement = audioElement || (typeof document !== 'undefined' ? document.getElementById('ios-audio') : null);
    this.isIOS = typeof isIOS === 'boolean' ? isIOS : detectIOS();
    this.context = null;
    this.master = null;
    this.mediaDestination = null;
    this.route = 'not-started';
    this.activeSources = new Set();
    this.noiseBuffers = new Map();
    this.error = '';
    this.unlocked = false;
  }

  ensureGraph() {
    if (this.context) return;
    if (!this.AudioContextClass) throw new Error('Este navegador não oferece suporte ao áudio Web Audio.');
    const context = new this.AudioContextClass({ latencyHint: 'interactive' });
    const master = context.createGain();
    master.gain.value = 0.62;

    if (this.isIOS && this.audioElement && typeof context.createMediaStreamDestination === 'function') {
      this.mediaDestination = context.createMediaStreamDestination();
      master.connect(this.mediaDestination);
      this.audioElement.srcObject = this.mediaDestination.stream;
      this.audioElement.playsInline = true;
      this.audioElement.muted = false;
      this.audioElement.volume = 1;
      this.audioElement.setAttribute?.('playsinline', '');
      this.audioElement.setAttribute?.('aria-hidden', 'true');
      this.route = 'ios-html-audio-stream';
    } else {
      master.connect(context.destination);
      this.route = this.isIOS ? 'ios-direct-fallback' : 'web-audio-destination';
    }
    this.context = context;
    this.master = master;
    context.addEventListener?.('statechange', () => {
      if (context.state !== 'running') this.unlocked = false;
    });
  }

  unlock() {
    try { this.ensureGraph(); }
    catch (error) {
      this.error = error?.message || 'Não foi possível iniciar o áudio.';
      return Promise.reject(error);
    }
    // Both calls happen synchronously while the click/touch gesture is active.
    let mediaPromise = Promise.resolve();
    if (this.route === 'ios-html-audio-stream' && this.audioElement && this.audioElement.paused) {
      try { mediaPromise = Promise.resolve(this.audioElement.play()); }
      catch (error) { mediaPromise = Promise.reject(error); }
    }
    let resumePromise = Promise.resolve();
    if (this.context.state !== 'running') {
      try { resumePromise = Promise.resolve(this.context.resume()); }
      catch (error) { resumePromise = Promise.reject(error); }
    }
    return Promise.all([mediaPromise, resumePromise]).then(() => {
      if (this.context.state !== 'running') throw new Error('O áudio ainda não foi liberado. Toque novamente em Ativar som.');
      this.unlocked = true;
      this.error = '';
      return this.getState();
    }).catch(error => {
      this.unlocked = false;
      this.error = error?.message || 'O iPhone bloqueou o áudio. Toque novamente para ativar.';
      throw error;
    });
  }

  playNote(midi, durationSeconds = 0.65, velocity = 0.7) {
    if (!this.context || this.context.state !== 'running' || !this.master) {
      throw new Error('O som ainda não está ativo. Toque em uma nota para ativá-lo.');
    }
    if (!Number.isInteger(midi) || midi < 0 || midi > 127) throw new TypeError('Nota MIDI inválida.');
    const duration = Math.max(0.12, Math.min(2.5, Number(durationSeconds) || 0.65));
    const level = Math.max(0.08, Math.min(1, Number(velocity) || 0.7));
    const context = this.context;
    const startAt = context.currentTime;
    const frequency = midiToFrequency(midi);
    const filter = context.createBiquadFilter();
    const voiceGain = context.createGain();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(8500, frequency * 6.5), startAt);
    filter.Q.value = 0.75;
    voiceGain.gain.setValueAtTime(0.0001, startAt);
    voiceGain.gain.exponentialRampToValueAtTime(0.20 * level, startAt + 0.009);
    voiceGain.gain.exponentialRampToValueAtTime(0.11 * level, startAt + 0.085);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    filter.connect(voiceGain);
    voiceGain.connect(this.master);

    const oscillator = context.createOscillator();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(frequency, startAt);
    oscillator.connect(filter);
    this.trackSource(oscillator, () => {
      try { filter.disconnect(); } catch { /* Voice already disconnected. */ }
      try { voiceGain.disconnect(); } catch { /* Voice already disconnected. */ }
    });
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.015);

    const overtone = context.createOscillator();
    const overtoneGain = context.createGain();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(frequency * 2, startAt);
    overtoneGain.gain.setValueAtTime(0.0001, startAt);
    overtoneGain.gain.exponentialRampToValueAtTime(0.035 * level, startAt + 0.01);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startAt + Math.min(0.42, duration));
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    this.trackSource(overtone, () => {
      try { overtoneGain.disconnect(); } catch { /* Overtone already disconnected. */ }
    });
    overtone.start(startAt);
    overtone.stop(startAt + Math.min(0.44, duration + 0.015));

    // A fixed, MIDI-seeded pick transient keeps repeated notes timbrally identical.
    const noiseKey = context.sampleRate + ':' + midi;
    let noiseBuffer = this.noiseBuffers.get(noiseKey);
    if (!noiseBuffer) {
      const noiseLength = Math.max(32, Math.floor(context.sampleRate * 0.035));
      noiseBuffer = context.createBuffer(1, noiseLength, context.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      let seed = ((midi + 1) * 0x45d9f3b) >>> 0;
      for (let index = 0; index < noiseLength; index++) {
        seed ^= seed << 13;
        seed ^= seed >>> 17;
        seed ^= seed << 5;
        const sample = ((seed >>> 0) / 0xffffffff) * 2 - 1;
        noiseData[index] = sample * (1 - index / noiseLength);
      }
      this.noiseBuffers.set(noiseKey, noiseBuffer);
    }
    const noise = context.createBufferSource();
    const noiseGain = context.createGain();
    noise.buffer = noiseBuffer;
    noiseGain.gain.setValueAtTime(0.075 * level, startAt);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.035);
    noise.connect(noiseGain);
    noiseGain.connect(filter);
    this.trackSource(noise, () => {
      try { noiseGain.disconnect(); } catch { /* Pluck noise already disconnected. */ }
    });
    noise.start(startAt);
    noise.stop(startAt + 0.04);
    return { midi, frequency, duration };
  }

  trackSource(source, cleanup = () => {}) {
    this.activeSources.add(source);
    const onEnded = () => {
      this.activeSources.delete(source);
      try { source.disconnect(); } catch { /* Source already disconnected. */ }
      cleanup();
    };
    source.addEventListener?.('ended', onEnded, { once: true });
    if (!source.addEventListener) source.onended = onEnded;
  }

  stopAll() {
    for (const source of this.activeSources) {
      try { source.stop(); } catch { /* Source already ended. */ }
    }
    this.activeSources.clear();
  }

  getState() {
    return { contextState: this.context?.state || 'not-created', route: this.route, unlocked: this.unlocked, error: this.error };
  }

  async destroy() {
    this.stopAll();
    try { this.master?.disconnect(); } catch { /* Already disconnected. */ }
    try { this.mediaDestination?.disconnect?.(); } catch { /* Already disconnected. */ }
    if (this.audioElement && this.route === 'ios-html-audio-stream') {
      try { this.audioElement.pause(); } catch { /* Ignore teardown-only media errors. */ }
      this.audioElement.srcObject = null;
    }
    const context = this.context;
    this.context = null;
    this.master = null;
    this.mediaDestination = null;
    this.noiseBuffers.clear();
    this.unlocked = false;
    this.route = 'not-started';
    if (context && context.state !== 'closed') await context.close();
  }
}
