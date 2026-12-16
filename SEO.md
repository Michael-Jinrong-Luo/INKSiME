# 搜索收录与部署说明（SEO）

> 主域名：`https://inksime.jr-l.com/`
> 这份文档说明站点里与搜索引擎、分享卡片、GitHub Pages 部署有关的文件，以及为什么这样取舍。

## 1. 站点结构决定了 SEO 只有「一张页面」

INKSiME 是**单页应用 + hash 路由**：

- 唯一的真实 URL 是 `/`（`index.html`）。
- 笔记 / 待办 / 日记 / 剪贴板 / 设置等视图都在 `#/notes`、`#/todos` 这样的 `#` 片段里。
- 浏览器不会把 `#` 后面的内容发给服务器；搜索引擎也**不会**把 `#/notes` 当成独立页面。所以站点只有一张可收录页面，不需要也不应该给这些视图各写一条 sitemap。
- 也正因为是 hash 路由，GitHub Pages 不需要「把任意路径重写到 index.html」的 SPA fallback；只有根路径 `/` 有效，其他路径交给 `404.html` 引导回首页。

## 2. 站点文件（都在 `inksime/` 根目录）

| 文件 | 作用 |
| --- | --- |
| `robots.txt` | 允许抓取首页与静态资源；禁止抓取 `inksime-standalone.html`、`_bf.html`、`404.html`；声明 sitemap 地址 |
| `sitemap.xml` | 只列 `https://inksime.jr-l.com/` 一条，带 `lastmod` |
| `404.html` | GitHub Pages 对未知路径返回的页面：`noindex` + 立刻跳回 `/` |
| `CNAME` | GitHub Pages 自定义域名：`inksime.jr-l.com` |
| `.nojekyll` | 关掉 GitHub Pages 的 Jekyll 处理，避免下划线开头的文件被忽略、也避免构建步骤 |
| `index.html` `<head>` | 默认英文静态 HTML：`lang="en"` + `class="lang-en"`、英文 `title`/`description`、`robots: index,follow`、`canonical`、Open Graph / Twitter Card（`og:locale=en_US`，附 `zh_CN`） |
| `inksime-standalone.html` | 离线单文件副本：构建时把 `robots` 改成 `noindex,nofollow`，避免和正式页重复收录 |

### robots.txt 为什么允许静态资源、只挡那三个文件

Google 渲染单页应用时要抓取 `assets/js/*.js`、`assets/css/app.css`、图片等，**不能 Disallow `/assets/`**，否则 Googlebot 只能看到启动画面、索引不到内容。真正不该收录的是：

- `inksime-standalone.html`：同一个应用的离线版，内容重复，且体积 2.5 MB；
- `_bf.html`：开发期的 CSS 3D 小测试页，不是产品内容；
- `404.html`：错误页，`noindex` 已写明，也用 robots 挡一层。

### sitemap 为什么只有一条 URL

hash 片段不是 URL 的一部分（至少不发给服务器），搜索引擎也不会按片段拆分索引，所以 sitemap 只列主入口。`lastmod` 在每次正式发布时顺手改成当天即可（不需要每天改）。

### canonical / Open Graph / Twitter Card

- `canonical` 指向主域名，配合旧域名（`inksime.zone.id` 做 301、`inksime.cc.cd` 暂时保留）把权重集中到一个地址，避免镜像域名被当成重复内容。
- Open Graph / Twitter Card 决定链接发到聊天软件、社交平台时卡片显示什么标题、简介和图片（用 `icon-512.png`），和搜索收录无关，但影响分享体验。

## 3. 最近的改动会不会影响收录？

- **内联启动脚本外置为 `assets/js/boot.js`、CSP 去掉 `unsafe-inline`**：对收录没有负面影响。Googlebot / Bingbot 正常抓取同源 JS/CSS；CSP 限制的是页面能加载/执行哪些脚本，而所有脚本都来自同源。反而能挡住被注入的内联脚本。不要用 robots 挡 `assets/js/` 就行（我们没有挡）。
- **默认语言是英文（2026-12-16 起）**：因为 Google / Bing 会先收录，静态 `index.html` 本身已是 `lang="en"` + 英文标题/描述/卡片，应用默认 `i18nLang='en'`，不执行 JS 的爬虫拿到的也是英文首屏；文字由 DOM 翻译成英文（来源仍是中文词条）。中文不丢失：连接 / 登录 / 注册页右上角与设置里都有「中文 / English」切换，选择存 `localStorage.inksime.lang`，刷新后保持；中文模式下 `document.title` 与启动页标语也会切回中文。`?lang=zh` 只作为调试 / 测试用的临时覆盖（`localStorage` 里已有选择时以 localStorage 为准），不会被站内链接或 sitemap 引用。
- **单 URL 不能同时索引两种语言**：切换是纯客户端、按访客偏好存在本机，爬虫没有 localStorage，默认只会索引英文版本。如果以后想要中英文各被收录，需要改成路径/子域区分（如 `/zh/`）并加 `hreflang` + 各自 canonical；为这个私人工具没有必要。
- **端到端加密的数据不会被索引到**：正文不在 HTML 里，而在用户自己的 GitHub 私有仓库密文中；登录之后才在浏览器里解密渲染。分享链接也是加密内容放在 `#` 片段里（不会发给服务器），所以既不会被搜索引擎抓取，也不会出现在服务器日志里。这是隐私上的好事，也意味着「内容页 SEO」本来就不存在，能优化的只有首页的标题/简介/卡片。
- **离线 Service Worker**：搜索引擎爬虫通常不执行 Service Worker；`sw.js` 对 HTML 本身也是网络优先，部署新版后爬虫拿到的是新 HTML。

## 4. 发布后要做的一次性动作

1. 在 Google Search Console / Bing Webmaster Tools 添加 `https://inksime.jr-l.com/`，验证域名所有权，提交 `https://inksime.jr-l.com/sitemap.xml`。
2. 检查旧域名 `inksime.zone.id`（以及保留中的 `inksime.cc.cd`）是否都 301 到主域名；若某条不跳转，搜索引擎会把两边当成两个站点。
3. 用 `site:inksime.jr-l.com` 看收录是否只有首页；若出现 `inksime-standalone.html`，确认部署的是新版 `robots.txt` 与单文件版 `noindex`。
4. 每次大改动发布后，在 Search Console 用「网址检查 → 请求编入索引」重新抓一次首页即可。

## 5. 明确没做的事（以及为什么）

- 没有给每个模块生成静态落地页 / 预渲染 HTML：会增加构建复杂度和维护成本，而这个产品的主页就是登录门，内容天然私密，没有可公开预渲染的列表页。
- 没有加结构化数据（JSON-LD 内联脚本）：CSP 是 `script-src 'self'`，内联 JSON-LD 需要额外 hash/外置方案；对一个首页应用收益很小，先不加。
- 没有把 `#/xxx` 改成 History API 路由：那需要服务端或 GitHub Pages 404 重写配合，且现有分享链接、离线单文件、测试都依赖 hash；为了 SEO 没有内容页可收，不值得动。
