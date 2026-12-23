import {enemies} from './battle.js'

// Trace the collars in atlas coordinates so the hands, sleeves and cape
// stay attached to the body while the head keeps its hat and stem.
const collars=[
  'M4 424 L70 426 Q109 449 143 446 Q199 463 226 456 Q235 439 289 449 Q300 476 310 463 L479 476',
  'M516 423 L586 430 Q609 448 641 446 Q702 465 750 455 L797 439 Q807 473 816 462 L1065 473',
  'M1066 414 L1128 423 Q1162 440 1185 439 L1238 452 Q1253 440 1313 442 Q1350 412 1388 420 L1430 448 L1583 462',
  'M1606 415 L1670 425 Q1720 448 1742 448 L1806 461 Q1829 445 1873 450 Q1930 401 2000 438 L2172 452'
]
export const heights=[111,106,120,145,112,112,105,125]
const base=[0,1,2,3,0,0,1,2]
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
function gear(g,t){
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
export function prepareZombies(cuts,sprites){
  for(const [t,i] of base.entries()){
    const [x,y,w,h]=cuts[6+i]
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
      g.drawImage(sprites[6+i],0,0)
      g.restore()
      return canvas
    }
    const head=layer(line+' V'+y+' H'+x+' Z')
    gear(head.getContext('2d'),t)
    const body=layer(line+' V'+(y+h)+' H'+x+' Z')
    const {boots,hips,hem,soles}=rigs[i]
    const torso=layer(line+' V'+(y+h)+' H'+x+' Z '+hem+' V'+(y+h)+' H'+x+' Z')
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

export function enemyIcon(t,canvas=surface()){
  canvas.width=canvas.height=240
  const g=canvas.getContext('2d')
  if(t===6)kite(g,.11)
  g.drawImage(parts[t].body,0,0)
  g.drawImage(parts[t].head,0,0)
  if(t===4)lantern(g,.1,false)
  return canvas
}

export function pose(z,clock,ready=false){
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
  ellipse(g,0,-6,z.flying?48:78,16,water?'#0c597c55':'#432a0e44')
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
    drawLeg(g,rig,i,phase,still,z.flying,z.flying||z.diving?0:drop,base[z.t]===1)
  }
  g.translate(120,240)
  g.rotate(angle*.7)
  g.drawImage(rig.torso,-120,-240)
  g.rotate(angle*.3)
  g.drawImage(rig.head,-120,-240)
  if(z.t===4){
    g.translate(-120,-240)
    lantern(g,Math.sin(phase)*.31,angry)
  }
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
