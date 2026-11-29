/* Layar pembuka: meja Customer Service. Kursor bekerja di dasbor antrean, sementara ponsel menerima pesan pelanggan.
   Tampil sekali per sesi browser saat membuka beranda. Bisa dilewati (tombol Lewati, Esc, atau Enter). */
(() => {
  const h = location.hash;
  if (h && h !== '#/' && h !== '#') return;                      // tautan langsung ke slide: tanpa pembuka
  try { if (sessionStorage.getItem('dcc.intro')) return; } catch (e) {}
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const leaf = (x, hgt, lean, w) => {
    const b = 380, t = b - hgt;
    return `<path d="M${x - w} ${b} C ${x - w} ${b - hgt * .5}, ${x + lean - w * .25} ${t + hgt * .18}, ${x + lean} ${t} C ${x + lean + w * .25} ${t + hgt * .18}, ${x + w} ${b - hgt * .5}, ${x + w} ${b} Z"/>`;
  };
  const leaves = [[70, 250, -38, 15], [96, 330, -12, 17], [120, 370, 6, 18], [142, 300, 30, 16], [160, 230, 52, 14], [108, 200, -50, 13], [150, 340, 18, 15]]
    .map(a => leaf(...a)).join('');

  const root = document.createElement('div');
  root.id = 'intro';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Memuat The Difficult Customer Case');
  root.innerHTML = `
  <div class="in-stage" aria-hidden="true">
    <div class="in-beams"><i></i><i></i><i></i><i></i></div>
    <i class="in-shadow sh-laptop"></i><i class="in-shadow sh-phone"></i><i class="in-shadow sh-pot"></i>
    <div class="in-laptop">
      <div class="lp-lid"><div class="lp-screen">
        <div class="ui">
          <div class="ui-top"><span class="in-dots"><i></i><i></i><i></i></span><span class="ui-title">Shop &amp; Drive · Meja Layanan</span><span class="ui-status">Online</span></div>
          <div class="ui-body">
            <aside class="ui-side"><i></i><i></i><i></i><i></i></aside>
            <section class="ui-list"><h6>Antrean pelanggan</h6>
              <div class="in-tk" data-k="leia"><img src="images/leia.webp" alt=""><b>Leia</b><span>Mobil belum selesai</span><em class="is-late">Terlambat</em></div>
              <div class="in-tk"><i class="in-av b">BD</i><b>Bu Dewi</b><span>Tanya tagihan</span><em>Baru</em></div>
              <div class="in-tk"><i class="in-av">PB</i><b>Pak Budi</b><span>Booking servis</span><em>Baru</em></div>
            </section>
            <section class="ui-chat">
              <div class="ch-head">Pilih pelanggan untuk membalas</div>
              <div class="ch-msgs"><p class="ch-empty">Belum ada percakapan dibuka</p></div>
              <div class="ch-input"><span class="ch-typed"></span><i class="in-caret"></i><b class="in-send">Kirim</b></div>
            </section>
          </div>
        </div>
        <i class="in-click"></i>
        <span class="in-cursor"><svg viewBox="0 0 22 22"><path d="M3 2v16.5l4.6-4.1 3.2 6.3 2.6-1.2-3.1-6.2H16.6z" fill="#fff" stroke="#0A2A5A" stroke-width="1.6" stroke-linejoin="round"/></svg></span>
      </div></div>
      <div class="lp-base"><i class="lp-keys"></i><i class="lp-pad"></i></div>
    </div>
    <div class="in-phone"><div class="ph-body"><div class="ph-screen"><b class="ph-time">15:00</b><span class="ph-date">Senin · 3 pesan baru</span></div></div></div>
    <i class="ph-glow"></i>
    <div class="in-notifs"></div>
    <div class="in-plant">
      <svg class="in-leaves" viewBox="0 0 230 380"><defs><linearGradient id="inLeaf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1F5A3A"/><stop offset=".6" stop-color="#3E8A47"/><stop offset="1" stop-color="#8DB83C"/></linearGradient></defs>
        <g fill="url(#inLeaf)" stroke="#D7E86A" stroke-width="2.5" stroke-linejoin="round">${leaves}</g></svg>
      <div class="in-pot"></div>
    </div>
  </div>
  <div class="in-hud">
    <p class="in-brand">The Difficult Customer Case</p>
    <p class="in-step" aria-live="polite">Menyalakan komputer</p>
    <div class="in-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Memuat"><i></i></div>
  </div>
  <button class="in-skip" type="button">Lewati</button>`;

  document.documentElement.classList.add('intro-on');
  document.body.prepend(root);

  const $ = s => root.querySelector(s);
  const stage = $('.in-stage'), screen = $('.lp-screen'), cursor = $('.in-cursor'), ring = $('.in-click');
  const typed = $('.ch-typed'), input = $('.ch-input'), msgs = $('.ch-msgs'), head = $('.ch-head');
  const notifs = $('.in-notifs'), phone = $('.in-phone'), glow = $('.ph-glow');
  const step = $('.in-step'), bar = $('.in-bar i'), barBox = $('.in-bar');

  /* panggung 1600x900 diskalakan agar pas, garis meja mengikuti */
  function fit() {
    const s = Math.min(innerWidth / 1600, innerHeight / 900);
    stage.style.transform = `translate(${-800 * s}px, ${-450 * s}px) scale(${s})`;
    root.style.setProperty('--desk-y', ((innerHeight / 2 - 450 * s + 560 * s) / innerHeight * 100) + '%');
  }
  fit(); addEventListener('resize', fit);

  /* lini waktu */
  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const setStep = (text, pct) => { step.textContent = text; bar.style.width = pct + '%'; barBox.setAttribute('aria-valuenow', pct); };

  const pos = el => { let x = 0, y = 0; while (el && el !== screen) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x, y }; };
  const moveTo = (el, dx = .5, dy = .55) => { const p = pos(el); cursor.style.transform = `translate(${p.x + el.offsetWidth * dx}px, ${p.y + el.offsetHeight * dy}px)`; };
  const click = () => {
    const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(cursor.style.transform);
    if (m) { ring.style.left = (+m[1] + 3) + 'px'; ring.style.top = (+m[2] + 3) + 'px'; }
    ring.classList.remove('go'); void ring.offsetWidth; ring.classList.add('go');
  };

  const NOTES = [
    { who: 'Leia', msg: 'Mbak, mobil saya kok belum selesai? Katanya jam 12!', img: 'images/leia.webp' },
    { who: 'Bu Dewi', msg: 'Tagihannya kok beda dari estimasi, ya?', ini: 'BD', cls: 'b' },
    { who: 'Pak Budi', msg: 'Besok pagi masih ada slot servis?', ini: 'PB' },
    { who: 'Rian · Mekanik', msg: 'Bearing roda mobil Leia aus, part tiba besok 10.00.', img: 'images/rian.webp' },
    { who: 'Leia', msg: 'Oke, saya tunggu kabarnya ya, Mbak.', img: 'images/leia.webp' }
  ];
  const APP = '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>';
  function notify(n) {
    const wrap = document.createElement('div');
    wrap.className = 'nt-wrap';
    wrap.innerHTML = `<div><div class="nt">
      <span class="nt-ic ${n.cls || ''}">${n.img ? `<img src="${n.img}" alt="">` : n.ini}<span class="nt-app">${APP}</span></span>
      <span><span class="nt-who">${n.who}</span><span class="nt-msg" style="display:block">${n.msg}</span></span>
      <span class="nt-meta"><span>sekarang</span><b>Shop &amp; Drive</b></span>
      <span class="nt-spark"><i></i><i></i><i></i><i></i></span></div></div>`;
    notifs.append(wrap);
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('is-in')));
    const all = [...notifs.children];
    all.slice(0, -1).forEach(w => w.classList.add('is-old'));
    if (all.length > 3) { const old = all[0]; old.classList.add('is-gone'); setTimeout(() => old.remove(), 500); }
    phone.classList.add('ping'); glow.classList.add('on');
    setTimeout(() => { phone.classList.remove('ping'); glow.classList.remove('on'); }, 900);
  }

  const REPLY = 'Mohon maaf, Kak Leia. Saya cek statusnya sekarang dan kabari estimasi barunya.';
  function typeReply(done) {
    let i = 0;
    const t = setInterval(() => {
      i += 2;
      typed.textContent = REPLY.slice(0, i);
      typed.scrollLeft = typed.scrollWidth;
      if (i >= REPLY.length) { clearInterval(t); done(); }
    }, 38);
    timers.push(t);
  }
  const bubble = (cls, text) => { const p = document.createElement('p'); p.className = 'in-bub ' + cls; p.textContent = text; msgs.querySelector('.ch-empty')?.remove(); msgs.append(p); };

  setStep('Menyalakan komputer', 8);
  at(350, () => { root.classList.add('boot'); setStep('Membuka antrean pelanggan', 22); });
  at(900, () => notify(NOTES[0]));
  at(1400, () => { cursor.classList.add('is-on'); moveTo($('.ch-msgs'), .7, .3); });
  at(1900, () => moveTo($('.in-tk[data-k=leia]'), .45, .5));
  at(2700, () => {
    click();
    $('.in-tk[data-k=leia]').classList.add('is-active');
    head.innerHTML = 'Leia <small>pelanggan · AC dan bunyi roda</small>';
    bubble('in', NOTES[0].msg);
    setStep('Membaca keluhan Leia', 40);
  });
  at(2900, () => notify(NOTES[1]));
  at(3300, () => moveTo(input, .3, .5));
  at(4100, () => { click(); input.classList.add('is-focus'); setStep('Membalas pesan Leia', 55); typeReply(() => {
    moveTo($('.in-send'), .5, .5);
    setTimeout(() => {
      click(); $('.in-send').classList.add('is-press'); setTimeout(() => $('.in-send').classList.remove('is-press'), 150);
      bubble('out', REPLY); typed.textContent = ''; input.classList.remove('is-focus');
      setStep('Pesan terkirim', 85);
      setTimeout(() => notify(NOTES[4]), 600);
      setTimeout(() => { setStep('Meja layanan siap', 100); ready.time = true; tryClose(); }, 1400);
    }, 850);
  }); });
  at(4700, () => notify(NOTES[2]));
  at(5800, () => notify(NOTES[3]));

  /* siapkan gambar beranda dan materi selama pembuka berjalan */
  const ready = { time: false, img: false };
  const imgs = ['background-1', 'background-2', 'background-3', 'host', 'zoe', 'rian', 'leia'].map(n => `images/${n}.webp`);
  let loaded = 0;
  imgs.forEach(src => { const im = new Image(); im.onload = im.onerror = () => { if (++loaded === imgs.length) { ready.img = true; tryClose(); } }; im.src = src; });
  setTimeout(() => { ready.img = true; tryClose(); }, 12000);

  let closed = false;
  function tryClose() { if (ready.time && ready.img) setTimeout(close, 900); }
  function close() {
    if (closed) return; closed = true;
    timers.forEach(t => { clearTimeout(t); clearInterval(t); });
    try { sessionStorage.setItem('dcc.intro', '1'); } catch (e) {}
    root.classList.add('out');
    document.documentElement.classList.remove('intro-on');
    /* putar ulang animasi masuk beranda supaya terlihat setelah pembuka hilang */
    const hero = document.getElementById('s1');
    if (hero && hero.getAnimations) hero.getAnimations({ subtree: true }).forEach(a => { try { a.cancel(); a.play(); } catch (e) {} });
    removeEventListener('keydown', onKey);
    setTimeout(() => { root.remove(); removeEventListener('resize', fit); }, 750);
  }
  const onKey = e => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); close(); } };
  addEventListener('keydown', onKey);
  $('.in-skip').addEventListener('click', close);
  setTimeout(() => $('.in-skip').focus({ preventScroll: true }), 50);
})();
