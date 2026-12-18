// Each repository appears once, by its primary role rather than its language.
const layers = [
  {
    id: 'apps',
    title: ['应用与工具', 'Apps & tools'],
    items: [
      ['onlineexcel', '电子表格', 'Spreadsheets'],
      ['slidekit', '幻灯片编辑', 'Slide editor'],
      ['git-rg', '远程代码搜索', 'Code search'],
      ['cloudinquire', '多云查询', 'Cloud inventory'],
    ],
  },
  {
    id: 'gateways',
    title: ['服务与网关', 'Gateways & APIs'],
    items: [
      ['mcphub', '工具聚合', 'Tool gateway'],
      ['contextGate', '业务查询', 'Agent queries'],
      ['supek8smcp', '集群工具', 'Kubernetes MCP'],
      ['rgnix', '流量路由', 'Traffic routing'],
      ['dataproxy', '内网连接', 'Private tunnels'],
    ],
  },
  {
    id: 'compute',
    title: ['计算与分析', 'Compute & analytics'],
    items: [
      ['graphlake', '图分析', 'Graph analysis'],
      ['RustDB', '列式分析', 'Columnar SQL'],
      ['RustFlux', '流式计算', 'Stream processing'],
      ['numpygo', '数值计算', 'Numerical arrays'],
    ],
  },
  {
    id: 'transport',
    title: ['采集与传输', 'Ingestion & messaging'],
    items: [
      ['zabbix-proxy', '监控采集', 'Monitoring'],
      ['rustprofile', '性能采样', 'Profiling'],
      ['flowport', '数据管道', 'Data pipelines'],
      ['rustqueue', 'NSQ 消息队列', 'NSQ messaging'],
      ['rutomq', 'Kafka 消息队列', 'Kafka messaging'],
    ],
  },
  {
    id: 'storage',
    title: ['数据存储', 'Data storage'],
    items: [
      ['simpledb', '分布式事务', 'Distributed SQL'],
      ['newerdb', '单活事务库', 'Single-writer SQL'],
      ['morrowsql', 'MySQL 发行版', 'MySQL distribution'],
      ['graphdb', '属性图数据库', 'Property graphs'],
      ['idkv', '文档与键值', 'Documents & KV'],
    ],
  },
  {
    id: 'systems',
    title: ['系统基础', 'Systems'],
    items: [
      ['microsystem', '微内核系统', 'Microkernel OS'],
      ['rsandbox', '执行沙箱', 'Linux sandboxes'],
      ['retcd', '分布式协调', 'Coordination'],
    ],
  },
]

const byRepo = new Map(projects.map(p => [p.repo, p]))
const indexPath = location.protocol === 'file:' ? '../index.html' : '../'

const stack = $('#layers')
let active = null
let hoverTimer

function renderStack() {
  const home = indexPath + '?lang=' + lang
  $('.brand').href = home
  $('.navlinks [data-label="projects"]').href = home + '#projects'
  const title = local(['技术栈', 'Tech stack'])
  $('h1').textContent = title
  document.title = title + ' · samstack'
  $('#stack-summary').textContent = local([
    `悬停或点按任意一层，探索 ${projects.length} 个项目。`,
    `Hover over or tap a layer to explore ${projects.length} projects.`,
  ])
  $('meta[name="description"]').content = local([
    `从应用到操作系统，按 ${layers.length} 层浏览 ${projects.length} 个项目。`,
    `Explore ${projects.length} projects in ${layers.length} layers, from apps to operating systems.`,
  ])
  $('#stack-note').textContent = local([
    '项目按主要职责分层，层级不代表项目之间的依赖关系。',
    'Layers group projects by their primary role. Placement does not imply a software dependency.',
  ])

  function entry([repo, zh, en]) {
    const p = byRepo.get(repo)
    return `<li>
      <a class="project-link" id="p-${repo}" href="${home}&amp;from=stack#project/${repo}" title="${p[lang][0]}">
        ${sprite(p.icon)}<strong>${p.name}</strong><span>${local([zh, en])}</span>
      </a>
      ${websiteLink(p, 'stack')}
    </li>`
  }

  stack.innerHTML = layers.map(({ id, title, items }, i) =>
    `<section id="${id}" aria-labelledby="h-${id}" style="z-index:${layers.length-i}">
      <div class="model">${stackModel(id)}</div>
      <div class="callout">
        <h2 id="h-${id}">
          <a href="#${id}" aria-controls="list-${id}" aria-expanded="false">
            <small>L${layers.length-i}</small><span>${local(title)}</span>
            <span class="total">${items.length} ${local(['个项目','projects'])}</span>
            <span class="toggle" aria-hidden="true"></span>
          </a>
        </h2>
        <div class="drawer" inert><ul id="list-${id}">${items.map(entry).join('')}</ul></div>
      </div>
    </section>`
  ).join('')
  active = null
  expand(linkedLayer())
}

