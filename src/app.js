import { SONGS, STRING_OPEN_MIDI, mapMelodyToPositions, noteName } from './music.js';
import { CHORDS } from './chords.js';
import { GuitarAudio } from './audio-engine.js';

const MAX_FRETS = 19;
const MAX_SONG_FRET = 11;
const STRINGS = [
  ['6ª corda', 'Mi grave', 'E2'],
  ['5ª corda', 'Lá', 'A2'],
  ['4ª corda', 'Ré', 'D3'],
  ['3ª corda', 'Sol', 'G3'],
  ['2ª corda', 'Si', 'B3'],
  ['1ª corda', 'Mi agudo', 'E4']
];
const $ = id => document.getElementById(id);
const ui = {
  tabs: $('main-tabs'),
  songList: $('song-list'),
  board: $('fretboard'),
  play: $('play-song'),
  stop: $('stop-song'),
  speed: $('speed'),
  status: $('sound-status'),
  current: $('current-note'),
  position: $('current-position'),
  orb: $('note-orb'),
  audio: $('ios-audio'),
  modes: $('string-modes'),
  freeModes: $('free-string-modes'),
  songHint: $('music-hint'),
  songSource: $('song-source'),
  sequence: $('note-sequence'),
  sequenceHint: $('sequence-hint'),
  majorChordList: $('major-chord-list'),
  minorChordList: $('minor-chord-list'),
  chordInfo: $('chord-info'),
  chordName: $('chord-name'),
  chordDiagram: $('chord-diagram'),
  chordAudio: $('play-chord'),
  freeHint: $('free-hint'),
  freeCurrent: $('free-current-note'),
  freePosition: $('free-current-position')
};
const audio = new GuitarAudio({ audioElement: ui.audio });

const orientationGate = $('orientation-gate');
const orientationLockButton = $('orientation-lock');
const orientationHelp = $('orientation-help');
function syncOrientationGate() {
  if (!orientationGate) return;
  const isPhonePortrait = window.matchMedia('(orientation: portrait) and (max-width: 900px)').matches;
  orientationGate.hidden = !isPhonePortrait;
  document.body.classList.toggle('orientation-required', isPhonePortrait);
}
async function requestLandscape() {
  try {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      try { await document.documentElement.requestFullscreen(); } catch { /* iOS Safari may not expose fullscreen for documents. */ }
    }
    if (screen.orientation?.lock) {
      await screen.orientation.lock('landscape');
    } else {
      throw new Error('Este navegador não oferece bloqueio programático de orientação.');
    }
    if (orientationHelp) orientationHelp.textContent = 'Modo horizontal ativado.';
  } catch {
    if (orientationHelp) orientationHelp.textContent =
      'O Safari pode não permitir travar a rotação nesta aba. Gire o iPhone e, se necessário, desative o bloqueio de rotação na Central de Controle.';
  }
  syncOrientationGate();
}
orientationLockButton?.addEventListener('click', requestLandscape);
window.addEventListener('resize', syncOrientationGate, { passive: true });
screen.orientation?.addEventListener?.('change', syncOrientationGate);

let view = 'songs';
let selectedSong = SONGS[0];
let stringCount = 1;
let freeStringCount = 6;
let selectedChord = CHORDS[0];
let timer = null;
let token = 0;

function status(message, error = false) {
  ui.status.textContent = message;
  ui.status.classList.toggle('error', error);
}
function freeStringIndexes() {
  return Array.from({ length: freeStringCount }, (_, offset) => 6 - freeStringCount + offset);
}
function formatStringNames(indexes) {
  return indexes.map(index => STRINGS[index][0] + ' (' + STRINGS[index][1] + ')').join(', ');
}
function syncStringSelectors() {
  for (const [container, count] of [[ui.modes, stringCount], [ui.freeModes, freeStringCount]]) {
    container?.querySelectorAll('[data-strings]').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.strings) === count));
    });
  }
}
function stop() {
  token++;
  if (timer !== null) clearTimeout(timer);
  timer = null;
  audio.stopAll();
  ui.sequence?.querySelectorAll('.is-current').forEach(step => step.classList.remove('is-current'));
  ui.stop.disabled = true;
  ui.play.disabled = false;
  ui.play.textContent = '▶ Ouvir e ver';
  clearHighlight();
}
function clearHighlight() {
  ui.board.querySelectorAll('.playing-note').forEach(cell => cell.classList.remove('playing-note'));
}
function setView(next) {
  stop();
  view = next;
  document.body.dataset.view = next;
  document.querySelectorAll('[data-view]').forEach(button =>
    button.setAttribute('aria-pressed', String(button.dataset.view === view)));
  document.querySelectorAll('.view-panel').forEach(panel => {
    panel.hidden = panel.id !== (view === 'songs' ? 'songs-view' : view === 'free' ? 'free-view' : 'chords-view');
  });
  renderBoard();
  if (view === 'free') {
    updateFreeHint();
    status('Violão Livre: escolha uma corda e uma casa para tocar.');
  }
  if (view === 'songs') updateSongHint();
}
ui.tabs.addEventListener('click', event => {
  const button = event.target.closest('[data-view]');
  if (button) setView(button.dataset.view);
});

