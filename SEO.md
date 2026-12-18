# 搜索收录与部署说明（SEO）

> 主域名：`https://inksime.jr-l.com/`
> 这份文档说明站点里与搜索引擎、分享卡片、GitHub Pages 部署有关的文件，以及为什么这样取舍。

## 1. 站点结构：两张可收录页面（首页 + 独立游客页）

INKSiME 主体是**单页应用 + hash 路由**，但**游客演示页 `/guest/` 是真实路径页面**：

- 真实 URL 两张：`/`（首页 `index.html`，登录 / 连接门）与 `/guest/`（`guest/index.html`，直接进入游客演示模式）。其余视图仍在 `#/notes`、`#/todos` 这样的 `#` 片段里。
- 浏览器不会把 `#` 后面的内容发给服务器；搜索引擎也**不会**把 `#/notes` 当成独立页面。所以不再为这些视图各写一条 sitemap；游客页是唯一额外可收录的路由。
- `/guest/` 从 `index.html` 生成（`node build-guest.mjs`）：同样的应用脚本 + 专属 `title/description/canonical`、`WebPage` JSON-LD、`<noscript>` 简介，静态资源用站点绝对路径（`/assets/…`），所以放在子目录也能跑；`app.js` 检测到路径是 `/guest/` 就自动 `startGuest()`，从首页点「游客模式」也会用 `replaceState` 把地址栏切到 `/guest/`（不刷新、保留查询参数与 `#` hash）。
- 也正因为其余路由是 hash，GitHub Pages 不需要「把任意路径重写到 index.html」的 SPA fallback；除了 `/guest/` 目录与根路径 `/`，其他未知路径交给 `404.html` 引导回首页。

## 2. 站点文件（都在 `inksime/` 根目录）

| 文件 | 作用 |
| --- | --- |
| `robots.txt` | 允许抓取首页与静态资源；禁止抓取 `inksime-standalone.html`、`_bf.html`、`404.html`；声明 sitemap 地址 |
| `sitemap.xml` | 列 `https://inksime.jr-l.com/` 与 `https://inksime.jr-l.com/guest/` 两条，带 `lastmod` |
| `guest/index.html` | 独立游客演示页（`/guest/`）：游客模式直入、独立 SEO meta / canonical / JSON-LD；由 `build-guest.mjs` 从 `index.html` 生成 |
| `404.html` | GitHub Pages 对未知路径返回的页面：`noindex` + 立刻跳回 `/` |
| `CNAME` | GitHub Pages 自定义域名：`inksime.jr-l.com` |
| `.nojekyll` | 关掉 GitHub Pages 的 Jekyll 处理，避免下划线开头的文件被忽略、也避免构建步骤 |
| `index.html` `<head>` | 默认英文静态 HTML：`lang="en"` + `class="lang-en"`、英文 `title`/`description`、`robots: index,follow`、`canonical`、Open Graph / Twitter Card（`og:locale=en_US`，附 `zh_CN`）、`author`、`rel="author"` / `rel="me"`、JSON-LD（`WebSite` + `SoftwareApplication` + `Person`，`sameAs` 指向 GitHub） |
| `inksime-standalone.html` | 离线单文件副本：构建时把 `robots` 改成 `noindex,nofollow`，避免和正式页重复收录 |

### robots.txt 为什么允许静态资源、只挡那三个文件

Google 渲染单页应用时要抓取 `assets/js/*.js`、`assets/css/app.css`、图片等，**不能 Disallow `/assets/`**，否则 Googlebot 只能看到启动画面、索引不到内容。真正不该收录的是：

- `inksime-standalone.html`：同一个应用的离线版，内容重复，且体积 2.5 MB；
- `_bf.html`：开发期的 CSS 3D 小测试页，不是产品内容；
- `404.html`：错误页，`noindex` 已写明，也用 robots 挡一层。

### sitemap 为什么只有两条 URL

hash 片段不是 URL 的一部分（至少不发给服务器），搜索引擎也不会按片段拆分索引，所以 sitemap 只列两张真实页面：首页 `/` 与游客页 `/guest/`。`lastmod` 在每次正式发布时顺手改成当天即可（不需要每天改）。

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

1. 在 Google Search Console / Bing Webmaster Tools 添加 `https://inksime.jr-l.com/`，验证域名所有权，提交 `https://inksime.jr-l.com/sitemap.xml`；对 `/` 与 `/guest/` 各点一次「网址检查 → 请求编入索引」。
2. 检查旧域名 `inksime.zone.id`（以及保留中的 `inksime.cc.cd`）是否都 301 到主域名；若某条不跳转，搜索引擎会把两边当成两个站点。
3. 用 `site:inksime.jr-l.com` 看收录是否只有首页；若出现 `inksime-standalone.html`，确认部署的是新版 `robots.txt` 与单文件版 `noindex`。
4. 每次大改动发布后，在 Search Console 用「网址检查 → 请求编入索引」重新抓一次首页即可。

