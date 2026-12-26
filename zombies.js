import {enemies,GIANT,RIDER,DANCER,BACKUP,BEAT,THROW_DURATION} from './battle.js'

// Trace the collars in atlas coordinates so the hands, sleeves and cape
// stay attached to the body while the head keeps its hat and stem.
const collars=[
  'M4 424 L70 426 Q109 449 143 446 Q199 463 226 456 Q235 439 289 449 Q300 476 310 463 L479 476',
  'M516 423 L586 430 Q609 448 641 446 Q702 465 750 455 L797 439 Q807 473 816 462 L1065 473',
  'M1066 414 L1128 423 Q1162 440 1185 439 L1238 452 Q1253 440 1313 442 Q1350 412 1388 420 L1430 448 L1583 462',
  'M1606 415 L1670 425 Q1720 448 1742 448 L1806 461 Q1829 445 1873 450 Q1930 401 2000 438 L2172 452'
]
export const heights=[111,106,120,145,112,112,105,125,164,76,120,96]
const base=[0,1,2,3,0,0,1,2,2,0,1,1]
export const parts=[]
const surface=()=>{
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=240
  return canvas
}
// The face, torso, and two boots pivot independently. The traced edges and
// ankles use atlas coordinates. Hip positions and ankle-to-sole distances
// were measured with the boots flat on the ground in a 240×240 local frame.
const rigs=[
  {
    hem:'M4 548 L149 594 L195 614 L212 604 L223 611 L257 580 L291 611 L303 603 L327 616 L372 595 L479 582',
    boots:[[163,641,'M48 726 V614 L135 624 L163 619 L198 652 V726 Z'],
           [349,641,'M279 726 V644 L326 626 L364 615 L398 657 L428 686 V726 Z']],
    hips:[[105,188],[144,189]],soles:[24,24]
  },
  {
    hem:'M516 560 L694 579 L732 599 L743 590 L770 610 L780 583 L823 620 L845 602 L882 564 L881 542 L1065 512',
    boots:[[664,653,'M551 726 V596 L658 622 L699 655 L741 669 V726 Z'],
           [924,590,'M887 570 L920 534 L1013 533 V688 H918 L917 627 Z']],
    hips:[[102,181],[133,182]],soles:[17,16]
  },
  {
    hem:'M1066 565 L1223 588 L1273 614 L1304 637 L1322 608 L1356 618 L1406 603 L1449 574 L1583 554',
    boots:[[1220,646,'M1106 726 V596 L1187 626 L1223 627 L1273 660 V726 Z'],
           [1444,640,'M1376 726 V643 L1420 633 L1457 604 L1515 621 V726 Z']],
    hips:[[102,190],[139,189]],soles:[21,24]
  },
  {
    hem:'M1606 559 L1744 591 L1775 612 L1798 610 L1820 593 L1900 589 L1923 614 L1964 627 L2012 659 L2172 716',
    boots:[[1766,641,'M1658 725 V606 L1727 622 L1780 626 L1818 666 V725 Z'],
           [1963,658,'M1900 725 L1909 666 L1948 637 L1984 633 L2022 661 V725 Z']],
    hips:[[91,185],[124,186]],soles:[23,18]
  }
]
const tau=Math.PI*2
const pen='#402016'
function path(g,d,fill,stroke=pen,width=5){
  const p=new Path2D(d)
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin=g.lineCap='round';g.stroke(p)}
}
function ellipse(g,x,y,w,h,fill,stroke=null,width=3){
  g.beginPath();g.ellipse(x,y,w,h,0,0,tau)
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function gradient(g,y,h,...colors){
  const fill=g.createLinearGradient(0,y,0,y+h)
  colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c))
  return fill
}
// The dumpling and the knot travel with the head, even when it flies off.
function dumplingHat(g){
  g.clearRect(116,0,85,32) // Hide the original stem beneath the dumpling.
  const red=gradient(g,35,37,'#ff5532','#e71b16','#990e14')
  // Two loose ends of the headscarf.
  path(g,'M170 58 Q201 37 229 47 L217 57 L232 64 Q210 73 175 66Z',red)
  path(g,'M178 57 Q214 67 220 99 L204 90 L199 104 Q192 78 173 72Z',red)
  path(g,'M187 63 L211 55 M189 69 L204 82',null,'#ff9b47',3)
  // A prawn tail peeking out of the pinched end.
  path(g,'M143 37 Q177 10 193 23 Q203 2 225 6 Q224 18 210 24 Q226 24 231 36 Q213 47 196 36 Q183 34 174 49Z',gradient(g,5,39,'#ffad38','#f43c13','#bd2513'))
  path(g,'M168 24 Q178 26 181 39 M186 22 L193 34',null,'#ffdda0',6)
  // Straight seam, flour highlights and a gently browned base.
  path(g,'M24 13 Q38 22 63 14 Q86 5 113 9 Q134 5 159 14 Q169 18 183 15 Q177 50 157 55 Q111 65 57 53 Q34 49 24 13Z',gradient(g,9,47,'#fffdf2','#ffe8ae','#da9142'))
  path(g,'M32 22 Q51 30 72 19 Q93 11 109 16 Q128 11 152 21 Q165 26 177 22',null,'#d99d54',4)
  path(g,'M36 19 Q51 25 72 15 Q92 8 109 12 Q129 8 151 16 Q166 22 179 18',null,'#fffdf6',5)
  path(g,'M55 25 Q55 32 64 37 M73 20 L76 27 M149 20 Q149 27 143 31 M165 25 L159 33',null,'#dca564',3)
  path(g,'M85 26 Q103 20 123 25',null,'#fffef1',7)
  ellipse(g,135,28,5,3,'#fffef1')
  path(g,'M63 47 Q118 24 178 47 L185 73 Q121 53 53 74Z',red)
  path(g,'M65 53 L77 49 M60 66 L75 62 M158 49 L175 53 M158 62 L178 66',null,'#ffd262',3)
  ellipse(g,184,59,12,13,'#ed271b',pen,4)
  path(g,'M179 56 Q181 50 187 53',null,'#ff9661',4)
  g.fillStyle='#fffae7'
  g.font='900 24px "Noto Sans CJK SC",sans-serif'
  g.textAlign='center'
  g.fillText('喜家德',117,62)
}

