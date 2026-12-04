/* Mesin tampilan baru per tahap: materi, cek cepat, permainan, praktik mengetik, ringkasan, uji pemahaman.
   Isi tahap dari window.T1 (data.js untuk Tahap 1, data2.js untuk Tahap 2).
   Jenis layar tambahan (permainan) didaftarkan oleh games.js lewat window.V2X. */
(function(){
const D=window.T1, S=D.screens, IC=window.T1_IC;
/* mode buka tahap: tahap terbuka berurutan di mana pun (tes awal -> Tahap 1 -> 2 -> 3). Khusus pengujian di localhost: ?mode=open membuka semua tahap, ?mode=live mengembalikan */
const DCC_MODE=(()=>{ try{ const q=new URLSearchParams(location.search).get('mode'); if(q==='live'||q==='open') sessionStorage.setItem('dcc.mode',q); return sessionStorage.getItem('dcc.mode')||''; }catch(e){ return ''; } })();
const DCC_LOCAL=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)&&DCC_MODE==='open';

const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const CAST={host:{n:'Host',img:'../images/host.webp'},zoe:{n:'Zoe · Service Advisor',img:'../images/zoe.webp'},
 rian:{n:'Rian · Mekanik',img:'../images/rian.webp'},leia:{n:'Leia · Pelanggan',img:'../images/leia.webp'}};
const CK='<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>';
const STAR='<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>';
const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
/* kata kunci materi ditandai **seperti ini** di data.js, tampil sebagai stabilo */
const hl=t=>String(t).replace(/\*\*(.+?)\*\*/g,'<mark class="hl">$1</mark>');
/* perintah tampil sebagai notifikasi; berubah hijau saat tugasnya selesai */
const TAP='<svg viewBox="0 0 24 24"><path d="M9 11V6a2 2 0 1 1 4 0v5M13 10a2 2 0 1 1 4 0v3M17 12a2 2 0 1 1 4 0v3a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.4L4 15a2 2 0 0 1 3.4-2L9 15"/></svg>';
/* notifikasi perintah: terpisah dari panel, naik dari bawah layar; hijau lalu turun lagi saat tugas selesai */
let cmdQ=null, cmdT; const cmd=(t,ok)=>{ if(!ok) cmdQ=t; return ''; };
const AU=n=>{ if(window.DCC_AUDIO) DCC_AUDIO.play(n); };
function showCmd(t){ AU('notify'); const c=$('#cmdn'); clearTimeout(cmdT); c.className='cmdn'; $('i',c).innerHTML=TAP; $('span',c).textContent=t; void c.offsetWidth; c.classList.add('on'); document.body.classList.add('cmd-on'); }
function hideCmd(){ const c=$('#cmdn'); clearTimeout(cmdT); c.classList.remove('on'); document.body.classList.remove('cmd-on'); }
function cmdOk(t){ const c=$('#cmdn'); if(!c.classList.contains('on')) return; AU('good'); c.classList.add('ok','flash'); $('i',c).innerHTML=CK; $('span',c).textContent=t; cmdT=setTimeout(hideCmd,2600); }

/* ---------- status tersimpan ---------- */
let st={i:0,done:[],seen:{},quiz:{}};
try{ const v=JSON.parse(localStorage.getItem(D.key)||'null'); if(v&&typeof v.i==='number') st=Object.assign(st,v); }catch(e){}
const done=new Set(st.done);
const save=()=>{ st.done=[...done]; try{ localStorage.setItem(D.key,JSON.stringify(st)); }catch(e){} };
const partScreens=p=>S.map((s,k)=>s.part===p?k:-1).filter(k=>k>=0);
const partDone=p=>partScreens(p).every(k=>done.has(k));
function bump(el){ el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function markDone(i){ if(done.has(i)) return; AU('success'); const p=S[i].part, was=p&&partDone(p); done.add(i); save(); trackScreen(i);
  if(p&&!was&&partDone(p)) toast((D.parts.find(x=>x.id===p)||{}).n+' selesai'); }
const WARN='<svg viewBox="0 0 24 24"><path d="M12 7v6"/><path d="M12 17h.01"/></svg>';
let toastT; function toast(t,warn){ AU(warn?'bad':'notify'); let el=document.getElementById('toast'); if(!el){ el=document.createElement('div'); el.id='toast'; el.setAttribute('role','status'); document.body.appendChild(el); }
  el.className='toast'+(warn?' warn':''); el.innerHTML='<i>'+(warn?WARN:'<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>')+'</i><span>'+t+'</span>'; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove('on'),2400); }

/* ---------- elemen ---------- */
$('#ttl .eyb').textContent='Tahap '+D.stage; $('#ttl b').textContent=D.title;
const panel=$('#panel'), bub=$('#bub'), who=$('#who'), say=$('#say'), chr=$('#char'), next=$('#next'), prev=$('#prev'), nextT=$('#nextT');
/* balon bicara karakter (teks saja, tanpa suara) */
function speak(w,t,pop){ bub.dataset.who=w; who.textContent=CAST[w].n; let k=0;
  say.innerHTML=String(t).split(/(\s+)/).map(x=>/^\s*$/.test(x)?x:'<span class="w" style="--d:'+Math.min(900,(k++)*30)+'ms">'+esc(x)+'</span>').join('');
  if(pop){ bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); } }

