// tutorial.js — 新手引导：遮罩高亮 + 操作演示 + 「做一步才能下一步」。
// 开放窗口：registerTutorial({ id, kind, title, desc, must, steps })；步骤只声明选择器与要求，
// 运行器不认具体页面。加一段新教程只写数据，不动这个文件里的逻辑。
//
// 步骤形状（全部可选，除了 title）：
// {
//   id, target: '选择器', pad: 8, placement: 'auto|right|left|below|above',
//   title, text, demo: 'click|type|look|none',
//   require: { click: '选择器' } | { input: '选择器', min: 1 } | { fn: (ctx) => bool },
//   hint: '要你做什么', nextLabel: '结束', auto: true, enter: (ctx) => void,
// }
import { esc } from './utils.js';
import { icon } from './icons.js';
import { openSheet, closeSheet, toast } from './ui.js';
import * as SND from './audio.js';

const TU_SEEN_KEY = 'inksime.tour.seen';
export const TOUR_VERSION = 1;

export const TUTORIALS = [];

/** 开放窗口：注册一段教程。同 id 只留第一份。 */
export function registerTutorial(t) {
  if (!t || !t.id || !Array.isArray(t.steps) || !t.steps.length) return false;
  if (TUTORIALS.some((x) => x.id === t.id)) return false;
  TUTORIALS.push(t);
  return true;
}

export const tutorials = (kind) => TUTORIALS.filter((t) => !kind || t.kind === kind);

/* ---------------- 进度 ---------------- */
const tuSeenMap = () => {
  try { return JSON.parse(localStorage.getItem(TU_SEEN_KEY) || '{}') || {}; }
  catch { return {}; }
};
export const seenTutorial = (id) => Number(tuSeenMap()[id] || 0) >= TOUR_VERSION;
const tuMarkSeen = (id) => {
  if (!id) return;
  const m = tuSeenMap();
  m[id] = TOUR_VERSION;
  try { localStorage.setItem(TU_SEEN_KEY, JSON.stringify(m)); } catch { /* 存不下也不影响这一遍 */ }
};
export function resetTutorials() {
  try { localStorage.removeItem(TU_SEEN_KEY); } catch { /* ignore */ }
}

/* ---------------- 运行器 ---------------- */
let tuRun = null;

const tuClamp = (n, a, b) => Math.max(a, Math.min(b, n));

const tuDemo = () => `<div class="tu-stage">
  <div class="tu-clone" data-clone></div>
  <span class="tu-ring"></span>
  <span class="tu-cur">${icon('cursor', 16)}</span>
</div>`;

/* 把真实控件克隆一份放进卡片：外观与页面上完全一致，不用手画仿制品。 */
function tuMountClone(stage, act) {
  if (!stage) return;
  stage.innerHTML = '';
  if (!act) return;
  const r = act.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const node = act.cloneNode(true);
  node.removeAttribute('id');
  node.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  node.querySelectorAll('canvas').forEach((c) => c.remove());
  node.querySelectorAll('[contenteditable]').forEach((c) => c.setAttribute('contenteditable', 'false'));
  node.style.position = 'absolute';
  node.style.left = '0';
  node.style.top = '0';
  node.style.margin = '0';
  node.style.width = `${Math.round(r.width)}px`;
  node.style.height = `${Math.round(r.height)}px`;
  node.style.transformOrigin = '0 0';
  node.style.pointerEvents = 'none';
  node.style.animation = 'none';
  node.style.transition = 'none';
  stage.appendChild(node);
  const sw = stage.clientWidth;
  const sh = stage.clientHeight;
  if (!sw || !sh) return;
  const sc = Math.max(0.35, Math.min(1, (sw - 26) / r.width, (sh - 10) / r.height));
  const w = r.width * sc;
  const h = r.height * sc;
  node.style.transform = `scale(${sc})`;
  node.style.left = `${Math.round((sw - w) / 2)}px`;
  node.style.top = `${Math.round((sh - h) / 2)}px`;
  stage.style.setProperty('--cw', `${Math.round(w)}px`);
  stage.style.setProperty('--coff', `${Math.round(Math.min(26, Math.max(10, w / 2 - 8)))}px`);
}

function tuBuildDom() {
  const root = document.createElement('div');
  root.className = 'tu-root';
  root.innerHTML = `
    <div class="tu-hole" aria-hidden="true"></div>
    <div class="tu-ghost" aria-hidden="true">${icon('cursor', 26)}</div>
    <section class="tu-card" role="dialog" aria-modal="false" aria-live="polite"></section>`;
  document.body.appendChild(root);
  return { root, hole: root.querySelector('.tu-hole'), ghost: root.querySelector('.tu-ghost'), card: root.querySelector('.tu-card') };
}

const tuCur = () => (tuRun ? tuRun.steps[tuRun.i] : null);
const tuWait = (ms) => new Promise((r) => setTimeout(r, ms));
const tuClick = (sel) => { try { document.querySelector(sel)?.click(); } catch { /* 没有就算了 */ } };

function tuTargetEl(step) {
  if (!step || !step.target) return null;
  try { return document.querySelector(step.target); } catch { return null; }
}

