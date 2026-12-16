// ext.js — 浏览器扩展桥（「INSiME Plugins」的页面端）
//
// 只在本页 window 上收发 postMessage，由扩展注入的 content script 转给扩展后台；
// 不联网、不读 cookie、不碰密钥。数据仍走 INKSiME 自己的 store / localStorage。
//
// 协议：
//   content → page   { source:'inksime-ext-req', id, cmd, payload }
//   page → content   { source:'inksime-ext-res', id, ok, data, error }
//   page → content   { source:'inksime-ext', type:'state', data:{ app, ready, guest, lang, moments } }
//
// 开放窗口：registerExtCommand(name, handler) 注册新命令；扩展里加一个菜单动作即可调用。
// 内置：ping / moment.state / moment.add / note.create / todo.create
// 新 kind 的小窗阅读器走 preview.js 的 registerInstantKind（下面注册了 web / text）。

import { S, put, makeRecord } from './store.js';
import { addMoment, reloadMoments, momentItems, momentCount } from './moment.js';
import { webRef, decodeWebRef, textRef, decodeTextRef, webHost } from './mentions.js';
import { registerInstantKind } from './preview.js';
import { esc } from './utils.js';
import { toast } from './ui.js';
import { getLang, t } from './i18n.js';

let extCtx = null;
let extInited = false;
const EXT_CMDS = new Map();

/* ============================== 开放窗口：命令注册 ============================== */
export function registerExtCommand(name, handler) {
  if (name && typeof handler === 'function') EXT_CMDS.set(String(name), handler);
}
export const extCommands = () => [...EXT_CMDS.keys()];

/* ============================== 工具 ============================== */
const cleanText = (v, max = 1200) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, max);

function needReady() {
  if (!S.ready || !S.vault) throw new Error('locked');
}

function extState() {
  return {
    app: 'inksime',
    ready: !!(S.ready && S.vault),
    guest: !!S.guest,
    lang: getLang(),
    moments: momentCount(),
  };
}

/** 告诉扩展：此刻条数 / 语言 / 是否已解锁 变了。 */
export function announceExtState() {
  try { window.postMessage({ source: 'inksime-ext', type: 'state', data: extState() }, '*'); } catch { /* ignore */ }
}

/* ============================== 小窗阅读器：网页 / 纯文字 ============================== */
// 从网页引用进来的 chip，点开是一扇 Instant Window：能看来源、能跳回原网页。
registerInstantKind('web', {
  label: '网页',
  load(id) {
    const w = decodeWebRef(id);
    if (!w) return null;
    return {
      kind: 'web', id,
      title: w.title || webHost(w.url) || '网页',
      meta: [w.url],
      html: `<div class="md iw-md"><p style="word-break:break-all">${esc(w.url)}</p></div>`,
    };
  },
  open(id) {
    const w = decodeWebRef(id);
    if (w && /^(https?|file):/i.test(w.url)) window.open(w.url, '_blank', 'noopener');
  },
});

registerInstantKind('text', {
  label: '文字',
  load(id) {
    const s = decodeTextRef(id);
    return {
      kind: 'text', id,
      title: s ? s.slice(0, 30) : '文字',
      meta: [],
      quote: s.slice(0, 180),
      html: `<div class="md iw-md"><p>${esc(s).replace(/\n/g, '<br>')}</p></div>`,
    };
  },
  open(id) {
    const s = decodeTextRef(id);
    if (!s) return;
    navigator.clipboard?.writeText(s).then(() => toast(t('已复制', 'Copied'), 'ok')).catch(() => {});
  },
});

/* ============================== 内置命令 ============================== */
registerExtCommand('ping', () => extState());

registerExtCommand('moment.state', () => ({
  ...extState(),
  items: momentItems().slice(0, 12).map((it) => ({
    id: it.id, kind: it.kind, display: it.display,
    title: it.source?.title || '', url: it.url || '', at: it.at, pinned: !!it.pinned,
  })),
}));

