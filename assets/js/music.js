// music.js — 背景声：程序化的雨/风/壁炉 + 公版钢琴曲的本地合成 + 用户自己的 mp3。
// 不打包任何录音：钢琴曲只存音符（作曲家逝世超过 70 年，旋律属公有领域），现场合成。
import { idbGet, idbSet, idbDel } from './idb.js';
import { toast } from './ui.js';
import { parseMidi } from './midi.js';
import { MIDI_BASE64, MIDI_META } from './songmidi.js';

const LS_TRACK = 'inksime.music';
const LS_VOL = 'inksime.musicVol';
const LS_FILES = 'inksime.music.files';

let mctx = null;
let musicBus = null;
let active = null;      // { id, stop() }
let pianoTimer = 0;
let crackleTimer = 0;

const AudioCtor = window.AudioContext || window.webkitAudioContext;

const ctxGet = () => {
  if (!mctx) {
    mctx = new AudioCtor();
    musicBus = mctx.createGain();
    musicBus.gain.value = getVolume();
    // 一点室内混响：几拍的反馈延迟，够用且不糊
    const delay = mctx.createDelay(1.2);
    delay.delayTime.value = 0.34;
    const fb = mctx.createGain();
    fb.gain.value = 0.28;
    const wet = mctx.createGain();
    wet.gain.value = 0.22;
    const lp = mctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    const comp = mctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 22;
    comp.ratio.value = 3;
    comp.attack.value = 0.004;
    comp.release.value = 0.22;
    musicBus.connect(comp);
    comp.connect(mctx.destination);
    musicBus.connect(delay);
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(lp);
    lp.connect(wet);
    wet.connect(comp);
  }
  if (mctx.state === 'suspended') mctx.resume();
  return mctx;
};

export const getVolume = () => {
  const raw = localStorage.getItem(LS_VOL);
  if (raw === null || raw === '') return 0.55;   // 没设过 = 55%，别让 Number(null)=0 把声音关掉
  const v = Number(raw);
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.55;
};
export function setVolume(v) {
  const n = Math.min(1, Math.max(0, Number(v) || 0));
  localStorage.setItem(LS_VOL, String(n));
  if (musicBus) musicBus.gain.setTargetAtTime(n, mctx.currentTime, 0.05);
  if (localEl) localEl.volume = n;
}

/* ---------------- 噪声底：雨 / 风 / 壁炉 ---------------- */
const noiseBuffer = (c, kind) => {
  const len = c.sampleRate * 4;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    else d[i] = w * 0.6;
  }
  return buf;
};

function noiseTrack(c, { color, type, freq, q = 0.6, lfo = 0.06, depth = 0.25, gain = 0.5 }) {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, color);
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.value = gain;
  const lfoOsc = c.createOscillator();
  const lfoGain = c.createGain();
  lfoOsc.frequency.value = lfo;
  lfoGain.gain.value = depth;
  lfoOsc.connect(lfoGain);
  lfoGain.connect(g.gain);
  src.connect(f);
  f.connect(g);
  g.connect(musicBus);
  src.start();
  lfoOsc.start();
  return {
    stop() {
      try { src.stop(); lfoOsc.stop(); } catch { /* 已经停了 */ }
    },
  };
}

/* ---------------- 钢琴：只存音符，现场合成 ---------------- */
const midiHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

/** 锤子噪声：一小段带包络的白噪，每台琴共用一份。 */
let hammerBuf = null;
const hammerFor = (c) => {
  if (hammerBuf && hammerBuf.sampleRate === c.sampleRate) return hammerBuf;
  const len = Math.max(64, Math.floor(c.sampleRate * 0.045));
  const b = c.createBuffer(1, len, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / len;
    d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.2);
  }
  hammerBuf = b;
  return b;
};

/**
 * 一个钢琴音：六个（非严格整数倍）泛音 + 一小段锤子噪声 + 按音高分布的声像。
 * 高次泛音衰减更快，所以起音亮、尾巴暖，接近真实琴弦而不是合成器。
 */
