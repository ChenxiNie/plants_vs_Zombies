// Run only in the launchers' --smoke-test mode, in an isolated web view.
(() => {
  const find=s=>document.querySelector(s)
  if(document.querySelectorAll('.card').length!==5)return 'loading'
  if(!find('#bank img').naturalWidth)return 'missing nectar icon'
  if(!find('#field').width)return 'empty game board'
  const key='squash-test'
  localStorage.setItem(key,'ok')
  if(localStorage.getItem(key)!=='ok')return 'storage unavailable'
  localStorage.removeItem(key)
  find('#level').click()
  if(document.querySelectorAll('.level-option').length!==20)return 'missing levels'
  find('[data-level="18"]').click()
  if(!find('#level span').textContent.includes('18'))return 'level selection failed'
  find('#start').click()
  if(find('#summary').hidden)return 'battle did not start'
  return 'ok'
})()
