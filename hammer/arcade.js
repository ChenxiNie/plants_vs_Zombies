import {Round,LANES,LIMIT,CHARGE,WAVES} from './play.js'
import {drawZombie,prepareZombies,parts,heights} from '../zombies.js'
import {DANCER} from '../battle.js'

const $=s=>document.querySelector(s)
const yard=$('#yard'),g=yard.getContext('2d'),dialog=$('dialog')
const H=800,pi=Math.PI
let W,round,menu,now=0,last=0,aim,swing,shake=0,endDelay=0
let effects=[],audio
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function read(key){
  try{return Number(localStorage.getItem('mallet-'+key))||0}catch{return 0}
}
function save(key,value){
  try{localStorage.setItem('mallet-'+key,String(value))}catch{}
}
let best=read('best'),muted=!!read('mute')
function enableAudio(){
  if(!muted&&window.AudioContext){
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume()
  }
}
function tone(hz,to,duration,delay=0,volume=.07,type='sine'){
  if(!audio||muted)return
  const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay
  o.type=type
  o.frequency.setValueAtTime(hz,t)
  o.frequency.exponentialRampToValueAtTime(to,t+duration)
  gain.gain.setValueAtTime(volume,t)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(gain).connect(audio.destination)
  o.start(t)
  o.stop(t+duration)
}
function squeak(heavy){
  tone(heavy?160:325,45,.18,0,.2,'triangle')
  tone(heavy?420:800,heavy?170:1420,.095,.02,.08)
  tone(heavy?240:1280,heavy?120:460,.13,.09,.06)
}
function bell(notes){
  notes.forEach((f,i)=>tone(f,f,.32,i*.1,.09,'triangle'))
}
function muteButton(){
  $('#sound').setAttribute('aria-pressed',String(!muted))
}
$('#sound').onclick=()=>{
  muted=!muted
  muteButton()
  save('mute',+muted)
  enableAudio()
  tone(820,1040,.24)
}
muteButton()

function resize(){
  const scale=Math.min(2,devicePixelRatio)*yard.clientHeight/H
  W=H*yard.clientWidth/yard.clientHeight
  yard.width=Math.round(W*scale)
  yard.height=Math.round(H*scale)
  g.setTransform(scale,0,0,scale,0,0)
  g.imageSmoothingQuality='high'
  aim=swing=null
  effects=[]
}
resize()
new ResizeObserver(resize).observe(yard)

function npc(z){
  const h=Math.min(z.t===3?192:160,W*.262)*(z.t===2?1.06:1)
  return {x:z.x*W,y:LANES[z.lane]*H,h}
}
function targetAt(point){
  let nearest=null,d=Infinity
  for(const z of round.targets){
    const {x,y,h}=npc(z)
    const dist=Math.hypot((point.x-x)/(.5*h),(point.y-y+.54*h)/(.65*h))
    if(dist<=1&&dist<d){nearest=z;d=dist}
  }
  return nearest
}
function strike(z,point){
  if(round?.phase!=='play'||dialog.open)return
  const heavy=round.charge===CHARGE&&!!z
  if(round.strike(z)){
    swing={...point,start:now,heavy}
    showHUD()
  }
}
function point(e){
  const r=yard.getBoundingClientRect()
  return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}
}
yard.onpointermove=e=>{if(e.pointerType!=='touch')aim=point(e)}
yard.onpointerleave=()=>aim=null
yard.onpointerdown=e=>{
  if(e.button!==0||round?.phase!=='play')return
  enableAudio()
  const p=point(e)
  aim=e.pointerType==='touch'?null:p
  strike(targetAt(p),p)
}
yard.oncontextmenu=e=>e.preventDefault()

