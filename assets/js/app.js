// app.js — boot, gate, shell, router, command palette.
window.__inksimeLoaded = true;

import {
  S, subscribe, attachBackend, register, login, resume, lock,
  list, openTodos, todayHabitRate, sync, startGuest, put, makeRecord, visibleNotes, isSealed,
  saveSettings, getAsset,
} from './store.js';
import { loadConfig, saveConfig, clearConfig, makeBackend, cfgId, setToken, setRemembered, clearToken, hasToken } from './backend.js';
import { pwPolicy, PW_MIN } from './crypto.js';
import { idbGet } from './idb.js';
import { VIEWS, setJournalDate, openNoteById, smartLists, setSearchQuery } from './views.js';
import { focusStickerOnBoard } from './board.js';
import { seedExample } from './examples.js';
import { checkAchievements } from './achievements.js';
import { maybeStartTutorial, startTutorial, openTutorialPicker } from './tutorial.js';
import { initPlayer } from './player.js';
import { initI18n, setLang, translateDom, trName, t, getLang } from './i18n.js';
import { openVoiceRecorder } from './voice.js';
import { setAssetLookup } from './markdown.js';
import { initMoment, setMomentInsertHandler } from './moment.js';
import { initExtBridge, announceExtState } from './ext.js';
import { initPreview } from './preview.js';
import { initFluidSegs } from './fluidseg.js';
import { lookToken, openLook } from './look.js';
import { icon } from './icons.js';
import { $, $$, esc, initial, todayISO, addDays, debounce, withTimeout, isDataImage, stripMd, ASSET_BASE } from './utils.js';
import { toast, closeSheet, openSheet, sheetOpen, confirmDialog } from './ui.js';
import * as SND from './audio.js';

setAssetLookup((id) => getAsset(id));

const gateEl = $('#gate');
const appEl = $('#app');
const viewEl = $('#view');
const sideEl = $('#sidebar');
const topEl = $('#topbar');
const paletteEl = $('#palette');

let firstPaint = true;

/* ============================== 安静模式 ============================== */
function openQuiet() {
  const el = $('#quiet');
  if (!el) return;
  el.hidden = false;
  const ta = $('#qInput');
  ta.value = '';
  ta.style.height = 'auto';
  setTimeout(() => ta.focus(), 30);
  const mic = $('#qVoice');
  if (mic) mic.onclick = () => {
    const text = ta.value.trim();
    el.hidden = true;
    openVoiceRecorder({
      onDone: (v) => {
        const lines = text.split('\n');
        const head = (lines[0] || '').trim();
        const title = head && head.length <= 40 ? head : '';
        const bodyText = title ? lines.slice(1).join('\n').trim() : text;
        put('notes', makeRecord('notes', {
          title: title || '一段录音',
          body: bodyText,
          tags: ['收件箱'],
          pinned: false,
          voice: v,
        }));
        toast('已收进 One Moment · 一段录音');
        if (S.ready) paint();
      },
    });
  };
}

function closeQuiet(save) {
  const el = $('#quiet');
  if (!el || el.hidden) return;
  const ta = $('#qInput');
  const text = ta.value.trim();
  el.hidden = true;
  if (!save || !text) return;
  const lines = text.split('\n');
  const head = (lines[0] || '').trim();
  const title = head.length > 0 && head.length <= 40 ? head : '';
  const body = title ? lines.slice(1).join('\n').trim() : text;
  put('notes', makeRecord('notes', { title, body, tags: ['收件箱'], pinned: false }));
  toast('已收进 One Moment · 收件箱');
  if (S.ready) paint();
}

/* ============================== look ============================== */
const LOOKS = {
  zhu: { name: '朱砂', light: ['#a8422a', '#f2e4dc'], dark: ['#dd6a4c', '#3a2620'] },
  lan: { name: '墨蓝', light: ['#2f4a6d', '#e2e9f0'], dark: ['#8aa8b8', '#1e2a33'] },
  song: { name: '松绿', light: ['#3f6b52', '#e2ece4'], dark: ['#7fae91', '#1d2a22'] },
  zhe: { name: '赭石', light: ['#8a5a2b', '#f3e9da'], dark: ['#cf9a5e', '#2e2418'] },
  hui: { name: '墨灰', light: ['#4a4a4a', '#ececec'], dark: ['#a8a8a8', '#242424'] },
};

function readLook() {
  try { return JSON.parse(localStorage.getItem('inksime.look') || '{}') || {}; } catch (e) { return {}; }
}

function applyLook() {
  const look = readLook();
  const pair = (LOOKS[look.accent] || LOOKS.zhu);
  const dark = document.documentElement.dataset.theme === 'dark';
  const [accent, tint] = dark ? pair.dark : pair.light;
  document.documentElement.style.setProperty('--accent', accent);
  document.documentElement.style.setProperty('--accent-2', tint);
  document.documentElement.style.setProperty('--read-scale', String(look.scale || 1));
}

/* ============================== theme ============================== */
function initTheme() {
  const saved = localStorage.getItem('inksime.theme');
  const sys = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = saved || sys;
  applyLook();
}
/** 标签页图标：默认是先生那一版，选「女士」换成另一枚。同时写一份本机缓存，下次启动前就能摆好。 */
const APP_ICON = { male: ASSET_BASE + 'favicon.ico', female: ASSET_BASE + 'favicon2.ico' };
const APP_TOUCH = { male: ASSET_BASE + 'icon-180.png', female: ASSET_BASE + 'icon-180-2.png' };

function applyAppIcon(kind) {
  const k = kind === 'female' ? 'female' : 'male';
  const fav = document.getElementById('appFavicon');
  const touch = document.getElementById('appTouchIcon');
  if (fav) fav.href = APP_ICON[k];
  if (touch) touch.href = APP_TOUCH[k];
  try { localStorage.setItem('inksime.icon', k); } catch (e) { /* 隐私模式 */ }
  return k;
}

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  localStorage.setItem('inksime.theme', t);
  applyLook();
  const b = $('#themeBtn');
  if (b) b.innerHTML = icon(t === 'dark' ? 'sun' : 'moon', 17);
}

/* ============================== gate ============================== */
let gateMode = 'login';   // setup / register / login：切换语言后重新画当前这一屏
const GATE_KEEP_FIELDS = ['u', 'd', 'p', 'p2', 'tk', 'repo', 'branch', 'token', 'rm', 'gRm'];

function gateShell(inner) {
  const lang = getLang() === 'en' ? 'en' : 'zh';
  gateEl.innerHTML = `
    <div class="gate-left">
      <div class="gate-brand"><b>INKS<span class="bi">ı<span class="idot"></span></span>ME</b><i class="accent">·</i><span class="brand-sub">记录馆</span></div>
      <div class="gate-quote">
        <p>记录，是对抗遗忘<br>最温柔的方式。</p>
        <footer>End-to-end encrypted · ${new Date().getFullYear()}</footer>
      </div>
      <div class="gate-notes">
        <b>数据存在哪里？</b> 加密之后，存进你自己的 GitHub 私有仓库。<br>
        <b>谁能读到？</b> 只有掌握主密码的你。密钥从不离开这台设备。
        <p class="gate-src"><a href="https://github.com/Michael-Jinrong-Luo/INKSiME" target="_blank" rel="noopener me" data-no-i18n>INKSiME on GitHub ↗</a></p>
      </div>
    </div>
    <div class="gate-right">
      <div class="gate-lang seg" role="group" aria-label="Language" data-fluid-key="gate-lang">
        <button type="button" data-glang="zh" class="${lang === 'zh' ? 'on' : ''}" aria-pressed="${lang === 'zh'}">中文</button>
        <button type="button" data-glang="en" class="${lang === 'en' ? 'on' : ''}" aria-pressed="${lang === 'en'}">English</button>
      </div>
      <div class="gate-card">${inner}</div>
    </div>`;
  gateEl.hidden = false;
  appEl.hidden = true;
  bindGateCommon();
  markBooted();   // 启动画面由这里统一淡出，别在这里直接 remove
}

