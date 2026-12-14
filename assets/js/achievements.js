// achievements.js — 成就：做成了就弹一张卡，攒成就点；隐藏成就读提示也要用点数解锁。
// 豁免次数只能由成就发放，用户改不了。
import { S, list, visibleNotes, habitLongest, touch, isRest, toggleRest } from './store.js';
import { esc, todayISO } from './utils.js';
import { icon } from './icons.js';
import { toast } from './ui.js';
import * as SND from './audio.js';

const HINT_COSTS = [15, 30, 45];   // 一级一级往上买，越往后越贵

const hourOf = (ts) => new Date(ts || 0).getHours();
const whenText = (ms) => {
  const d = new Date(ms || Date.now());
  const p2 = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}/${p2(d.getMonth() + 1)}/${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};
const allTags = () => {
  const s = new Set();
  for (const n of visibleNotes()) (n.tags || []).forEach((t) => s.add(String(t)));
  return s;
};
const activeDays = () => {
  const s = new Set();
  for (const j of list('journal')) if ((j.body || '').trim()) s.add(j.date);
  for (const n of visibleNotes()) s.add(String(n.date || n.at || '').slice(0, 10) || new Date(n.createdAt || 0).toISOString().slice(0, 10));
  for (const h of list('health')) if (h.date) s.add(h.date);
  for (const t of list('todos')) if (t.doneAt) s.add(new Date(t.doneAt).toISOString().slice(0, 10));
  return s.size;
};
const maxHabitLongest = () => list('habits').reduce((m, h) => Math.max(m, habitLongest(h)), 0);
const journalAtNight = () => list('journal').some((j) => (j.body || '').trim() && hourOf(j.updatedAt || j.at) >= 1 && hourOf(j.updatedAt || j.at) <= 4);

