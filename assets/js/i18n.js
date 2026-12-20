// i18n.js — 中文 / English 两套界面文案。
// 做法：界面本身仍用中文写；切到 en 时把 DOM 里的中文按字典替换（脏活在这里），
// 新功能只要往 DICT_EN 加一条中文 → 英文，不用改页面代码；没加的条目会保持中文（安全降级）。
// 也提供 t(zh, en) 给「需要按语言拼不同语序」的地方直接用。
//
// ============================== 开放窗口（新功能挂英文） ==============================
// 以后新增功能 / 新模块，不需要改本文件，在模块自己的文件里调用即可：
//   import { registerStrings, registerPatterns } from './i18n.js';
//   registerStrings('en', { '原文': 'English' });        // 追加中文→英文词条（等价于往 DICT_EN 加）
//   registerPatterns('en', [[/^还有 (\d+) 条$/, (m) => `${m[1]} more`]]);  // 带数字/变量的句子模板
// 规则：
//   1. 以「中文原文」为 key；界面仍写中文，英文在运行时替换；没加的词条保持中文，不会出现 key 或空白。
//   2. 用户内容（笔记正文、标题、标签、示例数据）不翻；系统块要跳过翻译给它加 data-no-i18n。
//   3. 英文比中文长：新功能的按钮/标签/表头要在 app.css 里加 `html.lang-en ...` 的宽度/换行覆盖，
//      并在手机上（≤760px）实测不溢出、不截断。中文样式不要动。
//   4. 动态日期/数字句子优先写进 registerPatterns，不要拼成多个中文碎片。
//   5. 页面文案更新后可用 window.INKSiME.i18n / 本文件的 DICT_EN 自检；测试见 test96-en-mobile。
// ================================================================================

const I18N_LS = 'inksime.lang';
let i18nLang = 'en';   // 默认英文：Google / Bing 先收录英文页，中文可在 gate / 设置里一键切（存 localStorage）
const i18nSubs = new Set();
const I18N_EXTRA = { en: null };          // 按语言存放 registerStrings() 追加的词条（en 直接指向 DICT_EN）
const I18N_EXTRA_PAT = { en: null };      // 按语言存放 registerPatterns() 追加的模板

export const getLang = () => i18nLang;
export const isEn = () => i18nLang === 'en';
export const onLang = (fn) => { i18nSubs.add(fn); return () => i18nSubs.delete(fn); };

/** 显式翻译：t('中文', 'English')；没给英文就走字典 */
export function t(zh, en) { return i18nLang === 'en' ? (en || DICT_EN[zh] || zh) : zh; }

/* 中 → 英。值可以是字符串，也可以是 (m) => string 的正则模板（见 I18N_PATTERNS）。 */
export const DICT_EN = {
  /* ---- 导航 / 品牌 ---- */
  '总览': 'Overview', '记录': 'Record', '追踪': 'Track', '创作': 'Create', '系统': 'System',
  '今日': 'Today', '日历': 'Calendar', '统计': 'Stats', '关系图': 'Graph',
  '笔记': 'Notes', '待办': 'Tasks', '日记': 'Journal', '时间胶囊': 'Capsules',
  '打卡': 'Habits', '账目': 'Ledger', '收藏': 'Shelf', '健康': 'Health', '成就': 'Achievements',
  '剪贴板': 'Boards', '搜索': 'Search', '设置': 'Settings', '智能清单': 'Smart lists',
  '记录馆': 'Journal', '主题': 'Theme',

  /* ---- 通用按钮 / 操作 ---- */
  '新建': 'New', '新建笔记': 'New note', '新建待办': 'New task', '新建剪贴板': 'New board',
  '编辑': 'Edit', '删除': 'Delete', '保存': 'Save', '取消': 'Cancel', '确定': 'OK', '确认': 'Confirm',
  '完成': 'Done', '关闭': 'Close', '打开': 'Open', '查看': 'View', '导入': 'Import', '导出': 'Export',
  '复制': 'Copy', '复制文字': 'Copy text', '粘贴': 'Paste', '撤销': 'Undo', '重做': 'Redo',
  '清空': 'Clear', '更多': 'More', '更多…': 'More…', '全部': 'All', '返回': 'Back', '好了': 'Done',
  '写第一则': 'Write the first one', '添加第一条': 'Add the first one', '添加第一项': 'Add the first one',
  '添加打卡项': 'Add a habit', '刷新': 'Refresh', '锁定': 'Lock', '退出': 'Exit', '重试': 'Retry',
  '上一步': 'Back', '下一步': 'Next', '结束': 'Finish', '挑模块细看': 'Pick modules',
  '必看': 'Required', '细看': 'Details', '引导': 'Guide',

  /* ---- 顶栏 / 背景声 / 播放条 ---- */
  '背景声': 'Ambient', '环境音': 'Ambient', '钢琴': 'Piano', '我的录音': 'My recordings',
  '试听': 'Preview', '音效试听': 'Sound preview', '音量': 'Volume', '书写音': 'Writing sounds',
  '书写质感': 'Writing texture', '现在播放': 'Now playing', '导入…': 'Import…',
  '选择': 'Choose', '关着': 'Off', '停止': 'Stop', '播放': 'Play', '暂停': 'Pause',
  '上一首': 'Previous', '下一首': 'Next track', '正在数…': 'Counting…',

  /* ---- 页面标题 / 副标题 ---- */
  'Notes · 思考与碎片': 'Notes · thoughts & fragments',
  'Tasks · 把事做完': 'Tasks · get it done',
  'Journal · 一天一页': 'Journal · one page a day',
  'Habits · 每日打卡': 'Habits · daily check-in',
  'Ledger · 钱的去向': 'Ledger · where money goes',
  'Shelf · 书影音与摘录': 'Shelf · books, films & music',
  'Capsules · 写给以后': 'Capsules · letters to later',
  'Search · 全部记录': 'Search · everything',
  'Settings · 设置': 'Settings',
  'Health · 身体记录': 'Health · body log',

  /* ---- 空态 / 提示 ---- */
  '还没有笔记。第一句往往最难，也最值得。': 'No notes yet. The first sentence is the hardest — and the most worth it.',
  '清单是空的。享受这一刻。': 'The list is empty. Enjoy it.',
  '还没有打卡项。从最小的一件开始：喝水、读书、早睡。': 'No habits yet. Start with the smallest one: water, a few pages, sleep early.',
  '这个月还没有支出记录。': 'No expenses this month.',
  '书架还是空的。记下正在读的书、想看的电影。': 'Your shelf is empty. Add what you are reading or meaning to watch.',
  '还没有内嵌的图片。': 'No embedded images yet.',
  '还没有快照。下一次同步之后，这里会出现可以回退的版本。': 'No snapshots yet. After the next sync, versions you can roll back to will appear here.',
  '填入一条示例': 'Insert an example', '已填入一条示例，随时可以删': 'Example inserted — delete it any time',
  '示例没填进去': 'Could not insert the example',

  /* ---- 设置页 ---- */
  '导出 / 导入': 'Export / Import', '离线备份包': 'Offline backup', '更换存储位置': 'Change storage',
  '加密': 'Encryption', '闲置自动锁定': 'Auto-lock when idle', '访问令牌': 'Access token',
  '现在锁定': 'Lock now', '书写与操作音': 'Writing & action sounds', '深色模式': 'Dark mode',
  '强调色': 'Accent color', '标签页图标': 'Tab icon', '阅读字号': 'Reading size',
  '到期提醒': 'Due reminders', '那年今日': 'On this day', '拆封方式': 'Unsealing style',
  '记录体检': 'Library checkup', '快捷键': 'Shortcuts', '使用说明': 'Guide',
  '重看一遍': 'Watch again', '图片盘点': 'Image inventory', '退出游客模式': 'Exit guest mode',
  '断开此设备': 'Disconnect this device', '删除云端数据': 'Delete cloud data',
  '新手引导': 'Tutorial', '概览': 'Overview', '挑模块': 'Pick modules',
  '外观与提醒': 'Appearance & reminders', '本机快照': 'Local snapshots', '附件': 'Attachments',
  '危险操作': 'Danger zone', '语言': 'Language',
  '跟随你的阅读习惯': 'Follow your reading habit',
  '全站字号，会一起放大缩小': 'Scales the whole site',
  '重看一遍，忘记的时候随时回来': 'Watch again whenever you forget',
  '中文 / English': '中文 / English',
  '界面语言': 'Interface language', '切换后立刻生效，不用刷新': 'Applies immediately, no reload',

  /* ---- 背景声选择器 ---- */
  '先选声源，再选作曲家或地点': 'Pick a source, then a composer or place',
  '先选声源：环境音是现场生成的；钢琴按作曲家分，点进去再挑曲子。': 'Pick a source first — ambience is generated live; piano is grouped by composer.',
  '点一位作曲家 / 一个地点，再挑具体的曲子。': 'Pick a composer or a place, then choose a piece.',
  '只在这台机器上播放，不上传；本机曲目可以随时删。': 'Plays on this device only, never uploaded; local tracks can be removed any time.',
  '雨': 'Rain', '风': 'Wind', '壁炉': 'Fireplace',
  '自然': 'Nature', '我的环境音': 'My ambience', '我的钢琴': 'My piano', '录音': 'Recordings',
  '未署名': 'Uncredited', '未分组': 'Ungrouped', '本机': 'local',
  '收进背景声': 'Add to ambient', '收下并播放': 'Add & play', '名称': 'Name', '声源': 'Source',
  '作曲家': 'Composer', '分组 / 地点': 'Group / place',
  '给它起个名字': 'Give it a name', '可选，比如 肖邦': 'Optional, e.g. Chopin',
  '可选，比如 书房、雨、夜曲': 'Optional, e.g. study, rain, nocturne',
  '这些信息只用来整理和查找；留空也能收，之后会归到「未分组」。': 'Only used for organizing and search. You can leave these blank.',
  'MIDI 会按谱子分左右手弹；文件只留在这台机器上': 'MIDI plays both hands from the score; files stay on this device',

  /* ---- 编辑器 / 通用 ---- */
  '标题': 'Title', '正文': 'Body', '标签': 'Tags', '已完成': 'Done', '未完成': 'Open',
  '今天': 'Today', '明天': 'Tomorrow', '昨天': 'Yesterday', '全部记录': 'All',
  '搜索': 'Search', '在输入框里按 ? 会正常打出问号，不会弹这张表': 'Press ? inside inputs to type it normally',

  /* ---- 教程（概览 / 模块标题） ---- */
  '五分钟认识这里': 'Get to know this place in five minutes',
  '导航、写一条、搜一次': 'Navigate, write one note, search once',
  '左边是导航': 'The sidebar is your map',
  '按「记录 / 追踪 / 回顾」分组，一个模块只做一件事。先点一下「笔记」。': 'Grouped into Record / Track / Overview — one module, one job. Click “Notes” first.',
  '点一下左边的「笔记」': 'Click “Notes” on the left',
  '从这里开始写': 'Start writing here',
  '「新建」会先给你几张骨架：空白、清单、读书笔记。挑一张就行，写完随时能改。': '“New” offers a few skeletons: blank, checklist, reading notes. Pick one — you can always change it.',
  '点一下「新建」': 'Click “New”',
  '挑一张纸': 'Pick a sheet',
  '左边第一张是空白，右边还有清单和读书笔记的骨架。骨架只是起手式，不是格式。': 'The first one is blank; the rest are checklist and reading-note skeletons. They are starting points, not formats.',
  '点一下第一张「空白」': 'Click the first “Blank” card',
  '先写一个标题': 'Write a title first',
  '标题只有一行，随便打几个字。正文、标签、时间地点都在下面，用不上就空着。': 'A title is one line — just type a few words. Body, tags, time and place are below; leave them empty if you do not need them.',
  '在标题里打几个字': 'Type a few words in the title',
  '写完点完成': 'Tap Done when finished',
  '内容加密后写进你自己的仓库。中途关掉也不怕，草稿还在。': 'Everything is encrypted and saved to your own repo. Close it midway — the draft stays.',
  '点「完成」': 'Click “Done”',
  '找东西用这里': 'Find things here',
  '搜索（⌘K / Ctrl+K）能搜笔记、日记、账目、贴纸，也能直接跳到某个页面。先点开看看。': 'Search (⌘K / Ctrl+K) finds notes, journals, ledger entries, stickers — and jumps to pages. Try it.',
  '点一下搜索': 'Click Search',
  '就到这儿': 'That is it',
  '忘了也没关系：设置 → 新手引导 随时能重看，详细版还能只挑一个模块。': 'If you forget, Settings → Tutorial lets you watch again; the detailed guide lets you pick one module.',
  '笔记': 'Notes', '日记': 'Journal', '待办': 'Tasks', '打卡': 'Habits', '账目': 'Ledger',
  '收藏': 'Shelf', '关系图': 'Graph', '成就': 'Achievements', '剪贴板': 'Boards', '设置': 'Settings',
  '列表、骨架、标题、正文、标签': 'List, skeletons, title, body, tags',
  '一天一页、翻页、日历': 'One page a day, paging, calendar',
  '快记语法、优先级、完成': 'Quick syntax, priority, done',
  '格子、连续、豁免、主动打卡': 'Cells, streaks, freezes, ad-hoc check-in',
  '记一笔、定期账单、未来 12 个月': 'One entry, recurring bills, next 12 months',
  '书影音、状态、年度片单': 'Books/films/music, status, yearly list',
  '小窗、波纹、找路连线': 'Preview, wave, path & links',
  '点数、隐藏线索、豁免': 'Points, hidden hints, freezes',
  '主题、背景声、快照、重看教程': 'Theme, ambient, snapshots, retake guide',
  '建一块板、贴纸、连线、返回': 'Create a board, stickers, links, go back',

  /* ---- 关系图 / 剪贴板等常见按钮 ---- */
  '右键换中心': 'Right-click to re-center',
  '在任意一张纸上点右键，它就到中间，周围的连线跟着重排；双击也行。': 'Right-click any card to bring it to the center and re-layout the lines; double-click works too.',
  '先建一块': 'Create a board',
  '点「新建剪贴板」，给它起个名字（比如灵感墙、旅行）。': 'Click “New board” and give it a name (e.g. Ideas, Travel).',
  '这是画布': 'This is the canvas',
  '灰色的这片就是桌面：贴纸可以拖来拖去，滚轮缩放，空白处拖动是平移。': 'This is the desktop: drag stickers around, scroll to zoom, drag empty space to pan.',
  '加贴纸': 'Add a sticker',
  '点「贴纸」会打开素材：文字、便签、图片、待办、连线…挑一个放到板上。': '“Sticker” opens the palette: text, notes, images, to-dos, links — pick one to place.',
  '改个名字': 'Rename it',
  '顶上的输入框能直接改名；名字会出现在列表和搜索里。': 'Rename it right in the top input; the name shows in lists and search.',
  '给它改个名字': 'Rename it',
  '回到列表': 'Back to the list',
  '左上角返回；每块板会记住自己的缩放和位置。': 'Back via the top-left arrow; each board remembers its zoom and position.',

  /* ---- 确认框 / 提示 ---- */
  '取消': 'Cancel', '删掉': 'Delete', '删除这首？': 'Remove this track?',
  '只从这台机器移除，不影响别的。': 'Removed from this device only.',
  '背景声换了': 'Ambient changed', '背景声停了': 'Ambient stopped',
  '收好了，正在放': 'Added — playing now', '请先勾一段': 'Pick at least one',
  '没有拿到通知权限': 'Notification permission not granted',
  '这个浏览器不支持通知': 'This browser does not support notifications',
};

/* 带数字 / 变量的句子用模板翻 */
const I18N_PATTERNS = [
  [/^(\d+)\s*条笔记$/i, (m) => `${m[1]} notes`],
  [/^(\d+)\s*条$/i, (m) => `${m[1]} items`],
  [/^(\d+)\s*项$/i, (m) => `${m[1]} items`],
  [/^(\d+)\s*张$/i, (m) => `${m[1]} cards`],
  [/^(\d+)\s*篇$/i, (m) => `${m[1]} entries`],
  [/^(\d+)\s*天$/i, (m) => `${m[1]} days`],
  [/^(\d+)\s*个$/i, (m) => `${m[1]}`],
  [/^连续\s*(\d+)\s*天$/i, (m) => `${m[1]}-day streak`],
  [/^(\d+)\s*月\s*(\d+)\s*日$/i, (m) => `${Number(m[1])}/${Number(m[2])}`],
  [/^今天\s*·\s*(.+)$/i, (m) => `Today · ${m[1]}`],
  [/^昨天\s*·\s*(.+)$/i, (m) => `Yesterday · ${m[1]}`],
  [/^还有\s*(\d+)\s*条…$/i, (m) => `${m[1]} more…`],
  [/^等\s*(\d+)\s*处$/i, (m) => `+${m[1]} more`],
  [/^等\s*(\d+)\s*笔$/i, (m) => `+${m[1]} more`],
  [/^(\d+)\s*项$/i, (m) => `${m[1]} items`],
  [/^(\d+)\s*\/\s*(\d+)\s*完成$/i, (m) => `${m[1]}/${m[2]} done`],
  [/^已开启 · 关闭$/i, () => 'On · Turn off'],
  [/^开启$/i, () => 'On'],
];

function dictFor(lang) {
  // en 直接走 DICT_EN（registerStrings('en', …) 也合并进它）；其它语言走登记表
  return lang === 'en' ? DICT_EN : (I18N_EXTRA[lang] || null);
}
function patternsFor(lang) {
  return lang === 'en' ? I18N_PATTERNS : (I18N_EXTRA_PAT[lang] || []);
}

/** 名字类（如默认访客名）：英文模式下有对应就换掉，没有就原样 */
export function trName(v) {
  const s = String(v == null ? '' : v).trim();
  const d = dictFor(i18nLang);
  return d && Object.prototype.hasOwnProperty.call(d, s) ? d[s] : v;
}

/** 翻一段纯文字；翻不出就返回 null（保持中文） */
export function tr(text) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (!s || !/[\u4e00-\u9fa5]/.test(s)) return null;
  const look = i18nLang === 'zh' ? 'en' : i18nLang;   // 中文模式下 tr() 仍可用于自检英文覆盖
  const d = dictFor(look);
  if (d && Object.prototype.hasOwnProperty.call(d, s)) {
    const v = d[s];
    return typeof v === 'function' ? v([s]) : v;
  }
  for (const [re, fn] of patternsFor(look)) {
    const m = re.exec(s);
    if (m) return fn(m);
  }
  return null;
}

/* ---------- 开放窗口：registerStrings / registerPatterns ----------
   registerStrings(lang, dict)：追加 中文→英文 词条。也兼容 registerStrings(dict)（默认 en）。
   registerPatterns(lang, list)：追加 [RegExp, (m)=>string] 模板，排在内置模板之前匹配。
   返回实际登记条数；非法入参静默忽略，不影响启动。 */
export function registerStrings(lang, dict) {
  if (lang && typeof lang === 'object') { dict = lang; lang = 'en'; }
  if (!lang || !dict || typeof dict !== 'object') return 0;
  const key = String(lang).toLowerCase();
  if (key === 'zh') return 0;                 // 中文是源语言，不需要字典
  let target;
  if (key === 'en') target = DICT_EN;
  else target = (I18N_EXTRA[key] = I18N_EXTRA[key] || {});
  let n = 0;
  for (const [src, out] of Object.entries(dict)) {
    if (typeof out !== 'string' && typeof out !== 'function') continue;
    target[src] = out; n++;
  }
  return n;
}

export function registerPatterns(lang, list) {
  if (lang && Array.isArray(lang)) { list = lang; lang = 'en'; }
  if (!lang || !Array.isArray(list)) return 0;
  const key = String(lang).toLowerCase();
  if (key === 'zh') return 0;
  const target = key === 'en' ? I18N_PATTERNS : (I18N_EXTRA_PAT[key] = I18N_EXTRA_PAT[key] || []);
  let n = 0;
  for (const item of list) {
    if (!Array.isArray(item) || !(item[0] instanceof RegExp) || typeof item[1] !== 'function') continue;
    target.unshift(item); n++;
  }
  return n;
}

/** 已经登记了多少英文词条（自检 / 文档用） */
export function i18nStats() {
  return { lang: i18nLang, dict: Object.keys(DICT_EN).length, patterns: I18N_PATTERNS.length, extraLangs: Object.keys(I18N_EXTRA).filter((k) => k !== 'en' && I18N_EXTRA[k]) };
}

const I18N_SKIP = '[contenteditable="true"], textarea, input, script, style, code, pre, .md, .iw-body, .stk-text, .note-title-input, [data-no-i18n]';

let i18nBusy = false;

/** 把 root 里的中文按字典换成英文（只动文本节点与 placeholder/title/aria-label） */
export function translateDom(root = document.body) {
  if (i18nLang !== 'en' || !root || i18nBusy) return;
  i18nBusy = true;
  try {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!n.nodeValue || !/[\u4e00-\u9fa5]/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        const p = n.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        // .md 里是用户正文不翻；但放在 .md 里的系统空态小句（如即时窗「没有备注。」）仍要翻
        if (p.closest(I18N_SKIP) && !p.closest('.iw-none, .md-toc-empty')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const raw = n.nodeValue;
      const lead = (raw.match(/^\s*/) || [''])[0];
      const tail = (raw.match(/\s*$/) || [''])[0];
      const core = raw.trim().replace(/\s+/g, ' ');
      const en = tr(core);
      if (en && en !== core) n.nodeValue = lead + en + tail;
    }
    // 某些词在不同位置意思不同（如「中」：对齐=Center，字号=Medium）：
    // 元素上写 data-i18n-en="Medium" 就按它翻，优先级高于字典。只处理纯文本元素。
    root.querySelectorAll('[data-i18n-en]').forEach((el) => {
      if (el.closest('[data-no-i18n]') || el.matches('input, textarea, [contenteditable="true"]')) return;
      if (el.children.length) return;
      const v = el.getAttribute('data-i18n-en');
      if (v && el.textContent.trim() !== v) el.textContent = v;
    });
    root.querySelectorAll('[placeholder],[title],[aria-label],[data-placeholder]').forEach((el) => {
      if (el.closest('[data-no-i18n]')) return;
      const inMd = !!el.closest('.md');
      for (const at of ['placeholder', 'title', 'aria-label', 'data-placeholder']) {
        if (inMd && at !== 'aria-label') continue;
        const v = el.getAttribute(at);
        if (!v || !/[\u4e00-\u9fa5]/.test(v)) continue;
        const en = tr(v.trim());
        if (en && en !== v.trim()) el.setAttribute(at, en);
      }
    });
  } finally {
    i18nBusy = false;
  }
}

/** 切换语言：写 localStorage、改 html 属性、通知订阅者 */
export function setLang(next) {
  i18nLang = next === 'en' ? 'en' : 'zh';
  try { localStorage.setItem(I18N_LS, i18nLang); } catch { /* 私密模式 */ }
  applyLang();
  for (const fn of [...i18nSubs]) { try { fn(i18nLang); } catch { /* ignore */ } }
}

export function applyLang() {
  const el = document.documentElement;
  el.lang = i18nLang === 'en' ? 'en' : 'zh-CN';
  el.classList.toggle('lang-en', i18nLang === 'en');
  try { document.title = i18nLang === 'en' ? 'INKSiME · A private journal' : 'INKSiME · 私人记录馆'; } catch { /* ignore */ }
  if (i18nLang === 'en') translateDom(document.body);
}

let i18nStarted = false;
export function initI18n() {
  if (i18nStarted) { applyLang(); return; }
  i18nStarted = true;
  try {
    const v = localStorage.getItem(I18N_LS);
    if (v === 'en' || v === 'zh') i18nLang = v;
    else {
      // 没有存过语言：`?lang=zh` 仅供调试 / 测试用，默认英文
      const qp = new URLSearchParams(location.search).get('lang');
      i18nLang = qp === 'zh' ? 'zh' : 'en';
    }
  } catch { i18nLang = 'en'; }
  applyLang();
  // 新渲染出来的 DOM 自动补翻（覆盖弹层、toast、列表刷新）
  const obs = new MutationObserver(() => {
    if (i18nLang !== 'en' || i18nBusy) return;
    requestAnimationFrame(() => { if (i18nLang === 'en') translateDom(document.body); });
  });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
}

/* ---- 第二批：首页 / 账户 / 常用短语（开放式，继续往上加即可） ---- */
Object.assign(DICT_EN, {
  '夜深了': 'Late night', '早上好': 'Good morning', '上午好': 'Good morning', '午安': 'Good afternoon',
  '下午好': 'Good afternoon', '晚上好': 'Good evening',
  '游客模式 ·': 'Guest mode ·', '不会保存任何东西': 'nothing is saved', '，刷新即清空': ', cleared on reload',
  '创建我自己的记录馆 →': 'Create my own journal →', '创建我的记录馆': 'Create my journal',
  '游客': 'Guest', '体验中': 'Trying out', '记录总数': 'Total records', '封存中': 'Sealed',
  '数据体积': 'Data size', '加密方案': 'Encryption', '账户': 'Account', '更换密码': 'Change password',
  '随手记一条… 回车保存': 'Jot something… Enter to save', '快速记录': 'Quick capture', '记下': 'Save',
  '全部记录': 'All records', '近七日新增': 'New in 7 days', '连续记录': 'Writing streak',
  '本月支出': 'Spent this month', '定期账单': 'Recurring bills', '记一笔': 'Add entry',
  '今日打卡': 'Today\'s habits', '今日日记': 'Today\'s journal', '最近笔记': 'Recent notes',
  '空白的一天，也值得一句。': 'An empty day still deserves a line.', '写点什么': 'Write something',
  '休息日中': 'Rest day', '今天不想记': 'Skip today', '去写': 'Write', '继续': 'Continue',
  '今天没有待办，很好。': 'No tasks today — nice.', '还没有习惯，去添加一个。': 'No habits yet — add one.',
  '添加': 'Add', '未命名': 'Untitled', '无标题': 'Untitled', '已逾期': 'overdue', '今天到期': 'due today',
  '主动做了': 'Also did', '写日记': 'Write journal', '专注': 'Focus', '开始': 'Start',
  '暂停': 'Pause', '选一件待办，开始': 'Pick a task, then start', '25 分钟': '25 min',
  '重温': 'Rediscover', '换一条': 'Another', '四行': 'In four lines', '去看看': 'Take a look',
  '还有': 'in', '账目': 'Ledger', '待办': 'Tasks', '打卡': 'Habits', '日记': 'Journal', '字': 'chars',
  '全部': 'All', '休息日': 'Rest day', '今天': 'Today',
});

I18N_PATTERNS.unshift(
  [/^(夜深了|早上好|上午好|午安|下午好|晚上好)，(.+)$/, (m) => `${DICT_EN[m[1]] || m[1]}, ${DICT_EN[m[2]] || m[2]}`],
  [/^还有\s*(\d+)\s*天$/, (m) => `in ${m[1]} days`],
  [/^已过期\s*(\d+)\s*天$/, (m) => `${m[1]} days overdue`],
  [/^(\d+)\s*天前写的$/, (m) => `written ${m[1]} days ago`],
  [/^(\d+)\s*天前$/, (m) => `${m[1]} days ago`],
  [/^(\d+)\s*分钟$/, (m) => `${m[1]} min`],
  [/^(\d+)\s*字$/, (m) => `${m[1]} chars`],
);


/* ---- 第三批：首页卡片 / 日期 ---- */
Object.assign(DICT_EN, {
  '支出': 'Spent', '选一条待办，开始': 'Pick a task, then start', '结束并记时': 'Stop & log',
  '结束时会把分钟数写进「实际用时」': 'Minutes go to “actual time” when you stop',
  '天': 'days', '重逢': 'Rediscover', '昨天 ·': 'Yesterday ·', '昨天': 'Yesterday',
  '已逾期': 'overdue', '逾期': 'overdue', '今天到期': 'due today', '休息日': 'Rest day',
  '把一天写成四行：做了什么、学到什么、哪里还可以更好。': 'Four lines a day: what you did, what you learned, what could be better.',
  '此刻': 'One Moment', '换个说法': 'Another', '再来一条': 'Another', '写下来': 'Write it down',
  '全部完成': 'All done', '已完成': 'Done', '重要': 'Important', '紧急': 'Urgent',
});

const I18N_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const I18N_WD = { '星期一': 'Mon', '星期二': 'Tue', '星期三': 'Wed', '星期四': 'Thu', '星期五': 'Fri', '星期六': 'Sat', '星期日': 'Sun', '星期天': 'Sun' };

I18N_PATTERNS.unshift(
  [/^(\d{4})年(\d{1,2})月(\d{1,2})日?\s*·\s*(星期.)$/, (m) => `${I18N_WD[m[4]] || m[4]}, ${I18N_MON[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`],
  [/^(\d{4})年(\d{1,2})月(\d{1,2})日$/, (m) => `${I18N_MON[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`],
  [/^逾期\s*(\d+)\s*天$/, (m) => `${m[1]} days overdue`],
  [/^昨天\s*·\s*(.+)$/, (m) => `Yesterday · ${m[1]}`],
);

/* ---- 第四批：设置页账户 / 存储 ---- */
Object.assign(DICT_EN, {
  '你正在': 'You are in ', '游客模式': 'guest mode', '：可以随意体验所有功能，但': ': try everything, but ',
  '，刷新即清空。': ', cleared on reload.', '存储': 'Storage',
  '只在这个标签页里，刷新即清空': 'This tab only — cleared on reload',
  '这份示例数据只存在当前标签页的内存里，关闭或刷新就没了。想真正保存，需要连接一个 GitHub 私有仓库。': 'This sample data lives in this tab’s memory only — closing or reloading clears it. To keep things for real, connect a private GitHub repo.',
  '游客 · 数据不落盘，也不需要密码': 'Guest · nothing is saved, no password needed',
  '退出游客模式': 'Exit guest mode', '数据不落盘': 'nothing is saved',
});

