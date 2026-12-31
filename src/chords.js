import { noteName } from './music.js';

const ROOTS = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const ROOT_MIDI = [60,61,62,63,64,65,66,67,68,69,70,71];
const OPEN_STRINGS = [64,59,55,50,45,40];

// Every template is stored in the app's fretboard order: high E to low E.
const FORMS = Object.freeze({
  E: Object.freeze({
    major: { frets:[0,0,1,2,2,0], openFingers:[0,0,1,3,2,0], movableFingers:[1,1,2,4,3,1], barreEnd:5 },
    minor: { frets:[0,0,0,2,2,0], openFingers:[0,0,0,3,2,0], movableFingers:[1,1,1,3,2,1], barreEnd:5 }
  }),
  A: Object.freeze({
    major: { frets:[0,2,2,2,0,-1], openFingers:[0,1,2,3,0,0], movableFingers:[1,2,3,4,1,0], barreEnd:4 },
    minor: { frets:[0,1,2,2,0,-1], openFingers:[0,1,3,2,0,0], movableFingers:[1,2,4,3,1,0], barreEnd:4 }
  })
});

const OPEN_VOICINGS = Object.freeze({
  'C-major': { frets:[0,1,0,2,3,-1], fingers:[0,1,0,2,3,0] },
  'D-major': { frets:[2,3,2,0,-1,-1], fingers:[2,3,1,0,0,0] },
  'D-minor': { frets:[1,3,2,0,-1,-1], fingers:[1,3,2,0,0,0] },
  'G-major': { frets:[3,0,0,0,2,3], fingers:[3,0,0,0,1,2] }
});

function shape(rootIndex, quality) {
  const root = ROOTS[rootIndex];
  const open = OPEN_VOICINGS[root + '-' + quality];
  if (open) {
    const notes = open.frets.map((fret, stringIndex) =>
      fret < 0 ? null : OPEN_STRINGS[stringIndex] + fret
    );
    return { form:'open', frets:[...open.frets], fingers:[...open.fingers], barre:null, notes };
  }
  const eOffset = (rootIndex - 4 + 12) % 12;
  const aOffset = (rootIndex - 9 + 12) % 12;
  const form = eOffset <= aOffset ? 'E' : 'A';
  const offset = form === 'E' ? eOffset : aOffset;
  const template = FORMS[form][quality];
  const frets = template.frets.map(fret => fret < 0 ? -1 : fret + offset);
  const fingers = offset === 0 ? [...template.openFingers] : [...template.movableFingers];
  const barre = offset > 0 ? {
    fret: offset,
    fromString: 0,
    toString: template.barreEnd,
    finger: 1
  } : null;
  const notes = frets.map((fret, stringIndex) =>
    fret < 0 ? null : OPEN_STRINGS[stringIndex] + fret
  );
  return { form, frets, fingers, barre, notes };
}

export const CHORDS = Object.freeze(ROOTS.flatMap((root, rootIndex) =>
  ['major','minor'].map(quality => {
    const voicing = shape(rootIndex, quality);
    const rootMidi = ROOT_MIDI[rootIndex];
    const sounding = voicing.notes.filter(Number.isInteger);
    const noteNames = sounding.map(noteName);
    return Object.freeze({
      id: root + '-' + quality,
      root,
      quality,
      label: root + (quality === 'major' ? '' : 'm'),
      name: root + (quality === 'major' ? ' maior' : ' menor'),
      rootMidi,
      notes: Object.freeze(voicing.notes),
      noteNames: Object.freeze(noteNames),
      frets: Object.freeze(voicing.frets),
      fingers: Object.freeze(voicing.fingers),
      barre: voicing.barre ? Object.freeze(voicing.barre) : null,
      difficulty: voicing.barre ? 'Intermediário' : 'Iniciante',
      description: voicing.barre
        ? 'Pestana com o indicador. Os outros dedos ficam nas casas mais altas indicadas.'
        : 'Aperte somente as cordas marcadas. As cordas com círculo ficam soltas.',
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