export const ACH = [
  /* ---- 记录：写字这件事本身 ---- */
  { id: 'first-note', group: '记录', title: '第一笔', desc: '写下第一条笔记', points: 10, check: () => visibleNotes().length >= 1 },
  { id: 'notes-10', group: '记录', title: '十页', desc: '笔记满 10 条', points: 15, check: () => visibleNotes().length >= 10 },
  { id: 'notes-50', group: '记录', title: '半本', desc: '笔记满 50 条', points: 25, check: () => visibleNotes().length >= 50 },
  { id: 'notes-200', group: '记录', title: '一摞', desc: '笔记满 200 条', points: 40, check: () => visibleNotes().length >= 200 },
  { id: 'journal-1', group: '记录', title: '落笔', desc: '写第一篇日记', points: 10, check: () => list('journal').some((j) => (j.body || '').trim()) },
  { id: 'journal-30', group: '记录', title: '三十天', desc: '日记满 30 篇', points: 20, check: () => list('journal').filter((j) => (j.body || '').trim()).length >= 30 },
  { id: 'journal-100', group: '记录', title: '一百天', desc: '日记满 100 篇', points: 40, check: () => list('journal').filter((j) => (j.body || '').trim()).length >= 100 },
  { id: 'words-10k', group: '记录', title: '一万字', desc: '日记累计写满一万字', points: 25, check: () => list('journal').reduce((n, j) => n + String(j.body || '').length, 0) >= 10000 },
  { id: 'words-100k', group: '记录', title: '十万字', desc: '日记累计写满十万字', points: 45, check: () => list('journal').reduce((n, j) => n + String(j.body || '').length, 0) >= 100000 },

  /* ---- 连接：把东西连起来 ---- */
  { id: 'tag-first', group: '连接', title: '第一个标签', desc: '给笔记加一个标签', points: 10, check: () => allTags().size >= 1 },
  { id: 'tags-10', group: '连接', title: '分类者', desc: '用过 10 个标签', points: 15, check: () => allTags().size >= 10 },
  { id: 'tags-30', group: '连接', title: '一张网', desc: '用过 30 个标签', points: 25, check: () => allTags().size >= 30 },
  { id: 'link-10', group: '连接', title: '连起来', desc: '笔记里出现过 10 次双链', points: 20, check: () => visibleNotes().reduce((n, x) => n + ((String(x.body || '').match(/\[\[/g) || []).length), 0) >= 10 },
  { id: 'link-50', group: '连接', title: '经纬', desc: '双链累计 50 次', points: 30, check: () => visibleNotes().reduce((n, x) => n + ((String(x.body || '').match(/\[\[/g) || []).length), 0) >= 50 },

  /* ---- 坚持：时间上的连续 ---- */
  { id: 'habit-7', group: '坚持', title: '七天', desc: '某个打卡连续 7 天', points: 20, grant: { freeze: 1 }, check: () => maxHabitLongest() >= 7 },
  { id: 'habit-30', group: '坚持', title: '一个月', desc: '某个打卡连续 30 天', points: 30, grant: { freeze: 2 }, check: () => maxHabitLongest() >= 30 },
  { id: 'habit-100', group: '坚持', title: '一百天', desc: '某个打卡连续 100 天', points: 50, grant: { freeze: 3 }, check: () => maxHabitLongest() >= 100 },
  { id: 'checkin-100', group: '坚持', title: '一百次', desc: '累计打卡 100 次', points: 25, check: () => list('checkins').length >= 100 },

  /* ---- 生活：钱、身体、书影音 ---- */
  { id: 'ledger-20', group: '生活', title: '二十笔', desc: '记满 20 笔账', points: 15, check: () => list('ledger').length >= 20 },
  { id: 'ledger-100', group: '生活', title: '一百笔', desc: '记满 100 笔账', points: 30, check: () => list('ledger').length >= 100 },
  { id: 'shelf-1', group: '生活', title: '读完一本', desc: '收藏里有一件标记为「完成」', points: 15, check: () => list('shelf').some((x) => x.status === 'done') },
  { id: 'shelf-10', group: '生活', title: '十本', desc: '完成 10 条书影音', points: 25, check: () => list('shelf').filter((x) => x.status === 'done').length >= 10 },
  { id: 'health-7', group: '生活', title: '七天身体', desc: '健康记录满 7 天', points: 20, check: () => new Set(list('health').map((h) => h.date)).size >= 7 },
  { id: 'health-30', group: '生活', title: '一个月身体', desc: '健康记录满 30 天', points: 35, check: () => new Set(list('health').map((h) => h.date)).size >= 30 },

  { id: 'todo-1', group: '记录', title: '一件事', desc: '完成第一件待办', points: 10, check: () => list('todos').some((t) => t.status === 'done') },
  { id: 'todo-50', group: '记录', title: '五十件', desc: '完成 50 件待办', points: 25, check: () => list('todos').filter((t) => t.status === 'done').length >= 50 },
  { id: 'tags-5', group: '连接', title: '五个标签', desc: '用过 5 个标签', points: 10, check: () => allTags().size >= 5 },
  { id: 'link-1', group: '连接', title: '第一次双链', desc: '笔记里写出第一处双链', points: 10, check: () => visibleNotes().some((x) => String(x.body || '').includes('[[')) },
  { id: 'active-30', group: '坚持', title: '三十天有字', desc: '30 个不同的日子留下过记录', points: 25, check: () => activeDays() >= 30 },
  { id: 'active-100', group: '坚持', title: '一百天有字', desc: '100 个不同的日子留下过记录', points: 40, check: () => activeDays() >= 100 },
  { id: 'ledger-month', group: '生活', title: '一个月账', desc: '同一个月份记满 20 笔', points: 20, check: () => {
    const m = new Map();
    for (const e of list('ledger')) m.set(String(e.date || '').slice(0, 7), (m.get(String(e.date || '').slice(0, 7)) || 0) + 1);
    return [...m.values()].some((n) => n >= 20);
  } },
  { id: 'shelf-rate', group: '生活', title: '打过分了', desc: '给一条收藏打了 5 分', points: 15, check: () => list('shelf').some((x) => Number(x.rating) >= 5) },
  { id: 'health-1', group: '生活', title: '第一天身体', desc: '记下第一天的体重/睡眠/运动', points: 10, check: () => list('health').length >= 1 },

  /* ---- 整理：把库收拾干净 ---- */
  { id: 'capsule-1', group: '整理', title: '封存', desc: '封一封时间胶囊', points: 15, check: () => list('notes').some((n) => !!n.sealedUntil) },
  { id: 'board-1', group: '整理', title: '一块板子', desc: '建一块剪贴板', points: 10, check: () => (S.vault && S.vault.boards ? S.vault.boards.length : 0) >= 1 },
  { id: 'boards-3', group: '整理', title: '三块板子', desc: '建三块剪贴板', points: 15, check: () => (S.vault && S.vault.boards ? S.vault.boards.length : 0) >= 3 },
  { id: 'first-share', group: '整理', title: '递出去', desc: '生成过一次加密分享', points: 10, check: () => false },
  { id: 'yearbook', group: '整理', title: '年鉴', desc: '印出过第一本年鉴', points: 15, check: () => false },
  { id: 'tidy', group: '整理', title: '整理者', desc: '合并过一次重复附件', points: 10, check: () => false },

  /* ---- 隐藏：不写在明面上的那些 ---- */
  { id: 'hidden-night', group: '隐藏', title: '夜半', desc: '在凌晨一至四点写过日记', points: 25, hidden: true,
    hints: ['有人只在夜里写字。', '不是傍晚，也不是清晨。', '凌晨一点到四点之间，写过日记。'], check: journalAtNight },
  { id: 'hidden-dawn', group: '隐藏', title: '天快亮了', desc: '在四至六点写过日记', points: 25, hidden: true,
    hints: ['比夜半更晚一点。', '那时候天将亮未亮。', '四点到六点之间，写过日记。'],
    check: () => list('journal').some((j) => (j.body || '').trim() && hourOf(j.updatedAt || j.at) >= 4 && hourOf(j.updatedAt || j.at) < 6) },
  { id: 'hidden-midnight', group: '隐藏', title: '零点', desc: '在零点到一点之间写过日记', points: 25, hidden: true,
    hints: ['一天的最后一小时。', '日期刚刚翻页。', '零点到一点之间，写过日记。'],
    check: () => list('journal').some((j) => (j.body || '').trim() && hourOf(j.updatedAt || j.at) === 0) },
  { id: 'hidden-tagpile', group: '隐藏', title: '标签控', desc: '给一条笔记加了至少 6 个标签', points: 20, hidden: true,
    hints: ['一条笔记能挂多少标签？', '比三个多得多。', '给一条笔记挂上 6 个标签。'],
    check: () => visibleNotes().some((n) => (n.tags || []).length >= 6) },
  { id: 'hidden-titleonly', group: '隐藏', title: '只有标题', desc: '一条笔记只写了标题', points: 20, hidden: true,
    hints: ['有时候一句标题就够了。', '正文是空的。', '写一条只有标题、没有正文的笔记。'],
    check: () => visibleNotes().some((n) => String(n.title || '').trim() && !String(n.body || '').trim()) },
  { id: 'hidden-long', group: '隐藏', title: '长文', desc: '单篇笔记超过 5000 字', points: 30, hidden: true,
    hints: ['写得停不下来的一次。', '比一屏长得多。', '单篇正文超过 5000 字。'],
    check: () => visibleNotes().some((n) => String(n.body || '').length >= 5000) },
  { id: 'hidden-seal-year', group: '隐藏', title: '寄给一年后', desc: '封一封一年以后才拆的胶囊', points: 35, hidden: true,
    hints: ['把话留得久一点。', '不是几周，是更久。', '封一封一年以后才拆的胶囊。'],
    check: () => list('notes').some((n) => {
      const ms = Date.parse(String(n.sealedUntil || '').replace(' ', 'T'));
      return Number.isFinite(ms) && ms - Date.now() > 365 * 86400000;
    }) },
  { id: 'hidden-rain', group: '隐藏', title: '雨', desc: '日记里写过三次「雨」', points: 20, hidden: true,
    hints: ['天气也是一种心情。', '不是晴天。', '日记里累计出现三次「雨」这个字。'],
    check: () => list('journal').reduce((n, j) => n + ((String(j.body || '').match(/雨/g) || []).length), 0) >= 3 },
  { id: 'hidden-ones', group: '隐藏', title: '一个字', desc: '一条笔记的标题只有一个字', points: 20, hidden: true,
    hints: ['短到不能再短。', '标题长度是一。', '写一条标题只有一个字的笔记。'],
    check: () => visibleNotes().some((n) => String(n.title || '').trim().length === 1) },
  { id: 'hidden-late-ledger', group: '隐藏', title: '深夜记账', desc: '在零点后记过一笔账', points: 20, hidden: true,
    hints: ['钱的事也能等到很晚。', '不是白天记的。', '零点之后记过一笔账。'],
    check: () => list('ledger').some((e) => hourOf(e.createdAt || 0) === 0) },
];

/** 开放窗口：以后加成就，直接 registerAchievements([...])，不用改页面。 */
export function registerAchievements(list = []) {
  for (const a of list) if (a && a.id && !ACH.some((x) => x.id === a.id)) ACH.push(a);
}

const GROUPS = ['记录', '连接', '坚持', '生活', '整理', '隐藏'];

const vault = () => (S.vault = S.vault || {});
export const unlockedMap = () => vault().achievements || {};
export const hintsMap = () => vault().achHints || {};

export function achPoints() {
  const on = unlockedMap();
  return ACH.filter((a) => on[a.id]).reduce((n, a) => n + a.points, 0);
}
export function achSpent() {
  return Number(vault().achSpent) || 0;
}
export function achAvailable() {
  return Math.max(0, achPoints() - achSpent());
}
export function freezeLeft() {
  return Math.max(0, Number((vault().freeze || {}).credits) || 0);
}

function pop(a) {
  let box = document.getElementById('achPops');
  if (!box) {
    box = document.createElement('div');
    box.id = 'achPops';
    box.className = 'ach-pops';
    document.body.appendChild(box);
  }
  const el = document.createElement('div');
  el.className = 'ach-pop';
  el.innerHTML = `
    <i class="ap-badge">${icon('spark', 15)}</i>
    <div class="ap-main"><b>${esc(a.title)}</b><span>${esc(a.desc)}</span></div>
    <em class="ap-pts">+${a.points}<i>${whenText(Date.now()).slice(5)}</i></em>`;
  box.appendChild(el);
  while (box.children.length > 3) box.firstChild.remove();
  try { SND.achieve(); } catch { /* 声音可选 */ }
  setTimeout(() => { el.classList.add('out'); }, 5200);
  setTimeout(() => el.remove(), 5800);
}

export function grantAch(id, { silent = false } = {}) {
  const a = ACH.find((x) => x.id === id);
  if (!a) return false;
  const v = vault();
  v.achievements = v.achievements || {};
  if (v.achievements[id]) return false;
  v.achievements[id] = Date.now();
  if (a.grant && a.grant.freeze) {
    v.freeze = v.freeze || { credits: 0 };
    v.freeze.credits = (Number(v.freeze.credits) || 0) + a.grant.freeze;
  }
  touch();
  if (!silent) pop(a);
  return true;
}

/** 事件型：分享 / 年鉴 / 合并完之后由调用方点一下 */
export function markAch(id) {
  return grantAch(id);
}

let baselined = false;

/**
 * 轮询一次。第一次运行是「基线」：已有的记录静默入账（不刷一屏卡），
 * 之后的每一条才弹卡 —— 这样「刚写完一篇就有成就」和「一进来被 15 张卡糊住」不会同时发生。
 */
export function checkAchievements() {
  if (!S.ready) return;
  const quiet = !baselined;
  baselined = true;
  for (const a of ACH) {
    if (unlockedMap()[a.id]) continue;
    let ok = false;
    try { ok = !!a.check(S); } catch { ok = false; }
    if (ok) grantAch(a.id, { silent: quiet });
  }
}

export const hintCost = (a, level) => HINT_COSTS[Math.min(level, HINT_COSTS.length - 1)];
export const hintLevel = (id) => Number(hintsMap()[id] || 0);
export const hintList = (a) => (a && (a.hints || (a.hint ? [a.hint] : []))) || [];

/** 一级一级买：每次只给下一条线索，越往后越贵。 */
export function buyHint(id) {
  const a = ACH.find((x) => x.id === id);
  if (!a || !a.hidden) return false;
  const hs = hintList(a);
  const level = hintLevel(id);
  if (level >= hs.length) return false;
  const cost = hintCost(a, level);
  const v = vault();
  if (achAvailable() < cost) { toast(`这条线索要 ${cost} 点，还差一点`, 'err'); return false; }
  v.achSpent = achSpent() + cost;
  v.achHints = { ...(v.achHints || {}), [id]: level + 1 };
  touch();
  toast(level + 1 >= hs.length ? '最后一条线索也拿到了' : '又揭开一点');
  return true;
}

/** 用一次豁免把某天标成休息日（不算断更）。次数只能靠成就攒。 */
export function useFreeze(date = todayISO()) {
  const v = vault();
  if (freezeLeft() <= 0) return false;
  v.freeze.credits = freezeLeft() - 1;
  if (!isRest(date)) toggleRest(date);
  touch();
  return true;
}

export function renderAchievements(ctx) {
  const on = unlockedMap();
  const hints = hintsMap();
  const total = ACH.length;
  const got = ACH.filter((a) => on[a.id]).length;

  const card = (a) => {
    const has = !!on[a.id];
    const hs = hintList(a);
    const lv = Math.min(hintLevel(a.id), hs.length);
    const revealTitle = !a.hidden || has || lv >= 1;
    const revealDesc = !a.hidden || has || lv >= hs.length;
    const nextCost = hintCost(a, lv);
    return `<article class="ach-card${has ? ' on' : ''}${a.hidden ? ' hidden' : ''}">
      <i class="ac-badge">${icon(has ? 'check' : a.hidden ? 'lock' : 'spark', 15)}</i>
      <div class="ac-main">
        <b>${revealTitle ? esc(a.title) : '？？？'}</b>
        <span>${revealDesc ? esc(a.desc) : a.hidden ? '隐藏成就' : ''}</span>
        ${a.hidden && !has ? `<em class="ac-hint">${
          hs.slice(0, lv).map((h) => `<i class="ac-hline">${esc(h)}</i>`).join('')
        }${lv < hs.length ? `<button type="button" class="mini" data-hint="${a.id}">${
          lv ? '再给一点线索' : '第一条线索'
        } · ${nextCost} 点</button>` : ''}</em>` : ''}
        ${has ? `<em class="ac-when mono">${whenText(on[a.id])}</em>` : ''}
      </div>
      <em class="ac-pts">${has ? `+${a.points}` : a.points}</em>
    </article>`;
  };

  const html = `
    <div class="page-head">
      <div><h1 class="page-title">成就</h1>
        <p class="page-sub">做成一件事就留一个印。隐藏成就的提示要用点数换。</p></div>
    </div>
    <div class="ach-top">
      <div><b>${achAvailable()}</b><span>可用点数</span></div>
      <div><b>${got}<small>/${total}</small></b><span>已解锁</span></div>
      <div><b>${freezeLeft()}</b><span>豁免次数</span></div>
    </div>
    ${GROUPS.map((g) => {
      const items = ACH.filter((a) => (a.group || '记录') === g);
      if (!items.length) return '';
      const gotN = items.filter((a) => on[a.id]).length;
      return `<section class="ach-group">
        <h4>${g}<i class="mono">${gotN}/${items.length}</i></h4>
        <div class="ach-grid">${items.map(card).join('')}</div>
      </section>`;
    }).join('')}
    <p class="hint" style="margin-top:16px">豁免只能由成就发放（比如连续打卡），用来把某一天标成休息日，不破连续。</p>`;

  return {
    html,
    bind(root) {
      root.querySelectorAll('[data-hint]').forEach((b) => {
        b.onclick = () => { if (buyHint(b.dataset.hint)) ctx.rerender(); };
      });
    },
  };
}