/* ---- 第五批：各模块界面（笔记 / 待办 / 日记 / 打卡 / 账目 / 收藏 / 胶囊 / 剪贴板 / 关系图 / 成就 / 健康） ---- */
Object.assign(DICT_EN, {
  /* 笔记 */
  '搜索标题、正文或标签': 'Search title, body or tags', '搜索笔记': 'Search notes', '退出选择': 'Cancel selection',
  '先选几篇': 'Select some notes first', '加一个标签': 'Add a tag', '比如 读书 / 工作': 'e.g. reading / work',
  '至少选两篇才能合并': 'Pick at least two to merge', '合并': 'Merge',
  '删除后可以从备份里找回来，但这里不保留副本。': 'Deleted items can be restored from a backup, but no copy is kept here.',
  '已删除': 'Deleted', '加密分享': 'Encrypted share', '对方需要这个口令才能打开': 'They need this passphrase to open it',
  '生成文件': 'Generate file', '恢复备份': 'Restore backup', '从 .inksime 文件恢复': 'Restore from a .inksime file',
  '请输入备份口令': 'Enter the backup passphrase', '空笔记': 'Empty notes',
  '没有标题也没有正文，大概率是误点「新建」留下的': 'No title, no body — probably from an accidental “New”',
  '清理': 'Clean', '它们没有任何内容，删除不影响别的记录。': 'They have no content; deleting does not affect anything else.',
  '半年没动过的笔记': 'Notes untouched for 6 months', '既没改过也没看过，可以考虑删掉或归档': 'Never edited or opened — consider deleting or archiving',
  '空剪贴板': 'Empty boards', '建了但一张贴纸都没放过': 'Created but no sticker placed',
  '贴纸过多的剪贴板': 'Boards with too many stickers', '超过 60 张，打开和保存都会变慢': 'Over 60 stickers slows opening and saving',
  '没有截止日期的待办': 'Tasks without a due date', '它们会一直留在「随时」里，容易被忘掉': 'They stay in “Anytime” and are easy to forget',
  '没有时刻的记录': 'Records without a time', '补上时间，它们才会出现在「记录时段」和当天的顺序里': 'Add a time so they appear in time slots and daily order',
  '积压的待办': 'Backlogged tasks', '逾期超过两周，大概已经不想做了': 'Overdue by two weeks — probably not going to happen',
  '指向已删内容的引用': 'References to deleted items', '体积过大的图片 / 正文': 'Oversized images / bodies',
  '单条超过约 1MB，同步和打开都会变慢；可以换一张小一点的图': 'Over ~1MB each slows sync and opening; try a smaller image',
  '重复的标签': 'Duplicate tags', '记录体检': 'Library checkup', '没发现问题': 'No issues found',
  '干净得很，没什么要收拾的。': 'All clean — nothing to tidy.', '收拾好了': 'Tidied up',
  '这条笔记不在了': 'This note is gone', '这条还封存着': 'This note is still sealed',
  '画一条白线': 'Draw a white line', '一封没有标题的信': 'A letter with no title', '这封信里一个字也没写。': 'This letter has not a single word.',
  '展开笔记': 'Expand note', '从侧边冒出来': 'Slides in from the side', '知道了': 'Got it', '关系': 'Links', '大纲': 'Outline',
  '已保存': 'Saved', '尚未保存': 'Unsaved', '点一下设置写作目标': 'Click to set a writing goal',
  '置顶': 'Pin', '在正文里查找 / 替换（⌘F）': 'Find / replace in body (⌘F)', '版本时光机': 'Version history',
  '插入图片': 'Insert image', 'Markdown 源码（⌘/Ctrl+↩ 看效果）': 'Markdown source (⌘/Ctrl+↩ preview)',
  '导出 / 打印': 'Export / print', '阅读模式': 'Reading mode', '编辑笔记': 'Edit note', '新建笔记': 'New note',
  '写成稿': 'Finished draft', '添加标签，回车': 'Add tag, Enter', '一则笔记': 'A note', '已保存 ·': 'Saved ·',
  '0 字': '0 words', '自动': 'Auto', '刚引用的东西没了': 'The cited item is gone', '已置顶': 'Pinned',
  '已取消置顶': 'Unpinned', '预览': 'Preview', '富文本（右键排版）': 'Rich text (right-click to format)',

  /* 待办 / 日记 */
  '要做的事… 回车添加': 'Something to do… Enter to add', '新待办': 'New task', '重要 · 紧急': 'Important · Urgent',
  '现在做': 'Do now', '拖到这里：优先级变紧急，截止今天': 'Drop here: urgent, due today',
  '接下来': 'Next', '随时': 'Anytime', '紧急': 'Urgent', '重要': 'Important', '编辑待办': 'Edit task',
  '要做的事': 'What to do', '加一条子任务，回车（比如：查资料）': 'Add a subtask, Enter (e.g. look it up)',
  '子任务': 'Subtasks', '删掉': 'Remove', '内容不能为空': 'Content cannot be empty', '删除这项待办？': 'Delete this task?',
  '全部完成子任务': 'Complete all subtasks', '每天': 'Daily', '每周': 'Weekly', '每月': 'Monthly',
  '上个月': 'Last month', '下个月': 'Next month', '在哪': 'Where', '和谁': 'With whom',
  '从这里往下写… 输入 /n 引用笔记': 'Write here… type /n to cite a note', '已引用到这一天': 'Cited to this day',
  '日记提示语': 'Journal prompt', '留空就每天自动换一句': 'Leave blank to rotate daily', '富文本': 'Rich text',

  /* 打卡 */
  '习惯打卡': 'Habits', '今天全勤，漂亮。': 'All done today — nice.', '坚持的本质是不要连续断两次。': 'The point is never to miss twice.',
  '今天没有到期的打卡，休息也是习惯的一部分。': 'Nothing due today — rest is part of the habit.',
  '先加一件最想坚持的小事。': 'Add one small thing you want to keep up.', '查看打卡日历': 'Open check-in calendar',
  '少一次': 'One fewer', '删掉这条': 'Remove this', '新的打卡项… 回车添加': 'New habit… Enter to add', '新打卡项': 'New habit',
  '昨天已经记成休息日了': 'Yesterday is already a rest day', '已经没有豁免次数了': 'No freezes left',
  '昨天记成休息日，连续没断': 'Yesterday marked as a rest day — streak intact',
  '删掉这条主动打卡？': 'Remove this ad-hoc check-in?', '主动打卡': 'Ad-hoc check-in',
  '今天刚好做了，不在计划里': 'Did it today, not on the plan', '比如：跑了 3 公里 / 修好了台灯': 'e.g. ran 3 km / fixed the lamp',
  '一句话，比如：绕湖一圈': 'One line, e.g. a loop around the lake', '写一句做了什么': 'One line about what you did',
  '记下了 · 今天这件事': 'Logged — today’s thing', '打卡日历': 'Check-in calendar', '生病': 'Sick', '出差 / 出门': 'Travel / away',
  '就是忘了': 'Simply forgot', '已记下': 'Logged', '清掉这个说明': 'Clear this note', '已清掉': 'Cleared',
  '打卡项设置': 'Habit settings', '每天一次': 'Once a day', '一天要计数（比如喝水 8 杯）': 'Count per day (e.g. 8 glasses of water)',
  '每隔几天一次（比如理发）': 'Every few days (e.g. haircut)', '一句话，断更的时候用得上': 'One line to explain a break',
  '名字不能为空': 'Name cannot be empty', '删除这个打卡项？': 'Delete this habit?', '全部打卡记录会一起删除。': 'All check-in history will be deleted.',

  /* 账目 */
  '付款方式 / 时间 / 地点 / 和谁': 'Payment / time / place / with whom', '金额': 'Amount', '备注（可选）': 'Note (optional)',
  '这笔金额是 0，先改一下': 'This amount is 0 — change it first', '细节 −': 'Details −', '细节 +': 'Details +',
  '请输入金额': 'Enter an amount', '已记账': 'Entry saved', '删除这笔记账？': 'Delete this entry?', '改这一笔': 'Edit entry',
  '支出': 'Spent', '收入': 'Income', '账户间转账': 'Transfer between accounts', '金额不对': 'Invalid amount',
  '转出和转入不能是同一个账户': 'Source and destination cannot be the same account', '转账': 'Transfer',
  '月度预算': 'Monthly budget', '留空表示不限制': 'Leave blank for no limit', '预算已保存': 'Budget saved',
  '现金': 'Cash', '微信': 'WeChat', '支付宝': 'Alipay', '银行卡': 'Bank card', '信用卡': 'Credit card',
  '账户': 'Accounts', '余额 = 起始余额 + 之后记的收支': 'Balance = opening balance + later entries',
  '完成': 'Done', '改账户': 'Edit account', '新建账户': 'New account',
  '起始余额改大改小都不会动历史流水': 'Changing the opening balance never touches history',
  '先填一个现在的余额': 'Enter the current balance first', '现金 / 微信 / 工资卡': 'Cash / WeChat / salary card',
  '取消归档': 'Unarchive', '归档': 'Archive', '给账户起个名字': 'Name the account', '对账': 'Reconcile',
  '至少要有两个账户才能转账': 'Need at least two accounts to transfer', '不算收入也不算支出': 'Neither income nor expense',
  '比如：取现 / 还信用卡': 'e.g. cash withdrawal / card payment', '已转账': 'Transfer saved', '改定期账单': 'Edit recurring bill',
  '新的定期账单': 'New recurring bill', '到期前 3 天会在今日页提醒': 'Reminds you on Today 3 days before due',
  '房租 / 视频会员 / 还信用卡': 'Rent / streaming / card payment', '居住': 'Home', '每年': 'Yearly',
  '给它起个名字': 'Give it a name', '删掉这条定期？': 'Delete this recurring bill?', '已经记下的账不会删。': 'Existing entries stay.',
  '定期账单': 'Recurring bills', '餐饮': 'Food', '交通': 'Transport', '购物': 'Shopping', '娱乐': 'Fun', '医疗': 'Health',
  '学习': 'Learning', '人情': 'Gifts', '宠物': 'Pets', '旅行': 'Travel', '订阅': 'Subscriptions', '其他': 'Other',
  '工资': 'Salary', '奖金': 'Bonus', '投资': 'Investment', '红包': 'Red packet', '报销': 'Reimburse', '副业': 'Side income',

  /* 收藏 / 胶囊 */
  '今年还没有完成的收藏': 'Nothing finished this year yet', '这一年的片单': 'This year’s shelf',
  '已复制': 'Copied', '复制失败': 'Copy failed', '已生成分享文件': 'Share file generated',
  '编辑收藏': 'Edit item', '添加收藏': 'Add item', '一条收藏': 'An item', '空格分隔': 'Space-separated',
  '先写一句，再贴到剪贴板': 'Write a line, then copy to clipboard', '写一句，或者填个进度': 'A line, or a progress note',
  '标题不能为空': 'Title cannot be empty', '从收藏中移除？': 'Remove from shelf?',
  '到期': 'Due', '开启': 'On', '拆封': 'Unseal', '还有一封信在等你': 'A letter is waiting for you',
  '有信到了': 'A letter has arrived', '现在没有封存中的胶囊': 'No sealed capsules right now',
  '到期的那几封已经在下面了，拆开就不会再合上。': 'Due letters are below — once opened, they never close again.',
  '写下此刻的想法，定一个未来的时刻。到期之前，连你自己也看不到。': 'Write down a thought, seal it until a future moment. Even you cannot see it before then.',
  '写第一封': 'Write the first one', '可以拆了': 'Ready to open', '1 小时后': 'In 1 hour', '明天此刻': 'This time tomorrow',
  '一周后': 'In a week', '一个月后': 'In a month', '一年后': 'In a year', '给未来的自己一句话': 'A line to your future self',
  '在哪写的': 'Written where', '改这封胶囊': 'Edit capsule', '封一封新的': 'Seal a new one', '精确到秒': 'Exact to the second',
  '这个时间已经过去了': 'That time has passed', '选一个未来的时刻': 'Pick a future moment', '请选一个封存时间': 'Choose a seal time',
  '封存时间要在未来': 'Seal time must be in the future', '至少写一句': 'Write at least one line', '类型': 'Type',
  '早于': 'Before', '晚于': 'After', '未排期': 'Unscheduled', '贴纸': 'Sticker',
  '剪贴板 · 点开定位到这张纸': 'Board · click to locate this card',

  /* 剪贴板 / 关系图 */
  '找一块板子（名字 / 里面写的字）…': 'Find a board (name / text inside)…', '清掉': 'Clear', '卡片': 'Cards',
  '目录': 'Outline', '块板子': 'boards', '未命名剪贴板': 'Untitled board', '重命名': 'Rename', '删除「': 'Delete “',
  '这块板子上的贴纸会一起删除，无法恢复。': 'All stickers on this board will be deleted permanently.',
  '例如：灵感墙、旅行、读书笔记': 'e.g. Ideas, Travel, Reading', '取消勾选': 'Uncheck', '勾选': 'Check',
  '代码已复制': 'Code copied', '浏览器不允许写剪贴板': 'Browser blocks clipboard writes',
  '先把它改成 http(s) 开头的地址': 'Change it to an http(s) URL first', '清单': 'Checklist', '写一句说明': 'Add a note',
  '已读': 'Read', '加急': 'Urgent', '已归档': 'Archived', '这周': 'This week',
  '回到上一个中心（Esc）': 'Back to previous center (Esc)', '随便走到一张相连的纸': 'Jump to a connected card',
  '自动漫游：每 4 秒沿最强的一根线走一步': 'Auto-walk: follow the strongest link every 4s',
  '导出这张图（SVG / PNG / 海报）': 'Export this graph (SVG / PNG / poster)', '和另一张纸比一比': 'Compare with another card',
  '换一个中心：搜标题或正文…': 'New center: search title or body…', '打开这条记录': 'Open this record',
  '拖拽旋转 · 滚轮缩放 · 右键换中心': 'Drag to rotate · scroll to zoom · right-click to re-center',
  '右键或双击任意卡片，把它换到中心': 'Right-click or double-click any card to center it',
  '视图控制': 'View controls', '网已织好': 'Graph ready', '每次重算': 'Recalculate each time',
  '上一张': 'Previous', '下一张': 'Next', '这张纸': 'This card', '关系档案': 'Relationship file',
  '两点之间的路': 'Path between two', '相连的记录': 'Connected records', '时间切片': 'Time slice', '标签': 'Tags',
  '关系权重': 'Link weight', '分团': 'Clusters', '体检': 'Checkup', '关系强弱': 'Link strength', '走过的路': 'Trail',
  '视角书签': 'View bookmarks', '只有它自己': 'Only itself', '算一遍（约一秒）': 'Compute (about 1s)',
  '搭桥推荐': 'Bridge suggestions', '连上了': 'Connected', '按住拖动 · 滚轮缩放 · 右键换中心': 'Drag · scroll to zoom · right-click to re-center',
  '这条记录找不到了': 'This record is gone', '全部卡片': 'All cards', '现在这张': 'This card',
  '拖到某一天，只看那几天长出来的网': 'Drag to a day to see the graph grown that day',
  '拖到某个月，只看那段时间形成的网': 'Drag to a month to see that period’s graph',
  '常一起出现': 'Often together', '点一个进去看看': 'Click one to look inside',
  '网状连线': 'Mesh links', '路径已复制': 'Path copied', '球面': 'Sphere', '平面': 'Flat',
  '删掉这个书签': 'Delete this bookmark', '选中的这张': 'Selected card', '现在的中心': 'Current center',
  '关系图': 'Graph', '已存成一篇笔记': 'Saved as a note', '最近也在记': 'Also writing lately',
  '海报预览': 'Poster preview', '这一圈走完了': 'Loop complete', '动效恢复': 'Motion restored',
  '同标签': 'Same tag', '互相引用': 'Mutual links', '同一地点': 'Same place', '已复制': 'Copied',

  /* 成就 / 健康 */
  '隐藏成就': 'Hidden achievements', '再给一点线索': 'Another hint', '第一条线索': 'First hint',
  '可用点数': 'Points available', '已解锁': 'Unlocked', '豁免次数': 'Freezes',
  '还没有记录。上面填一次，这里就会长出来。': 'No records yet. Fill in above and they will show up here.',
  '保存今天': 'Save today', '记下今天': 'Log today', '记今天': 'Log today',
  '今天已经记过了，改完记得保存。': 'Already logged today — save after editing.',
  '任意一项都可以留空。': 'Any field can be left blank.', '今天记下了': 'Logged for today', '今天的记录清空了': 'Today’s log cleared',
});

I18N_PATTERNS.unshift(
  [/^(\d+)\s*块板子$/, (m) => `${m[1]} boards`],
  [/^(\d+)\s*张图$/, (m) => `${m[1]} images`],
  [/^(\d+)\s*处引用$/, (m) => `${m[1]} references`],
  [/^(\d+)\s*个音$/, (m) => `${m[1]} notes`],
  [/^(\d+)\s*张\s*·\s*(.+)$/, (m) => `${m[1]} cards · ${m[2]}`],
  [/^(\d+)\s*张$/, (m) => `${m[1]} stickers`],
  [/^(\d+)\s*字$/, (m) => `${m[1]} words`],
  [/^(\d+)\s*分钟后$/, (m) => `in ${m[1]} min`],
);

/* ---- 第六批：各页标题 / 卡片 / 统计 ---- */
Object.assign(DICT_EN, {
  '列表': 'List', '四象限': 'Matrix', '普通': 'Normal', '装订': 'Binding', '回到今天': 'Back to today',
  '昨日': 'Yesterday', '＋ 记一件': '＋ Log one', '往后 12 个月': 'Next 12 months', '＋ 新建': '＋ New',
  '＋ 添加': '＋ Add', '结余': 'Balance', '本月笔数': 'Entries this month', '有记账的日子日均': 'Daily avg on spent days',
  '这一年': 'This year', '所有状态': 'All statuses', '在读/看': 'In progress', '封一封': 'Seal one',
  'Boards · 随便贴': 'Boards · pin anything', '最近改动': 'Recently edited', '按名字': 'By name', '按张数': 'By count',
  '示例剪贴板': 'Sample board', 'Relations · 一张纸的周围': 'Relations · around one card', '条相连': 'links',
  'Stats · 回头看看': 'Stats · looking back', '有记录的天数': 'Days with records', '当前连续': 'Current streak',
  '最长连续': 'Longest streak', '少': 'Less', '多': 'More', '每月记录': 'Monthly records',
  '体重': 'Weight', '睡眠': 'Sleep', '运动': 'Exercise', '体重 · 30 天': 'Weight · 30 days', '睡眠 · 30 天': 'Sleep · 30 days',
  '运动 · 30 天': 'Exercise · 30 days', '本月均重 kg': 'Avg weight (kg)', '本月均睡 小时': 'Avg sleep (h)',
  '本月日均 分钟': 'Avg exercise (min)', '还没两条，画不出线': 'Need two points to draw a line',
  '最近 14 天': 'Last 14 days', 'Calendar · 一天里发生的所有事': 'Calendar · everything in a day',
  '月': 'Month', '周': 'Week', '日': 'Day', '声音': 'Sound', '轻点': 'Tap', '落键': 'Key', '翻页': 'Page',
  '抽屉': 'Drawer', '合上': 'Close', '铺纸': 'Spread', '撕纸': 'Tear', '拆封': 'Unseal', '搭扣': 'Latch', '放下': 'Drop',
  '成就': 'Achievements', '多模态': 'Multimodal', '今天全勤，漂亮。': 'All done today — nice.',
});

I18N_PATTERNS.unshift(
  [/^(\d+)\s*项未完成\s*·\s*(\d+)\s*项已归档$/, (m) => `${m[1]} open · ${m[2]} archived`],
  [/^共\s*(\d+)\s*天\s*·\s*连续\s*(\d+)\s*天$/, (m) => `${m[1]} days · ${m[2]}-day streak`],
  [/^(\d{4})\s*年\s*(\d{1,2})\s*月$/, (m) => `${I18N_MON[Number(m[2]) - 1]} ${m[1]}`],
  [/^本月\s*(\d+)\s*次$/, (m) => `${m[1]} this month`],
  [/^连续\s*(\d+)\s*天\s*·\s*累计\s*(\d+)\s*天$/, (m) => `${m[1]}-day streak · ${m[2]} total`],
  [/^最大一笔\s*·\s*(.+)$/, (m) => `Largest · ${DICT_EN[m[1]] || m[1]}`],
  [/^(\d+) 点 · (\d+) 条$/, (m) => `${m[1]}:00 · ${m[2]} ${m[2] === '1' ? 'entry' : 'entries'}`],
  [/^周([一二三四五六日]) · (\d+) 条$/, (m) => `${({ 一: 'Mon', 二: 'Tue', 三: 'Wed', 四: 'Thu', 五: 'Fri', 六: 'Sat', 日: 'Sun' })[m[1]]} · ${m[2]} ${m[2] === '1' ? 'entry' : 'entries'}`],
  [/^书\s*(\d+)$/, (m) => `Books ${m[1]}`],
  [/^影\s*(\d+)$/, (m) => `Films ${m[1]}`],
  [/^音\s*(\d+)$/, (m) => `Music ${m[1]}`],
  [/^(\d+)\s*封在等\s*·\s*(\d+)\s*封可以拆$/, (m) => `${m[1]} waiting · ${m[2]} ready`],
  [/^最后改动\s*(.+)$/, (m) => `Last edited ${m[1] === '刚刚' ? 'just now' : m[1]}`],
  [/^(\d+)\s*张纸$/, (m) => `${m[1]} cards`],
  [/^(\d+)\s*条相连$/, (m) => `${m[1]} links`],
  [/^(\d{4})\s*年记录$/, (m) => `${m[1]} in records`],
  [/^(\d+)\s*天前$/, (m) => `${m[1]} days ago`],
  [/^还没有封存中的胶囊.*$/, () => 'No sealed capsules yet. Seal one — until due, even you cannot see it.'],
  [/^一块可以无限延伸的板子.*$/, () => 'An endless board. Stickers can be dragged, rotated and linked.'],
  [/^做成一件事就留一个印.*$/, () => 'Every achievement leaves a mark. Hints for hidden ones cost points.'],
  [/^体重、睡眠、运动，一天一行.*$/, () => 'Weight, sleep, exercise — one line a day. Just trends, no calorie counting.'],
);

/* ---- 第七批：账目 / 图表细节 ---- */
Object.assign(DICT_EN, {
  '近六个月支出': 'Spending, last 6 months', '支出构成': 'Where it went', '有记账的天数': 'Days with entries',
  '设预算': 'Set budget', '细节 +': 'Details +', '细节 −': 'Details −', '笔': 'entries',
});
I18N_PATTERNS.unshift(
  [/^(\d{1,2})\s*月$/, (m) => I18N_MON[Number(m[1]) - 1]],
  [/^(\d+)\s*类$/, (m) => `${m[1]} types`],
  [/^(\d+)\s*笔$/, (m) => `${m[1]} entries`],
  [/^把现金、微信、银行卡分开记.*$/, () => 'Track cash, WeChat and bank cards separately — balances update themselves; transfers between accounts work too.'],
  [/^房租、会员、还款可以设成定期.*$/, () => 'Rent, memberships and repayments can be recurring — reminded on Today 3 days ahead, logged with one click.'],
);

/* ---- 第八批：成就 49 条的标题 / 描述 / 线索 / 分组 ---- */
Object.assign(DICT_EN, {
  '记录': 'Record', '连接': 'Connect', '坚持': 'Keep', '生活': 'Life', '整理': 'Tidy', '隐藏': 'Hidden',
  '第一笔': 'First stroke', '十页': 'Ten pages', '半本': 'Half a notebook', '一摞': 'A stack', '落笔': 'First entry',
  '三十天': 'Thirty days', '一百天': 'A hundred days', '一万字': 'Ten thousand words', '十万字': 'A hundred thousand words',
  '第一个标签': 'First tag', '分类者': 'Classifier', '一张网': 'A web', '连起来': 'Linked up', '经纬': 'Warp and weft',
  '七天': 'Seven days', '一个月': 'One month', '一百次': 'A hundred times', '二十笔': 'Twenty entries', '一百笔': 'A hundred entries',
  '读完一本': 'Finished one', '十本': 'Ten finished', '七天身体': 'Seven days of body', '一个月身体': 'A month of body',
  '一件事': 'One task', '五十件': 'Fifty tasks', '五个标签': 'Five tags', '第一次双链': 'First wiki-link',
  '三十天有字': 'Thirty days of words', '一百天有字': 'A hundred days of words', '一个月账': 'A month of ledger',
  '打过分了': 'Rated', '第一天身体': 'First body log', '封存': 'Sealed', '一块板子': 'One board', '三块板子': 'Three boards',
  '递出去': 'Passed on', '年鉴': 'Yearbook', '整理者': 'Tidier', '夜半': 'Small hours', '天快亮了': 'Almost dawn',
  '零点': 'Midnight', '标签控': 'Tag hoarder', '只有标题': 'Title only', '长文': 'Long read', '寄给一年后': 'A year from now',
  '雨': 'Rain', '一个字': 'One character', '深夜记账': 'Late-night ledger',

  '写下第一条笔记': 'Write your first note', '笔记满 10 条': 'Reach 10 notes', '笔记满 50 条': 'Reach 50 notes',
  '笔记满 200 条': 'Reach 200 notes', '写第一篇日记': 'Write your first journal entry', '日记满 30 篇': 'Reach 30 journal entries',
  '日记满 100 篇': 'Reach 100 journal entries', '日记累计写满一万字': 'Write 10,000 words in journals',
  '日记累计写满十万字': 'Write 100,000 words in journals', '给笔记加一个标签': 'Add a tag to a note',
  '用过 10 个标签': 'Use 10 different tags', '用过 30 个标签': 'Use 30 different tags',
  '笔记里出现过 10 次双链': 'Add 10 wiki-links across notes', '双链累计 50 次': 'Reach 50 wiki-links',
  '某个打卡连续 7 天': 'Keep a habit 7 days in a row', '某个打卡连续 30 天': 'Keep a habit 30 days in a row',
  '某个打卡连续 100 天': 'Keep a habit 100 days in a row', '累计打卡 100 次': 'Reach 100 check-ins in total',
  '记满 20 笔账': 'Log 20 ledger entries', '记满 100 笔账': 'Log 100 ledger entries',
  '收藏里有一件标记为「完成」': 'Mark one shelf item as done', '完成 10 条书影音': 'Finish 10 shelf items',
  '健康记录满 7 天': 'Log health 7 days', '健康记录满 30 天': 'Log health 30 days',
  '完成第一件待办': 'Complete your first task', '完成 50 件待办': 'Complete 50 tasks', '用过 5 个标签': 'Use 5 different tags',
  '笔记里写出第一处双链': 'Write your first wiki-link', '30 个不同的日子留下过记录': 'Leave records on 30 different days',
  '100 个不同的日子留下过记录': 'Leave records on 100 different days', '同一个月份记满 20 笔': 'Log 20 entries in one month',
  '给一条收藏打了 5 分': 'Rate a shelf item 5 stars', '记下第一天的体重/睡眠/运动': 'Log your first weight/sleep/exercise',
  '封一封时间胶囊': 'Seal a time capsule', '建一块剪贴板': 'Create a board', '建三块剪贴板': 'Create three boards',
  '生成过一次加密分享': 'Generate an encrypted share once', '印出过第一本年鉴': 'Print your first yearbook',
  '合并过一次重复附件': 'Merge duplicate attachments once', '在凌晨一至四点写过日记': 'Write a journal entry between 1 and 4 am',
  '在四至六点写过日记': 'Write a journal entry between 4 and 6 am', '在零点到一点之间写过日记': 'Write a journal entry between midnight and 1 am',
  '给一条笔记加了至少 6 个标签': 'Give one note at least 6 tags', '一条笔记只写了标题': 'A note with only a title',
  '单篇笔记超过 5000 字': 'A single note over 5,000 characters', '封一封一年以后才拆的胶囊': 'Seal a capsule for at least a year',
  '日记里写过三次「雨」': 'Write “rain” three times in journals', '一条笔记的标题只有一个字': 'A note whose title is one character',
  '在零点后记过一笔账': 'Log an entry after midnight',

  '有人只在夜里写字。': 'Someone only writes at night.', '不是傍晚，也不是清晨。': 'Not evening, and not early morning.',
  '凌晨一点到四点之间，写过日记。': 'Between 1 and 4 am, write a journal entry.', '比夜半更晚一点。': 'A little later than the small hours.',
  '那时候天将亮未亮。': 'When dawn is about to break.', '四点到六点之间，写过日记。': 'Between 4 and 6 am, write a journal entry.',
  '一天的最后一小时。': 'The last hour of the day.', '日期刚刚翻页。': 'The date just turned over.',
  '零点到一点之间，写过日记。': 'Between midnight and 1 am, write a journal entry.', '一条笔记能挂多少标签？': 'How many tags can one note hold?',
  '比三个多得多。': 'Far more than three.', '给一条笔记挂上 6 个标签。': 'Give one note 6 tags.', '有时候一句标题就够了。': 'Sometimes a title is enough.',
  '正文是空的。': 'The body is empty.', '写一条只有标题、没有正文的笔记。': 'Write a note with a title and no body.',
  '写得停不下来的一次。': 'One of those days you couldn’t stop writing.', '比一屏长得多。': 'Much longer than a screen.',
  '单篇正文超过 5000 字。': 'A body over 5,000 characters.', '把话留得久一点。': 'Keep the words a little longer.',
  '不是几周，是更久。': 'Not weeks — longer.', '封一封一年以后才拆的胶囊。': 'Seal a capsule a year ahead.',
  '天气也是一种心情。': 'Weather is a mood too.', '不是晴天。': 'Not a sunny day.',
  '日记里累计出现三次「雨」这个字。': 'The character “rain” appears three times in journals.', '短到不能再短。': 'As short as it gets.',
  '标题长度是一。': 'Title length is one.', '写一条标题只有一个字的笔记。': 'Write a note with a one-character title.',
  '钱的事也能等到很晚。': 'Money matters can wait until late too.', '不是白天记的。': 'Not logged during the day.',
  '零点之后记过一笔账。': 'Log an entry after midnight.',
  '最后一条线索也拿到了': 'Final hint unlocked', '又揭开一点': 'A little more revealed',
});

/* ---- 第九批：登录 gate 页 / 快捷键表 ---- */
Object.assign(DICT_EN, {
  '连接你的存储': 'Connect your storage', 'GitHub 私有仓库': 'Private GitHub repo',
  '推荐。换设备也能读，仓库里只有密文。': 'Recommended. Readable on other devices; only ciphertext lives in the repo.',
  '先在本机试用': 'Try locally first', '数据只存在这台浏览器，之后可随时切换到 GitHub。': 'Data stays in this browser; switch to GitHub any time.',
  '仓库': 'Repository', '分支': 'Branch', '访问令牌': 'Access token', '连接并继续': 'Connect and continue',
  '已经有账号，去登录': 'Already have an account? Sign in', '游客模式 · 随便看看': 'Guest · just looking', '使用说明': 'Guide',
  '创建你的记录馆': 'Create your journal', '存储位置：': 'Storage: ', '用户名': 'Username', '字母、数字、下划线': 'letters, digits, underscore',
  '显示名称（可选）': 'Display name (optional)', '别人怎么称呼你': 'What should people call you?', '主密码': 'Master password',
  '至少 8 位，越随意越长越好': 'At least 8 characters — longer and more random is better', '再输入一次': 'Repeat password',
  '在此设备上记住': 'Remember on this device', '创建并进入': 'Create and enter', '切换存储': 'Change storage',
  '主密码就是密钥': 'Your master password is the key', '，不会被保存在任何地方。忘记它，数据将永久无法解密。': ', stored nowhere. Forget it and your data can never be decrypted.',
  '欢迎回来': 'Welcome back', '登录': 'Sign in', '进入记录馆': 'Enter journal', '记住这台设备': 'Remember this device',
  '忘记密码就无法解密': 'Forget the password and nothing can be decrypted', '用户名或密码不对': 'Wrong username or password',
  '仓库格式应为 owner/repo': 'Repo must be owner/repo', '请填写访问令牌': 'Enter an access token', '正在连接…': 'Connecting…',
  '已启用本机模式': 'Local mode enabled', '连接失败': 'Connection failed', '太短': 'Too short', '尚可': 'Okay', '够用': 'Good', '很好': 'Great',
  '用户名需为 2–32 位的字母、数字、下划线或连字符': 'Username: 2–32 letters, digits, underscore or hyphen',
  '主密码至少 8 位': 'Master password needs at least 8 characters', '两次输入的密码不一致': 'Passwords do not match',
  '正在生成密钥…': 'Generating key…', '记录馆已创建': 'Journal created', '创建失败': 'Creation failed',
  '请填写用户名和密码': 'Enter username and password', '正在解密…': 'Decrypting…',
  '快捷键': 'Shortcuts', '按 ? 随时打开': 'Press ? to open anytime', '封一封时间胶囊': 'Seal a capsule',
  '记一笔账': 'Log an entry', '写今天的日记': 'Write today’s journal', '新建笔记': 'New note', '看这一周': 'View this week',
  '打开关系图': 'Open graph', '跳到那一天': 'Jump to that day', '在搜索里看这一标签': 'See this tag in search',
  '前往': 'Go to', '动作': 'Actions',
});

I18N_PATTERNS.unshift(
  [/^连接你的存储$/, () => 'Connect your storage'],
  [/^新建一个\s*$/, () => 'Create a '],
  [/^生成\s*$/, () => 'Generate a '],
  [/^把仓库名和令牌填在下面$/, () => 'Fill in the repo name and token below'],
  [/^令牌只保存在这台设备的 localStorage.*/, () => 'The token is stored only in this device’s localStorage, scoped to this one repo. You can revoke it any time.'],
  [/^搬家时，把这台设备上的缓存和密钥一并带走.*/, () => 'To move, copy this device’s cached config and key; nothing is kept on a server.'],
  [/^豁免只能由成就发放.*/, () => 'Freezes are granted only by achievements (e.g. streaks); use one to mark a day as a rest day without breaking the streak.'],
  [/^隐藏成就的线索是一级一级买的.*/, () => 'Hints for hidden achievements are bought one level at a time: 15, then 30, then 45 points.'],
);

/* ---- 第十批：gate 说明 / 快捷键分组 / 成就提示按钮 ---- */
Object.assign(DICT_EN, {
  '记录，是对抗遗忘': 'Keeping a record is', '最温柔的方式。': 'the gentlest way against forgetting.',
  '数据存在哪里？': 'Where is data stored?', '加密之后，存进你自己的 GitHub 私有仓库。': 'Encrypted, then saved to your own private GitHub repo.',
  '谁能读到？': 'Who can read it?', '只有掌握主密码的你。密钥从不离开这台设备。': 'Only you, with the master password. The key never leaves this device.',
  '离开游客模式？': 'Leave guest mode?', '离开': 'Leave',
  '游客模式：随便点，什么都不会被保存': 'Guest mode: click around — nothing is saved',
  '回到刚才的游客模式（刷新会清空，记得先导出）': 'Back to guest mode (reload clears it — export first)',
  '通用': 'General', '命令面板：全库搜索与跳转': 'Command palette: search & jump anywhere',
  '安静模式：随手记一句，不离开当前页': 'Quiet mode: jot a line without leaving the page', '面板里保存': 'Save in palette',
  '关闭面板 / 收起侧栏': 'Close panel / sidebar', '这张表': 'This sheet', '写作': 'Writing',
  '笔记内查找替换': 'Find & replace in note', '保存当前编辑': 'Save current edit',
  '输入双链，自动补全标题': 'Type a wiki-link, autocomplete titles', '插入一条记录引用': 'Insert a record reference',
  '撤销 / 重做': 'Undo / redo', '全选贴纸': 'Select all stickers', '板内搜索': 'Search in board',
  '画笔 / 橡皮': 'Pen / eraser', '缩放': 'Zoom', '方向键': 'Arrow keys', '在邻居之间移动焦点': 'Move focus between neighbours',
  '把选中的纸换到中心': 'Center the selected card', '回到上一个中心': 'Back to previous center',
  '依次取消路径 / 选中 / 返回': 'Cancel path / selection / back', '滚轮': 'Scroll',
  '悬停在卡片堆上：翻卡': 'Hover a card stack: flip', '牌堆聚焦时翻卡': 'Flip stack when focused',
});

I18N_PATTERNS.unshift(
  [/^第一条线索\s*·\s*(\d+)\s*点$/, (m) => `First hint · ${m[1]} pts`],
  [/^再给一点线索\s*·\s*(\d+)\s*点$/, (m) => `Another hint · ${m[1]} pts`],
  [/^解锁提示\s*·\s*(\d+)\s*点$/, (m) => `Unlock hint · ${m[1]} pts`],
  [/^(\d+)\s*点$/, (m) => `${m[1]} pts`],
  [/^第一条线索$/, () => 'First hint'],
  [/^点$/, () => 'pts'],
);

/* ---- 第十一批：gate 说明句（整句 + 拆句兜底） ---- */
Object.assign(DICT_EN, {
  'INKSiME 没有服务器。所有内容在浏览器里加密，再写进你自己的 GitHub 私有仓库；这个网页只是那把钥匙。': 'INKSiME has no server. Everything is encrypted in your browser and written to your own private GitHub repo; this page is just the key.',
  '私有仓库': 'private repo', '这个网页只是那把钥匙。': 'this page is just the key.',
  '没有服务器。所有内容在浏览器里加密，再写进你自己的': 'has no server. Everything is encrypted in your browser and saved to your own',
});
I18N_PATTERNS.unshift(
  [/^.*没有服务器。所有内容在浏览器里加密.*$/, () => 'INKSiME has no server. Everything is encrypted in your browser and written to your own private GitHub repo; this page is just the key.'],
);

Object.assign(DICT_EN, { '细粒度令牌': 'fine-grained token', '，仅授权该仓库，权限选': ', scoped to this repo, permission' });
I18N_PATTERNS.unshift(
  [/^（勾选 Add a README，随便叫，例如\s*$/, () => ' (check Add a README, any name, e.g. '],
  [/^）$/, () => ')'],
);

/* ---- 第十二批：周视图 / 统计 / 日历 / 关系图提示 / 剪贴板工具栏 / 安静模式 / 设置细节 ---- */
Object.assign(DICT_EN, {
  'Week · 一周一页': 'Week · one page a week', '回到这周': 'Back to this week', '打印': 'Print',
  '有记录的天': 'Days with records', '完成的事': 'Things done', '日记字数': 'Journal words',
  '常用标签': 'Frequent tags', '心情分布': 'Mood distribution', '胶囊': 'Capsules',
  '本月写日记': 'Journals this month', '本月完成待办': 'Tasks done this month', '本月打卡': 'Check-ins this month',
  '这条记录旁边暂时没有能连起来的东西。': 'Nothing to connect to this record yet.',
  '看板': 'Kanban', '演示': 'Present', '工具栏': 'Tools', '笔与墨': 'Pen & ink', '批注': 'Annotations',
  '橡皮': 'Eraser', '盖章': 'Stamp', '墨色': 'Ink', '藏笔': 'Hide tools', '纸张': 'Paper',
  '模板': 'Templates', '底纹': 'Pattern', '吸附': 'Snap', '结构': 'Structure',
  '关闭中 · 开启': 'Off · On', '轻': 'Light', '标准': 'Standard', '清脆': 'Crisp', '拿起': 'Pick up',
  '贴一张': 'Stick one', '撕掉': 'Tear', '入桶': 'Bin', '环境音 / 钢琴 / 我的': 'Ambient / Piano / Mine',
  '切换到深色': 'Switch to dark', '切换到浅色': 'Switch to light',
  '想到什么，先扔进来': 'What’s on your mind — drop it here', '说一段': 'Speak a bit',
  '收进收件箱 ·': 'to Inbox ·', '换行 ·': 'new line ·', '算了': 'never mind',
  '点击插入 · 右键固定 · 插入后自动移出': 'Click to insert · right-click to pin · auto-fills after insert',
  '周一': 'Mon', '周二': 'Tue', '周三': 'Wed', '周四': 'Thu', '周五': 'Fri', '周六': 'Sat', '周日': 'Sun',
});

