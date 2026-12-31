import test from 'node:test';
import assert from 'node:assert/strict';
import { SONGS, STRING_OPEN_MIDI, mapMelodyToPositions } from '../src/music.js';
import { CHORDS, getChord } from '../src/chords.js';

test('afinação padrão está ordenada do Mi grave ao Mi agudo',()=>{
 assert.deepEqual(STRING_OPEN_MIDI,[40,45,50,55,59,64]);
});
test('biblioteca contém melodias brasileiras e internacionais sem letras',()=>{
 assert.ok(SONGS.length>=24);assert.ok(SONGS.some(s=>s.region==='Brasil'));assert.ok(SONGS.some(s=>s.region==='Mundo'));
 assert.ok(SONGS.every(s=>s.notes.length>0&&s.notes.every(n=>(n.midi===null||Number.isInteger(n.midi))&&n.beats>0)));
 assert.ok(SONGS.every(s=>!('lyrics'in s)));
});
test('todas as melodias cabem em 1 a 6 cordas dentro da seleção',()=>{
 for(const s of SONGS)for(const count of [1,2,3,4,5,6]){
  const result=mapMelodyToPositions(s.notes.map(n=>n.midi),count);
  assert.equal(result.positions.length,s.notes.length,s.title);
  assert.ok(result.positions.every(p=>p===null||(p.stringIndex>=6-count&&p.stringIndex<=5&&p.fret>=0&&p.fret<=19)),s.title+' '+count);
  assert.ok(result.usedStringIndexes.every(i=>i>=6-count&&i<=5),s.title);
  assert.ok(result.availableStringIndexes.every(i=>i>=6-count&&i<=5),s.title);
  const source=s.notes.map(n=>n.midi);
  for(let i=1;i<source.length;i++)if(source[i]!==null&&source[i-1]!==null)
   assert.equal(result.positions[i].midi-result.positions[i-1].midi,source[i]-source[i-1]);
 }
});
test('arpejo distribui melodia ampla pelas seis cordas alcançáveis',()=>{
 const result=mapMelodyToPositions([52,57,62,67,72,77],6);
 assert.deepEqual(result.availableStringIndexes,[0,1,2,3,4,5]);
 assert.deepEqual(result.usedStringIndexes,[0,1,2,3,4,5]);
 assert.equal(new Set(result.positions.map(p=>p.stringIndex)).size,6);
});
test('pausas não consomem cordas e limites de seleção são respeitados',()=>{
 const result=mapMelodyToPositions([60,null,62,64],3);
 assert.equal(result.positions[1],null);
 assert.throws(()=>mapMelodyToPositions([60],0),/cordas/);
 assert.throws(()=>mapMelodyToPositions([60],7),/cordas/);
 assert.throws(()=>mapMelodyToPositions([60],3,0),/Casas/);
});
test('24 acordes permanecem tríades corretas e os vetores seguem a ordem física',()=>{
 assert.equal(CHORDS.length,24);
 for(const c of CHORDS){
  const pcs=c.notes.filter(Number.isInteger).map(n=>n%12);
  const root=c.rootMidi%12,third=(root+(c.quality==='major'?4:3))%12,fifth=(root+7)%12;
  assert.ok(pcs.includes(root),c.label+' root');assert.ok(pcs.includes(third),c.label+' third');assert.ok(pcs.includes(fifth),c.label+' fifth');
  assert.ok(pcs.every(pc=>[root,third,fifth].includes(pc)),c.label+' foreign pitch');
  c.frets.forEach((f,i)=>{if(f===0)assert.equal(c.fingers[i],0,c.label+' open');});
  if(c.barre)assert.equal(c.barre.finger,1);
 }
 assert.deepEqual(getChord('C-major').frets,[-1,3,2,0,1,0]);
 assert.deepEqual(getChord('F-major').frets,[1,3,3,2,1,1]);
 assert.deepEqual(getChord('C-minor').barre,{fret:3,fromString:1,toString:5,finger:1});
});
