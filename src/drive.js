// Nairobi Expressway • distances in metres, camera looking down the road.
export function drive(ctx) {
  const c = ctx, {sin, cos, exp, PI} = Math
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x))
  let seed = 83
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const ink = '#070b19', mint = '#6dffea', white = '#fff6dd'
  function rect(x,y,w,h,color) {
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function poly(color,...p) {
    c.fillStyle=color
    c.beginPath()
    c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath()
    c.fill()
  }
  function gradient(y,h,...colors) {
    const g=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function glow(x,y,r,rgb,alpha=1,aspect=1) {
    c.save()
    c.translate(x,y)
    c.scale(1,aspect)
    const g=c.createRadialGradient(0,0,0,0,0,r)
    for(const [t,a] of [[0,1],[.22,.42],[1,0]])g.addColorStop(t,'rgba('+rgb+','+alpha*a+')')
    rect(-r,-r,2*r,2*r,g)
    c.restore()
  }
  function label(s,x,y,size,color=white,align='left') {
    c.fillStyle=color
    c.textAlign=align
    c.font='bold '+size+'px Arial, sans-serif'
    c.fillText(s,x,y)
  }
  // Cache the illuminated windows and the KICC silhouette once per run.
  const sky = ctx.canvas.ownerDocument?.createElement('canvas') ?? new OffscreenCanvas(1600,240)
  sky.width=1600
  sky.height=240
  const b=sky.getContext('2d')
  const dusk=b.createLinearGradient(0,0,0,220)
  ;['#050a21','#151c47','#534275','#ed8273'].forEach((v,i)=>dusk.addColorStop(i/3,v))
  b.fillStyle=dusk
  b.fillRect(0,0,1600,240)
  for(let i=0;i<430;i++){
    b.fillStyle='rgba(205,238,255,'+random()*.8+')'
    b.fillRect(random()*1600,random()*150,random()*2,1)
  }
  const halo=b.createRadialGradient(1000,72,13,1000,72,94)
  halo.addColorStop(0,'#ffddbb66')
  halo.addColorStop(1,'#ffc9ac00')
  b.fillStyle=halo
  b.fillRect(900,0,200,180)
  b.fillStyle=white
  b.beginPath()
  b.arc(1000,72,19,0,2*PI)
  b.fill()
  for(let layer=0;layer<3;layer++){
    for(let x=0;x<1600;){
      const w=14+Math.floor(random()*44),y= Math.floor(190-random()**2*(87-layer*19)+layer*6)
      b.fillStyle=['#493c62','#242348','#101630'][layer]
      b.fillRect(x,y,w,240-y)
      b.fillRect(x+w*.3,y-5,w*.4,6)
      b.fillRect(x+6,y-14,1,15)
      b.fillStyle=random()<.6?'#ff536d':'#82ffff'
      b.fillRect(x+6,y-14,2,2)
      if(random()<.25)b.fillRect(x,y,w,2)
      for(let j=x+3;j<x+w-3;j+=5)for(let k=y+4;k<211;k+=6){
        if(random()<.56)continue
        b.fillStyle=['#ffcc8aaa','#74ddff88','#ffdca555','#f8faffbb'][Math.floor(random()*4)]
        b.fillRect(j,k,3,2)
      }
      x+=w+random()*6
    }
  }
  b.translate(596,0)
  b.fillStyle='#10142d'
  b.fillRect(-20,100,40,115)
  b.fillRect(-16,86,32,20)
  b.fillRect(4,57,2,39)
  b.fillStyle='#ff5366'
  b.fillRect(4,56,3,3)
  for(let i=0;i<25;i++){
    b.fillStyle=i%3?'#89545a':'#ffbb78'
    b.fillRect(-19,104+i*4,38,1.5)
  }
  for(let i=-18;i<20;i+=6){
    b.fillStyle='#131530'
    b.fillRect(i,101,2,112)
  }
  for(let i=0;i<5;i++){
    b.fillStyle=i===1?'#ffab69':'#14142c'
    b.beginPath()
    b.ellipse(0,88+i*3,33-i*2,6,0,0,2*PI)
    b.fill()
  }
  let pos=0, speed=27, steer=0, target=0, time=0, hit=0, lives=3, passes=0, started=false
  let bend=0, yaw=0
  const trafficColors=['#279cdc','#f14459','#bdc7dc','#8146cf','#44b59e']
  const cars=Array.from({length:10},(_,i)=>({
    lane:[-1,1,0,1,-1,0,-1,1,0,1][i]*3.6,
    z:23+i*23, paint:trafficColors[i%5],van:i%4===1
  }))
  function project(z) {
    const s=700/z,d=z-9
    return {x:480+s*(bend*d*d/(1+.008*z)-steer*.66),y:207+3*s,s}
  }
  function road(){
    c.drawImage(sky,-320-yaw,0)
    rect(0,204,960,336,gradient(204,336,'#503d58','#23273f','#101625','#171d31'))
    glow(480,209,520,'255,151,133',.44,.09)
    const step=2
    let far=project(242-pos%step)
    for(let z=240-pos%step;z>4;z-=step){
      const near=project(z), m=Math.floor((pos+z+.01)/step)
      function strip(l,r,color,h=0,top=h) {
        poly(color,far.x+l*far.s,far.y-h*far.s,far.x+r*far.s,far.y-top*far.s,
          near.x+r*near.s,near.y-top*near.s,near.x+l*near.s,near.y-h*near.s)
      }
      if(m%2)strip(-6,6,'#accbff08')
      for(const side of [-1,1]){
        strip(side*5.6,side*6,'#0b1222')
        strip(side*5.48,side*5.59,'#ffc570')
        if(m%5<2)strip(side*1.75,side*1.87,'#deeaffcc')
        strip(side*6,side*6,m%4===0?'#514656':'#30334b',0,.8)
        strip(side*6,side*6.35,'#9692a4',.8)
        strip(side*6,side*6,m%3?'#171d35':'#ff9650',.46,.56)
        if(m%3===0)strip(side*5.25,side*5.32,'#ffc577')
      }
      far=near
    }
    const beam=gradient(240,170,'#abefff00','#cceeff26','#eaffff55')
    const px=480+steer*.34*700/9
    poly(beam,px-80,407,project(46).x-97,247,project(46).x+97,247,px+80,407)
    for(let i=0;i<160;i++){
      const y=227+(i*137.27+pos*4)%314
      rect((i*311.7)%960,y,(y-207)*.085,.7,'#b6dfff17')
    }
  }
  function lamp(z,index) {
    const {x,y,s}=project(z)
    for(const side of [-1,1]){
      c.save()
      c.translate(x,y)
      c.scale(side*s,s)
      rect(6.12,-7,.115,6.4,ink)
      poly(ink,6.12,-6.6,5,-7.2,4,-7.2,4,-7.34,5,-7.34,6.235,-6.84,6.235,-6.5)
      glow(4.5,-7.18,2.5,'255,171,82',.64)
      glow(4.5,-7.18,3,'255,233,175',.6,.09)
      rect(4,-7.22,1,.13,white)
      glow(4.6,-.04,2,'255,168,75',.29,.39)
      glow(4.6,0,.42,'255,184,91',.34,3.6)
      c.restore()
    }
    if(index%6===2){
      c.save()
      c.translate(x,y)
      c.scale(s/40,s/40)
      rect(-248,-239,496,12,ink)
      rect(-193,-280,386,91,ink)
      rect(-190,-278,380,85,'#076761')
      c.strokeStyle='#d6ffed'
      c.lineWidth=2
      c.strokeRect(-185,-273,370,75)
      label(['Westlands','Museum Hill','City Centre','JKIA'][Math.floor(index/6)%4],-164,-223,34)
      label('↑   ↑',105,-220,38)
      c.restore()
    }
  }
  function vehicle(x,y,scale,paint,van=false,hero=false,tilt=0){
    c.save()
    c.translate(x,y)
    c.scale(scale,scale)
    c.rotate(tilt)
    glow(0,-4,141,'0,0,8',1,.22)
    const roof=van?-172:-113
    for(const side of [-1,1]){
      rect(side*78-15,-43,30,43,'#050710')
      glow(side*66,7,16,'255,38,38',.53,2.7)
      rect(side*96-10,-78,20,8,ink)
    }
    poly(gradient(roof,-roof,'#ffe5c3',paint,paint,'#3c1a26'),
      -95,-21,-99,-64,-82,-77,van?-86:-58,roof+4,-43,roof,43,roof,van?86:58,roof+4,82,-77,99,-64,95,-21,68,-10,-68,-10)
    poly(gradient(roof,45,'#466685','#171c37','#070b19'),
      -75,-74,van?-80:-54,roof+7,van?80:54,roof+7,75,-74)
    poly('#a2daff44',-70,-78,-52,roof+8,33,roof+8,-44,-88)
    if(van){
      rect(-89,-68,178,10,'#ffbc17')
      label('254   •   NAIROBI',0,-100,16,mint,'center')
    }
    poly(ink,-94,-37,-69,-31,69,-31,94,-37,90,-14,54,-7,-54,-7,-90,-14)
    poly('#090d1c',-98,-64,-51,-59,51,-59,98,-64,92,-43,52,-39,-52,-39,-92,-43)
    rect(-86,-55,172,3,'#f22239')
    for(const side of [-1,1]){
      c.save()
      c.scale(side,1)
      poly('#ff3246',31,-55,92,-59,87,-46,52,-46)
      poly('#fff1ca',40,-54,89,-57,87,-54,49,-51)
      glow(68,-51,47,'255,19,25',.8,.52)
      rect(58,-24,22,10,'#8a8b96')
      rect(60,-22,18,7,ink)
      poly('#fff6df99',80,-74,96,-65,57,-68)
      c.restore()
    }
    rect(-22,-36,44,14,'#ffcb48')
    label(hero?'KRY 254':'KDA 071',0,-25,10,ink,'center')
    if(hero){
      rect(-70,-76,7,11,ink)
      rect(63,-76,7,11,ink)
      poly('#101323',-101,-81,101,-81,96,-73,-96,-73)
      rect(-100,-81,200,2,'#91c6ea')
      rect(-25,-86,50,3,'#ff4050')
      for(let i=-3;i<=3;i++)rect(i*11,-18,4,12,'#35394d')
    }
    c.restore()
  }
  function draw(dt=0){
    dt=lives?clamp(dt,0,.08):0
    time+=dt
    hit=Math.max(0,hit-dt)
    speed+=((started?Math.min(56,31+pos/280):27)-speed)*dt*.65
    pos+=speed*dt
    steer+=(target-steer)*(1-exp(-dt*10))
    bend=.0043*sin(pos/95+.68)+.0016*sin(pos/41)
    yaw=153*sin(pos/157)+51*sin(pos/55)
    const objects=[]
    for(let i=Math.floor(pos/32)+1;i*32-pos<235;i++){
      const z=i*32-pos
      if(z>5)objects.push({z,paint:()=>lamp(z,i)})
    }
    for(const car of cars){
      const prev=car.z
      car.z-=(speed-17)*dt
      if(prev>=9 && car.z<9){
        if(Math.abs(steer-car.lane)<2){
          if(started){lives--;hit=.8;speed=20}
          else target=car.lane===0?3.6:0
        }else if(started)passes++
      }
      if(car.z<4){
        car.z+=230
        car.lane=(Math.floor(random()*3)-1)*3.6
      }
      if(car.z>6){
        const {x,y,s}=project(car.z)
        objects.push({z:car.z,paint:()=>vehicle(x+s*car.lane,y,s/100,car.paint,car.van)})
      }
    }
    c.save()
    c.translate(hit*sin(time*100)*8,0)
    road()
    objects.push({z:9,paint:()=>vehicle(480+steer*.34*700/9,444,.92,'#ffac20',false,true,
      clamp((target-steer)*.028+bend*5,-.09,.09))})
    objects.sort((a,b)=>b.z-a.z).forEach(o=>o.paint())
    c.restore()
    c.save()
    rect(0,0,960,104,gradient(0,104,'#040819cf','#04081900'))
    rect(0,451,960,89,gradient(451,89,'#04081900','#040819ef'))
    if(hit)rect(0,0,960,540,'rgba(255,31,51,'+hit*.44+')')
    rect(32,28,5,39,mint)
    label('NAIROBI',49,48,25)
    label('EXPRESSWAY   /   A8',50,68,13,mint)
    label((pos/1000).toFixed(2)+' KM',926,47,24,white,'right')
    for(let i=0;i<3;i++)rect(838+i*31,59,26,6,i<lives?'#ff5369':'#52435a')
    label(String(Math.round(speed*3.6)),32,508,45)
    label('KM/H',119,506,15,mint)
    label(passes+'   PASSED',926,505,18,white,'right')
    if(!started)label('‹    DRAG TO STEER    ›',480,505,19,white,'center')
    if(!lives){
      rect(0,0,960,540,'#06091ac9')
      label('RUN OVER',480,250,54,white,'center')
      label(passes+' PASSED    /    '+(pos/1000).toFixed(2)+' KM',480,290,22,mint,'center')
      label('Select Restart to drive again',480,332,18,white,'center')
    }
    c.restore()
  }
  function input(u,v,type){
    if(!lives || type==='up')return
    if(!started){pos=0;started=true}
    target=clamp((u-.5)*12,-4.35,4.35)
  }
  return {draw,input}
}
