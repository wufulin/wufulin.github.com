# Franklin爱家个人博客

首页是 Franklin 的 3D 工作室，展示 Flyn、esp32-iphone 和 Karto。博客「夜航手记」使用本站的 Hexo 主题 Night Flight。中文入口在 `/blog/`，英文入口在 `/en/blog/`。中英文页面共享中文正文，文章永久链接保持不变。详见[架构与验证](docs/architecture.md)。

## 技术栈

- **Hexo**: 快速、简洁且高效的静态站点生成器
- **Night Flight** 使用 EJS、原生 JavaScript 和本地插画生成双语博客
- **GitHub Pages**: 免费网站托管服务

## 功能特性

- 黄昏与夜鲸两幅全景、互动星图、封面与列表布局
- 全文搜索、分类、标签、归档与本机收藏
- 英文导读、中文原文、双语时间线、友链和关于页
- 章节目录、阅读进度、字号调整、代码复制、图片放大和静态 Mermaid 图表

## 本地开发

### 安装依赖

```bash
git submodule update --init --recursive
npm ci
```

### 启动本地服务器

```bash
npm run server
```

访问 http://localhost:4000 可切换工作室语言，中文浏览器首次进入时显示简体中文，其他浏览器显示英语。用 [/en/](https://wufulin.github.io/en/) 分享英文版，用 [/?lang=zh](https://wufulin.github.io/?lang=zh) 分享中文版。两种链接都可以加上 `#flyn`、`#esp32-iphone`、`#karto` 或 `#about`。

### 构建静态网站

```bash
npm run build
npm test
```

## 部署

### 本地一键部署

```bash
npm run deploy
```

### GitHub Actions 自动部署

以 main 为目标的 PR 会自动构建并运行测试。推送到 main 分支后，GitHub Actions 会自动构建并部署到 GitHub Pages。

## 写文章

中文原文放在 `source/_posts/`。在 `translations/en/` 新建同名 Markdown 文件，首行写 `# English title`，空一行后写英文导读。文章内容、日期、标签和链接继续来自中文源文件。可在 `themes/nightflight/_config.yml` 的 `covers` 中选择封面，在 `english` 中补充分类及标签译名。修改翻译、主题配置或构建脚本后重新构建。

## 项目结构

```
├── studio/                    # 3D 场景、交互和演示
├── scripts/studio.js          # Hexo 构建入口
├── source/                    # 页面和博客源文件
│   ├── index.html             # 工作室首页
│   ├── studio/                # 样式与静态素材
│   ├── _posts/               # Markdown 文章
│   ├── about/                # 关于我页面
│   ├── links/                # 友情链接页面
│   ├── timeline/             # 时间线页面
│   ├── categories/           # 分类页面
│   └── tags/                 # 标签页面
├── translations/en/          # 文章导读和辅助页的英文内容
├── themes/nightflight/       # 博客模板、构建助手、样式、交互和插画
├── themes/butterfly/         # 保留的旧主题子模块
├── _config.yml               # Hexo 主配置
├── _config.butterfly.yml     # Butterfly 主题配置
├── .github/workflows/        # GitHub Actions 工作流
└── package.json              # 依赖管理
```

## 相关链接

- [Hexo 文档](https://hexo.io/zh-cn/docs/)
- [Butterfly 主题文档](https://butterfly.js.org/)
- [GitHub Pages](https://pages.github.com/)

## 许可证

[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
