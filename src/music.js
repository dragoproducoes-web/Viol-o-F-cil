export const STRING_OPEN_MIDI = Object.freeze([64, 59, 55, 50, 45, 40]);
const NOTE_NAMES = Object.freeze(['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']);

function makeSong(id, title, region, level, description, sequence, source) {
  return Object.freeze({ id, title, region, level, description, source,
    notes: Object.freeze(sequence.map(pair => pair === null ? Object.freeze({ midi: null, beats: 1 }) : Object.freeze({ midi: pair[0], beats: pair[1] || 1 }))) });
}

export const SONGS = Object.freeze([
  makeSong('twinkle', 'Brilha, Brilha Estrelinha', 'Mundo', 'Começando', 'Uma melodia que sobe e desce como pequenas estrelas.',
    [[67,1],[67,1],[74,1],[74,1],[76,1],[76,1],[74,2],[72,1],[72,1],[71,1],[71,1],[69,1],[69,1],[67,2],
      [74,1],[74,1],[72,1],[72,1],[71,1],[71,1],[69,2],[74,1],[74,1],[72,1],[72,1],[71,1],[71,1],[69,2]],
    'Melodia tradicional de domínio público; arranjo instrumental didático.'),
  makeSong('birthday', 'Parabéns pra você', 'Mundo', 'Começando', 'A melodia de aniversário, sem letra, para tocar nota por nota.',
    [[67,.75],[67,.25],[69,1],[67,1],[72,1],[71,2],[67,.75],[67,.25],[69,1],[67,1],[74,1],[72,2],
      [67,.75],[67,.25],[79,1],[76,1],[72,1],[71,1],[69,2],[77,.75],[77,.25],[76,1],[72,1],[74,1],[72,2]],
    'Melodia de Good Morning to All (1893), em domínio público; sem a letra portuguesa.'),
  makeSong('old-macdonald', 'Old MacDonald', 'Mundo', 'Começando', 'Um tema divertido com notas repetidas e pequenos saltos.',
    [[67,1],[67,1],[67,1],[62,1],[64,1],[64,1],[62,2],[59,1],[59,1],[57,1],[57,1],[55,1],[55,1],[62,1],[67,1],
      [67,1],[67,1],[67,1],[62,1],[64,1],[64,1],[62,2]],
    'Canção infantil tradicional de domínio público; arranjo instrumental didático.'),
  makeSong('ciranda', 'Ciranda, Cirandinha', 'Brasil', 'Começando', 'Cantiga de roda brasileira em uma melodia para tocar no braço.',
    [[71,1],[67,1],[65,1],[62,1],[64,1],[60,1],[62,1],[59,1],[60,2], null, [67,1],[60,1],[60,2],
      [71,1],[67,1],[65,1],[62,1],[64,1],[60,1],[62,1],[59,1],[60,2],[67,1],[60,1],[60,2]],
    'Cantiga folclórica brasileira de transmissão oral; versão melódica didática.'),
  makeSong('teresinha', 'Terezinha de Jesus', 'Brasil', 'Praticando', 'Uma cantiga tradicional brasileira em tom menor.',
    [[55,1],[59,1],[64,1],[64,1],[55,1],[59,1],[64,1],[59,1],[59,1],[60,1],[59,1],[57,1],[56,1],[57,1],
      [57,1],[59,1],[62,1],[60,1],[59,1],[57,1],[60,1],[59,1],[59,1],[60,1],[59,1],[57,1],[55,1],[54,1],[52,2]],
    'Cantiga folclórica brasileira; sequência de notas em cifra melódica didática.'),
  makeSong('peixe-vivo', 'Peixe Vivo', 'Brasil', 'Praticando', 'Uma cantiga brasileira com notas que passeiam pela escala.',
    [[64,1],[64,1],[64,1],[67,1],[69,1],[71,1],[72,2],[64,1],[67,1],[67,1],[65,1],[65,1],[69,1],[69,1],[67,1],[64,1],[67,2],
      [64,1],[65,1],[62,1],[65,1],[65,1],[64,2],[64,1],[62,1],[60,2],[60,1],[60,1],[69,1],[71,1],[72,1],[71,2],[69,1],[67,2],
      [72,1],[72,1],[69,1],[71,1],[72,1],[71,1],[69,1],[67,2],[64,1],[67,1],[67,1],[65,1],[65,1],[69,2],[69,1],[67,1],[64,1],[67,1],[67,1],[65,1],[62,1],[65,1],[65,1],[64,1],[64,1],[62,1],[60,2]],
    'Cantiga folclórica brasileira; melodia de domínio público. Baseada em notação didática consultada.'),
  makeSong('mary', 'Mary Had a Little Lamb', 'Mundo', 'Começando', 'Uma das melodias mais simples para reconhecer notas vizinhas.',
    [[64,1],[62,1],[60,1],[62,1],[64,1],[64,1],[64,2],[62,1],[62,1],[62,2],[64,1],[67,1],[67,2],
      [64,1],[62,1],[60,1],[62,1],[64,1],[64,1],[64,1],[64,1],[62,1],[62,1],[64,1],[62,1],[60,2]],
    'Canção infantil tradicional publicada no século XIX; domínio público.'),
  makeSong('frere-jacques', 'Frère Jacques', 'Mundo', 'Começando', 'Uma melodia em frases que se repetem.',
    [[60,1],[62,1],[64,1],[60,1],[60,1],[62,1],[64,1],[60,1],[64,1],[65,1],[67,2],[64,1],[65,1],[67,2],
      [67,.5],[69,.5],[67,.5],[65,.5],[64,1],[60,1],[67,.5],[69,.5],[67,.5],[65,.5],[64,1],[60,1],
      [60,1],[55,1],[60,2],[60,1],[55,1],[60,2]],
    'Canção folclórica francesa tradicional; domínio público.'),
  makeSong('ode-joy', 'Ode à Alegria', 'Mundo', 'Praticando', 'O tema de Beethoven em uma versão melódica simplificada.',
    [[64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1],[60,1],[60,1],[62,1],[64,1],[64,1.5],[62,.5],[62,2],
      [64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1],[60,1],[60,1],[62,1],[64,1],[62,1.5],[60,.5],[60,2]],
    'Tema da Nona Sinfonia de Ludwig van Beethoven; obra em domínio público.')
]);

