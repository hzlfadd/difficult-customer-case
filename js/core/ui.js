/* Notifikasi singkat (toast). */
import { $ } from './dom.js';

let timer;
export function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(timer);
  timer = setTimeout(() => t.classList.remove('is-on'), 2800);
}
