
(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const deck=$('#deck'), slides=$$('.slide').filter(x=>x.id!=='s2'), N=slides.length;
/* isi kartu dibungkus .cbody agar konten panjang bisa di-scroll tanpa memotong tab judul */
$$('.card').forEach(c=>{ const tb=$('.ctab',c); if(tb&&window.ttl&&!tb.children.length) tb.innerHTML=ttl(tb.textContent.trim()); const b=document.createElement('div'); b.className='cbody'; [...c.childNodes].forEach(n=>{ if(!(n.nodeType===1&&n.classList.contains('ctab'))) b.appendChild(n); }); c.appendChild(b); const fb=[...b.children].filter(n=>n.matches('[data-ok],.hact,[data-sum]')); if(fb.length){ const ft=document.createElement('div'); ft.className='cfoot'; fb.forEach(n=>ft.appendChild(n)); c.appendChild(ft); } });
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const V2_T1='v2/index.html', V2_T2='v2/tahap2.html', V2_T3='v2/tahap3.html';
/* Tahap 1, 2, dan 3 memakai tampilan baru (folder v2) */
const V2_URL={1:V2_T1,2:V2_T2,3:V2_T3};
function leaveTo(u){ document.documentElement.classList.add('leaving'); setTimeout(()=>{ location.href=u; },260); }
function toV2(i){ try{ for(const k of [1,2,3]){ if(stSlides(k).includes(i)){ leaveTo(V2_URL[k]); return true; } } }catch(e){} return false; }
/* mode buka tahap: tahap terbuka berurutan di mana pun (tes awal -> Tahap 1 -> 2 -> 3). Khusus pengujian di localhost: ?mode=open membuka semua tahap, ?mode=live mengembalikan */
const DCC_MODE=(()=>{ try{ const q=new URLSearchParams(location.search).get('mode'); if(q==='live'||q==='open') sessionStorage.setItem('dcc.mode',q); return sessionStorage.getItem('dcc.mode')||''; }catch(e){ return ''; } })();
const DCC_LOCAL=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)&&DCC_MODE==='open';
const OPEN_STAGES_LOCAL=DCC_LOCAL;
let unlocked=0, current=0, soundOn=!(window.DCC_AUDIO&&!DCC_AUDIO.state.sfx), ac=null; const done=new Set(), entered=new Set();

/* ---------- data karakter ---------- */
const CAST={
  host:{label:'HOST',name:'Host',role:'Pemandu belajar',img:'images/host.webp',tags:['Ramah','Sabar','Tidak pernah menyalahkan'],
    intro:'Aku Host-mu. Aku jelaskan konsepnya dan beri tahu alasan di balik setiap jawaban, jadi tenang saja kalau kamu salah.'},
  zoe:{label:'ZOE',name:'Zoe',role:'Service Advisor',img:'images/zoe.webp',tags:['Proaktif','Tenang','Komunikatif'],
    intro:'Aku Zoe, service advisor. Aku menerima keluhan, menjelaskan estimasi, dan memastikan pelanggan selalu dapat kabar.'},
  rian:{label:'RIAN',name:'Rian',role:'Mekanik',img:'images/rian.webp',tags:['Teliti','Terus terang','Teknis'],
    intro:'Aku Rian, mekanik. Aku yang memeriksa mobilnya. Kadang temuanku bukan kabar baik, dan itu perlu disampaikan dengan tepat.'},
  leia:{label:'LEIA',name:'Leia',role:'Pelanggan',img:'images/leia.webp',tags:['Sibuk','Menghargai kejelasan','Bisa kesal'],
    intro:'Aku Leia. Mobilku sedang bermasalah dan waktuku sempit. Tolong perlakukan aku dengan baik, ya.'}
};
const COL={host:'#17B3D4',zoe:'#E0332D',rian:'#0A2A5A',leia:'#F27A21'};
const SQ=[
 {n:'Tangibility',id:'Keterwujudan',ic:'<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 12l9-5M12 12v10M12 12L3 7"/>',
  d:'Tampilan fisik gerai, peralatan, dan penampilan petugas.',e:'Ruang tunggu rapi dan petugas berseragam bersih.'},
 {n:'Reliability',id:'Keandalan',ic:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  d:'Kemampuan memberi layanan sesuai yang dijanjikan.',e:'Mobil selesai tepat pada jam yang dijanjikan.'},
 {n:'Responsiveness',id:'Daya tanggap',ic:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  d:'Kemauan membantu pelanggan dengan cepat dan tepat.',e:'Memberi kabar progres sebelum pelanggan bertanya.'},
 {n:'Assurance',id:'Jaminan',ic:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
  d:'Pengetahuan, kesopanan, dan kemampuan petugas membangun kepercayaan.',e:'Menjelaskan penyebab kerusakan dengan paham dan sopan.'},
 {n:'Empathy',id:'Empati',ic:'<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>',
  d:'Perhatian dan pemahaman pada kebutuhan pelanggan.',e:'"Saya paham Ibu kecewa," lalu langsung bertindak.'}
];
const OPTS=[
 {k:'A',t:'Baik, Kak. Saya catat dulu keluhannya, lalu mekanik kami periksa langsung bersama Kakak.',ok:true,
  fb:'Tepat! Kamu mencatat keluhan dan memberi kepastian langkah berikutnya. Pelanggan jadi merasa didengar.'},
 {k:'B',t:'Antre dulu ya, Kak. Bengkel kami sedang ramai.',ok:false,
  fb:'Kurang tepat. Menyuruh menunggu tanpa solusi membuat pelanggan merasa tidak dilayani. Coba lagi.'},
 {k:'C',t:'Soal bunyi roda, tanya mekanik saja ya, Kak.',ok:false,
  fb:'Belum tepat. Mengoper tanpa membantu menunjukkan kurangnya kemauan melayani. Coba lagi.'}
];

/* ---------- suara (disintesis, tanpa file) ---------- */
function tone(f,d=.12,t='sine',v=.06,at=0){ if(!soundOn||!ac) return; const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+at;
  o.type=t;o.frequency.value=f;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.01);g.gain.exponentialRampToValueAtTime(.0001,n+d);
  o.connect(g);g.connect(ac.destination);o.start(n);o.stop(n+d+.03); }
const AUD=n=>window.DCC_AUDIO&&soundOn?(DCC_AUDIO.play(n),true):false;
const sfx=window.DCC_AUDIO?{click:()=>AUD('click'),good:()=>AUD('good'),bad:()=>AUD('bad'),ring:()=>AUD('ring'),start:()=>AUD('start')}:{click:()=>tone(660,.08,'triangle'),good:()=>{tone(660,.12);tone(880,.2,'sine',.06,.1)},bad:()=>tone(200,.25,'sawtooth',.035),
  ring:()=>{[0,.45].forEach(a=>{tone(880,.16,'square',.025,a);tone(1040,.16,'square',.025,a+.18)})},start:()=>{tone(523,.1,'triangle');tone(784,.12,'triangle',.06,.09);tone(1046,.25,'triangle',.06,.2)}};
function initAudio(){ try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); if(ac.resume) ac.resume(); }catch(e){} }
let toastT; function toast(m){ const t=$('#toast'); t.textContent=m; t.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('on'),2600); }

/* ---------- dialog ---------- */
function Dlg(slide){
  const el=document.createElement('div'); el.className='dlg'; el.hidden=true;
  el.innerHTML='<div class="av"><img alt=""></div><div class="box"><span class="lab"></span><p class="txt" aria-live="polite"></p><button class="nx" type="button">Lanjut</button></div>';
  slide.appendChild(el);
  const lab=$('.lab',el),txt=$('.txt',el),img=$('.av img',el),nx=$('.nx',el);
  let q=[],i=0,timer=null,full='';
  const fin=()=>{clearInterval(timer);timer=null;txt.textContent=full;nx.hidden=i>=q.length-1};
  function show(n){ i=n; const [who,text]=q[n]; el.hidden=false; el.dataset.who=who; if(slide.id==='s5')stg(who); lab.textContent=CAST[who].label; img.src=CAST[who].img; full=text; nx.hidden=true; clearInterval(timer);
    if(reduce){fin();return} let k=0; txt.textContent=''; timer=setInterval(()=>{k+=2;txt.textContent=text.slice(0,k);if(k>=text.length)fin()},22); }
  el.addEventListener('click',()=>{ if(timer){fin();return} if(i<q.length-1) show(i+1); });
  return {play(lines){q=lines;show(0)}, say(who,t){q=[[who,t]];show(0)}};
}
const dlg=[]; slides.forEach((s,k)=>{ if(k>0) dlg[k]=Dlg(s); });

/* ---------- navigasi: bagian vertikal + slide materi horizontal ---------- */
const LS='dcc.progress.v9', LS_OLD='dcc.progress.v8';
const shells=$$('.hz',deck);
const shellOf=i=>slides[i].closest('.hz');
shells.forEach(sh=>{ sh._sc=$$('.hzv>.slide',sh).map(x=>slides.indexOf(x)); sh.dataset.cur=sh._sc[0]; });
const nIntro=slides.filter((x,k)=>!shellOf(k)).length;
function setPos(sh,cur){ sh._sc.forEach(j=>{ const x=slides[j]; x.classList.toggle('pos-prev',j<cur); x.classList.toggle('pos-active',j===cur); x.classList.toggle('pos-next',j>cur); if(j===cur) x.removeAttribute('inert'); else x.setAttribute('inert',''); }); sh.dataset.cur=cur; }
shells.forEach(sh=>setPos(sh,+sh.dataset.cur));
const mod=$('#mod'), cnt=$('#cnt');
const IDX=id=>slides.indexOf(document.getElementById(id));
const MENU=IDX('s6'), PH=IDX('s5');


function save(){ try{ localStorage.setItem(LS,JSON.stringify({v:1,done:[...done],t:Date.now()})); }catch(e){} }
function migrate(){ /* v8 -> v9: slide latihan mengetik disisipkan; geser nomor slide sesudahnya */
  try{ if(localStorage.getItem(LS)) return; const o=JSON.parse(localStorage.getItem(LS_OLD)||'null'); if(!o||!Array.isArray(o.done)) return;
    const P=slides.findIndex(x=>x.classList.contains('ty-slide')); if(P<0) return; o.done=o.done.map(n=>n>=P?n+1:n); localStorage.setItem(LS,JSON.stringify(o)); localStorage.removeItem(LS_OLD); }catch(e){} }
function restore(){ migrate(); let d=null; try{ d=JSON.parse(localStorage.getItem(LS)||'null'); }catch(e){}
  if(!d||d.v!==1||!Array.isArray(d.done)) return;
  const st=new Set(d.done.filter(n=>Number.isInteger(n)&&n>=0&&n<N)); let u=0; while(u<N-1&&st.has(u)) u++;
  [...st].forEach(n=>{ if(n<u||(n===u&&u===N-1)||slides[n].closest('#mC,#mD')){ done.add(n); slides[n].classList.add('done'); entered.add(n); } });
  unlocked=u; for(let k=0;k<=u;k++) reveal(k);
  shells.forEach(sh=>{ const j=sh._sc.find(x=>!done.has(x)); setPos(sh,(j!==undefined&&j<=unlocked)?j:sh._sc[0]); }); }
