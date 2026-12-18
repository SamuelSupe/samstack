const query = $('#query')
const projectPage = $('#project')
let category = 'all'
const categories = {
  all: ['全部项目', 'All projects'],
  db: ['数据库', 'Databases'],
  cloud: ['云原生', 'Cloud'],
  ai: ['AI 工具', 'AI tools'],
  observe: ['可观测性', 'Observability'],
  stream: ['消息与流', 'Streaming'],
  dev: ['开发工具', 'Dev tools'],
}
const cat = key => local(categories[key])

function metadata(project) {
  const stars = project.stars
  const starLabel = local([`GitHub 星标数 ${stars}`, `${stars} GitHub ${stars === 1 ? 'star' : 'stars'}`])
  return `<div class="meta">
    <span><i class="dot ${project.lang || 'docs'}"></i>${project.lang || t('guide')}</span>
    <span aria-label="${starLabel}">${icon('star')}${stars}</span>
    <span class="tag">${cat(project.category)}</span>
  </div>`
}

function websiteLink({ website, name }, compact = false) {
  if (!website) return ''
  const href = Array.isArray(website) ? local(website) : website
  const text = local(['访问官网', 'Visit website'])
  const label = name + ' · ' + text
  if (compact) {
    return `<a class="go website" href="${href}" ${external} aria-label="${label}" title="${label}">${icon('globe')}</a>`
  }
  return `<a class="primary website" href="${href}" ${external}>${icon('globe')}${text}${icon('external')}</a>`
}

function card(project) {
  const { name, repo, icon: id } = project
  return `<article>
    <div class="card-title">${sprite(id)}
      <h3><a href="#project/${repo}">${name}</a></h3>
    </div>
    ${websiteLink(project, true)}
    <a class="go" href="${profile}/${repo}" ${external} aria-label="${name} · GitHub" title="${name} · GitHub">${icon('github')}</a>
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

function renderIndex() {
  $('.navlinks [data-label="stack"]').href = stackLink()
  for (const key of ['clear', 'cards', 'rows']) label($('#' + key), t(key))
  query.placeholder = t('search')
  query.setAttribute('aria-label', t('search'))
  $('#categories').setAttribute('aria-label', t('filter'))
  $('#categories').innerHTML = Object.keys(categories).map(key =>
    `<button data-category="${key}">${cat(key)}${key === 'all' ? `<span>${projects.length}</span>` : ''}</button>`
  ).join('')
  renderResults()
  showRoute()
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
      ${websiteLink(p)}
      <h3>${t('reference')}</h3>
      <div class="related">
        ${repoLink(p.repo + '/blob/main/README.md', 'README.md')}
        ${repoLink(p.repo + '/blob/main/' + reference, reference)}
        ${links.join('')}
      </div>
    </aside>
    <div class="neighbors">${neighbor(-1, 'previous')}${neighbor(1, 'next')}</div>`
}

function stackLink() {
  const path = location.protocol === 'file:' ? 'stack/index.html' : 'stack/'
  return path + '?lang=' + lang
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
    const fromStack = new URLSearchParams(location.search).get('from') === 'stack'
    const back = $('.back-link')
    back.href = fromStack ? stackLink() + '#p-' + p.repo : '#projects'
    back.querySelector('span').textContent = t(fromStack ? 'backStack' : 'back')
    $('#project-name').innerHTML = sprite(p.icon) + p.name
    $('#summary').textContent = p[lang][0]
    projectPage.innerHTML = projectDetail(p)
  }
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]')
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return
  const hash = link.hash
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
  const indexURL = new URL(location.href)
  indexURL.searchParams.delete('from')
  indexURL.hash = hash
  history.pushState(null, '', indexURL)
  showRoute()
  if (origin) {
    document.querySelector(`#results a[href="${origin.hash}"]`)?.focus({ preventScroll: true })
  }
  window.scrollTo({ top: origin ? origin.y : $(hash).offsetTop, behavior: 'instant' })
})
window.addEventListener('popstate', showRoute)
initPage(renderIndex)
