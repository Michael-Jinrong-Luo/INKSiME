// crypto.js — everything that touches secrets lives here.
// Key derivation: PBKDF2-HMAC-SHA256 (600k by default) -> AES-256-GCM.
// The derived key is non-extractable and never leaves this device.
//
// 版本约定（写进明文头里，方便以后升级）：
//   v1: 整库一个密文、无 AAD（旧版，仍能读/自动迁移）
//   v2: 每条记录独立 AES-256-GCM 加密，随机 96-bit nonce，AAD 绑定
//       版本 / 用户 / 集合 / 记录 ID / rev / updatedAt；按模块分文件。
// 密码派生参数保存在每个仓库的明文头（inksime/crypto/<uid>.json）里。

const TE = new TextEncoder();
const TD = new TextDecoder();

export const CRYPTO_VERSION = 2;
export const ITER = 600000;          // 新账号默认迭代次数（底线）
export const LEGACY_ITER = 310000;   // v1 旧账号的迭代次数，只读旧数据时用
export const SALT_BYTES = 32;        // 每仓库随机盐 32 字节（旧账号 16 字节照常读）
export const NONCE_BYTES = 12;       // 96-bit nonce，每条记录每次加密都重新随机
export const SCHEME = 'pbkdf2-sha256(600k)/aes-256-gcm/v2';
export const CIPHER = Object.freeze({
  algo: 'AES-256-GCM', keyBits: 256, nonceBits: 96, aad: true, perRecord: true,
});
export const KDF = Object.freeze({ algo: 'PBKDF2-HMAC-SHA256', iterations: ITER, saltBytes: SALT_BYTES, hash: 'SHA-256' });

export function b64encode(buf) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = '';
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  }
  return btoa(bin);
}

export function b64decode(s) {
  const bin = atob(String(s).replace(/[\r\n\s]/g, ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function randomB64(n = 16) {
  return b64encode(crypto.getRandomValues(new Uint8Array(n)));
}

export async function deriveKey(password, saltB64, iters = ITER) {
  const base = await crypto.subtle.importKey(
    'raw',
    TE.encode(String(password).normalize('NFKC')),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: b64decode(saltB64), iterations: Math.max(1000, Number(iters) || ITER), hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false, // non-extractable
    ['encrypt', 'decrypt']
  );
}

const aadBytes = (aad) => (aad == null ? undefined : TE.encode(String(aad)));

/** AES-256-GCM；每次调用都会生成新的随机 96-bit nonce（绝不复用）。 */
export async function encryptJSON(key, obj, { aad = null } = {}) {
  const iv = crypto.getRandomValues(new Uint8Array(NONCE_BYTES));
  const params = { name: 'AES-GCM', iv };
  if (aad != null) params.additionalData = aadBytes(aad);
  const ct = await crypto.subtle.encrypt(params, key, TE.encode(JSON.stringify(obj)));
  return { v: 2, iv: b64encode(iv), ct: b64encode(ct) };
}

export async function decryptJSON(key, payload, { aad = null } = {}) {
  if (!payload || !payload.iv || !payload.ct) throw new Error('加密数据格式不正确');
  let iv, ct;
  try {
    iv = b64decode(payload.iv);
    ct = b64decode(payload.ct);
  } catch { throw new Error('加密数据格式不正确'); }
  if (iv.length !== NONCE_BYTES) throw new Error('加密数据格式不正确');
  const params = { name: 'AES-GCM', iv };
  if (aad != null) params.additionalData = aadBytes(aad);
  let pt;
  try {
    pt = await crypto.subtle.decrypt(params, key, ct);
  } catch {
    throw new Error(aad != null ? '解密失败：密文被改动过，或口令不对' : '解密失败：口令不对或数据被改过');
  }
  return JSON.parse(TD.decode(pt));
}

/** 记录级 AAD：把版本 / 用户 / 集合 / 记录 ID / rev / updatedAt 全绑进去。 */
export function recordAad(uid, coll, rec) {
  return `inksime:v2|ver=${CRYPTO_VERSION}|uid=${uid}|col=${coll}|id=${rec.id}|rev=${rec.rev || 0}|upd=${rec.updatedAt || 0}`;
}
export function metaAad(uid, at) {
  return `inksime:v2|ver=${CRYPTO_VERSION}|uid=${uid}|file=meta|upd=${at || 0}`;
}
export function boardAad(uid, boardId, at) {
  return `inksime:v2|ver=${CRYPTO_VERSION}|uid=${uid}|file=board|id=${boardId}|upd=${at || 0}`;
}
export function verifierAad(uid) {
  return `inksime:v2|ver=${CRYPTO_VERSION}|uid=${uid}|file=verifier`;
}

export async function sha256Hex(str) {
  const d = await crypto.subtle.digest('SHA-256', TE.encode(String(str)));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Deterministic, non-reversible folder name for a username. */
export async function uidFor(username) {
  return (await sha256Hex('inksime:uid:v1:' + String(username).trim().toLowerCase())).slice(0, 24);
}

/** Cryptographically adequate password strength heuristic (4 levels, for display). */
export function pwScore(pw) {
  const s = String(pw || '');
  let n = 0;
  if (s.length >= 12) n++;
  if (s.length >= 16) n++;
  if (/[a-z]/.test(s) && /[A-Z]/.test(s)) n++;
  if (/\d/.test(s)) n++;
  if (/[^A-Za-z0-9]/.test(s)) n++;
  return Math.min(4, Math.floor(n / 1.25));
}

/* ---- 主密码规则（离线猜测成本的第一道门） ----
   规则：12–256 位；同时包含大写字母、小写字母、数字、特殊字符；
   不能全是一个字符 / 全是连续序列；挡掉最常见的弱口令。 */
export const PW_MIN = 12;
export const PW_MAX = 256;
const WEAK_PW = new Set([
  'password1234', 'password12345', '123456789012', 'qwertyuiop12', 'qwerty123456',
  'abc123456789', 'iloveyou1234', 'admin1234567', 'welcome12345', 'passw0rd1234',
  '111111111111', '000000000000', 'aaaaaaaaaaaa', 'qwertyuiopas', 'asdfghjkl123',
]);

export function pwPolicy(pw) {
  const s = String(pw == null ? '' : pw);
  const errors = [];
  if (s.length < PW_MIN) errors.push('length');
  if (s.length > PW_MAX) errors.push('tooLong');
  if (!/[a-z]/.test(s)) errors.push('lower');
  if (!/[A-Z]/.test(s)) errors.push('upper');
  if (!/\d/.test(s)) errors.push('digit');
  if (!/[^A-Za-z0-9]/.test(s)) errors.push('symbol');
  if (s && WEAK_PW.has(s.toLowerCase())) errors.push('weak');
  if (s.length >= 6 && /(.)\1{5,}/.test(s)) errors.push('repeat');
  if (s.length >= 8 && /(?:0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf|zxcv)/i.test(s) && errors.length === 0 && s.length < 16) errors.push('sequence');
  return { ok: errors.length === 0, errors, score: pwScore(s), min: PW_MIN, max: PW_MAX };
}