function renderSongs() {
  ui.songList.replaceChildren();
  SONGS.forEach(song => {
    const button = document.createElement('button');
    button.className = 'song-choice';
    button.type = 'button';
    button.setAttribute('aria-pressed', String(song.id === selectedSong.id));
    button.innerHTML = '<span class="song-emoji" aria-hidden="true"></span><span class="song-copy"><span class="song-title"></span><span class="song-meta"></span></span>';
    button.querySelector('.song-emoji').textContent = song.region === 'Brasil' ? '🪇' : '🌎';
    button.querySelector('.song-title').textContent = song.title;
    button.querySelector('.song-meta').textContent = song.region + ' · ' + song.level;
    button.addEventListener('click', () => {
      stop();
      selectedSong = song;
      renderSongs();
      renderBoard();
      updateSongHint();
      status('Música selecionada. Aperte Ouvir e ver.');
    });
    ui.songList.append(button);
  });
}

function renderSongSequence(mapping = null) {
  if (!ui.sequence || !ui.sequenceHint) return;
  ui.sequence.replaceChildren();
  if (!mapping) {
    ui.sequenceHint.textContent = 'Esta melodia não cabe nas cordas selecionadas. Ative mais cordas para ver a sequência.';
    return;
  }

  ui.sequenceHint.textContent = 'Leia da esquerda para a direita. O número grande é a casa; embaixo aparecem a corda e a nota.';
  const fragment = document.createDocumentFragment();
  selectedSong.notes.forEach((note, index) => {
    const position = mapping.positions[index];
    const step = document.createElement('li');
    step.className = 'sequence-step';
    step.dataset.sequenceIndex = String(index);

    const order = document.createElement('span');
    order.className = 'sequence-step-index';
    order.textContent = String(index + 1);

    const number = document.createElement('strong');
    number.className = 'sequence-step-number';
    number.textContent = position ? String(position.fret) : '—';

    const kind = document.createElement('small');
    kind.className = 'sequence-step-kind';
    kind.textContent = position ? (position.fret === 0 ? 'SOLTA' : 'CASA') : 'PAUSA';

    const detail = document.createElement('small');
    detail.className = 'sequence-step-detail';
    detail.textContent = position
      ? STRINGS[position.stringIndex][0] + ' · ' + noteName(position.midi)
      : (note.midi === null ? 'silêncio' : 'sem posição');

    if (!position) step.classList.add(note.midi === null ? 'sequence-rest' : 'sequence-unavailable');
    step.setAttribute('aria-label', position
      ? 'Passo ' + (index + 1) + ': casa ' + position.fret + ', ' +
        STRINGS[position.stringIndex][0] + ', nota ' + noteName(position.midi)
      : 'Passo ' + (index + 1) + ': ' + (note.midi === null ? 'pausa' : 'sem posição disponível'));
    step.append(order, number, kind, detail);
    fragment.append(step);
  });
  ui.sequence.append(fragment);
}
function highlightSequenceStep(index) {
  if (!ui.sequence) return;
  const steps = ui.sequence.querySelectorAll('.sequence-step');
  steps.forEach((step, stepIndex) => step.classList.toggle('is-current', stepIndex === index));
  const current = ui.sequence.querySelector('[data-sequence-index="' + index + '"]');
  current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
}

