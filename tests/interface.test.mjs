import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');

test('page contains a complete named acoustic-guitar illustration and inline audio element', () => {
  for (const id of ['guitar-map', 'soundhole', 'rosette', 'bridge', 'headstock', 'neck', 'tuning-pegs']) {
    assert.match(html, new RegExp(id, 'i'), `missing ${id}`);
  }
  assert.match(html, /<audio[^>]+id="ios-audio"[^>]+playsinline/i);
  assert.match(html, /Cabeça: onde ficam as tarraxas/i);
  assert.match(html, /Braço: onde ficam as casas e cordas/i);
});

test('page exposes song selection, 1/2/3-string modes and listen/stop controls', () => {
  for (const id of ['song-list', 'fretboard', 'string-modes', 'play-song', 'stop-song', 'sound-status']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing ${id}`);
  }
  assert.match(html, /1 corda/i);
  assert.match(html, /2 cordas/i);
  assert.match(html, /3 cordas/i);
  assert.match(app, /MAX_FRETS\s*=\s*19/);
});

test('rhythm section, alternate tunings and fret-count selector are absent', () => {
  assert.doesNotMatch(html, /ritmos|batidas|strumming|Drop D/i);
  assert.doesNotMatch(html, /id="frets"|value="22"|value="24"/i);
  assert.doesNotMatch(app, /renderRhythms|strum\(/i);
});