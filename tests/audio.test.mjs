import test from 'node:test';
import assert from 'node:assert/strict';
import { GuitarAudio } from '../src/audio-engine.js';

class FakeParam {
  constructor(value = 0) { this.value = value; }
  setValueAtTime(value) { this.value = value; }
  exponentialRampToValueAtTime(value) { this.value = value; }
  linearRampToValueAtTime(value) { this.value = value; }
  cancelScheduledValues() {}
}

class FakeNode {
  constructor(kind) {
    this.kind = kind;
    this.connections = [];
    this.gain = new FakeParam(1);
    this.frequency = new FakeParam(440);
    this.Q = new FakeParam(1);
    this.started = false;
    this.stopped = false;
  }
  connect(node) { this.connections.push(node); return node; }
  disconnect() { this.connections = []; }
  start() { this.started = true; }
  stop() { this.stopped = true; if (this.onended) this.onended(); }
}

class FakeAudioContext {
  static instances = [];
  constructor() {
    this.state = 'suspended';
    this.currentTime = 0;
    this.sampleRate = 8000;
    this.destination = { kind: 'speakers' };
    this.nodes = [];
    this.resumeCalls = 0;
    this.mediaDestination = null;
    FakeAudioContext.instances.push(this);
  }
  createGain() { const n = new FakeNode('gain'); this.nodes.push(n); return n; }
  createBiquadFilter() { const n = new FakeNode('filter'); this.nodes.push(n); return n; }
  createOscillator() { const n = new FakeNode('oscillator'); this.nodes.push(n); return n; }
  createBuffer(_channels, length) { return { getChannelData: () => new Float32Array(length) }; }
  createBufferSource() { const n = new FakeNode('buffer-source'); this.nodes.push(n); return n; }
  createMediaStreamDestination() {
    this.mediaDestination = new FakeNode('media-stream-destination');
    this.mediaDestination.stream = { id: 'ios-stream' };
    this.nodes.push(this.mediaDestination);
    return this.mediaDestination;
  }
  resume() { this.resumeCalls++; this.state = 'running'; return Promise.resolve(); }
  close() { this.state = 'closed'; return Promise.resolve(); }
}

function fakeAudioElement() {
  return {
    paused: true, playCalls: 0, attributes: {}, srcObject: null, muted: true, volume: 0,
    play() { this.playCalls++; this.paused = false; return Promise.resolve(); },
    setAttribute(name, value) { this.attributes[name] = value; }
  };
}

test('iOS unlock routes master audio to an inline HTMLAudioElement stream', async () => {
  FakeAudioContext.instances = [];
  const element = fakeAudioElement();
  const audio = new GuitarAudio({ AudioContextClass: FakeAudioContext, audioElement: element, isIOS: true });
  const unlockPromise = audio.unlock();
  assert.equal(element.playCalls, 1, 'HTMLAudioElement.play must be called synchronously in the gesture path');
  await unlockPromise;
  const context = FakeAudioContext.instances[0];
  const master = context.nodes.find(n => n.kind === 'gain');
  assert.equal(master.connections[0], context.mediaDestination);
  assert.notEqual(master.connections[0], context.destination);
  assert.equal(element.srcObject, context.mediaDestination.stream);
  assert.equal(element.attributes.playsinline, '');
  assert.equal(element.playsInline, true);
  assert.equal(element.muted, false);
  assert.equal(element.volume, 1);
  assert.equal(context.state, 'running');
});

test('repeated unlock reuses one AudioContext', async () => {
  FakeAudioContext.instances = [];
  const element = fakeAudioElement();
  const audio = new GuitarAudio({ AudioContextClass: FakeAudioContext, audioElement: element, isIOS: true });
  await audio.unlock();
  await audio.unlock();
  assert.equal(FakeAudioContext.instances.length, 1);
});

test('desktop unlock connects directly to the audio destination', async () => {
  FakeAudioContext.instances = [];
  const element = fakeAudioElement();
  const audio = new GuitarAudio({ AudioContextClass: FakeAudioContext, audioElement: element, isIOS: false });
  await audio.unlock();
  const context = FakeAudioContext.instances[0];
  const master = context.nodes.find(n => n.kind === 'gain');
  assert.equal(master.connections[0], context.destination);
  assert.equal(context.mediaDestination, null);
  assert.equal(element.playCalls, 0);
});

test('playNote creates sound sources only after audio is unlocked', async () => {
  FakeAudioContext.instances = [];
  const audio = new GuitarAudio({ AudioContextClass: FakeAudioContext, isIOS: false });
  await audio.unlock();
  audio.playNote(67, 0.4, 0.65);
  const context = FakeAudioContext.instances[0];
  assert.ok(context.nodes.some(n => n.kind === 'oscillator' && n.started));
  audio.stopAll();
});