function pianoVoice(c, midi, at, dur, vel = 0.5) {
  at = Number(at);
  dur = Number(dur);
  vel = Number(vel);
  if (!Number.isFinite(at) || !Number.isFinite(dur) || !Number.isFinite(vel) || dur <= 0) return;
  const f = midiHz(midi);
  if (!Number.isFinite(f) || f <= 0) return;

  const v = Math.max(0.06, Math.min(1, vel));
  const out = c.createGain();
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 0.6;
  const open = Math.min(12000, f * (5.5 + v * 9));
  lp.frequency.setValueAtTime(open, at);
  lp.frequency.exponentialRampToValueAtTime(Math.max(380, f * 2.6), at + Math.min(0.55, dur * 0.7));

  // 真正的钢琴：声音一直在衰减，没有「按住不放」的平台。
  // 低音余音长、高音收得快；每个音的寿命按音高算，和谱面上的时值无关。
  const ring = Math.min(6.5, Math.max(0.9, 2.4 + (60 - midi) * 0.05));
  const life = Math.max(ring, Math.min(6.5, dur * 0.85));

  // 轻微非谐性（琴弦不是理想弦），越高越明显
  const B = 0.00038;
  const detune = (Math.random() - 0.5) * 3.2;   // 每个音整体偏一点点，像人手落键
  const partials = [
    { n: 1, gain: 1.0, fast: 1.0, cents: 0 },
    { n: 1, gain: 0.34, fast: 1.06, cents: 3.6 },   // 同音的另一根弦，慢拍频
    { n: 2, gain: 0.5, fast: 1.22, cents: 0.8 },
    { n: 3, gain: 0.29, fast: 1.5, cents: -0.6 },
    { n: 4, gain: 0.16, fast: 1.85, cents: 0.9 },
    { n: 5, gain: 0.095, fast: 2.25, cents: -1.1 },
    { n: 6, gain: 0.055, fast: 2.7, cents: 1.3 },
    { n: 8, gain: 0.03, fast: 3.2, cents: -1.6 },
  ];

  const oscs = [];
  for (const pt of partials) {
    const ratio = pt.n * Math.sqrt(1 + B * pt.n * pt.n);
    const freq = f * ratio;
    if (freq > 14000) continue;
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq;
    o.detune.value = detune + pt.cents;
    const g = c.createGain();
    const amp = pt.gain * 0.052 * Math.pow(v, 1.3);
    const plife = Math.max(0.5, life / pt.fast);
    const tMid = at + Math.min(0.42 / Math.sqrt(pt.fast), plife * 0.6);
    const tEnd = at + Math.max(plife, tMid - at + 0.08);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(amp, at + 0.004);
    g.gain.exponentialRampToValueAtTime(Math.max(0.00012, amp * 0.46), at + 0.075);
    g.gain.exponentialRampToValueAtTime(Math.max(0.00012, amp * 0.14), tMid);
    g.gain.exponentialRampToValueAtTime(0.0001, tEnd);
    o.connect(g);
    g.connect(lp);
    oscs.push(o);
  }

  // 锤子：极短的一下，给起音一点木头味
  const hammer = c.createBufferSource();
  hammer.buffer = hammerFor(c);
  const hf = c.createBiquadFilter();
  hf.type = 'bandpass';
  hf.frequency.value = Math.min(5200, f * 3.2);
  hf.Q.value = 0.9;
  const hg = c.createGain();
  hg.gain.value = 0.05 * Math.pow(v, 1.6);
  hammer.connect(hf);
  hf.connect(hg);
  hg.connect(lp);
  hammer.start(at);
  hammer.stop(at + 0.06);

  lp.connect(out);
  out.gain.value = 1;
  if (c.createStereoPanner) {
    const pan = c.createStereoPanner();
    pan.pan.value = Math.max(-0.45, Math.min(0.45, (midi - 62) / 70));
    out.connect(pan);
    pan.connect(musicBus);
  } else {
    out.connect(musicBus);
  }

  const stopAt = at + Math.max(life, dur) + 0.2;
  for (const o of oscs) {
    o.start(at);
    o.stop(stopAt);
  }
}

/** 把 [midi, beat, dur, vel] 的谱子换成秒，按时间排好。 */
const songEvents = (notes, tempo) => notes
  .map(([m, b, d, v]) => ({ t: (b * 60) / tempo, dur: Math.max(0.09, (d * 60) / tempo), midi: m, vel: v ?? 0.42 }))
  .sort((a, b) => a.t - b.t);

