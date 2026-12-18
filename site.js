const $ = selector => document.querySelector(selector)
const root = document.documentElement
const query = $('#query')
const dialog = $('dialog')
const projectPage = $('#project')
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

const categories = {
  all: ['全部项目', 'All projects'],
  db: ['数据库', 'Databases'],
  cloud: ['云原生', 'Cloud'],
  ai: ['AI 工具', 'AI tools'],
  observe: ['可观测性', 'Observability'],
  stream: ['消息与流', 'Streaming'],
  dev: ['开发工具', 'Dev tools'],
}
const copy = {
  language: ['选择语言', 'Choose language'],
  description: [
    '浏览 SamuelSupe 的 GitHub 项目，探索 Rust 和 Go 构建的数据库、云原生服务、AI 工具、可观测性与流处理系统。',
    'Explore SamuelSupe’s GitHub projects in databases, cloud infrastructure, AI tools, observability and stream processing, built with Rust and Go.',
  ],
  projects: ['项目集', 'Projects'],
  about: ['关于', 'About'],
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
let category = 'all'
const local = pair => pair[lang === 'zh' ? 0 : 1]
const t = key => local(copy[key])
const cat = key => local(categories[key])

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

function metadata(project) {
  const stars = project.stars
  const starLabel = local([`GitHub 星标数 ${stars}`, `${stars} GitHub ${stars === 1 ? 'star' : 'stars'}`])
  return `<div class="meta">
    <span><i class="dot ${project.lang || 'docs'}"></i>${project.lang || t('guide')}</span>
    <span aria-label="${starLabel}">${icon('star')}${stars}</span>
    <span class="tag">${cat(project.category)}</span>
  </div>`
}

function card(project) {
  const { name, repo, icon: id } = project
  return `<article>
    <div class="card-title">${sprite(id)}
      <h3><a href="#project/${repo}">${name}</a></h3>
    </div>
    <a class="go" href="${profile}/${repo}" ${external} aria-label="${name} · GitHub" title="${name} · GitHub">${icon('external')}</a>
    <p>${project[lang][0]}</p>
    ${metadata(project)}
  </article>`
}

const languages = new Set(projects.filter(p => p.lang).map(p => p.lang.toLowerCase()))

function renderResults() {
  const terms = query.value.trim().toLowerCase().split(/\s+/)
  const matches = projects.filter(p => {
    if (category !== 'all' && p.category !== category) return false
    const content = [p.name, p.repo, p.lang, p.tags, ...categories[p.category], ...p.en, ...p.zh].join(' ').toLowerCase()
    // In particular, "Go" also occurs as a common verb in the English copy.
    return terms.every(term => languages.has(term) ? p.lang?.toLowerCase() === term : content.includes(term))
  })
  $('#results').innerHTML = matches.map(card).join('')
  $('#empty').hidden = matches.length > 0
  $('#clear').hidden = !query.value
  $('kbd').hidden = !!query.value
  const count = matches.length
  $('#status').textContent = local([`共 ${count} 个项目`, `${count} ${count === 1 ? 'result' : 'results'}`])
  for (const item of $('#categories').children) {
    item.setAttribute('aria-pressed', item.dataset.category === category)
  }
}

function renderLanguage() {
  root.lang = lang === 'en' ? 'en' : 'zh-CN'
  document.querySelectorAll('[data-label]').forEach(el => { el.textContent = t(el.dataset.label) })
  document.querySelectorAll('.locale').forEach(el => el.setAttribute('aria-label', t('language')))
  document.querySelectorAll('[data-lang]').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.lang === lang)
  })
  for (const key of ['clear', 'cards', 'rows']) label($('#' + key), t(key))
  label($('#close-dialog'), t('close'))
  query.placeholder = t('search')
  query.setAttribute('aria-label', t('search'))
  $('#categories').setAttribute('aria-label', t('filter'))
  $('#categories').innerHTML = Object.keys(categories).map(key =>
    `<button data-category="${key}">${cat(key)}${key === 'all' ? `<span>${projects.length}</span>` : ''}</button>`
  ).join('')
  renderTheme()
  renderMotion()
  renderResults()
  showRoute()
}