function kitchenGear(g){
  path(g,'M112 163 L145 159 L159 194 Q130 204 93 194Z',gradient(g,161,39,'#ff6c30','#d01d15','#89131c'),pen,4)
  path(g,'M109 172 L144 171 M102 190 Q125 196 151 190',null,'#ffc45c',3)
  path(g,'M115 177 H141 Q129 196 115 177Z','#fff2c9',pen,2)
  // Angle the rolling pin through the open space beside the front fist.
  g.save()
  g.translate(56,153)
  g.rotate(-.43)
  path(g,'M-6 -62 V-80 Q0 -88 6 -80 V-62 M-6 -17 V-6 H6 V-17 M-6 10 V21 Q0 28 6 21 V10','#c77b32',pen,4)
  path(g,'M-14 -62 Q0 -69 14 -62 V-15 Q0 -8 -14 -15Z',gradient(g,-64,51,'#ffcd76','#df8c37','#ab5815'))
  path(g,'M-7 -56 V-22',null,'#ffe89a',5)
  path(g,'M7 -54 V-29',null,'#af5a1c',3)
  g.restore()
}

const wisp=new Path2D('M0 0 C-14 -12 12 -17 1 -31')
function steam(g,time){
  g.save()
  g.lineCap='round'
  g.strokeStyle='#fffef1'
  for(let i=0;i<3;i++){
    const u=(time*.76+i/3)%1
    g.save()
    g.translate(78+i*33+5*Math.sin(tau*u),10-31*u)
    g.globalAlpha*=.9*Math.sin(Math.PI*u)
    g.lineWidth=7-3*u
    g.stroke(wisp)
    g.restore()
  }
  g.restore()
}

