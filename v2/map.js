/* Tahap 3 · Hari kerja di peta bengkel (layar 'map').
   Zoe berjalan bebas di bengkel (top-down), jam kerja 08.00-17.00 berjalan, pelanggan muncul sesuai jam.
   Semua pilihan dinilai 0-2 dan disimpan di st.map.list (dipakai halaman hasil dan kiriman ke pengajar).
   Didaftarkan dengan membungkus window.V2X dari games.js. */
(function(){
const prevX=window.V2X;
window.V2X=function(A){ const base=prevX?prevX(A):{}; const {$,$$,esc}=A;

/* ---------------- dunia ---------------- */
const WW=1800, WH=1160;
const floors=[
 {x:0,y:880,w:WW,h:WH-880,k:'asphalt'},{x:0,y:0,w:WW,h:40,k:'grass'},
 {x:40,y:360,w:860,h:540,k:'tile'},{x:40,y:40,w:420,h:320,k:'wood'},{x:460,y:40,w:440,h:320,k:'carpet'},{x:900,y:40,w:860,h:860,k:'concrete'}];
const walls=[]; const wall=(x,y,w,h)=>walls.push({x,y,w,h});
wall(40,40,1720,16); wall(40,40,16,860); wall(1744,40,16,860);
wall(40,884,400,16); wall(560,884,560,16); wall(1480,884,280,16);
wall(40,360,180,16); wall(290,360,340,16); wall(720,360,180,16);
wall(460,40,16,320); wall(900,40,16,520); wall(900,700,16,184);
const objs=[]; const ob=(x,y,w,h,k,o)=>{ const it=Object.assign({x,y,w,h,k,solid:true},o||{}); objs.push(it); return it; };
ob(400,560,300,46,'counter'); ob(400,606,46,90,'counter');
[90,150,210,270].forEach(x=>{ ob(x,450,48,44,'chair'); ob(x,600,48,44,'chair'); });
ob(80,770,240,60,'sofa'); const oWater=ob(330,400,40,40,'water'); ob(64,378,30,30,'plant'); ob(850,378,30,30,'plant'); ob(64,840,30,30,'plant');
const oTable=ob(140,520,180,40,'table'); const oBoard=ob(860,600,26,90,'board'); const oTv=ob(460,372,120,20,'tv');
ob(150,150,180,70,'desk'); ob(70,64,140,30,'shelf'); ob(340,64,100,30,'shelf'); ob(80,250,40,40,'plant'); ob(360,250,80,60,'sofa2');
ob(560,130,200,62,'desk2'); ob(800,64,80,40,'cabinet'); ob(800,120,80,40,'cabinet'); ob(490,64,40,40,'plant');
ob(960,120,190,300,'lift',{solid:false}); ob(1230,120,190,300,'lift',{solid:false}); ob(1500,120,190,300,'lift',{solid:false});
ob(995,170,120,200,'carV',{c:'#2F6FD6'}); ob(1265,170,120,200,'carV',{c:'#E9E9EE'}); const oLeiaCar=ob(1535,170,120,200,'carV',{c:'#F27A21',hide:1});
ob(960,800,320,40,'tools'); ob(1320,800,90,50,'tires'); ob(1700,500,30,200,'rack');
ob(80,960,180,90,'carH',{c:'#C8283F'}); ob(300,960,180,90,'carH',{c:'#F4F4F7'}); ob(1560,960,180,90,'carH',{c:'#1E1E28'}); ob(640,1070,140,30,'sign',{solid:false});
const PHONE={x:660,y:150};
const SPOTS=[{id:'cup',x:230,y:540,o:oTable,t:'Gelas plastik bekas berserakan di meja tamu.',fix:'Kamu membuang gelas bekas dan mengelap meja. Ruang tunggu yang bersih termasuk bukti fisik yang pertama dilihat pelanggan.'},
 {id:'gal',x:350,y:420,o:oWater,t:'Galon air minum kosong.',fix:'Kamu mengganti galon. Hal kecil seperti air minum membuat pelanggan merasa diperhatikan saat menunggu.'},
 {id:'tv',x:520,y:382,o:oTv,t:'Televisi menyala terlalu keras.',fix:'Kamu mengecilkan volume TV. Ruang tunggu yang nyaman membuat waktu menunggu terasa lebih singkat.'},
 {id:'promo',x:873,y:645,o:oBoard,t:'Papan promo masih menampilkan promo bulan lalu.',fix:'Kamu mencopot promo kedaluwarsa. Informasi yang salah bisa memicu keluhan soal harga.'}];

/* ---------------- karakter ---------------- */
const CH={
 bima:{n:'Pak Bima',r:'Kepala bengkel',x:240,y:282,c:{body:'#0A2A5A',hair:'#9AA3AF',skin:'#E8B98F'},col:'#C8283F',ini:'PB'},
 sari:{n:'Mbak Sari',r:'Cemas & awam',x:230,y:712,c:{body:'#0D8BA8',hair:'#20140E',skin:'#F3C9A6',long:1},col:'#0D8BA8',ini:'MS'},
 darto:{n:'Pak Darto',r:'Terburu-buru',x:720,y:730,c:{body:'#2F6FD6',hair:'#2A2A2A',skin:'#C99168',stache:1},col:'#2F6FD6',ini:'PD'},
 rian:{n:'Rian',r:'Mekanik',x:1190,y:460,c:{body:'#3C7FD0',hair:'#1E1E1E',skin:'#E2AE84',cap:1},col:'#3C7FD0',img:'../images/rian.webp'},
 hendra:{n:'Koh Hendra',r:'Perfeksionis',x:760,y:790,c:{body:'#6D4BD8',hair:'#151515',skin:'#F0D2B4',glasses:1},col:'#6D4BD8',ini:'KH'},
 leia:{n:'Bu Leia',r:'Pemarah, kunjungan ke-2',x:520,y:700,c:{body:'#F27A21',hair:'#3A2414',skin:'#F1C6A2',long:1},col:'#F27A21',img:'../images/leia.webp'}
};
const ZOE={n:'Zoe',r:'Kamu',col:'#E0332D',img:'../images/zoe.webp'};

/* ---------------- isi misi ---------------- */
const PERSONA=[
 {ic:'⏱️',n:'Terburu-buru',w:'Pak Darto',c:'#2F6FD6',d:'Butuh jawaban singkat dan pasti: jam berapa, berapa lama. Hindari basa-basi dan kata "sebentar lagi".'},
 {ic:'😟',n:'Cemas & awam',w:'Mbak Sari',c:'#0D8BA8',d:'Tenangkan dulu, pakai bahasa sederhana dan perumpamaan. Jelaskan biaya sebelum dikerjakan.'},
 {ic:'🔍',n:'Perfeksionis',w:'Koh Hendra',c:'#6D4BD8',d:'Suka detail dan bukti. Tunjukkan part lama, catatan kerja, dan spesifikasi. Jujur bila ada yang berubah.'},
 {ic:'😠',n:'Pemarah',w:'Bu Leia',c:'#F27A21',d:'Dengar sampai selesai, akui kesalahan, lalu tawarkan solusi. Jangan menyuruhnya tenang.'}];
const QUEUE=[{id:'sari',n:'Mbak Sari',d:'Walk-in · rem bunyi dan pedal terasa dalam',k:'safe'},{id:'darto',n:'Pak Darto',d:'Janji pukul 08.00 · servis berkala mobil travel',k:'appt'},{id:'yanto',n:'Pak Yanto',d:'Walk-in · ganti oli, tidak buru-buru',k:'walk'}];
const EST=[{t:'Ganti kampas rem depan',v:'Rp450.000'},{t:'Ganti cakram rem belakang',v:'Rp1.200.000',bad:'Rian bilang cakram masih bagus. Pekerjaan ini tidak perlu.'},{t:'Jasa servis rem',v:'Rp100.000'},{t:'Total',v:'Rp1.500.000',bad:'Total salah hitung (450 + 1.200 + 100 = 1.750).'},{t:'Persetujuan pelanggan',v:'—',bad:'Belum ada persetujuan pelanggan. Jangan dikerjakan sebelum disetujui.'}];

/* ---------------- renderer layar ---------------- */
function map(s){ const i=A.st.i;
  const M=A.st.map||(A.st.map={min:480,rep:60,f:{brief:0,persona:0,antre:0,sari:0,darto:'off',dartoP:100,tel:'off',telLeft:0,hendra:0,rapi:[],leia:0,end:0},list:[],pos:{x:520,y:820}});
  const f=M.f;
  if(f.end){ return review(true); }
  const hold=A.deskOn(i); hold.classList.add('mp-dk');
  hold.innerHTML='<canvas class="mp-cv"></canvas>'
   +'<div class="mp-top"><div class="mp-card mp-clock"><b id="mpclk"></b><span>Senin<br>Hari kerja</span></div><div class="mp-card mp-rep"><small>Reputasi bengkel <b id="mprv"></b></small><div class="mp-bar"><i id="mprb"></i></div></div>'
   +'<button class="mp-card mp-jump" id="mpjump" type="button" hidden></button></div>'
   +'<div class="mp-card mp-quest"><h4>📋 Misi hari ini<span id="mphelp"></span></h4><div id="mpql"></div></div>'
   +'<div class="mp-card mp-mini"><canvas id="mpmc" width="200" height="128"></canvas><span>PETA BENGKEL</span></div>'
   +'<div class="mp-card mp-obj" id="mpobj"><i>🎯</i><span id="mpobjt"></span></div>'
   +'<div class="mp-card mp-prompt" id="mppr"><kbd>E</kbd><span id="mpptx"></span></div>'
   +'<div class="mp-card mp-keys"><kbd>W A S D</kbd>/panah jalan · <kbd>E</kbd> bicara · <kbd>1</kbd>–<kbd>3</kbd> pilih</div>'
   +'<div class="mp-card mp-dlg" id="mpdlg"><div class="pf" id="mppf"></div><div class="bd"><span class="nm" id="mpnm"></span><p class="tx" id="mptx"></p><div id="mpex"></div></div></div>'
   +'<div class="mp-ov" id="mpov" hidden><div class="mp-box" id="mpbox"></div></div>'
   +'<div class="mp-toast" id="mptoast"></div>';
  const cv=$('.mp-cv',hold), ctx=cv.getContext('2d'), mc=$('#mpmc',hold), mx=mc.getContext('2d');
  const P={x:M.pos.x,y:M.pos.y,dir:'up',mv:false,t:0,c:{body:'#E0332D',hair:'#3B2418',skin:'#F6CDA8'}};
  let VW=0,VH=0,DPR=1, pause=false, acc=0, last=performance.now(), raf=0;
  const keys={};
  const live=()=>A.st.i===i&&hold.isConnected&&!hold.hidden;
  const fit=()=>{ const r=hold.getBoundingClientRect(); DPR=Math.min(2,devicePixelRatio||1); VW=r.width; VH=r.height; cv.width=VW*DPR; cv.height=VH*DPR; };
  fit(); const ro=new ResizeObserver(fit); ro.observe(hold);
  const save=()=>{ M.pos={x:Math.round(P.x),y:Math.round(P.y)}; A.save(); };
  const hhmm=m=>String(Math.floor(m/60)).padStart(2,'0')+'.'+String(m%60).padStart(2,'0');
  const toast=(t,c)=>{ const el=$('#mptoast',hold); el.textContent=t; el.className='mp-toast on '+(c||''); clearTimeout(el._t); el._t=setTimeout(()=>el.className='mp-toast',2400); };
  const AU=n=>{ if(window.DCC_AUDIO) DCC_AUDIO.play(n); };
  const setRep=(d,quiet)=>{ if(!quiet) AU(d>0?'coin':d<0?'bad':''); M.rep=Math.max(0,Math.min(100,M.rep+d)); $('#mprv',hold).textContent=M.rep; $('#mprb',hold).style.width=M.rep+'%'; if(!quiet){ if(d>0) toast('Reputasi +'+d,'g'); else if(d<0) toast('Reputasi '+d,'r'); } };
  const score=(k,lb,sc)=>{ M.list=M.list.filter(x=>x.k!==k); M.list.push({k,lb,sc}); setRep(sc===2?8:sc===1?2:-6); save(); };
  setRep(0,true);

  /* --- siapa ada di peta --- */
  const vis=id=>id==='bima'||id==='rian'||(id==='sari'&&f.antre&&f.sari<4)||(id==='sari'&&f.sari>=4&&M.min<720)||(id==='darto'&&(f.darto==='wait'||(f.darto==='ok'&&M.min<620)))||(id==='hendra'&&f.hendra>0&&M.min<900)||(id==='leia'&&f.leia>0);
  /* --- tugas utama yang sedang berjalan --- */
  function now(){ if(!f.brief) return 'brief'; if(!f.persona) return 'persona'; if(!f.antre) return 'antre';
    if(f.sari<4) return ['sari1','rian','est','sari2'][f.sari]; if(M.min<660&&!f.hendra) return null; if(f.hendra<3) return 'hendra';
    if(f.rapi.length<4){ return M.min>=810?'rapi':null; } if(f.leia===0) return M.min>=960?'leia':null; if(f.leia===1) return 'leia'; if(f.leia===2) return 'esk'; if(f.leia===3) return 'leia4'; return null; }
  const nextAt=()=>{ if(!f.antre||f.sari<4) return null; if(!f.hendra&&M.min<660) return 660; if(f.hendra>=3&&f.rapi.length<4&&M.min<810) return 810; if(f.rapi.length>=4&&!f.leia&&M.min<960) return 960; return null; };
  const marker=id=>{ const q=now(); if(id==='bima') return q==='brief'||q==='persona'||q==='esk'; if(id==='sari') return q==='sari1'||q==='sari2'; if(id==='rian') return q==='rian';
    if(id==='darto') return f.darto==='wait'; if(id==='hendra') return q==='hendra'; if(id==='leia') return q==='leia'||q==='leia4'; if(id==='counter') return q==='antre'||q==='est'; return false; };

  /* --- daftar misi --- */
  /* tujuan sekarang: teks banner + titik yang ditunjuk panah */
  function goal(){ const q=now(), C=id=>({x:CH[id].x,y:CH[id].y});
    const G={brief:['Temui Pak Bima di kantor (kiri atas)',C('bima')],persona:['Buka kartu persona dari Pak Bima',C('bima')],antre:['Atur antrean di meja layanan',{x:550,y:620}],
      sari1:['Dengarkan keluhan Mbak Sari di ruang tunggu',C('sari')],rian:['Tanya hasil pemeriksaan ke Rian di area servis',C('rian')],est:['Periksa estimasi di meja layanan',{x:550,y:620}],
      sari2:['Jelaskan hasil dan biaya ke Mbak Sari',C('sari')],hendra:['Layani Koh Hendra di lobi',C('hendra')],esk:['Minta persetujuan Pak Bima di kantor',C('bima')],leia:['Hadapi Bu Leia di meja layanan',C('leia')],leia4:['Kembali ke Bu Leia',C('leia')]};
    if(f.tel==='ring') return ['Angkat telepon di ruang admin!',{x:PHONE.x+40,y:PHONE.y+60}];
    if(f.darto==='wait'&&q!=='brief'&&(q===null||f.dartoP<45)) return ['Kabari Pak Darto di lobi (kesabarannya menipis)',C('darto')];
    if(q==='rapi'){ const sp=SPOTS.filter(x=>!f.rapi.includes(x.id)).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0]; return ['Rapikan ruang tunggu: '+(4-f.rapi.length)+' masalah lagi',sp?{x:sp.x,y:sp.y}:null]; }
    if(G[q]) return G[q];
    const n=nextAt(); return [n?'Tidak ada tugas. Tekan ⏩ untuk lanjut ke '+hhmm(n):'Selesaikan tugas yang tersisa',null]; }
  function quest(){ const q=now(), L=[];
    const it=(ok,cur,t,sub,side,extra)=>'<div class="qi'+(side?' side':'')+(ok?' done':cur?' now':'')+'"><i>'+(ok?'✓':side?'!':'•')+'</i><span>'+t+(sub?'<small>'+sub+'</small>':'')+(extra||'')+'</span></div>';
    L.push(it(f.brief&&f.persona,q==='brief'||q==='persona','08.00 · Briefing Pak Bima','Kenali empat persona pelanggan'));
    if(f.persona) L.push(it(f.antre,q==='antre','08.15 · Atur antrean pagi','Di meja layanan'));
    if(f.antre) L.push(it(f.sari>=4,['sari1','rian','est','sari2'].includes(q),'Layani Mbak Sari',['Dengarkan keluhan remnya','Tanya hasil pemeriksaan ke Rian','Cek estimasi di meja layanan','Jelaskan biaya, minta persetujuan','Selesai'][f.sari]));
    if(f.darto!=='off') L.push(it(f.darto!=='wait',false,'Kabari Pak Darto',f.darto==='gone'?'Pergi karena menunggu tanpa kabar':f.darto==='ok'?'Sudah dikabari':'Kesabaran',1,f.darto==='wait'?'<div class="pt"><i id="mpdp" style="width:'+f.dartoP+'%"></i></div>':''));
    if(f.tel!=='off') L.push(it(f.tel==='done'||f.tel==='miss',false,'Angkat telepon di ruang admin',f.tel==='miss'?'Tak terjawab':f.tel==='done'?'Terjawab':'Berdering, sisa '+f.telLeft+' menit',1));
    if(f.hendra) L.push(it(f.hendra>=3,q==='hendra','11.00 · Layani Koh Hendra','Pelanggan perfeksionis'));
    if(M.min>=810||f.rapi.length) L.push(it(f.rapi.length>=4,q==='rapi','13.30 · Rapikan ruang tunggu','Temukan '+(4-f.rapi.length)+' masalah lagi'));
    if(f.leia) L.push(it(f.leia>=4,['leia','esk','leia4'].includes(q),'16.00 · Hadapi Bu Leia',f.leia===2?'Minta persetujuan Pak Bima':f.leia===3?'Kembali ke Bu Leia':'Kasus puncak'));
    $('#mpql',hold).innerHTML=L.join('');
    $('#mpobjt',hold).textContent=goal()[0];
    const n=nextAt(), j=$('#mpjump',hold); if(n&&!q){ j.hidden=false; j.innerHTML='⏩ Lanjut ke '+hhmm(n); } else j.hidden=true; }
  $('#mpjump',hold).addEventListener('click',()=>{ const n=nextAt(); if(!n) return; const d=n-M.min;
    if(f.darto==='wait'){ f.dartoP=Math.max(0,f.dartoP-d*1.2); }
    if(f.tel==='ring'){ f.tel='miss'; score('tel','Menerima telepon booking',0); toast('Telepon tak terjawab','r'); }
    M.min=n; for(let k=0;k<1;k++) tick(true); quest(); save(); });

  /* --- tabrakan & dekat siapa --- */
  const PR=14;
  function hit(x,y){ const r={x:x-PR,y:y-8,w:PR*2,h:16}; if(x<0||y<0||x>WW||y>WH) return true;
    for(const w of walls) if(r.x<w.x+w.w&&r.x+r.w>w.x&&r.y<w.y+w.h&&r.y+r.h>w.y) return true;
    for(const o of objs) if(o.solid&&!o.hide&&r.x<o.x+o.w&&r.x+r.w>o.x&&r.y<o.y+o.h&&r.y+r.h>o.y) return true;
    for(const id in CH){ if(!vis(id)) continue; const n=CH[id]; if(Math.hypot(n.x-x,n.y-y)<26) return true; } return false; }
  function near(){ let best=null, bd=76;
    for(const id in CH){ if(!vis(id)) continue; const n=CH[id], d=Math.hypot(n.x-P.x,n.y-P.y); if(d<bd){ bd=d; best={id,t:'Bicara dengan '+n.n}; } }
    const dc=Math.hypot(550-P.x,640-P.y); if(marker('counter')&&dc<110&&(!best||dc<bd||dc<70)){ best={id:'counter',t:now()==='antre'?'Buka daftar antrean':'Periksa estimasi Mbak Sari'}; bd=dc; }
    if(f.tel==='ring'){ const dp=Math.hypot(PHONE.x-P.x,PHONE.y+60-P.y); if(dp<bd){ best={id:'phone',t:'Angkat telepon'}; bd=dp; } }
    if(now()==='rapi') SPOTS.forEach(sp=>{ if(f.rapi.includes(sp.id)) return; const d=Math.hypot(sp.x-P.x,sp.y-P.y); if(d<Math.max(bd,90)){ best={id:'spot',sp,t:'Periksa: '+sp.t}; bd=d; } });
    return best; }

  /* --- dialog --- */
  const D={open:false,next:null,pick:()=>{}};
  function face(w){ const pf=$('#mppf',hold), n=w==='zoe'?ZOE:CH[w]; pf.style.background='linear-gradient(160deg,'+n.col+',#0A2A5A)'; pf.innerHTML=n.img?'<img src="'+n.img+'" alt="">':n.ini; }
  let typT=0; const type=(el,t)=>{ clearInterval(typT); el.textContent=''; let k=0; typT=setInterval(()=>{ el.textContent=t.slice(0,++k); if(k>=t.length) clearInterval(typT); },13); };
  function say(w,text,o){ o=o||{}; AU('pop'); D.open=true; pause=true; const dl=$('#mpdlg',hold); dl.classList.add('on'); face(w);
    const n=w==='zoe'?ZOE:CH[w]; const nm=$('#mpnm',hold); nm.style.background=n.col; nm.innerHTML=n.n+' <em>· '+n.r+'</em>'+(o.mood!=null?' <em class="md">'+o.mood+'</em>':'');
    type($('#mptx',hold),text); const ex=$('#mpex',hold); ex.innerHTML=''; D.next=null; D.pick=()=>{};
    if(o.ch){ const box=document.createElement('div'); box.className='ops';
      o.ch.forEach((c,j)=>{ const b=document.createElement('button'); b.type='button'; b.className='op'; b.innerHTML='<b>'+(j+1)+'</b><span>'+esc(c.t)+'</span>'; b.onclick=()=>D.pick(j); box.appendChild(b); });
      ex.appendChild(box);
      D.pick=j=>{ const c=o.ch[j]; if(!c||box.dataset.done) return; box.dataset.done=1; [...box.children].forEach((b,k)=>{ b.disabled=true; if(k===j) b.classList.add(c.sc===2?'g':c.sc===1?'m':'r'); });
        if(o.k) score(o.k,o.lb,c.sc);
        const fb=document.createElement('div'); fb.className='fb s'+c.sc; fb.innerHTML='<b>'+(c.sc===2?'Sangat tepat (+2).':c.sc===1?'Cukup (+1).':'Kurang tepat (0).')+'</b> '+esc(c.fb); ex.appendChild(fb);
        if(c.r) setTimeout(()=>{ if(D.open) type($('#mptx',hold),c.r); },250);
        btn(ex,()=>o.after&&o.after(c)); }; }
    else btn(ex,o.after||close,o.btn); }
  function btn(ex,fn,label){ const b=document.createElement('button'); b.type='button'; b.className='nx'; b.innerHTML=(label||'Lanjut')+' <kbd>E</kbd>'; ex.appendChild(b); D.next=()=>{ D.next=null; fn(); }; b.onclick=()=>D.next&&D.next(); }
  function close(){ D.open=false; pause=false; $('#mpdlg',hold).classList.remove('on'); quest(); save(); }
  function overlay(html){ AU('whoosh'); pause=true; const ov=$('#mpov',hold); ov.hidden=false; const bx=$('#mpbox',hold); delete bx.dataset.done; bx.innerHTML=html; bx.scrollTop=0; return bx; }
  function closeOv(){ $('#mpov',hold).hidden=true; pause=false; quest(); save(); }

  /* --- interaksi --- */
  function interact(){ const t=near(); if(!t) return;
    if(t.id==='counter') return now()==='antre'?queueGame():estGame();
    if(t.id==='phone') return talkPhone(); if(t.id==='spot') return fixSpot(t.sp);
    ({bima:talkBima,sari:talkSari,darto:talkDarto,rian:talkRian,hendra:talkHendra,leia:talkLeia})[t.id](); }

  function talkBima(){ const q=now();
    if(q==='brief') return say('bima','Selamat pagi, Zoe. Hari ini Senin, bengkel pasti ramai. Sebelum buka, kenali dulu empat tipe pelanggan yang sering kita temui.',{btn:'Lihat kartu persona',after:()=>{ f.brief=1; close(); personaCards(); }});
    if(q==='persona') return personaCards();
    if(q==='esk') return say('bima','Ada apa, Zoe? Ceritakan singkat.',{k:'esk',lb:'Eskalasi ke atasan',ch:[
      {t:'"Pak, Bu Leia marah. Tolong Bapak saja yang bicara."',sc:0,fb:'Menyerahkan tanpa informasi membuat atasan dan pelanggan harus mengulang cerita dari awal.'},
      {t:'"Pak, Bu Leia kunjungan kedua untuk dengung roda belakang. Janji 15.00 meleset, penyebabnya bearing aus yang terlewat. Ia memilih express sekitar 21.00. Saya minta persetujuan part express dan kendaraan pengganti bila meleset."',sc:2,fb:'Lengkap: siapa, masalahnya, apa yang sudah dilakukan, dan apa yang diminta dari atasan.'},
      {t:'"Pak, boleh pakai part express untuk Bu Leia?"',sc:1,fb:'Permintaannya jelas, tetapi atasan belum tahu konteks keluhan dan janji yang meleset.'}],
      after:c=>{ say('bima',c.sc===2?'Jelas. Saya setujui express dan siapkan kendaraan pengganti. Sampaikan ke Bu Leia.':'Hmm, baik, saya setujui. Lain kali ceritakan konteksnya juga, ya.',{after:()=>{ f.leia=3; close(); toast('Kembali ke Bu Leia di meja layanan'); }}); }});
    say('bima',f.leia>=4?'Kerja bagus hari ini, Zoe.':'Ingat, pelanggan yang menunggu harus selalu diberi kabar.'); }
  function personaCards(){ let seen=new Set();
    const box=overlay('<span class="mp-eyb">Briefing · Persona pelanggan</span><h2>Kenali empat tipe pelanggan</h2><p class="lead">Ketuk tiap kartu. Hari ini kamu akan bertemu keempatnya.</p><div class="pc4">'
      +PERSONA.map((p,j)=>'<button class="pc" type="button" data-j="'+j+'" style="--c:'+p.c+'"><span class="fr"><i>'+p.ic+'</i><b>'+p.n+'</b><small>'+p.w+'</small></span><span class="bk"><b>'+p.n+'</b>'+p.d+'</span></button>').join('')+'</div>'
      +'<div class="mp-acts"><button class="btnm" id="pcok" type="button" disabled>Mulai hari kerja</button><span class="mp-hint" id="pcn">0 dari 4 dibuka</span></div>');
    $$('.pc',box).forEach(b=>b.addEventListener('click',()=>{ b.classList.add('on'); seen.add(b.dataset.j); $('#pcn',box).textContent=seen.size+' dari 4 dibuka'; $('#pcok',box).disabled=seen.size<4; }));
    $('#pcok',box).addEventListener('click',()=>{ f.persona=1; closeOv(); toast('Misi baru: atur antrean di meja layanan'); }); }
  function queueGame(){ let order=[];
    const box=overlay('<span class="mp-eyb">08.15 · Antrean pagi</span><h2>Siapa yang dilayani lebih dulu?</h2><p class="lead">Ketuk pelanggan sesuai urutan yang kamu pilih. Ingat aturannya: keselamatan dulu, lalu janji, lalu walk-in.</p><div class="qg">'
      +QUEUE.map(q=>'<button class="qc" type="button" data-id="'+q.id+'"><em></em><b>'+q.n+'</b><small>'+q.d+'</small></button>').join('')+'</div><div id="qfb"></div>'
      +'<div class="mp-acts"><button class="btnm" id="qok" type="button" disabled>Kunci urutan</button><button class="btnm g" id="qrs" type="button">Ulangi pilihan</button></div>');
    const paint=()=>{ $$('.qc',box).forEach(b=>{ const k=order.indexOf(b.dataset.id); b.classList.toggle('on',k>=0); $('em',b).textContent=k>=0?k+1:''; }); $('#qok',box).disabled=order.length<3; };
    $$('.qc',box).forEach(b=>b.addEventListener('click',()=>{ if(box.dataset.done||order.includes(b.dataset.id)) return; order.push(b.dataset.id); paint(); }));
    $('#qrs',box).addEventListener('click',()=>{ if(box.dataset.done) return; order=[]; paint(); });
    $('#qok',box).addEventListener('click',()=>{ if(box.dataset.done){ closeOv(); toast('Layani Mbak Sari di ruang tunggu'); return; } box.dataset.done=1;
      const sc=order.join()==='sari,darto,yanto'?2:order[0]==='sari'||order[0]==='darto'?1:0; score('antre','Prioritas antrean',sc);
      $('#qfb',box).innerHTML='<div class="fb s'+sc+'"><b>'+(sc===2?'Sangat tepat (+2).':sc===1?'Cukup (+1).':'Kurang tepat (0).')+'</b> Urutan terbaik: Mbak Sari (rem = keselamatan), Pak Darto (sudah janji 08.00), lalu Pak Yanto (walk-in, tidak mendesak). Yang menunggu tetap diberi kabar.</div>';
      $('#qrs',box).hidden=true; $('#qok',box).textContent='Lanjut'; f.antre=1; f.darto='wait'; f.dartoP=100; }); }
  function talkSari(){ const q=now();
    if(q==='sari1') return say('sari','Mbak... rem saya bunyi ngik-ngik dan pedalnya terasa dalam. Ini bahaya nggak? Saya juga takut dikenai biaya macam-macam.',{k:'sari1',lb:'Menenangkan pelanggan cemas',ch:[
      {t:'"Baik, Mbak, saya catat dulu keluhannya ya."',sc:1,fb:'Sudah mencatat, tetapi belum menenangkan kecemasannya soal keselamatan dan biaya.'},
      {t:'"Terima kasih sudah langsung datang, Mbak. Rem memang penting untuk keselamatan. Saya minta mekanik memeriksanya dulu, lalu saya jelaskan hasil dan biayanya sebelum dikerjakan. Boleh?"',sc:2,fb:'Empati, menenangkan, dan menjanjikan penjelasan biaya sebelum dikerjakan.',r:'Oh, iya, boleh, Mbak. Makasih ya.'},
      {t:'"Itu pasti kampas habis, Mbak. Ganti saja ya, sekalian cakramnya biar aman."',sc:0,fb:'Mendiagnosis tanpa pemeriksaan dan menawarkan pekerjaan berlebihan membuat pelanggan makin curiga.',r:'Lho, belum dicek kok sudah tahu?'}],
      after:()=>{ f.sari=1; close(); toast('Tanya hasil pemeriksaan ke Rian di area servis'); }});
    if(q==='sari2') return say('sari','Jadi gimana, Mbak? Rem saya kenapa? Mahal nggak?',{k:'sari2',lb:'Menjelaskan biaya tambahan',ch:[
      {t:'"Kampas rem depannya sudah tipis, Mbak, seperti sol sepatu yang habis, jadi perlu diganti supaya aman. Cakramnya masih bagus, tidak perlu diganti. Totalnya Rp550 ribu, sekitar 45 menit. Apakah Mbak setuju kami kerjakan?"',sc:2,fb:'Bahasa awam, jujur soal yang tidak perlu diganti, biaya dan waktu jelas, lalu minta persetujuan.',r:'Wah, jelas banget. Iya, saya setuju, Mbak!'},
      {t:'"Kampas habis, cakram oke, Rp550 ribu. Langsung saya kerjakan ya, Mbak."',sc:1,fb:'Informasinya benar, tetapi singkat dan langsung dikerjakan tanpa persetujuan.',r:'Eh, iya... boleh deh.'},
      {t:'"Sekalian ganti cakram ya, Mbak, biar aman. Jadi Rp1,2 juta."',sc:0,fb:'Rian bilang cakram masih bagus. Menjual pekerjaan yang tidak perlu merusak kepercayaan.',r:'Kok mahal banget? Saya pikir-pikir dulu deh.'}],
      after:()=>{ f.sari=4; close(); toast('Misi Mbak Sari selesai!','g'); }});
    say('sari',f.sari>=4?'Terima kasih, Mbak. Saya jadi tenang.':'Saya tunggu di sini ya, Mbak. Semoga nggak parah...'); }
  function talkRian(){ const q=now();
    if(q==='rian') return say('rian','Rem Mbak Sari? Kampas depan tinggal 2 mm, harus diganti. Cakramnya masih tebal, belum perlu. Kampas Rp450 ribu plus jasa Rp100 ribu, kira-kira 45 menit. Estimasinya sudah dibuat admin, tolong dicek dulu sebelum dikirim.',{btn:'Oke, saya cek',after:()=>{ f.sari=2; close(); toast('Periksa estimasi di meja layanan'); }});
    if(q==='leia'||f.leia===1) return say('rian','Zoe, bearing roda belakang Bu Leia aus. Part standar baru tiba besok jam 10. Kalau pakai part express, malam ini sekitar jam 21 bisa beres.');
    say('rian',f.hendra>=1&&f.hendra<3?'Koh Hendra ya? Filter oli lamanya saya simpan di plastik, Zoe.':'Lagi sibuk di lift satu, Zoe. Kabari kalau ada yang perlu dicek.'); }
  function estGame(){ const mark=new Set();
    const box=overlay('<span class="mp-eyb">Cek dokumen · sebelum dikirim</span><h2>Estimasi untuk Mbak Sari</h2><p class="lead">Ketuk baris yang salah, lalu pilih cap. Catatan Rian: kampas depan habis, cakram masih bagus, kampas Rp450 ribu + jasa Rp100 ribu.</p>'
      +'<div class="est"><div class="paper"><h4>ESTIMASI BIAYA · Mbak Sari</h4>'+EST.map((e,j)=>'<button class="el" type="button" data-j="'+j+'"><span>'+e.t+'</span><b>'+e.v+'</b></button>').join('')+'</div>'
      +'<div class="stamps"><button class="stamp ok" type="button" data-s="ok">SETUJUI</button><button class="stamp no" type="button" data-s="no">KEMBALIKAN<small>untuk diperbaiki</small></button></div></div><div id="efb"></div>');
    $$('.el',box).forEach(b=>b.addEventListener('click',()=>{ if(box.dataset.done) return; const j=b.dataset.j; mark.has(j)?mark.delete(j):mark.add(j); b.classList.toggle('on'); }));
    $$('.stamp',box).forEach(b=>b.addEventListener('click',()=>{ if(box.dataset.done) return; box.dataset.done=1; AU('stamp');
      const badIdx=EST.map((e,j)=>e.bad?String(j):null).filter(Boolean), found=badIdx.filter(j=>mark.has(j)).length, wrong=[...mark].filter(j=>!EST[j].bad).length;
      const sc=b.dataset.s==='ok'?0:found===3&&!wrong?2:found>=1?1:0; score('est','Cek estimasi biaya',sc);
      $$('.el',box).forEach((x,j)=>{ if(EST[j].bad) x.classList.add('bad'); });
      $('#efb',box).innerHTML='<div class="fb s'+sc+'"><b>'+(sc===2?'Sangat tepat (+2).':sc===1?'Cukup (+1).':'Kurang tepat (0).')+'</b> '+(b.dataset.s==='ok'?'Estimasi ini tidak boleh disetujui: ':'Ditemukan '+found+' dari 3 kesalahan. ')+EST.filter(e=>e.bad).map(e=>e.bad).join(' ')+' Estimasi yang benar: Rp550 ribu.</div><div class="mp-acts"><button class="btnm" id="eok" type="button">Lanjut ke Mbak Sari</button></div>';
      $('#eok',box).addEventListener('click',()=>{ f.sari=3; closeOv(); toast('Jelaskan hasilnya ke Mbak Sari'); }); })); }
  function talkDarto(){ if(f.darto!=='wait') return say('darto','Oke, Mbak, saya tunggu jam 10.15. Makasih kabarnya.');
    say('darto','Mbak, mobil saya kapan selesai? Jam 11 saya harus jemput rombongan!',{k:'darto',lb:'Kabar untuk pelanggan terburu-buru',ch:[
      {t:'"Sebentar lagi, Pak."',sc:0,fb:'Tidak pasti. Pelanggan yang terburu-buru butuh jam yang jelas.',r:'Sebentar itu berapa lama, Mbak?!'},
      {t:'"Saya cek dulu ke belakang ya, Pak."',sc:1,fb:'Niatnya baik, tetapi Pak Darto belum mendapat kepastian.',r:'Cepat ya, Mbak.'},
      {t:'"Mohon maaf menunggu, Pak Darto. Mobil Bapak sedang dicuci, selesai pukul 10.15, masih aman untuk jemput jam 11. Saya kabari begitu siap."',sc:2,fb:'Singkat, pasti, dan menjawab kebutuhannya.',r:'Oke, jelas. Makasih, Mbak.'}],
      after:()=>{ f.darto='ok'; close(); }}); }
  function talkPhone(){ f.tel='talk';
    say('zoe','(Kamu mengangkat telepon.) Penelepon: "Halo, ini bengkel? Saya mau booking servis untuk besok pagi."',{k:'tel',lb:'Menerima telepon booking',ch:[
      {t:'"Ya, kenapa?"',sc:0,fb:'Tanpa salam dan nama bengkel. Kesan pertama lewat telepon jadi buruk.'},
      {t:'"Selamat pagi, Bengkel Shop & Drive, dengan Zoe. Boleh saya catat nama, jenis mobil, dan jam yang Bapak inginkan besok?"',sc:2,fb:'Salam, nama bengkel, nama sendiri, lalu langsung menawarkan bantuan dengan jelas.'},
      {t:'"Besok penuh, Pak. Coba lusa."',sc:1,fb:'Jujur soal jadwal, tetapi tanpa salam dan belum menawarkan jam lain.'}],
      after:()=>{ f.tel='done'; close(); }}); }
  function talkHendra(){ if(f.hendra===1) return say('hendra','Mbak, filter oli lama saya tolong disimpan dan ditunjukkan. Saya juga mau tahu torsi baut yang dipakai mekanik.',{k:'hendra1',lb:'Pelanggan perfeksionis: bukti part',ch:[
      {t:'"Tenang, Koh, mekanik kami sudah profesional. Tidak perlu dicek."',sc:0,fb:'Menolak permintaan bukti membuat pelanggan perfeksionis makin tidak percaya.',r:'Justru karena itu saya mau lihat.'},
      {t:'"Bisa, Koh, nanti saya tanyakan ke mekanik."',sc:1,fb:'Menyanggupi, tetapi belum memberi kepastian bentuk buktinya.',r:'Tolong dicatat ya, jangan lupa.'},
      {t:'"Tentu, Koh. Part lama kami simpan dan tunjukkan saat serah terima, lengkap dengan catatan pengerjaan dan torsi dari Rian. Ada spesifikasi lain yang ingin Koh catat?"',sc:2,fb:'Transparan, ada bukti, dan mengajak pelanggan ikut memastikan detail.',r:'Nah, begitu. Saya suka cara kerjanya.'}],
      after:()=>{ f.hendra=2; close(); }});
    if(f.hendra===2) return say('zoe','(Stok oli merek pilihan Koh Hendra habis. Ada oli lain dengan spesifikasi sama: 5W-30, API SP.) Koh Hendra: "Oli yang biasa saya pakai ada, kan?"',{k:'hendra2',lb:'Pelanggan perfeksionis: pilihan oli',ch:[
      {t:'"Ada kok, Koh." (lalu memakai merek lain tanpa bilang)',sc:0,fb:'Mengganti tanpa izin adalah ketidakjujuran. Pelanggan perfeksionis pasti mengecek.'},
      {t:'"Mohon maaf, Koh, merek itu sedang habis. Ada oli lain dengan spesifikasi sama 5W-30 API SP, ini labelnya. Atau bisa kami pesankan dan dikerjakan besok. Koh pilih yang mana?"',sc:2,fb:'Jujur, memberi bukti spesifikasi, menawarkan pilihan, dan menghormati keputusan pelanggan.'},
      {t:'"Habis, Koh. Pakai yang lain saja ya."',sc:1,fb:'Jujur soal stok, tetapi tanpa penjelasan spesifikasi dan tanpa pilihan.'}],
      after:()=>{ f.hendra=3; close(); toast('Misi Koh Hendra selesai!','g'); }});
    say('hendra','Terima kasih, Mbak. Catatannya rapi.'); }
  function fixSpot(sp){ say('zoe',sp.t+' '+sp.fix,{btn:'Beres',after:()=>{ if(!f.rapi.includes(sp.id)){ f.rapi.push(sp.id); setRep(3); } close(); if(f.rapi.length>=4) toast('Ruang tunggu rapi. Bu Leia datang pukul 16.00','g'); }}); }
  const DS=s.ds;
  function talkLeia(){ const q=now(), emo=M.leiaEmo==null?82:M.leiaEmo;
    const face=e=>e<=35?'🙂 Tenang':e<=55?'😐 Mulai reda':e<=78?'😠 Kesal':'😡 Marah';
    const ask=(k,after)=>{ const d=DS[k]; say('leia',d.say.replace(/^“|”$/g,''),{k:'leia'+k,lb:d.lb,mood:face(M.leiaEmo==null?82:M.leiaEmo),ch:d.o.map(o=>({t:o.t,sc:o.sc,fb:o.fb,r:o.r})),
      after:c=>{ M.leiaEmo=Math.max(5,Math.min(100,(M.leiaEmo==null?82:M.leiaEmo)+(c.sc===2?-22:c.sc===1?-6:12))); A.st.case=A.st.case||{log:{},pick:{},emo:82}; A.st.case.log[k]=c.sc; after(); }}); };
    if(q==='leia'&&f.leia===1) return ask(0,()=>ask(1,()=>ask(2,()=>{ f.leia=2; close(); toast('Minta persetujuan Pak Bima di kantor'); })));
    if(q==='leia4') return ask(3,()=>{ f.leia=4; close(); setTimeout(endDay,600); });
    say('leia',f.leia===2?'Cepat ya, Mbak. Saya tunggu.':f.leia>=4?'Terima kasih, Mbak. Saya jadi tenang.':'...',{mood:face(emo)}); }

  /* --- jam & kejadian --- */
  function tick(jump){ $('#mpclk',hold).textContent=hhmm(M.min);
    if(f.darto==='wait'){ if(!jump) f.dartoP=Math.max(0,f.dartoP-1.2); const dp=$('#mpdp',hold); if(dp) dp.style.width=f.dartoP+'%';
      if(f.dartoP<=0){ f.darto='gone'; score('darto','Kabar untuk pelanggan terburu-buru',0); toast('Pak Darto pergi karena menunggu tanpa kabar','r'); quest(); } }
    if(f.tel==='off'&&M.min>=570&&f.antre){ f.tel='ring'; f.telLeft=8; AU('ring'); toast('☎ Telepon berdering di ruang admin!'); quest(); }
    else if(f.tel==='ring'&&!jump){ if(f.telLeft%2===0) AU('ring'); f.telLeft--; if(f.telLeft<=0){ f.tel='miss'; score('tel','Menerima telepon booking',0); toast('Telepon tak terjawab','r'); } quest(); }
    if(!f.hendra&&M.min>=660&&f.sari>=4){ f.hendra=1; toast('Koh Hendra datang di lobi'); quest(); }
    if(M.min===810&&f.hendra>=3&&!f.rapi.length){ toast('Rombongan tamu datang sore ini. Rapikan ruang tunggu!'); quest(); }
    if(!f.leia&&M.min>=960&&f.rapi.length>=4){ f.leia=1; oLeiaCar.hide=0; toast('Bu Leia datang dengan wajah kesal!','r'); quest(); }
    if(M.min%5===0) save(); }

  /* --- akhir hari --- */
  function endDay(){ AU('success'); f.end=1; M.min=Math.max(M.min,1020); if(f.darto==='wait'){ f.darto='gone'; score('darto','Kabar untuk pelanggan terburu-buru',0); } if(f.tel==='ring'||f.tel==='off'){ f.tel='miss'; score('tel','Menerima telepon booking',0); }
    save(); stop(); review(false); }

  /* --- input --- */
  const kd=e=>{ if(!live()){ off(); return; } const k=e.key.toLowerCase(); if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')) return;
    if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
    if(!$('#mpov',hold).hidden) return;
    if(D.open){ if(['1','2','3'].includes(k)) D.pick(+k-1); else if((k==='e'||k===' '||k==='enter')&&D.next){ e.preventDefault(); D.next(); } return; }
    keys[k]=true; if(k==='e'||k===' ') interact(); };
  const ku=e=>{ keys[e.key.toLowerCase()]=false; };
  const bl=()=>{ for(const k in keys) keys[k]=false; };
  document.addEventListener('keydown',kd); document.addEventListener('keyup',ku); addEventListener('blur',bl);
  function off(){ document.removeEventListener('keydown',kd); document.removeEventListener('keyup',ku); removeEventListener('blur',bl); ro.disconnect(); cancelAnimationFrame(raf); }
  function stop(){ off(); }

  /* --- gambar --- */
  const rr=(x,y,w,h,r,fl)=>{ ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fillStyle=fl; ctx.fill(); };
  const pat={};
  function mkPat(k){ const c=document.createElement('canvas'), z=k==='tile'?48:k==='wood'?64:k==='concrete'?80:k==='asphalt'?60:k==='carpet'?24:40; c.width=c.height=z; const g=c.getContext('2d');
    if(k==='tile'){ g.fillStyle='#F3EADB'; g.fillRect(0,0,z,z); g.fillStyle='#E9DDCA'; g.fillRect(0,0,z/2,z/2); g.fillRect(z/2,z/2,z/2,z/2); g.strokeStyle='rgba(150,120,80,.18)'; g.strokeRect(0,0,z,z); }
    if(k==='wood'){ g.fillStyle='#C89565'; g.fillRect(0,0,z,z); g.strokeStyle='rgba(90,50,20,.22)'; for(let j=0;j<4;j++){ g.beginPath(); g.moveTo(0,j*16+.5); g.lineTo(z,j*16+.5); g.stroke(); } }
    if(k==='carpet'){ g.fillStyle='#5A7BB5'; g.fillRect(0,0,z,z); g.fillStyle='rgba(255,255,255,.07)'; g.fillRect(0,0,12,12); g.fillRect(12,12,12,12); }
    if(k==='concrete'){ g.fillStyle='#B8BEC7'; g.fillRect(0,0,z,z); for(let j=0;j<40;j++){ g.fillStyle='rgba(0,0,0,'+(Math.random()*.06)+')'; g.fillRect(Math.random()*z,Math.random()*z,2,2); } g.strokeStyle='rgba(0,0,0,.08)'; g.strokeRect(0,0,z,z); }
    if(k==='asphalt'){ g.fillStyle='#4A505B'; g.fillRect(0,0,z,z); for(let j=0;j<50;j++){ g.fillStyle='rgba(255,255,255,'+(Math.random()*.06)+')'; g.fillRect(Math.random()*z,Math.random()*z,2,2); } }
    if(k==='grass'){ g.fillStyle='#5FB565'; g.fillRect(0,0,z,z); }
    return ctx.createPattern(c,'repeat'); }
  function drawObj(o){ if(o.hide) return; const {x,y,w,h,k}=o; ctx.save(); ctx.fillStyle='rgba(0,0,0,.14)'; if(k!=='lift'&&k!=='sign'&&k!=='tv') ctx.fillRect(x+4,y+6,w,h);
    switch(k){
     case 'counter': rr(x,y,w,h,8,'#2E4D86'); rr(x+4,y+4,w-8,h-12,6,'#3D63A8'); if(w>100){ ctx.fillStyle='#E8F43C'; ctx.font='800 13px Plus Jakarta Sans,sans-serif'; ctx.fillText('MEJA LAYANAN',x+w/2-48,y+26); } break;
     case 'chair': rr(x,y,w,h,10,'#E8611A'); rr(x+5,y+4,w-10,12,6,'#FF8A45'); break;
     case 'sofa': rr(x,y,w,h,14,'#6D4BD8'); rr(x+8,y+8,w-16,22,10,'#8B6CF0'); break;
     case 'sofa2': rr(x,y,w,h,12,'#8A5A3A'); rr(x+6,y+6,w-12,18,8,'#A87250'); break;
     case 'table': rr(x,y,w,h,10,'#D8B98E'); if(!f.rapi.includes('cup')){ ctx.fillStyle='#fff'; [30,60,110].forEach(d=>{ ctx.fillRect(x+d,y+12,12,16); }); } break;
     case 'water': rr(x,y,w,h,8,'#DCE9F7'); rr(x+8,y-14,24,20,6,f.rapi.includes('gal')||M.min<810?'#7DB8F0':'#E3EAF3'); break;
     case 'tv': rr(x,y,w,h,4,'#1B2433'); ctx.fillStyle=f.rapi.includes('tv')||M.min<810?'#3B6FB6':'#6FA8FF'; ctx.fillRect(x+4,y+3,w-8,h-6); break;
     case 'plant': ctx.beginPath(); ctx.arc(x+w/2,y+h/2,h/2+4,0,7); ctx.fillStyle='#3E9A55'; ctx.fill(); ctx.beginPath(); ctx.arc(x+w/2-5,y+h/2-4,h/3,0,7); ctx.fillStyle='#5CC274'; ctx.fill(); break;
     case 'board': rr(x,y,w,h,6,'#1F2937'); ctx.fillStyle=f.rapi.includes('promo')||M.min<810?'#E8F43C':'#FF6B5E'; for(let j=0;j<4;j++) ctx.fillRect(x+6,y+10+j*20,14,4); break;
     case 'desk': case 'desk2': rr(x,y,w,h,10,'#A0703F'); rr(x+6,y+6,w-12,h-16,8,'#B98450'); ctx.fillStyle='#22324F'; ctx.fillRect(x+w/2-26,y+12,52,30); ctx.fillStyle='#7FD3FF'; ctx.fillRect(x+w/2-22,y+15,44,22);
       if(k==='desk2'){ ctx.fillStyle=f.tel==='ring'?'#E0332D':'#2B2B2B'; ctx.beginPath(); ctx.roundRect(PHONE.x+30,y+16,26,20,6); ctx.fill(); } break;
     case 'shelf': case 'cabinet': rr(x,y,w,h,6,k==='shelf'?'#8A5A3A':'#7A8696'); ctx.fillStyle='rgba(255,255,255,.25)'; for(let j=8;j<w-8;j+=18) ctx.fillRect(x+j,y+6,10,h-12); break;
     case 'lift': ctx.fillStyle='rgba(242,216,46,.9)'; ctx.fillRect(x,y,w,8); ctx.fillRect(x,y+h-8,w,8); ctx.fillRect(x,y,8,h); ctx.fillRect(x+w-8,y,8,h); ctx.fillStyle='#6B7380'; ctx.fillRect(x+30,y+40,14,h-80); ctx.fillRect(x+w-44,y+40,14,h-80); break;
     case 'carV': rr(x,y,w,h,26,o.c); rr(x+14,y+40,w-28,46,14,'#22324F'); rr(x+14,y+h-70,w-28,34,12,'#22324F'); ctx.fillStyle='#111'; [[x-6,y+30],[x+w-8,y+30],[x-6,y+h-60],[x+w-8,y+h-60]].forEach(p=>ctx.fillRect(p[0],p[1],14,34)); break;
     case 'carH': rr(x,y,w,h,24,o.c); rr(x+44,y+12,44,h-24,12,'#22324F'); rr(x+w-62,y+12,32,h-24,10,'#22324F'); ctx.fillStyle='#111'; [[x+26,y-6],[x+w-56,y-6],[x+26,y+h-8],[x+w-56,y+h-8]].forEach(p=>ctx.fillRect(p[0],p[1],32,14)); break;
     case 'tools': rr(x,y,w,h,6,'#C8283F'); ctx.fillStyle='rgba(255,255,255,.3)'; for(let j=10;j<w-10;j+=40) ctx.fillRect(x+j,y+8,28,6); break;
     case 'tires': for(let j=0;j<3;j++){ ctx.beginPath(); ctx.arc(x+18+j*28,y+25,16,0,7); ctx.fillStyle='#1E1E22'; ctx.fill(); ctx.beginPath(); ctx.arc(x+18+j*28,y+25,7,0,7); ctx.fillStyle='#777'; ctx.fill(); } break;
     case 'rack': rr(x,y,w,h,4,'#5B6573'); break;
     case 'sign': rr(x,y,w,h,8,'#0A2A5A'); ctx.fillStyle='#E8F43C'; ctx.font='800 13px Plus Jakarta Sans,sans-serif'; ctx.fillText('SHOP & DRIVE',x+22,y+20); break; }
    ctx.restore(); }
  function drawChar(x,y,c,dir,t,moving){ ctx.save(); const bob=moving?Math.sin(t*14)*2:Math.sin(t*2)*.8, step=moving?Math.sin(t*14)*5:0;
    ctx.fillStyle='rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(x,y+2,15,6,0,0,7); ctx.fill();
    ctx.fillStyle='#2A2F3A'; ctx.fillRect(x-8,y-14+step*.3,6,14); ctx.fillRect(x+2,y-14-step*.3,6,14);
    rr(x-13,y-38+bob,26,28,10,c.body); ctx.fillStyle=c.skin; ctx.fillRect(x-17,y-34+bob+step*.3,6,16); ctx.fillRect(x+11,y-34+bob-step*.3,6,16);
    ctx.beginPath(); ctx.arc(x,y-50+bob,15,0,7); ctx.fillStyle=c.skin; ctx.fill(); ctx.fillStyle=c.hair;
    if(dir==='up'){ ctx.beginPath(); ctx.arc(x,y-51+bob,16,0,7); ctx.fill(); if(c.long) ctx.fillRect(x-14,y-52+bob,28,22); }
    else { ctx.beginPath(); ctx.arc(x,y-55+bob,15.5,Math.PI,0); ctx.fill(); if(c.long){ ctx.fillRect(x-16,y-56+bob,6,26); ctx.fillRect(x+10,y-56+bob,6,26); } }
    if(c.cap){ ctx.fillStyle='#E8F43C'; ctx.beginPath(); ctx.arc(x,y-56+bob,15,Math.PI,0); ctx.fill(); }
    if(dir!=='up'){ ctx.fillStyle='#1B1B1B'; const ox=dir==='left'?-5:dir==='right'?5:0; ctx.fillRect(x-6+ox,y-50+bob,3,4); ctx.fillRect(x+3+ox,y-50+bob,3,4);
      if(c.glasses){ ctx.strokeStyle='#1B1B1B'; ctx.lineWidth=1.5; ctx.strokeRect(x-9+ox,y-53+bob,8,7); ctx.strokeRect(x+1+ox,y-53+bob,8,7); }
      if(c.stache){ ctx.fillStyle='#2A2A2A'; ctx.fillRect(x-6+ox,y-43+bob,12,3); } }
    ctx.restore(); }
  function bubble(x,y,txt,col){ ctx.save(); rr(x-15,y,30,30,10,col); ctx.beginPath(); ctx.moveTo(x-6,y+29); ctx.lineTo(x,y+37); ctx.lineTo(x+6,y+29); ctx.fillStyle=col; ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='800 19px Plus Jakarta Sans,sans-serif'; ctx.textAlign='center'; ctx.fillText(txt,x,y+22); ctx.restore(); }
  function label(x,y,t){ ctx.save(); ctx.font='800 12px Plus Jakarta Sans,sans-serif'; const w=ctx.measureText(t).width+14; rr(x-w/2,y,w,20,10,'rgba(10,42,90,.85)'); ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.fillText(t,x,y+14); ctx.restore(); }
  function roomLabel(x,y,t){ ctx.save(); ctx.font='800 15px Plus Jakarta Sans,sans-serif'; ctx.fillStyle='rgba(10,42,90,.3)'; ctx.fillText(t,x,y); ctx.restore(); }
  const cam={x:0,y:0};
  /* panel HUD (misi, jam, peta mini) tidak boleh menutupi ruangan: kamera boleh bergeser melewati tepi peta
     sejauh lebar panel, dan panel jadi transparan bila Zoe berada di bawahnya */
  const HUD={l:0,r:0,t:0,b:0,els:[],n:0};
  function hudMeasure(){ const hr=hold.getBoundingClientRect(); if(!hr.width) return; const R=el=>{ const r=el&&el.getClientRects().length?el.getBoundingClientRect():null; return r?{x:r.left-hr.left,y:r.top-hr.top,w:r.width,h:r.height,el}:null; };
    const q=R($('.mp-quest',hold)), tp=R($('.mp-top',hold)), mn=R($('.mp-mini',hold)), ky=R($('.mp-keys',hold)), ob=R($('#mpobj',hold));
    HUD.l=Math.max(q?q.x+q.w:0,tp?tp.x+tp.w:0)+16; HUD.r=mn?hr.width-mn.x+16:0; HUD.t=Math.max(tp?tp.y+tp.h:0,mn?mn.y+mn.h:0,ob?ob.y+ob.h:0)*0.6; HUD.b=24;
    HUD.els=[q,tp,mn,ky,ob].filter(Boolean); }
  function move(dt){ if(pause){ P.mv=false; return; }
    let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0), dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
    P.mv=!!(dx||dy); if(P.mv){ const l=Math.hypot(dx,dy), sp=230*dt; dx=dx/l*sp; dy=dy/l*sp; if(Math.abs(dx)>Math.abs(dy)) P.dir=dx>0?'right':'left'; else P.dir=dy>0?'down':'up';
      if(!hit(P.x+dx,P.y)) P.x+=dx; if(!hit(P.x,P.y+dy)) P.y+=dy; P.t+=dt; P.st=(P.st||0)+dt; if(P.st>.3){ P.st=0; AU('step'); } }
    acc+=dt; while(acc>=1){ acc-=1; if(M.min<1020){ M.min++; tick(); } } }
  function frame(nw){ if(!live()){ off(); return; } const dt=Math.min(.05,(nw-last)/1000); last=nw; move(dt);
    if(HUD.n--<=0){ HUD.n=30; hudMeasure(); }
    cam.x=Math.max(-HUD.l,Math.min(WW-VW+HUD.r,P.x-VW/2)); cam.y=Math.max(-HUD.t,Math.min(WH-VH+HUD.b,P.y-VH*0.55)); if(VW>WW+HUD.l+HUD.r) cam.x=(WW-VW)/2; if(VH>WH+HUD.t+HUD.b) cam.y=(WH-VH)/2;
    { const sx=P.x-cam.x, sy=P.y-28-cam.y, pd=36; for(const h of HUD.els){ const on=sx>h.x-pd&&sx<h.x+h.w+pd&&sy>h.y-pd&&sy<h.y+h.h+pd; if(h.el.classList.contains('thru')!==on) h.el.classList.toggle('thru',on); } }
    ctx.setTransform(DPR,0,0,DPR,0,0); ctx.fillStyle='#0B1D3D'; ctx.fillRect(0,0,VW,VH); ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
    for(const fl of floors){ pat[fl.k]=pat[fl.k]||mkPat(fl.k); ctx.fillStyle=pat[fl.k]; ctx.fillRect(fl.x,fl.y,fl.w,fl.h); }
    ctx.fillStyle='rgba(242,216,46,.75)'; for(let x=930;x<1740;x+=270) ctx.fillRect(x,440,4,420); ctx.fillStyle='rgba(255,255,255,.75)'; for(let x=60;x<1760;x+=230) ctx.fillRect(x,940,4,130);
    roomLabel(170,128,'KANTOR PAK BIMA'); roomLabel(560,110,'RUANG ADMIN'); roomLabel(90,425,'RUANG TUNGGU'); roomLabel(1180,100,'AREA SERVIS'); roomLabel(720,960,'PARKIR');
    for(const o of objs) drawObj(o);
    for(const w of walls){ ctx.fillStyle='#E9EEF5'; ctx.fillRect(w.x,w.y,w.w,w.h); ctx.fillStyle='#C3CEDE'; ctx.fillRect(w.x,w.y+w.h-4,w.w,4); }
    const t=nw/1000;
    if(marker('counter')) bubble(550,500+Math.sin(t*4)*4,now()==='antre'?'📋':'🧾','#2F6FD6');
    if(now()==='rapi') SPOTS.forEach(sp=>{ if(!f.rapi.includes(sp.id)) bubble(sp.x,sp.y-60+Math.sin(t*5+sp.x)*3,'?','#6D4BD8'); });
    const list=Object.keys(CH).filter(vis).map(id=>({id,y:CH[id].y})).concat([{id:'me',y:P.y}]).sort((a,b)=>a.y-b.y);
    for(const it of list){ if(it.id==='me'){ drawChar(P.x,P.y,P.c,P.dir,P.t,P.mv); continue; } const n=CH[it.id]; drawChar(n.x,n.y,n.c,'down',t+n.x,false); label(n.x,n.y+8,n.n);
      if(marker(it.id)) bubble(n.x,n.y-104+Math.sin(t*4)*4,'!',it.id==='darto'?'#E8611A':'#E0332D'); }
    if(f.tel==='ring') bubble(PHONE.x+43,PHONE.y-50+Math.sin(t*8)*3,'☎','#E8611A');
    const gl=goal(), tg=gl[1]; $('#mpobjt',hold).textContent=gl[0];
    if(tg){ ctx.save(); const rad=26+Math.sin(t*5)*4; ctx.strokeStyle='rgba(232,244,60,.95)'; ctx.lineWidth=4; ctx.beginPath(); ctx.ellipse(tg.x,tg.y+4,rad+8,rad*.45+4,0,0,7); ctx.stroke(); ctx.restore(); }
    ctx.setTransform(1,0,0,1,0,0);
    if(tg&&!pause){ const sx=tg.x-cam.x, sy=tg.y-40-cam.y, m=70; if(sx<m||sx>VW-m||sy<m+60||sy>VH-m-40){
      const cx=VW/2, cy=VH/2, a=Math.atan2(sy-cy,sx-cx), ex=Math.max(m,Math.min(VW-m,cx+Math.cos(a)*VW)), ey=Math.max(m+70,Math.min(VH-m-60,cy+Math.sin(a)*VH));
      ctx.save(); ctx.translate(ex,ey); ctx.rotate(a); ctx.fillStyle='#E8F43C'; ctx.strokeStyle='#0A2A5A'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(22+Math.sin(t*6)*4,0); ctx.lineTo(-12,-16); ctx.lineTo(-4,0); ctx.lineTo(-12,16); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
    const nb=!pause?near():null, pr=$('#mppr',hold); if(nb){ pr.classList.add('on'); $('#mpptx',hold).textContent=nb.t; } else pr.classList.remove('on');
    mini(t); raf=requestAnimationFrame(frame); }
  function mini(t){ const sc=200/WW; mx.setTransform(1,0,0,1,0,0); mx.fillStyle='#22324F'; mx.fillRect(0,0,200,128);
    const col={tile:'#E9DDCA',wood:'#C89565',carpet:'#5A7BB5',concrete:'#B8BEC7',asphalt:'#4A505B',grass:'#5FB565'};
    for(const fl of floors){ mx.fillStyle=col[fl.k]; mx.fillRect(fl.x*sc,fl.y*sc,fl.w*sc,fl.h*sc); }
    mx.fillStyle='#F7F9FC'; for(const w of walls) mx.fillRect(w.x*sc,w.y*sc,Math.max(1,w.w*sc),Math.max(1,w.h*sc));
    for(const id in CH){ if(!vis(id)) continue; const n=CH[id], m=marker(id); mx.fillStyle=m?(Math.sin(t*6)>0?'#E0332D':'#FFB3AE'):n.col; mx.beginPath(); mx.arc(n.x*sc,n.y*sc,m?4:3,0,7); mx.fill(); }
    if(marker('counter')){ mx.fillStyle='#2F6FD6'; mx.beginPath(); mx.arc(550*sc,580*sc,4,0,7); mx.fill(); }
    if(f.tel==='ring'){ mx.fillStyle='#E8611A'; mx.beginPath(); mx.arc((PHONE.x+40)*sc,PHONE.y*sc,4,0,7); mx.fill(); }
    mx.fillStyle='#E8F43C'; mx.beginPath(); mx.arc(P.x*sc,P.y*sc,4.5,0,7); mx.fill(); mx.strokeStyle='#0A2A5A'; mx.lineWidth=1.5; mx.stroke();
    mx.strokeStyle='rgba(255,255,255,.7)'; mx.lineWidth=1; mx.strokeRect(cam.x*sc,cam.y*sc,VW*sc,VH*sc); }

  tick(true); quest(); raf=requestAnimationFrame(frame);
  /* tutorial pemakaian: menyorot tiap bagian layar; jam berhenti selama tutorial */
  const tour=force=>{ if(!window.Coach||!live()) return; const was=pause; Coach.run([
    {el:()=>$('.mp-keys',hold),ic:'🎮',t:'Cara bergerak',d:'Jalan dengan <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> atau tombol panah. Dekati orang lalu tekan <kbd>E</kbd> untuk bicara, dan <kbd>1</kbd>–<kbd>3</kbd> untuk memilih jawaban.'},
    {el:()=>$('#mpobj',hold),ic:'🎯',t:'Tujuan sekarang',d:'Selalu lihat banner ini. Ikuti lingkaran dan panah kuning di peta untuk menuju orang atau tempat berikutnya.'},
    {el:()=>$('.mp-quest',hold),ic:'📋',t:'Misi hari ini',d:'Daftar tugasmu. Yang selesai dicentang, yang mendesak diberi tanda. Ada misi sampingan yang muncul di jam tertentu.'},
    {el:()=>$('.mp-clock',hold),ic:'🕗',t:'Jam kerja',d:'Hari kerja 08.00 sampai 17.00. Satu detik sama dengan satu menit, dan jam berhenti saat kamu sedang bicara.'},
    {el:()=>$('.mp-rep',hold),ic:'⭐',t:'Reputasi bengkel',d:'Naik saat jawabanmu tepat, turun saat kurang tepat atau pelanggan menunggu tanpa kabar.'},
    {el:()=>$('.mp-mini',hold),ic:'🗺️',t:'Peta mini',d:'Titik kuning adalah kamu. Titik merah berkedip menandai orang yang perlu kamu temui.'},
    {el:()=>$('#mpjump',hold),ic:'⏩',t:'Lompat waktu',d:'Kalau tidak ada tugas, tombol ini melompat ke jadwal berikutnya.'}
  ],{key:force?null:'map',force,doneT:'Mulai bekerja',onStart:()=>{ pause=true; for(const k in keys) keys[k]=false; },onEnd:()=>{ pause=was||D.open||!$('#mpov',hold).hidden; if(!f.brief&&live()&&!D.open) toast('Temui Pak Bima di kantor (kiri atas)'); }}); };
  { const hb=$('#mphelp',hold); if(hb&&window.Coach) hb.appendChild(Coach.button('Tutorial',()=>tour(true))); }
  if(window.Coach&&!Coach.seen('map')&&!f.end) setTimeout(()=>tour(false),500);
  else if(!f.brief) setTimeout(()=>{ if(live()&&!D.open) toast('Temui Pak Bima di kantor (kiri atas)'); },600);
  window.__mapT={M,P,CH,hit,move,interact,near,keys,now,tick,dlg:D,hold};

  /* --- ulasan akhir hari --- */
  function review(again){ if(again){ A.deskOff(); }
    A.deskOff(); A.markDone(i); A.drawParts(); A.foot();
    const g=k=>{ const it=M.list.filter(x=>k.includes(x.k)); return it.length?it.reduce((a,x)=>a+x.sc,0)/(it.length*2):null; };
    const R=[['sari','Mbak Sari','#0D8BA8',['sari1','est','sari2'],['"Kok saya merasa nggak dijelaskan ya."','"Lumayan, tapi tadi agak bingung soal biayanya."','"Dijelaskan pelan-pelan, saya jadi nggak takut lagi servis di sini."']],
      ['darto','Pak Darto','#2F6FD6',['darto'],['"Nunggu lama tanpa kabar. Kapok."','"Cepat, tapi kurang pasti jamnya."','"Jelas jamnya, saya bisa jemput rombongan tepat waktu."']],
      ['tel','Penelepon','#17B3D4',['tel'],['"Teleponnya diangkat ketus."','"Dijawab, tapi kurang ramah."','"Ramah dan sigap, langsung dicatatkan jadwalnya."']],
      ['hendra','Koh Hendra','#6D4BD8',['hendra1','hendra2'],['"Kurang transparan. Saya cari bengkel lain."','"Lumayan, tapi saya harus minta berkali-kali."','"Transparan, ada bukti part dan spesifikasinya. Mantap."']],
      ['leia','Bu Leia','#F27A21',['leia0','leia1','leia2','leia3','esk'],['"Dua kali datang, tetap mengecewakan."','"Akhirnya beres, walau sempat kesal."','"Tadinya kesal, tapi cara mereka menangani bikin saya respek."']]];
    const rows=R.map(r=>{ const v=g(r[3]); const st=v==null?0:Math.max(1,Math.min(5,Math.round(1+v*4))); return {n:r[1],c:r[2],st,q:v==null?'':r[4][v>=.75?2:v>=.4?1:0]}; }).filter(r=>r.st);
    const avg=rows.length?(rows.reduce((a,r)=>a+r.st,0)/rows.length):0;
    A.panel.innerHTML='<div class="mp-rev"><div class="rv-l"><span class="tag">Akhir hari · 17.00</span><h2 class="h">Ulasan pelanggan hari ini</h2>'
      +'<div class="rv-big"><b>'+avg.toFixed(1).replace('.',',')+'</b><span>'+'★'.repeat(Math.round(avg))+'<s>'+'★'.repeat(5-Math.round(avg))+'</s><br>rata-rata dari '+rows.length+' ulasan</span></div>'
      +'<div class="rv-st"><div><b>'+M.rep+'</b><span>Reputasi</span></div><div><b>'+M.list.filter(x=>x.sc===2).length+'/'+M.list.length+'</b><span>Sangat tepat</span></div></div>'
      +'<p class="lead">Hari kerja selesai! Lihat skormu dan kirim hasilnya ke pengajar.</p>'
      +'<div class="acts" style="justify-content:flex-start"><button class="btn y" id="rvgo" type="button">Lanjut: lihat hasil<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button><button class="btn ghost" id="rvre" type="button">Ulangi hari kerja</button></div></div>'
      +'<div class="rv-r">'+rows.map((r,k)=>'<div class="rv" style="--c:'+r.c+';--d:'+(k*.1+.2)+'s"><span class="av">'+r.n.split(' ').map(w=>w[0]).join('').slice(0,2)+'</span><div><b>'+r.n+'</b><span class="s">'+'★'.repeat(r.st)+'<s>'+'★'.repeat(5-r.st)+'</s></span><p>'+esc(r.q)+'</p></div></div>').join('')+'</div></div>';
    $('#rvgo',A.panel).addEventListener('click',()=>A.go(i+1));
    $('#rvre',A.panel).addEventListener('click',()=>{ A.st.map=null; A.st.case=null; A.done.delete(i); A.save(); A.drawParts(); map(s); }); }
}

return Object.assign(base,{map});
};
})();