function tuPlace() {
  if (!tuRun) return;
  const step = tuCur();
  const el = step ? tuTargetEl(step) : null;
  const { hole, ghost, card } = tuRun.dom;

  if (!el) {
    hole.style.opacity = '0';
    ghost.style.opacity = '0';
    card.style.left = `${Math.round((window.innerWidth - card.offsetWidth) / 2)}px`;
    card.style.top = `${Math.round((window.innerHeight - card.offsetHeight) / 2)}px`;
    return;
  }

  const r0 = el.getBoundingClientRect();
  if (r0.top < 70 || r0.bottom > window.innerHeight - 50 || r0.left < 0 || r0.right > window.innerWidth) {
    try { el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'auto' }); } catch { /* 老浏览器 */ }
  }
  const r = el.getBoundingClientRect();
  const pad = Number(step.pad ?? 8);
  hole.style.opacity = '1';
  hole.style.left = `${Math.round(r.left - pad)}px`;
  hole.style.top = `${Math.round(r.top - pad)}px`;
  hole.style.width = `${Math.round(r.width + pad * 2)}px`;
  hole.style.height = `${Math.round(r.height + pad * 2)}px`;

  // 演示光标：优先钉在 require 指向的那个按钮上（比如「笔记」「新建」「空白」），
  // 没有 require 才退回整块高亮区的中心。
  const actSel = step.demoSource || step.require?.click || step.require?.input || '';
  let act = null;
  if (actSel) { try { act = document.querySelector(actSel); } catch { act = null; } }
  if (!act) act = el;
  tuMountClone(card.querySelector('[data-clone]'), act);
  const ar = act ? act.getBoundingClientRect() : r;
  ghost.style.opacity = step.demo === 'none' ? '0' : '1';
  if (step.demo === 'type') {
    ghost.style.left = `${Math.round(ar.left + 20)}px`;
    ghost.style.top = `${Math.round(ar.top + ar.height / 2 + 2)}px`;
  } else {
    ghost.style.left = `${Math.round(ar.left + ar.width / 2 + 4)}px`;
    ghost.style.top = `${Math.round(ar.top + ar.height / 2 + 4)}px`;
  }
  ghost.className = `tu-ghost tu-ghost-${step.demo || 'click'}`;

  // 卡片：优先放右边，其次左边、下面、上面，都不行就居中
  const W = card.offsetWidth || 340;
  const H = card.offsetHeight || 240;
  let left;
  let top;
  const want = step.placement || 'auto';
  const rightRoom = window.innerWidth - r.right;
  const leftRoom = r.left;
  if (want === 'right' || (want === 'auto' && rightRoom > W + 30)) {
    left = r.right + 20;
    top = tuClamp(r.top - 6, 16, window.innerHeight - H - 16);
  } else if (want === 'left' || (want === 'auto' && leftRoom > W + 30)) {
    left = r.left - W - 20;
    top = tuClamp(r.top - 6, 16, window.innerHeight - H - 16);
  } else if (want === 'below' || (want === 'auto' && window.innerHeight - r.bottom > H + 26)) {
    left = tuClamp(r.left, 16, window.innerWidth - W - 16);
    top = r.bottom + 18;
  } else if (want === 'above' || r.top > H + 24) {
    left = tuClamp(r.left, 16, window.innerWidth - W - 16);
    top = r.top - H - 18;
  } else {
    left = Math.round((window.innerWidth - W) / 2);
    top = Math.round(window.innerHeight - H - 20);
  }
  if (window.innerWidth < 760) {
    left = Math.max(12, (window.innerWidth - Math.min(W, window.innerWidth - 24)) / 2);
    top = window.innerHeight - H - 16;
    card.style.width = `${Math.min(340, window.innerWidth - 24)}px`;
  }
  card.style.left = `${Math.round(tuClamp(left, 12, window.innerWidth - W - 12))}px`;
  card.style.top = `${Math.round(tuClamp(top, 12, window.innerHeight - H - 12))}px`;
}

function tuUnbind() {
  if (!tuRun) return;
  tuRun.handlers.forEach(([type, fn]) => document.removeEventListener(type, fn, true));
  tuRun.handlers = [];
  if (tuRun.poll) { clearInterval(tuRun.poll); tuRun.poll = 0; }
  if (tuRun.stepTimer) { clearTimeout(tuRun.stepTimer); tuRun.stepTimer = 0; }
  if (tuRun.doneTimer) { clearTimeout(tuRun.doneTimer); tuRun.doneTimer = 0; }
}