function showHUD(){
  const playing=!!round
  $('#stage').classList.toggle('play',playing)
  $('#intro').hidden=$('#help').hidden=playing
  $('#status').hidden=$('#power').hidden=$('#pause').hidden=!playing
  $('#label').textContent=playing?'得分':'最高分'
  $('#score').textContent=playing?round.score:best
  if(!playing)return
  $('#wave').textContent='第 '+(round.wave+1)+' / '+WAVES.length+' 波'
  $('#lives').setAttribute('aria-label','还剩 '+round.lives+' 份饺子')
  $('#lives').querySelectorAll('svg').forEach((el,i)=>el.classList.toggle('gone',i>=round.lives))
  $('#power').classList.toggle('ready',round.charge===CHARGE)
  $('#power b').textContent=round.charge===CHARGE?'下一锤震场！':'重锤'
  $('#meter').querySelectorAll('i').forEach((el,i)=>el.classList.toggle('on',i<round.charge))
  $('#chain').textContent=round.combo>1?round.combo+' 连击':''
}
function reset(){
  if(dialog.open)dialog.close()
  menu=aim=swing=null
  effects=[]
  endDelay=shake=0
  last=performance.now()
}
function start(){
  reset()
  enableAudio()
  round=new Round(onEvent)
  showHUD()
  bell([392,523,784])
}
function home(){
  reset()
  round=null
  showHUD()
}
function resume(){
  if(menu==='help')return home()
  if(menu!=='pause')return
  dialog.close()
  menu=null
  round.phase='play'
  last=performance.now()
}
function panel(kind){
  if(dialog.open)return
  menu=kind
  const help=kind==='help',paused=kind==='pause'
  if(paused)round.phase='pause'
  $('h2').textContent={help:'怎么敲？',pause:'歇一锤',won:'饺子守住啦！',lost:'饺子被抢光啦！'}[kind]
  $('#body').innerHTML=help?
    '<p>点击或轻触倭瓜，别让它越过左侧红线。<br>漏掉一只，就少一份饺子。</p><p>水饺瓜一锤，锅盔瓜两锤，瓜王五锤。<br>命中五次，下一锤能震飞附近的倭瓜！</p><p>按 1、2、3 敲上、中、下路最靠左的瓜。<br>空格暂停或继续。</p>':
    '<strong>'+round.score+' 分</strong><p>击退 '+round.kills+' 只　最高连击 '+round.longest+'</p>'+
    (paused?'<p>命中五次，下一锤能震飞一片！</p>':'<p>个人最高分　'+best+'</p>')
  $('#again').hidden=!paused
  $('#home').hidden=help
  $('#go').textContent=help?'知道了':paused?'继续游戏':'再来一局'
  $('#go').onclick=help||paused?resume:start
  dialog.showModal()
}
function pause(){
  if(round?.phase==='play'&&!dialog.open)panel('pause')
}
$('#pause').onclick=pause
$('#help').onclick=()=>panel('help')
$('#again').onclick=start
$('#home').onclick=home
dialog.oncancel=e=>{e.preventDefault();menu==='pause'?resume():home()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('blur',pause)
document.onkeydown=e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
  if(e.code==='Space'&&(!dialog.open||menu==='pause')){
    e.preventDefault()
    if(!round)$('#start').click()
    else if(menu==='pause')resume()
    else pause()
  }else if(!dialog.open&&round?.phase==='play'){
    if(e.key==='Escape')pause()
    if(/^[123]$/.test(e.key)){
      enableAudio()
      const z=round.targets.filter(z=>z.lane===Number(e.key)-1&&z.x<=1).sort((a,b)=>a.x-b.x)[0]
      if(z){
        const {x,y,h}=npc(z)
        strike(z,{x,y:y-h*.6})
      }
    }
  }
}

function onEvent(type,data){
  if(type==='miss'){tone(265,53,.13);return}
  if(type==='wave'){
    if(data>0){
      bell([523,660,784])
      effects.push({type,life:1.35,start:now,text:data===2?'最后一波！':'第二波，锅盔瓜出没！'})
    }
    return
  }
  if(type==='impact'){
    const {target,heavy}=data
    const {x,y,h}=npc(target)
    effects.push({type,x,y:y-.62*h,h,heavy,start:now,life:.36})
    shake=reduced?0:heavy?12:3.5
    squeak(heavy)
    return
  }
  const z=type==='escape'?data:data.z
  const pos=npc(z)
  if(type==='escape')tone(290,85,.5,0,.1,'triangle')
  if(type==='dent')tone(1050,760,.17,.03)
  effects.push({type,...pos,start:now,t:z.t,life:.79,text:type==='escape'?'−1 份':('+'+data.points)})
}