/* ---------- bar atas: bagian tahap ---------- */
function drawParts(){ const cur=S[st.i].part;
  $('#parts').innerHTML=D.parts.map(p=>{ const ks=partScreens(p.id), n=ks.filter(k=>done.has(k)).length, pct=Math.round(n/ks.length*100);
    return '<li class="'+(p.id===cur?'cur ':'')+(n===ks.length?'ok':'')+'"><button type="button" data-p="'+p.id+'"><span>'+p.n+'</span><i><b style="width:'+pct+'%"></b></i></button></li>'; }).join('');
  $$('#parts button').forEach(b=>b.addEventListener('click',()=>openPart(b.dataset.p))); }
function openPart(p){ const i=D.parts.findIndex(x=>x.id===p), reach=D.parts.slice(0,i).every(x=>partDone(x.id));
  if(!reach){ toast('Selesaikan bagian sebelumnya dulu',true); return; }
  const ks=partScreens(p); go(ks.find(k=>!done.has(k))??ks[0]); }

/* ---------- navigasi ---------- */
const LOCK={cards:'Buka semua kartu dulu, ya',flip:'Balik semua kartu dulu, ya',check:'Pilih jawaban yang tepat dulu',type:'Selesaikan ketikanmu dulu',text:'Kirim jawabanmu dulu',quiz:'Jawab semua soal dulu, ya',summary:'Buka semua istilah satu per satu dulu',
 sort:'Selesaikan permainannya dulu',detect:'Lengkapi PKB-nya dulu',branch:'Capai akhir yang baik dulu, ya',phone:'Selesaikan teleponnya dulu',chat:'Selesaikan chat dengan Bu Leia dulu',case:'Selesaikan keempat keputusan dulu',map:'Selesaikan hari kerja dulu, ya',wa:'Kirim pesan penutupmu dulu',final:'Selesaikan kasusnya dulu'};
const TGT={cards:'.citem:not(.seen)',flip:'.fc:not(.seen)',check:'.opt:not(:disabled)',quiz:'#qn,.opt:not(:disabled)',summary:'.rv2:not(.open)',type:'.dk.active .ty-start,.dk.active .ty-scr',text:'.dk.active [data-send],.dk.active .ty-scr',
 sort:'.sg-go,.sbin',detect:'.dseg.f:not(.got)',branch:'.opt:not(:disabled),#brn',phone:'.pc-ans,.opt:not(:disabled)',chat:'#cin',case:'.opt:not(:disabled),#csn,#csgo',map:'.mp-cv,#rvgo',wa:'.dk.active .ty-scr',final:'[data-go]'};
function nudge(){ const s=S[st.i]; toast(LOCK[s.ty],true);
  next.classList.remove('no'); void next.offsetWidth; next.classList.add('no');
  const t=$$(TGT[s.ty]||'x').filter(e=>e.getClientRects().length).slice(0,4);
  t.forEach((e,k)=>{ e.classList.remove('nudge'); void e.offsetWidth; e.style.setProperty('--nd',k*90+'ms'); e.classList.add('nudge'); setTimeout(()=>e.classList.remove('nudge'),1400+k*90); }); }
function canNext(){ const s=S[st.i]; return !LOCK[s.ty]||done.has(st.i); }
function foot(){ const s=S[st.i], ok=canNext();
  prev.style.visibility=st.i===0?'hidden':'visible';
  next.hidden=s.ty==='done';
  nextT.textContent=s.ty==='stage'?(done.size?'Lanjutkan belajar':'Mulai belajar'):s.ty==='summary'?'Mulai uji pemahaman':s.ty==='quiz'?'Selesaikan tahap':'Lanjut';
  next.classList.toggle('lock',!ok); next.classList.toggle('y',ok&&(s.ty==='summary'||s.ty==='quiz'));
  const ks=s.part?partScreens(s.part):[];
  $('#dots').innerHTML=ks.map(k=>'<i class="'+(k===st.i?'on ':'')+(done.has(k)&&k!==st.i?'ok':'')+'"></i>').join(''); }
function firstOpen(){ const k=S.findIndex((s,j)=>j>0&&s.ty!=='done'&&!done.has(j)); return k<0?S.length-1:k; }
next.addEventListener('click',()=>{ if(!canNext()){ nudge(); return; }
  if(S[st.i].ty==='stage'){ go(done.size?firstOpen():1); return; }
  go(st.i+1); });
