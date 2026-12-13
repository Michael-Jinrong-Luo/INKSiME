// attachments.js — 附件盘点：看看笔记里内嵌的图到底占了多少、有没有同一张存了好几份。
// 这一版只读：不改正文、不删东西，只把「重复浪费」算清楚，并指到具体是哪几篇。
import { visibleNotes, list, getAsset, compactAssets, assetMap, dropAssets } from './store.js';
import { openSheet, toast, confirmDialog } from './ui.js';
import { markAch } from './achievements.js';
import { esc } from './utils.js';
import { icon } from './icons.js';

const RE = /data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+/g;

const bytesOf = (src) => {
  const i = src.indexOf(',');
  const b64 = i >= 0 ? src.slice(i + 1) : '';
  return Math.floor((b64.length * 3) / 4);
};

const hashOf = async (text) => {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    // 没有 SubtleCrypto（极少见）就退化成「长度 + 头尾」
    return `${text.length}-${text.slice(30, 46)}`;
  }
};

const ASSET_RE = /asset:([A-Za-z0-9-]+)/g;

/** 扫一遍所有可见笔记（外加收藏封面），按内容归组。 */
export async function scanAttachments() {
  const groups = new Map();
  let refs = 0;
  let totalBytes = 0;

  const add = async (src, ref, inline) => {
    const bytes = inline ? bytesOf(src) : (getAsset(ref.asset)?.bytes || 0);
    const key = inline ? `h:${await hashOf(src)}` : `a:${ref.asset}`;
    let g = groups.get(key);
    if (!g) {
      g = { hash: key, keyId: inline ? '' : ref.asset, src: inline ? src : (getAsset(ref.asset)?.src || ''), bytes, inline, refs: [] };
      groups.set(key, g);
    }
    g.refs.push(ref);
    refs++;
    totalBytes += bytes;
  };

  for (const n of visibleNotes()) {
    const body = String(n.body || '');
    if (!body.includes('data:image/') && !body.includes('asset:')) continue;
    const base = { kind: 'note', id: n.id, title: n.title || '无标题笔记' };
    const inline = body.match(RE) || [];
    for (const src of inline) await add(src, { ...base }, true);
    const ids = new Set([...body.matchAll(ASSET_RE)].map((m) => m[1]));
    for (const id of ids) {
      const times = (body.match(new RegExp(`asset:${id}(?![A-Za-z0-9-])`, 'g')) || []).length;
      for (let i = 0; i < times; i++) await add('', { ...base, asset: id }, false);
    }
  }
  for (const s of list('shelf')) {
    const cover = String(s.cover || '');
    if (!cover.startsWith('data:image/')) continue;
    await add(cover, { kind: 'shelf', id: s.id, title: s.title || '一条收藏' }, true);
  }

  // 仓里有、但没有任何正文引用的 —— 删笔记/删图之后留下的
  const usedIds = new Set([...groups.values()].filter((g) => !g.inline).map((g) => g.keyId).filter(Boolean));
  const orphans = Object.entries(assetMap())
    .filter(([id]) => !usedIds.has(id))
    .map(([id, a]) => ({ id, src: a.src, bytes: a.bytes || bytesOf(a.src || '') }))
    .sort((x, y) => y.bytes - x.bytes);
  const orphanBytes = orphans.reduce((n, x) => n + x.bytes, 0);

  const items = [...groups.values()].map((g) => ({
    ...g,
    refs: g.refs.slice(0, 30),
    used: g.refs.length,
    // 已经搬进附件仓的图只存一份，不存在「浪费」
    wasted: g.inline ? g.bytes * Math.max(0, g.refs.length - 1) : 0,
  })).sort((a, b) => b.wasted - a.wasted || b.bytes - a.bytes);

  return {
    items,
    unique: items.length,
    refs,
    totalBytes,
    wasted: items.reduce((n, x) => n + x.wasted, 0),
    dupes: items.filter((x) => x.used > 1).length,
    inlineCount: items.filter((x) => x.inline).length,
    orphans,
    orphanBytes,
  };
}

const attSize = (n) => (n >= 1024 * 1024
  ? `${(n / 1024 / 1024).toFixed(1)} MB`
  : (n >= 1024 ? `${Math.round(n / 1024)} KB` : `${Math.max(0, Math.round(n))} B`));

