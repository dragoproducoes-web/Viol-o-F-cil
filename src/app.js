import { SONGS, STRING_OPEN_MIDI, mapMelodyToPositions } from './music.js';
import { GuitarAudio } from './audio-engine.js';

const MAX_FRETS = 19;
const STRING_LABELS = [
  { name: '1ª corda', note: 'Mi agudo', short: 'E4' },
  { name: '2ª corda', note: 'Si', short: 'B3' },
  { name: '3ª corda', note: 'Sol', short: 'G3' },
  { name: '4ª corda', note: 'Ré', short: 'D3' },
  { name: '5ª corda', note: 'Lá', short: 'A2' },
  { name: '6ª corda', note: 'Mi grave', short: 'E2' }
];
const SONG_ICONS = { Brasil: '🪇', Mundo: '🌎' };
const elements = {
  songList: document.getElementById('song-list'),
  fretboard: document.getElementById('fretboard'),
  play: document.getElementById('play-song'),
  stop: document.getElementById('stop-song'),
  speed: document.getElementById('speed'),
  status: document.getElementById('sound-status'),
  currentNote: document.getElementById('current-note'),
  currentPosition: document.getElementById('current-position'),
  noteOrb: document.getElementById('note-orb'),
  audio: document.getElementById('ios-audio'),
  stringModes: document.getElementById('string-modes')
};
const audio = new GuitarAudio({ audioElement: elements.audio });
let selectedSong = SONGS[0];
let stringCount = 1;
let playbackTimer = null;
let playbackToken = 0;

function setStatus(message, isError = false) {
  elements.status.textContent = message;
  elements.status.classList.toggle('error', isError);
}

function clearCurrentHighlight() {
  document.querySelectorAll('.fret-cell.playing-note').forEach(cell => cell.classList.remove('playing-note'));
}

function stopPlayback({ resetMessage = false } = {}) {
  playbackToken += 1;
  if (playbackTimer !== null) window.clearTimeout(playbackTimer);
  playbackTimer = null;
  audio.stopAll();
  elements.stop.disabled = true;
  elements.play.disabled = false;
  elements.play.textContent = '▶ Ouvir e ver';
  clearCurrentHighlight();
  if (resetMessage) {
    elements.currentNote.textContent = 'Vamos começar!';
    elements.currentPosition.textContent = 'Escolha uma música ou toque no braço.';
  }
}

function renderSongs() {
  elements.songList.replaceChildren();
  SONGS.forEach(song => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'song-choice';
    button.setAttribute('aria-pressed', String(song.id === selectedSong.id));
    const icon = document.createElement('span');
    icon.className = 'song-emoji';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = SONG_ICONS[song.region] || '🎶';
    const copy = document.createElement('span');
    copy.className = 'song-copy';
    const title = document.createElement('span');
    title.className = 'song-title';
    title.textContent = song.title;
    const meta = document.createElement('span');
    meta.className = 'song-meta';
    meta.textContent = song.level;
    copy.append(title, meta);
    button.append(icon, copy);
    button.addEventListener('click', () => {
      stopPlayback({ resetMessage: true });
      selectedSong = song;
      renderSongs();
      renderFretboard();
      setStatus('Música escolhida! Aperte “Ouvir e ver” para acompanhar.');
    });
    elements.songList.append(button);
  });
}

function getSongMapping() {
  return mapMelodyToPositions(selectedSong.notes.map(note => note.midi), stringCount, MAX_FRETS);
}

function createFretLabel(text, fret) {
  const label = document.createElement('div');
  label.className = 'fret-label';
  label.textContent = text;
  label.dataset.fret = String(fret);
  if (fret === 0) label.title = 'Corda solta, sem apertar nenhuma casa';
  return label;
}

function renderFretboard() {
  const mapping = getSongMapping();
  elements.fretboard.replaceChildren();
  elements.fretboard.append(createFretLabel('CORDA', -1));
  for (let fret = 0; fret <= MAX_FRETS; fret += 1) {
    elements.fretboard.append(createFretLabel(fret === 0 ? 'SOLTA' : String(fret), fret));
  }

  const suggestedCells = new Map();
  mapping.positions.forEach(position => {
    if (!position) return;
    const key = position.stringIndex + ':' + position.fret;
    if (!suggestedCells.has(key)) suggestedCells.set(key, position.noteName.replace(/-?\d+$/, ''));
  });

  STRING_OPEN_MIDI.forEach((openMidi, stringIndex) => {
    const label = document.createElement('div');
    label.className = 'string-label';
    const name = document.createElement('span');
    name.textContent = STRING_LABELS[stringIndex].name;
    const note = document.createElement('small');
    note.textContent = STRING_LABELS[stringIndex].note + ' · ' + STRING_LABELS[stringIndex].short;
    label.append(name, note);
    elements.fretboard.append(label);

    for (let fret = 0; fret <= MAX_FRETS; fret += 1) {
      const midi = openMidi + fret;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'fret-cell' + (fret === 0 ? ' open-cell' : '');
      cell.dataset.string = String(stringIndex);
      cell.dataset.fret = String(fret);
      cell.style.setProperty('--string-width', [1.2, 1.5, 1.9, 2.3, 2.7, 3.1][stringIndex] + 'px');
      cell.setAttribute('aria-label', STRING_LABELS[stringIndex].name + ', ' + (fret === 0 ? 'corda solta' : 'casa ' + fret) + ', nota MIDI ' + midi);
      cell.disabled = stringIndex >= stringCount;

      const suggestedName = suggestedCells.get(stringIndex + ':' + fret);
      const dot = document.createElement('span');
      dot.className = 'note-dot';
      dot.setAttribute('aria-hidden', 'true');
      dot.textContent = suggestedName || '';
      if (suggestedName) {
        cell.classList.add('active-note');
        cell.title = 'Nota da música: ' + suggestedName;
      }
      cell.append(dot);
      cell.addEventListener('click', () => playManualNote(midi, stringIndex, fret));
      elements.fretboard.append(cell);
    }
  });
}