prev.addEventListener('click',()=>go(Math.max(0,st.i-1)));
$('#ttl').addEventListener('click',()=>go(0));

function go(i){ if(i!==st.i) AU('whoosh'); st.i=Math.max(0,Math.min(S.length-1,i)); save(); render(); }

/* ---------- render layar ---------- */
function render(){ const s=S[st.i];
  $$('.bgi').forEach(b=>b.classList.toggle('on',b.dataset.bg===s.bg));
  const c=CAST[s.who]; if(chr.getAttribute('src')!==c.img){ chr.classList.add('swap'); setTimeout(()=>{ chr.src=c.img; chr.alt=c.n; chr.classList.remove('swap'); },160); }
  speak(s.who,s.say,true);
  document.body.dataset.ty=s.ty; document.body.dataset.part=s.part||''; document.body.classList.toggle('wide',!!s.wide);
  const isDesk=s.ty==='type'||s.ty==='text'; document.body.classList.toggle('desk-on',isDesk); desk.classList.toggle('active',isDesk);
  cmdQ=null; if(isDesk){ hideCmd(); deskScreen(s); drawParts(); foot(); tourFor(s); return; }
  panel.classList.remove('in'); void panel.offsetWidth; panel.classList.add('in'); panel.scrollTop=0;
  renderers()[s.ty](s); tourFor(s);
  if(cmdQ){ const q=cmdQ, at=st.i; hideCmd(); setTimeout(()=>{ if(st.i===at&&!done.has(at)) showCmd(q); },350); } else hideCmd();
  drawParts(); foot(); }

/* jenis layar: bawaan + permainan dari games.js */
/* tutorial pemakaian untuk bagian yang perlu penjelasan (muncul sekali saat pertama dibuka, bisa dilewati) */
const TOURS={
 type:[{el:'.dk.active .ty-mon,.dk.active .ty-scr',ic:'🖥️',t:'Layar latihan',d:'Kalimat yang harus kamu ketik muncul di layar ini. Huruf berubah warna saat diketik benar.'},
  {el:'.dk.active .ty-kb',ic:'⌨️',t:'Keyboard di layar',d:'Ketik dengan keyboard laptopmu. Tombol di layar ikut menyala, dan tombol berikutnya diberi tanda.'},
  {el:'.dk.active .ty-start',ic:'👆',t:'Mulai mengetik',d:'Klik di sini atau langsung tekan tombol mana saja untuk mulai.'}],
 text:[{el:'.dk.active .ty-mon,.dk.active .ty-scr',ic:'✍️',t:'Jawab dengan kalimatmu',d:'Tulis jawabanmu sendiri di layar ini, lalu klik <b>Kirim</b>. Tidak ada jawaban yang persis sama, yang penting isinya.'}],
 sort:[{el:'.sgi-stats',ic:'📊',t:'Aturan main',d:'Jumlah kartu, batas waktu, dan berapa yang harus benar supaya lulus.'},
  {el:'.sgi-how',ic:'⌨️',t:'Cara main',d:'Masukkan setiap kartu ke kotak yang tepat dengan tombol keyboard atau klik kotaknya.'},
  {el:'.sg-acts .tgl',ic:'⏱️',t:'Tanpa batas waktu',d:'Kalau ingin berlatih santai dulu, centang ini supaya waktunya tidak dihitung.'},
  {el:'.sg-go',ic:'▶️',t:'Mulai permainan',d:'Siap? Klik tombol ini. Boleh diulang sampai lulus.'}],
 detect:[{el:'.dstory',ic:'🔎',t:'Cerita pelanggan',d:'Baca cerita Bu Leia, lalu ketuk kalimat yang berisi informasi penting untuk bengkel.'},
  {el:'.pkb2',ic:'📋',t:'Perintah Kerja Bengkel (PKB)',d:'Setiap kalimat penting yang kamu temukan otomatis mengisi kolom PKB di sini.'},
  {el:'#dgfb',ic:'💬',t:'Petunjuk',d:'Di sini muncul tanda benar atau salah setiap kali kamu mengetuk kalimat.'}],
 branch:[{el:'.lside',ic:'😠',t:'Emosi Bu Leia',d:'Meteran ini turun kalau responsmu tepat dan naik kalau kurang tepat. Usahakan Bu Leia tenang.'},
  {el:'.bg-rd',ic:'🔢',t:'Ronde percakapan',d:'Percakapan berjalan beberapa ronde. Pilihanmu di tiap ronde menentukan akhir ceritanya.'},
  {el:'.bmain .opts,.bmain .opt',ic:'💡',t:'Pilih responsmu',d:'Klik salah satu jawaban atau tekan <kbd>A</kbd>, <kbd>B</kbd>, <kbd>C</kbd>.'}]
};
function tourFor(s){ const T=TOURS[s.ty]; if(!T||!window.Coach||done.has(st.i)) return; const i=st.i, key='v2-'+D.stage+'-'+i; if(Coach.seen(key)) return;
  setTimeout(()=>{ if(st.i!==i) return; const steps=T.map(x=>Object.assign({},x,{el:()=>{ for(const q of x.el.split(',')){ const e=document.querySelector(q.trim()); if(e&&e.getClientRects().length) return e; } return null; }}));
    Coach.run(steps,{key,doneT:'Mengerti'}); },650); }