function updateSongHint(mapping = null) {
  let result = mapping;
  let unavailable = false;
  try {
    result ||= mapMelodyToPositions(selectedSong.notes.map(note => note.midi), stringCount);
  } catch {
    unavailable = true;
    result = { usedStringIndexes: [] };
  }
  const used = result.usedStringIndexes || [];
  const selected = stringCount;
  const names = formatStringNames(used);
  ui.songHint.textContent = unavailable
    ? 'Esta melodia não cabe em ' + selected + ' corda(s) nas casas 0 a 11 sem alterar as notas. Selecione mais cordas.'
    : 'MIDI original preservado. Use ' + used.length + ' corda(s): ' + (names || 'nenhuma') +
      '. As músicas usam somente as casas 0 a 11; o braço completo continua visível.';
  renderSongSequence(unavailable ? null : result);
  if (ui.songSource) {
    ui.songSource.replaceChildren();
    const version = document.createElement('span');
    version.textContent = selectedSong.version + ' ';
    const link = document.createElement('a');
    link.href = selectedSong.sourceUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = selectedSong.source;
    ui.songSource.append(version, link);
  }
}
function updateFreeHint() {
  ui.freeHint.textContent = freeStringCount === 6
    ? 'As seis cordas estão ativas: Mi grave em cima e Mi agudo embaixo.'
    : 'Ativas: ' + formatStringNames(Array.from({ length: freeStringCount }, (_, index) => 6 - freeStringCount + index)) + '.';
}

function renderBoard() {
  ui.board.replaceChildren();
  const corner = document.createElement('div');
  corner.className = 'fret-label fret-corner';
  corner.textContent = 'CORDA';
  ui.board.append(corner);

  // The child practice neck ends at fret 11.
  for (let fret = MAX_FRETS; fret >= 0; fret--) {
    const header = document.createElement('div');
    header.className = 'fret-label';
    header.dataset.fret = String(fret);
    header.textContent = fret === 0 ? '0 · SOLTA' : String(fret);
    ui.board.append(header);
  }

  let songMapping = null;
  const suggestions = new Map();
  if (view === 'songs') {
    try {
      songMapping = mapMelodyToPositions(selectedSong.notes.map(note => note.midi), stringCount);
      songMapping.positions.forEach(position => {
        if (position) suggestions.set(position.stringIndex + ':' + position.fret,
          position.noteName.replace(/-?\d+$/, ''));
      });
    } catch {
      // The hint asks the child to enable more strings; pitches are never shifted to force a fit.
    }
  }

  const activeIndexes = view === 'songs'
    ? new Set(songMapping?.selectedStringIndexes ?? [0, 1, 2, 3, 4, 5])
    : view === 'free'
      ? new Set(freeStringIndexes())
      : new Set([0, 1, 2, 3, 4, 5]);

  const chordPositions = new Map();
  if (view === 'chords') {
    selectedChord.frets.forEach((fret, index) => {
      if (fret >= 0) chordPositions.set(index + ':' + fret, selectedChord.fingers[index] || '•');
    });
  }

  STRING_OPEN_MIDI.forEach((openMidi, index) => {
    const label = document.createElement('div');
    label.className = 'string-label';
    label.innerHTML = '<span></span><small></small>';
    label.querySelector('span').textContent = STRINGS[index][0];
    label.querySelector('small').textContent = STRINGS[index][1] + ' · ' + STRINGS[index][2];
    if (!activeIndexes.has(index)) label.classList.add('inactive-string');
    ui.board.append(label);

    for (let fret = MAX_FRETS; fret >= 0; fret--) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'fret-cell' + (fret === 0 ? ' open-cell' : '');
      cell.dataset.string = String(index);
      cell.dataset.fret = String(fret);
      cell.style.setProperty('--string-width', [3.1, 2.7, 2.3, 1.9, 1.5, 1.2][index] + 'px');
      const midi = openMidi + fret;
      cell.setAttribute('aria-label', STRINGS[index][0] + ', ' + STRINGS[index][1] + ', ' +
        (fret === 0 ? 'corda solta' : 'casa ' + fret) + ', ' + noteName(midi));

      let marker = '';
      if (view === 'songs' && suggestions.has(index + ':' + fret)) {
        cell.classList.add('active-note');
        marker = suggestions.get(index + ':' + fret);
      }
      if (view === 'chords' && chordPositions.has(index + ':' + fret)) {
        cell.classList.add('active-note');
        marker = String(chordPositions.get(index + ':' + fret));
      }
      if ((view === 'songs' && (!activeIndexes.has(index) || fret > MAX_SONG_FRET)) ||
          (view === 'free' && !activeIndexes.has(index))) {
        cell.disabled = true;
        cell.setAttribute('aria-label', view === 'songs' && fret > MAX_SONG_FRET
          ? 'Casa ' + fret + ' fora da região infantil de músicas'
          : STRINGS[index][0] + ', fora das cordas selecionadas');
      }
      const dot = document.createElement('span');
      dot.className = 'note-dot';
      dot.textContent = marker;
      cell.append(dot);
      cell.addEventListener('click', () => playManual(midi, index, fret));
      ui.board.append(cell);
    }
  });
}