I18N_PATTERNS.unshift(
  [/^(\d{1,2})月(\d{1,2})日\s*–\s*(\d{1,2})月(\d{1,2})日$/, (m) => `${I18N_MON[Number(m[1]) - 1]} ${m[2]} – ${I18N_MON[Number(m[3]) - 1]} ${m[4]}`],
  [/^(\d{4})\s*年第\s*(\d+)\s*周\s*·\s*就是这周$/, (m) => `Week ${m[2]}, ${m[1]} · this week`],
  [/^(\d+)\s*天有心情$/, (m) => `${m[1]} days with mood`],
  [/^(.+)\s*收\s*·\s*(.+)\s*支$/, (m) => `${m[1]} in · ${m[2]} out`],
  [/^网点\s*(\d+)\s*·\s*网线\s*(\d+)\s*·\s*直接相连\s*(\d+)$/, (m) => `${m[1]} nodes · ${m[2]} links · ${m[3]} direct`],
  [/^没有找到「(.+)」$/, (m) => `Nothing found for “${m[1]}”`],
  [/^写下同一天的事、给笔记加个标签.*$/, () => 'Write something on the same day, tag a note, or link it with [[title]] — links will grow here.'],
  [/^书写与贴纸用的是 CC0.*$/, () => 'Writing and sticker sounds use CC0 / public-domain recordings (see assets/audio/CREDITS.md); tearing and binning are synthesized live. Played locally, never uploaded.'],
  [/^钢琴曲是真 MIDI 文件.*$/, () => 'Piano tracks are real MIDI files (midicn-lib, public-domain works), played by score with both hands.'],
);

/* ---- 第十三批：周/统计/关系图控件/设置细节/剪贴板空态 ---- */
Object.assign(DICT_EN, {
  '这一天没有留下字。': 'No words on this day.', '这周做完的': 'Done this week', '下周已排上的': 'Scheduled next week',
  '去待办': 'Go to tasks', '下周还是空的。': 'Next week is empty.', '记录时段': 'Recorded hours',
  '实时': 'Live', '预计算': 'Precomputed', '上限': 'Limit', '网状': 'Mesh', '低动效': 'Low motion',
  '小': 'Small', '大': 'Large', '划蜡': 'Draw wax', '直接打开': 'Open directly',
  '游客模式没有云端副本。': 'Guest mode has no cloud copy.',
  '游客模式不会写入任何存储。': 'Guest mode writes nothing to storage.',
  '每次同步之后，这一版密文会在本机留一份（最多 5 份）。合并出错、误删一片，可以回到之前某一版。': 'After each sync, this encrypted version is kept locally (up to 5). Roll back if a merge goes wrong or something is deleted by mistake.',
  '顺序': 'Order', '收件': 'Inbox', '视角': 'View', '版本': 'Versions', '归类': 'Group', '回放': 'Replay',
  '时间轴': 'Timeline', '回声': 'Echo', '关联': 'Links', '显示': 'Show', '分享': 'Share', '适合': 'Fit',
  '这块板子还是空的': 'This board is still empty', '贴第一张': 'Place the first one', '粘贴点什么': 'Paste something',
  '粘贴点什么…': 'Paste something…', '双击空白处、或者从「贴纸」里挑一张。拖动时会自动对齐，按住 ': 'Double-click empty space, or pick one from “Sticker”. Drag to snap; hold ',
  '一': 'M', '二': 'T', '三': 'W', '四': 'T', '五': 'F', '六': 'S',
});

/* ---- 第十四批：使用说明（help sheet） ---- */
Object.assign(DICT_EN, {
  '三分钟看完': 'Three-minute read', '之后可以在设置里再看': 'You can read this again in Settings',
  '游客模式试试 →': 'Try guest mode →', '知道了': 'Got it',
  '这是什么': 'What is this', '数据存在哪': 'Where is data stored',
  '一个私人记录馆。笔记、待办、日记、打卡、账目、收藏、剪贴板七个模块，外加日历与统计两张总览，共用一套加密存储；没有服务器，这个网页本身就是全部程序。': 'A private journal. Seven modules — notes, tasks, journal, habits, ledger, shelf, boards — plus calendar and stats, sharing one encrypted store. No server: this page is the whole app.',
  '在你自己的 GitHub ': 'In your own GitHub ', '里——但存的是密文。主密码经 PBKDF2（31 万次）派生出 AES-256 密钥，所有内容加密后才写入；密钥不上传，所以别人拿到仓库也读不出内容。': ' — but only ciphertext is stored. Your master password derives an AES-256 key via PBKDF2 (310k rounds); everything is encrypted before writing. The key never leaves this device, so even someone with your repo cannot read it.',
  '代价是：忘记主密码，数据就再也打不开了。请务必记在可靠的地方。': 'The trade-off: forget the master password and the data can never be opened. Keep it somewhere safe.',
  '第一次用的三步': 'First-time setup in three steps', '建一个私有仓库当保险箱（勾选 Add a README）': 'Create a private repo as the vault (check Add a README)',
  '生成细粒度令牌，只授权这个仓库，权限选 Contents: Read and write': 'Generate a fine-grained token scoped to this repo, permission Contents: Read and write',
  '把仓库名与令牌填进来，设置用户名和主密码': 'Fill in repo and token, then set username and master password',
  '换设备时，输入同样的用户名 + 主密码，数据会从仓库读回来。': 'On a new device, enter the same username + master password and your data is read back from the repo.',
  '七个模块 + 两张总览': 'Seven modules + two overviews',
  '卡片式，支持 Markdown、标签、时间地点与 [[双链]]': 'Card-like; Markdown, tags, time/place, and [[wiki-links]]',
  '按逾期 / 今天 / 接下来分组，可设优先级与「每天/每周/每月」重复': 'Grouped by overdue / today / next; priority and daily/weekly/monthly repeat',
  '一天一页，配月历、心情与一句提问': 'One page a day, with a calendar, mood and a prompt',
  '每个习惯一张月度日历，可以补记过去的日子': 'A monthly grid per habit; past days can be backfilled',
  '收支、分类占比、六个月趋势': 'Income & spending, category share, six-month trend',
  '书 / 影 / 音 / 链接 / 摘录': 'Books / films / music / links / excerpts',
  '无限画布；贴纸可拖动旋转缩放、可拉线相连，清单能勾选划行': 'Endless canvas; stickers drag, rotate, scale and link; checklists tick off',
  '把日记、待办、账目、打卡、笔记的时间汇到一张月历': 'Brings journal, tasks, ledger, habits and notes onto one month view',
  '一年热力图、连续天数、每月记录与常用标签': 'A year heatmap, streaks, monthly records and frequent tags',
  '全局搜索与跳转': 'Global search & jump', '保存并关闭编辑面板': 'Save and close editor', '关闭面板': 'Close panel',
  '只是想看看？': 'Just looking?',
  '游客模式会载入一份示例数据，所有功能都能点，但': 'Guest mode loads sample data; every feature works, but ',
  '不会保存任何东西': 'nothing is saved', '刷新就回到起点。': ' — reload resets to the start.',
});

I18N_PATTERNS.unshift(
  [/^完成\s*(\d+)$/, (m) => `${m[1]} done`],
  [/^打卡\s*(\d+)$/, (m) => `${m[1]} check-ins`],
  [/^笔记\s*(\d+)$/, (m) => `${m[1]} notes`],
  [/^游客模式试试\s*→$/, () => 'Try guest mode →'],
);

Object.assign(DICT_EN, {
  '在你自己的 GitHub': 'In your own GitHub',
  '里——但存的是密文。主密码经 PBKDF2（31 万次）派生出 AES-256 密钥，所有内容加密后才写入；密钥不上传，所以别人拿到仓库也读不出内容。': ' — but only ciphertext is stored. Your master password derives an AES-256 key via PBKDF2 (310k rounds); everything is encrypted before writing. The key never leaves this device, so even someone with your repo cannot read it.',
  '游客模式会载入一份示例数据，所有功能都能点，但': 'Guest mode loads sample data; every feature works, but',
  '，刷新就回到起点。': ', and a reload resets to the start.',
  '带印章': 'With stamp', '今天动过': 'Touched today', '有备注': 'Has note', '有清单': 'Has checklist',
  '有到期': 'Has due date', '换成': 'Replace with', '只换这张': 'Only this', '全部换': 'Replace all',
});
I18N_PATTERNS.unshift(
  [/^双击空白处、或者从「贴纸」里挑一张.*$/, () => 'Double-click empty space, or pick one from “Sticker”. Drag to snap, and lines connect them.'],
);

/* ---- 第十五批：全盘审计后补的各模块残留 ---- */
Object.assign(DICT_EN, {
  /* 通用 */
  '时间': 'Time', '地点': 'Place', '加标签': 'Add tag', '明 细': 'Details', '明细': 'Details',
  '付款方式': 'Payment', '未记': 'Not logged', '换一题': 'Another', '定一句': 'Set a line',
  '天气': 'Weather', '完': 'Done', '记一笔': 'Add entry',
  /* 统计 */
  '常去的地方': 'Frequent places', '经常一起的人': 'Often with', '预估 vs 实际': 'Estimate vs actual',
  '还没有同时记下预计和实际': 'No task has both an estimate and an actual yet',
  '给待办填一个「预计用时」，完成时记下实际用了多久，这里就会出现偏差。': 'Add an “estimated time” to a task and log the actual time when you finish — the gap will show up here.',
  '这一年里': 'Across this year', '打卡次数': 'Check-ins', '这一年支出': 'Spent this year',
  '收藏完成': 'Shelf finished', '累计': 'Total', '待办完成': 'Tasks done', '打卡项': 'Habits',
  /* 关系图 */
  '复位视角': 'Reset view', '先点左边一张': 'Pick a card on the left first',
  '选中一张纸，这里会出现它的动作：打开、设为中心、写成笔记、从这里连线、从这里找路。': 'Select a card and its actions appear here: open, set as center, save as note, link from here, find a path.',
  '条关系': 'relations', '处引用': 'references', '所属团': 'Cluster',
  '复制成一段话': 'Copy as text', '存成笔记': 'Save as note', '两张纸之间的路': 'Path between two cards',
  '还没找': 'Not found yet', '先点一张纸 →「从这里找路」→ 再点另一张。': 'Pick one card → “Find a path” → then pick another.',
  '会算出「最弱那一跳最强」的一条路。': 'Computes the path whose weakest hop is as strong as possible.',
  '全部时间': 'All time', '起': 'From', '止': 'To', '均分': 'Average', '同一天': 'Same day',
  '四项加起来固定 100% —— 拉高一项，其余按比例让位。': 'The four always add up to 100% — raising one scales the rest down proportionally.',
  '打开后，把「彼此也有关系」的几张纸归成一伙，每伙一种颜色。': 'Groups cards that also relate to each other into clusters, each with a color.',
  '点一下算一遍': 'Click to compute', '墨越浓越近': 'Darker ink = closer',
  '手动连线': 'Manual links', '中心连线': 'Center links',
  '线的粗细和浓淡都按强度走，中心线比网线更重。': 'Line width and darkness follow strength; center links weigh more than mesh links.',
  '按 ⌫ 一级级回': 'Press ⌫ to step back', '还只有这一张。右键或双击任意卡片换中心，走过的每一步都会记在这里。': 'Only this card so far. Right-click or double-click any card to re-center; every step is recorded here.',
  '存下这一屏': 'Bookmark this view', '还没有书签。转到想看的一屏，点「存下这一屏」。': 'No bookmarks yet. Go to a view you like and hit “Bookmark this view”.',
  '滚轮切换卡片 · 点露出的卡角 · 「目录」看全部': 'Scroll to flip cards · click a peeking corner · “Outline” shows all',
  /* 笔记编辑器 */
  '封存至': 'Seal until', '这篇正文里有 Markdown 语法': 'This body contains Markdown',
  '写成稿 →': 'Finished draft →', '链出': 'Links out',
  '输入 @ 选一篇笔记，或写 [[标题]]': 'Type @ to pick a note, or [[title]]',
  /* 日记 / 打卡 / 收藏 / 搜索 */
  '有记录的日子会留下一个点': 'Days with records leave a dot',
  '右键可改字号颜色；Markdown 左边写、右边实时成稿': 'Right-click to change size/color; Markdown writes on the left, renders live on the right',
  '← → 换一天': '← → change day', '不是计划里的习惯，只是今天刚好做了。不计连续、不用每天做。': 'Not a planned habit — just something done today. Doesn’t count toward streaks or need doing daily.',
  '书 · 读完': 'Book · finished', '影 · 看完': 'Film · watched', '音 · 在听': 'Music · listening',
  '搜点什么。标题、正文、地点、标签、账目备注都能找。': 'Search anything: titles, bodies, places, tags, ledger notes.',
  /* 板子 / 设置 */
  '张纸': 'cards',
  '书写与贴纸用的是 CC0 / 公有领域的真实录音（出处见 assets/audio/CREDITS.md），撕纸和入桶是实时合成的。声音在本地播放，不联网、不上传；不想听就整个关掉。': 'Writing and sticker sounds use CC0 / public-domain recordings (credits in assets/audio/CREDITS.md); tearing and binning are synthesized live. Played locally, never uploaded; turn it all off any time.',
});

I18N_PATTERNS.unshift(
  [/^<div class="noscript">INKSiME 需要启用 JavaScript 才能运行。<\/div>$/, () => '<div class="noscript">INKSiME needs JavaScript to run.</div>'],
  [/^最常在\s*(\d+)\s*点\s*·\s*(\d+)\s*条$/, (m) => `Mostly at ${m[1]}:00 · ${m[2]} entries`],
  [/^还没有带时间的记录$/, () => 'No timed records yet'],
  [/^待办完成\s*·\s*(\d+)%$/, (m) => `Tasks done · ${m[1]}%`],
  [/^最长的一篇：(.+)\s*·\s*(\d+)\s*字$/, (m) => `Longest: ${m[1]} · ${m[2]} words`],
  [/^(\d+)\s*条关系$/, (m) => `${m[1]} relations`],
  [/^(\d+)\s*处引用$/, (m) => `${m[1]} references`],
  [/^最近变化\s*·\s*(.+)$/, (m) => `Recent changes · ${m[1]}`],
  [/^(\d+)\s*小时前$/, (m) => `${m[1]} hours ago`],
  [/^(\d+)\s*字\s*·\s*约\s*(\d+)\s*分钟$/, (m) => `${m[1]} words · ~${m[2]} min`],
  [/^星期([一二三四五六日])$/, (m) => ({ '一': 'Monday', '二': 'Tuesday', '三': 'Wednesday', '四': 'Thursday', '五': 'Friday', '六': 'Saturday', '日': 'Sunday' }[m[1]])],
  [/^昨日\s*(\d+)\/(\d+)$/, (m) => `Yesterday ${m[1]}/${m[2]}`],
  [/^全部\s*(\d+)$/, (m) => `All ${m[1]}`],
  [/^在读\/看\s*(\d+)$/, (m) => `In progress ${m[1]}`],
  [/^已完成\s*(\d+)$/, (m) => `Done ${m[1]}`],
  [/^发现\s*(\d+)\s*类可以收拾一下的地方$/, (m) => `${m[1]} kinds of things to tidy`],
  [/^主库\s*(.+?)\s*·\s*(\d+)\s*块剪贴板\s*·\s*(\d+)\s*项未完成$/, (m) => `Main store ${m[1]} · ${m[2]} boards · ${m[3]} open tasks`],
  [/^(\d+)\s*cards\s*·\s*刚刚$/, (m) => `${m[1]} cards · just now`],
  [/^(\d+)\s*张纸$/, (m) => `${m[1]} cards`],
  [/^(.+?)\s*·\s*月相\s*(\d+)%$/, (m) => `Moon ${m[2]}%`],
);

/* ---- 第十六批：教程详细版 10 段全部步骤文案 ---- */
Object.assign(DICT_EN, {
  '选择器': 'selector', '要你做什么': 'what to do', '先做一下这一步，再继续': 'Do this step first, then continue',
  '找不到？跳过这一步': 'Can’t find it? Skip this step', '看完这几步就好，很快': 'Just finish these few steps — it’s quick',
  '详细教程还没准备好': 'Detailed tutorials are not ready yet', '挑几段看': 'Pick a few sections',
  '只看你想学的部分，随时能停': 'Only the parts you want — pause or stop any time', '先勾一段吧': 'Pick at least one section first',
  '我的剪贴板': 'My board', '空白': 'Blank', '一张白纸': 'A blank sheet',
  '忘了也没关系：设置 → 新手引导 随时能重看，详细版还能只挑一个模块。': 'If you forget, Settings → Tutorial replays it any time; the detailed guide lets you pick one module.',
  '笔记在左边': 'Notes on the left',
  '「记录 → 笔记」。列表按最后改动排序，置顶的会一直在最上面。': 'Record → Notes. Sorted by last edit; pinned ones stay on top.',
  '新建时先挑骨架': 'Pick a skeleton first',
  '空白、清单、读书笔记……骨架只是开头，随时能改。': 'Blank, checklist, reading notes… skeletons are just a start — change them any time.',
  '第一张是空白': 'The first one is blank',
  '想自由写就选它；其余的会先铺好小标题。': 'Pick it to write freely; the rest come with headings laid out.',
  '点一下「空白」': 'Click “Blank”',
  '标题一行就够': 'One title line is enough',
  '标题是列表里唯一显示的一行，写清楚「这是什么」比写得好看重要。': 'The title is the only line shown in lists — saying what it is matters more than sounding pretty.',
  '正文里能链东西': 'Link things in the body',
  '打 [[ 链到另一条笔记，打 @ 引用笔记 / 日记 / 收藏；图片直接粘贴。': 'Type [[ to link another note, @ to cite a note / journal / shelf item; paste images directly.',
  '标签用来连': 'Tags connect things',
  '一条笔记可以挂几个标签；之后在搜索里用 标签:xxx 就能把它们找齐。': 'A note can carry several tags; later search 标签:xxx to gather them.',
  '编辑时会自动存草稿；「完成」只是收起这张纸。': 'Drafts save while editing; “Done” just puts the page away.',
  '一天一页': 'One page a day', '日记按日期存，不会混在一起。': 'Journal entries are stored by date — they never mix.',
  '写两句': 'Write two lines', '不用写满': 'No need to fill the page',
  '一两句也算。停手一会儿会自动存，不用找保存键。': 'A line or two counts. Pausing saves it — there is no save button to hunt for.',
  '左右翻前后一天': 'Arrow left/right for the previous or next day',
  '键盘的左右方向键也能翻；想跳远一点就用日历。': 'The arrow keys page through days; jump further with the calendar.',
  '每日一问': 'Daily prompt', '不知道写什么': 'Nothing to write?',
  '日记页里有「每日一问」，不想空着就答一句，答完就是当天的一页。': 'The journal page has a “Daily prompt” — answer one line and today has its page.',
  '日历上看密度': 'See density on the calendar',
  '有字的那天会留一个印，一眼能看出哪段时间写得勤。': 'Days with words leave a mark, so you can see at a glance when you wrote most.',
  '一件事一行': 'One thing per line',
  '一个输入框记一件事，回车就进清单，不用先分类。': 'One box for one task — hit Enter and it joins the list, no filing first.',
  '买灯泡': 'Buy a bulb', '开头两个符号': 'Two symbols at the start',
  '开头写 ! 是重要、!! 是紧急；优先级会体现在左边的竖线上。': 'Start with ! for important, !! for urgent; priority shows as the line on the left.',
  '试着打一件事': 'Try typing a task', '…明天': '…tomorrow', '结尾写日期': 'Dates at the end',
  '结尾写「今天」「明天」「下周三」会自动排上截止日，不用点日历。': 'End with “today”, “tomorrow”, “next Wednesday” and the due date is set for you.',
  '打勾': 'Tick it', '做完就打勾': 'Tick when done',
  '勾掉的事会沉到底部；积压太久会进「记录体检」。': 'Ticked items sink to the bottom; long-backlogged ones show up in Library checkup.',
  '每天一格': 'One cell a day', '点格子就是打卡；长按可以改成休息日。': 'Tap a cell to check in; long-press to mark it a rest day.',
  '连续': 'Streak', '连续会自己算': 'Streaks count themselves',
  '断一天连续归零 —— 除非那天是休息日。': 'Miss a day and the streak resets — unless that day is a rest day.',
  '豁免': 'Freeze', '豁免只能由成就发': 'Freezes come only from achievements',
  '连续 7 天 / 30 天各发一次；点它把昨天补成休息日，不破连续。': '7-day and 30-day streaks each grant one; tap it to mark yesterday a rest day without breaking the streak.',
  '也可以补一次': 'Or log one ad hoc',
  '临时做了一件计划外的好事，用「主动打卡」记下来。': 'Did a good thing off-plan? Record it with “Ad-hoc check-in”.',
  '一笔一行': 'One entry per line',
  '金额 + 分类就够；地点、和谁、付款方式都是可选的。': 'Amount + category is enough; place, who and payment method are optional.',
  '先写金额': 'Amount first', '写数字，分类可以从常用的里挑，也能自己打。': 'Type a number; pick a common category or type your own.',
  '12 个月': '12 months', '把定期摊到一年': 'Spread recurring bills across a year',
  '「往后 12 个月」会按定期账单推算，标出哪个月最贵；只推算，不写账。': '“Next 12 months” projects recurring bills and marks the priciest month; it never writes entries.',
  '月度': 'Monthly', '按月看': 'See by month',
  '左右切月份；左边的条是当月每天花多少。': 'Switch months; the bars show daily spending that month.',
  '书架': 'Shelf', '书、电影、音乐都记在这里，状态分想看 / 在读 / 完成。': 'Books, films and music live here; status is want / doing / done.',
  '封面': 'Cover', '没封面也好看': 'Looks good without covers',
  '不传图就用标题首字生成一张色块封面，不会出现一排空框。': 'No image? The first character plus a color block makes a cover — no row of empty frames.',
  '状态': 'Status', '状态与评分': 'Status and rating',
  '想看 / 在读 / 完成三档；完成的条目会按年份进「这一年」。': 'Want / doing / done; finished items go into “This year” by date.',
  '按完成日期归年，长成一面海报墙；可以左右换年份。': 'Grouped by finish date into a poster wall; switch years left and right.',
  '中心': 'Center', '中间的纸是当前焦点；单击任何一张先开小窗看一眼。': 'The middle card is the focus; click any card for a quick preview.',
  '右键': 'Right-click',
  '在任意一张纸上点右键，它就到中间，周围的连线跟着重排；双击也行。': 'Right-click any card to bring it to the center and re-layout links; double-click works too.',
  '右键荡一圈': 'Right-click to ripple',
  '在中心上右键，朱砂会顺着连线往外荡两跳，看看这一片有多密。': 'Right-click the center and vermilion ripples two hops outward to show how dense this area is.',
  '找路': 'Find a path', '找路与连线': 'Paths and links',
  '选中一张再选另一张，可以「从这里找路」，也能手动拉一条线。': 'Select one card then another to “find a path”, or draw a link by hand.',
  '做成就留一个印': 'Achievements leave a mark',
  '做成一件事，右下角会弹一张卡，带日期和时间。': 'Finish something and a card pops in the bottom-right, with date and time.',
  '点数': 'Points', '三个数字': 'Three numbers',
  '可用点数、已解锁、豁免次数。点数不单独存，由已解锁的成就实时算。': 'Available points, unlocked, freezes. Points are not stored — they are summed from unlocked achievements.',
  '没解锁时是「？？？」，线索要一级一级买：15 / 30 / 45 点，越往后越具体。': 'Locked ones show “???”; hints are bought level by level: 15 / 30 / 45 points, each more specific.',
  '豁免拿去打卡页用': 'Spend freezes on the Habits page',
  '成就发的豁免，只能在打卡页花，把某天补成休息日。': 'Freezes from achievements can only be spent on Habits, turning a day into a rest day.',
  '剪贴板是什么': 'What are boards?',
  '一块能随便贴的板子：文字、图片、便签都能放，还能拉线把它们连起来。': 'A board to pin anything: text, images, notes — and draw links between them.',
  '画布': 'Canvas', '都在这儿': 'Everything is here',
  '主题、字号、声音、背景声、自动锁定、导出备份、本机快照。': 'Theme, text size, sounds, ambient, auto-lock, backup export, local snapshots.',
  '深色': 'Dark', '主题与字号': 'Theme and text size',
  '深色模式只是换纸色，排版不动；字号会跟着整站缩放。': 'Dark mode only changes the paper color, not layout; text size scales the whole app.',
  '雨、风、壁炉，或者按作曲家挑钢琴曲；也能导入自己的 mp3 / MIDI。': 'Rain, wind, fireplace, or piano by composer; import your own mp3 / MIDI too.',
  '重看': 'Replay', '忘了就回来': 'Come back when you forget',
  '这里随时能重看概览，或者再挑一个模块细看。': 'Replay the overview here any time, or pick another module to study.',
  '关闭教程': 'Close tutorial',
});

/* ---- 第十七批：模板 / 待办编辑 / 收藏编辑 / 胶囊编辑 / 剪贴板模板库 ---- */
Object.assign(DICT_EN, {
  '先选个骨架，或者从空白开始': 'Pick a skeleton, or start blank',
  '会议记录': 'Meeting notes', '议题 · 结论 · 待办': 'Topics · decisions · actions', '周报': 'Weekly report',
  '完成 · 问题 · 下周': 'Done · issues · next week', '读书笔记': 'Reading notes', '摘录 · 想法': 'Quotes · thoughts',
  '复盘': 'Retrospective', '发生了什么 · 下次怎么做': 'What happened · what next', '点子': 'Ideas',
  '问题 · 想法 · 下一步': 'Questions · thoughts · next',
  '内容': 'Content', '截止日期': 'Due date', '重复': 'Repeat', '不重复': 'No repeat', '优先级': 'Priority',
  '预计用时（分钟）': 'Estimate (min)', '等谁做完': 'Waiting on', '不等，随时能做': 'Not waiting — can do any time',
  '还没有子任务。拆小一点，完成率会高很多。': 'No subtasks yet. Break it down — completion rates go way up.', '备注': 'Note',
  '每天写日记时问自己': 'A question to ask yourself daily', '固定一句能帮你想起来要写什么': 'Pin one line to remind yourself what to write',
  '还没有封面': 'No cover yet', '选一张封面': 'Choose a cover', '移除': 'Remove',
  '2:3，压到 400×600 存在本机，不上传。': '2:3 ratio, resized to 400×600 and kept on this device — never uploaded.',
  '书': 'Book', '读完': 'Finished', '书名': 'Title', '作者': 'Author', '评分': 'Rating',
  '读到哪了 %': 'Progress %', '开始读': 'Started', '笔记 / 摘录': 'Notes / excerpts', '日志': 'Log',
  '还没有日志。每读一次记一句，日后能看见这本书陪你走了多久。': 'No log yet. One line per session — later you will see how long this book stayed with you.',
  '点「记一笔」先攒着，保存时一起写进这条记录。': 'Hit “Add entry” to collect notes; they are saved with this record.', '链接': 'Link',
  '影': 'Film', '音': 'Music',
  '封存之后，到期之前它不会出现在笔记、搜索、日历或统计里。': 'Once sealed, until due it will not appear in notes, search, calendar or stats.',
  '模板库': 'Template library', '33 种版式 · 常用的排在最前面': '33 layouts · most used first', '基本': 'Basic',
  '空白便签': 'Blank note', '一张干净的纸': 'A clean sheet', '待办清单': 'To-do list', '可勾选、可加行': 'Ticks and extra rows',
  '今日三件事': 'Three things today', '只做三件': 'Just three', '一句话': 'One line', '摘录 / 座右铭': 'Quote / motto',
  '购物清单': 'Shopping list', '· 一项一行': '· one item per line', '灵感': 'Spark', '随手记下': 'Jot it down',
  '周计划': 'Week plan', '一到五': 'Mon–Fri', '夜间便条': 'Night note', '深色纸': 'Dark paper',
  '拍立得': 'Polaroid', '放一张照片': 'Put a photo', '撕下来的纸': 'Torn page', '手撕毛边': 'Hand-torn edge',
  '索引卡': 'Index card', '带红线的卡': 'Card with red rule', '标签条': 'Label strip', '写日期 / 分类': 'Date / category',
  '打卡卡': 'Habit card', '一周七格': 'Seven cells a week', '大数字': 'Big number', '步骤 / 排名': 'Steps / ranking',
  '剪报': 'Clipping', '旧报纸质感': 'Old newsprint feel', '代码卡': 'Code card', '带行号，可复制': 'Line numbers, copyable',
  '链接卡': 'Link card', '贴一个网址': 'Paste a URL', '引文卡': 'Quote card', '摘一段话': 'Excerpt a passage',
  '迷你表格': 'Mini table', '3×3 记数据': '3×3 data', '检查表': 'Checklist', '一行一项，能勾': 'One per line, tickable',
  '康奈尔笔记': 'Cornell notes', '线索 / 笔记 / 总结': 'Cues / notes / summary', '好在哪 / 差在哪 / 下次': 'What worked / what didn’t / next',
  '读书摘录': 'Book excerpt', '书名 + 一段话': 'Title + a passage', '一天': 'A day', '上午 / 下午 / 晚上': 'Morning / afternoon / evening',
  '做一个决定': 'Make a decision', '选项 / 代价 / 选哪个': 'Options / cost / choice', '二维码': 'QR code',
  '网址 / 一句话变成码': 'URL / line of text to QR', '任务进度': 'Task progress', '做完一项，环就长一格': 'Each done item grows the ring',
  '色板': 'Palette', '存一组颜色，点一下复制': 'Store colors, click to copy', '本板目录': 'Board outline',
  '自动列出这块板子的纸': 'Lists this board’s cards automatically', '倒计时': 'Countdown', '还有几天 / 已经几天': 'Days left / days since',
  '纪念日': 'Anniversary', '每年自动重算的"第几年"': 'Auto-recomputed “year N” each year', '迷你甘特': 'Mini Gantt',
  '几段工期，拖一拖就改': 'Phases you can drag to adjust',
  '拖动卡片换分组 · 点一下回画布定位': 'Drag cards to regroup · click to locate on canvas', '回画布': 'Back to canvas',
});

/* ---- 第十八批：关系/天气/心情 / 笔记弹层 / 分享文本 / 节气 ---- */
Object.assign(DICT_EN, {
  '独自': 'Alone', '家人': 'Family', '朋友': 'Friends', '同事': 'Colleagues', '伴侣': 'Partner',
  '晴': 'Sunny', '多云': 'Cloudy', '阴': 'Overcast', '雪': 'Snow', '雾': 'Fog',
  '低落': 'Low', '平淡': 'Neutral', '还行': 'Okay', '不错': 'Good', '雀跃': 'Elated',
  '今天没有到期的打卡。': 'No check-ins due today.', '还没有笔记。': 'No notes yet.',
  '已加入待办': 'Added to tasks', '已写入今天的日记': 'Written into today’s journal',
  '这笔金额是 0，先去账目改一下': 'This amount is 0 — fix it in Ledger first', '改': 'Edit',
  '今天的四行': 'Today’s four lines', '一行一句，最多四行': 'One sentence per line, up to four',
  '保留最早那篇的标题，其余正文按时间接在后面；指向旧标题的双链会改成新标题，原始记录不另存。': 'Keeps the earliest title, appends the rest of the bodies by time; links to old titles are rewritten to the new title, and no extra copy is kept.',
  '导出的文件里只有密文，没有口令谁也读不出来。口令请通过另一个渠道发给对方。': 'The exported file contains only ciphertext; without the passphrase nobody can open it. Send the passphrase through another channel.',
  '上一则笔记': 'Previous note', '回到富文本（右键排版）': 'Back to rich text (right-click to format)', '已清除写作目标': 'Writing goal cleared',
  '恢复前': 'Before restore', '已恢复': 'Restored', '已恢复这一份': 'Restored this version', '手动': 'Manual',
  '已存一份快照': 'Snapshot saved', '内容没变化，不用重复存': 'Nothing changed — no need to save again',
  '清空这篇的历史？': 'Clear this note’s history?', '只删快照，不动当前正文。': 'Deletes snapshots only; the current body stays.', '历史已清空': 'History cleared',
  '已导出 Markdown': 'Exported Markdown', '已导出自包含 HTML': 'Exported self-contained HTML', '正在准备打印': 'Preparing to print',
  'Markdown 文件': 'Markdown file', '纯文本，带着引用 token': 'Plain text with citation tokens',
  '自包含 HTML': 'Self-contained HTML', '图片和样式一起打包，双击就能看': 'Images and styles bundled — double-click to view',
  '打印 / 存为 PDF': 'Print / save as PDF', '只打这一篇，不打整个应用': 'Prints just this note, not the app',
  '删除这则笔记？': 'Delete this note?', '删除会立即同步到云端，无法撤销。': 'Deletion syncs to the cloud immediately and cannot be undone.',
  '（空）': '(empty)', '已连接': 'Linked', '被引': 'Cited by', '提到这篇': 'Mentions this note',
  '未链接提及': 'Unlinked mentions', '正文出现标题，但没加双链': 'The title appears in the body without a link',
  '先给这篇加个标签': 'Add a tag to this note first',
  '图片已插入（已压缩到约 1100px 宽）': 'Image inserted (compressed to ~1100px wide)',
  '一条记录': 'A record', '已生成分享文件，口令请另外发给对方': 'Share file generated — send the passphrase separately',
  '关闭时': 'On close', '一个人也行': 'Alone is fine', '先把子任务做完': 'Finish subtasks first',
  'Markdown 源码 + 成稿': 'Markdown & preview', '（引用已失效）': '(citation is gone)', '这篇笔记不在了': 'This note is gone',
  '摘录': 'Excerpt', '议题 / 结论 / 待办': 'Topics / decisions / actions',
  /* 二十四节气 */
  '立春': 'Start of Spring', '雨水': 'Rain Water', '惊蛰': 'Awakening of Insects', '春分': 'Spring Equinox', '清明': 'Pure Brightness', '谷雨': 'Grain Rain',
  '立夏': 'Start of Summer', '小满': 'Grain Buds', '芒种': 'Grain in Ear', '夏至': 'Summer Solstice', '小暑': 'Minor Heat', '大暑': 'Major Heat',
  '立秋': 'Start of Autumn', '处暑': 'End of Heat', '白露': 'White Dew', '秋分': 'Autumn Equinox', '寒露': 'Cold Dew', '霜降': 'Frost’s Descent',
  '立冬': 'Start of Winter', '小雪': 'Minor Snow', '大雪': 'Major Snow', '冬至': 'Winter Solstice', '小寒': 'Minor Cold', '大寒': 'Major Cold',
});