function reveal(k){ const sh=shellOf(k); (sh||slides[k]).hidden=false; }

const dots=$('#dots');
slides.forEach((x,k)=>{ if(shellOf(k)) return; const b=document.createElement('button'); b.type='button'; b.dataset.i=k; b.setAttribute('aria-label','Bagian '+(k+1)); b.addEventListener('click',()=>goto(k)); dots.appendChild(b); });

function nextInfo(k){ const sh=shellOf(k); if(window.GS&&sh&&sh.id==='mC'){ if(k===window.PKI) return ['Lihat Ringkasan','Ringkasan']; const g=GS.findIndex(a=>a.includes(k)); if(g>=0&&k===GS[g].slice(-1)[0]) return ['Kembali ke Sub-topik','Sub-topik']; } if(k===MENU) return ['Mulai Belajar','Mulai']; if(!sh) return ['Bagian berikutnya','Lanjut'];
  const last=sh._sc.indexOf(k)===sh._sc.length-1; if(!last) return ['Lanjut','Lanjut'];
  return sh.dataset.final?['Selesaikan Tahap','Selesai']:['Lanjut ke Materi Berikutnya','Materi Berikut']; }
const ARR='<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';
slides.forEach((x,k)=>{ const sh=shellOf(k); const c=document.createElement('button'); c.type='button';
  if(sh){ c.className='cue h'; c.innerHTML=nextInfo(k)[0]+' '+ARR; c.addEventListener('click',()=>step(1)); }
  else { if(k>=N-1) return; c.className='cue'; c.innerHTML='Gulir ke bawah <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>'; c.addEventListener('click',()=>step(1)); }
  x.appendChild(c); });

let busy=false;
/* transisi: layar menutup seperti memuat, ganti slide, lalu terbuka */
function transit(fn,quick){ if(reduce){ fn(); return true; } if(busy) return false; busy=true; const w=$('#wipe'); w.className=quick?'q':''; void w.offsetWidth; w.classList.add('close');
  setTimeout(fn,quick?300:460); setTimeout(()=>w.classList.remove('close'),quick?340:780); setTimeout(()=>{ w.className=''; busy=false; },quick?700:1260); return true; }
function jump(i){ const sh=shellOf(i), sm={behavior:'instant'};
  if(sh){ const same=shellOf(current)===sh; sh.hidden=false; setPos(sh,i); if(!same) sh.scrollIntoView(sm); }
  else slides[i].scrollIntoView(sm);
  activate(i); }
function goto(i,force){ if(toV2(i)) return false; if(force){ for(let k=0;k<=i;k++) reveal(k); unlocked=Math.max(unlocked,i); }
  if(i<0||i>Math.min(unlocked,N-1)||i===current) return;
  const sh=shellOf(i);
  /* di dalam materi (tahap yang sama): ganti slide langsung, tanpa tirai atau transisi */
  if(sh&&sh===shellOf(current)){ if(busy) return false; busy=true; jump(i); setTimeout(()=>{ busy=false; },200); return true; }
  /* pindah bagian (beranda, karakter, peta, masuk/keluar tahap): tirai atas-bawah */
  return transit(()=>jump(i),false); }
function canNext(){ if(window.GS&&shellOf(current)===document.getElementById('mC')) return done.has(current); return done.has(current)||current<unlocked; }
function step(d){ const sh=shellOf(current); if(d>0&&current===1&&typeof passCast==='function') passCast();if(d>0&&current===1&&typeof preCta!=="undefined"&&!preCta.hidden&&window.Pretest&&!Pretest.done()){ openPretest(); return; }
  if(d>0&&!canNext()){ sfx.bad(); toast(sh?'Selesaikan aktivitas di slide ini dulu, lalu lanjut.':'Selesaikan bagian ini dulu untuk melanjutkan.'); return; }
  if(window.GS&&sh&&sh.id==='mC'){ const g=GS.findIndex(a=>a.includes(current)), P=window.PKI, SM=window.SUMI;
    if(d>0){ if(current===sh._sc[0]){ sfx.click(); goto(P,true); return; } if(current===P){ if(GS.every(a=>a.every(x=>done.has(x)))){ sfx.click(); goto(SM,true); } else toast('Selesaikan semua sub-topik dulu.'); return; }
      if(g>=0&&current===GS[g].slice(-1)[0]){ sfx.click(); goto(P,true); return; } }
    else if((g>=0&&current===GS[g][0])||current===SM){ sfx.click(); goto(P,true); return; } }
  if(d>0&&current===MENU){ stageGo(nextStage()); return; }
  if(!sh){ goto(current+d); return; }
  const pos=sh._sc.indexOf(current), np=pos+d;
  if(np>=0&&np<sh._sc.length){ sfx.click(); goto(sh._sc[np]); return; }
  if(d<0){ sfx.click(); goto(sh.id==='mB'?shells[0]._sc.slice(-1)[0]:MENU); return; }
  if(sh.dataset.final){ finishStage(+sh.dataset.stage); return; }
  sfx.click(); goto(current+1); }
function complete(i){ if(done.has(i)) return; done.add(i); slides[i].classList.add('done'); sfx.good(); if(i===unlocked&&i<N-1){ unlocked++; reveal(unlocked); } save(); ui(); }
const onEnter={};
/* tinggi isi kartu dibatasi supaya kartu selalu berhenti di atas kotak dialog (isi panjang bisa di-scroll) */
function fitCard(){ const sl=slides[current]; if(!sl||!shellOf(current)) return; const card=$('.card',sl), cb=card&&$('.cbody',card), d=$('.dlg',sl);
  if(!cb) return; if(!d||d.hidden){ cb.style.maxHeight=''; return; }
  const dTop=Math.min($('.av',d).getBoundingClientRect().top,$('.lab',d).getBoundingClientRect().top), cTop=card.getBoundingClientRect().top;
  const head=cb.getBoundingClientRect().top-cTop, pb=parseFloat(getComputedStyle(card).paddingBottom)||0, ft=$('.cfoot',card), fh=ft?ft.offsetHeight+(ft.offsetHeight?16:0):0;
  cb.style.maxHeight=Math.max(140,Math.floor(dTop-16-cTop-head-pb-fh))+'px'; }
