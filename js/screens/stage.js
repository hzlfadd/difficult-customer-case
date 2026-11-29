/* Layar tahap belajar. Tata letak grid: bar atas, kartu materi, dialog, navigasi.
   Kartu dan dialog berada di baris berbeda sehingga tidak pernah saling menutupi. */
import { h, icon, ICONS, $, reduceMotion } from '../core/dom.js';
import { store } from '../core/store.js';
import { sfx } from '../core/audio.js';
import { toast } from '../core/ui.js';
import { bgOf, charImg } from '../core/assets.js';
import { createDock } from '../core/dialog.js';
import { getSlide, getStage, position, neighbor, nextLabel, stageProgress } from '../course.js';
import { ACTIVITIES, NO_CHAR } from '../activities/index.js';
import { stopRing } from '../activities/phone.js';
import { soundButton, helpButton } from './chrome.js';

export function stageScreen(stageN, nav) {
  const st = getStage(stageN);
  const dock = createDock();
  const bgA = h('img.screen-bg', { alt: '' }), bgB = h('img.screen-bg', { alt: '' });
  const crumb = h('p.scene-crumb');
  const where = h('p.scene-where');
  const fill = h('i');
  const meter = h('span.bar', { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100 }, fill);
  const count = h('span.scene-count');
  const title = h('h2.card-title', { tabindex: '-1' });
  const body = h('div.card-body');
  const card = h('article.card', { 'aria-labelledby': 'card-title' }, title, body);
  title.id = 'card-title';
  const charEl = h('img', { alt: '' });
  const figure = h('figure.scene-char', { 'aria-hidden': 'true' }, charEl);
  const prev = h('button.nav-btn.nav-prev', { type: 'button', 'aria-label': 'Slide sebelumnya' }, icon(ICONS.left), h('span.lbl', null, 'Kembali'));
  const nextTx = h('span', null, 'Lanjut');
  const next = h('button.nav-btn.nav-next', { type: 'button' }, nextTx, icon(ICONS.right));

  const el = h('section.screen.screen-stage', { 'aria-label': `Tahap ${st.id}: ${st.title}` },
    bgA, bgB, h('div.scene-shade'),
    h('header.scene-top', null,
      h('a.btn.btn-glass.btn-sm.scene-menu', { href: '#/peta', 'aria-label': 'Kembali ke Peta Belajar' }, icon(ICONS.menu), h('span.lbl', null, 'Peta Belajar')),
      h('div.scene-titles', null, crumb, where),
      h('div.scene-progress', null, meter, count),
      h('div.scene-actions', null, soundButton(), helpButton())),
    h('main.scene-main', null, card, figure),
    dock.el,
    h('nav.scene-nav', { 'aria-label': 'Navigasi slide' }, prev, next));

  let s = null, front = bgA;

  const updateNav = () => {
    const done = store.isDone(s.id);
    const ready = s.part === 'picker' ? done : done;
    next.classList.toggle('is-ready', ready);
    next.setAttribute('aria-disabled', String(!ready && s.part !== 'picker'));
    nextTx.textContent = nextLabel(s);
    const p = position(s);
    if (p.pos) {
      count.textContent = `${p.pos} / ${p.total}`;
      const pct = Math.round(p.pos / p.total * 100);
      fill.style.width = pct + '%'; meter.setAttribute('aria-valuenow', pct);
      meter.setAttribute('aria-label', `Slide ${p.pos} dari ${p.total}`);
    } else {
      const sp = stageProgress(st.id);
      count.textContent = sp.pct + '%';
      fill.style.width = sp.pct + '%'; meter.setAttribute('aria-valuenow', sp.pct);
      meter.setAttribute('aria-label', `Progres tahap ${sp.pct} persen`);
    }
  };

  const go = (target, dir) => nav.slide(stageN, target, dir);

  function step(dir) {
    const n = neighbor(s, dir);
    if (dir > 0 && s.part !== 'picker' && !store.isDone(s.id)) {
      sfx.bad(); toast('Selesaikan aktivitas di slide ini dulu, lalu lanjut.'); return;
    }
    if (n.blocked) { sfx.bad(); toast(n.blocked); return; }
    sfx.click();
    if (n.map) nav.map();
    else if (n.finish) finishStage();
    else go(n.id, dir);
  }

  function finishStage() {
    sfx.good();
    nav.map(stageN < 3 ? `Bagus! Tahap ${stageN} selesai. Pilih Tahap ${stageN + 1} untuk lanjut.` : 'Kamu sudah menyelesaikan semua tahap. Boleh mengulang tahap mana pun untuk memperkuat pemahaman.');
    toast(stageN < 3 ? `Tahap ${stageN} selesai!` : 'Selamat! Semua tahap sudah kamu selesaikan.');
  }

  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));

  function setBg(src) {
    if (front.getAttribute('src') === src) return;
    const back = front === bgA ? bgB : bgA;
    back.src = src;
    back.classList.add('is-front'); front.classList.remove('is-front');
    front = back;
  }

  function show(id, dir = 0) {
    stopRing();
    s = getSlide(id);
    if (!s || s.stage !== stageN) { nav.slide(stageN, null); return; }
    setBg(bgOf(s.bg));
    const p = position(s);
    crumb.textContent = `Tahap ${st.id} · ${st.title}`;
    where.textContent = p.label.startsWith('Sub-topik') ? p.label : '';
    where.hidden = !where.textContent;
    title.textContent = s.t;

    const showChar = !!s.c && !NO_CHAR.has(s.ty);
    el.classList.toggle('has-char', showChar);
    if (showChar) charEl.src = charImg(s.c);

    let said = false;
    const ctx = {
      s, store, sfx, toast,
      get done() { return store.isDone(s.id); },
      complete() { store.complete(s.id); updateNav(); },
      say(text, who = 'host') { said = true; dock.say(who, text); },
      play(lines) { said = true; dock.play(lines); },
      next: () => step(1),
      toPicker: () => go(st.picker.id, -1),
      toSlide: target => go(target, 0),
      finishStage
    };
    const render = ACTIVITIES[s.ty];
    body.replaceChildren(...[].concat(render ? render(ctx) : h('p', null, 'Jenis slide tidak dikenal: ' + s.ty)).filter(Boolean));
    body.scrollTop = 0;
    card.dataset.ty = s.ty;
    if (!said) dock.play(s.d);

    if (!reduceMotion()) {
      card.classList.remove('enter-next', 'enter-prev', 'enter-fade');
      void card.offsetWidth;
      card.classList.add(dir > 0 ? 'enter-next' : dir < 0 ? 'enter-prev' : 'enter-fade');
    }
    updateNav();
    title.focus({ preventScroll: true });
  }

  const unsub = store.onChange(() => s && updateNav());
  const onKey = e => {
    if (e.target.closest('input,textarea,select,dialog') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  };
  addEventListener('keydown', onKey);

  return { el, stage: stageN, show, destroy() { stopRing(); unsub(); removeEventListener('keydown', onKey); } };
}