function linkedLayer() {
  const hash = location.hash === '#about' ? history.state?.background : location.hash
  return document.getElementById(hash?.slice(1))?.closest('#layers section') || null
}

function expand(layer) {
  clearTimeout(hoverTimer)
  if (active === layer) return
  for (const section of [active, layer]) {
    if (!section) continue
    const open = section === layer
    section.classList.toggle('open', open)
    section.querySelector('h2 a').setAttribute('aria-expanded', open)
    section.querySelector('.drawer').inert = !open
  }
  active = layer
}

// Resolve hover from actual pointer motion. The moving floors must not
// trigger each other while the diagram is opening under a stationary mouse.
let candidate = null
function restoreLayer() {
  clearTimeout(hoverTimer)
  candidate = null
  hoverTimer = setTimeout(() => {
    expand(stack.querySelector('.drawer a:focus-visible')?.closest('section') || linkedLayer())
  }, 160)
}
stack.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch') return
  const layer = event.target.closest('section')
  if (layer === candidate) return
  if (!layer) return restoreLayer()
  clearTimeout(hoverTimer)
  candidate = layer
  if (active !== layer) hoverTimer = setTimeout(() => expand(layer), active ? 110 : 55)
})
stack.addEventListener('pointerleave', event => {
  if (event.pointerType !== 'touch') restoreLayer()
})

function pin(layer) {
  const next = layer === linkedLayer() && active === layer ? null : layer
  const url = new URL(location.href)
  url.hash = next?.id || ''
  history.replaceState(history.state, '', url)
  expand(next)
}

stack.addEventListener('click', event => {
  const layer = event.target.closest('section')
  if (!layer || event.target.closest('.drawer') || event.metaKey || event.ctrlKey ||
      event.altKey || event.shiftKey || event.button !== 0) return
  event.preventDefault()
  pin(layer)
})
stack.addEventListener('focusin', event => {
  if (event.target.matches(':focus-visible')) expand(event.target.closest('section'))
})
stack.addEventListener('focusout', event => {
  if (!stack.contains(event.relatedTarget) && !stack.matches(':hover')) expand(linkedLayer())
})
document.addEventListener('keydown', event => {
  const layer = event.target.closest('#layers section')
  if (event.key === 'Escape' && active && !dialog.open && themeOptions.hidden) {
    layer?.querySelector('h2 a').focus({preventScroll:true})
    pin(null)
  } else if (layer && event.target.closest('h2')) {
    if (event.key === ' ') pin(layer)
    else if (event.key === 'ArrowDown') layer.nextElementSibling?.querySelector('h2 a').focus()
    else if (event.key === 'ArrowUp') layer.previousElementSibling?.querySelector('h2 a').focus()
    else return
  } else return
  event.preventDefault()
})
window.addEventListener('hashchange', () => expand(linkedLayer()))
initPage(renderStack)
