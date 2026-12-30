export const STRING_OPEN_MIDI = Object.freeze([64, 59, 55, 50, 45, 40]);
const NOTE_NAMES = Object.freeze(['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']);
export function noteName(midi) {
  if (!Number.isInteger(midi) || midi < 0) throw new TypeError('Nota MIDI inválida');
  return NOTE_NAMES[midi % 12] + (Math.floor(midi / 12) - 1);
}
const song = (id,title,region,level,description,notes,source) => Object.freeze({
  id,title,region,level,description,source,
  notes:Object.freeze(notes.map(n => n === null ? Object.freeze({midi:null,beats:1}) :
    Object.freeze(Array.isArray(n) ? {midi:n[0],beats:n[1] ?? 1} : {midi:n,beats:1})))
});
export const SONGS = Object.freeze([
 song('twinkle','Brilha, Brilha Estrelinha','Mundo','Começando','Uma melodia que sobe e desce como pequenas estrelas.',
 [67,67,74,74,76,76,[74,2],72,72,71,71,69,69,[67,2],74,74,72,72,71,71,[69,2],74,74,72,72,71,71,[69,2]],'Melodia tradicional de domínio público.'),
 song('birthday','Parabéns pra você','Mundo','Começando','A melodia de aniversário, sem letra.',
 [[67,.75],[67,.25],69,67,72,[71,2],[67,.75],[67,.25],69,67,74,[72,2],[67,.75],[67,.25],79,76,72,71,[69,2],[77,.75],[77,.25],76,72,74,[72,2]],'Good Morning to All (1893), domínio público.'),
 song('old-macdonald','Old MacDonald','Mundo','Começando','Tema infantil com notas repetidas.',
 [67,67,67,62,64,64,[62,2],59,59,57,57,55,55,62,67,67,67,67,62,64,64,[62,2]],'Canção infantil tradicional.'),
 song('ciranda','Ciranda, Cirandinha','Brasil','Começando','Cantiga de roda brasileira.',
 [71,67,65,62,64,60,62,59,[60,2],null,67,60,[60,2],71,67,65,62,64,60,62,59,[60,2],67,60,[60,2]],'Cantiga folclórica brasileira de transmissão oral.'),
 song('teresinha','Terezinha de Jesus','Brasil','Praticando','Cantiga tradicional brasileira.',
 [55,59,64,64,55,59,64,59,59,60,59,57,56,57,57,59,62,60,59,57,60,59,59,60,59,57,55,54,[52,2]],'Cantiga folclórica brasileira.'),
 song('peixe-vivo','Peixe Vivo','Brasil','Praticando','Cantiga mineira de melodia marcante.',
 [64,64,64,67,69,71,[72,2],64,67,67,65,65,69,69,67,64,[67,2],64,65,62,65,65,[64,2],64,62,[60,2]],'Cantiga folclórica brasileira.'),
 song('mary','Mary Had a Little Lamb','Mundo','Começando','Notas vizinhas para treinar a mão.',
 [64,62,60,62,64,64,[64,2],62,62,[62,2],64,67,[67,2],64,62,60,62,64,64,64,64,62,62,64,62,[60,2]],'Canção tradicional publicada no século XIX.'),
 song('frere-jacques','Frère Jacques','Mundo','Começando','Frases que se repetem.',
 [60,62,64,60,60,62,64,60,64,65,[67,2],64,65,[67,2],67,69,67,65,64,60,67,69,67,65,64,60,60,55,[60,2],60,55,[60,2]],'Canção folclórica francesa tradicional.'),
 song('ode-joy','Ode à Alegria','Mundo','Praticando','Tema de Beethoven em versão simplificada.',
 [64,64,65,67,67,65,64,62,60,60,62,64,[64,1.5],[62,.5],[62,2],64,64,65,67,67,65,64,62,60,60,62,64,[62,1.5],[60,.5],[60,2]],'Tema de Beethoven, obra em domínio público.'),
 song('alecrim','Alecrim Dourado','Brasil','Começando','Cantiga popular brasileira.',
 [67,67,69,71,71,72,71,69,67,69,71,72,74,72,71,69,67,67,69,71,72,71,69,67],'Cantiga tradicional de domínio público.'),
 song('cravo-rosa','O Cravo e a Rosa','Brasil','Começando','Cantiga de roda tradicional.',
 [67,67,69,71,71,72,71,69,67,69,71,72,74,74,72,71,69,67,69,71,72,71,69,67],'Cantiga tradicional de domínio público.'),
 song('marcha-soldado','Marcha Soldado','Brasil','Começando','Marchinha infantil brasileira.',
 [60,60,64,64,65,65,64,62,62,64,64,62,60,60,64,64,65,65,64,62,62,64,62,60],'Canção folclórica infantil brasileira.'),
 song('escravos','Escravos de Jó','Brasil','Praticando','Brincadeira cantada de ritmo marcado.',
 [60,60,62,64,64,62,60,62,64,65,67,65,64,62,60,62,64,65,64,62,60,60,62,60],'Cantiga tradicional brasileira; sequência didática simplificada.'),
 song('canoa','A Canoa Virou','Brasil','Começando','Cantiga de roda com frases curtas.',
 [60,60,64,64,67,67,64,62,62,65,65,69,69,65,64,64,67,67,72,72,67],'Cantiga folclórica brasileira.'),
 song('samba-lele','Samba Lelê','Brasil','Praticando','Cantiga popular brasileira.',
 [67,67,69,71,72,71,69,67,69,71,72,74,72,71,69,67,67,69,71,69,67],'Cantiga de domínio público, versão didática.'),
 song('london-bridge','London Bridge','Mundo','Começando','Canção tradicional inglesa.',
 [67,69,67,65,64,65,67,62,64,65,64,65,67,67,69,67,65,64,65,67],'Canção infantil tradicional.'),
 song('row-row','Row, Row, Row Your Boat','Mundo','Começando','Melodia circular e tranquila.',
 [60,60,60,62,64,64,62,64,65,67,[72,2],67,65,64,60,[67,2]],'Canção infantil tradicional, domínio público.'),
 song('yankee','Yankee Doodle','Mundo','Praticando','Melodia tradicional norte-americana.',
 [60,60,62,64,60,64,62,55,60,60,62,64,60,59,60,[62,2]],'Canção tradicional de domínio público.'),
 song('jingle','Jingle Bells','Mundo','Praticando','Tema natalino tradicional.',
 [64,64,64,[64,2],64,64,64,[64,2],64,67,60,62,[64,4],65,65,65,65,65,64,64,64,64,62,62,64,62,[67,2]],'Canção tradicional do século XIX, domínio público.'),
 song('saints','When the Saints Go Marching In','Mundo','Praticando','Marcha tradicional de jazz.',
 [60,64,65,67,[60,2],64,65,67,[60,2],64,65,67,64,60,64,62,[60,2]],'Canção tradicional; arranjo melódico didático.'),
 song('scarborough','Scarborough Fair','Mundo','Praticando','Melodia folclórica inglesa em clima calmo.',
 [69,72,69,67,69,65,64,65,67,69,72,69,67,65,64,62,60],'Balada folclórica tradicional, domínio público.'),
 song('hot-cross','Hot Cross Buns','Mundo','Começando','Três notas para começar.',
 [64,62,60,64,62,60,60,60,60,60,60,60,62,62,62,62,64,62,60],'Canção infantil tradicional.'),
 song('lightly-row','Lightly Row','Mundo','Começando','Melodia curta para praticar.',
 [60,62,64,65,67,67,67,65,65,65,64,64,64,62,62,62,60,62,64,65,67,67,67],'Canção infantil tradicional alemã.'),
 song('mulberry','Here We Go Round the Mulberry Bush','Mundo','Começando','Canção tradicional de roda.',
 [60,60,62,64,64,62,60,64,67,67,65,64,62,60,60,62,64,64,62,60],'Canção infantil tradicional inglesa.')
]);
export function mapMelodyToPositions(notes,stringCount,maxFret=19) {
 if(!Number.isInteger(stringCount)||stringCount<1||stringCount>3) throw new RangeError('Use 1, 2 ou 3 cordas no modo Música');
 if(!Array.isArray(notes)||!notes.length||notes.some(n=>n!==null&&(!Number.isInteger(n)||n<0))) throw new TypeError('Melodia inválida');
 const sounding=notes.filter(n=>n!==null); if(!sounding.length) throw new TypeError('Melodia sem notas');
 if(!Number.isInteger(maxFret)||maxFret<1||maxFret>19) throw new RangeError('Casas válidas: 1 a 19');
 const opens=STRING_OPEN_MIDI.slice(0,stringCount),low=Math.min(...opens),high=opens[0]+maxFret;
 const sourceLow=Math.min(...sounding),sourceHigh=Math.max(...sounding),min=low-sourceLow,max=high-sourceHigh;
 if(max<min) throw new RangeError('Melodia fora da extensão disponível');
 const shift=Math.max(min,Math.min(max,Math.round(((low+high)-(sourceLow+sourceHigh))/2)));
 let previous=-1;
 const positions=notes.map(n=>{
  if(n===null)return null; const midi=n+shift,choices=[];
  opens.forEach((open,stringIndex)=>{const fret=midi-open;if(fret>=0&&fret<=maxFret)choices.push({stringIndex,fret,score:Math.abs(fret-5)+stringIndex*.08-(previous===stringIndex?1.15:0)});});
  choices.sort((a,b)=>a.score-b.score);if(!choices.length)throw new RangeError('Nota sem posição');const c=choices[0];previous=c.stringIndex;
  return {midi,stringIndex:c.stringIndex,fret:c.fret,noteName:noteName(midi)};
 });
 return {transposeSemitones:shift,positions};
}
