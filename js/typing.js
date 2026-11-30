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
 <linearGradient id="tyWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4ECDF"/><stop offset="1" stop-color="#E9DECB"/></linearGradient>
 <linearGradient id="tySide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E4D8C4"/><stop offset="1" stop-color="#EDE3D2"/></linearGradient>
 <linearGradient id="tyBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#AEBACA"/><stop offset="1" stop-color="#9AA8BA"/></linearGradient>
 <linearGradient id="tyDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1E8D9"/><stop offset=".5" stop-color="#E8DCC8"/><stop offset="1" stop-color="#DACAB1"/></linearGradient>
 <linearGradient id="tyGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9D8E6"/><stop offset="1" stop-color="#9FB2C4"/></linearGradient>
 <linearGradient id="tySun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6E2" stop-opacity=".75"/><stop offset="1" stop-color="#FFF6E2" stop-opacity="0"/></linearGradient>
 <radialGradient id="tyVig" cx=".5" cy=".45" r=".8"><stop offset=".65" stop-color="#3B2A14" stop-opacity="0"/><stop offset="1" stop-color="#3B2A14" stop-opacity=".22"/></radialGradient>
</defs>
<rect width="1600" height="900" fill="url(#tyWall)"/>
<path d="M0 0 H360 V500 H0 Z" fill="url(#tySide)"/>
<rect x="356" y="0" width="6" height="500" fill="#D9CCB6"/>
<rect x="362" y="318" width="1238" height="190" fill="url(#tyBand)"/><rect x="362" y="314" width="1238" height="6" fill="#8E9DB0"/>
<path d="M0 330 H360 V500 H0 Z" fill="#A3B0C1"/><rect x="0" y="326" width="360" height="6" fill="#8E9DB0"/>
<g transform="translate(24 46)">
 <rect width="318" height="268" fill="#C9332A"/><rect x="12" y="12" width="294" height="244" fill="url(#tyGlass)"/>
 <g transform="translate(12 12)">
  <rect width="294" height="92" fill="#DCE4EC"/><g fill="#FFFFFF" opacity=".95"><rect x="22" y="22" width="90" height="8" rx="3"/><rect x="160" y="30" width="96" height="8" rx="3"/></g>
  <rect y="92" width="294" height="110" fill="#B9C6D3"/><g fill="#E9EFF5" opacity=".8"><rect x="150" y="104" width="54" height="40"/><rect x="214" y="104" width="54" height="40"/></g>
  <g fill="#D33A2E"><rect x="96" y="70" width="12" height="150"/><rect x="200" y="70" width="12" height="150"/><rect x="96" y="70" width="116" height="10"/></g>
  <path d="M10 196 q10 -38 54 -42 h66 q34 4 52 40 v20 h-172z" fill="#3A4250"/><circle cx="46" cy="214" r="17" fill="#22272F"/><circle cx="150" cy="214" r="17" fill="#22272F"/><path d="M62 160 h50 l22 24 h-86z" fill="#9DB3C8"/>
  <rect y="226" width="294" height="18" fill="#8E9AA6"/>
 </g>
 <path d="M12 12 L120 12 L40 256 L12 256 Z" fill="#fff" opacity=".18"/>
</g>
<path d="M362 40 L600 40 L930 500 L620 500 Z" fill="url(#tySun)" opacity=".55"/>
<path d="M650 40 L760 40 L1080 500 L960 500 Z" fill="url(#tySun)" opacity=".4"/>
<g transform="translate(1262 62)"><rect width="150" height="190" fill="#4A4C52"/><rect x="10" y="10" width="130" height="170" fill="#F7F7F5"/>
 <rect x="22" y="26" width="76" height="12" fill="#8D9097"/><g fill="#C9CCD2"><rect x="22" y="56" width="104" height="6"/><rect x="22" y="72" width="96" height="6"/><rect x="22" y="88" width="104" height="6"/><rect x="22" y="104" width="70" height="6"/></g></g>
<g transform="translate(1440 52)"><rect width="170" height="200" fill="#4A4C52"/><rect x="10" y="10" width="150" height="180" fill="#F7F7F5"/>
 <rect x="22" y="26" width="110" height="26" fill="#8D9097"/><g fill="#C9CCD2"><rect x="22" y="70" width="120" height="6"/><rect x="22" y="86" width="110" height="6"/><rect x="22" y="102" width="120" height="6"/><rect x="22" y="118" width="90" height="6"/></g></g>
