/* Simulasi mengetik sudut pandang orang pertama (meja CS Shop & Drive).
   Lapisan terpisah: latar (SVG), monitor (DOM, teks asli), keyboard (DOM, perspektif 3D), dua tangan (SVG).
   Semua digerakkan oleh tombol keyboard fisik: tombol turun-naik, tangan bergeser ke tombol, jari yang tepat menekan. */
(function(){
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* tata letak keyboard: [kode, label, lebar] */
const ROWS=[
 [['Digit1','1'],['Digit2','2'],['Digit3','3'],['Digit4','4'],['Digit5','5'],['Digit6','6'],['Digit7','7'],['Digit8','8'],['Digit9','9'],['Digit0','0'],['Minus','-'],['Backspace','⌫',1.9]],
 [['KeyQ','Q'],['KeyW','W'],['KeyE','E'],['KeyR','R'],['KeyT','T'],['KeyY','Y'],['KeyU','U'],['KeyI','I'],['KeyO','O'],['KeyP','P'],['BracketLeft','['],['BracketRight',']']],
 [['KeyA','A'],['KeyS','S'],['KeyD','D'],['KeyF','F'],['KeyG','G'],['KeyH','H'],['KeyJ','J'],['KeyK','K'],['KeyL','L'],['Semicolon',';'],['Quote',"'"],['Enter','↵',1.6]],
 [['ShiftLeft','Shift',1.9],['KeyZ','Z'],['KeyX','X'],['KeyC','C'],['KeyV','V'],['KeyB','B'],['KeyN','N'],['KeyM','M'],['Comma',','],['Period','.'],['Slash','/'],['ShiftRight','Shift',1.9]],
 [['Space','',7]]
];
/* jari: tangan (L/R) + nomor jari 0 kelingking .. 3 telunjuk, 4 jempol */
const FING={};
[['L',0,'Digit1 KeyQ KeyA KeyZ ShiftLeft'],['L',1,'Digit2 KeyW KeyS KeyX'],['L',2,'Digit3 KeyE KeyD KeyC'],['L',3,'Digit4 Digit5 KeyR KeyT KeyF KeyG KeyV KeyB'],
 ['R',3,'Digit6 Digit7 KeyY KeyU KeyH KeyJ KeyN KeyM'],['R',2,'Digit8 KeyI KeyK Comma'],['R',1,'Digit9 KeyO KeyL Period'],['R',0,'Digit0 Minus KeyP BracketLeft BracketRight Semicolon Quote Slash ShiftRight Backspace Enter']]
 .forEach(([h,f,list])=>list.split(' ').forEach(c=>FING[c]=[h,f]));
function codeOf(ch){ if(ch===' ') return 'Space'; const l=ch.toLowerCase();
  if(/[a-z]/.test(l)) return 'Key'+l.toUpperCase(); if(/[0-9]/.test(ch)) return 'Digit'+ch;
  return {',':'Comma','.':'Period','/':'Slash','?':'Slash','-':'Minus',';':'Semicolon',':':'Semicolon',"'":'Quote','"':'Quote','!':'Digit1'}[ch]||''; }
const same=(a,b)=>a.toLowerCase()===b.toLowerCase();
const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

/* ---------- ilustrasi latar 1600x900: dinding, jendela, rak, poster, lampu, meja, properti ---------- */
const SCENE=`<svg class="ty-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs>
 <linearGradient id="tyWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B4A8C"/><stop offset="1" stop-color="#0E2F63"/></linearGradient>
 <linearGradient id="tyDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9A56E"/><stop offset=".08" stop-color="#C98F57"/><stop offset="1" stop-color="#9E6638"/></linearGradient>
 <linearGradient id="tyWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD3FF"/><stop offset="1" stop-color="#D8EEFF"/></linearGradient>
 <radialGradient id="tyLamp" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".55"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
 <radialGradient id="tyVig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#020A1A" stop-opacity=".45"/></radialGradient>
</defs>
<rect width="1600" height="900" fill="url(#tyWall)"/>
<g opacity=".18" stroke="#9CC4F2" stroke-width="2"><path d="M0 120H1600M0 250H1600M0 380H1600"/></g>
<!-- jendela dengan kerai -->
<g transform="translate(1180 70)"><rect width="330" height="300" rx="10" fill="#0B2550"/><rect x="14" y="14" width="302" height="272" rx="4" fill="url(#tyWin)"/>
 <g fill="#5F9FD9" opacity=".55"><circle cx="70" cy="230" r="60"/><circle cx="150" cy="250" r="50"/><circle cx="250" cy="225" r="64"/></g>
 <g stroke="#EAF5FF" stroke-width="7" opacity=".9"><path d="M14 40H316M14 72H316M14 104H316M14 136H316M14 168H316"/></g>
 <rect x="10" y="286" width="310" height="14" rx="4" fill="#0B2550"/></g>
<!-- rak dengan map, kotak, piala -->
<g transform="translate(90 150)"><rect y="150" width="470" height="16" rx="3" fill="#8A5A33"/><rect y="166" width="470" height="8" fill="#5E3B1F" opacity=".6"/>
 <rect x="20" y="40" width="34" height="110" rx="3" fill="#0B6CC2"/><rect x="58" y="52" width="30" height="98" rx="3" fill="#E8F43C"/><rect x="92" y="34" width="36" height="116" rx="3" fill="#0A2A5A"/><rect x="132" y="60" width="28" height="90" rx="3" fill="#5FA8EE"/>
 <g transform="rotate(12 190 150)"><rect x="168" y="58" width="30" height="94" rx="3" fill="#E0332D"/></g>
 <rect x="250" y="96" width="110" height="54" rx="4" fill="#E9EEF6"/><rect x="262" y="108" width="86" height="10" rx="3" fill="#B8C6DA"/>
 <g transform="translate(395 70)"><path d="M10 0h36l-4 30a14 14 0 0 1-28 0z" fill="#F2C744"/><rect x="22" y="44" width="12" height="20" fill="#D9A92E"/><rect x="10" y="64" width="36" height="14" rx="3" fill="#0A2A5A"/></g></g>
<!-- poster Shop & Drive -->
<g transform="translate(120 74) scale(.72)"><rect width="230" height="130" rx="10" fill="#0A2A5A" stroke="#E8F43C" stroke-width="4"/>
 <text x="115" y="58" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="40" fill="#fff" letter-spacing="2">SHOP &amp; DRIVE</text>
 <text x="115" y="94" text-anchor="middle" font-family="Plus Jakarta Sans,Segoe UI,sans-serif" font-weight="700" font-size="17" fill="#E8F43C">Dengar · Empati · Solusi</text></g>
<!-- lampu meja + cahaya -->
<ellipse cx="300" cy="560" rx="360" ry="170" fill="url(#tyLamp)"/>
<g transform="translate(250 330)"><path d="M10 40 L90 0" stroke="#0A2A5A" stroke-width="12" stroke-linecap="round"/><path d="M90 0 L60 140" stroke="#0A2A5A" stroke-width="12" stroke-linecap="round"/>
 <path d="M-40 40 a50 34 0 0 1 100 0z" fill="#E0332D"/><ellipse cx="60" cy="152" rx="46" ry="12" fill="#0A2A5A"/></g>
<!-- tanaman -->
<g transform="translate(1390 400)"><path d="M40 120h80l-12 70H52z" fill="#E9EEF6"/><g fill="#3FA06A"><ellipse cx="80" cy="60" rx="22" ry="62"/><ellipse cx="44" cy="80" rx="18" ry="50" transform="rotate(-30 44 80)"/><ellipse cx="116" cy="80" rx="18" ry="50" transform="rotate(30 116 80)"/></g></g>
<!-- meja -->
<path d="M70 500 H1530 L1600 900 H0 Z" fill="url(#tyDesk)"/>
<path d="M70 500 H1530 L1534 516 H66 Z" fill="#E7B985"/>
<g opacity=".12" stroke="#5E3B1F" stroke-width="3" fill="none"><path d="M120 600 C 500 590, 900 620, 1480 600"/><path d="M60 720 C 520 700, 1000 740, 1560 710"/><path d="M30 830 C 500 820, 1100 850, 1580 820"/></g>
<!-- penyangga monitor -->
<path d="M770 440 h60 l12 90 h-84z" fill="#0F1B2E"/><ellipse cx="800" cy="534" rx="120" ry="18" fill="#0F1B2E"/><ellipse cx="800" cy="529" rx="108" ry="12" fill="#1B2A44"/>
<!-- mug -->
<g transform="translate(150 610)"><path d="M70 30 a34 26 0 1 1 0 52" stroke="#fff" stroke-width="14" fill="none"/><path d="M0 0h80v100a14 14 0 0 1-14 14H14A14 14 0 0 1 0 100z" fill="#fff"/><ellipse cx="40" cy="0" rx="40" ry="10" fill="#6B3E1E"/>
 <text x="40" y="70" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="30" fill="#0B6CC2">S&amp;D</text></g>
<!-- ponsel -->
<g transform="translate(1290 600) rotate(8)"><rect width="120" height="210" rx="18" fill="#0F1B2E"/><rect x="9" y="12" width="102" height="180" rx="10" fill="#1E5FAE"/>
 <rect x="22" y="34" width="76" height="12" rx="6" fill="#E8F43C"/><rect x="22" y="58" width="60" height="10" rx="5" fill="#9FC6F0"/><rect x="22" y="78" width="70" height="10" rx="5" fill="#9FC6F0"/></g>
<!-- buku catatan -->
<g transform="translate(1110 640) rotate(-10)"><rect width="150" height="110" rx="6" fill="#F4F7FB"/><rect width="16" height="110" fill="#0B6CC2"/>
 <g fill="#B8C6DA"><rect x="30" y="24" width="96" height="6" rx="3"/><rect x="30" y="44" width="80" height="6" rx="3"/><rect x="30" y="64" width="92" height="6" rx="3"/></g></g>
<rect width="1600" height="900" fill="url(#tyVig)"/>
</svg>`;

/* tangan kiri (tampak punggung tangan, jari ke atas). Tangan kanan = cermin. */
const HAND=`<svg class="ty-hsvg" viewBox="0 0 240 320" aria-hidden="true">
 <g class="ty-arm"><path d="M58 228 L182 228 L200 320 L40 320 Z" fill="#E0332D"/><path d="M58 228 L182 228 L184 242 L56 242 Z" fill="#B42520"/><path d="M118 246 L126 246 L136 320 L112 320 Z" fill="#fff" opacity=".9"/></g>
 <path class="ty-palm" d="M54 150 C 50 118, 70 104, 120 104 C 172 104, 192 118, 188 152 L 180 214 C 176 232, 160 238, 120 238 C 82 238, 64 232, 60 214 Z" fill="#F2C4A0" stroke="#C98B65" stroke-width="2"/>
 <g class="ty-f f0"><rect x="46" y="62" width="30" height="86" rx="15" fill="#F2C4A0" stroke="#C98B65" stroke-width="2"/><rect x="52" y="66" width="18" height="16" rx="8" fill="#FBE3D2"/><circle class="tip" cx="61" cy="66" r="1" fill="none"/></g>
 <g class="ty-f f1"><rect x="80" y="36" width="31" height="100" rx="15.5" fill="#F2C4A0" stroke="#C98B65" stroke-width="2"/><rect x="86" y="40" width="19" height="17" rx="8.5" fill="#FBE3D2"/><circle class="tip" cx="95.5" cy="40" r="1" fill="none"/></g>
 <g class="ty-f f2"><rect x="115" y="28" width="32" height="108" rx="16" fill="#F2C4A0" stroke="#C98B65" stroke-width="2"/><rect x="121" y="32" width="20" height="18" rx="9" fill="#FBE3D2"/><circle class="tip" cx="131" cy="32" r="1" fill="none"/></g>
 <g class="ty-f f3"><rect x="151" y="44" width="31" height="98" rx="15.5" fill="#F2C4A0" stroke="#C98B65" stroke-width="2"/><rect x="157" y="48" width="19" height="17" rx="8.5" fill="#FBE3D2"/><circle class="tip" cx="166.5" cy="48" r="1" fill="none"/></g>
 <g class="ty-f f4"><rect x="176" y="118" width="30" height="84" rx="15" fill="#F2C4A0" stroke="#C98B65" stroke-width="2" transform="rotate(38 191 160)"/><circle class="tip" cx="220" cy="130" r="1" fill="none"/></g>
 <path d="M86 150 q 34 10 68 0" stroke="#D99A74" stroke-width="3" fill="none" opacity=".6"/>
</svg>`;

function build(root,spec){
  root.innerHTML=`<div class="ty-stage">${SCENE}
   <div class="ty-mon"><div class="ty-scr" aria-live="polite"></div><span class="ty-led"></span><i class="ty-note a" aria-hidden="true">Dengar<br>Empati<br>Solusi</i><i class="ty-note b" aria-hidden="true">Kabari<br>pelanggan</i></div>
   <div class="ty-kbw"><div class="ty-kb">${ROWS.map(r=>'<div class="ty-row">'+r.map(([c,l,w])=>'<span class="ty-k" data-c="'+c+'"'+(w?' style="--w:'+w+'"':'')+'><i>'+esc(l)+'</i></span>').join('')+'</div>').join('')}</div></div>
   <div class="ty-hw L"><div class="ty-hi">${HAND}</div></div>
   <div class="ty-hw R"><div class="ty-hi">${HAND}</div></div>
   <button class="ty-start" type="button"><b>Klik di sini untuk mulai mengetik</b><span>Gunakan keyboard laptopmu</span></button>
  </div><input class="ty-in" type="text" aria-label="Ketik balasan di sini" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">`;
}

function mount(sl,spec,opt){
  const root=$('.ty',sl); build(root,spec);
  const scr=$('.ty-scr',root), inp=$('.ty-in',root), kb=$('.ty-kb',root), stage=$('.ty-stage',root);
  const H={L:{el:$('.ty-hw.L',root),rx:0,ry:0,mx:0,my:0,t:0},R:{el:$('.ty-hw.R',root),rx:0,ry:0,mx:0,my:0,t:0}};
  const S={li:0,typed:[],keys:0,good:0,t0:0,tEnd:0,lock:false,fin:false,tick:null,last:[]};
  const key=c=>$('.ty-k[data-c="'+c+'"]',kb);
  const free=spec.ty==='text', tgt=()=>free?'':spec.lines[S.li][1];
  const WHO={host:'Host',zoe:'Zoe',rian:'Rian',leia:'Bu Leia'};

  function setHand(h,quick){ const o=H[h]; o.el.classList.toggle('back',!quick);
    o.el.style.transform='translate('+(o.rx+o.mx)+'px,'+(o.ry+o.my)+'px) rotate('+(o.rot||0)+'deg)'; }
  function center(el){ const r=el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; }
  /* posisi istirahat: telunjuk kiri di F, telunjuk kanan di J */
  function calibrate(){ ['L','R'].forEach(h=>{ const o=H[h]; o.rx=o.ry=o.mx=o.my=0; o.rot=0; o.el.classList.add('back'); o.el.style.transform='none';
    const tip=$('.f3 .tip',o.el), k=key(h==='L'?'KeyF':'KeyJ'); if(!tip||!k) return; const [tx,ty]=center(tip), [kx,ky]=center(k);
    o.rx=kx-tx; o.ry=ky-ty+6; setHand(h,false); }); }
  function press(code){ const k=key(code); if(k){ k.classList.remove('dn'); void k.offsetWidth; k.classList.add('dn'); setTimeout(()=>k.classList.remove('dn'),120); }
    const f=FING[code]||(code==='Space'?[S.space=(S.space==='L'?'R':'L'),4]:null); if(!f||!k||reduce) return;
    const [h,fi]=f, o=H[h], fg=$('.f'+fi,o.el), tip=$('.tip',fg);
    const [tx,ty]=center(tip), [kx,ky]=center(k);
    /* tangan bergeser sebagian, sisanya dijangkau jari; sedikit acak supaya tidak monoton */
    o.mx=Math.max(-150,Math.min(150,o.mx+(kx-tx)*.82+(Math.random()-.5)*4)); o.my=Math.max(-70,Math.min(50,o.my+(ky-ty)*.62));
    o.rot=(Math.random()-.5)*3+(h==='L'?-1:1)*Math.min(3,Math.abs(o.mx)/60); setHand(h,true);
    fg.classList.remove('p'); void fg.getBoundingClientRect(); fg.classList.add('p'); setTimeout(()=>fg.classList.remove('p'),140);
    const now=performance.now(); S.last=S.last.filter(t=>now-t<1200); S.last.push(now); root.classList.toggle('fast',S.last.length>=5);
    clearTimeout(o.t); o.t=setTimeout(()=>{ o.mx=o.my=0; o.rot=0; setHand(h,false); },420); }

  function stats(){ const ms=(S.tEnd||performance.now())-(S.t0||performance.now()), min=Math.max(ms/60000,1/60);
    return {wpm:S.t0?Math.round((S.good/5)/min):0, acc:S.keys?Math.round(S.good/S.keys*100):100, time:S.t0?ms:0}; }
  const mmss=ms=>{ const s=Math.floor(ms/1000); return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); };
  function render(){ root.classList.toggle('fin',S.fin); if(free) return renderFree(); const T=tgt(), n=S.typed.length, st=stats();
    if(S.fin){ scr.innerHTML=`<div class="ty-app"><header><b>Shop &amp; Drive</b><span>Layanan Pelanggan</span></header><div class="ty-done">
      <span class="ty-badge">Latihan selesai</span><h3>Chat Bu Leia terbalas!</h3><div class="ty-big"><div><b>${st.wpm}</b><span>WPM</span></div><div><b>${st.acc}%</b><span>Akurasi</span></div><div><b>${mmss(st.time)}</b><span>Waktu</span></div></div>
      <div class="ty-acts"><button type="button" class="ty-btn" data-next>Lanjut</button><button type="button" class="ty-btn ghost" data-again>Ulangi</button></div></div></div>`;
      $('[data-next]',scr).onclick=()=>{ const nx=document.getElementById('next'); if(nx) nx.click(); };
      $('[data-again]',scr).onclick=()=>{ reset(); inp.focus({preventScroll:true}); }; return; }
    const chat=spec.lines.slice(0,S.li+1).map(([q,a],j)=>'<p class="ty-msg in"><span>Bu Leia</span>'+esc(q)+'</p>'+(j<S.li?'<p class="ty-msg out"><span>Zoe (kamu)</span>'+esc(a)+'</p>':'')).join('');
    const chars=[...T].map((c,j)=>{ let cls=j<n?(same(S.typed[j],c)?'ok':'no'):(j===n?'cur':''); const show=j<n&&!same(S.typed[j],c)?(c===' '?'·':esc(c)):(c===' '?' ':esc(c)); return '<span class="'+cls+'">'+show+'</span>'; }).join('');
    const prog=((S.li+n/T.length)/spec.lines.length*100).toFixed(1);
    scr.innerHTML=`<div class="ty-app"><header><b>Shop &amp; Drive</b><span>Chat · Bu Leia</span><em>${mmss(st.time)}</em></header>
     <div class="ty-chat">${chat}</div>
     <div class="ty-type"><span class="ty-lab">Ketik balasan ${S.li+1} dari ${spec.lines.length}</span><p class="ty-txt">${chars}</p></div>
     <footer><div class="ty-pg"><i style="width:${prog}%"></i></div><span><b>${st.wpm}</b> WPM</span><span><b>${st.acc}%</b> Akurasi</span></footer></div>`;
    const ch=$('.ty-chat',scr); ch.scrollTop=ch.scrollHeight;
    $$('.ty-k.nx',kb).forEach(k=>k.classList.remove('nx')); const nk=key(codeOf(T[n]||'')); if(nk) nk.classList.add('nx'); }

  /* mode jawaban bebas (pertanyaan terbuka): tanpa teks target, jawaban siswa tampil langsung di monitor */
  const words=t=>t.trim()?t.trim().split(/\s+/).length:0;
  function renderFree(){ const st=stats(), txt=S.typed.join(''), w=words(txt);
    if(S.fin){ scr.innerHTML=`<div class="ty-app"><header><b>Shop &amp; Drive</b><span>Catatan Belajar</span></header><div class="ty-done">
      <span class="ty-badge">Jawaban tersimpan</span><h3>Terima kasih!</h3><p class="ty-quote">${esc(txt.trim())}</p>
      <p class="ty-note2">Jawabanmu ikut dikirim ke pengajar setelah Kasus Akhir selesai.</p>
      <div class="ty-acts"><button type="button" class="ty-btn" data-next>Lanjut</button></div></div></div>`;
      $('[data-next]',scr).onclick=()=>{ const nx=document.getElementById('next'); if(nx) nx.click(); }; return; }
    const intro=(spec.d||[]).map(([who,t])=>'<p class="ty-msg in"><span>'+(WHO[who]||who)+'</span>'+esc(t)+'</p>').join('');
    const pre=spec.pre?'<div class="ty-msg in ty-ctx"><span>Konteks</span>'+spec.pre+'</div>':'';
    scr.innerHTML=`<div class="ty-app"><header><b>Shop &amp; Drive</b><span>Catatan Belajar</span><em>${mmss(st.time)}</em></header>
     <div class="ty-chat">${intro}${pre}</div>
     <p class="ty-q"><span>Pertanyaan</span>${esc(spec.q)}</p>
     <div class="ty-type ty-free"><span class="ty-lab">Jawabanmu</span><p class="ty-txt">${txt?'<span class="ok">'+esc(txt)+'</span>':'<span class="ty-ph">Mulai ketik jawabanmu…</span>'}<span class="cur"> </span></p></div>
     <footer><span><b>${w}</b> kata</span><span><b>${st.wpm}</b> WPM</span><span class="ty-msgx">${S.msg||''}</span><button type="button" class="ty-btn ty-send" data-send${txt.trim().length<3?' disabled':''}>Kirim Jawaban</button></footer></div>`;
    const ch=$('.ty-chat',scr); ch.scrollTop=ch.scrollHeight; const tb=$('.ty-free',scr); tb.scrollTop=tb.scrollHeight;
    $('[data-send]',scr).onclick=submit; }
  function submit(){ const txt=S.typed.join('').trim(); if(txt.length<3){ S.msg='Tulis jawabanmu dulu, ya.'; render(); return; }
    S.msg=''; S.fin=true; S.tEnd=performance.now(); clearInterval(S.tick); if(opt.sfx&&opt.sfx.good) opt.sfx.good(); render(); if(opt.submit) opt.submit(txt); }
  function reset(){ S.li=0; S.typed=[]; S.keys=0; S.good=0; S.t0=0; S.tEnd=0; S.fin=false; S.lock=false; clearInterval(S.tick); S.tick=null; render(); }
  function lineDone(){ S.lock=true; if(opt.sfx&&opt.sfx.good) opt.sfx.good(); scr.classList.add('sent');
    setTimeout(()=>{ scr.classList.remove('sent'); S.lock=false; if(S.li<spec.lines.length-1){ S.li++; S.typed=[]; render(); }
      else { S.fin=true; S.tEnd=performance.now(); clearInterval(S.tick); $$('.ty-k.nx',kb).forEach(k=>k.classList.remove('nx')); render(); if(opt.done) opt.done(); } },650); }

  function typeChar(ch,code){ if(S.fin||S.lock) return; const T=tgt(); if(!free&&S.typed.length>=T.length) return;
    if(!S.t0){ S.t0=performance.now(); S.tick=setInterval(()=>{ if(!S.fin) render(); },1000); }
    if(free){ if(S.typed.length>=600) return; S.typed.push(ch); S.keys++; S.good++; S.msg=''; press(code||codeOf(ch)); render(); return; }
    const ok=same(ch,T[S.typed.length]); S.typed.push(ch); S.keys++; if(ok) S.good++;
    press(code||codeOf(ch)); render(); if(S.typed.length===T.length) lineDone(); }
  function back(){ if(S.fin||S.lock) return; press('Backspace'); if(S.typed.length){ S.typed.pop(); render(); } }
  inp.addEventListener('keydown',e=>{ if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing) return; const code=e.code||codeOf(e.key);
    if(e.key==='Shift'){ press(code); return; }
    if(e.key==='Tab'||e.key==='Unidentified'||e.key==='Process') return;
    if(S.fin){ if(e.key==='Enter'){ e.preventDefault(); const nx=document.getElementById('next'); if(nx) nx.click(); } return; }
    if(e.key==='Backspace'){ e.preventDefault(); back(); return; }
    if(free&&e.key==='Enter'){ e.preventDefault(); press('Enter'); submit(); return; }
    if(e.key.length!==1) return;
    e.preventDefault(); typeChar(e.key,code); });
  /* cadangan: keyboard ponsel/IME atau teks yang disisipkan tanpa keydown */
  inp.addEventListener('beforeinput',e=>{ if(e.inputType==='deleteContentBackward'){ e.preventDefault(); back(); } });
  inp.addEventListener('input',()=>{ const v=inp.value; inp.value=''; [...v].forEach(ch=>typeChar(ch)); });

  const focus=()=>{ inp.focus({preventScroll:true}); };
  inp.addEventListener('focus',()=>root.classList.add('on')); inp.addEventListener('blur',()=>root.classList.remove('on'));
  stage.addEventListener('pointerdown',e=>{ if(e.target.closest('button[data-next],button[data-again],button[data-send]')) return; e.preventDefault(); focus(); });
  $('.ty-start',root).addEventListener('click',focus);
  addEventListener('resize',()=>{ if(sl.classList.contains('active')) calibrate(); });
  render();
  return { enter(){ requestAnimationFrame(()=>requestAnimationFrame(()=>{ calibrate(); render(); focus(); })); } };
}
window.TypingSim={mount};
})();
