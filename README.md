# samstack

[中文](https://samuelsupe.github.io/samstack/?lang=zh) · [English](https://samuelsupe.github.io/samstack/?lang=en) · [浏览示例项目](https://samuelsupe.github.io/samstack/?lang=zh#project/graphlake)

[技术栈](https://samuelsupe.github.io/samstack/stack/?lang=zh) · [Tech stack](https://samuelsupe.github.io/samstack/stack/?lang=en)

[SamuelSupe](https://github.com/SamuelSupe) 的中英文 GitHub 项目集。站点由静态 HTML、CSS、JavaScript 和本地像素画组成，无需构建、服务端接口或 GitHub 令牌。

首页、技术栈、项目详情和「关于」均可切换中文和英文。分享链接中的 `?lang=en` 或 `?lang=zh` 优先于浏览器内保存的偏好。没有指定语言时使用上次手动选择的语言，首次访问默认中文。

「技术栈」用一座可展开的 3D 堆叠图展示六层项目，从上到下依次是应用与工具、服务与网关、计算与分析、采集与传输、数据存储、系统基础。每个项目按主要职责出现一次，层级不代表项目之间的依赖关系。

- 悬停在模型或层标题上可预览该层项目。点击或轻点可固定展开并更新地址栏，方便分享，例如[数据存储层](https://samuelsupe.github.io/samstack/stack/?lang=zh#storage)。再次点击可收起。
- 展开后点击项目图标或名称可阅读详情。已确认官网或官方文档站的项目会额外显示「官网」链接，窄屏下显示为地球图标。点击后会在新标签页打开对应语言的站点。
- 键盘聚焦层标题后，可用上下方向键切换层，按 Enter 或空格固定，按 Tab 访问项目，按 Esc 收起。
- 从详情页点击「返回技术栈」会自动展开对应层并高亮当前项目。启用系统的“减少动态效果”后，层级切换会立即完成。

点击项目卡片或列表中的名称，即可进入独立阅读页。每页包含项目概览、系统架构、主路径示意图、三项技术特点和 GitHub 参考资料。图中聚焦一条典型路径，部署选项、并行分支和适用限制在正文中说明。FlowPorts 依据公开指南展示交付流程。

有独立官网或官方文档站的项目，可通过卡片、列表中的地球图标或详情页的「访问官网」按钮在新标签页打开。官网提供中英文入口时，链接会跟随 samstack 当前语言。GitHub 图标始终指向项目仓库。

在页尾可切换到相邻项目。点击「返回项目集」可回到当前浏览会话中的筛选结果。可直接分享原有的 `#project/<仓库名>` 链接，仓库名保留大小写，例如 [RustFlux 中文页](https://samuelsupe.github.io/samstack/?lang=zh#project/RustFlux) 和 [RustFlux 英文页](https://samuelsupe.github.io/samstack/?lang=en#project/RustFlux)。

## 四季与昼夜

首页、项目详情和技术栈共用同一片像素山湖。春天有花树和飘落的花瓣，夏天白天有蝴蝶、入夜有萤火虫，秋天有金红色树林和落叶，冬天屋顶和松林覆雪，雪花随风飘落。

页面按访客设备的当地月份切换气象季节。北半球的春、夏、秋、冬分别从 3 月、6 月、9 月、12 月的第一天开始，南半球相差半年。页面使用浏览器时区的代表地点估算半球，无需定位权限。跨赤道时区可能有偏差，无法判断时按北半球显示。

首次访问时，昼夜主题和页顶动画跟随访问者设备的当地时间。06:00 起显示白天，18:00 起显示夜晚。页面保持打开时会自动切换，从后台返回时会重新检查时间。

点击右上角的季节图标或下拉箭头，在「季节」一栏选择春季、夏季、秋季或冬季，即可预览对应的风景。预览只在当前标签页会话中保留，刷新和站内跳转不会中断。选择「自动」即可恢复跟随当地季节。新会话默认使用自动模式。

昼夜与季节可独立选择。点击右上角的太阳或月亮可以快速切换并固定昼夜模式，也可以在下拉面板的「昼夜」一栏选择「自动」恢复跟随当地时间。浏览器会长期保留昼夜偏好，包括旧版保存的日夜设置。

动画播放几秒后，山坡、湖面、屋顶或天空会偶尔出现彩蛋。20 种彩蛋按随机顺序轮换，短页头和窄屏会跳过画面容纳不下的场景。

页顶动画的播放和暂停独立于昼夜选择，暂停偏好会保存在本机。系统开启“减少动态效果”时默认静止。滚动离开页顶或隐藏标签页后，场景和彩蛋计时一起暂停。

## 背景音乐

首页、技术栈和项目详情默认开启背景音乐。白天播放 [Ridgeline](./assets/ridgeline.mp3)（96 BPM），夜晚播放 [Moonlake](./assets/moonlake.mp3)（72 BPM）。两首原创电子配乐各 80 秒，独立循环。无论按当地时间自动切换还是手动选择昼夜模式，播放器都会在新曲开始播放后用约 2.5 秒交叉淡入淡出。

如果浏览器限制有声自动播放，页面会在首次点击或按键时重试，也可直接点按页眉右下角的「播放音乐」。播放时按钮显示当前曲名，点击可暂停，旁边的滑块调节音量。手动暂停后，切换昼夜不会重新出声。音乐与动画分开控制。

页面进入后台时暂停音乐，返回时按当前主题和原开关状态恢复。[music.js](./music.js) 通过 `sessionStorage` 在同一标签页内保留两首曲子各自的进度、手动暂停状态和音量。

## 预览与发布

GitHub Pages 从 `main` 分支根目录发布。推送更新后，可在 [Actions](https://github.com/SamuelSupe/samstack/actions) 查看部署状态。`.nojekyll` 让 Pages 直接提供静态文件。

本地直接打开 [index.html](./index.html) 即可浏览。也可以在 OrbStack 的 Ubuntu 中启动静态服务。

```sh
orb -m ubuntu python3 -m http.server 4317 --bind 0.0.0.0
```

部署到静态托管服务时，复制根目录的 `index.html`、所有 `.css` 和 `.js` 文件，以及完整的 `stack/` 和 `assets/` 目录。根目录和子目录都可使用，无需服务器路由重写。

## 收录与维护

数据来自 [公开仓库](https://github.com/SamuelSupe?tab=repositories) 及各项目 README，快照日期为 2026-12-20。除本站仓库外，31 个仓库中有 26 个独立项目按用途归类，首页前六个对应 GitHub 置顶。GraphLake 文档、git-rg 的 Homebrew 和 Scoop 仓库随主项目列出。featbit 是 Fork，sudoman 仅含许可证，两者在「关于」中链接。项目描述概括公开文档中的能力，实际可用版本请查看各仓库发布说明。

- 在 [projects.js](./projects.js) 修改项目顺序、语言、星标、关键词和双语介绍。每种语言的第一段用于卡片，第二段在详情中补充场景或限制。
- 可选字段 `website` 填写已核实的官网或官方文档站网址。双语地址按 `[中文网址, 英文网址]` 填写，共用入口填写一个网址。仅有仓库 README 或软件包索引的项目省略此字段。
- 在 [guides.js](./guides.js) 中按仓库名维护详情正文。`ref` 是仓库主分支上的补充资料路径，有双语资料时按中文、英文顺序填写两个路径。`nodes` 依次记录图标序号、中文名称、英文名称和技术标注。中英文各自维护 `architecture` 和 `features`。详情布局及移动端纵向图见 [project.css](./project.css)。
- 在 [stack/stack.js](./stack/stack.js) 中按仓库名维护项目所在层和双语短说明。[stack/model.js](./stack/model.js) 将各层的三维坐标投影为 SVG，使用与层链接相同的 ID。[stack/stack.css](./stack/stack.css) 控制模型、标注与项目区的联动。
- [site.js](./site.js) 管理分类、项目详情和关联仓库。[preferences.js](./preferences.js) 在显示页面前读取主题和语言，[shell.js](./shell.js) 管理共用的导航控件、官网链接、文案、页脚和「关于」。更新收录范围或数据日期时，同步修改「关于」、页脚与本文档中的说明。
- 输入 `/` 聚焦搜索，多个关键词以空格分隔。输入完整的语言名（例如 `Go`）按主语言匹配。其他词在项目名称、仓库名、分类、技术关键词和中英文说明里检索。
- [assets/sprites.png](./assets/sprites.png) 是 6 列、5 行的像素图集。项目的 `icon` 从左上角的 0 开始，逐行编号，每格 24 × 24 像素。
- [landscape.js](./landscape.js) 读取 `assets/day.png` 和 `assets/night.png`。每张图从上到下有四层，每层 960 × 208 像素，依次为天空与湖水、积云、高云、山林与小屋。
- [seasons.js](./seasons.js) 根据 [IANA 时区表](https://data.iana.org/time-zones/tzdb/zone.tab) 中代表地点的纬度判断季节，生成季节前景。[visitors.js](./visitors.js) 绘制像素角色并按可见区域调度彩蛋。两者都使用现有的画布和动画时钟。