function tuRender() {
  if (!tuRun) return;
  tuUnbind();
  const step = tuCur();
  const { card } = tuRun.dom;
  const n = tuRun.steps.length;
  const last = tuRun.i === n - 1;

  card.innerHTML = `
    <div class="tu-top">
      <span class="tu-count mono">${tuRun.i + 1} / ${n}</span>
      <span class="tu-tag">${tuRun.must ? '必看' : (tuRun.kind === 'detail' ? '细看' : '引导')}</span>
      ${tuRun.must ? '' : `<button type="button" class="tu-x" data-tu="close" aria-label="关闭教程">${icon('x', 15)}</button>`}
    </div>
    <div class="tu-demo">${tuDemo()}</div>
    <h3>${esc(step.title || '')}</h3>
    <p>${step.text || ''}</p>
    ${step.require ? `<div class="tu-need" data-tu="need"><i>${icon('spark', 12)}</i><span>${esc(step.hint || '先做一下这一步，再继续')}</span></div>` : ''}
    <div class="tu-foot">
      <button type="button" class="btn ghost sm" data-tu="prev"${tuRun.i === 0 ? ' disabled' : ''}>上一步</button>
      ${step.extraLabel ? `<button type="button" class="btn ghost sm" data-tu="extra">${step.extraLabel}</button>` : ''}
      <button type="button" class="btn sm" data-tu="next"${step.require ? ' disabled' : ''}>${step.nextLabel || (last ? '结束' : '下一步')}</button>
    </div>
    <div class="tu-dots" aria-hidden="true">${tuRun.steps.map((_, k) => `<i class="${k <= tuRun.i ? 'on' : ''}"></i>`).join('')}</div>`;

  card.querySelector('[data-tu="prev"]').onclick = () => tuPrev();
  card.querySelector('[data-tu="next"]').onclick = () => tuNext();
  const x = card.querySelector('[data-tu="close"]');
  if (x) x.onclick = () => tuFinish(false);
  const extra = card.querySelector('[data-tu="extra"]');
  if (extra) extra.onclick = () => {
    const fn = tuCur()?.extra;
    const ctxNow = tuRun?.ctx;
    tuFinish(true);
    if (typeof fn === 'function') setTimeout(() => fn(ctxNow), 160);
  };

  try { step.enter?.(tuRun.ctx); } catch { /* 进入钩子不该把教程弄死 */ }

  requestAnimationFrame(() => {
    tuPlace();
    tuBindRequire(step);
    const el = tuTargetEl(step);
    if (el && step.demo === 'type') {
      const field = el.matches('input,textarea') ? el : el.querySelector('input,textarea');
      if (field) setTimeout(() => { try { field.focus(); } catch { /* ignore */ } }, 260);
    }
  });
}

function tuMarkDone() {
  if (!tuRun || tuRun.satisfied) return;
  tuRun.satisfied = true;
  const step = tuCur();
  const need = tuRun.dom.card.querySelector('[data-tu="need"]');
  if (need) {
    need.classList.add('is-done');
    need.innerHTML = `<i>${icon('check', 12)}</i><span>好了，继续</span>`;
  }
  const nextBtn = tuRun.dom.card.querySelector('[data-tu="next"]');
  if (nextBtn) nextBtn.disabled = false;
  if (step.auto === false) return;
  const token = tuRun.token;
  tuRun.doneTimer = setTimeout(() => {
    if (tuRun && tuRun.token === token && tuRun.satisfied) tuNext();
  }, 720);
}

