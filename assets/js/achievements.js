// achievements.js — 成就：做成了就弹一张卡，攒成就点；隐藏成就读提示也要用点数解锁。
// 豁免次数只能由成就发放，用户改不了。
import { S, list, visibleNotes, habitLongest, touch, isRest, toggleRest } from './store.js';
import { esc, todayISO } from './utils.js';
import { icon } from './icons.js';
import { toast } from './ui.js';
import * as SND from './audio.js';

const HINT_COST = 20;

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
const maxHabitLongest = () => list('habits').reduce((m, h) => Math.max(m, habitLongest(h)), 0);
const journalAtNight = () => list('journal').some((j) => (j.body || '').trim() && hourOf(j.updatedAt || j.at) >= 1 && hourOf(j.updatedAt || j.at) <= 4);

export const ACH = [
  { id: 'first-note', title: '第一笔', desc: '写下第一条笔记', points: 10, check: () => visibleNotes().length >= 1 },
  { id: 'notes-10', title: '十页', desc: '笔记满 10 条', points: 15, check: () => visibleNotes().length >= 10 },
  { id: 'journal-1', title: '落笔', desc: '写第一篇日记', points: 10, check: () => list('journal').some((j) => (j.body || '').trim()) },
  { id: 'journal-30', title: '三十天', desc: '日记满 30 篇', points: 20, check: () => list('journal').filter((j) => (j.body || '').trim()).length >= 30 },
  { id: 'tags-10', title: '分类者', desc: '用过 10 个标签', points: 15, check: () => allTags().size >= 10 },
  { id: 'habit-7', title: '七天', desc: '某个打卡连续 7 天', points: 20, grant: { freeze: 1 }, check: () => maxHabitLongest() >= 7 },
  { id: 'habit-30', title: '一个月', desc: '某个打卡连续 30 天', points: 30, grant: { freeze: 2 }, check: () => maxHabitLongest() >= 30 },
  { id: 'shelf-1', title: '读完一本', desc: '收藏里有一件标记为「完成」', points: 15, check: () => list('shelf').some((s) => s.status === 'done') },
  { id: 'ledger-20', title: '二十笔', desc: '记满 20 笔账', points: 15, check: () => list('ledger').length >= 20 },
  { id: 'capsule-1', title: '封存', desc: '封一封时间胶囊', points: 15, check: () => list('notes').some((n) => !!n.sealedUntil) },
  { id: 'board-1', title: '一块板子', desc: '建一块剪贴板', points: 10, check: () => (S.vault && S.vault.boards ? S.vault.boards.length : 0) >= 1 },
  { id: 'checkin-100', title: '一百次', desc: '累计打卡 100 次', points: 25, check: () => list('checkins').length >= 100 },
  { id: 'first-share', title: '递出去', desc: '生成过一次加密分享', points: 10, check: () => false },
  { id: 'yearbook', title: '年鉴', desc: '印出过第一本年鉴', points: 15, check: () => false },
  { id: 'tidy', title: '整理者', desc: '合并过一次重复附件', points: 10, check: () => false },
  { id: 'hidden-night', title: '夜半', desc: '在凌晨一至四点写过日记', points: 25, hidden: true, hint: '有人只在夜里写字。', check: journalAtNight },
  { id: 'hidden-tagpile', title: '标签控', desc: '给一条笔记加了至少 6 个标签', points: 20, hidden: true, hint: '一条笔记能挂多少标签？', check: () => visibleNotes().some((n) => (n.tags || []).length >= 6) },
];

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

export function buyHint(id) {
  const a = ACH.find((x) => x.id === id);
  if (!a || !a.hidden) return false;
  if (hintsMap()[id]) return false;
  const v = vault();
  if (achAvailable() < HINT_COST) { toast(`提示要 ${HINT_COST} 点，还差一点`, 'err'); return false; }
  v.achSpent = achSpent() + HINT_COST;
  v.achHints = { ...(v.achHints || {}), [id]: Date.now() };
  touch();
  toast('提示解锁了');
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
    const hinted = !!hints[a.id];
    const show = !a.hidden || has || hinted;
    return `<article class="ach-card${has ? ' on' : ''}${a.hidden ? ' hidden' : ''}">
      <i class="ac-badge">${icon(has ? 'check' : a.hidden ? 'lock' : 'spark', 15)}</i>
      <div class="ac-main">
        <b>${show ? esc(a.title) : '？？？'}</b>
        <span>${show ? esc(a.desc) : hinted ? '已经买到提示，却不在这张纸上' : '隐藏成就'}</span>
        ${a.hidden && !has ? `<em class="ac-hint">${hinted ? esc(a.hint) : `<button type="button" class="mini" data-hint="${a.id}">解锁提示 · ${HINT_COST} 点</button>`}</em>` : ''}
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
    <div class="ach-grid">${ACH.map(card).join('')}</div>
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