function gear(g,t){
  if(t===0)dumplingHat(g)
  if(t===GIANT){
    // Riveted iron brow and a pair of curved ivory horns.
    for(const side of [0,1]){
      g.save()
      if(side){g.translate(240,0);g.scale(-1,1)}
      path(g,'M76 45 Q37 53 24 11 Q9 68 61 74Z',gradient(g,11,65,'#fffbe6','#ffe38b','#a26225'))
      path(g,'M52 42 L71 51 L60 75 L42 66Z','#e59721')
      g.restore()
    }
    path(g,'M51 47 Q121 24 183 49 L191 73 Q110 47 45 70Z',gradient(g,35,38,'#d7e5ef','#526177','#1e2135'))
    for(const x of [61,85,146,170])ellipse(g,x,49+Math.abs(110-x)*.15,5,5,'#ffb526',pen,3)
    path(g,'M115 33 L131 48 L114 68 L99 48Z','#fabe3b')
    path(g,'M115 39 L123 48 L114 59 L106 48Z','#ee3319',null)
  }
  if(t===RIDER){
    path(g,'M64 59 Q68 16 114 23 Q157 23 166 62Z',gradient(g,24,34,'#ff6d45','#d31930'))
    path(g,'M107 24 L102 9 M81 13 L131 5',null,pen,8)
    path(g,'M81 13 L131 5',null,'#fdc828',5)
    path(g,'M40 69 Q74 46 163 54 L173 68 Q113 60 49 82Z','#ff4931')
    ellipse(g,112,42,10,10,'#ffe269')
  }
  if(t===DANCER||t===BACKUP){
    const accent=t===DANCER?'#ff3bad':'#24fbd6'
    path(g,'M48 91 C40 0 174 -1 181 94',null,'#281237',18)
    path(g,'M48 91 C40 0 174 -1 181 94',null,accent,7)
    ellipse(g,183,94,20,30,'#361249')
    ellipse(g,185,94,13,22,accent,'#fff5b0',3)
    path(g,'M191 85 L181 94 L189 94 L179 104',null,'#381537',4)
    path(g,'M36 91 L159 79 L156 105 Q135 134 99 105 L88 102 Q63 129 42 110Z',
      gradient(g,80,40,'#220946','#6535a8','#11102f'),pen,9)
    path(g,'M36 91 L159 79 L156 105 Q135 134 99 105 L88 102 Q63 129 42 110Z',null,accent,5)
    path(g,'M54 102 L65 93 M111 104 L130 88 M123 106 L140 92',null,'#fff',4)
    if(t===DANCER)path(g,'M146 34 L155 49 L175 47 L163 62 L171 81 L151 74 L135 87 L136 66 L119 56 L140 53Z','#ffdc31','#5c1f17',4)
  }
  if(t===4){
    // Scalloped paper hood and flame.
    path(g,'M69 66 Q87 19 131 25 Q172 26 186 78 Q125 49 69 66Z',gradient(g,24,46,'#ffb642','#fc491e','#ad1414'))
    path(g,'M93 57 Q106 32 119 27 M152 61 Q151 35 135 28',null,'#ad2919',5)
    path(g,'M63 68 Q105 44 185 70 L190 83 Q116 60 59 79Z','#ffc62a')
    path(g,'M117 49 Q99 37 130 8 Q135 24 146 27 Q147 45 132 50Z','#ffde3e','#a73710',4)
    path(g,'M124 46 Q119 40 129 28 L134 40 L130 47Z','#fffbaa',null)
  }
  if(t===5){
    // A continuous snorkel runs behind the diver's goggles.
    path(g,'M188 18 V94 Q187 128 147 130',null,pen,17)
    path(g,'M188 18 V94 Q187 128 147 130',null,'#f8c52a',10)
    path(g,'M180 11 H196 V34 H180Z','#ff6534',pen,4)
    path(g,'M149 80 L186 84 L184 107 L148 103Z','#14386c')
    const lens='M48 87 Q59 80 81 87 Q119 57 155 79 Q163 85 155 109 Q150 126 116 117 L90 106 L81 115 Q40 125 48 87Z'
    path(g,lens,'#35bbe652','#102e45',15)
    path(g,lens,null,'#2fd9fb',7)
    path(g,'M113 82 L124 76 M119 89 L132 81 M55 94 L61 90',null,'#e1ffff',4)
  }
  if(t===6){
    path(g,'M108 43 L129 62 L108 81 L87 62Z','#fbd446',pen,4)
    path(g,'M108 50 L120 62 L108 74 L96 62Z','#23cdc7','#8c251a',3)
  }
  if(t===7){
    const ice=gradient(g,11,65,'#fbffff','#80eaff','#118ad6','#114787')
    path(g,'M61 75 L45 32 L82 49 L75 21 L104 39 L120 5 L138 38 L167 18 L163 52 L198 42 L176 84 L159 67 L141 78 L121 61 L90 68Z',ice,'#10366a')
    path(g,'M49 38 L75 62 L68 69 M79 29 L99 49 L90 62 M120 11 L119 55 L108 43 M164 27 L153 63 L143 46 M191 47 L170 73 L167 62','#e6ffff',null)
    path(g,'M58 67 L111 52 L179 72 L169 89 L155 69 L134 72 L116 86 L104 67 L78 73 L68 85Z','#8dfaff','#133557',4)
    path(g,'M118 33 L134 56 L117 73 L101 56Z','#f4ffff','#1159a0',4)
    path(g,'M118 45 L125 56 L117 65 L109 56Z','#218ced',null)
  }
}
const seatX=235,seatY=149
function passenger(g,tilt){
  g.save()
  g.translate(seatX,seatY)
  g.rotate(tilt)
  const size=240*heights[RIDER]/heights[GIANT]
  g.drawImage(parts[RIDER].body,-size/2,-size,size,size)
  g.drawImage(parts[RIDER].head,-size/2,-size,size,size)
  g.restore()
}
function basket(g){
  path(g,'M172 133 L268 125 L253 185 Q219 206 174 183Z',gradient(g,130,62,'#ffc365','#984213'))
  for(let i=0;i<5;i++)path(g,'M'+(186+i*16)+' 143 l-4 42',null,'#6c2c14',4)
  path(g,'M170 125 L268 119 L270 135 L172 144Z',gradient(g,118,26,'#ffe690','#df8731'))
  path(g,'M176 154 L258 147 M178 172 L252 167',null,'#ffda78',4)
  path(g,'M179 129 Q166 175 126 186',null,pen,13)
  path(g,'M179 129 Q166 175 126 186',null,'#c27b30',6)
  ellipse(g,177,132,5,5,'#ffdc69',pen,2)
}
function danceArm(g,phase,lead){
  g.save()
  g.translate(151,161)
  g.rotate(-.56+.51*Math.sin(phase))
  const cuff=lead?'#ff3bad':'#24fbd6'
  path(g,'M-4 0 L23 14 L47 -7',null,pen,19)
  path(g,'M-4 0 L23 14 L47 -7',null,'#b3c746',11)
  path(g,'M32 -3 L43 10 L52 3 L41 -11Z',cuff,pen,3)
  path(g,'M42 -9 Q37 -19 44 -18 L49 -14 L59 -31 Q69 -35 65 -24 L60 -15 Q77 -12 64 -1 L53 2Z','#fff6c7',pen,4)
  g.restore()
}
function rhythmEffects(g,phase,lead){
  const accent=lead?'#ff60c9':'#58ffe9'
  ellipse(g,0,-6,89+9*Math.sin(phase*2),19,'#842bb04d',accent,4)
  for(let i=0;i<2;i++){
    const u=(phase/tau+i*.5)%1
    g.save()
    g.translate((i?1:-1)*(96+8*Math.sin(phase)),-92-144*u)
    g.rotate(Math.sin(phase+i)*.3)
    g.globalAlpha*=Math.sin(u*Math.PI)
    path(g,'M-3 0 V-31 L17 -23 L17 -12 L4 -17 V1Z',accent,pen,3)
    ellipse(g,-6,3,10,7,accent,pen,3)
    g.restore()
  }
}
function lantern(g,angle,angry){
  g.save()
  g.translate(61,156)
  g.rotate(angle)
  const glow=g.createRadialGradient(0,39,9,0,39,64)
  glow.addColorStop(0,angry?'#ff3e24':'#ffb622')
  glow.addColorStop(1,'#ff9b0000')
  ellipse(g,0,39,64,64,glow)
  path(g,'M0 -3 V18 M0 62 L-4 78 H4 L0 62',null,'#62320f',5)
  ellipse(g,0,40,26,24,gradient(g,16,48,'#ec2513','#ff9318','#ffe630','#ec2d10'))
  path(g,'M-8 20 Q-25 40 -8 60 M8 20 Q25 40 8 60',null,'#c5300d',3)
  path(g,'M-13 13 H13 V21 H-13Z M-13 59 H13 V67 H-13Z','#ffd740',pen,4)
  ellipse(g,0,40,7,14,'#fffaae')
  g.restore()
}
function kite(g,angle,spread=0){
  g.save()
  g.translate(188+spread*36,65-spread*20)
  g.scale(1+spread*.23,1+spread*.23)
  g.rotate(angle)
  path(g,'M0 49 C-11 71 33 67 22 107',null,pen,6)
  path(g,'M0 49 C-11 71 33 67 22 107',null,'#fed132',3)
  path(g,'M13 68 L24 55 L29 78 L4 87Z','#ea3b21',pen,3)
  path(g,'M0 -61 L44 -21 L0 53 L-44 -21Z','#f43838')
  path(g,'M0 -58 L-40 -21 H0 V48 L40 -21 H0Z','#23cdc7',null)
  path(g,'M0 -56 V48 M-40 -21 H40',null,'#ffdf55',5)
  path(g,'M-22 -15 L0 -28 L22 -15 L0 12Z','#fdf39d',pen,3)
  path(g,'M-10 -14 L0 -20 L10 -14 L0 -3Z','#ef4222',null)
  g.restore()
}
const squashCuts=[
  [4,6,475,718],[516,7,549,717],[1066,4,517,720],[1606,0,566,724]
]
export function prepareZombies(atlas){
  const sprites=squashCuts.map(([x,y,w,h])=>{
    const canvas=surface(),g=canvas.getContext('2d')
    const scale=240/h
    g.imageSmoothingQuality='high'
    g.drawImage(atlas,x,y,w,h,120-w*scale/2,0,w*scale,240)
    return canvas
  })
  for(const [t,i] of base.entries()){
    const [x,y,w,h]=squashCuts[i]
    const line=collars[i]
    function layer(path){
      const canvas=surface(),g=canvas.getContext('2d')
      g.save()
      g.scale(240/h,240/h)
      g.translate((h-w)/2-x,-y)
      g.clip(new Path2D(path),'evenodd')
      g.resetTransform()
      if(t===7)g.filter='hue-rotate(134deg) saturate(.85)'
      if(t===4)g.filter='hue-rotate(-30deg) saturate(1.3)'
      if(t===GIANT)g.filter='hue-rotate(-25deg) saturate(1.25)'
      if(t===DANCER)g.filter='hue-rotate(-52deg) saturate(1.25)'
      if(t===BACKUP)g.filter='hue-rotate(70deg)'
      g.drawImage(sprites[i],0,0)
      g.restore()
      return canvas
    }
    const head=layer(line+' V'+y+' H'+x+' Z')
    gear(head.getContext('2d'),t)
    const body=layer(line+' V'+(y+h)+' H'+x+' Z')
    const {boots,hips,hem,soles}=rigs[i]
    const torso=layer(line+' V'+(y+h)+' H'+x+' Z '+hem+' V'+(y+h)+' H'+x+' Z')
    if(t===0){
      for(const canvas of [body,torso])kitchenGear(canvas.getContext('2d'))
    }
    const feet=boots.map(([a,b,path],side)=>{
      // Level the toes in the source art. The runner's trailing sneaker
      // needs a bigger turn because it was painted in mid-kick.
      const angle=side?(i===1?1.89:.12):-.32
      const image=layer(path)
      const ax=120+(a-x-w/2)*240/h,ay=(b-y)*240/h
      return {image,angle,x:ax,y:ay,sole:soles[side]}
    })
    parts[t]={head,body,torso,feet,hips}
  }
}

