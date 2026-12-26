import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Round,WAVES,CHARGE} from './play.js'

function advance(game,time){
  for(let i=0;i<time*60;i++)game.tick(1/60)
}

test('a water dumpling takes more than ten seconds to reach the line',()=>{
  const game=new Round()
  advance(game,10)
  assert.equal(game.lives,3)
  advance(game,25)
  assert.equal(game.phase,'lost')
  assert.equal(game.lives,0)
  assert.ok(!game.strike(game.targets[0]))
})

test('steady hits can finish all waves, including the armored king',()=>{
  const game=new Round()
  for(let i=0;i<400;i++){
    const z=game.targets.find(z=>z.x<.94)
    if(z)game.strike(z)
    advance(game,.2)
  }
  assert.equal(game.phase,'won')
  assert.equal(game.kills,WAVES.reduce((n,w)=>n+w.types.length,0))
  assert.equal(game.lives,3)
})

test('charge, hit cooldown, missed swings and splash damage',()=>{
  const game=new Round()
  const z=game.targets[0]
  z.hp=CHARGE+1
  for(let i=0;i<CHARGE;i++){
    assert.ok(game.strike(z))
    assert.ok(!game.strike(z))
    advance(game,.2)
  }
  game.strike(null)
  assert.equal(game.combo,0)
  assert.equal(game.charge,CHARGE)
  advance(game,.2)
  const next=game.targets[1]
  next.x=z.x+.05
  next.lane=z.lane
  game.strike(z)
  assert.equal(game.charge,0)
  assert.equal(game.kills,2)
})

test('pause freezes play and blocks strikes',()=>{
  const game=new Round()
  game.phase='pause'
  const state=JSON.stringify(game)
  advance(game,60)
  assert.equal(game.strike(game.targets[0]),false)
  assert.equal(JSON.stringify(game),state)
})