<rect x="1240" y="452" width="370" height="60" fill="#E2D6C2"/><rect x="1240" y="446" width="370" height="10" fill="#EFE5D5"/>
<g transform="translate(1250 386)"><g fill="#3E444C"><path d="M0 18 h120 l-8 14 h-104z"/><path d="M0 40 h120 l-8 14 h-104z"/></g><g fill="#F6F6F4"><rect x="10" y="10" width="100" height="8"/><rect x="10" y="32" width="100" height="8"/></g></g>
<g transform="translate(1390 316)">
 <rect width="44" height="132" rx="3" fill="#4C5560"/><rect x="48" width="44" height="132" rx="3" fill="#D9433A"/><rect x="96" width="44" height="132" rx="3" fill="#3F8FC4"/><rect x="144" width="44" height="132" rx="3" fill="#2D4A6E"/>
 <g fill="#F4F1EA"><rect x="9" y="14" width="26" height="40" rx="2"/><rect x="57" y="14" width="26" height="40" rx="2"/><rect x="105" y="14" width="26" height="40" rx="2"/><rect x="153" y="14" width="26" height="40" rx="2"/></g>
 <g fill="#22262C"><circle cx="22" cy="104" r="7"/><circle cx="70" cy="104" r="7"/><circle cx="118" cy="104" r="7"/><circle cx="166" cy="104" r="7"/></g></g>
<path d="M0 500 H1600 V900 H0 Z" fill="url(#tyDesk)"/>
<rect x="0" y="500" width="1600" height="12" fill="#F7F0E4"/><rect x="0" y="512" width="1600" height="4" fill="#D8C9B1" opacity=".7"/>
<g transform="translate(40 392)"><rect width="60" height="140" rx="4" fill="#5A626C"/><rect x="66" y="8" width="60" height="132" rx="4" fill="#6B737D"/>
 <g fill="#F4F1EA"><rect x="12" y="16" width="36" height="50" rx="2"/><rect x="78" y="22" width="36" height="46" rx="2"/></g><g fill="#D9433A"><rect x="12" y="16" width="36" height="8"/><rect x="78" y="22" width="36" height="8"/></g>
 <g fill="#2A2F36"><circle cx="30" cy="114" r="8"/><circle cx="96" cy="114" r="8"/></g></g>
<g transform="translate(176 470)"><rect width="74" height="64" rx="6" fill="#E9EDF2" stroke="#C3CAD3" stroke-width="2"/>
 <g stroke-width="7" stroke-linecap="round"><path d="M18 2 L10 -46" stroke="#D9433A"/><path d="M32 0 L34 -54" stroke="#2D4A6E"/><path d="M46 2 L58 -42" stroke="#3F8FC4"/><path d="M58 4 L70 -30" stroke="#C99A3A"/></g></g>
<ellipse cx="800" cy="556" rx="150" ry="20" fill="#C8B79C" opacity=".6"/>
<path d="M772 470 h56 l10 78 h-76z" fill="#232A36"/><ellipse cx="800" cy="550" rx="126" ry="17" fill="#232A36"/><ellipse cx="800" cy="545" rx="112" ry="11" fill="#323B4A"/>
<g transform="translate(130 640)"><path d="M70 30 a34 26 0 1 1 0 52" stroke="#fff" stroke-width="14" fill="none"/><path d="M0 0h80v100a14 14 0 0 1-14 14H14A14 14 0 0 1 0 100z" fill="#fff"/><ellipse cx="40" cy="0" rx="40" ry="10" fill="#6B3E1E"/>
 <rect x="0" y="40" width="80" height="16" fill="#0B6CC2"/></g>
<g transform="translate(1270 600)"><path d="M10 40 q-6 70 40 74 h110 q46 -4 40 -74z" fill="#F2F2F0" stroke="#C9CCD0" stroke-width="2"/>
 <path d="M0 26 q100 -46 210 0 v16 q-104 -30 -210 0z" fill="#E6E7E5" stroke="#C9CCD0" stroke-width="2"/>
 <rect x="110" y="56" width="70" height="40" rx="6" fill="#DADCDE"/><g fill="#9AA0A8"><circle cx="124" cy="66" r="4"/><circle cx="144" cy="66" r="4"/><circle cx="164" cy="66" r="4"/><circle cx="124" cy="84" r="4"/><circle cx="144" cy="84" r="4"/><circle cx="164" cy="84" r="4"/></g>
 <rect x="30" y="58" width="60" height="22" rx="4" fill="#9FB7A6"/></g>
<g transform="translate(1400 760)"><rect width="190" height="20" fill="#E9E9E6"/><rect y="-14" width="190" height="16" fill="#F4F4F2"/><rect y="-28" width="190" height="16" fill="#FBFBFA"/><g fill="#C5C8CD"><rect x="20" y="-22" width="110" height="5"/></g></g>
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
   <div class="ty-mon"><div class="ty-scr" aria-live="polite"></div><span class="ty-led"></span></div>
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
