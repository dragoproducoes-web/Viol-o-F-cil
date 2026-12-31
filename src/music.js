export const STRING_OPEN_MIDI = Object.freeze([40, 45, 50, 55, 59, 64]);
const NOTE_NAMES = Object.freeze(['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']);
export function noteName(midi) {
  if (!Number.isInteger(midi) || midi < 0) throw new TypeError('Nota MIDI inválida');
  return NOTE_NAMES[midi % 12] + (Math.floor(midi / 12) - 1);
}
const song = (id,title,region,level,description,notes,source,sourceUrl,version) => Object.freeze({
  id,title,region,level,description,source,sourceUrl,version,
  notes:Object.freeze(notes.map(n => n === null ? Object.freeze({midi:null,beats:1}) :
    Object.freeze(Array.isArray(n) ? {midi:n[0],beats:n[1] ?? 1} : {midi:n,beats:1})))
});

// As listas seguem as versões indicadas em sourceUrl. Quando a referência
// publica somente as alturas, usamos pulso didático uniforme.
export const SONGS = Object.freeze([
  song('twinkle','Brilha, Brilha Estrelinha','Mundo','Começando','Melodia em Dó maior, em uma posição confortável.',
    [60,60,67,67,69,69,[67,2],65,65,64,64,62,62,[60,2],
     67,67,65,65,64,64,[62,2],67,67,65,65,64,64,[62,2],
     60,60,67,67,69,69,[67,2],65,65,64,64,62,62,[60,2]],
    'Melody Makers — sequência de notas em posição de Dó.',
    'https://melodymakers.ae/blog/easy-piano-songs-for-kids',
    'Versão didática em Dó maior; alturas conforme a sequência escrita no guia.'),

  song('birthday','Parabéns pra você','Mundo','Começando','Começa em Sol abaixo do Dó central e sobe na terceira frase.',
    [55,55,57,55,60,59,55,55,57,55,62,60,
     55,55,67,64,60,59,57,65,65,64,60,62,60],
    'Melody Makers — Happy Birthday, com Sol grave e Sol agudo indicados separadamente.',
    'https://melodymakers.ae/blog/easy-piano-songs-for-kids',
    'Versão em Dó; G3 nas duas primeiras frases e G4 na terceira.'),

  song('old-macdonald','Old MacDonald','Mundo','Começando','Melodia infantil em Dó maior, sem saltos de oitava indevidos.',
    [60,60,60,67,69,69,67,64,64,62,62,60,
     67,60,60,60,67,69,69,67,64,64,62,62,60],
    'Melody Makers — versão em posição de Dó.',
    'https://melodymakers.ae/blog/easy-piano-songs-for-kids',
    'Versão em Dó maior; alturas conforme a sequência escrita no guia.'),

  song('ciranda','Ciranda, Cirandinha','Brasil','Começando','Versão de roda em Dó, com Si bemol indicado na partitura.',
    [60,65,65,69,69,72,72,70,69,67,72,69,67,65,
     69,72,70,69,67,65,64,72,70,67,69,65,67,64,65],
    'UNESP — Brincando e aprendendo, partitura e nomes de notas para Ciranda Cirandinha.',
    'https://files.cercomp.ufg.br/weby/up/988/o/Brincando_e_Aprendendo.compressed.pdf',
    'Arranjo pedagógico da publicação da UNESP; mantém Si bemol conforme a observação da partitura.'),

  song('marcha-soldado','Marcha Soldado','Brasil','Começando','Marchinha tradicional em Dó, conforme a partitura pedagógica.',
    [67,67,64,60,60,64,67,67,67,64,62,64,
     65,65,65,62,67,67,69,67,65,64,62,60,
     67,67,64,60,60,64,67,67,67,64,62,64],
    'UNESP — Brincando e aprendendo, partitura de Marcha Soldado com solfejo.',
    'https://files.cercomp.ufg.br/weby/up/988/o/Brincando_e_Aprendendo.compressed.pdf',
    'Sequência de notas lida dos três sistemas da partitura; versão didática em Dó maior.'),

  song('teresinha','Terezinha de Jesus','Brasil','Praticando','Cifra melódica com as notas graves e agudas diferenciadas.',
    [55,59,64,64,55,59,64,59,59,72,59,57,56,57,
     57,59,74,72,59,57,72,59,59,72,59,57,55,54,52],
    'Joanir Produções — cifra melódica; maiúsculas graves e minúsculas agudas.',
    'https://www.joanir.com/2019/11/teresinha-de-jesus-musica-infantil.html',
    'Primeira estrofe da cifra melódica; maiúsculas em oitava grave e minúsculas uma oitava acima.'),

  song('hot-cross','Hot Cross Buns','Mundo','Começando','Três notas para começar: Mi, Ré e Dó.',
    [64,62,60,64,62,60,60,60,60,60,62,62,62,62,64,62,60],
    'Melody Makers — sequência de notas publicada para Hot Cross Buns.',
    'https://melodymakers.ae/blog/easy-piano-songs-for-kids',
    'Versão didática em Dó maior; sequência de alturas conforme o guia.'),

  song('mary','Mary Had a Little Lamb','Mundo','Começando','Melodia em Dó maior com quatro alturas.',
    [64,62,60,62,64,64,[64,2],62,62,[62,2],64,67,[67,2],
     64,62,60,62,64,64,64,64,62,62,64,62,[60,2]],
    'Melody Makers — sequência de notas publicada para Mary Had a Little Lamb.',
    'https://melodymakers.ae/blog/easy-piano-songs-for-kids',
    'Versão em Dó maior; alturas conforme o guia, com finais de frase sustentados.'),

  song('frere-jacques','Frère Jacques','Mundo','Começando','Frases repetidas; a última linha usa o Sol abaixo do Dó central.',
    [60,62,64,60,60,62,64,60,64,65,67,64,65,67,
     67,69,67,65,64,60,67,69,67,65,64,60,60,55,60,60,55,60],
    'Melody Makers — sequência de notas e indicação do Sol grave na última frase.',
    'https://melodymakers.ae/blog/easy-piano-songs-for-kids',
    'Versão didática em Dó; o último Sol é G3, abaixo do Dó central.'),

  song('ode-joy','Ode à Alegria','Mundo','Praticando','Tema de Beethoven em Dó maior, na região central.',
    [64,64,65,67,67,65,64,62,60,60,62,64,64,62,[62,2],
     64,64,65,67,67,65,64,62,60,60,62,64,62,60,[60,2]],
    'Melody Makers — sequência didática para Ode to Joy.',
    'https://melodymakers.ae/blog/easy-piano-songs-for-kids',
    'Versão em Dó maior; segunda nota Ré de cada frase final sustentada.'),

  song('london-bridge','London Bridge','Mundo','Começando','Tema tradicional com a sequência de notas em Dó maior.',
    [67,69,67,65,64,65,67,62,64,65,64,65,67,
     67,69,67,65,64,65,67,62,67,64,60],
    'SongToNotes — sequência de notas G A G F E F G e continuação em Dó maior.',
    'https://songtonotes.com/free-sheet-music/london-bridge',
    'Versão em Dó maior, intervalo C4–A4, seguindo a sequência de letras publicada.'),

  song('jingle','Jingle Bells','Mundo','Praticando','Refrão em Dó, com o desenho melódico em torno do Dó central.',
    [64,64,64,64,64,64,64,67,60,62,64,
     65,65,65,65,65,64,64,64,64,62,62,64,62,67,
     64,64,64,64,64,64,64,67,60,62,64,
     65,65,65,65,65,64,64,64,64,67,67,65,62,60],
    'Melody Makers — sequência escrita para o refrão de Jingle Bells.',
    'https://melodymakers.ae/blog/easy-piano-songs-for-kids',
    'Refrão em Dó maior; alturas conforme o guia didático.')
]);

