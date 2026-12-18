const $ = selector => document.querySelector(selector)
const root = document.documentElement
const trackURL = new URL('assets/ridgeline.mp3', document.currentScript.src)

$('body').insertAdjacentHTML('afterbegin', `
<svg class="definitions" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <symbol id="github" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12 .7A11.6 11.6 0 0 0 8.33 23.3c.58.11.79-.25.79-.56v-2.16c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.04 1.77 2.71 1.26 3.38.96.11-.75.41-1.26.74-1.55-2.58-.29-5.29-1.29-5.29-5.74 0-1.27.45-2.31 1.19-3.12-.12-.3-.52-1.48.11-3.08 0 0 .98-.31 3.2 1.19a11.07 11.07 0 0 1 5.81 0c2.21-1.5 3.18-1.19 3.18-1.19.64 1.6.24 2.78.12 3.08a4.5 4.5 0 0 1 1.19 3.12c0 4.46-2.72 5.44-5.31 5.73.42.36.79 1.07.79 2.16v3.19c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/></symbol>
  <symbol id="external" viewBox="0 0 24 24"><path d="M5 19 19 5M5.5 5H19v13.5"/></symbol>
  <symbol id="globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/></symbol>
  <symbol id="moon" viewBox="0 0 24 24"><path d="M21 13.4A9.2 9.2 0 0 1 10.6 3a9.2 9.2 0 1 0 10.4 10.4Z"/></symbol>
  <symbol id="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 1v2.5m0 17V23M1 12h2.5m17 0H23M4.2 4.2 6 6m12 12 1.8 1.8m0-15.6L18 6M6 18l-1.8 1.8"/></symbol>
  <symbol id="clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l4 2.5"/></symbol>
  <symbol id="chevron" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
  <symbol id="check" viewBox="0 0 24 24"><path d="m4 12 5 5L20 6"/></symbol>
  <symbol id="search" viewBox="0 0 24 24"><circle cx="10.7" cy="10.7" r="7.3"/><path d="m16.2 16.2 5 5"/></symbol>
  <symbol id="grid" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></symbol>
  <symbol id="list" viewBox="0 0 24 24"><path d="M8.5 5.5H21m-12.5 6.5H21M8.5 18.5H21M3 5.5h1m-1 6.5h1m-1 6.5h1"/></symbol>
  <symbol id="star" viewBox="0 0 24 24"><path d="m12 2 3.03 6.37 6.97.95-5.1 4.93L18.16 21 12 17.74 5.84 21l1.26-6.75L2 9.32l6.97-.95Z"/></symbol>
  <symbol id="close" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></symbol>
  <symbol id="arrow" viewBox="0 0 24 24"><path d="M3 12h18m-7-7 7 7-7 7"/></symbol>
  <symbol id="up" viewBox="0 0 24 24"><path d="M12 21V4m-7 7 7-7 7 7"/></symbol>
  <symbol id="pause" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M5 4h5v16H5zm9 0h5v16h-5z"/></symbol>
  <symbol id="play" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M6 3 21 12 6 21Z"/></symbol>
  <symbol id="notes" viewBox="0 0 24 24"><path d="M8 17V5l12-2v12M8 9l12-2"/><g fill="currentColor"><ellipse cx="5" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/></g></symbol>
</svg>`)

$('header').insertAdjacentHTML('afterbegin', `
<div class="landscape" aria-hidden="true">
  <canvas width="960" height="208"></canvas>
  <div class="smoke"><i></i><i></i><i></i><i></i></div>
</div>
<div class="scene-controls">
  <audio id="soundtrack" src="${trackURL}" preload="none" loop></audio>
  <div class="player">
    <button id="music">
      <svg class="icon" aria-hidden="true"><use href="#notes"/></svg>
      <span class="levels" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <span class="music-name"></span>
    </button>
    <input type="range" id="volume" min="0" max="100" value="45" hidden>
  </div>
  <button id="motion" hidden><svg class="icon" aria-hidden="true"><use href="#pause"/></svg></button>
</div>`)

