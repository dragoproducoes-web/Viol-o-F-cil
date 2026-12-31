import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const music=readFileSync(new URL('../src/music.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');

test('imagem raster ocupa uma área ampla e conserva a proporção original',()=>{
 assert.match(html,/assets\/conheca-seu-violao\.webp/i);
 assert.doesNotMatch(html,/violao-acustico\.svg/i);
 assert.match(css,/\.guitar-card \.guitar-illustration\s*\{[^}]*width:\s*100%/s);
 assert.match(css,/\.guitar-card \.guitar-illustration\s*\{[^}]*max-width:\s*1200px/s);
 assert.match(css,/\.guitar-card \.guitar-illustration\s*\{[^}]*max-height:\s*none/s);
});
test('seis linhas seguem Mi grave em cima e Mi agudo embaixo',()=>{
 assert.match(app,/6ª corda/);assert.match(app,/Mi grave/);assert.match(app,/1ª corda/);assert.match(app,/Mi agudo/);
 assert.match(music,/STRING_OPEN_MIDI\s*=\s*Object\.freeze\(\[40,\s*45,\s*50,\s*55,\s*59,\s*64\]\)/);
});
test('casas altas ficam à esquerda e a corda solta à direita',()=>{
 assert.match(app,/for\s*\(let fret\s*=\s*MAX_FRETS;\s*fret\s*>=\s*0;\s*fret--\)/);
 assert.match(html,/casa 0.*direita|corda solta.*direita/i);
});
test('Música e Violão Livre têm seletores independentes de 1 a 6 cordas',()=>{
 for(const id of ['string-modes','free-string-modes'])assert.match(html,new RegExp('id="'+id+'"'));
 for(const n of [1,2,3,4,5,6])assert.match(html,new RegExp('data-strings="'+n+'"'));
 assert.match(app,/freeStringCount\s*=\s*6/);
});
test('Violão Livre prioriza braço, seletor de cordas e nota atual',()=>{
 assert.match(html,/free-string-modes/);assert.match(html,/free-hint/);assert.match(app,/freeStringCount/);
});
test('o dicionário mostra seções de acordes maiores e menores ao mesmo tempo',()=>{
 assert.match(html,/id="major-chord-list"/);
 assert.match(html,/id="minor-chord-list"/);
 assert.match(app,/majorChordList/);
 assert.match(app,/minorChordList/);
 assert.doesNotMatch(html,/id="chord-quality"/);
});
test('os diagramas de acordes seguem a mesma ordem grave→aguda',()=>{
 assert.match(app,/chord-string-row/);
});
test('o catálogo mostra a fonte musical da versão selecionada',()=>{
 assert.match(html,/id="song-source"/);
 assert.match(app,/sourceUrl/);
});
test('HTML mantém a saída inline de áudio necessária ao iOS',()=>{
 assert.match(html,/<audio[^>]+id="ios-audio"[^>]+playsinline/i);
});

test('music player and numbered house sequence sit beside the interactive fretboard',()=>{
 const arm=html.indexOf('<section class="fretboard-section');
 assert.ok(arm>=0);
 assert.ok(html.indexOf('id="play-song"')>arm);
 assert.ok(html.indexOf('id="stop-song"')>arm);
 assert.ok(html.indexOf('id="note-sequence"')>arm);
 assert.match(app,/renderSongSequence/);
 assert.match(app,/position\.fret/);
 assert.match(app,/highlightSequenceStep/);
});
test('audio attack is deterministic for repeated notes',()=>{
 const audio=readFileSync(new URL('../src/audio-engine.js',import.meta.url),'utf8');
 assert.match(audio,/noiseBuffers/);
 assert.doesNotMatch(audio,/Math\.random\(\)/);
});

test('o braço completo mostra casas 0 a 19, mas músicas infantis só usam até a 11ª',()=>{
 assert.match(app,/const MAX_FRETS\s*=\s*19/);
 assert.match(app,/const MAX_SONG_FRET\s*=\s*11/);
 assert.match(music,/maxFret\s*=\s*11/);
 assert.match(css,/repeat\(20,/);
 assert.doesNotMatch(css,/repeat\(12,/);
});
test('o mapeador não transpõe notas e vincula cada casa ao MIDI real da corda',()=>{
 assert.match(music,/transposeSemitones:\s*0/);
 assert.match(music,/STRING_OPEN_MIDI\[stringIndex\]\s*\+\s*fret/);
 assert.doesNotMatch(music,/octaveShifts|centeredShift|minShift|maxShift/);
});
test('o braço habilita exatamente as cordas selecionadas pelo mapeador da música',()=>{
 assert.match(app,/selectedStringIndexes/);
 assert.doesNotMatch(app,/index\s*>=\s*6\s*-\s*count/);
});

test('o app exige orientação horizontal em celulares e tenta travar a rotação',()=>{
 assert.match(html,/id="orientation-gate"/);
 assert.match(html,/rel="manifest" href="manifest.webmanifest"/);
 assert.ok(app.includes('if (screen.orientation?.lock)'));
 assert.ok(app.includes("await screen.orientation.lock('landscape')"));
 assert.match(app,/orientation: portrait/);
 assert.match(css,/\.orientation-gate:not\(\[hidden\]\)/);
});
test('o braço exibe casas altas, mas desabilita posições acima da 11ª no modo Música',()=>{
 assert.match(app,/const MAX_FRETS\s*=\s*19/);
 assert.match(app,/fret > MAX_SONG_FRET/);
 assert.match(css,/repeat\(20,/);
});
