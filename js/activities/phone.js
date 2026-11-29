/* Praktik telepon: angkat telepon, lalu jawab tiga pertanyaan Leia secara berurutan. */
import { h, icon, ICONS } from '../core/dom.js';
import { sfx } from '../core/audio.js';

let ringTimer = null;
export const stopRing = () => { clearInterval(ringTimer); ringTimer = null; };

export function phone(ctx) {
  const { s } = ctx;
  const wrap = h('div.phone');
  stopRing();

  const summary = () => wrap.replaceChildren(
    h('div.call-done', null, icon(ICONS.phone, 'call-ic is-done'),
      h('h3', null, 'Panggilan selesai'),
      h('p', null, 'Kamu sudah menjawab ketiga pertanyaan Leia dengan tepat: mencatat keluhan, mengakui keterlambatan, dan meminta persetujuan biaya.')));

  if (ctx.done) { summary(); return [wrap]; }

  const answer = h('button.btn.btn-call', { type: 'button' }, icon(ICONS.phone), 'Angkat telepon');
  wrap.append(h('div.ringing', null,
    h('div.ring', { 'aria-hidden': 'true' }, icon(ICONS.phone, 'call-ic')),
    h('h3', null, 'Telepon masuk'),
    h('p', null, 'Pelanggan pertamamu menelepon ke meja layanan.'),
    answer));
  sfx.ring(); ringTimer = setInterval(sfx.ring, 2200);

  answer.addEventListener('click', () => {
    stopRing(); ctx.sfx.click();
    let sec = 0;
    const clock = h('small.call-time', null, 'Tersambung 00:00');
    const tick = setInterval(() => {
      if (!clock.isConnected) { clearInterval(tick); return; }
      sec++; clock.textContent = 'Tersambung 00:' + String(Math.min(sec, 59)).padStart(2, '0');
    }, 1000);
    const caller = h('div.caller', null, h('img', { src: 'images/leia.webp', alt: '' }), h('div', null, h('strong', null, 'Leia · Pelanggan'), clock));
    const stage = h('div.call-q');
    const dots = h('ol.call-steps', { 'aria-label': 'Pertanyaan' }, s.qs.map((_, k) => h('li', null, String(k + 1))));
    wrap.replaceChildren(caller, dots, stage);
    ctx.say('Pagi, Mbak. AC mobil saya kurang dingin dan ada bunyi di roda depan.', 'leia');

    const ask = qi => {
      const Q = s.qs[qi];
      [...dots.children].forEach((d, k) => { d.classList.toggle('is-on', k === qi); d.classList.toggle('is-done', k < qi); });
      const opts = Q.o.map((o, k) => h('button.opt', { type: 'button' }, h('b.opt-key', { 'aria-hidden': 'true' }, 'ABC'[k]), h('span.opt-text', null, o.t), h('span.sr-only.opt-state')));
      stage.replaceChildren(h('p.q', null, `Pertanyaan ${qi + 1} dari ${s.qs.length}: ${Q.q}`), h('div.opts', { role: 'group', 'aria-label': 'Pilihan respons' }, opts));
      opts.forEach((b, k) => b.addEventListener('click', () => {
        if (b.disabled) return;
        const o = Q.o[k];
        if (o.ok) {
          b.classList.add('is-good'); b.querySelector('.opt-state').textContent = 'Benar';
          opts.forEach(x => { x.disabled = true; });
          ctx.sfx.good(); ctx.say(o.fb);
          if (qi < s.qs.length - 1) setTimeout(() => stage.isConnected && ask(qi + 1), 1600);
          else { [...dots.children].forEach(d => d.classList.add('is-done')); ctx.complete(); setTimeout(() => stage.isConnected && summary(), 1800); }
        } else {
          b.classList.remove('is-bad'); void b.offsetWidth; b.classList.add('is-bad');
          ctx.sfx.bad(); ctx.say(o.fb);
          setTimeout(() => { b.classList.remove('is-bad'); b.classList.add('is-tried'); }, 1200);
        }
      }));
    };
    setTimeout(() => stage.isConnected && ask(0), 1400);
  });

  return [wrap];
}
