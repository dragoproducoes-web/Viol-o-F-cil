import { noteName } from './music.js';

const ROOTS = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const ROOT_MIDI = [60,61,62,63,64,65,66,67,68,69,70,71];

// Verified six-string voicings. All arrays are stored low E -> high E,
// matching the physical top-to-bottom display order and standard chord notation.
// Open-position references: GuitarGate Introduction to Chords and JustinGuitar.
const VOICINGS = Object.freeze({
  "C-major": {"frets":[0,1,0,2,3,-1],"fingers":[0,1,0,2,3,0],"notes":[64,60,55,52,48,null],"barre":-1,3,2,0,1,0],"fingers":[0,3,2,0,1,0],"notes":[null,48,52,55,60,64],"barre":null,"form":"open","notation":"x32010"},
  "C-minor": {"frets":[3,4,5,5,3,-1],"fingers":[1,2,4,3,1,0],"notes":[67,63,60,55,48,null],"barre":-1,3,5,5,4,3],"fingers":[0,1,3,4,2,1],"notes":[null,48,55,60,63,67],"barre":{"fret":3,"fromString":1,"toString":5,"finger":1},"form":"A","notation":"x35543"},
  "C♯-major": {"frets":[4,6,6,6,4,-1],"fingers":[1,2,3,4,1,0],"notes":[68,65,61,56,49,null],"barre":-1,4,6,6,6,4],"fingers":[0,1,4,3,2,1],"notes":[null,49,56,61,65,68],"barre":{"fret":4,"fromString":1,"toString":5,"finger":1},"form":"A","notation":"x46664"},
  "C♯-minor": {"frets":[4,5,6,6,4,-1],"fingers":[1,2,4,3,1,0],"notes":[68,64,61,56,49,null],"barre":-1,4,6,6,5,4],"fingers":[0,1,3,4,2,1],"notes":[null,49,56,61,64,68],"barre":{"fret":4,"fromString":1,"toString":5,"finger":1},"form":"A","notation":"x46654"},
  "D-major": {"frets":[2,3,2,0,-1,-1],"fingers":[2,3,1,0,0,0],"notes":[66,62,57,50,null,null],"barre":-1,-1,0,2,3,2],"fingers":[0,0,0,1,3,2],"notes":[null,null,50,57,62,66],"barre":null,"form":"open","notation":"xx0232"},
  "D-minor": {"frets":[1,3,2,0,-1,-1],"fingers":[1,3,2,0,0,0],"notes":[65,62,57,50,null,null],"barre":-1,-1,0,2,3,1],"fingers":[0,0,0,2,3,1],"notes":[null,null,50,57,62,65],"barre":null,"form":"open","notation":"xx0231"},
  "D♯-major": {"frets":[6,8,8,8,6,-1],"fingers":[1,2,3,4,1,0],"notes":[70,67,63,58,51,null],"barre":-1,6,8,8,8,6],"fingers":[0,1,4,3,2,1],"notes":[null,51,58,63,67,70],"barre":{"fret":6,"fromString":1,"toString":5,"finger":1},"form":"A","notation":"x68886"},
  "D♯-minor": {"frets":[6,7,8,8,6,-1],"fingers":[1,2,4,3,1,0],"notes":[70,66,63,58,51,null],"barre":-1,6,8,8,7,6],"fingers":[0,1,3,4,2,1],"notes":[null,51,58,63,66,70],"barre":{"fret":6,"fromString":1,"toString":5,"finger":1},"form":"A","notation":"x68876"},
  "E-major": {"frets":[0,0,1,2,2,0],"fingers":[0,0,1,3,2,0],"notes":[64,59,56,52,47,40],"barre":0,2,2,1,0,0],"fingers":[0,2,3,1,0,0],"notes":[40,47,52,56,59,64],"barre":null,"form":"E","notation":"022100"},
  "E-minor": {"frets":[0,0,0,2,2,0],"fingers":[0,0,0,3,2,0],"notes":[64,59,55,52,47,40],"barre":0,2,2,0,0,0],"fingers":[0,2,3,0,0,0],"notes":[40,47,52,55,59,64],"barre":null,"form":"E","notation":"022000"},
  "F-major": {"frets":[1,1,2,3,3,1],"fingers":[1,1,2,4,3,1],"notes":[65,60,57,53,48,41],"barre":1,3,3,2,1,1],"fingers":[1,3,4,2,1,1],"notes":[41,48,53,57,60,65],"barre":{"fret":1,"fromString":0,"toString":5,"finger":1},"form":"E","notation":"133211"},
  "F-minor": {"frets":[1,1,1,3,3,1],"fingers":[1,1,1,3,2,1],"notes":[65,60,56,53,48,41],"barre":1,3,3,1,1,1],"fingers":[1,2,3,1,1,1],"notes":[41,48,53,56,60,65],"barre":{"fret":1,"fromString":0,"toString":5,"finger":1},"form":"E","notation":"133111"},
  "F♯-major": {"frets":[2,2,3,4,4,2],"fingers":[1,1,2,4,3,1],"notes":[66,61,58,54,49,42],"barre":2,4,4,3,2,2],"fingers":[1,3,4,2,1,1],"notes":[42,49,54,58,61,66],"barre":{"fret":2,"fromString":0,"toString":5,"finger":1},"form":"E","notation":"244322"},
  "F♯-minor": {"frets":[2,2,2,4,4,2],"fingers":[1,1,1,3,2,1],"notes":[66,61,57,54,49,42],"barre":2,4,4,2,2,2],"fingers":[1,2,3,1,1,1],"notes":[42,49,54,57,61,66],"barre":{"fret":2,"fromString":0,"toString":5,"finger":1},"form":"E","notation":"244222"},
  "G-major": {"frets":[3,0,0,0,2,3],"fingers":[3,0,0,0,1,2],"notes":[67,59,55,50,47,43],"barre":3,2,0,0,0,3],"fingers":[2,1,0,0,0,3],"notes":[43,47,50,55,59,67],"barre":null,"form":"open","notation":"320003"},
  "G-minor": {"frets":[3,3,3,5,5,3],"fingers":[1,1,1,3,2,1],"notes":[67,62,58,55,50,43],"barre":3,5,5,3,3,3],"fingers":[1,2,3,1,1,1],"notes":[43,50,55,58,62,67],"barre":{"fret":3,"fromString":0,"toString":5,"finger":1},"form":"E","notation":"355333"},
  "G♯-major": {"frets":[4,4,5,6,6,4],"fingers":[1,1,2,4,3,1],"notes":[68,63,60,56,51,44],"barre":4,6,6,5,4,4],"fingers":[1,3,4,2,1,1],"notes":[44,51,56,60,63,68],"barre":{"fret":4,"fromString":0,"toString":5,"finger":1},"form":"E","notation":"466544"},
  "G♯-minor": {"frets":[4,4,4,6,6,4],"fingers":[1,1,1,3,2,1],"notes":[68,63,59,56,51,44],"barre":4,6,6,4,4,4],"fingers":[1,2,3,1,1,1],"notes":[44,51,56,59,63,68],"barre":{"fret":4,"fromString":0,"toString":5,"finger":1},"form":"E","notation":"466444"},
  "A-major": {"frets":[0,2,2,2,0,-1],"fingers":[0,1,2,3,0,0],"notes":[64,61,57,52,45,null],"barre":-1,0,2,2,2,0],"fingers":[0,0,3,2,1,0],"notes":[null,45,52,57,61,64],"barre":null,"form":"A","notation":"x02220"},
  "A-minor": {"frets":[0,1,2,2,0,-1],"fingers":[0,1,3,2,0,0],"notes":[64,60,57,52,45,null],"barre":-1,0,2,2,1,0],"fingers":[0,0,2,3,1,0],"notes":[null,45,52,57,60,64],"barre":null,"form":"A","notation":"x02210"},
  "A♯-major": {"frets":[1,3,3,3,1,-1],"fingers":[1,2,3,4,1,0],"notes":[65,62,58,53,46,null],"barre":-1,1,3,3,3,1],"fingers":[0,1,4,3,2,1],"notes":[null,46,53,58,62,65],"barre":{"fret":1,"fromString":1,"toString":5,"finger":1},"form":"A","notation":"x13331"},
  "A♯-minor": {"frets":[1,2,3,3,1,-1],"fingers":[1,2,4,3,1,0],"notes":[65,61,58,53,46,null],"barre":-1,1,3,3,2,1],"fingers":[0,1,3,4,2,1],"notes":[null,46,53,58,61,65],"barre":{"fret":1,"fromString":1,"toString":5,"finger":1},"form":"A","notation":"x13321"},
  "B-major": {"frets":[2,4,4,4,2,-1],"fingers":[1,2,3,4,1,0],"notes":[66,63,59,54,47,null],"barre":-1,2,4,4,4,2],"fingers":[0,1,4,3,2,1],"notes":[null,47,54,59,63,66],"barre":{"fret":2,"fromString":1,"toString":5,"finger":1},"form":"A","notation":"x24442"},
  "B-minor": {"frets":[2,3,4,4,2,-1],"fingers":[1,2,4,3,1,0],"notes":[66,62,59,54,47,null],"barre":-1,2,4,4,3,2],"fingers":[0,1,3,4,2,1],"notes":[null,47,54,59,62,66],"barre":{"fret":2,"fromString":1,"toString":5,"finger":1},"form":"A","notation":"x24432"}
});