function tuBindRequire(step) {
  if (!tuRun || !step.require) return;
  const req = step.require;
  const handler = (e) => {
    if (!tuRun || tuRun.satisfied) return;
    if (req.click && e.target.closest && e.target.closest(req.click)) { tuMarkDone(); return; }
    if (req.input) {
      const el = e.target;
      if (!el.matches || !el.matches(req.input)) return;
      const val = 'value' in el ? String(el.value || '') : String(el.textContent || '');
      if (val.trim().length >= (req.min || 1)) tuMarkDone();
    }
  };
  if (req.click || req.input) {
    document.addEventListener('click', handler, true);
    document.addEventListener('input', handler, true);
    document.addEventListener('keyup', handler, true);
    tuRun.handlers.push(['click', handler], ['input', handler], ['keyup', handler]);
  }
  if (typeof req.fn === 'function') {
    const check = () => { try { if (req.fn(tuRun.ctx)) tuMarkDone(); } catch { /* ignore */ } };
    check();
    tuRun.poll = setInterval(check, 420);
  }
  // 保险：一步卡住 9 秒后给一个「跳过这一步」，别把人困在这儿
  tuRun.stepTimer = setTimeout(() => {
    if (!tuRun || tuRun.satisfied) return;
    const need = tuRun.dom.card.querySelector('[data-tu="need"]');
    if (!need || need.querySelector('[data-tu="skip"]')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tu-skip';
    b.dataset.tu = 'skip';
    b.textContent = '找不到？跳过这一步';
    b.onclick = () => tuMarkDone();
    need.appendChild(b);
  }, 9000);
}

/* 每一步都可以带一个 scene：进这一步前，把页面恢复到它该在的样子。
   上一步 / 下一步都走这里，所以「回看」不会看到下一步的页面。 */
async function tuEnter() {
  if (!tuRun || tuRun.busy) return;
  const step = tuCur();
  if (!step) return;
  tuRun.busy = true;
  tuUnbind();   // 先摘掉上一步的监听：场景里的程序化点击不该算「用户做过了」
  if (step.scene) {
    try { await step.scene(tuRun.ctx); } catch { /* 场景失败就按现状显示 */ }
    await tuWait(240);
  }
  tuRun.busy = false;
  if (!tuRun) return;
  tuRender();
}

function tuNext() {
  if (!tuRun || tuRun.busy) return;
  if (tuRun.i >= tuRun.steps.length - 1) { tuFinish(true); return; }
  tuRun.i += 1;
  tuRun.satisfied = !tuRun.steps[tuRun.i].require;
  tuEnter();
}

function tuPrev() {
  if (!tuRun || tuRun.busy || tuRun.i <= 0) return;
  tuRun.i -= 1;
  tuRun.satisfied = !tuRun.steps[tuRun.i].require;
  tuEnter();
}

function tuCleanup() {
  if (!tuRun) return;
  tuUnbind();
  tuRun.dom.root.remove();
  window.removeEventListener('resize', tuRun.onResize);
  window.removeEventListener('scroll', tuRun.onScroll, true);
  window.removeEventListener('hashchange', tuRun.onResize);
  document.removeEventListener('keydown', tuRun.onKey, true);
  document.body.classList.remove('tu-on');
  tuRun = null;
}

export function stopTutorial() {
  const r = tuRun;
  if (!r) return;
  tuCleanup();
  r.opts?.onDone?.(false);
}

export function isTutorialOpen() {
  return !!tuRun;
}

function tuFinish(completed) {
  if (!tuRun) return;
  const { id, opts, kind } = tuRun;
  if (completed) {
    tuMarkSeen(id || (kind === 'detail' ? 'detail' : id));
    try { SND.saveDone(); } catch { /* 声音可选 */ }
  }
  tuCleanup();
  opts?.onDone?.(completed);
}

/**
 * 开一段教程。target 可以是教程 id，也可以直接给一组步骤。
 * opts: { must, id, kind, onDone }
 */
export function startTutorial(target, ctx, opts = {}) {
  const t = typeof target === 'string' ? TUTORIALS.find((x) => x.id === target) : null;
  let steps = [];
  if (t) steps = t.steps;
  else if (Array.isArray(target)) steps = target;
  else if (target && Array.isArray(target.steps)) steps = target.steps;
  if (!steps.length) return false;

  if (tuRun) tuCleanup();
  tuRun = {
    id: t?.id || opts.id || '',
    kind: t?.kind || opts.kind || 'tour',
    must: !!(t?.must || opts.must),
    steps: steps.map((s) => ({ ...s })),
    i: 0,
    ctx,
    opts,
    dom: null,
    handlers: [],
    poll: 0,
    stepTimer: 0,
    doneTimer: 0,
    satisfied: true,
    busy: false,
    token: Date.now() + Math.random(),
  };
  tuRun.dom = tuBuildDom();
  document.body.classList.add('tu-on');
  tuRun.satisfied = !tuRun.steps[0].require;

  tuRun.onResize = () => tuPlace();
  tuRun.onScroll = () => tuPlace();
  tuRun.onKey = (e) => {
    if (!tuRun) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (tuRun.must) toast('看完这几步就好，很快');
      else tuFinish(false);
    }
  };
  window.addEventListener('resize', tuRun.onResize);
  window.addEventListener('scroll', tuRun.onScroll, true);
  document.addEventListener('keydown', tuRun.onKey, true);
  window.addEventListener('hashchange', tuRun.onResize);

  tuRender();
  return true;
}

/** 第一次进来才跑概览；看过就不再打扰。 */
export function maybeStartTutorial(ctx, { delay = 1500 } = {}) {
  if (/[?&]notour=1/.test(location.search)) return;
  if (seenTutorial('overview')) return;
  setTimeout(() => {
    if (tuRun) return;
    const ov = document.getElementById('overlay');
    if (ov && ov.classList.contains('open')) return;
    startTutorial('overview', ctx);
  }, delay);
}

/* ---------------- 详细版：挑模块 ---------------- */
export function openTutorialPicker(ctx) {
  const list = tutorials('detail');
  if (!list.length) { toast('详细教程还没准备好'); return; }
  openSheet({
    title: '挑几段看',
    sub: '只看你想学的部分，随时能停',
    body: `<div class="tu-pick">
      ${list.map((t) => `<label class="tu-pick-row">
        <input type="checkbox" value="${esc(t.id)}" ${t.checkedByDefault === false ? '' : ''}>
        <span class="tu-pick-main"><b>${esc(t.title)}</b><i>${esc(t.desc || '')}</i></span>
        <em class="mono">${t.steps.length}</em>
      </label>`).join('')}
    </div>`,
    footer: `<button type="button" class="btn ghost sm" id="tuAll">全选</button>
      <button type="button" class="btn sm" id="tuGo" style="margin-left:auto">开始</button>`,
    onMount(sheet) {
      const boxes = [...sheet.querySelectorAll('input[type="checkbox"]')];
      sheet.querySelector('#tuAll').onclick = () => {
        const allOn = boxes.every((b) => b.checked);
        boxes.forEach((b) => { b.checked = !allOn; });
      };
      sheet.querySelector('#tuGo').onclick = () => {
        const picked = boxes.filter((b) => b.checked).map((b) => b.value);
        if (!picked.length) { toast('先勾一段吧'); return; }
        const steps = [];
        for (const id of picked) {
          const t = list.find((x) => x.id === id);
          if (t) steps.push(...t.steps);
        }
        closeSheet(true);
        setTimeout(() => startTutorial(steps, ctx, { id: 'detail', kind: 'detail' }), 220);
      };
    },
  });
}