let RR=null; function renderers(){ if(RR) return RR; RR={stage,cards,flip,check,summary,quiz,done:fin};
  if(window.V2X) Object.assign(RR,window.V2X({panel,$,$$,get st(){ return st; },done,markDone,speak,cmd,cmdOk,showCmd,hideCmd,drawParts,foot,save,toast,esc,hl,CK,STAR,bump,go,CAST,D,S,deskOn,deskOff}));
  return RR; }
const ART=(it,k)=>it.art==='sched'?'<div class="sched"><div><span>08.00</span><span>09.00</span><span class="x">10.00</span><span>11.00</span></div></div>'
  :'<div class="art a'+(k%4)+'"><svg viewBox="0 0 24 24">'+it.ic+'</svg>'+(it.big?'<b>'+it.big+'</b>':'')+'</div>';
function head(s,h1){ return '<span class="tag">'+s.tag+'</span><h2 class="h'+(h1?' h1':'')+'">'+s.t+'</h2><div class="u"></div>'; }

function stage(s){ const curP=(D.parts.find(p=>!partDone(p.id))||{}).id;
  panel.innerHTML='<span class="eyb">Tahap '+D.stage+'</span><h1 class="h h1">'+D.title+'</h1><div class="u"></div><p class="lead">'+s.lead+'</p>'
   +'<div class="mods">'+D.parts.map((p,j)=>{ const ks=partScreens(p.id), n=ks.filter(k=>done.has(k)).length, ok=n===ks.length, pct=Math.round(n/ks.length*100);
     const reach=D.parts.slice(0,j).every(x=>partDone(x.id)), cur=p.id===curP;
     const stt=ok?'<span class="mst ok">Selesai</span>':cur?'<span class="mst go">'+(n?'Lanjutkan':'Mulai di sini')+'</span>':reach?'<span class="mst">Belum mulai</span>':'<span class="mst lk">Terkunci</span>';
     return '<button class="pitem mod'+(cur?' cur':'')+(ok?' ok':'')+(reach?'':' lock')+'" data-p="'+p.id+'" type="button">'
      +'<span class="mtop"><span class="ic"><svg viewBox="0 0 24 24">'+p.ic+'</svg></span><span class="mno">'+(j+1)+'</span></span>'
      +'<b>'+p.n+'</b>'
      +'<span class="mbar"><i style="--w:'+pct+'%"></i></span>'+stt+'</button>'; }).join('')+'</div>';
  $$('.pitem',panel).forEach(b=>b.addEventListener('click',()=>openPart(b.dataset.p))); }

function cards(s){ const seen=new Set(st.seen[st.i]||[]);
  panel.innerHTML=head(s)+cmd(s.lead,done.has(st.i)&&s.okT)+'<div class="prog"><span id="pn"></span><i><b id="pb"></b></i></div>'
   +'<div class="cw v"><div class="clist" style="--n:'+s.items.length+'">'+s.items.map((it,k)=>'<button class="citem'+(seen.has(k)?' seen':'')+'" data-k="'+k+'" type="button" aria-pressed="false"><span class="ic sm"><svg viewBox="0 0 24 24">'+it.ic+'</svg></span><span><b>'+it.n+'</b><small>'+it.s+'</small></span><span class="st">'+CK+'</span></button>').join('')+'</div>'
   +'<div class="detail" id="det"><div class="empty"><span class="ic"><svg viewBox="0 0 24 24"><path d="M9 11V6a2 2 0 1 1 4 0v5M13 10a2 2 0 1 1 4 0v3M17 12a2 2 0 1 1 4 0v3a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.4L4 15a2 2 0 0 1 3.4-2L9 15"/></svg></span><span>Ketuk salah satu kartu di atas untuk melihat penjelasan dan contohnya.</span></div></div></div>';
  const upd=()=>{ $('#pn').textContent=seen.size+' dari '+s.items.length+' dibuka'; $('#pb').style.width=(seen.size/s.items.length*100)+'%'; };
  upd();
  $$('.citem',panel).forEach(b=>b.addEventListener('click',()=>{ const k=+b.dataset.k, it=s.items[k];
    $$('.citem',panel).forEach(x=>{ x.classList.remove('sel'); x.setAttribute('aria-pressed','false'); }); b.classList.add('sel','seen'); b.setAttribute('aria-pressed','true');
    const hd='<div class="dt"><span class="ic sm"><svg viewBox="0 0 24 24">'+it.ic+'</svg></span><span><b>'+it.n+'</b><em>'+it.s+'</em></span></div>';
    const ex='<p class="dd">'+hl(it.d)+'</p><div class="ex"><span class="qm" aria-hidden="true">&ldquo;</span><span><em>Di bengkel</em>'+esc(it.ex)+'</span></div>';
    const det=$('#det'); det.classList.remove('swap'); void det.offsetWidth; det.classList.add('swap');
    det.innerHTML=it.img?'<div class="ph" style="background-image:url('+it.img+')">'+hd+'</div><div class="db">'+ex+'</div>'
      :ART(it,k)+'<div class="db">'+hd+ex+'</div>';
    seen.add(k); st.seen[st.i]=[...seen]; upd();
    speak(s.who,it.say,true); bump(b);
    if(seen.size===s.items.length){ markDone(st.i); cmdOk(s.okT); }
    save(); drawParts(); foot(); })); }

