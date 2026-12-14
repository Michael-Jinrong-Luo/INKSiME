// midi.js — 一个够用的 SMF（.mid）解析器：只取音符，不碰音色。
// 支持 format 0 / 1，tempo 变化，running status，延音踏板（CC64）。
// 开放窗口：以后要支持更多控制器，在 handleMeta / handleChannel 里加分支即可。

const readVar = (d, p) => {
  let v = 0;
  let b = 0;
  do {
    b = d.getUint8(p++);
    v = (v << 7) | (b & 0x7f);
  } while (b & 0x80);
  return [v, p];
};

const str4 = (d, p) => String.fromCharCode(d.getUint8(p), d.getUint8(p + 1), d.getUint8(p + 2), d.getUint8(p + 3));

/**
 * 解析 MIDI 文件。
 * @param {ArrayBuffer} buf
 * @returns {{ notes: {midi:number,t:number,dur:number,vel:number}[], duration:number, name:string, tracks:number }}
 */
export function parseMidi(buf) {
  const d = new DataView(buf);
  if (d.byteLength < 14 || str4(d, 0) !== 'MThd') throw new Error('不是 MIDI 文件');

  const division = d.getUint16(12);
  if (division & 0x8000) throw new Error('SMPTE 时间格式暂不支持');
  const ppq = division || 480;
  const tracks = d.getUint16(10);
  const events = [];
  const tempos = [];
  let name = '';

  let p = 8 + d.getUint32(4);
  for (let ti = 0; ti < tracks && p + 8 <= d.byteLength; ti++) {
    const id = str4(d, p);
    const len = d.getUint32(p + 4);
    let q = p + 8;
    const end = Math.min(d.byteLength, q + len);
    if (id !== 'MTrk') { p = q + len; continue; }

    let tick = 0;
    let running = 0;
    while (q < end) {
      let delta;
      [delta, q] = readVar(d, q);
      tick += delta;
      if (q >= end) break;

      let status = d.getUint8(q);
      if (status & 0x80) q += 1;
      else status = running;

      if (status === 0xff) {
        running = 0;
        const type = d.getUint8(q); q += 1;
        let len2;
        [len2, q] = readVar(d, q);
        if (type === 0x51 && len2 === 3) {
          const us = (d.getUint8(q) << 16) | (d.getUint8(q + 1) << 8) | d.getUint8(q + 2);
          if (us > 0) tempos.push({ tick, us });
        } else if (type === 0x03 && len2 > 0 && !name) {
          let s = '';
          for (let i = 0; i < len2; i++) s += String.fromCharCode(d.getUint8(q + i));
          name = s.replace(/[^\x20-\x7e\u4e00-\u9fa5]/g, '').slice(0, 60);
        } else if (type === 0x2f) {
          q = end;
          break;
        }
        q += len2;
        continue;
      }

      if (status === 0xf0 || status === 0xf7) {
        running = 0;
        let len2;
        [len2, q] = readVar(d, q);
        q += len2;
        continue;
      }

      running = status;
      const type = status & 0xf0;
      const ch = status & 0x0f;
      if (type === 0x90 || type === 0x80) {
        const note = d.getUint8(q);
        const vel = d.getUint8(q + 1);
        q += 2;
        events.push({ tick, kind: type === 0x90 && vel > 0 ? 'on' : 'off', ch, note, vel });
      } else if (type === 0xa0 || type === 0xb0 || type === 0xe0) {
        const a = d.getUint8(q);
        const b = d.getUint8(q + 1);
        q += 2;
        if (type === 0xb0 && a === 64) events.push({ tick, kind: b >= 64 ? 'pedalOn' : 'pedalOff', ch });
      } else if (type === 0xc0 || type === 0xd0) {
        q += 1;
      } else {
        break;   // 认不出来的状态，放弃这一轨，别把整首弄坏
      }
    }
    p = p + 8 + len;
  }

  // 时间轴：把 tick 换成秒（tempo 变化按段累加）
  tempos.sort((a, b) => a.tick - b.tick);
  if (!tempos.length || tempos[0].tick !== 0) tempos.unshift({ tick: 0, us: 500000 });
  events.sort((a, b) => a.tick - b.tick || (a.kind === 'off' ? -1 : b.kind === 'off' ? 1 : 0));

  const secOf = (() => {
    let ti = 0;
    let lastTick = 0;
    let sec = 0;
    let us = tempos[0].us;
    return (tick) => {
      while (ti + 1 < tempos.length && tempos[ti + 1].tick <= tick) {
        sec += ((tempos[ti + 1].tick - lastTick) * us) / 1e6 / ppq;
        lastTick = tempos[ti + 1].tick;
        us = tempos[ti + 1].us;
        ti += 1;
      }
      return sec + ((tick - lastTick) * us) / 1e6 / ppq;
    };
  })();

  const open = new Map();
  const held = [];
  const notes = [];
  const pedal = new Map();

  for (const ev of events) {
    if (notes.length > 20000) break;
    const key = `${ev.ch}:${ev.note}`;
    if (ev.kind === 'on') {
      if (!open.has(key)) open.set(key, []);
      open.get(key).push({ t: secOf(ev.tick), vel: ev.vel, midi: ev.note });
    } else if (ev.kind === 'off') {
      const arr = open.get(key);
      if (!arr || !arr.length) continue;
      const on = arr.shift();
      const off = secOf(ev.tick);
      if (pedal.get(ev.ch)) held.push({ ...on, off, key });
      else notes.push({ midi: ev.note, t: on.t, dur: Math.max(0.06, off - on.t), vel: on.vel / 127 });
    } else if (ev.kind === 'pedalOn') {
      pedal.set(ev.ch, true);
    } else if (ev.kind === 'pedalOff') {
      pedal.set(ev.ch, false);
      for (let i = held.length - 1; i >= 0; i--) {
        if (held[i].key.split(':')[0] !== String(ev.ch)) continue;
        const h = held.splice(i, 1)[0];
        notes.push({ midi: Number(h.key.split(':')[1]), t: h.t, dur: Math.max(0.06, secOf(ev.tick) - h.t), vel: h.vel / 127 });
      }
    }
  }
  // 没等到 note-off 的，收在最后
  const endTick = events.length ? events[events.length - 1].tick : 0;
  const endSec = secOf(endTick) + 0.5;
  for (const arr of open.values()) {
    for (const on of arr) notes.push({ midi: on.midi, t: on.t, dur: Math.max(0.3, endSec - on.t), vel: on.vel / 127 });
  }
  const clean = notes.filter((n) => n.midi > 0).sort((a, b) => a.t - b.t);
  const duration = Math.max(endSec, ...clean.map((n) => n.t + n.dur), 0.5);
  return { notes: clean, duration: Math.min(duration, 900), name, tracks };
}

/** 从音符里猜个大概的「有几个声部」，用于设置里显示 */
export const midiSpan = (notes) => {
  if (!notes.length) return '';
  const lo = Math.min(...notes.map((n) => n.midi));
  const hi = Math.max(...notes.map((n) => n.midi));
  return `${notes.length} 音 · ${lo}–${hi}`;
};
