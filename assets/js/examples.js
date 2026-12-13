// examples.js — 空页面上的「填入一条示例」：一条真记录，随时可删。
// 只写各模块自己的字段，不碰设置、不建板子。
import { put, makeRecord, upsertJournal } from './store.js';
import { todayISO } from './utils.js';

const SAMPLE = {
  note: () => put('notes', makeRecord('notes', {
    title: '楼下那棵树的影子',
    body: '下午三点，树影正好铺到窗台上。\n\n想记下来，是因为它每天都在，但我今天才第一次看见。',
    tags: ['示例'],
    pinned: false,
  })),
  todo: () => put('todos', makeRecord('todos', {
    title: '把阳台的灯换成暖光的',
    status: 'todo',
    priority: 1,
    due: todayISO(),
    note: '顺便把灯罩擦一下',
  })),
  journal: () => upsertJournal(todayISO(), {
    body: '今天风很大。走在路上，梧桐叶被吹得翻了个面，露出浅色的背面。\n\n没做什么正事，但心情还行。',
  }),
  habit: () => put('habits', makeRecord('habits', { name: '喝水', history: {} })),
  ledger: () => put('ledger', makeRecord('ledger', {
    date: todayISO(), type: 'expense', amount: 24, category: '吃饭',
    note: '楼下的面', pay: '', time: '', place: '', people: '',
  })),
  shelf: () => put('shelf', makeRecord('shelf', {
    kind: 'book', title: '夜航西飞', creator: '柏瑞尔·马卡姆',
    status: 'doing', rating: 0, note: '读到第三章。她写飞行，其实在写自由。', url: '',
  })),
};

export const EXAMPLE_KINDS = Object.keys(SAMPLE);

export function seedExample(kind) {
  const fn = SAMPLE[kind];
  if (!fn) return false;
  fn();
  return true;
}