registerExtCommand('moment.add', (p = {}) => {
  needReady();
  const text = cleanText(p.text);
  if (!text) throw new Error('empty');
  const url = String(p.url || '').trim();
  const pageTitle = cleanText(p.title, 140) || webHost(url) || '';
  const withUrl = p.includeUrl !== false && !!url;
  reloadMoments();                       // 另一个标签页可能刚改过此刻，先对齐再写
  let item = null;
  if (withUrl) {
    const ref = webRef(url, pageTitle);
    item = addMoment({
      kind: 'web', ref, text, display: text.slice(0, 80),
      source: { kind: 'web', ref, title: pageTitle || webHost(url) || '网页', url },
      url,
    });
  } else {
    const ref = textRef(text);
    item = addMoment({
      kind: 'text', ref, text, display: text.slice(0, 80),
      source: { kind: 'text', ref, title: t('网页摘录', 'Web clip') },
    });
  }
  if (!item) throw new Error('add failed');
  announceExtState();
  return { id: item.id, kind: item.kind, moments: momentCount() };
});

registerExtCommand('note.create', (p = {}) => {
  needReady();
  const text = cleanText(p.text, 4000);
  if (!text) throw new Error('empty');
  const url = String(p.url || '').trim();
  const sourceTitle = cleanText(p.title, 160) || webHost(url) || '';
  const withUrl = p.includeUrl !== false && !!url;
  const title = text.slice(0, 60);
  const body = withUrl ? `${text}\n\n—— 来源：[${sourceTitle || url}](${url})` : text;
  const rec = put('notes', makeRecord('notes', { title, body, tags: [], pinned: false }));
  if (typeof extCtx?.openNote === 'function') extCtx.openNote(rec.id);
  toast(t('已写入笔记', 'Saved to notes'));
  announceExtState();
  return { id: rec.id };
});

registerExtCommand('todo.create', (p = {}) => {
  needReady();
  const text = cleanText(p.text, 4000);
  if (!text) throw new Error('empty');
  const url = String(p.url || '').trim();
  const sourceTitle = cleanText(p.title, 160) || webHost(url) || '';
  const withUrl = p.includeUrl !== false && !!url;
  const note = withUrl ? `来源：[${sourceTitle || url}](${url})` : '';
  const rec = put('todos', makeRecord('todos', {
    title: text.slice(0, 140), status: 'todo', priority: 0, due: '', note,
  }));
  toast(t('已加入待办', 'Added to tasks'));
  announceExtState();
  return { id: rec.id };
});

/* ============================== 消息收发 ============================== */
function reply(id, ok, data, error) {
  try { window.postMessage({ source: 'inksime-ext-res', id, ok, data: data == null ? null : data, error: error || '' }, '*'); } catch { /* ignore */ }
}

function onExtMessage(e) {
  if (e.source !== window) return;
  const d = e.data;
  if (!d || d.source !== 'inksime-ext-req' || !d.id || !d.cmd) return;
  const handler = EXT_CMDS.get(String(d.cmd));
  const id = d.id;
  if (!handler) { reply(id, false, null, 'unknown command'); return; }
  Promise.resolve()
    .then(() => handler(d.payload && typeof d.payload === 'object' ? d.payload : {}))
    .then((data) => reply(id, true, data, ''), (err) => reply(id, false, null, String((err && err.message) || err || 'error')));
}

/** 模块加载即开始接听：还停在登录门（未解锁）时也能回答 ping(ready:false)，
    扩展因此能区分「没打开 INKSiME」和「打开了但还锁着」。 */
function attachExtListener() {
  if (extInited) return;
  extInited = true;
  window.addEventListener('message', onExtMessage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) announceExtState(); });
}
attachExtListener();

/** 启动：进入应用（解锁 / 游客）时调用；重复调用只更新 ctx 并重新广播状态。 */
export function initExtBridge(ctx) {
  extCtx = ctx || extCtx;
  attachExtListener();
  announceExtState();
}
