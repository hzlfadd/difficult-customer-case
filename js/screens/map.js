/* Peta Belajar: tiga tahap dengan progres masing-masing. */
import { h, icon, ICONS } from '../core/dom.js';
import { sfx } from '../core/audio.js';
import { toast } from '../core/ui.js';
import { STAGES, stageProgress, stageLocked, stageFinished } from '../course.js';
import { MAP_INTRO } from '../data/cast.js';
import { createDock } from '../core/dialog.js';
import { topbar } from './chrome.js';

export function mapScreen(go, flash) {
  const dock = createDock();

  const cards = STAGES.map(st => {
    const p = stageProgress(st.id), locked = stageLocked(st.id), fin = stageFinished(st.id);
    const status = locked ? `Selesaikan Tahap ${st.id - 1}` : fin ? 'Selesai' : p.done ? `${p.pct}% selesai` : 'Belum dimulai';
    const cta = locked ? 'Terkunci' : fin ? 'Ulangi' : p.done ? 'Lanjutkan' : 'Mulai';
    const b = h('button.stage-card', { type: 'button', class: [locked && 'is-locked', fin && 'is-done', `stage-${st.id}`].filter(Boolean).join(' '), 'aria-disabled': locked ? 'true' : null },
      h('span.stage-top', null, h('span.stage-num', null, String(st.id)), icon(st.icon, 'stage-ic')),
      h('span.stage-label', null, 'Tahap ' + st.id),
      h('strong.stage-title', null, st.title),
      h('span.stage-blurb', null, st.blurb),
      h('span.stage-progress', null,
        h('span.bar', { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': p.pct, 'aria-label': 'Progres Tahap ' + st.id }, h('i', { style: { width: p.pct + '%' } })),
        h('span.stage-status', null, locked ? icon(ICONS.lock) : fin ? icon(ICONS.check) : null, status)),
      h('span.stage-cta', null, cta, locked ? null : icon(ICONS.right)));
    b.addEventListener('click', () => {
      if (locked) { sfx.bad(); toast(`Tahap ini terkunci. Selesaikan Tahap ${st.id - 1} dulu.`); return; }
      sfx.click(); go('tahap/' + st.id);
    });
    return b;
  });

  const el = h('section.screen.screen-map', { 'aria-labelledby': 'map-title' },
    h('img.screen-bg', { src: 'images/background-2.webp', alt: '' }),
    h('div.map-shade'),
    topbar('peta'),
    h('main.map-main', null,
      h('figure.map-host', { 'aria-hidden': 'true' }, h('img', { src: 'images/host.webp', alt: '' })),
      h('div.map-content', null,
        h('h1#map-title.section-title', null, 'Peta Belajar'),
        h('p.section-sub', null, 'Setiap tahap dimulai dari penjelasan, lalu contoh, baru latihan.'),
        h('div.stage-grid', null, cards))),
    dock.el);

  dock.play(flash ? [['host', flash]] : MAP_INTRO);
  return { el, destroy() {} };
}