I18N_PATTERNS.unshift(
  [/^(.+?)\s*(\d{1,2}\/\d{1,2})\s*·\s*(.+?)\s*(\d{1,2}\/\d{1,2})$/, (m) => `${DICT_EN[m[1]] || m[1]} ${m[2]} · ${DICT_EN[m[3]] || m[3]} ${m[4]}`],
  [/^(\d{4})\s*·\s*([春夏秋冬])$/, (m) => `${m[1]} · ${{ '春': 'Spring', '夏': 'Summer', '秋': 'Autumn', '冬': 'Winter' }[m[2]]}`],
  [/^还没有关联。在正文里写 \[\[另一篇的标题\]\]，或者给它加个标签。$/, () => 'No links yet. Write [[another note’s title]] in the body, or add a tag.'],
  [/^(.+) · 一个人也行$/, (m) => `${m[1]} · alone is fine`],
);

/* ---- 第十九批：账目表单 / 板子右键菜单 ---- */
Object.assign(DICT_EN, {
  '方向': 'Direction', '分类': 'Category', '不指定': 'Unspecified', '日期': 'Date', '从': 'From', '到': 'To',
  '在这里新建贴纸': 'New sticker here', '粘贴到这里': 'Paste here', '整理贴纸': 'Tidy stickers',
  '批注笔': 'Annotation pen', '开一个收件箱': 'Open an inbox', '阅读顺序…': 'Reading order…', '到期…': 'Due dates…',
  '引用另一块板子的纸…': 'Cite a card from another board…', '适合窗口': 'Fit to window', '全选': 'Select all',
  '在这块板子里找…': 'Find in this board…', '改动记录': 'Change log', '橡皮擦': 'Eraser',
  '导出 PNG': 'Export PNG', '导出只读分享页': 'Export read-only share page', '生成加密分享链接…': 'Create encrypted share link…',
  '导出 Markdown': 'Export Markdown', '导出论证提纲': 'Export argument outline', '回收站': 'Trash',
});

/* ---- 第二十批：访客默认名 / 语言名 / 统计与关系图里拼出来的标签 ---- */
const I18N_KIND_EN = { '笔记': 'Note', '待办': 'Task', '日记': 'Journal', '账目': 'Ledger', '收藏': 'Shelf', '标签': 'Tag' };
Object.assign(DICT_EN, {
  '访客': 'Guest', '中文': 'Chinese', '一篇日记': 'A journal entry', '一笔': 'Entry',
});

I18N_PATTERNS.unshift(
  [/^最长的一篇：(.+?)\s*·\s*(\d+)\s*字$/, (m) => `Longest: ${DICT_EN[m[1]] || m[1]} · ${m[2]} words`],
  [/^(\d{4}-\d{1,2}-\d{1,2}) 的日记$/, (m) => `Journal · ${m[1]}`],
  [/^(\d{1,2})\/(\d{1,2}) 的日记$/, (m) => `Journal · ${m[1]}/${m[2]}`],
  [/^(笔记|待办|日记|账目|收藏|标签) · (.+)$/, (m) => `${I18N_KIND_EN[m[1]]} · ${m[2]}`],
  [/^一笔 ([+-]\d[\d.]*)$/, (m) => `Entry ${m[1]}`],
);

/* ---- 第二十一批：gate / 顶栏 / 命令面板 / 设置说明 / 日历格子 ---- */
Object.assign(DICT_EN, {
  /* gate */
  '私人记录馆': 'A private journal', '解锁': 'Unlock', '注册新账号': 'Create an account',
  '已有账号，去登录': 'Already have an account? Sign in', '录一段': 'Record a clip',
  '游客模式里的东西本来就不会保存，离开后这些内容就没了。': 'Things in guest mode were never saved, so they disappear when you leave.',
  '想留下的话，先在板子里': 'To keep them, first ', '导出分享页 / Markdown': 'export a share page / Markdown',
  '游客模式试试 →': 'Try guest mode →', '知道了': 'Got it', '登录失败': 'Sign-in failed',
  '进不去游客模式：': 'Can’t enter guest mode: ', '未知错误': 'Unknown error',
  '这个浏览器没有提供 Web Crypto，无法加密。请通过 https 或 localhost 打开。': 'This browser does not provide Web Crypto, so encryption is unavailable. Open it over https or localhost.',
  /* 顶栏 / 侧栏 / 命令面板 */
  '菜单': 'Menu', '切换主题': 'Toggle theme', 'One Moment：随手记一句（Alt+Q）': 'One Moment: jot a line (Alt+Q)',
  '此刻 · 暂存箱': 'One Moment · scratch box', '游客模式不会写入任何存储': 'Guest mode writes nothing to storage',
  '搜索或跳转…': 'Search or jump to…', '在哪里写': 'Where to write', '没有找到': 'Nothing found',
  '收件箱': 'Inbox', '一段录音': 'A voice clip', '已收进 One Moment · 一段录音': 'Saved to One Moment · voice clip',
  '已收进 One Moment · 收件箱': 'Saved to One Moment · inbox',
  '游客 · 刷新即清空': 'Guest · cleared on reload', '创建记录馆 →': 'Create journal →',
  '已同步': 'Synced', '上次同步': 'Last sync', '同步中': 'Syncing', '未同步': 'Not synced',
  '待保存': 'Unsaved', '闲置': 'Idle', '分钟，已自动锁定': ' min — auto-locked', '前天': 'Day before yesterday',
  '习惯': 'Habits', '读取云端超时，请重新登录': 'Timed out reading the cloud — please sign in again',
  '已经回到那一版，正在重新加载': 'Restored that version — reloading', '启动时出错：': 'Startup error: ',
  '连续性': 'Continuity', '明明从游客进来，点两下又回到登录': 'Entered as guest, yet two clicks led back to sign-in',
  /* 设置里的说明文字 */
  '贴纸、撕纸、入桶这些"动手"的声音': 'Sticker, tear and drop sounds — the hands-on ones',
  '都是本地合成的，没有音频文件；点一下听听': 'All synthesized locally, no audio files — click to listen',
  '写字、打字时出不出声。默认关闭，只留动手的声音': 'Sound while writing or typing. Off by default, keeping only hands-on sounds',
  '只在书写音开启时生效': 'Only applies when writing sounds are on',
  '点一下听听看，都是真实录音': 'Click to preview — all real recordings',
  'mp3 / MIDI；先写好名称、声源、作曲家再收进来，之后好找': 'mp3 / MIDI; fill in name, source and composer first so it’s easy to find later',
  '背景声音量': 'Ambient volume', '按钮、日期、统计里的那一点颜色': 'The accent on buttons, dates and stats',
  '默认是先生这版；选「女士」换成另一枚（只在这台设备上）': 'Default is the gentleman; pick “Lady” for the other one (this device only)',
  '影响笔记正文、日记与贴纸里的字': 'Affects text in notes, journal and stickers',
  '有待办到期时发一条浏览器通知（仅在页面开着时）': 'Send a browser notification when a task is due (only while the page is open)',
  '每天一次，把 1 / 3 / 5 年前的今天推给你（仅在页面开着时）': 'Once a day, bring back this day from 1 / 3 / 5 years ago (only while the page is open)',
  '到期之后，怎么打开一封胶囊': 'How a capsule opens once it’s due',
  '给未来的自己写一封，到期才能拆': 'Write to your future self; it can only be opened when due',
  '空笔记、半年没动的、积压的待办、重复标签': 'Empty notes, untouched for six months, piled-up tasks, duplicate tags',
  '按 ? 也能随时打开这张表': 'Press ? to open this table anytime',
  '它是怎么工作的、数据存在哪、各模块能做什么': 'How it works, where data lives, what each module does',
  '概览带你走一遍导航、写一条、搜一次；详细版可以只挑想看的模块': 'Overview walks you through nav, writing and search; the detailed version lets you pick modules',
  '每张图被几篇笔记用、有没有同一张存了好几份': 'How many notes use each image, and whether one image is stored several times',
  '示例数据会被丢弃，回到连接 / 登录页': 'Sample data will be discarded; back to the connect / sign-in page',
  /* 设置小件 */
  '点这里换头像（PNG / JPG / GIF）': 'Click to change avatar (PNG / JPG / GIF)',
  '朱砂': 'Vermilion', '墨蓝': 'Ink blue', '松绿': 'Pine green', '赭石': 'Ochre', '墨灰': 'Ink grey',
  '默认（先生）': 'Default (gentleman)', '女士': 'Lady',
  /* 账目 / 健康 / 日历 / 时间选择 */
  '最大一笔': 'Largest', '这个月还是一张白纸。': 'This month is still a blank page.',
  '这个月还没有支出记录。': 'No spending recorded this month yet.',
  '小时': 'Hours', '分钟': 'Minutes', '完成时记的': 'Note on completion',
  '实际用时': 'Actual time', '实际分钟': 'Actual minutes', '十六进制颜色': 'Hex colour',
  '空白': 'Empty', '今天': 'Today', '休息日': 'Rest day', '有胶囊在这天开启': 'A capsule opens this day',
  '打开这天的日记': 'Open this day’s journal',
  /* 常用提示 */
  '删了但还能反悔': 'Deleted, but still undoable', '先暂停': 'Pause first',
});

I18N_PATTERNS.unshift(
  [/^(\d{4}-\d{2}-\d{2}) · 空白$/, (m) => `${m[1]} · Empty`],
  [/^(\d{4}-\d{2}-\d{2}) · (\d+) 条记录$/, (m) => `${m[1]} · ${m[2]} entries`],
  [/^(\d{4}-\d{2}-\d{2}) · (\d+) 条记录 · 支出 (¥[\d.,]+)$/, (m) => `${m[1]} · ${m[2]} entries · spent ${m[3]}`],
  [/^(\d+) 条记录$/, (m) => `${m[1]} entries`],
  [/^(.+) · 今天$/, (m) => `${m[1]} · Today`],
  [/^现在是“?(.+)”?$/, (m) => `One Moment: ${m[1]}`],
);

/* ---- 第二十二批：views.js 全模块（笔记/待办/日记/打卡/账目/收藏/胶囊/设置/恢复/版本） ---- */
Object.assign(DICT_EN, {
  '今天还没什么可总结的。': 'Nothing to summarize today yet.',
  '默认是按当天日记、待办、账目、打卡自动拼的，改过就按你写的来。': 'Default is assembled from the day’s journal, tasks, ledger and habits; once edited, yours is kept.',
  '恢复自动': 'Restore auto', '加到这些笔记': 'Add to these notes', '口令': 'Passphrase', '备份口令': 'Backup passphrase',
  '先清空现有内容（覆盖，不留旧记录）': 'Clear existing content first (overwrite, keep no old records)',
  '不勾选时会与现在的记录合并，重复的按时间取较新的。': 'When unchecked, merges with current records; duplicates keep the newer one.',
  '开始恢复': 'Start restoring', '按住左键，沿蜡缝划开': 'Hold the left button and trace along the wax seam',
  '从一边划到另一边，松手会合回去 · Esc 退出': 'Drag from one side to the other; releasing closes it · Esc exits',
  '点击展开': 'Click to open', '跳过': 'Skip', '写满': 'At', '清除': 'Clear', '时光机': 'Time machine',
  '自动保存': 'Auto-save', '每': 'Every', '或每': 'or every', '最多': 'Up to', '份': 'copies',
  '清空历史': 'Clear history', '立即存一份': 'Save a snapshot now',
  '恢复前会先替当前内容存一份': 'The current content is saved first before restoring',
  '恢复这一份': 'Restore this version',
  '还没有快照。点「完成」时会存一份，写满设定字数也会自动存。': 'No snapshots yet. One is saved when you click “Done”, and automatically at the character goal.',
  '左边选一份，这里看成稿。': 'Pick a version on the left to preview here.', '（这一份是空的）': '(This version is empty)',
  '还没有这篇 · 点一下创建': 'Not written yet · click to create', '还没有关联。': 'No links yet.',
  '在正文里写 [[另一篇的标题]]，或者给它加个标签。': 'Write [[another note’s title]] in the body, or add a tag to this note.',
  '在正文里写': 'Write in the body', '## 小标题': '## Subheading', '（或': '(or',
  '），这里就会自动列出来。也可以在右键菜单里把一行改成"标题"。': '), and an outline appears here. You can also turn a line into a “heading” from the right-click menu.',
  '窄': 'Narrow', '宽': 'Wide', '实际用时（分钟）': 'Actual time (minutes)', '往年今日': 'On this day',
  '读': 'Read', '引用': 'Quote', '本周达标': 'This week’s goal', '做了什么': 'What you did',
  '这也是习惯「': 'Also a habit “', '」，顺便记到习惯上': '”, also log it to the habit',
  '主动打卡只记这一次，不进入连续天数，也不要求明天再做。': 'An extra check-in counts only this once: it doesn’t extend the streak or ask for tomorrow.',
  '本月达标': 'This month’s goal', '累计记录': 'Total records', '每天目标次数': 'Daily target',
  '每隔几天': 'Every N days', '每周目标': 'Weekly target', '每周': 'Every week', '为什么想坚持': 'Why keep it up',
  '管理': 'Manage', '合计': 'Total', '本月预算': 'This month’s budget', '已用': 'Used',
  '按自然月统计，超支会标红': 'Counted by calendar month; overspending turns red',
  '还没有账户。先建一个「现金」或「微信」，以后记账就能看见余额。': 'No accounts yet. Create “Cash” or “Wallet” first — balances will show as you log.',
  '＋ 新建账户': '+ New account', '起始余额': 'Starting balance', '从哪天开始算': 'Count from',
  '当前余额': 'Current balance',
  '起始日之前的流水不算进这个账户，避免把旧账重复算一遍。': 'Transactions before the start date are excluded so old entries aren’t counted twice.',
  '账上算出来': 'Calculated',
  '。填实际有多少，差额会记成一笔「对账」，原来的流水一条都不改。': '. Enter the actual amount; the difference is booked as “Reconcile” without touching existing entries.',
  '实际余额': 'Actual balance', '记差额': 'Book difference', '周期': 'Cycle', '几号': 'Day of month',
  '几月': 'Month', '下次': 'Next', '还没有定期账单。': 'No recurring bills yet.', '＋ 新的定期账单': '+ New recurring bill',
  '本书': 'books', '部电影': 'films', '张专辑': 'albums', '平均分': 'Avg rating', '最高分的几条': 'Top-rated',
  '今年的标签': 'This year’s tags', '距离拆封': 'Until unsealing', '可以拆封了': 'Ready to open',
  '已经拆开的': 'Opened', '重读': 'Read again', '最近': 'Recent', '＋ 存为清单': '+ Save as list',
  '叫什么': 'Name', '存下来': 'Save it', '正在翻剪贴板里的字…': 'Scanning clipboard text…',
  '取消封存': 'Unseal', '还没有封存的记录。': 'No sealed records yet.',
  '在笔记里填「封存至」就会藏起来。': 'Fill in “Seal until” on a note to hide it.', '立即同步': 'Sync now',
  '导出为明文 JSON 备份，请妥善保管': 'Export a plaintext JSON backup; keep it safe',
  '整库打成一个加密文件（独立口令），可放 U 盘或网盘': 'Pack the whole vault into one encrypted file (separate passphrase) for a USB drive or cloud storage',
  '恢复': 'Restore', '换仓库、换令牌或切回本机模式': 'Change repo or token, or switch back to local mode',
  '配置': 'Configuration', '安全': 'Security', '先看这一段': 'Read this first',
  'AES-256-GCM · PBKDF2 310k 次 · 密钥不可导出': 'AES-256-GCM · PBKDF2 310k rounds · non-extractable key',
  '端到端': 'End-to-end', '离开电脑时自动清掉内存里的密钥': 'Clear the key from memory when you leave',
  '只存在这台设备的 localStorage，随时可在 GitHub 吊销': 'Stored only in this device’s localStorage; revoke on GitHub anytime',
  '清空内存中的密钥，需要重新输入主密码': 'Clear the key from memory; the master password is required again',
  '读取中…': 'Loading…', '同时清除本机保存的令牌与密钥': 'Also clears the token and key saved on this device',
  '断开': 'Disconnect', '从仓库中移除账号与加密数据，不可恢复': 'Removes the account and encrypted data from the repo; irreversible',
  '最新': 'Latest', '回到这一版': 'Restore this version', '当前密码': 'Current password', '新密码': 'New password',
  '确认新密码': 'Confirm new password',
  '密码不会被存储。换密码后，其他设备需要用新密码重新登录。': 'Passwords are never stored. After changing it, other devices must sign in with the new one.',
  '确认更换': 'Change it', '无法恢复': 'Irreversible',
  '开始写。输入 @ 引用一篇笔记，/ 引用日记、收藏或贴纸；右键改字号颜色，或点工具栏的 </> 写 Markdown。': 'Start writing. Type @ to cite a note, / to cite the journal, shelf or a sticker; right-click to change size and colour, or use </> in the toolbar for Markdown.',
  '比如 30': 'e.g. 30', '多一次': 'One more', '不限': 'Unlimited', '贴到剪贴板': 'Paste to board',
  '按住左键，划过蜡封': 'Hold the left button and swipe across the wax seal',
  '现在就写。到期之前，它不会出现在任何地方。': 'Write it now. Until it’s due, it won’t appear anywhere.',
  '搜点什么；也可以用 类型:待办 标签:工作 早于:2026-01': 'Search anything; also try type:task tag:work before:2026-01',
  '比如：这个月没做完的': 'e.g. unfinished this month', '至少 8 位': 'At least 8 characters',
  '今天到期': 'Due today', '还没有笔记。第一句往往最难，也最值得。': 'No notes yet. The first line is the hardest — and the most worth it.',
  '书架还是空的。记下正在读的书、想看的电影。': 'The shelf is empty. Note what you’re reading and the films you want to watch.',
});

/* ---- 第二十三批：board.js 贴纸板（上半：列表 / 版本 / 分享 / 工具条 / 归档 / 收件箱 / 引用 / 背景） ---- */
Object.assign(DICT_EN, {
  'INKSiME · 剪贴板': 'INKSiME · Boards', '只读': 'Read-only', '跳到哪一张': 'Jump to a card',
  '由剪贴板生成的只读快照 · 这一页不会随板子改动': 'Read-only snapshot from this board · won’t change with it',
  '还没有剪贴板。建一块，随手贴点什么。': 'No boards yet. Make one and pin anything.',
  '新建第一块': 'New board',
  '只找名字。想找板子里写的字，进去之后按 ⌘F。': 'Names only. To find text inside a board, open it and press ⌘F.',
  '删除这块剪贴板': 'Delete this board', '贴纸会一起删除，无法恢复': 'Its cards are deleted too; cannot be undone',
  '＋ 一项': '+ Item', '点这里选一张图': 'Click to choose an image', '背面': 'Back', '翻回正面': 'Turn to front',
  '+ 行': '+ Line', '＋ 一件事': '+ One thing', '从照片取色': 'Pick from photo',
  '这块板子上还没有别的纸。': 'No other cards on this board yet.', '点一行就飞过去': 'Click a line to fly there',
  '倒数': 'Countdown', '正数': 'Count up', '＋ 一段': '+ One segment',
  '这块剪贴板不存在，可能已被删除。': 'This board doesn’t exist; it may have been deleted.',
  '正在解密这块板子…': 'Decrypting this board…', '拖一张过来': 'Drag one over', '← → 翻页 · Esc 退出': '← → to flip · Esc to exit',
  '还没有存过视角。挪到你想记住的位置，点下面那一行。': 'No saved views yet. Move to the spot you want to remember and click the line below.',
  '＋ 把当前视野存下来': '+ Save this view', '写上去': 'Write on it', '回到这个版本': 'Go back to this version',
  '还没有存过版本。': 'No saved versions yet.',
  '在板子空白处右键 →「存一个版本」，之后可以整块回来。': 'Right-click empty space → “Save a version” to bring the whole board back later.',
  '手动存的版本不会自动消失，最多留 8 个。回滚是一步操作，随时能撤销。': 'Manual versions never expire; up to 8 are kept. Rolling back is one step and can be undone.',
  '存下当前这一版': 'Save this version', '这一页会用 AES-GCM 加密后塞进链接的': 'This page is AES-GCM encrypted and packed into the link',
  '复制链接': 'Copy link', '复制口令': 'Copy passphrase', '口令不放进链接': 'Passphrase is not in the link',
  '分享这块板子': 'Share this board', '导出 HTML 文件': 'Export HTML file',
  '一个自包含的网页，双击就能看，带目录 / 搜索 / 缩放': 'A self-contained page: double-click to open, with outline / search / zoom',
  '生成加密链接': 'Create encrypted link', '密文放进链接，口令另给；不用服务器': 'Ciphertext goes in the link, passphrase sent separately; no server',
  '文件适合存档和打印；链接适合发给人，但不要把口令和链接放在同一条消息里。': 'Files suit archiving and printing; links suit sharing, but never send passphrase and link in the same message.',
  '没有明显变化': 'No visible changes',
  '这块板子上的每一步都记下来了：谁在什么时候动了什么，都能回到那一步之前。': 'Every step on this board is recorded: who moved what and when, and you can go back to before any step.',
  '回到这里': 'Return here', '这块板子还没有改动记录。': 'No changes recorded on this board yet.',
  '贴一张纸、挪一下位置，这里就会有第一条。': 'Pin a card or move something and the first entry appears.',
  '复制成一段': 'Copy as text', '回放不会改动任何东西': 'Playback changes nothing', '时间线回放': 'Timeline playback',
  '张已选': 'selected', '字体': 'Font', '换一个': 'Change', '字号': 'Size', '行距': 'Line spacing', '对齐': 'Align',
  '左': 'Left', '中': 'Center', '右': 'Right', '字色': 'Text colour', '深墨': 'Dark ink', '浅色': 'Light',
  '纸张形态': 'Paper style', '边框': 'Border', '阴影': 'Shadow', '折角': 'Dog-ear', '平': 'Flat', '翻开': 'Open',
  '固定方式': 'Pin style', '贴在哪边': 'Where to pin', '正中': 'Center', '左上': 'Top left', '右上': 'Top right',
  '印章': 'Stamp', '印泥': 'Ink pad', '拿在手里': 'In hand', '取回': 'Take back', '清空回收站': 'Empty trash',
  '看看': 'Take a look', '到期那天': 'Due date',
  '到期那天这张纸会泛红，顶上也会留一条提示。': 'On the due date this card turns red and a reminder appears at the top.',
  '就这天': 'This day', '选一个近的日子，或者自己挑一天。到期那天它们会一起泛红。': 'Pick a nearby day, or choose one. They all turn red on that day.',
  '自己挑一天': 'Pick a day', '用这一天': 'Use this day',
  '到日子的那张会在板上泛红、顶上也会留一条提示。点一行就跳到那张纸。': 'Due cards turn red on the board and a reminder appears at the top. Click a line to jump to that card.',
  '归档不会删东西，只是从板上挪开。放回来还回原来的位置。': 'Archiving deletes nothing; it just moves the card off the board. Restoring puts it back where it was.',
  '放回来': 'Restore', '归档区是空的。': 'Archive is empty.',
  '右键选「归档」，或者选中几张后用工具条收起来。': 'Right-click → “Archive”, or select several cards and tuck them away with the toolbar.',
  '全部放回来': 'Restore all', '归档的东西不参与搜索和整理': 'Archived cards are skipped by search and tidy',
  '按位置编号': 'Number by position', '其余的不动': 'Leave the rest', '编号还在，只是不画线': 'Numbers stay, just no lines drawn',
  '清空顺序': 'Clear order', '线会一起消失': 'Lines disappear too',
  '新贴的纸先落在这里，拖出去就算归位；不想一张张拖，就一次铺开。': 'New cards land here; drag one out to place it, or spread them all at once.',
  '全部铺开': 'Spread all', '在收件箱右边排成格子': 'Lay them out in a grid to the right of the inbox',
  '把收件箱挪到视野里': 'Bring the inbox into view', '现在可能滚出去了': 'It may be out of view now',
  '关掉收件箱': 'Close inbox', '里面的纸留在原处': 'Its cards stay where they are', '粗细': 'Width',
  '画在某张纸上，笔迹就归那张纸：跟着它一起挪、一起转、一起翻面。': 'Drawn on a card, strokes belong to it: move, rotate and flip together.',
  '只回退这一张：位置、别的纸都不动。': 'Only this card: position and other cards stay untouched.',
  '（空的）': '(empty)', '当前': 'Current', '回到这版': 'Back to this version',
  '只有这一块板子，没得引用。': 'Only this board exists — nothing to cite.',
  '再建一块，或者先在别的板子上贴点东西。': 'Make another, or pin something on another board first.',
  '这块板子上还没有能引用的纸。': 'No cards on this board to cite yet.', '← 换一块板子': '← Another board',
  '引用不是复制：你在这里改字，原来那张也会跟着改。位置、纸色、印章还是各管各的。': 'A citation isn’t a copy: edit here and the original changes too. Position, paper and stamp stay separate.',
  '跳到原件': 'Jump to original', '打开那块板子，并选中它': 'Open that board with it selected',
  '从原件再拉一次': 'Pull from the original again', '别处改过、这边还没更新时用': 'Use when edited elsewhere before this side updated',
  '断开引用，变成独立一张': 'Detach citation to a standalone card', '以后各改各的': 'Edit independently from now on',
  '板子背景': 'Board background', '自动归档': 'Auto-archive',
  '打开板子的时候，超过这个天数没动过的纸会自动收进归档。收起来不是删，随时能放回来。': 'When opening a board, cards untouched longer than this are archived. Nothing is deleted; restore anytime.',
  '现在就按这个收一遍': 'Archive by this rule now', '环境声': 'Ambient',
  '只在有动作时响一点，停手就退回去；默认关。': 'Only a soft sound on actions, fades when idle; off by default.',
  '这些只影响你自己怎么看，不会写进板子，也不影响导出。': 'These only affect how you see it; not saved to the board, export unaffected.',
  '回到目录': 'Back to index', '去哪张目录': 'Which index card', '只在': 'Only', '这块板子里': 'in this board',
  '比对词，不联网、不调用任何服务。 点一张就把它连过来——像听见自己写过的话。': 'Compares words — no network, no services. Click one to link it over, like hearing what you once wrote.',
  '这块板子里还没有和它写得像的纸。': 'Nothing on this board reads like it yet.',
  '再贴几张、写长一点，回声就会出现。': 'Add a few more cards and write more; echoes will appear.',
  '没有选中哪一张。下面是关系最多的几张——点一张就能跳过去。': 'Nothing selected. Below are the most connected cards — click one to jump.',
  '这块板子上还没有连线。选中一张纸再点这里，或者右键一张纸 →「连到另一张」。': 'No lines on this board yet. Select a card and click here, or right-click a card → “Link to another”.',
  '这张还没有连接。右键它 →「连到另一张…」，或者先选中它再点这里的「连」。': 'Not linked yet. Right-click it → “Link to another…”, or select it and click “Link” here.',
  '做什么': 'What for', '删掉这段': 'Delete this segment', '好': 'Good', '挂在哪一行': 'Which line',
  '这条旁批': 'This side note', '拆掉这条': 'Remove this', '在这里写你的名字 / 缩写': 'Write your name / initials here',
  '就用这个': 'Use this', '折角里那句': 'The line in the dog-ear', '折角大小': 'Dog-ear size', '按字算': 'By text length',
  '默认跟着字数长：字越多折角越大；想再大 / 小一点就拖这里。': 'Grows with text length by default: more text, bigger dog-ear; drag here to adjust.',
  '连折角一起展开': 'Unfold with the dog-ear',
  '给冲动按下暂停：锁住期间双击不进编辑、勾选也不响应； 真改了主意只能': 'Pause impulsiveness: while locked, double-click and ticking don’t respond; to change your mind you must',
  '撕掉重写': 'Tear it up and rewrite',
  '——撕掉会留在改动记录里，看得见你反悔过。': '— tearing is recorded in the change log so your change of heart stays visible.',
  '提前解锁': 'Unlock early', '算了，我要现在改': 'Let me change it now',
  '标签可以跨纸复用：输入过的会自动出现在下一次的候选里，搜索里也能按标签筛。': 'Tags are reused across cards: ones you typed appear as suggestions next time, and search filters by tag.',
  '这块板子上还没有别的标签。': 'No other tags on this board yet.', '新标签': 'New tag', '就这些': 'That’s all',
  '还没有规则。写一条，之后贴进来的纸就会自动归位。': 'No rules yet. Add one and new cards are filed automatically.',
  '规则只影响之后贴进来的纸，不会挪动已经在板上的东西。分组的框会自动长到刚好装下。': 'Rules only affect cards added later, never existing ones. Group frames grow to fit.',
  '加一条': 'Add one', '网格': 'Grid', '按现在的阅读顺序排成格子': 'Lay out in a grid by current reading order',
  '时间线': 'Timeline', '按创建时间横着排开': 'Spread horizontally by creation time', '按颜色': 'By colour',
  '同一种纸放成一排': 'One row per paper colour', '常用': 'Common', '按你插过的次数': 'By how often you inserted them',
  '全部模板': 'All templates', '换个说法试试，或者直接从空白开始。': 'Try different words, or start from a blank card.',
  '找纸上写的字…': 'Find text on cards…', '缩小': 'Zoom out', '放大': 'Zoom in',
  '写点只有自己看的…': 'Write something for your eyes only…', '双击换语言': 'Double-click to switch language',
  '复制这段代码': 'Copy this code', '贴一段代码…': 'Paste a snippet…', '在新窗口打开': 'Open in new window',
  '摘一段话…': 'Take a passage…', '—— 出处': '— Source', '加一行': 'Add a line', '贴一个网址或一句话': 'Paste a URL or a line',
  '在做什么': 'What you’re doing', '加一个颜色': 'Add a colour', '在等什么': 'Waiting for', '排一段日子': 'Plan some dates',
  '掀开折角看里面的话': 'Lift the dog-ear to read the hidden line', '点一下掀开折角': 'Click to lift the dog-ear',
  '点一下收起来': 'Click to fold back', '落款': 'Signature', '位置已锁定': 'Position locked',
  '时间锁：到期前改不了': 'Time lock: can’t edit before due', '旋转': 'Rotate', '剪贴板名称': 'Board name',
  '撤销 ⌘Z': 'Undo ⌘Z', '重做 ⇧⌘Z': 'Redo ⇧⌘Z', '按分组排成几列': 'Arrange in columns by group',
  '一张张讲（← → 翻，Esc 退出）': 'Present card by card (← → to flip, Esc to exit)',
  '收起 / 展开工具栏': 'Collapse / expand toolbar', '飞到目录卡（没有就建一张）': 'Fly to the index card (create one if missing)',
  '到日子的纸会泛红': 'Cards that are due turn red', '放大 ⌘+': 'Zoom in ⌘+', '缩小 ⌘−': 'Zoom out ⌘−',
  '点击回到 100%': 'Click to reset to 100%', '适合窗口 ⌘0': 'Fit to window ⌘0', '替换文字': 'Replace text',
  '新的字…': 'New text…', '点击或拖动这里移动视野': 'Click or drag here to pan',
  '钉在一起 · 点一下拆开': 'Pinned together · click to detach', '比如：这一章的资料': 'e.g. notes for this chapter',
  '删掉这个视角': 'Delete this view', '比如：第一页': 'e.g. First page', '（留空就是没有标签）': '(leave empty for no tag)',
  '翻到背面看备注 F': 'Flip to back for notes F', '在这张贴纸上盖章': 'Stamp this card',
  '连到另一张贴纸': 'Link to another card', '固定位置 L': 'Pin position L', '复制一张 ⌘D': 'Duplicate ⌘D',
  '置底 [': 'Send to back [', '上移一层': 'Bring forward', '下移一层': 'Send backward', '置顶 ]': 'Bring to front ]',
  '撕掉 Del': 'Tear off Del', '左对齐': 'Align left', '水平居中': 'Center horizontally', '顶端对齐': 'Align top',
  '垂直居中': 'Center vertically', '水平等距': 'Distribute horizontally', '垂直等距': 'Distribute vertically',
  '圈成一组（拖框整组挪）': 'Group (drag frame to move together)', '收成一摞（点一下摊开）': 'Stack (click to fan out)',
  '合并成一张长卡': 'Merge into one long card', '复制这些': 'Copy these', '把它们串起来': 'Chain them together',
  '给这些设到期': 'Set due date for these', '锁住位置': 'Lock position', '把这几张导出成一张图': 'Export these as one image',
  '归档这些（不删，随时放回来）': 'Archive these (keep, restore anytime)', '撕掉这些 Del': 'Tear these off Del',
  '比如：已复盘': 'e.g. Reviewed', '永久删除': 'Delete permanently', '回到目录卡': 'Back to index card', '一段事': 'A span',
  '写在页边的那句话…': 'The line in the margin…', '只有自己知道的那句…': 'The line only you know…',
  '旅行 / 待办 / 引用…': 'Travel / tasks / citations…', '关键词，比如 会议': 'Keyword, e.g. meeting',
  '分组名，比如 工作': 'Group name, e.g. work', '找模板：会议、清单、摘录…': 'Find a template: meeting, checklist, excerpt…',
  /* 纸色 / 字体 / 边框 */
  '米白': 'Rice white', '牛皮': 'Kraft', '便签黄': 'Sticky yellow', '便签粉': 'Sticky pink', '便签蓝': 'Sticky blue',
  '薄荷': 'Mint', '淡紫': 'Lilac', '格纹': 'Grid', '点阵': 'Dots', '横线': 'Ruled', '水彩': 'Watercolour',
  '报纸': 'Newsprint', '透明': 'Clear', '图钉': 'Pushpin', '胶带': 'Tape', '夹子': 'Clip', '不固定': 'Unfixed',
  '宋体': 'Serif', '黑体': 'Sans', '等宽': 'Mono', '楷体': 'Kaiti', '仿宋': 'Fangsong', '圆体': 'Rounded',
  '隶书': 'Clerical', '打字机': 'Typewriter', '手写': 'Handwritten', '直角': 'Square', '圆角': 'Rounded', '撕边': 'Torn edge',
  '平贴': 'Flat', '翘起': 'Curled', '无框': 'Borderless', '细线': 'Thin', '双线': 'Double', '虚线': 'Dashed',
  '紧凑': 'Tight', '正常': 'Normal', '舒展': 'Loose',
});

