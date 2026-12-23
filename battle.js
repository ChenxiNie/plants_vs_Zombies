import {levels} from './levels.js'
export {levels}

export const DEFEAT_DURATION = 1.25
export const THROW_DURATION = .88
export const BEAT = .5
export const GIANT=8, RIDER=9, DANCER=10, BACKUP=11
export const plants = [
  {name:'蜜心花', cost:50, hp:110, cd:4, info:'每 10 秒产出 25 花蜜'},
  {name:'弹弓萝卜', cost:100, hp:130, cd:2.5, info:'向前发射石子，主力攻击手'},
  {name:'刺栗卫士', cost:75, hp:650, cd:7, info:'用厚木盾挡住同一行的敌人'},
  {name:'冰晶花', cost:125, hp:120, cd:4, info:'发射冰晶，减慢敌人的脚步'},
  {name:'爆爆莓', cost:150, hp:140, cd:14, info:'短暂蓄力后炸伤周围九格的敌人'}
]
export const enemies = [
  {name:'水饺瓜',info:'顶着一字水饺走得慢，落单时一株萝卜就能对付。',hp:120, speed:.19, bite:36},
  {name:'快跑瓜',info:'冲刺速度快，遇到刺栗卫士只能停下。',hp:145, speed:.405, bite:32},
  {name:'锅盔瓜',info:'身披重甲，需要多株萝卜集火。',hp:420, speed:.204, bite:48},
  {name:'瓜王',info:'血厚且咬合力强，用冰晶花争取时间。',hp:1600, speed:.161, bite:88},
  {name:'灯笼瓜',info:'生命值低于一半时，移动速度翻倍。',hp:200, speed:.235, bite:38},
  {name:'潜水瓜',info:'潜水时躲开直射，在第六列中间浮出水面。',hp:165, speed:.27, bite:40},
  {name:'风筝瓜',info:'飞过前排，在第六列降落。空中也会受伤。',hp:200, speed:.30, bite:44},
  {name:'霜甲瓜',info:'免疫减速，一颗爆爆莓就能击败它。',hp:350, speed:.245, bite:44},
  {name:'巨人瓜',info:'半血时把背上的小倭瓜向前抛出。',hp:760, speed:.145, bite:115},
  {name:'小倭瓜',info:'飞过前排，落地后会快速冲向小屋。',hp:75, speed:.39, bite:25},
  {name:'舞蹈倭瓜',info:'跳满四拍就召来伴舞。提前击败可阻止召唤。',hp:230, speed:.22, bite:36},
  {name:'伴舞瓜',info:'在领舞的相邻行登场，能独立进攻。',hp:90, speed:.22, bite:25}
]

export function roster(level){
  const types=new Set(level.waves.flat().map(([, ,t])=>t))
  if(types.has(GIANT))types.add(RIDER)
  if(types.has(DANCER))types.add(BACKUP)
  return types
}

function targetable(z){
  return z.hp>0 && !z.diving && !z.flight
}

