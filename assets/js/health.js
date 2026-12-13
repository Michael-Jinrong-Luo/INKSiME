// health.js — 身体轻记录：体重 / 睡眠 / 运动，一天一行，看趋势就够了。
// 不做卡路里、不做医疗建议，也不联网。
import { list, find, put, makeRecord, remove } from './store.js';
import { esc, todayISO, addDays, parseISO, WEEK_CN, num } from './utils.js';
import { icon } from './icons.js';
import { toast } from './ui.js';

const DAYS = 30;

const hlHead = (eyebrow, title, actions = '') => `<div class="page-head">
    <div class="ph-main"><div class="eyebrow">${esc(eyebrow)}</div><h1 class="page-title">${title}</h1></div>
    ${actions ? `<div class="ph-act">${actions}</div>` : ''}
  </div>`;

export const healthOn = (iso) => list('health').find((h) => h.date === iso) || null;

export function saveHealth(iso, patch) {
  const cur = healthOn(iso);
  const clean = {};
  for (const k of ['weight', 'sleep', 'exercise']) {
    const v = patch[k];
    if (v === '' || v === null || v === undefined) continue;
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0) clean[k] = Math.round(n * 10) / 10;
  }
  if (!Object.keys(clean).length) {
    if (cur) remove('health', cur.id);
    return null;
  }
  if (cur) return put('health', { ...cur, ...clean, updatedAt: Date.now() });
  return put('health', makeRecord('health', { date: iso, ...clean }));
}

const avg = (rows, key) => {
  const vals = rows.map((r) => Number(r[key])).filter((v) => Number.isFinite(v) && v > 0);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
};

const spark = (rows, key, color, invert = false) => {
  const pts = rows.map((r, i) => ({ i, v: Number(r[key]) })).filter((p) => Number.isFinite(p.v) && p.v > 0);
  if (pts.length < 2) return `<div class="hl-empty">还没两条，画不出线</div>`;
  const vals = pts.map((p) => p.v);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const W = 240;
  const H = 52;
  const x = (k) => (pts.length > 1 ? (k / (pts.length - 1)) * W : W / 2);
  const y = (v) => {
    const t = (v - min) / span;
    return H - 4 - (invert ? 1 - t : t) * (H - 8);
  };
  const d = pts.map((p, k) => `${k ? 'L' : 'M'}${x(k).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1];
  return `<svg class="hl-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
    <path d="${d}" fill="none" stroke="${color}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${x(pts.length - 1).toFixed(1)}" cy="${y(last.v).toFixed(1)}" r="2.2" fill="${color}"/>
  </svg>`;
};

export function renderHealth(ctx) {
  const today = todayISO();
  const rows = list('health').slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  const cur = healthOn(today) || {};
  const window30 = Array.from({ length: DAYS }, (_, i) => addDays(today, i - (DAYS - 1)));
  const map = new Map(rows.map((r) => [r.date, r]));
  const series = window30.map((d) => map.get(d) || { date: d });
  const monthKey = today.slice(0, 7);
  const monthRows = rows.filter((r) => String(r.date).startsWith(monthKey));
  const recent = window30.slice(-14).reverse();

  const html = `
    ${hlHead('Health · 身体记录', '健康',
      `<button class="btn sm" id="hToday">${icon('plus', 14)} 记今天</button>`)}
    <p class="page-sub">体重、睡眠、运动，一天一行。只记录和看趋势，不做卡路里。</p>

    <div class="card" style="margin-bottom:14px">
      <div class="hl-form">
        <label><span>体重</span><input class="input" id="hlW" type="number" step="0.1" min="0" inputmode="decimal" value="${cur.weight ?? ''}" placeholder="kg"></label>
        <label><span>睡眠</span><input class="input" id="hlS" type="number" step="0.1" min="0" max="24" inputmode="decimal" value="${cur.sleep ?? ''}" placeholder="小时"></label>
        <label><span>运动</span><input class="input" id="hlE" type="number" step="1" min="0" inputmode="numeric" value="${cur.exercise ?? ''}" placeholder="分钟"></label>
        <button class="btn sm" id="hlSave">${cur.date ? '保存今天' : '记下今天'}</button>
      </div>
      <p class="hint" id="hlHint" style="margin:8px 0 0">${cur.date ? '今天已经记过了，改完记得保存。' : '任意一项都可以留空。'}</p>
    </div>

    <div class="hl-stats">
      <div><b>${avg(monthRows, 'weight') ? avg(monthRows, 'weight').toFixed(1) : '—'}</b><span>本月均重 kg</span></div>
      <div><b>${avg(monthRows, 'sleep') ? avg(monthRows, 'sleep').toFixed(1) : '—'}</b><span>本月均睡 小时</span></div>
      <div><b>${avg(monthRows, 'exercise') ? Math.round(avg(monthRows, 'exercise')) : '—'}</b><span>本月日均 分钟</span></div>
    </div>

    <div class="card" style="margin-bottom:14px">
      <div class="hl-charts">
        <div class="hl-chart"><span class="hl-lab">体重 · 30 天</span>${spark(series, 'weight', 'var(--accent)')}</div>
        <div class="hl-chart"><span class="hl-lab">睡眠 · 30 天</span>${spark(series, 'sleep', 'var(--ink-2)')}</div>
        <div class="hl-chart"><span class="hl-lab">运动 · 30 天</span>${spark(series, 'exercise', 'var(--ink-3)')}</div>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>最近 14 天</h3></div>
      ${rows.length ? `<div class="hl-list">${recent.map((d) => {
        const r = map.get(d);
        const dt = parseISO(d);
        return `<div class="hl-row${r ? '' : ' empty'}">
          <span class="hl-date">${dt.getMonth() + 1}/${dt.getDate()}<i>周${WEEK_CN[dt.getDay()]}</i></span>
          <span class="hl-v">${r && r.weight ? `${Number(r.weight).toFixed(1)} kg` : '—'}</span>
          <span class="hl-v">${r && r.sleep ? `${Number(r.sleep).toFixed(1)} h` : '—'}</span>
          <span class="hl-v">${r && r.exercise ? `${Math.round(r.exercise)} min` : '—'}</span>
        </div>`;
      }).join('')}</div>` : `<p class="hint" style="margin:6px 0">还没有记录。上面填一次，这里就会长出来。</p>`}
    </div>`;

  return {
    html,
    bind(root) {
      const save = () => {
        const v = {
          weight: root.querySelector('#hlW').value.trim(),
          sleep: root.querySelector('#hlS').value.trim(),
          exercise: root.querySelector('#hlE').value.trim(),
        };
        const r = saveHealth(today, v);
        toast(r ? '今天记下了' : '今天的记录清空了');
        ctx.rerender();
      };
      root.querySelector('#hlSave').onclick = save;
      root.querySelectorAll('.hl-form input').forEach((el) => {
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } });
      });
      root.querySelector('#hToday').onclick = () => { root.querySelector('#hlW').focus(); };
    },
  };
}