async function unlock() {
  try {
    await audio.unlock();
    status('Som ligado!');
    return true;
  } catch (error) {
    status((error.message || 'Não foi possível ativar o som.') + ' Toque novamente.', true);
    return false;
  }
}
async function playManual(midi, stringIndex, fret) {
  stop();
  const currentToken = token;
  if (!await unlock() || currentToken !== token) return;
  try {
    audio.playNote(midi, .75, .76);
    clearHighlight();
    ui.board.querySelector('[data-string="' + stringIndex + '"][data-fret="' + fret + '"]')?.classList.add('playing-note');
    const note = noteName(midi);
    const place = STRINGS[stringIndex][0] + ' · ' + STRINGS[stringIndex][1] +
      ' · ' + (fret === 0 ? 'corda solta' : 'casa ' + fret);
    ui.current.textContent = note;
    ui.position.textContent = place;
    if (ui.freeCurrent) ui.freeCurrent.textContent = note;
    if (ui.freePosition) ui.freePosition.textContent = place;
    ui.orb.textContent = '♪';
  } catch (error) {
    status(error.message, true);
  }
}
async function playSong() {
  stop();
  const currentToken = token;
  ui.play.disabled = true;
  if (!await unlock() || currentToken !== token) {
    ui.play.disabled = false;
    return;
  }
  let mapping;
  try {
    mapping = mapMelodyToPositions(selectedSong.notes.map(note => note.midi), stringCount);
  } catch {
    ui.play.disabled = false;
    status('Esta melodia não cabe em ' + stringCount + ' corda sem alterar as notas. Selecione mais cordas.', true);
    updateSongHint();
    return;
  }
  updateSongHint(mapping);
  const song = selectedSong;
  const bpm = Number(ui.speed.value);
  let index = 0;
  ui.stop.disabled = false;
  ui.play.textContent = '♫ Tocando...';
  function next() {
    if (currentToken !== token) return;
    if (index >= song.notes.length) {
      stop();
      status('Boa! Experimente tocar a melodia sem ajuda.');
      return;
    }
    highlightSequenceStep(index);
    const source = song.notes[index];
    const position = mapping.positions[index];
    const milliseconds = 60000 / bpm * source.beats;
    if (position) {
      audio.playNote(position.midi, Math.max(.15, milliseconds / 1000 * .8), .74);
      clearHighlight();
      ui.board.querySelector('[data-string="' + position.stringIndex + '"][data-fret="' + position.fret + '"]')?.classList.add('playing-note');
      ui.current.textContent = position.noteName;
      ui.position.textContent = STRINGS[position.stringIndex][0] + ' · ' + STRINGS[position.stringIndex][1] +
        ' · ' + (position.fret === 0 ? 'corda solta' : 'casa ' + position.fret);
    } else {
      clearHighlight();
      ui.current.textContent = 'Pausa';
      ui.position.textContent = 'Respire e escute o silêncio.';
    }
    index++;
    timer = setTimeout(next, Math.max(100, milliseconds));
  }
  ui.play.disabled = true;
  next();
}
ui.play.addEventListener('click', playSong);
ui.stop.addEventListener('click', () => {
  stop();
  status('Música parada.');
});
function setStringCount(container, count) {
  if (!container || ![1, 2, 3, 4, 5, 6].includes(count)) return;
  if (container === ui.modes) stringCount = count;
  else freeStringCount = count;
  stop();
  syncStringSelectors();
  renderBoard();
  if (view === 'songs') updateSongHint();
  if (view === 'free') updateFreeHint();
}
ui.modes.addEventListener('click', event => {
  const button = event.target.closest('[data-strings]');
  if (button) setStringCount(ui.modes, Number(button.dataset.strings));
});
ui.freeModes.addEventListener('click', event => {
  const button = event.target.closest('[data-strings]');
  if (button) setStringCount(ui.freeModes, Number(button.dataset.strings));
});
ui.speed.addEventListener('change', () => {
  if (timer !== null) {
    stop();
    status('Velocidade alterada. Comece novamente.');
  }
});

