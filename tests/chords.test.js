import test from 'node:test';
import assert from 'node:assert/strict';
import { CHORDS, getChord } from '../src/chords.js';

test('dicionário contém 24 tríades maiores e menores', () => {
  assert.equal(CHORDS.length, 24);
  assert.equal(new Set(CHORDS.map(chord => chord.id)).size, 24);
});

test('cada digitação produz a tríade correta e mantém seis cordas', () => {
  for (const chord of CHORDS) {
    assert.equal(chord.frets.length, 6, chord.id);
    assert.equal(chord.fingers.length, 6, chord.id);
    assert.equal(chord.notes.length, 6, chord.id);
    const pcs = chord.notes.filter(Number.isInteger).map(note => note % 12);
    const expected = chord.quality === 'major' ? [0,4,7] : [0,3,7];
    for (const interval of expected) assert.ok(pcs.includes((chord.rootMidi + interval) % 12), chord.id + ' missing interval ' + interval);
    assert.ok(pcs.every(pc => expected.includes((pc - chord.rootMidi % 12 + 12) % 12)), chord.id + ' has a non-chord tone');
  }
});

test('formas abertas clássicas estão corretas', () => {
  assert.equal(getChord('C-major').notation, 'x32010');
  assert.equal(getChord('D-major').notation, 'xx0232');
  assert.equal(getChord('D-minor').notation, 'xx0231');
  assert.equal(getChord('G-major').notation, '320003');
  assert.equal(getChord('A-major').notation, 'x02220');
  assert.equal(getChord('A-minor').notation, 'x02210');
  assert.equal(getChord('E-major').notation, '022100');
  assert.equal(getChord('E-minor').notation, '022000');
});
