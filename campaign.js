import {levels} from './battle.js'
import {enemyIcon} from './render.js'
import {chapters} from './scenery.js'

// Choose a representative enemy that actually appears in the level.
function preview(level){
  const types=new Set(level.waves.flat().map(([, ,t])=>t))
  return [3,8,10,7,6,5,4,2,1,0].find(t=>types.has(t))
}

export function showMap(sheet,game,won,choose,back){
  const total=levels.filter((_,i)=>won(i)).length
  sheet.innerHTML=`
    <div class="map-header">
      <h2>选择关卡</h2>
      <span>已通关 <b>${total} / ${levels.length}</b></span>
      <button class="round" aria-label="返回"><svg viewBox="0 0 32 32"><path d="M7 7L25 25M7 25L25 7" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg></button>
    </div>`
  sheet.querySelector('button').onclick=back
  for(const [chapterIndex,chapter] of chapters.entries()){
    const row=document.createElement('section')
    row.className='map-row'
    row.style.setProperty('--landscape','url("'+chapter.image+'")')
    row.innerHTML=`<div class="map-label"><small>第 ${chapterIndex+1} 章</small><strong>${chapter.name}</strong></div>`
    for(const [i,level] of levels.entries()){
      if(level.scene!==chapter.id)continue
      const tile=document.createElement('button')
      tile.className='level-option'
      tile.dataset.level=i+1
      tile.setAttribute('aria-label','第 '+(i+1)+' 关 '+level.name+(won(i)?' 已通关':''))
      if(game.index===i)tile.setAttribute('aria-current','true')
      tile.innerHTML=`<div><b>${String(i+1).padStart(2,'0')}</b><span>${level.name}</span></div>`
      tile.prepend(enemyIcon(preview(level)))
      if(won(i))tile.insertAdjacentHTML('beforeend','<i>✓</i>')
      tile.title=level.waves.length+' 波 · '+level.tip
      tile.onclick=()=>choose(i)
      row.append(tile)
    }
    sheet.append(row)
  }
  const note=document.createElement('p')
  note.className='map-note'
  note.textContent=game.phase==='play'?'选择关卡将结束本局，点击右上角返回战斗。':
    total===levels.length?'全部通关！再选一关挑战吧。':'点击任意一关开始布阵'
  sheet.append(note)
}