$('nav').insertAdjacentHTML('beforeend', `
<div class="utilities">
  <div class="locale" role="group">
    <svg class="icon" aria-hidden="true"><use href="#globe"/></svg>
    <button data-lang="zh" lang="zh-CN" aria-label="简体中文">中文</button>
    <span aria-hidden="true">/</span>
    <button data-lang="en" lang="en" aria-label="English">EN</button>
  </div>
  <div class="theme-control">
    <button id="theme" aria-label="切换到夜间模式"><svg class="icon"><use href="#moon"/></svg></button>
    <button id="theme-picker" aria-controls="theme-options" aria-expanded="false" aria-label="选择昼夜模式">
      <svg class="icon"><use href="#chevron"/></svg>
    </button>
    <div id="theme-options" role="group" aria-labelledby="theme-picker" hidden>
      <button data-mode="auto">
        <svg class="icon"><use href="#clock"/></svg>
        <span><span data-label="autoMode"></span><small data-label="dayHours"></small></span>
        <svg class="icon tick"><use href="#check"/></svg>
      </button>
      <button data-mode="day"><svg class="icon"><use href="#sun"/></svg><span data-label="dayMode"></span><svg class="icon tick"><use href="#check"/></svg></button>
      <button data-mode="night"><svg class="icon"><use href="#moon"/></svg><span data-label="nightMode"></span><svg class="icon tick"><use href="#check"/></svg></button>
    </div>
  </div>
</div>`)

$('body').insertAdjacentHTML('beforeend', `
<footer class="wrap">
  <a href="https://github.com/SamuelSupe?tab=repositories" target="_blank" rel="noopener noreferrer"><svg class="icon"><use href="#github"/></svg>SamuelSupe</a>
  <span data-label="snapshot">GitHub 数据更新于 2026-12-18</span>
  <a href="#top"><span data-label="top">回到顶部</span><svg class="icon"><use href="#up"/></svg></a>
</footer>
<dialog aria-labelledby="detail-title">
  <div class="dialog-actions">
    <button id="close-dialog" autofocus><svg class="icon"><use href="#close"/></svg></button>
  </div>
  <div id="detail"></div>
</dialog>`)

