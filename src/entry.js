const $=id=>document.getElementById(id);
const visit=$('visit'),career=$('career'),film=$('opening'),skip=$('skip');
let loaded=false,requested=false,started=false;
function enter(){
  if(!loaded||!requested)return;
  career.hidden=true;film.hidden=skip.hidden=true;
  document.body.classList.remove('parked');
  $('enter-quiet').click();visit.textContent='Enter room';
  $('home-btn').focus();
}
window.portfolio=()=>{
  requested=false;film.pause();film.hidden=skip.hidden=true;career.hidden=false;
  window.dispatchEvent(new Event('roomleave'));
  if(loaded){
    document.body.classList.add('parked');
    const r=window.__room;
    r.ui.music.stop();r.audio.setMuted(true);r.audio.ctx?.suspend();
    $('sound-btn').textContent='Sound off';$('sound-btn').setAttribute('aria-pressed','false');
  }
  career.scrollTop=0;visit.focus();
};
function fail(){
  requested=false;film.hidden=skip.hidden=true;career.hidden=false;
  visit.textContent='Room unavailable';visit.disabled=true;
}
function prepare(){
  if(started)return;
  started=true;
  if(!document.createElement('canvas').getContext('webgl2'))return fail();
  import('./main.js').catch(e=>{console.error(e);fail()});
}
window.addEventListener('roomready',()=>{loaded=true;enter()});
visit.onclick=()=>{requested=true;visit.textContent='Entering…';prepare();enter()};
skip.onclick=()=>{window.portfolio();$('projects').scrollIntoView()};
if(film.dataset.src&&Math.abs(innerWidth/innerHeight-16/9)<.05&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  film.src=film.dataset.src;
  film.onplaying=()=>{film.hidden=skip.hidden=false;prepare()};
  film.onended=()=>{film.hidden=skip.hidden=true;requested=true;enter()};
  film.onerror=()=>{film.hidden=skip.hidden=true};
  film.play().catch(()=>{film.hidden=skip.hidden=true});
}
