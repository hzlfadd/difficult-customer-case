/* Layar pembuka memakai ilustrasi images/intro-scene.png (kantor Customer Service bengkel).
   1. Notifikasi yang tercetak di ilustrasi dihapus (warna dinding diisi ulang), lalu pesan pelanggan masuk satu per satu.
   2. Setelah siap, tombol Mulai muncul di layar monitor.
   3. Mulai: kamera masuk ke layar komputer, lalu aplikasi langsung ke Kenali Karakter.
   Tampil sekali per sesi browser di beranda (tambahkan ?intro di alamat untuk memutar ulang). Lewati / Esc ke beranda. */
(() => {
  const h = location.hash;
  if (h && h !== '#/' && h !== '#') return;
  const force = /[?&]intro\b/.test(location.search);
  try { if (!force && sessionStorage.getItem('dcc.intro')) return; } catch (e) {}
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const SRC = 'images/intro-scene.png', W = 1672, H = 941;
  /* area notifikasi yang tercetak di ilustrasi (koordinat gambar) */
  const PATCH = { x0: 926, x1: 1252, y0: 352, y1: 740 };
  const CHAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.5 3.4 6L4.5 21l4.4-2.3c1 .2 2 .3 3.1.3 5.5 0 10-3.6 10-8s-4.5-8-10-8z"/></svg>';

  const root = document.createElement('div');
  root.id = 'intro';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Pembuka The Difficult Customer Case');
  root.innerHTML = `
  <img class="in-blur" src="${SRC}" alt="">
  <div class="in-cam"><div class="in-stage"><div class="in-kb">
    <div class="in-light" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="in-screen">
      <div class="ui-load" aria-hidden="true"><i></i></div>
      <i class="in-glow" aria-hidden="true"></i>
      <i class="in-hl" aria-hidden="true"></i>
      <div class="in-splash">
        <div class="in-card">
          <p class="k">Shift layananmu dimulai</p>
          <h1>The Difficult Customer <span>Case</span></h1>
          <p class="s">4 pelanggan menunggu balasanmu. Siap melayani?</p>
          <button class="in-start" type="button"><i><svg viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0l10 6-10 6z"/></svg></i>MULAI</button>
        </div>
      </div>
      <div class="in-boot" aria-hidden="true"></div>
      <span class="in-cursor" aria-hidden="true"><svg viewBox="0 0 22 22"><path d="M3 2v16.5l4.6-4.1 3.2 6.3 2.6-1.2-3.1-6.2H16.6z" fill="#fff" stroke="#0A2A5A" stroke-width="1.6" stroke-linejoin="round"/></svg></span>
    </div>
    <div class="in-notifs" aria-hidden="true">
      <div class="in-nhead"><span><svg viewBox="0 0 12 12"><path d="M2 4l4 4 4-4"/></svg>Tampilkan lebih sedikit</span><i><svg viewBox="0 0 14 14"><path d="M3 3l8 8M11 3l-8 8"/></svg></i></div>
      <div class="in-nlist"></div>
    </div>
  </div></div></div>
  <button class="in-skip" type="button">Lewati</button>`;

  document.documentElement.classList.add('intro-on');
  document.body.prepend(root);

  const $ = s => root.querySelector(s);
  const cam = $('.in-cam'), stage = $('.in-stage'), kb = $('.in-kb'), screen = $('.in-screen'), cursor = $('.in-cursor'), hl = $('.in-hl');
  const load = $('.ui-load i'), nBox = $('.in-notifs'), nList = $('.in-nlist'), startBtn = $('.in-start');

  function fit() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = `translate(${-W / 2 * s}px, ${-H / 2 * s}px) scale(${s})`;
  }
  fit(); addEventListener('resize', fit);

  /* ilustrasi: gambar ke kanvas, hapus notifikasi yang tercetak dengan mengisi ulang warna dinding per baris */
  let liveNotifs = true;
  const img = new Image();
  img.onload = () => {
    let scene = img;
    try {
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, W, H), p = d.data, { x0, x1, y0, y1 } = PATCH;
      const avg = (a, b, y) => { let r = 0, gg = 0, bb = 0, n = 0; for (let x = a; x <= b; x++) { const i = (y * W + x) * 4; r += p[i]; gg += p[i + 1]; bb += p[i + 2]; n++; } return [r / n, gg / n, bb / n]; };
      for (let y = y0; y <= y1; y++) {
        const L = avg(x0 - 8, x0 - 2, y), R = avg(x1 + 2, x1 + 8, y);
        for (let x = x0; x <= x1; x++) {
          const t = (x - x0) / (x1 - x0), i = (y * W + x) * 4;
          p[i] = L[0] + (R[0] - L[0]) * t; p[i + 1] = L[1] + (R[1] - L[1]) * t; p[i + 2] = L[2] + (R[2] - L[2]) * t;
        }
      }
      g.putImageData(d, 0, 0);
      scene = c;
    } catch (e) { liveNotifs = false; }      // kanvas diblokir (misalnya dibuka langsung dari file): pakai gambar apa adanya
    scene.className = 'in-scene';
    scene.setAttribute('aria-hidden', 'true');
    kb.prepend(scene);
    root.classList.add('loaded');
    run();
  };
  img.onerror = () => finish(false);
  img.src = SRC;

  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, reduce ? 0 : ms));
  /* posisi di layar monitor (koordinat lapisan .in-screen) */
  const ROWS = [{ x: 152, y: 100 }, { x: 152, y: 162 }, { x: 152, y: 224 }];
  const point = (x, y) => { cursor.style.transform = `translate(${x}px, ${y}px)`; };
  const highlight = r => { if (!r) { hl.classList.remove('is-on'); return; } hl.style.cssText = `left:0;top:0;width:150px;height:56px;transform:translate(${r.x - 6}px, ${r.y - 4}px)`; hl.classList.add('is-on'); };

  const PEOPLE = [
    { who: 'Dimas', msg: 'Kak, bisa cek rem dan kaki-kaki mobil?' },
    { who: 'Raka', msg: 'Apakah tersedia tune-up dan ganti oli?' },
    { who: 'Bu Dewi', msg: 'Berapa biaya servis berkala untuk mobil saya?' },
    { who: 'Leia', msg: 'Mbak, mobil saya kok belum selesai? Katanya jam 12!' }
  ];
  const ages = [];
  function arrive(p) {
    if (!liveNotifs) return;
    ages.forEach(a => { a.min++; a.el.textContent = a.min + ' mnt'; });
    const wrap = document.createElement('div');
    wrap.className = 'in-nw';
    wrap.innerHTML = `<div><div class="in-n"><span class="in-nic">${CHAT}</span><span><span class="in-nwho">${p.who}</span><span class="in-nmsg">${p.msg}</span></span><span class="in-ntime">sekarang</span></div></div>`;
    nList.prepend(wrap);
    ages.push({ el: wrap.querySelector('.in-ntime'), min: 0 });
    nBox.classList.add('has');
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('is-in')));
    screen.classList.add('ping'); setTimeout(() => screen.classList.remove('ping'), 450);
  }

  function run() {
    const setLoad = pct => { load.style.width = pct + '%'; };
    setLoad(10);
    at(700, () => { arrive(PEOPLE[0]); setLoad(30); });
    at(1200, () => { cursor.classList.add('is-on'); point(330, 140); });
    at(1700, () => { arrive(PEOPLE[1]); setLoad(52); point(ROWS[0].x + 60, ROWS[0].y + 30); highlight(ROWS[0]); });
    at(2700, () => { arrive(PEOPLE[2]); setLoad(74); point(ROWS[1].x + 60, ROWS[1].y + 30); highlight(ROWS[1]); });
    at(3700, () => { arrive(PEOPLE[3]); setLoad(92); point(ROWS[2].x + 60, ROWS[2].y + 30); highlight(ROWS[2]); });
    at(4600, () => {
      setLoad(100); highlight(null);
      root.classList.add('ready');
      setTimeout(() => { const b = startBtn, r = b.getBoundingClientRect(), sr = screen.getBoundingClientRect(), k = sr.width / screen.offsetWidth;
        point((r.left - sr.left) / k + b.offsetWidth * .82, (r.top - sr.top) / k + b.offsetHeight * .75);
        startBtn.focus({ preventScroll: true }); }, 400);
    });
  }

  /* gambar beranda & materi disiapkan selama pembuka */
  ['background-1', 'background-2', 'background-3', 'host', 'zoe', 'rian', 'leia'].forEach(n => { const im = new Image(); im.src = `images/${n}.webp`; });

  let done = false;
  function finish(toApp) {
    if (done) return; done = true;
    timers.forEach(clearTimeout);
    try { sessionStorage.setItem('dcc.intro', '1'); } catch (e) {}
    removeEventListener('keydown', onKey);
    const close = () => {
      root.classList.add('out');
      document.documentElement.classList.remove('intro-on');
      if (!toApp) { const hero = document.getElementById('s1'); hero && hero.getAnimations && hero.getAnimations({ subtree: true }).forEach(a => { try { a.cancel(); a.play(); } catch (e) {} }); }
      setTimeout(() => { root.remove(); removeEventListener('resize', fit); }, 650);
    };
    if (toApp) document.getElementById('startBtn')?.click();   // aplikasi pindah ke Kenali Karakter di balik layar pembuka
    if (!toApp || reduce) { close(); return; }
    /* kamera masuk ke layar monitor */
    const frozen = getComputedStyle(kb).transform;
    kb.style.animation = 'none'; kb.style.transform = frozen;
    const r = screen.getBoundingClientRect();
    const k = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.04;
    const tx = innerWidth / 2 - k * (r.left + r.width / 2), ty = innerHeight / 2 - k * (r.top + r.height / 2);
    root.classList.add('zoom');
    cam.style.transform = `translate(${tx}px, ${ty}px) scale(${k})`;
    setTimeout(close, 1500);
  }
  const onKey = e => {
    if (e.key === 'Escape') { e.preventDefault(); finish(false); }
    else if (e.key === 'Enter' && root.classList.contains('ready') && document.activeElement !== startBtn) { e.preventDefault(); finish(true); }
  };
  addEventListener('keydown', onKey);
  startBtn.addEventListener('click', () => finish(true));
  $('.in-skip').addEventListener('click', () => finish(false));
})();