const dialog = $('dialog')
const themePicker = $('#theme-picker')
const themeOptions = $('#theme-options')
const landscape = window.createLandscape?.($('.landscape'))
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
let paused = reduceMotion.matches
try { paused ||= localStorage.getItem('samstack.paused') === 'true' } catch {}
const profile = 'https://github.com/SamuelSupe'
const external = 'target="_blank" rel="noopener noreferrer"'
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`
const sprite = id => `<span class="pixel" aria-hidden="true" style="--x:${id % 6 * 20}%;--y:${Math.floor(id / 6) * 25}%"></span>`

const copy = {
  language: ['选择语言', 'Choose language'],
  description: [
    '浏览 SamuelSupe 的 GitHub 项目，探索 Rust 和 Go 构建的数据库、云原生服务、AI 工具、可观测性与流处理系统。',
    'Explore SamuelSupe’s GitHub projects in databases, cloud infrastructure, AI tools, observability and stream processing, built with Rust and Go.',
  ],
  projects: ['项目集', 'Projects'],
  about: ['关于', 'About'],
  stack: ['技术栈', 'Stack'],
  backStack: ['返回技术栈', 'Back to stack'],
  lead: ['用 Rust 和 Go 构建数据库、', 'Databases, cloud services and AI tools '],
  focus: ['云原生服务与 AI 工具。', 'built with Rust and Go.'],
  search: ['搜索项目', 'Search projects'],
  filter: ['按项目类型筛选', 'Filter by category'],
  cards: ['卡片视图', 'Grid view'],
  rows: ['列表视图', 'List view'],
  clear: ['清空搜索', 'Clear search'],
  empty: ['没有找到匹配的项目', 'No matching projects'],
  reset: ['查看全部项目', 'View all projects'],
  snapshot: ['GitHub 数据更新于 2026-12-18', 'GitHub snapshot · Dec 18, 2026'],
  top: ['回到顶部', 'Back to top'],
  close: ['关闭', 'Close'],
  day: ['切换到日间模式', 'Use light theme'],
  night: ['切换到夜间模式', 'Use dark theme'],
  chooseTheme: ['选择昼夜模式', 'Choose theme'],
  autoMode: ['跟随当地时间', 'Follow local time'],
  dayHours: ['白天 06:00–18:00', 'Daytime 06:00–18:00'],
  dayMode: ['固定白天', 'Always light'],
  nightMode: ['固定夜晚', 'Always dark'],
  pause: ['暂停背景动画', 'Pause background animation'],
  play: ['播放背景动画', 'Play background animation'],
  music: ['音乐', 'Music'],
  musicPlay: ['播放背景音乐', 'Play background music'],
  musicPause: ['暂停背景音乐', 'Pause background music'],
  musicRetry: ['重试播放', 'Retry music'],
  volume: ['音乐音量', 'Music volume'],
  repo: ['在 GitHub 查看', 'View on GitHub'],
  docs: ['文档仓库', 'Documentation'],
  guide: ['产品指南', 'Product guides'],
  back: ['返回项目集', 'Back to projects'],
  architecture: ['系统架构', 'Architecture'],
  features: ['技术特点', 'Technical highlights'],
  overview: ['项目概览', 'Overview'],
  reference: ['参考资料', 'References'],
  next: ['下一个项目', 'Next project'],
  previous: ['上一个项目', 'Previous project'],
}
let lang = root.lang === 'en' ? 'en' : 'zh'
const local = pair => pair[lang === 'zh' ? 0 : 1]
const t = key => local(copy[key])

function savePreference(key, value) {
  try { localStorage.setItem('samstack.' + key, value) } catch {}
}

function label(element, text) {
  element.setAttribute('aria-label', text)
  element.title = text
}

let themeTimer
function renderTheme() {
  clearTimeout(themeTimer)
  const now = new Date()
  const theme = currentTheme(now)
  const night = theme === 'night'
  root.dataset.theme = theme
  label($('#theme'), t(night ? 'day' : 'night'))
  $('#theme use').setAttribute('href', night ? '#sun' : '#moon')
  label(themePicker, t('chooseTheme'))
  for (const button of themeOptions.children) {
    button.setAttribute('aria-pressed', button.dataset.mode === themeMode)
  }
  landscape?.setTheme(night)
  // Recheck at minute boundaries so clock and time-zone changes take effect too.
  if (themeMode === 'auto' && !document.hidden) {
    themeTimer = setTimeout(renderTheme, 60_000 - now.getTime() % 60_000)
  }
}

function toggleThemeOptions(open) {
  themeOptions.hidden = !open
  themePicker.setAttribute('aria-expanded', open)
}

function selectTheme(mode) {
  themeMode = mode
  savePreference('theme', mode)
  renderTheme()
  toggleThemeOptions(false)
}

function renderMotion() {
  if (!landscape) return
  const action = paused ? 'play' : 'pause'
  label($('#motion'), t(action))
  $('#motion use').setAttribute('href', '#' + action)
  $('#motion').hidden = false
  landscape.setPaused(paused)
}

const track = $('#soundtrack')
const volume = $('#volume')
let musicEnabled = false
let musicError = false
let leaving = false

function renderMusic() {
  const action = musicError ? 'musicRetry' : musicEnabled ? 'musicPause' : 'musicPlay'
  label($('#music'), t(action))
  $('#music').title += ' · Ridgeline'
  $('.music-name').textContent = t(musicError ? 'musicRetry' : 'music')
  $('.player').classList.toggle('playing', musicEnabled)
  label(volume, t('volume'))
  volume.hidden = !musicEnabled || !canAdjustVolume
}

// Some mobile browsers reserve volume control for the device buttons.
try { track.volume = volume.valueAsNumber / 100 } catch {}
const canAdjustVolume = track.volume === volume.valueAsNumber / 100
volume.oninput = () => { track.volume = volume.valueAsNumber / 100 }

function playbackFailed(error) {
  // A pause while buffering cancels the pending play request.
  if (error.name === 'AbortError') return
  musicEnabled = false
  musicError = error.name !== 'NotAllowedError'
  renderMusic()
}
track.onerror = playbackFailed

async function syncMusic() {
  if (!musicEnabled || document.hidden || leaving) {
    track.pause()
    return
  }
  try {
    await track.play()
  } catch (error) {
    playbackFailed(error)
  }
}

$('#music').onclick = () => {
  musicEnabled = !musicEnabled
  if (musicError) track.load()
  musicError = false
  renderMusic()
  syncMusic()
}
track.onpause = () => {
  if (track.paused && !leaving && !document.hidden) {
    musicEnabled = false
    renderMusic()
  }
}
document.addEventListener('visibilitychange', syncMusic)
window.addEventListener('pagehide', () => {
  leaving = true
  try {
    sessionStorage.setItem('samstack.music', JSON.stringify({
      enabled: musicEnabled, time: track.currentTime, volume: volume.value,
    }))
  } catch {}
  track.pause()
})
window.addEventListener('pageshow', () => {
  leaving = false
  // Full navigation between the project index and stack replaces the player.
  try {
    const saved = JSON.parse(sessionStorage.getItem('samstack.music'))
    if (saved) {
      musicEnabled = saved.enabled === true
      volume.value = saved.volume
      if (canAdjustVolume) track.volume = volume.valueAsNumber / 100
      if (Number.isFinite(saved.time)) track.currentTime = saved.time
    }
  } catch {}
  renderMusic()
  syncMusic()
})

function repoLink(repo, text = repo) {
  return `<a href="${profile}/${repo}" ${external}>${text}${icon('external')}</a>`
}

function aboutDetail() {
  const intro = local([
    '我是 SamuelSupe。这里整理了我在 GitHub 上的 26 个项目。项目集首页的前六个来自 GitHub 个人主页置顶。',
    'I’m SamuelSupe. This site covers 26 of my GitHub projects. The project index starts with the six pinned to my GitHub profile.'
  ])
  const overview = local([
    '这些项目大多围绕同一个问题展开，怎样让数据更容易存储、传递和使用？比如，SimpleDB 负责事务存储，RustFlux 处理事件流，GraphLake 从已有数据中发现关系，ContextGate 则让 AI 智能体调用经过验证的查询。',
    'Most of my work explores how to store, move and use data. SimpleDB handles transactions, RustFlux processes event streams, GraphLake reveals relationships in existing tables, and ContextGate gives AI agents access to verified queries.'
  ])
  const notes = local([
    'GraphLake 文档及 git-rg 的两个安装仓库列在对应项目下。另有一个 Fork 和一个仅含许可证的仓库，未计入项目总数。',
    'GraphLake documentation and both git-rg package repositories appear under their parent projects. The fork and license-only repository below are outside the project count.'
  ])
  return `<div class="card-title">${sprite(26)}<h2 id="detail-title">${t('about')} samstack</h2></div>
    <p>${intro}</p><p>${overview}</p><p class="note">${notes}</p>
    <div class="related">${repoLink('featbit','featbit (Fork)')}${repoLink('sudoman','sudoman (LICENSE)')}</div>
    <a class="primary" href="${profile}" ${external}>${icon('github')}SamuelSupe${icon('external')}</a>`
}

function updateLanguageURL() {
  const url = new URL(location.href)
  if (url.protocol === 'file:' || url.searchParams.get('lang') === lang) return
  url.searchParams.set('lang', lang)
  history.replaceState(history.state, '', url)
}

$('#theme').onclick = () => selectTheme(root.dataset.theme === 'night' ? 'day' : 'night')
themePicker.onclick = () => toggleThemeOptions(themeOptions.hidden)
themeOptions.onclick = event => {
  const option = event.target.closest('[data-mode]')
  if (!option) return
  selectTheme(option.dataset.mode)
  themePicker.focus({ preventScroll: true })
}
for (const type of ['click', 'focusin']) {
  document.addEventListener(type, event => {
    if (!themeOptions.hidden && !event.target.closest('.theme-control')) toggleThemeOptions(false)
  })
}
$('.theme-control').addEventListener('keydown', event => {
  if (event.key !== 'Escape' || themeOptions.hidden) return
  toggleThemeOptions(false)
  themePicker.focus()
})
document.addEventListener('visibilitychange', renderTheme)
window.addEventListener('pageshow', renderTheme)
window.addEventListener('focus', renderTheme)
$('#motion').onclick = () => {
  paused = !paused
  savePreference('paused', paused)
  renderMotion()
}
reduceMotion.onchange = event => {
  if (event.matches) {
    paused = true
    renderMotion()
  }
}

function renderAbout() {
  if (location.hash === '#about') {
    $('#detail').innerHTML = aboutDetail()
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
  } else {
    dialog.close()
  }
}

function dismiss() {
  if (history.state?.background !== undefined) {
    history.back()
  } else {
    history.replaceState(null, '', location.pathname + location.search)
    dialog.close()
  }
}

$('.navlinks a[href="#about"]').onclick = event => {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return
  event.preventDefault()
  history.pushState({ background: location.hash }, '', '#about')
  renderAbout()
}
dialog.oncancel = event => { event.preventDefault(); dismiss() }
$('#close-dialog').onclick = dismiss
dialog.onclick = event => {
  if (event.target !== dialog) return
  const rect = dialog.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dismiss()
}

function initPage(renderContent) {
  function renderLanguage() {
    root.lang = lang === 'en' ? 'en' : 'zh-CN'
    document.querySelectorAll('[data-label]').forEach(el => { el.textContent = t(el.dataset.label) })
    document.querySelectorAll('.locale').forEach(el => el.setAttribute('aria-label', t('language')))
    document.querySelectorAll('[data-lang]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.lang === lang)
    })
    label($('#close-dialog'), t('close'))
    renderTheme()
    renderMotion()
    renderMusic()
    renderContent()
    renderAbout()
  }

  $('.dialog-actions').prepend($('.locale').cloneNode(true))
  document.querySelectorAll('[data-lang]').forEach(button => {
    button.onclick = () => {
      lang = button.dataset.lang
      savePreference('lang', lang)
      updateLanguageURL()
      renderLanguage()
    }
  })
  window.addEventListener('popstate', () => {
    updateLanguageURL()
    renderAbout()
  })
  renderLanguage()
  if (lang === 'en') updateLanguageURL()
}
