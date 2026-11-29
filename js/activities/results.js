/* Slide hasil: perbandingan slider (cmp), hasil kuis sub-topik (qr), dan hasil Kasus Akhir (result). */
import { h, icon, ICONS } from '../core/dom.js';
import { getStage } from '../course.js';
import { buildPayload, send, download, askWho } from '../core/results.js';

export function cmp(ctx) {
  const { s } = ctx;
  const view = h('div.cmp-view', { style: { '--v': '50%' } },
    h('div.cmp-pane.cmp-new', null, h('b', null, 'Kampas baru'), h('span.cmp-mm', null, '10 mm'), h('i.cmp-bar', { style: { height: '70px' } }), h('small', null, 'ketebalan normal')),
    h('div.cmp-pane.cmp-old', null, h('b', null, 'Kampas lama'), h('span.cmp-mm', null, '2 mm'), h('i.cmp-bar', { style: { height: '14px' } }), h('small', null, 'di bawah batas aman 3 mm')));
  const range = h('input', { type: 'range', min: 0, max: 100, value: 50, 'aria-label': 'Geser untuk membandingkan kampas lama dan baru' });
  let lo = false, hi = false;
  range.addEventListener('input', () => {
    view.style.setProperty('--v', range.value + '%');
    if (+range.value <= 5) lo = true;
    if (+range.value >= 95) hi = true;
    if (lo && hi && !ctx.done) { ctx.sfx.good(); ctx.say(s.fn); ctx.complete(); }
  });
  return [h('p.q', { html: s.q }), h('div.cmp', null, view, range)];
}

/* Hasil kuis 5 soal di sub-topik Identifikasi Masalah. */
export function qr(ctx) {
  const { s, store } = ctx;
  const st = getStage(s.stage), group = st.groups[s.group];
  const qzSlides = group.slides.filter(x => x.qz);
  const sc = store.state.quiz;
  const n = qzSlides.filter(x => sc[x.qi] != null).length;
  const total = qzSlides.reduce((a, x) => a + (sc[x.qi] || 0), 0);
  const pass = n === qzSlides.length && total >= 60;

  const title = n < qzSlides.length ? 'Kuis belum lengkap' : pass ? 'Lulus' : 'Belum lulus';
  const msg = n < qzSlides.length ? 'Selesaikan kelima soal dulu, lalu kembali ke sini.'
    : pass ? 'Kamu memahami cara menerima dan mengidentifikasi keluhan pelanggan.'
    : 'Nilai kelulusan adalah 60. Ulangi kuis setelah membaca lagi lima langkah dan alurnya.';

  const redo = h('button.btn.btn-ghost', { type: 'button' }, icon(ICONS.redo), n < qzSlides.length ? 'Kerjakan kuis' : 'Ulangi kuis');
  redo.addEventListener('click', () => {
    ctx.sfx.click();
    store.update(x => { qzSlides.forEach(q => delete x.quiz[q.qi]); });
    store.uncomplete([...qzSlides.map(q => q.id), s.id]);
    const firstOpen = qzSlides.find(q => sc[q.qi] == null) || qzSlides[0];
    ctx.toSlide(n < qzSlides.length ? firstOpen.id : qzSlides[0].id);
  });
  const fin = h('button.btn.btn-primary', { type: 'button' }, 'Selesai', icon(ICONS.right));
  fin.addEventListener('click', () => { ctx.sfx.good(); ctx.toPicker(); });

  ctx.say(n < qzSlides.length ? 'Kamu belum menyelesaikan kuis. Kerjakan dulu, ya.' : pass ? 'Selamat, kamu lulus! Tekan Selesai untuk kembali ke daftar sub-topik.' : 'Belum lulus kali ini, tidak apa-apa. Ulangi kuisnya, ya.');
  if (pass) ctx.complete();

  return [h('div.score', null,
    h('span.score-badge', { class: pass ? 'is-pass' : '' }, `Skor ${total} dari 100`),
    h('h3.score-title', null, title),
    h('p.score-msg', null, msg),
    h('div.actions.actions-center', null, pass ? null : redo, pass ? fin : null))];
}

