import test from 'node:test';
import assert from 'node:assert/strict';
import { CHORDS, getChord } from '../src/chords.js';
import { STRING_OPEN_MIDI } from '../src/music.js';

test('every chord uses the same high-to-low string order as the fretboard', () => {
  assert.deepEqual(STRING_OPEN_MIDI, [64, 59, 55, 50, 45, 40]);
  assert.equal(getChord('E-major').frets.join(','), '0,2,2,1,0,0');
  assert.equal(getChord('E-minor').frets.join(','), '0,2,2,0,0,0');
  assert.equal(getChord('A-major').frets.join(','), '0,2,2,2,0,-1');
  assert.equal(getChord('A-minor').frets.join(','), '0,1,2,2,0,-1');
});

test('C and F chord shapes are physically valid movable guitar forms', () => {
  assert.deepEqual(getChord('C-major').frets, [3,5,5,5,3,-1]);
  assert.deepEqual(getChord('C-minor').frets, [3,4,5,5,3,-1]);
  assert.deepEqual(getChord('F-major').frets, [1,1,3,3,2,1]);
  assert.deepEqual(getChord('C-major').barre, { fret: 3, fromString: 0, toString: 4, finger: 1 });
  assert.deepEqual(getChord('F-major').barre, { fret: 1, fromString: 0, toString: 5, finger: 1 });
});

test('each chord finger number matches its fretted positions and barre', () => {
  for (const chord of CHORDS) {
    assert.equal(chord.frets.length, 6, chord.label);
    assert.equal(chord.fingers.length, 6, chord.label);
    chord.frets.forEach((fret, stringIndex) => {
      const finger = chord.fingers[stringIndex];
      if (fret <= 0) assert.equal(finger, 0, chord.label + ' open or muted string');
      else assert.ok(finger >= 1 && finger <= 4, chord.label + ' fretted string');
    });
    if (chord.barre) {
      assert.equal(chord.barre.finger, 1, chord.label);
      assert.ok(chord.barre.fromString <= chord.barre.toString, chord.label);
      for (let i = chord.barre.fromString; i <= chord.barre.toString; i++) {
        if (chord.frets[i] === chord.barre.fret) assert.equal(chord.fingers[i], 1, chord.label + ' barre finger');
      }
    }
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
