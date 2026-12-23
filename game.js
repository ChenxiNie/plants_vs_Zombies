import {Battle,plants,levels} from './battle.js'
import {render,icon,cell,effect} from './render.js'

const $=s=>document.querySelector(s)
const field=$('#field'),dialog=$('#dialog'),sheet=$('#sheet')
let game,selected=null,hover=null,speed=1,audio,muted=false,menu=''
let noticeTimer
const cards=[]
const saved=key=>{try{return localStorage.getItem('yard-'+key)}catch{return null}}
const save=(key,v)=>{try{localStorage.setItem('yard-'+key,v)}catch{}}
muted=saved('mute')==='1'
function soundIcon(){
  $('#sound').innerHTML='<svg viewBox="0 0 32 32"><path d="M3 11H9L17 4V28L9 21H3Z"/><path d="'+
    (muted?'M22 12L30 20M22 20L30 12':'M21 11Q26 16 21 21M25 6Q35 16 25 26')+
    '" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round"/></svg>'
  $('#sound').setAttribute('aria-pressed',String(!muted))
}
soundIcon()
function enableAudio(){
  if(!muted&&window.AudioContext){
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume()
  }
}
document.addEventListener('pointerdown',enableAudio)
function tone(freq,end,duration,volume=.05,delay=0,type='sine'){
  if(!audio||muted)return
  const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+delay
  osc.type=type
  osc.frequency.setValueAtTime(freq,start)
  osc.frequency.exponentialRampToValueAtTime(end,start+duration)
  gain.gain.setValueAtTime(volume,start)
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
  osc.connect(gain).connect(audio.destination)
  osc.start(start)
  osc.stop(start+duration)
}
function jingle(notes){notes.forEach((f,i)=>tone(f,f,.35,.08,i*.12,'triangle'))}
function notice(text){
  clearTimeout(noticeTimer)
  $('#notice').textContent=text
  $('#notice').style.opacity=text?1:0
  noticeTimer=setTimeout(()=>$('#notice').style.opacity=0,1800)
}
function bounceSound(strength){
  tone(155,57,.13,.06*strength,0,'triangle')
}
function event(name,p){
  effect(name,p,bounceSound)
  switch(name){
    case 'wave':
      notice(p===game.level.waves.length?(game.index===2?'最后一波 · 瓜王驾到！':'最后一波！'):'第 '+p+' 波来袭！')
      jingle([294,392,494])
      break
    case 'fire':tone(420,130,.09,.021);break
    case 'hit':tone(180,80,.11,.04);break
    case 'kill':tone(320,55,.24,.075,0,'triangle');break
    case 'bite':tone(100,48,.18,.04,0,'triangle');break
    case 'boom':tone(175,22,.55,.18,0,'triangle');break
    case 'dig':tone(230,110,.14);break
    case 'plant':tone(290,630,.19,.085);break
    case 'income':case 'nectar':
      if(name==='nectar')tone(910,1250,.19,.028)
      $('#bank img').animate([{transform:'scale(1.16)'},{transform:'scale(1)'}],{duration:380})
      break
    case 'won':
      save('win'+game.index,'1')
      jingle([392,494,587,784,988,1175])
      openMenu('won')
      break
    case 'lost':
      jingle([392,330,294,196])
      openMenu('lost')
      break
  }
}
function reset(index){
  closeMenu()
  game=new Battle(index,event)
  effect('reset')
  hover=selected=null
  notice('')
  $('#level span').textContent='第 '+(index+1)+' 关 · '+game.level.name
  $('#ticks').innerHTML='<i></i>'.repeat(game.level.waves.length-1)
  refresh()
}
function start(){
  if(game.phase!=='ready'||dialog.open)return
  game.phase='play'
  selected=null
  tooltipOff()
  jingle([392,523,659])
  refresh()
}
function select(t){
  if(selected===t){selected=null;refresh();return}
  if(t!==5){
    if(game.cooldowns[t]>0)return notice('植物还在恢复中')
    if(game.money<plants[t].cost)return notice('花蜜不足，还差 '+(plants[t].cost-game.money))
  }
  selected=t
  tone(530,710,.09)
  notice('')
  refresh()
}
function tooltipOff(){$('#tooltip').style.opacity=0}
function tooltip(el,text){
  el.addEventListener('pointerenter',e=>{
    if(e.pointerType==='touch')return
    const box=el.getBoundingClientRect(),dock=$('#deck').getBoundingClientRect()
    const tip=$('#tooltip')
    tip.textContent=text()
    tip.style.opacity=1
    tip.style.left=(box.x+box.width/2-dock.x)+'px'
  })
  el.addEventListener('pointerleave',tooltipOff)
  el.addEventListener('click',tooltipOff)
}
icon(10,$('#mascot'))
for(const [i,p] of plants.entries()){
  const b=document.createElement('button')
  b.className='card'
  b.innerHTML='<span>'+p.name+'</span><canvas></canvas><b><img alt="" src="assets/honey.svg">'+p.cost+'</b><i></i><small></small>'
  icon(i,b.querySelector('canvas'))
  b.onclick=()=>select(i)
  tooltip(b,()=>p.info+'  ['+(i+1)+']')
  cards.push(b)
  $('#cards').append(b)
}
const shovel=$('#shovel')
icon(5,$('#shovel canvas'))
shovel.onclick=()=>select(5)
tooltip(shovel,()=>game.phase==='ready'?'铲除植物，退回全部花蜜 [6]':'铲除植物，不返还花蜜 [6]')
tooltip($('#bank'),()=>'每 6 秒自动获得 25 花蜜')
function label(el,text){if(el.textContent!==text)el.textContent=text}
function refresh(){
  const ready=game.phase==='ready'
  $('#start').hidden=!ready
  $('#summary').hidden=ready
  label($('#summary b'),game.kills+' / '+game.total)
  label($('#bank strong'),String(game.money))
  $('#bank strong').style.fontSize=game.money>999?'29em':'35em'
  $('#bank i').style.width=(1-game.sun/6)*100+'%'
  label($('#progress span'),'第 '+(game.wave+1)+' / '+game.level.waves.length+' 波')
  $('#fill').style.width=(game.kills/game.total*100)+'%'
  cards.forEach((b,i)=>{
    const cd=game.cooldowns[i]
    b.classList.toggle('poor',plants[i].cost>game.money)
    b.classList.toggle('selected',selected===i)
    b.setAttribute('aria-pressed',String(i===selected))
    b.querySelector('i').style.height=cd/plants[i].cd*100+'%'
    label(b.querySelector('small'),cd>0?String(Math.ceil(cd)):'')
  })
  shovel.classList.toggle('selected',selected===5)
  field.style.cursor=selected===null?'default':'crosshair'
}
field.onpointermove=e=>hover=cell(e)
field.onpointerleave=()=>hover=null
field.onclick=e=>{
  const square=cell(e)
  if(dialog.open)return
  if(!square){selected=null;refresh();return}
  if(selected===null)return notice('先选下方的植物，再点击空地种植')
  if(game.place(selected,square.r,square.c)){
    selected=null
    notice('')
    refresh()
  }else notice(selected===5?'这里没有植物':'这块草地已经有植物啦')
}
field.oncontextmenu=e=>{e.preventDefault();selected=null;refresh()}
$('#start').onclick=start
$('#sound').onclick=()=>{
  muted=!muted
  save('mute',muted?'1':'0')
  soundIcon()
  enableAudio()
  tone(660,870,.18)
}
$('#speed').onclick=()=>{
  speed=3-speed
  $('#speed').textContent=speed+'×'
  tone(410,410*speed,.15)
}
$('#help').onclick=()=>openMenu('help')
$('#pause').onclick=()=>openMenu('pause')
$('#level').onclick=()=>openMenu('levels')
function closeMenu(){
  dialog.close()
  menu=''
}
function openMenu(kind){
  menu=kind
  tooltipOff()
  hover=null
  const states={
    help:['怎么玩？','选植物，再点空地种下。守住左边的小屋！<br>每 6 秒自动收集 25 花蜜，开战前铲除全额返还。'],
    pause:['休息一下','第 '+(game.index+1)+' 关 · '+game.level.name+'　'+(game.phase==='ready'?'布阵中':'第 '+(game.wave+1)+' 波')],
    levels:['选择关卡',game.phase==='play'?'切换关卡会重新布阵':''],
    won:[game.index===2?'瓜王败退！':'小院守住了！','成功击退 '+game.kills+' 只倭瓜头僵尸'],
    lost:['小院失守了','倭瓜头闯进了小屋！试试在前排放刺栗卫士。']
  }
  const [title,desc]=states[kind]
  sheet.innerHTML='<h2>'+title+'</h2>'+(desc?'<p>'+desc+'</p>':'')
  if(kind==='help'){
    plants.forEach((p,i)=>{
      const row=document.createElement('div')
      row.className='line'
      row.innerHTML='<strong>'+p.name+'</strong><span>'+p.info+'</span>'
      row.prepend(icon(i))
      sheet.append(row)
    })
    sheet.insertAdjacentHTML('beforeend','<p>数字 1–5 选植物，6 选铲子，右键取消<br>空格开始或暂停，点击倍速按钮可加速</p>')
  }
  if(kind==='levels'){
    levels.forEach((level,i)=>{
      const b=document.createElement('button')
      b.className='level-option'+(game.index===i?' current':'')
      b.innerHTML='<span>第 '+(i+1)+' 关 · '+level.name+'</span><small>'+(saved('win'+i)?'已通关':level.waves.length+' 波')+'</small>'
      b.prepend(icon([6,7,9][i]))
      b.onclick=()=>reset(i)
      sheet.append(b)
    })
  }
  const buttons=document.createElement('div')
  buttons.className='buttons'
  const add=(name,action,style='action')=>{
    const b=document.createElement('button')
    b.className=style
    b.textContent=name
    b.onclick=action
    buttons.append(b)
  }
  if(kind==='pause'||kind==='won'||kind==='lost'){
    add('选择关卡',()=>openMenu('levels'),'secondary')
    add('重新开始',()=>reset(game.index),kind==='lost'||kind==='won'&&game.index===2?'action':'secondary')
  }
  if(kind==='won'&&game.index<2)add('下一关',()=>reset(game.index+1))
  if(kind==='pause')add('继续游戏',closeMenu)
  if(kind==='levels'||kind==='help')add(kind==='help'?'知道了':'返回',back)
  sheet.append(buttons)
  if(!dialog.open)dialog.showModal()
}
function back(){
  if(game.phase==='won'||game.phase==='lost')openMenu(game.phase)
  else closeMenu()
}
dialog.oncancel=e=>{e.preventDefault();back()}
dialog.onclick=e=>{if(e.target===dialog)back()}
document.onkeydown=e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  if(dialog.open){
    if(e.code==='Space'&&menu==='pause'){e.preventDefault();closeMenu()}
    return
  }
  enableAudio()
  if(e.code==='Space'){
    e.preventDefault()
    if(game.phase==='ready')start()
    else openMenu('pause')
  }else if(e.key==='Escape'){
    if(selected===null)openMenu('pause')
    else {selected=null;refresh()}
  }else if(/^[1-6]$/.test(e.key))select(+e.key-1)
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&game.phase==='play'&&!dialog.open)openMenu('pause')
})
reset(0)
let last=performance.now(),nextUpdate=0
function frame(now){
  const dt=Math.max(0,Math.min((now-last)/1000,.15))*speed
  last=now
  if(!dialog.open){
    let elapsed=dt
    while(elapsed>0){
      const step=Math.min(elapsed,1/60)
      game.tick(step)
      elapsed-=step
    }
    if(now>nextUpdate){refresh();nextUpdate=now+80}
    render(game,selected,hover,dt)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