/** 切换 gate 的语言：重画当前这一屏，并把已经填了一半的输入带回去。 */
function switchGateLang(lang) {
  const next = lang === 'en' ? 'en' : 'zh';
  if (getLang() === next) return;
  const keep = {};
  for (const id of GATE_KEEP_FIELDS) {
    const el = gateEl.querySelector('#' + id);
    if (!el) continue;
    keep[id] = el.type === 'checkbox' ? { checked: !!el.checked } : { value: el.value };
  }
  setLang(next);
  showGate(gateMode);
  for (const [id, v] of Object.entries(keep)) {
    const el = gateEl.querySelector('#' + id);
    if (!el) continue;
    if ('checked' in v) el.checked = v.checked;
    else el.value = v.value;
  }
  translateDom(gateEl);
}

function bindGateCommon() {
  $$('#gate [data-act="guest"]').forEach((a) => {
    a.onclick = (e) => {
      // 中键 / Ctrl+点击 / 右键：交给浏览器在新标签页打开 /guest/
      if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1)) return;
      if (e) e.preventDefault();
      enterGuest();
    };
  });
  $$('#gate [data-act="help"]').forEach((a) => { a.onclick = () => openHelp(); });
  $$('#gate [data-glang]').forEach((b) => { b.onclick = () => switchGateLang(b.dataset.glang); });
}

/* ---------------------------------------------------------------
   游客模式的"连续性"
   手机上（尤其 iOS）标签页被系统回收 / 手势返回 / 手滑刷新时，
   整个页面会重开一次。以前重开就等于从没来过，直接掉回登录页——
   这就是"明明从游客进来，点两下又回到登录"的真相。
   现在用一个 sessionStorage 记号：同一标签页里重开，自动带你回游客。
   --------------------------------------------------------------- */
const GUEST_FLAG = 'inksime.guest';
const guestFlag = () => { try { return sessionStorage.getItem(GUEST_FLAG) === '1'; } catch (e) { return false; } };
const setGuestFlag = (on) => {
  try { on ? sessionStorage.setItem(GUEST_FLAG, '1') : sessionStorage.removeItem(GUEST_FLAG); } catch (e) { /* 隐私模式 */ }
};

/** 当前是不是独立的游客演示页 /guest/（唯一不带 # 的路由，搜索引擎可以直接收录） */
function onGuestPath() {
  try {
    const p = (location.pathname || '/').replace(/index\.html?$/i, '');
    return /(?:^|\/)guest\/?$/i.test(p);
  } catch { return false; }
}

/** 游客页的干净地址：保留 ?lang=zh&notour=1 这类查询与当前 hash，方便刷新和测试 */
function guestHref() {
  const base = location.protocol === 'file:' ? './' : ASSET_BASE;
  return base + 'guest/' + (location.search || '') + (location.hash || '');
}

async function enterGuest({ restored = false } = {}) {
  try {
    await startGuest();
    setGuestFlag(true);
    // 从首页点「游客模式」时，把地址栏换成真正的 /guest/（不刷新、保留状态）
    if (!onGuestPath()) {
      try {
        // replaceState 之后文档基地址变成 /guest/；先把图标/manifest 的 href 钉成绝对地址，
        // 否则浏览器会按新地址去请求 /guest/favicon.ico（404）
        for (const sel of ['#appFavicon', '#appTouchIcon', 'link[rel="manifest"]']) {
          const el = document.querySelector(sel);
          if (el && el.getAttribute('href')) el.setAttribute('href', el.href);
        }
        history.replaceState(history.state, '', guestHref());
      } catch (e) { /* 旧浏览器忽略 */ }
    }
    enterApp();
    toast(restored ? '回到刚才的游客模式（刷新会清空，记得先导出）' : '游客模式：随便点，什么都不会被保存', 'ok', 3800);
  } catch (e) {
    setGuestFlag(false);
    toast('进不去游客模式：' + (e.message || '未知错误'), 'err');
  }
}

/** 离开游客模式：清掉记号，再回登录 / 连接页 */
async function exitGuest() {
  const ok = await confirmDialog({
    title: '离开游客模式？',
    body: '游客模式里的东西本来就不会保存，离开后这些内容就没了。<br>想留下的话，先在板子里<b>导出分享页 / Markdown</b>。',
    confirmText: '离开',
    danger: true,
  });
  if (!ok) return;
  setGuestFlag(false);
  if (onGuestPath()) {
    // 从 /guest/ 退出时不能 reload（会又落回游客页），回到首页的登录 / 连接门
    location.href = (location.protocol === 'file:' ? '/' : ASSET_BASE) + (location.search || '');
    return;
  }
  location.reload();
}

const BOOT_MIN_MS = 1150;     // 整段动画约 1s，再留一点余量
const BOOT_AFTER_JS = 700;    // JS 起来之后再留这么久，别让动画被截断
let bootDismissed = false;

function markBooted() {
  document.documentElement.dataset.booted = '1';
  // 启动画面是全屏覆盖层（z-index 200）：恢复会话时不经过 gateShell，
  // 所以在这里统一淡出——先让它放完，再交叉淡入下面的界面。
  const el = $('#boot');
  if (el && !bootDismissed) {
    bootDismissed = true;
    const wait = Math.max(0, BOOT_MIN_MS - performance.now(), BOOT_AFTER_JS);
    setTimeout(() => {
      el.classList.add('is-done');
      setTimeout(() => el.remove(), 480);
    }, wait);
  }
  if (window.__inksimeBootDone) window.__inksimeBootDone();
}

function bootFail(message) {
  console.error('[inksime]', message);
  if (window.__inksimeBootFail) window.__inksimeBootFail(message);
  else document.documentElement.dataset.booted = '1';
}

function showError(msg, host = '#gErr') {
  const el = $(host);
  if (!el) return toast(msg, 'err');
  el.textContent = msg;
  el.hidden = false;
}

function clearError(host = '#gErr') {
  const el = $(host);
  if (el) { el.hidden = true; el.textContent = ''; }
}

function busy(btn, label) {
  if (!btn) return () => {};
  const old = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spin">${icon('sync', 15)}</span> ${label}`;
  return () => { btn.disabled = false; btn.innerHTML = old; };
}

/** 把 pwPolicy 的错误码翻成当前语言的一句话（界面用；store 层另有兜底） */
function pwPolicyText(pol) {
  if (!pol || pol.ok) return '';
  const M = {
    length: t(`主密码至少 ${PW_MIN} 位`, `Master password must be at least ${PW_MIN} characters`),
    tooLong: t('主密码太长了（最多 256 位）', 'Master password is too long (max 256)'),
    lower: t('需要至少一个小写字母', 'Add at least one lowercase letter'),
    upper: t('需要至少一个大写字母', 'Add at least one uppercase letter'),
    digit: t('需要至少一个数字', 'Add at least one digit'),
    symbol: t('需要至少一个特殊字符（如 ! @ # $ %）', 'Add at least one symbol (e.g. ! @ # $ %)'),
    weak: t('这个密码太常见了，换一个', 'That password is too common — pick another'),
    repeat: t('不要用重复的字符', 'Avoid repeated characters'),
    sequence: t('不要用连续的数字或字母（如 1234、abcd）', 'Avoid sequences like 1234 or abcd'),
  };
  return (pol.errors || []).map((k) => M[k] || k).join(t('；', '; '));
}

function showGate(mode) {
  if (mode === 'setup') return gateSetup();
  if (mode === 'register') return gateRegister();
  return gateLogin();
}