/* ---- 第二十四批：board.js 贴纸板（下半：纸色 / 工具 / 印章 / 折角 / 时间锁 / 批注 / 复习 / 归档 / 导出） ---- */
Object.assign(DICT_EN, {
  '朱红': 'Vermilion', '墨黑': 'Ink black', '靛蓝': 'Indigo', '竹绿': 'Bamboo green', '白': 'White',
  '另一块板子': 'Another board', '就是今天': 'Today', '距离': 'Left', '没挑日子': 'No date', '工期': 'Duration',
  '一段': 'a span', '自动归类': 'Auto-file', '原件已不存在': 'Original no longer exists', '原件已删除': 'Original deleted',
  '一块已经删掉的板子': 'A deleted board', '方': 'Square', '圆': 'Circle', '椭圆': 'Ellipse', '双框': 'Double frame',
  '纯文本': 'Plain text', '还没有链接': 'No links yet', '挑个日子': 'Pick a day', '6 小时': '6 hours',
  '一时冲动，睡一觉再说': 'Sleep on it', '明天再看还这么想吗': 'Still want it tomorrow?',
  '放三天，还想改就改': 'Leave it 3 days — change it if you still want', '该复习了': 'Time to review',
  '还没怎么动过': 'Barely touched', '已经很旧了': 'Quite old', '有细褶了': 'Fine creases', '边角起毛了': 'Fuzzy corners',
  '还新': 'Still new', '注': 'Note', '支持': 'Supports', '反驳': 'Rebuts', '延伸': 'Extends', '例证': 'Example',
  '这块板子已经有点大（超过 700 KB），GitHub 单文件上限约 1 MB，建议少放几张图': 'This board is getting big (over 700 KB); GitHub’s single-file limit is about 1 MB — consider fewer images',
  '读取失败': 'Failed to read', '在纸上画，笔迹跟着纸走 · B': 'Draw on a card; strokes follow it · B',
  '按住左键擦印章，擦不干净 · E': 'Hold the left button to erase stamps, leaves smudges · E',
  '先选中一张纸，再盖 · 正反面都行': 'Select a card first, then stamp · either side',
  '笔的颜色和粗细': 'Pen colour and width', '暂时藏起所有批注': 'Hide all annotations for now',
  '待办 / 会议 / 摘录… 插进来就排好版': 'Tasks / meetings / excerpts… inserted already laid out',
  '换板子的背景': 'Change board background', '拖动时吸到 20px 网格': 'Snap to 20px grid while dragging',
  '网格 / 时间线 / 按颜色': 'Grid / timeline / by colour', '给纸编号，导出按这个先后': 'Number cards; exports follow this order',
  '新贴的纸先落进去，拖出来算归位': 'New cards land here; dragging out places them',
  '从板上挪开，还能放回来': 'Moves off the board; can be restored', '把这处的取景存下来': 'Save this view',
  '存一份 / 回到某一版': 'Save a version / go back to one', '多久没动就自动收起来': 'Archive after this many idle days',
  '含某个词的新纸，自动走进分组': 'New cards containing a word file into a group',
  '在这块板子里找 / 替换 · ⌘F': 'Find / replace in this board · ⌘F', '每一步都能回到之前': 'Every step can be undone',
  '把这段时间线放一遍': 'Play this timeline', '按创建时间排成一条河': 'A river ordered by creation time',
  '和这张纸写得像的几张': 'Cards that read like this one', '和这张纸相连的都在这里': 'Everything linked to this card is here',
  '语义缩放 / 磁吸 / 流光 / 纸纹': 'Semantic zoom / snap / glow / paper grain', '导出这张图': 'Export this image',
  '导出 Markdown，按阅读顺序': 'Export Markdown in reading order', '一个只读的 HTML，别人直接打开': 'A read-only HTML others can open directly',
  '打印或另存为 PDF': 'Print or save as PDF', '锁到': 'Lock until', '还剩': 'Left', '一张贴纸': 'A sticker',
  '已重命名': 'Renamed', '看板：拖动卡片换分组': 'Kanban: drag cards to change group', '方格': 'Grid', '宣纸': 'Xuan paper',
  '亚麻': 'Linen', '橡木': 'Oak', '雾绿': 'Mist green', '暮灰': 'Dusk grey', '月白': 'Moon white', '砂砾': 'Gravel',
  '藕荷': 'Lotus pink', '竹青': 'Bamboo green', '石墨': 'Graphite', '素白': 'Plain white', '换背景': 'Change background',
  '网格吸附': 'Snap to grid', '已吸到 20px 网格': 'Snapped to 20px grid', '网格吸附关掉了': 'Grid snap off',
  '先点一张纸，再盖章': 'Click a card first, then stamp', '这张锁住了，先解锁': 'This card is locked — unlock first',
  '批注都露出来了': 'Annotations shown', '批注暂时藏起来了': 'Annotations hidden for now', '关': 'Off', '半年': '6 months',
  '自动归档关掉了': 'Auto-archive off', '先选一个天数': 'Pick a number of days first', '没有到年纪的纸': 'No cards old enough',
  '至少两张纸才排得成时间轴': 'Need at least two cards for a timeline',
  '时间轴视图：按创建时间排的河 · 点纸或 Esc 退出': 'Timeline view: a river by creation time · click a card or Esc to exit',
  '语义缩放': 'Semantic zoom', '缩得很远时只留纸色和标题，放大才写字': 'Zoomed far out shows only paper colour and title; text appears when zoomed in',
  '磁吸成行': 'Snap to rows', '拖到另一张纸旁边，"啪"地贴成一排': 'Drag beside another card and snap into a row',
  '连线流光': 'Link glow', '线上有一颗光点在慢慢走': 'A light dot slowly travels along the line',
  '纸张纹理': 'Paper grain', '纸面多一层很轻的纤维': 'A light layer of fibres on the paper', '板子的年轮': 'Board rings',
  '越久没动的纸越泛黄，一眼看出哪几张凉着': 'Cards untouched longer yellow more — spot the neglected ones at a glance',
  '影随日移': 'Sun-moving shadows', '纸影按当前时刻投：早上偏西、正午最短、傍晚偏东': 'Shadows follow the time of day: west in the morning, shortest at noon, east at dusk',
  '提灯夜读': 'Lantern reading', '板子暗下来，只有灯圈里那张清楚；灯跟着指针走': 'The board dims; only the card in the lantern is clear, and the lantern follows the pointer',
  '纸': 'Paper', '钟': 'Clock', '太长了，放不下': 'Too long to fit', '取消一项': 'Undo one', '完成一项': 'Complete one',
  '加了一项': 'Added one', '删掉一个颜色': 'Remove a colour', '取这张照片的平均色': 'Pick this photo’s average colour',
  '最多 12 个颜色': 'Up to 12 colours', '板上还没有别的纸': 'No other cards on the board', '贴一张目录': 'Pin an index card',
  '目录卡贴好了：它会自己列出板上的每一张纸': 'Index card pinned: it lists every card on the board by itself',
  '先选一张纸，再听它的回声': 'Select a card, then listen for echoes', '顺着回声连一张': 'Follow an echo to link one',
  '连上了 · 两张说得上是同一件事': 'Linked · these two are about the same thing', '它指向': 'Points to', '有连线': 'Has links',
  '指向它': 'Points here', '再隔一层': 'One more hop', '隔一层': 'One hop', '这块板子的关系网': 'This board’s link map',
  '切换倒数 / 正数': 'Switch countdown / count up', '每年重复': 'Repeats yearly', '改了个日子': 'Changed the date',
  '这一段': 'This segment', '拖条能整体挪；拖右端改结束。想改细一点就在这里填。': 'Drag the bar to move it; drag the right end to change the end. Fill in here for precision.',
  '改一段工期': 'Edit a duration', '删掉一段工期': 'Delete a duration', '改结束': 'Change end', '挪一段工期': 'Move a duration',
  '加一段工期': 'Add a duration', '锁住这张纸': 'Lock this card', '提前解锁了': 'Unlocked early',
  '这张纸上还没写字': 'Nothing written on this card yet', '改这条旁批': 'Edit this side note',
  '右边挂一条旁批': 'Hang a side note on the right', '像真纸页边上的那行小字，跟着正文某一行走': 'Like small print in a real margin, follows a line of the body',
  '（空行）': '(empty line)', '改掉': 'Change it', '挂上': 'Hang it', '还没写东西': 'Nothing written yet',
  '改旁批': 'Edit side note', '挂一条旁批': 'Hang a side note', '挂在右边了 · 点那条小注展开': 'Hung on the right · click the note to expand',
  '拆掉旁批': 'Remove side note', '这条旁批拆掉了': 'Side note removed', '签上了': 'Signed', '擦掉落款': 'Erase signature',
  '落款擦掉了': 'Signature erased', '写个落款': 'Write a signature',
  '写一次，之后每张纸都能按上；写得随意一点更像手写': 'Write once and stamp it on any card; a loose hand looks more handwritten',
  '还没写呢': 'Not written yet', '改折角里那句': 'Edit the line in the dog-ear', '折一角，藏一句话': 'Fold a corner to hide a line',
  '把这一角折起来，那句话就压在下面了': 'Fold this corner and the line stays underneath', '折起来': 'Fold it',
  '折角藏话': 'Dog-ear with a secret', '折好了 · 折过来那一角上写着，点它才看得见': 'Folded · the line is on the folded corner, click to see it',
  '展开折角': 'Unfold', '展开成一张平纸了': 'Unfolded to a flat sheet', '时间锁': 'Time lock',
  '锁住之后，到期之前改不了': 'Once locked, can’t edit until due', '复习了一次': 'Reviewed once', '取消复习': 'Cancel review',
  '标记为要复习': 'Mark for review', '不再提醒复习': 'Stop reminding to review',
  '挂上了：到期那天纸角会亮一下，点一下算复习': 'Set: the corner lights up on the due day; click it to count as reviewed',
  '恢复重量': 'Restore weight', '压上镇纸': 'Put a paperweight', '压上镇纸：这张更稳、更压得住': 'Paperweight on: this card sits steadier',
  '拿掉镇纸，轻了': 'Weight removed — lighter', '这张是空的，撕开也没内容': 'This card is empty — nothing inside to tear',
  '撕成两半': 'Tear in half', '撕成两半 · 靠在一起会自己拼回去': 'Torn in half · bring them together to mend',
  '拼回原样': 'Mend it back', '拼回原样了': 'Mended back together',
  '还没有带语气的连线：右键一条线 →「这条线表示」': 'No toned lines yet: right-click a line → “This line means”',
  '# 论证提纲': '# Argument outline', '提纲已复制到剪贴板': 'Outline copied to clipboard', '贴标签': 'Add tag',
  '标签清空了': 'Tags cleared', '删掉归类规则': 'Delete filing rule',
  '新贴的纸按关键词自己走进分组': 'New cards file into a group by keyword', '先写一个关键词': 'Write a keyword first',
  '加归类规则': 'Add filing rule', '没找到': 'Not found', '先在上面写要找的字': 'Type what to find above first',
  '新旧一样，没什么可换的': 'Nothing to replace — same text', '没有匹配的纸': 'No matching cards',
  '这几张里没有要找的字': 'None of these cards contain it',
  '这个浏览器分不出画布，可以改用「分享页」': 'This browser can’t render the canvas; try “Share page”', '一二三四五六日': 'Mon Tue Wed Thu Fri Sat Sun',
  '导出失败': 'Export failed', '已导出 PNG': 'PNG exported', '导出失败：': 'Export failed: ', '微调位置': 'Fine-tune position',
  '会保留一点手贴的歪斜': 'Keeps a touch of hand-placed tilt', '排好了': 'Arranged', '贴一张贴纸': 'Pin a sticker',
  '落进收件箱了': 'Landed in the inbox', '贴纸已添加': 'Sticker added',
});

/* ---- 第二十五批：insights / relgraph / musicpicker / health / focus / markdown 等 ---- */
Object.assign(DICT_EN, {
  /* insights */
  '上一周': 'Previous week', '下一周': 'Next week', '那一项': 'That item', '取消完成': 'Unmark done', '标记完成': 'Mark done',
  '这天没有待办。想加一条？用下面的「加待办」。': 'No tasks for this day. Want one? Use “Add task” below.',
  '还没有打卡项。': 'No habits yet.', '一封还没到期的信': 'A letter not yet due', '已可拆封': 'Ready to open',
  '封存中 · 到期才能看': 'Sealed · visible when due', '还没有标签。': 'No tags yet.', '还没有标记过心情。': 'No moods recorded yet.',
  '还没有记过地点。': 'No places recorded yet.', '还没有记过和谁。': 'No people recorded yet.', '多花': 'Spent more', '省下': 'Saved',
  '给待办填一个「预计用时」，完成时记下实际用了多久，这里就会出现偏差。': 'Give a task an “estimated time” and log the actual duration when done to see the variance here.',
  'Booklet · 装订成册': 'Booklet · bound edition', '这个月还没有日记。': 'No journal entries this month yet.',
  '一月': 'January', '二月': 'February', '三月': 'March', '四月': 'April', '五月': 'May', '六月': 'June',
  '七月': 'July', '八月': 'August', '九月': 'September', '十月': 'October', '冬月': 'November', '腊月': 'December',
  '加密分享这一年': 'Encrypt and share this year', '口令至少 4 位': 'Passphrase must be at least 4 characters',
  '来自 INKSiME': 'From INKSiME', '这一天没有留下字。': 'Nothing written on this day.',
  '这周还没勾掉什么事。': 'Nothing ticked off this week yet.', '下周还是空的。': 'Next week is still empty.',
  '已导出这一周': 'Week exported', '这个月没有留下字。': 'Nothing written this month.',
  '已复制这一年的文字': 'This year’s text copied', '打开了打印面板，选「另存为 PDF」就是年鉴': 'Print panel opened — choose “Save as PDF” for the yearbook',
  '已生成加密文件': 'Encrypted file created', '哪一天开启': 'Opening day', '拖到别的日子改期': 'Drag to another day to reschedule',
  '至少 4 位': 'At least 4 characters', '· 休息日': ' · Rest day', '· 今天': ' · Today', '· 就是这周': ' · this week',
  /* relgraph */
  '开着': 'On', '没有符合筛选的相连记录。': 'No linked records match the filter.',
  '打开后，把「彼此也有关系」的几张纸归成一伙，每伙一种颜色。': 'When on, cards related to each other are grouped, one colour per group.',
  '这张网还太散，谁和谁都不同伙。多写点同一天、同标签的东西试试。': 'This net is too loose — no two cards are related. Try more entries on the same day or with the same tag.',
  '算一遍（约一秒）': 'Calculate (about a second)', '没找到线索。给它加个标签，或者记上地点、日期。': 'No clues found. Add a tag, or record a place or date.',
  '还没有标签。给笔记加两个标签，这里就长出来了。': 'No tags yet. Add two tags to a note and they grow here.',
  '这两张纸在眼前没有连起来，试着调大连接上限': 'These two cards aren’t connected in view — try raising the link limit',
  '复制失败，手动选一下吧': 'Copy failed — select it manually', '（已删除）': '(deleted)',
  '还只有这一张。右键或双击任意卡片换中心，走过的每一步都会记在这里。': 'Only this one. Right-click or double-click any card to change the centre; every step is recorded here.',
  '还没有书签。转到想看的一屏，点「存下这一屏」。': 'No bookmarks yet. Go to the view you want and click “Save this screen”.',
  '暂时一条关系都没有。': 'No links at all for now.', '还没有关系。': 'No links yet.',
  '低动效：惯性、连线生长都关掉了': 'Low motion: inertia and line growth are off',
  '再点一张纸，看它俩是怎么连上的 · Esc 取消': 'Click another card to see how they connect · Esc cancels',
  '再点一张纸，找它们之间的路': 'Click another card to find the path between them',
  '再点一张纸，把它们连起来 · Esc 取消': 'Click another card to link them · Esc cancels',
  '再点一张纸，把它们连起来': 'Click another card to link them', '至少留一类': 'Keep at least one kind', '已连上': 'Linked',
  '本次先隐藏': 'Hide for now', '这条线先不画（刷新就回来）': 'Don’t draw this line (returns on reload)',
  '先隐藏了，刷新会回来': 'Hidden for now; returns on reload', '以后都不连': 'Never link',
  '记在本机，以后重算也不再出现': 'Saved on this device; won’t reappear after recalculation',
  '以后都不连了（设置里可以恢复）': 'No longer linked (restore in settings)', '剪断这条手动连线': 'Cut this manual link',
  '手动连线已剪断': 'Manual link cut', '四项各 25%': 'All four at 25%', '按关系分团：同团一种颜色': 'Group by relation: one colour per group',
  '不再分团': 'Stop grouping', '已导出 SVG': 'SVG exported', '已导出 PNG': 'PNG exported', '导出失败了': 'Export failed',
  '这张图导不出来，试试 SVG': 'Couldn’t export this image — try SVG', '导出这张图': 'Export this image', 'PNG 图片': 'PNG image',
  '2 倍图，纸色底，适合贴进周报': '2× image on paper background, good for reports', 'SVG 矢量': 'SVG vector',
  '可以再放大改字，透明度也留着': 'Scales up cleanly and text stays editable', 'A3 海报': 'A3 poster',
  '带标题、图例和二维码，直接打印或存成 PDF': 'With title, legend and QR code; print or save as PDF',
  '这张纸旁边还没有东西': 'Nothing near this card yet', '已生成一篇，正在打开': 'Created a note — opening',
  '没有共同邻居。': 'No common neighbours.', '没有找到': 'Not found', '跟': 'With',
  '预计算：换中心时骨架不动': 'Precomputed: skeleton stays when changing centre',
  '实时：每次换中心重新算': 'Live: recalculated on every centre change', '平面模式下不需要复位': 'No reset needed in flat mode',
  '视角复位': 'Reset view', '这里没有能走的下一步': 'No next step from here', '没有上一个中心了': 'No previous centre',
  '连接上限': 'Link limit', '关掉惯性、连线生长与呼吸，只求快和稳': 'Turns off inertia, line growth and breathing for speed and stability',
  '功能卡片（← → 翻卡）': 'Feature cards (← → to flip)', '上一张（Shift + 滚轮上）': 'Previous (Shift + wheel up)',
  '下一张（滚轮下）': 'Next (wheel down)', '时间切片起点': 'Slice start', '时间切片终点': 'Slice end', '书签名字': 'Bookmark name',
  '为什么？例如：同一个梦 / 同一趟旅行': 'Why? e.g. the same dream / the same trip',
  '左边是现在的中心，右边挑一张来比': 'The current centre is on the left; pick a card on the right to compare', '常一起出现': 'Often appear together',
  /* musicpicker / player / health / focus / markdown */
  '雨、风、壁炉，现场生成': 'Rain, wind, fireplace — generated live', '公版曲目，按作曲家分': 'Public-domain pieces by composer',
  '导入的 mp3 / 自己的录音': 'Imported mp3s / your recordings', '· 本机': ' · this device', '删掉这首？': 'Remove this track?',
  'MIDI 会按谱子分左右手弹': 'MIDI is played with left and right hands from the score',
  '文件只留在这台机器上': 'The file stays on this device only',
  '环境音是现场生成的；钢琴按作曲家分，点进去再挑曲子。': 'Ambient is generated live; piano is grouped by composer — open one to pick a piece.',
  '点一位作曲家 / 一个地点，再挑具体的曲子。': 'Pick a composer / place, then a piece.',
  '只在这台机器上播放，不上传；本机曲目可以随时删。': 'Plays only on this device; never uploaded. Local tracks can be removed anytime.',
  '打开背景声选择': 'Open ambient picker', '还没两条，画不出线': 'Not enough entries to draw a line',
  '（这篇还没有标题）': '(No headings in this note)', '专注中': 'Focusing', '还不到一分钟，先不记了': 'Under a minute — not logging',
  '先暂停这一轮，再换待办': 'Pause this round before switching tasks', '先暂停这一轮，再改时长': 'Pause this round before changing duration',
  '长': 'Long', '当天': 'Same day', '你自己关的': 'You turned it off',
});

/* ---- 第二十六批：年度回顾 / 装订册 / 周 / 中文日期格式 ---- */
Object.assign(DICT_EN, {
  '年度回顾': 'Year in review', '印成年鉴': 'Print yearbook', '篇日记': 'journal entries',
  '读完的书影': 'Books & films finished', '这一年想得最多的是': 'Your most frequent theme this year',
  '日记字数': 'Journal characters', '待办完成': 'Tasks done', '这一年支出': 'Spent this year',
  '装订': 'Bind', '打印 / 存为 PDF': 'Print / save as PDF',
  '周一': 'Monday', '周二': 'Tuesday', '周三': 'Wednesday', '周四': 'Thursday', '周五': 'Friday',
  '周六': 'Saturday', '周日': 'Sunday',
});

I18N_PATTERNS.unshift(
  [/^这一年，你在 (\d+) 天里留下过字。$/, (m) => `You wrote on ${m[1]} days this year.`],
  [/^共 (\d+) 篇日记、(\d+) 则笔记、(\d+) 件做完的事。$/, (m) => `${m[1]} journal entries, ${m[2]} notes, ${m[3]} finished tasks.`],
  [/^(\d+) 篇 · (\d+) 件 · (¥[\d.,]+)$/, (m) => `${m[1]} entries · ${m[2]} done · ${m[3]}`],
  [/^(\d{4}) · 私人记录馆$/, (m) => `${m[1]} · A private journal`],
  [/^(\d+) 篇日记 · (\d{4}-\d{2}-\d{2}) 起$/, (m) => `${m[1]} journal entries · from ${m[2]}`],
  [/^周([一二三四五六日]) ·$/, (m) => `${DICT_EN['周' + m[1]] || m[1]} ·`],
  [/^心情 ([一二三四五])$/, (m) => `Mood ${{ '一': '1', '二': '2', '三': '3', '四': '4', '五': '5' }[m[1]]}`],
  [/^(\d{4}) 年第 (\d+) 周( · 就是这周)?$/, (m) => `Week ${m[2]}, ${m[1]}${m[3] ? ' · this week' : ''}`],
  [/^(\d{4})年(\d{1,2})月(\d{1,2})日$/, (m) => `${m[1]}/${Number(m[2])}/${Number(m[3])}`],
  [/^(\d{1,2})月(\d{1,2})日 (\d{2}:\d{2})$/, (m) => `${Number(m[1])}/${Number(m[2])} ${m[3]}`],
  [/^(\d{1,2})月(\d{1,2})日$/, (m) => `${Number(m[1])}/${Number(m[2])}`],
  [/^每年 (\d{1,2}) 月 (\d{1,2}) 日$/, (m) => `Yearly on ${Number(m[1])}/${Number(m[2])}`],
  [/^每月 (\d{1,2}) 日$/, (m) => `Monthly on day ${m[1]}`],
  [/^(\d{4}) 年 (\d{1,2}) 月$/, (m) => `${m[1]}/${Number(m[2])}`],
  [/^(\d{1,2}) 月 (\d{1,2}) 日$/, (m) => `${Number(m[1])}/${Number(m[2])}`],
);

/* ---- 第二十七批：剩余模块（周/统计/关系图/订阅/此刻/附件/分享/音乐/错误页） ---- */
Object.assign(DICT_EN, {
  '这个页面出了点问题': 'Something went wrong on this page', '本周': 'This week',
  '慢慢来，都还没到': 'Slow down — none are due yet', '空的': 'Empty',
  '把一条待办拖到另一天，截止日期就跟着改；点日期头上的数字看那天的全部记录。': 'Drag a task to another day and its due date follows; click the number on a date to see all records of that day.',
  '这天还是空白，去写一句': 'This day is blank — write a line',
  '点一下就能给这天打卡或取消，改完立即保存。': 'Click to check in or undo for this day; saved immediately.',
  '给记录填上时间，就能看到自己一天里什么时候最常动笔。': 'Add times to records to see when in the day you write most.',
  '预计': 'Est.', '实际': 'Actual', '估得准': 'Accurate', '最容易估错的': 'Most misjudged',
  '导出的文件里只有密文。口令请通过另一个渠道发给对方。': 'The exported file contains only ciphertext. Send the passphrase through another channel.',
  'INKSıME · 记录馆': 'INKSıME · Journal',
  /* relgraph */
  '还没有可以当中心的东西。': 'Nothing to centre on yet.', '先写一条笔记、待办或收藏，再回来看。': 'Write a note, task or shelf item first, then come back.',
  '搭桥': 'Bridge', '孤岛': 'Island', '一条关系都没有': 'No links at all', '叶子': 'Leaf', '只连着一条': 'Only one link',
  '枢纽': 'Hub', '连了 5 条以上': '5+ links', '再算一遍': 'Recalculate', '这几个最可能和它有关：': 'These are most likely related:',
  '复制这段话': 'Copy this text', '改名': 'Rename', '连上': 'Link', '两种线': 'Two line kinds', '为什么连': 'Why linked',
  '扫码打开这张图': 'Scan to open this map', '私人记录馆 · 关系图': 'A private journal · Graph',
  'A3 横向 · 打印时选「横向、无边距」效果最好': 'A3 landscape · choose “landscape, no margins” when printing',
  'A3 横向 · 打印或存成 PDF': 'A3 landscape · print or save as PDF', '存成 PDF': 'Save as PDF', '漫游中': 'Wandering',
  '每 4 秒走一步 · 碰一下就停': 'One step every 4s · touch to stop', '停': 'Stop', '设为中心': 'Set as centre',
  '写成笔记': 'Save as note', '从这里连线': 'Link from here', '从这里找路': 'Find a path from here',
  '两张纸的交集': 'Overlap of two cards', '还没选。搜一张纸，看看它们有多少共同邻居。': 'Nothing picked. Search a card to see how many neighbours they share.',
  '共同': 'Shared', '只在左边': 'Left only', '只在右边': 'Right only', '重合度': 'Overlap', '搜一张纸…': 'Search a card…',
  /* ui / subscriptions */
  '做完了，实际用了多久？': 'Done — how long did it take?', '不记时间': 'Skip timing', '用这个': 'Use this',
  '每月平均': 'Monthly average', '有账单的月份': 'Months with bills',
  '在账目里加一条「定期」，这里就会摊出未来 12 个月。': 'Add a “Recurring” entry in Ledger and the next 12 months appear here.',
  '按现有的定期账单推算，不会写入任何账目。': 'Projected from current recurring bills; nothing is written to Ledger.',
  '定期': 'Recurring', '还没有定期账单': 'No recurring bills yet', '年': 'Year',
  /* music */
  '巴赫': 'Bach', '贝多芬': 'Beethoven', '肖邦': 'Chopin', '李斯特': 'Liszt', '拉赫玛尼诺夫': 'Rachmaninoff',
  '萨蒂': 'Satie', '德彪西': 'Debussy', '帕赫贝尔': 'Pachelbel', '舒伯特': 'Schubert', '莫扎特': 'Mozart',
  '柴可夫斯基': 'Tchaikovsky', '德沃夏克': 'Dvořák',
  'C 大调前奏曲 BWV 846': 'Prelude in C major, BWV 846', 'G 弦上的咏叹调': 'Air on the G String',
  '致爱丽丝': 'Für Elise', '月光奏鸣曲': 'Moonlight Sonata', '夜曲': 'Nocturne', '圆舞曲 Op.64': 'Waltz Op.64',
  '爱之梦': 'Liebestraum', '前奏曲 Op.3 No.2': 'Prelude Op.3 No.2', '爱之忧伤（克莱斯勒原作）': 'Liebesleid (after Kreisler)',
  '吉诺佩蒂 No.1': 'Gymnopédie No.1', '月光': 'Clair de lune', '卡农': 'Canon', '小夜曲': 'Serenade',
  '土耳其进行曲': 'Turkish March', '天鹅湖': 'Swan Lake', '幽默曲': 'Humoresque', '要音频或 MIDI 文件': 'Audio or MIDI files only',
  '这个文件超过 30 MB，换小一点的吧': 'This file is over 30 MB — pick a smaller one', '里面没有音符': 'No notes inside',
  '这个 MIDI 读不出来': 'Couldn’t read this MIDI', '加进背景声了': 'Added to ambient', '现场合成': 'Generated live',
  '本地文件': 'Local file', '这个文件不在了': 'This file is gone',
  '浏览器拦下了自动播放，再点一次': 'The browser blocked autoplay — click again', '这个 MIDI 里没有音符': 'No notes in this MIDI',
  '这一类还是空的。': 'This category is still empty.', '这里还没有曲子。': 'No pieces here yet.',
  /* moment */
  '固定': 'Pin', '此刻是空的。': 'One Moment is empty.', '引用到此刻': 'Cite to One Moment', '选中的文字': 'Selected text',
  '插入引用': 'Insert citation', '显示为': 'Show as', '用默认': 'Use default', '插入': 'Insert',
  '点击插入 · 右键固定': 'Click to insert · right-click to pin', '已固定': 'Pinned', '移出此刻': 'Remove from One Moment',
  '文字': 'Text', '网页': 'Web', '网页摘录': 'Web clip',
  '已经在「此刻」里了': 'Already in One Moment', '已放进「此刻」': 'Added to One Moment',
  '已写入笔记': 'Saved to notes', '已加入待办': 'Added to tasks', '已复制': 'Copied',
  '在笔记、日记、收藏或贴纸里选中一句话，右键「引用到此刻」。': 'Select a line in notes, journal, shelf or a sticker, right-click “Cite to One Moment”.',
  '在笔记、日记、收藏、贴纸或网页上选中一句话，右键「引用到此刻」。': 'Select a line in notes, journal, shelf, a sticker, or a web page, right-click “Cite to One Moment”.',
  '已固定，插入后还会留着': 'Pinned — stays after inserting', '已取消固定': 'Unpinned', '已引用': 'Cited',
  /* attachments */
  '合并重复': 'Merge duplicates', '清理未使用的附件': 'Clean unused attachments', '只看重复': 'Duplicates only', '另存': 'Save as',
  '张图': 'images', '总占用': 'Total size', '重复浪费': 'Wasted by duplicates',
  '在笔记里粘贴或拖一张图，这里就会出现它。': 'Paste or drag an image into a note and it shows up here.',
  '，已经没有任何笔记或封面在用了。': ', no longer used by any note or cover.', '预计省下': 'Est. saved',
  '无标题笔记': 'Untitled note', '笔记里内嵌的图，占了多大、有没有重复': 'Images embedded in notes: size and duplicates',
  '没有重复的图。': 'No duplicate images.', '多处共用这一份': 'Shared in several places', '只用在一条里': 'Used once',
  '已另存为文件': 'Saved as file', '删掉的笔记留下的，正文里已经没人引用': 'Left by deleted notes; no body references it',
  '数不出来，稍后再试。': 'Couldn’t count — try again later.', '把重复的图合并成一份？': 'Merge duplicate images into one?',
  '合并中…': 'Merging…', '合并失败': 'Merge failed',
  /* share / sharelink */
  '一条记录': 'A record', '这是一条加密的记录': 'This is an encrypted record',
  '输入分享者给你的口令。文件本身已经加密，没有口令谁也读不出来。': 'Enter the passphrase from the sender. The file is already encrypted; without it nobody can read this.',
  '端到端加密 · 不经过任何服务器': 'End-to-end encrypted · no server involved', '解开中…': 'Decrypting…',
  '口令不对，或者文件被改过。': 'Wrong passphrase, or the file was modified.',
  '这个浏览器不支持解压，换一个浏览器试试': 'This browser can’t decompress — try another browser',
  '这个链接不完整': 'This link is incomplete', '口令不对，或者链接被截断了': 'Wrong passphrase, or the link was cut off',
  '里面的内容读不出来': 'Couldn’t read the contents', '分享的板子': 'Shared board', '好了，继续': 'Got it, continue',
});

/* ---- 第二十八批：安全升级（主密码规则 / 令牌存储 / 加密格式 v2 / One Moment 改名） ---- */
Object.assign(DICT_EN, {
  /* gate setup / register / login */
  '记住此设备（不推荐公共电脑）': 'Remember this device (not recommended on public computers)',
  '令牌默认只放在当前标签页（关闭即失效）。建议使用只授权这一个仓库、设有过期时间的细粒度令牌（Contents: Read and write），随时可在 GitHub 吊销。': 'The token is kept only in this tab by default (cleared when you close it). Use a fine-grained token limited to this repo, with an expiry (Contents: Read and write); revoke it on GitHub anytime.',
  '至少 12 位（建议 16–20 位），需同时包含大写字母、小写字母、数字和特殊字符。忘记主密码无法恢复。': 'At least 12 characters (16–20 recommended): uppercase, lowercase, digits and symbols. A forgotten master password cannot be recovered.',
  '主密码就是密钥': 'The master password is the key',
  '，不会被保存在任何地方。忘记主密码，数据将': ', never stored anywhere. If you forget it, your data is',
  '永久无法解密': 'permanently unrecoverable',
  '——没有任何人（包括我们）能帮你找回。': ' — nobody (not even us) can help you recover it.',
  'GitHub 授权令牌': 'GitHub access token',
  '换设备、清除授权或令牌过期后需要重新授权 GitHub（只需再贴一次令牌，不用换主密码，数据不会丢）。': 'On a new device, after clearing authorization, or when the token expires, re-authorize GitHub (paste a token once; no password change, no data loss).',
  '不勾选时，关闭标签页后授权即失效，下次需要重新输入主密码和令牌。': 'When unchecked, authorization ends when the tab closes; next time you’ll enter the password and token again.',
  '忘记主密码无法恢复：密钥只由主密码派生，仓库里只有密文。': 'A forgotten master password cannot be recovered: the key is derived only from it, and the repo holds ciphertext.',
  '请填写 GitHub 授权令牌': 'Enter your GitHub access token',
  /* help */
  '在你自己的 GitHub ': 'In your own GitHub ',
  '私有仓库': 'private repository',
  '里——但存的是密文。主密码经 PBKDF2-HMAC-SHA256（60 万次）派生出 AES-256 密钥；每条记录各自用随机 nonce 独立加密，并用 AAD 绑定版本、用户、记录 ID 与更新时间，防止密文被替换或重放；密钥不上传，所以别人拿到仓库也读不出内容。': ' — but only ciphertext. Your master password derives an AES-256 key via PBKDF2-HMAC-SHA256 (600,000 rounds); every record is encrypted separately with a random nonce and AAD binding version, user, record ID and update time to prevent swapping or replay; the key never leaves this device, so nobody can read the repo.',
  '代价是：': 'The trade-off: ',
  '忘记主密码，数据就再也打不开了': 'if you forget the master password, the data can never be opened again',
  '——没有任何找回渠道，请务必记在可靠的地方。主密码至少 12 位，并包含大小写字母、数字与特殊字符。': ' — there is no recovery channel, so keep it somewhere safe. It must be at least 12 characters with upper and lower case, digits and symbols.',
  '换设备时，输入同样的用户名 + 主密码，并重新授权 GitHub（重新粘贴一次细粒度令牌）。重新授权只是再拿一次 GitHub 权限，不需要换主密码，也不会丢笔记。': 'On a new device, enter the same username + master password and re-authorize GitHub (paste a fine-grained token again). Re-authorizing just grants GitHub access again — no new master password, no lost notes.',
  '令牌默认只保存在当前标签页，关闭即失效；公共电脑不要勾选「记住此设备」。': 'The token is kept only in this tab by default and cleared on close; don’t check “Remember this device” on public computers.',
  /* settings */
  '已长期记在这台设备（localStorage）· 不推荐公共电脑': 'Remembered on this device (localStorage) · not recommended on public machines',
  '仅当前标签页（关闭即失效）': 'This tab only (cleared on close)',
  '未保存，需要重新授权': 'Not stored — re-authorization needed',
  '忘记已记住的令牌': 'Forget remembered token',
  '当前标签页': 'This tab',
  '主密码规则': 'Master password rules',
  '至少 12 位，含大小写字母、数字与特殊字符；忘记主密码无法恢复': 'At least 12 characters with upper and lower case, digits and symbols; forgotten password = no recovery',
  '锁定并清除令牌': 'Lock and clear token',
  '清掉内存里的密钥与所有已保存的令牌；下次要重新输入主密码并授权 GitHub': 'Wipe the key from memory and all saved tokens; sign in and authorize GitHub again next time',
  '锁定并清除': 'Lock and clear',
  '锁定并清除令牌？': 'Lock and clear token?',
  '会清掉内存里的密钥和这台设备上保存的 GitHub 令牌。下次需要重新输入主密码并重新授权 GitHub，云端数据不会受影响。': 'This clears the key from memory and the GitHub token saved on this device. Next time you’ll enter the master password and authorize GitHub again; cloud data is untouched.',
  '已忘记本机记住的令牌；当前标签页的授权到关闭为止': 'Remembered token forgotten; this tab keeps its authorization until closed',
  '密码不会被存储。换密码后，其他设备需要用新密码重新登录；旧密文会用新密钥重新加密。': 'Passwords are never stored. After changing it, other devices must sign in with the new one; existing ciphertext is re-encrypted with the new key.',
  /* store / crypto errors */
  '需要 GitHub 授权令牌': 'GitHub access token required',
  '升级到新版加密格式失败，旧数据仍保持原样，请重试：': 'Failed to upgrade to the new encrypted format; old data is unchanged — try again: ',
  '更换失败，数据保持原样：': 'Change failed; data left unchanged: ',
  '解密失败：密文被改动过，或口令不对': 'Decryption failed: the ciphertext was altered or the passphrase is wrong',
  '解密失败：口令不对或数据被改过': 'Decryption failed: wrong passphrase or altered data',
  '主密码需要至少一个小写字母': 'Master password needs a lowercase letter',
  '主密码需要至少一个大写字母': 'Master password needs an uppercase letter',
  '主密码需要至少一个数字': 'Master password needs a digit',
  '主密码需要至少一个特殊字符（如 ! @ # $ % 等）': 'Master password needs a symbol (e.g. ! @ # $ %)',
  '这个密码太常见了，换一个': 'That password is too common — pick another',
  '不要用重复的字符': 'Avoid repeated characters',
  '不要用连续的数字或字母（如 1234、abcd）': 'Avoid sequences like 1234 or abcd',
  '主密码太长了（最多 256 位）': 'Master password is too long (max 256)',
  '主密码不符合规则': 'Master password does not meet the rules',
});