function renderChordList() {
  for (const [container, quality] of [
    [ui.majorChordList, 'major'],
    [ui.minorChordList, 'minor']
  ]) {
    container.replaceChildren();
    CHORDS.filter(chord => chord.quality === quality).forEach(chord => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chord-choice';
      button.setAttribute('aria-pressed', String(chord.id === selectedChord.id));
      button.setAttribute('aria-label', chord.name);
      button.textContent = chord.label;
      button.addEventListener('click', () => {
        stop();
        selectedChord = chord;
        renderChordList();
        renderChordInfo();
        renderBoard();
      });
      container.append(button);
    });
  }
}
function renderChordInfo() {
  ui.chordName.textContent = selectedChord.name;
  ui.chordInfo.textContent = 'Cifra: ' + selectedChord.notation + ' · Notas: ' +
    selectedChord.noteNames.join(' · ') + '. A linha de cima é Mi grave; a de baixo é Mi agudo.';
  ui.chordDiagram.replaceChildren();

  const axis = document.createElement('div');
  axis.className = 'chord-grid-axis';
  const axisLabel = document.createElement('span');
  axisLabel.textContent = 'CORDA';
  axis.append(axisLabel);
  const axisFrets = document.createElement('div');
  axisFrets.className = 'chord-row-frets';
  const positiveFrets = selectedChord.frets.filter(fret => fret > 0);
  const first = positiveFrets.length ? Math.min(...positiveFrets) : 1;
  for (let fret = first + 4; fret >= first; fret--) {
    const number = document.createElement('span');
    number.textContent = String(fret);
    axisFrets.append(number);
  }
  axis.append(axisFrets);
  const axisState = document.createElement('span');
  axisState.textContent = 'X/O';
  axis.append(axisState);
  ui.chordDiagram.append(axis);

  for (let index = 0; index < 6; index++) {
    const row = document.createElement('div');
    row.className = 'chord-string-row';
    const label = document.createElement('span');
    label.className = 'chord-row-label';
    label.textContent = STRINGS[index][0] + ' · ' + STRINGS[index][1];
    row.append(label);

    const frets = document.createElement('div');
    frets.className = 'chord-row-frets';
    for (let fret = first + 4; fret >= first; fret--) {
      const cell = document.createElement('div');
      cell.className = 'chord-fret-cell';
      if (selectedChord.frets[index] === fret) {
        const dot = document.createElement('b');
        dot.textContent = String(selectedChord.fingers[index] || '●');
        dot.setAttribute('aria-label', 'Dedo ' + (selectedChord.fingers[index] || 'marcador') +
          ' na casa ' + fret);
        cell.append(dot);
      }
      frets.append(cell);
    }
    row.append(frets);

    const state = document.createElement('span');
    state.className = 'chord-string-state';
    state.textContent = selectedChord.frets[index] < 0 ? 'X' :
      selectedChord.frets[index] === 0 ? 'O' : '';
    state.setAttribute('aria-label', state.textContent === 'X' ? 'Não tocar' :
      state.textContent === 'O' ? 'Corda solta' : 'Corda pressionada');
    row.append(state);
    ui.chordDiagram.append(row);
  }

  const range = document.createElement('p');
  range.className = 'finger-guide';
  range.textContent = 'Corpo à esquerda · casas mais altas à esquerda · casa 0 e cabeça à direita. Mi grave em cima, Mi agudo embaixo.';
  ui.chordDiagram.append(range);
  const fingers = document.createElement('p');
  fingers.className = 'finger-guide';
  fingers.textContent = 'Dedos: ' + selectedChord.fingers.map((number, index) =>
    number ? STRINGS[index][0] + ' = ' + number : null).filter(Boolean).join(' · ') +
    (selectedChord.barre ? ' · Pestana na casa ' + selectedChord.barre.fret : ' · Sem pestana');
  ui.chordDiagram.append(fingers);
}
ui.chordAudio.addEventListener('click', async () => {
  stop();
  const currentToken = token;
  if (!await unlock() || currentToken !== token) return;
  selectedChord.notes.forEach(note => {
    if (note !== null) audio.playNote(note, .95, .48);
  });
  status('Acorde tocando: ' + selectedChord.name);
});
window.addEventListener('pagehide', () => {
  stop();
  void audio.destroy();
});

syncOrientationGate();
renderSongs();
renderChordList();
renderChordInfo();
syncStringSelectors();
renderBoard();
updateSongHint();
updateFreeHint();