export function mascot(canvas){
  canvas.width=canvas.height=240
  canvas.getContext('2d').drawImage(parts[0].head,13,0,227,164,0,33,240,174)
}

export function enemyIcon(t,canvas=surface()){
  canvas.width=canvas.height=240
  const g=canvas.getContext('2d')
  if(t===GIANT){
    g.translate(-16,14)
    g.scale(.88,.88)
  }
  if(t===6)kite(g,.11)
  g.drawImage(parts[t].body,0,0)
  g.drawImage(parts[t].head,0,0)
  if(t===GIANT){passenger(g,.1);basket(g)}
  if(t===DANCER||t===BACKUP)danceArm(g,-1,t===DANCER)
  if(t===4)lantern(g,.1,false)
  return canvas
}

export function pose(z,clock,ready=false){
  if(z.flight){
    const u=z.flight.elapsed/THROW_DURATION
    return {angle:-tau*u,lift:(1-u)*(heights[GIANT]*(240-seatY)/240+395*u),phase:0}
  }
  if(z.rhythm!==undefined&&!z.eating){
    const phase=(ready?clock:z.rhythm)*Math.PI/BEAT
    return {angle:.19*Math.sin(phase),lift:8*Math.sin(phase)**2+30*(z.entrance||0),phase}
  }
  // walk advances 13 units per 123px tile. One planted step spans two
  // stride amplitudes, keeping the foot stationary as the body advances.
  const stride=base[z.t]===1?33:27
  const phase=z.walk*Math.PI*123*240/(26*stride*heights[z.t])
  const approach=Math.max(0,Math.min(1,(z.x-5.5)/.14))
  const lift=(z.flying?18+Math.sin(clock*4)*4:z.diving?-33:0)*approach
  if(z.eating){
    const lunge=Math.pow(z.bite,3)
    return {angle:-.05-.16*lunge,lift:lift-3*lunge,phase}
  }
  if(ready||z.flying||z.diving){
    const wave=Math.sin(clock*2.7+z.walk)
    return {angle:.04*wave,lift:lift+wave*1.6,phase}
  }
  const bounce=base[z.t]===1?6:3.5
  if(z.heave>0)return {angle:-.22*z.heave/.36,lift:0,phase}
  return {angle:.052*Math.sin(phase-.65),lift:bounce*Math.cos(phase)**2,phase}
}

