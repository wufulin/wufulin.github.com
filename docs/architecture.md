# Franklin 的工作室与博客

## 页面和构建

根路径 `/` 是可以探索的工作室。`_config.yml` 将文章列表移到 `/blog/`，把 `source/index.html` 和 `source/studio/**` 原样交给 Hexo。博客使用 `themes/nightflight/`，Hexo 继续生成旧文章路径、归档、标签、分类、关于页、Atom、搜索索引与站点地图。保留 Butterfly 子模块和原配置以供回退。

`scripts/studio.js` 在 Hexo 生成阶段调用 esbuild 打包 `studio/main.js`，通过 Hexo 路由输出脚本、Outfit 拉丁字体和字体及 Three.js 的许可。字体、插画、原型截图及脚本均来自本站，浏览工作室不依赖 CDN、后端、模型服务或设备。调整 `studio/` 的模块后需重新运行生成命令。

## 工作室

- `studio/main.js` 用 URL 片段定位作品、索引和个人介绍。标签、场景物件、作品列表与浏览器前进后退使用同一路由。详情采用原生对话框，支持 Esc 和焦点返回。
- 工作室共用 `source/index.html` 一份模板。中文是模板正文，`data-other` 和对应属性保存英文。根页保留中文静态内容，Hexo 用 jsdom 和 `studio/language.cjs` 从同一模板生成英文静态页 `/en/`。两页有独立的标题、摘要、canonical、互链和无脚本入口。工作室与博客通过同一语言的链接互访。
- 分享英文作品用 `/en/#flyn`，中文用 `/?lang=zh#flyn`。显式语言入口优先，其次读取访客在工作室或博客手动选择的 `localStorage` 键 `franklin:language`。首次访问根页时中文浏览器用简体中文，其余用英语。禁用存储时仍可切换，禁用脚本时直接读取该路径的静态语言。
- 语言切换只替换文本和属性并更新当前历史记录，保留其他查询参数、作品片段、场景和演示。跨路径前进、后退可能只触发 `popstate`，因此与 `hashchange` 同步恢复语言和作品。回退双语功能可反向提交本次改动，原有链接和文章无需迁移，旧偏好键将被忽略。
- `studio/scene.js` 用 Three.js 把桌面模型、镜头和可点击物体放进同一个场景。点击时用光线拾取对象。桌面标签跟随物体的投影，手机竖屏将标签固定在下方。拖动或方向键改变视角，滚轮、双指或加减键缩放，退出详情后可复位。
- `room.js`、`devices.js`、`companions.js` 使用 `shapes.js` 和 `art.js` 构造房间、设备与桌面伙伴。固定部件合并绘制，缓存阴影图，限制渲染像素数，`finish.js` 按场景深度绘制接触阴影。后台页暂停绘制，系统要求减少动态效果时停用常驻动画、视差和镜头过渡。
- `demos.js` 的操作同时更新详情和三维屏幕。Flyn 用公开的[平铺](https://github.com/wufulin/Flyn/blob/main/docs/prototype/Previews/01-Tile.png)、[聚焦](https://github.com/wufulin/Flyn/blob/main/docs/prototype/Previews/03-Focus.png)和[总览](https://github.com/wufulin/Flyn/blob/main/docs/prototype/Previews/04-Overview-12.png)原型图，首次打开时加载。esp32-iphone 的九宫格只模拟输入位置。Karto 只预览打包目标。两者不访问手机、文件或私有接口。
- 广州窗景为生成式插画。两张封面来自工作室自身的渲染。WebGL 2 不可用或上下文丢失时使用封面，保留灯光切换、作品演示和博客入口。禁用 JavaScript 时提供文字和链接。`music.js` 仅在用户主动开启后使用 Web Audio 本地合成音乐。

## 夜航手记

### 内容与路由

- 中文 Markdown 是正文的唯一来源。`themes/nightflight/scripts/english.js` 在生成前读取 `translations/en/*.md`。首行一级标题作为英文标题，正文在文章页用作导读，在关于、友链、时间线页用作英文内容。尚无导读的新文章仍可从英文索引访问。旧文的中文署名、来源和图片随正文保留。
- 主题在 Hexo 的索引、归档、分类、标签、文章和页面生成器返回的路由上增加 `/en/` 前缀副本。每个页面提供对应语言的普通链接及 `hreflang` 元数据。博客按当前语言链接工作室和作品，两种语言共享中文 Atom 订阅。英文页面不会写回 Hexo 文章集合，计数与订阅各只出现一次。
- 博客索引和标签页一次输出全部匹配文章，便于本地筛选和星图翻阅。归档和分类保留分页。大小写不同但路径等价的标签（如 `TypeScript` 和 `typescript`）保留旧入口，展示合并后的文章列表。
- `scripts/journal.js` 在语法高亮前统一处理 Mermaid 围栏和旧标签。`lib/diagram.cjs` 为带引号的分组补上唯一编号，使用 beautiful-mermaid 在构建时生成独立 SVG 图片，移除外部字体引用。原文中只有省略号的占位链接只显示原文字样。

### 资源与交互

- 夜航全景、云鲸、观星台和文章封面均为生成式插画，使用站内 WebP。每组封面按两行两列排列。`_config.yml` 的 `covers` 以文章 slug 或页面类型为键，从左到右、从上到下编号，未指定则用第 12 幅纸飞机。`english` 表记录分类和标签的英文名。
- 英文标题用本地 Caveat 字体，中文题字用 Google Fonts 的 Ma Shan Zheng 四字子集。许可与字体随站点一起生成。正文使用系统字体，博客复用工作室的图标与 Outfit 字体。
- `journal.js` 负责日夜、星图、布局、收藏和搜索。星图每十篇组成一架纸飞机，指针、触屏按钮和左右方向键都可选文。启动搜索时才加载当前语言的 `content.json`。英文搜索同时包含导读和中文正文，结果以文本节点写入页面。搜索不发往第三方。
- `reader.js` 只在文章页加载。目录跟随章节，窄屏收起。调整字号时保留当前位置。复制内容取自代码行，排除行号。图片及流程图可放大。无脚本时保留原生链接、文章、折叠目录和静态图表。
- 黄昏、封面视图是初始状态。主题、布局、收藏的文章 slug 和字号保存在当前浏览器的 `journal:theme`、`journal:view`、`journal:stars`、`journal:size` 中，语言由网址决定。两种语言共享这些本地偏好。禁用存储时仍可在本页操作。系统要求减少动态效果时关闭星光动画、视差与过渡。

## 验证与回退

首次检出运行 `git submodule update --init --recursive` 和 `npm ci`。执行 `NODE_ENV=production npm run build` 后运行 `npm test`，检查站内资源、双语互链、中文原文、分组图表、搜索、收藏、阅读工具、订阅和没有 WebGL 的交互。用 `npm run server` 在本地核对全景、昼夜、三个物件的镜头、窄屏布局和关闭后的焦点。

`check.yml` 只对目标为 main 的 PR 执行只读构建与测试。现有 `deploy.yml` 仍由 main 的推送触发。如需回退博客，反向提交本次主题、配置、测试、文档和依赖变更，按原流程构建发布。中文文章无需迁移。上线后如需整体回退工作室，通过反向提交一起还原首页、索引配置、构建脚本和依赖，再按原流程构建发布，避免两个生成器同时写入根路径。无需迁移文章或用户数据。