I18N_PATTERNS.unshift(
  [/^至少 (\d+) 位：大小写字母 \+ 数字 \+ 特殊字符$/, (m) => `At least ${m[1]} characters: upper & lower case, digits, symbols`],
  [/^至少 (\d+) 位$/, (m) => `At least ${m[1]} characters`],
  [/^主密码至少 (\d+) 位$/, (m) => `Master password must be at least ${m[1]} characters`],
  [/^主密码至少 (\d+) 位；(.+)$/, (m) => `Master password must be at least ${m[1]} characters; ${m[2]}`],
  [/^升级到新版加密格式失败，旧数据仍保持原样，请重试：(.+)$/, (m) => `Failed to upgrade to the new encrypted format; old data is unchanged — try again: ${m[1]}`],
  [/^更换失败，数据保持原样：(.+)$/, (m) => `Change failed; data left unchanged: ${m[1]}`],
);


/* ---- 第二十九批：源码 / 作者署名 ---- */
Object.assign(DICT_EN, {
  '源码与作者': 'Source & author',
  '作者：': 'Author: ',
  '源码：': 'Source: ',
  '· 浏览器扩展：': '· Browser extension: ',
});

/* ---- 第三十批：2026-12-20 英文界面补全（新功能 + 漏译） ---- */
Object.assign(DICT_EN, {
  /* app / 外壳 / 密码规则 */
  '游客模式里的东西本来就不会保存，离开后这些内容就没了。': 'Nothing in guest mode is saved — leaving clears all of it.',
  '想留下的话，先在板子里': 'To keep it, first use ',
  '导出分享页 / Markdown': 'Export share page / Markdown',
  '需要至少一个小写字母': 'Needs at least one lowercase letter',
  '需要至少一个大写字母': 'Needs at least one uppercase letter',
  '需要至少一个数字': 'Needs at least one digit',
  '需要至少一个特殊字符（如 ! @ # $ %）': 'Needs at least one symbol (e.g. ! @ # $ %)',
  '合规则 · 再长一点更稳': 'Meets the rules · longer is safer',
  '很稳': 'Very strong',
  '游客模式试试 →': 'Try guest mode →',
  '知道了': 'Got it',
  '正在读取': 'Loading…',

  /* 正文查找 / 替换 */
  '在正文里找…': 'Find in text…',
  '查找': 'Find',
  '上一个 ⇧↵': 'Previous ⇧↵',
  '下一个 ↵': 'Next ↵',
  '区分大小写': 'Match case',
  '全词匹配': 'Whole word',
  '正则表达式': 'Regular expression',
  '关闭 esc': 'Close esc',
  '替换为…': 'Replace with…',
  '替换': 'Replace',
  '没有可替换的命中': 'No matches to replace',
  '全部替换': 'Replace all',

  /* 专注 */
  '今天没有待办可专注。先去': 'No open tasks to focus on. Go to ',
  '加一条。': ' to add one.',

  /* 录音 */
  '这个浏览器不支持录音': 'This browser does not support recording',
  '没有拿到麦克风权限': 'Microphone permission not granted',
  '什么都没录到': 'Nothing was recorded',
  '这段太长了，超过 90 秒上限': 'This clip is too long — over the 90-second limit',
  '录音读不出来': 'Couldn’t read the recording',
  '这段录音放不出来': 'Couldn’t play this recording',
  '说完点「停止」。录音只留在这台设备，加密后随笔记一起走。': 'Tap “Stop” when done. The recording stays on this device and travels with the note, encrypted.',
  '停止并保存': 'Stop & save',

  /* 媒体 / MIDI */
  '这张图读不出来': 'Couldn’t read this image',
  '不是图片文件': 'Not an image file',
  '这个 GIF 超过 1.5 MB，换小一点的吧': 'This GIF is over 1.5 MB — pick a smaller one',
  '这个 GIF 读不出来': 'Couldn’t read this GIF',
  '不是 MIDI 文件': 'Not a MIDI file',
  'SMPTE 时间格式暂不支持': 'SMPTE timing is not supported yet',

  /* 引用 / @ 面板 */
  '整段引用：把原文摘一小段嵌进来': 'Whole quote: embed a short excerpt from the original',
  '没有找到。换个词试试。': 'Nothing found. Try another word.',
  '搜索标题或内容': 'Search title or content',
  '正在翻剪贴板…': 'Searching clipboard…',
  '引用一则笔记': 'Quote a note',
  '引用某一天的日记': 'Quote a journal entry',
  '引用一本书 / 一部电影': 'Quote a book / film',
  '引用剪贴板里的一张纸': 'Quote a card from a board',
  '输入 n / d / c / s': 'Type n / d / c / s',
  '整段': 'Whole',
  '↑↓ 选择 · ↵ 插入 · esc 取消': '↑↓ select · ↵ insert · esc cancel',
  '改显示': 'Edit label',
  '回车就好；也可以写成一个短句，读起来更顺': 'Enter is fine; or write a short phrase that reads more naturally',
  '用原标题': 'Use original title',

  /* One Moment */
  '什么都能先放进来': 'Anything can land here first',
  '此刻正在做的事': 'What you’re doing at the moment',
  '先看一眼': 'Take a quick look',

  /* 粘贴菜单 */
  '转成 Markdown': 'Convert to Markdown',
  '保留格式': 'Keep formatting',
  '标题、列表、粗体变成 md 语法': 'Headings, lists and bold become Markdown',
  '标题、粗体、列表、引用': 'Headings, bold, lists, quotes',
  '只留文字': 'Text only',
  '丢掉字体和标题': 'Drop fonts and headings',

  /* 加密分享只读页 look.js */
  'INKSiME · 加密分享': 'INKSiME · Encrypted share',
  '这是一块上了锁的板子': 'This board is locked',
  '问分享的人要口令（十二位，像': 'Ask the sender for the passphrase (12 characters, like',
  '）。 它故意不放在链接里——链接和口令凑齐才能看。': '). It is deliberately kept out of the link — you need both to open it.',
  '先输入口令': 'Enter the passphrase first',
  '正在解开…': 'Decrypting…',
  '这块板子是空的': 'This board is empty',
  '打不开': 'Couldn’t open it',

  /* 收藏 / 愿望状态（表单、预览、筛选共用） */
  '想读': 'To read', '在读': 'Reading', '读到': 'Read to', '读完': 'Finished',
  '想看': 'To watch', '在看': 'Watching', '看到': 'Watched to', '看完': 'Finished',
  '想听': 'To listen', '在听': 'Listening', '听到': 'Listened to', '听完': 'Finished',
  '待读': 'To read', '想记': 'To note', '记下': 'Noted', '用过': 'Used',
  '链': 'Link', '句': 'Quote',
  '想读/看': 'To read / watch',

  /* 即时预览 preview.js */
  '这一天的日记还没有字': 'No journal text for this day yet',
  '来自剪贴板': 'From a board',
  '这条不在了': 'This item is gone',
  '原文可能已经被删除。': 'The original may have been deleted.',
  '这条引用指向的内容已经不在了。': 'The content this quote points to is gone.',
  '正在读这张纸…': 'Reading this card…',
  '引用预览': 'Quote preview',
  '剪贴板里的一张纸': 'A card from a board',
  '回到刚才的位置': 'Back to where you were',
  '没有备注。': 'No note.',
  '还没有笔记用这个标签。': 'No notes use this tag yet.',
  '摘录 / 想法': 'Excerpt / thoughts',
  '最近记的': 'Recent',
  '回到刚才': 'Back',

  /* 关系图 relgraph.js */
  '没有符合筛选的相连记录。': 'No connected records match the filters.',
  '打开后，把「彼此也有关系」的几张纸归成一伙，每伙一种颜色。': 'When on, cards related to each other are grouped together, one colour per group.',
  '这张网还太散，谁和谁都不同伙。多写点同一天、同标签的东西试试。': 'This net is too loose — no two cards are related. Try adding more from the same day or with the same tag.',
  '没找到线索。给它加个标签，或者记上地点、日期。': 'No clues found. Add a tag, or a place and date.',
  '还没有标签。给笔记加两个标签，这里就长出来了。': 'No tags yet. Add two tags to a note and they will grow here.',
  '还只有这一张。右键或双击任意卡片换中心，走过的每一步都会记在这里。': 'Only this card so far. Right-click or double-click any card to change the centre; every step you take will be logged here.',
  '还没有书签。转到想看的一屏，点「存下这一屏」。': 'No bookmarks yet. Go to a view you want and click “Save this screen”.',
  '还没有关系。': 'No links yet.',
  '没有共同邻居。': 'No common neighbours.',
  '没有找到': 'Not found',
  '存下这一屏': 'Save this screen',
  '存档点': 'Saved views',

  /* 数据层 / 同步 / 备份错误 store.js */
  '发生': 'What happened',
  '远端数据已损坏，无法解析': 'Remote data is corrupted and could not be parsed',
  '加密数据格式不正确': 'The encrypted data format is invalid',
  '尚未连接存储': 'Storage is not connected yet',
  '这个用户名已经被占用了': 'This username is already taken',
  '找不到这个账号，请确认用户名与仓库是否对应': 'Account not found — check that the username matches the repository',
  '账号文件已损坏': 'The account file is corrupted',
  '这不是一个 INKSiME 账号文件': 'This is not an INKSiME account file',
  '密码不正确': 'Incorrect password',
  '无法解密云端数据：': 'Couldn’t decrypt cloud data: ',
  '网络异常': 'Network error',
  '无法记住此设备': 'Couldn’t remember this device',
  '游客模式没有密码': 'Guest mode has no password',
  '未登录': 'Not signed in',
  '当前密码不正确': 'Current password is incorrect',
  '还没解锁': 'Not unlocked yet',
  '游客模式没有云端副本': 'Guest mode has no cloud copy',
  '这份快照已经不在了': 'This snapshot is gone',
  '这份快照解不开 —— 可能是在改密码之前留下的': 'Couldn’t decrypt this snapshot — it may predate a password change',
  '这份快照不完整': 'This snapshot is incomplete',
  '同步失败': 'Sync failed',
  '备份口令至少 6 位': 'Backup passphrase must be at least 6 characters',
  '这不是一个备份文件': 'This is not a backup file',
  '这不是一个 INKSiME 备份文件': 'This is not an INKSiME backup file',
  '口令不对，或者备份文件被改过': 'Wrong passphrase, or the backup file was modified',
  '备份内容不完整': 'The backup is incomplete',
  '恢复的剪贴板': 'Restored board',
  '文件内容为空': 'The file is empty',
  '文件太大了（超过 12MB），先拆分再导入': 'The file is too large (over 12 MB) — split it before importing',
  '文件不是有效的 JSON': 'The file is not valid JSON',
  '这个剪贴板的数据已损坏': 'This board’s data is corrupted',
  '剪贴板保存失败': 'Couldn’t save the board',
  '这个剪贴板在别处被改过，请重新打开': 'This board was changed elsewhere — reopen it',
  '导入的剪贴板': 'Imported board',
  '为什么断': 'Why the break',
  '当时余额': 'Balance then',

  /* 附件 / 图片盘点 attachments.js */
  '它们占': 'They take up ',
  '删了就找不回来。': 'Once deleted, they cannot be recovered.',
  '。内容本身不会变。': '. The content itself will not change.',
  '合并重复': 'Merge duplicates',
  '清理未使用': 'Clean unused',
  '重复的图': 'Duplicate images',
  '还没有内嵌图片': 'No embedded images yet',
  '多处共用这一份': 'Shared in several places',
  '只用在一条里': 'Used in one place',

  /* 后端 / 桥 / 加密错误 */
  '无法连接到 GitHub，请检查网络或代理': 'Couldn’t reach GitHub — check your network or proxy',
  '令牌无效或已过期（401）': 'Token is invalid or expired (401)',
  '令牌权限不足或触发限流（403）': 'Token lacks permission or hit a rate limit (403)',
  '仓库或路径不存在（404），请确认仓库已初始化且令牌含 Contents 权限': 'Repository or path not found (404) — check that the repo is initialized and the token has Contents access',
  '远端已被修改，需要合并（409）': 'The remote was changed and needs a merge (409)',
  '仓库不可访问': 'Repository is not accessible',
  '该令牌没有写入权限': 'This token has no write access',
  '路径指向的是目录': 'The path points to a directory',
  '本机浏览器': 'This browser',
  '试验模式 · 未连接 GitHub': 'Trial mode · GitHub not connected',
  '本地数据已被其他标签页修改（409）': 'Local data was changed in another tab (409)',
  '内存数据已被修改': 'In-memory data was modified',
  '缺少存储配置': 'Storage configuration is missing',
  '缺少仓库地址': 'Repository address is missing',
  '贴到哪块剪贴板': 'Paste to which board',
  '还空着': 'Still empty',
  '新建一块剪贴板': 'New board',
  '就叫「摘录」': 'Call it “Excerpts”',
  '这张纸没有字可以收': 'This card has no text to collect',
  '一段摘录': 'An excerpt',
  '分段保存': 'Saved in parts',
  '一张便签': 'A note',
  '还没选': 'Nothing picked',

  /* 工具 / 其他 */
  '刚刚': 'Just now',
  '说明': 'Note', '提示': 'Tip', '注意': 'Notice', '当心': 'Caution',
  '回到正文': 'Back to text',
  '还没有快照。点「完成」时会存一份，写满设定字数也会自动存。': 'No snapshots yet. One is saved when you click “Done”, and automatically when the word target is reached.',
  '左边选一份，这里看成稿。': 'Pick a snapshot on the left to preview it here.',
  '（这一份是空的）': '(This snapshot is empty)',
  '还没有关联。<br>在正文里写 [[另一篇的标题]]，或者给它加个标签。': 'No backlinks yet.<br>Write [[another note’s title]] in the body, or add a tag to this note.',
  '今天还没什么可总结的。': 'Nothing to sum up today yet.',
});

