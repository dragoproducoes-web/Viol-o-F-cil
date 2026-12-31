import test from 'node:test';
import assert from 'node:assert/strict';
import { GuitarAudio, midiToFrequency } from '../src/audio-engine.js';

class FakeParam {
  constructor(value=0) { this.value=value; }
  setValueAtTime(value) { this.value=value; }
  exponentialRampToValueAtTime(value) { this.value=value; }
  linearRampToValueAtTime(value) { this.value=value; }
  cancelScheduledValues() {}
}
class FakeNode {
  constructor(kind) { this.kind=kind;this.connections=[];this.gain=new FakeParam(1);this.frequency=new FakeParam(440);this.Q=new FakeParam(1);this.started=false;this.stopped=false; }
  connect(node) { this.connections.push(node);return node; }
  disconnect() { this.connections=[]; }
  start() { this.started=true; }
  stop() { this.stopped=true;if(this.onended)this.onended(); }
}
class FakeAudioContext {
  static instances=[];
  constructor() { this.state='suspended';this.currentTime=0;this.sampleRate=8000;this.destination={kind:'speakers'};this.nodes=[];this.resumeCalls=0;this.mediaDestination=null;FakeAudioContext.instances.push(this); }
  createGain() { const node=new FakeNode('gain');this.nodes.push(node);return node; }
  createBiquadFilter() { const node=new FakeNode('filter');this.nodes.push(node);return node; }
  createOscillator() { const node=new FakeNode('oscillator');this.nodes.push(node);return node; }
  createBuffer(_channels,length) { const data=new Float32Array(length);return {getChannelData:()=>data}; }
  createBufferSource() { const node=new FakeNode('buffer-source');this.nodes.push(node);return node; }
  createMediaStreamDestination() { this.mediaDestination=new FakeNode('media-stream-destination');this.mediaDestination.stream={id:'ios-stream'};this.nodes.push(this.mediaDestination);return this.mediaDestination; }
  resume() { this.resumeCalls++;this.state='running';return Promise.resolve(); }
  close() { this.state='closed';return Promise.resolve(); }
}
function fakeAudioElement() {
  return {paused:true,playCalls:0,attributes:{},srcObject:null,muted:true,volume:0,
    play() { this.playCalls++;this.paused=false;return Promise.resolve(); },
    setAttribute(name,value) { this.attributes[name]=value; }};
}
test('iOS unlock routes master audio to an inline HTMLAudioElement stream',async()=>{
  FakeAudioContext.instances=[];
  const element=fakeAudioElement();
  const audio=new GuitarAudio({AudioContextClass:FakeAudioContext,audioElement:element,isIOS:true});
  const promise=audio.unlock();
  assert.equal(element.playCalls,1,'HTMLAudioElement.play must run in the gesture path');
  await promise;
  const context=FakeAudioContext.instances[0];
  const master=context.nodes.find(node=>node.kind==='gain');
  assert.equal(master.connections[0],context.mediaDestination);
  assert.notEqual(master.connections[0],context.destination);
  assert.equal(element.srcObject,context.mediaDestination.stream);
  assert.equal(element.attributes.playsinline,'');
  assert.equal(element.playsInline,true);
  assert.equal(element.muted,false);
  assert.equal(element.volume,1);
  assert.equal(context.state,'running');
});
test('repeated unlock reuses one AudioContext',async()=>{
  FakeAudioContext.instances=[];
  const element=fakeAudioElement();
  const audio=new GuitarAudio({AudioContextClass:FakeAudioContext,audioElement:element,isIOS:true});
  await audio.unlock();await audio.unlock();
  assert.equal(FakeAudioContext.instances.length,1);
});
test('desktop unlock connects directly to audio destination',async()=>{
  FakeAudioContext.instances=[];
  const element=fakeAudioElement();
  const audio=new GuitarAudio({AudioContextClass:FakeAudioContext,audioElement:element,isIOS:false});
  await audio.unlock();
  const context=FakeAudioContext.instances[0];
  const master=context.nodes.find(node=>node.kind==='gain');
  assert.equal(master.connections[0],context.destination);
  assert.equal(context.mediaDestination,null);
  assert.equal(element.playCalls,0);
});
test('playNote creates sound sources only after audio is unlocked',async()=>{
  FakeAudioContext.instances=[];
  const audio=new GuitarAudio({AudioContextClass:FakeAudioContext,isIOS:false});
  await audio.unlock();audio.playNote(67,.4,.65);
  assert.ok(FakeAudioContext.instances[0].nodes.some(node=>node.kind==='oscillator'&&node.started));
  audio.stopAll();
  assert.equal(audio.activeSources.size, 0, 'stopAll must release active Web Audio sources');
});
test('iOS play rejection is exposed and a later gesture can retry',async()=>{
  FakeAudioContext.instances=[];
  const element=fakeAudioElement();
  let reject=true;
  element.play=()=>{element.playCalls++;if(reject)return Promise.reject(new Error('NotAllowedError'));element.paused=false;return Promise.resolve();};
  const audio=new GuitarAudio({AudioContextClass:FakeAudioContext,audioElement:element,isIOS:true});
  await assert.rejects(audio.unlock(),/NotAllowedError/);
  assert.match(audio.getState().error,/NotAllowedError/);
  reject=false;await audio.unlock();
  assert.equal(audio.getState().unlocked,true);
  assert.equal(element.playCalls,2);
});
test('an interrupted iOS AudioContext is resumed on a later gesture',async()=>{
  FakeAudioContext.instances=[];
  const element=fakeAudioElement();
  const audio=new GuitarAudio({AudioContextClass:FakeAudioContext,audioElement:element,isIOS:true});
  await audio.unlock();
  const context=FakeAudioContext.instances[0];
  context.state='interrupted';
  const before=context.resumeCalls;
  await audio.unlock();
  assert.equal(context.resumeCalls,before+1);
  assert.equal(context.state,'running');
});