/* ---------- setup ---------- */
function gateSetup() {
  gateMode = 'setup';
  const cfg = loadConfig();
  gateShell(`
    <h1>连接你的存储</h1>
    <p class="lead">INKSiME 没有服务器。所有内容在浏览器里加密，再写进你自己的 GitHub 私有仓库；这个网页只是那把钥匙。</p>
    <form id="ghForm" autocomplete="off">
    <div class="gate-error" id="gErr" hidden></div>
    <div class="radio-cards" id="modeCards">
      <label class="radio-card on" data-mode="github">
        <span class="radio-dot"></span>
        <span class="rc-main"><b>GitHub 私有仓库</b><small>推荐。换设备也能读，仓库里只有密文。</small></span>
      </label>
      <label class="radio-card" data-mode="local">
        <span class="radio-dot"></span>
        <span class="rc-main"><b>先在本机试用</b><small>数据只存在这台浏览器，之后可随时切换到 GitHub。</small></span>
      </label>
    </div>

    <div id="ghFields">
      <ol class="steps">
        <li>新建一个 <a href="https://github.com/new" target="_blank" rel="noopener">私有仓库</a>（勾选 Add a README，随便叫，例如 <span class="mono">inksime-vault</span>）</li>
        <li>生成 <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">细粒度令牌</a>，仅授权该仓库，权限选 <span class="mono">Contents: Read and write</span></li>
        <li>把仓库名和令牌填在下面</li>
      </ol>
      <div style="display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:0 16px">
        <label class="field"><span class="lab">仓库</span>
          <input class="input" id="repo" placeholder="yourname/inksime-vault" value="${esc(cfg?.repo || '')}" data-autofocus autocomplete="off" spellcheck="false"></label>
        <label class="field"><span class="lab">分支</span>
          <input class="input" id="branch" value="${esc(cfg?.branch || 'main')}" autocomplete="off" spellcheck="false"></label>
      </div>
      <label class="field"><span class="lab">访问令牌</span>
        <input class="input mono" id="token" type="password" style="font-size:12.5px;letter-spacing:.02em" placeholder="github_pat_…" value="${esc(cfg?.token || '')}" autocomplete="off" spellcheck="false"></label>
      <p class="hint" style="margin:-4px 0 14px">令牌默认只放在当前标签页（关闭即失效）。建议使用只授权这一个仓库、设有过期时间的细粒度令牌（Contents: Read and write），随时可在 GitHub 吊销。</p>
      <label style="display:flex;gap:8px;align-items:center;font-size:12px;color:var(--ink-3);margin:0 0 18px">
        <input type="checkbox" id="gRm"> 记住此设备（不推荐公共电脑）
      </label>
    </div>

    <button class="btn block" id="gBtn" type="submit">连接并继续</button>
    </form>
    <div class="gate-foot">
      <a data-act="login">已经有账号，去登录</a>
      <a data-act="guest" href="/guest/">游客模式 · 随便看看</a>
      <a data-act="help">使用说明</a>
      <a class="gate-gh" href="https://github.com/Michael-Jinrong-Luo/INKSiME" target="_blank" rel="noopener me" data-no-i18n>GitHub ↗</a>
    </div>`);

  let mode = 'github';
  const cards = $$('#modeCards .radio-card');
  const ghFields = $('#ghFields');
  const syncMode = () => {
    cards.forEach((c) => c.classList.toggle('on', c.dataset.mode === mode));
    ghFields.hidden = mode !== 'github';
  };
  cards.forEach((c) => c.onclick = () => { mode = c.dataset.mode; syncMode(); });

  $('[data-act="login"]').onclick = () => gateLogin();

  $('#ghForm').onsubmit = async (e) => {
    e.preventDefault();
    clearError();
    let cfgNew;
    if (mode === 'local') {
      cfgNew = { mode: 'local' };
    } else {
      const repo = $('#repo').value.trim();
      const branch = $('#branch').value.trim() || 'main';
      const token = $('#token').value.trim();
      if (!/^[\w.-]+\/[\w.-]+$/.test(repo.replace(/^https?:\/\/github\.com\//, '').replace(/\/$/, ''))) {
        return showError('仓库格式应为 owner/repo');
      }
      if (!token) return showError('请填写访问令牌');
      cfgNew = { mode: 'github', repo, branch, token };
    }

    const restore = busy($('#gBtn'), '正在连接…');
    try {
      const be = makeBackend(cfgNew);
      const info = await be.check();
      const remember = mode === 'github' ? !!$('#gRm')?.checked : false;
      saveConfig(cfgNew, { remember });
      attachBackend(be, cfgId(cfgNew));
      toast(mode === 'github' ? `已连接 ${info?.name || cfgNew.repo}` : '已启用本机模式');
      gateRegister();
    } catch (e) {
      showError(e.message || '连接失败');
      restore();
    }
  };
}

/* ---------- register ---------- */
function gateRegister() {
  gateMode = 'register';
  const be = S.backend;
  gateShell(`
    <h1>创建你的记录馆</h1>
    <p class="lead">${be ? `存储位置：<span class="mono" style="font-size:11.5px">${esc(be.label)}</span>` : ''}</p>
    <div class="gate-error" id="gErr" hidden></div>
    <form id="gForm" autocomplete="off">
      <label class="field"><span class="lab">用户名</span>
        <input class="input" id="u" placeholder="字母、数字、下划线" data-autofocus autocomplete="username" spellcheck="false"></label>
      <label class="field"><span class="lab">显示名称（可选）</span>
        <input class="input" id="d" placeholder="别人怎么称呼你"></label>
      <label class="field"><span class="lab">主密码</span>
        <input class="input" id="p" type="password" placeholder="至少 ${PW_MIN} 位：大小写字母 + 数字 + 特殊字符" autocomplete="new-password"></label>
      <p class="hint" id="pwRules" style="margin:-8px 0 12px">至少 ${PW_MIN} 位（建议 16–20 位），需同时包含大写字母、小写字母、数字和特殊字符。忘记主密码无法恢复。</p>
      <label class="field"><span class="lab">再输入一次</span>
        <input class="input" id="p2" type="password" autocomplete="new-password"></label>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 18px">
        <label style="display:flex;gap:8px;align-items:center;font-size:12px;color:var(--ink-3)">
          <input type="checkbox" id="rm"> 记住此设备（不推荐公共电脑）
        </label>
        <span class="hint mono" id="pwHint"></span>
      </div>
      <button class="btn block" type="submit" id="gBtn">创建并进入</button>
    </form>
    <div class="gate-foot">
      <a data-act="login">已有账号，去登录</a>
      <a data-act="setup">切换存储</a>
      <a data-act="guest" href="/guest/">游客模式 · 随便看看</a>
      <a data-act="help">使用说明</a>
      <a class="gate-gh" href="https://github.com/Michael-Jinrong-Luo/INKSiME" target="_blank" rel="noopener me" data-no-i18n>GitHub ↗</a>
    </div>
    <div class="gate-error" style="background:var(--paper-3);border-left-color:var(--ink-4);color:var(--ink-2);margin-top:18px">
      <b style="color:var(--ink)">主密码就是密钥</b>，不会被保存在任何地方。忘记主密码，数据将<b>永久无法解密</b>——没有任何人（包括我们）能帮你找回。
    </div>`);

  const pEl = $('#p'), hint = $('#pwHint'), rules = $('#pwRules');
  const paintHint = () => {
    const v = pEl.value;
    if (!v) { hint.textContent = ''; rules.style.color = ''; return; }
    const pol = pwPolicy(v);
    const n = v.length;
    if (!pol.ok) {
      const hasLen = !pol.errors.includes('length');
      hint.textContent = hasLen ? t(`还差：${pwPolicyText(pol)}`, `Missing: ${pwPolicyText(pol)}`) : t(`还差 ${PW_MIN - n} 位`, `${PW_MIN - n} more characters`);
      hint.style.color = 'var(--accent)';
      rules.style.color = '';
      return;
    }
    hint.textContent = n < 16 ? t('合规则 · 再长一点更稳', 'Valid · longer is stronger') : t('很稳', 'Strong');
    hint.style.color = 'var(--green)';
    rules.style.color = '';
  };
  pEl.addEventListener('input', paintHint);

  $('[data-act="login"]').onclick = () => gateLogin();
  $('[data-act="setup"]').onclick = () => gateSetup();

  $('#gForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();
    const username = $('#u').value.trim();
    const displayName = $('#d').value.trim();
    const p = pEl.value;
    const p2 = $('#p2').value;
    if (!/^[A-Za-z0-9_-]{2,32}$/.test(username)) return showError('用户名需为 2–32 位的字母、数字、下划线或连字符');
    const pol = pwPolicy(p);
    if (!pol.ok) return showError(pwPolicyText(pol));
    if (p !== p2) return showError('两次输入的密码不一致');

    const remember = !!$('#rm').checked;
    const restore = busy($('#gBtn'), '正在生成密钥…');
    try {
      await register({ username, displayName, password: p, remember });
      setRemembered(remember);
      localStorage.setItem('inksime.lastUser', username);
      enterApp();
      toast('记录馆已创建');
    } catch (err) {
      showError(err.message || '创建失败');
      restore();
    }
  });
}

/* ---------- login ---------- */
function gateLogin() {
  gateMode = 'login';
  const be = S.backend;
  const last = localStorage.getItem('inksime.lastUser') || '';
  const needToken = !!be && be.mode === 'github' && !be.token;
  gateShell(`
    <h1>欢迎回来</h1>
    <p class="lead">${be ? `正在读取 <span class="mono" style="font-size:11.5px">${esc(be.label)}</span>` : ''}</p>
    <div class="gate-error" id="gErr" hidden></div>
    <form id="gForm" autocomplete="off">
      <label class="field"><span class="lab">用户名</span>
        <input class="input" id="u" value="${esc(last)}" ${last ? '' : 'data-autofocus'} autocomplete="username" spellcheck="false"></label>
      <label class="field"><span class="lab">主密码</span>
        <input class="input" id="p" type="password" ${last ? 'data-autofocus' : ''} autocomplete="current-password"></label>
      ${needToken ? `<label class="field"><span class="lab">GitHub 授权令牌</span>
        <input class="input mono" id="tk" type="password" placeholder="github_pat_…" autocomplete="off" spellcheck="false" style="font-size:12.5px"></label>
        <p class="hint" style="margin:-8px 0 14px">换设备、清除授权或令牌过期后需要重新授权 GitHub（只需再贴一次令牌，不用换主密码，数据不会丢）。</p>` : ''}
      <label style="display:flex;gap:8px;align-items:center;font-size:12px;color:var(--ink-3);margin:4px 0 8px">
        <input type="checkbox" id="rm"> 记住此设备（不推荐公共电脑）
      </label>
      <p class="hint" style="margin:0 0 18px">不勾选时，关闭标签页后授权即失效，下次需要重新输入主密码和令牌。</p>
      <button class="btn block" type="submit" id="gBtn">解锁</button>
    </form>
    <div class="gate-foot">
      <a data-act="register">注册新账号</a>
      <a data-act="setup">切换存储</a>
      <a data-act="guest" href="/guest/">游客模式 · 随便看看</a>
      <a data-act="help">使用说明</a>
      <a class="gate-gh" href="https://github.com/Michael-Jinrong-Luo/INKSiME" target="_blank" rel="noopener me" data-no-i18n>GitHub ↗</a>
    </div>
    <p class="hint" style="margin-top:16px;text-align:center">忘记主密码无法恢复：密钥只由主密码派生，仓库里只有密文。</p>`);

  $('[data-act="register"]').onclick = () => gateRegister();
  $('[data-act="setup"]').onclick = () => gateSetup();

  $('#gForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();
    const username = $('#u').value.trim();
    const password = $('#p').value;
    const remember = !!$('#rm').checked;
    if (!username || !password) return showError('请填写用户名和密码');
    if (needToken) {
      const tk = $('#tk')?.value.trim() || '';
      if (!tk) return showError('请填写 GitHub 授权令牌');
      if (S.backend) S.backend.token = tk;
      setToken(tk, { remember });
    }
    const restore = busy($('#gBtn'), '正在解密…');
    try {
      await login({ username, password, remember });
      if (!needToken) setRemembered(remember);
      localStorage.setItem('inksime.lastUser', username);
      enterApp();
    } catch (err) {
      showError(err.message || '登录失败');
      restore();
    }
  });
}

