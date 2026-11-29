/* Progres belajar yang disimpan di browser (localStorage). */
import { STORAGE_KEY, WHO_KEY } from '../config.js';

const fresh = () => ({
  v: 8,
  done: [],          // id slide yang selesai
  answers: {},       // jawaban tertulis: { judulSlide: teks }
  quiz: {},          // kuis sub-topik 3: { nomorSoal: 0|20 }
  mood: {},          // indikator emosi per slide ch bermood
  kase: { pick: {}, log: {}, score: 0, mood: 20 }, // Kasus Akhir
  att: 1,            // percobaan Kasus Akhir
  cast: [],          // karakter yang sudah dikenal
  sound: true
});

let state = load();
const doneSet = new Set(state.done);
const listeners = new Set();

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (d && d.v === 8) return Object.assign(fresh(), d);
  } catch (e) { /* abaikan data rusak */ }
  return fresh();
}

function save() {
  state.done = [...doneSet];
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* penyimpanan penuh atau diblokir */ }
  listeners.forEach(fn => fn());
}

export const store = {
  get state() { return state; },
  isDone: id => doneSet.has(id),
  complete(id) { if (doneSet.has(id)) return false; doneSet.add(id); save(); return true; },
  uncomplete(ids) { [].concat(ids).forEach(id => doneSet.delete(id)); save(); },
  update(fn) { fn(state); save(); },
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  reset() {
    state = fresh(); doneSet.clear();
    try { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(WHO_KEY); localStorage.removeItem('dcc.progress.v7'); } catch (e) {}
    listeners.forEach(fn => fn());
  },
  get who() {
    try { const w = JSON.parse(localStorage.getItem(WHO_KEY) || 'null'); if (w && w.nama) return w; } catch (e) {}
    return { nama: '', kelas: '' };
  },
  set who(w) { try { localStorage.setItem(WHO_KEY, JSON.stringify(w)); } catch (e) {} }
};
