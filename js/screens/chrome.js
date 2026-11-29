/* Elemen bersama: bar atas layar pengantar, tombol suara, dan tombol bantuan. */
import { h, icon, ICONS, $ } from '../core/dom.js';
import { store } from '../core/store.js';
import { initAudio } from '../core/audio.js';

export function soundButton() {
  const b = h('button.icon-btn', { type: 'button' });
  const render = () => {
    const on = store.state.sound;
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? 'Matikan suara' : 'Nyalakan suara');
    b.title = on ? 'Suara menyala' : 'Suara mati';
    b.replaceChildren(icon(on ? ICONS.sound : ICONS.mute));
  };
  b.addEventListener('click', () => { initAudio(); store.update(s => { s.sound = !s.sound; }); render(); });
  render();
  return b;
}

export function helpButton() {
  return h('button.icon-btn', { type: 'button', 'aria-label': 'Bantuan', title: 'Bantuan', onclick: () => $('#help').showModal() }, icon(ICONS.help));
}

/* Bar atas untuk Karakter dan Peta Belajar. active: 'karakter' | 'peta' */
export function topbar(active) {
  const tab = (key, label, ic) => h('a.tab', { href: '#/' + key, 'aria-current': active === key ? 'page' : null }, icon(ic), h('span', null, label));
  return h('header.topbar', null,
    h('a.brand', { href: '#/', 'aria-label': 'The Difficult Customer Case, ke beranda' },
      h('span.brand-mark', { 'aria-hidden': 'true' }, 'DCC'),
      h('span.brand-name', null, 'The Difficult Customer Case')),
    h('nav.tabs', { 'aria-label': 'Menu utama' }, tab('karakter', 'Karakter', ICONS.users), tab('peta', 'Peta Belajar', ICONS.map)),
    h('div.topbar-actions', null, soundButton(), helpButton()));
}