export class Battle {
  constructor(index,emit=()=>{}){
    this.level=levels[index]
    this.index=index
    this.emit=emit
    this.phase='ready'
    this.money=this.level.money
    this.cooldowns=plants.map(()=>0)
    this.sun=this.level.income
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
      this.enter(t,r,x)
    }
  }
  enter(t,r,x){
    const z={t,r,x,hp:enemies[t].hp,slow:0,walk:r*3+x,bite:0,flash:0}
    if(t===GIANT)z.carrying=true
    if(t===DANCER||t===BACKUP)z.rhythm=0
    this.updateTravel(z)
    this.foes.push(z)
    return z
  }
  throwRider(z){
    z.carrying=false
    z.heave=.36
    // Land on the approach side of a cell so an occupied tile can stop the rider.
    const end=Math.min(z.x,Math.max(.75,Math.floor(z.x-2.5)+.75))
    const rider=this.enter(RIDER,z.r,z.x)
    rider.flight={start:z.x,end,elapsed:0}
    this.total++
    this.emit('throw',z)
  }
  dance(z,dt){
    const beat=Math.floor(z.rhythm/BEAT)
    z.rhythm+=dt
    if(z.t!==DANCER||beat>=4||z.rhythm<(beat+1)*BEAT)return
    this.emit('beat',beat)
    if(beat===3){
      for(const row of [z.r-1,z.r+1]){
        if(row<0||row>=5)continue
        const partner=this.enter(BACKUP,row,z.x+.28)
        partner.rhythm=z.rhythm
        partner.entrance=.4
        this.total++
        this.emit('encore',partner)
      }
    }
  }
  updateTravel(z){
    z.diving=z.t===5 && z.x>5.5 && this.level.water.includes(z.r)
    z.flying=z.t===6 && z.x>5.5
  }
  price(t,r){
    if(t===5)return 0
    return plants[t].cost+(this.level.water.includes(r)?25:0)
  }
  blocked(r,c){
    return this.level.blocked.some(([row,col])=>r===row && c===col)
  }
  add(t,r,c){
    this.units.push({t,r,c,x:c+.5,hp:plants[t].hp,timer:t===0?7:t===4?.65:.3,flash:0,recoil:0})
  }
  at(r,c){return this.units.find(p=>p.r===r && p.c===c)}
  place(t,r,c){
    if(!['ready','play'].includes(this.phase)||r<0||r>=5||c<0||c>=8||this.blocked(r,c))return false
    const unit=this.at(r,c)
    if(t===5){
      if(!unit)return false
      this.units.splice(this.units.indexOf(unit),1)
      if(this.phase==='ready') this.money+=this.price(unit.t,r)
      this.emit('dig',unit)
    }else{
      if(unit||!plants[t]||this.money<this.price(t,r)||this.cooldowns[t]>0)return false
      this.money-=this.price(t,r)
      if(this.phase==='play')this.cooldowns[t]=plants[t].cd
      this.add(t,r,c)
      this.emit('plant',this.at(r,c))
    }
    return true
  }
  hit(z,damage,ice=false){
    z.hp-=damage
    z.flash=.12
    if(ice && z.t!==7)z.slow=3
    if(z.hp<=0){
      this.kills++
      this.emit('kill',z)
    }else if(z.carrying && z.hp<=enemies[GIANT].hp/2){
      this.throwRider(z)
    }
  }
  tick(dt){
    if(this.phase!=='play')return
    this.time+=dt
    this.spawn()
    this.sun-=dt
    if(this.sun<=0){
      this.money+=25
      this.sun+=this.level.income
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
          if(z.hp>0 && !z.flight && Math.abs(z.r-p.r)<=1 && Math.abs(z.x-p.x)<=1.55)this.hit(z,360)
        }
        p.hp=0
      }else if(this.foes.some(z=>targetable(z)&&z.r===p.r&&z.x>p.x-.15)){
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
        if(targetable(z)&&z.r===shot.r&&z.x>=shot.x-.4&&z.x<=shot.x+.25&&(!nearest||z.x<nearest.x))nearest=z
      }
      if(nearest){
        this.hit(nearest,shot.ice?15:20,shot.ice)
        this.emit('hit',shot)
        shot.done=true
      }
    }
    this.shots=this.shots.filter(s=>!s.done && s.x<9)
    this.foes=this.foes.filter(z=>z.hp>0)
    // Newly summoned partners start on the next tick, in sync with the leader.
    const count=this.foes.length
    for(let i=0;i<count;i++){
      const z=this.foes[i]
      if(z.flight){
        const f=z.flight
        f.elapsed+=dt
        const progress=Math.min(1,f.elapsed/THROW_DURATION)
        z.x=f.start+(f.end-f.start)*progress
        if(progress===1){
          z.flight=null
          this.emit('land',z)
        }
        continue
      }
      if(z.rhythm!==undefined)this.dance(z,dt)
      if(z.entrance>0)z.entrance=Math.max(0,z.entrance-dt)
      if(z.heave>0)z.heave=Math.max(0,z.heave-dt)
      z.flash=Math.max(0,z.flash-dt)
      z.slow=Math.max(0,z.slow-dt)
      const stats=enemies[z.t]
      const target=!z.flying && !z.diving && this.units.find(p=>p.r===z.r&&p.hp>0&&z.x-p.x<=.58&&z.x-p.x>=-.18)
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
        const sprint=z.t===4 && z.hp<stats.hp/2
        const dx=dt*stats.speed*(sprint?2:1)*(z.slow>0?.48:1)
        z.x-=dx
        this.updateTravel(z)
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
