import test from 'node:test'
import assert from 'node:assert/strict'
import { Battle, levels } from './battle.js'

function advance(game,seconds){
  for(let i=0;i<60*seconds;i++)game.tick(1/60)
}

test('prep allows free rearrangement and never advances the battle',()=>{
  const game=new Battle(0)
  const money=game.money
  const x=game.foes[0].x
  assert.ok(game.place(1,1,1))
  assert.equal(game.money,money-100)
  assert.ok(!game.place(2,1,1))
  assert.ok(game.place(5,1,1))
  advance(game,10)
  assert.equal(game.money,money)
  assert.equal(game.foes[0].x,x)
})

test('in combat, planting uses a cooldown, digging gives no refund, nectar is automatic',()=>{
  const game=new Battle(0)
  game.phase='play'
  assert.ok(game.place(1,1,1))
  assert.ok(!game.place(1,3,1))
  assert.ok(game.place(5,1,1))
  assert.equal(game.money,150)
  advance(game,8)
  assert.equal(game.money,225)
  assert.ok(game.place(1,3,1))
})

test('a berry hits adjacent lanes and is consumed',()=>{
  const game=new Battle(0)
  game.phase='play'
  game.place(4,1,7)
  advance(game,1)
  assert.equal(game.kills,2)
  assert.equal(game.at(1,7),undefined)
  assert.equal(game.foes[0].r,4)
})

test('unprotected lanes cause defeat',()=>{
  const game=new Battle(0)
  game.phase='play'
  advance(game,100)
  assert.equal(game.phase,'lost')
})

// Pick a single available purchase using only visible enemies and the board.
// Cover every lane, invest in flowers, then reinforce the closest threats.
function defend(game){
  const fronts=[9,9,9,9,9]
  for(const z of game.foes)fronts[z.r]=Math.min(fronts[z.r],z.x)
  const rows=[2,1,3,0,4].sort((a,b)=>fronts[a]-fronts[b])
  const lineup=r=>game.units.filter(p=>p.r===r)
  function plant(t,r,cols){
    if(game.cooldowns[t]>0 || game.money<game.price(t,r))return false
    const c=cols.find(c=>!game.blocked(r,c) && !game.at(r,c))
    return c!==undefined && game.place(t,r,c)
  }
  for(const r of rows){
    if(!lineup(r).some(p=>p.t===1))return plant(1,r,[1,2,0,3])
  }
  for(const r of rows)if(plant(0,r,[0]))return true
  for(const count of [2,3,4]){
    const t=count===2 && game.level.scene!=='snow'?3:1
    for(const r of rows){
      const shooters=lineup(r).filter(p=>p.t===1 || p.t===3)
      if(shooters.length<count && plant(t,r,[1,2,3,0,4]))return true
    }
  }
  return false
}

levels.forEach(({name,waves},index)=>test(name+' can be won with ordinary planting',()=>{
  let additions=0
  const game=new Battle(index,name=>{
    if(name==='throw'||name==='encore')additions++
  })
  while(defend(game)){ /* free placement time before the first wave */ }
  game.phase='play'
  for(let second=0;second<240 && game.phase==='play';second+=2){
    advance(game,2)
    if(game.phase==='play')defend(game)
  }
  assert.equal(game.phase,'won')
  assert.equal(game.total,waves.flat().length+additions)
  assert.equal(game.kills,game.total)
  assert.equal(game.wave,waves.length-1)
  assert.equal(game.foes.length,0)
}))

test('the final battle requires more than one line of radishes',()=>{
  const game=new Battle(levels.length-1)
  for(let row=0;row<5;row++)game.place(1,row,1)
  game.phase='play'
  advance(game,240)
  assert.equal(game.phase,'lost')
})
