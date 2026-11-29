/* Menu pilih sub-topik (sub) di Tahap 2. */
import { h, icon, ICONS } from '../core/dom.js';
import { getStage, groupDone } from '../course.js';

export function sub(ctx) {
  const { s, store } = ctx;
  const st = getStage(s.stage);
  let finished = 0;

  const tiles = st.groups.map((g, k) => {
    const n = g.slides.filter(x => store.isDone(x.id)).length, total = g.slides.length;
    const pct = Math.round(n / total * 100), full = groupDone(g);
    if (full) finished++;
    const state = full ? 'Selesai' : n ? `${n} dari ${total} slide` : `${total} slide`;
    const b = h('button.topic', { type: 'button', class: full ? 'is-done' : n ? 'is-started' : '', 'aria-label': `${k + 1}. ${g.n}. ${g.d}. ${full ? 'Selesai' : pct + ' persen'}` },
      icon(g.ic, 'topic-ic'),
      h('span.topic-body', null,
        h('span.topic-num', null, 'Sub-topik ' + (k + 1)),
        h('strong.topic-name', null, g.n),
        h('span.topic-desc', null, g.d),
        h('span.topic-meta', null,
          h('span.bar', { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct }, h('i', { style: { width: pct + '%' } })),
          h('span', null, state))),
      full ? icon(ICONS.check, 'topic-check') : null);
    b.addEventListener('click', () => {
      ctx.sfx.click();
      const target = g.slides.find(x => !store.isDone(x.id)) || g.slides[0];
      ctx.toSlide(target.id);
    });
    return b;
  });

  const all = finished === st.groups.length;
  const sum = h('button.btn.btn-primary', { type: 'button', disabled: !all }, 'Lihat Ringkasan Tahap', icon(ICONS.right));
  sum.addEventListener('click', () => { ctx.sfx.click(); ctx.toSlide(st.outro[0].id); });
  if (all) ctx.complete();

  return [
    h('p.q', null, s.q),
    h('div.topics', null, tiles),
    h('div.picker-foot', null,
      h('p.picker-count', { role: 'status' }, `${finished} dari ${st.groups.length} sub-topik selesai`),
      sum)
  ];
}