/* ==========================================================================
   教程内容（数据，不是逻辑）
   ========================================================================== */

/* 场景：进这一步之前，把页面摆到这一步该在的位置。
   上一步也走它，所以回看时看到的就是那一步的页面。 */
const sc = {
  home: async (ctx) => { ctx?.closeSheet?.(); ctx?.go?.('#/'); await tuWait(220); },
  notes: async (ctx) => { ctx?.closeSheet?.(); ctx?.go?.('#/notes'); await tuWait(220); },
  noteNew: async (ctx) => {
    ctx?.closeSheet?.(); ctx?.go?.('#/notes'); await tuWait(220);
    if (!document.querySelector('.ntpl-grid')) tuClick('#view [data-act="new"]');
    await tuWait(200);
  },
  noteEditor: async (ctx) => {
    if (document.querySelector('#nTitle')) return;
    ctx?.closeSheet?.(); ctx?.go?.('#/notes'); await tuWait(200);
    tuClick('#view [data-act="new"]'); await tuWait(220);
    tuClick('.ntpl-grid .ntpl'); await tuWait(220);
  },
  journal: async (ctx) => { ctx?.closeSheet?.(); ctx?.go?.('#/journal'); await tuWait(240); },
  calendar: async (ctx) => { ctx?.closeSheet?.(); ctx?.go?.('#/calendar'); await tuWait(240); },
  todos: async (ctx) => { ctx?.closeSheet?.(); ctx?.go?.('#/todos'); await tuWait(220); },
  habits: async (ctx) => { ctx?.closeSheet?.(); ctx?.go?.('#/habits'); await tuWait(240); },
  ledger: async (ctx) => { ctx?.closeSheet?.(); ctx?.go?.('#/ledger'); await tuWait(240); },
  shelf: async (ctx) => { ctx?.closeSheet?.(); ctx?.go?.('#/shelf'); await tuWait(240); },
  graph: async (ctx) => { ctx?.closeSheet?.(); ctx?.go?.('#/graph'); await tuWait(520); },
  boards: async (ctx) => { ctx?.closeSheet?.(); ctx?.go?.('#/boards'); await tuWait(260); },
  board: async (ctx) => {
    if (document.querySelector('#bst')) return;
    if (document.querySelector('#bmOk')) {
      const inp = document.querySelector('#bmName');
      if (inp && !inp.value) inp.value = '我的剪贴板';
      tuClick('#bmOk');
      await tuWait(460);
      return;
    }
    ctx?.closeSheet?.(); ctx?.go?.('#/boards'); await tuWait(260);
    const card = document.querySelector('.board-grid > *');
    if (card) card.click();
    else {
      tuClick('#view [data-act="new"]'); await tuWait(320);
      const i = document.querySelector('#bmName');
      if (i) i.value = '我的剪贴板';
      tuClick('#bmOk');
    }
    await tuWait(480);
  },
  ach: async (ctx) => { ctx?.closeSheet?.(); ctx?.go?.('#/achievements'); await tuWait(240); },
  settings: async (ctx) => { ctx?.closeSheet?.(); ctx?.go?.('#/settings'); await tuWait(260); },
};

registerTutorial({
  id: 'overview',
  kind: 'tour',
  must: true,
  title: '五分钟认识这里',
  desc: '导航、写一条、搜一次',
  steps: [
    {
      id: 'nav',
      target: '#sidebar',
      pad: 6,
      demo: 'click',
      demoLabel: '笔记',
      demoIcon: 'notes',
      demoStyle: 'nav',
      placement: 'right',
      title: '左边是导航',
      text: '按「记录 / 追踪 / 回顾」分组，一个模块只做一件事。先点一下「笔记」。',
      require: { click: '.nav-item[data-nav="#/notes"]' },
      hint: '点一下左边的「笔记」',
      scene: sc.home,
    },
    {
      id: 'new',
      target: '#view [data-act="new"]',
      demo: 'click',
      demoLabel: '新建',
      demoIcon: 'plus',
      title: '从这里开始写',
      text: '「新建」会先给你几张骨架：空白、清单、读书笔记。挑一张就行，写完随时能改。',
      require: { click: '[data-act="new"]' },
      hint: '点一下「新建」',
      scene: sc.notes,
    },
    {
      id: 'tpl',
      target: '.ntpl-grid',
      pad: 10,
      demo: 'click',
      demoLabel: '空白',
      demoHint: '一张白纸',
      demoIcon: 'notes',
      demoStyle: 'card',
      title: '挑一张纸',
      text: '左边第一张是空白，右边还有清单和读书笔记的骨架。骨架只是起手式，不是格式。',
      require: { click: '.ntpl-grid .ntpl' },
      hint: '点一下第一张「空白」',
      scene: sc.noteNew,
    },
    {
      id: 'title',
      target: '#nTitle',
      pad: 6,
      demo: 'type',
      demoLabel: '标题',
      title: '先写一个标题',
      text: '标题只有一行，随便打几个字。正文、标签、时间地点都在下面，用不上就空着。',
      require: { input: '#nTitle' },
      hint: '在标题里打几个字',
      enter: () => { const el = document.querySelector('#nTitle'); if (el) { try { el.focus(); } catch { /* ignore */ } } },
      scene: sc.noteEditor,
    },
    {
      id: 'save',
      target: '#nDone',
      demo: 'click',
      demoLabel: '完成',
      demoIcon: 'check',
      title: '写完点完成',
      text: '内容加密后写进你自己的仓库。中途关掉也不怕，草稿还在。',
      require: { click: '#nDone' },
      hint: '点「完成」',
      scene: sc.noteEditor,
    },
    {
      id: 'search',
      target: '#paletteBtn',
      demo: 'click',
      demoLabel: '搜索',
      demoIcon: 'search',
      title: '找东西用这里',
      text: '搜索（⌘K / Ctrl+K）能搜笔记、日记、账目、贴纸，也能直接跳到某个页面。先点开看看。',
      require: { click: '#paletteBtn' },
      hint: '点一下搜索',
      scene: sc.notes,
    },
    {
      id: 'end',
      target: '[data-nav="#/settings"]',
      demo: 'look',
      demoLabel: '设置',
      demoIcon: 'settings',
      demoStyle: 'nav',
      title: '就到这儿',
      text: '忘了也没关系：<b>设置 → 新手引导</b> 随时能重看，详细版还能只挑一个模块。',
      nextLabel: '结束',
      extraLabel: '挑模块细看',
      extra: (ctx) => { try { ctx?.openTutorialPicker?.(); } catch { /* ignore */ } },
      enter: (ctx) => { try { ctx?.closePalette?.(); } catch { /* 面板可能已经关了 */ } },
      scene: sc.settings,
    },
  ],
});

