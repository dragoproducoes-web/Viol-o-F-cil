import test from 'node:test';
import assert from 'node:assert/strict';
import { STRING_OPEN_MIDI, SONGS, mapMelodyToPositions } from '../src/music.js';

test('standard guitar tuning is visual high-to-low string order', () => {
  assert.deepEqual(STRING_OPEN_MIDI, [64, 59, 55, 50, 45, 40]);
});
test('starter library includes Brazilian and international familiar melodies', () => {
  const titles = SONGS.map(song => song.title);
  for (const title of ['Parabéns pra você','Brilha, Brilha Estrelinha','Old MacDonald','Ciranda, Cirandinha',
    'Terezinha de Jesus','Peixe Vivo','Mary Had a Little Lamb','Frère Jacques','Ode à Alegria']) {
    assert.ok(titles.includes(title), 'missing ' + title);
  }
  assert.ok(SONGS.every(song => Array.isArray(song.notes) && song.notes.length > 0));
  assert.ok(SONGS.every(song => song.notes.every(note => (note.midi === null || Number.isInteger(note.midi)) && note.beats > 0)));
  assert.ok(SONGS.every(song => !('lyrics' in song)));
});
test('one-string mapping keeps notes on the first string and preserves intervals', () => {
  const source = [60,62,64,65,67,65,64,62,60];
  const result = mapMelodyToPositions(source, 1);
  assert.equal(result.positions.length, source.length);
  assert.ok(result.positions.every(p => p.stringIndex === 0 && p.fret >= 0 && p.fret <= 19));
  const mapped = result.positions.map(p => p.midi);
  for (let i=1;i<source.length;i++) assert.equal(mapped[i]-mapped[i-1], source[i]-source[i-1]);
  assert.ok(result.positions.every((p,i) => p.midi === source[i] + result.transposeSemitones));
});
test('two- and three-string mapping never uses a disabled string or invalid fret', () => {
  const source = [60,62,64,65,67,69,67,65,64,62,60];
  for (const count of [2,3]) {
    const result = mapMelodyToPositions(source,count);
    assert.equal(result.positions.length,source.length);
    assert.ok(result.positions.every(p => p.stringIndex >= 0 && p.stringIndex < count));
    assert.ok(result.positions.every(p => Number.isInteger(p.fret) && p.fret >= 0 && p.fret <= 19));
    assert.ok(result.positions.every((p,i) => p.midi === source[i] + result.transposeSemitones));
  }
});
test('invalid string counts and empty melodies are rejected', () => {
  assert.throws(() => mapMelodyToPositions([60,62],0),/string/i);
  assert.throws(() => mapMelodyToPositions([60,62],4),/string/i);
  assert.throws(() => mapMelodyToPositions([],1),/note|melody/i);
});
test('every starter song can be mapped using one, two or three strings', () => {
  for (const song of SONGS) {
    const notes = song.notes.map(note => note.midi);
    for (const count of [1,2,3]) {
      const mapped = mapMelodyToPositions(notes,count);
      assert.equal(mapped.positions.length,notes.length,song.title + ' with ' + count + ' strings');
      assert.ok(mapped.positions.every(position => position === null || (position.stringIndex < count && position.fret <= 19)),song.title + ' with ' + count + ' strings');
    }
  }
});
test('traditional melodies use grounded opening note contours', () => {
  const byTitle = new Map(SONGS.map(song => [song.title,song.notes.map(note => note.midi)]));
  assert.deepEqual(byTitle.get('Old MacDonald').slice(0,7),[67,67,67,62,64,64,62]);
  assert.deepEqual(byTitle.get('Ciranda, Cirandinha').slice(0,8),[71,67,65,62,64,60,62,59]);
  assert.equal(byTitle.get('Ciranda, Cirandinha')[9], null);
  assert.deepEqual(byTitle.get('Terezinha de Jesus').slice(0,7),[55,59,64,64,55,59,64]);
  assert.deepEqual(byTitle.get('Peixe Vivo').slice(0,7),[64,64,64,67,69,71,72]);
});

test('rests preserve their duration slot without receiving a fretboard position', () => {
  const result = mapMelodyToPositions([60, 62, null, 64, 62], 1);
  assert.equal(result.positions.length, 5);
  assert.equal(result.positions[2], null);
  assert.equal(result.positions[3].midi - result.positions[0].midi, 4);
});

test('every melody pause preserves its time slot and has no guitar position', () => {
  const result = mapMelodyToPositions([60, 62, null, 64, 62], 1);
  assert.equal(result.positions.length, 5);
  assert.equal(result.positions[2], null);
  assert.equal(result.positions[3].midi - result.positions[0].midi, 4);
});