export function openAttachments(ctx) {
  openSheet({
    title: '附件',
    sub: '笔记里内嵌的图，占了多大、有没有重复',
    wide: true,
    body: `
      <div class="att-stats" id="attStats">正在数…</div>
      <div class="att-actions" id="attActions" hidden>
        <button type="button" class="btn sm" id="attCompact">合并重复</button>
        <span class="hint" id="attSaveHint"></span>
      </div>
      <div class="att-actions" id="attOrphan" hidden>
        <button type="button" class="btn ghost sm" id="attClean">清理未使用的附件</button>
        <span class="hint" id="attOrphanHint"></span>
      </div>
      <div class="att-filter" id="attFilter" hidden>
        <button type="button" data-f="all" class="on">全部</button>
        <button type="button" data-f="dup">只看重复</button>
      </div>
      <div class="att-list" id="attList"></div>`,
    onMount(sheet) {
      const statsEl = sheet.querySelector('#attStats');
      const listEl = sheet.querySelector('#attList');
      const filterEl = sheet.querySelector('#attFilter');
      let data = null;
      let filter = 'all';

      const draw = () => {
        if (!data) return;
        const rows = filter === 'dup' ? data.items.filter((x) => x.used > 1) : data.items;
        if (!rows.length) {
          listEl.innerHTML = `<div class="empty" style="padding:36px 12px"><div class="q">${
            filter === 'dup' ? '没有重复的图。' : '还没有内嵌的图片。'
          }</div></div>`;
          return;
        }
        listEl.innerHTML = rows.map((x, i) => `
          <article class="att-row${x.used > 1 ? ' is-dup' : ''}" style="--i:${Math.min(i, 10)}">
            <span class="att-thumb"><img src="${x.src}" alt="" loading="lazy"></span>
            <div class="att-main">
              <b>${attSize(x.bytes)}${x.used > 1 ? ` × ${x.used} 份` : ''}</b>
              <em>${x.used > 1 ? (x.inline ? `重复占了 ${attSize(x.wasted)}` : '多处共用这一份') : '只用在一条里'}</em>
              <div class="att-refs">
                ${x.refs.slice(0, 3).map((r) => `<button type="button" class="mini" data-ref="${r.kind}:${r.id}">${esc(r.title.slice(0, 14))}</button>`).join('')}
                ${x.used > 3 ? `<span class="hint">等 ${x.used} 处</span>` : ''}
              </div>
            </div>
            <button type="button" class="btn ghost sm" data-save="${i}">另存</button>
          </article>`).join('');

        listEl.querySelectorAll('[data-ref]').forEach((b) => {
          b.onclick = () => {
            const [kind, ...rest] = b.dataset.ref.split(':');
            const id = rest.join(':');
            if (kind === 'shelf') ctx.openShelf?.(id);
            else ctx.openNote?.(id);
          };
        });
        listEl.querySelectorAll('[data-save]').forEach((b) => {
          b.onclick = () => {
            const x = rows[Number(b.dataset.save)];
            const ext = (/image\/(\w+)/.exec(x.src) || [])[1] || 'png';
            const a = document.createElement('a');
            a.href = x.src;
            a.download = `inksime-${x.hash.slice(0, 6)}.${ext === 'jpeg' ? 'jpg' : ext}`;
            a.click();
            toast('已另存为文件');
          };
        });
      };

      const actionsEl = sheet.querySelector('#attActions');
      const orphanEl = sheet.querySelector('#attOrphan');
      const cleanBtn = sheet.querySelector('#attClean');
      const orphanHint = sheet.querySelector('#attOrphanHint');
      const compactBtn = sheet.querySelector('#attCompact');
      const saveHint = sheet.querySelector('#attSaveHint');

      const load = () => scanAttachments().then((d) => {
        data = d;
        statsEl.innerHTML = `
          <div><b>${d.unique}</b><span>张图</span></div>
          <div><b>${d.refs}</b><span>处引用</span></div>
          <div><b>${attSize(d.totalBytes)}</b><span>总占用</span></div>
          <div class="${d.wasted ? 'is-warn' : ''}"><b>${attSize(d.wasted)}</b><span>重复浪费</span></div>`;
        if (d.unique) filterEl.hidden = false;
        actionsEl.hidden = !(d.wasted > 0);
        if (d.wasted > 0) {
          compactBtn.textContent = `合并重复 · 省 ${attSize(d.wasted)}`;
          saveHint.textContent = `${d.inlineCount} 张图还是内嵌的`;
        }
        orphanEl.hidden = !(d.orphans.length > 0);
        if (d.orphans.length) {
          cleanBtn.textContent = `清理未使用 · ${d.orphans.length} 张（${attSize(d.orphanBytes)}）`;
          orphanHint.textContent = '删掉的笔记留下的，正文里已经没人引用';
        }
        if (!d.unique) {
          listEl.innerHTML = `<div class="empty" style="padding:44px 12px">
            <div class="q">还没有内嵌的图片。</div>
            <p class="hint">在笔记里粘贴或拖一张图，这里就会出现它。</p></div>`;
          return;
        }
        draw();
      }).catch(() => { statsEl.textContent = '数不出来，稍后再试。'; });

      cleanBtn.onclick = async () => {
        const ok = await confirmDialog({
          title: `删掉 ${data.orphans.length} 张没人引用的附件？`,
          body: `它们占 <b>${attSize(data.orphanBytes)}</b>，已经没有任何笔记或封面在用了。<br>删了就找不回来。`,
          confirmText: '删掉',
          danger: true,
        });
        if (!ok) return;
        cleanBtn.disabled = true;
        try {
          const n = dropAssets(data.orphans.map((x) => x.id));
          toast(`清掉了 ${n} 张，省下 ${attSize(data.orphanBytes)}`);
          await load();
        } finally {
          cleanBtn.disabled = false;
        }
      };

      compactBtn.onclick = async () => {
        const ok = await confirmDialog({
          title: '把重复的图合并成一份？',
          body: `同一张图只留一份，正文里改成引用。会挪动 ${data.inlineCount} 张内嵌图，<br>预计省下 <b>${attSize(data.wasted)}</b>。内容本身不会变。`,
          confirmText: '合并',
        });
        if (!ok) return;
        compactBtn.disabled = true;
        compactBtn.textContent = '合并中…';
        try {
          const r = compactAssets();
          if (r.moved) markAch('tidy');
          toast(`合并完成：${r.unique} 张图各存一份，省下 ${attSize(r.saved)}`);
          await load();
        } catch (e) {
          toast(e.message || '合并失败', 'err');
        } finally {
          compactBtn.disabled = false;
        }
      };

      load();

      filterEl.querySelectorAll('[data-f]').forEach((b) => {
        b.onclick = () => {
          filter = b.dataset.f;
          filterEl.querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('on', x === b));
          draw();
        };
      });
    },
  });
}