/** 循环播放一串「秒」为单位的音符。 */
function pianoLoop(c, events, loopSec, fromSec = 0) {
  if (!events.length) return { stop() {} };
  const total = Math.max(1, loopSec || (events[events.length - 1].t + events[events.length - 1].dur + 1.2));
  const base = ((Number(fromSec) || 0) % total + total) % total;
  let list = events;
  if (base > 0.02) {
    list = events
      .map((e) => ({ ...e, t: e.t >= base ? e.t - base : e.t + total - base }))
      .sort((a, b) => a.t - b.t);
  }
  let next = c.currentTime + 0.12;
  let idx = 0;
  const LOOKAHEAD = 0.7;
  const tick = () => {
    const horizon = c.currentTime + LOOKAHEAD;
    let guard = 0;
    while (idx < list.length && next + list[idx].t < horizon && guard++ < 200) {
      const e = list[idx];
      const when = next + e.t;
      if (when >= c.currentTime - 0.08) pianoVoice(c, e.midi, when, e.dur, e.vel);
      idx += 1;
      if (idx >= list.length) { idx = 0; next += total; }
    }
  };
  tick();
  pianoTimer = setInterval(tick, 110);
  return { stop() { clearInterval(pianoTimer); } };
}

/* ---------------- 预设曲目：真 MIDI 文件（midicn-lib，PD / CC） ---------------- */
const b64ToBuffer = (b64) => {
  const bin = atob(b64);
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u.buffer;
};

const midiCache = new Map();

/** 取一首预设曲目的解析结果；只解一次。 */
export function songMidi(id) {
  if (midiCache.has(id)) return midiCache.get(id);
  const b64 = MIDI_BASE64[id];
  if (!b64) return null;
  let parsed = null;
  try { parsed = parseMidi(b64ToBuffer(b64)); } catch { parsed = null; }
  midiCache.set(id, parsed);
  return parsed;
}

/* 曲目表：加一首 = 往 MIDI_BASE64/MIDI_META 放一份 + 这里登记一条 */
export const MIDI_SONGS = [
  { id: 'bach', composer: '巴赫', title: 'C 大调前奏曲 BWV 846' },
  { id: 'bach-air', composer: '巴赫', title: 'G 弦上的咏叹调' },
  { id: 'elise', composer: '贝多芬', title: '致爱丽丝' },
  { id: 'moonlight', composer: '贝多芬', title: '月光奏鸣曲' },
  { id: 'chopin', composer: '肖邦', title: '夜曲' },
  { id: 'chopin-waltz', composer: '肖邦', title: '圆舞曲 Op.64' },
  { id: 'liszt', composer: '李斯特', title: '爱之梦' },
  { id: 'rach', composer: '拉赫玛尼诺夫', title: '前奏曲 Op.3 No.2' },
  { id: 'liebesleid', composer: '拉赫玛尼诺夫', title: '爱之忧伤（克莱斯勒原作）' },
  { id: 'gymno', composer: '萨蒂', title: '吉诺佩蒂 No.1' },
  { id: 'debussy', composer: '德彪西', title: '月光' },
  { id: 'canon', composer: '帕赫贝尔', title: '卡农' },
  { id: 'schubert', composer: '舒伯特', title: '小夜曲' },
  { id: 'turkish', composer: '莫扎特', title: '土耳其进行曲' },
  { id: 'swan', composer: '柴可夫斯基', title: '天鹅湖' },
  { id: 'dvorak', composer: '德沃夏克', title: '幽默曲' },
].map((x) => ({ ...x, name: `${x.composer} · ${x.title}`, source: 'piano' }));

function crackleLoop(c) {
  const mk = () => {
    const g = c.createGain();
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = 80 + Math.random() * 220;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 900 + Math.random() * 1500;
    f.Q.value = 6;
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.05 + Math.random() * 0.06, c.currentTime + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.06);
    o.connect(f); f.connect(g); g.connect(musicBus);
    o.start(); o.stop(c.currentTime + 0.08);
  };
  crackleTimer = setInterval(() => { if (Math.random() < 0.55) mk(); }, 220);
  return { stop() { clearInterval(crackleTimer); } };
}

