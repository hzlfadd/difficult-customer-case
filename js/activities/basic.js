/* Aktivitas dasar: brief (ringkasan pembuka), info, text (jawaban tertulis), vs (perbandingan), cf (konfirmasi). */
import { h, icon, ICONS } from '../core/dom.js';
import { getStage } from '../course.js';

export function brief(ctx) {
  const { s } = ctx;
  const btn = h('button.btn.btn-primary', { type: 'button' }, s.btn || 'Mulai', icon(ICONS.right));
  btn.addEventListener('click', () => { ctx.sfx.click(); ctx.complete(); ctx.next(); });
  return [
    h('p.lead', { html: s.lead }),
    h('section.block', null,
      h('h3.eyebrow', null, 'Yang akan kamu pelajari'),
      h('ul.checklist', null, s.learn.map(x => h('li', null, icon(ICONS.check), h('span', { html: x }))))),
    h('div.brief-foot', null,
      h('div', null,
        h('h3.eyebrow', null, 'Alurnya'),
        h('ol.steps', null, s.flow.map((x, k) => h('li', null, h('b', null, String(k + 1)), x)))),
      btn)
  ];
}

export function info(ctx) {
  const { s } = ctx;
  const isOutro = s.part === 'outro';
  const label = s.btn || (isOutro ? 'Selesaikan Tahap' : 'Lanjut');
  const btn = h('button.btn.btn-primary', { type: 'button' }, label, icon(ICONS.right));
  btn.addEventListener('click', () => {
    ctx.sfx[s.cl || isOutro ? 'good' : 'click']();
    ctx.complete();
    if (s.cl) ctx.toPicker();
    else if (isOutro) ctx.finishStage();
    else ctx.next();
  });
  const actions = h('div.actions', null, btn);
  if (s.cl) {
    const st = getStage(s.stage), first = st.groups[s.group].slides[0];
    actions.append(h('button.btn.btn-ghost', { type: 'button', onclick: () => { ctx.sfx.click(); ctx.toSlide(first.id); } }, icon(ICONS.redo), 'Ulangi sub-topik'));
  }
  return [h('div.prose', { html: s.h }), actions];
}

export function text(ctx) {
  const { s, store } = ctx;
  const saved = store.state.answers[s.t] || '';
  const ta = h('textarea', { id: 'ta-' + s.id, rows: 4, placeholder: 'Tulis jawabanmu di sini…' });
  ta.value = saved;
  const btn = h('button.btn.btn-primary', { type: 'button' }, saved ? 'Perbarui Jawaban' : 'Kirim Jawaban');
  btn.addEventListener('click', () => {
    const v = ta.value.trim();
    if (v.length < 3) { ctx.sfx.bad(); ctx.toast('Tulis jawabanmu dulu, ya.'); ta.focus(); return; }
    store.update(st => { st.answers[s.t] = v; });
    ctx.sfx.click();
    ctx.say('Terima kasih! Jawabanmu dicatat dan ikut dikirim ke pengajar setelah Kasus Akhir selesai.');
    btn.textContent = 'Perbarui Jawaban';
    ctx.complete();
  });
  return [
    s.pre ? h('div.prose', { html: s.pre }) : null,
    h('label.q', { for: 'ta-' + s.id }, s.q),
    ta,
    h('p.hint', null, 'Tidak ada jawaban salah. Tulis dengan kata-katamu sendiri.'),
    h('div.actions', null, btn)
  ];
}

export function vs(ctx) {
  const { s } = ctx;
  const col = (kind, label, [line, notes]) => h(`div.vs-col.vs-${kind}`, null,
    h('span.vs-label', null, label),
    h('p', { html: line }),
    h('ul', null, notes.map(n => h('li', null, n))));
  const btn = h('button.btn.btn-primary', { type: 'button' }, 'Lanjut', icon(ICONS.right));
  btn.addEventListener('click', () => { ctx.sfx.click(); ctx.complete(); ctx.next(); });
  return [
    h('blockquote.quote', null, h('span.quote-who', null, s.who), h('span', { html: s.say })),
    h('div.vs', null, col('bad', 'Kurang tepat', s.bad), col('good', 'Tepat', s.good)),
    h('div.actions', null, btn)
  ];
}

export function cf(ctx) {
  const { s } = ctx;
  const prose = h('div.prose', { html: s.h });
  const agree = h('button.btn.btn-primary', { type: 'button' }, icon(ICONS.check), 'Setuju');
  const more = h('button.btn.btn-ghost', { type: 'button' }, 'Tanya lagi');
  let asked = false;

  const showSteps = animate => {
    if (!s.step || prose.querySelector('.track')) return;
    const tr = h('ol.track', { 'aria-label': 'Status penanganan' }, s.step.map(x => h('li', null, x)));
    prose.append(tr);
    [...tr.children].forEach((c, k) => animate ? setTimeout(() => c.classList.add('is-on'), 300 + k * 600) : c.classList.add('is-on'));
  };

  more.addEventListener('click', () => {
    if (asked) return;
    asked = true; more.disabled = true;
    ctx.sfx.click();
    prose.append(h('p', { html: '<b>Pertanyaan tambahan</b><br>Leia: ' + s.more[0][1] + '<br>Zoe: ' + s.more[1][1] }));
    ctx.play(s.more.concat([['host', 'Pertanyaan Leia terjawab. Pilih Setuju bila sudah jelas.']]));
  });
  agree.addEventListener('click', () => {
    ctx.sfx.good();
    showSteps(true);
    ctx.say(s.ok);
    ctx.complete();
  });
  if (ctx.done) showSteps(false);
  return [prose, h('div.actions', null, agree, more)];
}
