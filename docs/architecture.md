# Franklin 的工作室与博客

## 页面和构建

根路径 `/` 是可以探索的工作室。`_config.yml` 将文章列表移到 `/blog/`，把 `source/index.html` 和 `source/studio/**` 原样交给 Hexo。文章永久链接、归档、标签、分类、关于页、Atom 和站点地图继续由 Hexo 与 Butterfly 生成。主题使用仓库锁定的子模块版本。

`scripts/studio.js` 在 Hexo 生成阶段调用 esbuild 打包 `studio/main.js`，通过 Hexo 路由输出脚本、Outfit 拉丁字体和字体及 Three.js 的许可。字体、插画、原型截图及脚本均来自本站，浏览工作室不依赖 CDN、后端、模型服务或设备。调整 `studio/` 的模块后需重新运行生成命令。

## 浏览和交互

- `studio/main.js` 用 URL 片段定位作品、索引和个人介绍。标签、场景物件、作品列表与浏览器前进后退使用同一路由。详情采用原生对话框，支持 Esc 和焦点返回。
- `studio/scene.js` 用 Three.js 把桌面模型、镜头和可点击物体放进同一个场景。点击时用光线拾取对象。桌面标签跟随物体的投影，手机竖屏将标签固定在下方。拖动或方向键改变视角，滚轮、双指或加减键缩放，退出详情后可复位。
- `room.js`、`devices.js`、`companions.js` 使用 `shapes.js` 和 `art.js` 构造房间、设备与桌面伙伴。固定部件合并绘制，缓存阴影图，限制渲染像素数，`finish.js` 按场景深度绘制接触阴影。后台页暂停绘制，系统要求减少动态效果时停用常驻动画、视差和镜头过渡。
- `demos.js` 的操作同时更新详情和三维屏幕。Flyn 用公开的[平铺](https://github.com/wufulin/Flyn/blob/main/docs/prototype/Previews/01-Tile.png)、[聚焦](https://github.com/wufulin/Flyn/blob/main/docs/prototype/Previews/03-Focus.png)和[总览](https://github.com/wufulin/Flyn/blob/main/docs/prototype/Previews/04-Overview-12.png)原型图，首次打开时加载。esp32-iphone 的九宫格只模拟输入位置。Karto 只预览打包目标。两者不访问手机、文件或私有接口。
- 广州窗景为生成式插画。两张封面来自工作室自身的渲染。WebGL 2 不可用或上下文丢失时使用封面，保留灯光切换、作品演示和博客入口。禁用 JavaScript 时提供文字和链接。`music.js` 仅在用户主动开启后使用 Web Audio 本地合成音乐。

## 验证与回退

首次检出运行 `git submodule update --init --recursive` 和 `npm ci`。执行 `NODE_ENV=production npm run build` 后运行 `npm test`，检查站内资源、博客路由、订阅和没有 WebGL 的交互。用 `npm run server` 在本地核对全景、昼夜、三个物件的镜头、窄屏布局和关闭后的焦点。

`check.yml` 只对目标为 main 的 PR 执行只读构建与测试。现有 `deploy.yml` 仍由 main 的推送触发。上线后如需整体回退，通过反向提交一起还原首页、索引配置、构建脚本和依赖，再按原流程构建发布，避免两个生成器同时写入根路径。无需迁移文章或用户数据。