export function noteName(midi) {
  if (!Number.isInteger(midi) || midi < 0) throw new TypeError('MIDI note must be a non-negative integer');
  return NOTE_NAMES[midi % 12] + (Math.floor(midi / 12) - 1);
}

export function mapMelodyToPositions(notes, stringCount, maxFret = 19) {
  if (!Number.isInteger(stringCount) || stringCount < 1 || stringCount > 3) throw new RangeError('string count must be 1, 2 or 3');
  if (!Array.isArray(notes) || notes.length === 0 || notes.some(note => note !== null && (!Number.isInteger(note) || note < 0))) {
    throw new TypeError('melody must contain valid MIDI notes or null rests');
  }
  const soundingNotes = notes.filter(note => note !== null);
  if (soundingNotes.length === 0) throw new TypeError('melody must contain at least one sounding note');
  if (!Number.isInteger(maxFret) || maxFret < 1 || maxFret > 19) throw new RangeError('maxFret must be between 1 and 19');
  const enabledOpenNotes = STRING_OPEN_MIDI.slice(0, stringCount);
  const lowPitch = Math.min(...enabledOpenNotes);
  const highPitch = STRING_OPEN_MIDI[0] + maxFret;
  const sourceLow = Math.min(...soundingNotes);
  const sourceHigh = Math.max(...soundingNotes);
  const minShift = lowPitch - sourceLow;
  const maxShift = highPitch - sourceHigh;
  if (maxShift < minShift) throw new RangeError('melody range cannot fit on the selected strings');
  const idealShift = Math.round(((lowPitch + highPitch) - (sourceLow + sourceHigh)) / 2);
  const transposeSemitones = Math.max(minShift, Math.min(maxShift, idealShift));
  const positions = [];
  let previousString = -1;
  for (const sourceMidi of notes) {
    if (sourceMidi === null) { positions.push(null); continue; }
    const midi = sourceMidi + transposeSemitones;
    const candidates = [];
    enabledOpenNotes.forEach((openMidi, stringIndex) => {
      const fret = midi - openMidi;
      if (fret >= 0 && fret <= maxFret) {
        const score = Math.abs(fret - 5) + stringIndex * .08 - (previousString === stringIndex ? 1.15 : 0);
        candidates.push({ stringIndex, fret, score });
      }
    });
    if (!candidates.length) throw new RangeError('note ' + midi + ' cannot be played with the selected strings');
    candidates.sort((a,b) => a.score - b.score);
    const chosen = candidates[0];
    positions.push({ midi, stringIndex: chosen.stringIndex, fret: chosen.fret, noteName: noteName(midi) });
    previousString = chosen.stringIndex;
  }
  return { transposeSemitones, positions };
}
