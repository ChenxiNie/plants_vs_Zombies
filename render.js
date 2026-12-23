import {W,H,L,T,C,R,X,Y,paintBoard,animateBoard,weather} from './scenery.js'
import {prepareZombies,drawZombie,pose,heights,parts} from './zombies.js'
export {enemyIcon} from './zombies.js'
import {plants,enemies,DEFEAT_DURATION} from './battle.js'
const images=['plants','squash'].map(name=>{
  const img=new Image()
  img.src='assets/'+name+'.webp'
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
prepareZombies(cuts,sprites)
const field=document.querySelector('#field')
const ctx=field.getContext('2d')
const turf=document.createElement('canvas')
let size=1,aspect=1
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
let paintedLevel
function resize(){
  aspect=field.clientWidth*H/(field.clientHeight*W)
  size=Math.max(1.25,Math.min(2,field.clientWidth*devicePixelRatio*1.35/W))
  field.width=turf.width=W*size
  field.height=turf.height=H*size
  ctx.setTransform(size,0,0,size,0,0)
  ctx.imageSmoothingQuality="high"
  paintedLevel=null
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
export function effect(name,p,onBounce){
  if(name==='reset'){fx.length=0;return}
  if(!['plant','dig','kill','hit','boom','nectar','land','encore'].includes(name))return
  const x=X(p.x),y=Y(p.r)
  if(name==='land'||name==='encore'){
    const color=name==='land'?'#ffde87':'#65fff5'
    for(let i=0;i<12;i++){
      const a=i*tau/12
      fx.push({name:'spark',x,y:y+36,age:0,life:.42,dx:Math.cos(a)*110,
        dy:-80+Math.sin(a)*55,radius:4,color})
    }
    return
  }
  if(name==='kill'){
    fx.push({name,x,y:y+42,age:0,life:DEFEAT_DURATION,type:p.t,...pose(p,clock),onBounce})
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
  if(paintedLevel!==game.level){
    const g=turf.getContext('2d')
    g.setTransform(size,0,0,size,0,0)
    g.clearRect(0,0,W,H)
    paintBoard(g,game.level)
    paintedLevel=game.level
  }
  ctx.clearRect(0,0,W,H)
  ctx.drawImage(turf,0,0,W,H)
  animateBoard(ctx,game,clock)
  if(hover && selected!==null){
    const {c,r}=hover
    const price=game.price(selected,r)
    const ok=!game.blocked(r,c)&&game.money>=price&&!!game.at(r,c)===(selected===5)
    rect(ctx,X(c)+2,T+r*R+2,C-4,R-4,9,ok?'#fff9949c':'#f54e364f')
    ctx.lineWidth=3
    ctx.strokeStyle=ok?'#fffbc9':'#ff6435'
    ctx.stroke()
    if(ok){
      ctx.globalAlpha=.6
      sprite(selected,X(c+.5),Y(r)+38,83)
      ctx.globalAlpha=1
    }
    if(selected!==5&&game.level.water.includes(r)){
      rect(ctx,X(c+.5)-37,Y(r)+20,74,28,12,ok?'#0c555c':'#8d291b')
      ctx.save()
      ctx.fillStyle='#fff8ce'
      ctx.font='900 17px sans-serif'
      ctx.textAlign='center'
      ctx.fillText(price+' 蜜',X(c+.5),Y(r)+40)
      ctx.restore()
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
      const lift=drawZombie(ctx,z,x,y,aspect,clock,game.phase==='ready',game.level.water?.includes(r))
      health(x,y-h-10-lift,z.hp/enemies[z.t].hp,z.slow>0?'#92edff':'#ff6947')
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
  weather(ctx,game.level.scene,clock)
}
