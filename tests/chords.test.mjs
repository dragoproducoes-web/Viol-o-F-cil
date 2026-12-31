import test from 'node:test';
import assert from 'node:assert/strict';
import { CHORDS, getChord } from '../src/chords.js';
import { STRING_OPEN_MIDI } from '../src/music.js';

test('afinação e vetores usam a ordem grave→aguda',()=>{
 assert.deepEqual(STRING_OPEN_MIDI,[40,45,50,55,59,64]);
 assert.deepEqual(getChord('E-major').frets,[0,2,2,1,0,0]);
 assert.deepEqual(getChord('E-minor').frets,[0,2,2,0,0,0]);
 assert.deepEqual(getChord('A-major').frets,[-1,0,2,2,2,0]);
 assert.deepEqual(getChord('A-minor').frets,[-1,0,2,2,1,0]);
 assert.deepEqual(getChord('C-major').frets,[-1,3,2,0,1,0]);
});
test('formas abertas familiares continuam reconhecíveis',()=>{
 const expected={'C-major':[-1,3,2,0,1,0],'D-major':[-1,-1,0,2,3,2],'D-minor':[-1,-1,0,2,3,1],'G-major':[3,2,0,0,0,3]};
 for(const [id,frets] of Object.entries(expected))assert.deepEqual(getChord(id).frets,frets,id);
 assert.equal(getChord('C-major').barre,null);assert.equal(getChord('D-major').barre,null);
});
test('pestanas convertem índices para a ordem grave→aguda',()=>{
 assert.deepEqual(getChord('C-minor').barre,{fret:3,fromString:1,toString:5,finger:1});
 assert.deepEqual(getChord('F-major').barre,{fret:1,fromString:0,toString:5,finger:1});
 assert.deepEqual(getChord('B-minor').barre,{fret:2,fromString:1,toString:5,finger:1});
 for(const c of CHORDS)if(c.barre){assert.equal(c.frets[c.barre.fromString],c.barre.fret,c.label+' start');assert.equal(c.frets[c.barre.toString],c.barre.fret,c.label+' end');}
});
test('dedos e voicings mantêm seis posições',()=>{
 for(const c of CHORDS){assert.equal(c.frets.length,6);assert.equal(c.fingers.length,6);assert.equal(c.notes.length,6);c.frets.forEach((f,i)=>{if(f===0)assert.equal(c.fingers[i],0,c.label+' open');});}
});
test('24 acordes são tríades sem notas estranhas',()=>{
 assert.equal(CHORDS.length,24);
 for(const c of CHORDS){const pcs=c.notes.filter(Number.isInteger).map(n=>n%12);const root=c.rootMidi%12,third=(root+(c.quality==='major'?4:3))%12,fifth=(root+7)%12;assert.ok(pcs.includes(root),c.label+' root');assert.ok(pcs.includes(third),c.label+' third');assert.ok(pcs.includes(fifth),c.label+' fifth');assert.ok(pcs.every(pc=>[root,third,fifth].includes(pc)),c.label+' foreign tone');}
});
test('notação textual segue Mi grave→Mi agudo',()=>{
 const expected={'C-major':'x32010','D-major':'xx0232','D-minor':'xx0231','G-major':'320003','A-major':'x02220','A-minor':'x02210','E-major':'022100','E-minor':'022000'};
 for(const [id,value] of Object.entries(expected))assert.equal(getChord(id).notation,value,id);
});
