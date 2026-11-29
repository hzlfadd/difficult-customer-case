/* Kotak dialog karakter (dock) di bagian bawah layar.
   Teks tampil dengan efek ketik; pembaca layar menerima kalimat utuh sekali saja. */
import { h, icon, ICONS, reduceMotion } from './dom.js';
import { CAST } from '../data/cast.js';
import { charImg } from './assets.js';

let collapsed = false;

export function createDock() {
  const img = h('img', { alt: '' });
  const name = h('span.dock-name');
  const text = h('p.dock-text', { 'aria-hidden': 'true' });
  const live = h('p.sr-only', { 'aria-live': 'polite' });
  const next = h('button.dock-next', { type: 'button' }, 'Lanjut', icon(ICONS.right));
  const toggle = h('button.dock-toggle', { type: 'button' });
  const box = h('div.dock-box', null, name, text, live, next);
  const el = h('section.dock', { 'aria-label': 'Dialog karakter', hidden: true }, h('div.dock-av', null, img), box, toggle);

  let queue = [], i = 0, timer = null, full = '';

  const setToggle = () => {
    el.classList.toggle('is-collapsed', collapsed);
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.setAttribute('aria-label', collapsed ? 'Tampilkan dialog' : 'Ciutkan dialog');
    toggle.replaceChildren(icon(collapsed ? ICONS.chevronUp : ICONS.chevronDown));
  };
  setToggle();

  function finish() {
    clearInterval(timer); timer = null;
    text.textContent = full;
    next.hidden = i >= queue.length - 1;
  }

  function show(n) {
    i = n;
    const [who, line] = queue[n];
    const c = CAST[who] || CAST.host;
    el.hidden = false;
    el.dataset.who = who;
    name.textContent = c.name;
    img.src = charImg(who);
    full = line;
    live.textContent = c.name + ': ' + line;
    next.hidden = true;
    clearInterval(timer);
    if (reduceMotion()) { finish(); return; }
    let k = 0;
    text.textContent = '';
    timer = setInterval(() => {
      k += 2;
      text.textContent = line.slice(0, k);
      if (k >= line.length) finish();
    }, 20);
  }

  box.addEventListener('click', e => {
    if (e.target.closest('.dock-next')) return;
    if (timer) finish();
  });
  next.addEventListener('click', () => { if (timer) finish(); else if (i < queue.length - 1) show(i + 1); });
  toggle.addEventListener('click', () => { collapsed = !collapsed; setToggle(); });

  return {
    el,
    play(lines) { if (!lines || !lines.length) { el.hidden = true; return; } queue = lines; show(0); },
    say(who, line) { queue = [[who, line]]; show(0); },
    hide() { clearInterval(timer); el.hidden = true; }
  };
}