registerTutorial({
  id: 'd-notes',
  kind: 'detail',
  title: '笔记',
  desc: '列表、骨架、标题、正文、标签',
  steps: [
    { target: '[data-nav="#/notes"]', demo: 'click', demoLabel: '笔记', demoIcon: 'notes', demoStyle: 'nav', title: '笔记在左边', text: '「记录 → 笔记」。列表按最后改动排序，置顶的会一直在最上面。', scene: sc.notes },
    { target: '#view [data-act="new"]', demo: 'click', demoLabel: '新建', demoIcon: 'plus', title: '新建时先挑骨架', text: '空白、清单、读书笔记……骨架只是开头，随时能改。', require: { click: '[data-act="new"]' }, hint: '点一下「新建」', scene: sc.notes },
    { target: '.ntpl-grid', pad: 10, demo: 'click', demoLabel: '空白', demoHint: '一张白纸', demoIcon: 'notes', demoStyle: 'card', title: '第一张是空白', text: '想自由写就选它；其余的会先铺好小标题。', require: { click: '.ntpl-grid .ntpl' }, hint: '点一下「空白」', scene: sc.noteNew },
    { target: '#nTitle', pad: 6, demo: 'type', demoLabel: '标题', title: '标题一行就够', text: '标题是列表里唯一显示的一行，写清楚「这是什么」比写得好看重要。', require: { input: '#nTitle' }, hint: '在标题里打几个字', scene: sc.noteEditor },
    { target: '#nBody', pad: 8, demo: 'type', demoLabel: '正文', title: '正文里能链东西', text: '打 <b>[[</b> 链到另一条笔记，打 <b>@</b> 引用笔记 / 日记 / 收藏；图片直接粘贴。', scene: sc.noteEditor },
    { target: '#nTagRow', pad: 6, demo: 'look', demoLabel: '标签', demoIcon: 'filter', title: '标签用来连', text: '一条笔记可以挂几个标签；之后在搜索里用 <b>标签:xxx</b> 就能把它们找齐。', scene: sc.noteEditor },
    { target: '#nDone', demo: 'click', demoLabel: '完成', demoIcon: 'check', title: '写完点完成', text: '编辑时会自动存草稿；「完成」只是收起这张纸。', require: { click: '#nDone' }, hint: '点「完成」', scene: sc.noteEditor },
  ],
});

registerTutorial({
  id: 'd-journal',
  kind: 'detail',
  title: '日记',
  desc: '一天一页、翻页、日历',
  steps: [
    { target: '[data-nav="#/journal"]', demo: 'click', demoLabel: '日记', demoIcon: 'journal', demoStyle: 'nav', title: '一天一页', text: '日记按日期存，不会混在一起。', scene: sc.journal },
    { target: '#view .j-body, #view textarea', demo: 'type', demoLabel: '写两句', title: '不用写满', text: '一两句也算。停手一会儿会自动存，不用找保存键。', scene: sc.journal },
    { target: '#view .j-nav, #view .j-head', demo: 'look', demoLabel: '翻页', demoIcon: 'chevL', title: '左右翻前后一天', text: '键盘的左右方向键也能翻；想跳远一点就用日历。', scene: sc.journal },
    { target: '#view .jr-q, #view .card', demo: 'look', demoLabel: '每日一问', demoIcon: 'spark', title: '不知道写什么', text: '日记页里有「每日一问」，不想空着就答一句，答完就是当天的一页。', scene: sc.journal },
    { target: '[data-nav="#/calendar"]', demo: 'click', demoLabel: '日历', demoIcon: 'calendar', demoStyle: 'nav', title: '日历上看密度', text: '有字的那天会留一个印，一眼能看出哪段时间写得勤。', scene: sc.calendar },
  ],
});

