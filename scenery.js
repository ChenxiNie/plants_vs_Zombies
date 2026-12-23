// The board, scenery and pointer hit tests use the same logical coordinates.
export const W=1440,H=810,L=214,T=132,C=123,R=101
export const X=x=>L+x*C, Y=r=>T+(r+.5)*R
export const chapters=[
  {id:'day',name:'晴日小院',image:'assets/farm.webp',rule:'在每一行布置火力，守住左边的小屋。'},
  {id:'night',name:'月夜花园',image:'assets/night.webp',rule:'夜里每 9 秒才有 25 花蜜，蜜心花照常生产。'},
  {id:'pool',name:'夏日泳池',image:'assets/pool.webp',rule:'在水面种植会自动铺荷叶，多花 25 花蜜。'},
  {id:'roof',name:'晚霞屋顶',image:'assets/roof.webp',rule:'烟囱上不能种植，敌人和弹丸都能通过。'},
  {id:'snow',name:'雪山终章',image:'assets/snow.webp',rule:'霜甲瓜不怕减速，用刺栗卫士挡住它。'}
]
const palettes={
  day:['#5c890e70','#d7f870','#659f23','#b2e654','#a9dc48','#a1d849','#94cc3d'],
  night:['#08152b','#92cace','#295475','#388384','#2a727a','#306e7f','#245d70'],
  pool:['#3e8356','#edffae','#498c55','#a3e576','#87d569','#86d96b','#72c264'],
  roof:['#743928','#ffc098','#833a2e','#eb9661','#c56844','#d97b53','#bb573c'],
  snow:['#46769c','#f5ffff','#8bb7db','#f5fdff','#d7edff','#d1eafe','#b3d6f7'],
  water:['#23608f','#fff7d4','#128698','#60edeb','#20b9d1','#45dbeb','#21a2cf']
}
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
function line(g,points,width,color){
  g.beginPath()
  g.moveTo(...points[0])
  for(const [x,y] of points.slice(1))g.lineTo(x,y)
  g.strokeStyle=color
  g.lineWidth=width
  g.stroke()
}
function chimney(g,x,y){
  g.save()
  g.translate(x,y)
  oval(g,0,13,44,12,'#57201166')
  rect(g,-30,-24,60,43,5,'#542521')
  rect(g,-27,-24,54,39,2,'#ac5133')
  for(let j=0;j<3;j++){
    const y=-18+j*11
    line(g,[[-27,y],[27,y]],2,'#662e24')
    const x=j%2?7:-12
    line(g,[[x,y],[x,y+11]],2,'#662e24')
    line(g,[[-24,y+2],[x-3,y+2]],2,'#f59652')
  }
  rect(g,-37,-43,74,30,6,'#542521')
  rect(g,-34,-40,68,24,4,'#de7546')
  rect(g,-34,-40,68,16,4,'#ffb96b')
  rect(g,-25,-37,50,10,3,'#562324')
  rect(g,-22,-35,44,6,2,'#31151b')
  g.restore()
}
function roofTile(g,x,y){
  // Two overlapping courses of curved terracotta tiles per planting square.
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const a=x+i*C/3,b=y+j*R/2
    const grad=g.createLinearGradient(a,b,a+C/3,b)
    grad.addColorStop(0,'#7422103b')
    grad.addColorStop(.24,'#ffd28e35')
    grad.addColorStop(.95,'#6c211539')
    rect(g,a,b,C/3,R/2,4,grad)
    line(g,[[a+2,b+R/2-3],[a+C/3-2,b+R/2-3]],3,'#843b2544')
    line(g,[[a+5,b+3],[a+C/3-6,b+3]],2,'#ffcb9055')
  }
}
function tile(g,x,y,alt,terrain,rand){
  const palette=palettes[terrain]
  const grad=g.createLinearGradient(x,y,x+12,y+R)
  grad.addColorStop(0,palette[3+alt*2])
  grad.addColorStop(1,palette[4+alt*2])
  rect(g,x,y,C,R,0,grad)
  if(terrain==='roof')roofTile(g,x,y)
  rect(g,x+1,y+1,C-2,R-2,5,terrain==='night'?'#99e3fe08':'#ffffac0b')
  g.lineWidth=terrain==='roof'?2.5:1.6
  g.strokeStyle=terrain==='roof'?'#79371a96':palette[2]+'55'
  g.stroke()
  if(terrain==='water'){
    for(let i=0;i<9;i++){
      const a=x+rand()*(C-25),b=y+rand()*(R-9)
      line(g,[[a,b+3],[a+9,b],[a+18,b+4],[a+25,b+3]],1+rand()*2,'#e1ffff50')
    }
    return
  }
  if(terrain==='roof')return
  const night=terrain==='night',snow=terrain==='snow'
  for(let i=0;i<68;i++){
    oval(g,x+rand()*C,y+rand()*R,1+rand()*4,rand()*1.8,i%2?palette[2]+'11':'#ffffff21',-.3)
  }
  if(snow){
    for(let i=0;i<3;i++){
      const a=x+14+rand()*(C-28),b=y+12+rand()*(R-24)
      oval(g,a,b,8,2,'#fff')
      oval(g,a,b,2,6,'#fff')
    }
    return
  }
  for(let i=0;i<3;i++){
    const a=x+11+rand()*(C-22),b=y+10+rand()*(R-20)
    for(let j=-1;j<2;j++) {
      const color=night?(i===0?'#194463':'#65c6b59a'):(i===0?'#5caa2c8a':'#d7f46eae')
      oval(g,a+j*3,b,1.3,1.8+rand()*3,color,j*.65)
    }
  }
  if(rand()<.24){
    const a=x+18+rand()*(C-36),b=y+15+rand()*(R-30)
    for(let k=0;k<5;k++)oval(g,a+Math.cos(k*tau/5)*3,b+Math.sin(k*tau/5)*3,2.4,2.4,night?'#caa4ff':'#fffadaec')
    oval(g,a,b,2.25,2.25,'#ffc125')
  }
}
export function paintBoard(g,level){
  let seed=45
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const {scene,water,blocked}=level
  const colors=palettes[scene]
  g.save()
  rect(g,L-6,T-6,8*C+12,5*R+17,21,colors[0])
  rect(g,L-4,T-5,8*C+8,5*R+10,20,colors[1])
  rect(g,L-2,T-3,8*C+4,5*R+6,18,colors[2])
  g.clip()
  for(let r=0;r<5;r++)for(let c=0;c<8;c++){
    tile(g,X(c),T+r*R,(r+c)%2,water.includes(r)?'water':scene,rand)
  }
  for(const r of water){
    for(const dir of [-1,1]){
      if(water.includes(r+dir))continue
      const y=Y(r)+dir*(R/2-3)
      line(g,[[L,y],[X(8),y]],8,'#177c9c')
      for(let i=0;i<32;i++)rect(g,X(i/4),y-3,C/4-1,6,1,i%4===0?'#ff7851':'#fff5ce')
    }
  }
  for(const [r,c] of blocked)chimney(g,X(c+.5),Y(r)+10)
  g.restore()
}
function lily(g,x,y){
  oval(g,x,y+3,49,15,'#127d93aa')
  g.beginPath()
  g.ellipse(x,y,47,15,0,.4,tau-.18)
  g.lineTo(x+10,y)
  g.closePath()
  g.fillStyle='#89cc3e'
  g.fill()
  g.strokeStyle='#366e24'
  g.lineWidth=2
  g.stroke()
  for(let j=0;j<5;j++){
    const a=j*1.1+.8
    line(g,[[x,y],[x+40*Math.cos(a),y+12*Math.sin(a)]],1.4,'#d7ef68')
  }
}
export function animateBoard(g,game,t){
  for(const r of game.level.water){
    for(let i=0;i<22;i++){
      const a=(i*117+13*t)%(C*8-40)+L+16,b=Y(r)+Math.sin(i*15)*35
      const k=Math.sin(i+t*2)
      line(g,[[a-7,b],[a,b+2*k],[a+11,b-1]],2,'rgba(226,255,255,'+(.35+.3*k)+')')
    }
    for(const p of game.units)if(p.r===r)lily(g,X(p.x),Y(r)+33+Math.sin(t*3+p.x)*1.5)
  }
  for(const [r,c] of game.level.blocked){
    for(let i=0;i<3;i++){
      const k=(t*.42+i/3+r*.1)%1
      oval(g,X(c+.5)+Math.sin(k*5)*8,Y(r)-25-k*47,5+8*k,6+10*k,'rgba(255,235,205,'+(.44*(1-k))+')')
    }
  }
}
export function weather(g,scene,t){
  const snow=scene==='snow',night=scene==='night'
  const speed=snow?56:8
  const count=snow?98:night?39:23
  for(let i=0;i<count;i++){
    const x=(i*167+t*13+12*Math.sin(t+i)+W)%W
    const y=(i*275+12*Math.sin(t+i)+H+(snow?1:-1)*t*speed%H)%H
    const k=.48+.38*Math.sin(t*1.7+i)
    if(night)oval(g,x,y,7,7,'rgba(255,238,93,'+k*.18+')')
    const s=snow?1.4+i%3:2
    oval(g,x,y,s,s,snow?'#ffffffcc':night?'rgba(255,245,88,'+k+')':'rgba(255,255,190,'+k*.8+')')
  }
}
