/* Model kursus: memberi ID pada setiap slide dan menentukan urutan maju/mundur.
   ID slide dipakai untuk progres dan URL, misalnya 1-3, 2-p, 2-g2-5, 3-0. */
import stage1 from './data/stage1.js';
import stage2 from './data/stage2.js';
import stage3 from './data/stage3.js';
import { OPEN_STAGES } from './config.js';
import { store } from './core/store.js';

const ICON = {
  1: '<path d="M3 5.5C5 4.5 8.5 4.5 12 6.5c3.5-2 7-2 9-1V19c-2-1-5.5-1-9 1-3.5-2-7-2-9-1z"/><path d="M12 6.5V20"/>',
  2: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  3: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4"/>'
};
const BLURB = {
  1: 'Peran Customer Service dan karakteristik pelayanan otomotif.',
  2: 'Service quality, menangani keluhan, dan berlatih memilih respons.',
  3: 'Hadapi satu pelanggan sulit dari awal sampai akhir, lalu lihat skormu.'
};

const byId = new Map();

function tag(s, stage, id, extra) {
  Object.assign(s, { id, stage }, extra);
  byId.set(id, s);
  return s;
}

function buildLinear(src) {
  const slides = src.slides.map((s, k) => tag(s, src.id, `${src.id}-${k}`, { group: null, pos: k }));
  return { id: src.id, title: src.title, icon: ICON[src.id], blurb: BLURB[src.id], slides, all: slides };
}

function buildGrouped(src) {
  const intro = src.intro.map((s, k) => tag(s, src.id, `${src.id}-i${k}`, { group: null, part: 'intro', pos: k }));
  const picker = tag(src.picker, src.id, `${src.id}-p`, { group: null, part: 'picker' });
  const groups = src.groups.map((g, gi) => ({
    n: g.n, d: g.d, ic: g.ic, index: gi,
    slides: g.slides.map((s, k) => tag(s, src.id, `${src.id}-g${gi}-${k}`, { group: gi, part: 'group', pos: k }))
  }));
  const outro = src.outro.map((s, k) => tag(s, src.id, `${src.id}-o${k}`, { group: null, part: 'outro', pos: k }));
  const all = [...intro, picker, ...groups.flatMap(g => g.slides), ...outro];
  return { id: src.id, title: src.title, icon: ICON[src.id], blurb: BLURB[src.id], intro, picker, groups, outro, all };
}

export const STAGES = [buildLinear(stage1), buildGrouped(stage2), buildLinear(stage3)];

export const getSlide = id => byId.get(id);
export const getStage = n => STAGES[n - 1];

/* ---------- status ---------- */
export const groupDone = g => g.slides.every(s => store.isDone(s.id));
export const allGroupsDone = st => st.groups.every(groupDone);

/* Slide yang dihitung untuk progres tahap (picker tidak dihitung). */
const countable = st => st.all.filter(s => s.part !== 'picker');
export function stageProgress(n) {
  const list = countable(getStage(n));
  const d = list.filter(s => store.isDone(s.id)).length;
  return { done: d, total: list.length, pct: Math.round(d / list.length * 100) };
}
export const stageFinished = n => { const st = getStage(n); const last = st.all[st.all.length - 1]; return store.isDone(last.id); };
export const stageLocked = n => n > 1 && !OPEN_STAGES.includes(n) && !stageFinished(n - 1) && stageProgress(n).done === 0;

/* Slide tempat melanjutkan sebuah tahap. */
export function resumeSlide(n) {
  const st = getStage(n);
  if (!st.groups) return (st.slides.find(s => !store.isDone(s.id)) || st.slides[0]).id;
  const introLeft = st.intro.find(s => !store.isDone(s.id));
  if (introLeft) return introLeft.id;
  if (allGroupsDone(st)) { const o = st.outro.find(s => !store.isDone(s.id)); return (o || st.picker).id; }
  return st.picker.id;
}

/* Label posisi untuk bar atas: { label, pos, total } */
export function position(s) {
  const st = getStage(s.stage);
  if (!st.groups) return { label: `Tahap ${st.id} · ${st.title}`, pos: s.pos + 1, total: st.slides.length };
  if (s.part === 'group') {
    const g = st.groups[s.group];
    return { label: `Sub-topik ${s.group + 1} · ${g.n}`, pos: s.pos + 1, total: g.slides.length };
  }
  return { label: `Tahap ${st.id} · ${st.title}`, pos: null, total: null };
}

/* ---------- navigasi ---------- */
/* Mengembalikan { id } untuk slide tujuan, { finish: n } di akhir tahap, atau { map: true }. */
export function neighbor(s, dir) {
  const st = getStage(s.stage);
  if (!st.groups) {
    const k = s.pos + dir;
    if (k < 0) return { map: true };
    if (k >= st.slides.length) return { finish: st.id };
    return { id: st.slides[k].id };
  }
  if (s.part === 'intro') {
    const k = s.pos + dir;
    if (k < 0) return { map: true };
    if (k >= st.intro.length) return { id: st.picker.id };
    return { id: st.intro[k].id };
  }
  if (s.part === 'picker') {
    if (dir < 0) return { id: st.intro[st.intro.length - 1].id };
    return allGroupsDone(st) ? { id: st.outro[0].id } : { blocked: 'Selesaikan semua sub-topik dulu untuk membuka ringkasan.' };
  }
  if (s.part === 'group') {
    const g = st.groups[s.group], k = s.pos + dir;
    if (k < 0 || k >= g.slides.length) return { id: st.picker.id };
    return { id: g.slides[k].id };
  }
  /* outro */
  const k = s.pos + dir;
  if (k < 0) return { id: st.picker.id };
  if (k >= st.outro.length) return { finish: st.id };
  return { id: st.outro[k].id };
}

/* Teks tombol Lanjut sesuai konteks. */
export function nextLabel(s) {
  const st = getStage(s.stage);
  if (s.part === 'picker') return 'Ringkasan';
  if (s.part === 'group' && s.pos === st.groups[s.group].slides.length - 1) return 'Sub-topik';
  const n = neighbor(s, 1);
  return n.finish ? 'Selesai' : 'Lanjut';
}
