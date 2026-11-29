/* Glide Carousel untuk layar Kenali Karakter (diadaptasi dari glide-carousel-tailwind.tsx ke JS biasa).
   Kartu karakter melengkung seperti gelombang, bergoyang halus ("angin"), berjalan pelan otomatis,
   bisa diseret dengan momentum, dan punya tombol panah. Klik kartu = memilih karakter.
   Tombol kartu asli (#castGrid .pc) tetap dipakai untuk logika & keyboard; carousel hanya tampilannya. */
(() => {
  const s3 = document.getElementById('s3'), grid = document.getElementById('castGrid');
  if (!s3 || !grid) return;
  const btns = [...grid.querySelectorAll('.pc')];
  if (!btns.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ROLE = { Host: 'Pemandu belajar', Zoe: 'Service Advisor', Rian: 'Mekanik', Leia: 'Pelanggan' };
  const items = btns.map(b => {
    const name = b.textContent.trim();
    const img = new Image(); img.src = b.querySelector('img').getAttribute('src');
    return { btn: b, name, role: ROLE[name] || '', img, color: b.style.getPropertyValue('--c') || '#17B3D4' };
  });
  grid.classList.add('glide-src');

  /* ---------- elemen ---------- */
  const wrap = document.createElement('div');
  wrap.className = 'glide';
  wrap.innerHTML = '<canvas aria-hidden="true"></canvas>' +
    '<button type="button" class="glide-arrow prev" aria-label="Karakter sebelumnya"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M9 2L4 7L9 12"/></svg></button>' +
    '<button type="button" class="glide-arrow next" aria-label="Karakter berikutnya"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M5 2L10 7L5 12"/></svg></button>';
  s3.querySelector('.tim').appendChild(wrap);
  const cv = wrap.querySelector('canvas'), ctx = cv.getContext('2d');

  /* ---------- pengaturan (setara props komponen aslinya) ---------- */
  const P = { cardWidth: 210, cardHeight: 272, cardRadius: 20, waveStrength: 16, gap: 26, windStrength: 1, autoPlaySpeed: .35, parallax: true };
  const count = items.length, slotW = () => P.cardWidth + P.gap, loopW = () => count * slotW();

  let scroll = 0, target = 0, vel = 0, dragging = false, dragStart = 0, dragScroll = 0, lastDragX = 0, dragDist = 0;
  let hovered = -1, pauseUntil = 0, raf = 0, lastT = 0, time = 0;
  const raw = { x: 0, y: 0 }, smooth = { x: 0, y: 0 };

  /* posisi scroll yang membuat kartu i tepat di tengah */
  const centerScroll = i => { let s = -loopW() / 2 + i * slotW() + P.gap / 2 + P.cardWidth / 2; s = ((s % loopW()) + loopW()) % loopW(); return s; };
  function centerOn(i) {
    const s = centerScroll(i); let d = s - target;
    if (d > loopW() / 2) d -= loopW(); if (d < -loopW() / 2) d += loopW();
    target += d; vel = 0; pauseUntil = performance.now() + 5000; kick();
  }
  scroll = target = centerScroll(0);

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(wrap.clientWidth * dpr); cv.height = Math.round(wrap.clientHeight * dpr);
  }

  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); };

  /* geometri kartu (dipakai menggambar dan hit test) */
  function layout(i, copy, W, H) {
    const cx = W / 2, cy = H / 2;
    const baseX = cx - loopW() / 2 + i * slotW() + copy * loopW() - scroll + P.gap / 2;
    const normX = (baseX + P.cardWidth / 2 - cx) / (W * 0.6);
    const p1 = i * 2.39 + copy * 1.13, p2 = i * 1.17 + copy * .73, p3 = i * 3.07 + copy * 1.51, t = time, ws = reduce ? 0 : P.windStrength;
    const swayZ = (Math.sin(t * .00045 + p1) * 3.2 + Math.sin(t * .00091 + p2 * 1.4) * 1.6 + Math.sin(t * .00173 + p3 * .8) * .7) * ws;
    const swayX = (Math.cos(t * .00038 + p2) * 2.4 + Math.cos(t * .00082 + p1 * 1.2) * 1.1 + Math.sin(t * .00151 + p3 * 1.7) * .5) * ws;
    const swayY = (Math.sin(t * .00052 + p3) * 3.8 + Math.sin(t * .00097 + p1 * .9) * 1.4 + Math.cos(t * .00139 + p2 * 1.6) * .6) * ws;
    const swayScale = 1 + (Math.sin(t * .00061 + p2) * .008 + Math.sin(t * .00112 + p1 * 1.3) * .004) * ws;
    const scale = Math.max(.68, 1 - Math.abs(normX) * .22) * swayScale;
    return {
      normX, x: baseX + P.cardWidth / 2, y: cy - Math.sin(normX * Math.PI * .85) * P.waveStrength + swayY,
      rotZ: swayZ, rotY: normX * 22 + swayX, scale, alpha: Math.max(.25, 1 - Math.abs(normX) * .55),
      w: P.cardWidth * scale, h: P.cardHeight * scale
    };
  }

  function drawCard(it, i, L) {
    const { w, h } = L, x = -w / 2, y = -h / 2, r = P.cardRadius * L.scale;
    const sel = it.btn.classList.contains('sel'), seen = it.btn.classList.contains('seen'), focus = document.activeElement === it.btn;
    ctx.save();
    ctx.globalAlpha = L.alpha;
    ctx.translate(L.x, L.y);
    ctx.rotate(L.rotZ * Math.PI / 180);
    const sk = L.rotY * Math.PI / 180;
    ctx.transform(Math.cos(sk), Math.sin(sk) * .4 * .22, Math.sin(sk) * .4 * .08, 1, 0, 0);
    /* bayangan */
    ctx.shadowColor = 'rgba(4,16,40,.5)'; ctx.shadowBlur = 30 * L.scale; ctx.shadowOffsetY = 14 * L.scale;
    rr(x, y, w, h, r); ctx.fillStyle = '#0A2A5A'; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.save(); rr(x, y, w, h, r); ctx.clip();
    /* latar: warna khas karakter ke navy */
    const bg = ctx.createLinearGradient(0, y, 0, y + h); bg.addColorStop(0, it.color); bg.addColorStop(.75, '#0A2A5A');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    /* potret kepala sampai dada (gambar karakter berkepala di tepi atas) */
    const im = it.img;
    if (im.complete && im.naturalWidth) {
      const iw = im.naturalWidth, sh = iw * (h / w) * 1.02;
      const px = P.parallax && !reduce ? smooth.x * 14 : 0, py = P.parallax && !reduce ? smooth.y * 8 : 0;
      const dw = w * 1.1, dh = dw * (sh / iw);
      ctx.drawImage(im, 0, 0, iw, sh, x - (dw - w) / 2 + px, y + h * .04 + py, dw, dh);
    }
    /* kilau cahaya */
    const lx = x + w * (.5 + Math.sin(L.rotZ * .08) * .3), g = ctx.createLinearGradient(lx - w * .3, y, lx + w * .3, y + h * .55);
    g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(.5, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    /* nama & peran */
    const tg = ctx.createLinearGradient(0, y + h * .5, 0, y + h); tg.addColorStop(0, 'rgba(10,42,90,0)'); tg.addColorStop(1, 'rgba(6,24,56,.92)');
    ctx.fillStyle = tg; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.font = `800 ${Math.round(30 * L.scale)}px 'Barlow Condensed', 'Arial Narrow', sans-serif`;
    ctx.fillText(it.name.toUpperCase(), x + 16 * L.scale, y + h - 34 * L.scale, w - 32 * L.scale);
    ctx.fillStyle = '#CFE0F6'; ctx.font = `700 ${Math.round(12.5 * L.scale)}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillText(it.role, x + 16 * L.scale, y + h - 16 * L.scale, w - 32 * L.scale);
    ctx.restore();
    /* bingkai: lime bila dipilih, cyan putus-putus bila fokus keyboard */
    if (sel || focus || hovered === i) {
      rr(x + 1.5, y + 1.5, w - 3, h - 3, r);
      ctx.lineWidth = sel ? 4 : 2.5; ctx.strokeStyle = sel ? '#E8F43C' : focus ? '#17B3D4' : 'rgba(255,255,255,.65)';
      if (focus && !sel) ctx.setLineDash([7, 5]);
      ctx.stroke(); ctx.setLineDash([]);
    }
    /* centang: karakter sudah dikenal */
    if (seen) {
      const cx = x + w - 20 * L.scale, cy = y + 20 * L.scale, cr = 12 * L.scale;
      ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fillStyle = '#1E9E5A'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6 * L.scale; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 5 * L.scale, cy); ctx.lineTo(cx - 1.5 * L.scale, cy + 4 * L.scale); ctx.lineTo(cx + 5.5 * L.scale, cy - 4 * L.scale); ctx.stroke();
    }
    ctx.restore();
  }

  function draw() {
    const W = cv.clientWidth, H = cv.clientHeight, dpr = W ? cv.width / W : 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    /* gambar dari yang paling jauh dari tengah ke yang terdekat, supaya kartu tengah di depan */
    const list = [];
    for (let copy = -1; copy <= 1; copy++) items.forEach((it, i) => { const L = layout(i, copy, W, H); if (Math.abs(L.normX) <= 2.2) list.push({ it, i, L }); });
    list.sort((a, b) => Math.abs(b.L.normX) - Math.abs(a.L.normX)).forEach(o => drawCard(o.it, o.i, o.L));
  }

  function hit(clientX, clientY) {
    const r = cv.getBoundingClientRect(), mx = clientX - r.left, my = clientY - r.top, W = cv.clientWidth, H = cv.clientHeight;
    let best = -1, bestD = Infinity;
    for (let copy = -1; copy <= 1; copy++) items.forEach((_, i) => {
      const L = layout(i, copy, W, H);
      if (Math.abs(L.normX) > 2.2) return;
      if (mx >= L.x - L.w / 2 && mx <= L.x + L.w / 2 && my >= L.y - L.h / 2 && my <= L.y + L.h / 2 && Math.abs(L.normX) < bestD) { best = i; bestD = Math.abs(L.normX); }
    });
    return best;
  }

  /* ---------- animasi ---------- */
  const active = () => s3.classList.contains('active') && !document.hidden;
  function tick(t) {
    const dt = Math.min(t - lastT || 16, 32); lastT = t; time = t;
    const k = dt / (1000 / 60), ease = a => 1 - Math.pow(1 - a, k);
    smooth.x += (raw.x - smooth.x) * ease(.06); smooth.y += (raw.y - smooth.y) * ease(.06);
    if (!dragging) {
      if (!reduce && hovered < 0 && t > pauseUntil) target += P.autoPlaySpeed * dt * .05;
      if (Math.abs(vel) > .1) { target += vel * k; vel *= Math.pow(.92, k); }
    }
    const L = loopW();
    while (target > L) target -= L; while (target < 0) target += L;
    let d = target - scroll; if (d > L / 2) d -= L; if (d < -L / 2) d += L;
    scroll += d * ease(.09); if (scroll > L) scroll -= L; if (scroll < 0) scroll += L;
    draw();
    raf = active() ? requestAnimationFrame(tick) : 0;
  }
  function kick() { if (!raf && active()) { lastT = 0; raf = requestAnimationFrame(tick); } }
  new MutationObserver(() => { if (s3.classList.contains('active')) { resize(); kick(); } }).observe(s3, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', kick);
  new ResizeObserver(() => { resize(); draw(); }).observe(wrap);
  items.forEach(it => { it.img.onload = () => draw(); });

  /* ---------- interaksi ---------- */
  const select = i => { if (i < 0) return; items[i].btn.click(); centerOn(i); };
  wrap.addEventListener('pointermove', e => {
    const r = wrap.getBoundingClientRect();
    raw.x = (e.clientX - r.left) / r.width - .5; raw.y = (e.clientY - r.top) / r.height - .5;
    if (dragging) {
      const dx = dragStart - e.clientX;
      target = dragScroll + dx * 1.2; vel = (lastDragX - e.clientX) * .6; dragDist += Math.abs(e.clientX - lastDragX); lastDragX = e.clientX;
      return;
    }
    if (e.target !== cv) { hovered = -1; return; }
    hovered = hit(e.clientX, e.clientY);
    cv.style.cursor = hovered >= 0 ? 'pointer' : 'grab';
    kick();
  });
  cv.addEventListener('pointerdown', e => {
    dragging = true; dragStart = lastDragX = e.clientX; dragScroll = target; dragDist = 0; vel = 0;
    cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing';
  });
  cv.addEventListener('pointerup', e => {
    dragging = false; cv.style.cursor = 'grab'; pauseUntil = performance.now() + 4000;
    if (dragDist < 6) select(hit(e.clientX, e.clientY));
  });
  cv.addEventListener('pointercancel', () => { dragging = false; });
  wrap.addEventListener('pointerleave', () => { hovered = -1; raw.x = raw.y = 0; });
  const step = d => { target += d * slotW(); vel = 0; pauseUntil = performance.now() + 5000; kick(); };
  wrap.querySelector('.prev').addEventListener('click', () => step(-1));
  wrap.querySelector('.next').addEventListener('click', () => step(1));
  /* keyboard: tombol kartu asli tetap bisa difokus; kartunya ikut ke tengah */
  items.forEach((it, i) => { it.btn.addEventListener('focus', () => centerOn(i)); it.btn.addEventListener('blur', () => draw()); it.btn.addEventListener('click', () => draw()); });

  resize(); draw(); kick();
})();
