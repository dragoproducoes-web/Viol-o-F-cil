import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const music=readFileSync(new URL('../src/music.js',import.meta.url),'utf8');
test('imagem raster horizontal da biblioteca substitui o SVG improvisado',()=>{
 assert.match(html,/assets\/conheca-seu-violao\.(jpg|png|webp)/i);
 assert.doesNotMatch(html,/violao-acustico\.svg/i);
 assert.doesNotMatch(html,/data-parts=/i);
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
test('diagramas de acordes são horizontais na ordem grave→aguda',()=>{
 assert.match(app,/chord-string-row/);assert.match(app,/for\s*\(let index\s*=\s*0;\s*index\s*<\s*6;\s*index\+\+\)/);
});
test('HTML mantém a saída inline de áudio necessária ao iOS',()=>{
 assert.match(html,/<audio[^>]+id="ios-audio"[^>]+playsinline/i);
});