export const TRACKS = [
  { id: 'rain', name: '雨', title: '雨', kind: 'noise', source: 'ambience', group: '自然', build: (c) => noiseTrack(c, { color: 'white', type: 'highpass', freq: 900, q: 0.4, lfo: 0.05, depth: 0.22, gain: 0.34 }) },
  { id: 'wind', name: '风', title: '风', kind: 'noise', source: 'ambience', group: '自然', build: (c) => noiseTrack(c, { color: 'brown', type: 'lowpass', freq: 420, q: 0.7, lfo: 0.03, depth: 0.3, gain: 0.6 }) },
  { id: 'fire', name: '壁炉', title: '壁炉', kind: 'noise', source: 'ambience', group: '自然', build: (c) => {
    const bed = noiseTrack(c, { color: 'brown', type: 'lowpass', freq: 260, q: 0.6, lfo: 0.08, depth: 0.18, gain: 0.5 });
    const pop = crackleLoop(c);
    return { stop() { bed.stop(); pop.stop(); } };
  } },
  /* 开放窗口：加曲子只往 MIDI_SONGS 里登记一条，这里自动出现 */
  ...MIDI_SONGS.map((song) => ({
    id: song.id,
    name: song.name,
    title: song.title,
    kind: 'piano',
    source: 'piano',
    composer: song.composer,
    notes: (MIDI_META[song.id] || {}).notes || 0,
    low: (MIDI_META[song.id] || {}).low || 0,
    high: (MIDI_META[song.id] || {}).high || 0,
    build: (c) => {
      const m = songMidi(song.id);
      if (!m || !m.notes.length) return { stop() {} };
      return pianoLoop(c, m.notes, m.duration + 0.6);
    },
  })),
];

/* ---------------- 本地 mp3 ---------------- */
let localEl = null;
let localURL = '';

export const listFiles = () => {
  try { return JSON.parse(localStorage.getItem(LS_FILES) || '[]') || []; } catch { return []; }
};
const saveFiles = (list) => localStorage.setItem(LS_FILES, JSON.stringify(list));

