// musicpicker.js — 背景声选择器：先挑声源，再挑分组（作曲家 / 地点），最后挑曲目。
// 开放窗口：SOURCES 加一类、TRACKS 加 source/group，选择器自动多一层，不用改渲染。
import { esc } from './utils.js';
import { icon } from './icons.js';
import { openSheet, closeSheet, confirmDialog, toast } from './ui.js';
import {
  allTracks, currentId, currentTrack, playMusic, stopMusic,
  importFile, pickFileOnly, removeFile, listFiles,
} from './music.js';

export const SOURCES = [
  { id: 'ambience', name: '环境音', icon: 'cloud', desc: '雨、风、壁炉，现场生成' },
  { id: 'piano', name: '钢琴', icon: 'notes', desc: '公版曲目，按作曲家分' },
  { id: 'file', name: '我的录音', icon: 'upload', desc: '导入的 mp3 / 自己的录音' },
];

const mpTracksOf = (source) => allTracks().filter((t) => t.source === source);
const mpGroupsOf = (source) => {
  const map = new Map();
  for (const t of mpTracksOf(source)) map.set(t.group || '未分组', (map.get(t.group || '未分组') || 0) + 1);
  return [...map.entries()].map(([name, count]) => ({ name, count }));
};
const mpSourceOf = (id) => SOURCES.find((s) => s.id === id) || null;
const mpLabel = (t) => (t.composer ? `${t.composer} · ${t.title}` : t.title);

/** 打开选择器；ctx 只用来在导入后重绘设置页。 */
export function openMusicPicker(ctx) {
  const state = { source: '', group: '' };
  const body = `
    <div class="mp">
      <div class="mp-crumb" id="mpCrumb"></div>
      <div class="mp-body" id="mpBody"></div>
    </div>`;

  openSheet({
    title: '背景声',
    sub: '先选声源，再选作曲家或地点',
    body,
    footer: `<button type="button" class="btn ghost sm" id="mpImport">${icon('upload', 13)} 导入</button>
      <button type="button" class="btn ghost sm" id="mpStop">停止</button>
      <button type="button" class="btn sm" id="mpOk" style="margin-left:auto">好了</button>`,
    onMount(sheet) {
      const bodyEl = sheet.querySelector('#mpBody');
      const crumbEl = sheet.querySelector('#mpCrumb');

      const paint = (dir = 1) => {
        crumbEl.innerHTML = `
          <button type="button" class="mp-crumb-btn${state.source ? '' : ' on'}" data-crumb="0">全部</button>
          ${state.source ? `<i>›</i><button type="button" class="mp-crumb-btn${state.group ? '' : ' on'}" data-crumb="1">${esc(mpSourceOf(state.source)?.name || '')}</button>` : ''}
          ${state.group ? `<i>›</i><span class="mp-crumb-now">${esc(state.group)}</span>` : ''}`;
        crumbEl.querySelectorAll('[data-crumb]').forEach((b) => {
          b.onclick = () => {
            const lv = Number(b.dataset.crumb);
            if (lv === 0) { state.source = ''; state.group = ''; }
            else state.group = '';
            paint(-1);
          };
        });

        if (!state.source) {
          bodyEl.innerHTML = `<div class="mp-src">${SOURCES.map((s, i) => {
            const n = mpTracksOf(s.id).length;
            return `<button type="button" class="mp-src-card" data-src="${s.id}" style="--i:${i}">
              <span class="mp-src-ic">${icon(s.icon, 20)}</span>
              <span class="mp-src-main"><b>${s.name}</b><i>${s.desc}</i></span>
              <em class="mono">${n}</em>
            </button>`;
          }).join('')}</div><p class="mp-tip">环境音是现场生成的；钢琴按作曲家分，点进去再挑曲子。</p>`;
          bodyEl.querySelectorAll('[data-src]').forEach((b) => {
            b.onclick = () => { state.source = b.dataset.src; state.group = ''; paint(); };
          });
          return;
        }

        if (!state.group) {
          const groups = mpGroupsOf(state.source);
          const now = currentTrack();
          bodyEl.innerHTML = `<div class="mp-groups">${groups.map((g, i) => `
            <button type="button" class="mp-group" data-group="${esc(g.name)}" style="--i:${i}">
              <span class="mp-group-main"><b>${esc(g.name)}</b><i>${g.count} 首</i></span>
              ${now && now.group === g.name ? '<span class="mp-eq is-idle"><i></i><i></i><i></i></span>' : ''}
              <span class="mp-chev">${icon('chevR', 15)}</span>
            </button>`).join('') || `<p class="hint" style="padding:18px 4px">这一类还是空的。</p>`}</div>
            <p class="mp-tip">点一位作曲家 / 一个地点，再挑具体的曲子。</p>`;
          bodyEl.querySelectorAll('[data-group]').forEach((b) => {
            b.onclick = () => { state.group = b.dataset.group; paint(); };
          });
          return;
        }

        const rows = mpTracksOf(state.source).filter((t) => (t.group || '未分组') === state.group);
        bodyEl.innerHTML = `<div class="mp-tracks">${rows.map((t, i) => {
          const on = currentId() === t.key;
          return `<div class="mp-track${on ? ' on' : ''}" data-track="${esc(t.key)}" style="--i:${i}">
            <button type="button" class="mp-play" data-play="${esc(t.key)}" aria-label="${on ? '停止' : '播放'}">
              ${on ? icon('pause', 13) : icon('play', 13)}
            </button>
            <span class="mp-track-main"><b>${esc(t.title)}</b>
              <i>${esc(t.composer || t.group)}${t.builtin ? '' : ' · 本机'} · ${esc(t.meta)}</i></span>
            ${on ? '<span class="mp-eq"><i></i><i></i><i></i></span>' : ''}
            ${t.builtin ? '' : `<button type="button" class="mp-del" data-del="${esc(t.id)}" title="删掉">${icon('trash', 13)}</button>`}
          </div>`;
        }).join('') || `<p class="hint" style="padding:18px 4px">这里还没有曲子。</p>`}</div>
          <p class="mp-tip">只在这台机器上播放，不上传；本机曲目可以随时删。</p>`;

        bodyEl.querySelectorAll('[data-play]').forEach((b) => {
          b.onclick = async () => {
            const key = b.dataset.play;
            if (currentId() === key) { stopMusic(); paint(); return; }
            await playMusic(key);
            paint();
            ctx?.rerender?.();
          };
        });
        bodyEl.querySelectorAll('[data-del]').forEach((b) => {
          b.onclick = async (e) => {
            e.stopPropagation();
            const ok = await confirmDialog({ title: '删掉这首？', body: '只从这台机器移除，不影响别的。', confirmText: '删掉', danger: true });
            if (!ok) return;
            await removeFile(b.dataset.del);
            if (!mpTracksOf(state.source).length) { state.group = ''; }
            paint();
            ctx?.rerender?.();
          };
        });
      };

      paint();

      sheet.querySelector('#mpOk').onclick = () => closeSheet();
      sheet.querySelector('#mpStop').onclick = () => {
        stopMusic();
        paint();
        ctx?.rerender?.();
        toast('背景声停了');
      };
      sheet.querySelector('#mpImport').onclick = () => {
        closeSheet(true);
        importMusicFlow(ctx);
      };
    },
  });
}