/* ---------- kartu bolak-balik ---------- */
function flip(s){ const seen=new Set(st.seen[st.i]||[]);
  panel.innerHTML=head(s)+cmd(s.lead,done.has(st.i)&&s.okT)+'<div class="prog"><span id="pn"></span><i><b id="pb"></b></i></div><div class="fgrid n'+s.items.length+'">'
   +s.items.map((it,k)=>'<button class="fc'+(seen.has(k)?' seen':'')+'" data-k="'+k+'" type="button" aria-pressed="false"><span class="fi">'
     +'<span class="ff">'+(it.img?'<span class="fph" style="background-image:url('+it.img+')"></span>':it.art==='sched'?'<span class="fph sch"><span>09.00</span><span class="x">10.00</span><span>11.00</span></span>':'<span class="fph art a'+(k%4)+'"><svg viewBox="0 0 24 24">'+it.ic+'</svg>'+(it.big?'<b>'+it.big+'</b>':'')+'</span>')
       +'<span class="fbd"><span class="ic sm"><svg viewBox="0 0 24 24">'+it.ic+'</svg></span><span><b>'+it.n+'</b><small>'+it.s+'</small></span><span class="fl"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/></svg></span></span></span>'
     +'<span class="fk"><b>'+it.n+'</b><span class="fd">'+hl(it.d)+'</span><span class="fx"><em>Di bengkel</em>'+esc(it.ex)+'</span></span>'
   +'</span></button>').join('')+'</div>';
  const upd=()=>{ $('#pn').textContent=seen.size+' dari '+s.items.length+' dibalik'; $('#pb').style.width=(seen.size/s.items.length*100)+'%'; };
  upd();
  $$('.fc',panel).forEach(b=>b.addEventListener('click',()=>{ const k=+b.dataset.k, it=s.items[k], on=!b.classList.contains('flip');
    b.classList.toggle('flip',on); b.setAttribute('aria-pressed',on); if(!on) return;
    b.classList.add('seen'); seen.add(k); st.seen[st.i]=[...seen]; upd(); speak(s.who,it.say,true); bump(b);
    if(seen.size===s.items.length){ markDone(st.i); cmdOk(s.okT); }
    save(); drawParts(); foot(); })); }

function check(s){ panel.innerHTML='<span class="tag">'+s.tag+'</span><p class="q">'+s.q+'</p><div class="opts">'
   +s.o.map((o,k)=>'<button class="opt" data-k="'+k+'" type="button"><span class="k">'+'ABC'[k]+'</span>'+o+'</button>').join('')+'</div><div id="fb"></div>';
  const solved=done.has(st.i);
  const mark=()=>{ const g=$$('.opt',panel)[s.a]; g.classList.add('good'); $$('.opt',panel).forEach(x=>x.disabled=true);
    $('#fb').innerHTML='<div class="fb good"><b>Tepat!</b> '+s.ok.replace(/^Tepat! |^Betul! /,'')+'</div>'; };
  if(solved) mark();
  $$('.opt',panel).forEach(b=>b.addEventListener('click',()=>{ const k=+b.dataset.k;
    if(k===s.a){ markDone(st.i); mark(); speak(s.who,s.ok,true); drawParts(); foot(); }
    else { b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); $('#fb').innerHTML='<div class="fb bad">'+s.no+'</div>'; } })); }

/* ---------- adegan meja SA (latihan mengetik) ---------- */
const desk=$('#desk'), sims={};
const sfx={good(){ AU('send'); }};
/* permainan lain (Chat Bebas) bisa memakai adegan meja: wadah baru tiap kali dibuka, panel disembunyikan */
function deskOn(i){ document.body.classList.add('desk-on'); desk.classList.add('active'); hideCmd();
  let h=$('.dk[data-c="'+i+'"]',desk); if(h) h.remove(); h=document.createElement('div'); h.className='dk cx-dk'; h.dataset.c=i; desk.appendChild(h);
  $$('.dk',desk).forEach(d=>{ const on=d===h; d.hidden=!on; d.classList.toggle('active',on); }); return h; }
