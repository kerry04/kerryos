import * as THREE from 'three';
import {drive} from './drive.js';
import {court} from './court.js';
import {LINKS} from './config.js';

const kits=[['Home','#79bde7','#102c52','#fff'],['Away','#641e38','#ffe8ac','#fff1d4'],['Third','#182536','#8ccfff','#e2ef90']];
const projects=[['SokoResult',LINKS.soko],['Edge Finder','https://nba-edge-finder-five.vercel.app/#props'],['Soko Stock',LINKS.stock]];

export function lounge({room,ball,ui,audio,focus,leave,tour,scene,camera,renderer,controls,flyTo,website}){
 const root=document.createElement('nav');
 root.id='remote';root.setAttribute('aria-label','Explore the room'); document.body.append(root);
 const screen=document.createElement('canvas');screen.width=960;screen.height=540;
 const tv=room.props.tvScreen,original=tv.material,map=new THREE.CanvasTexture(screen);
 map.colorSpace=THREE.SRGBColorSpace;
 const display=new THREE.MeshBasicMaterial({map,toneMapped:false});
 let mode='',kit=0,game,match,channel=0,track,ambient,lightButton;
 const ray=new THREE.Raycaster();
 function key(title,fn,active=false){
   const b=document.createElement('button');b.textContent=title;b.classList.toggle('chosen',active);
   b.onclick=()=>{if(audio.enabled)audio.sfx.pad(room.props.tvCenter);fn()}; root.append(b);return b;
 }
 function reset(id=''){
   match?.dispose();match=null;game=null;tv.material=original;
   root.replaceChildren();mode=id;document.body.dataset.place=id;root.hidden=id==='hoop';
   controls.enabled=!id;document.querySelector('#tip').hidden=true;
 }
 function close(){home();leave()}
 function home(){
   reset();key('Desk',()=>open('soko'));key('TV',()=>open('tv'));key('Shoot',()=>open('hoop'));key('Kits',()=>open('jersey'));
   lightButton=key(ui.hour===22?'Dusk':'Night',()=>{
     ui.hour=ui.hour===22?17.8:22;lightButton.textContent=ui.hour===22?'Dusk':'Night';
     if(ambient)ambient.frequency.setTargetAtTime(ui.hour===22?130:310,audio.ctx.currentTime,.5);
   });
   key('Projects',()=>{leave();window.portfolio()});
 }
 function desk(i){
   channel=i;website(projects[i]);root.replaceChildren();
   projects.forEach(([name],j)=>key(name,()=>desk(j),i===j));
   const a=document.createElement('a');a.href=projects[i][1];a.target='_blank';a.rel='noopener';a.textContent='Open ↗';root.append(a);
   key('Back',close);
 }
 // Original plucked instrumental, synthesized locally on an explicit play gesture.
 function song(b){
   if(track){track();track=null;b.textContent='Play music';return}
   if(!audio.enabled)document.querySelector('#sound-btn').click();
   const c=audio.ctx;if(!c)return;c.resume();
   const bus=c.createGain();bus.gain.value=.095;bus.connect(c.destination);
   let n=0;
   function pulse(){
     bus.gain.value=audio.enabled?.095:0;
     const chord=[[45,52,60,64,71,64,60,52],[41,48,57,60,67,60,57,48],[48,55,59,64,67,64,59,55],[43,50,57,62,69,62,57,50]][(n>>3)%4];
     const note=chord[n++%8],now=c.currentTime;
     for(const [multiple,amp] of [[1,.6],[2,.13],[3,.04]]){
       const o=c.createOscillator(),g=c.createGain();o.frequency.value=440*2**((note-69)/12)*multiple;
       g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(amp,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+1.4);
       o.connect(g).connect(bus);o.start();o.stop(now+1.5);
     }
   }
   pulse();const timer=setInterval(pulse,245);
   track=()=>{clearInterval(timer);bus.disconnect()};b.textContent='Pause music';
 }
 function start(){
   game=drive(screen.getContext('2d'));game.draw(0);map.needsUpdate=true;tv.material=display;
 }
 function open(id){
   if(id==='stock'){channel=2;id='soko'}else if(id==='soko')channel=0;
   if(id==='hoop'&&!ball.isFree()){root.querySelectorAll('button').forEach(b=>{if(b.textContent==='Shoot'){b.textContent='Ball in use';setTimeout(()=>b.textContent='Shoot',1800)}});return}
   reset(id);focus(id);
   if(id==='soko')return desk(channel);
   if(id==='tv'){
     start();key('Restart',start);const b=key(track?'Pause music':'Play music',()=>song(b));
     key('Spotify',()=>{home();focus('music')});
   }
   if(id==='hoop'){match=court({scene,camera,renderer,ball,flyTo,controls,audio,exit:close});return}
   if(id==='jersey')kits.forEach(([name],i)=>key(name,()=>{dress(i);open(id)},i===kit));
   key('Back',close);
 }
  const base = room.props.shirt.map,
    cache = [base];
  function dress(i) {
    kit = i;
    try {
      localStorage.setItem('room:kit', String(i));
    } catch {}
    if (!cache[i]) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 640;
      const x = c.getContext('2d'),
        [, fabric, trim, ink] = kits[i];
      x.fillStyle = fabric;
      x.fillRect(0, 0, 512, 640);
      x.strokeStyle = trim;
      for (let j = -640; j < 640; j += i === 1 ? 34 : 12) {
        x.lineWidth = i === 1 ? 4 : 1;
        x.globalAlpha = 0.22;
        x.beginPath();
        x.moveTo(j, 0);
        x.lineTo(j + (i === 1 ? 640 : 0), 640);
        x.stroke();
      }
      x.globalAlpha = 1;
      x.lineWidth = 14;
      x.beginPath();
      x.ellipse(256, 2, 83, 43, 0, 0, Math.PI);
      x.stroke();
      for (const x0 of [0, 435]) {
        x.fillStyle = trim;
        x.fillRect(x0, 151, 77, 10);
        x.fillRect(x0, 168, 77, 3);
      }
      x.textAlign = 'center';
      x.fillStyle = ink;
      x.font = '700 55px Archivo,sans-serif';
      x.fillText('OBAI', 256, 171);
      x.font = '900 230px Archivo,sans-serif';
      x.fillText('10', 256, 429);
      x.font = '700 15px Archivo,sans-serif';
      x.fillText('M A N C H E S T E R   •   C I T Y', 256, 516);
      cache[i] = base.clone();
      cache[i].source = new THREE.Source(c);
      cache[i].needsUpdate = true;
    }
    room.props.shirt.map = room.props.shirt.emissiveMap = cache[i];
  }
  dressInitial();
  function dressInitial(){room.props.shirt.emissiveMap=base;room.props.shirt.needsUpdate=true;}
  try {
    const saved = Number(localStorage.getItem('room:kit'));
    if (kits[saved]) dress(saved);
  } catch {}
 const canvas=renderer.domElement;
 function steer(e){
   if(!game || (e.type==='pointermove'&&!e.buttons))return;
   const r=canvas.getBoundingClientRect();
   ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
   const hit=ray.intersectObject(tv,false)[0];if(!hit)return;
   if(e.type==='pointerdown')canvas.setPointerCapture(e.pointerId);
   game.input(hit.uv.x,1-hit.uv.y,e.type.slice(7));
 }
 for(const name of ['pointerdown','pointermove','pointerup'])canvas.addEventListener(name,steer);
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&mode){if(mode==='tour')tour('exit');else close()}
   if(game&&['ArrowLeft','ArrowRight','ArrowUp'].includes(e.key))game.input(e.key==='ArrowLeft'?0:e.key==='ArrowRight'?1:.5,.5,'down');
 });
 window.addEventListener('roomleave',()=>{track?.();track=null;if(mode==='tour')tour('exit');else close()});
 home();
 return {home,open,get watching(){return !!game},get busy(){return !!mode&&mode!=='tour'},
   step(dt){
     match?.update(dt);
     if(game){game.draw(dt);map.needsUpdate=true}
     if(audio.enabled&&!ambient){
       const c=audio.ctx,noise=c.createBufferSource(),buf=c.createBuffer(1,2*c.sampleRate,c.sampleRate);
       const data=buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
       noise.buffer=buf;noise.loop=true;ambient=c.createBiquadFilter();ambient.frequency.value=ui.hour===22?130:310;
       const g=c.createGain();noise.connect(ambient).connect(g).connect(c.destination);noise.start();ambient.bus=g;
     }
     if(ambient)ambient.bus.gain.value=audio.enabled?.025:0;
   },
   chapter(i,n,paused){
     reset('tour');key('‹',()=>tour(-1)).disabled=i===0;key((i+1)+' / '+n+'  '+(paused?'Resume':'Pause'),()=>tour(0),true);
     key(i===n-1?'Finish':'Next',()=>tour(1));key('Exit',()=>tour('exit'));
   }};
}