const fitObs=new ResizeObserver(()=>fitCard()); $$('.hz .dlg').forEach(d=>fitObs.observe(d)); addEventListener('resize',fitCard);
function activate(i){ current=i; if(i!==PH) clearInterval(ringT); syncHash(i); routing=false; ui(); requestAnimationFrame(()=>requestAnimationFrame(fitCard)); if(!entered.has(i)){ entered.add(i); hooks[i]&&hooks[i](); } onEnter[i]&&onEnter[i](); }
function ui(){
  const sh=shellOf(current); document.body.dataset.ctx=sh?'hz':'v'; document.body.dataset.first=(sh&&sh._sc.indexOf(current)===0)?'1':'0';
  $$('button',dots).forEach(b=>{ const k=+b.dataset.i; b.classList.toggle('on',k===current); b.classList.toggle('lock',k>unlocked); });
  let c,t;
  if(sh){ t=sh._sc.length; c=sh._sc.filter(j=>done.has(j)).length; const p=sh._sc.indexOf(current)+1;
    cnt.innerHTML='<span class="cl">Slide </span>'+p+'<span class="cl"> dari </span><span class="cs">/</span>'+t; mod.textContent=sh.dataset.title; }
  else { t=nIntro; c=[...done].filter(j=>!shellOf(j)).length;
    cnt.innerHTML='<span class="cl">Bagian </span>'+(current+1)+'<span class="cl"> dari </span><span class="cs">/</span>'+t; mod.textContent=''; }
  $('#fill').style.width=(c/t*100)+'%';
  const pv=$('#prev'), nb=$('#next'), ni=nextInfo(current);
  pv.disabled=current===0;
  pv.setAttribute('aria-label',sh?'Slide sebelumnya':'Bagian sebelumnya');
  const can=canNext(); nb.classList.toggle('off',!can); nb.setAttribute('aria-disabled',String(!can)); nb.classList.toggle('ready',done.has(current)&&can);
  nb.setAttribute('aria-label',sh?ni[0]:'Bagian berikutnya'); nb.title=sh?ni[0]:'Bagian berikutnya'; pv.title=sh?'Slide sebelumnya':'Bagian sebelumnya'; $('#nxL').textContent=ni[0]; $('#nxS').textContent=ni[1];
  slides.forEach((x,k)=>x.classList.toggle('active',k===current));
  $$('#menu [data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k===keyOf(current)));
  updateStage();
  stageBar();
}
/* ---------- bar atas tahap: judul, sub-topik, progres per sub-topik ---------- */
function stageBar(){ const sh=shellOf(current); if(!sh) return;
  let where='', p=null, t=null;
  if(window.GS&&sh.id==='mC'){ const g=GS.findIndex(a=>a.includes(current)); if(g>=0){ where='Sub-topik '+(g+1)+' · '+window.G2[g].n; p=GS[g].indexOf(current)+1; t=GS[g].length; } }
  else { p=sh._sc.indexOf(current)+1; t=sh._sc.length; }
  $('#sbCrumb').textContent=sh.dataset.title; $('#sbWhere').textContent=where; $('#sbWhere').hidden=!where;
  let pct;
  if(p){ pct=Math.round(p/t*100); $('#sbCnt').textContent=p+' / '+t; $('#sbTrk').setAttribute('aria-label','Slide '+p+' dari '+t); }
  else { const all=sh._sc, d=all.filter(j=>done.has(j)).length; pct=Math.round(d/all.length*100); $('#sbCnt').textContent=pct+'%'; $('#sbTrk').setAttribute('aria-label','Progres tahap '+pct+' persen'); }
  $('#sbFill').style.width=pct+'%'; $('#sbTrk').setAttribute('aria-valuenow',pct);
  $('#prev .tx').textContent='Kembali'; }
$('#sbMenu').addEventListener('click',()=>{ sfx.click(); goto(MENU); });
$('#sbHelp').addEventListener('click',()=>$('#help').showModal());
$('#sbSnd').addEventListener('click',()=>{ $('#snd').click(); $('#sbSnd').setAttribute('aria-pressed',soundOn); $('#sbSndIc').innerHTML=$('#sndIc').innerHTML; });

/* ---------- URL per slide: #/  #/karakter  #/peta  #/tahap/2/<id slide> ---------- */
let routing=false, booted=false;
function hashOf(i){ if(i===0) return '#/'; if(i===1) return '#/karakter'; if(i===MENU) return '#/peta';
  const sh=shellOf(i); return sh?'#/tahap/'+sh.dataset.stage+'/'+slides[i].id:'#/'; }
function parseHash(h){ const p=(h||'').replace(/^#\/?/,'').split('/').filter(Boolean);
  if(!p.length) return 0; if(p[0]==='karakter') return 1; if(p[0]==='peta') return MENU;
  if(p[0]==='tahap'){ if(p[2]){ const i=slides.findIndex(x=>x.id===p[2]); if(i>=0) return i; } return {stage:+p[1]}; }
  return 0; }
function syncHash(i){ const hh=hashOf(i); if(location.hash===hh) return;
  if(routing||!booted){ history.replaceState(null,'',hh); } else history.pushState(null,'',hh); }
function routeTo(target){ if(target==null) return; if(typeof target==='object'&&V2_URL[target.stage]){ leaveTo(V2_URL[target.stage]); return; }
  if(typeof target==='object'){ if(target.stage>=1&&target.stage<=3) stageGo(target.stage); return; }
  if(target===current) return; routing=true; if(goto(target,true)===false) routing=false; }
addEventListener('popstate',()=>routeTo(parseHash(location.hash)));
$('#prev').addEventListener('click',()=>step(-1)); $('#next').addEventListener('click',()=>step(1));
/* efek tombol Kembali/Lanjut: riak dari titik klik, panah melesat; Lanjut yang belum boleh ditekan bergoyang */
[$('#prev'),$('#next')].forEach(b=>b.addEventListener('pointerdown',e=>{
  if(b.disabled) return;
  const r=b.getBoundingClientRect(), s=Math.max(r.width,r.height)*2.2, rp=document.createElement('span');
  rp.className='nb-ripple'; rp.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;
  b.appendChild(rp); setTimeout(()=>rp.remove(),650);
  const blocked=b.id==='next'&&b.classList.contains('off');
  b.classList.remove('nb-go','nb-no'); void b.offsetWidth; b.classList.add(blocked?'nb-no':'nb-go');
  setTimeout(()=>b.classList.remove('nb-go','nb-no'),520); }));
$('#toMenu').addEventListener('click',()=>{ sfx.click(); goto(MENU); });
addEventListener('keydown',e=>{
  if(e.target&&e.target.closest&&e.target.closest('input,textarea,select,[contenteditable=true]')) return;
  if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey) return;
  if(shellOf(current)){ if(e.key==='ArrowRight'){e.preventDefault();step(1)} if(e.key==='ArrowLeft'){e.preventDefault();step(-1)} }
  else { if(['ArrowDown','PageDown'].includes(e.key)){e.preventDefault();step(1)} if(['ArrowUp','PageUp'].includes(e.key)){e.preventDefault();step(-1)} } });
$('#snd').addEventListener('click',()=>{ if(window.DCC_AUDIO&&DCC_AUDIO.fresh&&soundOn) return; soundOn=!soundOn; if(window.DCC_AUDIO) DCC_AUDIO.setSfx(soundOn); $('#snd').setAttribute('aria-pressed',soundOn); $('#sndIc').innerHTML=soundOn?'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>':'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>'; });

const hooks={};
hooks[1]=()=>dlg[1].play([['host','Selamat datang di Shop & Drive'+(getName()?', '+getName().split(' ')[0]:'')+'! Hari ini kamu berperan sebagai Customer Service.'],['host','Kenalan dulu dengan timmu. Ketuk tiap kartu karakter untuk mendengar perkenalannya.']]);
/* kembali ke Peta Belajar setelah menyelesaikan tahap: beri tahu sekali bahwa tahap berikutnya terbuka */
function annStage(){ let a=[]; try{ a=JSON.parse(localStorage.getItem('dcc.ann')||'[]'); }catch(e){} let k=0; for(let n=1;n<=3;n++) if(stFin(n)&&!a.includes(n)){ k=n; a.push(n); }
  if(k) try{ localStorage.setItem('dcc.ann',JSON.stringify(a)); }catch(e){} return k; }
hooks[MENU]=()=>{ updateStage(); const k=annStage();
  if(k){ toast(k<3?'Tahap '+k+' selesai! Tahap '+(k+1)+' sudah terbuka.':'Selamat! Semua tahap sudah selesai.'); dlg[MENU].play([['host',k<3?'Selamat, Tahap '+k+' selesai! Tahap '+(k+1)+' sekarang terbuka. Yuk lanjut.':'Hebat, kamu sudah menyelesaikan semua tahap! Boleh mengulang tahap mana pun untuk memperkuat pemahaman.']]); return; }
  dlg[MENU].play([['host','Kamu sudah mengenal timmu. Sekarang pilih tahap belajarmu.'],['host','Mulai dari Tahap 1. Tahap berikutnya terbuka setelah tahap sebelumnya selesai.']]); };
hooks[PH]=()=>{ dlg[PH].play([['host','Saatnya praktik! Telepon berdering. Ingat rumusnya: Dengar, Empati, Solusi, Tindak Lanjut.']]); startRing(); };
const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting&&e.intersectionRatio>.55){ const i=e.target.classList.contains('hz')?+e.target.dataset.cur:slides.indexOf(e.target); if(i!==current||!entered.has(i)) activate(i); } }),{root:deck,threshold:[.55,.8]});
slides.forEach((x,k)=>{ if(!shellOf(k)) io.observe(x); }); shells.forEach(sh=>io.observe(sh));


/* ---------- navigasi atas ---------- */
function keyOf(i){ const sh=shellOf(i); if(sh) return 'tahap'; return ['home','tim','tahap'][i]||'home'; }
const menu=$('#menu'), burger=$('#burger');
function closeMenu(){menu.classList.remove('open');burger.setAttribute('aria-expanded','false')}
burger.addEventListener('click',()=>{const o=menu.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
$$('[data-go]',$('#nav')).forEach(b=>b.addEventListener('click',()=>{ closeMenu(); const i=IDX(b.dataset.go); if(i<0) return; sfx.click(); goto(i,true); }));
$('#helpBtn').addEventListener('click',()=>{closeMenu();$('#help').showModal()});
$('#helpX').addEventListener('click',()=>$('#help').close());

/* reset progres: hapus semua data dcc.* (Tahap 1-3, tes awal, hasil, nama, tutorial); pengaturan suara tetap */
function resetAll(){ try{ Object.keys(localStorage).filter(k=>k.startsWith('dcc.')&&k!=='dcc.audio').forEach(k=>localStorage.removeItem(k));
    Object.keys(sessionStorage).filter(k=>k.startsWith('dcc.')&&k!=='dcc.audio.music').forEach(k=>sessionStorage.removeItem(k)); }catch(e){}
  location.replace(location.pathname); }
const askReset=()=>{ const d=$('#rst'); if(!d) return; if($('#help').open) $('#help').close(); sfx.click(); d.showModal(); };
$('#resetBtn').addEventListener('click',askReset);
{ const d=$('#rst'); if(d){ $('#rstGo').addEventListener('click',resetAll); $('#rstX').addEventListener('click',()=>d.close()); d.addEventListener('click',e=>{ if(e.target===d) d.close(); }); } }
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
/* Pindah halaman hanya lewat tombol (dan panah keyboard). Gulir touchpad/mouse dan geser layar
   tidak lagi memindahkan halaman; gulir hanya menggulir isi kartu yang panjang. */

/* ---------- hero: karakter bergantian ---------- */
const rots=$$('.rot'), hb=$('#hb');
const HB=[['Katanya selesai jam 12!',1],['Mohon maaf, Kak. Saya cek statusnya sekarang.',0],['Mobilnya sudah saya periksa. Ada temuan tambahan.',0],['Satu kalimat bisa mengubah suasana. Siap?',0]];
let ri=0, hbT=null, hbLast=-1;
/* gelembung muncul di posisi acak di sekitar kepala karakter, tetapi tidak menutupi wajah, judul, tombol suara, atau keluar layar */
function placeBubble(n){ const img=$('img',rots[n]), s=$('#s1').getBoundingClientRect(), r=img.getBoundingClientRect(); if(!r.height) return;
  const H=r.height, cx=r.left+r.width*.5-s.left, top=r.top-s.top, bw=hb.offsetWidth, bh=hb.offsetHeight, gap=18;
  const face={x0:cx-H*.058,x1:cx+H*.058,y0:top,y1:top+H*.15};
  /* batas judul dan tombol Mulai yang sebenarnya (bukan kotak penampungnya yang lebih lebar) */
  const parts=[...$$('#s1 h1.hx .ch'), $('#s1 .tag'), $('#startBtn'), $('#contBtn')].map(e=>e.getBoundingClientRect()).filter(b=>b.width);
  const copy={x0:Math.min(...parts.map(b=>b.left))-s.left-24, x1:Math.max(...parts.map(b=>b.right))-s.left+24, y0:Math.min(...parts.map(b=>b.top))-s.top-24, y1:Math.max(...parts.map(b=>b.bottom))-s.top+24};
  const snd={x0:s.width-90,x1:s.width,y0:0,y1:80};
  const hit=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.y0<b.y1&&a.y1>b.y0;
  const cands=[
    {tail:'r',x:face.x0-gap-bw,y:top+H*.085-bh/2},
    {tail:'r',x:face.x0-gap-bw-H*.02,y:top+H*.025-bh/2},
    {tail:'r',x:face.x0-gap-bw-H*.035,y:top+H*.145-bh/2},
    {tail:'l',x:face.x1+gap,y:top+H*.085-bh/2},
    {tail:'l',x:face.x1+gap,y:top+H*.03-bh/2},
    {tail:'l',x:face.x1+gap+H*.02,y:top+H*.14-bh/2}];
  const area=(a,b)=>Math.max(0,Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0))*Math.max(0,Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0));
  const cost=p=>{ const box={x0:p.x,x1:p.x+bw,y0:p.y,y1:p.y+bh}, out=Math.max(0,16-box.x0)+Math.max(0,box.x1-(s.width-16))+Math.max(0,16-box.y0)+Math.max(0,box.y1-(s.height-16));
    return area(box,face)+area(box,copy)+area(box,snd)+out*1000; };
  /* acak urutan, ambil yang benar-benar aman (bukan posisi sebelumnya); bila tidak ada, ambil yang paling sedikit menimpa */
  const order=cands.map((_,k)=>k).sort(()=>Math.random()-.5);
  const safe=order.filter(k=>cost(cands[k])===0), fresh=safe.filter(k=>k!==hbLast);
  const pick=fresh.length?fresh[0]:safe.length?safe[0]:order.reduce((a,k)=>cost(cands[k])<cost(cands[a])?k:a,order[0]);
  hbLast=pick; const p=cands[pick];
  hb.classList.toggle('tl',p.tail==='l'); hb.style.left=Math.round(p.x)+'px'; hb.style.top=Math.round(p.y)+'px'; }
