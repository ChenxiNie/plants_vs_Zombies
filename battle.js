export const DEFEAT_DURATION = 1.25
export const plants = [
  {name:'蜜心花', cost:50, hp:110, cd:4, info:'每 10 秒产出 25 花蜜'},
  {name:'弹弓萝卜', cost:100, hp:130, cd:2.5, info:'向前发射石子，主力攻击手'},
  {name:'刺栗卫士', cost:75, hp:650, cd:7, info:'用厚木盾挡住同一行的敌人'},
  {name:'冰晶花', cost:125, hp:120, cd:4, info:'发射冰晶，减慢敌人的脚步'},
  {name:'爆爆莓', cost:150, hp:140, cd:14, info:'短暂蓄力后炸伤周围九格的敌人'}
]
export const enemies = [
  {hp:120, speed:.19, bite:36},
  {hp:145, speed:.405, bite:32},
  {hp:420, speed:.204, bite:48},
  {hp:1600, speed:.161, bite:88}
]
// Each spawn uses [seconds from wave start, lane, type, optional starting column].
export const levels = [
  {name:'晴日小院', money:250, setup:[[0,1,0],[0,3,0],[1,0,1],[1,2,1],[1,4,1],[2,2,4]], waves:[
    [[0,0,0,6.65],[0,2,0,7.65],[0,4,0,6.1],[6,1,0],[10,3,0]],
    [[0,3,0],[1,1,0],[3,4,0],[4,2,0],[5,0,0],[7,1,0],[8,3,0]],
    [[0,2,0],[0,4,0],[1,0,0],[2,3,0],[2,1,0],[3,2,0],[4,0,0],[4,4,0],[6,2,0],[8,3,0],[9,1,0]]
  ]},
  {name:'疾风农场',money:350,setup:[[0,2,0],[1,1,1],[1,3,1],[2,1,4]],waves:[
    [[0,1,1,7],[0,3,0,6.4],[0,2,0,7.7],[4,0,0],[6,4,0],[10,3,1]],
    [[0,0,1],[1,4,1],[1,2,0],[3,3,0],[4,1,1],[5,2,1],[7,0,1],[9,4,1]],
    [[0,4,0],[0,1,0],[1,3,0],[2,1,1],[2,3,1],[4,4,1],[5,2,1],[6,0,1],[7,1,1],[8,3,1]],
    [[0,0,1],[0,4,1],[0,2,1],[1,1,0],[1,3,0],[2,0,1],[2,2,1],[2,4,1],[4,1,1],[4,3,1],[6,2,1],[7,3,1],[7,1,1]]
  ]},
  {name:'瓜王领地',money:425,setup:[[0,0,0],[0,4,0],[1,2,1],[3,2,2],[2,2,4]],waves:[
    [[0,2,2,6.7],[0,0,0,7.5],[0,4,0,7.3],[4,3,1],[6,1,1],[7,2,0]],
    [[0,0,2],[0,4,2],[2,2,1],[4,1,0],[4,3,0],[6,4,1],[7,0,1],[9,1,1],[10,3,1]],
    [[0,1,2],[0,3,2],[1,2,2],[2,1,1],[2,3,1],[3,4,0],[4,0,0],[6,2,1],[8,1,1],[8,3,1],[9,2,0]],
    [[0,4,2],[0,0,2],[1,2,2],[2,1,2],[2,3,2],[4,4,1],[4,0,1],[6,1,1],[7,3,1],[8,2,1],[9,0,1],[9,4,1]],
    [[0,2,3],[1,4,2],[2,0,2],[3,3,1],[3,1,1],[6,2,2],[7,1,2],[7,3,2],[8,4,1],[9,0,1],[11,2,1],[12,3,1],[12,1,1]]
  ]}
]