export async function importFile(file, meta = {}) {
  if (!file) return null;
  const isMidi = /\.(mid|midi)$/i.test(file.name) || /midi/i.test(file.type || '');
  const isAudio = /^audio\//.test(file.type || '') || /\.(mp3|m4a|ogg|wav|flac)$/i.test(file.name);
  if (!isMidi && !isAudio) { toast('要音频或 MIDI 文件', 'err'); return null; }
  if (file.size > 30 * 1024 * 1024) { toast('这个文件超过 30 MB，换小一点的吧', 'err'); return null; }

  const id = `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  let notes = 0;
  if (isMidi) {
    try {
      const parsed = parseMidi(await file.arrayBuffer());
      if (!parsed.notes.length) throw new Error('里面没有音符');
      notes = parsed.notes.length;
    } catch (e) {
      toast(e.message || '这个 MIDI 读不出来', 'err');
      return null;
    }
  }
  await idbSet(`music:${id}`, file);
  const list = listFiles();
  const fallback = file.name.replace(/\.[^.]+$/, '').slice(0, 60);
  list.push({
    id,
    name: String(meta.name || fallback).slice(0, 60),
    kind: isMidi ? 'midi' : 'audio',
    notes,
    source: meta.source || (isMidi ? 'piano' : 'file'),
    composer: String(meta.composer || '').slice(0, 40),
    place: String(meta.place || '').slice(0, 40),
  });
  saveFiles(list);
  toast(isMidi ? `MIDI 收下了（${notes} 个音），左右手都会弹` : '加进背景声了');
  return id;
}

export async function removeFile(id) {
  await idbDel(`music:${id}`);
  saveFiles(listFiles().filter((x) => x.id !== id));
  if (active && active.id === `file:${id}`) stopMusic();
}

/** 统一曲目表：内置 + 本机导入，供选择器按「声源 → 分组 → 曲目」三层展开。 */
export function allTracks() {
  const base = TRACKS.map((t) => ({
    key: t.id,
    id: t.id,
    name: t.name,
    title: t.title || t.name,
    composer: t.composer || '',
    source: t.source || (t.kind === 'piano' ? 'piano' : 'ambience'),
    group: t.group || (t.kind === 'piano' ? (t.composer || '未署名') : '自然'),
    kind: t.kind,
    builtin: true,
    meta: t.kind === 'piano' ? `${t.notes} 个音` : '现场合成',
  }));
  const mine = listFiles().map((f) => {
    const isMidi = f.kind === 'midi';
    const source = f.source || (isMidi ? 'piano' : 'file');
    return {
      key: `${isMidi ? 'mid' : 'file'}:${f.id}`,
      id: f.id,
      name: f.name,
      title: f.name,
      composer: f.composer || '',
      source,
      group: source === 'piano'
        ? (f.composer || f.place || '未署名')
        : (f.place || (source === 'ambience' ? '我的环境音' : '录音')),
      kind: isMidi ? 'midi' : 'audio',
      builtin: false,
      meta: isMidi ? `${f.notes || 0} 个音` : '本地文件',
    };
  });
  return [...base, ...mine];
}

/** 当前播放的是哪一首（给设置页写一行字）。 */
export function currentTrack() {
  const id = currentId();
  if (!id) return null;
  return allTracks().find((t) => t.key === id) || null;
}

/* ---------------- 播放控制 ---------------- */
let muState = { key: '', kind: '', title: '', composer: '', duration: 0, offset: 0, startedAt: 0, paused: false };
const muListeners = new Set();

/** 订购播放状态变化（顶栏播放条用）。返回取消函数。 */
export function onMusic(fn) {
  muListeners.add(fn);
  return () => muListeners.delete(fn);
}
const muEmit = () => { for (const fn of [...muListeners]) { try { fn(); } catch { /* 不影响播放 */ } } };

export const currentId = () => muState.key;

function muStopEngines() {
  if (active) { try { active.stop(); } catch { /* ignore */ } }
  active = null;
  if (localEl) { try { localEl.pause(); } catch { /* ignore */ } }
  if (localURL) { URL.revokeObjectURL(localURL); localURL = ''; }
  localEl = null;
}

export function stopMusic() {
  muStopEngines();
  muState = { key: '', kind: '', title: '', composer: '', duration: 0, offset: 0, startedAt: 0, paused: false };
  try { localStorage.removeItem(LS_TRACK); } catch { /* ignore */ }
  muEmit();
}

/** 当前放的是哪一首、放到哪了。没在放返回 null。 */
export function getPlayback() {
  if (!muState.key) return null;
  let elapsed = muState.offset;
  let duration = muState.duration;
  if (muState.kind === 'audio' && localEl) {
    if (!muState.paused) elapsed = Number(localEl.currentTime) || 0;
    const d = Number(localEl.duration);
    if (Number.isFinite(d) && d > 0) duration = d;
  } else if (!muState.paused && mctx) {
    elapsed = (mctx.currentTime - muState.startedAt) + muState.offset;
    if (duration > 0) elapsed %= duration;
  }
  return {
    key: muState.key,
    kind: muState.kind,
    title: muState.title,
    composer: muState.composer,
    duration,
    elapsed: Math.max(0, elapsed),
    paused: muState.paused,
  };
}

async function playFile(id, from, meta) {
  const blob = await idbGet(`music:${id}`);
  if (!blob) { toast('这个文件不在了', 'err'); return; }
  const c = ctxGet();
  if (c.state === 'suspended') await c.resume();
  localURL = URL.createObjectURL(blob);
  localEl = new Audio(localURL);
  localEl.loop = true;
  localEl.volume = getVolume();
  const startAt = () => { try { if (from > 0) localEl.currentTime = from; } catch { /* 元数据还没到 */ } };
  localEl.addEventListener('loadedmetadata', () => { startAt(); }, { once: true });
  startAt();
  try { await localEl.play(); } catch { toast('浏览器拦下了自动播放，再点一次', 'err'); return; }
  active = {
    id: `file:${id}`,
    stop() { try { localEl.pause(); } catch { /* ignore */ } },
  };
  muState = { key: `file:${id}`, kind: 'audio', title: meta?.title || '', composer: meta?.composer || '', duration: 0, offset: from || 0, startedAt: c.currentTime, paused: false };
  try { localStorage.setItem(LS_TRACK, `file:${id}`); } catch { /* ignore */ }
  muEmit();
}

async function playMidi(id, from, meta) {
  const blob = await idbGet(`music:${id}`);
  if (!blob) { toast('这个文件不在了', 'err'); return; }
  let parsed;
  try { parsed = parseMidi(await blob.arrayBuffer()); }
  catch (e) { toast(e.message || '这个 MIDI 读不出来', 'err'); return; }
  if (!parsed.notes.length) { toast('这个 MIDI 里没有音符', 'err'); return; }
  const c = ctxGet();
  if (c.state === 'suspended') await c.resume();
  const loop = Math.min(900, parsed.duration + 0.8);
  active = { id: `mid:${id}`, stop: pianoLoop(c, parsed.notes, loop, from || 0).stop };
  muState = { key: `mid:${id}`, kind: 'midi', title: meta?.title || '', composer: meta?.composer || '', duration: loop, offset: from || 0, startedAt: c.currentTime, paused: false };
  try { localStorage.setItem(LS_TRACK, `mid:${id}`); } catch { /* ignore */ }
  muEmit();
}

async function muStartKey(key, from = 0) {
  const meta = allTracks().find((t) => t.key === key);
  const title = meta ? (meta.composer ? `${meta.composer} · ${meta.title}` : meta.title) : key;
  const info = { title, composer: meta?.composer || '' };
  muStopEngines();
  if (!key) return;
  if (String(key).startsWith('file:')) { await playFile(String(key).slice(5), from, info); return; }
  if (String(key).startsWith('mid:')) { await playMidi(String(key).slice(4), from, info); return; }
  const t = TRACKS.find((x) => x.id === key);
  if (!t) return;
  const c = ctxGet();
  if (c.state === 'suspended') await c.resume();
  const parsed = t.kind === 'piano' ? songMidi(t.id) : null;
  if (t.kind === 'piano' && (!parsed || !parsed.notes.length)) return;
  const dur = t.kind === 'piano' ? parsed.duration + 0.6 : 0;
  const built = t.kind === 'piano'
    ? pianoLoop(c, parsed.notes, dur, from)
    : t.build(c);
  active = { id: t.id, stop: built.stop };
  muState = {
    key: t.id,
    kind: t.kind === 'piano' ? 'midi' : 'noise',
    title, composer: t.composer || '',
    duration: dur, offset: from, startedAt: c.currentTime, paused: false,
  };
  try { localStorage.setItem(LS_TRACK, t.id); } catch { /* ignore */ }
  muEmit();
}

export async function playMusic(id) {
  stopMusic();
  if (!id) return;
  await muStartKey(String(id), 0);
}

export function pauseMusic() {
  if (!muState.key || muState.paused) return false;
  if (muState.kind === 'audio' && localEl) {
    muState.offset = Number(localEl.currentTime) || 0;
    try { localEl.pause(); } catch { /* ignore */ }
  } else {
    if (mctx) {
      let e = (mctx.currentTime - muState.startedAt) + muState.offset;
      if (muState.duration > 0) e %= muState.duration;
      muState.offset = e;
    }
    if (active) { try { active.stop(); } catch { /* ignore */ } }
    active = null;
  }
  muState.paused = true;
  muEmit();
  return true;
}

export async function resumeMusic() {
  if (!muState.key || !muState.paused) return false;
  if (muState.kind === 'audio' && localEl) {
    try { await localEl.play(); } catch { /* 浏览器拦了 */ }
    muState.paused = false;
    muEmit();
    return true;
  }
  const key = muState.key;
  const from = muState.offset;
  await muStartKey(key, from);
  return true;
}

export async function toggleMusic() {
  if (!muState.key) return false;
  if (muState.paused) { await resumeMusic(); return true; }
  pauseMusic();
  return true;
}

export async function seekPlayback(ratio) {
  if (!muState.key) return;
  const r = Math.max(0, Math.min(1, Number(ratio) || 0));
  if (muState.kind === 'audio' && localEl) {
    const d = Number(localEl.duration) || 0;
    if (d > 0) { try { localEl.currentTime = r * d; } catch { /* ignore */ } }
    return;
  }
  if (!muState.duration) return;
  const from = r * muState.duration;
  if (muState.paused) {
    muState.offset = from;
    muEmit();
    return;
  }
  await muStartKey(muState.key, from);
}

/** 上一首 / 下一首（按选择器里的顺序，循环）。 */
export async function stepTrack(dir = 1) {
  const list = allTracks();
  if (!list.length) return;
  let i = list.findIndex((t) => t.key === muState.key);
  if (i < 0) i = dir > 0 ? -1 : 0;
  const next = (i + dir + list.length) % list.length;
  await playMusic(list[next].key);
}

/* ---------------- 文件选择器 ---------------- */
export function pickFileOnly() {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'audio/*,.mid,.midi,audio/midi';
    input.style.display = 'none';
    document.body.appendChild(input);
    input.onchange = () => {
      const f = input.files && input.files[0];
      input.remove();
      resolve(f || null);
    };
    input.click();
  });
}

export function pickMusicFile() {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'audio/*,.mid,.midi,audio/midi';
    input.style.display = 'none';
    document.body.appendChild(input);
    input.onchange = async () => {
      const f = input.files && input.files[0];
      input.remove();
      if (!f) return resolve(null);
      resolve(await importFile(f));
    };
    input.click();
  });
}