function showRot(n){ ri=n; rots.forEach((r,k)=>r.classList.toggle('on',k===n)); hb.classList.remove('show'); clearTimeout(hbT);
  hbT=setTimeout(()=>{ hb.textContent=HB[n][0]; hb.classList.toggle('hot',!!HB[n][1]); placeBubble(n); hb.classList.add('show'); },reduce?0:450); }
showRot(0); if(!reduce) setInterval(()=>{ if(current===0&&!document.hidden) showRot((ri+1)%rots.length) },5200);
addEventListener('resize',()=>placeBubble(ri));

/* judul beranda diketik berulang: ketik, diam sebentar, hapus, ketik lagi */
{ const h1=$('#s1 h1.hx'), parts=$$('[data-t]',h1), chars=[];
  parts.forEach(p=>{ [...p.dataset.t].forEach(ch=>{ const s=document.createElement('span'); s.className='ch'; s.textContent=ch; p.appendChild(s); chars.push({s,p}); }); });
  const tags=$$('.tag',h1), caret=document.createElement('span'); caret.className='caret';
  const syncTags=()=>tags.forEach(t=>t.classList.toggle('on',!!t.querySelector('.ch.on')));
  if(reduce){ chars.forEach(c=>c.s.classList.add('on')); syncTags(); }
  else { let k=0; chars[0].s.before(caret);
    const type=()=>{ const c=chars[k]; c.s.classList.add('on'); c.s.after(caret); syncTags();
      if(++k<chars.length) setTimeout(type, c.s.textContent===' '?90:60); else setTimeout(erase,3200); };
    const erase=()=>{ const c=chars[--k]; c.s.classList.remove('on'); syncTags();
      if(k>0){ chars[k-1].s.after(caret); setTimeout(erase,30); } else { chars[0].s.before(caret); setTimeout(type,700); } };
    setTimeout(type,350); } }

/* ---------- dialog: karakter fly-in kiri/kanan ---------- */
function stg(who){ [['#chHost','host','fly-l'],['#chLeia','leia','fly-r']].forEach(([q,w,c])=>{ const el=$(q);
  if(who===w){ el.hidden=false; el.classList.remove('dim','fly-l','fly-r'); void el.offsetWidth; el.classList.add(c); } else el.classList.add('dim'); }); }

/* ---------- 1. mulai ---------- */
/* pop-up Selamat Datang: nama disimpan di perangkat ini (dcc.name) untuk sapaan. Bila pelacakan aktif (js/firebase-config.js diisi),
   nama dan aktivitas belajar ikut dikirim ke aplikasi pantau pengajar, dan pop-up menampilkan pemberitahuannya. */
const NK='dcc.name', welc=$('#welc'), welIn=$('#welNama'), welErr=$('#welErr');
const getName=()=>{ try{ return localStorage.getItem(NK)||''; }catch(e){ return ''; } };
function welBad(m){ welErr.textContent=m; const w=welIn.parentNode; w.classList.remove('bad'); void w.offsetWidth; w.classList.add('bad'); sfx.bad(); welIn.focus(); }
function welClose(cb){ if(!welc.open||welc.classList.contains('closing')) return; const end=()=>{ welc.classList.remove('closing'); welc.close(); if(cb) cb(); }; if(reduce){ end(); return; } welc.classList.add('closing'); setTimeout(end,200); }
function welGo(name){ if(welc.classList.contains('closing')) return; try{ localStorage.setItem(NK,name); }catch(e){} sfx.start(); welClose(()=>openTujuan(()=>{ if(window.DCC_TRACK) DCC_TRACK('masuk',name?'Mulai belajar':'Mulai belajar sebagai Tamu'); complete(0); const again=entered.has(1); goto(1); if(again) hooks[1](); })); }
/* Tujuan Pembelajaran: tab di menu atas, dan muncul sekali setelah nama diisi (next = lanjut ke Kenali Karakter, hanya lewat tombol Mulai belajar; X, Esc, atau klik di luar kembali ke halaman awal) */
function openTujuan(next){ const d=$('#tuj'); if(!d||d.open){ if(next) next(); return; } $('#tujA').hidden=!next; d._next=next||null; d.showModal(); d.scrollTop=0; $(next?'#tujX':'#tujC').focus({preventScroll:true}); }
{ const d=$('#tuj'), b=$('#tujBtn'); if(d&&b){ b.addEventListener('click',()=>{ closeMenu(); sfx.click(); openTujuan(); }); $('#tujC').addEventListener('click',()=>{ sfx.click(); d.close(); }); $('#tujX').addEventListener('click',()=>{ sfx.click(); const f=d._next; d._next=null; d.close(); if(f) f(); });
  d.addEventListener('click',e=>{ if(e.target===d) d.close(); }); d.addEventListener('close',()=>{ d._next=null; }); } }
$('#startBtn').addEventListener('click',()=>{ initAudio(); sfx.click(); if(welc.open) return; welc.classList.remove('closing'); welIn.value=getName(); welErr.textContent=''; { const pv=$('#welPriv'); if(pv) pv.hidden=!(window.DCC_TRACK&&DCC_TRACK.enabled); } welIn.parentNode.classList.remove('bad'); welc.showModal(); setTimeout(()=>welIn.focus(),60); });
$('#welForm').addEventListener('submit',e=>{ e.preventDefault(); const n=welIn.value.replace(/\s+/g,' ').trim(); if(!n) return welBad('Tulis namamu dulu, atau pilih masuk sebagai Tamu.'); if(n.length<2) return welBad('Nama minimal 2 huruf.'); welGo(n); });
welIn.addEventListener('input',()=>{ if(welErr.textContent){ welErr.textContent=''; welIn.parentNode.classList.remove('bad'); } });
$('#welGuest').addEventListener('click',()=>welGo(''));
/* sudah pernah masuk (Kenali Tim selesai atau pretest sudah dikerjakan): tampilkan Lanjutkan, langsung ke Peta Belajar */
const contBtn=$('#contBtn');
function heroCont(){ contBtn.hidden=!(done.has(1)||(window.Pretest&&Pretest.done())); }
contBtn.addEventListener('click',()=>{ initAudio(); sfx.start(); complete(0); if(window.Pretest&&Pretest.done()) complete(1); goto(MENU,true); });
$('#welX').addEventListener('click',()=>{ sfx.click(); welClose(); });
welc.addEventListener('cancel',e=>{ e.preventDefault(); welClose(); });
welc.addEventListener('click',e=>{ if(e.target===welc) welClose(); });
welc.addEventListener('close',()=>{ welc.classList.remove('closing'); if(current===0) $('#startBtn').focus(); });

/* ---------- 3. kenali tim ---------- */
const seenCast=new Set(), cg=$('#castGrid');
const FN={host:'Mengarahkan dan menjelaskan materi.',zoe:'Memperagakan tindakan Customer Service.',rian:'Menjelaskan pemeriksaan teknis kendaraan.',leia:'Menunjukkan kebutuhan dan emosi pelanggan.'};
function showInfo(k){ const c=CAST[k]; $('#castInfo').innerHTML='<strong>Peran dalam kasus</strong><p>'+FN[k]+'</p><div class="tags">'+c.tags.map(t=>'<span>'+t+'</span>').join('')+'</div>'; }
showInfo('host');
/* tombol di Kenali Tim setelah keempat karakter dikenal: naik dari bawah ke atas kotak dialog.
   Belum pretest: "Mulai pretest dulu, yuk!". Sudah pretest: "Lanjut ke Peta Belajar". */
const preCta=document.createElement('div'); preCta.className='pre-cta'; preCta.hidden=true;
preCta.innerHTML='<button class="pr-btn shine" type="button"><span></span><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></button>';
$('#s3').appendChild(preCta);
function placePreCta(){ if(preCta.hidden) return; const s=$('#s3').getBoundingClientRect(), d=$('#s3 .dlg'), bx=d&&!d.hidden?$('.box',d).getBoundingClientRect():null;
  const cx=bx?bx.left+bx.width/2-s.left:s.width*.4, top=bx?Math.min($('.av',d).getBoundingClientRect().top,bx.top)-s.top:s.height*.7;
  preCta.style.left=cx+'px'; preCta.style.bottom=(s.height-top+16)+'px'; }
function showPreCta(){ if(!window.Pretest) return; $('span',preCta).textContent=Pretest.done()?'Cek Pre Test':'Mulai Pre-Test';
  if(preCta.hidden){ preCta.hidden=false; preCta.classList.remove('up'); void preCta.offsetWidth; preCta.classList.add('up'); } placePreCta(); }
function openPretest(){ if(!window.Pretest) return; sfx.click(); (Pretest.done()?Pretest.review:Pretest.open).call(Pretest,(hide,box)=>{ preCta.hidden=true; complete(1); curtainFrom(box,()=>{ jump(MENU); hide(); }); },sfx); }
/* tirai atas-bawah yang sama dengan pindah bagian, dimainkan di atas pretest (top layer) lalu dibuka di atas Peta Belajar */
function curtainFrom(box,swap){ const w=$('#wipe'); if(reduce){ swap(); return; } busy=true; w.className=''; box.appendChild(w); void w.offsetWidth; w.classList.add('close');
  setTimeout(()=>{ document.body.appendChild(w); swap(); },460); setTimeout(()=>w.classList.remove('close'),780); setTimeout(()=>{ w.className=''; busy=false; },1260); }
$('button',preCta).addEventListener('click',openPretest);
addEventListener('resize',placePreCta); new ResizeObserver(placePreCta).observe($('#s3 .dlg'));
/* sudah pernah pretest (kunjungan sebelumnya): Kenali Tim dianggap selesai, tombol lanjut langsung aktif */
function passCast(){ if(!window.Pretest||!Pretest.done()||done.has(1)) return; done.add(1); slides[1].classList.add('done');
  if(unlocked===1&&N>2){ unlocked++; reveal(unlocked); } save(); ui(); }
onEnter[1]=()=>{ passCast(); if(window.Pretest&&(Pretest.done()||done.has(1))) showPreCta(); else if(!preCta.hidden) showPreCta(); };
Object.keys(CAST).forEach(k=>{ const c=CAST[k]; const b=document.createElement('button'); b.type='button'; b.className='pc'; b.style.setProperty('--c',COL[k]);
  b.innerHTML='<span class="hd"><img src="'+c.img+'" alt=""></span><span><strong>'+c.name+'</strong></span><span class="ok"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span>';
  b.addEventListener('click',()=>{ $$('.pc',cg).forEach(x=>x.classList.remove('sel')); b.classList.add('sel','seen'); sfx.click();
    $('#s3').style.setProperty('--c',COL[k]); $('#timName').textContent=c.name; $('#timRole').textContent=c.role; const sp=$('#cSprite'); sp.style.opacity=0; setTimeout(()=>{sp.src=c.img;sp.alt=c.name;sp.style.opacity=1},reduce?0:180);
    showInfo(k);
    dlg[1].say(k,c.intro); seenCast.add(k); if(seenCast.size===4&&preCta.hidden){ setTimeout(showPreCta,reduce?200:1200); } });
  cg.appendChild(b); });