export class Battle {
  constructor(index,emit=()=>{}){
    this.level=levels[index]
    this.index=index
    this.emit=emit
    this.phase='ready'
    this.money=this.level.money
    this.cooldowns=plants.map(()=>0)
    this.sun=6
    this.units=[]
    this.foes=[]
    this.shots=[]
    this.kills=0
    this.total=this.level.waves.flat().length
    for(const entry of this.level.setup) this.add(...entry)
    this.wave=-1
    this.nextWave()
  }
  nextWave(){
    this.wave++
    this.time=0
    this.wait=0
    this.queue=this.level.waves[this.wave].slice()
    this.spawn()
    if(this.wave>0) this.emit('wave',this.wave+1)
  }
  spawn(){
    while(this.queue.length && this.queue[0][0]<=this.time){
      const [,r,t,x=8.67]=this.queue.shift()
      this.foes.push({t,r,x,hp:enemies[t].hp,slow:0,walk:r*3+x,bite:0,flash:0})
    }
  }
  add(t,r,c){
    this.units.push({t,r,c,x:c+.5,hp:plants[t].hp,timer:t===0?7:t===4?.65:.3,flash:0,recoil:0})
  }
  at(r,c){return this.units.find(p=>p.r===r && p.c===c)}
  place(t,r,c){
    if(!['ready','play'].includes(this.phase)||r<0||r>=5||c<0||c>=8)return false
    const unit=this.at(r,c)
    if(t===5){
      if(!unit)return false
      this.units.splice(this.units.indexOf(unit),1)
      if(this.phase==='ready') this.money+=plants[unit.t].cost
      this.emit('dig',unit)
    }else{
      if(unit||!plants[t]||this.money<plants[t].cost||this.cooldowns[t]>0)return false
      this.money-=plants[t].cost
      if(this.phase==='play')this.cooldowns[t]=plants[t].cd
      this.add(t,r,c)
      this.emit('plant',this.at(r,c))
    }
    return true
  }
  hit(z,damage,ice=false){
    z.hp-=damage
    z.flash=.12
    if(ice)z.slow=3
    if(z.hp<=0){
      this.kills++
      this.emit('kill',z)
    }
  }
  tick(dt){
    if(this.phase!=='play')return
    this.time+=dt
    this.spawn()
    this.sun-=dt
    if(this.sun<=0){
      this.money+=25
      this.sun+=6
      this.emit('income')
    }
    this.cooldowns=this.cooldowns.map(c=>Math.max(0,c-dt))
    for(const p of this.units){
      p.timer-=dt
      p.flash=Math.max(p.flash-dt,0)
      p.recoil=Math.max(p.recoil-dt,0)
      if(p.timer>0 || p.t===2)continue
      if(p.t===0){
        this.money+=25
        this.emit('nectar',p)
        p.timer+=10
        p.recoil=.2
      }else if(p.t===4){
        this.emit('boom',p)
        for(const z of this.foes){
          if(z.hp>0 && Math.abs(z.r-p.r)<=1 && Math.abs(z.x-p.x)<=1.55)this.hit(z,360)
        }
        p.hp=0
      }else if(this.foes.some(z=>z.hp>0&&z.r===p.r&&z.x>p.x-.15)){
        this.shots.push({x:p.x+.21,r:p.r,ice:p.t===3})
        p.recoil=.18
        p.timer=p.t===3?1.8:1.28
        this.emit('fire',p)
      }
    }
    for(const shot of this.shots){
      shot.x+=dt*4.9
      let nearest
      for(const z of this.foes){
        if(z.hp>0&&z.r===shot.r&&z.x>=shot.x-.4&&z.x<=shot.x+.25&&(!nearest||z.x<nearest.x))nearest=z
      }
      if(nearest){
        this.hit(nearest,shot.ice?15:20,shot.ice)
        this.emit('hit',shot)
        shot.done=true
      }
    }
    this.shots=this.shots.filter(s=>!s.done && s.x<9)
    this.foes=this.foes.filter(z=>z.hp>0)
    for(const z of this.foes){
      z.flash=Math.max(0,z.flash-dt)
      z.slow=Math.max(0,z.slow-dt)
      const stats=enemies[z.t]
      const target=this.units.find(p=>p.r===z.r&&p.hp>0&&z.x-p.x<=.58&&z.x-p.x>=-.18)
      z.eating=!!target
      if(target){
        z.bite-=dt
        if(z.bite<=0){
          target.hp-=stats.bite
          target.flash=.16
          z.bite=1
          this.emit(target.hp<=0?'dig':'bite',target)
        }
      }else{
        z.bite=0
        const dx=dt*stats.speed*(z.slow>0?.48:1)
        z.x-=dx
        z.walk+=dx*13
        if(z.x<-.33){
          this.phase='lost'
          this.emit('lost',z)
          return
        }
      }
    }
    this.units=this.units.filter(p=>p.hp>0)
    if(!this.queue.length){
      if(!this.foes.length) this.wait+=dt
      if(this.wave+1<this.level.waves.length){
        if(this.time>=23 || this.wait>=1.5)this.nextWave()
      }else if(this.wait>=DEFEAT_DURATION){
        this.phase='won'
        this.emit('won')
      }
    }
  }
}
