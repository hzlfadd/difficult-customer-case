/* Mencocokkan / mengurutkan (match) dan aktivitas kunci kontak (key).
   Bisa diseret, atau diketuk: pilih kartu lalu pilih kotaknya. Semua elemen adalah tombol, jadi bisa dipakai dengan keyboard. */
import { h, icon, ICONS, shuffle, reduceMotion } from '../core/dom.js';

function board(ctx, pairs, decoys, onAllPlaced) {
  const chips = shuffle(pairs.map((p, j) => [p[0], j]).concat(decoys.map(t => [t, -1])))
    .map(([label, t]) => h('button.chip', { type: 'button', 'aria-pressed': 'false', dataset: { t } }, h('span', { html: label })));
  const drops = pairs.map((p, j) => h('button.drop', { type: 'button', dataset: { t: j } }, h('span.drop-label', { html: p[1] })));
  const tray = h('div.match-tray', { role: 'group', 'aria-label': 'Kartu yang bisa dipasang' }, chips);
  const targets = h('div.match-targets', { role: 'group', 'aria-label': 'Kotak tujuan' }, drops);
  const root = h('div.match', null, tray, targets);
  let selected = null, placed = 0;

  const select = c => {
    chips.forEach(x => { x.classList.remove('is-selected'); x.setAttribute('aria-pressed', 'false'); });
    selected = c;
    root.classList.toggle('has-selection', !!c);
    if (c) { c.classList.add('is-selected'); c.setAttribute('aria-pressed', 'true'); }
  };

  const place = (c, d, silent) => {
    /* kartu asli (tombol) dilepas dari baki; kotak tujuan menampilkan salinannya sebagai teks biasa */
    d.append(h('span.chip.is-placed', { html: c.firstElementChild.outerHTML }));
    c.classList.add('is-placed');
    c.remove();
    d.classList.add('is-ok'); d.disabled = true;
    d.setAttribute('aria-label', d.textContent.trim() + ' (terpasang)');
    placed++;
    root.classList.toggle('few', chips.filter(x => x.isConnected && x.dataset.t !== '-1').length <= 2);
    if (!silent && !reduceMotion()) {
      for (let q = 0; q < 8; q++) {
        const sp = h('i.spark'), an = q / 8 * Math.PI * 2;
        sp.style.setProperty('--dx', Math.cos(an) * 46 + 'px');
        sp.style.setProperty('--dy', Math.sin(an) * 30 + 'px');
        d.append(sp); setTimeout(() => sp.remove(), 700);
      }
    }
  };

  const tryDrop = (c, d) => {
    if (!c || !d || c.classList.contains('is-placed')) return;
    if (c.dataset.t === d.dataset.t) {
      place(c, d);
      select(null);
      ctx.sfx.click();
      if (placed === pairs.length) onAllPlaced();
    } else {
      c.classList.remove('is-wrong'); void c.offsetWidth; c.classList.add('is-wrong');
      ctx.sfx.bad();
      if (ctx.s.no) ctx.say(ctx.s.no);
    }
  };

  if (ctx.done) {
    pairs.forEach((_, j) => { const c = chips.find(x => x.dataset.t === String(j)); place(c, drops[j], true); });
    chips.filter(x => x.dataset.t === '-1').forEach(x => { x.disabled = true; x.classList.add('is-decoy'); });
  }

  /* ketuk / keyboard */
  chips.forEach(c => c.addEventListener('click', () => {
    if (c.dataset.dragged) { delete c.dataset.dragged; return; }
    if (c.classList.contains('is-placed')) return;
    select(selected === c ? null : c);
  }));
  drops.forEach(d => d.addEventListener('click', () => { if (selected) tryDrop(selected, d); }));

  /* seret dengan mouse atau jari */
  chips.forEach(c => c.addEventListener('pointerdown', e => {
    if (c.classList.contains('is-placed') || e.button > 0) return;
    const r = c.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top;
    let moved = false, ghost = null;
    const move = ev => {
      if (!moved && Math.abs(ev.clientX - e.clientX) + Math.abs(ev.clientY - e.clientY) > 6) {
        moved = true;
        ghost = c.cloneNode(true);
        ghost.classList.add('chip-ghost');
        ghost.style.width = r.width + 'px';
        document.body.append(ghost);
        c.classList.add('is-dragging');
      }
      if (ghost) { ghost.style.left = (ev.clientX - ox) + 'px'; ghost.style.top = (ev.clientY - oy) + 'px'; }
    };
    const up = ev => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
      if (!moved) return;
      c.dataset.dragged = '1';
      c.classList.remove('is-dragging');
      ghost.remove();
      const d = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.drop');
      if (d && targets.contains(d)) tryDrop(c, d);
      setTimeout(() => delete c.dataset.dragged, 0);
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  }));

  return root;
}

export function match(ctx) {
  const { s } = ctx;
  const el = board(ctx, s.m, s.decoy || [], () => { ctx.sfx.good(); ctx.say(s.ok); ctx.complete(); });
  return [h('p.q', { html: s.q }), el];
}

export function key(ctx) {
  const { s } = ctx;
  const start = h('button.btn.btn-start', { type: 'button', hidden: !ctx.done }, icon(ICONS.play), 'START');
  const el = board(ctx, [['<span class="key-chip">' + '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS.key + '</svg>Kunci</span>', 'Lubang kontak']], [], () => {
    start.hidden = false; ctx.say('Kunci terpasang! Tekan START.'); start.focus();
  });
  el.classList.add('match-key');
  start.addEventListener('click', () => { ctx.sfx.good(); ctx.say('Mesin menyala! Yuk mulai belajar.'); ctx.complete(); });
  return [h('p.q', { html: s.q }), el, h('div.actions', null, start)];
}