/* Hasil Kasus Akhir: bintang, skor, rincian, dan pengiriman ke pengajar. */
export function result(ctx) {
  const { s, store } = ctx;
  const st = getStage(s.stage);
  const decs = st.slides.filter(x => x.ty === 'dec');
  const kase = store.state.kase;
  const n = Object.keys(kase.log).length, t = kase.score, max = decs.length * 2;
  const stars = !n ? 0 : t >= 6 ? 3 : t >= 4 ? 2 : 1;
  const title = !n ? 'Kasus belum dikerjakan' : t >= 6 ? 'Pelanggan terkesan' : t >= 4 ? 'Pelanggan puas' : 'Pelanggan masih kecewa';
  const msg = !n ? 'Kerjakan empat keputusan di slide sebelumnya dulu, lalu kembali ke sini.'
    : t >= 6 ? 'Layananmu melebihi harapan Leia. Ia akan kembali dan merekomendasikan bengkel ini.'
    : t >= 4 ? 'Layananmu memenuhi harapan Leia. Perbaiki sedikit lagi untuk membuatnya terkesan.'
    : 'Layananmu masih di bawah harapan Leia. Ulangi kasus dan coba rumus Dengar, Empati, Solusi, Tindak Lanjut.';

  const status = h('p.send-status', { role: 'status', hidden: true });
  const setStatus = (m, kind) => { status.hidden = !m; status.textContent = m; status.className = 'send-status' + (kind ? ' is-' + kind : ''); resend.hidden = kind !== 'err'; };
  const resend = h('button.btn.btn-ghost', { type: 'button', hidden: true }, icon(ICONS.send), 'Kirim ulang');
  const dl = h('button.btn.btn-ghost', { type: 'button' }, icon(ICONS.download), 'Unduh hasil');
  const redo = h('button.btn.btn-ghost', { type: 'button' }, icon(ICONS.redo), 'Ulangi kasus');
  const finish = h('button.btn.btn-primary', { type: 'button', hidden: n < decs.length }, 'Selesaikan Tahap', icon(ICONS.right));

  const submit = force => {
    const go = () => send(buildPayload(decs), setStatus, force);
    if (!store.who.nama) askWho(go, () => setStatus('Hasil tidak dikirim. Tekan Unduh hasil untuk menyimpannya, atau Kirim ulang bila berubah pikiran.', 'err'));
    else go();
  };
  resend.addEventListener('click', () => { ctx.sfx.click(); submit(true); });
  dl.addEventListener('click', () => { ctx.sfx.click(); download(buildPayload(decs)); });
  redo.addEventListener('click', () => {
    ctx.sfx.click();
    store.update(x => { x.kase = { pick: {}, log: {}, score: 0, mood: 20 }; x.att += 1; });
    store.uncomplete([...decs.map(d => d.id), s.id]);
    ctx.toSlide(decs[0].id);
  });
  finish.addEventListener('click', () => { ctx.sfx.good(); ctx.finishStage(); });

  ctx.say(!n ? 'Kamu belum menjawab keputusan apa pun. Kerjakan dulu, ya.' : t >= 6 ? 'Luar biasa! Pelangganmu terkesan. Itu artinya layanan melebihi harapan.' : t >= 4 ? 'Bagus! Pelangganmu puas. Layanan sudah sesuai harapan.' : 'Tidak apa-apa. Ulangi kasusnya dan pakai rumus Dengar, Empati, Solusi, Tindak Lanjut.');
  if (n === decs.length) { ctx.complete(); setTimeout(() => submit(false), 400); }

  const LABEL = { 2: 'Sangat tepat', 1: 'Cukup', 0: 'Kurang tepat' };
  return [h('div.score', null,
    h('div.stars', { role: 'img', 'aria-label': `${stars} dari 3 bintang` }, [0, 1, 2].map(k => icon(ICONS.star, 'star' + (k < stars ? ' is-on' : '')))),
    h('h3.score-title', null, title),
    h('span.score-badge', null, `Skor ${t} dari ${max}`),
    h('p.score-msg', null, msg),
    h('ul.score-list', null, decs.map(d => { const g = kase.log[d.k]; return h('li', { class: g ? 'is-s' + g.sc : 'is-none' }, h('span', null, d.lb), h('em', null, g ? LABEL[g.sc] : 'Belum dijawab')); })),
    status,
    h('div.actions.actions-center', null, finish, resend, dl, redo))];
}