/* ---------- 5. telepon ---------- */
let ringT=null; function startRing(){ sfx.ring(); ringT=setInterval(sfx.ring,2200); }
$('#answerBtn').addEventListener('click',()=>{ clearInterval(ringT); sfx.click(); $('#phoneBox').hidden=true; $('#caller').hidden=false;
  let s=0; const ct=setInterval(()=>{s++;$('#callTime').textContent='Tersambung 00:'+String(s).padStart(2,'0'); if(s>=59)clearInterval(ct)},1000);
  dlg[PH].say('leia','Pagi, Mbak. AC mobil saya kurang dingin dan ada bunyi di roda depan.');
  setTimeout(()=>{ $('#choices').hidden=false; },reduce?0:2400); });
const QS=[
 {q:'Leia baru menelepon soal AC dan bunyi roda. Apa yang kamu katakan?',o:OPTS},
 {q:'Leia menyebut servis sudah terlambat tiga jam. Respons terbaik?',o:[
  {t:'Mohon maaf atas keterlambatannya, Kak. Saya cek status mobilnya sekarang dan kabari estimasi barunya.',ok:true,fb:'Tepat! Kamu mengakui keterlambatan dan menawarkan tindakan nyata.'},
  {t:'Itu bukan salah saya, Kak. Mekaniknya yang lama.',ok:false,fb:'Kurang tepat. Menyalahkan pihak lain tidak menyelesaikan masalah pelanggan. Coba lagi.'},
  {t:'Sabar saja ya, Kak. Nanti juga selesai.',ok:false,fb:'Belum tepat. Tanpa kepastian, pelanggan merasa diabaikan. Coba lagi.'}]},
 {q:'Ada biaya tambahan yang belum disetujui Leia. Apa yang kamu lakukan?',o:[
  {t:'Saya jelaskan temuan dan biayanya dulu, lalu minta persetujuan Kakak sebelum dikerjakan.',ok:true,fb:'Tepat! Transparan soal biaya menjaga kepercayaan pelanggan.'},
  {t:'Tetap dikerjakan saja, nanti dibayar sekalian.',ok:false,fb:'Kurang tepat. Biaya tanpa persetujuan memicu komplain. Coba lagi.'},
  {t:'Biayanya sudah standar, Kak. Tidak perlu dibahas.',ok:false,fb:'Belum tepat. Pelanggan berhak tahu rincian biayanya. Coba lagi.'}]}
];
const sT=$('#slTrack'), sD=$('#slDots'), sB=$('#slBack'), sN=$('#slNext'), ans=QS.map(()=>false); let si=0;
QS.forEach((Q,qi)=>{ const p=document.createElement('div'); p.className='q'; p.innerHTML='<h3>'+Q.q+'</h3>';
  Q.o.forEach((o,k)=>{ const b=document.createElement('button'); b.type='button'; b.className='opt'; b.innerHTML='<b>'+'ABC'[k]+'</b>'+o.t;
    b.addEventListener('click',()=>{ if(ans[qi]) return;
      if(o.ok){ b.classList.add('good'); $$('.opt',p).forEach(x=>x.disabled=true); ans[qi]=true; dlg[PH].say('host',o.fb); sfx.good(); if(ans.every(Boolean)) complete(PH); slUp(); }
      else { b.classList.add('bad'); sfx.bad(); dlg[PH].say('host',o.fb); setTimeout(()=>b.classList.remove('bad'),1400); } });
    p.appendChild(b); });
  sT.appendChild(p); const d=document.createElement('button'); d.type='button'; d.setAttribute('aria-label','Soal '+(qi+1)); d.addEventListener('click',()=>slGo(qi)); sD.appendChild(d); });
function slGo(n){ if(n<0||n>=QS.length||n===si) return; if(n>si&&!ans.slice(si,n).every(Boolean)){ toast('Jawab dengan benar dulu sebelum lanjut.'); sfx.bad(); return; } si=n; sfx.click(); slUp(); }
function slUp(){ sT.style.transform='translateX(-'+si*100+'%)'; [...sT.children].forEach((q,k)=>{q.inert=k!==si});
  [...sD.children].forEach((d,k)=>{d.classList.toggle('on',k===si);d.classList.toggle('ok',ans[k])});
  $('#slCnt').textContent='Soal '+(si+1)+' dari '+QS.length; $('#slFill').style.width=((si+1)/QS.length*100)+'%';
  sB.disabled=si===0; sN.disabled=si===QS.length-1||!ans[si]; }
sB.addEventListener('click',()=>slGo(si-1)); sN.addEventListener('click',()=>slGo(si+1)); slUp();
let sx=null; const sl=$('#sl');
sl.addEventListener('pointerdown',e=>{sx=e.clientX}); sl.addEventListener('pointercancel',()=>{sx=null});
sl.addEventListener('pointerup',e=>{ if(sx==null) return; const dx=e.clientX-sx; sx=null; if(Math.abs(dx)>50) slGo(si+(dx<0?1:-1)); });
addEventListener('keydown',e=>{ if(e.target&&e.target.closest&&e.target.closest('input,textarea,select')) return; if(current===PH&&!$('#choices').hidden){ if(e.key==='ArrowRight') slGo(si+1); if(e.key==='ArrowLeft') slGo(si-1); } });

/* ---------- 6. menu ---------- */
$$('.stage').forEach(b=>b.addEventListener('click',()=>stageGo(+b.dataset.k)));

