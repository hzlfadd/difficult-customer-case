/* Kartu yang dibuka satu per satu (cards). Selesai setelah semua kartu dibuka. */
import { h, icon, ICONS } from '../core/dom.js';

const PALETTE = [['#38A6FF', '#0B6CC2'], ['#2BD1B3', '#0A8F7A'], ['#FFB547', '#D96A06'], ['#B58CFF', '#6F45D1'], ['#FF7A8A', '#C93A52']];

export function cards(ctx) {
  const { s } = ctx;
  const items = s.it;
  const seen = new Set(ctx.done ? items.map((_, k) => k) : []);
  const panel = h('div.reveal', { role: 'region', 'aria-live': 'polite', 'aria-label': 'Penjelasan kartu' },
    h('p.reveal-empty', null, ctx.done ? 'Semua kartu sudah dibuka. Ketuk kartu mana pun untuk membacanya lagi.' : 'Ketuk satu kartu untuk membukanya.'));
  const grid = h('div.tiles', { class: 'tiles-' + items.length });

  const tiles = items.map((d, k) => {
    const [a1, a2] = PALETTE[k % PALETTE.length];
    const b = h('button.tile', { type: 'button', 'aria-pressed': 'false', style: { '--a1': a1, '--a2': a2 } },
      icon(d.ic, 'tile-ic'),
      h('span.tile-name', null, d.n),
      h('span.tile-sub', null, d.id),
      icon(ICONS.check, 'tile-check'));
    if (seen.has(k)) b.classList.add('is-seen');
    b.addEventListener('click', () => {
      tiles.forEach(t => { t.classList.remove('is-active'); t.setAttribute('aria-pressed', 'false'); });
      b.classList.add('is-active', 'is-seen');
      b.setAttribute('aria-pressed', 'true');
      ctx.sfx.click();
      panel.style.setProperty('--a1', a1); panel.style.setProperty('--a2', a2);
      panel.replaceChildren(
        h('div.reveal-head', null, h('strong', null, d.n), h('em', null, d.id)),
        h('p.reveal-desc', { html: d.d }),
        h('div.reveal-ex', null, h('span', null, 'Contoh di bengkel'), h('p', { html: d.e })));
      panel.classList.remove('is-in'); void panel.offsetWidth; panel.classList.add('is-in');
      seen.add(k);
      if (seen.size === items.length && !ctx.done) { ctx.say(s.fn); ctx.complete(); }
    });
    return b;
  });
  grid.append(...tiles);

  return [
    s.lead ? h('p.lead', { html: s.lead }) : null,
    s.q ? h('p.q', { html: s.q }) : null,
    grid, panel
  ];
}
