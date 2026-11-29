/* Layar pembuka: kantor Customer Service bengkel.
   1. Pesan pelanggan berdatangan di samping monitor, antrean di layar ikut bertambah.
   2. Setelah siap, tombol Mulai muncul di layar monitor.
   3. Mulai: kamera masuk ke layar komputer, lalu aplikasi langsung ke Kenali Karakter.
   Tampil sekali per sesi browser di beranda. Lewati / Esc menutupnya ke beranda. */
(() => {
  const h = location.hash;
  if (h && h !== '#/' && h !== '#') return;
  const force = /[?&]intro\b/.test(location.search);           // ?intro: selalu putar (untuk mencoba)
  try { if (!force && sessionStorage.getItem('dcc.intro')) return; } catch (e) {}
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const leaf = (x, hgt, lean, w, b = 270) => {
    const t = b - hgt;
    return `<path d="M${x - w} ${b} C ${x - w} ${b - hgt * .5}, ${x + lean - w * .25} ${t + hgt * .2}, ${x + lean} ${t} C ${x + lean + w * .25} ${t + hgt * .2}, ${x + w} ${b - hgt * .5}, ${x + w} ${b} Z"/>`;
  };
  const leaves = [[60, 170, -50, 14], [82, 230, -24, 15], [100, 260, -4, 16], [118, 240, 22, 15], [136, 190, 48, 13], [92, 150, -60, 12], [128, 220, 64, 12]].map(a => leaf(...a)).join('');
  const CHAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.5 3.4 6L4.5 21l4.4-2.3c1 .2 2 .3 3.1.3 5.5 0 10-3.6 10-8s-4.5-8-10-8z"/></svg>';

  const root = document.createElement('div');
  root.id = 'intro';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Pembuka The Difficult Customer Case');
  root.innerHTML = `
  <div class="in-cam"><div class="in-stage">
    <div class="in-window in-fade" aria-hidden="true"></div>
    <div class="in-light" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="in-sign in-fade" aria-hidden="true"><b>AUTOMOTIF</b></div>
    <div class="in-cert in-fade" aria-hidden="true"></div>
    <div class="in-cabinet" aria-hidden="true"></div>
    <div class="in-trays" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="in-binders" aria-hidden="true"><i></i><i></i></div>
    <div class="in-plant" aria-hidden="true">
      <svg class="in-leaves" viewBox="0 0 200 270"><defs><linearGradient id="inLeaf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2E7D3C"/><stop offset="1" stop-color="#8CC63F"/></linearGradient></defs><g fill="url(#inLeaf)">${leaves}</g></svg>
      <div class="in-pot"></div>
    </div>
    <i class="in-desk-shadow" aria-hidden="true"></i>
    <div class="in-cup" aria-hidden="true"><i class="pen"></i><i class="pen"></i><i class="pen"></i><i class="pen"></i><i class="glass"></i></div>
    <div class="in-neck" aria-hidden="true"></div><div class="in-foot" aria-hidden="true"></div>
    <div class="in-monitor">
      <div class="in-screen">
        <div class="ui" aria-hidden="true">
          <div class="ui-top"><span class="in-dots"><i></i><i></i><i></i></span><span>Shop &amp; Drive · Meja Layanan</span><span class="ui-status">Online</span></div>
          <div class="ui-body">
            <aside class="ui-side"><i></i><i></i><i></i><i></i><i></i></aside>
            <section class="ui-list"><h6>Antrean pelanggan <em class="q-count">0</em></h6><div class="q-list"></div></section>
            <section class="ui-main">
              <div class="ui-stats"><div><b class="s-wait">0</b><span>Menunggu balasan</span></div><div><b>2 mnt</b><span>Rata-rata respons</span></div><div><b>92%</b><span>Pelanggan puas</span></div></div>
              <div class="ui-chart"><i style="height:40%"></i><i style="height:62%"></i><i style="height:48%"></i><i style="height:75%"></i><i style="height:58%"></i><i style="height:86%"></i><i style="height:70%"></i></div>
            </section>
          </div>
        </div>
        <div class="ui-load" aria-hidden="true"><i></i></div>
        <div class="in-splash">
          <div class="in-card">
            <p class="k">Shift layananmu dimulai</p>
            <h1>The Difficult Customer <span>Case</span></h1>
            <p class="s">4 pelanggan menunggu balasanmu. Siap melayani?</p>
            <button class="in-start" type="button"><i>${'<svg viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0l10 6-10 6z"/></svg>'}</i>MULAI</button>
          </div>
        </div>
        <div class="in-boot" aria-hidden="true"></div>
        <span class="in-cursor" aria-hidden="true"><svg viewBox="0 0 22 22"><path d="M3 2v16.5l4.6-4.1 3.2 6.3 2.6-1.2-3.1-6.2H16.6z" fill="#fff" stroke="#0A2A5A" stroke-width="1.6" stroke-linejoin="round"/></svg></span>
      </div>
    </div>
    <div class="in-keyboard" aria-hidden="true"></div>
    <div class="in-mouse" aria-hidden="true"></div>
    <div class="in-notifs" aria-hidden="true">
      <div class="in-nhead"><span><svg viewBox="0 0 12 12"><path d="M2 4l4 4 4-4"/></svg>Tampilkan lebih sedikit</span><i><svg viewBox="0 0 14 14"><path d="M3 3l8 8M11 3l-8 8"/></svg></i></div>
      <div class="in-nlist"></div>
    </div>
    <div class="in-zoe in-fade" aria-hidden="true">
      <svg viewBox="0 0 640 900">
        <defs>
          <linearGradient id="inJacket" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8443D"/><stop offset="1" stop-color="#B8231E"/></linearGradient>
          <linearGradient id="inHair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7A4E36"/><stop offset="1" stop-color="#3E2618"/></linearGradient>
        </defs>
        <path d="M200 455 L325 455 L338 530 L190 530 Z" fill="#E9B993"/>
        <path d="M0 900 L0 575 C70 528 175 508 262 512 C352 516 432 548 502 606 C566 660 612 768 640 900 Z" fill="url(#inJacket)"/>
        <path d="M392 566 C444 606 482 668 508 762 L548 900 L476 900 C456 804 424 704 364 604 Z" fill="#EEF1F6"/>
        <path d="M138 528 C202 506 300 506 366 528 L356 556 C292 538 212 538 150 556 Z" fill="#A51E1A"/>
        <path d="M58 46 C108 -36 362 -48 424 62 C474 154 476 332 446 432 C424 504 364 540 262 540 C160 540 90 504 68 432 C38 332 28 152 58 46 Z" fill="url(#inHair)"/>
        <path d="M150 40 C120 160 118 330 140 470 M250 20 C232 170 236 340 250 520 M340 40 C364 170 370 330 350 480" stroke="rgba(255,220,190,.09)" stroke-width="7" fill="none" stroke-linecap="round"/>
        <ellipse cx="452" cy="300" rx="20" ry="32" fill="#EFC3A0"/>
        <circle cx="455" cy="344" r="8" fill="#fff" stroke="#D9E1EC" stroke-width="2"/>
      </svg>
    </div>
  </div></div>
  <button class="in-skip" type="button">Lewati</button>`;

  document.documentElement.classList.add('intro-on');
  document.body.prepend(root);

  const $ = s => root.querySelector(s);
  const cam = $('.in-cam'), stage = $('.in-stage'), screen = $('.in-screen'), cursor = $('.in-cursor');
  const qList = $('.q-list'), qCount = $('.q-count'), sWait = $('.s-wait'), load = $('.ui-load i');
  const nBox = $('.in-notifs'), nList = $('.in-nlist'), startBtn = $('.in-start');

  function fit() {
    const s = Math.min(innerWidth / 1600, innerHeight / 900), top = innerHeight / 2 - 450 * s;
    stage.style.transform = `translate(${-800 * s}px, ${-450 * s}px) scale(${s})`;
    root.style.setProperty('--wain-y', ((top + 620 * s) / innerHeight * 100) + '%');
    root.style.setProperty('--desk-y', ((top + 740 * s) / innerHeight * 100) + '%');
  }
  fit(); addEventListener('resize', fit);

  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, reduce ? 0 : ms));
  const pos = el => { let x = 0, y = 0; while (el && el !== screen) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x, y }; };
  const moveTo = (el, dx = .5, dy = .55) => { if (!el) return; const p = pos(el); cursor.style.transform = `translate(${p.x + el.offsetWidth * dx}px, ${p.y + el.offsetHeight * dy}px)`; };

  const PEOPLE = [
    { who: 'Leia', msg: 'Mbak, mobil saya kok belum selesai? Katanya jam 12!', topic: 'Mobil belum selesai', img: 'images/leia.webp', late: true },
    { who: 'Bu Dewi', msg: 'Tagihannya kok beda dari estimasi, ya?', topic: 'Tanya tagihan', ini: 'BD', col: '#F27A21' },
    { who: 'Pak Budi', msg: 'Halo, saya mau booking servis berkala besok.', topic: 'Booking servis', ini: 'PB', col: '#17B3D4' },
    { who: 'Dimas', msg: 'Kak, bisa cek rem dan kaki-kaki mobil?', topic: 'Cek rem', ini: 'DM', col: '#1E9E5A' }
  ];
  let count = 0;
  const ages = [];
  function arrive(p) {
    count++;
    /* notifikasi baru di paling atas, yang lama bertambah "umur"-nya */
    ages.forEach(a => { a.min++; a.el.textContent = a.min + ' mnt'; });
    const wrap = document.createElement('div');
    wrap.className = 'in-nw';
    wrap.innerHTML = `<div><div class="in-n"><span class="in-nic">${CHAT}</span><span><span class="in-nwho">${p.who}</span><span class="in-nmsg">${p.msg}</span></span><span class="in-ntime">sekarang</span></div></div>`;
    nList.prepend(wrap);
    ages.push({ el: wrap.querySelector('.in-ntime'), min: 0 });
    nBox.classList.add('has');
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('is-in')));
    /* baris antrean di monitor */
    const tk = document.createElement('div');
    tk.className = 'in-tk';
    tk.innerHTML = `${p.img ? `<img src="${p.img}" alt="">` : `<i class="in-av" style="background:${p.col}">${p.ini}</i>`}<b>${p.who}</b><span>${p.topic}</span><em class="${p.late ? 'is-late' : ''}">${p.late ? 'Terlambat' : 'Baru'}</em>`;
    qList.append(tk);
    qCount.textContent = count; sWait.textContent = count;
  }

  const setLoad = pct => { load.style.width = pct + '%'; };
  setLoad(8);
  at(700, () => { arrive(PEOPLE[0]); setLoad(30); });
  at(1300, () => { cursor.classList.add('is-on'); moveTo($('.ui-chart'), .6, .4); });
  at(1700, () => { arrive(PEOPLE[1]); setLoad(52); });
  at(2100, () => { const t = qList.children[0]; moveTo(t, .5, .5); t && t.classList.add('is-hover'); });
  at(2700, () => { arrive(PEOPLE[2]); setLoad(74); });
  at(3200, () => { qList.children[0]?.classList.remove('is-hover'); const t = qList.children[1]; moveTo(t, .5, .5); t && t.classList.add('is-hover'); });
  at(3700, () => { arrive(PEOPLE[3]); setLoad(92); });
  at(4500, () => {
    setLoad(100); qList.querySelectorAll('.is-hover').forEach(t => t.classList.remove('is-hover'));
    root.classList.add('ready');
    setTimeout(() => { moveTo(startBtn, .82, .75); startBtn.focus({ preventScroll: true }); }, 350);
  });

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
    if (!toApp || reduce) { if (toApp) document.getElementById('startBtn')?.click(); close(); return; }
    /* Mulai: aplikasi berpindah ke Kenali Karakter di balik layar, kamera masuk ke monitor */
    document.getElementById('startBtn')?.click();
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