/* ---------- Tahap 1: Kenali Dasarnya ---------- */
[['#s7','#s4'],['#s8','#s3'],['#s9','#s5']].forEach(([a,b])=>{ $(a+' .bg').src=$(b+' .bg').src; });
$$('.hostimg').forEach(i=>{ i.src=CAST.host.img; });
const ROLES=[
 {n:'Penyambut',id:'Kesan pertama',ic:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  d:'Kamu orang pertama yang ditemui pelanggan. Dari sapaan dan sikapmu, mereka langsung menilai seperti apa bengkel ini.',e:'Pelanggan baru masuk, kamu menyapa dalam hitungan detik: “Selamat pagi, Bu. Ada yang bisa kami bantu?”'},
 {n:'Penghubung',id:'Jembatan',ic:'<path d="M8 12h8M5 8a3 3 0 1 0 0 8M19 8a3 3 0 1 1 0 8"/>',
  d:'Kamu jadi jembatan antara pelanggan, advisor, dan mekanik, sekaligus mengubah istilah teknis jadi bahasa yang gampang dimengerti.',e:'Dari “bearing roda aus” jadi “ada komponen roda yang sudah aus, jadi perlu diganti”.'},
 {n:'Penyelesai',id:'Sampai tuntas',ic:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5 5-5.5"/>',
  d:'Kamu mencatat keluhan, mencari solusinya, lalu memastikan pelanggan benar-benar terbantu sampai urusannya beres.',e:'Setelah servis selesai, kamu menghubungi pelanggan untuk memastikan masalahnya tidak muncul lagi.'}
];
const CHARS=[
 {n:'Intangibility',id:'Tidak berwujud',ic:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  d:'Layanan tidak bisa dipegang atau dicoba dulu sebelum dibeli, jadi pelanggan menilainya dari hal-hal yang terlihat di sekitarnya.',e:'Servis tidak bisa dicoba sebelum bayar. Karena itu pelanggan menilai dari kebersihan ruang tunggu dan caramu menjelaskan.'},
 {n:'Inseparability',id:'Tak terpisahkan',ic:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3 3-5 6-5s6 2 6 5M15 14c3 0 6 1.5 6 4"/>',
  d:'Layanan dibuat dan dirasakan pada saat yang sama, jadi pelanggan ikut hadir langsung dalam prosesnya.',e:'Pelanggan menilai sikapmu saat itu juga. Kalau sudah terlanjur ketus, tidak ada kesempatan mengulang.'},
 {n:'Variability',id:'Bervariasi',ic:'<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  d:'Kualitas layanan bisa berbeda-beda, tergantung siapa yang melayani, kapan, dan di mana.',e:'Itu sebabnya bengkel perlu standar sapaan dan prosedur yang sama di setiap meja layanan.'},
 {n:'Perishability',id:'Tidak tahan lama',ic:'<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',
  d:'Layanan tidak bisa disimpan sebagai stok. Kapasitas yang tidak terpakai langsung hilang begitu saja.',e:'Slot servis jam 10 yang kosong tidak bisa dijual lagi besok.'}
];
const PAL={base:['#1688E6','#0A2A5A'],bad:['#E0574F','#A3231D'],good:['#2BB673','#157A47']};
/* kartu interaktif: kiri daftar kartu, kanan panel detail, atas penunjuk progres */
const PK_TAP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-1.2a5 5 0 0 1-3.9-1.9L4.6 15a1.5 1.5 0 0 1 2.3-1.9L9 15"/></svg>';
function pickList(gid,iid,items,si,fin){ const seen=new Set(), g=$(gid), info=$(iid);
  const P0=PAL[(g.closest('[data-tone]')||{dataset:{}}).dataset.tone]||PAL.base;
  const wrap=document.createElement('div'); wrap.className='pk-wrap'+(items.length>=5?' many':''); g.parentNode.insertBefore(wrap,g); wrap.append(g,info);
  const prog=document.createElement('div'); prog.className='pk-prog'; prog.innerHTML='<span><b>0</b> dari '+items.length+' dibuka</span><i><em></em></i>'; wrap.parentNode.insertBefore(prog,wrap);
  const em=$('.empty',info); if(em) em.innerHTML='<span class="pk-tap">'+PK_TAP+'</span><span>'+em.textContent+'</span>';
  const btns=[];
  items.forEach((d,k)=>{ const b=document.createElement('button'); b.type='button'; b.className='pc'; const P=P0; b.style.setProperty('--a1',P[0]); b.style.setProperty('--a2',P[1]);
    b.innerHTML='<span class="ic"><svg viewBox="0 0 24 24">'+d.ic+'</svg></span><span><strong>'+d.n+'</strong><small>'+d.id+'</small></span><span class="ok"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span>';
    b.addEventListener('click',()=>{ btns.forEach(x=>{ x.classList.remove('sel'); x.setAttribute('aria-pressed','false'); }); b.classList.add('sel','seen'); b.setAttribute('aria-pressed','true'); sfx.click();
      info.classList.remove('sw'); void info.offsetWidth; info.classList.add('sw'); info.style.setProperty('--a1',P[0]); info.style.setProperty('--a2',P[1]);
      seen.add(k); const left=items.length-seen.size;
      const nxt=left?'<button type="button" class="pk-next" aria-label="Kartu berikutnya">Berikutnya <i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.4h10.3l-3.7-3.7 2.3-2.3L20.5 12l-7.6 7.6-2.3-2.3 3.7-3.7H4z"/></svg></i></button>':'';
      info.innerHTML='<div class="pk-hd"><span class="pk-ic"><svg viewBox="0 0 24 24">'+d.ic+'</svg></span><div class="it"><strong>'+d.n+'</strong><em>'+d.id+'</em></div>'+nxt+'</div><p class="ds">'+d.d+'</p><div class="ex"><span>Contoh di bengkel</span><p>'+d.e+'</p></div>';
      const nx=$('.pk-next',info); if(nx) nx.addEventListener('click',()=>{ const n=btns.find((x,j)=>!seen.has(j)); if(n){ n.click(); n.focus({preventScroll:true}); } });
      $('b',prog).textContent=seen.size; $('em',prog).style.width=(seen.size/items.length*100)+'%'; prog.classList.toggle('full',!left);
      if(!left){ dlg[si].say('host',fin); complete(si); } });
    btns.push(b); g.appendChild(b); }); }
pickList('#roleGrid','#roleInfo',ROLES,IDX('s7'),'Tiga peran sudah kamu kenal. Sekarang kita lihat empat ciri khas layanan di bengkel.');
pickList('#charGrid','#charInfo',CHARS,IDX('s8'),'Empat ciri khasnya sudah kamu pegang. Yuk, coba uji pemahamanmu.');

const QZ=[
 {q:'Zoe mengubah “bearing roda aus” menjadi “ada komponen roda yang sudah aus dan perlu diganti” supaya pelanggan paham. Ini peran Customer Service yang mana?',o:['Penyambut','Penghubung','Penyelesai'],a:1,fb:'Tepat! Sebagai Penghubung, kamu menerjemahkan istilah teknis dari mekanik ke bahasa pelanggan.'},
 {q:'Setelah servis selesai, Zoe menelepon Leia untuk memastikan keluhannya sudah benar-benar hilang. Peran apa yang sedang ia jalankan?',o:['Penyambut','Penghubung','Penyelesai'],a:2,fb:'Benar! Penyelesai tidak berhenti di servis, tapi memantau sampai pelanggan benar-benar terbantu.'},
 {q:'Pelanggan dilayani dengan sabar oleh petugas A, tapi terburu-buru oleh petugas B, jadi kesannya beda tiap kali datang. Ini karakteristik layanan yang mana?',o:['Intangibility','Perishability','Variability'],a:2,fb:'Betul! Itu Variability: kualitas layanan bergantung pada siapa, kapan, dan di mana layanan diberikan.'}
];
let qi=0;
function qShow(){ const d=QZ[qi], l=$('#qList'); $('#qTab').textContent='Uji Pemahaman '+(qi+1)+' / '+QZ.length; $('#qText').textContent=d.q; l.innerHTML='';
  d.o.forEach((t,k)=>{ const b=document.createElement('button'); b.type='button'; b.className='opt'; b.innerHTML='<b>'+'ABC'[k]+'</b>'+t;
    b.addEventListener('click',()=>{ if(b.disabled) return;
      if(k===d.a){ b.classList.add('good'); $$('.opt',l).forEach(x=>{x.disabled=true}); dlg[IDX('s9')].say('host',d.fb);
        if(qi<QZ.length-1){ sfx.good(); setTimeout(()=>{qi++;qShow()},reduce?400:2800); } else { dlg[IDX('s9')].play([['host',d.fb],['host','Semua materi Tahap 1 selesai. Tekan panah kanan di bagian bawah untuk membuka Tahap 2, tempat kamu belajar service quality dan berlatih merespons.']]); complete(IDX('s9')); } }
      else { b.classList.add('bad'); sfx.bad(); dlg[IDX('s9')].say('host','Belum tepat. Pikirkan lagi apa yang diuji soal ini, lalu coba pilihan lain.'); setTimeout(()=>b.classList.remove('bad'),1400); } });
    l.appendChild(b); }); }
qShow();

const CHK='<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>';
const LCK='<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const STG=[['mA'],['mC'],['mD']].map(a=>a.map(id=>document.getElementById(id)));
const stSlides=k=>STG[k-1].flatMap(sh=>sh._sc);
const stFin=k=>done.has(stSlides(k).slice(-1)[0]);
/* tahap terbuka berurutan: Tahap 2 setelah Tahap 1 selesai, Tahap 3 setelah Tahap 2. Isi nomor tahap di sini untuk membukanya tanpa syarat. */
const OPEN_STAGES=OPEN_STAGES_LOCAL?[2,3]:[];
/* Tahap 1 baru terbuka setelah tes awal (pretest); tahap berikutnya setelah tahap sebelumnya selesai. Di localhost semua terbuka */
const preNeed=()=>!DCC_LOCAL&&!!window.Pretest&&!Pretest.done();
const stLocked=k=>k===1?preNeed():k>1&&!OPEN_STAGES.includes(k)&&!stFin(k-1);
/* Tahap 1 memakai tampilan baru (v2/). Saat selesai di sana, tandai semua slide Tahap 1 di sini. */
function syncV2(){ let ch=false;
  [1,2,3].forEach(k=>{ let f=null; try{ f=JSON.parse(localStorage.getItem('dcc.v2.t'+k+'.fin')||'null'); }catch(e){}
    if(f) stSlides(k).forEach(x=>{ if(!done.has(x)){ done.add(x); slides[x].classList.add('done'); entered.add(x); ch=true; } }); });
  if(ch){ save(); ui(); } }
syncV2(); addEventListener('pageshow',()=>{ document.documentElement.classList.remove('leaving','boot'); syncV2(); if(typeof updateStage==='function') updateStage(); if(typeof heroCont==='function') heroCont(); });
function nextStage(){ for(let k=1;k<=3;k++) if(!stLocked(k)&&!stFin(k)) return k; return 1; }
function stageGo(k){ if(k===1&&preNeed()){ toast('Kerjakan tes awal (pretest) dulu, ya.'); openPretest(); return; } if(V2_URL[k]&&!stLocked(k)){ sfx.click(); complete(MENU); leaveTo(V2_URL[k]); return; } if(stLocked(k)){ sfx.bad(); toast('Tahap ini terkunci. Selesaikan Tahap '+(k-1)+' dulu.'); return; }
  sfx.click(); complete(MENU); const sl=stSlides(k); const j=sl.find(x=>!done.has(x)); const t=j===undefined?sl[0]:j; if(k===2&&window.PKI){ goto(done.has(sl[0])&&!stFin(2)?window.PKI:sl[0],true); return; } if(OPEN_STAGES.includes(k)){ goto(t,true); return; } goto(Math.min(t,unlocked),false); }
function updateStage(){ const nx=nextStage(); $$('.stage').forEach((b,j)=>{ const k=j+1, sl=stSlides(k), c=sl.filter(x=>done.has(x)).length, lock=stLocked(k), st=$('.st',b);
  b.classList.toggle('locked',lock); b.classList.toggle('nx',k===nx&&!lock&&!stFin(k)); if(lock) b.setAttribute('aria-disabled','true'); else b.removeAttribute('aria-disabled');
  st.innerHTML=lock?LCK+(k===1?'Kerjakan tes awal dulu':'Selesaikan Tahap '+(k-1)):CHK+(stFin(k)?'Selesai':(c?'Dilanjutkan · '+c+' dari '+sl.length+' slide':'Terbuka')); }); }
function finishStage(k){ sfx.good(); updateStage(); toast(k<3?'Tahap '+k+' selesai! Tahap '+(k+1)+' terbuka.':'Selamat! Semua tahap sudah kamu selesaikan.'); goto(MENU);
  setTimeout(()=>dlg[MENU].say('host',k<3?'Bagus! Tahap '+k+' selesai. Pilih Tahap '+(k+1)+' untuk lanjut.':'Kamu sudah menyelesaikan semuanya. Boleh mengulang tahap mana pun untuk memperkuat pemahaman.'),1500); }
hooks[IDX('s7')]=()=>dlg[IDX('s7')].play([['host','Pertama, kita kenalan dulu sama tiga peran yang kamu pegang di meja layanan.']]);
hooks[IDX('s8')]=()=>dlg[IDX('s8')].play([['host','Layanan otomotif punya empat karakteristik khas. Ketuk satu per satu untuk memahaminya.']]);
hooks[IDX('s9')]=()=>dlg[IDX('s9')].play([['host','Uji pemahaman singkat: tiga soal, boleh coba lagi kalau salah.']]);

/* ---------- Topik 3: wiring ---------- */
const ANS=[]; window.answers=ANS;
/* ---------- kirim hasil ke pengajar (Google Sheets lewat Apps Script) ---------- */
const SHEET_URL='https://script.google.com/macros/s/AKfycbzdSRv3p6DHfVFEcAgyzKUAhwZxVVxPGmXKlMRYq8Mmf2tB9_fP_9NrlGjEaPvFflwF-g/exec';
const WK='dcc.who'; let WHO={nama:'',kelas:''}; try{ const w=JSON.parse(localStorage.getItem(WK)||'null'); if(w&&w.nama) WHO=w; }catch(e){}
let ATT=1, lastSig='', lastPayload=null, lastT=0;
function askWho(cb,no){ const d=$('#who'); d._no=no||null; $('#whoNama').value=WHO.nama||getName(); $('#whoKelas').value=WHO.kelas; d._cb=cb; d.showModal(); setTimeout(()=>$('#whoNama').focus(),50); }
$('#whoNo').addEventListener('click',()=>{ const d=$('#who'), f=d._no; d._cb=null; d._no=null; d.close(); if(f) f(); });
$('#whoForm').addEventListener('submit',e=>{ e.preventDefault(); const n=$('#whoNama').value.trim(); if(n.length<2) return; WHO={nama:n,kelas:$('#whoKelas').value.trim()}; try{ localStorage.setItem(WK,JSON.stringify(WHO)); }catch(x){} const d=$('#who'), cb=d._cb; d._cb=null; d.close(); if(cb) cb(); });
function buildPayload(t){ const m={}; ANS.forEach(a=>{ if(a.jawaban!=null) m[a.scene]=a.jawaban; }); const tx=Object.values(m);
  return {nama:WHO.nama,kelas:WHO.kelas,jawaban1:tx[0]||'',jawaban2:tx[1]||'',skor:t,maks:DECS.length*2,percobaan:ATT,
    detail:[window.Pretest?Pretest.summary():''].concat(DECS.map(x=>x.lb+': '+(CASE.log[x.k]?CASE.log[x.k].sc:'-'))).filter(Boolean).join('; ')}; }
function showSent(rs,msg,cls){ const sn=$('.sent',rs); if(!sn) return; sn.textContent=msg; sn.className='sent '+(cls||''); sn.hidden=!msg; if(rs._rb) rs._rb.hidden=cls!=='err'; }
function downloadResult(p){ if(!p) return; const keys=['waktu','nama','kelas','jawaban1','jawaban2','skor','maks','percobaan','detail'], row=Object.assign({waktu:new Date().toLocaleString('id-ID')},p);
  const esc=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"', csv='﻿'+keys.join(',')+'\r\n'+keys.map(k=>esc(row[k])).join(',');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})); a.download='hasil-'+(p.nama||'siswa').replace(/[^\w-]+/g,'_')+'.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1500); }
function ensureTools(rs){ if($('.sent',rs)) return; const sn=document.createElement('p'); sn.className='sent'; sn.setAttribute('role','status'); sn.hidden=true; $('.rl',rs).after(sn);
  const h=$('.hact',rs), fin=$('[data-fin]',h), re=document.createElement('button'), dl=document.createElement('button');
  re.type=dl.type='button'; re.className=dl.className='btn ghost'; re.textContent='Kirim ulang'; dl.textContent='Unduh hasil'; re.hidden=true; rs._rb=re;
  re.addEventListener('click',()=>{ sfx.click(); if(!WHO.nama){ askWho(()=>{ lastPayload=buildPayload(lastT); sendNow(rs,lastPayload); }); return; } if(lastPayload) sendNow(rs,lastPayload); }); dl.addEventListener('click',()=>{ sfx.click(); downloadResult(lastPayload); });
  h.insertBefore(re,fin); h.insertBefore(dl,fin); }
function sendNow(rs,p){ showSent(rs,'Mengirim hasil ke pengajar...','');
  if(navigator.onLine===false){ lastSig=''; showSent(rs,'Belum terkirim karena tidak ada internet. Coba Kirim ulang, atau Unduh hasil lalu serahkan ke pengajar.','err'); return; }
  fetch(SHEET_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(p)})
    .then(()=>showSent(rs,'Hasilmu sudah dikirim ke pengajar.','ok'))
    .catch(()=>{ lastSig=''; showSent(rs,'Belum terkirim. Periksa internet lalu tekan Kirim ulang, atau Unduh hasil dan serahkan ke pengajar.','err'); }); }
function submitResult(t,rs){ lastT=t; if(!WHO.nama){ askWho(()=>submitResult(t,rs),()=>{ ensureTools(rs); lastPayload=buildPayload(t); showSent(rs,'Hasil tidak dikirim. Tekan Unduh hasil untuk menyimpannya, atau Kirim ulang bila berubah pikiran.','err'); }); return; }
  ensureTools(rs); const p=buildPayload(t), sig=ATT+'|'+WHO.nama+'|'+t+'|'+p.detail; lastPayload=p; if(sig===lastSig) return; lastSig=sig; sendNow(rs,p); }

$$('[data-c]').forEach(i=>{ i.src=CAST[i.dataset.c].img; });
$$('[data-bg]').forEach(i=>{ i.src=$(i.dataset.bg+' .bg').src; });
function mkDrag(root,onDrop){
  root.addEventListener('pointerdown',e=>{ const c=e.target.closest('.chip:not(.placed)'); if(!c) return; const r=c.getBoundingClientRect(), ox=e.clientX-r.left, oy=e.clientY-r.top; let mv=false; c.setPointerCapture(e.pointerId);
    const m=ev=>{ if(Math.abs(ev.clientX-e.clientX)+Math.abs(ev.clientY-e.clientY)>6) mv=true; if(mv) c.style.cssText='position:fixed;z-index:60;width:'+r.width+'px;left:'+(ev.clientX-ox)+'px;top:'+(ev.clientY-oy)+'px;box-shadow:0 8px 20px rgba(0,0,0,.3)'; };
    const u=ev=>{ c.removeEventListener('pointermove',m); c.removeEventListener('pointerup',u); c.style.visibility='hidden'; const d=document.elementFromPoint(ev.clientX,ev.clientY); c.style.cssText='';
      if(mv){ const z=d&&d.closest('.drop'); if(z) onDrop(c,z); }
      else { const was=c.classList.contains('sel'); $$('.chip',root).forEach(x=>x.classList.remove('sel')); if(!was){ c.classList.add('sel'); root.sel=c; } else root.sel=null; } };
    c.addEventListener('pointermove',m); c.addEventListener('pointerup',u); });
  root.addEventListener('click',e=>{ const z=e.target.closest('.drop'); if(z&&root.sel&&!e.target.closest('.chip')) onDrop(root.sel,z); });
}
function done3(i){ complete(i); const sl=slides[i], f=$('[data-fin]',sl); if(f){ f.hidden=false; const o=$('[data-ok]',sl); if(o&&o.hasAttribute('data-hide')) o.hidden=true; } }
/* kasus akhir: skor dan suasana hati */
const CASE={score:0,mood:20,pick:{},log:{}}; const DECS=T4.filter(x=>x.ty==='dec'), RES=T4.find(x=>x.ty==='result');
const moodLabel=v=>v<30?'Marah':v<50?'Kesal':v<75?'Mulai tenang':'Puas';
function setMood(sl,v){ $('.mbar i',sl).style.width=(100-v)+'%'; $('.ml',sl).textContent=moodLabel(v); }
function resetCase(){ CASE.score=0; CASE.mood=20; CASE.pick={}; CASE.log={};
  DECS.forEach(x=>{ const sl=x.el,i=slides.indexOf(sl); $$('.opt',sl).forEach(o=>{ o.disabled=false; o.className='opt'; }); $('.fb',sl).hidden=true; done.delete(i); sl.classList.remove('done'); setMood(sl,20); });
  const ri=slides.indexOf(RES.el); done.delete(ri); slides[ri].classList.remove('done'); $('[data-fin]',RES.el).hidden=true; save(); ui(); goto(slides.indexOf(DECS[0].el)); }
SPECS.forEach(s=>{ const sl=s.el, i=slides.indexOf(sl), say=t=>dlg[i].say('host',t), ok=$('[data-ok]',sl);
  if(s.ty==='type'&&window.TypingSim){ const sim=TypingSim.mount(sl,s,{sfx,done:()=>complete(i)}); onEnter[i]=()=>sim.enter(); }
  if(s.ty==='text'&&window.TypingSim){ const sim=TypingSim.mount(sl,s,{sfx,submit:v=>{ ANS.push({scene:s.t,jawaban:v}); done3(i); }}); onEnter[i]=()=>sim.enter(); }
  hooks[i]=()=>{ dlg[i].play(s.d); };
  if(s.ty==='brief') ok.addEventListener('click',()=>{ sfx.click(); done3(i); setTimeout(()=>step(1),200); });
  if(s.ty==='vs') ok.addEventListener('click',()=>{ sfx.click(); done3(i); });
  if((s.ty==='text'&&ok)||s.ty==='info') ok.addEventListener('click',()=>{ if(s.cl){ sfx.good(); done3(i); setTimeout(()=>goto(window.PKI,true),250); return; } if(s.ty==='text'){ const v=$('textarea',sl).value.trim(); if(v.length<3){ toast('Tulis jawabanmu dulu ya.'); return; } ANS.push({scene:s.t,jawaban:v}); say('Terima kasih! Jawabanmu dicatat dan akan ikut dikirim ke pengajar setelah Kasus Akhir selesai.'); } sfx.click(); done3(i); if(s.go) setTimeout(()=>step(1),200); });
  if(s.ty==='ch'){ const l=$('.ol',sl); s.o.forEach((t,j)=>{ const b=document.createElement('button'); b.type='button'; b.className='opt'; b.innerHTML='<b>'+'ABCD'[j]+'</b>'+t;
    b.addEventListener('click',()=>{ if(b.disabled) return; if(s.mood){ s.mv=j===s.a?70:Math.max(5,(s.mv==null?35:s.mv)-12); setMood(sl,s.mv); } if(s.poll){ $$('.opt',l).forEach(x=>{x.disabled=true}); b.classList.add('good'); sfx.click(); say(j===s.a?s.ok:s.no); done3(i); return; } if(s.qz){ const r=j===s.a; QZ5.sc[s.qi]=r?20:0; $$('.opt',l).forEach(x=>{x.disabled=true}); b.classList.add(r?'good':'bad'); if(!r) l.children[s.a].classList.add('good'); sfx[r?'good':'bad'](); say(r?s.ok:s.no); done3(i); return; } if(j===s.a){ b.classList.add('good'); $$('.opt',l).forEach(x=>{x.disabled=true}); sfx.good(); say(s.ok); done3(i); } else { b.classList.add('bad'); sfx.bad(); say(s.no); setTimeout(()=>b.classList.remove('bad'),1400); } }); l.appendChild(b); }); }
  if(s.ty==='ch'&&s.mood){ const oe=onEnter[i]; onEnter[i]=()=>{ setMood(sl,s.mv==null?35:s.mv); if(oe) oe(); }; }
  if(s.ty==='cmp'){ const r=$('input',sl), v=$('.cmpv',sl); let lo=false,hi=false; v.style.setProperty('--v','50%');
    r.addEventListener('input',()=>{ v.style.setProperty('--v',r.value+'%'); if(+r.value<=5) lo=true; if(+r.value>=95) hi=true; if(lo&&hi&&!done.has(i)){ sfx.good(); say(s.fn); done3(i); } }); }
  if(s.ty==='cf'){ let asked=false; $('[data-more]',sl).addEventListener('click',()=>{ if(asked) return; asked=true; sfx.click(); const sc=$('.scr',sl), p=document.createElement('p'); p.innerHTML='<b>Pertanyaan tambahan</b><br>Leia: '+s.more[0][1]+'<br>Zoe: '+s.more[1][1]; sc.appendChild(p); dlg[i].play(s.more.concat([['host','Pertanyaan Leia terjawab. Pilih Setuju bila sudah jelas.']])); });
    ok.addEventListener('click',()=>{ sfx.good(); if(s.step&&!sl.stp){ sl.stp=1; const st=document.createElement('div'); st.className='stp'; st.innerHTML=s.step.map(x=>'<span>'+x+'</span>').join(''); $('.scr',sl).appendChild(st); [...st.children].forEach((c,k)=>setTimeout(()=>c.classList.add('on'),400+k*700)); } say(s.ok); done3(i); }); }
  if(s.cl){ const act=document.createElement('div'); act.className='hact'; act.style.marginTop='12px'; ok.parentNode.insertBefore(act,ok); act.appendChild(ok); const re=document.createElement('button'); re.type='button'; re.className='btn ghost'; re.textContent='Ulangi'; act.appendChild(re);
    re.addEventListener('click',()=>{ sfx.click(); goto(slides.indexOf(s.grp[0].el),true); }); }
  if(s.ty==='qr'){ const redo=$('[data-redo]',sl), fin=$('[data-ok]',sl); hooks[i]=()=>{};
    const QZS=()=>T6.filter(x=>x.qz);
    onEnter[i]=()=>{ const n=Object.keys(QZ5.sc).length, t=Object.values(QZ5.sc).reduce((a,b)=>a+b,0), pass=n===5&&t>=60;
      $('.sc',sl).textContent='Skor '+t+' dari 100'; $('.rt',sl).textContent=n<5?'Kuis belum lengkap':pass?'Lulus':'Belum lulus';
      $('.rs',sl).textContent=n<5?'Selesaikan kelima soal dulu, lalu kembali ke sini.':pass?'Kamu memahami cara menerima dan mengidentifikasi keluhan pelanggan.':'Nilai kelulusan adalah 60. Ulangi kuis setelah membaca lagi lima langkah dan alurnya.';
      redo.hidden=pass; redo.textContent=n<5?'Kerjakan kuis':'Ulangi kuis'; fin.hidden=!pass;
      dlg[i].say('host',n<5?'Kamu belum menyelesaikan kuis. Kerjakan dulu, ya.':pass?'Selamat, kamu lulus! Tekan Selesai untuk kembali ke daftar sub-topik.':'Belum lulus kali ini, tidak apa-apa. Ulangi kuisnya, ya.');
      if(pass) done3(i); };
    redo.addEventListener('click',()=>{ sfx.click(); QZS().forEach(x=>{ const sl2=x.el, k=slides.indexOf(sl2); $$('.opt',sl2).forEach(o=>{ o.disabled=false; o.className='opt'; }); done.delete(k); sl2.classList.remove('done'); }); QZ5.sc={}; const k0=slides.indexOf(QZS()[0].el); done.delete(i); sl.classList.remove('done'); save(); ui(); goto(k0,true); });
    fin.addEventListener('click',()=>{ sfx.good(); setTimeout(()=>goto(window.PKI,true),200); }); }
  if(s.ty==='cards') pickList('#'+sl.id+' .pgrid','#'+sl.id+' .info',s.it||SQ,i,s.fn);
  if(s.ty==='dec'){ const l=$('.ol',sl), fb=$('.fb',sl);
    s.o.forEach((o,j)=>{ const b=document.createElement('button'); b.type='button'; b.className='opt'; b.innerHTML='<b>'+'ABCD'[j]+'</b>'+o.t;
      b.addEventListener('click',()=>{ if(b.disabled||CASE.pick[s.k]!=null) return; CASE.pick[s.k]=j; CASE.log[s.k]={lb:s.lb,sc:o.sc}; CASE.score+=o.sc;
        CASE.mood=Math.max(0,Math.min(100,CASE.mood+(o.sc===2?28:o.sc===1?10:-12)));
        $$('.opt',l).forEach(x=>{ x.disabled=true; }); b.classList.add('c'+o.sc); sfx[o.sc?'good':'bad']();
        fb.hidden=false; fb.className='fb f'+o.sc; fb.innerHTML='<strong>'+(o.sc===2?'Sangat tepat (+2)':o.sc===1?'Cukup, bisa lebih baik (+1)':'Kurang tepat (0)')+'</strong>'+o.fb;
        setMood(sl,CASE.mood); done3(i); }); l.appendChild(b); });
    onEnter[i]=()=>setMood(sl,CASE.mood); }
  if(s.ty==='result'){ hooks[i]=()=>{};
    onEnter[i]=()=>{ const n=Object.keys(CASE.log).length, t=CASE.score, st=t>=6?3:t>=4?2:1, rs=sl;
      $('.stars',rs).innerHTML='★'.repeat(n?st:0)+'<span class="off">'+'★'.repeat(n?3-st:3)+'</span>';
      $('.rt',rs).textContent=!n?'Kasus belum dikerjakan':t>=6?'Pelanggan terkesan':t>=4?'Pelanggan puas':'Pelanggan masih kecewa';
      $('.sc',rs).textContent='Skor '+t+' dari '+DECS.length*2;
      $('.rs',rs).textContent=!n?'Kerjakan empat keputusan di slide sebelumnya dulu, lalu kembali ke sini.':t>=6?'Layananmu melebihi harapan Leia. Ia akan kembali dan merekomendasikan bengkel ini.':t>=4?'Layananmu memenuhi harapan Leia. Perbaiki sedikit lagi untuk membuatnya terkesan.':'Layananmu masih di bawah harapan Leia. Ulangi kasus dan coba rumus Dengar, Empati, Solusi, Tindak Lanjut.';
      $('.rl',rs).innerHTML=DECS.map(x=>{ const g=CASE.log[x.k]; return '<li class="'+(g?'r'+g.sc:'rn')+'">'+x.lb+'<em>'+(g?(g.sc===2?'Sangat tepat':g.sc===1?'Cukup':'Kurang tepat'):'Belum dijawab')+'</em></li>'; }).join('');
      dlg[i].say('host',!n?'Kamu belum menjawab keputusan apa pun. Kerjakan dulu, ya.':t>=6?'Luar biasa! Pelangganmu terkesan. Itu artinya layanan melebihi harapan.':t>=4?'Bagus! Pelangganmu puas. Layanan sudah sesuai harapan.':'Tidak apa-apa. Ulangi kasusnya dan pakai rumus Dengar, Empati, Solusi, Tindak Lanjut.');
      if(n===DECS.length){ ANS.push({scene:'Kasus Akhir',skor:t}); done3(i); submitResult(t,rs); } else showSent(rs,''); };
    $('[data-redo]',sl).addEventListener('click',()=>{ sfx.click(); ATT++; resetCase(); }); }
  if(s.ty==='match'||s.ty==='key'){ let n=0; const tot=s.ty==='key'?1:s.m.length;
    mkDrag(sl,(c,d)=>{ if(c.dataset.t===d.dataset.t){ if(s.ty==='key') d.appendChild(c); c.classList.add('placed'); c.classList.remove('sel'); sl.sel=null; sfx.click(); c.classList.remove('no'); d.classList.add('ok'); if(!reduce){ for(let q=0;q<8;q++){ const sp=document.createElement('i'); sp.className='spk'; const an=q/8*6.283; sp.style.setProperty('--dx',Math.cos(an)*46+'px'); sp.style.setProperty('--dy',Math.sin(an)*30+'px'); d.appendChild(sp); setTimeout(()=>sp.remove(),700); } }
        if(++n===tot){ if(s.ty==='key'){ ok.hidden=false; say('Kunci terpasang! Tekan START.'); } else { say(s.ok); done3(i); } } }
      else { c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); sfx.bad(); say(s.no); } });
    if(s.ty==='key') ok.addEventListener('click',()=>{ sfx.good(); say('Mesin menyala! Yuk mulai belajar.'); done3(i); }); }
  const f=$('[data-fin]',sl); if(f) f.addEventListener('click',()=>finishStage(+sl.closest('.hz').dataset.stage));
});