export const CHORDS = Object.freeze(ROOTS.flatMap((root, rootIndex) =>
  ['major','minor'].map(quality => {
    const id = root + '-' + quality;
    const voicing = VOICINGS[id];
    const sounding = voicing.notes.filter(Number.isInteger);
    const noteNames = sounding.map(noteName);
    const rootPitch = ROOT_MIDI[rootIndex] % 12;
    const intervals = sounding.map(note => (note % 12 - rootPitch + 12) % 12);
    if (!intervals.includes(0) || !intervals.includes(quality === 'major' ? 4 : 3) || !intervals.includes(7)) {
      throw new Error('Voicing inválido para ' + id + ': não contém a tríade esperada.');
    }
    return Object.freeze({
      id, root, quality,
      label: root + (quality === 'major' ? '' : 'm'),
      name: root + (quality === 'major' ? ' maior' : ' menor'),
      rootMidi: ROOT_MIDI[rootIndex],
      notes: Object.freeze([...voicing.notes]),
      noteNames: Object.freeze(noteNames),
      intervals: Object.freeze(intervals),
      frets: Object.freeze([...voicing.frets]),
      fingers: Object.freeze([...voicing.fingers]),
      barre: voicing.barre ? Object.freeze({...voicing.barre}) : null,
      notation: voicing.notation,
      difficulty: voicing.barre ? 'Intermediário' : 'Iniciante',
      description: voicing.barre
        ? 'Faça a pestana com o indicador na casa indicada. Os demais dedos pressionam as casas marcadas.'
        : 'Toque as cordas com círculo soltas, pressione os números e não toque as cordas marcadas com X.',
      sourceForm: voicing.form,
      strings: 6
    });
  })
));

export function getChord(id) {
  const chord = CHORDS.find(item => item.id === id);
  if (!chord) throw new RangeError('Acorde não encontrado');
  return chord;
}
