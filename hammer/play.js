// The three lanes and horizontal positions are independent of screen size.
import {DANCER} from '../battle.js'

export const LANES = [.405, .648, .891]
export const LIMIT = .071
export const CHARGE = 5
export const WAVES = [
  {gap:1.28, types:[0,0,0,4,0,0,0,DANCER,0,0,4]},
  {gap:.96, types:[2,0,4,0,0,DANCER,2,0,4,0,2,0,0,DANCER,2,0]},
  {gap:.78, types:[0,2,0,4,0,DANCER,0,2,0,4,0,2,DANCER,0,0,2,0,4,3,0,0,DANCER]}
]
const health = t=>t===3?5:t===2?2:1

export class Round {
  constructor(emit=()=>{},random=Math.random){
    this.emit=emit
    this.random=random
    this.phase='play'
    this.time=0
    this.wave=0
    this.lives=3
    this.score=this.combo=this.longest=this.charge=this.kills=0
    this.targets=[]
    this.cooldown=this.chainTime=0
    this.lastLane=-1
    this.nextWave()
  }

  nextWave(){
    this.sent=0
    this.wait=0
    this.intermission=0
    this.emit('wave',this.wave)
    // Let the player take a swing immediately.
    this.spawn(.66)
    this.spawn(.87)
  }

  spawn(x=1.045){
    const t=WAVES[this.wave].types[this.sent++]
    const lane=(this.lastLane+1+Math.floor(this.random()*2))%3
    this.lastLane=lane
    const hp=health(t)
    const speed=(.049+.006*this.wave+.006*this.random())*(t===3 ? .8 : 1)
    this.targets.push({t,x,lane,speed,hp,max:hp,walk:0,flash:0,stun:0,
      rhythm:t===DANCER?0:undefined})
    this.wait=WAVES[this.wave].gap
  }

  tick(dt){
    if(this.phase!=='play')return
    this.time+=dt
    this.cooldown=Math.max(0,this.cooldown-dt)
    this.chainTime-=dt
    if(this.chainTime<=0)this.combo=0
    const wave=WAVES[this.wave]
    if(this.intermission>0){
      this.intermission-=dt
      if(this.intermission<=0){this.wave++;this.nextWave()}
      return
    }
    this.wait-=dt
    if(this.sent<wave.types.length&&this.wait<=0)this.spawn()
    for(const z of this.targets){
      z.flash=Math.max(0,z.flash-dt)
      z.stun=Math.max(0,z.stun-dt)
      if(z.stun>0)continue
      if(z.rhythm!==undefined)z.rhythm+=dt
      z.x-=dt*z.speed
      z.walk+=dt*4.3
      if(z.x<=LIMIT){
        this.lives--
        this.combo=0
        this.emit('escape',z)
        if(this.lives===0){this.phase='lost';break}
      }
    }
    this.targets=this.targets.filter(z=>z.x>LIMIT)
    if(this.phase==='lost')return
    if(this.sent===wave.types.length&&!this.targets.length){
      if(this.wave===WAVES.length-1)this.phase='won'
      else this.intermission=1.15
    }
  }

  strike(target){
    if(this.phase!=='play'||this.cooldown>0||this.intermission>0)return false
    this.cooldown=.13
    if(!this.targets.includes(target)){
      this.combo=0
      this.emit('miss')
      return true
    }
    const heavy=this.charge===CHARGE
    this.charge=heavy?0:this.charge+1
    this.combo++
    this.chainTime=2.4
    this.longest=Math.max(this.longest,this.combo)
    const gain=100+Math.min(10,this.combo-1)*10
    this.emit('impact',{target,heavy})
    for(const z of this.targets){
      // A charged impact covers nearby lanes, without hitting the whole board.
      if(z!==target&&(!heavy||Math.hypot((z.x-target.x)/.29,(z.lane-target.lane)/1.4)>1))continue
      z.hp=Math.max(0,z.hp-(heavy?3:1))
      z.flash=.085
      z.stun=.19
      const points=z.hp?25:gain*z.max
      this.score+=points
      if(!z.hp)this.kills++
      this.emit(z.hp?'dent':'pop',{z,points})
    }
    this.targets=this.targets.filter(z=>z.hp)
    return true
  }
}