/* ============================== shell ============================== */
const NAV = [
  { group: '总览', items: [['#/', 'today', '今日'], ['#/calendar', 'calendar', '日历'], ['#/stats', 'chart', '统计'], ['#/graph', 'share', '关系图']] },
  { group: '记录', items: [['#/notes', 'notes', '笔记'], ['#/todos', 'todos', '待办'], ['#/journal', 'journal', '日记'], ['#/capsules', 'capsule', '时间胶囊']] },
  { group: '追踪', items: [['#/habits', 'habits', '打卡'], ['#/ledger', 'ledger', '账目'], ['#/shelf', 'shelf', '收藏'], ['#/health', 'chart', '健康'], ['#/achievements', 'spark', '成就']] },
  { group: '创作', items: [['#/boards', 'board', '剪贴板']] },
  { group: '系统', items: [['#/search', 'search', '搜索'], ['#/settings', 'settings', '设置']] },
];

function renderShell() {
  const acc = S.account || {};
  sideEl.innerHTML = `
    <div class="brand"><b>INKS<span class="bi">ı<span class="idot"></span></span>ME</b><i></i><span class="brand-sub">记录馆</span></div>
    ${NAV.map((g) => `
      <div class="nav-label">${g.group}</div>
      ${g.items.map(([href, ic, label]) => `
        <a class="nav-item" data-nav="${href}" href="${href}">
          ${icon(ic, 17)}<span>${label}</span>
          <span class="count" data-c="${href}"></span>
        </a>`).join('')}`).join('')}
    ${(() => {
      const lists = smartLists();
      if (!lists.length) return '';
      return `<div class="nav-label">智能清单</div>
        ${lists.slice(0, 6).map((l) => `<a class="nav-item smart" data-smart="${esc(l.q)}" href="#/search" title="${esc(l.q)}">
          ${icon('filter', 15)}<span>${esc(l.name)}</span>
        </a>`).join('')}`;
    })()}
    <div class="side-foot">
      <div class="user-chip" id="userChip">
        <div class="avatar">${isDataImage(S.vault?.profile?.avatar)
          ? `<img src="${S.vault.profile.avatar}" alt="">`
          : esc(initial(trName(acc.displayName) || acc.username))}</div>
        <div class="uc-main">
          <b>${esc(acc.displayName || acc.username || '')}</b>
          <small>@${esc(acc.username || '')}</small>
        </div>
        <button class="btn quiet icon" id="lockBtn" title="锁定">${icon('lock', 15)}</button>
      </div>
    </div>`;

  topEl.innerHTML = `
    <button class="btn quiet icon only-mobile" id="navBtn" aria-label="菜单">${icon('menu', 18)}</button>
    <div class="crumb" id="crumb"></div>
    <div class="top-actions">
      <button class="search-btn" id="paletteBtn" aria-label="搜索">${icon('search', 14)}<span>搜索</span><span class="kbd" style="margin-left:2px">⌘K</span></button>
      <div id="npSlot" class="np-slot"></div>
      <div id="syncSlot"></div>
      <button class="btn quiet icon" id="quietBtn" title="One Moment：随手记一句（Alt+Q）" aria-label="One Moment">${icon('spark', 17)}</button>
      <button class="btn quiet icon" id="themeBtn" aria-label="切换主题">${icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', 17)}</button>
    </div>`;

  $('#quietBtn').onclick = () => openQuiet();
  $('#themeBtn').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  $('#paletteBtn').onclick = openPalette;
  $('#lockBtn').onclick = () => relock(false);
  $('#userChip').onclick = (e) => { if (!e.target.closest('#lockBtn')) go('#/settings'); };
  $('#navBtn').onclick = () => toggleSidebar();
  sideEl.querySelectorAll('.nav-item').forEach((a) => a.addEventListener('click', () => toggleSidebar(false)));
  sideEl.querySelectorAll('[data-smart]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    try { sessionStorage.setItem('inksime.search.q', a.dataset.smart); } catch { /* ignore */ }
    toggleSidebar(false);
    if (location.hash === '#/search') paint({ scroll: true });
    else go('#/search');
  }));

  updateSync();
  syncGuestBar();
  const bar = $('#topbar');
  if (bar) bar.classList.toggle('scrolled', window.scrollY > 6);
}

