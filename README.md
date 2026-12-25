<a id="top"></a>

<p align="center">
  <img src="assets/readme/icon-male.png" width="256" height="256" alt="INKSiME journal icon — a man writing at a desk">
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="assets/readme/icon-female.png" width="256" height="256" alt="INKSiME journal icon — a woman writing at a desk">
</p>

<h1 align="center">INKSiME</h1>

<p align="center"><strong>Write it down. Keep it yours.</strong><br>
A quiet, end-to-end encrypted desk for notes, tasks, journal pages, habits, spending, books and boards.</p>

<p align="center">
  <a href="https://inksime.jr-l.com/"><img src="https://img.shields.io/badge/OPEN_INKSiME-inksime.jr--l.com-a8422a?style=for-the-badge&logo=googlechrome&logoColor=f6f3ec&labelColor=191713" alt="Open INKSiME"></a>
  <a href="#privacy--security"><img src="https://img.shields.io/badge/ENCRYPTION-AES--256--GCM-2c4652?style=for-the-badge&logo=letsencrypt&logoColor=f6f3ec&labelColor=191713" alt="Encryption: AES-256-GCM"></a>
  <a href="#privacy--security"><img src="https://img.shields.io/badge/ARCHITECTURE-NO_SERVER-3f6b52?style=for-the-badge&labelColor=191713" alt="Architecture: no server"></a>
  <a href="https://github.com/Michael-Jinrong-Luo/INKSiME/blob/main/LICENSE"><img src="https://img.shields.io/badge/LICENSE-GPL--3.0-a8422a?style=for-the-badge&logo=gnu&logoColor=f6f3ec&labelColor=191713" alt="License: GPL-3.0"></a>
  <a href="https://github.com/Michael-Jinrong-Luo/INKSiME"><img src="https://img.shields.io/badge/GITHUB-SOURCE-191713?style=for-the-badge&logo=github&logoColor=f6f3ec&labelColor=191713" alt="Source on GitHub"></a>
  <a href="#deploy-your-own"><img src="https://img.shields.io/badge/PLAIN_STATIC-NO_BUILD_STEP-d8c7a6?style=for-the-badge&logo=html5&logoColor=191713&labelColor=191713" alt="Plain static files: no build step"></a>
</p>

<p align="center">
  <a href="#english">English</a> · <a href="#zh">中文</a> · <a href="https://inksime.jr-l.com/">Live app ↗</a> · <a href="https://github.com/Michael-Jinrong-Luo/INKSiME-Plugins">Browser extension ↗</a> · <a href="https://github.com/Michael-Jinrong-Luo">Author ↗</a>
</p>

<p align="center">
  <a href="https://inksime.jr-l.com/"><img src="assets/readme/poster-hero.jpg" width="100%" alt="Hand-drawn INKSiME poster: an open notebook, a fountain pen, washi tape and the line 'Write it down. Keep it yours.'"></a>
</p>

---

<a id="english"></a>

## English

