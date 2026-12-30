import { noteName } from './music.js';
const ROOTS = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const ROOT_MIDI = [60,61,62,63,64,65,66,67,68,69,70,71];
const E_MAJOR=[0,0,1,2,2,0], E_MINOR=[0,0,0,2,2,0];
const A_MAJOR=[0,2,2,2,0,-1], A_MINOR=[0,1,2,2,0,-1];
function shape(root,quality,form) {
 const base=ROOTS.indexOf(root), rootOffset=(base-(form==='E'?4:9)+12)%12;
 const template=form==='E'?(quality==='major'?E_MAJOR:E_MINOR):(quality==='major'?A_MAJOR:A_MINOR);
 const frets=template.map(f=>f<0?-1:f+rootOffset);
 const fingers=template.map((f,i)=>f<0||f===0&&rootOffset===0?0:(f===0?1:(form==='E'?[0,0,1,3,2,0][i]:[0,1,2,3,0,0][i])));
 const barre=rootOffset>0?{fret:rootOffset,fromString:0,toString:form==='E'?5:4,finger:1}:null;
 const notes=frets.map((f,i)=>f<0?null:([64,59,55,50,45,40][i]+f));
 return {frets,fingers,barre,notes};
}
export const CHORDS=Object.freeze(ROOTS.flatMap((root,i)=>['major','minor'].map(quality=>{
 const form=i<6?'E':'A',s=shape(root,quality,form);
 return Object.freeze({id:root+'-'+quality,root,quality,label:root+(quality==='major'?'':'m'),name:root+(quality==='major'?' maior':' menor'),
  rootMidi:ROOT_MIDI[i],notes:Object.freeze(s.notes),frets:Object.freeze(s.frets),fingers:Object.freeze(s.fingers),barre:s.barre,
  difficulty:s.barre?'Intermediário':'Iniciante',description:s.barre?'Forma móvel com pestana.':'Forma aberta ou móvel; pressione apenas as cordas indicadas.',
  sourceForm:form,strings:6});
})));
export function getChord(id){const chord=CHORDS.find(c=>c.id===id);if(!chord)throw new RangeError('Acorde não encontrado');return chord;}
