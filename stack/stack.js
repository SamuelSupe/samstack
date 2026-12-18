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

function renderStack() {
  const home = indexPath + '?lang=' + lang
  $('.brand').href = home
  $('.navlinks [data-label="projects"]').href = home + '#projects'
  const title = local(['技术栈', 'Tech stack'])
  $('h1').textContent = title
  document.title = title + ' · samstack'
  const summary = local([
    `从应用到操作系统，${projects.length} 个项目分为 ${layers.length} 层。`,
    `${projects.length} projects in ${layers.length} layers, from apps to operating systems.`,
  ])
  $('#stack-summary').textContent = summary
  $('meta[name="description"]').content = summary
  $('#stack-note').textContent = local([
    '项目按主要职责分层。层级仅用于分类，不表示项目之间存在依赖关系。',
    'Layers group projects by their primary role. Placement does not imply a software dependency.',
  ])

  function entry([repo, zh, en]) {
    const p = byRepo.get(repo)
    return `<li><a id="p-${repo}" href="${home}&amp;from=stack#project/${repo}" title="${p[lang][0]}">
      ${sprite(p.icon)}<strong>${p.name}</strong><span>${local([zh, en])}</span>
    </a></li>`
  }

  $('#layers').innerHTML = layers.map((layer, i) =>
    `<section id="${layer.id}" aria-labelledby="h-${layer.id}">
      <div class="plate" aria-hidden="true" style="--row:${i * 20}%"></div>
      <h2 id="h-${layer.id}"><a href="#${layer.id}"><small>L${layers.length - i}</small>${local(layer.title)}</a></h2>
      <ul>${layer.items.map(entry).join('')}</ul>
    </section>`
  ).join('')
}

initPage(renderStack)
