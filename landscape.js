// Rotate the entire browsing context so canvas hits, native dialogs, and
// viewport units all use the same landscape coordinates, even without a lock.
export function landscape(url, title, back) {
  const player = document.createElement('div')
  player.id = 'landscape-player'
  player.innerHTML = `<style>
    html:has(#landscape-player) { overflow:hidden; overscroll-behavior:none }
    #landscape-player { position:fixed; z-index:2147483647; inset:0; overflow:hidden; background:#191324 }
    #landscape-player section { position:absolute; inset:0; width:100%; height:100%; margin:0; padding:0 }
    #landscape-player iframe { position:absolute; inset:0; display:block; width:100%; height:100%; border:0; margin:0; max-width:none }
    #landscape-player button { position:absolute; right:max(6px,env(safe-area-inset-right)); bottom:max(6px,env(safe-area-inset-bottom)); width:40px; height:40px; padding:0; border:2px solid #fff9; border-radius:50%; font:bold 24px/1 system-ui; color:#fff; background:#251524b0; touch-action:manipulation }
    @media (orientation:portrait) {
      #landscape-player section { width:100vh; width:100dvh; height:100vw; transform-origin:top left; transform:rotate(90deg) translateY(-100%) }
    }
  </style><section><iframe allow="fullscreen"></iframe></section>`
  const frame = player.querySelector('iframe')
  const source = new URL(url)
  source.searchParams.set('embedded', '1')
  frame.src = source.href
  frame.title = title
  if (back) {
    const exit = document.createElement('button')
    exit.textContent = '×'
    exit.setAttribute('aria-label', '退出游戏')
    exit.onclick = back
    frame.after(exit)
  }
  document.body.append(player)

  async function fullscreen() {
    try {
      if (player.requestFullscreen) await player.requestFullscreen()
      if (player.isConnected) await screen.orientation?.lock?.('landscape')
    } catch { /* The portrait CSS above also works without either API. */ }
  }
  if (back) fullscreen()
  else frame.addEventListener('load', () => {
    // Direct navigation has no user activation until the first tap.
    frame.contentDocument?.addEventListener('click', fullscreen, {once:true})
  })
  return () => {
    if (document.fullscreenElement === player) document.exitFullscreen().catch(() => {})
    try { screen.orientation?.unlock?.() } catch {}
    player.remove()
  }
}
