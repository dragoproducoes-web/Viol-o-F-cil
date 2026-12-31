import test from 'node:test';
import assert from 'node:assert/strict';
import { CHORDS, getChord } from '../src/chords.js';
import { STRING_OPEN_MIDI } from '../src/music.js';

test('every chord uses the same high-to-low string order as the fretboard', () => {
  assert.deepEqual(STRING_OPEN_MIDI, [64, 59, 55, 50, 45, 40]);
  assert.deepEqual(getChord('E-major').frets, [0,0,1,2,2,0]);
  assert.deepEqual(getChord('E-minor').frets, [0,0,0,2,2,0]);
  assert.deepEqual(getChord('A-major').frets, [0,2,2,2,0,-1]);
  assert.deepEqual(getChord('A-minor').frets, [0,1,2,2,0,-1]);
});

test('C and F chord shapes use low-position, playable movable forms', () => {
  assert.deepEqual(getChord('C-major').frets, [3,5,5,5,3,-1]);
  assert.deepEqual(getChord('C-minor').frets, [3,4,5,5,3,-1]);
  assert.deepEqual(getChord('F-major').frets, [1,1,2,3,3,1]);
  assert.deepEqual(getChord('C-major').barre, { fret: 3, fromString: 0, toString: 4, finger: 1 });
  assert.deepEqual(getChord('F-major').barre, { fret: 1, fromString: 0, toString: 5, finger: 1 });
});

test('movable E and A forms assign fingers without confusing the barre with upper frets', () => {
  assert.deepEqual(getChord('C-major').fingers, [1,2,3,4,1,0]);
  assert.deepEqual(getChord('C-minor').fingers, [1,2,4,3,1,0]);
  assert.deepEqual(getChord('F-major').fingers, [1,1,2,4,3,1]);
  assert.deepEqual(getChord('E-major').fingers, [0,0,1,3,2,0]);
  assert.deepEqual(getChord('A-minor').fingers, [0,1,3,2,0,0]);
});

test('every barre covers the strings held by its index finger', () => {
  for (const chord of CHORDS) {
    if (!chord.barre) continue;
    assert.equal(chord.barre.finger, 1, chord.label);
    assert.ok(chord.barre.fromString <= chord.barre.toString, chord.label);
    assert.ok(chord.frets[chord.barre.fromString] === chord.barre.fret, chord.label);
    assert.ok(chord.frets[chord.barre.toString] === chord.barre.fret, chord.label);
  }
});

test('all 24 chord voicings contain exactly the intended major or minor triad pitch classes', () => {
  assert.equal(CHORDS.length, 24);
  for (const chord of CHORDS) {
    const pitchClasses = chord.notes.filter(Number.isInteger).map(note => note % 12);
    const root = chord.rootMidi % 12;
    const third = (root + (chord.quality === 'major' ? 4 : 3)) % 12;
    const fifth = (root + 7) % 12;
    assert.ok(pitchClasses.includes(root), chord.label + ' root');
    assert.ok(pitchClasses.includes(third), chord.label + ' third');
    assert.ok(pitchClasses.includes(fifth), chord.label + ' fifth');
    assert.ok(pitchClasses.every(pc => [root, third, fifth].includes(pc)), chord.label + ' contains no foreign pitch');
  }
});

test('common beginner chords use open first-position voicings instead of unnecessary barres', () => {
  const expected = {
    'C-major': [0,1,0,2,3,-1],
    'D-major': [2,3,2,0,-1,-1],
    'D-minor': [1,3,2,0,-1,-1],
    'G-major': [3,0,0,0,2,3]
  };
  for (const [id, frets] of Object.entries(expected)) {
    assert.deepEqual(getChord(id).frets, frets, id);
    assert.equal(getChord(id).barre, null, id);
  }
});