{ const PK=T2.find(x=>x.ty==='sub'); window.PKI=slides.indexOf(PK.el); window.SUMI=slides.indexOf(T2[T2.length-1].el);
  window.GS=G2.map((g,k)=>T2.filter(x=>x.g===k).map(x=>x.ty==='static'?IDX(x.id):slides.indexOf(x.el)));
  const grid=$('.sg',PK.el), bs=G2.map((g,k)=>{ const b=document.createElement('button'); b.type='button'; b.className='pc';
    b.innerHTML='<span class="ic"><svg viewBox="0 0 24 24">'+g.ic+'</svg></span><span class="tx"><strong>'+(k+1)+'. '+g.n+'</strong><small class="pb" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></small></span><span class="ok"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span>';
    b.addEventListener('click',()=>{ sfx.click(); const a=GS[k], t=a.find(x=>!done.has(x)); goto(t===undefined?a[0]:t,true); }); grid.appendChild(b); return b; });
  const sum=$('[data-sum]',PK.el);
  function pkRender(){ let n=0; bs.forEach((b,k)=>{ const f=GS[k].every(x=>done.has(x)), st=GS[k].some(x=>done.has(x)); b.classList.toggle('seen',f); if(f) n++; const dn=GS[k].filter(x=>done.has(x)).length, pc=Math.round(dn/GS[k].length*100), pb=b.querySelector('.pb'); pb.firstChild.style.width=pc+'%'; pb.setAttribute('aria-valuenow',pc); b.setAttribute('aria-label',(k+1)+'. '+G2[k].n+', '+(f?'selesai':pc+' persen')); });
    $('.sgs',PK.el).textContent=n+' dari '+G2.length+' sub-topik selesai'; sum.disabled=n<G2.length; if(n===G2.length) complete(PKI); }
  sum.addEventListener('click',()=>{ sfx.click(); goto(SUMI,true); }); onEnter[PKI]=pkRender;
  GS.forEach(a=>{ const c=$('.cue.h',slides[a[a.length-1]]); if(c) c.innerHTML='Kembali ke Sub-topik '+ARR; });
  const c=$('.cue.h',PK.el); if(c) c.innerHTML='Lihat Ringkasan '+ARR; }