function deskOff(){ document.body.classList.remove('desk-on'); desk.classList.remove('active'); }
/* tiap layar mengetik punya adegannya sendiri (div.dk > div.ty); hanya yang aktif yang tampil */
function deskScreen(s){ const i=st.i;
  let holder=$('.dk[data-i="'+i+'"]',desk);
  if(!holder){ holder=document.createElement('div'); holder.className='dk'; holder.dataset.i=i; holder.innerHTML='<div class="ty"></div>'; desk.appendChild(holder);
    sims[i]=TypingSim.mount(holder,s,{sfx,
      done:()=>{ markDone(i); drawParts(); foot(); speak('leia','Terima kasih, Mbak. Pelayanannya ramah sekali.',true); },
      submit:t=>{ st.ans=st.ans||{}; st.ans[i]=t; markDone(i); drawParts(); foot(); speak(s.who,'Jawaban yang bagus. Ingat, pelanggan menilai dari apa yang mereka lihat.',true); }}); }
  $$('.dk',desk).forEach(d=>{ const on=d.dataset.i==i; d.hidden=!on; d.classList.toggle('active',on); });
  sims[i].enter(); }

/* ringkasan = tes ingatan: tebak arti dalam hati, buka istilah satu per satu, cocokkan */
const EYE='<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
function summary(s){ const tot=s.cols.reduce((a,c)=>a+c.li.length,0), was=done.has(st.i), seen=new Set(was?[...Array(tot).keys()]:(st.seen[st.i]||[])); let n=0;
  panel.innerHTML=head(s)
   +cmd('Tebak artinya dalam hati, lalu ketuk istilah satu per satu untuk mengecek.',was&&'Semua istilah sudah dicek. Lanjut ke uji pemahaman!')
   +'<div class="rprog"><i><b id="rb"></b></i><span><b id="rn">0</b> dari '+tot+' istilah dicek</span></div>'
   +'<div class="sum">'+s.cols.map(c=>'<div class="sumc"><h3><span class="ic sm"><svg viewBox="0 0 24 24">'+c.ic+'</svg></span>'+c.h+'<small>'+c.li.length+' istilah</small></h3><ul>'
   +c.li.map(l=>{ const k=n++; return '<li><button class="rv2'+(seen.has(k)?' open':'')+'" data-k="'+k+'" type="button" aria-expanded="'+seen.has(k)+'"><i class="rk"><span class="no">'+(k+1)+'</span>'+CK+'</i>'
     +'<span class="rt"><b>'+l[0]+'</b><span class="rm"><span class="rh">'+EYE+'Ketuk untuk melihat arti</span><span class="ra">'+l[1]+'</span></span></span></button></li>'; }).join('')+'</ul></div>').join('')+'</div>';
  const cnt=()=>{ const v=seen.size; $('#rn').textContent=v; $('#rb').style.width=(v/tot*100)+'%'; };
  cnt();
  $$('.rv2',panel).forEach(b=>b.addEventListener('click',()=>{ if(b.classList.contains('open')) return; const k=+b.dataset.k;
    b.classList.add('open','just'); b.setAttribute('aria-expanded','true'); seen.add(k); st.seen[st.i]=[...seen]; cnt(); save();
    if(seen.size===tot){ markDone(st.i); cmdOk('Semua istilah sudah dicek. Lanjut ke uji pemahaman!'); speak(s.who,'Hebat, semua istilah sudah kamu cek. Sekarang coba uji pemahamanmu.',true); bump($('.rprog',panel)); drawParts(); foot(); } })); }

