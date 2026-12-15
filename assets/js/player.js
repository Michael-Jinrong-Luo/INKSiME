// player.js — 顶栏的迷你播放条：上一首 / 暂停 / 下一首 / 进度可点。
// 只读 music.js 的状态，不自己存任何东西；以后加「音量」「循环模式」也只动这里。
import { esc } from './utils.js';
import { icon } from './icons.js';
import {
  getPlayback, toggleMusic, stepTrack, seekPlayback, onMusic,
} from './music.js';
import { openMusicPicker } from './musicpicker.js';

let plHost = null;
let plCtx = null;
let plTimer = 0;
let plUnsub = null;
let plLastKey = '';
let plLastPaused = null;

const plFmt = (s) => {
  const n = Math.max(0, Math.floor(Number(s) || 0));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
};

function plPaint(force = false) {
  if (!plHost) return;
  const pb = getPlayback();
  if (!pb) {
    if (!force && plLastKey === '') return;
    plLastKey = '';
    plLastPaused = null;
    plHost.innerHTML = `<button type="button" class="np-off" data-np="pick" title="背景声">
      ${icon('play', 12)}<span>背景声</span></button>`;
    return;
  }
  if (!force && pb.key === plLastKey && pb.paused === plLastPaused) return;
  plLastKey = pb.key;
  plLastPaused = pb.paused;
  const swap = force ? '' : ' is-swap';
  plHost.innerHTML = `<div class="np${pb.paused ? ' is-paused' : ''}${swap}">
    <button type="button" class="np-btn" data-np="prev" aria-label="上一首" title="上一首">${icon('chevL', 13)}</button>
    <button type="button" class="np-btn np-toggle" data-np="toggle" aria-label="${pb.paused ? '继续' : '暂停'}" title="${pb.paused ? '继续' : '暂停'}">${icon(pb.paused ? 'play' : 'pause', 13)}</button>
    <button type="button" class="np-btn" data-np="next" aria-label="下一首" title="下一首">${icon('chevR', 13)}</button>
    <button type="button" class="np-main" data-np="pick" title="打开背景声选择">
      <b class="np-title">${esc(pb.title || '背景声')}</b>
      <span class="np-bar" data-np="bar"><i class="np-fill"></i></span>
    </button>
    <span class="np-time mono">${pb.kind === 'noise' ? '环境音' : '0:00 / 0:00'}</span>
    <span class="np-eq" aria-hidden="true"><i></i><i></i><i></i></span>
  </div>`;
  plTick();
}

function plTick() {
  if (!plHost) return;
  const pb = getPlayback();
  if (!pb) return;
  const fill = plHost.querySelector('.np-fill');
  const time = plHost.querySelector('.np-time');
  if (pb.kind === 'noise') {
    if (time) time.textContent = '环境音';
    if (fill) fill.style.width = '100%';
    return;
  }
  const p = pb.duration > 0 ? Math.min(1, pb.elapsed / pb.duration) : 0;
  if (fill) fill.style.width = `${(p * 100).toFixed(2)}%`;
  if (time) time.textContent = `${plFmt(pb.elapsed)} / ${plFmt(pb.duration)}`;
}

function plClick(e) {
  const b = e.target.closest('[data-np]');
  if (!b) return;
  const act = b.dataset.np;
  if (act === 'pick') { openMusicPicker(plCtx); return; }
  if (act === 'prev') { stepTrack(-1); return; }
  if (act === 'next') { stepTrack(1); return; }
  if (act === 'toggle') { toggleMusic(); return; }
  if (act === 'bar') {
    const r = b.getBoundingClientRect();
    if (r.width > 0) seekPlayback((e.clientX - r.left) / r.width);
  }
}

/** 顶栏挂载一次；之后随播放状态自己重绘。 */
export function initPlayer(el, ctx) {
  plHost = el;
  plCtx = ctx;
  if (!plHost) return;
  if (!plHost.dataset.npBound) {
    plHost.addEventListener('click', plClick);
    plHost.dataset.npBound = '1';
  }
  if (plUnsub) plUnsub();
  plUnsub = onMusic(() => plPaint());
  clearInterval(plTimer);
  plTimer = setInterval(plTick, 250);
  plPaint(true);
}