function toggleSidebar(force) {
  const open = typeof force === 'boolean' ? force : !sideEl.classList.contains('open');
  sideEl.classList.toggle('open', open);
  let scrim = $('.scrim');
  if (open) {
    if (!scrim) {
      scrim = document.createElement('div');
      scrim.className = 'scrim';
      scrim.addEventListener('click', () => toggleSidebar(false));
      // must live inside .app: .app establishes its own stacking context,
      // so a body-level scrim would paint over the sidebar itself.
      appEl.appendChild(scrim);
    }
  } else if (scrim) {
    scrim.remove();
  }
  document.body.style.overflow = open ? 'hidden' : '';
}

function refreshUser() {
  const box = $('#userChip .avatar');
  if (!box) return;
  const acc = S.account || {};
  box.innerHTML = isDataImage(S.vault?.profile?.avatar)
    ? `<img src="${S.vault.profile.avatar}" alt="">`
    : esc(initial(trName(acc.displayName) || acc.username));
}

function updateNav(hash) {
  sideEl.querySelectorAll('[data-nav]').forEach((a) => {
    if (a.dataset.nav === hash) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const marks = {
    '#/notes': visibleNotes().length,
    '#/todos': openTodos().length,
    '#/habits': todayHabitRate().total,
    '#/capsules': list('notes').filter((n) => isSealed(n)).length,
  };
  sideEl.querySelectorAll('[data-c]').forEach((s) => {
    const n = marks[s.dataset.c];
    s.textContent = n ? n : '';
  });
}

function syncGuestBar() {
  const bar = $('#guestBar');
  if (!bar) return;
  bar.hidden = !S.guest;
  appEl.classList.toggle('guest', !!S.guest);
  if (!S.guest) { bar.innerHTML = ''; return; }
  const narrow = window.innerWidth < 620;
  bar.innerHTML =
    '<span class="gb-dot"></span>' +
    (narrow
      ? '<span class="gb-text">游客 · 刷新即清空</span><button class="gb-cta" id="gbExit">创建记录馆 →</button>'
      : '<span class="gb-text">游客模式 · <b>不会保存任何东西</b>，刷新即清空</span><button class="gb-cta" id="gbExit">创建我自己的记录馆 →</button>');
  bar.querySelector('#gbExit').onclick = () => exitGuest();
}

function updateSync() {
  const slot = $('#syncSlot');
  if (!slot) return;
  if (S.guest) {
    slot.innerHTML = '<div class="sync-pill" data-state="idle" title="游客模式不会写入任何存储"><span class="dot"></span><span>游客</span></div>';
    return;
  }
  let state = 'idle', text = '已同步', title = S.lastSyncAt ? '上次同步 ' + new Date(S.lastSyncAt).toLocaleString('zh-CN') : '';
  if (S.syncing) { state = 'syncing'; text = '同步中'; }
  else if (S.error) { state = 'error'; text = '未同步'; title = S.error; }
  else if (S.dirty) { state = 'dirty'; text = '待保存'; }
  else if (S.backend?.mode === 'local') { state = 'idle'; text = '本机'; }
  slot.innerHTML = `<div class="sync-pill" data-state="${state}" title="${esc(title)}"><span class="dot"></span><span>${text}</span></div>`;
  slot.querySelector('.sync-pill').onclick = () => { if (!S.syncing) sync({ force: true }); };
}

/* ============================== 锁定 ============================== */
async function relock(forget) {
  if (S.guest) { exitGuest(); return; }
  clearTimeout(idleTimer);
  setGuestFlag(false);
  if (forget) {
    clearToken();
    if (S.backend && 'token' in S.backend) S.backend.token = '';
  }
  await lock({ forget });
  closeSheet(true);
  renderShellOnce = false;
  showGate('login');
  announceExtState();
}

/* ============================== 自动锁定 ============================== */
let idleTimer = null;

function resetIdle() {
  clearTimeout(idleTimer);
  if (!S.ready || S.guest) return;
  const mins = Number(S.vault?.settings?.autoLock || 0);
  if (!mins) return;
  idleTimer = setTimeout(() => {
    if (!S.ready || S.guest) return;
    toast('闲置 ' + mins + ' 分钟，已自动锁定', 'ok', 3200);
    relock(false);
  }, mins * 60000);
}

['pointerdown', 'keydown', 'wheel'].forEach((ev) => {
  window.addEventListener(ev, () => resetIdle(), { passive: true });
});

/* ============================== router ============================== */
function currentRoute() {
  const h = location.hash || '#/';
  const m = /^#\/board\/(.+)$/.exec(h);
  if (m) return { key: '#/boards', boardId: decodeURIComponent(m[1]) };
  const y = /^#\/year\/(\d{4})$/.exec(h);
  if (y) return { key: '#/year', boardId: null, year: Number(y[1]) };
  const w = /^#\/week\/(\d{4}-\d{2}-\d{2})$/.exec(h);
  if (w) return { key: '#/week', boardId: null, week: w[1] };
  const g = /^#\/graph\/(note|todo|journal|ledger|shelf)\/(.+)$/.exec(h);
  if (g) return { key: '#/graph', boardId: null, graphKind: g[1], graphId: decodeURIComponent(g[2]) };
  return { key: VIEWS[h] ? h : '#/', boardId: null };
}

function go(hash) {
  if (sideEl.classList.contains('open')) toggleSidebar(false);
  if (location.hash === hash) paint({ scroll: true, animate: true });
  else location.hash = hash;
}

let enterTimer = null;

function paint({ scroll = false, animate = false } = {}) {
  if (!S.ready) return;
  setMomentInsertHandler(null);
  const route = currentRoute();
  const h = route.key;
  ctx.boardId = route.boardId;
  ctx.year = route.year || null;
  ctx.week = route.week || null;
  ctx.graphKind = route.graphKind || null;
  ctx.graphId = route.graphId || null;
  viewEl.classList.toggle('full', !!route.boardId);
  const v = VIEWS[h];
  let out;
  try {
    out = v.render(ctx);
  } catch (e) {
    console.error(e);
    viewEl.innerHTML = `<div class="empty"><div class="q">这个页面出了点问题</div><div class="hint">${esc(e.message)}</div></div>`;
    return;
  }
  viewEl.innerHTML = out.html;
  try { out.bind?.(viewEl, ctx); } catch (e) { console.error('[bind]', e); }
  if (animate) {
    // 重启动画：先移除类、强制一次回流，再加回去
    viewEl.classList.remove('enter');
    void viewEl.offsetWidth;
    viewEl.classList.add('enter');
    clearTimeout(enterTimer);
    enterTimer = setTimeout(() => viewEl.classList.remove('enter'), 720);
  }

  updateNav(h);
  const crumb = $('#crumb');
  if (crumb) crumb.innerHTML = `INKS<span class="bi">ı<span class="idot"></span></span>ME <i>/</i> ${esc(v.title)}`;
  document.title = `${v.title} · INKSiME`;
  updateSync();
  syncGuestBar();
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

const ctx = {
  go,
  rerender: () => paint(),
  refreshShell: () => { renderShell(); updateSync(); updateNav(currentRoute()); },
  relock: (forget) => relock(forget),
  lockAndClearToken: async () => { clearToken(); if (S.backend && 'token' in S.backend) S.backend.token = ''; await lock({ forget: true }); closeSheet(true); renderShellOnce = false; showGate('login'); announceExtState(); },
  exitGuest,
  isGuest: () => !!S.guest,
  resetBackend: () => { clearConfig(); location.hash = ''; location.reload(); },
  setTheme,
  setIcon: (kind) => applyAppIcon(kind),
  openShortcuts,
  looks: LOOKS,
  readLook,
  setLook: (patch) => {
    const next = { ...readLook(), ...patch };
    localStorage.setItem('inksime.look', JSON.stringify(next));
    applyLook();
  },
  openHelp,
  resetIdle,
  goJournal: (date) => { if (date) setJournalDate(date); go('#/journal'); },
  search: (q) => { setSearchQuery(q); go('#/search'); },
  closePalette: () => closePalette(),
  closeSheet: () => closeSheet(true),
  setLang: (l) => { setLang(l); renderShell(); paint(); translateDom(document.body); },
  startTutorial: (id) => startTutorial(id, ctx),
  openTutorialPicker: () => openTutorialPicker(ctx),
  openNote: (id, opts) => openNoteById(id, ctx, opts),
  openShelf: (id) => {
    try { sessionStorage.setItem('inksime.openShelf', id); } catch { /* ignore */ }
    go('#/shelf');
  },
  openSticker: (boardId, stickerId) => {
    focusStickerOnBoard(stickerId);
    go('#/board/' + boardId);
  },
};

/* ============================== 帮助：快捷键 / 首次引导 ============================== */

const SHORTCUTS = [
  { g: '通用', rows: [
    ['⌘K / Ctrl K', '命令面板：全库搜索与跳转'],
    ['Alt + Q', '安静模式：随手记一句，不离开当前页'],
    ['⌘↵ / Ctrl ↵', '面板里保存'],
    ['Esc', '关闭面板 / 收起侧栏'],
    ['?', '这张表'],
  ] },
  { g: '写作', rows: [
    ['⌘F', '笔记内查找替换'],
    ['⌘S', '保存当前编辑'],
    ['[[', '输入双链，自动补全标题'],
    ['@', '插入一条记录引用'],
  ] },
  { g: '剪贴板', rows: [
    ['⌘Z / ⇧⌘Z', '撤销 / 重做'],
    ['⌘A', '全选贴纸'],
    ['⌘F', '板内搜索'],
    ['B / E', '画笔 / 橡皮'],
    ['⌘ + / ⌘ −', '缩放'],
  ] },
  { g: '关系图', rows: [
    ['方向键', '在邻居之间移动焦点'],
    ['↵', '把选中的纸换到中心'],
    ['⌫', '回到上一个中心'],
    ['Esc', '依次取消路径 / 选中 / 返回'],
    ['滚轮', '悬停在卡片堆上：翻卡'],
    ['← →', '牌堆聚焦时翻卡'],
  ] },
];

function openShortcuts() {
  openSheet({
    title: '快捷键',
    sub: '按 ? 随时打开',
    wide: true,
    body: `<div class="kbd-grid">
      ${SHORTCUTS.map((g) => `<section class="kbd-group">
        <h4>${esc(g.g)}</h4>
        ${g.rows.map(([k, d]) => `<div class="kbd-row"><span class="kbd">${esc(k)}</span><span class="kbd-d">${esc(d)}</span></div>`).join('')}
      </section>`).join('')}
    </div>`,
    footer: `<span class="hint" style="margin-right:auto">在输入框里按 ? 会正常打出问号，不会弹这张表</span><span class="hint"><span class="kbd">Esc</span> 关闭</span>`,
  });
}

/* ============================== palette ============================== */
let pItems = [];
let pIdx = 0;

function collect(q) {
  const s = q.trim().toLowerCase();
  const hit = (x) => String(x || '').toLowerCase().includes(s);
  const out = [];

  const nav = [
    ['#/', 'today', '今日'], ['#/notes', 'notes', '笔记'], ['#/todos', 'todos', '待办'],
    ['#/journal', 'journal', '日记'], ['#/capsules', 'capsule', '时间胶囊'],
    ['#/habits', 'habits', '打卡'], ['#/ledger', 'ledger', '账目'], ['#/shelf', 'shelf', '收藏'], ['#/health', 'chart', '健康'], ['#/achievements', 'spark', '成就'],
    ['#/calendar', 'calendar', '日历'], ['#/stats', 'chart', '统计'], ['#/graph', 'share', '关系图'], ['#/boards', 'board', '剪贴板'],
    ['#/settings', 'settings', '设置'],
  ];
  const actions = [
    ['封一封时间胶囊', 'capsule', () => go('#/capsules')],
    ['记一笔账', 'ledger', () => go('#/ledger')],
    ['写今天的日记', 'journal', () => go('#/journal')],
    ['新建笔记', 'notes', () => go('#/notes')],
    ['看这一周', 'chart', () => go('#/week')],
    ['打开关系图', 'share', () => go('#/graph')],
  ];
  const dayWord = { '今天': 0, '昨天': -1, '前天': -2, '明天': 1 };
  const dayWordHit = dayWord[s] !== undefined ? dayWord[s] : null;
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : (/^\d{2}-\d{2}$/.test(s) ? `${new Date().getFullYear()}-${s}` : '');
  if (dayWordHit !== null || iso) {
    const date = iso || addDays(todayISO(), dayWordHit);
    out.push({ kind: '日记', title: iso ? `${iso} 的日记` : `${s}的日记`, sub: '跳到那一天', run: () => { ctx.goJournal(date); } });
  }
  if (s.startsWith('#')) {
    const tag = s.slice(1).trim();
    if (tag) {
      out.push({ kind: '标签', title: `#${tag}`, sub: '在搜索里看这一标签', run: () => ctx.search(`标签:${tag}`) });
    }
  }
  if (!s) {
    nav.slice(0, 6).forEach(([h, , label]) => out.push({ kind: '前往', title: label, sub: '', run: () => go(h) }));
    actions.slice(0, 2).forEach(([label, , run]) => out.push({ kind: '动作', title: label, sub: '', run }));
    return out.slice(0, 8);
  }

  visibleNotes().forEach((n) => {
    if (hit(n.title) || hit(n.body)) out.push({ kind: '笔记', title: n.title || '无标题', sub: fmtShort(n.updatedAt), run: () => { go('#/notes'); setTimeout(() => document.querySelector(`[data-note="${n.id}"]`)?.click(), 60); } });
  });
  list('todos').forEach((t) => {
    if (hit(t.title)) out.push({ kind: '待办', title: t.title, sub: t.status === 'done' ? '已完成' : '未完成', run: () => go('#/todos') });
  });
  list('journal').forEach((j) => {
    if (hit(j.body)) out.push({ kind: '日记', title: j.body.slice(0, 40), sub: j.date.slice(5), run: () => go('#/journal') });
  });
  list('shelf').forEach((x) => {
    if (hit(x.title) || hit(x.creator)) out.push({ kind: '收藏', title: x.title, sub: x.creator || '', run: () => go('#/shelf') });
  });
  list('ledger').forEach((e) => {
    if (hit(e.note) || hit(e.category)) out.push({ kind: '账目', title: `${e.category} ¥${e.amount}`, sub: e.date.slice(5), run: () => go('#/ledger') });
  });
  list('habits').forEach((h) => {
    if (hit(h.name)) out.push({ kind: '习惯', title: h.name, sub: '', run: () => go('#/habits') });
  });
  nav.forEach(([h, , label]) => { if (hit(label)) out.push({ kind: '前往', title: label, sub: '', run: () => go(h) }); });
  actions.forEach(([label, , run]) => { if (hit(label)) out.push({ kind: '动作', title: label, sub: '', run }); });
  return out.slice(0, 40);
}

function fmtShort(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function openPalette() {
  paletteEl.hidden = false;
  paletteEl.innerHTML = `
    <div class="palette-box">
      <input class="palette-input" id="pIn" placeholder="搜索或跳转…" autocomplete="off" spellcheck="false">
      <div class="palette-results" id="pRes"></div>
      <div class="palette-foot">
        <span><span class="kbd">↑↓</span> 选择</span>
        <span><span class="kbd">↵</span> 打开</span>
        <span><span class="kbd">esc</span> 关闭</span>
      </div>
    </div>`;
  const input = $('#pIn');
  input.focus();
  const render = () => {
    pItems = collect(input.value);
    pIdx = 0;
    const res = $('#pRes');
    if (!pItems.length) { res.innerHTML = `<div class="empty"><div class="q">没有找到</div></div>`; return; }
    res.innerHTML = pItems.map((it, i) => `
      <div class="pr ${i === pIdx ? 'on' : ''}" data-i="${i}">
        <span class="pr-kind">${it.kind}</span>
        <span class="pr-title">${esc(it.title)}</span>
        <span class="pr-sub">${esc(it.sub || '')}</span>
      </div>`).join('');
    res.querySelectorAll('.pr').forEach((el) => {
      el.onclick = () => { closePalette(); pItems[Number(el.dataset.i)]?.run(); };
      el.onmouseenter = () => { pIdx = Number(el.dataset.i); };
    });
  };
  render();
  input.addEventListener('input', debounce(render, 90));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!pItems.length) return;
      pIdx = (pIdx + (e.key === 'ArrowDown' ? 1 : -1) + pItems.length) % pItems.length;
      $('#pRes').querySelectorAll('.pr').forEach((el) => el.classList.toggle('on', Number(el.dataset.i) === pIdx));
      $('#pRes').querySelector('.pr.on')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const it = pItems[pIdx];
      closePalette();
      it?.run();
    } else if (e.key === 'Escape') {
      closePalette();
    }
  });
  paletteEl.addEventListener('click', (e) => { if (e.target === paletteEl) closePalette(); });
}

