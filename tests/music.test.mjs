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
test('todas as melodias mantêm cada MIDI original e só usam casas de 0 a 11',()=>{
 for(const song of SONGS)for(const count of [1,2,3,4,5,6]){
  let result;
  try {
   result=mapMelodyToPositions(pitches(song),count);
  } catch(error) {
   assert.match(error.message,/não cabe em .*cordas.*casas 0–11|não há combinação de .*cordas/i,song.title+' '+count);
   continue;
  }
  assert.equal(result.positions.length,song.notes.length,song.title);
  assert.equal(result.transposeSemitones,0,song.title+' must never transpose');
  assert.equal(result.selectedStringIndexes.length,count,song.title+' selected string count');
  for(let i=0;i<song.notes.length;i++){
   const source=song.notes[i].midi;
   const position=result.positions[i];
   if(source===null){assert.equal(position,null);continue;}
   assert.ok(position,song.title+' note '+i+' needs a physical position');
   assert.equal(position.midi,source,song.title+' note '+i+' MIDI must remain exact');
   assert.equal(STRING_OPEN_MIDI[position.stringIndex]+position.fret,source,song.title+' note '+i+' must match open-string MIDI + fret');
   assert.ok(result.selectedStringIndexes.includes(position.stringIndex),song.title+' note '+i+' uses a selected string');
   assert.ok(position.fret>=0&&position.fret<=11,song.title+' note '+i+' must stay below fret 12');
  }
  assert.ok(result.usedStringIndexes.every(i=>result.selectedStringIndexes.includes(i)),song.title);
  assert.ok(result.availableStringIndexes.every(i=>result.selectedStringIndexes.includes(i)),song.title);
 }
});
test('uma corda é escolhida pela afinação que realmente alcança a melodia, sem transposição',()=>{
 const result=mapMelodyToPositions([55,65],1);
 assert.deepEqual(result.selectedStringIndexes,[3]);
 assert.equal(result.transposeSemitones,0);
 assert.deepEqual(result.positions.map(position=>position.fret),[0,10]);
 assert.deepEqual(result.positions.map(position=>position.midi),[55,65]);
});
test('repetir a mesma nota depois da corda solta mantém a mesma casa, corda e MIDI',()=>{
 const melody=[71,70,71,73,71,64,71];
 const result=mapMelodyToPositions(melody,1);
 assert.deepEqual(result.positions.map(position=>position.fret),[7,6,7,9,7,0,7]);
 assert.deepEqual(result.positions.map(position=>position.midi),melody);
 const repeatedB=result.positions.filter(position=>position.midi===71);
 assert.ok(repeatedB.every(position=>position.stringIndex===repeatedB[0].stringIndex&&position.fret===7));
 assert.ok(repeatedB.every(position=>position.noteName==='B4'));
});

test('Parabéns não é deslocado uma oitava para caber em uma corda',()=>{
 const melody=pitches(getSong('birthday'));
 assert.throws(()=>mapMelodyToPositions(melody,1),/casas 0–11/i);
 const result=mapMelodyToPositions(melody,2);
 assert.equal(result.transposeSemitones,0);
 assert.deepEqual(result.positions.map(position=>position.midi),melody);
 assert.ok(result.positions.every(position=>position.fret<=11));
 assert.ok(result.selectedStringIndexes.includes(3),'the G string must be available for G3');
});
test('Terezinha conserva as notas graves/agudas publicadas e cabe em duas cordas',()=>{
 const melody=pitches(getSong('teresinha'));
 assert.throws(()=>mapMelodyToPositions(melody,1),/casas 0–11/i);
 const result=mapMelodyToPositions(melody,2);
 assert.equal(result.transposeSemitones,0);
 assert.deepEqual(result.positions.map(position=>position.midi),melody);
 assert.ok(result.positions.every(position=>position.fret<=11));
});
test('seis cordas podem receber uma nota aberta distinta cada uma',()=>{
 const openNotes=[40,45,50,55,59,64];
 const result=mapMelodyToPositions(openNotes,6);
 assert.deepEqual(result.selectedStringIndexes,[0,1,2,3,4,5]);
 assert.deepEqual(result.positions.map(position=>position.midi),openNotes);
 assert.ok(result.positions.every(position=>position.fret===0));
 assert.deepEqual(result.usedStringIndexes,[0,1,2,3,4,5]);
});
test('pausas não consomem cordas e o limite físico é 11ª casa',()=>{
 const result=mapMelodyToPositions([60,null,62,64],3);
 assert.equal(result.positions[1],null);
 assert.throws(()=>mapMelodyToPositions([60],0),/cordas/);
 assert.throws(()=>mapMelodyToPositions([60],7),/cordas/);
 assert.throws(()=>mapMelodyToPositions([60],3,0),/Casas válidas: 1 a 11/);
 assert.throws(()=>mapMelodyToPositions([60],3,12),/Casas válidas: 1 a 11/);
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

