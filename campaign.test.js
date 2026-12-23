import test from 'node:test'
import assert from 'node:assert/strict'
import { Battle, enemies, levels, plants, GIANT, RIDER, DANCER, BACKUP, roster } from './battle.js'

const tick = 1/60
function advance(game, seconds) {
  for (let frame=0; frame<Math.round(seconds/tick); frame++) game.tick(tick)
}

// Isolate a single lane for mechanic checks. Full runs in battle.test.js use
// untouched starting positions, waves, resources and cooldowns.
function encounter(type, x=7, levelIndex=0, row=2) {
  const game = new Battle(levelIndex)
  game.units = []
  game.foes = []
  game.queue = [[0,row,type,x], [60,row,0]]
  game.spawn()
  game.phase = 'play'
  return game
}

test('five chapters contain 20 distinct, playable wave schedules', () => {
  const scenes = ['day','night','pool','roof','snow']
  assert.equal(levels.length, 20)
  assert.equal(new Set(levels.map(level => level.name)).size, 20)
  assert.equal(new Set(levels.map(level => JSON.stringify(level.waves))).size, 20)
  const roster = new Set()
  for (const [index,level] of levels.entries()) {
    assert.equal(level.scene, scenes[Math.floor(index/4)])
    assert.ok(level.name && level.tip)
    assert.equal(level.income, level.scene==='night' ? 9 : 6)
    assert.equal(level.water.length>0, level.scene==='pool')
    assert.equal(level.blocked.length>0, level.scene==='roof')
    const occupied = new Set()
    for (const [r,c] of [...level.blocked,...level.setup.map(([,r,c])=>[r,c])]) {
      assert.ok(Number.isInteger(r) && r>=0 && r<5)
      assert.ok(Number.isInteger(c) && c>=0 && c<8)
      assert.ok(!occupied.has(r*8+c), level.name+' contains overlapping cells')
      occupied.add(r*8+c)
    }
    for (const [t] of level.setup) assert.ok(plants[t])
    for (const wave of level.waves) {
      assert.ok(wave.length>0)
      let previous = 0
      for (const [time,row,type,x=8.67] of wave) {
        assert.ok(Number.isFinite(time) && time>=previous, level.name+' spawn order')
        previous = time
        assert.ok(Number.isInteger(row) && row>=0 && row<5)
        assert.ok(x>0 && x<10)
        assert.ok(enemies[type]?.name && enemies[type].info)
        if (type===5) assert.ok(level.water.includes(row), level.name+' diver on dry land')
        roster.add(type)
      }
    }
    assert.ok(new Battle(index).foes.length, level.name+' has no enemies to preview')
  }
  assert.deepEqual([...roster].sort((a,b)=>a-b), [0,1,2,3,4,5,6,7,8,10])
  const kings = levels[19].waves.at(-1).filter(([,,t])=>t===3)
  assert.deepEqual(kings.map(([,row])=>row), [1,3])
})

test('night slows passive income only, preserving flower production', () => {
  for (const [index,interval] of [[0,6],[4,9]]) {
    const game = encounter(0, 8, index)
    assert.ok(game.place(0,0,0))
    const initial = game.money
    advance(game, interval-0.1)
    assert.equal(game.money, initial + (interval>7 ? 25 : 0))
    advance(game, 0.2)
    assert.equal(game.money, initial + (interval>7 ? 50 : 25))
    advance(game, 18-interval)
    assert.equal(game.money, initial + 2*25 + 18/interval*25)
  }
})

test('pool placement charges a lily pad, checks funds and refunds it during setup', () => {
  const game = new Battle(8)
  const initial = game.money
  const water = game.level.water[0]
  for (const [t,plant] of plants.entries()) {
    assert.equal(game.price(t,0), plant.cost)
    assert.equal(game.price(t,water), plant.cost+25)
    assert.ok(game.place(t,water,7))
    assert.equal(game.money, initial-plant.cost-25)
    assert.ok(game.place(5,water,7))
    assert.equal(game.money, initial)
  }
  game.money = plants[1].cost
  assert.ok(!game.place(1,water,7))
  assert.equal(game.money, plants[1].cost)
  assert.ok(game.place(1,0,7))
})

test('chimneys reject placement without spending nectar or starting a cooldown', () => {
  for (const index of [12,13,14,15]) {
    const game = new Battle(index)
    game.phase = 'play'
    for (const [r,c] of game.level.blocked) {
      assert.ok(game.blocked(r,c))
      assert.ok(!game.place(1,r,c))
      assert.equal(game.money, game.level.money)
      assert.equal(game.cooldowns[1], 0)
    }
  }
})

test('lantern changes pace below half health and advances its walk cycle faster', () => {
  const game = encounter(4)
  const z = game.foes[0]
  game.hit(z, z.hp/2)
  const start = z.x
  const walk = z.walk
  advance(game, 1)
  const middle = z.x
  const stride = z.walk
  game.hit(z, 1)
  advance(game, 1)
  assert.ok(middle-z.x > start-middle)
  assert.ok(z.walk-stride > stride-walk)
})