function noteNameForMidi(midi) {
  const names = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  return names[midi % 12] + (Math.floor(midi / 12) - 1);
}

function highlightPosition(position) {
  clearCurrentHighlight();
  const selector = '.fret-cell[data-string="' + position.stringIndex + '"][data-fret="' + position.fret + '"]';
  const cell = elements.fretboard.querySelector(selector);
  if (cell) {
    cell.classList.add('playing-note');
    const board = elements.fretboard.closest('.fretboard-scroll');
    const rect = cell.getBoundingClientRect();
    const boardRect = board.getBoundingClientRect();
    if (rect.left < boardRect.left || rect.right > boardRect.right) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      cell.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest', inline: 'nearest' });
    }
  }
  elements.currentNote.textContent = position.noteName;
  elements.noteOrb.textContent = '♪';
  elements.currentPosition.textContent = STRING_LABELS[position.stringIndex].name + ' · ' +
    (position.fret === 0 ? 'corda solta' : 'casa ' + position.fret);
}

async function unlockAudioFromGesture() {
  // Called directly from click/touch handlers so play() and resume() stay in the gesture path.
  try {
    const promise = audio.unlock();
    await promise;
    setStatus('Som ligado! Agora é só tocar.');
    return true;
  } catch (error) {
    setStatus((error && error.message ? error.message : 'O som não foi liberado.') + ' Toque novamente para tentar.', true);
    return false;
  }
}

async function playManualNote(midi, stringIndex, fret) {
  stopPlayback();
  const actionToken = playbackToken;
  const unlocked = await unlockAudioFromGesture();
  if (actionToken !== playbackToken || !unlocked) return;
  const position = { midi, stringIndex, fret, noteName: noteNameForMidi(midi) };
  try {
    audio.playNote(midi, 0.8, 0.76);
    highlightPosition(position);
  } catch (error) {
    setStatus(error.message, true);
  }
}

async function startSong() {
  stopPlayback();
  const token = playbackToken;
  elements.play.disabled = true;
  const unlocked = await unlockAudioFromGesture();
  if (token !== playbackToken) return;
  if (!unlocked) {
    elements.play.disabled = false;
    return;
  }

  const mapping = getSongMapping();
  const song = selectedSong;
  const bpm = Number(elements.speed.value);
  let index = 0;
  elements.play.textContent = '♫ Tocando...';
  elements.stop.disabled = false;

  const playNext = () => {
    if (token !== playbackToken) return;
    if (index >= song.notes.length) {
      stopPlayback();
      setStatus('Muito bem! Que tal ouvir mais uma vez ou tentar tocar sozinho?');
      return;
    }
    const sourceNote = song.notes[index];
    const position = mapping.positions[index];
    const beatMs = 60000 / bpm;
    const noteMs = Math.max(100, sourceNote.beats * beatMs);
    try {
      if (position === null) {
        clearCurrentHighlight();
        elements.currentNote.textContent = 'Pausa';
        elements.noteOrb.textContent = '…';
        elements.currentPosition.textContent = 'Respire e escute o silêncio.';
        setStatus('Uma pequena pausa na melodia.');
      } else {
        audio.playNote(position.midi, Math.max(0.16, noteMs / 1000 * 0.82), 0.74);
        highlightPosition(position);
        setStatus('Nota ' + (index + 1) + ' de ' + song.notes.length + ' · acompanhe a bolinha!');
      }
    } catch (error) {
      stopPlayback();
      setStatus(error.message, true);
      return;
    }
    index += 1;
    playbackTimer = window.setTimeout(playNext, noteMs);
  };
  elements.play.disabled = true;
  playNext();
}

function setStringCount(nextCount) {
  if (![1, 2, 3].includes(nextCount) || stringCount === nextCount) return;
  stopPlayback({ resetMessage: true });
  stringCount = nextCount;
  elements.stringModes.querySelectorAll('[data-strings]').forEach(button => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.strings) === stringCount));
  });
  renderFretboard();
  setStatus('Agora você pode tocar nas ' + stringCount + ' ' + (stringCount === 1 ? 'corda aguda' : 'cordas agudas') + ' iluminadas.');
}

elements.play.addEventListener('click', startSong);
elements.stop.addEventListener('click', () => {
  stopPlayback();
  setStatus('Música parada. Pode tentar tocar você mesmo!');
});
elements.stringModes.querySelectorAll('[data-strings]').forEach(button => {
  button.addEventListener('click', () => setStringCount(Number(button.dataset.strings)));
});
elements.speed.addEventListener('change', () => {
  if (playbackTimer !== null) {
    stopPlayback();
    setStatus('Velocidade alterada. Aperte “Ouvir e ver” para começar de novo.');
  }
});
window.addEventListener('pagehide', () => {
  stopPlayback();
  void audio.destroy();
});

renderSongs();
renderFretboard();
