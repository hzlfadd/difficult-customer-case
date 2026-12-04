/* Pretest: 10 soal sebelum belajar, tingkat bertahap (3 mudah, 4 sedang, 3 sulit).
   Muncul setelah keempat karakter dikenal. Hasil disimpan di perangkat (dcc.pre) dan
   ikut tercantum di kolom detail saat siswa memilih mengirim hasil Kasus Akhir. */
(function(){
const PRE_KEY='dcc.pre';
const QS=[
 {lv:1,tp:'Peran CS',q:'Seorang pelanggan baru masuk ke bengkel dan terlihat bingung harus ke mana. Apa yang paling tepat dilakukan Customer Service?',
  o:['Menunggu sampai pelanggan datang sendiri ke meja','Menyapa lebih dulu dan menanyakan apa yang bisa dibantu','Memintanya langsung menemui mekanik di area servis','Memberikan nomor antrean tanpa bertanya apa-apa'],a:1},
 {lv:1,tp:'Peran CS',q:'Mekanik melaporkan “bearing roda aus”. Pelanggan tidak paham istilah itu. Bagaimana sebaiknya Customer Service menyampaikannya?',
  o:['Mengulang istilah yang sama supaya terdengar profesional','Meminta pelanggan bertanya sendiri ke mekanik','Menjelaskan bahwa ada komponen roda yang aus dan perlu diganti','Tidak perlu dijelaskan karena yang penting mobilnya beres'],a:2},
 {lv:1,tp:'Service quality',q:'Kapan pelanggan biasanya merasa puas dengan pelayanan bengkel?',
  o:['Saat pelayanan yang diterima sesuai dengan yang ia harapkan','Saat biayanya paling murah meskipun hasilnya kurang','Saat mobil cepat selesai walau masalahnya belum beres','Saat ia tidak perlu berbicara dengan petugas sama sekali'],a:0},
 {lv:2,tp:'Karakteristik layanan',q:'Servis tidak bisa dicoba sebelum dibayar, jadi pelanggan menilai dari kebersihan ruang tunggu dan cara petugas menjelaskan. Ciri layanan apa ini?',
  o:['Intangibility (tidak berwujud)','Inseparability (tak terpisahkan)','Variability (bervariasi)','Perishability (tidak tahan lama)'],a:0},
 {lv:2,tp:'Karakteristik layanan',q:'Slot servis jam 10.00 hari ini kosong karena tidak ada yang booking. Slot itu tidak bisa disimpan untuk dijual besok. Ciri layanan apa ini?',
  o:['Intangibility (tidak berwujud)','Variability (bervariasi)','Inseparability (tak terpisahkan)','Perishability (tidak tahan lama)'],a:3},
 {lv:2,tp:'Dimensi kualitas',q:'Mekanik menyelesaikan perbaikan tepat sesuai janji dan tanpa kesalahan. Dimensi kualitas layanan mana yang paling terlihat?',
  o:['Tangibles (bukti fisik)','Reliability (keandalan)','Empathy (empati)','Assurance (jaminan)'],a:1},
 {lv:2,tp:'Menerima keluhan',q:'Pelanggan datang sambil mengeluh dengan nada tinggi. Setelah menyambutnya, apa langkah berikutnya yang paling tepat?',
  o:['Menjelaskan bahwa bengkel tidak bersalah','Mendengarkan sampai selesai tanpa menyela atau membela diri','Langsung menulis Perintah Kerja Bengkel (PKB)','Menawarkan diskon supaya ia cepat tenang'],a:1},
 {lv:3,tp:'Alur keluhan',q:'Kapan Perintah Kerja Bengkel (PKB) sebaiknya ditulis?',
  o:['Begitu pelanggan datang, sebelum keluhannya didengar','Setelah mobil selesai diperbaiki','Setelah diagnosis dijelaskan dan disetujui pelanggan','Saat pelanggan membayar di kasir'],a:2},
 {lv:3,tp:'Pelanggan terburu-buru',q:'Pak Dani berkata, “Saya harus pergi jam satu. Mobil saya bisa selesai, kan?” Respons mana yang paling tepat?',
  o:['“Mohon maaf, Pak, semua pelanggan antre sesuai nomor. Silakan tunggu panggilan.”','“Tenang saja, Pak, mobil Bapak pasti beres sebelum jam satu, saya jamin.”','“Saya kurang tahu berapa lama, Pak. Nanti Bapak tanyakan langsung ke mekaniknya, ya.”','“Pengecekannya sekitar 45 menit, selesai sebelum 12.30. Kalau ada temuan, saya kabari dulu.”'],a:3},
 {lv:3,tp:'Good response',q:'Tagihan Bu Leia naik dua kali lipat karena kampas rem diganti tanpa dikabari. Ia marah. Respons mana yang paling tepat?',
  o:['“Penggantian itu sudah sesuai prosedur keselamatan kami, Bu, jadi biayanya tetap berlaku.”','“Maaf, Bu, harusnya kami kabari dulu. Saya jelaskan rinciannya, lalu kita bicarakan bersama.”','“Kampasnya memang sudah tipis, Bu. Kalau tidak diganti malah berbahaya, jadi wajar ada tambahan.”','“Mohon maaf, Bu, soal tagihan bukan wewenang saya. Silakan sampaikan ke kasir, ya.”'],a:1}
];
const $=(s,r)=>(r||document).querySelector(s);
const ARR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
const OK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
const NO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
let dlg, ans=[], qi=0, onDone=null, view='intro', byUs=false;

function load(){ try{ const d=JSON.parse(localStorage.getItem(PRE_KEY)||'null'); return d&&Array.isArray(d.ans)?d:null; }catch(e){ return null; } }
function score(a){ return QS.reduce((n,q,i)=>n+(a[i]===q.a?1:0),0); }

function build(){
  dlg=document.createElement('dialog'); dlg.className='pre'; dlg.id='pre'; dlg.setAttribute('aria-labelledby','preT');
  dlg.innerHTML='<header class="pr-top"><span class="pr-home" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-5h-6v5H4z"/></svg></span><p class="pr-crumb"><b>Pre-Test</b><span>Sebelum belajar</span></p><div class="pr-prog" aria-hidden="true"><i></i></div><span class="pr-cnt"></span></header><div class="pr-stage"><div class="pr-card"></div></div>';
  document.body.appendChild(dlg);
  dlg.addEventListener('cancel',e=>e.preventDefault()); // pretest wajib diselesaikan
  dlg.addEventListener('close',()=>{ if(!byUs) setTimeout(()=>{ if(!dlg.open) dlg.showModal(); },0); byUs=false; }); // bila browser tetap menutup lewat Esc, buka lagi di tempat yang sama
  dlg.addEventListener('keydown',e=>{ e.stopPropagation(); if(e.key==='Escape'){ e.preventDefault(); return; } // jangan sampai panah memindahkan slide di belakang; Esc tidak menutup pretest
    if(view!=='q') return; const k=e.key.toLowerCase(), m={'1':0,'2':1,'3':2,'4':3,a:0,b:1,c:2,d:3}[k];
    if(m!=null&&!e.target.closest('button.pr-nav')){ pick(m); e.preventDefault(); }
    else if(e.key==='Enter'&&ans[qi]!=null&&!e.target.closest('button')){ next(); e.preventDefault(); } });
}
function top(p,t){ $('.pr-prog i',dlg).style.width=(t?p/t*100:0)+'%'; $('.pr-cnt',dlg).textContent=t?p+' / '+t:''; }
function card(cls,html){ const c=$('.pr-card',dlg); c.className='pr-card '+cls; c.innerHTML=html; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); }

function intro(){ view='intro'; top(0,0);
  card('is-intro','<div class="pr-copy"><span class="pr-badge">Pre-Test</span><h2 id="preT">Cek titik awalmu</h2><p class="pr-lead">Jawab 10 soal singkat sesuai yang kamu tahu sekarang. Ini bukan ujian. Hasilnya untuk melihat seberapa jauh kamu berkembang nanti.</p>'
   +'<button class="pr-btn shine" type="button" data-go><span>Mulai Pre-Test</span><i>'+ARR+'</i></button></div><div class="pr-hero" aria-hidden="true"><img src="images/zoe.webp" alt=""></div>');
  $('[data-go]',dlg).addEventListener('click',()=>{ snd('click'); show(0); }); setTimeout(()=>$('[data-go]',dlg).focus(),30); }

function show(i){ view='q'; qi=i; const q=QS[i]; top(i+1,QS.length);
  card('is-q','<p class="pr-no">Soal '+(i+1)+' <span>dari '+QS.length+'</span></p>'
   +'<h2 class="pr-q" id="preT">'+q.q+'</h2><div class="pr-opts" role="radiogroup" aria-labelledby="preT">'
   +q.o.map((t,j)=>'<button type="button" class="pr-opt'+(ans[i]===j?' on':'')+'" role="radio" aria-checked="'+(ans[i]===j)+'" data-j="'+j+'" style="--i:'+j+'"><b>'+'ABCD'[j]+'</b><span>'+t+'</span><em class="pr-ck">'+OK+'</em></button>').join('')+'</div>'
   +'<div class="pr-foot"><button type="button" class="pr-nav ghost" data-prev'+(i===0?' disabled':'')+'>'+BACK+'<span>Sebelumnya</span></button><ol class="pr-dots" aria-hidden="true">'+QS.map((x,k)=>'<li class="'+(k===i?'cur':ans[k]!=null?'ans':'')+'"></li>').join('')+'</ol><button type="button" class="pr-nav pr-btn" data-next'+(ans[i]==null?' disabled':'')+'><span>'+(i===QS.length-1?'Lihat Hasil':'Berikutnya')+'</span><i>'+ARR+'</i></button></div>');
  dlg.querySelectorAll('.pr-opt').forEach(b=>b.addEventListener('click',()=>pick(+b.dataset.j)));
  $('[data-prev]',dlg).addEventListener('click',()=>{ snd('click'); show(qi-1); });
  $('[data-next]',dlg).addEventListener('click',next);
  setTimeout(()=>{ const f=$('.pr-opt.on',dlg)||$('.pr-opt',dlg); f.focus({preventScroll:true}); },30); }
function pick(j){ ans[qi]=j; snd('click'); dlg.querySelectorAll('.pr-opt').forEach(b=>{ const on=+b.dataset.j===j; b.classList.toggle('on',on); b.setAttribute('aria-checked',on); if(on){ b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if(document.activeElement&&document.activeElement.classList.contains('pr-opt')) b.focus(); } });
  const n=$('[data-next]',dlg); if(n.disabled){ n.disabled=false; n.classList.remove('ready'); void n.offsetWidth; n.classList.add('ready'); }
  const d=dlg.querySelectorAll('.pr-dots li')[qi]; if(d) d.classList.add('ans'); }
function next(){ if(ans[qi]==null) return; snd('click'); if(qi<QS.length-1) show(qi+1); else finish(); }

function finish(){ const s=score(ans); try{ localStorage.setItem(PRE_KEY,JSON.stringify({v:1,ans:ans.slice(),skor:s,maks:QS.length,t:Date.now()})); }catch(e){} if(window.DCC_TRACK){ DCC_TRACK('pretest','Menyelesaikan tes awal',{skor:s,maks:QS.length}); DCC_TRACK.pretest(s,QS.length); } result(s); }
function result(s,rev){ view='res'; top(QS.length,QS.length);
  const msg=s>=8?'Dasarmu sudah kuat. Materi nanti akan mempertajam caramu merespons pelanggan sulit.':s>=5?'Awal yang bagus. Beberapa hal masih baru, dan itu yang akan kita pelajari bersama.':'Tidak apa-apa, justru ini titik awal yang jujur. Semua soal ini akan dibahas di materi.';
  card('is-res','<div class="pr-res"><span class="pr-badge">Hasil Pre-Test</span><h2 id="preT">Skormu <em>'+s+'</em><small>/ '+QS.length+'</small></h2><div class="pr-meter" aria-hidden="true"><i style="width:'+(s/QS.length*100)+'%"></i></div><p class="pr-lead">'+msg+'</p>'
   +(rev?'<div class="pr-acts"><button class="pr-btn" type="button" data-back><span>Selesai</span><i>'+OK+'</i></button><button class="pr-nav ghost" type="button" data-again><span>Ulangi Pre-Test</span></button></div></div>'
        :'<button class="pr-btn shine" type="button" data-start><span>Mulai Belajar</span><i>'+ARR+'</i></button></div>')
   +'<ol class="pr-rev" aria-label="Rincian jawaban">'+QS.map((q,i)=>{ const ok=ans[i]===q.a; return '<li class="'+(ok?'ok':'no')+'" style="--i:'+i+'"><b>'+(ok?OK:NO)+'</b><div><strong>Soal '+(i+1)+'</strong>'+(ok?'<span>Benar</span>':'<span>Jawaban tepat: '+q.o[q.a].replace(/[“”]/g,'')+'</span>')+'</div></li>'; }).join('')+'</ol>');
  if(rev){ $('[data-back]',dlg).addEventListener('click',()=>{ snd('click'); fadeOut(); }); $('[data-again]',dlg).addEventListener('click',()=>{ snd('click'); ans=[]; show(0); }); setTimeout(()=>$('[data-back]',dlg).focus(),30); return; }
  snd(s>=5?'good':'click');
  $('[data-start]',dlg).addEventListener('click',()=>{ snd('click'); close(); });
  setTimeout(()=>$('[data-start]',dlg).focus(),30); }
function fadeOut(){ onDone=null; const hide=()=>{ dlg.classList.remove('closing'); byUs=true; dlg.close(); };
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ hide(); return; } dlg.classList.add('closing'); setTimeout(hide,220); }