/* menjodohkan: tandai .mt dengan .few bila kalimat yang belum dipasang tinggal 1-2 (dipakai tampilan ponsel) */
$$('.mt').forEach(mt=>{ const left=mt.firstElementChild; const upd=()=>{ const n=$$('.chip:not(.placed)',left).length; mt.classList.toggle('few',n>0&&n<=2); }; upd(); new MutationObserver(upd).observe(mt,{childList:true,subtree:true}); });
restore(); ui(); heroCont();
/* buka slide dari URL (tautan langsung atau muat ulang) */
{ const t=parseHash(location.hash);
  if(typeof t==='number'&&t>0&&!toV2(t)){ routing=true; for(let k=0;k<=t;k++) reveal(k); unlocked=Math.max(unlocked,t); jump(t); }
  else if(t!==0&&t!=null){ routing=true; routeTo(t); }
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove('boot')));
  setTimeout(()=>{ booted=true; },1500); }
window.deckApi={complete,goto,unlockAll(){for(let i=0;i<N-1;i++)complete(i)}};

/* tombol musik di samping tombol suara, status suara mengikuti pengaturan bersama */
if(window.DCC_AUDIO){ const sb=$('#snd'); const wrap=document.createElement('span'); wrap.className='mus-wrap'; document.body.appendChild(wrap); DCC_AUDIO.mount(wrap,'mainau');
  wrap.querySelector('[data-a=sfx]').remove();
  /* tombol musik selalu menempel di kiri tombol suara (yang posisinya fixed dan bisa berpindah) */
  const place=()=>{ const r=sb.getBoundingClientRect(), on=r.width>0&&getComputedStyle(sb).visibility!=='hidden'; wrap.style.display=on?'':'none'; if(!on) return;
    wrap.style.top=r.top+'px'; wrap.style.left=(r.left-r.width-8)+'px'; const b=wrap.querySelector('button'); b.style.width=b.style.height=r.width+'px'; };
  place(); addEventListener('resize',place); setInterval(place,800);
  if(!soundOn){ sb.setAttribute('aria-pressed','false'); $('#sndIc').innerHTML='<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>'; } }
/* pengembang (Peta Belajar) */
{ const b=$('#devBtn'), d=$('#dev'); if(b&&d){ b.addEventListener('click',()=>{ sfx.click(); d.showModal(); }); $('#devX').addEventListener('click',()=>d.close()); d.addEventListener('click',e=>{ if(e.target===d) d.close(); }); } }
})();