import test from 'node:test';
import assert from 'node:assert/strict';
import { SONGS, STRING_OPEN_MIDI, mapMelodyToPositions } from '../src/music.js';
import { CHORDS, getChord } from '../src/chords.js';

test('standard tuning remains high-to-low and exposes six strings',()=>assert.deepEqual(STRING_OPEN_MIDI,[64,59,55,50,45,40]));
test('library contains at least 24 named Brazilian and international songs',()=>{
 assert.ok(SONGS.length>=24);assert.ok(SONGS.some(s=>s.region==='Brasil'));assert.ok(SONGS.some(s=>s.region==='Mundo'));
 assert.ok(SONGS.every(s=>s.notes.length>0&&s.notes.every(n=>(n.midi===null||Number.isInteger(n.midi))&&n.beats>0)));
 assert.ok(SONGS.every(s=>!('lyrics'in s)));
});
test('all songs map to one, two and three high strings inside frets 0–19',()=>{
 for(const s of SONGS)for(const count of [1,2,3]){
  const result=mapMelodyToPositions(s.notes.map(n=>n.midi),count);
  assert.equal(result.positions.length,s.notes.length,s.title);
  assert.ok(result.positions.every(p=>p===null||(p.stringIndex<count&&p.fret>=0&&p.fret<=19)),s.title);
  const source=s.notes.map(n=>n.midi);
  for(let i=1;i<source.length;i++)if(source[i]!==null&&source[i-1]!==null)
   assert.equal(result.positions[i].midi-result.positions[i-1].midi,source[i]-source[i-1]);
 }
});
test('rests remain rests and invalid string counts are rejected',()=>{
 assert.equal(mapMelodyToPositions([60,null,62],1).positions[1],null);
 assert.throws(()=>mapMelodyToPositions([60],4),/cordas/);
});
test('dictionary has exactly 24 major and minor triads',()=>{
 assert.equal(CHORDS.length,24);
 for(const root of ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']){
  for(const quality of ['major','minor']){
   const c=getChord(root+'-'+quality);assert.equal(c.frets.length,6);assert.equal(c.fingers.length,6);
   assert.ok(c.frets.every(f=>Number.isInteger(f)&&f>=-1&&f<=19));
   const pcs=c.notes.filter(n=>n!==null).map(n=>n%12);
   const rootPc=c.rootMidi%12,third=(rootPc+(quality==='major'?4:3))%12,fifth=(rootPc+7)%12;
   assert.ok(pcs.includes(rootPc),c.label+' root');assert.ok(pcs.includes(third),c.label+' third');assert.ok(pcs.includes(fifth),c.label+' fifth');
  }
 }
});
test('chord definitions expose finger and barre information',()=>{
 assert.ok(CHORDS.every(c=>c.fingers.length===6&&c.difficulty));
 assert.ok(CHORDS.some(c=>c.barre));assert.ok(CHORDS.some(c=>!c.barre));
 assert.throws(()=>getChord('H-major'),/não encontrado/);
});

test('open strings are never assigned fretting fingers and barre finger is explicit',()=>{
 for(const chord of CHORDS){
  chord.frets.forEach((f,i)=>{if(f===0)assert.equal(chord.fingers[i],0,chord.label+' open string '+i);});
  if(chord.barre)assert.equal(chord.barre.finger,1,chord.label+' barre finger');
 }
});