function close(){ const f=onDone; onDone=null; const hide=()=>{ dlg.classList.remove('closing'); byUs=true; dlg.close(); };
  if(f&&f.length){ f(hide,dlg); return; } // pemanggil mengatur transisinya sendiri (tirai atas-bawah)
  if(f) f(); // pindah halaman dulu di balik pretest, baru pretest memudar
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ hide(); return; } dlg.classList.add('closing'); setTimeout(hide,220); }
let sfxRef=null; function snd(k){ try{ sfxRef&&sfxRef[k]&&sfxRef[k](); }catch(e){} }

window.Pretest={
  done(){ return !!load(); },
  summary(){ const d=load(); return d?('Pretest: '+d.skor+'/'+d.maks):''; },
  open(cb,sfx){ if(!dlg) build(); if(dlg.open) return; sfxRef=sfx||null; onDone=cb||null; ans=[]; qi=0; dlg.classList.remove('closing'); if(!dlg.open) dlg.showModal(); intro(); },
  review(cb,sfx){ const d=load(); if(!d) return this.open(cb,sfx); if(!dlg) build(); if(dlg.open) return; sfxRef=sfx||null; onDone=cb||null; ans=d.ans.slice(); qi=0; dlg.classList.remove('closing'); dlg.showModal(); result(score(ans),true); },
  reset(){ try{ localStorage.removeItem(PRE_KEY); }catch(e){} }
};
})();
