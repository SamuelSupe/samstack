// Each diagram follows one path through the project. A node contains the
// pixel-art index, Chinese and English labels, and a shared technical subtitle.
const guides = {
  rgnix: {
    ref: ['docs/gateway-api.zh-CN.md', 'docs/gateway-api.md'],
    nodes: [[13, '客户端', 'Client', 'HTTP'], [0, '反向代理', 'Proxy', 'Hyper'], [20, '路由决策', 'Routing', 'RoutePolicy · Wasm'], [17, '上游服务', 'Upstream', 'Service']],
    zh: {
      architecture: 'rgnix 把控制器和转发层放在同一个 Rust 程序中。控制器读取 Gateway API 或 Ingress 资源，独立部署时则使用本地配置。请求进入 Hyper 后，代理匹配路由，按需调用 Wasm 插件，最后将请求转给选中的上游。',
      features: [
        ['按请求隔离插件', '每次调用都使用独立的 Wasm 实例。网关限制计算量、内存和可读取的请求数据，团队可以用 RGL 或 Rust SDK 编写路由规则。'],
        ['逐步放量与回退', 'RoutePolicy 将流量权重、人工审批和指标回退条件放在一起。可以先让少量请求进入新版本，再根据指标决定是否继续。'],
        ['发布前检查路由', '用 diff 对比配置，借助 explain 和 simulate 查看样例请求会命中哪条规则。插件更新失败时，控制器保留上一个已接受的版本。'],
      ],
    },
    en: {
      architecture: 'One Rust binary contains the controller and the proxy. The controller reads Gateway API or Ingress resources, while standalone deployments use local configuration. Hyper handles incoming requests, matches routes and invokes optional Wasm logic before forwarding to the chosen upstream.',
      features: [
        ['Per-request isolation', 'Each plugin invocation gets a fresh Wasm instance with limits on computation, memory and exposed request data. Teams can write rules in RGL or use the Rust SDK.'],
        ['Progressive delivery', 'RoutePolicy combines traffic weights, approvals and metric-based rollback. Send a fraction of traffic to a new release and use its metrics to decide whether to proceed.'],
        ['Route checks before rollout', 'Compare configurations with diff and inspect sample requests with explain and simulate. The controller keeps the last accepted plugin if an update fails.'],
      ],
    },
  },
  graphlake: {
    ref: ['docs/reference.zh-CN.md', 'deploy/cluster.md'],
    nodes: [[11, '数据表', 'Source tables', 'SQL · Parquet'], [7, '图模型', 'Graph model', 'Nodes · Edges'], [1, '查询引擎', 'Query engine', 'Cypher · Gremlin'], [13, '图探索', 'Exploration', 'Workbench']],
    zh: {
      architecture: 'GraphLake 在表和查询之间增加一层图模型。模型定义哪些列唯一标识节点、边的两端如何关联、哪些字段作为属性。查询引擎据此读取源表、遍历关系，再把路径或聚合结果交给工作台。',
      features: [
        ['保留源表的业务含义', '用复合键区分不同租户的同名账户，用业务时间限定关系的有效期。模型草稿可以先验证再发布，也能回退到归档版本。'],
        ['从路径到图算法', '先用有界遍历找出两跳内的交易对手，再用最短路径、PageRank 或弱连通分量分析更大范围的关系。集群 CSR 模式支持其中一部分运算。'],
        ['按负载选择读取方式', '查询可以只读访问源表，也可以将常用列同步为本地 Parquet，按键和水位增量刷新。集群中由 Coordinator 把支持的扫描、连接等任务分给 Worker。'],
      ],
    },
    en: {
      architecture: 'A graph model sits between tables and queries. It specifies which columns identify a node, how the endpoints of an edge join and which fields become properties. The engine reads the mapped tables, traverses relationships and returns paths or aggregates to the workbench.',
      features: [
        ['Preserve business meaning', 'Composite keys distinguish accounts across tenants. Business-time rules limit when an edge is valid. Validate a draft before publishing it or roll back to an archived model.'],
        ['From paths to algorithms', 'Start with a two-hop traversal to find counterparties, then explore shortest paths, PageRank or weakly connected components. Cluster CSR supports a subset of these operations.'],
        ['Choose how to read', 'Query sources read-only or sync selected columns into local Parquet using keys and watermarks. In a cluster, the Coordinator distributes supported scans, joins and other work to Workers.'],
      ],
    },
  },
  RustFlux: {
    ref: 'docs/reference.md',
    nodes: [[22, '批量接入', 'Intake', 'HTTP'], [11, '预写日志', 'Durable log', 'S3 · WAL'], [2, '工作进程', 'Workers', 'Raw · DataFusion'], [21, '结果投递', 'Delivery', 'Inbox · HTTP · S3']],
    zh: {
      architecture: '一次写入分成两步。接入层先把事件批次写入对象存储，控制面再提交序号和回执。工作进程拿到任务租约后按游标读取批次，分别处理原始事件和 SQL 计算，接入请求无需等待下游计算完成。',
      features: [
        ['两条独立的消费路径', '原始数据转发和计算任务各自维护游标。可以一边归档原始日志，一边对同一批事件做聚合，两个任务分别记录进度。'],
        ['窗口计算可恢复', 'DataFusion 执行 SQL。跨批次的窗口会保留尚未完成的状态和检查点，使暂停后的任务能继续处理原有窗口。'],
        ['数据与协调状态分开存放', '对象存储保存日志和检查点，控制面使用 PostgreSQL 或内置的 Raft 元数据后端管理序号、回执和任务归属。'],
      ],
    },
    en: {
      architecture: 'Ingestion writes an event batch to object storage before the control plane commits its sequence and receipt. Workers lease tasks and read batches from their own cursors. A client can receive its intake receipt before downstream processing finishes.',
      features: [
        ['Independent consumers', 'Raw forwarding and compute each have a cursor. Archive the original logs while aggregating the same events, with separate progress for each route.'],
        ['Resumable windows', 'DataFusion executes SQL. Windows that span multiple batches retain unfinished state and checkpoints so processing can continue after suspension.'],
        ['Separate coordination state', 'Object storage holds logs and checkpoints. PostgreSQL or the built-in Raft metadata backend tracks sequences, receipts and task ownership.'],
      ],
    },
  },
  'zabbix-proxy': {
    ref: 'docs/compatibility.md',
    nodes: [[17, '采集对象', 'Endpoints', 'Agent · SNMP'], [11, '本地入队', 'Intake log', 'WAL'], [3, '规则处理', 'Rules', 'LLD · Triggers'], [21, '独立输出', 'Outputs', 'DataWay · Prometheus']],
    zh: {
      architecture: '网关从 Agent 和网络设备接收或拉取样本，先持久化已接纳的数据，再按照对应的配置版本进行预处理、低级别发现和触发器计算。每个输出目的地都有独立的发送队列。',
      features: [
        ['分批迁移模板', '可以导入 YAML、JSON 或 XML 导出文件，也可以只读获取 Zabbix 配置。配置源暂时不可用时，网关继续使用最近一次有效的快照。'],
        ['按数据类型分发', '指标、日志、事件和对象可以送到 DataWay。数值样本可并行写入 Prometheus Remote Write，原始数值也可回传 Zabbix Server。'],
        ['断线后重放', '各输出通道用独立的预写日志保留待发数据。回执丢失时重放可能产生重复，接收端需要按至少一次投递处理。'],
      ],
    },
    en: {
      architecture: 'The gateway accepts or polls samples from agents and devices. It persists admitted data, then applies preprocessing, low-level discovery and triggers under the relevant configuration revision. Each destination has its own delivery queue.',
      features: [
        ['Migrate templates gradually', 'Import YAML, JSON or XML exports, or read configuration from Zabbix. If the source becomes unavailable, the gateway continues from the last valid snapshot.'],
        ['Route by data type', 'DataWay accepts metrics, logs, events and objects. Numeric samples can also go to Prometheus Remote Write, and original observations can return to Zabbix Server.'],
        ['Replay after an outage', 'Separate write-ahead logs retain pending deliveries. A lost acknowledgement can cause a duplicate on replay, so consumers should expect at-least-once delivery.'],
      ],
    },
  },
  rsandbox: {
    ref: 'docs/rsandbox-architecture.svg',
    nodes: [[8, '任务入口', 'Agent request', 'REST · MCP'], [17, '调度控制器', 'Controller', 'rsandboxd'], [4, '执行节点', 'Worker', 'Linux namespaces'], [26, '工作目录', 'Workspace', '/workspace']],
    zh: {
      architecture: '托管模式下，rsandboxd 的控制器根据环境配置分配 Worker，用租约记录任务归属。Worker 在 Linux 命名空间中启动进程并管理工作目录。单机也可以直接使用 CLI，省去常驻控制服务。',
      features: [
        ['进程与资源边界', '命名空间隔离进程、挂载和网络，Landlock 和 seccomp 进一步限制操作。在已委派的 cgroup v2 子树上，还能设置 CPU、内存和进程数上限。'],
        ['可写目录与只读镜像', '默认根文件系统只读，任务把结果写入 /workspace。沙箱固定镜像摘要，即使镜像别名更新，已有环境仍引用原来的版本。'],
        ['环境复用与恢复', '控制器可预置空闲环境。启用对象存储后，Worker 可以保存版本化检查点，通过带条件的清单更新发布新状态。'],
      ],
    },
    en: {
      architecture: 'In managed mode, the rsandboxd controller assigns work to a Worker and records ownership with a lease. The Worker launches processes inside Linux namespaces and manages the workspace. A standalone CLI can run directly on one host without a daemon.',
      features: [
        ['Process and resource boundaries', 'Namespaces separate processes, mounts and networking. Landlock and seccomp restrict operations. A delegated cgroup v2 subtree can bound CPU, memory and process count.'],
        ['A writable workspace', 'The root filesystem is read-only by default. Tasks write to /workspace. Each sandbox pins its image digest so an alias update leaves existing environments on their original version.'],
        ['Reuse and recovery', 'The controller can keep a warm pool. With object storage enabled, Workers save versioned checkpoints and publish new state through conditional manifest updates.'],
      ],
    },
  },
  cloudinquire: {
    ref: 'docs/dsl.md',
    nodes: [[13, '查询入口', 'Query', 'CLI · MCP'], [5, '管道解析', 'Pipeline', 'DSL'], [22, '云平台适配', 'Cloud adapters', 'Provider APIs'], [15, '结果汇总', 'Results', 'where · summarize']],
    zh: {
      architecture: '命令行和 MCP 服务共用一套管道式查询语言。查询指定账号配置、区域与资源类型，各云平台适配器读取对应 API，再把结果映射成通用字段，供后续筛选和汇总。',
      features: [
        ['跨云使用同一套字段', '先按资源类型和区域选取范围，再用 where 筛选，按账号或区域用 summarize 分组。盘点多云资源时可以复用同一套查询步骤。'],
        ['按需取用厂商字段', '通用字段不足时，可显式启用 include native。只有架构清单允许的原生字段才能参与投影、排序或聚合。'],
        ['区分返回量和扫描量', 'limit 控制最终返回的行数。服务端还单独限制扫描范围和请求数量，少量结果也可能需要读取多个云 API 分页。'],
      ],
    },
    en: {
      architecture: 'The CLI and MCP server share a pipeline language. A query selects account profiles, regions and resource types. Provider adapters read the relevant APIs and normalize fields before filtering and aggregation.',
      features: [
        ['Common fields across clouds', 'Select a resource type and regions, filter with where and group by account or region with summarize. The same inventory steps work across providers.'],
        ['Opt in to native fields', 'Use include native for provider-specific metadata. Only native fields listed in the schema can appear in projections, sorting or aggregation.'],
        ['Result size and scan cost', 'The limit stage caps returned rows. Separate server budgets bound scans and API calls, since even a short result may require reading several pages from a provider.'],
      ],
    },
  },
  RustDB: {
    ref: 'docs/architecture.md',
    nodes: [[13, 'SQL 入口', 'SQL input', 'CLI · Rust API'], [9, '计划优化', 'Planner', 'Binder · Rules'], [6, '向量化执行', 'Execution', 'Scan · Filter'], [15, '分批结果', 'Results', 'Arrow RecordBatch']],
    zh: {
      architecture: 'SQL 解析器生成语法树，绑定器在目录中解析表名和字段，优化器再把逻辑计划转换为可调度的执行管线。扫描、过滤和投影可以合并处理，一批数据算完就以 Arrow RecordBatch 交给调用方。',
      features: [
        ['减少远程读取', '读取 Parquet 时，引擎可结合行组统计、页索引和 Bloom 过滤器跳过不可能匹配的数据，尤其适合对象存储上的选择性查询。'],
        ['限制中间结果占用', '执行批次持有内存配额。排序、连接等阻塞算子在内存不足时可将分区暂存到磁盘，查询结束后清理临时文件。'],
        ['文件与本地表共存', '临时分析可以直接指向 CSV 或 Parquet。重复使用的数据可以导入 Native 表，远程客户端还能通过只读 HTTPS Shell 查询指定数据库。'],
      ],
    },
    en: {
      architecture: 'The parser builds a syntax tree, the binder resolves tables and fields against a catalog, and the optimizer turns the logical plan into scheduled pipelines. Scanning, filtering and projection can run together, streaming Arrow RecordBatch results to the caller.',
      features: [
        ['Skip remote reads', 'Parquet scans can use row-group statistics, page indexes and Bloom filters to skip data that cannot match. This reduces unnecessary reads on object storage.'],
        ['Bound intermediate data', 'Each batch holds a memory reservation. Blocking operators such as sorts and joins can spill partitions to disk under pressure. Temporary files are cleaned up after the query.'],
        ['Files and native tables', 'Point a one-off query at CSV or Parquet, or import frequently used data into Native tables. A read-only HTTPS Shell provides remote access to a selected database.'],
      ],
    },
  },
  graphdb: {
    ref: ['docs/architecture.md', 'docs/architecture.en.md'],
    nodes: [[13, '图数据写入', 'Graph writes', 'HTTP · SDK'], [7, '租户分组', 'Tenant group', 'Local · Raft'], [11, '版本发布', 'Publication', 'Parquet · Manifest'], [9, '关系查询', 'Graph queries', 'GraphQL · DSL']],
    zh: {
      architecture: '下图展示 2.x 本地磁盘版的写入路径。实体和边按照租户归属进入对应的数据组。写入可以直接提交，也可以经过预写日志。数据组将变更写入本地 Parquet 文件，更新清单后才把新版本交给读端，查询按需使用图视图和索引。',
      features: [
        ['增量更新图结构', '实体、边、邻接目录和字段索引采用分片写时复制。一次修改只需复制涉及的分片，其余部分可以沿用已有结构。'],
        ['区分接收与发布', '启用 WAL 时，接收成功和新版本可查询是两个时间点。写入回执用于追踪处理结果，重启后可以重放尚未完成的工作。'],
        ['两种存储方式', '2.x 的 Raft 副本各自使用本地盘，可将快照备份到对象存储。3.x 将图数据、索引和采集日志保存在对象存储中，可在共享存储上扩展读节点。'],
      ],
    },
    en: {
      architecture: 'The diagram follows a write in the local-disk 2.x edition. Entities and edges go to the group that owns their tenant. Writes commit directly or pass through a write-ahead log. The group stores changes in local Parquet files and publishes a manifest before exposing the new version to graph views and indexes.',
      features: [
        ['Incremental graph updates', 'Entities, edges, adjacency directories and field indexes use sharded copy-on-write structures. A change copies the affected shards and reuses the rest.'],
        ['Admission and publication', 'With the WAL enabled, a write can be accepted before it becomes queryable. Receipts track the outcome and unfinished work can be replayed after restart.'],
        ['Storage options', 'In 2.x, Raft replicas use independent disks with optional snapshot backups in object storage. In 3.x, object storage holds graph data, indexes and ingestion logs. Additional readers can share that storage.'],
      ],
    },
  },
  mcphub: {
    ref: ['docs/admin-guide.zh-CN.md', 'docs/admin-guide.md'],
    nodes: [[4, '智能体', 'Agent', 'MCP client'], [13, '本地桥接', 'Local bridge', 'MCPBridge'], [8, '工具网关', 'Tool gateway', 'MCPHub'], [17, '上游服务', 'Services', 'MCP · HTTP']],
    zh: {
      architecture: '智能体通过本机 MCPBridge 接入网关。用户在浏览器中确认授权范围，网关按发布策略和用户权限确定可用工具，再把调用转给远程 MCP 服务或封装成工具的 HTTP 接口。',
      features: [
        ['统一工具目录', '管理员集中配置服务连接、凭据与工具发布范围。接入新的 HTTP API 后，可以沿用原有 MCP 入口交给客户端使用。'],
        ['按智能体授权', '不同客户端各自申请工具、资源范围和使用期限。用户可以只开放一组查询工具，或限制调用参数，不必把整个服务都交给客户端。'],
        ['写入单独审批', '默认不勾选写权限。需要修改上游数据时，写请求还要经过审批。单实例网关可用 SQLite 或 PostgreSQL 保存管理状态。'],
      ],
    },
    en: {
      architecture: 'An agent connects through a local MCPBridge. The user confirms the grant in a browser. MCPHub combines publication rules with user permissions to determine available tools, then routes calls to remote MCP services or HTTP endpoints exposed as tools.',
      features: [
        ['One tool catalog', 'Administrators configure connections, credentials and publication scope centrally. A newly wrapped HTTP API is available through the same MCP endpoint.'],
        ['Per-agent grants', 'Each client requests tools, resource scopes and a duration. A user can grant a small set of queries or restrict arguments while keeping the rest of a service private.'],
        ['Separate write approval', 'Write access starts unchecked. Requests that change upstream data still require approval. The single-instance gateway can store its administration state in SQLite or PostgreSQL.'],
      ],
    },
  },
  'git-rg': {
    ref: 'README.zh-CN.md',
    nodes: [[13, '搜索请求', 'Search', 'CLI · Ref'], [7, '固定版本', 'Pin revision', 'Commit SHA'], [9, '读取与匹配', 'Read and match', 'Blob · RE2'], [15, '逐行结果', 'Matches', 'NDJSON']],
    zh: {
      architecture: '以精确搜索为例，git-rg 先把分支或标签解析成提交，再取得该提交的文件树。它按路径筛选候选文件，读取并核对内容，在本地用 Go 的正则引擎匹配，最后逐行输出结果。',
      features: [
        ['搜索期间固定版本', '即使远端分支在搜索过程中新增提交，文件列表和内容也取自同一个提交。后续读取可以继续使用该 SHA 复核命中位置。'],
        ['核验归档内容', 'exact 和 auto 模式按照文件树中的 blob ID 校验归档条目。遇到缺失或内容发生变化的文件，再通过 blob API 补读。'],
        ['便于脚本和智能体使用', '默认用 NDJSON 表达搜索结果，可以按行处理。需要改动代码时可先生成提案预览，写入远程仓库需要显式开启。'],
      ],
    },
    en: {
      architecture: 'For an exact search, git-rg resolves a branch or tag to a commit and loads its tree. It filters candidate paths, reads and verifies content, matches locally with Go’s regular expression engine and emits one result at a time.',
      features: [
        ['A stable revision', 'The file list and contents refer to the same commit even if the branch advances during a search. Reuse its SHA to check a match later.'],
        ['Verified archive reads', 'The exact and auto modes check archive entries against the blob IDs in the tree. Missing or altered files are fetched separately through the blob API.'],
        ['Script-friendly output', 'NDJSON lets scripts and agents process matches line by line. Preview a change proposal before deciding whether to enable remote writes explicitly.'],
      ],
    },
  },
  contextGate: {
    ref: ['docs/architecture.zh-CN.md', 'docs/architecture.md'],
    nodes: [[4, '智能体', 'Agent', 'MCP'], [9, '已发布查询', 'Saved query', 'Template · Version'], [8, '授权与执行', 'Execution', 'ContextGate'], [11, '业务数据源', 'Data source', 'SQL · HTTP']],
    zh: {
      architecture: '一个 Go 进程同时提供管理界面和 MCP 入口。管理员连接数据源，验证并发布查询模板。智能体选择获准使用的模板版本，提交参数，执行引擎检查权限后访问业务系统。配置和审计记录保存在独立的 PostgreSQL 中。',
      features: [
        ['让业务定义跟随查询', '管理员可以为查询补充指标口径、参数说明和业务术语。智能体获得原生查询结果，可以沿用数据库列名或 HTTP 返回的字段。'],
        ['按版本执行模板', '执行请求指定数据源、模板、执行版本和参数。这样可以明确某次调用使用了哪一版查询定义，方便核对结果差异。'],
        ['控制调用范围', '连接凭据留在服务端。引擎逐次检查授权、控制并发与超时，记录审计信息，并可通过 OTLP Logs 将审计记录送往外部系统。'],
      ],
    },
    en: {
      architecture: 'One Go process serves the admin UI and the MCP endpoint. Administrators connect sources, verify templates and publish queries. An agent selects an authorized version and supplies parameters. The engine checks access before contacting the source. A separate PostgreSQL database holds configuration and audit records.',
      features: [
        ['Attach business context', 'Document metric definitions, inputs and business terms alongside each query. Results retain the original database columns or HTTP response fields.'],
        ['Execute a specific version', 'A call identifies the source, template, execution version and parameters. This makes it possible to trace different answers to the query definitions that produced them.'],
        ['Control each call', 'Credentials stay on the server. The engine checks authorization per call, limits concurrency and execution time, and records audit events with optional OTLP Logs export.'],
      ],
    },
  },
  simpledb: {
    ref: ['docs/USER_GUIDE.md', 'docs/USER_GUIDE_EN.md'],
    nodes: [[13, '客户端', 'Client', 'HTTP · SQL'], [8, '分区路由', 'Shard routing', 'SQL · Meta Raft'], [17, '分片预写', 'Prewrite', 'Data Raft · MVCC'], [11, '事务决议', 'Commit decision', 'Percolator · 2PC']],
    zh: {
      architecture: '以跨分片写入为例，客户端可以连接任意集群节点。该节点解析 SQL，根据 Meta Raft 管理的目录和分区规则定位数据组。各组检查版本冲突，把预写数据和锁写入各自的 Raft 日志。主分片记录事务决议，其他分片据此提交或回滚。',
      features: [
        ['单机可选多种存储后端', '临时验证可以用内存模式。需要重启后保留数据时，可选择本地目录或 S3、GCS 等对象存储。'],
        ['元数据和业务数据分开复制', 'Meta Raft 管理目录、分片位置和时间戳窗口。各个 Data Raft 组独立选举 Leader，副本将日志持久化到节点自己的存储卷。'],
        ['断线后查询事务结果', '跨分片事务通过 Percolator 两阶段提交保证原子性。如果写入后连接中断，客户端可以用原事务 ID 查询提交结果，再决定是否重试。'],
      ],
    },
    en: {
      architecture: 'A cross-shard write can enter through any cluster node. The node parses SQL and uses the catalog maintained by Meta Raft to locate the participating data groups. Each group checks for version conflicts and records provisional writes and locks in its Raft log. The primary shard records the decision that tells the other shards to commit or roll back.',
      features: [
        ['Choose storage for a single node', 'Run in memory for a temporary experiment. To retain data across restarts, select a local directory or an object store such as S3 or GCS.'],
        ['Replicate metadata and data separately', 'Meta Raft manages the catalog, shard placement and timestamp windows. Each Data Raft group elects its own leader and persists its log on local replica volumes.'],
        ['Check a transaction after a disconnect', 'Percolator two-phase commit makes cross-shard writes atomic. If the connection drops before confirmation, look up the outcome with the original transaction ID before retrying.'],
      ],
    },
  },
  numpygo: {
    ref: 'docs/arrays.md',
    nodes: [[15, '输入数据', 'Input', 'Go slice'], [12, '数组视图', 'Array view', 'Shape · Strides'], [20, '数值计算', 'Kernels', 'Go · Gonum · SIMD'], [3, '计算结果', 'Output', 'Array · FFT']],
    zh: {
      architecture: 'Go 切片进入统一的多维数组模型。数组用形状、步长和元素类型描述如何访问底层数据。运算先确定广播后的形状和结果类型，再根据内存布局选择连续计算路径或按步长访问的内核。',
      features: [
        ['多个视图共享数据', '切片和反向遍历可以通过调整偏移或步长表达。视图共享底层缓冲区，写入一个视图时，需要考虑其他视图能看到的变化。'],
        ['按维度广播', '例如给矩阵的每一行加上同一个向量，调用方只需提供一份向量。库负责对齐维度，并按类型提升规则确定输出类型。'],
        ['直接在 Go 中计算', '线性代数与傅里叶变换共用数组接口。部分运算使用 Gonum 或特定架构的 SIMD，应用可以在关闭 CGO 的环境中构建。'],
      ],
    },
    en: {
      architecture: 'Go slices enter a shared array model. Shape, strides and element type describe how to read the underlying data. Operations resolve broadcasting and output types before selecting a dense fast path or a kernel that follows strides.',
      features: [
        ['Shared views', 'Offsets and strides can express slices and reversed traversal. Views share the underlying buffer, so writing through one view may affect what another sees.'],
        ['Broadcast across dimensions', 'Add the same vector to every matrix row by supplying it once. The library aligns dimensions and applies type promotion rules to determine the output.'],
        ['Native Go computation', 'Linear algebra and Fourier transforms use the same array interface. Selected operations use Gonum or architecture-specific SIMD. Applications can build with CGO disabled.'],
      ],
    },
  },
  rustprofile: {
    ref: 'README.zh-CN.md',
    nodes: [[17, '定位进程', 'Target', 'PID · Container'], [3, '采样事件', 'Sampling', 'perf · eBPF'], [13, '调用栈还原', 'Unwinding', 'FP · DWARF'], [15, '窗口报告', 'Profiles', 'pprof · JSON']],
    zh: {
      architecture: '采样器先把进程或容器解析为 Linux 上的目标线程。CPU 事件按时间整理，结合进程的内存映射还原调用栈和符号。每个时间窗口结束时，工具分别写出性能数据和采样质量诊断。',
      features: [
        ['区分计算与等待', 'CPU 采样说明线程在哪里执行。可选的 off-CPU 记录补充线程离开处理器的时间，帮助判断延迟是否主要来自等待。'],
        ['根据栈信息选择回溯方式', '自动模式会检验帧指针回溯是否可靠，必要时切换到 DWARF。诊断文件记录回溯失败和降级原因，便于判断火焰图是否完整。'],
        ['保留本地分析材料', '每个窗口都生成压缩的 pprof 和 JSON，也可将结果发送到 OTLP Profiles。堆分析依据分配采样估算，解读时需要同时看丢样信息。'],
      ],
    },
    en: {
      architecture: 'The profiler resolves a process or container to Linux threads. It orders CPU events by time and uses process memory maps to reconstruct stacks and symbols. Each window ends with a profile and separate diagnostics about collection quality.',
      features: [
        ['Separate work from waiting', 'CPU samples show where a thread executes. Optional off-CPU intervals show time away from a processor and help identify latency dominated by waiting.'],
        ['Choose an unwinder', 'Automatic mode checks whether frame pointers yield reliable stacks and can fall back to DWARF. Diagnostics report unwind failures and the reasons for fallback.'],
        ['Keep local evidence', 'Each window produces compressed pprof data and JSON, with optional OTLP Profiles export. Heap figures are estimates from sampled allocations and should be read alongside loss diagnostics.'],
      ],
    },
  },
  rustqueue: {
    ref: 'docs/architecture/share-nothing-v7.md',
    nodes: [[13, '生产者', 'Producer', 'NSQ V2'], [14, '消息代理', 'Broker', 'Topic · PVC'], [11, '通道状态', 'Channel state', 'WAL'], [17, '消费者', 'Consumer', 'FIN · REQ']],
    zh: {
      architecture: '生产者把消息写入某个 Broker 的 Topic，数据留在这个 Broker 独占的持久卷。Channel 分别管理投递和确认进度，消费者通过服务发现找到持有该 Topic 的 Broker，从相应通道取消息。',
      features: [
        ['明确写入确认点', '默认发布请求要等本地消息段完成 fsync 才返回。可选的提前确认模式缩短等待时间，同时扩大进程异常退出时可能丢失数据的窗口。'],
        ['消费者需要处理重复', '完成和重新入队操作记入通道日志。重启时尚未持久化完成确认的消息可能再次投递，适合使用业务键做幂等处理。'],
        ['由 Kubernetes 管理实例', 'Operator 管理 StatefulSet 和保留的卷，Discovery 从 EndpointSlice 获得服务信息。不同 Broker 之间没有消息副本，持久性依赖各自的卷。'],
      ],
    },
    en: {
      architecture: 'A producer publishes to a topic on a specific Broker. Records live on that Broker’s own persistent volume. Channels track deliveries and acknowledgements separately. Consumers discover the Brokers that own the topic and read from their channels.',
      features: [
        ['An explicit acknowledgement point', 'By default a publish waits for the local segment to complete fsync. Optional early acknowledgements shorten the wait while increasing exposure to data loss during a crash.'],
        ['Expect redelivery', 'The channel log records completion and requeue operations. A message without a durable completion acknowledgement may return after restart. A business key can make processing idempotent.'],
        ['Kubernetes manages instances', 'The Operator manages the StatefulSet and retained volumes. Discovery reads EndpointSlices. Brokers do not replicate messages to each other, so durability depends on each volume.'],
      ],
    },
  },
  onlineexcel: {
    ref: 'docs/sdk.md',
    nodes: [[13, '用户编辑', 'Edit', 'Browser'], [15, '工作簿', 'Workbook', 'Worker'], [12, '增量重算', 'Recalculate', 'Formula engine'], [16, '显示结果', 'Viewport', 'Canvas']],
    zh: {
      architecture: '编辑器把单元格变更提交给工作簿运行时。浏览器 Worker 可以持有工作簿状态，公式引擎重新计算受影响的内容，主线程再根据当前视口缓存用 Canvas 绘制表格。文件读写与界面渲染共用工作簿模型。',
      features: [
        ['把一组编辑作为一次操作', '批量粘贴和区域修改可以放入原子事务。有限的变更历史支持撤销与重做，用户可以整体回退一组相关修改。'],
        ['在浏览器内处理文件', '用 fflate 和 saxes 处理 XLSX 的压缩包和 XML。暂不支持的公式会保留原文，兼容性诊断帮助定位可能影响结果的单元格。'],
        ['嵌入已有应用', '宿主可通过异步 API、变更事件和自定义函数接入业务逻辑。Shadow DOM 隔离编辑器样式，同一页面也可挂载多个独立实例。'],
      ],
    },
    en: {
      architecture: 'Edits go to the workbook runtime. A browser Worker can own workbook state while the formula engine recalculates affected values. The main thread draws the visible grid on Canvas using a viewport cache. File conversion and rendering share the same workbook model.',
      features: [
        ['Group edits into one action', 'Paste and range changes can run as an atomic transaction. A bounded change history lets the user undo or redo a related set of changes together.'],
        ['Process files locally', 'fflate and saxes handle ZIP and XML in XLSX files. Unsupported formulas retain their text, and compatibility diagnostics identify cells that need review.'],
        ['Embed in an existing application', 'The host can use asynchronous APIs, change events and custom functions. Shadow DOM isolates editor styles and multiple independent instances can share a page.'],
      ],
    },
  },
  slidekit: {
    ref: ['docs/guide.zh-CN.md', 'docs/guide.md'],
    nodes: [[15, '文稿输入', 'Source deck', 'PPTX · JSON'], [12, '文档模型', 'Document', 'Slides · Elements'], [16, '交互编辑', 'Editor', 'DOM · SVG'], [13, '导出', 'Export', 'PPTX · JSON']],
    zh: {
      architecture: 'SlideKit 将幻灯片、图形、文本和位置保存为文档对象。编辑器在宿主页面的容器中用 DOM 和 SVG 展示这些对象，手势和属性面板更新同一份文档。导出时再将文档转换为 JSON 或 PowerPoint 文件。',
      features: [
        ['保留对象的可编辑性', '支持的文字、图形和箭头可导出为 PowerPoint 原生对象。接收者可以继续修改具体元素，无需重新绘制整页。'],
        ['区分文件导入方式', '导入 PPTX 时会提示可能影响还原度的内容。PDF 则以整页图像插入，适合保留版面，页内文字不会自动变为可编辑文本框。'],
        ['独立于前端框架', '工具栏、缩略图、画布和属性面板由编辑器管理。应用可加载 ESM 或独立脚本，用含嵌入图片的 JSON 保存可移植文稿。'],
      ],
    },
    en: {
      architecture: 'A document object stores slides, shapes, text and positions. The editor displays these objects with DOM and SVG inside a host container. Gestures and the inspector update the same document, which can be serialized to JSON or converted into PowerPoint.',
      features: [
        ['Keep objects editable', 'Supported text, shapes and arrows export as native PowerPoint objects. A recipient can continue editing individual elements directly in the deck.'],
        ['Understand import fidelity', 'PPTX import reports potential fidelity issues. PDF pages are inserted as images to preserve layout, so their text does not become editable text boxes.'],
        ['Framework-independent embedding', 'SlideKit manages the toolbar, thumbnails, canvas and inspector. Applications can load ESM or a standalone script and save portable JSON with embedded images.'],
      ],
    },
  },
  retcd: {
    ref: 'README_zh.md',
    nodes: [[13, '客户端', 'Client', 'etcd v3 · gRPC'], [8, '集群共识', 'Consensus', 'OpenRaft'], [14, '持久日志', 'Durable log', 'Segmented WAL'], [11, '多版本状态', 'MVCC state', 'redb']],
    zh: {
      architecture: '在集群写入路径上，gRPC 服务接收 etcd 请求，OpenRaft 负责复制和提交日志。分段预写日志保存可恢复的变更，已提交的操作应用到多版本状态，redb 通过后台检查点保存物化结果。',
      features: [
        ['监听变化与服务注册', '客户端可通过 Watch 持续接收指定键的变更。给服务地址绑定租约并定期续租，租约到期后，相应注册信息会随之移除。'],
        ['日志与状态分工', '日志使用带校验的分段记录，恢复时可识别未完整写入的尾部。后台检查点让状态持久化和前台追加日志按不同节奏进行。'],
        ['从副本读取', '跟随节点可以通过 ReadIndex 确认读取所需的进度，再使用本地索引执行线性一致读。多个并发请求可以合并等待同一道屏障。'],
      ],
    },
    en: {
      architecture: 'On the cluster write path, the gRPC service receives etcd requests and OpenRaft coordinates replication and commit. A segmented write-ahead log keeps changes recoverable. Committed operations update multiversion state, which redb materializes through background checkpoints.',
      features: [
        ['Watch and register services', 'Watch streams changes to selected keys. A service address can be attached to a renewable lease so its registration disappears when the lease expires.'],
        ['Log and state have different jobs', 'Checksummed records make an incomplete log tail detectable during recovery. Background checkpoints allow state persistence to proceed separately from foreground appends.'],
        ['Read from a follower', 'A follower can establish a ReadIndex barrier and use its local index for a linearizable read once caught up. Concurrent readers can share a barrier.'],
      ],
    },
  },
  idkv: {
    ref: 'docs/identity.md',
    nodes: [[13, '读取请求', 'Lookup', 'Rust · HTTP'], [8, '租户定位', 'Tenant', 'Tenant ID'], [18, '索引与版本', 'Index lookup', 'LSM · MVCC'], [15, '有序结果', 'Results', 'JSON']],
    zh: {
      architecture: '嵌入式接口和 HTTP 服务共用存储引擎。请求先定位租户，再在指定的读取版本上查询文档或身份索引。写入走租户自己的预写日志和 LSM 存储，后台合并有序数据文件。',
      features: [
        ['按事件时间还原身份', '同一台设备可能先后分配给不同的人。查询可以指定事件发生时间和当时可知的版本，既能查看修正后的归属，也能重现修正前的判断。'],
        ['批量补充事件字段', '预先定义查询和组合索引后，可以一次提交一组标识，按输入顺序取得结果，再和原始事件逐行对应。'],
        ['隔离不同租户的状态', '每个租户拥有单独的目录、锁、日志、序号、索引和缓存。全局内存与 I/O 预算约束共享资源的使用量。'],
      ],
    },
    en: {
      architecture: 'The embedded API and HTTP server share a storage engine. Each request selects a tenant and reads documents or identity indexes at a chosen version. Writes use that tenant’s log and LSM storage. Background compaction merges sorted files.',
      features: [
        ['Resolve identity at event time', 'A device can change owners. Specify both the event time and the knowledge version to see a corrected assignment or reproduce the answer known before a correction.'],
        ['Enrich events in batches', 'Define lookups and compound indexes, submit a list of identifiers and receive results in input order. The caller can join each result back to its original event.'],
        ['Isolate tenant state', 'Each tenant owns its directory, lock, log, sequence, indexes and cache. Global memory and I/O budgets limit use of shared resources.'],
      ],
    },
  },
  supek8smcp: {
    ref: ['docs/deployment.zh-CN.md', 'docs/deployment.md'],
    nodes: [[4, '智能体', 'Agent', 'MCP client'], [8, '集群入口', 'MCP server', 'HTTPS'], [20, '身份核验', 'Identity check', 'TokenReview'], [19, '资源操作', 'Resource access', 'Kubernetes API']],
    zh: {
      architecture: 'Operator 监听命名空间中的 KubernetesMCPServer 资源，为每个实例创建 MCP 服务、ClusterIP 和证书。服务收到调用后先验证客户端的 Kubernetes 令牌，再使用同一个令牌请求集群 API。',
      features: [
        ['沿用调用者权限', '集群按调用者身份应用原有 RBAC 规则。不同成员即使连接同一 MCP 服务，能查询的命名空间和资源仍可能不同。'],
        ['按需加载资源描述', '客户端先搜索可用能力，拿到资源句柄后再读取详细定义。OpenAPI 缓存按已核验的身份和令牌摘要隔离，减少重复发现开销。'],
        ['写入分为计划与提交', 'SafeWrite 模式要求先生成有效期两分钟的一次性计划。提交前重新检查权限，避免授权发生变化后仍按旧判断执行。'],
      ],
    },
    en: {
      architecture: 'The Operator watches namespaced KubernetesMCPServer resources and creates an MCP server, ClusterIP service and TLS material for each instance. The server validates the client’s Kubernetes token and uses that same token for cluster API requests.',
      features: [
        ['Preserve the caller’s permissions', 'The cluster applies its existing RBAC rules to the caller. Two people using the same endpoint can have different access to namespaces and resources.'],
        ['Load resource details on demand', 'Search for a capability first, then use its handle to inspect the resource. The OpenAPI cache is separated by reviewed identity and token hash to reduce repeated discovery.'],
        ['Plan before committing', 'SafeWrite requires a single-use plan valid for two minutes. The server checks permissions again at commit time to account for changes since planning.'],
      ],
    },
  },
  microsystem: {
    ref: 'docs/architecture.md',
    nodes: [[20, '虚拟硬件', 'Platform', 'QEMU'], [26, '微内核', 'Microkernel', 'MMU · IPC'], [17, '用户态服务', 'Services', 'MFS1 · netd'], [13, '交互环境', 'Applications', 'Shell · GUI']],
    zh: {
      architecture: '系统在 QEMU 提供的硬件上启动。微内核建立地址空间，管理调度、中断和进程间通信，随后由 init 加载用户态服务。桌面和串口终端通过这些服务访问同一套文件、网络和数据库功能。',
      features: [
        ['三种架构共享服务模型', 'AArch64、RV64GC 和 x86_64 分别处理引导、页表和中断控制器差异，再启动共同的用户态服务。验证范围主要是文档列出的虚拟硬件。'],
        ['显式授予访问能力', '内核可以派生和撤销能力。应用通过受控的进程间通信请求文件与网络服务，Mica 脚本运行时也按能力约束可用操作。'],
        ['观察服务如何恢复', '数据库服务将带校验的快照保存在 MFS1 上。存储服务重启后，依赖它的服务按顺序恢复，便于研究局部故障如何影响整个系统。'],
      ],
    },
    en: {
      architecture: 'The system boots on hardware presented by QEMU. The microkernel establishes address spaces and manages scheduling, interrupts and IPC. Init loads user-space services. The desktop and serial shell share the same filesystem, networking and database services.',
      features: [
        ['Three architectures, shared services', 'AArch64, RV64GC and x86_64 handle boot, page tables and interrupts differently before starting a common service model. Validation focuses on the documented virtual hardware.'],
        ['Explicit access rights', 'The kernel derives and revokes capabilities. Applications request file and network operations through brokered IPC. The Mica runtime also restricts script operations by capability.'],
        ['Observe recovery', 'The database service persists checksummed snapshots on MFS1. After a storage restart, dependent services recover in order, making the consequences of a local failure observable.'],
      ],
    },
  },
  flowport: {
    ref: ['docs/delivery.md', 'docs/en/flows.md'],
    nodes: [[22, '数据来源', 'Sources', 'Kafka · HTTP'], [14, '本地队列', 'Local queue', 'Worker'], [21, '记录处理', 'Processing', 'Pipeline · Lookup'], [17, '目的地', 'Destinations', 'Output channels']],
    zh: {
      architecture: '按公开交付指南，一条数据流从 Source 开始。Worker 将记录放入本地持久队列，Pipeline 执行解析、字段补充和路由，结果进入各目的地的输出通道。管理端可以查看每个环节的交付状态。',
      features: [
        ['区分接收与送达', '接收确认表示数据已在当前 Worker 持久入队，送达要等目的端返回协议回执。回执丢失时可能发生重复投递。'],
        ['队列满时保留处理进度', '输出区满时保留待处理的输入或窗口，容量恢复后再提交。输入区也满时，HTTP 来源会收到可重试的错误。'],
        ['按入队版本处理积压', '发布新管道后，新入队记录使用新版本。已经排队的批次仍沿用入队时的处理规则，便于解释同一来源在不同时间产生的结果。'],
      ],
    },
    en: {
      architecture: 'The public delivery guide describes a flow that starts at a Source. A Worker persists incoming records locally. The Pipeline parses, enriches and routes them into destination-specific output channels. Operators can inspect delivery status at each stage.',
      features: [
        ['Distinguish intake from delivery', 'Intake confirms durable admission on the current Worker. Delivery requires a protocol receipt from the destination. A lost receipt can lead to duplicate delivery.'],
        ['Preserve pending work under pressure', 'A full output area keeps the pending input or window until capacity returns. When the input area also fills, HTTP sources receive a retryable error.'],
        ['Keep the original pipeline version', 'New arrivals use the newly published pipeline. Queued batches retain the rules that applied at admission, explaining why the same source may yield different results over time.'],
      ],
    },
  },
  dataproxy: {
    ref: 'README.zh-CN.md',
    nodes: [[13, '应用请求', 'Application', 'HTTP · SQL'], [8, '中心网关', 'Gateway', 'dataproxy-hub'], [22, '租户连接器', 'Connector', 'dataproxy-agent'], [11, '内网服务', 'Private service', 'Database · API']],
    zh: {
      architecture: '租户内网的 Agent 主动向中心 Hub 建立加密连接。业务请求沿相反方向进入这条现有隧道，由 Hub 路由到对应租户，再由 Agent 连接内网服务。数据库和 HTTP 服务都可以保留原来的内网地址。',
      features: [
        ['适应不同网络出口', '可以使用 QUIC、WSS 或 TLS。自动模式优先尝试 QUIC，在 UDP 受限时尝试 WSS，配置企业正向代理后可直接使用 WSS。'],
        ['在租户侧处理凭据', '支持的数据库协议可以由本地 Agent 完成认证信息代填。中心侧负责转发请求，目标服务凭据由租户保管。'],
        ['按协议执行访问策略', '连接器能够按协议限制只读操作，并结合访问时间窗与事由记录审计信息。原始 TCP 转发与具备语义检查的数据库通道需要分别配置。'],
      ],
    },
    en: {
      architecture: 'The tenant Agent opens an encrypted outbound connection to the central Hub. Application requests travel in the other direction over that tunnel. The Hub selects the tenant and the Agent connects to the private database or HTTP service at its existing address.',
      features: [
        ['Adapt to the network', 'Choose QUIC, WSS or TLS. Automatic transport tries QUIC first and can use WSS when UDP is restricted. A configured enterprise forward proxy selects WSS directly.'],
        ['Keep credentials with the tenant', 'For supported database protocols the local Agent supplies authentication details. The Hub routes requests while the tenant retains the target service credentials.'],
        ['Apply protocol-specific policy', 'The connector can enforce read-only operations, access windows and purpose-based auditing. Configure raw TCP separately from database channels that inspect protocol semantics.'],
      ],
    },
  },
  morrowsql: {
    ref: ['docs/kubernetes.zh-CN.md', 'docs/kubernetes.md'],
    nodes: [[13, '应用连接', 'Application', 'MySQL client'], [8, '连接路由', 'Routing', 'MySQL Router'], [17, '数据库成员', 'Members', 'InnoDB Cluster'], [11, '独立数据卷', 'Member storage', 'RWO · PVC']],
    zh: {
      architecture: 'Kubernetes 部署方案复用上游 MySQL Operator 管理 InnoDB Cluster。应用通过 MySQL Router 连接数据库，三个成员分别持有独立的持久卷。单机安装则直接初始化一个全新的 MySQL 实例。',
      features: [
        ['保留上游数据库内核', '发行版基于 MySQL Community 8.4 构建，保留服务器内核。版本注释标识 MorrowSQL，仓库负责锁定上游输入、打包并记录验证过程。'],
        ['把实例分散到不同节点', 'Helm 方案将三个数据库成员分布在不同工作节点，两个 Router 也分开部署。中断预算约束计划维护期间可以同时停用的成员数量。'],
        ['明确恢复范围', '文档覆盖全新初始化和同一发行版本的恢复。跨发行版迁移、版本升级和跨版本恢复都在当前支持范围之外。'],
      ],
    },
    en: {
      architecture: 'The Kubernetes deployment uses the upstream MySQL Operator to manage an InnoDB Cluster. Applications connect through MySQL Router. Each of the three members has its own persistent volume. A standalone installation initializes one fresh MySQL instance.',
      features: [
        ['Preserve the upstream engine', 'The distribution builds MySQL Community 8.4 with its server kernel unchanged. The version comment identifies MorrowSQL. The repository pins inputs, packages artifacts and documents validation.'],
        ['Spread instances across nodes', 'The Helm configuration places database members on three separate workers and spreads two Routers across nodes. A disruption budget limits planned member downtime.'],
        ['A defined recovery scope', 'The documented procedures cover fresh initialization and same-release recovery. Cross-distribution migration, upgrades and cross-version recovery are outside the current support scope.'],
      ],
    },
  },
  rutomq: {
    ref: 'docs/architecture.md',
    nodes: [[13, '消息生产者', 'Producer', 'Kafka API'], [24, '批量合并', 'Agent batcher', 'Rust'], [11, '写入消息', 'Store records', 'S3 · OpenDAL'], [6, '提交偏移量', 'Commit offsets', 'PostgreSQL']],
    zh: {
      architecture: '写入时，Agent 校验 Kafka 请求，将多个分区的记录合并成不可变对象并上传。随后 PostgreSQL 事务为各分区分配连续偏移量，提交偏移量与对象区间的映射。两步完成后，消费者才能按偏移量读到这些消息。',
      features: [
        ['计算节点无需持有分区', '任一 Agent 都能接收主题、分区或消费组请求。持久记录和协调状态都在外部存储，替换 Agent 时无需迁移本地日志。'],
        ['按范围读取消息', 'Fetch 先把请求的偏移量解析为对象区间，随后通过 OpenDAL 只读取相应字节范围。Agent 用有容量上限的本地缓存复用近期读取。'],
        ['处理未发布的对象', '对象上传成功但元数据事务失败时，消费者看不到这批记录，后续由垃圾回收清理孤立对象。协议覆盖范围以公开预览的兼容矩阵为准。'],
      ],
    },
    en: {
      architecture: 'An Agent validates the Kafka request and batches records from multiple partitions into an immutable object. After upload, a PostgreSQL transaction assigns contiguous offsets per partition and commits their mapping to object spans. Consumers can then fetch those records by offset.',
      features: [
        ['Agents can serve any partition', 'Any Agent can handle a topic, partition or consumer group. Records and coordination state live in external stores, so replacing an Agent requires no local log migration.'],
        ['Read byte ranges', 'Fetch translates offsets into spans, then reads the corresponding byte ranges through OpenDAL. A bounded local cache lets the Agent reuse recent reads.'],
        ['Collect unpublished objects', 'If upload succeeds but the metadata transaction fails, Fetch cannot see those records. Garbage collection later removes the orphan object. The preview compatibility matrix describes the supported protocol surface.'],
      ],
    },
  },
  newerdb: {
    ref: 'docs/architecture.md',
    nodes: [[13, 'SQL 请求', 'SQL request', 'TCP · TLS'], [25, '活动写节点', 'Active writer', 'Lease · Epoch'], [14, '上传日志', 'Upload log', 'S3 · WAL'], [11, '发布新版本', 'Publish head', 'ETag · CAS']],
    zh: {
      architecture: '一个活动节点持有写租约。事务提交时，引擎先把完整日志批次上传为不可变对象，再按 ETag 条件更新数据库头记录，发布新的序号和日志指针。只有头记录更新成功，客户端才会收到持久提交确认。',
      features: [
        ['用租约代次隔离旧写节点', '接管者获得更高的代次，并更新系统目录和各数据库的头记录。旧节点即使恢复运行，也无法用过期的代次和 ETag 发布新状态。'],
        ['区分上传与提交', '未被头记录引用的日志不会变成已提交数据。反过来，如果头记录更新成功但响应丢失，恢复后仍然能看到这笔提交。'],
        ['从对象存储重建计算节点', '清单、快照、SST 文件和日志保存在对象存储，本地只保留缓存和临时状态。替换服务器时可以从持久对象恢复，当前仍处于工程预览阶段。'],
      ],
    },
    en: {
      architecture: 'One active node holds a write lease. To commit a transaction, the engine uploads an immutable log batch and conditionally updates the database head using its ETag. The new sequence and log pointer become authoritative when that update succeeds. Only then is the commit acknowledged.',
      features: [
        ['Fence a previous writer', 'A new holder takes a higher epoch and updates the catalog and database heads. A former writer that resumes with an old epoch and ETag cannot publish new state.'],
        ['Distinguish upload from commit', 'An unreferenced log remains unpublished. Conversely, a successful head update survives recovery even when the client never receives the acknowledgement.'],
        ['Rebuild compute from object storage', 'Manifests, snapshots, SST files and logs remain in object storage. Local caches and temporary state can be discarded when replacing the server. The project is still an engineering preview.'],
      ],
    },
  },
}