// Alternate a planted sole sliding back by the distance the torso travels
// with an airborne recovery. The knee flexes as the ankle moves toward the hip.
function drawLeg(g,rig,side,phase,still,flying,drop,quick){
  const foot=rig.feet[side]
  const [hipX,hipY]=rig.hips[side]
  const swing=phase+Math.PI*side
  const up=still?0:Math.max(0,-Math.cos(swing))
  const step=Math.asin(Math.sin(swing))*2/Math.PI
  const stride=still?(side?30:-30):step*(quick?33:27)
  const x=120+(side?8:-2)+stride
  const y=238-foot.sole+drop-up*(quick?23:16)-(flying?9:0)
  const kneeX=(hipX+x)/2-5-up*8
  const kneeY=(hipY+y)/2
  g.lineJoin=g.lineCap='round'
  g.beginPath()
  g.moveTo(hipX,hipY)
  g.lineTo(kneeX,kneeY)
  g.lineTo(x,y+3)
  for(const [width,color] of [[22,pen],[15,side?'#a6ab45':'#767735'],[7,side?'#e7d265':'#aba548']]){
    g.lineWidth=width;g.strokeStyle=color;g.stroke()
  }
  g.save()
  g.translate(x,y)
  g.rotate(foot.angle-.53*up*Math.sin(swing)+(flying?-.35:0))
  g.drawImage(foot.image,-foot.x,-foot.y)
  g.restore()
}