## 5. 明确没做的事（以及为什么）

- 没有给每个模块生成静态落地页 / 预渲染 HTML：会增加构建复杂度和维护成本，而这个产品的主页就是登录门，内容天然私密，没有可公开预渲染的列表页。
- ~~没有加结构化数据（JSON-LD 内联脚本）~~ → **2026-12-17 已加**：首页 `<head>` 内是唯一的 JSON-LD 块（`WebSite` / `SoftwareApplication` / `Person`），用内容 SHA-256 哈希加进 CSP 的 `script-src`（仍无 `unsafe-inline`），既让浏览器不报 CSP 错误，也让搜索引擎读到站点与 GitHub 的实体关系。
- 没有把 `#/xxx` 改成 History API 路由：那需要服务端或 GitHub Pages 404 重写配合，且现有分享链接、离线单文件、测试都依赖 hash；为了 SEO 没有内容页可收，不值得动。


## 6. 让「搜 INKSiME」同时出现本站和 GitHub（2026-12-17）

搜索引擎把「INKSiME」当成一个产品/品牌实体来找时，结果里出现哪些页面，取决于**哪几个 URL 被收录、并且被判断为同一个实体**。GitHub 仓库页（`github.com/Michael-Jinrong-Luo/INKSiME`）和站点首页（`https://inksime.jr-l.com/`）分属两个域名，无法用 canonical 合并，只能互相「指认」：

### 6.1 已经写进站点的部分
- **实体结构化数据（JSON-LD）**：`index.html` `<head>` 里声明 `WebSite`、`SoftwareApplication` 与 `Person`，其中 `author` / `publisher` 指到 Michael J. Luo，`sameAs` 列出 GitHub 主页、INKSiME 仓库、INKSiME-Plugins 仓库；`SoftwareApplication.codeRepository` 也指向 INKSiME 仓库。CSP 用这个块的 SHA-256 哈希放行（不是 `unsafe-inline`）。
- **可见的站内链接**：连接 / 登录 / 注册三屏左下角有「INKSiME on GitHub ↗」，三屏底部链接区各有「GitHub ↗」；「使用说明」面板新增「源码与作者」一节，指向作者主页、源码仓库和扩展仓库。链接带 `rel="me" noopener"`，`data-no-i18n` 保证中英文界面锚文字一致。
- **头部身份声明**：`<meta name="author" content="Michael J. Luo">`、`<link rel="author">`、`<link rel="me">` 都指向 GitHub 主页。
- **无 JS 兜底**：`<noscript>` 里放了一段产品简介和上述三个 GitHub 链接，不执行 JS 的爬虫也能读到品牌与 GitHub 的关联。

### 6.2 必须在 GitHub 上做的部分（网页设置，不是仓库文件）
1. **仓库 About**（右侧齿轮）：
   - Description 同时写英文品牌名和中文定位，例如：`INKSiME — 端到端加密的私人记录馆 / An end-to-end encrypted private journal (notes, tasks, journal, habits, ledger, shelf, boards).`
   - Website 保持 `https://inksime.jr-l.com/`（已设置）。
   - Topics 加上：`inksime`、`e2ee`、`encrypted-notes`、`private-journal`、`local-first`、`pwa`、`vanilla-js`、`github-pages`。
2. **个人主页**（github.com/Michael-Jinrong-Luo）：
   - Bio 或 profile README 里写明 `INKSiME · inksime.jr-l.com`，页面顶部链接到站点；把 INKSiME 仓库 **Pin** 在主页。
   - 个人主页的 Website 可保留 `https://jr-l.com`，但让 INKSiME 在 README / Bio 中出现一次，有助于 Google 把「INKSiME 作者」识别为这个账号。
3. **README**：仓库首页 README 顶部已写明线上地址、仓库地址与作者（本仓库已改好，记得把这次改动推上去）；GitHub 会用它做页面摘要。
4. **扩展仓库** `INKSiME-Plugins` 的 About 里也写上 `INKSiME` 和主站地址，两个仓库互相链接。