test('the same MIDI note reuses an identical deterministic pluck transient',async()=>{
  FakeAudioContext.instances=[];
  const audio=new GuitarAudio({AudioContextClass:FakeAudioContext,isIOS:false});
  await audio.unlock();
  audio.playNote(67,.4,.65);
  audio.playNote(67,.4,.65);
  audio.playNote(69,.4,.65);
  const context=FakeAudioContext.instances[0];
  const buffers=context.nodes.filter(node=>node.kind==='buffer-source').map(node=>node.buffer);
  assert.equal(buffers.length,3);
  assert.strictEqual(buffers[0],buffers[1],'same MIDI pitch must reuse the exact same attack sample');
  assert.notStrictEqual(buffers[0],buffers[2],'different pitches may have distinct attack samples');
  assert.equal(audio.noiseBuffers.size,2,'one cached transient per pitch and sample rate');
  audio.stopAll();
});

test('MIDI 71 é sempre Si4 e produz a frequência temperada exata',()=>{
  assert.equal(midiToFrequency(71),440*Math.pow(2,(71-69)/12));
  assert.ok(Math.abs(midiToFrequency(71)-493.8833012561241)<1e-10);
  assert.throws(()=>midiToFrequency(128),/MIDI inválida/);
});
test('tocar Si4, Mi4 e Si4 novamente mantém a frequência fundamental idêntica',async()=>{
  FakeAudioContext.instances=[];
  const audio=new GuitarAudio({AudioContextClass:FakeAudioContext,isIOS:false});
  await audio.unlock();
  audio.playNote(71,.4,.65);
  audio.playNote(64,.4,.65);
  audio.playNote(71,.4,.65);
  const fundamentals=FakeAudioContext.instances[0].nodes
    .filter(node=>node.kind==='oscillator'&&node.started)
    .filter((node,index)=>index%2===0)
    .map(node=>node.frequency.value);
  assert.equal(fundamentals.length,3);
  assert.equal(fundamentals[0],493.8833012561241);
  assert.equal(fundamentals[1],329.6275569128699);
  assert.equal(fundamentals[2],493.8833012561241);
  audio.stopAll();
});
