/* Kenali karakter: empat kartu, panel keterangan, dan ilustrasi besar. */
import { h, icon, ICONS } from '../core/dom.js';
import { store } from '../core/store.js';
import { sfx } from '../core/audio.js';
import { CAST, COL, ROLE_IN_CASE, CAST_INTRO } from '../data/cast.js';
import { createDock } from '../core/dialog.js';
import { topbar } from './chrome.js';

export function castScreen() {
  const dock = createDock();
  const name = h('h2.cast-name');
  const role = h('p.cast-role');
  const desc = h('p.cast-desc');
  const tags = h('ul.tags');
  const art = h('img.cast-art', { alt: '' });
  const keys = Object.keys(CAST);
  const cta = h('a.btn.btn-primary', { href: '#/peta' }, 'Buka Peta Belajar', icon(ICONS.right));

  const cards = keys.map(k => {
    const c = CAST[k];
    const b = h('button.cast-card', { type: 'button', 'aria-pressed': 'false', style: { '--c': COL[k] } },
      h('span.cast-face', null, h('img', { src: c.img, alt: '' })),
      h('span.cast-card-name', null, c.name),
      h('span.cast-card-role', null, c.role),
      icon(ICONS.check, 'cast-check'));
    if (store.state.cast.includes(k)) b.classList.add('is-seen');
    b.addEventListener('click', () => { sfx.click(); select(k, true); });
    return b;
  });

  function select(k, speak) {
    const c = CAST[k];
    cards.forEach((b, j) => { const on = keys[j] === k; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
    cards[keys.indexOf(k)].classList.add('is-seen');
    el.style.setProperty('--c', COL[k]);
    name.textContent = c.name; role.textContent = c.role; desc.textContent = ROLE_IN_CASE[k];
    tags.replaceChildren(...c.tags.map(t => h('li', null, t)));
    art.classList.remove('is-in'); void art.offsetWidth;
    art.src = c.img; art.alt = c.name + ', ' + c.role; art.classList.add('is-in');
    if (!speak) return;
    dock.say(k, c.intro);
    if (!store.state.cast.includes(k)) {
      store.update(s => { s.cast.push(k); });
      if (store.state.cast.length === keys.length) setTimeout(() => { dock.say('host', 'Semua sudah kamu kenal. Sekarang buka Peta Belajar.'); cta.classList.add('is-ready'); }, 2600);
    }
  }

  const el = h('section.screen.screen-cast', { 'aria-labelledby': 'cast-title' },
    h('img.screen-bg', { src: 'images/background-1.webp', alt: '' }),
    h('div.cast-shade'),
    topbar('karakter'),
    h('main.cast-main', null,
      h('div.cast-left', null,
        h('h1#cast-title.section-title', null, 'Kenali timmu'),
        h('p.section-sub', null, 'Ketuk tiap kartu untuk mendengar perkenalannya.'),
        h('div.cast-cards', null, cards),
        h('div.cast-panel', { 'aria-live': 'polite' }, h('div.cast-panel-head', null, name, role), h('h3.eyebrow', null, 'Peran dalam kasus'), desc, tags),
        h('div.cast-cta', null, cta)),
      h('figure.cast-figure', { 'aria-hidden': 'true' }, art)),
    dock.el);

  if (store.state.cast.length === keys.length) cta.classList.add('is-ready');
  select('host', false);
  dock.play(CAST_INTRO);
  return { el, destroy() {} };
}