function quiz(s){ const Q=st.quiz[st.i]||(st.quiz[st.i]={a:[]}); const n=Q.a.length;
  if(n>=s.qs.length){ const sc=Q.a.filter((x,k)=>x===s.qs[k].a).length;
    panel.innerHTML='<span class="tag">'+s.tag+'</span><div class="done"><div class="score">'+s.qs.map((q,k)=>'<i class="'+(k<sc?'on':'')+'">'+STAR+'</i>').join('')+'</div>'
     +'<h2 class="h" style="margin-top:8px">Skormu '+sc+' dari '+s.qs.length+'</h2><p class="lead" style="margin:10px auto 0">'+(sc===s.qs.length?'Sempurna! Semua jawabanmu benar.':sc?'Bagus! Baca lagi penjelasan soal yang salah, lalu coba ulangi.':'Tidak apa-apa. Ulangi soalnya setelah membaca ringkasan lagi.')+'</p>'
     +'<div class="acts"><button class="btn ghost" id="qr" type="button">Ulangi soal</button></div></div>';
    $('#qr').addEventListener('click',()=>{ st.quiz[st.i]={a:[]}; done.delete(st.i); save(); render(); });
    markDone(st.i);
    return; }
  const q=s.qs[n];
  panel.innerHTML='<div class="qmeta"><span class="tag">'+s.tag+'</span><small>Soal '+(n+1)+' dari '+s.qs.length+'</small></div><p class="q">'+q.q+'</p><div class="opts">'
   +q.o.map((o,k)=>'<button class="opt" data-k="'+k+'" type="button"><span class="k">'+'ABC'[k]+'</span>'+o+'</button>').join('')+'</div><div id="fb"></div>';
  $$('.opt',panel).forEach(b=>b.addEventListener('click',()=>{ const k=+b.dataset.k, r=k===q.a;
    $$('.opt',panel).forEach(x=>x.disabled=true); $$('.opt',panel)[q.a].classList.add('good'); if(!r) b.classList.add('bad');
    $('#fb').innerHTML='<div class="fb '+(r?'good':'bad')+'"><b>'+(r?'Benar!':'Belum tepat.')+'</b> '+q.fb+'</div><button class="btn qnext" id="qn" type="button">'+(n+1<s.qs.length?'Soal berikutnya':'Lihat skor')+'<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>';
    Q.a.push(k); save();
    $('#qn').addEventListener('click',()=>{ render(); }); })); }

function fin(s){ const qi=S.findIndex(x=>x.ty==='quiz');
  /* Tahap 3 tanpa uji pemahaman: skornya dari empat keputusan kasus */
  const ML=st.map&&st.map.list||[], qs=qi>=0?S[qi].qs:ML.length?ML.flatMap(()=>[0,0]):(S.find(x=>x.ty==='case')||{ds:[]}).ds.flatMap(()=>[0,0]), sc=qi>=0?(st.quiz[qi]||{a:[]}).a.filter((x,k)=>x===qs[k].a).length:ML.length?ML.reduce((a,x)=>a+x.sc,0):Object.values((st.case||{log:{}}).log).reduce((a,v)=>a+v,0);
  const wasFin=(()=>{ try{ return !!localStorage.getItem(D.key+'.fin'); }catch(e){ return true; } })();
  try{ localStorage.setItem(D.key+'.fin',JSON.stringify({score:sc,of:qs.length,t:Date.now()})); }catch(e){}
  if(window.DCC_TRACK&&!st.finTracked){ st.finTracked=1; save(); DCC_TRACK('tahap',(wasFin?'Mengulang dan menyelesaikan':'Menyelesaikan')+' Tahap '+D.stage,{tahap:D.stage,skor:sc,maks:qs.length}); trackProgress({fin:1,skor:sc,maks:qs.length}); }
  panel.innerHTML='<div class="done"><span class="ic"><svg viewBox="0 0 24 24">'+IC.award+'</svg></span><h1 class="h h1" style="margin-top:16px">Tahap '+D.stage+' selesai!</h1>'
   +'<div class="score">'+(qi>=0?qs.map((q,k)=>k<sc):[0,1,2].map(k=>k<(sc>=qs.length*.75?3:sc>=qs.length*.5?2:1))).map(on=>'<i class="'+(on?'on':'')+'">'+STAR+'</i>').join('')+'</div>'
   +'<p class="lead" style="margin:6px auto 0">'+(qi>=0?'Skor uji pemahaman':'Skor hari kerja')+': <b>'+sc+' dari '+qs.length+'</b></p>'
   +'<div class="acts">'+(D.stage<3?'<a class="btn y" href="tahap'+(D.stage+1)+'.html" style="text-decoration:none">Lanjut ke Tahap '+(D.stage+1)+'</a><a class="btn ghost" href="../index.html#/peta" style="text-decoration:none">Peta Belajar</a>'
     :'<a class="btn y" href="../index.html#/peta" style="text-decoration:none">Kembali ke Peta Belajar</a>')+'<button class="btn ghost" id="rs" type="button">Ulangi Tahap '+D.stage+'</button></div></div>';
  $('#rs').addEventListener('click',()=>{ if(!confirm('Ulangi Tahap '+D.stage+' dari awal? Jawabanmu di tahap ini akan dihapus, tahap yang sudah terbuka tetap terbuka.')) return; done.clear(); st={i:0,done:[],seen:{},quiz:{}}; save(); render(); if(window.DCC_TRACK){ DCC_TRACK('ulang','Mengulang Tahap '+D.stage+' dari awal',{tahap:D.stage}); trackProgress(); } }); }

addEventListener('keydown',e=>{ if(document.body.classList.contains('desk-on')||e.ctrlKey||e.metaKey||e.altKey) return;
  if(['sort','chat','detect'].includes(document.body.dataset.ty)) return;
  const t=e.target; if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA')) return;
  const m={a:0,b:1,c:2,'1':0,'2':1,'3':2}[e.key.toLowerCase()]; if(m==null) return;
  const o=$$('.opt',panel)[m]; if(o&&!o.disabled){ e.preventDefault(); o.click(); o.focus(); } });
