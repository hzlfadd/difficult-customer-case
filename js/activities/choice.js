/* Pilihan ganda (ch) dan keputusan Kasus Akhir (dec). */
import { h } from '../core/dom.js';

const LETTERS = 'ABCD';
const moodLabel = v => v < 30 ? 'Marah' : v < 50 ? 'Kesal' : v < 75 ? 'Mulai tenang' : 'Puas';

function moodBar(title, value) {
  const fill = h('i');
  const lab = h('em.mood-label');
  const meter = h('div.mood-meter', { role: 'meter', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': title }, fill);
  const el = h('div.mood', null, h('span.mood-title', null, title), meter, lab);
  const set = v => {
    fill.style.width = (100 - v) + '%';
    lab.textContent = moodLabel(v);
    meter.setAttribute('aria-valuenow', v);
    meter.setAttribute('aria-valuetext', moodLabel(v));
  };
  set(value);
  return { el, set };
}

function optionButton(k, html) {
  return h('button.opt', { type: 'button' }, h('b.opt-key', { 'aria-hidden': 'true' }, LETTERS[k]), h('span.opt-text', { html }), h('span.sr-only.opt-state'));
}
const mark = (btn, cls, sr) => { btn.classList.add(cls); btn.querySelector('.opt-state').textContent = sr; };

export function ch(ctx) {
  const { s, store } = ctx;
  const list = h('div.opts', { role: 'group', 'aria-label': 'Pilihan jawaban' });
  const btns = s.o.map((t, k) => optionButton(k, t));
  list.append(...btns);
  const lockAll = () => btns.forEach(b => { b.disabled = true; });

  let mood = null;
  if (s.mood) {
    const mv = store.state.mood[s.id] ?? 35;
    mood = moodBar('Emosi Leia', mv);
  }

  if (ctx.done) {
    mark(btns[s.a], 'is-good', 'Jawaban benar');
    lockAll();
  }

  btns.forEach((b, k) => b.addEventListener('click', () => {
    if (b.disabled) return;
    const right = k === s.a;
    if (s.mood) {
      const prev = store.state.mood[s.id] ?? 35;
      const mv = right ? 70 : Math.max(5, prev - 12);
      store.update(st => { st.mood[s.id] = mv; });
      mood.set(mv);
    }
    if (s.poll) {
      mark(b, 'is-picked', 'Pilihanmu'); lockAll();
      ctx.sfx.click(); ctx.say(right ? s.ok : s.no); ctx.complete();
      return;
    }
    if (s.qz) {
      store.update(st => { st.quiz[s.qi] = right ? 20 : 0; });
      lockAll();
      mark(b, right ? 'is-good' : 'is-bad', right ? 'Benar' : 'Kurang tepat');
      if (!right) mark(btns[s.a], 'is-good', 'Jawaban benar');
      ctx.sfx[right ? 'good' : 'bad'](); ctx.say(right ? s.ok : s.no); ctx.complete();
      return;
    }
    if (right) {
      mark(b, 'is-good', 'Benar'); lockAll();
      ctx.sfx.good(); ctx.say(s.ok); ctx.complete();
    } else {
      b.classList.remove('is-bad'); void b.offsetWidth;
      mark(b, 'is-bad', 'Kurang tepat, coba lagi');
      ctx.sfx.bad(); ctx.say(s.no);
      setTimeout(() => { b.classList.remove('is-bad'); b.classList.add('is-tried'); }, 1200);
    }
  }));

  return [mood && mood.el, h('div.prose.prompt', { html: s.q }), list];
}

export function dec(ctx) {
  const { s, store } = ctx;
  const kase = store.state.kase;
  const mood = moodBar('Suasana Leia', kase.mood);
  const fb = h('div.feedback', { hidden: true, role: 'status' });
  const list = h('div.opts', { role: 'group', 'aria-label': 'Pilihan keputusan' });
  const btns = s.o.map((o, k) => optionButton(k, o.t));
  list.append(...btns);
  const lockAll = () => btns.forEach(b => { b.disabled = true; });
  const TITLE = { 2: 'Sangat tepat (+2)', 1: 'Cukup, bisa lebih baik (+1)', 0: 'Kurang tepat (0)' };

  const reveal = k => {
    const o = s.o[k];
    lockAll();
    mark(btns[k], 'is-s' + o.sc, TITLE[o.sc]);
    fb.hidden = false;
    fb.className = 'feedback is-s' + o.sc;
    fb.replaceChildren(h('strong', null, TITLE[o.sc]), h('span', null, o.fb));
  };

  const picked = kase.pick[s.k];
  if (picked != null) reveal(picked);

  btns.forEach((b, k) => b.addEventListener('click', () => {
    if (b.disabled || store.state.kase.pick[s.k] != null) return;
    const o = s.o[k];
    store.update(st => {
      st.kase.pick[s.k] = k;
      st.kase.log[s.k] = { lb: s.lb, sc: o.sc };
      st.kase.score += o.sc;
      st.kase.mood = Math.max(0, Math.min(100, st.kase.mood + (o.sc === 2 ? 28 : o.sc === 1 ? 10 : -12)));
    });
    mood.set(store.state.kase.mood);
    reveal(k);
    requestAnimationFrame(() => fb.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
    ctx.sfx[o.sc ? 'good' : 'bad']();
    ctx.complete();
  }));

  return [
    mood.el,
    h('blockquote.quote', null, h('span.quote-who', null, 'Leia berkata'), h('span', { html: s.say })),
    h('p.eyebrow', null, 'Keputusan: ' + s.lb),
    list, fb
  ];
}