function closePalette() {
  paletteEl.hidden = true;
  paletteEl.innerHTML = '';
}


/* ============================== due reminders ============================== */
function maybeNotify() {
  try {
    if (!S.ready || S.guest) return;
    if (localStorage.getItem('inksime.remind') !== 'on') return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const seen = 'inksime.remind.' + todayISO();
    if (localStorage.getItem(seen)) return;
    const due = list('todos').filter((t) => t.status !== 'done' && t.due && t.due <= todayISO());
    if (!due.length) return;
    localStorage.setItem(seen, '1');
    const overdue = due.filter((t) => t.due < todayISO()).length;
    new Notification('INKSiME', {
      body: `${due.length} 件待办到期${overdue ? `，其中 ${overdue} 件已逾期` : ''}`,
      tag: 'inksime-due',
    });
  } catch (e) { /* notifications are a nicety, never a crash */ }
}

function anniversaryHits() {
  const today = todayISO();
  const mmdd = today.slice(5);
  const year = Number(today.slice(0, 4));
  const out = [];
  for (const years of [1, 3, 5]) {
    const date = `${year - years}-${mmdd}`;
    const j = list('journal').find((x) => x.date === date && String(x.body || '').trim());
    if (j) out.push({ years, date, text: stripMd(j.body).replace(/\s+/g, ' ').trim().slice(0, 46) });
  }
  return out;
}