registerTutorial({
  id: 'd-todos',
  kind: 'detail',
  title: '待办',
  desc: '快记语法、优先级、完成',
  steps: [
    { target: '[data-nav="#/todos"]', demo: 'click', demoLabel: '待办', demoIcon: 'todos', demoStyle: 'nav', title: '一件事一行', text: '一个输入框记一件事，回车就进清单，不用先分类。', scene: sc.todos },
    { target: '#tInput, #view .input', demo: 'type', demoLabel: '买灯泡', title: '开头两个符号', text: '开头写 <b>!</b> 是重要、<b>!!</b> 是紧急；优先级会体现在左边的竖线上。', require: { input: '#tInput' }, hint: '试着打一件事', scene: sc.todos },
    { target: '#tInput, #view .input', demo: 'type', demoLabel: '…明天', title: '结尾写日期', text: '结尾写「今天」「明天」「下周三」会自动排上截止日，不用点日历。', scene: sc.todos },
    { target: '#view .todo-row, #view .li', demo: 'click', demoLabel: '打勾', demoIcon: 'check', title: '做完就打勾', text: '勾掉的事会沉到底部；积压太久会进「记录体检」。', scene: sc.todos },
  ],
});

registerTutorial({
  id: 'd-habits',
  kind: 'detail',
  title: '打卡',
  desc: '格子、连续、豁免、主动打卡',
  steps: [
    { target: '[data-nav="#/habits"]', demo: 'click', demoLabel: '打卡', demoIcon: 'habits', demoStyle: 'nav', title: '每天一格', text: '点格子就是打卡；长按可以改成休息日。', scene: sc.habits },
    { target: '#view .hb-grid, #view .card', demo: 'look', demoLabel: '连续', demoIcon: 'spark', title: '连续会自己算', text: '断一天连续归零 —— 除非那天是休息日。', scene: sc.habits },
    { target: '#hFreeze', demo: 'click', demoLabel: '豁免', demoIcon: 'moon', title: '豁免只能由成就发', text: '连续 7 天 / 30 天各发一次；点它把昨天补成休息日，不破连续。', scene: sc.habits },
    { target: '[data-act="adhoc"]', demo: 'click', demoLabel: '主动打卡', demoIcon: 'spark', title: '也可以补一次', text: '临时做了一件计划外的好事，用「主动打卡」记下来。', scene: sc.habits },
  ],
});

registerTutorial({
  id: 'd-ledger',
  kind: 'detail',
  title: '账目',
  desc: '记一笔、定期账单、未来 12 个月',
  steps: [
    { target: '[data-nav="#/ledger"]', demo: 'click', demoLabel: '账目', demoIcon: 'ledger', demoStyle: 'nav', title: '一笔一行', text: '金额 + 分类就够；地点、和谁、付款方式都是可选的。', scene: sc.ledger },
    { target: '#lAmount, #view .input', demo: 'type', demoLabel: '24', title: '先写金额', text: '写数字，分类可以从常用的里挑，也能自己打。', scene: sc.ledger },
    { target: '#subsBtn', demo: 'click', demoLabel: '12 个月', demoIcon: 'calendar', title: '把定期摊到一年', text: '「往后 12 个月」会按定期账单推算，标出哪个月最贵；只推算，不写账。', scene: sc.ledger },
    { target: '#view .led-month, #view .card', demo: 'look', demoLabel: '月度', demoIcon: 'chart', title: '按月看', text: '左右切月份；左边的条是当月每天花多少。', scene: sc.ledger },
  ],
});

registerTutorial({
  id: 'd-shelf',
  kind: 'detail',
  title: '收藏',
  desc: '书影音、状态、年度片单',
  steps: [
    { target: '[data-nav="#/shelf"]', demo: 'click', demoLabel: '收藏', demoIcon: 'shelf', demoStyle: 'nav', title: '书架', text: '书、电影、音乐都记在这里，状态分想看 / 在读 / 完成。', scene: sc.shelf },
    { target: '#view .shelf-grid, #view .empty', demo: 'look', demoLabel: '封面', demoIcon: 'book', title: '没封面也好看', text: '不传图就用标题首字生成一张色块封面，不会出现一排空框。', scene: sc.shelf },
    { target: '#view .shelf-card, #view .empty', demo: 'look', demoLabel: '状态', demoIcon: 'star', title: '状态与评分', text: '想看 / 在读 / 完成三档；完成的条目会按年份进「这一年」。', scene: sc.shelf },
    { target: '[data-act="year"]', demo: 'click', demoLabel: '这一年', demoIcon: 'calendar', title: '这一年', text: '按完成日期归年，长成一面海报墙；可以左右换年份。', scene: sc.shelf },
  ],
});

