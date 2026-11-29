/* Beranda: judul, tombol mulai, karakter bergantian dengan gelembung bicara. */
import { h, icon, ICONS, reduceMotion } from '../core/dom.js';
import { store } from '../core/store.js';
import { initAudio, sfx } from '../core/audio.js';
import { HERO_LINES } from '../data/cast.js';
import { soundButton, helpButton } from './chrome.js';

const ORDER = ['leia', 'zoe', 'rian', 'host'];
const ALT = { leia: 'Leia, pelanggan yang sedang kesal', zoe: 'Zoe, service advisor', rian: 'Rian, mekanik', host: 'Host, pemandu belajar' };

export function homeScreen(go) {
  const started = store.state.done.length > 0 || store.state.cast.length > 0;
  const chars = ORDER.map((k, i) => h('img.hero-char', { src: `images/${k}.webp`, alt: ALT[k], class: i === 0 ? 'is-on' : '', 'aria-hidden': i === 0 ? null : 'true' }));
  const bubble = h('p.hero-bubble', { 'aria-hidden': 'true' });

  const start = h('button.btn.btn-start', { type: 'button' }, h('span.play', null, icon(ICONS.play)), started ? 'MULAI LAGI' : 'MULAI');
  start.addEventListener('click', () => { initAudio(); sfx.start(); go('karakter'); });
  const resume = started ? h('a.btn.btn-glass', { href: '#/peta', onclick: () => { initAudio(); sfx.click(); } }, 'Lanjutkan belajar', icon(ICONS.right)) : null;

  const el = h('section.screen.screen-home', { 'aria-labelledby': 'home-title' },
    h('img.screen-bg.kenburns', { src: 'images/background-1.webp', alt: '' }),
    h('div.home-shade'),
    h('div.home-actions', null, soundButton(), helpButton()),
    h('div.home-copy', null,
      h('p.home-eyebrow', null, 'Media belajar Customer Service otomotif'),
      h('h1#home-title.home-title', null, h('span', null, 'The Difficult'), h('span', null, 'Customer ', h('mark', null, 'Case'))),
      h('p.home-lead', null, 'Berlatih menghadapi pelanggan sulit di meja layanan bengkel bersama Zoe, Rian, dan Leia.'),
      h('div.home-cta', null, start, resume)),
    h('div.hero-stage', null, chars, bubble),
    h('aside.ticket', { 'aria-label': 'Tiket servis' },
      h('h2', null, 'Tiket servis #A-0412'),
      h('dl', null, h('dt', null, 'Janji selesai'), h('dd', null, '12.00'), h('dt', null, 'Sekarang'), h('dd', null, '15.00'), h('dt', null, 'Biaya tambahan'), h('dd', null, 'Belum konfirmasi')),
      h('span.ticket-late', null, 'Terlambat 3 jam')));

  let i = 0, timer = null;
  const show = n => {
    i = n;
    chars.forEach((c, k) => { c.classList.toggle('is-on', k === n); c.setAttribute('aria-hidden', k === n ? 'false' : 'true'); });
    bubble.classList.remove('is-on');
    setTimeout(() => { bubble.textContent = HERO_LINES[n][0]; bubble.classList.toggle('is-hot', !!HERO_LINES[n][1]); bubble.classList.add('is-on'); }, reduceMotion() ? 0 : 450);
  };
  show(0);
  if (!reduceMotion()) timer = setInterval(() => { if (!document.hidden) show((i + 1) % chars.length); }, 4800);

  return { el, destroy: () => clearInterval(timer) };
}
