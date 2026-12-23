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

levels.forEach(({name},index)=>test(name+' can be won with ordinary planting',()=>{
  const game=new Battle(index)
  const order=[2,1,3,4,0]
  for(const row of order)game.place(1,row,1)
  game.place(0,1,0)
  game.phase='play'
  for(let second=0;second<200&&game.phase==='play';second+=2){
    for(const col of [1,2,3]){
      for(const row of order)game.place(col===3?3:1,row,col)
    }
    advance(game,2)
  }
  assert.equal(game.phase,'won')
  assert.equal(game.kills,game.total)
}))
