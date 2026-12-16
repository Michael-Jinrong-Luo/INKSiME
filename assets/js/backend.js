// backend.js — where the bytes actually live.
// GitHubBackend : commits encrypted blobs to a repo you own via the Contents API.
// LocalBackend  : same interface, IndexedDB only (for trying INKSiME before wiring a repo).
//
// Token 存储策略（2026-12-16）：
//   - 默认只放 sessionStorage（+ 内存），关掉标签页即失效；
//   - 只有用户主动勾选「记住此设备（不推荐公共电脑）」才写 localStorage；
//   - clearToken() 一键清掉内存 / sessionStorage / localStorage 里的令牌；
//   - 旧版本把 token 写在 localStorage 的 inksime.backend.v1 里：读取时自动搬到
//     sessionStorage，并从 localStorage 的配置里删掉，不再长期留存。
import { idbGet, idbSet } from './idb.js';
import { sha256Hex } from './crypto.js';

const CFG_KEY = 'inksime.backend.v1';
const TOKEN_REMEMBER = 'inksime.token.v1';
const TOKEN_SESSION = 'inksime.token.session.v1';
const API = 'https://api.github.com';
const REQ_TIMEOUT = 20000;

/* ---------- token storage ---------- */
let memToken = '';   // 关掉标签页就没了；sessionStorage 不可用时兜底

