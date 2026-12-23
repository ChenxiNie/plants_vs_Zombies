import {plants,enemies,DEFEAT_DURATION} from './battle.js'
const images=['plants','squash'].map(name=>{
  const img=new Image()
  img.src='assets/'+name+'.png'
  return img
})
await Promise.all(images.map(img=>img.decode()))
// Rectangles in the two original atlases, measured from the top left.
const cuts=[
 [26,30,456,450],[517,0,470,478],[1038,14,488,482],
 [10,519,455,491],[531,512,448,499],[1067,528,436,484],
 [4,6,475,718],[516,7,549,717],[1066,4,517,720],[1606,0,566,724],
 [28,5,450,460]
]
export function icon(id,canvas=document.createElement('canvas')){
  const [x,y,w,h]=cuts[id]
  const scale=240/Math.max(w,h)
  canvas.width=canvas.height=240
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(images[+(id>=6)],x,y,w,h,120-w*scale/2,120-h*scale/2,w*scale,h*scale)
  return canvas
}
const sprites=cuts.map((_,i)=>icon(i))
// Trace the collars in atlas coordinates so the hands, sleeves and cape
// stay attached to the body while the head keeps its hat and stem.
const collars=[
  'M4 424 L70 426 Q109 449 143 446 Q199 463 226 456 Q235 439 289 449 Q300 476 310 463 L479 476',
  'M516 423 L586 430 Q609 448 641 446 Q702 465 750 455 L797 439 Q807 473 816 462 L1065 473',
  'M1066 414 L1128 423 Q1162 440 1185 439 L1238 452 Q1253 440 1313 442 Q1350 412 1388 420 L1430 448 L1583 462',
  'M1606 415 L1670 425 Q1720 448 1742 448 L1806 461 Q1829 445 1873 450 Q1930 401 2000 438 L2172 452'
]
const parts=collars.map((line,i)=>{
  const [x,y,w,h]=cuts[6+i]
  function layer(edge){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=240
    const g=canvas.getContext('2d')
    g.save()
    g.scale(240/h,240/h)
    g.translate((h-w)/2-x,-y)
    g.clip(new Path2D(line+' V'+edge+' H'+x+' Z'))
    g.resetTransform()
    g.drawImage(sprites[6+i],0,0)
    g.restore()
    return canvas
  }
  return {head:layer(y),body:layer(y+h)}
})
const W=1440,H=810,L=214,T=132,C=123,R=101
const field=document.querySelector('#field')
const ctx=field.getContext('2d')
const turf=document.createElement('canvas')
let size=1,aspect=1
const X=x=>L+x*C, Y=r=>T+(r+.5)*R
const tau=Math.PI*2
function oval(g,x,y,w,h,color,angle=0){
  g.fillStyle=color
  g.beginPath()
  g.ellipse(x,y,w,h,angle,0,tau)
  g.fill()
}
function rect(g,x,y,w,h,r,color){
  g.fillStyle=color
  g.beginPath()
  g.roundRect(x,y,w,h,r)
  g.fill()
}
function lawn(){
  const g=turf.getContext('2d')
  g.scale(size,size)
  let seed=45
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  rect(g,L-6,T-6,8*C+12,5*R+17,21,'#5c890e70')
  rect(g,L-4,T-5,8*C+8,5*R+10,20,'#d7f870')
  rect(g,L-2,T-3,8*C+4,5*R+6,18,'#659f23')
  g.clip()
  for(let r=0;r<5;r++)for(let c=0;c<8;c++){
    const x=X(c),y=T+r*R
    const grad=g.createLinearGradient(x,y,x+12,y+R)
    const alt=(r+c)%2
    grad.addColorStop(0,alt?'#a1d849':'#b2e654')
    grad.addColorStop(1,alt?'#94cc3d':'#a9dc48')
    rect(g,x,y,C,R,0,grad)
    rect(g,x+.75,y+.75,C-1.5,R-1.5,4,'#ffffac15')
    g.lineWidth=1.6
    g.strokeStyle='#5e9c272e'
    g.stroke()
    for(let i=0;i<80;i++){
      oval(g,x+rand()*C,y+rand()*R,1+rand()*4,rand()*1.8,i%2?'#508a0f0d':'#ffffa720',-.3)
    }
    for(let i=0;i<3;i++){
      const a=x+11+rand()*(C-22),b=y+10+rand()*(R-20)
      for(let j=-1;j<2;j++) {
        const h=1.8+rand()*3
        oval(g,a+j*3,b,1.3,h,i===0?'#5caa2c8a':'#d7f46eae',j*.65)
      }
    }
    if(rand()<.24){
      const a=x+18+rand()*(C-36),b=y+15+rand()*(R-30)
      for(let k=0;k<5;k++)oval(g,a+Math.cos(k*tau/5)*3,b+Math.sin(k*tau/5)*3,2.4,2.4,'#fffadaec')
      oval(g,a,b,2.25,2.25,'#ffc125')
    }
  }
}
function resize(){
  aspect=field.clientWidth*H/(field.clientHeight*W)
  size=Math.max(1.25,Math.min(2,field.clientWidth*devicePixelRatio*1.35/W))
  field.width=turf.width=W*size
  field.height=turf.height=H*size
  ctx.setTransform(size,0,0,size,0,0)
  ctx.imageSmoothingQuality="high"
  lawn()
}
resize()
new ResizeObserver(resize).observe(field)
export function cell(e){
  const box=field.getBoundingClientRect()
  const c=Math.floor(((e.clientX-box.x)/box.width*W-L)/C)
  const r=Math.floor(((e.clientY-box.y)/box.height*H-T)/R)
  return r>=0&&r<5&&c>=0&&c<8?{r,c}:null
}
const fx=[]
const heights=[111,106,120,145]
function pose(z,ready=false){
  const sway=Math.sin(z.eating?z.bite*tau:z.walk+(ready?clock*2.7:0))
  return {angle:sway*.066-(z.eating?.14:0),lift:Math.abs(sway)*(ready?2.4:5)}
}
export function effect(name,p,onBounce){
  if(name==='reset'){fx.length=0;return}
  if(!['plant','dig','kill','hit','boom','nectar'].includes(name))return
  const x=X(p.x),y=Y(p.r)
  if(name==='kill'){
    fx.push({name,x,y:y+42,age:0,life:DEFEAT_DURATION,type:p.t,...pose(p),onBounce})
  }
  if(name==='nectar')fx.push({name,x,y:y-30,age:0,life:1.3})
  else{
    const boom=name==='boom'
    if(boom)fx.push({name,x,y,age:0,life:.5})
    const colors=boom?['#ffd146','#fe721b','#ae299f']:name==='hit'?
      [p.ice?'#6ee7ff':'#ffb127','#fff9c6']:['#63a521','#f5e264','#915529']
    const count=boom?36:name==='hit'?5:15
    for(let i=0;i<count;i++){
      const a=Math.random()*tau,s=(.3+Math.random())*(boom?340:95)
      fx.push({name:'spark',x,y:y+(name==='dig'||name==='plant'?31:-6),age:0,
        life:.25+Math.random()*.38,dx:s*Math.cos(a),dy:s*Math.sin(a)-60,
        radius:2+Math.random()*(boom?10:4),color:colors[i%colors.length]})
    }
  }
}
function health(x,y,ratio,color){
  if(ratio>=1)return
  rect(ctx,x-26,y,52,7,4,'#522d19')
  rect(ctx,x-24,y+1.5,48*ratio,4,2,color)
}
function sprite(id,x,y,h,angle=0,flash=0){
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(1/Math.max(.78,aspect),Math.min(1,aspect/.78))
  ctx.rotate(angle)
  if(flash>0)ctx.filter='brightness(1.7)'
  ctx.drawImage(sprites[id],-h/2,-h,h,h)
  ctx.restore()
}
const clamp=t=>Math.max(0,Math.min(1,t))
function defeat(f,dt){
  const t=f.age,h=heights[f.type],{head,body}=parts[f.type]
  const fade=clamp((f.life-t)/.25)
  ctx.save()
  ctx.translate(f.x,f.y)
  ctx.scale(1/Math.max(.78,aspect),Math.min(1,aspect/.78))
  // Stagger briefly, then tip onto the front boot and outstretched hand.
  const fall=clamp((t-.18)/.42)
  const tilt=(1-fall)*(f.angle+.15*Math.sin(t*21))-1.22*fall*fall
  const contact=Math.max(0,-.21*Math.sin(tilt),-.32*Math.sin(tilt)-.3*Math.cos(tilt))
  ctx.globalAlpha=clamp((.9-t)/.3)
  oval(ctx,-fall*h*.16,-3,h*.32,7,'#432a0e44')
  ctx.save()
  ctx.translate(-fall*h*.1,-h*contact-f.lift*clamp(1-t/.12))
  ctx.rotate(tilt)
  ctx.drawImage(body,-h/2,-h,h,h)
  ctx.restore()

  // Ballistic flight followed by two successively smaller rebounds.
  // The initial pivot matches the walking sprite, even during a bite.
  const air=.54,first=.28,second=.15
  const pivot=h*.6,radius=h*.275
  const start=pivot*Math.cos(f.angle)+f.lift
  const gravity=1380
  const roll=Math.max(0,t-air)
  const rebound=roll<first?roll:roll-first
  const duration=roll<first?first:second
  const lift=t<air?(start-radius)*(1-t/air)+gravity*t*(air-t)/2:
    Math.max(0,gravity*rebound*(duration-rebound)/2)
  const speed=Math.min(158,(W-f.x-radius-8)/.85)
  const travel=speed*(Math.min(t,air)+.3*(1-Math.exp(-roll/.3)))
  const x=pivot*Math.sin(f.angle)+travel
  const spin=f.angle+Math.min(t,air)*8.55+(travel-speed*Math.min(t,air))/radius
  ctx.globalAlpha=fade
  oval(ctx,x,-2,radius*(1-.005*lift),6,'#40240e40')
  for(const impact of [air,air+first,air+first+second]){
    const elapsed=t-impact
    if(elapsed<0||elapsed>.18)continue
    if(elapsed<dt)f.onBounce?.(impact===air?1:.4)
    const k=elapsed/.18
    for(const dir of [-1,1]){
      oval(ctx,x+dir*(9+25*k),-4-10*k,9*(1-k),5*(1-k),'#fff3b1bc')
    }
  }
  ctx.translate(x,-radius-lift)
  ctx.rotate(spin)
  ctx.drawImage(head,-h/2,pivot-h,h,h)
  ctx.restore()
}
let clock=0
export function render(game,selected,hover,dt){
  clock+=dt
  ctx.clearRect(0,0,W,H)
  ctx.drawImage(turf,0,0,W,H)
  if(hover && selected!==null){
    const {c,r}=hover
    const ok=!!game.at(r,c)===(selected===5)
    rect(ctx,X(c)+2,T+r*R+2,C-4,R-4,9,ok?'#fff9949c':'#f54e364f')
    ctx.lineWidth=3
    ctx.strokeStyle=ok?'#fffbc9':'#ff6435'
    ctx.stroke()
    if(ok){
      ctx.globalAlpha=.6
      sprite(selected,X(c+.5),Y(r)+38,83)
      ctx.globalAlpha=1
    }
  }
  for(let r=0;r<5;r++){
    for(const p of game.units){
      if(p.r!==r)continue
      const x=X(p.x),y=Y(r)+39,phase=clock*3+p.x+r*2
      oval(ctx,x,y-3,41,10,'#35530044')
      const h=[82,86,87,85,80][p.t]
      sprite(p.t,x-p.recoil*25,y+Math.sin(phase*1.3)*1.7,h,Math.sin(phase)*.034-p.recoil*.55,p.flash)
      health(x,y-h-7,p.hp/plants[p.t].hp,'#83eb31')
    }
    for(const z of game.foes){
      if(z.r!==r)continue
      const x=X(z.x),y=Y(r)+42,h=heights[z.t]
      const {angle,lift}=pose(z,game.phase==='ready')
      oval(ctx,x,y-3,h*.34,9,'#432a0e44')
      if(z.slow>0)oval(ctx,x,y-4,42,10,'#9bffffbd')
      sprite(6+z.t,x,y-lift,h,angle,z.flash)
      health(x,y-h-10,z.hp/enemies[z.t].hp,z.slow>0?'#92edff':'#ff6947')
    }
  }
  for(const s of game.shots){
    const x=X(s.x),y=Y(s.r)-6
    oval(ctx,x-8,y,17,5,s.ice?'#c2fffc88':'#fff88580')
    oval(ctx,x,y,9,9,s.ice?'#0878a9':'#662d12')
    oval(ctx,x,y,7,7,s.ice?'#47e6ff':'#ff9437')
    oval(ctx,x-2,y-2,3,3,'#fffbe6')
  }
  for(let i=fx.length-1;i>=0;i--){
    const f=fx[i]
    f.age+=dt
    const t=f.age/f.life
    if(t>=1){fx.splice(i,1);continue}
    ctx.globalAlpha=1-t*t
    if(f.name==='kill'){
      defeat(f,dt)
    }else if(f.name==='spark'){
      const y=f.y+f.dy*f.age+220*f.age*f.age
      oval(ctx,f.x+f.dx*f.age,y,f.radius,f.radius*.68,f.color,t*7)
    }else if(f.name==='nectar'){
      ctx.font='1000 27px Arial'
      ctx.strokeStyle='#773802'
      ctx.lineWidth=5
      ctx.fillStyle='#ffed45'
      ctx.strokeText('+25',f.x-22,f.y-t*46)
      ctx.fillText('+25',f.x-22,f.y-t*46)
    }else{
      const k=Math.sqrt(t)
      oval(ctx,f.x,f.y,175*k,146*k,'#ffb62c99')
      ctx.strokeStyle='#fff5a9'
      ctx.lineWidth=12*(1-t)
      ctx.stroke()
    }
    ctx.globalAlpha=1
  }
  for(let i=0;i<23;i++){
    const x=(i*167+clock*13)%W,y=(i*275+12*Math.sin(clock+i)+H-clock*8%H)%H
    oval(ctx,x,y,2,2,'rgba(255,255,190,'+(.35+.3*Math.sin(clock+i))+')')
  }
}