I18N_PATTERNS.unshift(
  /* app / 外壳 */
  [/^还差：(.+)$/, (m) => `Missing: ${m[1]}`],
  [/^还差 (\d+) 位$/, (m) => `${m[1]} more characters needed`],
  [/^已连接 (.+)$/, (m) => `Connected to ${m[1]}`],
  [/^至少 (\d+) 位（建议 16–20 位），需同时包含大写字母、小写字母、数字和特殊字符。忘记主密码无法恢复。$/, (m) => `At least ${m[1]} characters (16–20 recommended): uppercase, lowercase, digits and symbols. A forgotten master password cannot be recovered.`],
  [/^((?:Journal · )?(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}\/\d{1,2})) 的日记$/, (m) => `${m[1]} journal`],
  [/^标签:(.+)$/, (m) => `Tag: ${m[1]}`],
  [/^，其中 (\d+) 件已逾期$/, (m) => `, ${m[1]} overdue`],
  [/^(\d+) 件待办到期(.*)$/, (m) => `${m[1]} ${Number(m[1]) === 1 ? 'task' : 'tasks'} due${m[2] ? ' · ' + m[2].trim() : ''}`],
  [/^(.+) 年前的今天：(.+)$/, (m) => `${m[1]} years ago today: ${m[2]}`],
  [/^(.+) 年前的今天$/, (m) => `${m[1]} years ago today`],
  /* 附件 */
  [/^× (\d+) 份$/, (m) => `× ${m[1]} copies`],
  [/^重复占了 (.+)$/, (m) => `Duplicates take ${m[1]}`],
  [/^合并重复 · 省 (.+)$/, (m) => `Merge duplicates · save ${m[1]}`],
  [/^(\d+) 张图还是内嵌的$/, (m) => `${m[1]} images are still embedded`],
  [/^清理未使用 · (\d+) 张（(.+)）$/, (m) => `Clean unused · ${m[1]} (${m[2]})`],
  [/^删掉 (\d+) 张没人引用的附件？$/, (m) => `Delete ${m[1]} unreferenced attachments?`],
  [/^清掉了 (\d+) 张，省下 (.+)$/, (m) => `Cleaned ${m[1]}, saved ${m[2]}`],
  [/^同一张图只留一份，正文里改成引用。会挪动 (\d+) 张内嵌图，$/, (m) => `Keep one copy of each image and reference it from the text. ${m[1]} embedded images will be moved,`],
  [/^合并完成：(\d+) 张图各存一份，省下 (.+)$/, (m) => `Merge complete: ${m[1]} images stored once, saving ${m[2]}`],
  /* 后端 / 桥 */
  [/^分支 (.+)$/, (m) => `Branch ${m[1]}`],
  [/^请求超时（(\d+) 秒无响应），请检查网络或代理$/, (m) => `Request timed out (${m[1]}s with no response) — check your network or proxy`],
  [/^GitHub 返回 (.+) (.+)$/, (m) => `GitHub returned ${m[1]} ${m[2]}`],
  [/^来自「(.+)」$/, (m) => `From “${m[1]}”`],
  [/^已收进收藏(.*)$/, (m) => `Saved to Shelf${m[1] ? ' ' + m[1].trim() : ''}`],
  /* 查找 / 专注 */
  [/^替换了 (\d+) 处$/, (m) => `Replaced ${m[1]} ${Number(m[1]) === 1 ? 'match' : 'matches'}`],
  [/^专注 · (.+)$/, (m) => `Focus · ${m[1]}`],
  [/^暂停 · 还剩 (.+)$/, (m) => `Paused · ${m[1]} left`],
  [/^专注完成 · (\d+) 分钟记进「(.+)」$/, (m) => `Focus done · ${m[1]} min logged to “${m[2]}”`],
  [/^专注完成 · (\d+) 分钟$/, (m) => `Focus done · ${m[1]} min`],
  [/^记下 (\d+) 分钟 · (.+)$/, (m) => `Log ${m[1]} min · ${m[2]}`],
  [/^记下 (\d+) 分钟$/, (m) => `Log ${m[1]} min`],
  [/^(.+) 专注$/, (m) => `Focus on ${m[1]}`],
  /* 媒体 / MIDI / One Moment */
  [/^(\d+) 音 · (.+)–(.+)$/, (m) => `${m[1]} notes · ${m[2]}–${m[3]}`],
  [/^(.+) 引用到「此刻」$/, (m) => `Quote ${m[1]} to One Moment`],
  /* 只读分享页 */
  [/^只读 · 加密分享 · (\d+) 张$/, (m) => `Read-only · Encrypted share · ${m[1]} cards`],
  /* 即时预览 */
  [/^原文更新于 (.+)$/, (m) => `Original updated ${m[1]}`],
  [/^心情 · (.+)$/, (m) => `Mood · ${m[1]}`],
  [/^(\d+) 张贴纸$/, (m) => `${m[1]} stickers`],
  [/^引用于 (.+)$/, (m) => `Quoted ${m[1]}`],
  [/^点击即看 (.+)$/, (m) => `Click to preview ${m[1]}`],
  [/^(\d+) 条日志$/, (m) => `${m[1]} log entries`],
  [/^进入完整页面\s*$/, () => 'Open full page'],
  [/^来自《(.+)》$/, (m) => `From “${m[1]}”`],
  [/^回到《(.+)》$/, (m) => `Back to “${m[1]}”`],
  [/^截止 (.+)$/, (m) => `Due ${m[1]}`],
  [/^付款：(.+)$/, (m) => `Paid via ${m[1]}`],
  [/^标签:(.+)$/, (m) => `Tag: ${m[1]}`],
  /* 关系图 */
  [/^(.+)占多少$/, (m) => `Share of ${DICT_EN[m[1]] || m[1]}`],
  [/^(互相引用|同标签|同一地点|同一天) (\d+)%$/, (m) => `${DICT_EN[m[1]] || m[1]} ${m[2]}%`],
  [/^切到「(.+)」$/, (m) => `Switch to “${m[1]}”`],
  [/^与 (.+)$/, (m) => `With ${m[1]}`],
  [/^显示 (.+) \/ 直接相连 (.+)$/, (m) => `Shown ${m[1]} / directly linked ${m[2]}`],
  [/^(.+) 那伙$/, (m) => `${m[1]} group`],
  [/^单独 (.+)$/, (m) => `Alone ${m[1]}`],
  [/^另有 (\d+) 张各自独立。$/, (m) => `${m[1]} more stand alone.`],
  [/^标签:(.+) 标签:(.+)$/, (m) => `Tag: ${m[1]} Tag: ${m[2]}`],
  [/^从 #(.+) 往里走$/, (m) => `Explore from #${m[1]}`],
  [/^经中心 · (.+)$/, (m) => `Via centre · ${m[1]}`],
  [/^(\d+) 跳 · 最弱 (.+)$/, (m) => `${m[1]} hops · weakest ${m[2]}`],
  [/^从《(.+)》到《(.+)》，最短的一条路是：(.+)$/, (m) => `The shortest path from “${m[1]}” to “${m[2]}” is: ${m[3]}`],
  [/^找到一条 (\d+) 跳的路$/, (m) => `Found a ${m[1]}-hop path`],
  [/^现在的中心：(.+)$/, (m) => `Current centre: ${m[1]}`],
  [/^存成书签「(.+)」$/, (m) => `Saved as bookmark “${m[1]}”`],
  [/^《(.+)》在这张网里有 (\d+) 条关系。$/, (m) => `“${m[1]}” has ${m[2]} links in this graph.`],
  [/^最强的几条：(.+)。$/, (m) => `Strongest links: ${m[1]}.`],
  [/^它属于「(.+)」这一团。$/, (m) => `It belongs to the “${m[1]}” group.`],
  [/^被 (\d+) 篇笔记用 \[\[(.+)\]\] 引用。$/, (m) => `Cited by ${m[1]} notes via [[${m[2]}]]`],
  [/^最近一次变化是 (.+)。$/, (m) => `Last changed ${m[1]}.`],
  [/^《(.+)》的档案$/, (m) => `Profile: “${m[1]}”`],
  [/^同标签 #(.+)$/, (m) => `Same tag #${m[1]}`],
  [/^同一地点 (.+)$/, (m) => `Same place ${m[1]}`],
  [/^同一天 (.+)$/, (m) => `Same day ${m[1]}`],
  [/^同期 (.+)$/, (m) => `Same period ${m[1]}`],
  [/^(.+)被浏览器拦下了，试试在新标签页里打开$/, (m) => `${m[1]} was blocked by the browser — try opening it in a new tab`],
  [/^漫游中 · (.+)$/, (m) => `Wandering · ${m[1]}`],
  [/^这张纸旁边有 (\d+) 条线$/, (m) => `This card has ${m[1]} links`],
  [/^把「(.+)」和「(.+)」连起来$/, (m) => `Link “${m[1]}” and “${m[2]}”`],
  [/^已连上：(.+)$/, (m) => `Linked: ${m[1]}`],
  [/^为什么连：(.+)$/, (m) => `Why linked: ${m[1]}`],
  [/^> 由关系图生成 · (.+)$/, (m) => `> Generated from Graph · ${m[1]}`],
  [/^## 和「(.+)」有关的 (\d+) 条$/, (m) => `## ${m[2]} items related to “${m[1]}”`],
  [/^「(.+)」的周围$/, (m) => `Around “${m[1]}”`],
  [/^关系图 · (.+)$/, (m) => `Graph · ${m[1]}`],
  [/^以「(.+)」为中心 · (\d+) 张相连 · (.+)$/, (m) => `Centred on “${m[1]}” · ${m[2]} linked · ${m[3]}`],
  /* 数据层 */
  [/^「(.+)」条目过多（(\d+)），拒绝导入$/, (m) => `Too many entries in “${m[1]}” (${m[2]}) — import refused`],
  [/^(.+) 余额调整$/, (m) => `${m[1]} balance adjustment`],
  /* 工具：时间 / 相对日期 */
  [/^(\d{4})年(\d{1,2})月(\d{1,2})日$/, (m) => `${m[1]}/${Number(m[2])}/${Number(m[3])}`],
  [/^(\d{1,2})月(\d{1,2})日 (\d{1,2}):(\d{2})$/, (m) => `${Number(m[1])}/${Number(m[2])} ${m[3]}:${m[4]}`],
  [/^(\d+) 分钟前$/, (m) => `${m[1]} min ago`],
  [/^(\d+) 天后$/, (m) => `in ${m[1]} days`],
);

/* ---- 第三十一批：2026-12-20 各模块新功能（待办 / 收藏 / 账目 / 打卡 / 胶囊 / 设置 / 笔记） ---- */
Object.assign(DICT_EN, {
  /* 笔记 / 编辑器 */
  '一则笔记': 'A note',
  '开始写。输入 @ 引用一篇笔记，/ 引用日记、收藏或贴纸；右键改字号颜色，或点工具栏的 </> 写 Markdown。': 'Start writing. Type @ to quote a note, / to quote journal, shelf or stickers; right-click to change size or colour, or click </> on the toolbar to write Markdown.',
  '从这里往下写… 输入 /n 引用笔记': 'Write from here… type /n to quote a note',
  '（空）': '(empty)',
  '空笔记': 'Empty note',
  '已保存': 'Saved',
  '已置顶': 'Pinned',
  '已取消置顶': 'Unpinned',
  '预览': 'Preview',
  '回到富文本（右键排版）': 'Back to rich text (right-click to style)',
  'Markdown 源码（⌘/Ctrl+↩ 看效果）': 'Markdown source (⌘/Ctrl+↩ to preview)',
  '已清除写作目标': 'Writing goal cleared',
  '清空这篇的历史？': 'Clear this note’s history?',
  '只删快照，不动当前正文。': 'Only snapshots are removed; the current text stays.',
  '历史已清空': 'History cleared',
  '已导出 Markdown': 'Markdown exported',
  '已导出自包含 HTML': 'Self-contained HTML exported',
  '正在准备打印': 'Preparing to print',
  '导出': 'Export',
  'Markdown 文件': 'Markdown file',
  '纯文本，带着引用 token': 'Plain text with quote tokens',
  '自包含 HTML': 'Self-contained HTML',
  '图片和样式一起打包，双击就能看': 'Images and styles bundled — double-click to open',
  '打印 / 存为 PDF': 'Print / save as PDF',
  '只打这一篇，不打整个应用': 'Print just this note, not the whole app',
  '删除这则笔记？': 'Delete this note?',
  '删除会立即同步到云端，无法撤销。': 'Deletion syncs to the cloud immediately and cannot be undone.',
  '已删除': 'Deleted',
  '已连接': 'Connected',
  '这篇正文里有 Markdown 语法': 'This text contains Markdown',
  '写成稿 →': 'Render →',
  '还有子任务没做完': 'Subtasks are unfinished',
  '先把子任务做完': 'Finish the subtasks first',

  /* 待办 / 四象限 / 子任务 / 重复 */
  '重要 · 不紧急': 'Important · Not urgent',
  '排进日程': 'Schedule it',
  '拖到这里：重要，截止一周后': 'Drop here: important, due in a week',
  '紧急 · 不重要': 'Urgent · Not important',
  '快点处理': 'Do it soon',
  '拖到这里：普通优先级，截止今天': 'Drop here: normal priority, due today',
  '都不': 'Neither',
  '可以扔掉': 'Can drop it',
  '拖到这里：普通优先级，去掉截止': 'Drop here: normal priority, no due date',
  '拖到这里：优先级变紧急，截止今天': 'Drop here: urgent priority, due today',
  '收起': 'Collapse',
  '展开全部': 'Expand all',
  '还没有子任务。拆小一点，完成率会高很多。': 'No subtasks yet. Break it down — completion rates go up a lot.',
  '今天该做': 'Due today',
  '每天一次': 'Once a day',
  '不设目标': 'No target',
  '每周 1 次': 'Once a week',
  '每周 2 次': 'Twice a week',
  '每周 3 次': '3 times a week',
  '每周 4 次': '4 times a week',
  '每周 5 次': '5 times a week',
  '每周 6 次': '6 times a week',
  '一天要计数（比如喝水 8 杯）': 'Count each day (e.g. 8 glasses of water)',
  '每隔几天一次（比如理发）': 'Every few days (e.g. a haircut)',
  '计数型点一下记满，行里的 + / − 可以逐次加。': 'For count habits, tap to log the target; + / − in a row adds one at a time.',
  '点任意一天补记或取消，改完立即保存；右键某一天可以写一句「为什么断」。': 'Tap any day to log or undo — saved immediately; right-click a day to say why you broke the streak.',
  '病': 'S', '差': 'B', '忘': 'F',
  '那天写了原因：': 'Reason logged: ',
  '为什么断': 'Why the break',
  '这天为什么没打': 'Why this day was skipped',
  '这天写了原因：': 'Reason logged: ',
  '没有任何记录': 'No records',
  '打卡日历': 'Habit calendar',
  '删除这条打卡项？': 'Delete this habit?',
  '删掉这条主动打卡？': 'Delete this ad-hoc check-in?',
  '已经没有豁免次数了': 'No free passes left',
  '连续': 'Streak',
  '最长': 'Longest',
  '累计': 'Total',

  /* 账目 */
  '超支': 'Over budget',
  '· 已归档': ' · archived',
  '账是对的，不用调': 'Balanced — nothing to adjust',
  '到期前 3 天出现在今日': 'Shows on Today 3 days before due',
  '到期前 3 天会在今日页提醒': 'Reminds you on Today 3 days before due',
  '还没有定期账单。': 'No recurring bills yet.',
  '还没有账户。先建一个「现金」或「微信」，以后记账就能看见余额。': 'No accounts yet. Create “Cash” or “WeChat Pay”, and balances will show up as you log.',
  '把现金、微信、银行卡分开记，余额会自己算；也能记账户之间的转账。': 'Track cash, WeChat and bank cards separately; balances add up on their own, and transfers between accounts work too.',
  '账户间转账': 'Transfer between accounts',
  '改这一笔': 'Edit entry',
  '删除这笔记账？': 'Delete this entry?',
  '请输入金额': 'Enter an amount',
  '已记账': 'Entry saved',
  '预算已保存': 'Budget saved',
  '月度预算': 'Monthly budget',
  '留空表示不限制': 'Leave blank for no limit',
  '不限': 'No limit',
  '按自然月统计，超支会标红': 'Counted by calendar month; over-budget items turn red',
  '余额 = 起始余额 + 之后记的收支': 'Balance = starting balance + later income and spending',
  '从': 'From', '到': 'To',
  '改': 'Edit', '对账': 'Reconcile',
  '改定期账单': 'Edit recurring bill',
  '新的定期账单': 'New recurring bill',
  '房租 / 视频会员 / 还信用卡': 'Rent / streaming / card payment',
  '周期': 'Cycle', '几号': 'Day', '几月': 'Month', '下次': 'Next',
  '每月': 'Monthly', '每年': 'Yearly',
  '删掉这条定期？': 'Delete this recurring bill?',
  '已经记下的账不会删。': 'Entries already logged are kept.',
  '给它起个名字': 'Give it a name',
  '金额不对': 'Enter a valid amount',
  '账户': 'Accounts',
  '账户间转账': 'Transfer between accounts',
  '做完了，实际用了多久？': 'Done — how long did it take?',
  '预计 § 分钟 · 记下来，统计里才看得出你估得准不准': 'Est. § min · log it to see how accurate your estimates are',

  /* 收藏 Shelf 表单 */
  '比如：禅与摩托车维修艺术': 'e.g. Zen and the Art of Motorcycle Maintenance',
  '谁写的': 'Who wrote it',
  '读到哪了': 'How far you got',
  '比如 62': 'e.g. 62',
  '抄一句，或者写两句想法': 'Copy a line, or jot a few thoughts',
  '每读一次记一句，日后能看见这本书陪你走了多久。': 'One line per read — later you’ll see how long this book stayed with you.',
  '片名': 'Title',
  '比如：海上钢琴师': 'e.g. The Legend of 1900',
  '导演 / 主演': 'Director / cast',
  '谁拍的': 'Who made it',
  '看到哪了': 'How far you watched',
  '比如 40': 'e.g. 40',
  '开始看': 'Started watching',
  '短评 / 台词': 'Review / quote',
  '记一句台词，或者一句短评': 'Note a line, or a short review',
  '每看一次记一句：看到哪、想到什么。': 'One line per viewing: how far you got, what you thought.',
  '专辑 / 曲名': 'Album / track',
  '音乐人': 'Artist',
  '谁做的': 'Who made it',
  '听到哪了': 'How far you listened',
  '开始听': 'Started listening',
  '听后感 / 歌词': 'Thoughts / lyrics',
  '哪一段最好听': 'Which part is best',
  '每听一遍记一句：听到哪首、什么感觉。': 'One line per listen: which track, how it felt.',
  '这篇文章叫什么': 'Article title',
  '站点 / 作者': 'Site / author',
  '哪里看到的': 'Where you saw it',
  '比如 70': 'e.g. 70',
  '存一句，日后能找回来': 'Save a line to find again later',
  '每次回来读一点，就记一句。': 'Each time you come back, read a bit and note a line.',
  '这句话': 'Quote',
  '把那句话抄在这里': 'Copy that line here',
  '出自': 'From',
  '谁说的 / 哪本书': 'Who said it / which book',
  '记于': 'Noted on',
  '用上': 'Used',
  '为什么记它': 'Why save it',
  '它让你想到了什么': 'What it made you think of',
  '后来又想起它的时候，记一笔。': 'When it comes back to you later, add a line.',
  '未评分': 'Unrated',
  '一条收藏': 'A shelf item',
  '按住左键，划过蜡封': 'Hold the left button and drag across the wax seal',
  '贴到剪贴板': 'Pin to a board',
  '先写一句，再贴到剪贴板': 'Write a line first, then pin it to a board',
  '还没有日志。': 'No log yet. ',
  '读完的书影': 'Books & films finished',
  '这本书': 'This book',
  '这部电影': 'This film',
  '这张专辑': 'This album',
  '存一句': 'Save a line',
  '选一张封面': 'Choose a cover',
  '移除封面': 'Remove cover',

  /* 胶囊 */
  '已取消封存，这条记录回来了': 'Unsealed — this record is back',
  '存为智能清单': 'Save as smart list',
  '已存进侧栏的「智能清单」': 'Saved to Smart lists in the sidebar',
  '改这封胶囊': 'Edit this capsule',
  '现在就写。到期之前，它不会出现在任何地方。': 'Write it now. Until it is due, it won’t appear anywhere.',
  '封一封新的': 'Seal a new one',
  '封于 §': 'Sealed ',
  '到期的那几封已经在下面了，拆开就不会再合上。': 'Capsules past their date are already below — once opened they never close again.',
  '写下此刻的想法，定一个未来的时刻。到期之前，连你自己也看不到。': 'Write down the thought of this moment and pick a future time. Until then, not even you can see it.',
  '给未来的自己写一封，到期才能拆': 'Write to your future self — open when due',
  '还没有封存中的胶囊。封一封，到期之前它不会出现在任何地方。': 'No sealed capsules yet. Seal one — until due, it won’t appear anywhere.',
  '到期之前，它不会出现在笔记、搜索和日历里。': 'Until due, it won’t appear in notes, search or calendar.',
  '正在翻剪贴板里的字…': 'Reading text from the clipboard…',
  '正在打包…': 'Packing…',
  '打包失败：': 'Pack failed: ',
  '加密分享链接': 'Encrypted share link',
  '链接和口令分开发，别人拿到链接也打不开': 'Send the link and passphrase separately — the link alone can’t be opened',
  '链接已复制': 'Link copied',
  '口令已复制': 'Passphrase copied',
  '只读分享页已经导出，双击就能用浏览器打开': 'Read-only share page exported — double-click to open in a browser',
  '口令至少 4 位': 'Passphrase must be at least 4 characters',
  '导出的文件里只有密文，没有口令谁也读不出来。口令请通过另一个渠道发给对方。': 'The exported file holds only ciphertext; without the passphrase nobody can read it. Send the passphrase through another channel.',
  '对方需要这个口令才能打开': 'They need this passphrase to open it',
  '生成文件': 'Create file',
  '比如：读书笔记 2026': 'e.g. Reading notes 2026',

  /* 设置 / 同步 / 安全 */
  '每条记录独立 nonce + AAD': 'Per-record nonce + AAD',
  '旧格式 v1（重新登录会自动升级）': 'Legacy v1 (auto-upgrades on next sign-in)',
  'GitHub 仓库': 'GitHub repository',
  '从未': 'Never',
  '不锁': 'Never',
  '已存本机': 'Stored on this device',
  '本机模式': 'Local mode',
  'INKSiME · 密码即密钥，服务器永不接触明文。忘记密码 = 数据无法恢复。': 'INKSiME · Your password is the key; the server never sees plaintext. Forgotten password = unrecoverable data.',
  '换成了女士那枚图标': 'Switched to the lady icon',
  '换回默认图标': 'Switched back to the default icon',
  '已关闭到期提醒': 'Due reminders off',
  '已开启：有待办到期时会提醒你': 'On: you’ll be reminded when a task is due',
  '已关闭那年今日': 'On this day off',
  '每天会推一次「那年今日」，有内容才推': 'One “On this day” nudge a day, only when there is something to show',
  '书写音已开启': 'Writing sounds on',
  '写字时会保持安静': 'Stays quiet while you write',
  '声音已开启': 'Sound on',
  '声音已关闭，功能不受影响': 'Sound off — features still work',
  '头像已更新': 'Avatar updated',
  '已关闭自动锁定': 'Auto-lock off',
  '拆封时要按住左键，划过蜡封': 'Hold and drag across the wax seal to open',
  '到期后直接打开': 'Open directly when due',
  '游客模式没有云端副本。': 'Guest mode has no cloud copy.',
  '还没有快照。下一次同步之后，这里会出现可以回退的版本。': 'No snapshots yet. After the next sync, versions you can roll back to will appear here.',
  '最新': 'Latest',
  '回到这一版？': 'Restore this version?',
  '当前内容会被这一版完整覆盖，并立刻同步上去。': 'Current content will be fully replaced by this version and synced right away.',
  '被覆盖掉的内容不会自动合并回来。': 'Replaced content will not be merged back automatically.',
  '恢复中…': 'Restoring…',
  '已恢复，正在重新加载': 'Restored — reloading',
  '恢复失败': 'Restore failed',
  '导出备份': 'Export backup',
  '给这份备份设一个口令（和主密码无关）': 'Set a passphrase for this backup (unrelated to your master password)',
  '整库会打成一个 .inksime 文件。口令丢了，这份备份就打不开了——它不依赖你的主密码。': 'The whole vault is packed into one .inksime file. Lose the passphrase and the backup cannot be opened — it does not rely on your master password.',
  '备份已导出，口令请单独保管': 'Backup exported — keep the passphrase separately',
  '同步中…': 'Syncing…',
  '同步失败：': 'Sync failed: ',
  '已同步到云端': 'Synced to the cloud',
  '更换主密码': 'Change master password',
  '会用新密钥重新加密全部数据': 'Re-encrypts all data with a new key',
  '两次输入不一致': 'Passwords do not match',
  '重加密中…': 'Re-encrypting…',
  '主密码已更换，数据已重新加密': 'Master password changed — data re-encrypted',
  '已导出明文备份': 'Plain-text backup exported',
  '导入这份备份？': 'Import this backup?',
  '内容会与现有记录合并，重复项按时间保留较新的版本。': 'Content is merged with existing records; for duplicates, the newer version wins.',
  '重新配置存储？': 'Reconfigure storage?',
  '会清除本机保存的连接信息并返回连接页，云端数据不会被删除。': 'Clears the connection info saved on this device and returns to the connect page; cloud data is not deleted.',
  '断开此设备？': 'Disconnect this device?',
  '本机保存的令牌与密钥会被清除，需要重新输入令牌和密码。云端数据不受影响。': 'The token and key saved on this device will be cleared; you’ll enter them again. Cloud data is unaffected.',
  '删除云端全部数据？': 'Delete all cloud data?',
  '账号与加密数据会从仓库中移除，': 'The account and encrypted data will be removed from the repository — ',
  '。请确认你已经导出备份。': '. Make sure you have exported a backup.',
  '云端数据已删除': 'Cloud data deleted',
  '主密码即密钥，忘了就打不开；令牌在浏览器里，任何 XSS 都可能读到它——所以这里给页面加了 CSP， 并限制所有用户输入只走转义。分享出去的文件是另一个口令，和主密码无关。': 'The master password is the key — forget it and the data can’t be opened. The token lives in the browser, where any XSS could read it, so the page sets a strict CSP and escapes all user input. Shared files use a separate passphrase, unrelated to the master password.',
  '元数据': 'Metadata',
  '已锁定': 'Locked',
  '未锁定': 'Unlocked',
  '闲置自动锁定': 'Auto-lock when idle',
  '后自动锁定': ' min idle → lock',
  '关闭自动锁定': 'Turn off auto-lock',

  /* 日记 / 开头 / 其余小句 */
  '换一题': 'Another question',
  '换一条': 'Another',
  '今天该做': 'Due today',
  '还没有到期的打卡。': 'No habits due today.',
  '还没有笔记。': 'No notes yet.',
  '还没有习惯，去添加一个。': 'No habits yet — add one.',
  '写日记': 'Write journal',
  '四行': 'Four lines',
  '改': 'Edit',
  '定一句': 'Set a line',
  '今年的标签': 'This year’s tags',
  '读完': 'Finished',
  '平均分': 'Average score',
  '本书': 'books',
  '部电影': 'films',
  '张专辑': 'albums',
  '这一年的片单': 'This year’s shelf',
  '最高分的几条': 'Top-rated items',
  '复制文字': 'Copy text',
  '加密分享': 'Encrypted share',
  '好了': 'Done',
  '还没有完成的收藏': 'Nothing finished this year',
  '枚': 'items',
  '项': 'items',
  '条': 'items',
  '天': 'days',
  '写了': 'wrote',
  '读': 'Read',
  '引用': 'Quote',

  /* 打开 / 导出等页面小句 */
  '已复制': 'Copied',
  '复制失败': 'Copy failed',
  '已生成分享文件': 'Share file created',
  '已导出': 'Exported',
  '空笔记': 'Empty note',
});

I18N_PATTERNS.unshift(
  /* 通用数字单位 */
  [/^(\d+) 个子任务$/, (m) => `${m[1]} subtasks`],
  [/^(\d+)\/(\d+) 个子任务$/, (m) => `${m[1]}/${m[2]} subtasks`],
  [/^(每天|每周|每月)重复$/, (m) => `Repeats ${({ 每天: 'daily', 每周: 'weekly', 每月: 'monthly' })[m[1]]}`],
  [/^等《(.+)》做完$/, (m) => `Waiting for “${m[1]}” to finish`],
  [/^预计 (\d+) 分钟$/, (m) => `Est. ${m[1]} min`],
  [/^实际 (\d+) 分钟$/, (m) => `Actual ${m[1]} min`],
  [/^会被记成：(.+)$/, (m) => `Will be logged as: ${m[1]}`],
  [/^(\d+) 次$/, (m) => `${m[1]} times`],
  [/^连续 (\d+) ([天周月]) · 最长 (\d+) [天周月] · 累计 (\d+) 天$/, (m) => {
    const unit = ({ 天: 'day', 周: 'week', 月: 'month' })[m[2]];
    const u = `${unit}${m[1] === '1' ? '' : 's'}`;
    return `Streak ${m[1]} ${u} · longest ${m[3]} ${u} · total ${m[4]} days`;
  }],
  [/^连续 (\d+) 天 · 最长 (\d+) 天 · 累计 (\d+) 天$/, (m) => `Streak ${m[1]} days · longest ${m[2]} days · total ${m[3]} days`],
  [/^余下 (\d+) 天，日均可用$/, (m) => `${m[1]} days left — daily allowance`],
  [/^(\d+) 月 · (\d+) 条$/, (m) => `${m[1]}/${m[2]} entries`],
  [/^读了 (\d+) 天$/, (m) => `Read on ${m[1]} days`],
  [/^完成于 (.+)$/, (m) => `Finished ${m[1]}`],
  [/^最勤的是 (\d+) 月，完成了 (\d+) 条。$/, (m) => `Most active in month ${m[1]}: ${m[2]} finished.`],
  [/^读了 (\d+) 天$/, (m) => `Read on ${m[1]} days`],
  [/^(\d+) 条 · (\d+) 天$/, (m) => `${m[1]} entries · ${m[2]} days`],
  [/^(\d+) 张贴纸$/, (m) => `${m[1]} stickers`],
  [/^· 已封存 (\d+) 天$/, (m) => ` · sealed for ${m[1]} days`],
  [/^封了 (\d+) 天$/, (m) => `sealed ${m[1]} days ago`],
  [/^闲置 (\d+) 分钟后自动锁定$/, (m) => `Auto-lock after ${m[1]} min idle`],
  [/^(\d+) 篇$/, (m) => `${m[1]} notes`],
  [/^(\d+) 封 · (\d+)拆$/, (m) => `${m[1]} sealed · ${m[2]} ready`],
  [/^(\d+) 条封存中(.*)$/, (m) => `${m[1]} sealed${m[2] ? ' ' + m[2].trim() : ''}`],
  [/^另有 (\d+) 条封存中的胶囊，到期前不参与搜索。$/, (m) => `${m[1]} sealed capsules are excluded from search until due.`],
  [/^(\d+) 个标题$/, (m) => `${m[1]} headings`],

  /* 收藏 / 书影音 */
  [/^(\d+) 条 · (\d+) 天$/, (m) => `${m[1]} entries · ${m[2]} days`],
  [/^已贴到「(.+)」$/, (m) => `Pinned to “${m[1]}”`],
  [/^(\d+) 年 · 书影音$/, (m) => `${m[1]} · Shelf`],
  [/^(\d+) 年 · 书影音$/, (m) => `${m[1]} · Shelf`],
  [/^读完 (\d+) 本 · 看完 (\d+) 部 · 听完 (\d+) 张$/, (m) => `${m[1]} books · ${m[2]} films · ${m[3]} albums`],
  [/^平均 (.+) 分$/, (m) => `Avg ${m[1]}`],
  [/^这一年完成 (\d+) 条$/, (m) => `${m[1]} finished this year`],
  [/^(\d+)\/(\d+) 完成 · (\d+)%$/, (m) => `${m[1]}/${m[2]} done · ${m[3]}%`],
  [/^(\d+) 条 · (\d+) 天$/, (m) => `${m[1]} entries · ${m[2]} days`],
  [/^(\d+) 条 · (\d+) 天$/, (m) => `${m[1]} entries · ${m[2]} days`],

  /* 胶囊 / 设置 */
  [/^已封存，(.+) 见$/, (m) => `Sealed — see you ${m[1]}`],
  [/^封存到 (.+)，到期前不会出现在任何地方$/, (m) => `Sealed until ${m[1]} — hidden everywhere until then`],
  [/^「(.+)」会在 (.+) 打开。$/, (m) => `“${m[1]}” will open on ${m[2]}.`],
  [/^(\d+) 封 · (\d+)拆$/, (m) => `${m[1]} sealed · ${m[2]} ready`],
  [/^(\d+) 开箱$/, (m) => `Open ${m[1]}`],
  [/^(\d+) 调整$/, (m) => `Adjust ${m[1]}`],
  [/^(\d+) 封一封$/, (m) => `Seal ${m[1]}`],
  [/^(\d+) 写第一封$/, (m) => `Write the first one`],
  [/^(\d+) 写第一则$/, (m) => `Write the first one`],
  [/^(\d+) 添加$/, (m) => `Add ${m[1]}`],
  [/^(\d+) 新建$/, (m) => `New ${m[1]}`],
  [/^(\d+) 选择$/, (m) => `Choose ${m[1]}`],
  [/^(\d+) 更换密码$/, (m) => `Change password (${m[1]})`],
  [/^(\d+) 更换密码$/, (m) => `Change password (${m[1]})`],
  [/^(\d+) 导出$/, (m) => `Export ${m[1]}`],
  [/^(\d+) 导入$/, (m) => `Import ${m[1]}`],
  [/^(\d+) 锁定$/, (m) => `Lock ${m[1]}`],
  [/^(\d+) 设置$/, (m) => `${m[1]} settings`],
  [/^(\d+) · 书影音$/, (m) => `${m[1]} · Shelf`],
  [/^(\d+) 年 · 书影音$/, (m) => `${m[1]} · Shelf`],
  [/^(\d+) 年 · 这一年$/, (m) => `${m[1]} · The year`],
  [/^(\d+) · 私人年鉴$/, (m) => `${m[1]} · Private yearbook`],
  [/^(\d+) 年鉴 · INKSiME$/, (m) => `${m[1]} Yearbook · INKSiME`],
  [/^(\d+) 年$/, (m) => `${m[1]}`],
  [/^(\d+) 月$/, (m) => I18N_MON[Number(m[1]) - 1] || m[0]],
  [/^(\d+) 小时 (\d+) 分$/, (m) => `${m[1]} h ${m[2]} min`],
  [/^(\d+) 小时$/, (m) => `${m[1]} h`],
  [/^(\d+) 分钟$/, (m) => `${m[1]} min`],

  /* 年 / 周 / 统计 / 洞察 */
  [/^(\d{4}) 年 (\d+) 月$/, (m) => `${I18N_MON[Number(m[2]) - 1] || m[2]} ${m[1]}`],
  [/^(\d{4}) 年 (\d+)$/, (m) => `${m[1]} · ${m[2]}`],
  [/^本周 · (.+)$/, (m) => `This week · ${m[1]}`],
  [/^这周 (.+)$/, (m) => `This week ${m[1]}`],
  [/^这一年 (.+)$/, (m) => `This year ${m[1]}`],
  [/^(\d+) 次打卡$/, (m) => `${m[1]} check-ins`],
  [/^(\d+) 件都记了时间$/, (m) => `${m[1]} timed entries`],
  [/^(\d+) 篇日记$/, (m) => `${m[1]} journal entries`],
  [/^(\d+) 年 第?(\d+) 周$/, (m) => `Week ${m[2]}, ${m[1]}`],
  [/^(\d{4}) 年第 (\d+) 周$/, (m) => `Week ${m[2]}, ${m[1]}`],
  [/^(\d{4}) 年第 (\d+) 周 · 这周$/, (m) => `Week ${m[2]}, ${m[1]} · this week`],
  [/^(\d{4}) 年第 (\d+) 周$/, (m) => `Week ${m[2]}, ${m[1]}`],
  [/^(\d{4})-W(\d+)-这周$/, (m) => `${m[1]}-W${m[2]}-this-week`],
  [/^记录 (\d+) 天 · 待办完成 (\d+) 件 · 支出 (.+) · 日记 (\d+) 字$/, (m) => `${m[1]} days recorded · ${m[2]} tasks done · spent ${m[3]} · ${m[4]} journal chars`],
  [/^记录 (\d+) 天 · 日记 (\d+) 篇 · (\d+) 字$/, (m) => `${m[1]} days · ${m[2]} journal entries · ${m[3]} chars`],
  [/^记录 (\d+) 天 · 日记 (\d+) 篇 · (.+) 字$/, (m) => `${m[1]} days · ${m[2]} journal entries · ${m[3]} chars`],
  [/^(\d+) 天记录$/, (m) => `${m[1]} days recorded`],
  [/^完成 (\d+) 件：(.+)$/, (m) => `${m[1]} done: ${m[2]}`],
  [/^支出 (.+)$/, (m) => `Spent ${m[1]}`],
  [/^打卡 (\d+) 次$/, (m) => `${m[1]} check-ins`],
  [/^笔记 (\d+) 条$/, (m) => `${m[1]} notes`],
  [/^· 完成 (\d+) 件$/, (m) => `· ${m[1]} done`],
  [/^· 用了 (\d+) 分钟$/, (m) => `· took ${m[1]} min`],
  [/^去待办 (.+)$/, (m) => `Go to Tasks ${m[1]}`],
  [/^\d{4}-\d{2}-\d{2} · \d+ 条$/, (m) => { const p = m[0].split(' · '); return `${p[0]} · ${p[1].replace('条', Number(p[1].split(' ')[0]) === 1 ? 'entry' : 'entries')}`; }],
  [/^(\d+) 年第 (\d+) 周(.*)$/, (m) => `Week ${m[2]}, ${m[1]}${(({ ' · 就是这周': ' · this week', ' · 这周': ' · this week' })[m[3]] || (m[3] || '').replace('就是这周', 'this week'))}`],
  [/^(\d+) 篇日记(.*)$/, (m) => `${m[1]} journal entries${((/(?: · (\d{4}-\d{2}-\d{2}) 起)$/.exec(m[2] || '') ? ` · from ${/(\d{4}-\d{2}-\d{2})/.exec(m[2])[1]}` : (({ ' · 这周': ' · this week' })[m[2]] || (m[2] || '').replace('就是这周', 'this week'))))}`],
  [/^:(.+) 篇日记(.*)$/, (m) => `: ${m[1]} journal entries${(({ ' · 这周': ' · this week' })[m[2]] || (m[2] || '').replace('就是这周', 'this week'))}`],
  [/^(\d+) 统计$/, (m) => `${m[1]} Stats`],

  /* 待办 / 笔记 / 列表 */
  [/^(\d+) 篇$/, (m) => `${m[1]} notes`],
  [/^已加到 (\d+) 篇$/, (m) => `Added to ${m[1]} notes`],
  [/^合并这 (\d+) 篇？$/, (m) => `Merge these ${m[1]} notes?`],
  [/^已合并 (\d+) 篇$/, (m) => `Merged ${m[1]} notes`],
  [/^删除这 (\d+) 篇？$/, (m) => `Delete these ${m[1]} notes?`],
  [/^口令至少 (\d+) 位$/, (m) => `Passphrase must be at least ${m[1]} characters`],
  [/^删掉 (\d+) 条空笔记？$/, (m) => `Delete ${m[1]} empty notes?`],
  [/^「(.+)」(\d+) 条$/, (m) => `${m[2]} “${m[1]}”`],
  [/^(.+) 这类只差大小写或空格$/, (m) => `${m[1]} differ only by case or spaces`],
  [/^新建了「(.+)」$/, (m) => `Created “${m[1]}”`],
  [/^重复的(.+)$/, (m) => `Duplicate ${m[1]}`],
  [/^(.+) 等，点开会是空的$/, (m) => `${m[1]} etc. — open them and they are empty`],
  [/^(.+) 等$/, (m) => `${m[1]} etc.`],
  [/^(.+) 等$/, (m) => `${m[1]} etc.`],
  [/^(.+)里的 (.+):(.+)$/, (m) => `${m[1]} → ${m[2]} #${m[3]}`],
  [/^已记一笔 · (.+)$/, (m) => `Logged · ${m[1]}`],
  [/^已记一笔对账 · (.+)$/, (m) => `Reconciliation entry logged · ${m[1]}`],
  [/^(.+)写的$/, (m) => `${m[1]}`],
  [/^刚刚写的$/, () => 'just now'],
  [/^(.+) 新待办$/, (m) => `${m[1]} new tasks`],
  [/^(.+) 篇$/, (m) => `${m[1]} notes`],
  [/^账号存档已过期$/, () => 'Account snapshot expired'],
);

/* ---- 第三十二批：2026-12-20 Markdown 编辑器（mdedit.js） / 富文本工具栏 ---- */
Object.assign(DICT_EN, {
  '先选中要改的字，再调字号': 'Select text first, then change size',
  '先选中要改的字': 'Select the text first',
  '粗体': 'Bold', '斜体': 'Italic', '下划线': 'Underline', '删除线': 'Strikethrough', '高亮': 'Highlight',
  '字号（选中文字后点）': 'Font size (select text first)',
  '颜色': 'Colour', '文字颜色': 'Text colour', '自定义颜色…': 'Custom colour…',
  '居中': 'Centre', '右对齐': 'Align right', '两端对齐': 'Justify',
  '大标题 H1': 'Heading 1', '标题 H2': 'Heading 2', '小标题 H3': 'Heading 3',
  '段落样式': 'Paragraph style', '引用块': 'Quote block',
  '独立成段的摘录，左边一条竖线': 'Standalone excerpt with a bar on the left',
  '行内代码': 'Inline code', '等宽小字，适合命令、文件名': 'Small monospace, good for commands and filenames',
  '剪切': 'Cut',
  '浏览器没允许读剪贴板，按 Ctrl/⌘+V 吧': 'The browser blocked clipboard access — press Ctrl/⌘+V instead',
  '清除格式': 'Clear formatting', '字色、字号、标题一并回到正文': 'Colour, size and heading all back to body text',
  '引用到「此刻」': 'Quote to One Moment',
  '把选中的字放进 One Moment 暂存箱': 'Send the selected text to One Moment',
  '先选中一段文字': 'Select some text first',
  '# 一级 ## 二级 ### 三级（一直到 ######）': '# H1 ## H2 ### H3 (up to ######)',
  '粗体 / 斜体': 'Bold / italic',
  '**粗** *斜* ~~删除~~ ==高亮==': '**bold** *italic* ~~strike~~ ==highlight==',
  '代码': 'Code',
  '`行内` ```js 代码块 ```': '`inline` ```js code block ```',
  '链接 / 图片': 'Links / images',
  '[文字](https://…) ![](图片地址)': '[text](https://…) ![](image-url)',
  '- 无序 1. 有序 - [ ] 待办': '- bullet 1. numbered - [ ] to-do',
  '引用 / 提示': 'Quote / callout',
  '> 引用 > [!NOTE] 提示块': '> quote > [!NOTE] callout',
  '表格': 'Table',
  '| 列 | 列 | | --- | --- | | 值 | 值 |': '| Col | Col | | --- | --- | | Value | Value |',
  '分隔线': 'Divider', '脚注': 'Footnote',
  '正文[^1] [^1]: 注释写在文末': 'Text[^1] [^1]: note at the end',
  '目录 / 数学': 'Outline / math',
  '[TOC] $E=mc^2$ $$ 块级公式 $$': '[TOC] $E=mc^2$ $$ block formula $$',
  'Markdown 速查': 'Markdown cheat sheet',
  '继续编辑': 'Keep editing', '退出编辑': 'Exit editor',
  '标题级别：H1–H6 / 正文': 'Heading level: H1–H6 / body',
  '粗体（⌘B）': 'Bold (⌘B)', '斜体（⌘I）': 'Italic (⌘I)',
  '无序列表': 'Bulleted list', '有序列表': 'Numbered list', '任务清单': 'Task list', '代码块': 'Code block',
  '更多：链接、图片、高亮、数学、脚注、目录、提示块': 'More: links, images, highlight, math, footnote, outline, callouts',
  '链接（⌘K）': 'Link (⌘K)', '图片': 'Image', '数学块': 'Math block', '提示块': 'Callout',
  '浮窗编辑（背景模糊）': 'Floating editor (blurred backdrop)',
  '占满整个窗口': 'Fill the window', '还原到笔记里': 'Back to the note',
  'Markdown 源码': 'Markdown source', '成稿预览': 'Rendered preview',
  '这些工具已经展开了': 'These tools are already expanded',
  '左边写点什么，右边就会成稿。': 'Write something on the left and it renders on the right.',
  '左边写 Markdown，右边实时成稿': 'Markdown left, live preview right',
  '- 第一项 - 第二项': '- First item - Second item',
  '1. 第一项 2. 第二项': '1. First item 2. Second item',
  '- [ ] 待办 - [ ] 再一件': '- [ ] To-do - [ ] Another',
  '> 引用一段话': '> Quote a passage',
  '```js 在这里写代码 ```': '```js write code here ```',
  '| 列一 | 列二 | | --- | --- | | 内容 | 内容 |': '| Col 1 | Col 2 | | --- | --- | | Cell | Cell |',
  '> [!NOTE] 提示 > 在这里写内容': '> [!NOTE] Tip > Write the content here',
  '链接文字': 'Link text',
  '这里不能选图片，写 ![]() 也可以': 'Images cannot be picked here — typing ![]() works too',
  '图片已插入': 'Image inserted',
  '标题级别': 'Heading level', '正文（去掉标题）': 'Body (remove heading)', '清掉行首的 #': 'Strip leading #',
  '从本地选一张，压到 1100px': 'Pick a local image, resized to 1100px',
  '==这样==': '==like this==', '`这样`': '`like this`',
  '正文标号 + 文末注释': 'Inline marker + note at the end',
  '[TOC] 按标题自动生成': '[TOC] generated from headings',
  '> [!NOTE] 这样的提示': '> [!NOTE] a callout like this',
  '忘了语法时看一眼': 'Peek when you forget the syntax',
  '加粗': 'Bold',
  '这一行标题刚被改掉了': 'This line’s heading was just changed',
  '工具栏上都有对应的按钮，不用记': 'Every one has a button on the toolbar — no need to memorise',
  '写完点「退出编辑」，右边就能看到效果': 'Click “Exit editor” when done and the result appears on the right',
  'Tab 缩进 · ⌘B 加粗 · ⌘↩ 退出编辑': 'Tab to indent · ⌘B for bold · ⌘↩ to exit the editor',
});

I18N_PATTERNS.unshift(
  [/^· 约 (\d+) 分钟$/, (m) => `· about ${m[1]} min`],
  [/^(\d+) 字 · (\d+) 个标题(.*)$/, (m) => { const tail = (m[3] || '').replace(/约\s*(\d+)\s*分钟/, 'about $1 min').replace(/\s+/g, ' ').trim(); return `${m[1]} chars · ${m[2]} headings${tail ? ' ' + tail.replace(/^·\s*·/, '·') : ''}`; }],
  [/^(\d+) 个标题：(.+)$/, (m) => `${m[1]} headings: ${m[2]}`],
  [/^\[\^(.+)\]: 脚注内容$/, (m) => `[^${m[1]}]: footnote text`],
  [/^H(\d) · (.+) 开头$/, (m) => `H${m[1]} · starts with ${m[2]}`],
);

/* ---- 第三十三批：2026-12-20 剪贴板（board.js）新功能：钉 / 分组 / 连线 / 版本 / 批注 / 印章 / 回收站 / 引用 ---- */
Object.assign(DICT_EN, {
  /* 类型 / 兜底名 */
  '进度': 'Progress', '照片': 'Photo', '代码': 'Code', '引文': 'Quote', '表格': 'Table', '一张纸': 'A card',
  '一张照片': 'A photo', '（空白）': '(blank)', '一组': 'Group', '新贴纸': 'New sticker', '刚贴的这张': 'This new card',
  '模板': 'Templates', '块板子': 'boards', '片': ' items',

  /* 样式条 / 色板 */
  '点这里选一张图': 'Click to pick an image',
  '从照片取色': 'Pick from photo',
  '这块板子上还没有别的纸。': 'No other cards on this board yet.',
  '这块板子上还没有别的标签。': 'No other tags on this board yet.',
  '还没有规则。写一条，之后贴进来的纸就会自动归位。': 'No rules yet. Add one and new cards will file themselves.',
  '换纸': 'Change paper', '换字体': 'Change font', '改排版': 'Change layout', '批量改排版': 'Bulk layout',
  '改外观': 'Change look', '改固定': 'Change pin',
  '锁住这几张': 'Lock these cards', '解锁这几张': 'Unlock these cards',
  '锁住了，不会再被拖动': 'Locked — cannot be dragged anymore', '解锁了': 'Unlocked',
  '换印章': 'Change stamp', '翻回正面 F': 'Flip to front F', '放下手里的章': 'Put the stamp down',
  '拿一枚章，点在想盖的地方': 'Pick a stamp, click where it should go',
  '调层级': 'Arrange layer', '翻到背面': 'Flip to back', '在背面盖章': 'Stamp the back',
  '章拿在手里了：点在想盖的地方，按住越久越实 · Esc 放下': 'Stamp in hand: click where it goes, hold longer for a darker mark · Esc puts it down',
  '自定义印章': 'Custom stamp', '最多 6 个字': 'Up to 6 characters', '揭掉印章': 'Remove stamp',
  '橡皮擦：按住左键在印章上来回擦（擦不干净，会留下痕迹）': 'Eraser: hold the left button and rub across a stamp (it smudges and leaves traces)',
  '擦印章': 'Rub out stamp', '印泥擦得差不多了，纸面上还剩一点痕迹': 'Most ink is gone, but a faint trace remains',
  '至少选两张才能对齐': 'Select at least two cards to align', '等距排列': 'Space evenly',
  '复制一张': 'Duplicate card', '串起来': 'Chain them',
  '移动': 'Move', '改大小': 'Resize', '给连线分一支': 'Branch this line', '拆掉这条': 'Remove this',
  '连折角一起展开': 'Unfold with the dog-ear', '收起': 'Collapse', '选中': 'Select', '形': 'Edge', '钉': 'Pin',

  /* 钉在一起 */
  '点击另一张贴纸完成连线 · Esc 取消': 'Click another sticker to finish the link · Esc cancels',
  '一张纸一次只能钉住另一张，先把它拆开': 'A card can only be pinned to one other — detach it first',
  '钉在一起': 'Pin together',
  '钉住了 · 拖一张，另一张跟着走；点钉子能拆开': 'Pinned · drag one and the other follows; click the pin to detach',
  '拆开订书钉': 'Remove pin', '拆开了 · 钉眼留在纸上': 'Detached · the pinhole stays on the paper',
  '点另一张纸，把它俩钉在一起 · Esc 取消': 'Click another card to pin them together · Esc cancels',
  '把这张钉到另一张…': 'Pin this to another card…',
  '两张纸分开，钉眼留在纸上': 'Separate the two cards; the pinhole stays on the paper',
  '钉完一起动、一起翻；点钉子能拆开': 'Pinned cards move and flip together; click the pin to detach',
  '没有可以撤销的操作': 'Nothing to undo', '没有可以重做的操作': 'Nothing to redo',

  /* 分组 / 堆叠 */
  '摊开这一摞': 'Spread this stack', '收成一摞': 'Stack together', '摊开': 'Spread out',
  '换分组': 'Change group', '挪动分组': 'Move group', '分组': 'Group', '重命名…': 'Rename…',
  '框的颜色': 'Frame colour', '换框色': 'Change frame colour', '选中组里所有纸': 'Select all cards in the group',
  '解散这一组': 'Ungroup this group', '解散分组': 'Ungroup', '连框一起删掉': 'Delete with the frame',
  '删掉分组': 'Delete group', '给这一组起个名字': 'Name this group', '分组改名': 'Rename group',
  '至少选两张才能收成一摞': 'Select at least two cards to stack',
  '收成一摞了：点右上角的 ＋ 或双击框头摊开': 'Stacked: click ＋ at the top right or double-click the frame header to spread',
  '至少选两张才能成组': 'Select at least two cards to group', '成组': 'Group',
  '成组了：拖框整组挪；右键能改名、换色，或「收成一摞」': 'Grouped: drag the frame to move the whole group; right-click to rename, recolour or “Stack together”',

  /* 视角书签 */
  '删掉了这个视角': 'View deleted', '存一个视角': 'Save a view',
  '存好了，之后从这里一键飞回来': 'Saved — jump back here in one click',
  '还没有存过视角。挪到你想记住的位置，点下面那一行。': 'No saved views yet. Move to the spot you want to remember and click the line below.',

  /* 连线样式 / 语气 / 分支 */
  '曲线': 'Curve', '直线': 'Straight', '折线': 'Elbow', '粗线': 'Thick',
  '给这条线写个字': 'Label this line', '比如「因为」「后来」': 'e.g. “because”, “later”', '改连线标签': 'Edit link label',
  '断成两截': 'Snapped in two', '剪断一条连线': 'Cut a link', '剪断了': 'Cut',
  '点一张纸给这条线分一支': 'Click a card to branch this line',
  '点另一张贴纸，给这条线分出一支 · Esc 取消': 'Click another sticker to branch this line · Esc cancels',
  '点另一张贴纸，再加一支（现在': 'Click another sticker to add a branch (now ',
  '支）· Esc 取消': ' branches) · Esc cancels',
  '连线': 'Link', '换连线样式': 'Change line style', '这条线表示': 'This line means', '只是连着': 'Just connected',
  '换连线语气': 'Change line tone', '掉转方向': 'Reverse direction', '箭头掉了个头': 'Arrow reversed',
  '改成单向箭头': 'Make it one-way', '改成双向箭头': 'Make it two-way', '换箭头方向': 'Change arrow direction',
  '翻转弯曲方向': 'Flip curve direction', '翻转弯曲': 'Flip curve',
  '再分出一支…': 'Branch again…', '分成两支…': 'Split into two…',
  '收起分支（只留一支）': 'Collapse branches (keep one)', '收起分支': 'Collapse branches',
  '只留下原来那一支': 'Keep only the original branch',
  '改一下线上的字…': 'Edit the label on this line…', '在线上写个字…': 'Write a label on this line…', '剪断这条线': 'Cut this line',

  /* 版本 / 回放 / 历史 */
  '存下了一个版本': 'Version saved', '回到这个版本？': 'Go back to this version?',
  '现在的样子会被这一步之前的记录覆盖，但可以撤销。': 'The board will be replaced by how it looked before this step, but you can undo.',
  '回到版本': 'Go back', '还没有可以回放的东西': 'Nothing to replay yet', '起点': 'Start', '现在': 'Now',
  '回到这一步之前？': 'Go back to before this step?',
  '这之后的改动都会被撤掉（还会记在记录里）。': 'Changes after this step will be undone (and still kept in the log).',
  '已经回到那一步之前，之后做的都撤掉了': 'Back to before that step; later changes were undone',
  '记录已复制，可以直接贴进汇报': 'Log copied — ready to paste into a report',
  '（本板目录卡，导出时略过）': '(Board outline card — skipped on export)', '（没挑日子）': '(no date picked)',
  '## 按标签': '## By tag', '加了谁 / 删了谁 / 动了谁': 'Added / removed / changed',
  '这步之前长什么样': 'How it looked before this step', '整理了一下': 'Tidied up', '改了「…」': 'Edited “…”',
  '翻面': 'Flipped', '没有明显变化': 'No visible change',
  '撤销：': 'Undo: ', '重做：': 'Redo: ', '步': ' steps', '帧': ' frames',

  /* 分享 / 导出 / 打包 */
  '浏览器不允许写剪贴板，手动选中复制吧': 'The browser blocked clipboard writes — select and copy manually',
  '正在打包…': 'Packing…', '打包失败：': 'Pack failed: ', '加密分享链接': 'Encrypted share link',
  '链接和口令分开发，别人拿到链接也打不开': 'Send the link and passphrase separately — the link alone cannot be opened',
  '链接有点长（': 'The link is long (', '），个别聊天软件可能会截断，建议用邮件或记事本转。': '); some chat apps may cut it off — send it via email or a notes app instead.',
  '；图片没有进链接，只留了位置': '; images are not in the link, only placeholders remain',
  '链接已复制': 'Link copied', '口令已复制': 'Passphrase copied',
  '只读分享页已经导出，双击就能用浏览器打开': 'Read-only share page exported — double-click to open it in a browser',
  '合并成一张': 'Merge into one', '至少选两张': 'Select at least two',

  /* 回收站 / 粘贴 / 复制 */
  '撕下一张，丢进回收站了': 'Tore off a card and moved it to Trash',
  '这块板子已经关掉了，回收站里还能找回': 'This board is closed; you can still recover it from Trash',
  '从回收站取回': 'Restore from Trash', '一张清单': 'A checklist', '回收站是空的': 'Trash is empty',
  '已经放回板子上': 'Put back on the board', '彻底删掉它？': 'Delete it permanently?',
  '这一步没有撤销。': 'This step cannot be undone.', '清空回收站？': 'Empty the trash?', '回收站已清空': 'Trash emptied',
  '已复制：贴纸结构和文字都进剪贴板了': 'Copied: sticker layout and text are on the clipboard',
  '已复制到应用内剪贴板': 'Copied to the in-app clipboard', '粘贴一张': 'Paste a card', '已粘贴一张贴纸': 'Sticker pasted',
  '粘贴文字': 'Paste text', '剪贴板里是一份清单，已经变成可勾选的贴纸': 'The clipboard holds a list — turned into a tickable sticker',
  '已粘贴为一张便签': 'Pasted as a note', '粘贴图片': 'Paste image', '图片已贴上来': 'Image pasted',
  '剪贴板里没有能粘贴的东西': 'Nothing on the clipboard to paste',
  '复制图片': 'Copy image', '放进系统剪贴板': 'Put on the system clipboard', '图片已进系统剪贴板': 'Image copied to the system clipboard',
  '浏览器不允许写图片，可以右键另存': 'The browser blocked image copying — right-click to save instead',
  '只把这段文字放进剪贴板': 'Copy just this text', '已复制选中文字': 'Selected text copied',

  /* 卡片右键菜单 */
  '更多操作': 'More actions', '编辑文字': 'Edit text', '双击': 'Double-click', '自定义一个…': 'Custom…', '形状': 'Shape',
  '关掉橡皮擦': 'Turn off eraser', '用橡皮擦掉印章': 'Rub out a stamp with the eraser', '复制贴纸': 'Duplicate sticker',
  '引用到「此刻」': 'Quote to One Moment', '这张纸没有字可以引用': 'This card has no text to quote', '剪切': 'Cut',
  '层级': 'Layer', '置底': 'Send to back', '解锁位置': 'Unlock position', '锁定位置': 'Lock position',
  '存下当前视野…': 'Save current view…', '存下这一屏': 'Save this screen',

  /* 到期 / 提醒 / 时间锁 / 复习 / 镇纸 / 折角 / 旁批 / 落款 */
  '三天后': 'In three days', '下周': 'Next week', '这个月底': 'End of this month',
  '设了到期': 'Due date set', '取消到期': 'Clear due date', '提醒去掉了': 'Reminder removed', '挑一个日子': 'Pick a date',
  '还没有哪张纸设了到期': 'No card has a due date yet',
  '这块板子还没有目录卡，点一下建一张': 'This board has no outline card yet — click to create one',
  '给这张上时间锁': 'Put a time lock on this card',
  '锁住期间改不了，到期或撕掉重写才解开': 'Locked until due — editable again when it expires or is torn and rewritten',
  '取消复习提醒': 'Cancel review reminder', '按 1 / 2 / 4 / 7 / 15 / 30 天叫你回来看': 'Remind me on days 1 / 2 / 4 / 7 / 15 / 30',
  '设提醒…': 'Set reminder…', '挑一个日子，到日子纸会泛红': 'Pick a date — the paper turns red when due',
  '取消提醒': 'Cancel reminder', '不再提醒这张纸': 'Stop reminding about this card',
  '从中间撕成两半': 'Tear in half', '撕口起毛；靠在一起会自动拼回去': 'Ragged edge; bring the halves together and they mend',
  '把另一半接回来': 'Bring back the other half', '拿掉镇纸': 'Remove paperweight', '压上镇纸（变重）': 'Put a paperweight on (heavier)',
  '阴影更实、拖动更稳，像压了一块石头': 'Deeper shadow, steadier drag — like a stone on the paper',
  '改折角里那句…': 'Edit the line in the dog-ear…', '折一角藏句话…': 'Fold a corner to hide a line…',
  '折过来写在那一小角上，压平就看不见': 'Fold the corner over and write there — flattened, it disappears',
  '右边挂一条旁批…': 'Add a margin note on the right…', '跟着正文某一行走，长笔记的页边小字': 'Rides along a line of the text — tiny margin notes for long notes',
  '改这条旁批': 'Edit this margin note',
  '重新签个落款': 'Sign again', '签上我的落款': 'Add my signature', '手写一次，以后每张纸一按就签上': 'Write it once, then one click signs any card',
  '把签名从这张纸上去掉': 'Remove the signature from this card', '重画我的落款…': 'Redraw my signature…',
  '换一个签名，之后签的都换': 'Draw a new signature; future signs use it',

  /* 批注笔 / 橡皮 */
  '放下笔（Esc）': 'Put the pen down (Esc)', '批注笔：直接在纸上画 B': 'Annotation pen: draw right on the paper B',
  '笔在手上：直接在纸上画，画完按 Esc 放下': 'Pen in hand: draw right on the paper, press Esc when done',
  '细': 'Fine', '粗': 'Thick', '马克': 'Marker', '细线': 'Thin line',
  '显笔': 'Show ink', '藏起批注': 'Hide annotations', '显示批注': 'Show annotations', '让批注露出来': 'Reveal annotations',
  '把这张的批注藏起来': 'Hide this card’s annotations', '暂时藏起这张的批注': 'Hide this card’s annotations for now',
  '显示 / 隐藏批注': 'Show / hide annotations',
  '放下笔': 'Put the pen down', '拿笔画': 'Draw with the pen',
  '撤销最后一笔': 'Undo last stroke', '只撤销最后写下的那一条笔迹': 'Undo only the last stroke', '撤销一笔': 'Undo stroke',
  '清空这张的批注': 'Clear this card’s annotations', '擦掉这张纸上的所有笔迹': 'Erase all strokes on this card', '清空批注': 'Clear annotations',
  '这张纸上的笔迹擦干净了': 'Annotations cleared from this card', '还没有可撤销的笔迹': 'No stroke to undo', '擦掉了一笔': 'Stroke erased',
  '批注笔': 'Annotation pen', '橡皮': 'Eraser',

  /* 阅读顺序 / 收件箱 / 归档 / 目录 */
  '排阅读顺序': 'Arrange reading order', '阅读顺序': 'Reading order',
  '给纸排个先后：线会按顺序连过去，导出 Markdown 也照这个顺序': 'Give cards an order: lines connect them in sequence, and Markdown export follows it',
  '隐藏顺序线': 'Hide order line', '显示顺序线': 'Show order line', '开关顺序线': 'Toggle order line',
  '开收件箱': 'Turn on Inbox', '收件箱开好了：之后新贴的纸会先落进去': 'Inbox is on: new cards land there first',
  '收件箱关掉了，里面的纸留在原处': 'Inbox is off; its cards stay where they are', '收件箱是空的': 'The inbox is empty',
  '把收件箱铺开': 'Spread the inbox', '从板上挪开，随时能放回来': 'Move it off the board — you can bring it back anytime',

  /* 引用 / 原件同步 */
  '这张纸的改动…': 'Changes to this card…', '只回退这一张，不动整块板子': 'Roll back just this card, not the whole board',
  '引用设置…': 'Citation settings…', '原件 / 同步 / 断开': 'Original / sync / detach', '引用一张纸': 'Quote a card',
  '引用上了：改这张，原来的那张也会跟着改': 'Linked as a citation: edit here and the original changes too',
  '引用另一块板子上的一张纸': 'Quote a card from another board', '同一份内容，不用抄第二遍': 'One copy of the content — no need to retype it',
  '原件也改好了': 'The original was updated too', '原件那边没写成：': 'Couldn’t save the original: ',
  '这张是引用': 'This card is a citation', '原件已经被删掉了': 'The original was deleted',
  '原件那块板子已经不在了': 'The original’s board is gone', '原件已经不在了': 'The original is gone',
  '刷新引用': 'Refresh citation', '已经从原件拉过最新的一版': 'Pulled the latest version from the original',
  '断开引用': 'Detach citation', '现在它是一张独立的纸了': 'It is now an independent card',

  /* 标签 / 收藏 / 规则 */
  '标签…': 'Tags…', '挂几个词，搜索能按标签筛': 'Hang a few words here; search can filter by tag',
  '收进收藏': 'Save to Shelf', '把这张纸上的字存成一条摘录': 'Save this card’s text as a shelf excerpt',
  '连到另一张…': 'Link to another card…', '拉一条线过去，建立引用关系': 'Draw a line over to relate them',

  /* 卡片 / 板子状态 */
  '这张纸还没有改过': 'This card has not been changed yet', '这张纸的改动': 'Changes to this card',
  '（空的）': '(empty)', '当前': 'Current', '这张纸回退': 'Roll back this card', '这一张回到那一版了': 'This card is back to that version',
  '还没挑日子': 'No date picked yet', '还没有': 'None yet',
  '这篇正文里有 Markdown 语法': 'This text contains Markdown',
  '还没选到纸': 'No card selected', '把这张纸': 'This card',
  '拖一张过来': 'Drag a card here', '一张照片。': 'A photo.',
});

I18N_PATTERNS.unshift(
  /* board.js 动态句子 */
  [/^到期：(.+)$/, (m) => `Due: ${m[1]}`],
  [/^(\d+) 块板子$/, (m) => `${m[1]} boards`],
  [/^(.+) · 点一下复制，双击删掉$/, (m) => `${m[1]} · click to copy, double-click to delete`],
  [/^边注：(.+)$/, (m) => `Margin note: ${m[1]}`],
  [/^(.+) · 点一下算复习过$/, (m) => `${m[1]} · click to mark reviewed`],
  [/^引用自「(.+)」$/, (m) => `Quoted from “${m[1]}”`],
  [/^(.+) · 只读$/, (m) => `${m[1]} · read-only`],
  [/^(.+) 新建剪贴板$/, (m) => `New board: ${m[1]}`],
  [/^张纸(.*)$/, (m) => `cards${m[1] ? ' ' + m[1].trim() : ''}`],
  [/^没有名字里带「(.+)」的板子。$/, (m) => `No board has “${m[1]}” in its name.`],
  [/^找到 (\d+) 块$/, (m) => `${m[1]} boards found`],
  [/^(\d+) 张贴纸$/, (m) => `${m[1]} stickers`],
  [/^(\d+) 枚印章$/, (m) => `${m[1]} stamps`],
  [/^点色块复制 · 双击删掉(.*)$/, (m) => `Click a swatch to copy · double-click to delete${m[1] ? ' ' + m[1].trim() : ''}`],
  [/^从 (.+) 起$/, (m) => `From ${m[1]}`],
  [/^距离 (.+)$/, (m) => `In ${m[1]}`],
  [/^锁到 (.+)$/, (m) => `Locked until ${m[1]}`],
  [/^还剩 (\d+) 小时$/, (m) => `${m[1]} h left`],
  [/^还剩 (\d+) 分钟$/, (m) => `${m[1]} min left`],
  [/^下次 (.+)$/, (m) => `Next ${m[1]}`],
  [/^拖过 (\d+) 次、翻过 (\d+) 次 · (.+)$/, (m) => `Dragged ${m[1]}×, flipped ${m[2]}× · ${m[3]}`],
  [/^自动收起了 (\d+) 张很久没动的纸，在「归档」里$/, (m) => `Auto-archived ${m[1]} long-untouched cards — see “Archive”`],
  [/^(.+) 看板$/, (m) => `${m[1]} · Kanban`],
  [/^(.+) 演示$/, (m) => `${m[1]} · Present`],
  [/^(.+) 贴纸$/, (m) => `${m[1]} · Sticker`],
  [/^撤销：(.+)$/, (m) => `Undo: ${m[1]}`],
  [/^重做：(.+)$/, (m) => `Redo: ${m[1]}`],
  [/^(.+) 回画布$/, (m) => `${m[1]} · back to canvas`],
  [/^(\d+) 张一组$/, (m) => `${m[1]} cards per group`],
  [/^视角 (.+)$/, (m) => `View ${m[1]}`],
  [/^连线 · (.+)$/, (m) => `Link · ${m[1]}`],
  [/^分叉 · (\d+) 支$/, (m) => `Fork · ${m[1]} branches`],
  [/^版本 (.+)$/, (m) => `Version ${m[1]}`],
  [/^现在少了 (\d+) 张$/, (m) => `${m[1]} fewer cards now`],
  [/^现在多了 (\d+) 张$/, (m) => `${m[1]} more cards now`],
  [/^合并成一张（原来的 (\d+) 张进了回收站）$/, (m) => `Merged into one (the original ${m[1]} cards went to Trash)`],
  [/^二维码：(.+)$/, (m) => `QR code: ${m[1]}`],
  [/^色板：(.+)$/, (m) => `Swatches: ${m[1]}`],
  [/^第 (\d+) 天$/, (m) => `Day ${m[1]}`],
  [/^（从 (.+) 起）$/, (m) => `(since ${m[1]})`],
  [/^\*\*还有 (\d+) 天\*\* · (.+)$/, (m) => `**${m[1]} days left** · ${m[2]}`],
  [/^> 备注：(.+)$/, (m) => `> Note: ${m[1]}`],
  [/^撕掉 (\d+) 张(.*)$/, (m) => `Torn ${m[1]} cards${m[2] || ''}`],
  [/^改了 (\d+) 张(.*)$/, (m) => `Edited ${m[1]} cards${m[2] || ''}`],
  [/^挪了 (\d+) 张$/, (m) => `Moved ${m[1]} cards`],
  [/^新增 (\d+) 张$/, (m) => `Added ${m[1]} cards`],
  [/^撕掉 (\d+) 张$/, (m) => `Torn ${m[1]} cards`],
  [/^改了 (\d+) 张$/, (m) => `Edited ${m[1]} cards`],
  [/^(.+) · 改动记录 (\d+) 步$/, (m) => `${m[1]} · ${m[2]}-step history`],
  [/^(\d+) 步$/, (m) => `${m[1]} steps`],
  [/^(.+) 回放这段时间线$/, (m) => `Replay ${m[1]}`],
  [/^(\d+) 帧$/, (m) => `${m[1]} frames`],
  [/^字体 · (\d+) 张$/, (m) => `Font · ${m[1]} cards`],
  [/^复制 (\d+) 张$/, (m) => `Duplicate ${m[1]} cards`],
  [/^把这 (\d+) 张串成了一条线$/, (m) => `Chained ${m[1]} cards into a line`],
  [/^撕下 (\d+) 张，丢进回收站了$/, (m) => `Tore off ${m[1]} cards and moved them to Trash`],
  [/^这块板子里撕掉的 (\d+) 张，还在$/, (m) => `The ${m[1]} torn-off cards on this board are still here`],
  [/^(.+)撕掉$/, (m) => `Torn: ${m[1]}`],
  [/^最多保留 (\d+) 张$/, (m) => `Keep up to ${m[1]} cards`],
  [/^(\d+) 张贴纸会被彻底删除。$/, (m) => `${m[1]} stickers will be deleted permanently.`],
  [/^时间锁（(.+)）$/, (m) => `Time lock (${m[1]})`],
  [/^复制选中的 (\d+) 个字$/, (m) => `Copy selected text (${m[1]} chars)`],
  [/^拿一枚「(.+)」$/, (m) => `Pick a “${m[1]}” stamp`],
  [/^揭掉这 (\d+) 枚印章$/, (m) => `Remove these ${m[1]} stamps`],
  [/^印泥换成(.+)$/, (m) => `Ink changed to ${m[1]}`],
  [/^收件箱（(\d+)）…$/, (m) => `Inbox (${m[1]})…`],
  [/^阅读顺序(.*)…$/, (m) => `Reading order${m[1] ? ' (' + m[1] + ')' : ''}…`],
  [/^归档(.*)$/, (m) => `Archive${m[1] || ''}`],
  [/^把选中的 (\d+) 张圈成一组$/, (m) => `Group the selected ${m[1]} cards`],
  [/^把选中的 (\d+) 张归档$/, (m) => `Archive the selected ${m[1]} cards`],
  [/^看看存过的版本(.*)$/, (m) => `Browse saved versions${m[1] || ''}`],
  [/^回收站（(\d+)）$/, (m) => `Trash (${m[1]})`],
  [/^(\d+) 张到期$/, (m) => `${m[1]} due`],
  [/^(\d+) 张逾期 ·$/, (m) => `${m[1]} overdue ·`],
  [/^(\d+)最近的是「(.+)」$/, (m) => `${m[1]} nearest: “${m[2]}”`],
  [/^还有 (\d+) 天$/, (m) => `${m[1]} days left`],
  [/^(\d+) 回$/, (m) => `${m[1]} times`],
  [/^（本板目录卡，导出时略过）$/, () => '(Board outline card — skipped on export)'],
);

/* ---- 开放窗口挂到页面全局：window.INKSiME.i18n ----
   新模块 / 扩展页内脚本 / 控制台都能直接登记英文，不必改本文件。 */
try {
  if (typeof window !== 'undefined') {
    window.INKSiME = window.INKSiME || {};
    window.INKSiME.i18n = {
      registerStrings, registerPatterns, onLang, getLang, t, tr, trName,
      translateDom, setLang, stats: i18nStats,
    };
  }
} catch { /* 非浏览器环境 */ }

/* ---- 第三十四批：2026-12-20 收尾：带数字 / 变量的模板句（成就 / 剪贴板 / 洞察 / 账目订阅等） ---- */
I18N_PATTERNS.unshift(
  /* 成就 */
  [/^这条线索要 (\d+) 点，还差一点$/, (m) => `This clue costs ${m[1]} pts — not enough yet`],
  [/^(.+) · (\d+) 点$/, (m) => `${DICT_EN[m[1]] || m[1]} · ${m[2]} pts`],
  /* 导出 / 订阅 / 健康 / 音乐 */
  [/^始于 (.+)$/, (m) => `Started ${m[1]}`],
  [/^最贵：(.+) 月$/, (m) => `Most expensive: ${m[1]}`],
  [/^(\d+) 日$/, (m) => `Day ${m[1]}`],
  [/^MIDI 收下了（(\d+) 个音），左右手都会弹$/, (m) => `MIDI added (${m[1]} notes) — both hands will play`],
  [/^图片暂时取不到(.*)$/, (m) => `Image temporarily unavailable${m[1] || ''}`],
  [/^预计 (\d+) 分钟 · 记下来，统计里才看得出你估得准不准$/, (m) => `Est. ${m[1]} min · log actual time to see how accurate your estimates are`],
  [/^已恢复 (\d+) 条记录、(\d+) 块剪贴板$/, (m) => `Restored ${m[1]} records and ${m[2]} boards`],
  [/^已导入 · 共 (\d+) 条$/, (m) => `Imported · ${m[1]} items total`],
  [/^· 上次同步 (.+)$/, (m) => `· last synced ${m[1]}`],
  /* 剪贴板：状态 / 提示 / 历史 / 到期 / 归档 / 顺序 */
  [/^点另一张贴纸，再加一支（现在 (\d+) 支）· Esc 取消$/, (m) => `Click another sticker to add a branch (now ${m[1]}) · Esc cancels`],
  [/^到期设成 (.+)$/, (m) => `Due set to ${m[1]}`],
  [/^给 (\d+) 张设到期$/, (m) => `Set due date for ${m[1]} cards`],
  [/^(\d+) 张已经到日子了$/, (m) => `${m[1]} cards are due`],
  [/^收进归档 (\d+) 张$/, (m) => `Archived ${m[1]} cards`],
  [/^放回来 (\d+) 张$/, (m) => `Restored ${m[1]} cards`],
  [/^(\d+) 张收起来了$/, (m) => `${m[1]} cards archived`],
  [/^(\d+) 张还没归位$/, (m) => `${m[1]} cards not filed yet`],
  [/^飞到目录卡（(\d+) 张）$/, (m) => `Jump to outline card (${m[1]} cards)`],
  [/^已编号 (\d+) 张，导出会按这个顺序$/, (m) => `${m[1]} cards numbered; export follows this order`],
  [/^只排选中的 (\d+) 张$/, (m) => `Only order the selected ${m[1]} cards`],
  [/^全部 (\d+) 张，从左上往右下$/, (m) => `All ${m[1]} cards, top-left to bottom-right`],
  [/^铺开了 (\d+) 张$/, (m) => `Spread ${m[1]} cards`],
  [/^移动 (\d+) 张$/, (m) => `Move ${m[1]} cards`],
  [/^「(.+)」 · (\d+) 次$/, (m) => `“${m[1]}” · ${m[2]}×`],
  [/^正在翻开「(.+)」…$/, (m) => `Opening “${m[1]}”…`],
  [/^这张锁到 (.+)；真改了主意就撕掉重写$/, (m) => `Locked until ${m[1]}; if you change your mind, tear it and rewrite`],
  [/^时间锁：(.+)。到期自动解开，也可以撕掉重写$/, (m) => `Time lock: ${m[1]}. Opens when due — or tear and rewrite`],
  [/^锁住了：(.+)内改不了$/, (m) => `Locked: cannot change for ${m[1]}`],
  [/^超过 (\d+) 天没动就自动收起来$/, (m) => `Auto-archive after ${m[1]} days untouched`],
  [/^已复制 (.+)$/, (m) => `Copied ${m[1]}`],
  [/^取到了 (.+)$/, (m) => `Picked ${m[1]}`],
  [/^板上 (\d+) 张纸$/, (m) => `${m[1]} cards on this board`],
  [/^(\d+)% 像 · (.+)$/, (m) => `${m[1]}% similar · ${m[2]}`],
  [/^「(.+)」和谁的词最像$/, (m) => `Whose words are most like “${m[1]}”`],
  [/^「(.+)」的关系网。点名字就飞过去，画布不用自己找。$/, (m) => `“${m[1]}”’s link map. Click a name to fly there — no need to hunt on the canvas.`],
  [/^围绕「(.+)」$/, (m) => `Around “${m[1]}”`],
  [/^第 (\d+) 行 · (.+)$/, (m) => `Line ${m[1]} · ${m[2]}`],
  [/^第 (\d+) 次复习 · 下次 (.+)$/, (m) => `Review ${m[1]} · next ${m[2]}`],
  [/^给「(.+)」挂几个词$/, (m) => `Hang a few tags on “${m[1]}”`],
  [/^挂了 (\d+) 个标签$/, (m) => `${m[1]} tags added`],
  [/^含「(.+)」$/, (m) => `Contains “${m[1]}”`],
  [/^放进「(.+)」$/, (m) => `File into “${m[1]}”`],
  [/^以后含「(.+)」的纸会进「(.+)」$/, (m) => `Future cards containing “${m[1]}” will go to “${m[2]}”`],
  [/^(\d+) 种版式 · 常用的排在最前面$/, (m) => `${m[1]} layouts · most-used first`],
  [/^没有叫「(.+)」的模板。$/, (m) => `No template called “${m[1]}”.`],
  [/^已经自动归进「(.+)」$/, (m) => `Auto-filed into “${m[1]}”`],
  [/^还有 (\d+) 张$/, (m) => `${m[1]} more`],
  [/^(\d+) 收件箱$/, (m) => `Inbox ${m[1]}`],
  [/^(\d+) 归档$/, (m) => `${m[1]} archived`],
  [/^(\d+) 顺序$/, (m) => `${m[1]} ordered`],
  [/^收件箱（(\d+)）…$/, (m) => `Inbox (${m[1]})…`],
  /* 视图 / 金句 / 胶囊 / 设置 */
  [/^等《(.+)》$/, (m) => `Waiting for “${m[1]}”`],
  [/^(.+) \/ (.+) 字$/, (m) => `${m[1]} / ${m[2]} chars`],
  [/^写作目标 (\d+) 字$/, (m) => `Writing goal: ${m[1]} chars`],
  [/^(\d+) 份快照 · 跟着这篇笔记一起存$/, (m) => `${m[1]} snapshots · saved with this note`],
  [/^(.+) · (.+) 字 · 比现在 (.+) 字$/, (m) => `${m[1]} · ${m[2]} chars · now ${m[3]} chars`],
  [/^大纲(.*)$/, (m) => `Outline${m[1] || ''}`],
  [/^(.+) 回到《(.+)》$/, (m) => `${m[1]} · back to “${m[2]}”`],
  [/^连续 (\d+) 次$/, (m) => `${m[1]} in a row`],
  [/^封于 (.+)$/, (m) => `Sealed ${m[1]}`],
  [/^和 (.+)$/, (m) => `With ${m[1]}`],
  [/^· 目标 (\d+)\/天$/, (m) => `· goal ${m[1]}/day`],
  [/^· 每 (\d+) 天$/, (m) => `· every ${m[1]} days`],
  [/^· 今天 (.+) 打卡$/, (m) => `· checked in ${m[1]} today`],
  [/^这天写了原因：(.+)$/, (m) => `Reason logged: ${{ 病: 'sick', 差: 'trip', 忘: 'forgot' }[m[1]] || m[1]}`],
  [/^当前连续(.*)$/, (m) => `Current streak ${m[1] || ''}`.trim()],
  [/^最长连续(.*)$/, (m) => `Longest streak ${m[1] || ''}`.trim()],
  [/^点任意一天补记或取消，改完立即保存；右键某一天可以写一句「为什么断」。(.+)$/, (m) => `Tap any day to log or undo — saved immediately; right-click a day to say why you broke the streak. ${m[1].replace('计数型点一下记满，行里的 + / − 可以逐次加。', 'For count habits, tap to log the target; + / − in a row adds one at a time.')}`],
  [/^(.+) 新打卡项$/, () => 'New habit'],
  [/^(.+) · 这天为什么没打$/, (m) => `${m[1]} · why this day was skipped`],
  [/^设置 (.*)$/, (m) => `${m[1]} settings`.trim()],
  [/^· (\d+) 条可以拆了$/, (m) => `· ${m[1]} ready to open`],
  [/^(\d+) 到期$/, (m) => `${m[1]} due`],
  /* 洞察 / 周 / 年 */
  [/^已挪到 (.+)$/, (m) => `Moved to ${m[1]}`],
  [/^(\d+) 点 · (\d+) 条$/, (m) => `${m[1]}:00 · ${m[2]} ${m[2] === '1' ? 'entry' : 'entries'}`],
  [/^(\d+) 篇日记(.*)$/, (m) => {
    const suf = m[2] || '';
    const from = /·\s*(\d{4}-\d{2}-\d{2})\s*起/.exec(suf);
    return `${m[1]} journal entries${from ? ` · from ${from[1]}` : suf.includes('这周') ? ' · this week' : suf}`;
  }],
);

Object.assign(DICT_EN, { '一级标题': 'Heading 1', '二级标题': 'Heading 2', '三级标题': 'Heading 3', '四级标题': 'Heading 4', '五级标题': 'Heading 5', '六级标题': 'Heading 6', '富文本': 'Rich text', '主动打卡': 'Ad-hoc check-in', '加待办': 'Add task', '封胶囊': 'Seal a capsule', '签到': 'Check in' });

Object.assign(DICT_EN, { '一句话也可以。回车收进「收件箱」，回头再整理。': 'Just a line. Enter drops it into Inbox.', '收进收件箱': 'to Inbox', '换行': 'new line' });

/* ---- 首页静态正文（2026-12-21）：index.html 的 #gateAbout 里直接写的段落 / 标题 / 链接。
   约定：一段话一个文本节点、整段作 key（translateDom 会把空白折成单空格）；
   以后往首页加段落：先在 index.html 写中文，再来这里加一行英文；新模块自己的文案也可以走 registerStrings('en', {...}) 追加。 */
Object.assign(DICT_EN, {
  '一个只属于你的记录馆': 'A private journal that belongs only to you',
  'INKSiME 是一个端到端加密的私人记录馆。笔记、待办、日记、时间胶囊、打卡、账目、收藏、健康与剪贴板，连同总览、日历、统计和关系图，都收在同一张安静的书桌上。':
    'INKSiME is an end-to-end encrypted private journal. Notes, tasks, journal entries, time capsules, habits, ledger, reading shelf, health and boards — with overview, calendar, stats and a relation graph — all live on one quiet desk.',
  '它没有服务器，也没有账号系统。打开网页，输入只有你知道的主密码，写下的每个字都会先在这台设备上加密，再把密文送进你自己的 GitHub 私有仓库；网站本身看不到，也存不下任何明文。':
    'There is no server and no account system. Open the page, type the master password only you know, and every word is encrypted on this device before the ciphertext is sent to your own private GitHub repository. The site itself never sees your plaintext, and cannot store it.',
  '每天可以打开安静模式随手扔下一句话，在日历和关系图里回头看；也可以什么都不管，只写一篇日记。它不催你打卡，不排名，也不打扰你。':
    'On any given day, open quiet mode to drop a quick line, look back through the calendar and the relation graph — or ignore all of it and just write a journal entry. It does not nag you to check in, does not rank you, and does not interrupt.',
  '写下的字，怎么被保护': 'How your words are protected',
  '端到端加密：主密码只在这台设备上用来派生密钥（PBKDF2-SHA-256，600,000 轮），从不上传；每一条记录各自用 AES-256-GCM 加密，密文只认你的密钥。':
    'End-to-end encryption: the master password derives your key on this device only (PBKDF2-SHA-256, 600,000 rounds) and is never uploaded. Each record is sealed on its own with AES-256-GCM, and only your key opens it.',
  '数据属于你：密文只写进你自己的 GitHub 私有仓库，或者只留在这台浏览器里（先在本机试用）；换一台设备，输入同一个主密码就能读回来。':
    'The data is yours: ciphertext is written only to your own private GitHub repository, or kept in this browser alone if you try it locally first. On another device, the same master password brings it back.',
  '没有后门，也没有找回：没有统计脚本，没有 Cookie 追踪，没有广告；主密码一旦忘记，没有人能恢复你的数据——这是加密的代价，也是它的承诺。':
    'No back doors, and no recovery: no analytics scripts, no cookie tracking, no ads. If the master password is forgotten, nobody can recover your data — the price of encryption, and its promise.',
  '断网也能写，代码完全开放': 'Write offline, read the code',
  '把单文件版 inksime-standalone.html 拷进 U 盘，双击就能离线打开，数据只存在本机。源码以 GPLv3 开放，站点与浏览器扩展都放在 GitHub 上，作者是 Michael J. Luo。':
    'Copy the single-file build inksime-standalone.html onto a USB drive and open it offline — data stays on that machine. The source is released under GPLv3; the site and its browser extension live on GitHub; the author is Michael J. Luo.',
  'INKSiME 源码 ↗': 'INKSiME source ↗',
  '浏览器扩展 ↗': 'Browser extension ↗',
  '作者 GitHub ↗': 'Author on GitHub ↗',
});