/* keluar ke web utama dengan pudar */
document.addEventListener('click',e=>{ const a=e.target.closest('a[href^="../index.html"]'); if(!a||e.ctrlKey||e.metaKey||e.shiftKey) return;
  e.preventDefault(); document.documentElement.classList.add('leaving'); setTimeout(()=>{ location.href=a.href; },260); });
/* efek suara mengikuti animasi: kelas baru pada opsi, kartu, kotak sortir, dan klik tombol */
new MutationObserver(ms=>{ for(const m of ms){ const el=m.target, old=m.oldValue||'', has=c=>el.classList.contains(c)&&!(' '+old+' ').includes(' '+c+' ');
  if(has('good')&&el.matches('.opt,.sbin')) { AU('good'); return; } if(has('bad')&&el.matches('.opt')) { AU('bad'); return; } if(has('mid')&&el.matches('.opt')) { AU('click'); return; }
  if(has('hit')&&el.matches('.sbin')) { AU('good'); return; } if(has('miss')&&el.matches('.sbin')) { AU('bad'); return; }
  if(has('flip')&&el.matches('.fc')) { AU('flip'); return; } if(has('open')&&el.matches('.rv2')) { AU('flip'); return; }
  if(has('got')&&el.matches('.pf')) { AU('good'); return; } if(has('nope')&&el.matches('.dseg')) { AU('bad'); return; } if(has('shk')&&el.matches('.pf')) { AU('bad'); return; }
  if(has('ok')&&el.matches('.cr2,.cx-chip')) { AU('coin'); return; } if(has('warn')&&el.matches('.cr2,.cx-chip')) { AU('bad'); return; } } })
 .observe(document.body,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});
document.addEventListener('click',e=>{ const b=e.target.closest('button,a.btn,.home'); if(!b||b.disabled) return; if(b.matches('.opt,.sbin,.fc,.rv2,.dcc-au button')) return; AU(b.matches('.citem,.pc,.qc,.el')?'click':'tap'); },true);
if(window.DCC_AUDIO){ const top=document.querySelector('.top'); if(top) DCC_AUDIO.mount(top,'v2au'); }
/* tahap ini baru terbuka bila tahap sebelumnya selesai (Tahap 1: setelah tes awal), walaupun sudah pernah dibuka sebelumnya */
function gateLocked(){ if(DCC_LOCAL) return false;
  const has=k=>{ try{ return !!localStorage.getItem(k); }catch(e){ return true; } };
  const ok=D.stage===1?has('dcc.pre'):has('dcc.v2.t'+(D.stage-1)+'.fin'); if(ok) return false;
  const need=D.stage===1?'tes awal (pretest)':'Tahap '+(D.stage-1);
  document.body.dataset.ty='stage'; document.body.classList.add('wide'); prev.style.visibility='hidden'; next.hidden=true; $('#parts').innerHTML=''; $('#dots').innerHTML='';
  panel.innerHTML='<div class="gate"><span class="gate-ic"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>'
   +'<span class="eyb">Tahap '+D.stage+'</span><h1 class="h h1">Tahap ini belum terbuka</h1><div class="u"></div>'
   +'<p class="lead">Belajar di sini berurutan. Selesaikan <b>'+need+'</b> dulu, nanti Tahap '+D.stage+' terbuka otomatis.</p>'
   +'<div class="acts"><a class="btn y" href="../index.html#/peta" style="text-decoration:none">Kembali ke Peta Belajar</a></div></div>';
  speak('host','Tahap ini belum terbuka. Selesaikan '+need+' dulu, ya.',true); return true; }
/* aktivitas untuk aplikasi pantau pengajar (aktif hanya bila Firebase dikonfigurasi) */
const CONTENT=S.map((x,k)=>x.ty!=='stage'&&x.ty!=='done'?k:-1).filter(k=>k>=0);
function trackProgress(extra){ if(!window.DCC_TRACK) return; DCC_TRACK.progress(D.stage,Object.assign({selesai:CONTENT.filter(k=>done.has(k)).length,total:CONTENT.length},extra||{})); }
function trackScreen(i){ if(!window.DCC_TRACK) return; const s=S[i]; DCC_TRACK('layar','Selesai: '+String(s.t||s.tag||s.ty).replace(/<[^>]+>/g,''),{tahap:D.stage,layar:i}); trackProgress(); }
if(!gateLocked()){ render(); if(window.DCC_TRACK){ DCC_TRACK('buka','Membuka Tahap '+D.stage+' · '+D.title,{tahap:D.stage}); trackProgress(); } }
requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add('ready')));
addEventListener('pageshow',()=>{ document.documentElement.classList.remove('leaving'); document.documentElement.classList.add('ready'); });
})();