/** 导入：先选文件，再让他把名称 / 声源 / 作曲家 / 地点补齐。 */
export async function importMusicFlow(ctx) {
  const file = await pickFileOnly();
  if (!file) return;
  openImportMeta(file, ctx);
}

/** 打开「补全信息」的表单；单独导出，测试与别的入口都能直接用。 */
export function openImportMeta(file, ctx) {
  const isMidi = /\.(mid|midi)$/i.test(file.name);
  const base = file.name.replace(/\.[^.]+$/, '').slice(0, 50);
  const guess = isMidi ? 'piano' : 'file';
  const meta = { source: guess, name: base, composer: '', place: '' };

  openSheet({
    title: '收进背景声',
    sub: isMidi ? 'MIDI 会按谱子分左右手弹' : '文件只留在这台机器上',
    body: `
      <div class="mi">
        <label class="mi-row"><span>名称</span>
          <input class="input" id="miName" maxlength="60" value="${esc(base)}" placeholder="给它起个名字"></label>
        <div class="mi-row"><span>声源</span>
          <div class="mi-seg" id="miSeg">
            ${SOURCES.map((s) => `<button type="button" data-src="${s.id}" class="${s.id === guess ? 'on' : ''}">${s.name}</button>`).join('')}
          </div>
        </div>
        <label class="mi-row"><span>作曲家</span>
          <input class="input" id="miComposer" maxlength="40" placeholder="可选，比如 肖邦"></label>
        <label class="mi-row"><span>分组 / 地点</span>
          <input class="input" id="miPlace" maxlength="40" placeholder="可选，比如 书房、雨、夜曲"></label>
        <p class="hint" style="margin:10px 0 0">这些信息只用来整理和查找；留空也能收，之后会归到「未分组」。</p>
      </div>`,
    footer: `<button type="button" class="btn ghost sm" id="miCancel">取消</button>
      <button type="button" class="btn sm" id="miSave" style="margin-left:auto">收下并播放</button>`,
    onMount(sheet) {
      sheet.querySelectorAll('#miSeg [data-src]').forEach((b) => {
        b.onclick = () => {
          meta.source = b.dataset.src;
          sheet.querySelectorAll('#miSeg [data-src]').forEach((x) => x.classList.toggle('on', x === b));
        };
      });
      sheet.querySelector('#miCancel').onclick = () => closeSheet();
      sheet.querySelector('#miSave').onclick = async () => {
        const name = sheet.querySelector('#miName').value.trim() || base;
        const composer = sheet.querySelector('#miComposer').value.trim();
        const place = sheet.querySelector('#miPlace').value.trim();
        const id = await importFile(file, { name, source: meta.source, composer, place });
        if (!id) return;
        closeSheet(true);
        await playMusic(`${isMidi ? 'mid' : 'file'}:${id}`);
        toast('收好了，正在放');
        ctx?.rerender?.();
      };
    },
  });
}

/** 设置页那行「现在播放」的字。 */
export function nowPlayingLabel() {
  const t = currentTrack();
  if (!t) return '关着';
  return mpLabel(t);
}

/** 给别处用：本机导入的曲目数量。 */
export const importedCount = () => listFiles().length;