function maybeAnniversary() {
  try {
    if (!S.ready || S.guest) return;
    if (localStorage.getItem('inksime.anniv') !== 'on') return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const seen = 'inksime.anniv.' + todayISO();
    if (localStorage.getItem(seen)) return;
    const hits = anniversaryHits();
    if (!hits.length) return;
    localStorage.setItem(seen, '1');
    const n = new Notification('那年今日', {
      body: hits.map((x) => `${x.years} 年前的今天：${x.text}`).join('\n'),
      tag: 'inksime-anniversary',
    });
    n.onclick = () => { window.focus(); go('#/journal'); };
  } catch (e) { /* 通知只是加一点暖意，不该拖垮启动 */ }
}

/* ============================== help ============================== */
function openHelp() {
  const guestBtn = !S.ready
    ? '<a class="btn sm" id="helpGuest" href="/guest/" style="margin-left:auto">游客模式试试 →</a>'
    : '<button class="btn sm" id="helpClose" style="margin-left:auto">知道了</button>';

  openSheet({
    title: '使用说明',
    sub: '三分钟看完',
    body: `
      <section class="help-sec">
        <h4>这是什么</h4>
        <p>一个私人记录馆。笔记、待办、日记、打卡、账目、收藏、剪贴板七个模块，外加日历与统计两张总览，共用一套加密存储；没有服务器，这个网页本身就是全部程序。</p>
      </section>

      <section class="help-sec">
        <h4>数据存在哪</h4>
        <p>在你自己的 GitHub <b>私有仓库</b>里——但存的是密文。主密码经 PBKDF2-HMAC-SHA256（60 万次）派生出 AES-256 密钥；每条记录各自用随机 nonce 独立加密，并用 AAD 绑定版本、用户、记录 ID 与更新时间，防止密文被替换或重放；密钥不上传，所以别人拿到仓库也读不出内容。</p>
        <p class="hint" style="margin-top:8px">代价是：<b>忘记主密码，数据就再也打不开了</b>——没有任何找回渠道，请务必记在可靠的地方。主密码至少 12 位，并包含大小写字母、数字与特殊字符。</p>
      </section>

      <section class="help-sec">
        <h4>第一次用的三步</h4>
        <ol>
          <li>建一个私有仓库当保险箱（勾选 Add a README）</li>
          <li>生成细粒度令牌，只授权这个仓库，权限选 Contents: Read and write</li>
          <li>把仓库名与令牌填进来，设置用户名和主密码</li>
        </ol>
        <p class="hint" style="margin-top:8px">换设备时，输入同样的用户名 + 主密码，并重新授权 GitHub（重新粘贴一次细粒度令牌）。重新授权只是再拿一次 GitHub 权限，不需要换主密码，也不会丢笔记。</p>
        <p class="hint" style="margin-top:6px">令牌默认只保存在当前标签页，关闭即失效；公共电脑不要勾选「记住此设备」。</p>
      </section>

      <section class="help-sec">
        <h4>七个模块 + 两张总览</h4>
        <div class="help-list">
          <b>笔记</b><span>卡片式，支持 Markdown、标签、时间地点与 [[双链]]</span>
          <b>待办</b><span>按逾期 / 今天 / 接下来分组，可设优先级与「每天/每周/每月」重复</span>
          <b>日记</b><span>一天一页，配月历、心情与一句提问</span>
          <b>打卡</b><span>每个习惯一张月度日历，可以补记过去的日子</span>
          <b>账目</b><span>收支、分类占比、六个月趋势</span>
          <b>收藏</b><span>书 / 影 / 音 / 链接 / 摘录</span>
          <b>剪贴板</b><span>无限画布；贴纸可拖动旋转缩放、可拉线相连，清单能勾选划行</span>
          <b>日历</b><span>把日记、待办、账目、打卡、笔记的时间汇到一张月历</span>
          <b>统计</b><span>一年热力图、连续天数、每月记录与常用标签</span>
        </div>
      </section>

      <section class="help-sec">
        <h4>快捷键</h4>
        <div class="help-list">
          <b>⌘K / Ctrl+K</b><span>全局搜索与跳转</span>
          <b>⌘↵ / Ctrl+↵</b><span>保存并关闭编辑面板</span>
          <b>Esc</b><span>关闭面板</span>
        </div>
      </section>

      <section class="help-sec">
        <h4>只是想看看？</h4>
        <p>游客模式会载入一份示例数据，所有功能都能点，但<b>不会保存任何东西</b>，刷新就回到起点。</p>
      </section>

      <section class="help-sec">
        <h4>源码与作者</h4>
        <p>作者：<a href="https://github.com/Michael-Jinrong-Luo" target="_blank" rel="noopener me">Michael J. Luo</a></p>
        <p>源码：<a href="https://github.com/Michael-Jinrong-Luo/INKSiME" target="_blank" rel="noopener me">GitHub / INKSiME</a> · 浏览器扩展：<a href="https://github.com/Michael-Jinrong-Luo/INKSiME-Plugins" target="_blank" rel="noopener me">INKSiME-Plugins</a></p>
      </section>`,
    footer: `<span class="hint">之后可以在设置里再看</span>${guestBtn}`,
    onMount(sheet) {
      sheet.querySelector('#helpGuest')?.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
        e.preventDefault();
        closeSheet(true);
        enterGuest();
      });
      sheet.querySelector('#helpClose')?.addEventListener('click', () => closeSheet(true));
    },
  });
}

/* ============================== boot / lifecycle ============================== */
let renderShellOnce = false;