function updateLanguageURL() {
  const url = new URL(location.href)
  if (url.protocol === 'file:' || url.searchParams.get('lang') === lang) return
  url.searchParams.set('lang', lang)
  history.replaceState(history.state, '', url)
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
$('#categories').onclick = event => {
  const button = event.target.closest('button')
  if (!button) return
  category = button.dataset.category
  renderResults()
}
query.oninput = renderResults
$('#clear').onclick = () => {
  query.value = ''
  renderResults()
  query.focus()
}
$('#reset').onclick = () => {
  category = 'all'
  $('#clear').click()
}
document.addEventListener('keydown', event => {
  if (event.key !== '/' || dialog.open || !projectPage.hidden || event.target === query ||
      event.metaKey || event.ctrlKey || event.altKey) return
  event.preventDefault()
  query.focus()
  query.select()
})
for (const view of ['cards', 'rows']) {
  $('#' + view).onclick = () => {
    $('#results').className = view
    $('#cards').setAttribute('aria-pressed', view === 'cards')
    $('#rows').setAttribute('aria-pressed', view === 'rows')
  }
}

function repoLink(repo, text = repo) {
  return `<a href="${profile}/${repo}" ${external}>${text}${icon('external')}</a>`
}

function architectureFigure(guide) {
  const stages = guide.nodes.map(([id, zh, en, tech]) =>
    `<li>${sprite(id)}<strong>${local([zh, en])}</strong><span class="technology">${tech}</span></li>`
  )
  return `<ol class="flow">${stages.join('')}</ol>`
}

function projectDetail(p) {
  const guide = guides[p.repo]
  const { architecture, features } = guide[lang]
  const reference = Array.isArray(guide.ref) ? local(guide.ref) : guide.ref
  const links = {
    graphlake: [repoLink('graphlake-docs', t('docs'))],
    'git-rg': [repoLink('homebrew-tap', 'Homebrew'), repoLink('scoop-bucket', 'Scoop')],
  }[p.repo] || []
  const index = projects.indexOf(p)
  function neighbor(delta, key) {
    const item = projects[(index + delta + projects.length) % projects.length]
    return `<a href="#project/${item.repo}">${icon('arrow')}${sprite(item.icon)}
      <span><small>${t(key)}</small>${item.name}</span></a>`
  }
  return `<div class="reading">
      <section>
        <h2>${t('architecture')}</h2>
        <p>${architecture}</p>
        ${architectureFigure(guide)}
      </section>
      <section>
        <h2>${t('features')}</h2>
        <ol class="feature-list">${features.map(([title, text]) =>
          `<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol>
      </section>
    </div>
    <aside>
      <h2>${t('overview')}</h2>
      ${metadata(p)}
      <p>${p[lang][1]}</p>
      <div class="topics">${p.tags.split(' · ').map(tag => `<span>${tag}</span>`).join('')}</div>
      <a class="primary" href="${profile}/${p.repo}" ${external}>${icon('github')}${t('repo')}${icon('external')}</a>
      <h3>${t('reference')}</h3>
      <div class="related">
        ${repoLink(p.repo + '/blob/main/README.md', 'README.md')}
        ${repoLink(p.repo + '/blob/main/' + reference, reference)}
        ${links.join('')}
      </div>
    </aside>
    <div class="neighbors">${neighbor(-1, 'previous')}${neighbor(1, 'next')}</div>`
}

function aboutDetail() {
  const intro = local([
    '我是 SamuelSupe。这里整理了我在 GitHub 上的 26 个项目，前六个来自主页置顶。',
    'I’m SamuelSupe. This is a collection of 26 of my GitHub projects, starting with the six pinned to my profile.'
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

// The index stays mounted to retain the current search, filters and view.
function showRoute() {
  const about = location.hash === '#about'
  const hash = about ? history.state?.background : location.hash
  const p = projects.find(item => '#project/' + item.repo === hash)
  document.body.classList.toggle('project-open', !!p)
  $('.intro').hidden = !!p
  $('#projects').hidden = !!p
  $('.project-intro').hidden = !p
  projectPage.hidden = !p
  document.title = p ? p.name + ' · samstack' : local(['samstack · SamuelSupe 的项目集', 'samstack · Projects by SamuelSupe'])
  $('meta[name="description"]').content = p ? p[lang][0] : t('description')
  if (p) {
    $('#project-name').innerHTML = sprite(p.icon) + p.name
    $('#summary').textContent = p[lang][0]
    projectPage.innerHTML = projectDetail(p)
  }
  if (about) {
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

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]')
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return
  const hash = link.hash
  if (hash === '#about') {
    event.preventDefault()
    history.pushState({ background: location.hash }, '', hash)
    showRoute()
    return
  }
  if (hash.startsWith('#project/')) {
    event.preventDefault()
    const origin = projectPage.hidden ? { hash, y: window.scrollY } : history.state?.origin
    history.pushState({ origin }, '', hash)
    showRoute()
    $('#project-name').focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
    return
  }
  if (projectPage.hidden) return
  event.preventDefault()
  if (link.closest('footer')) {
    window.scrollTo({ top: 0 })
    return
  }
  const origin = hash === '#projects' && history.state?.origin
  history.pushState(null, '', hash)
  showRoute()
  if (origin) {
    document.querySelector(`#results a[href="${origin.hash}"]`)?.focus({ preventScroll: true })
  }
  window.scrollTo({ top: origin ? origin.y : $(hash).offsetTop, behavior: 'instant' })
})
dialog.oncancel = event => { event.preventDefault(); dismiss() }
$('#close-dialog').onclick = dismiss
dialog.onclick = event => {
  if (event.target !== dialog) return
  const rect = dialog.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dismiss()
}
window.addEventListener('popstate', () => {
  // Switching language changes the query, so Back may not emit hashchange.
  updateLanguageURL()
  showRoute()
})
renderLanguage()
if (lang === 'en') updateLanguageURL()
