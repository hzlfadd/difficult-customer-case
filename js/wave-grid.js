/* Wave Grid untuk beranda: bidang balok 3D miring di belakang judul.
   Gerakan kursor memunculkan riak yang menyebar dan mengangkat balok; klik memunculkan riak yang lebih besar.
   Balok yang terangkat berubah warna dari navy ke cyan lalu lime (palet situs).
   Digambar dengan Canvas 2D (tanpa library). Hanya menggambar saat ada riak dan beranda sedang tampil. */
(() => {
  const s1 = document.getElementById('s1');
  if (!s1) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cv = document.createElement('canvas');
  cv.className = 'wg';
  cv.setAttribute('aria-hidden', 'true');
  (s1.querySelector('.shade') || s1.firstElementChild).after(cv);
  const ctx = cv.getContext('2d');

  /* proyeksi: sudut putar grid, kemiringan pandang, ukuran sel, celah antarbalok */
  const TH = 0.5, TILT = 0.6, CELL = 66, GAP = 0.9, BASE = 16;
  const SPEED = 5.5, WIDTH = 1.25, LIFT = 40, LIFE = 3.2;      // riak: sel/detik, lebar cincin, tinggi angkat (px), umur (s)
  const C = { top: [18, 63, 128], left: [8, 30, 66], right: [12, 46, 98], cyan: [23, 179, 212], lime: [232, 244, 60] };

  let W = 0, H = 0, ox = 0, oy = 0, u, v, det = 1, blocks = [], ripples = [], raf = 0, lastSpawn = { x: -999, y: -999, t: 0 };

  const proj = (i, j, h) => ({ x: ox + i * u.x + j * v.x, y: oy + i * u.y + j * v.y - h });
  const toGrid = (x, y) => { const dx = x - ox, dy = y - oy; return [(dx * v.y - v.x * dy) / det, (u.x * dy - dx * u.y) / det]; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const rgb = (c, k = 1) => `rgb(${c[0] * k | 0},${c[1] * k | 0},${c[2] * k | 0})`;

  function setup() {
    const r = s1.getBoundingClientRect();
    W = r.width; H = r.height;
    if (!W || !H) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    u = { x: Math.cos(TH) * CELL, y: Math.sin(TH) * CELL * TILT };
    v = { x: -Math.sin(TH) * CELL, y: Math.cos(TH) * CELL * TILT };
    det = u.x * v.y - v.x * u.y;
    ox = W * 0.5; oy = H * 0.42;
    /* sel yang menutupi seluruh layar beranda */
    const xs = [-80, W + 80], ys = [-80, H + 160];
    const pts = [[xs[0], ys[0]], [xs[1], ys[0]], [xs[0], ys[1]], [xs[1], ys[1]]].map(p => toGrid(p[0], p[1]));
    const i0 = Math.floor(Math.min(...pts.map(p => p[0]))) - 1, i1 = Math.ceil(Math.max(...pts.map(p => p[0]))) + 1;
    const j0 = Math.floor(Math.min(...pts.map(p => p[1]))) - 1, j1 = Math.ceil(Math.max(...pts.map(p => p[1]))) + 1;
    blocks = [];
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const c = proj(i + .5, j + .5, 0);
      if (c.x < xs[0] || c.x > xs[1] || c.y < ys[0] || c.y > ys[1]) continue;
      const n = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;            // variasi warna kecil per balok
      blocks.push({ i, j, shade: 0.9 + (n - Math.floor(n)) * 0.2 });
    }
    blocks.sort((a, b) => (a.i + a.j) - (b.i + b.j) || a.i - b.i);       // gambar dari yang jauh ke dekat
  }

  function lift(b, now) {
    let h = 0;
    for (const r of ripples) {
      const age = (now - r.t) / 1000;
      if (age < 0 || age > LIFE) continue;
      const d = Math.hypot(b.i + .5 - r.i, b.j + .5 - r.j), front = age * SPEED;
      h += r.a * Math.exp(-age * 1.15) * Math.exp(-((d - front) ** 2) / (2 * WIDTH * WIDTH));
    }
    return Math.min(h, 1.6);
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    const g = (1 - GAP) / 2;
    for (const b of blocks) {
      const k = lift(b, now), h = BASE + k * LIFT;
      const a = proj(b.i + g, b.j + g, h), bb = proj(b.i + 1 - g, b.j + g, h), c = proj(b.i + 1 - g, b.j + 1 - g, h), d = proj(b.i + g, b.j + 1 - g, h);
      const t = Math.min(k / 1.1, 1);
      const top = t < .5 ? mix(C.top, C.cyan, t * 2) : mix(C.cyan, C.lime, (t - .5) * 2);
      /* sisi kanan-depan (tepi +i) dan kiri-depan (tepi +j) */
      ctx.fillStyle = rgb(mix(C.right, top, t * .5), b.shade);
      ctx.beginPath(); ctx.moveTo(bb.x, bb.y); ctx.lineTo(c.x, c.y); ctx.lineTo(c.x, c.y + h); ctx.lineTo(bb.x, bb.y + h); ctx.fill();
      ctx.fillStyle = rgb(mix(C.left, top, t * .35), b.shade);
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(c.x, c.y); ctx.lineTo(c.x, c.y + h); ctx.lineTo(d.x, d.y + h); ctx.fill();
      ctx.fillStyle = rgb(top, b.shade * (1 + t * .08));
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(bb.x, bb.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1; ctx.stroke();
    }
  }

  const visible = () => s1.classList.contains('active') && !document.hidden;
  function frame(now) {
    ripples = ripples.filter(r => (now - r.t) / 1000 < LIFE);
    draw(now);
    raf = ripples.length && visible() ? requestAnimationFrame(frame) : 0;
  }
  const kick = () => { if (!raf && !reduce) raf = requestAnimationFrame(frame); };

  function spawn(x, y, a) {
    if (reduce) return;
    const [i, j] = toGrid(x, y + BASE);
    ripples.push({ i, j, t: performance.now(), a });
    if (ripples.length > 16) ripples.shift();
    kick();
  }

  /* grid hanya terlihat saat kursor bergerak; memudar hilang setelah kursor diam sebentar */
  let idleT = 0;
  const wake = () => { cv.classList.add('is-on'); clearTimeout(idleT); idleT = setTimeout(() => cv.classList.remove('is-on'), 700); };

  s1.addEventListener('pointermove', e => {
    wake();
    const r = s1.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
    if (Math.hypot(x - lastSpawn.x, y - lastSpawn.y) < 26 || now - lastSpawn.t < 70) return;
    lastSpawn = { x, y, t: now };
    spawn(x, y, 0.75);
  });
  s1.addEventListener('pointerdown', e => { wake(); const r = s1.getBoundingClientRect(); spawn(e.clientX - r.left, e.clientY - r.top, 1.5); });
  s1.addEventListener('pointerleave', () => { clearTimeout(idleT); cv.classList.remove('is-on'); });

  setup(); draw(performance.now());
  addEventListener('resize', () => { setup(); draw(performance.now()); });
  /* saat kembali ke beranda, gambar ulang (ukuran bisa berubah) */
  new MutationObserver(() => { if (s1.classList.contains('active')) { setup(); draw(performance.now()); } }).observe(s1, { attributes: true, attributeFilter: ['class'] });
})();
