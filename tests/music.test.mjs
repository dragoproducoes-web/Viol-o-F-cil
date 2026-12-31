import test from 'node:test';
import assert from 'node:assert/strict';
import { SONGS, STRING_OPEN_MIDI, mapMelodyToPositions, getSong } from '../src/music.js';
import { CHORDS, getChord } from '../src/chords.js';

const pitches = song => song.notes.map(note => note.midi);

test('afinação padrão está ordenada do Mi grave ao Mi agudo',()=>{
 assert.deepEqual(STRING_OPEN_MIDI,[40,45,50,55,59,64]);
});
test('o catálogo contém apenas versões com fonte consultável e tonalidade identificada',()=>{
 assert.equal(SONGS.length,12);
 assert.ok(SONGS.some(s=>s.region==='Brasil'));
 assert.ok(SONGS.some(s=>s.region==='Mundo'));
 assert.ok(SONGS.every(s=>/^https:\/\//.test(s.sourceUrl)), 'cada música precisa de URL de fonte');
 assert.ok(SONGS.every(s=>s.source && s.version && s.notes.length>0));
 assert.ok(SONGS.every(s=>s.notes.every(n=>(n.midi===null||Number.isInteger(n.midi))&&n.beats>0)));
 assert.ok(SONGS.every(s=>!('lyrics'in s)));
});
test('Brilha, Brilha segue a sequência publicada na tonalidade de Dó',()=>{
 assert.deepEqual(pitches(getSong('twinkle')),
 [60,60,67,67,69,69,67,65,65,64,64,62,62,60,
  67,67,65,65,64,64,62,67,67,65,65,64,64,62,
  60,60,67,67,69,69,67,65,65,64,64,62,62,60]);
});
test('Old MacDonald mantém a oitava correta e a sequência publicada',()=>{
 assert.deepEqual(pitches(getSong('old-macdonald')),
 [60,60,60,67,69,69,67,64,64,62,62,60,
  67,60,60,60,67,69,69,67,64,64,62,62,60]);
 assert.ok(pitches(getSong('old-macdonald')).every(n=>n>=60&&n<=69));
});
test('Parabéns usa Sol abaixo do Dó central e o Sol agudo apenas na terceira frase',()=>{
 assert.deepEqual(pitches(getSong('birthday')),
 [55,55,57,55,60,59,55,55,57,55,62,60,
  55,55,67,64,60,59,57,65,65,64,60,62,60]);
});
test('melodias brasileiras correspondem às partituras e cifras melódicas citadas',()=>{
 assert.deepEqual(pitches(getSong('marcha-soldado')),
 [67,67,64,60,60,64,67,67,67,64,62,64,
  65,65,65,62,67,67,69,67,65,64,62,60,
  67,67,64,60,60,64,67,67,67,64,62,64]);
 assert.deepEqual(pitches(getSong('ciranda')),
 [60,65,65,69,69,72,72,70,69,67,72,69,67,65,
  69,72,70,69,67,65,64,72,70,67,69,65,67,64,65]);
 assert.deepEqual(pitches(getSong('teresinha')),
 [55,59,64,64,55,59,64,59,59,72,59,57,56,57,
  57,59,74,72,59,57,72,59,59,72,59,57,55,54,52]);
});
test('Mary, Frère Jacques, Ode à Alegria, London Bridge e Jingle Bells usam sequências documentadas',()=>{
 assert.deepEqual(pitches(getSong('mary')),
 [64,62,60,62,64,64,64,62,62,62,64,67,67,64,62,60,62,64,64,64,64,62,62,64,62,60]);
 assert.deepEqual(pitches(getSong('frere-jacques')),
 [60,62,64,60,60,62,64,60,64,65,67,64,65,67,
  67,69,67,65,64,60,67,69,67,65,64,60,60,55,60,60,55,60]);
 assert.deepEqual(pitches(getSong('ode-joy')),
 [64,64,65,67,67,65,64,62,60,60,62,64,64,62,62,
  64,64,65,67,67,65,64,62,60,60,62,64,62,60,60]);
 assert.deepEqual(pitches(getSong('london-bridge')),
 [67,69,67,65,64,65,67,62,64,65,64,65,67,
  67,69,67,65,64,65,67,62,67,64,60]);
 assert.deepEqual(pitches(getSong('jingle')),
 [64,64,64,64,64,64,64,67,60,62,64,
  65,65,65,65,65,64,64,64,64,62,62,64,62,67,
  64,64,64,64,64,64,64,67,60,62,64,
  65,65,65,65,65,64,64,64,64,67,67,65,62,60]);
});
test('melodias mapeiam de 1 a 6 cordas quando o alcance físico permite',()=>{
 for(const s of SONGS)for(const count of [1,2,3,4,5,6]){
  const source=pitches(s).filter(Number.isInteger);
  const pitchRange=Math.max(...source)-Math.min(...source);
  const fretRange=STRING_OPEN_MIDI[5]+19-STRING_OPEN_MIDI[6-count];
  if(pitchRange>fretRange){
   assert.throws(()=>mapMelodyToPositions(pitches(s),count),/extensão disponível/,s.title+' '+count);
   continue;
  }
  const result=mapMelodyToPositions(pitches(s),count);
  assert.equal(result.positions.length,s.notes.length,s.title);
  assert.ok(result.positions.every(p=>p===null||(p.stringIndex>=6-count&&p.stringIndex<=5&&p.fret>=0&&p.fret<=19)),s.title+' '+count);
  assert.ok(result.usedStringIndexes.every(i=>i>=6-count&&i<=5),s.title);
  assert.ok(result.availableStringIndexes.every(i=>i>=6-count&&i<=5),s.title);
  const original=pitches(s);
  for(let i=1;i<original.length;i++)if(original[i]!==null&&original[i-1]!==null)
   assert.equal(result.positions[i].midi-result.positions[i-1].midi,original[i]-original[i-1]);
 }
});
test('Terezinha não é deformada para caber em uma corda só',()=>{
 assert.throws(()=>mapMelodyToPositions(pitches(getSong('teresinha')),1),/extensão disponível/);
 assert.doesNotThrow(()=>mapMelodyToPositions(pitches(getSong('teresinha')),2));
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

test('Parabéns shows an octave-equivalent one-string sequence with correct house numbers',()=>{
 const result=mapMelodyToPositions(pitches(getSong('birthday')),1);
 assert.equal(result.transposeSemitones,12);
 assert.deepEqual(result.positions.slice(0,6).map(position=>position.fret),[3,3,5,3,8,7]);
 assert.ok(result.positions.every(position=>position.stringIndex===5));
});
