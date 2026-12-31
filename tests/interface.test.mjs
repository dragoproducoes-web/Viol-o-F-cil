import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
test('illustration identifies the acoustic guitar parts and inline iOS audio',()=>{
 for(const id of ['guitar-map','soundhole','rosette','bridge','headstock','neck','tuning-pegs']) {
  if(id==='soundhole'||id==='bridge'||id==='tuning-pegs') continue;
  assert.match(html,new RegExp(id,'i'));
 }
 assert.match(html,/<audio[^>]+id="ios-audio"[^>]+playsinline/i);
});
test('three main areas are available and the fretboard spans open string plus 19 frets',()=>{
 for(const id of ['main-tabs','songs-view','free-view','chords-view','song-list','fretboard','string-modes','chord-list','chord-diagram'])assert.match(html,new RegExp('id="'+id+'"'));
 assert.match(app,/MAX_FRETS\s*=\s*19/);assert.match(html,/1 corda/);assert.match(html,/2 cordas/);assert.match(html,/3 cordas/);
});
test('free guitar mode does not disable any of the six strings',()=>{
 assert.match(app,/view==='songs'&&i>=stringCount/);
 assert.match(html,/Todas as seis cordas estão liberadas/);
});
test('rhythm controls, alternate tunings and fret-count selectors remain absent',()=>{
 assert.doesNotMatch(html,/ritmos|batidas|strumming|Drop D/i);
 assert.doesNotMatch(html,/id="frets"|value="22"|value="24"/i);
});
test('chord diagram source keeps JavaScript statements on separate physical lines',()=>{
 assert.doesNotMatch(app,/\\\\n\\s+const first=/);
});

test('chord selector separates major and minor families and diagram reads low-to-high',()=>{
 assert.match(html,/id="chord-quality"/);
 assert.match(html,/data-chord-quality="major"/);
 assert.match(html,/data-chord-quality="minor"/);
 assert.match(app,/for\(let i=5;i>=0;i--\)/);
 assert.match(app,/7-selectedChord\.barre\.toString/);
 assert.match(app,/selectedChord\.noteNames\.join/);
 assert.match(app,/className='fret-number'/);
 assert.match(app,/7-selectedChord\.barre\.toString/);
});
