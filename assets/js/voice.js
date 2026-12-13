// voice.js — 语音速记：录在本地、存进加密库、不上传也不转文字。
// 只做两件事：录一段（带实时电平与计时），以及把存下来的那段放出来（波形可点）。
import { toast } from './ui.js';
import { icon } from './icons.js';

const MAX_MS = 90 * 1000;          // 90 秒够说一段话，再长会让整库同步变重
const MAX_BYTES = 900 * 1024;      // 约 90 秒 opus；超了直接拒绝
let recorder = null;               // 同一时刻只允许一个录音浮层

const pickMime = () => {
  const list = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  for (const m of list) if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) return m;
  return '';
};

const fmt = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** 打开录音浮层；完成时回调 {src, dur, peaks, mime}，取消则什么都不发生。 */
export function openVoiceRecorder({ onDone } = {}) {
  if (recorder) return;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    toast('这个浏览器不支持录音', 'err');
    return;
  }
  const wrap = document.createElement('div');
  wrap.className = 'voice-rec';
  wrap.innerHTML = `
    <div class="vr-card">
      <div class="vr-head"><b>录音</b><span class="vr-time" id="vrTime">0:00</span></div>
      <div class="vr-bars" id="vrBars" aria-hidden="true">${'<i></i>'.repeat(40)}</div>
      <div class="vr-hint">说完点「停止」。录音只留在这台设备，加密后随笔记一起走。</div>
      <div class="vr-act">
        <button type="button" class="btn ghost sm" id="vrCancel">取消</button>
        <button type="button" class="btn sm" id="vrStop">停止并保存</button>
      </div>
    </div>`;
  document.body.appendChild(wrap);

  const bars = [...wrap.querySelectorAll('#vrBars i')];
  const timeEl = wrap.querySelector('#vrTime');
  const state = { peaks: [], t0: performance.now(), stopped: false };

  const cleanup = () => {
    clearInterval(timer);
    clearTimeout(autoStop);
    state.stream?.getTracks().forEach((t) => t.stop());
    wrap.remove();
    recorder = null;
  };

  let stream = null;
  let mr = null;
  let ctx = null;
  let timer = 0;
  let autoStop = 0;

  wrap.querySelector('#vrCancel').onclick = () => {
    state.stopped = true;
    try { mr && mr.state !== 'inactive' && mr.stop(); } catch { /* 已经停了 */ }
    cleanup();
  };

  (async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      toast('没有拿到麦克风权限', 'err');
      cleanup();
      return;
    }
    state.stream = stream;
    const mime = pickMime();
    mr = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 24000 } : undefined);
    const chunks = [];

    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaStreamSource(stream);
      const an = ctx.createAnalyser();
      an.fftSize = 256;
      src.connect(an);
      const buf = new Uint8Array(an.frequencyBinCount);
      timer = setInterval(() => {
        const ms = performance.now() - state.t0;
        timeEl.textContent = fmt(ms);
        an.getByteFrequencyData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i];
        const lvl = Math.min(100, Math.round((sum / buf.length) * 2.2));
        state.peaks.push(lvl);
        bars.forEach((b, i) => {
          const v = state.peaks[state.peaks.length - bars.length + i];
          b.style.height = `${Math.max(6, v || 0)}%`;
          b.classList.toggle('on', (v || 0) > 46);
        });
      }, 90);
      autoStop = setTimeout(() => stop(), MAX_MS);
    } catch { /* 没有分析器也能录，只是没有实时柱状 */ }

    const stop = () => {
      if (state.stopped) return;
      state.stopped = true;
      try { mr.stop(); } catch { cleanup(); }
    };
    wrap.querySelector('#vrStop').onclick = stop;

    mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    mr.onstop = async () => {
      const dur = Math.round(performance.now() - state.t0);
      clearInterval(timer);
      const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
      cleanup();
      if (!blob.size) { toast('什么都没录到', 'err'); return; }
      if (blob.size > MAX_BYTES) { toast('这段太长了，超过 90 秒上限', 'err'); return; }
      const src = await new Promise((res) => {
        const r = new FileReader();
        r.onload = () => res(String(r.result || ''));
        r.onerror = () => res('');
        r.readAsDataURL(blob);
      });
      if (!src) { toast('录音读不出来', 'err'); return; }
      // 把电平压成 48 个点存下来：回放时画波形，不用再解音频
      const p = state.peaks.length ? state.peaks : [0];
      const peaks = Array.from({ length: 48 }, (_, i) => {
        const a = Math.floor((i / 48) * p.length);
        const b = Math.max(a + 1, Math.floor(((i + 1) / 48) * p.length));
        const seg = p.slice(a, b);
        return Math.max(6, Math.round(seg.reduce((x, y) => x + y, 0) / Math.max(1, seg.length)));
      });
      onDone?.({ src, dur, peaks, mime: blob.type });
    };

    mr.start();
  })();
  recorder = true;
}

/** 把一段录音画成可点的波形；容器里只需一个空 div。 */
export function mountVoicePlayer(host, voice) {
  if (!host || !voice || !voice.src) return;
  const dur = Math.max(1, Number(voice.dur) || 1000);
  host.innerHTML = `
    <button type="button" class="vp-play" aria-label="播放">${icon('play', 14)}</button>
    <div class="vp-wave" role="presentation">${(voice.peaks || Array(48).fill(20)).map((p) => `<i style="height:${Math.max(6, Math.min(100, p))}%"></i>`).join('')}</div>
    <span class="vp-time mono">${fmt(dur)}</span>
    <audio preload="metadata" src="${voice.src}"></audio>`;
  const btn = host.querySelector('.vp-play');
  const bars = [...host.querySelectorAll('.vp-wave i')];
  const time = host.querySelector('.vp-time');
  const audio = host.querySelector('audio');
  const paint = (p) => {
    const n = Math.round(p * bars.length);
    bars.forEach((b, i) => b.classList.toggle('on', i < n));
    time.textContent = `${fmt(p * dur)} / ${fmt(dur)}`;
  };
  const toggle = () => {
    if (audio.paused) { audio.play().catch(() => toast('这段录音放不出来', 'err')); }
    else audio.pause();
  };
  btn.onclick = toggle;
  audio.onplay = () => { btn.innerHTML = icon('pause', 14); };
  audio.onpause = () => { btn.innerHTML = icon('play', 14); };
  audio.onended = () => { btn.innerHTML = icon('play', 14); paint(0); };
  audio.ontimeupdate = () => paint(Math.min(1, audio.currentTime / (audio.duration || dur / 1000)));
  host.querySelector('.vp-wave').onclick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    try { audio.currentTime = p * (audio.duration || dur / 1000); } catch { /* 还没 metadata */ }
    paint(p);
  };
}
