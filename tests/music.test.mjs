import test from 'node:test';
import assert from 'node:assert/strict';
import { STRING_OPEN_MIDI, SONGS, mapMelodyToPositions } from '../src/music.js';

test('standard guitar tuning is visual high-to-low string order', () => {
  assert.deepEqual(STRING_OPEN_MIDI, [64, 59, 55, 50, 45, 40]);
});

test('starter library includes Brazilian and international familiar melodies', () => {
  const titles = SONGS.map(song => song.title);
  for (const title of [
    'Parabéns pra você', 'Brilha, Brilha Estrelinha', 'Old MacDonald',
    'Ciranda, Cirandinha', 'Peixe Vivo', 'Mary Had a Little Lamb',
    'Frère Jacques', 'Ode à Alegria'
  ]) assert.ok(titles.includes(title), `missing ${title}`);
  assert.ok(SONGS.every(song => Array.isArray(song.notes) && song.notes.length > 0));
  assert.ok(SONGS.every(song => song.notes.every(note => Number.isInteger(note.midi) && note.beats > 0)));
  assert.ok(SONGS.every(song => !('lyrics' in song)));
});

test('one-string mapping keeps all notes on the first string and preserves intervals', () => {
  const source = [60, 62, 64, 65, 67, 65, 64, 62, 60];
  const result = mapMelodyToPositions(source, 1);
  assert.equal(result.positions.length, source.length);
  assert.ok(result.positions.every(p => p.stringIndex === 0 && p.fret >= 0 && p.fret <= 19));
  const mapped = result.positions.map(p => p.midi);
  for (let i = 1; i < source.length; i++) {
    assert.equal(mapped[i] - mapped[i - 1], source[i] - source[i - 1]);
  }
  assert.ok(result.positions.every((p, i) => p.midi === source[i] + result.transposeSemitones));
});

test('two- and three-string mapping never uses a disabled string or an invalid fret', () => {
  const source = [60, 62, 64, 65, 67, 69, 67, 65, 64, 62, 60];
  for (const count of [2, 3]) {
    const result = mapMelodyToPositions(source, count);
    assert.equal(result.positions.length, source.length);
    assert.ok(result.positions.every(p => p.stringIndex >= 0 && p.stringIndex < count));
    assert.ok(result.positions.every(p => Number.isInteger(p.fret) && p.fret >= 0 && p.fret <= 19));
    assert.ok(result.positions.every((p, i) => p.midi === source[i] + result.transposeSemitones));
  }
});

test('invalid string counts and empty melodies are rejected', () => {
  assert.throws(() => mapMelodyToPositions([60, 62], 0), /string/i);
  assert.throws(() => mapMelodyToPositions([60, 62], 4), /string/i);
  assert.throws(() => mapMelodyToPositions([], 1), /note|melody/i);
});