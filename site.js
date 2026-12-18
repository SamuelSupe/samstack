const $ = selector => document.querySelector(selector)
const root = document.documentElement
const query = $('#query')
const dialog = $('dialog')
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
  repo: ['在 GitHub 查看', 'View on GitHub'],
  docs: ['文档仓库', 'Documentation'],
  guide: ['产品指南', 'Product guides'],
  related: ['相关仓库', 'Related repositories'],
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

function renderTheme() {
  const night = root.dataset.theme === 'night'
  label($('#theme'), t(night ? 'day' : 'night'))
  $('#theme use').setAttribute('href', night ? '#sun' : '#moon')
}

function metadata(project) {
  return `<div class="meta">
    <span><i class="dot ${project.lang || 'docs'}"></i>${project.lang || t('guide')}</span>
    <span aria-label="${project.stars} GitHub stars">${icon('star')}${project.stars}</span>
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
  $('#status').textContent = lang === 'zh' ? `共 ${matches.length} 个项目` : `${matches.length} results`
  for (const item of $('#categories').children) {
    item.setAttribute('aria-pressed', item.dataset.category === category)
  }
}

function renderLanguage() {
  root.lang = lang === 'en' ? 'en' : 'zh-CN'
  document.title = local(['samstack · SamuelSupe 的项目集', 'samstack · Projects by SamuelSupe'])
  document.querySelectorAll('[data-label]').forEach(el => { el.textContent = t(el.dataset.label) })
  $('#locale span').textContent = local(['EN', '中文'])
  label($('#locale'), local(['English', '简体中文']))
  for (const key of ['clear', 'cards', 'rows']) label($('#' + key), t(key))
  label($('#close-dialog'), t('close'))
  query.placeholder = t('search')
  query.setAttribute('aria-label', t('search'))
  $('#categories').setAttribute('aria-label', t('filter'))
  $('#categories').innerHTML = Object.keys(categories).map(key =>
    `<button data-category="${key}">${cat(key)}${key === 'all' ? `<span>${projects.length}</span>` : ''}</button>`
  ).join('')
  renderTheme()
  renderResults()
}

$('#locale').onclick = () => {
  lang = lang === 'en' ? 'zh' : 'en'
  savePreference('lang', lang)
  renderLanguage()
}
$('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'night' ? 'day' : 'night'
  savePreference('theme', root.dataset.theme)
  renderTheme()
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
  if (event.key !== '/' || dialog.open || event.target === query ||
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

function projectDetail(p) {
  const links = {
    graphlake: [repoLink('graphlake-docs', t('docs'))],
    'git-rg': [repoLink('homebrew-tap', 'Homebrew'), repoLink('scoop-bucket', 'Scoop')],
  }[p.repo]
  return `<div class="card-title">${sprite(p.icon)}<h2 id="detail-title">${p.name}</h2></div>
    ${metadata(p)}
    <p>${p[lang][0]}</p>
    <p>${p[lang][1]}</p>
    <div class="topics">${p.tags.split(' · ').map(tag => `<span>${tag}</span>`).join('')}</div>
    ${links ? `<div class="related">${t('related')}${links.join('')}</div>` : ''}
    <a class="primary" href="${profile}/${p.repo}" ${external}>${icon('github')}${t('repo')}${icon('external')}</a>`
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

// Hash routes keep projects shareable, including on static hosts under a path prefix.
function showRoute() {
  const p = projects.find(item => '#project/' + item.repo === location.hash)
  if (!p && location.hash !== '#about') {
    dialog.close()
    return
  }
  $('#detail').innerHTML = p ? projectDetail(p) : aboutDetail()
  dialog.showModal()
  dialog.scrollTop = 0
}

function dismiss() {
  if (history.state?.fromPage) {
    history.back()
  } else {
    history.replaceState(null, '', location.pathname + location.search)
    dialog.close()
  }
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#project/"], a[href="#about"]')
  if (!link || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return
  event.preventDefault()
  history.pushState({ fromPage: true }, '', link.hash)
  showRoute()
})
dialog.oncancel = event => { event.preventDefault(); dismiss() }
$('#close-dialog').onclick = dismiss
dialog.onclick = event => {
  if (event.target !== dialog) return
  const rect = dialog.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dismiss()
}
window.addEventListener('hashchange', showRoute)
renderLanguage()
showRoute()
