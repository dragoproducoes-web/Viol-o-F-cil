import { SONGS, STRING_OPEN_MIDI, mapMelodyToPositions, noteName } from './music.js';
import { CHORDS } from './chords.js';
import { GuitarAudio } from './audio-engine.js';
const MAX_FRETS=19;
const STRINGS=[['1ª corda','Mi agudo','E4'],['2ª corda','Si','B3'],['3ª corda','Sol','G3'],['4ª corda','Ré','D3'],['5ª corda','Lá','A2'],['6ª corda','Mi grave','E2']];
const $=id=>document.getElementById(id);
const ui={tabs:$('main-tabs'),songList:$('song-list'),board:$('fretboard'),play:$('play-song'),stop:$('stop-song'),speed:$('speed'),status:$('sound-status'),current:$('current-note'),position:$('current-position'),orb:$('note-orb'),audio:$('ios-audio'),modes:$('string-modes'),chordList:$('chord-list'),chordQuality:$('chord-quality'),chordInfo:$('chord-info'),chordName:$('chord-name'),chordDiagram:$('chord-diagram'),chordAudio:$('play-chord'),freeHint:$('free-hint')};
const audio=new GuitarAudio({audioElement:ui.audio});
let view='songs',selectedSong=SONGS[0],stringCount=1,selectedChord=CHORDS[0],chordQuality='major',timer=null,token=0;
function status(message,error=false){ui.status.textContent=message;ui.status.classList.toggle('error',error);}
function stop(){token++;if(timer!==null)clearTimeout(timer);timer=null;audio.stopAll();ui.stop.disabled=true;ui.play.disabled=false;ui.play.textContent='▶ Ouvir e ver';clearHighlight();}
function clearHighlight(){ui.board.querySelectorAll('.playing-note').forEach(n=>n.classList.remove('playing-note'));}
function setView(next){stop();view=next;document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));document.querySelectorAll('.view-panel').forEach(p=>p.hidden=p.id!==(view==='songs'?'songs-view':view==='free'?'free-view':'chords-view'));renderBoard();if(view==='free')status('Violão Livre: toque qualquer corda e casa.');}
ui.tabs.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)setView(b.dataset.view);});
function renderSongs(){ui.songList.replaceChildren();SONGS.forEach(s=>{const b=document.createElement('button');b.className='song-choice';b.type='button';b.setAttribute('aria-pressed',String(s.id===selectedSong.id));b.innerHTML='<span class="song-emoji" aria-hidden="true">'+(s.region==='Brasil'?'🪇':'🌎')+'</span><span class="song-copy"><span class="song-title"></span><span class="song-meta"></span></span>';b.querySelector('.song-title').textContent=s.title;b.querySelector('.song-meta').textContent=s.region+' · '+s.level;b.addEventListener('click',()=>{stop();selectedSong=s;renderSongs();renderBoard();status('Música selecionada. Aperte Ouvir e ver.');});ui.songList.append(b);});}
function renderBoard(){ui.board.replaceChildren();const title=document.createElement('div');title.className='fret-label';title.textContent='CORDA';ui.board.append(title);for(let f=0;f<=MAX_FRETS;f++){const h=document.createElement('div');h.className='fret-label';h.textContent=f===0?'SOLTA':String(f);ui.board.append(h);}
 let suggestions=new Map();if(view==='songs'){const m=mapMelodyToPositions(selectedSong.notes.map(n=>n.midi),stringCount);m.positions.forEach(p=>{if(p)suggestions.set(p.stringIndex+':'+p.fret,p.noteName.replace(/-?\d+$/,''));});}
 let chordPositions=new Map();if(view==='chords')selectedChord.frets.forEach((f,i)=>{if(f>=0)chordPositions.set(i+':'+f,selectedChord.fingers[i]||'•');});
 STRING_OPEN_MIDI.forEach((open,i)=>{const label=document.createElement('div');label.className='string-label';label.innerHTML='<span></span><small></small>';label.querySelector('span').textContent=STRINGS[i][0];label.querySelector('small').textContent=STRINGS[i][1]+' · '+STRINGS[i][2];ui.board.append(label);
 for(let f=0;f<=MAX_FRETS;f++){const b=document.createElement('button');b.type='button';b.className='fret-cell'+(f===0?' open-cell':'');b.dataset.string=i;b.dataset.fret=f;b.style.setProperty('--string-width',[1.2,1.5,1.9,2.3,2.7,3.1][i]+'px');const midi=open+f;b.setAttribute('aria-label',STRINGS[i][0]+', '+(f===0?'corda solta':'casa '+f)+', '+noteName(midi));let content='';if(view==='songs'&&suggestions.has(i+':'+f)){b.classList.add('active-note');content=suggestions.get(i+':'+f);}if(view==='chords'&&chordPositions.has(i+':'+f)){b.classList.add('active-note');content=String(chordPositions.get(i+':'+f));}if(view==='songs'&&i>=stringCount)b.disabled=true;b.innerHTML='<span class="note-dot"></span>';b.querySelector('.note-dot').textContent=content;b.addEventListener('click',()=>{if(view==='songs')playManual(midi,i,f);else if(view==='free')playManual(midi,i,f);else playManual(midi,i,f);});ui.board.append(b);}});
}
async function unlock(){try{await audio.unlock();status('Som ligado!');return true;}catch(e){status((e.message||'Não foi possível ativar o som.')+' Toque novamente.',true);return false;}}
async function playManual(midi,i,f){stop();const t=token;if(!await unlock()||t!==token)return;try{audio.playNote(midi,.75,.76);clearHighlight();const cell=ui.board.querySelector('[data-string="'+i+'"][data-fret="'+f+'"]');cell?.classList.add('playing-note');ui.current.textContent=noteName(midi);ui.position.textContent=STRINGS[i][0]+' · '+(f===0?'corda solta':'casa '+f);ui.orb.textContent='♪';}catch(e){status(e.message,true);}}
async function playSong(){stop();const t=token;ui.play.disabled=true;if(!await unlock()||t!==token){ui.play.disabled=false;return;}const mapping=mapMelodyToPositions(selectedSong.notes.map(n=>n.midi),stringCount),song=selectedSong,bpm=Number(ui.speed.value);let index=0;ui.stop.disabled=false;ui.play.textContent='♫ Tocando...';function next(){if(t!==token)return;if(index>=song.notes.length){stop();status('Boa! Experimente tocar a melodia sem ajuda.');return;}const source=song.notes[index],p=mapping.positions[index],ms=60000/bpm*source.beats;if(p){audio.playNote(p.midi,Math.max(.15,ms/1000*.8),.74);clearHighlight();ui.board.querySelector('[data-string="'+p.stringIndex+'"][data-fret="'+p.fret+'"]')?.classList.add('playing-note');ui.current.textContent=p.noteName;ui.position.textContent=STRINGS[p.stringIndex][0]+' · casa '+p.fret;}else{clearHighlight();ui.current.textContent='Pausa';ui.position.textContent='Respire e escute o silêncio.';}index++;timer=setTimeout(next,Math.max(100,ms));}ui.play.disabled=true;next();}
ui.play.addEventListener('click',playSong);ui.stop.addEventListener('click',()=>{stop();status('Música parada.');});
ui.modes.addEventListener('click',e=>{const b=e.target.closest('[data-strings]');if(!b)return;stringCount=Number(b.dataset.strings);ui.modes.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(Number(x.dataset.strings)===stringCount)));stop();renderBoard();});
ui.speed.addEventListener('change',()=>{if(timer!==null){stop();status('Velocidade alterada. Comece novamente.');}});
function renderChordList(){
 ui.chordList.replaceChildren();
 CHORDS.filter(chord=>chord.quality===chordQuality).forEach(chord=>{
  const b=document.createElement('button');
  b.type='button';b.className='chord-choice';
  b.setAttribute('aria-pressed',String(chord.id===selectedChord.id));
  b.setAttribute('aria-label',chord.name);
  b.textContent=chord.label;
  b.addEventListener('click',()=>{
   stop();selectedChord=chord;renderChordList();renderChordInfo();renderBoard();
  });
  ui.chordList.append(b);
 });
}
ui.chordQuality.addEventListener('click',e=>{
 const button=e.target.closest('[data-chord-quality]');
 if(!button)return;
 chordQuality=button.dataset.chordQuality;
 ui.chordQuality.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item.dataset.chordQuality===chordQuality)));
 if(selectedChord.quality!==chordQuality)selectedChord=CHORDS.find(chord=>chord.quality===chordQuality);
 renderChordList();renderChordInfo();renderBoard();
});
function renderChordInfo(){
 ui.chordName.textContent=selectedChord.name;
 ui.chordInfo.textContent='Notas: '+selectedChord.noteNames.join(' · ')+'. '+selectedChord.description+' Dificuldade: '+selectedChord.difficulty+'.';
 ui.chordDiagram.replaceChildren();
 const head=document.createElement('div');head.className='chord-grid-head';
 for(let i=5;i>=0;i--){
  const fret=selectedChord.frets[i],cell=document.createElement('span');
  cell.textContent=fret<0?'×':fret===0?'○':'';
  head.append(cell);
 }
 ui.chordDiagram.append(head);
 const positiveFrets=selectedChord.frets.filter(fret=>fret>0);
 const first=positiveFrets.length?Math.min(...positiveFrets):1;
 const grid=document.createElement('div');grid.className='chord-grid';
 for(let fret=first;fret<first+5;fret++){
  const number=document.createElement('span');number.className='fret-number';number.textContent=String(fret);grid.append(number);
  for(let i=5;i>=0;i--){
   const cell=document.createElement('div');cell.className='chord-grid-cell';
   if(selectedChord.frets[i]===fret){
    const dot=document.createElement('b');dot.textContent=selectedChord.fingers[i]||'•';cell.append(dot);
   }
   grid.append(cell);
  }
 }
 if(selectedChord.barre){
  const bar=document.createElement('div');bar.className='barre-marker';
  bar.style.gridColumn=(7-selectedChord.barre.toString)+' / '+(8-selectedChord.barre.fromString);
  bar.style.gridRow=String(selectedChord.barre.fret-first+1);
  bar.setAttribute('aria-label','Pestana na casa '+selectedChord.barre.fret);
  grid.append(bar);
 }
 ui.chordDiagram.append(grid);
 const foot=document.createElement('div');foot.className='chord-grid-foot';
 for(let i=5;i>=0;i--){
  const cell=document.createElement('small');cell.textContent=STRINGS[i][2];foot.append(cell);
 }
 ui.chordDiagram.append(foot);
 const range=document.createElement('p');range.className='finger-guide';
 range.textContent='Da esquerda para a direita: Mi grave, Lá, Ré, Sol, Si e Mi agudo. Casas exibidas: '+first+'–'+(first+4)+'.';
 ui.chordDiagram.append(range);
 const fingers=document.createElement('p');fingers.className='finger-guide';
 fingers.textContent='Dedos (1 indicador · 2 médio · 3 anelar · 4 mínimo): '+selectedChord.fingers.map((number,i)=>number?STRINGS[i][0]+' dedo '+number:null).filter(Boolean).join(' · ')+(selectedChord.barre?' · Pestana do indicador na casa '+selectedChord.barre.fret:' · Sem pestana');
 ui.chordDiagram.append(fingers);
}
ui.chordAudio.addEventListener('click',async()=>{stop();if(!await unlock())return;selectedChord.notes.forEach(n=>{if(n!==null)audio.playNote(n,.95,.48);});status('Acorde tocando: '+selectedChord.name);});
window.addEventListener('pagehide',()=>{stop();void audio.destroy();});
renderSongs();renderChordList();renderChordInfo();renderBoard();
