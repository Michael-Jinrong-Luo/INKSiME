// subscriptions.js — 把定期账单摊到未来 12 个月：哪个月最贵、每月固定支出多少。
import { recurringList } from './store.js';
import { esc, todayISO, money } from './utils.js';
import { openSheet, closeSheet } from './ui.js';

const p2 = (n) => String(n).padStart(2, '0');
const monthKey = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}`;
const monthLabel = (key) => `${Number(key.slice(5, 7))} 月`;

const bump = (iso, freq) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(1);
  d.setMonth(d.getMonth() + (freq === 'yearly' ? 12 : 1));
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-01`;
};

/** 未来 12 个月（含本月）里每一笔定期会落在哪个月。 */
export function projectRecurring(from = todayISO()) {
  const start = new Date(`${from}T00:00:00`);
  const horizon = new Date(start.getFullYear(), start.getMonth() + 12, 1);
  const months = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
    months.push({ key: `${d.getFullYear()}-${p2(d.getMonth() + 1)}`, label: `${d.getFullYear()}-${p2(d.getMonth() + 1)}`, total: 0, items: [] });
  }
  const index = new Map(months.map((m, i) => [m.key, i]));

  for (const r of recurringList()) {
    if (r.archived) continue;
    const amount = Math.max(0, Number(r.amount) || 0);
    if (!amount) continue;
    let cursor = String(r.next || from).slice(0, 10);
    if (!cursor || cursor < from) cursor = from;
    // 先把游标推到本月（或之后）
    let guard = 0;
    while (cursor && monthKey(new Date(`${cursor}T00:00:00`)) < months[0].key && guard++ < 60) {
      cursor = bump(cursor, r.freq);
    }
    let n = 0;
    while (cursor && n < 24) {
      const d = new Date(`${cursor}T00:00:00`);
      if (Number.isNaN(d.getTime()) || d >= horizon) break;
      const i = index.get(monthKey(d));
      if (i === undefined) { cursor = bump(cursor, r.freq); n += 1; continue; }
      months[i].items.push({ title: r.title || r.category || '定期', amount, day: Number(cursor.slice(8, 10)) });
      months[i].total += amount;
      cursor = bump(cursor, r.freq);
      n += 1;
    }
  }
  const totals = months.map((m) => m.total);
  const peak = totals.indexOf(Math.max(...totals));
  return {
    months,
    avg: totals.reduce((a, b) => a + b, 0) / (months.length || 1),
    total: totals.reduce((a, b) => a + b, 0),
    peak: peak >= 0 ? months[peak] : null,
  };
}

export function openSubsCalendar() {
  const data = projectRecurring();
  const has = data.total > 0;
  const max = Math.max(...data.months.map((m) => m.total), 1);

  openSheet({
    title: '往后 12 个月',
    sub: has ? `固定支出合计 ${money(data.total)} · 每月约 ${money(Math.round(data.avg))}` : '还没有定期账单',
    body: has ? `
      <div class="subs-top">
        <div><b>${money(Math.round(data.avg))}</b><span>每月平均</span></div>
        <div><b>${money(data.peak.total)}</b><span>最贵：${data.peak.label.replace('-', ' 年 ')} 月</span></div>
        <div><b>${data.months.filter((m) => m.total).length}</b><span>有账单的月份</span></div>
      </div>
      <div class="subs-list">
        ${data.months.map((m) => `<div class="subs-row${m.total ? '' : ' empty'}">
          <span class="subs-m">${m.label.replace('-', '.')}</span>
          <div class="subs-bar"><i style="width:${Math.round((m.total / max) * 100)}%"></i></div>
          <span class="subs-v mono">${m.total ? money(m.total) : '—'}</span>
          <div class="subs-items">${m.items.slice(0, 4).map((it) => `<span>${esc(it.title)}<i>${it.day}日</i></span>`).join('')}${m.items.length > 4 ? `<span class="hint">等 ${m.items.length} 笔</span>` : ''}</div>
        </div>`).join('')}
      </div>` : `<p class="hint" style="margin:8px 0">在账目里加一条「定期」，这里就会摊出未来 12 个月。</p>`,
    footer: `<span class="hint" style="margin-right:auto">按现有的定期账单推算，不会写入任何账目。</span><button class="btn sm" id="subsOk">好了</button>`,
    onMount(sheet) {
      sheet.querySelector('#subsOk').onclick = () => closeSheet();
    },
  });
}