export function drawZombie(g,z,x,y,aspect,clock,ready,water){
  const h=heights[z.t]
  const {angle,lift,phase}=pose(z,clock,ready)
  const rig=parts[z.t]
  const still=ready||z.eating||z.diving
  const drop=lift*240/h
  const angry=z.t===4&&z.hp<enemies[z.t].hp/2
  g.save()
  g.translate(x,y)
  g.scale(1/Math.max(.78,aspect),Math.min(1,aspect/.78))
  g.scale(h/240,h/240)
  if(z.flight){
    const u=z.flight.elapsed/THROW_DURATION
    const offset=heights[GIANT]*(seatX-120)/h*(1-u)
    g.translate(offset,0)
    ellipse(g,0,-6,65-20*Math.sin(Math.PI*u),12,'#40291844')
    g.translate(0,-120-drop)
    g.rotate(angle)
    g.drawImage(rig.body,-120,-120)
    g.drawImage(rig.head,-120,-120)
    g.restore()
    return lift
  }
  ellipse(g,0,-6,z.flying?48:78,16,water?'#0c597c55':'#432a0e44')
  if(z.rhythm!==undefined)rhythmEffects(g,(ready?clock:z.rhythm)*Math.PI/BEAT,z.t===DANCER)
  if(z.slow>0)ellipse(g,0,-8,83,18,'#9bffffbd')
  g.save()
  if(water){
    g.beginPath()
    g.rect(-160,-370,320,350)
    g.clip()
    if(z.diving)g.globalAlpha=.72
  }
  g.translate(-120,-240-drop)
  if(z.flash>0)g.filter='brightness(1.7)'
  if(z.t===6){
    path(g,'M143 167 L216 73',null,'#6f3a12',5)
    kite(g,.16+.13*Math.sin(clock*4+z.walk),z.flying?1:.6)
  }
  for(let i=0;i<2;i++){
    drawLeg(g,rig,i,phase,still&&z.rhythm===undefined,z.flying,z.flying||z.diving?0:drop,base[z.t]===1)
  }
  g.save()
  g.translate(120,240)
  g.rotate(angle*.7)
  g.drawImage(rig.torso,-120,-240)
  g.rotate(angle*.3)
  g.drawImage(rig.head,-120,-240)
  if(z.t===0){
    g.translate(-120,-240)
    steam(g,clock+z.walk*.1)
  }
  if(z.t===4){
    g.translate(-120,-240)
    lantern(g,Math.sin(phase)*.31,angry)
  }
  g.restore()
  if(z.t===GIANT){
    if(z.carrying)passenger(g,.11*Math.sin(clock*4))
    basket(g)
  }
  if(z.rhythm!==undefined)danceArm(g,(ready?clock:z.rhythm)*Math.PI/BEAT,z.t===DANCER)
  g.restore()
  if(water){
    const wave=clock*4+z.walk
    ellipse(g,0,-20,74+6*Math.sin(wave),10,'#4fcdf36b','#cbffff',3)
    if(z.diving){
      for(let i=0;i<3;i++){
        const s=(clock*1.5+i/3)%1
        ellipse(g,-68+8*Math.sin(i+wave),-30-s*104,8-4*s,8-4*s,'#bbfaff63','#c4ffff',3)
      }
    }
  }
  g.restore()
  return lift
}