test('diver avoids shots underwater, surfaces in range and takes damage', () => {
  const game = encounter(5, 6, 9)
  const z = game.foes[0]
  const shoot = () => {
    game.shots.push({x:z.x-.1,r:z.r,ice:false})
    game.tick(tick)
  }
  assert.ok(z.diving)
  shoot()
  assert.equal(z.hp, enemies[5].hp)
  advance(game, .6/enemies[5].speed)
  assert.ok(z.x<=5.5 && !z.diving)
  shoot()
  assert.ok(z.hp<enemies[5].hp)
})

test('kite clears a forward wall and bites the next one after landing', () => {
  const game = encounter(6,7)
  const z = game.foes[0]
  assert.ok(z.flying)
  game.shots.push({x:z.x-.1,r:z.r,ice:false})
  game.tick(tick)
  assert.ok(z.hp<enemies[6].hp)
  game.add(2,z.r,6)
  game.add(2,z.r,4)
  for (let i=0; i<1200 && !z.eating; i++) game.tick(tick)
  assert.ok(!z.flying && z.eating)
  assert.equal(game.at(z.r,6).hp, plants[2].hp)
  assert.ok(game.at(z.r,4).hp<plants[2].hp)
})

test('frost armor stops slow but still takes ice damage', () => {
  for (const type of [0,7]) {
    const game = encounter(type)
    const z = game.foes[0]
    game.hit(z,15,true)
    assert.equal(z.hp,enemies[type].hp-15)
    assert.equal(z.slow>0,type!==7)
  }
})

test('a giant throws one rider at half health and cannot throw again',()=>{
  const game=encounter(GIANT)
  const giant=game.foes[0]
  const initial=game.total
  game.hit(giant,giant.hp/2-1)
  assert.equal(giant.carrying,true)
  assert.equal(game.foes.length,1)
  game.hit(giant,1)
  game.hit(giant,30)
  assert.equal(giant.carrying,false)
  assert.equal(game.foes.length,2)
  assert.equal(game.total,initial+1)
  const rider=game.foes[1]
  assert.equal(rider.t,RIDER)
  assert.equal(rider.r,giant.r)
  assert.ok(rider.flight)
  const landing=rider.flight.end
  game.add(2,giant.r,Math.floor(landing))
  advance(game,.4)
  assert.ok(rider.x<giant.x && rider.x>landing)
  game.shots.push({x:rider.x-.1,r:rider.r,ice:false})
  advance(game,.1)
  assert.equal(rider.hp,enemies[RIDER].hp)
  advance(game,.5)
  assert.ok(!rider.flight && rider.eating)
  assert.equal(rider.x,landing)
})

test('victory waits for the rider even if its carrier dies mid-flight',()=>{
  const game=encounter(GIANT)
  game.queue=[]
  game.wave=game.level.waves.length-1
  const giant=game.foes[0]
  game.hit(giant,giant.hp/2)
  game.hit(giant,giant.hp)
  advance(game,2)
  assert.equal(game.phase,'play')
  assert.equal(game.foes[0].t,RIDER)
  game.hit(game.foes[0],100)
  advance(game,2)
  assert.equal(game.phase,'won')
  assert.equal(game.kills,2)
})

test('the fourth beat summons synchronized dancers once, only in adjacent lanes',()=>{
  for(const row of [0,2,4]){
    const game=encounter(DANCER,7,0,row)
    const original=game.total
    const beats=[]
    game.emit=(name,beat)=>{if(name==='beat')beats.push(beat)}
    advance(game,1.9)
    assert.equal(game.foes.length,1)
    advance(game,8)
    const partners=game.foes.filter(z=>z.t===BACKUP)
    assert.deepEqual(beats,[0,1,2,3])
    assert.deepEqual(partners.map(z=>z.r),[row-1,row+1].filter(r=>r>=0&&r<5))
    assert.ok(partners.every(z=>z.rhythm===game.foes[0].rhythm))
    assert.equal(game.total,original+partners.length)
    game.hit(game.foes[0],500)
    advance(game,1)
    assert.deepEqual(game.foes,partners)
  }
})

test('defeating a lead dancer early prevents the encore',()=>{
  const game=encounter(DANCER)
  const original=game.total
  advance(game,1.9)
  game.hit(game.foes[0],300)
  advance(game,2)
  assert.equal(game.foes.length,0)
  assert.equal(game.total,original)
})

test('the map and guide expose the new enemies on their debut stages',()=>{
  for(const [stage,t] of [[7,DANCER],[13,GIANT],[18,DANCER],[18,GIANT]]){
    const game=new Battle(stage-1)
    assert.ok(game.foes.some(z=>z.t===t))
    assert.ok(roster(game.level).has(t===DANCER?BACKUP:RIDER))
  }
})