### 6.3 提交与验证（做完代码 / 仓库设置之后）
1. 先部署新版 `inksime/index.html`（含 JSON-LD、可见链接、`noscript`），确认 `view-source:https://inksime.jr-l.com/` 能看到 `application/ld+json` 和 GitHub 链接。
2. **Google Search Console**：对 `https://inksime.jr-l.com/` 用「网址检查 → 请求编入索引」；用「链接」报告确认 Google 已发现 `github.com/Michael-Jinrong-Luo/INKSiME`。`github.com` 不是你的已验证资源，无法在 GSC 里直接提交，但它被 GitHub 自身收录、又被本站链接后，会作为独立结果出现。
3. **Bing Webmaster Tools**：提交 sitemap，并用 URL Inspection 检查首页与 GitHub 仓库 URL；Bing 对 GitHub 仓库页收录通常较快。
4. 可选但有效：在 GitHub 仓库加一个小徽章 / 在 README 的第一句话里同时出现 `INKSiME` 与 `inksime.jr-l.com`；在社交或论坛分享时直接贴 GitHub 仓库链接和站点链接，外部反向链接会加速两个 URL 同时出现在品牌词结果里。
5. 搜索验证：过几天搜 `INKSiME`（以及 `INKSiME journal`、`INKSiME GitHub`），观察结果中是否同时出现 `inksime.jr-l.com` 和 `github.com/Michael-Jinrong-Luo/INKSiME`。搜索引擎收录需要时间，且结果不是站点能完全控制的；以上做的是把能给的信号做到最明确。


## 7. 游客页 `/guest/` 与 Bing 收录（2026-12-18）

- **为什么游客页要去掉 `#`**：只有真实路径（`/guest/`）能进 sitemap、能被 Google / Bing 当成独立页面收录；`#/guest` 这种片段不会发给服务器。首页登录门的「游客模式 · 随便看看」与帮助面板的「游客模式试试」都是真 `<a href="/guest/">` 链接，中键 / Ctrl+点击可新标签打开；点击后 `history.replaceState` 把地址栏换成 `/guest/?…`（不刷新、不丢状态）。
- **页面隔离**：`/guest/` 在 `boot()` 里优先于「读取本地配置 / 恢复会话 / 登录门」判断，直接 `startGuest()`；即使本机有真实记录馆，游客页也只跑内存示例数据，不碰 IndexedDB 会话与密钥。退出游客时从 `/guest/` 用 `location.href` 回首页，避免 reload 又落回游客页。
- **资源路径**：游客页在子目录，HTML 里资源改绝对路径（`/assets/...`、`/manifest.webmanifest`、`/favicon.ico`）；`utils.js` 导出 `ASSET_BASE`（http(s) 下为站点根、`file://` 下为 `./`），录音请求、图标、Service Worker 注册都用它；`replaceState` 前把 `<link rel=icon>/manifest` 的 href 钉成绝对地址，避免浏览器去请求 `/guest/favicon.ico`；Service Worker 缓存 `./guest/` 并在 `guest` 导航离线时优先用游客页回退。
- **Bing URL Inspection 报错排查**（2026-12-18）：实测 `https://inksime.jr-l.com/` 对 `bingbot` User-Agent 返回 200（`Content-Type: text/html`、`server: cloudflare`），`robots.txt` 返回 200 且允许 `/` 与 `/guest/`，页面 meta 为 `index,follow`，`x-robots-tag` 无。DNS 解析到 Cloudflare Anycast IP（172.67.192.186 / 104.21.x.x），响应同时带 `server: cloudflare` + `cf-ray` 与 GitHub Pages 源站头（`x-github-request-id`、`via: 1.1 varnish`、`x-served-by`），说明域名在 Cloudflare 开了**橙色云代理**，再回源到 GitHub Pages。Bing 的「Live URL Tested page」能拿到 200 但 URL Inspection 报 `Error encountered while inspecting Live URL` 时，优先排查：
  1. 在 Cloudflare DNS 把 `inksime` 的 CNAME 改成 **DNS only（灰云）** 让流量直达 GitHub Pages（GitHub Pages 本身有 Fastly CDN + 证书，双 CDN 容易让 Bing / 验证器出问题，也可能影响 GitHub 自定义域名证书续期）；若必须代理，关闭 Bot Fight Mode / JS Challenge 对已验证 Bingbot 的拦截，并关闭 Rocket Loader、Auto Minify（避免改写 HTML/JS 与 JSON-LD 哈希）。
  2. 在 Bing Webmaster Tools 重新点 Retry / 重新验证站点、提交 sitemap，并对 `/` 与 `/guest/` 用 URL Submission；等几分钟到几小时。
  3. 报错若是瞬时的，Live URL 测试 200 说明站点本身没问题；可隔一会儿再试。
- **robots.txt** 明确写了 `User-agent: Bingbot / Allow: /` 与 `Allow: /guest/`；`sitemap.xml` 两条 URL 都带 `lastmod`。