registerTutorial({
  id: 'd-graph',
  kind: 'detail',
  title: '关系图',
  desc: '小窗、波纹、找路连线',
  steps: [
    { target: '#gxHub', demo: 'click', demoLabel: '中心', demoIcon: 'target', title: '一张网', text: '中间的纸是当前焦点；单击任何一张先开小窗看一眼。', scene: sc.graph },
    { target: '.gx-canvas', demo: 'look', demoSource: '#gxHub', demoLabel: '右键', demoIcon: 'cursor', title: '右键换中心', text: '在任意一张纸上点<b>右键</b>，它就到中间，周围的连线跟着重排；双击也行。', scene: sc.graph },
    { target: '#gxHub', demo: 'click', demoLabel: '右键', demoIcon: 'cursor', title: '右键荡一圈', text: '在中心上右键，朱砂会顺着连线往外荡两跳，看看这一片有多密。', scene: sc.graph },
    { target: '#view .gx-side, #view .gx-card', demo: 'look', demoLabel: '找路', demoIcon: 'filter', title: '找路与连线', text: '选中一张再选另一张，可以「从这里找路」，也能手动拉一条线。', scene: sc.graph },
  ],
});

registerTutorial({
  id: 'd-achievements',
  kind: 'detail',
  title: '成就',
  desc: '点数、隐藏线索、豁免',
  steps: [
    { target: '[data-nav="#/achievements"]', demo: 'click', demoLabel: '成就', demoIcon: 'spark', demoStyle: 'nav', title: '做成就留一个印', text: '做成一件事，右下角会弹一张卡，带日期和时间。', scene: sc.ach },
    { target: '#view .ach-top', demo: 'look', demoLabel: '点数', demoIcon: 'spark', title: '三个数字', text: '可用点数、已解锁、豁免次数。点数不单独存，由已解锁的成就实时算。', scene: sc.ach },
    { target: '#view .ach-grid', demo: 'look', demoLabel: '？？？', demoIcon: 'lock', title: '隐藏成就', text: '没解锁时是「？？？」，线索要一级一级买：15 / 30 / 45 点，越往后越具体。', scene: sc.ach },
    { target: '[data-nav="#/habits"]', demo: 'click', demoLabel: '豁免', demoIcon: 'moon', demoStyle: 'nav', title: '豁免拿去打卡页用', text: '成就发的豁免，只能在打卡页花，把某天补成休息日。', scene: sc.habits },
  ],
});

registerTutorial({
  id: 'd-board',
  kind: 'detail',
  title: '剪贴板',
  desc: '建一块板、贴纸、连线、返回',
  steps: [
    { target: '[data-nav="#/boards"]', demo: 'click', demoSource: '.nav-item[data-nav="#/boards"]', title: '剪贴板是什么', text: '一块能随便贴的板子：文字、图片、便签都能放，还能拉线把它们连起来。', scene: sc.boards },
    { target: '#view [data-act="new"]', demo: 'click', demoLabel: '新建', demoIcon: 'plus', title: '先建一块', text: '点「新建剪贴板」，给它起个名字（比如灵感墙、旅行）。', require: { click: '[data-act="new"]' }, hint: '点一下「新建」', scene: sc.boards },
    { target: '#bst', pad: 8, demo: 'look', demoSource: '#bName', demoLabel: '画布', title: '这是画布', text: '灰色的这片就是桌面：贴纸可以拖来拖去，滚轮缩放，空白处拖动是平移。', scene: sc.board },
    { target: '#bAdd', demo: 'click', demoSource: '#bAdd', demoLabel: '贴纸', demoIcon: 'plus', title: '加贴纸', text: '点「贴纸」会打开素材：文字、便签、图片、待办、连线…挑一个放到板上。', scene: sc.board },
    { target: '#bName', pad: 6, demo: 'type', demoSource: '#bName', demoLabel: '名称', title: '改个名字', text: '顶上的输入框能直接改名；名字会出现在列表和搜索里。', require: { input: '#bName' }, hint: '给它改个名字', scene: sc.board },
    { target: '#bBack', pad: 6, demo: 'click', demoSource: '#bBack', demoLabel: '返回', demoIcon: 'chevL', title: '回到列表', text: '左上角返回；每块板会记住自己的缩放和位置。', scene: sc.board },
  ],
});

registerTutorial({
  id: 'd-settings',
  kind: 'detail',
  title: '设置',
  desc: '主题、背景声、快照、重看教程',
  steps: [
    { target: '[data-nav="#/settings"]', demo: 'click', demoLabel: '设置', demoIcon: 'settings', demoStyle: 'nav', title: '都在这儿', text: '主题、字号、声音、背景声、自动锁定、导出备份、本机快照。', scene: sc.settings },
    { target: '#setTheme', demo: 'click', demoLabel: '深色', demoIcon: 'moon', title: '主题与字号', text: '深色模式只是换纸色，排版不动；字号会跟着整站缩放。', scene: sc.settings },
    { target: '#mscPick', demo: 'click', demoLabel: '背景声', demoIcon: 'volume', title: '背景声', text: '雨、风、壁炉，或者按作曲家挑钢琴曲；也能导入自己的 mp3 / MIDI。', scene: sc.settings },
    { target: '#tourOverview', demo: 'click', demoLabel: '重看', demoIcon: 'play', title: '忘了就回来', text: '这里随时能重看概览，或者再挑一个模块细看。', scene: sc.settings },
  ],
});
