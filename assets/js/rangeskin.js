// rangeskin.js — 一根自绘的滑块：原生 input 留着（点击/键盘/读屏），外面套一层墨色轨道。
// 关系图和设置页共用；样式仍在 CSS 的 .gx-range 里（名字沿用，避免动几百行样式）。
const SKINS = new WeakMap();

export function skinRange(input) {
  if (!input) return null;
  if (SKINS.has(input)) return SKINS.get(input);

  const wrap = document.createElement('span');
  wrap.className = 'gx-range';
  const parent = input.parentNode;
  parent.insertBefore(wrap, input);
  wrap.appendChild(input);

  const track = document.createElement('i');
  track.className = 'gx-range-track';
  const fill = document.createElement('i');
  fill.className = 'gx-range-fill';
  const ink = document.createElement('i');
  ink.className = 'gx-range-ink';
  track.appendChild(fill);
  track.appendChild(ink);

  const thumb = document.createElement('i');
  thumb.className = 'gx-range-thumb';
  wrap.appendChild(track);
  wrap.appendChild(thumb);

  const step = Number(input.dataset.ticks || 0);
  let ticks = [];
  if (step > 0) {
    const box = document.createElement('i');
    box.className = 'gx-range-ticks';
    const min0 = Number(input.min || 0);
    const max0 = Number(input.max || 100);
    for (let v = min0; v <= max0 + 1e-6; v += step) {
      const t = document.createElement('i');
      t.style.left = `${((v - min0) / (max0 - min0 || 1)) * 100}%`;
      box.appendChild(t);
    }
    wrap.appendChild(box);
    ticks = [...box.children];
  }

  const sync = () => {
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const v = Number(input.value);
    const p = max > min ? (v - min) / (max - min) : 0;
    wrap.style.setProperty('--p', String(Number((p * 100).toFixed(2))));
    if (ticks.length) {
      const i = Math.round((v - min) / step);
      const t = ticks[Math.max(0, Math.min(ticks.length - 1, i))];
      ticks.forEach((x) => x.classList.remove('on'));
      t.classList.add('on');
    }
  };

  let tickT = 0;
  const fade = () => {
    clearTimeout(tickT);
    tickT = setTimeout(() => ticks.forEach((x) => x.classList.remove('on')), 420);
  };

  input.addEventListener('input', () => { sync(); fade(); });
  input.addEventListener('pointerdown', () => wrap.classList.add('is-drag'));
  input.addEventListener('keydown', () => { sync(); fade(); });
  const stop = () => wrap.classList.remove('is-drag');
  window.addEventListener('pointerup', stop, true);
  window.addEventListener('pointercancel', stop, true);
  input.addEventListener('blur', stop);

  sync();
  const api = { sync, wrap };
  SKINS.set(input, api);
  return api;
}