function syncSound() {
  const cfg = (S.vault && S.vault.settings) || {};
  SND.configure({
    on: cfg.sound !== false,
    vol: typeof cfg.soundVol === 'number' ? cfg.soundVol : 0.75,
    touch: cfg.soundTouch || 'std',
    write: cfg.soundWrite === true,
  });
}

function enterApp() {
  markBooted();
  // 离线：装到桌面 / 断网也能开。file:// 下没有 service worker，跳过
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register(ASSET_BASE + 'sw.js', { updateViaCache: 'none' })
      .then((reg) => { reg.update().catch(() => {}); })   // 每次开页都问一次：有新版本就装上
      .catch(() => { /* 离线不是必须的 */ });
  }
  // 只有云端设置里明确写过才覆盖：没选过就沿用本机那一枚，别把游客的选择顶掉
  const savedIcon = S.vault && S.vault.settings && S.vault.settings.icon;
  if (savedIcon === 'male' || savedIcon === 'female') applyAppIcon(savedIcon);
  syncSound();
  maybeStartTutorial(ctx, { delay: 1700 });
  setTimeout(maybeNotify, 1500);
  setTimeout(maybeAnniversary, 2600);
  setTimeout(checkAchievements, 1200);
  resetIdle();
  gateEl.hidden = true;
  gateEl.innerHTML = '';
  appEl.hidden = false;
  if (!renderShellOnce) { renderShell(); renderShellOnce = true; initPlayer($('#npSlot'), ctx); initI18n(); }
  paint({ scroll: true, animate: true });
  initPreview(ctx);
  initMoment(ctx);
  initExtBridge(ctx);
  initFluidSegs();
}

async function boot() {
  initTheme();

  if (!window.crypto?.subtle) {
    bootFail('这个浏览器没有提供 Web Crypto，无法加密。请通过 https 或 localhost 打开。');
    return;
  }

  // 一条加密分享链接：只解这一块板子，不经过登录，也不碰你自己的记录
  const lk = lookToken();
  if (lk) {
    markBooted();
    openLook(lk);
    return;
  }

  // /guest/ 是唯一不带 # 的页面路由：直接进入游客演示（可被搜索引擎单独收录）
  if (onGuestPath()) {
    enterGuest({ restored: false });
    return;
  }

  const cfg = loadConfig();
  if (!cfg) {
    if (guestFlag()) { enterGuest({ restored: true }); return; }
    gateSetup();
    return;
  }

  try {
    const be = makeBackend(cfg);
    attachBackend(be, cfgId(cfg));
  } catch (e) {
    clearConfig();
    gateSetup();
    return;
  }

  // Both of these can hang on a hostile network or a blocked IndexedDB,
  // and a frozen splash screen is the worst possible failure mode.
  const sess = await withTimeout(idbGet('session'), 2500, null);
  if (sess && sess.backendId === S.backendId) {
    const ok = await withTimeout(resume(sess), 9000, 'timeout');
    if (ok === true) { enterApp(); return; }
    if (ok === 'timeout') toast('读取云端超时，请重新登录', 'err', 4000);
  }
  // 没有可恢复的会话，但上一次在游客模式：直接回去，别让人重新登录
  if (guestFlag()) { enterGuest({ restored: true }); return; }
  gateLogin();
}

/* global listeners */
window.addEventListener('hashchange', () => paint({ scroll: true, animate: true }));

window.addEventListener('scroll', () => {
  const t = $('#topbar');
  if (t) t.classList.toggle('scrolled', window.scrollY > 6);
}, { passive: true });

document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('[data-example]');
  if (!b || !S.ready) return;
  e.preventDefault();
  try {
    seedExample(b.dataset.example);
    toast('已填入一条示例，随时可以删');
    paint();
  } catch (err) {
    toast('示例没填进去', 'err');
  }
});

document.addEventListener('keydown', (e) => {
  const quiet = $('#quiet');
  if (quiet && !quiet.hidden) {
    if (e.key === 'Escape') { e.preventDefault(); closeQuiet(false); return; }
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); closeQuiet(true); return; }
  }
  if (e.key === '?' && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (S.ready) { e.preventDefault(); openShortcuts(); }
    return;
  }
  if (e.altKey && (e.key === 'q' || e.key === 'Q')) {
    e.preventDefault();
    if (S.ready) openQuiet();
    return;
  }
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); S.ready ? openPalette() : null; return; }
  if (e.key === 'Escape') {
    if (!paletteEl.hidden) { closePalette(); return; }
    if (sheetOpen()) { closeSheet(); return; }
    if (sideEl.classList.contains('open')) toggleSidebar(false);
  }
  if (mod && e.key === 'Enter' && sheetOpen()) {
    const btn = document.querySelector('.sheet-foot .btn:not(.quiet)');
    btn?.click();
  }
});

subscribe((evt) => {
  if (!S.ready) return;
  if (evt === 'sync' || evt === 'dirty' || evt === 'merged') updateSync();
  if (evt === 'dirty') setTimeout(checkAchievements, 900);
  if (evt === 'restore') { toast('已经回到那一版，正在重新加载'); setTimeout(() => location.reload(), 700); }
  if (evt === 'dirty') syncSound();
  if (evt === 'locked') { /* handled by caller */ }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && S.dirty && !S.guest) sync({ force: true });
});

document.addEventListener('input', (e) => {
  if (e.target && e.target.id === 'qInput') {
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, window.innerHeight * 0.6) + 'px';
  }
});

/* ---------- 多模态书写：先判断"在哪里写"，再决定用什么声音 ---------- */
const SILENT_INPUTS = new Set(['range', 'checkbox', 'radio', 'file', 'color', 'button', 'submit', 'reset']);

function soundProfile(el) {
  if (!el || !el.tagName) return null;
  const typing = el.tagName === 'TEXTAREA' || el.isContentEditable ||
    (el.tagName === 'INPUT' && !SILENT_INPUTS.has(String(el.type || 'text').toLowerCase()));
  if (!typing) return null;
  const forced = el.dataset && el.dataset.snd;
  if (forced === 'off') return null;
  if (forced) return forced;

  const stk = el.closest && el.closest('.stk');
  if (stk) return stk.classList.contains('is-todo') ? 'todo' : 'sticker';
  if (el.id === 'jBody') return 'journal';
  if (el.id === 'nBody') return 'note';
  if (el.closest && el.closest('.lg-form, .lg-row, .ledger')) return 'ledger';
  if (el.closest && el.closest('#palette, .palette-box')) return 'search';
  if (el.id === 'qInput') return 'journal';     // 安静模式也是写字，用厚纸的声音
  return 'note';
}

document.addEventListener('input', (e) => {
  if (e.isComposing) return;                   // 中文输入法组字期间保持安静
  const p = soundProfile(e.target);
  if (!p) return;
  const t = e.inputType || '';
  if (t === 'insertLineBreak' || t === 'insertParagraph') SND.key(p, 'enter');
  else if (t.startsWith('delete')) SND.key(p, 'erase');
  else if (t === 'insertFromPaste' || t === 'insertFromDrop') SND.key(p, 'paste');
  else SND.key(p, 'type');
}, true);

// AudioContext 必须在用户手势里启动，这里各挂一次就够了
document.addEventListener('pointerdown', () => SND.unlock(), { capture: true, once: true });
document.addEventListener('keydown', () => SND.unlock(), { capture: true, once: true });

window.addEventListener('resize', () => {
  if (window.innerWidth > 980 && sideEl.classList.contains('open')) toggleSidebar(false);
  // 横竖屏切换时，游客条换回/换短的那一句
  if (S.guest) syncGuestBar();
});

window.addEventListener('beforeunload', (e) => {
  if (S.dirty && S.ready && !S.guest) { e.preventDefault(); e.returnValue = ''; }
});

initI18n();
initFluidSegs();   // gate 上的语言切换也用同一套会滑的墨块：必须在登录门出现之前就开着
boot().catch((e) => {
  bootFail('启动时出错：' + (e && e.message ? e.message : e));
});