export function getSong(id) {
  const item = SONGS.find(entry => entry.id === id);
  if (!item) throw new RangeError('Música não encontrada');
  return item;
}
export function mapMelodyToPositions(notes, stringCount, maxFret = 11) {
  if (!Number.isInteger(stringCount) || stringCount < 1 || stringCount > 6) {
    throw new RangeError('Use de 1 a 6 cordas no modo Música');
  }
  if (!Array.isArray(notes) || !notes.length ||
      notes.some(note => note !== null && (!Number.isInteger(note) || note < 0))) {
    throw new TypeError('Melodia inválida');
  }
  if (!notes.some(note => note !== null)) throw new TypeError('Melodia sem notas');
  if (!Number.isInteger(maxFret) || maxFret < 1 || maxFret > 11) {
    throw new RangeError('Casas válidas: 1 a 11');
  }

  // Find any group of N strings that plays every original MIDI pitch.
  // No semitone or octave transposition is allowed in this learning mode.
  const validMappings = [];
  function inspectCombination(selectedIndexes) {
    const uniqueMidiNotes = [...new Set(notes.filter(note => note !== null))];
    const candidatesByMidi = new Map(uniqueMidiNotes.map(midi => [
      midi,
      selectedIndexes.flatMap(stringIndex => {
        const fret = midi - STRING_OPEN_MIDI[stringIndex];
        const actualMidi = STRING_OPEN_MIDI[stringIndex] + fret;
        return actualMidi === midi && fret >= 0 && fret <= maxFret
          ? [{ stringIndex, fret, midi, noteName: noteName(actualMidi) }]
          : [];
      })
    ]));
    if ([...candidatesByMidi.values()].some(choices => choices.length === 0)) return;
    const availableStringIndexes = selectedIndexes.filter(stringIndex =>
      uniqueMidiNotes.some(midi => candidatesByMidi.get(midi).some(choice => choice.stringIndex === stringIndex)));
    const easiestFrets = uniqueMidiNotes.map(midi =>
      Math.min(...candidatesByMidi.get(midi).map(choice => choice.fret)));
    const highestRequiredFret = Math.max(...easiestFrets);
    const totalRequiredFret = easiestFrets.reduce((sum, fret) => sum + fret, 0);
    const score = (stringCount - availableStringIndexes.length) * 100000 +
      highestRequiredFret * 1000 + totalRequiredFret;
    validMappings.push({ selectedIndexes: [...selectedIndexes], candidatesByMidi, availableStringIndexes, score });
  }

  function enumerate(index, selectedIndexes) {
    if (selectedIndexes.length === stringCount) {
      inspectCombination(selectedIndexes);
      return;
    }
    const remaining = stringCount - selectedIndexes.length;
    for (let stringIndex = index; stringIndex <= 6 - remaining; stringIndex++) {
      selectedIndexes.push(stringIndex);
      enumerate(stringIndex + 1, selectedIndexes);
      selectedIndexes.pop();
    }
  }
  enumerate(0, []);

  if (!validMappings.length) {
    throw new RangeError(
      'A melodia não cabe em ' + stringCount +
      ' cordas nas casas 0–' + maxFret +
      '. Selecione mais cordas para manter todas as notas originais.'
    );
  }

  validMappings.sort((a, b) => {
    if (a.score !== b.score) return a.score - b.score;
    for (let index = 0; index < stringCount; index++) {
      if (a.selectedIndexes[index] !== b.selectedIndexes[index]) {
        return a.selectedIndexes[index] - b.selectedIndexes[index];
      }
    }
    return 0;
  });
  const best = validMappings[0];
  const selectedIndexes = best.selectedIndexes;
  const candidatesByMidi = best.candidatesByMidi;
  const availableStringIndexes = best.availableStringIndexes;

  // One original MIDI pitch always resolves to one fixed string + fret.
  // Repeated notes never migrate to another string as the sequence advances.
  const pitchPositions = new Map();
  const usage = new Map(selectedIndexes.map(index => [index, 0]));
  const midiOrder = [...candidatesByMidi.keys()].sort((a, b) =>
    candidatesByMidi.get(a).length - candidatesByMidi.get(b).length || a - b);
  const pitchToString = new Map();
  function reservePitchForString(stringIndex, seenPitches) {
    for (const midi of midiOrder) {
      if (seenPitches.has(midi) ||
          !candidatesByMidi.get(midi).some(choice => choice.stringIndex === stringIndex)) continue;
      seenPitches.add(midi);
      const currentString = pitchToString.get(midi);
      if (currentString === undefined || reservePitchForString(currentString, seenPitches)) {
        pitchToString.set(midi, stringIndex);
        return true;
      }
    }
    return false;
  }
  const scarcity = availableStringIndexes.map(stringIndex => ({
    stringIndex,
    pitchCount: midiOrder.filter(midi =>
      candidatesByMidi.get(midi).some(choice => choice.stringIndex === stringIndex)).length
  })).sort((a, b) => a.pitchCount - b.pitchCount || a.stringIndex - b.stringIndex);
  for (const { stringIndex } of scarcity) reservePitchForString(stringIndex, new Set());

  for (const midi of midiOrder) {
    const choices = candidatesByMidi.get(midi);
    const reservedString = pitchToString.get(midi);
    const options = reservedString === undefined
      ? choices
      : choices.filter(choice => choice.stringIndex === reservedString);
    const position = [...options].sort((a, b) =>
      (usage.get(a.stringIndex) * 10 + Math.abs(a.fret - 4)) -
      (usage.get(b.stringIndex) * 10 + Math.abs(b.fret - 4)) ||
      a.stringIndex - b.stringIndex || a.fret - b.fret)[0];
    pitchPositions.set(midi, position);
    usage.set(position.stringIndex, usage.get(position.stringIndex) + 1);
  }
  const positions = notes.map(note => note === null ? null : pitchPositions.get(note));

  const usedStringIndexes = [...new Set(positions.filter(Boolean).map(position => position.stringIndex))];
  return {
    transposeSemitones: 0,
    selectedStringIndexes: selectedIndexes,
    positions,
    usedStringIndexes: usedStringIndexes.sort((a, b) => a - b),
    availableStringIndexes
  };
}