**Jump to:** [What it is](#what-it-is) · [A look inside](#a-look-inside) · [What's on the desk](#whats-on-the-desk) · [Privacy & security](#privacy--security) · [Get started](#get-started) · [Deploy your own](#deploy-your-own) · [Small things, thought through](#small-things-thought-through) · [Keyboard shortcuts](#keyboard-shortcuts) · [Repository map](#repository-map) · [Troubleshooting](#troubleshooting) · [Contributing & credits](#contributing--credits) · [中文](#zh)

### What it is

**INKSiME is a small, private place for the things you want to keep.** It puts notes, tasks, a one-page-a-day journal, habit check-ins, a ledger, a shelf of books and films, health logs and a hand-arranged pinboard on one quiet desk. It can resurface an old entry, lay a year out on a single page or draw the threads between two ideas. It will not nag you to check in, rank your days or ask you to perform for an audience.

Under the paper and ink, it is **local-first and end-to-end encrypted**. Every word is sealed in your browser before it is stored. The ciphertext goes into a private GitHub repository you own, or only into this browser's IndexedDB if you choose local mode. There is no INKSiME server, no analytics, no account with us — and the key never leaves your device.

> *Keeping a record is the gentlest way against forgetting.*

**At a glance**

- **7 core tools** — Notes, Tasks, Journal, Habits, Ledger, Shelf and Boards.
- **4 ways to look back** — Today, Calendar, Stats and the relationship Graph.
- **More drawers** — Time Capsules, Health, Achievements and Search.
- **3 ways to try or keep it** — Guest (in memory), local IndexedDB, or your own private GitHub repository.
- **0 servers** — plain HTML, CSS and JavaScript, released under GPL-3.0.

### A look inside

Every screenshot below comes from the live app's guest mode (English interface; the demo content stays in Chinese). Nothing is mocked.

<p align="center">
  <a href="https://inksime.jr-l.com/"><img src="assets/readme/screens/board.png" width="100%" alt="INKSiME guest board with pinned yellow, kraft, pink, grid and black paper notes, a checklist and a paper clip"></a>
</p>

<p align="center"><sub><b>Boards</b> — paper notes, a checklist, a pinned quote and a late-night card, arranged by hand.</sub></p>

| The front door | Today, at a glance |
| :---: | :---: |
| [![INKSiME connection screen with a private GitHub repo, local mode, guest entry and guide](assets/readme/screens/landing.png)](https://inksime.jr-l.com/) | [![INKSiME guest Today page with focus timer, tasks, habits, journal and a rediscovered old note](assets/readme/screens/today.png)](https://inksime.jr-l.com/) |
| Connect a private GitHub repo, stay local, or enter as a guest. | Focus timer, the day's four lines, tasks, habits, journal and a rediscovered old note. |

| Relations, not folders | Notes, in any shape |
| :---: | :---: |
| [![INKSiME Graph page with a hub card linked to related notes, tasks and journal entries in vermilion and pale blue ink](assets/readme/screens/graph.png)](https://inksime.jr-l.com/) | [![INKSiME Notes page with a grid of note cards tagged by topic](assets/readme/screens/notes.png)](https://inksime.jr-l.com/) |
| A 2D map and a 3D paper sphere; linked, same-tag, same-place and same-day threads. | A grid of fragments, long reads, quotes and photographs. |

| A year in ink | Everything, by day |
| :---: | :---: |
| [![INKSiME Stats page with a year heatmap, monthly records, frequent tags and mood distribution](assets/readme/screens/stats.png)](https://inksime.jr-l.com/) | [![INKSiME Calendar page showing December 2026 with entries and monthly totals](assets/readme/screens/calendar.png)](https://inksime.jr-l.com/) |
| Heatmap, streaks, tags, places, moods and the hours when you tend to write. | Journal, tasks, spending, check-ins and notes gathered on one calendar. |

The posters and section icons in this README are original to the repository, drawn from the app's paper, ink and vermilion palette and its own illustrated seal.

### What's on the desk

Seven core tools, four ways to look back, and a few extra drawers. Every module is optional; the app is happy with one sentence a day.

<p align="center">
  <a href="https://inksime.jr-l.com/"><img src="assets/readme/poster-features.jpg" width="100%" alt="Hand-drawn field-notes poster: 'One quiet desk. Seven ways to remember.' with taped paper notes for Notes, Tasks, Journal, Habits, Ledger, Shelf, Boards and Look back."></a>
</p>

| | Module | What it does |
| :---: | --- | --- |
| <img src="assets/readme/icons/notes.svg" width="34" alt=""> | **Notes** | Fragments and long-form pages with tags, time and place. Write `[[another note]]` to link and collect backlinks. Six starter templates, live split-view Markdown, rich-text styling, outline, find & replace, a version time machine, writing goals, resizable images, and export to Markdown, self-contained HTML or PDF. |
| <img src="assets/readme/icons/tasks.svg" width="34" alt=""> | **Tasks** | One-line capture with `!` / `!!` priority, natural-language dates, recurring schedules and List / Matrix views. Estimate a task, run a 15 / 25 / 45-minute focus session, and have the real minutes written back when you stop. |
| <img src="assets/readme/icons/journal.svg" width="34" alt=""> | **Journal** | One page per day with a rotating daily question, mood, weather, place and company. Mark a rest day without breaking your streak, bind a month into a printable zine, and revisit the week at `#/week`. |
| <img src="assets/readme/icons/habits.svg" width="34" alt=""> | **Habits** | Monthly grids, streaks, rest days, ad-hoc check-ins and freezes earned through achievements. The point is never to miss twice. |
| <img src="assets/readme/icons/ledger.svg" width="34" alt=""> | **Ledger** | Income and expenses with categories, places, people, accounts and monthly budgets; recurring bills and a 12-month forecast of the ones already scheduled. |
| <img src="assets/readme/icons/shelf.svg" width="34" alt=""> | **Shelf** | Books, films and music with status, ratings and dates; save excerpts to a board or send a board card back. Finished items gather into a yearbook. |
| <img src="assets/readme/icons/boards.svg" width="34" alt=""> | **Boards** | An endless pinboard of sticky notes, checklists, quotes, photos, QR cards, countdowns, mini Gantt charts and more. Eight paper styles, pins, tape, clips, hand annotations, arrows, inbox, reading order, tags, cross-board links, versions, Kanban and Present mode. Share a read-only HTML page, a passphrase-encrypted link, PNG, Markdown or PDF. |
| <img src="assets/readme/icons/graph.svg" width="34" alt=""> | **Look back** | **Today** gathers focus, tasks, habits, the journal and a rediscovered old entry. **Calendar** collects everything by day. **Stats** charts a year's heatmap, streaks, tags, places, moods and recorded hours. **Graph** maps four relationship types in 2D or on a rotating 3D paper sphere, with time slicing, path finding, clusters, tags, auto-roam and A3 poster export. |

**A few drawers off the main desk**

- **Time Capsules** — letters to later. Seal a note until a chosen date; until then it is absent from lists, search and calendar.
- **Health** — weight, sleep and exercise trends, one optional line a day. No calorie counting.
- **Achievements** — 49 achievements with points, hidden clues you can unlock and rest-day freezes you can spend on a habit.
- **Search** — titles, bodies, places, tags, ledger notes, journal entries and cards; tag filters, highlighted matches and recent searches. Press `Ctrl/⌘ + K` anywhere.
- **Settings** — five accent colours, three reading sizes, light / dark / system theme, ambient sound, auto-lock, reminders, backups, a record checkup and the guided tour.

### Privacy & security

INKSiME does not ask you to trust a server with your diary. The browser is the only place where plaintext exists.

<p align="center">
  <a href="#privacy--security"><img src="assets/readme/poster-privacy.jpg" width="100%" alt="Dark hand-drawn privacy poster: a sealed letter with a wax seal and key, and the line 'Your words stay yours.'"></a>
</p>

Encryption at rest is the beginning of the model, not the whole of it. Here is exactly what happens to a sentence between your keyboard and your repo.

| Layer | What INKSiME does |
| --- | --- |
| Master password | 12–256 characters, with uppercase, lowercase, digit and special character. Common, repeated and sequential passwords are rejected when you sign up or change it. |
| Key derivation | PBKDF2-HMAC-SHA256, **600,000 iterations**, with a random 32-byte salt per vault. Legacy 310k / 16-byte vaults are re-derived and upgraded on the next sign-in. |
| Record encryption | v2: **AES-256-GCM per record**, with a fresh random 96-bit nonce on every save. AAD binds the version, uid, collection, record ID, `rev` and `updatedAt`, so ciphertext cannot be moved between records, collections or users. |
| Storage layout | A plaintext KDF header at `inksime/crypto/<uid>.json`; encrypted metadata at `inksime/v2/<uid>/meta.enc`; one encrypted file per collection; one ciphertext file per board. Local mode uses IndexedDB with the same format. |
| Keys & tokens | `CryptoKey` is non-extractable. It is persisted only when **Remember this device** is ticked. GitHub tokens stay in `sessionStorage` + memory by default, and can be cleared with one click. Auto-lock after 5 / 15 / 30 idle minutes. |
| Network surface | **No backend.** Only GitHub's API receives ciphertext. A strict CSP allows same-origin scripts and connections only to `self` and `https://api.github.com`; no third-party JS, only Google Fonts for type. |

**What this does not promise**

- **A lost master password is gone.** There is no reset, no support desk and no backdoor. The key exists only in your password; keep it in a password manager.
- **PBKDF2 raises the cost of guessing; it cannot rescue a weak password.** That is why the password rules exist. Offline attacks against a weak password are still possible.
- **A token is a real-world secret.** Malicious code running in the page could read it from memory. Use a fine-grained, single-repo, expiring token and avoid untrusted scripts or browser extensions.
- **Git history remembers old ciphertext.** Every sync is a commit. If you change your password, old ciphertext from the earlier password still lives in history; start a fresh vault or clean history if that matters to you.
- **Some metadata is visible.** Record IDs, `rev`, `updatedAt`, KDF parameters and a 24-hex-character hash of the username can be seen; titles, bodies, tags, amounts and images cannot.
- **Your device is still part of the model.** Encryption at rest does not protect a compromised, unlocked machine. Use auto-lock and a trusted browser profile.

Sticker images accept only `data:image/...` URIs; paper, pin and font choices use whitelists. Plaintext never reaches a server; guest mode never writes vault data to disk.

### Get started

**Nothing to install.** [Open inksime.jr-l.com ↗](https://inksime.jr-l.com/). At the front door, pick one of three routes:

| Route | What it stores | Good for |
| --- | --- | --- |
| **Guest · just looking** | Sample data stays in memory — the guest storage writes nothing to IndexedDB or localStorage and makes no data requests. Reloading resets it. | A look around before committing. |
| **Try locally first** | Encrypted data in this browser's IndexedDB; you can switch to GitHub later in Settings. | One browser, no GitHub account. |
| **Private GitHub repo** | Ciphertext in a repository you own; metadata encrypted too. | Reading and writing across devices. |

**Use it with your own private GitHub repo**

1. Create a **private** repository for your vault, for example `inksime-vault`, and tick **Add a README** when creating it. → <https://github.com/new>
2. Create a **fine-grained token** limited to that repository, give it **Contents: Read and write**, and set an expiry. → <https://github.com/settings/personal-access-tokens/new>
3. Enter `owner/repo`, the branch (`main` by default) and the token, then choose **Connect and continue**.
4. Choose a username and master password — 12–256 characters, all four character classes. Create your journal.
5. On another device, use the same username and password and mint a fresh token. Re-authorizing never resets the password or the data.

> Keep the website and the vault separate: the Pages repository can be public; the repository holding ciphertext should be private.
>
> **Remember this device** is off by default. Without it, the token lives only in `sessionStorage` + memory and dies with the tab; the key needs your password again after a reload.
>
> There is no password recovery. Put the master password somewhere safe before you write anything you care about.

**Prefer offline?** Download [`inksime-standalone.html`](./inksime-standalone.html) and open it directly. It carries its styles and scripts inline and keeps data in this browser's IndexedDB. Do not double-click `index.html`: the modular app needs `http://` or `https://` for ES modules and Web Crypto. Use the standalone file or a local server.

### Deploy your own

INKSiME is plain static files. No bundler, no package manager, no build step for the main app.

```bash
git clone https://github.com/Michael-Jinrong-Luo/INKSiME.git
cd INKSiME
python -m http.server 8765
# open http://localhost:8765
```

No Python? `npx serve .` works too. Web Crypto requires `localhost` or HTTPS.

**GitHub Pages**

1. Push the repository (or a fork) to GitHub.
2. Open **Settings → Pages** and choose **Deploy from a branch**.
3. Select `main` and `/ (root)`, then save.
4. In a minute or two, open `https://<your-username>.github.io/<repo>/`.

The included `CNAME` points at `inksime.jr-l.com`; keep it and configure DNS if you want that domain, or replace it with your own.

**Updating**

`sw.js` is network-first: online requests revalidate and unchanged files return 304; offline, the cache takes over. The cache bucket is derived from `index.html`'s ETag, so a deployment does not pair old scripts with new ones. The one delay you cannot control is the CDN edge cache: static assets carry `Cache-Control: max-age=14400`, so a new build can take up to four hours to reach everyone. Purge your CDN if you are in a hurry.

`inksime-standalone.html` is the single-file edition checked into the repository. The modular sources under `assets/` are what `index.html` serves; keep the standalone copy in sync if you edit them.

### Small things, thought through

<details>
<summary><b>Writing & thinking</b> — Markdown, wiki-links, version history, quiet capture, time capsules</summary>

- Notes can carry an optional time and place; the editor has a **This moment** button that fills in the current time.
- Six note templates: blank, meeting notes, weekly report, reading notes, retrospective and idea.
- Markdown mode splits source and live preview. It covers headings, setext headings, nested lists, task lists, tables, fenced code with language labels, `==highlight==`, quotes, footnotes, definition lists, `[TOC]`, `> [!NOTE]` callouts, superscript / subscript, math, reference links and autolinks.
- Rich-text styling and Markdown share one body: right-click a selection for bold, italic, underline, strike-through, highlight, font size, colour, alignment, headings, quotes and inline code. Switching modes does not lose either.
- `[[wiki-links]]` autocomplete as you type; backlinks show “mentioned by N notes”. An outline tab tracks headings 1–6 (ignoring `#` inside code fences) and highlights the current one while you scroll.
- Find and replace (`Ctrl/⌘ + F`) shows `3/12`, and supports case-sensitive, whole-word and regex searches plus `$1` replacement groups in both rich-text and Markdown modes.
- Version time machine: a snapshot when you press Done, optional timed or word-count snapshots, preview, restore, clear, and an adjustable cap.
- Floating and fullscreen editors with FLIP transitions; extra toolbar tools grow in at wider widths, and `prefers-reduced-motion` switches animation off.
- Resizable inline images with corner handles; paste clean-up (text only, or cleaned formatting, plus HTML → Markdown); code highlighting in light and dark.
- Writing goals: set a target in the footer and watch `129 / 800 words` and a progress bar.
- Export a note as Markdown, a self-contained HTML file, or print / PDF. Encrypted share exports a passphrase-protected HTML file, or a share link whose ciphertext sits after `#` and never touches a server.
- Quiet capture (`Alt+Q`): a single-line panel; Enter files the line into Inbox and returns you to what you were doing.
- Time Capsules: seal a note until a future date; before then it is absent from lists, search and calendar. Manage or unseal from Settings.
- Rediscover hands you one old record a day, chosen by how long it has been since you looked. Four Lines draws a short biography from the day's journal, tasks, ledger and check-ins — edit it and it stays as you wrote it.
</details>

<details>
<summary><b>Journal, habits & focus</b> — one page a day, weekly pages, rest days, focus time</summary>

- A daily question rotates with the date or can be fixed to your own line. Journal pages also carry mood, weather, place and company.
- **Rest day** marks a hollow dot on the calendar and keeps the streak alive.
- **Bind** turns a month into a booklet with a cover and one section per day, ready to print or save as PDF.
- The weekly page (`#/week` or `#/week/YYYY-MM-DD`) lays seven days in rows with four numbers, what you finished this week and what is already scheduled for next week; export it as HTML or print to PDF.
- Habits: monthly grids per habit, current and longest streak, monthly and all-time counts, ad-hoc check-ins, and freezes awarded by achievements. Spend a freeze to mark yesterday as a rest day without breaking a streak.
- Focus timer: 15 / 25 / 45-minute rounds; choose a task, pause, resume or stop. When a round ends, the real minutes are written to the task's actual time and appear in the estimate-vs-actual chart.
- Recurring tasks: daily, weekly or monthly; completing one schedules the next occurrence. Dates that do not exist fall back to the last day of the month.
- Budgets per ledger category; an overspent row turns red. The “next 12 months” view forecasts recurring bills without writing them.
- The Today page's **four lines** are drawn from journal, tasks, ledger and habits; **Rediscover** gives an older record a second look.

</details>

<details>
<summary><b>Boards & the relation graph</b> — the tactile canvas, cross-board links, 2D / 3D graph</summary>

- Boards are an endless canvas. Pan, zoom, pinch on touch screens, long-press for a context menu; drag, rotate and scale stickers; hold Shift to snap rotation to 15°. Empty-space drag pans; `Ctrl/⌘ + wheel` zooms.
- Eight paper styles, four fastenings (pin, tape, clip, none), several typefaces and z-order controls. Templates: to-do list, today's three things, one line, shopping, idea, weekly plan, night note and blank.
- Checklist cards are real checklists: tick an item and the line is struck through; Enter adds a line; Backspace on an empty line removes it. Older typed `□ …` lists become interactive when opened.
- Annotate directly on the paper; strokes follow the card as it moves, turns or flips. A due flag, archive, inbox tray, reading order (numbers plus dashed connectors), cross-board references, per-sticker versions and search-and-replace all live on the board.
- A 29-button grouped toolbar: pen & ink, paper, structure, view, export. The table-of-contents card can be created on the spot and each card gets a “back to contents” corner. Extra card types include QR codes, task-progress rings, colour palettes, a board directory, countdowns / anniversaries and a mini Gantt chart.
- Tags, keyword rules that file new cards automatically, and a timeline ordering. Display toggles: semantic zoom, snap, glow, paper grain, growth rings and a very quiet layer of ambience (rain / paper / clock). Similar cards raise faint echo lines; annotation thickness follows pen speed; paper catches a little light as it is dragged.
- Mobile: pinch to zoom, long-press for the context menu; when zoomed far out, cards show real content summaries instead of blank rectangles. Guest mode returns to guest if the tab is reclaimed.
- Export: read-only self-contained HTML with contents, search and zoom; passphrase-encrypted share links; PNG, Markdown and print / PDF; a directory of all boards. **Arrange** by grid, timeline or paper colour and keep a slight hand-placed tilt.
- **Relation graph:** four relationship types — mutual links, same tag, same place, same day — with sliders that always total 100% and an equalise button. Live or precomputed; flat or a real 3D paper sphere with latitude / longitude, drag inertia, zoom and dimmed backs; time slicing; two-point “widest path” finding; tag galaxies; clusters (Louvain); a relationship file; manual links and hide rules; a checkup for islands, leaves and hubs.
- Graph extras: auto-roam along the strongest link, a trail of the last eight steps, up to eight view bookmarks, low-motion mode, SVG / 2× PNG export, an A3 poster with legend and QR code, “copy as text”, “save as note” with `@` references, and an intersection view for two centres. Demo data includes 13 notes, 8 journal entries and a set of cross-referenced tasks.

</details>

<details>
<summary><b>Data, trust & comfort</b> — backups, record checkup, sharing, appearance, offline</summary>

- **Offline backup bundle:** Settings → Offline backup → Export writes the whole vault (including boards) into one `.inksime` file encrypted with its own passphrase. Restore can merge or replace; it does not depend on GitHub or your master password.
- **Record checkup:** finds empty notes, notes untouched for six months, empty boards, overcrowded boards, tasks overdue by two weeks and tags that differ only by case. Empty notes can be cleaned in one click.
- **Export / import:** plaintext JSON export includes every board (fetched and decrypted one at a time); import merges by time and never overwrites newer records.
- **Encrypted sharing:** a note can be shared as a self-contained HTML file protected by a passphrase; the file itself contains only ciphertext. Share links put ciphertext after `#`; the passphrase is given separately.
- **Reminders:** optional browser notifications when a task is due, while the page is open. No push server.
- **Guest mode:** its storage backend writes nothing to IndexedDB or localStorage and makes no data requests. Refresh resets it; edits are free to make and disappear.
- **Appearance:** five accent colours, three reading sizes, system / light / dark theme; settings stay on the device. Reduced-motion preferences are respected, and the graph has its own low-motion switch.
- **Installable PWA:** `manifest.webmanifest` and `sw.js` give it an app icon and offline shell after the first visit.
- **Locking:** auto-lock after 5 / 15 / 30 idle minutes; a one-click lock-and-clear action removes the key and token from memory.
- **Search:** titles, bodies, places, tags, ledger notes, journal entries and board cards; tag filter, match highlighting, search history and a command palette (`Ctrl/⌘ + K`).
- **Keyboard-friendly:** arrow keys move between graph cards (Enter re-centres, Backspace goes back), arrow keys move a selected board sticker, and most actions have visible labels and titles.

</details>

### Keyboard shortcuts

| Keys | Action |
| --- | --- |
| `Ctrl/⌘ + K` | Command palette: search everything and jump |
| `Ctrl/⌘ + Enter` | Save in an editor |
| `Ctrl/⌘ + F` | Find and replace in a note or journal page |
| `Alt + Q` | Open Quiet capture; Enter files the line into Inbox |
| `Esc` | Close a panel, collapse the sidebar or leave fullscreen |
| `Enter` | Submit a task, habit check-in or capture line |
| `← / →` | Previous / next journal day |
| `Ctrl/⌘ + wheel` | Zoom a board |
| `Shift` while rotating | Snap a sticker to 15° |
| `Delete` / arrow keys | Delete or nudge a selected board sticker |
| `B` / `E` on a board | Annotation pen / eraser |

### Repository map

```text
.
├─ index.html                  app shell and static front door
├─ inksime-standalone.html     single-file offline edition
├─ sw.js                       network-first service worker
├─ manifest.webmanifest        PWA manifest
├─ assets/
│  ├─ css/app.css              the paper-and-ink design system
│  ├─ js/                      53 dependency-free ES modules
│  │  ├─ app.js               boot, gate, router, command palette
│  │  ├─ views.js             pages and editors
│  │  ├─ store.js             vault, CRUD, sync and merge
│  │  ├─ crypto.js            PBKDF2 + AES-256-GCM
│  │  ├─ backend.js           GitHub and local storage adapters
│  │  ├─ board.js             infinite-board canvas
│  │  ├─ relgraph.js          relation graph and 3D paper sphere
│  │  ├─ insights.js          calendar and stats
│  │  ├─ tutorial.js          guided tour
│  │  ├─ i18n.js              English interface strings
│  │  └─ demo.js              guest sample data
│  ├─ audio/ · midi/          optional ambience and piano
│  └─ readme/                 this README's posters, icons and screenshots
├─ SEO.md                     indexing and language decisions
└─ LICENSE                    GPL-3.0
```

Start with [index.html](./index.html), [crypto.js](./assets/js/crypto.js), [store.js](./assets/js/store.js), [backend.js](./assets/js/backend.js), [board.js](./assets/js/board.js) or [relgraph.js](./assets/js/relgraph.js). The language and search-index decisions are written up in [SEO.md](./SEO.md); audio and MIDI credits live in [assets/audio/CREDITS.md](./assets/audio/CREDITS.md) and [assets/midi/CREDITS.md](./assets/midi/CREDITS.md).

### Troubleshooting

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| Stuck on the boot screen | Opened `index.html` from `file://` | Open `inksime-standalone.html` or serve the folder over HTTP. |
| `does not provide an export named …` | Old and new modules mixed in the cache | The app tries one clean reload; if not, use **Repair cache and reload** on the failure screen, or clear site data. IndexedDB survives unless you also tick it. |
| A fresh deploy still looks old | CDN edge cache (up to four hours) | Refresh; purge the CDN if you need it sooner. |
| “Could not start · startup timed out” | A hung cloud request or blocked browser storage | Retry; check network / proxy and the browser console. |
| “Cloud read timed out” after sign-in | GitHub API unreachable | Check the token and network. Your data is still in the repository. |
| Spinner never stops | Very large vault or slow connection | It returns to the sign-in page after at most nine seconds. |
| Forgot the master password | No recovery exists by design | It cannot be reset. Restore from an offline `.inksime` backup or JSON export you kept. |

### Contributing & credits

Issues and pull requests are welcome in the [INKSiME repository](https://github.com/Michael-Jinrong-Luo/INKSiME/issues). Please keep changes dependency-free, local-first and quiet by design.

- **Author:** [Michael J. Luo](https://github.com/Michael-Jinrong-Luo)
- **Browser extension:** [INKSiME-Plugins](https://github.com/Michael-Jinrong-Luo/INKSiME-Plugins)
- **Built with:** vanilla HTML, CSS and JavaScript; Web Crypto; IndexedDB; a Service Worker. Typefaces: Newsreader, Inter Tight, JetBrains Mono and Noto Serif SC via Google Fonts.
- **Credits:** [audio](./assets/audio/CREDITS.md) and [MIDI](./assets/midi/CREDITS.md).
- **License:** [GPL-3.0](./LICENSE).
- **README artwork:** the hand-drawn posters, section icons and screenshot layout in [`assets/readme/`](./assets/readme/) were made for this repository. Screenshots come from the live guest mode.

The site defaults to English for search indexing; the in-app language can be switched at the gate and in Settings. The reasoning is in [SEO.md](./SEO.md).

<p align="right"><a href="#top">Back to top ↑</a></p>

---

<a id="zh"></a>

## 中文

**快速跳转：** [它是什么](#它是什么) · [界面一瞥](#界面一瞥) · [书桌上有什么](#书桌上有什么) · [隐私与安全](#隐私与安全) · [开始使用](#开始使用) · [部署自己的 INKSiME](#部署自己的-inksime) · [那些被认真想过的小事](#那些被认真想过的小事) · [快捷键](#快捷键) · [仓库地图](#仓库地图) · [打不开？先看这里](#打不开先看这里) · [参与、致谢与许可](#参与致谢与许可) · [English](#english)

### 它是什么

**INKSiME 是一个安静、只属于你的私人记录馆。** 它把笔记、待办、一天一页的日记、打卡、账目、书影音收藏、健康记录和一块可以随手拼贴的剪贴板，收在同一张书桌上。它会在某天递回一条旧记录，把一年摊开成一页，或者把两个念头之间的线画出来；它不催你打卡，不给日子排名，也不要求你表演给谁看。

纸张和墨迹下面，INKSiME 是**本地优先、端到端加密**的。每个字都先在浏览器里加封，再存进你自己的 GitHub 私有仓库，或只留在这台浏览器的 IndexedDB 里。没有 INKSiME 的服务器，没有统计脚本，没有我们这边的账号——密钥始终不离开你的设备。

> *记录，是对抗遗忘最温柔的方式。*

**一眼看过**

- **7 个核心工具** —— 笔记、待办、日记、打卡、账目、收藏、剪贴板。
- **4 种回看方式** —— 今日、日历、统计、关系图。
- **更多抽屉** —— 时间胶囊、健康、成就、搜索。
- **3 种进入方式** —— 游客（只在内存里）、本机 IndexedDB、你自己的 GitHub 私有仓库。
- **0 台服务器** —— 纯 HTML、CSS、JavaScript，以 GPL-3.0 开放。

### 界面一瞥

以下截图都来自线上版本的游客模式（英文界面，示例内容为中文）。没有摆拍，也没有合成界面。

<p align="center">
  <a href="https://inksime.jr-l.com/"><img src="assets/readme/screens/board.png" width="100%" alt="INKSiME 游客剪贴板：黄色、牛皮纸、粉色、网格和黑色纸片，一张清单和一枚回形针"></a>
</p>

<p align="center"><sub><b>剪贴板</b> —— 便签、清单、摘录和深夜纸条，随手贴在一张桌上。</sub></p>

| 门口 | 今天的桌面 |
| :---: | :---: |
| [![INKSiME 连接页：私有 GitHub 仓库、本机模式、游客入口与使用说明](assets/readme/screens/landing.png)](https://inksime.jr-l.com/) | [![INKSiME 游客今日页：专注计时、任务、打卡、日记与一条重逢的旧记录](assets/readme/screens/today.png)](https://inksime.jr-l.com/) |
| 连接私有 GitHub 仓库、先在本机使用，或以游客身份看看。 | 专注计时、四行小传、任务、打卡、日记，以及一条重逢的旧记录。 |

| 关系，而不是文件夹 | 笔记，什么形状都可以 |
| :---: | :---: |
| [![INKSiME 关系图：中心卡片用朱砂色和淡蓝墨线连接到相关的笔记、待办与日记](assets/readme/screens/graph.png)](https://inksime.jr-l.com/) | [![INKSiME 笔记页：按主题打标签的笔记卡片网格](assets/readme/screens/notes.png)](https://inksime.jr-l.com/) |
| 平面图与立体纸球；互相引用、同标签、同地点、同一天的关系都能看见。 | 碎片、长文、摘录和照片，排成一面自己的墙。 |

| 一年的墨迹 | 每一天的全部 |
| :---: | :---: |
| [![INKSiME 统计页：年度热力图、每月记录、常用标签与心情分布](assets/readme/screens/stats.png)](https://inksime.jr-l.com/) | [![INKSiME 日历页：2026 年 12 月，格子里有记录，下方有本月小结](assets/readme/screens/calendar.png)](https://inksime.jr-l.com/) |
| 热力图、连续天数、标签、地点、心情和写作时段。 | 日记、待办、支出、打卡和笔记，都落在同一张日历上。 |

这份 README 里的手绘海报和章节图标是为仓库原创的，沿用应用的纸张、墨色与朱砂配色，也用了它自己的插画印章。

### 书桌上有什么

七个核心工具，四种回看方式，再加几个顺手的小抽屉。每个模块都可以不用；只写一句日记，它也高兴。

<p align="center">
  <a href="https://inksime.jr-l.com/"><img src="assets/readme/poster-features.jpg" width="100%" alt="手绘便签风海报「One quiet desk. Seven ways to remember.」：笔记、待办、日记、打卡、账目、收藏、剪贴板与回看，各自贴在一张纸上。"></a>
</p>

| | 模块 | 它能做什么 |
| :---: | --- | --- |
| <img src="assets/readme/icons/notes.svg" width="34" alt=""> | **笔记** | 碎片和长文都能放，可加标签、时间与地点。写 `[[另一篇笔记]]` 就成一条双链，被引用的那篇会显示“被 N 篇提到”。六种起手模板、Markdown 源码与实时成稿分屏、富文本排版、大纲、查找替换、版本时光机、写作目标、可拖宽的图片，以及 Markdown、自包含 HTML、打印或 PDF 导出。 |
| <img src="assets/readme/icons/tasks.svg" width="34" alt=""> | **待办** | 一行记一件事，开头写 `!` / `!!` 表示重要 / 紧急，结尾写“明天”“下周三”会自动排期；支持重复任务和列表 / 四象限视图。可填预计用时，再用 15 / 25 / 45 分钟专注计时，结束时把真正过的分钟数写回待办。 |
| <img src="assets/readme/icons/journal.svg" width="34" alt=""> | **日记** | 一天一页，有每日一问、心情、天气、地点和同行的人。可以标休息日而不清空连续天数，把一个月装订成可打印的小册子，也可以在 `#/week` 看一周。 |
| <img src="assets/readme/icons/habits.svg" width="34" alt=""> | **打卡** | 每个项目一张月度格子，连续天数、休息日、临时补记，以及只能由成就发放的豁免。重点是“别连续错过两次”。 |
| <img src="assets/readme/icons/ledger.svg" width="34" alt=""> | **账目** | 收入与支出，带分类、地点、和谁、账户和月度预算；定期账单会提醒，并推算往后 12 个月要付的账。 |
| <img src="assets/readme/icons/shelf.svg" width="34" alt=""> | **收藏** | 书、电影、音乐的状态、评分与日期；摘录可以贴到剪贴板，贴纸也能收进收藏。完成的项目会按年份聚成“这一年”。 |
| <img src="assets/readme/icons/boards.svg" width="34" alt=""> | **剪贴板** | 一块可以无限延伸的板子：便签、清单、摘录、照片、二维码、倒计时、迷你甘特图都在这里。八种纸张，图钉 / 胶带 / 夹子 / 无固定，手写批注、连线、收件箱、阅读顺序、标签、跨板引用、版本、看板和演示模式；还能导出只读 HTML、加密分享链接、PNG、Markdown 或 PDF。 |
| <img src="assets/readme/icons/graph.svg" width="34" alt=""> | **回看** | **今日**收拢专注、任务、打卡、日记和一条旧记录；**日历**把所有内容按天排好；**统计**画出一年的热力图、连续天数、标签、地点、心情和写作时段；**关系图**用平面或一颗可旋转的 3D 纸球画出四类关系，还能切时间、找路、分团、看标签，并导出 A3 海报。 |

**书桌边上的几个小抽屉**

- **时间胶囊** —— 写给以后的信。封存到某一天，在那之前，它不出现在列表、搜索和日历里。
- **健康** —— 体重、睡眠、运动的趋势，一天可只记一行；不数卡路里。
- **成就** —— 49 项成就，带点数和隐藏线索；攒下的豁免可以拿去打卡页补一个休息日。
- **搜索** —— 标题、正文、地点、标签、账目备注、日记和贴纸都能搜；支持标签筛选、命中高亮、搜索历史和 `Ctrl/⌘ + K` 命令面板。
- **设置** —— 五种强调色、三档阅读字号、跟随系统 / 亮 / 暗主题、环境声、自动锁定、到期提醒、备份、记录体检和新手引导。

### 隐私与安全

INKSiME 不要求你把日记托付给一台服务器。明文只存在于浏览器里。

<p align="center">
  <a href="#隐私与安全"><img src="assets/readme/poster-privacy.jpg" width="100%" alt="深色手绘隐私海报：一封盖着蜡封的信和一把钥匙，旁边写着 Your words stay yours."></a>
</p>

加密只是安全模型的开头，不是全部。下面是一句话从键盘到仓库之间，实际经过的路。

| 环节 | 做法 |
| --- | --- |
| 主密码 | 12–256 位，必须同时包含大写字母、小写字母、数字和特殊字符。注册或修改密码时，常见弱口令、重复字符和连续序列会被拒绝。 |
| 密钥派生 | PBKDF2-HMAC-SHA256，**600,000 次**迭代，每个仓库一枚 32 字节随机盐。旧版 310k / 16 字节的账号会在下次登录时自动重新派生并升级。 |
| 记录加密 | v2：**每条记录各自用 AES-256-GCM 加密**，每次保存重新生成 96-bit 随机 nonce。AAD 绑定版本、uid、集合名、记录 ID、`rev` 和 `updatedAt`，把密文挪到别的记录、集合或用户下会解密失败。 |
| 存放方式 | `inksime/crypto/<uid>.json` 是明文 KDF 头；`inksime/v2/<uid>/meta.enc` 放加密元数据；每个集合一个密文文件，每块剪贴板也各自一个文件。本机模式使用相同的格式，存在 IndexedDB。 |
| 密钥与令牌 | `CryptoKey` 不可导出；只有勾选“记住此设备”才会存入 IndexedDB。GitHub 令牌默认只在 `sessionStorage` 与内存里，可一键锁定并清除。闲置 5 / 15 / 30 分钟后可自动锁定。 |
| 网络边界 | **没有后端。** 只有 GitHub API 会收到密文。严格 CSP 只允许同源脚本，以及到 `self` 和 `https://api.github.com` 的连接；不加载第三方 JS，仅从 Google Fonts 取字体。 |

**它不承诺什么**

- **主密码丢了就是丢了。** 没有找回、没有客服、没有后门。密钥只由主密码派生，请把它交给密码管理器。
- **PBKDF2 提高的是猜测成本，救不了一个弱密码。** 弱密码仍可能被离线爆破，所以才有密码规则。
- **令牌是现实里的秘密。** 页面里一旦运行恶意代码，就可能从内存读到它。请用只授权单仓库、带过期时间的细粒度令牌，也不要引入不可信的脚本或浏览器扩展。
- **Git 历史会留下旧密文。** 每次同步都是一个 commit；换密码后，旧密码时期的密文仍在历史里。介意的话，换一个新仓库，或清理历史。
- **有些元数据是可见的。** 记录 ID、`rev`、`updatedAt`、KDF 参数和用户名的 24 位十六进制摘要可以看到；标题、正文、标签、金额和图片看不到。
- **你的设备仍属于安全模型的一部分。** 静态加密保护不了已经失陷、已解锁的电脑。请打开自动锁定，并使用可信的浏览器配置。

贴纸图片只接受 `data:image/...`，纸张、图钉和字体走白名单。明文不会到达服务器；游客模式不把记录写入磁盘。

### 开始使用

**不用安装。** [打开 inksime.jr-l.com ↗](https://inksime.jr-l.com/)。连接页上有三条路：

| 入口 | 数据放在哪 | 适合谁 |
| --- | --- | --- |
| **游客模式 · 随便看看** | 示例数据只在内存里：游客存储不写 IndexedDB、不写 localStorage、不发数据请求；刷新即重置。 | 先随便看看。 |
| **先在本机试用** | 加密后存进当前浏览器的 IndexedDB；以后可在设置里切到 GitHub。 | 只在同一台浏览器用，暂时不接 GitHub。 |
| **GitHub 私有仓库** | 密文存进你自己的仓库，元数据也加密。 | 要在多台设备上读写。 |

**用自己的 GitHub 私有仓库**

1. 新建一个**私有**仓库放密文，例如 `inksime-vault`，创建时勾选 **Add a README**。→ <https://github.com/new>
2. 新建一枚**细粒度令牌**，只授权上面那个仓库，权限给 **Contents: Read and write**，并设置过期时间。→ <https://github.com/settings/personal-access-tokens/new>
3. 在页面里填 `owner/repo`、分支（默认 `main`）和令牌，点 **Connect and continue**。
4. 设置用户名和主密码——12–256 位，四种字符都要有——创建记录馆。
5. 换设备时，用同一个用户名和主密码，再生成一枚新令牌。重新授权不会重设密码，也不会动数据。

> 网站和仓库最好分开：Pages 用的网站仓库可以公开；放密文的仓库应该是私有的。
>
> **记住此设备**默认不勾。不勾时，令牌只活在 `sessionStorage` 和内存里，关掉标签页就失效；刷新后需要重新输入主密码。
>
> 主密码没有找回。在写下任何舍不得丢的东西之前，先把它放进密码管理器。

**想离线用？** 下载并直接打开 [`inksime-standalone.html`](./inksime-standalone.html)。它的样式和脚本都内联在文件里，数据存在本机 IndexedDB。不要直接双击 `index.html`：模块版需要 `http://` 或 `https://` 才能加载 ES module 和使用 Web Crypto；用单文件版或起一个本地服务器。

### 部署自己的 INKSiME

主应用是纯静态文件，不需要打包器、包管理器或构建步骤。

```bash
git clone https://github.com/Michael-Jinrong-Luo/INKSiME.git
cd INKSiME
python -m http.server 8765
# 打开 http://localhost:8765
```

没有 Python 也可以用 `npx serve .`。Web Crypto 只在 `localhost` 或 HTTPS 下可用。

**GitHub Pages**

1. 把仓库（或 fork）推到 GitHub。
2. 打开 **Settings → Pages**，Source 选 **Deploy from a branch**。
3. 分支选 `main`，目录选 `/ (root)`，保存。
4. 等一两分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。

仓库里的 `CNAME` 指向 `inksime.jr-l.com`；想用这个域名就保留它并配好 DNS，否则换成你自己的。

**更新**

`sw.js` 是网络优先：联网时逐文件重新验证，没变就返回 304；断网才走缓存。缓存桶名取自 `index.html` 的 ETag，所以部署后不会出现“旧脚本配新脚本”。唯一不可控的是 CDN 边缘缓存：静态资源带 `Cache-Control: max-age=14400`，新版本最多可能四小时后才全员生效；着急就在 CDN 后台 purge。

`inksime-standalone.html` 是仓库里附带的单文件版；`index.html` 加载的是 `assets/` 下的模块化源码。改了源码，记得同步更新单文件版。

### 那些被认真想过的小事

<details>
<summary><b>写下来，想清楚</b> —— Markdown、双链、版本时光机、安静模式、时间胶囊</summary>

- 笔记可以附上可留空的时间与地点；编辑器里的 **此刻 / This moment** 会填上当前时间。
- 六种笔记模板：空白、会议记录、周报、读书笔记、复盘、点子。
- Markdown 模式左边写源码、右边实时成稿。支持 1–6 级标题、setext、嵌套列表、任务清单、表格、带语言角标的代码块、`==高亮==`、引用、脚注、定义列表、`[TOC]`、`> [!NOTE]` 提示块、上下标、数学公式、引用式链接和自动链接。
- 富文本和 Markdown 共用同一份正文：选中文字右键，可改粗体、斜体、下划线、删除线、高亮、字号、颜色、对齐、标题，也能插入引用和行内代码；来回切换不丢排版。
- `[[双链]]` 会在输入时自动补全；被引用的笔记显示“被 N 篇提到”。右侧“大纲”识别 1–6 级标题（代码块里的 `#` 不算），滚动时高亮当前标题。
- 查找替换（`Ctrl/⌘ + F`）显示 `3/12`，支持区分大小写、全词、正则和 `$1` 分组替换；富文本与 Markdown 模式都能用。
- 版本时光机：点“完成”存一份，编辑时可按分钟或字数自动存；能预览、恢复、清空，份数上限可调。
- 浮窗与全屏编辑带 FLIP 过渡；窗口变宽时，多出来的工具会依次长出来；`prefers-reduced-motion` 下动画自动关掉。
- 图片四角可拖宽，双击恢复原大；粘贴可选“只留文字”或清洗后的格式，Markdown 模式还能把 HTML 转成 Markdown；代码块有亮 / 暗两套着色。
- 写作目标：在底栏设一个目标，会显示 `129 / 800 字` 和进度条。
- 笔记可导出 Markdown、自包含 HTML、打印或 PDF。加密分享会导出一份带口令的自包含 HTML，或生成一条把密文放在 `#` 后面的分享链接——都不经过服务器，口令另给。
- 安静模式（`Alt+Q`）：只留一行输入；回车收进收件箱，立刻回到原来的页面。
- 时间胶囊：把笔记封存到未来某天；到期前它在列表、搜索和日历里都不存在。可在设置里管理或取消封存。
- 重逢：每天按“多久没看过”递一条旧记录；四行小传从当天的日记、待办、账目和打卡里各抽一句，改过之后就按你写的来。

</details>

<details>
<summary><b>一天一页，慢慢来</b> —— 日记、每周页、休息日、专注计时</summary>

- 每日一问按日期轮换，也可以固定成自己的一句。日记页还带心情、天气、地点和同行的人。
- **休息日**在日历上留一个空心点，连续天数不清零。
- **装订**把一个月排成带封面、按日分节的小册子，可直接打印或存 PDF。
- **这周**（`#/week` 或 `#/week/YYYY-MM-DD`）把七天排成七行，配上四个数字、这周做完的和下周已排上的；可导出 HTML 或打印成 PDF。
- 打卡：每个项目一张月历，显示当前 / 最长连续、本月与累计天数；可临时补记，也可用成就发的豁免把昨天补成休息日，不断连续。
- 专注计时：15 / 25 / 45 分钟一轮，选一条待办开跑；能暂停、继续、结束。结束时把真实分钟数写进待办的“实际用时”，之后可在统计里对比预计和实际。
- 重复任务：每天 / 每周 / 每月；勾完当次自动排下一次，月份里不存在的日期落到月末。
- 账目可为每个分类设月度预算，超支那行变红；“往后 12 个月”只推算已设置的定期账单，不会替你真记账。
- 今日页的**四行**从日记、待办、账目和打卡里各抽一句；**重逢**让一条旧记录再被看见。

</details>

<details>
<summary><b>剪贴板与关系图</b> —— 一块可以摸的桌面，一张可以走的网</summary>

- 剪贴板是一块无限画布：平移、缩放、触屏双指捏合、长按弹菜单；贴纸能拖动、旋转、缩放；按住 Shift 旋转按 15° 对齐；空白处拖动平移，`Ctrl/⌘ + 滚轮`缩放。
- 八种纸张、四种固定方式（图钉 / 胶带 / 夹子 / 无）、几种字体和图层顺序。模板有：待办清单、今日三件事、一句话、购物、灵感、周计划、夜间便条、空白。
- 清单贴纸是真的清单：勾上会划掉整行，回车或点“＋ 一项”加一行，空行按退格删掉；旧版手打的 `□ …` 打开时会自动变成可勾选项。
- 可以直接在纸上批注，笔迹跟着纸一起挪、转、翻面；还有到期小旗、归档、收件箱、阅读顺序（编号 + 虚线）、跨板引用、单张贴纸的版本回退、板内查找替换。
- 右侧 29 个按钮按“笔与墨 / 纸张 / 结构 / 查看 / 导出”分组，可收起。目录卡能当场建一张，从目录跳走的纸会留一个“回到目录”的角标。额外纸型有：二维码、任务进度环、色板、本板目录、倒计时 / 纪念日、迷你甘特图。
- 可给纸打标签、写关键词规则自动归组，也能按创建时间排成时间轴。显示里能开关语义缩放、磁吸、连线流光、纸纹、年轮和一层很轻的环境声（雨 / 纸 / 钟）。和当前纸写得像的纸会浮出淡淡回声线；批注随速度变粗细；拖动时纸面会透一点光。
- 手机上双指捏合缩放，长按是右键菜单；缩得很远时，纸片会显示真实内容摘要。游客模式下标签页被回收，回来仍是游客。
- 导出：带目录、搜索、缩放的自包含只读 HTML；带口令的加密分享链接；PNG、Markdown、打印 / PDF；还能看所有板子的目录。“整理”可按网格、时间线或纸色重排，保留一点手贴的歪斜。
- **关系图**：互相引用、同标签、同地点、同一天四类关系，权重滑杆合计始终 100%，可一键均分；实时或预计算；平面或一颗真正的 3D 纸球（经纬网、拖拽惯性、缩放、背面淡出）；时间切片；两点找“最宽的路”；标签星系；Louvain 分团；关系档案；手动连线与隐藏规则；孤岛、叶子、枢纽体检。
- 关系图还有：沿最强关系自动漫游、最近八步的“走过的路”、最多八个视角书签、低动效模式、SVG / 2× PNG 导出、带图例和二维码的 A3 海报、“复制成一段话”、“存成带 @ 引用的笔记”，以及两个中心的交集对比。演示数据配了 13 篇笔记、8 篇日记和一组互相引用的待办。

</details>

<details>
<summary><b>数据、信任与舒适</b> —— 备份、记录体检、分享、外观、离线</summary>

- **离线备份包**：设置 → 离线备份 → 导出，把整库（含剪贴板）打成一个 `.inksime` 文件，用独立口令加密。恢复时可选合并或覆盖；不依赖 GitHub，也不依赖主密码。
- **记录体检**：扫空笔记、半年没动的笔记、空剪贴板、纸太多的板子、积压两周的待办、只差大小写的重复标签；空笔记可一键清理。
- **导出 / 导入**：明文 JSON 导出会逐块拉取并解密所有剪贴板；导入按时间合并，不会覆盖更新的记录。
- **加密分享**：笔记可导出带口令的自包含 HTML，文件本身只有密文；分享链接把密文放在 `#` 后面，口令另给。
- **到期提醒**：开启后，待办到期会发浏览器通知（只在页面开着时），没有推送服务器。
- **游客模式**：游客存储不写 IndexedDB、不写 localStorage、不发数据请求；刷新即重置，可以随便改、随便试。
- **外观**：五种强调色、三档阅读字号、跟随系统 / 亮 / 暗主题；设置只影响本机。尊重系统的减少动态效果偏好，关系图也有自己的低动效开关。
- **可安装的 PWA**：`manifest.webmanifest` 和 `sw.js` 让它在首次访问后有应用图标和离线外壳。
- **锁定**：闲置 5 / 15 / 30 分钟自动锁定；一键“锁定并清除令牌”会从内存拿掉密钥和令牌。
- **搜索**：标题、正文、地点、标签、账目备注、日记和贴纸卡都能搜；支持标签筛选、命中高亮、搜索历史和 `Ctrl/⌘ + K` 命令面板。
- **键盘友好**：方向键能在关系图的卡片间走（回车换中心，退格返回），选中的贴纸可用方向键微调；大多数操作都有可见的文字标签或 title。

</details>

### 快捷键

| 按键 | 作用 |
| --- | --- |
| `Ctrl/⌘ + K` | 命令面板：全库搜索并跳转 |
| `Ctrl/⌘ + Enter` | 在编辑面板里保存 |
| `Ctrl/⌘ + F` | 在笔记或日记里查找替换 |
| `Alt + Q` | 打开安静模式；回车收进收件箱 |
| `Esc` | 关闭面板、收起侧栏或退出全屏 |
| `Enter` | 提交待办、打卡或安静模式里的一行字 |
| `← / →` | 前一天 / 后一天的日记 |
| `Ctrl/⌘ + 滚轮` | 缩放剪贴板 |
| 旋转时按住 `Shift` | 以 15° 对齐贴纸 |
| `Delete` / 方向键 | 删除或微调选中的贴纸 |
| 剪贴板里按 `B` / `E` | 批注笔 / 橡皮 |

### 仓库地图

```text
.
├─ index.html                  应用外壳与静态首页
├─ inksime-standalone.html     单文件离线版
├─ sw.js                       网络优先的 Service Worker
├─ manifest.webmanifest        PWA 清单
├─ assets/
│  ├─ css/app.css              纸与墨的设计系统
│  ├─ js/                      53 个无依赖的 ES 模块
│  │  ├─ app.js               启动、连接页、路由、命令面板
│  │  ├─ views.js             各页面与编辑器
│  │  ├─ store.js             记录馆、CRUD、同步与合并
│  │  ├─ crypto.js             PBKDF2 + AES-256-GCM
│  │  ├─ backend.js            GitHub 与本机存储适配
│  │  ├─ board.js              无限剪贴板
│  │  ├─ relgraph.js           关系图与 3D 纸球
│  │  ├─ insights.js           日历与统计
│  │  ├─ tutorial.js           新手引导
│  │  ├─ i18n.js               英文界面文案
│  │  └─ demo.js               游客示例数据
│  ├─ audio/ · midi/           可选的环境声与钢琴曲
│  └─ readme/                  本 README 的海报、图标与截图
├─ SEO.md                      收录与语言取舍
└─ LICENSE                     GPL-3.0
```

可以从 [index.html](./index.html)、[crypto.js](./assets/js/crypto.js)、[store.js](./assets/js/store.js)、[backend.js](./assets/js/backend.js)、[board.js](./assets/js/board.js) 或 [relgraph.js](./assets/js/relgraph.js) 读起。收录与语言决策写在 [SEO.md](./SEO.md) 里；音频与 MIDI 的出处分别在 [assets/audio/CREDITS.md](./assets/audio/CREDITS.md) 和 [assets/midi/CREDITS.md](./assets/midi/CREDITS.md)。

### 打不开？先看这里

| 现象 | 可能的原因 | 怎么办 |
| --- | --- | --- |
| 停在启动画面 | 直接双击了 `index.html`（`file://`） | 改开 `inksime-standalone.html`，或用 HTTP 起本地服务器。 |
| 报 `does not provide an export named …` | 缓存里新旧模块拼在了一起 | 应用会自动清缓存重载一次；不行就点失败页的“修复缓存并重载”，或清除站点数据。IndexedDB 不会丢，除非你也勾了它。 |
| 刚部署完还是旧版 | CDN 边缘缓存（最长四小时） | 刷新；着急就 purge CDN。 |
| “没能启动 · 启动超时” | 云端请求挂住，或浏览器存储被拦 | 重试；检查网络 / 代理和浏览器控制台。 |
| 登录后“读取云端超时” | GitHub API 不通 | 检查令牌和网络；数据仍在仓库里。 |
| 一直转圈 | 密文很大或网速很慢 | 最多九秒会回到登录页。 |
| 忘了主密码 | 设计上没有找回 | 无法重置；只能从你保留的 `.inksime` 离线备份包或 JSON 导出恢复。 |

### 参与、致谢与许可

欢迎到 [INKSiME 仓库](https://github.com/Michael-Jinrong-Luo/INKSiME/issues) 提 issue 或 PR。请继续保持：无第三方依赖、本地优先、安静克制。

- **作者：** [Michael J. Luo](https://github.com/Michael-Jinrong-Luo)
- **浏览器扩展：** [INKSiME-Plugins](https://github.com/Michael-Jinrong-Luo/INKSiME-Plugins)
- **技术：** 原生 HTML、CSS、JavaScript；Web Crypto；IndexedDB；Service Worker。字体：Newsreader、Inter Tight、JetBrains Mono、Noto Serif SC，来自 Google Fonts。
- **出处：** [音频](./assets/audio/CREDITS.md) 与 [MIDI](./assets/midi/CREDITS.md)。
- **许可：** [GPL-3.0](./LICENSE)。
- **README 美术：** [`assets/readme/`](./assets/readme/) 里的手绘海报、章节图标和截图排版是为本仓库制作的；截图来自线上游客模式。

站点默认英文，方便搜索收录；连接页和设置里可以切换中文 / English。取舍详见 [SEO.md](./SEO.md)。

<p align="right"><a href="#top">回到顶部 ↑</a> · <a href="#english">English ↑</a></p>
