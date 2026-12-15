// Night cup — distances in metres, z measured from the goal towards the kicker.
export function penalty(ctx) {
  const plate = document.createElement('canvas');
  plate.width = 960;
  plate.height = 540;
  let c = plate.getContext('2d');
  const {sin, cos, PI, hypot, random} = Math;
  const clamp = (n,a=0,b=1) => Math.max(a,Math.min(b,n));
  const mix = (a,b,t) => a+(b-a)*t;
  const mint = '#83ffd2', ink = '#07162b', white = '#f5fbff';
  function box(x,y,w,h,color,r=0) {
    c.fillStyle=color;
    if (!r) return c.fillRect(x,y,w,h);
    c.beginPath(); c.roundRect(x,y,w,h,r); c.fill();
  }
  function oval(x,y,w,h,color) {
    c.beginPath(); c.ellipse(x,y,w,h,0,0,2*PI); c.fillStyle=color; c.fill();
  }
  function line(x,y,X,Y,w,color) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y);
    c.strokeStyle=color; c.lineWidth=w; c.stroke();
  }
  function label(s,x,y,size,color=white,weight=900) {
    c.font=weight+' '+size+'px Archivo, Arial, sans-serif';
    c.textAlign='center'; c.textBaseline='middle'; c.fillStyle=color; c.fillText(s,x,y);
  }
  function stops(g,colors) {
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  const grad=(a,b,...colors)=>stops(c.createLinearGradient(0,a,0,b),colors);
  function glow(x,y,r,color) {
    oval(x,y,r,r,stops(c.createRadialGradient(x,y,0,x,y,r),[color,'transparent']));
  }
  // Bake the terraces and turf once.
  box(0,0,960,540,grad(0,320,'#09102b','#40639a','#10162a'));
  const roof=x=>66-0.00021*(x-480)**2;
  for(let x=0;x<960;x+=4) {
    const y=roof(x);
    line(x,y,x-0.16*(x-480),-10,5,x%32?'#11203d':'#344563');
    box(x,y,4,5,'#5478a3');
    box(x,y+6,4,2,'#82e6ff');
    box(x,y+9,4,300,'#0c1933');
    for(let j=0;j<39;j++) {
      const yy=mix(y+16,277,j/39), xx=x+random()*3;
      if(x%136<10) { box(x,yy,4,2,'#455679'); continue; }
      const shirt=['#2979ac','#ff624e','#e2efff','#3b5686','#16284a','#57cfd6'][Math.floor(random()*6)];
      box(xx,yy,3,4,shirt);
      box(xx+.5,yy-2,2,2,random()<.5?'#b88f84':'#faf0d3');
    }
    box(x,154+(y-50)*.6,4,16,'#132951');
    box(x,156+(y-50)*.6,4,2,'#45d7fa');
  }
  box(0,65,960,219,grad(65,284,'#10265650','#06102cb0'));
  for(const x of [80,257,703,880]) {
    const y=roof(x)-7;
    glow(x,y,142,'#8bcbffcc');
    c.save(); c.translate(x,y); c.rotate((480-x)*.00036);
    c.shadowBlur=10; c.shadowColor='#bdf7ff';
    for(let i=-6;i<=6;i++) for(let j=-1;j<=1;j++) box(i*9,j*7,7,5,white,1);
    c.restore();
  }
  box(0,279,960,30,grad(279,309,'#06619a','#042649'));
  for(let x=0;x<960;x+=160) label('◆  NIGHT CUP',x+80,294,15,mint);
  for(let y=280;y<309;y+=3) box(0,y,960,1,'#0004');
  box(0,309,960,231,grad(309,540,'#167455','#299358','#0b533d'));
  for(let y=309;y<540;y++) {
    const w=(y-279)*2.2;
    for(let x=480-16*w;x<960;x+=2*w) box(x,y,w,1,'#002d2924');
  }
  for(let i=0;i<43000;i++) {
    const y=309+random()*231;
    box(random()*960,y,1+random()*2,(y-250)/140,random()<.5?'#d6ffb621':'#002a292b');
  }
  for(const y of [330,360]) box(0,y,960,y===330?3:4,'#edfff8ab');
  oval(480,470,36,7,'#f4fff2ce');
  box(0,430,960,110,grad(430,540,'#00122700','#001227ac'));
  c=ctx;
  let clock=0, shot=null, held=false, charge=0, aimX=660, aimY=190;
  const results=[], parts=[];
  const score=()=>results.filter(r=>r==='GOAL').length;
  function input(u,v,type) {
    if(shot || results.length===5) return;
    if(type==='down') { held=true; charge=0; }
    if(!held && type!=='move') return;
    aimX=clamp(u*960,75,885); aimY=clamp(v*540,70,321);
    if(type!=='up' || !held) return;
    held=false;
    const power=clamp(charge/.9), T=.64-.26*power;
    const x=(aimX-480)/82, h=(330-aimY)/82;
    const guess=random()<.48 ? Math.sign(x) : (random()<.5?-1:1);
    shot={t:0,x:0,y:.11,z:11,vz:-11/T,vy:(h-.11)/T+4.905*T,
      vx:x/T+x*.42,ax:-.84*x/T,dir:Math.abs(x)<.9 && random()<.65?0:guess,
      reach:clamp(h*82+random()*90-45,28,167),result:'',age:0,power};
  }
  function pose() {
    const s=shot, d=s?.dir||0, t=s?s.t:0;
    const p=clamp((t-.105)/.405), q=p*p*(3-2*p), fall=clamp((t-.52)/.36);
    const shift=sin(clock*3)*12*(1-q);
    const x=480+shift+d*(151*q+18*fall);
    const height=d?clamp(s.reach*.68,35,112):88;
    const y=mix(mix(251+sin(clock*5)*3,330-height,q)-24*sin(p*PI),d?308:254,fall*fall);
    const a=d*q*mix(1.82-(s?.reach||0)*.0055,1.55,fall);
    const point=(u,v)=>[x+u*cos(a)-v*sin(a),Math.min(328,y+u*sin(a)+v*cos(a))];
    return {x,y,a,q,d,point};
  }
  // The same articulated segments drive contact and rendering.
  function keeper(p,paint) {
    const {x,y,a,q,d,point:P}=p;
    const segments=[];
    function limb(A,B,w,color,light) {
      segments.push([A,B,w/2]);
      if(!paint) return;
      line(...A,...B,w+2,'#07162bbe'); line(...A,...B,w,color);
      line(A[0]-2,A[1],B[0]-2,B[1],w*.32,light);
    }
    if(paint) oval(x,331,58+q*40,6,'#00152764');
    const gold='#ff9b19', hi='#ffe36c', dark='#101b36';
    for(const i of [-1,1]) {
      const knee=P(i*24,33+i*d*q*12), ankle=P(i*32,72+i*d*q*10);
      limb(knee,ankle,13,dark,'#314462');
      limb(P(i*10,0),knee,19,dark,'#354766');
      limb(ankle,[ankle[0]+i*11,ankle[1]+1],10,'#ec5236','#ffaf62');
      const shoulder=P(i*19,-47);
      const elbow=P(i*(40-12*q),-29-48*q);
      const hand=P(i*(53-23*q),-9-102*q+sin(clock*5)*3);
      limb(shoulder,elbow,15,gold,hi); limb(elbow,hand,12,gold,hi);
      limb(hand,P(i*(57-23*q),-6-115*q),14,white,'#a3d7ec');
    }
    limb(P(0,-10),P(0,-46),36,gold,hi);
    limb(P(0,-62),P(0,-73),22,'#a86242','#d58e60');
    if(!paint) return segments;
    c.save(); c.translate(x,y); c.rotate(a);
    box(-19,-53,38,53,grad(-53,0,'#ffe659','#ff8a08','#cc490b'),8);
    for(let j=0;j<3;j++) {
      line(-16,-47+j*5,0,-40+j*5,2,'#d86617');
      line(0,-40+j*5,16,-47+j*5,2,'#d86617');
    }
    label('1',0,-20,21,ink);
    box(-12,-85,24,13,'#211b27',6);
    box(-11,-78,4,10,'#211b27',2);
    for(const i of [-1,1]) line(i*3,-70,i*7,-71,2,ink);
    line(-3,-62,3,-62,1.5,'#50272a');
    c.restore();
  }
  function step(dt) {
    const b=shot;
    b.t+=dt;
    b.x+=b.vx*dt+b.ax*dt*dt/2; b.vx+=b.ax*dt;
    b.z+=b.vz*dt; b.y+=b.vy*dt-4.905*dt*dt; b.vy-=9.81*dt;
    if(b.y<.11) { b.y=.11; b.vy=Math.abs(b.vy)*.48; b.vx*=.94; b.vz*=.94; }
    if(b.result) {
      b.age+=dt;
      if(b.result==='GOAL') {
        if(b.z< -1.65) { b.z=-1.65; b.vz*=-.09; b.vy*=.35; }
        if(Math.abs(b.x)>3.5) { b.x=Math.sign(b.x)*3.5; b.vx*=-.22; }
      }
      return;
    }
    if(b.z>.42) return;
    const X=480+b.x*82,Y=330-b.y*82;
    const hit=keeper(pose(),false).some(([[x,y],[u,v],r])=>{
      const dx=u-x,dy=v-y;
      const f=clamp(((X-x)*dx+(Y-y)*dy)/(dx*dx+dy*dy||1));
      return hypot(X-x-f*dx,Y-y-f*dy)<r+9;
    });
    if(hit) b.result='SAVED';
    else if(b.z>0) return;
    else if((Math.abs(Math.abs(X-480)-300)<13 && Y>=119) ||
            (Math.abs(Y-130)<13 && Math.abs(X-480)<=311)) b.result='WOODWORK';
    else b.result=Math.abs(X-480)<300 && Y>130?'GOAL':'MISS';
    results.push(b.result);
    if(hit || b.result==='WOODWORK') {
      b.vz*=-.39; b.vx+=Math.sign(b.x||1)*4; b.vy=3;
    }
    if(b.result==='GOAL') for(let i=0;i<84;i++) parts.push({
      x:random()*960,y:-random()*95,v:120+random()*240,color:[mint,white,'#ffb235'][i%3]});
  }
  function net() {
    const b=shot;
    const ripple=b?.result==='GOAL'?sin(b.age*28)*Math.exp(-4*b.age)*35:0;
    box(180,130,600,200,'#00152a39');
    function node(i,j) {
      const x=211+i*13.45,y=146+j*12.4;
      const f=ripple? ripple*Math.exp(-hypot(x-480-b.x*74,y-330+b.y*74)/110):0;
      return [x+f*(480-x)/300,y+f*.55];
    }
    for(let i=0;i<=40;i++) {
      line(180+i*15,130,...node(i,0),1,'#daefffa6');
      line(180+i*15,330,...node(i,14),1,'#daefff66');
    }
    for(let j=0;j<=14;j++) for(const i of [0,40])
      line(180+i*15,130+j*200/14,...node(i,j),1,'#daefff99');
    c.beginPath();
    for(let i=0;i<=40;i++) for(let j=0;j<=14;j++) {
      const pt=node(i,j);
      if(i) {c.moveTo(...pt); c.lineTo(...node(i-1,j));}
      if(j) {c.moveTo(...pt); c.lineTo(...node(i,j-1));}
    }
    c.strokeStyle='#e7faff70'; c.lineWidth=.9; c.stroke();
    for(const x of [180,780]) {
      box(x-5,127,10,205,'#9ab4c7',2); box(x-4,127,6,204,white,2);
    }
    box(175,125,610,11,grad(125,136,white,white,'#88a3b8'),3);
  }
  function ball(b) {
    if(b.z>=14 || b.z< -4) return;
    const k=1230/(15-b.z), x=480+k*b.x,y=279+k*(.622-b.y),r=k*.11;
    oval(x,279+k*.622,r*1.22,r*.24,'#00182269');
    c.save(); c.translate(x,y); c.scale(r,r);
    oval(0,0,1,1,grad(-1,1,white,'#eef7ff','#7891aa'));
    c.clip(); c.rotate(b.t*14);
    for(let i=-1;i<5;i++) {
      const a=i*2*PI/5;
      c.save(); c.rotate(a);
      if(i>=0) { line(.29,0,.64,0,.028,'#677d97'); c.translate(.91,0); c.rotate(PI); }
      c.beginPath();
      for(let j=0;j<5;j++) c.lineTo(.34*cos(j*2*PI/5),.34*sin(j*2*PI/5));
      c.fillStyle=ink; c.fill(); c.restore();
    }
    c.restore();
  }
  function draw(dt) {
    dt=clamp(dt,0,2); clock+=dt;
    if(held) charge+=dt;
    if(shot) {
      for(let left=dt;left>0;left-=1/180) step(Math.min(left,1/180));
      if(shot.age>1.48 && results.length<5) { shot=null; parts.length=0; }
    }
    c.save(); c.lineCap='round'; c.drawImage(plate,0,0);
    for(let i=0;i<32;i++) {
      const intensity=sin(clock*4+i*53);
      if(intensity>.94) glow((i*373)%960,87+(i*79)%175,9,'#fff');
    }
    if(shot?.result==='MISS') ball(shot);
    net();
    keeper(pose(),true);
    if(shot?.result!=='MISS') ball(shot||{x:0,y:.11,z:11,t:0});
    for(const p of parts) {
      p.y+=dt*p.v;
      box(p.x+15*sin(clock*6+p.x),p.y,6,3+3*sin(clock*12+p.x),p.color);
    }
    box(308,17,344,52,'#051426ed',14);
    label('NIGHT CUP',375,44,17,mint);
    for(let i=0;i<5;i++) {
      oval(458+i*24,43,8,8,results[i]?(results[i]==='GOAL'?mint:'#ff7469'):'#40546a');
      if(!results[i]) oval(458+i*24,43,5,5,ink);
    }
    label(score()+' / 5',607,44,21);
    if(!shot) {
      const power=clamp(charge/.9);
      for(const [w,col] of [[5,'#00183199'],[2,mint]]) {
        c.beginPath(); c.arc(aimX,aimY,17,0,2*PI); c.strokeStyle=col;c.lineWidth=w;c.stroke();
      }
      oval(aimX,aimY,3,3,white);
      if(held) {
        box(365,492,230,26,ink,13);
        box(371,498,Math.max(5,218*power),14,mint,7);
        label('RELEASE TO SHOOT',480,530,13);
      } else label('TAP TO SHOOT    /    HOLD FOR POWER    /    DRAG TO AIM',480,508,16);
    } else if(shot.result) {
      const done=results.length===5 && shot.age>.85;
      box(315,382,330,88,'#04142af2',18);
      label(done?'FINAL   '+score()+' / 5':shot.result,480,414,34,done||shot.result==='GOAL'?mint:'#ff977c');
      label(done?'SHOOTOUT COMPLETE':Math.round(3.6*hypot(11,shot.x)/( .64-.26*shot.power))+' KM/H',480,449,16);
    }
    c.restore();
  }
  return {draw,input};
}