function text(s,x,y,size,fill){
  g.font='1000 '+size+'px "Noto Sans CJK SC", sans-serif'
  g.textAlign='center'
  g.lineJoin='round'
  g.lineWidth=size*.19
  g.strokeStyle='#411628'
  g.fillStyle=fill
  g.strokeText(s,x,y)
  g.fillText(s,x,y)
}
function star(x,y,r,angle){
  g.beginPath()
  for(let i=0;i<10;i++){
    const a=angle+i*pi/5,size=i%2?r*.48:r
    g.lineTo(x+Math.cos(a)*size,y+Math.sin(a)*size)
  }
  g.closePath()
  g.fillStyle='#ffea47'
  g.fill()
  g.lineWidth=r*.16
  g.strokeStyle='#a33d0e'
  g.stroke()
}
function figure(z,x,y,h,idle=false){
  const scale=h/heights[z.t]
  g.save()
  g.translate(x,y)
  if(z.stun>0)g.rotate(-.16*Math.sin(pi*z.stun/.19))
  g.scale(scale,scale)
  drawZombie(g,z,0,0,1,now,idle,false)
  g.restore()
  if(!idle&&z.max>1){
    const r=h*.044
    for(let i=0;i<z.max;i++){
      g.beginPath()
      g.arc(x+(i-(z.max-1)*.5)*r*2.7,y-h-13,r,0,pi*2)
      g.fillStyle=i<z.hp?'#ffcd26':'#7b4960'
      g.fill()
      g.lineWidth=3
      g.strokeStyle='#411628'
      g.stroke()
    }
  }
}
function attract(){
  const scale=Math.min(W/1150,1)
  const base=W<650?H*.631:H*.691
  const unit=Math.min(243,W*.4)
  const offset=Math.min(unit*.98,W*.33)
  for(const sign of [-1,1]){
    const x=W/2+sign*unit*.86
    if(W<750)continue
    const bob=Math.sin(now*3+sign)
    for(let i=0;i<3;i++){
      star(x+sign*unit*(.43+.23*i),base-unit*(.85-i*.3+.035*bob),unit*(.038+.014*i),now*.65+i)
    }
  }
  figure({t:4,walk:2,x:7},W/2-offset,base-unit*.08,unit*.79,true)
  figure({t:DANCER,rhythm:now,walk:1},W/2+offset,base-unit*.07,unit*.82,true)
  figure({t:0,walk:0,x:7},W/2,base+unit*.025,unit,true)
  if(scale<.82)return
  // Lantern reflections on drifting motes in the foreground.
  for(let i=0;i<30;i++){
    const u=(i*.417+now*.081)%1
    g.fillStyle='rgba(255,230,138,'+(.7*Math.sin(pi*u))+')'
    g.beginPath()
    g.arc(W*((i*.618)%1)+Math.sin(i+now)*14,(1-u)*H,1.8+i%3,0,pi*2)
    g.fill()
  }
}
function street(){
  const x=W*LIMIT
  g.save()
  const glow=g.createLinearGradient(0,0,x,0)
  glow.addColorStop(0,'#a80821aa')
  glow.addColorStop(1,'#ff424229')
  g.fillStyle=glow
  g.fillRect(0,H*.224,x,H*.7)
  g.beginPath()
  g.moveTo(x,H*.224)
  g.lineTo(x,H*.924)
  g.setLineDash([14,11])
  g.lineCap='round'
  for(const [w,color] of [[9,'#921229'],[5,'#ff5949']]){
    g.strokeStyle=color
    g.lineWidth=w
    g.stroke()
  }
  g.restore()
  for(const [i,lane] of LANES.entries()){
    text(i+1,x*.5,H*lane-51,Math.min(x*.52,31),'#fff3c3')
    for(const z of round.targets){
      if(z.lane!==i)continue
      const {x,y,h}=npc(z)
      figure(z,x,y,h)
    }
  }
}
function effect(f){
  const u=(now-f.start)/f.life
  const {x,y,h}=f
  g.save()
  g.globalAlpha=Math.min(1,(1-u)*3)
  if(f.type==='wave'){
    text(f.text,W/2,H*.54,Math.min(43,W*.072),'#ffed72')
  }else if(f.type==='impact'){
    const r=h*(.26+u*.48)
    if(f.heavy){
      g.beginPath()
      g.ellipse(x,y,W*.3*Math.sqrt(u),H*.34*Math.sqrt(u),0,0,2*pi)
      g.lineWidth=12*(1-u)
      g.strokeStyle='#ffe64a'
      g.stroke()
    }
    for(let i=0;i<9;i++){
      const a=i*pi*2/9+u*.45
      star(x+Math.cos(a)*r,y+Math.sin(a)*r,(1-u)*h*.14,a)
    }
  }else{
    if(f.type==='pop'){
      const {head,body}=parts[f.t]
      g.save()
      g.globalAlpha*=Math.max(0,1-2*u)
      g.translate(x,y)
      g.rotate(u*1.6)
      g.drawImage(body,-h/2,-h*(1-u),h,h*(1-u))
      g.restore()
      g.save()
      g.translate(x+(x>W*.75?-1:1)*h*u,y-h*(.67+2.55*u-3.78*u*u))
      g.rotate(8.5*u)
      g.drawImage(head,-h/2,-h*.32,h,h)
      g.restore()
    }
    text(f.text,Math.max(52,Math.min(W-50,x)),Math.max(100,y-h*(.85+u*.65)),h*.246,
      f.type==='escape'?'#ff7954':f.type==='dent'?'#fff':'#fff34f')
  }
  g.restore()
}
const mallet=new Image()
mallet.src='mallet.svg'
function hammer(){
  const age=swing?(now-swing.start)/.26:1
  const p=age<1?swing:aim
  if(!p||round.phase!=='play')return
  const motion=age<1?Math.sin(pi*Math.sqrt(age)):0
  const size=Math.min(128,W*.22)*(swing?.heavy&&age<1?1.42:1)
  const side=p.x>W-.95*size?-1:1
  g.save()
  g.translate(p.x,p.y)
  g.scale(side,1)
  g.globalAlpha=age>=1||aim?1:Math.min(1,(1-age)*3)
  g.beginPath()
  g.ellipse(0,0,16,10,0,0,pi*2)
  g.strokeStyle='#fff9ae'
  g.lineWidth=3
  g.stroke()
  g.translate(size*(.32-.28*motion),size*(-.67+.55*motion))
  g.rotate(-.27-1.14*motion)
  if(round.charge===CHARGE||age<1&&swing.heavy){g.shadowColor='#ffed45';g.shadowBlur=22}
  g.drawImage(mallet,-size/2,-size*.31,size,size*194/160)
  g.restore()
}
function frame(t){
  const dt=Math.max(0,Math.min(.08,(t-last)/1000))
  last=t
  if(!dialog.open){
    now+=dt
    g.clearRect(0,0,W,H)
    if(!round)attract()
    else{
      const previous=round.phase
      const oldCombo=round.combo
      round.tick(dt)
      if(oldCombo!==round.combo||round.lives!==lastLives||round.wave!==lastWave){
        showHUD()
        lastLives=round.lives;lastWave=round.wave
      }
      if(previous==='play'&&round.phase!=='play'){
        best=Math.max(best,round.score)
        save('best',best)
        endDelay=.8
        bell(round.phase==='won'?[523,659,784,1047]:[392,330,196])
      }
      g.save()
      g.translate(shake*Math.cos(now*85),shake*Math.sin(now*100))
      shake*=Math.exp(-16*dt)
      street()
      effects=effects.filter(f=>now-f.start<f.life)
      for(const f of effects)effect(f)
      g.restore()
      hammer()
      if(endDelay>0&&(endDelay-=dt)<=0)panel(round.phase)
    }
  }
  requestAnimationFrame(frame)
}
let lastLives,lastWave
const atlas=new Image()
atlas.src='../assets/squash.webp'
try{
  await Promise.all([atlas.decode(),mallet.decode()])
  prepareZombies(atlas)
  home()
  $('#start span').textContent='开锤！'
  $('#start').disabled=false
  $('#start').onclick=start
  requestAnimationFrame(frame)
}catch(error){
  $('#start span').textContent='重新加载'
  $('#start').disabled=false
  $('#start').onclick=()=>location.reload()
  console.error(error)
}