function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } }
function lsSet(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch { /* ignore */ } }
function ssGet(k) { try { return sessionStorage.getItem(k) || ''; } catch { return ''; } }
function ssSet(k, v) { try { if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch { /* ignore */ } }

export function getToken() { return ssGet(TOKEN_SESSION) || memToken || lsGet(TOKEN_REMEMBER) || ''; }
export function hasToken() { return !!getToken(); }
export function tokenSource() {
  if (lsGet(TOKEN_REMEMBER)) return 'remembered';
  if (ssGet(TOKEN_SESSION) || memToken) return 'session';
  return 'none';
}
export function setToken(token, { remember = false } = {}) {
  const t = String(token || '').trim();
  memToken = t;
  ssSet(TOKEN_SESSION, t);
  lsSet(TOKEN_REMEMBER, remember ? t : '');
}
/** 登录 / 注册成功后按勾选状态决定是否长期记住令牌；不勾就把已记住的清掉。 */
export function setRemembered(remember) {
  const t = getToken();
  if (remember && t) lsSet(TOKEN_REMEMBER, t);
  else lsSet(TOKEN_REMEMBER, '');
}
export function forgetRememberedToken() { lsSet(TOKEN_REMEMBER, ''); }
/** 一键清掉所有位置的令牌（锁定 / 断开 / 公共电脑）。 */
export function clearToken() {
  memToken = '';
  ssSet(TOKEN_SESSION, '');
  lsSet(TOKEN_REMEMBER, '');
  const cfg = readRawConfig();
  if (cfg && cfg.token) { delete cfg.token; try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch { /* ignore */ } }
}

/* ---------- config ---------- */
function readRawConfig() {
  try { return JSON.parse(localStorage.getItem(CFG_KEY)) || null; } catch { return null; }
}
function migrateLegacyToken(cfg) {
  if (!cfg || !cfg.token) return;
  const legacy = String(cfg.token);
  delete cfg.token;
  try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch { /* ignore */ }
  if (!ssGet(TOKEN_SESSION) && !memToken) { memToken = legacy; ssSet(TOKEN_SESSION, legacy); }
}
export function loadConfig() {
  const cfg = readRawConfig();
  if (!cfg) return null;
  migrateLegacyToken(cfg);
  const token = getToken();
  return token ? { ...cfg, token } : { ...cfg };
}
/** 保存连接配置；token 是否长期保留由 remember 决定（默认不长期存）。 */
export function saveConfig(cfg, { remember = false } = {}) {
  const next = { ...(cfg || {}) };
  const token = next.token;
  delete next.token;
  try { localStorage.setItem(CFG_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  if (token !== undefined) setToken(token, { remember });
  else if (!remember) setRemembered(false);
  return next;
}
export function clearConfig() {
  try { localStorage.removeItem(CFG_KEY); } catch { /* ignore */ }
  clearToken();
}
export function cfgId(cfg) { return cfg ? `${cfg.mode}:${cfg.repo || 'local'}:${cfg.branch || 'main'}` : ''; }

export function parseRepo(input) {
  let s = String(input || '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '');
  const parts = s.split('/').filter(Boolean);
  if (parts.length < 2) return null;
  return { owner: parts[0], repo: parts[1] };
}

/* ---------- base64 (UTF-8 safe) ---------- */
function encodeB64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  return btoa(bin);
}
function decodeB64(b64) {
  const bin = atob(String(b64 || '').replace(/[\r\n\s]/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/* ---------- GitHub ---------- */
export class GitHubBackend {
  constructor({ repo, branch = 'main', token = '' }) {
    const p = parseRepo(repo) || { owner: '', repo: '' };
    this.owner = p.owner;
    this.repo = p.repo;
    this.branch = branch || 'main';
    this.token = token || '';
    this.mode = 'github';
  }

  get label() { return `${this.owner}/${this.repo}`; }
  get detail() { return `分支 ${this.branch}`; }
  get authenticated() { return !!this.token; }

  headers() {
    return {
      Authorization: `Bearer ${this.token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
  }

  async req(path, init = {}) {
    // a request that never settles would leave the whole app waiting forever
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), REQ_TIMEOUT);
    let res;
    try {
      res = await fetch(API + path, {
        ...init,
        signal: ctrl.signal,
        headers: { ...this.headers(), ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(init.headers || {}) },
        cache: 'no-store',
      });
    } catch (e) {
      const err = new Error(e && e.name === 'AbortError'
        ? `请求超时（${REQ_TIMEOUT / 1000} 秒无响应），请检查网络或代理`
        : '无法连接到 GitHub，请检查网络或代理');
      err.status = 0;
      throw err;
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) {
      let msg = '';
      try { const j = await res.json(); msg = j.message || ''; } catch { /* ignore */ }
      const err = new Error(
        res.status === 401 ? '令牌无效或已过期（401）'
          : res.status === 403 ? '令牌权限不足或触发限流（403）'
            : res.status === 404 ? '仓库或路径不存在（404），请确认仓库已初始化且令牌含 Contents 权限'
              : res.status === 409 ? '远端已被修改，需要合并（409）'
                : `GitHub 返回 ${res.status} ${msg}`
      );
      err.status = res.status;
      err.body = msg;
      throw err;
    }
    if (res.status === 204) return null;
    const text = await res.text();
    if (!text) return null;
    try { return JSON.parse(text); } catch { return null; }
  }

  async check() {
    if (!this.token) throw new Error('需要 GitHub 授权令牌');
    const info = await this.req(`/repos/${this.owner}/${this.repo}`);
    if (!info) throw new Error('仓库不可访问');
    if (info.permissions && info.permissions.push === false) throw new Error('该令牌没有写入权限');
    // confirm the branch actually exists
    await this.req(`/repos/${this.owner}/${this.repo}/branches/${encodeURIComponent(this.branch)}`);
    return { name: info.full_name, isPrivate: info.private };
  }

  async getFile(path) {
    try {
      const r = await this.req(`/repos/${this.owner}/${this.repo}/contents/${encodeURIComponent(path).replace(/%2F/g, '/')}?ref=${encodeURIComponent(this.branch)}`);
      if (!r) return null;
      if (Array.isArray(r)) throw new Error('路径指向的是目录');
      return { sha: r.sha, text: decodeB64(r.content) };
    } catch (e) {
      if (e.status === 404) return null;
      throw e;
    }
  }

  async putFile(path, text, { sha, message } = {}) {
    const body = {
      message: message || 'inksime: update',
      content: encodeB64(text),
      branch: this.branch,
    };
    if (sha) body.sha = sha;
    const r = await this.req(`/repos/${this.owner}/${this.repo}/contents/${encodeURIComponent(path).replace(/%2F/g, '/')}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    return { sha: r?.content?.sha || null };
  }

  async deleteFile(path, { sha, message } = {}) {
    if (!sha) return;
    await this.req(`/repos/${this.owner}/${this.repo}/contents/${encodeURIComponent(path).replace(/%2F/g, '/')}`, {
      method: 'DELETE',
      body: JSON.stringify({ message: message || 'inksime: delete', sha, branch: this.branch }),
    });
  }
}

/* ---------- local ---------- */
export class LocalBackend {
  constructor() { this.mode = 'local'; }
  get label() { return '本机浏览器'; }
  get detail() { return '试验模式 · 未连接 GitHub'; }
  async check() { return { name: 'local' }; }
  async getFile(path) {
    const r = await idbGet('file:' + path);
    return r ? { sha: r.sha, text: r.text } : null;
  }
  async putFile(path, text, { sha } = {}) {
    if (sha) {
      const cur = await idbGet('file:' + path);
      if (cur && cur.sha !== sha) {
        const e = new Error('本地数据已被其他标签页修改（409）');
        e.status = 409;
        throw e;
      }
    }
    const s = await sha256Hex(text);
    await idbSet('file:' + path, { sha: s, text, at: Date.now() });
    return { sha: s };
  }
  async deleteFile(path) { await idbSet('file:' + path, null); }
}

/** Guest mode: same interface, but the bytes live in a Map that dies with the tab. */
export class MemoryBackend {
  constructor() { this.mode = 'guest'; this.files = new Map(); }
  get label() { return '游客模式'; }
  get detail() { return '只在这个标签页里，刷新即清空'; }
  async check() { return { name: 'guest' }; }
  async getFile(path) {
    const f = this.files.get(path);
    return f ? { sha: f.sha, text: f.text } : null;
  }
  async putFile(path, text, { sha } = {}) {
    if (sha) {
      const cur = this.files.get(path);
      if (cur && cur.sha !== sha) {
        const e = new Error('内存数据已被修改');
        e.status = 409;
        throw e;
      }
    }
    const next = await sha256Hex(text);
    this.files.set(path, { sha: next, text });
    return { sha: next };
  }
  async deleteFile(path) { this.files.delete(path); }
}

export function makeBackend(cfg) {
  if (!cfg) throw new Error('缺少存储配置');
  if (cfg.mode === 'local') return new LocalBackend();
  if (cfg.mode === 'guest') return new MemoryBackend();
  if (!cfg.repo) throw new Error('缺少仓库地址');
  return new GitHubBackend(cfg);
}
