/* Jenis layar permainan untuk tampilan baru (dipakai Tahap 2):
   sort   = Sortir Kilat (kalimat/contoh dimasukkan ke kotak yang tepat, berwaktu, ada kombo)
   detect = Detektif Keluhan (tandai info penting di cerita pelanggan, isi kolom PKB)
   branch = Jaga Emosi Leia (percakapan bercabang dengan meteran emosi dan dua akhir)
   phone  = Telepon Berdering (angkat sebelum dering ketiga, jawab empat tahap dengan batas waktu)
   chat   = Chat Bebas (mengetik bebas ke Leia + Rian, dinilai lembar kriteria, diakhiri rapor)
   Didaftarkan lewat window.V2X; v2.js memanggilnya dengan objek A (akses ke status dan fungsi bersama). */
(function(){
window.V2X=function(A){
const {panel,$,$$,esc,CK,STAR}=A;
const H=s=>'<span class="tag">'+s.tag+'</span><h2 class="h">'+s.t+'</h2><div class="u"></div>';
const stars=(n,of)=>'<div class="score">'+Array.from({length:of},(_,k)=>'<i class="'+(k<n?'on':'')+'">'+STAR+'</i>').join('')+'</div>';
const shuffle=a=>{ a=a.slice(); for(let k=a.length-1;k>0;k--){ const j=Math.floor(Math.random()*(k+1)); [a[k],a[j]]=[a[j],a[k]]; } return a; };
const ok=i=>{ A.markDone(i); A.drawParts(); A.foot(); };
/* layar masih aktif? timer dan tombol keyboard berhenti sendiri saat pindah layar */
const alive=(i,root)=>A.st.i===i&&panel.contains(root);
let offKey=null; const onKey=fn=>{ if(offKey) offKey(); document.addEventListener('keydown',fn); offKey=()=>document.removeEventListener('keydown',fn); };
const opt=()=>A.st.opt||(A.st.opt={});
const timerToggle=()=>'<label class="tgl"><input type="checkbox" id="notime"'+(opt().notime?' checked':'')+'><span></span>Tanpa batas waktu</label>';
const bindToggle=()=>{ const c=$('#notime',panel); if(c) c.addEventListener('change',()=>{ opt().notime=c.checked; A.save(); }); };
/* ============ LAYAR HASIL BERSAMA (semua permainan) ============
   R = {pass,tag,v,of,unit,stars,title,sub,stats:[[nilai,label,g|r|o]],nh,ni,badge,notes:[{q,p,ok}],more,extra,perfect:[judul,teks],again}
   Hasil disimpan di st.res[i], jadi saat layar dibuka lagi hasil terakhir bisa dilihat kembali. */
const resOf=i=>(A.st.res||{})[i];
const saveRes=(i,R)=>{ (A.st.res||(A.st.res={}))[i]=R; A.save(); };
const RICON='<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/></svg>', NICON='<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';
function showRes(i,R,again,fresh,alt){ if(offKey) offKey(); A.hideCmd();
  if(fresh&&window.DCC_TRACK){ const s=A.S[i]; DCC_TRACK('permainan','Hasil '+String(s.t||s.tag||s.ty).replace(/<[^>]+>/g,''),{tahap:A.D.stage,layar:i,skor:R.v,maks:R.of}); }
  const pct=Math.max(0,Math.min(100,Math.round(R.v/R.of*100))), notes=R.notes||[];
  const side=notes.length
    ?'<h3><i class="'+(R.ni?'n':'')+'">'+(R.ni||'!')+'</i>'+esc(R.nh)+(R.badge!=null?'<em>'+esc(String(R.badge))+'</em>':'')+'</h3>'
      +'<div class="sgr-list'+(notes.length>4?' many':'')+'">'+notes.map((n,j)=>'<div class="sgr-it'+(n.ok?' ok':'')+'" style="--d:'+(.45+j*.08).toFixed(2)+'s"><span class="x">'+(n.ok?'✓':'✕')+'</span><div><q>'+esc(n.q)+'</q>'+(n.p?'<p>'+esc(n.p)+'</p>':'')+'</div></div>').join('')+'</div>'
      +(R.more?'<p class="sgr-more">'+esc(R.more)+'</p>':'')+(R.extra||'')
    :'<div class="sgr-perfect"><span>🎉</span><h3>'+esc((R.perfect||[])[0]||'Semua benar!')+'</h3><p>'+esc((R.perfect||[])[1]||'')+'</p></div>';
  panel.innerHTML='<div class="sg sgr '+(R.pass?'pass':'fail')+(fresh?'':' old')+'">'
   +'<div class="sgr-hero">'+(R.pass&&fresh?'<div class="sgr-cf">'+'<i></i>'.repeat(14)+'</div>':'')
    +'<span class="sgr-tag">'+esc(R.tag)+(fresh?'':' · hasil terakhir')+'</span>'
    +'<div class="sgr-ring" style="--p:'+pct+'"><div><b id="sgrn">'+(fresh?0:R.v)+'</b><small>'+esc(R.unit||('dari '+R.of))+'</small></div></div>'
    +stars(R.stars,3)+'<h2>'+esc(R.title)+'</h2><p>'+esc(R.sub)+'</p>'
    +'<div class="sgr-stats">'+R.stats.map(x=>'<span class="'+x[2]+(String(x[0]).length>5?' sm':'')+'"><b>'+esc(String(x[0]))+'</b>'+esc(x[1])+'</span>').join('')+'</div></div>'
   +'<div class="sgr-side">'+side
    +'<div class="sgr-acts">'+(alt?'<button class="btn ghost" id="sgra" type="button">'+esc(alt[0])+'</button>':'')
    +'<button class="btn ghost" id="sgr" type="button">'+RICON+esc(R.again||'Main lagi')+'</button>'
    +(R.pass?'<button class="btn y" id="sgnx" type="button">Lanjut'+NICON+'</button>':'')+'</div>'
   +'</div></div>';
  $('#sgr',panel).addEventListener('click',again);
  if(alt) $('#sgra',panel).addEventListener('click',alt[1]);
  const nx=$('#sgnx',panel); if(nx) nx.addEventListener('click',()=>A.go(i+1));
  if(fresh){ const num=$('#sgrn',panel), t1=performance.now(), v=+R.v||0; (function up(t){ if(!panel.contains(num)) return; const q=Math.min(1,(t-t1)/900); num.textContent=Math.round(v*(1-Math.pow(1-q,3))); if(q<1) requestAnimationFrame(up); })(t1); } }

const emoCol=e=>'hsl('+Math.round(140-1.4*e)+' 72% 44%)';
const emoTxt=e=>e<=35?'Tenang':e<=55?'Mulai reda':e<=78?'Kesal':'Marah';
const emoFace=e=>e<=35?'🙂':e<=55?'😐':e<=78?'😠':'😡';
const meter=(e,lb)=>'<div class="emo2" style="--ec:'+emoCol(e)+'"><b>'+(lb||'Emosi Leia')+'</b><span class="tr"><i style="left:'+e+'%">'+emoFace(e)+'</i></span><small id="emot">'+(e<=35?'Tenang':e<=55?'Mulai reda':e<=78?'Kesal':'Marah')+'</small></div>';
const setMeter=(root,e)=>{ root.style.setProperty('--ec',emoCol(e)); $$('.emo2',root).forEach(m=>m.style.setProperty('--ec',emoCol(e))); const fc=$('.lface',root); if(fc){ fc.querySelector('b').textContent=emoFace(e); $('.lemo',root).textContent=emoTxt(e); } const i=$('.emo2 i',root); if(!i) return; i.style.left=e+'%'; i.textContent=emoFace(e); $('#emot',root).textContent=e<=35?'Tenang':e<=55?'Mulai reda':e<=78?'Kesal':'Marah'; i.parentNode.parentNode.classList.remove('bump'); void i.offsetWidth; i.parentNode.parentNode.classList.add('bump'); };

/* =================== SORTIR KILAT =================== */
function sort(s){ const i=A.st.i, best=(A.st.best||{})[i];
  const n=s.items.length, two=s.bins.length===2;
  const intro=()=>{ if(offKey) offKey();
    /* layar pembuka permainan: rata tengah, tiga angka aturan main, cara main, lalu tombol mulai */
    panel.innerHTML='<div class="sg sgi">'+H(s)+A.cmd(s.lead,A.done.has(i))
     +'<div class="sgi-stats"><div><b>'+n+'</b><span>kartu</span></div><div><b>'+s.time+'</b><span>detik</span></div><div><b>'+s.pass+'</b><span>benar untuk lulus</span></div></div>'
     +'<p class="sgi-how">'+(two?'Tekan <kbd>←</kbd> atau <kbd>→</kbd> di keyboard, atau klik kotaknya.':'Tekan angka <kbd>1</kbd>–<kbd>'+s.bins.length+'</kbd> di keyboard, atau klik kotaknya.')+' Benar berturut-turut menambah kombo.</p>'
     +(best!=null?'<p class="sg-best">Skor terbaikmu <b>'+best+' dari '+n+'</b>'+(A.done.has(i)?'<span class="ok">Lulus</span>':'')+'</p>':'')
     +'<div class="sg-acts">'+timerToggle()+(resOf(i)?'<button class="btn ghost sg-see" type="button">Lihat hasil terakhir</button>':'')+'<button class="btn y sg-go" type="button">'+(best!=null?'Main lagi':'Mulai main')+'<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div></div>';
    bindToggle(); $('.sg-go',panel).addEventListener('click',play); const see=$('.sg-see',panel); if(see) see.addEventListener('click',()=>showRes(i,resOf(i),intro));
    const root=$('.sg',panel); onKey(e=>{ if(!alive(i,root)) return; if(e.key==='Enter'){ e.preventDefault(); play(); } }); };
  function play(){ A.hideCmd(); const order=shuffle(s.items), nt=!!opt().notime; let k=0, score=0, combo=0, top=0, left=s.time, lock=false; const wrong=[];
    panel.innerHTML='<div class="sg sgp"><div class="sg-hud"><span class="tm pg"><i><s id="sgt"></s></i><b id="sgn">1 / '+n+'</b></span>'+(nt?'':'<span class="tclk" id="sgk">⏱ <b id="sgs">'+left+'</b></span>')+'<span id="sgp">⭐ 0</span></div>'
     +(s.ctx?'<p class="sg-ctx">'+esc(s.ctx)+'</p>':'')
     +'<div class="sg-deck"><div class="sg-card b1"></div><div class="sg-card b2"></div><div class="sg-card sgt" id="sgcard"></div></div>'
     +'<div class="sg-bins n'+s.bins.length+'">'+s.bins.map((b,j)=>'<button class="sbin'+(b.c?' '+b.c:'')+'" data-b="'+j+'" type="button"><kbd>'+(b.k==='ArrowLeft'?'←':b.k==='ArrowRight'?'→':b.k)+'</kbd>'+b.n+'<em class="bc">0</em></button>').join('')+'</div>'
     +'<div class="sg-fb" id="sgfb" aria-live="polite"></div></div>';
    const root=$('.sg',panel), card=$('#sgcard',root), fb=$('#sgfb',root);
    const show=()=>{ card.className='sg-card sgt in'; card.innerHTML='<q>'+esc(order[k].t)+'</q>'; $('#sgn',root).textContent=(k+1)+' / '+n; $('#sgt',root).style.width=((k+1)/n*100)+'%'; };
    const hud=()=>{ $('#sgp',root).textContent='⭐ '+score; };
    show();
    const answer=b=>{ if(lock||!alive(i,root)) return; lock=true; const it=order[k], r=b===it.b, btn=$$('.sbin',root)[b];
      btn.classList.remove('hit','miss'); void btn.offsetWidth; btn.classList.add(r?'hit':'miss');
      if(r){ const bc=$('.bc',btn); bc.textContent=+bc.textContent+1; bc.classList.remove('up'); void bc.offsetWidth; bc.classList.add('up'); score++; combo++; top=Math.max(top,combo); fb.className='sg-fb good'; fb.textContent=combo>=3?'Benar! Kombo ×'+combo+' 🔥':'Benar!'; }
      else { combo=0; wrong.push(it); fb.className='sg-fb bad'; fb.innerHTML='<b>Belum tepat.</b> '+esc(it.why); }
      card.className='sg-card sgt '+(r?(two?(b?'go-r':'go-l'):'go-d'):'shake'); hud();
      setTimeout(()=>{ if(!alive(i,root)) return; k++; lock=false; if(k>=n) end(); else show(); },r?420:1500); };
    $$('.sbin',root).forEach(x=>x.addEventListener('click',()=>answer(+x.dataset.b)));
    onKey(e=>{ if(!alive(i,root)) return; const j=s.bins.findIndex(b=>b.k===e.key); if(j>=0){ e.preventDefault(); answer(j); } });
    let tick=null; if(!nt){ const t0=performance.now(); tick=setInterval(()=>{ if(!alive(i,root)){ clearInterval(tick); return; }
      left=Math.max(0,s.time-(performance.now()-t0)/1000); $('#sgs',root).textContent=Math.ceil(left);
      $('#sgk',root).classList.toggle('low',left<10); if(left<=0){ clearInterval(tick); for(let j=k;j<n;j++) wrong.push(order[j]); end(true); } },100); }
    function end(timeout){ clearInterval(tick); if(offKey) offKey(); const bst=A.st.best||(A.st.best={}); bst[i]=Math.max(bst[i]||0,score); A.save();
      const pass=score>=s.pass, st3=score>=n-1?3:pass?2:1;
      const miss=n-score, more=wrong.length-3;
      const R={pass,tag:s.tag,v:score,of:n,stars:st3,
        title:pass?(st3===3?'Luar biasa!':'Mantap, kamu lulus!'):timeout?'Waktu habis!':score>=s.pass-2?'Hampir lulus!':'Ayo coba lagi!',
        sub:pass?'Kamu memilah dengan tepat. Lanjut ke materi berikutnya.':'Perlu '+s.pass+' benar untuk lulus. Baca catatannya, lalu coba lagi.',
        stats:[[score,'Benar','g'],[miss,timeout?'Salah/terlewat':'Salah','r'],['×'+top,'Kombo terbaik','o']],
        nh:'Yang perlu diingat',badge:wrong.length,notes:wrong.slice(0,3).map(w=>({q:w.t,p:w.why})),
        more:more>0?'+'+more+' catatan lain. Main lagi untuk melihatnya.':'',perfect:['Semua jawaban benar!','Tidak ada yang salah. Kamu sudah paham materi ini.']};
      saveRes(i,R); showRes(i,R,play,true);
      if(pass){ ok(i); A.speak(s.who,'Keren, skormu '+score+' dari '+n+'! Lanjut ke materi berikutnya, ya.',true); }
      else A.speak(s.who,'Hampir! Baca alasan yang salah, lalu coba sekali lagi.',true); }
  }
  if(resOf(i)) showRes(i,resOf(i),intro); else intro(); }

/* =================== DETEKTIF KELUHAN =================== */
function detect(s){ const i=A.st.i, was=A.done.has(i), got=new Set(was?s.fields.map(f=>f.id):(A.st.seen[i]||[]));
  const fIdx=id=>s.fields.findIndex(f=>f.id===id);
  let segN=0; const segs=s.story.map(p=>typeof p==='string'?esc(p):'<span role="button" tabindex="0" class="dseg '+(p.f?'f':'x')+(p.f&&got.has(p.f)?' got c'+fIdx(p.f):'')+'" data-s="'+(segN++)+'">'+esc(p.t)+'</span>').join('');
  const parts=s.story.filter(p=>typeof p!=='string');
  panel.innerHTML='<div class="dg">'+H(s)+A.cmd(s.lead,was)
   +'<div class="dg-wrap"><div class="dstory"><span class="dlab">Cerita Bu Leia</span><p>'+segs+'</p><div class="dg-fb" id="dgfb" aria-live="polite">'+(was?'<b>'+esc(s.done)+'</b>':'Ketuk kalimat yang menurutmu penting.')+'</div></div>'
   +'<div class="pkb2"><h4>Perintah Kerja Bengkel<small>PKB · Bu Leia</small></h4>'+s.fields.map((f,j)=>{ const p=parts.find(x=>x.f===f.id);
     return '<button type="button" class="pf c'+j+(got.has(f.id)?' got':'')+'" data-f="'+f.id+'" disabled><span class="pl">'+f.n+'</span><span class="pv">'+(got.has(f.id)?esc(p.t):'…')+'</span></button>'; }).join('')
   +'<p class="pkb-n" id="dgn">'+got.size+' dari '+s.fields.length+' kolom terisi</p></div></div></div>';
  const root=$('.dg',panel), fb=$('#dgfb',root); let sel=null;
  const pick=on=>$$('.pf',root).forEach(b=>{ b.disabled=!on||b.classList.contains('got'); b.classList.toggle('pick',on&&!b.classList.contains('got')); });
  $$('.dseg',root).forEach(b=>b.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); b.click(); } }));
  $$('.dseg',root).forEach(b=>b.addEventListener('click',()=>{ if(b.classList.contains('got')||b.classList.contains('nope')) return;
    $$('.dseg',root).forEach(x=>x.classList.remove('sel')); b.classList.add('sel'); sel=parts[+b.dataset.s];
    fb.className='dg-fb'; fb.innerHTML='Kalimat dipilih. <b>Masukkan ke kolom PKB yang mana?</b>'; pick(true); }));
  $$('.pf',root).forEach(b=>b.addEventListener('click',()=>{ if(!sel) return; const segB=$('.dseg.sel',root);
    if(sel.x){ segB.classList.remove('sel'); segB.classList.add('nope'); fb.className='dg-fb bad'; fb.innerHTML='<b>Bukan info untuk PKB.</b> '+esc(sel.x); sel=null; pick(false); return; }
    if(sel.f!==b.dataset.f){ b.classList.remove('shk'); void b.offsetWidth; b.classList.add('shk'); fb.className='dg-fb bad'; fb.innerHTML='<b>Belum cocok.</b> Baca lagi kalimatnya: ini menjelaskan apa tentang keluhannya?'; return; }
    const j=fIdx(sel.f); got.add(sel.f); A.st.seen[i]=[...got]; A.save();
    segB.classList.remove('sel'); segB.classList.add('got','c'+j); b.classList.add('got','fill'); $('.pv',b).textContent=sel.t; sel=null; pick(false);
    $('#dgn',root).textContent=got.size+' dari '+s.fields.length+' kolom terisi';
    fb.className='dg-fb good'; fb.innerHTML='<b>Tepat!</b> Tercatat di kolom "'+esc(s.fields[j].n)+'".';
    if(got.size===s.fields.length){ ok(i); A.cmdOk('PKB lengkap. Lanjut!'); fb.innerHTML='<b>'+esc(s.done)+'</b>'; A.speak('leia','Iya, betul semua catatannya. Tolong dicek cepat ya, Mbak.',true); } })); }

/* =================== JAGA EMOSI LEIA =================== */
function branch(s){ const i=A.st.i; let r=0, emo=s.emo, path=[], last=s.say;
  const side=()=>'<aside class="lside"><div class="lface"><i></i><b>'+emoFace(emo)+'</b></div><strong>Bu Leia</strong><span class="lemo">'+emoTxt(emo)+'</span>'
    +meter(emo,'Emosi')+'<div class="lsay" id="lsay">'+esc(last)+'</div></aside>';
  const leiaSay=t=>{ last=t; const b=$('#lsay',panel); if(b){ b.textContent=t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } };
  function round(){ const R=s.rounds[r];
    panel.innerHTML='<div class="bg2" style="--ec:'+emoCol(emo)+'">'+side()+'<div class="bmain">'+H(s)+(r===0?A.cmd(s.lead,A.done.has(i)):'')
     +'<div class="bg-rd">'+s.rounds.map((x,k)=>'<span class="'+(k<r?(path[k].ok?'g':'b'):k===r?'c':'')+'">Ronde '+(k+1)+'</span>').join('')+'</div>'
     +'<p class="q bg-q">'+esc(R.q)+'</p><div class="opts">'+R.o.map((o,k)=>'<button class="opt" data-k="'+k+'" type="button"><span class="k">'+'ABC'[k]+'</span>'+esc(o.t)+'</button>').join('')+'</div>'
     +'<div id="fb"></div></div></div>';
    if(r>0) leiaSay(R.q.replace(/^"|"$/g,''));
    const root=$('.bg2',panel);
    $$('.opt',root).forEach(b=>b.addEventListener('click',()=>{ const o=R.o[+b.dataset.k]; $$('.opt',root).forEach(x=>x.disabled=true);
      b.classList.add(o.ok?'good':'bad'); emo=Math.max(5,Math.min(100,emo+o.d)); path.push({ok:!!o.ok,d:o.d,t:o.t,fb:o.fb}); setMeter(root,emo);
      root.classList.remove('calm','hot'); void root.offsetWidth; root.classList.add(o.d<0?'calm':'hot'); leiaSay(o.r);
      $('#fb',root).innerHTML='<div class="fb '+(o.ok?'good':'bad')+'"><b>'+(o.d<0?'Emosi Leia turun.':'Emosi Leia naik.')+'</b> '+esc(o.fb)+'</div>'
       +'<button class="btn qnext" id="brn" type="button">'+(r+1<s.rounds.length?'Ronde berikutnya':'Lihat akhir cerita')+'<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>';
      $('#brn',root).addEventListener('click',()=>{ r++; if(r<s.rounds.length) round(); else end(); }); })); }
  function end(){ A.hideCmd(); const good=emo<=s.goodMax, E=good?s.good:s.bad, firstBad=path.findIndex(p=>!p.ok), nOk=path.filter(p=>p.ok).length, nR=path.length;
    const R={pass:good,tag:s.tag,v:nOk,of:nR,unit:'dari '+nR+' tepat',stars:good?(nOk===nR?3:2):1,title:E.t,sub:E.d,
      stats:[[nOk,'Menenangkan','g'],[nR-nOk,'Memancing emosi','r'],[emoFace(emo)+' '+emoTxt(emo),'Emosi akhir','o']],
      nh:'Jejak responmu',ni:'💬',notes:path.map((p,k)=>({ok:p.ok,q:'Ronde '+(k+1)+': '+(p.t||''),p:p.fb||''})),again:'Main dari awal'};
    saveRes(i,R); if(good) ok(i);
    const restart=()=>{ r=0; emo=s.emo; path=[]; last=s.say; round(); };
    showRes(i,R,restart,true,firstBad>=0?['Ulangi dari ronde '+(firstBad+1),()=>{ path=path.slice(0,firstBad); emo=Math.max(5,Math.min(100,s.emo+path.reduce((a,p)=>a+p.d,0))); r=firstBad; last=s.say; round(); }]:null);
    A.speak('leia',good?'Terima kasih, Mbak. Saya jadi tenang.':'Saya masih kecewa dengan pelayanannya.',true); }
  if(resOf(i)) showRes(i,resOf(i),()=>{ r=0; emo=s.emo; path=[]; last=s.say; round(); }); else round(); }

/* =================== TELEPON BERDERING =================== */
function phone(s){ const i=A.st.i; let ring=0, missed=0, rt=null;
  const PH='<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.2c1.1.4 2.3.6 3.6.6a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.6 3.6a1 1 0 0 1-.3 1z"/></svg>';
  const card=(st,extra)=>'<div class="pcard '+st+'"><small>'+(st==='ringing'?'Panggilan masuk':'Tersambung <b id="pct">00:00</b>')+'</small><div class="pav"></div><b>'+esc(s.caller)+'</b><small>'+esc(s.sub)+'</small>'+extra+'</div>';
  function ringing(){ ring=0;
    panel.innerHTML='<div class="pg">'+H(s)+A.cmd(s.lead,A.done.has(i))+'<div class="pg-wrap">'
     +card('ringing','<div class="prings">'+[1,2,3].map(k=>'<span>'+k+'</span>').join('')+'</div><small id="pmsg">'+(missed?'Leia menelepon lagi…':'Angkat sebelum dering ketiga')+'</small><div class="pbtns"><span class="pno">✕</span><button class="pc-ans" type="button" aria-label="Angkat telepon">'+PH+'</button></div>')
     +'<div class="pside"><p class="lead" style="margin:0">'+(missed?'Panggilan tadi tak terjawab. Pelanggan yang tidak dilayani cepat bisa pindah ke bengkel lain.':'Telepon di meja layanan berdering. Seorang SA harus cepat tanggap.')+'</p>'+timerToggle()+'</div></div></div>';
    bindToggle(); const root=$('.pg',panel);
    const step=()=>{ if(!alive(i,root)){ clearInterval(rt); return; } ring++; const sp=$$('.prings span',root); sp.forEach((x,k)=>x.classList.toggle('on',k<ring));
      $('.pcard',root).classList.remove('buzz'); void root.offsetWidth; $('.pcard',root).classList.add('buzz');
      A.speak('leia','Kring… kring… ('+ring+')',false);
      if(ring>3){ clearInterval(rt); missed++; $('#pmsg',root).textContent='Tak terjawab'; setTimeout(()=>{ if(alive(i,root)) ringing(); },1200); } };
    clearInterval(rt); step(); rt=setInterval(step,1600);
    $('.pc-ans',root).addEventListener('click',()=>{ clearInterval(rt); call(Math.min(ring,3)); }); }
  function call(at){ A.hideCmd(); const nt=!!opt().notime; let k=0, first=0, ontime=0, tries=0, tt=null, sec=0;
    panel.innerHTML='<div class="pg">'+H(s)+'<div class="pg-wrap">'+card('live','<div class="pwave"><i></i><i></i><i></i><i></i><i></i></div>')
     +'<div class="pside"><div class="pstg">'+s.steps.map((x,j)=>'<span data-j="'+j+'">'+x.n+'</span>').join('')+'</div>'
     +'<div class="ptm'+(nt?' off':'')+'"><i><s id="ptt"></s></i><b id="pts"></b></div><div id="pq"></div></div></div></div>';
    const root=$('.pg',panel); const clk=setInterval(()=>{ if(!alive(i,root)){ clearInterval(clk); return; } sec++; $('#pct',root).textContent='00:'+String(sec).padStart(2,'0'); },1000);
    function show(){ const S2=s.steps[k]; let miss=0, late=false;
      $$('.pstg span',root).forEach((x,j)=>{ x.className=j<k?'d':j===k?'c':''; });
      $('#pq',root).innerHTML='<p class="q">'+esc(S2.q)+'</p><div class="opts">'+S2.o.map((o,j)=>'<button class="opt" data-k="'+j+'" type="button"><span class="k">'+'ABC'[j]+'</span>'+esc(o.t)+'</button>').join('')+'</div><div id="fb"></div>';
      A.speak('leia',S2.q.replace(/^Leia: "|"$/g,''),true);
      clearInterval(tt); if(!nt){ const t0=performance.now(); tt=setInterval(()=>{ if(!alive(i,root)){ clearInterval(tt); return; } const left=Math.max(0,s.time-(performance.now()-t0)/1000);
        $('#pts',root).textContent=Math.ceil(left)+' dtk'; $('#ptt',root).style.width=(left/s.time*100)+'%'; $('.ptm',root).classList.toggle('low',left<5);
        if(left<=0){ clearInterval(tt); late=true; $('#fb',root).innerHTML='<div class="fb bad"><b>Waktu habis.</b> Leia menunggu jawabanmu, segera pilih.</div>'; } },100); }
      $$('.opt',$('#pq',root)).forEach(b=>b.addEventListener('click',()=>{ const o=S2.o[+b.dataset.k]; tries++;
        if(o.ok){ clearInterval(tt); $$('.opt',root).forEach(x=>x.disabled=true); b.classList.add('good'); if(!miss) first++; if(!late) ontime++;
          $('#fb',root).innerHTML='<div class="fb good"><b>Tepat!</b> '+esc(o.fb)+'</div>'; setTimeout(()=>{ if(!alive(i,root)) return; k++; if(k<s.steps.length) show(); else end(); },1300); }
        else { miss++; b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); b.disabled=true; $('#fb',root).innerHTML='<div class="fb bad"><b>Kurang tepat.</b> '+esc(o.fb)+' Coba lagi.</div>'; } })); }
    function end(){ clearInterval(clk); clearInterval(tt); const n=s.steps.length, fast=at<=2&&!missed, pts=(fast?1:0)+first+(nt?n:ontime), max=1+n*2, st3=pts>=max-1?3:pts>=max*0.6?2:1;
      const R={pass:true,tag:s.tag,v:pts,of:max,unit:'dari '+max+' poin',stars:st3,title:st3===3?'Telepon tertangani!':'Telepon selesai',
        sub:st3===3?'Cepat, tepat, dan tidak membuat pelanggan menunggu.':'Leia terlayani. Masih ada yang bisa lebih cepat atau tepat.',
        stats:[[missed?missed+'× lewat':'Ke-'+at,'Dering diangkat',fast?'g':'r'],[first+'/'+n,'Tepat pertama',first===n?'g':'r'],[nt?'∞':ontime+'/'+n,'Tepat waktu','o']],
        nh:'Penilaian telepon',ni:'📞',notes:[
          {ok:fast,q:missed?'Sempat tak terjawab '+missed+'×':'Diangkat di dering ke-'+at,p:'Cepat tanggap: angkat sebelum dering ketiga.'},
          {ok:first===n,q:first+' dari '+n+' tepat pada percobaan pertama',p:'Respons yang tepat tanpa coba-coba.'}]
          .concat(nt?[]:[{ok:ontime===n,q:ontime+' dari '+n+' dijawab tepat waktu',p:'Pelanggan tidak dibiarkan menunggu.'}]),again:'Ulangi telepon'};
      saveRes(i,R); showRes(i,R,()=>{ missed=0; ringing(); },true);
      ok(i); A.speak('leia','Terima kasih, Mbak Zoe. Saya tunggu teleponnya.',true); }
    show(); }
  if(resOf(i)) showRes(i,resOf(i),()=>{ missed=0; ringing(); }); else ringing(); }

/* =================== CHAT BEBAS =================== */
const RX={
 greet:/\b(selamat (pagi|siang|sore|malam)|halo|hai|assalamualaikum|permisi)\b/, name:/\b(bu|ibu|leia|kak|bunda)\b/,
 emp:/(maaf|mengerti|paham|memahami|menyesal|tidak nyaman|ketidaknyamanan|kecewa|kesal|capek|lama menunggu|menunggu lama)/,
 jar:/(kondensor|freon|kompresor|extra fan|ekstra fan|tekanan)/, expl:/(artinya|yaitu|yakni|maksudnya|semacam|seperti|alias|bagian yang)/,
 plain:/(kipas|pendingin|angin|dingin|rusak|mati|panas|komponen|bagian)/,
 act:/(ganti|diganti|perbaiki|diperbaiki|kerjakan|dikerjakan|cek|dicek|periksa|diperiksa|pasang|dipasang|tangani|ditangani)/,
 time:/(\d+\s*(menit|jam)|setengah jam|sejam|satu jam|hari ini|sore ini|siang ini|jam \d+|pukul \d+)/,
 cost:/(rp|ribu|biaya|harga|350|bayar|tagihan)/, agree:/(setuju|persetujuan|izin|boleh|berkenan|disetujui|bersedia|konfirmasi)/,
 fol:/(kabari|kabarin|kabar|hubungi|menghubungi|telepon|telpon|nelpon|wa\b|whatsapp|chat|infokan|informasikan|sms)/, when:/(nanti|setelah|begitu|kalau|jika|selesai|siap|sudah)/,
 bad:/(bukan salah|salah (ibu|bu|anda)|bukan tanggung jawab|harus sabar|sabar (saja|aja)|tanya (ke |langsung )?(ke )?mekanik|pasti beres|tenang dulu|terserah|bukan urusan|ibu yang salah)/
};
const CRIT=[
 {id:'sapa',n:'Sapa & sebut nama',tip:'Awali dengan salam dan sebut nama pelanggan, misalnya "Selamat siang, Bu Leia".',f:t=>RX.greet.test(t)&&RX.name.test(t)},
 {id:'emp',n:'Empati / minta maaf',tip:'Akui perasaan pelanggan dulu, misalnya "Mohon maaf Ibu sudah menunggu lama".',f:t=>RX.emp.test(t)},
 {id:'ter',n:'Terjemahkan istilah Rian',tip:'Ganti istilah teknis dengan bahasa sehari-hari, misalnya "kipas pendingin AC-nya rusak".',f:t=>RX.plain.test(t)&&(!RX.jar.test(t)||RX.expl.test(t)),turn:1},
 {id:'sol',n:'Solusi + waktu',tip:'Sebutkan tindakan dan perkiraan waktunya, misalnya "kipasnya diganti, sekitar 45 menit".',f:t=>RX.act.test(t)&&RX.time.test(t)},
 {id:'cost',n:'Biaya jelas & minta persetujuan',tip:'Sebutkan biayanya dan minta persetujuan, misalnya "biayanya Rp350 ribu, apakah Ibu setuju?".',f:t=>RX.cost.test(t)&&RX.agree.test(t)},
 {id:'fol',n:'Tindak lanjut jelas',tip:'Sebutkan kapan dan lewat apa pelanggan dikabari, misalnya "begitu selesai saya telepon Ibu".',f:t=>RX.fol.test(t)&&RX.when.test(t)}
];
const CHAT=[
 {pre:[['leia','Mbak, katanya cuma servis AC, kok dari pagi belum selesai juga? Saya sudah nunggu tiga jam!']],
  reply:(m,bad)=>bad?['Kok malah begitu jawabnya?!',+15]:m.emp?['Ya sudah, tolong dicek ya. Saya sudah capek nunggu.',-15]:['Iya, tapi saya cuma mau tahu kenapa lama sekali.',+5]},
 {pre:[['rian','Zoe, AC Bu Leia: kompresornya normal, tapi extra fan kondensor mati, jadi tekanan freon naik. Harus ganti fan.'],['leia','Saya nggak ngerti istilahnya. Intinya mobil saya kenapa?']],
  reply:(m,bad,t)=>bad?['Kok saya yang disalahkan?',+15]:RX.jar.test(t)&&!RX.expl.test(t)?['Maksudnya apa itu? Saya makin bingung, Mbak.',+10]:m.ter?['Oh, jadi kipasnya yang rusak. Oke, saya paham.',-10]:['Hmm, jadi rusaknya di mana sebenarnya?',+5]},
 {pre:[['rian','Part kipasnya ada, Rp350 ribu sudah termasuk jasa. Pengerjaan sekitar 45 menit.'],['leia','Terus berapa lama lagi? Biayanya nambah nggak?']],
  reply:(m,bad)=>bad?['Jawabannya kok begitu, Mbak?',+15]:m.sol&&m.cost?['Oke, Rp350 ribu ya. Saya setuju, silakan dikerjakan.',-15]:m.sol?['Waktunya oke. Tapi biayanya berapa? Saya belum setuju lho.',+5]:m.cost?['Biayanya oke. Tapi selesainya jam berapa?',+5]:['Mbak belum jawab pertanyaan saya.',+10]},
 {pre:[['leia','Saya pulang dulu ya, rumah saya dekat. Nanti saya tahu mobilnya selesai dari mana?']],
  reply:(m,bad)=>bad?['Ya sudah, terserah.',+10]:m.fol?['Siap, saya tunggu kabarnya. Terima kasih, Mbak!',-15]:['Jadi saya harus nunggu kabar dari mana?',+5]}
];
function chat(s){ const i=A.st.i;
  if(A.done.has(i)&&A.st.chat){ report(A.st.chat,false); return; }
  /* Chat Bebas di meja SA: monitor menampilkan grup chat, keyboard + tangan bergerak saat siswa mengetik, Enter mengirim */
  let t=0, emo=70, met={}, badHit=null, log=[], mine=[], busy=true, sim=null, box=null, txt=null, turnEl=null;
  const NM={leia:'Bu Leia',rian:'Rian · Mekanik'};
  const DOTS='<em class="ty-tdots" aria-hidden="true"><i></i><i></i><i></i></em>';
  const hold=A.deskOn(i);
  hold.innerHTML='<div class="ty"></div>'
   +'<aside class="cxs cxl"><span class="tag">'+esc(s.tag)+'</span><h3>Balas grup chat</h3><p>'+esc(s.lead)+'</p>'
   +'<p class="cx-how1">Klik layar, ketik, lalu tekan <kbd>Enter</kbd></p>'
   +'<div class="cx-sug"><div class="cx-sh"><i>💡</i>Saran ketikan<em id="cxt2">balasan 1</em></div><div class="cx-chips" id="cxchips"></div>'
   +'<button class="cx-tip" id="cxtip" type="button">Lihat petunjuk</button><p class="cx-tiptx" id="cxtiptx" hidden></p></div>'
   +'<div class="cx-turn"><b id="cxt">1</b><span>dari '+CHAT.length+' balasan</span></div></aside>'
   +'<aside class="cxs cxr crub"><h3>Lembar nilai</h3><p>Kriteria menyala setelah balasanmu dikirim.</p>'+meter(emo)
   +CRIT.map(c=>'<div class="cr2" data-c="'+c.id+'"><span class="ck"></span>'+c.n+'</div>').join('')
   +'<div class="cr2 av" data-c="bad"><span class="ck"></span>Hindari menyalahkan & janji kosong</div></aside>';
  /* saran ketikan: yang sebaiknya ada di balasan ini, dicentang langsung saat siswa mengetik */
  const TT=[['sapa','emp'],['ter'],['sol','cost'],['fol']];
  let lastSug='';
  const sugg=typed=>{ const low=(typed||'').toLowerCase(), ids=TT[Math.min(t,TT.length-1)];
    const html=ids.map(id=>{ const c=CRIT.find(x=>x.id===id), on=!!typed&&c.f(low); return '<span class="cx-chip'+(on?' ok':'')+'"><b>'+(on?'✓':'')+'</b>'+c.n+'</span>'; }).join('')
      +(RX.bad.test(low)?'<span class="cx-chip warn"><b>!</b>Hindari kalimat menyalahkan</span>':'');
    if(html!==lastSug){ const el=$('#cxchips',hold); if(el) el.innerHTML=html; lastSug=html; } };
  const showTip=()=>{ const low=(sim&&$('.cx-in .ty-txt',hold)?$('.cx-in .ty-txt',hold).textContent:'').toLowerCase(), ids=TT[Math.min(t,TT.length-1)];
    const miss=ids.map(id=>CRIT.find(x=>x.id===id)).find(c=>!c.f(low)); const p=$('#cxtiptx',hold);
    p.textContent=miss?miss.tip:'Saran untuk balasan ini sudah terpenuhi. Tekan Enter untuk kirim!'; p.hidden=false; p.classList.remove('in'); void p.offsetWidth; p.classList.add('in');
    if(sim) sim.focus(); };
  $('#cxtip',hold).addEventListener('click',showTip);
  const live=()=>A.st.i===i&&hold.isConnected&&!hold.hidden&&document.body.classList.contains('desk-on');
  /* isi monitor: kerangka dibuat sekali, baris ketikan diperbarui tiap tombol */
  const screen=(scr,typed)=>{ if(!box||!scr.contains(box)){
      scr.innerHTML='<div class="ty-app cx"><header><i class="ty-dots"><b></b><b></b><b></b></i><span>Grup · Servis AC Bu Leia</span><em id="cxturn">Balasan 1 dari '+CHAT.length+'</em></header>'
       +'<div class="ty-chat cx-chat"></div><div class="ty-type ty-free cx-in"><span class="ty-lab">Balasanmu sebagai Zoe · Enter untuk kirim</span><p class="ty-txt"></p></div></div>';
      box=$('.cx-chat',scr); txt=$('.cx-in .ty-txt',scr); turnEl=$('#cxturn',scr); }
    txt.innerHTML=(typed?esc(typed):'<span class="ty-ph">'+(busy?'Tunggu balasan dulu…':'Ketik balasanmu di sini…')+'</span>')+'<span class="cur"> </span>';
    const ib=txt.parentNode; ib.scrollTop=ib.scrollHeight; sugg(typed); };
  const add=(w,t2)=>{ const p=document.createElement('p');
    if(w==='me'){ p.className='ty-msg out ty-new'; p.innerHTML='<span>Zoe (kamu)</span>'+esc(t2); }
    else if(w==='sys'){ p.className='cx-sys ty-new'; p.textContent=t2; }
    else { p.className='ty-msg in ty-new'+(w==='rian'?' rn':''); p.innerHTML=DOTS+'<span class="tx"><span>'+NM[w]+'</span>'+esc(t2)+'</span>'; }
    box.appendChild(p); box.scrollTop=box.scrollHeight; setTimeout(()=>{ if(box) box.scrollTop=box.scrollHeight; },900); return p; };
  const say=(arr,done)=>{ let k=0; const nx=()=>{ if(!live()) return; if(k>=arr.length){ done&&done(); return; } const [w,t2]=arr[k++];
      add(w,t2); log.push([w,t2]); if(w==='leia') A.speak('leia',t2,true); setTimeout(nx,1100+Math.min(1600,t2.length*16)); }; setTimeout(nx,350); };
  const lockIn=on=>{ busy=on; hold.classList.toggle('busy',on); if(sim){ sim.lock(on); if(!on) sim.focus(); } };
  const paint=hit=>{ CRIT.forEach(c=>{ const el=$('[data-c="'+c.id+'"]',hold); el.classList.toggle('ok',!!met[c.id]); if(hit&&hit[c.id]){ el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } });
    const b=$('[data-c="bad"]',hold); b.classList.toggle('warn',!!badHit); b.classList.toggle('ok',!badHit&&mine.length>0); };
  const submit=v=>{ add('me',v); mine.push(v); log.push(['zoe',v]);
    const low=v.toLowerCase(), hit={}; CRIT.forEach(c=>{ if((c.turn==null||t===c.turn)&&c.f(low)){ if(!met[c.id]) hit[c.id]=1; met[c.id]=1; } });
    const bad=RX.bad.exec(low); if(bad) badHit=bad[0]; paint(hit);
    /* balasan Leia ditentukan oleh isi pesan ini saja */
    const turnMet=Object.fromEntries(CRIT.map(c=>[c.id,(c.turn==null||t===c.turn)&&c.f(low)]));
    const [rep,d]=CHAT[t].reply(turnMet,!!bad,low);
    lockIn(true);
    say([['leia',rep]],()=>{ emo=Math.max(5,Math.min(100,emo+d)); setMeter(hold,emo); t++;
      if(t<CHAT.length){ turnEl.textContent='Balasan '+(t+1)+' dari '+CHAT.length; $('#cxt',hold).textContent=t+1; $('#cxt2',hold).textContent='balasan '+(t+1); $('#cxtiptx',hold).hidden=true; lastSug=''; sugg(''); say(CHAT[t].pre,()=>lockIn(false)); }
      else finish(); }); };
  sim=TypingSim.mount(hold,{ty:'ext'},{screen,send:raw=>{ if(busy) return false; const v=raw.replace(/\s+/g,' ').trim();
    if(v.length<8){ A.toast('Tulis balasan yang lengkap dulu, ya',true); return false; } submit(v); return true; }});
  sim.lock(true); sim.enter();
  say(CHAT[0].pre,()=>lockIn(false));
  function finish(){ const score=CRIT.filter(c=>met[c.id]).length, bestI=mine.map(m=>CRIT.filter(c=>c.f(m.toLowerCase())).length).reduce((a,v,k,arr)=>v>arr[a]?k:a,0);
    const res={met,bad:badHit,emo,score,best:mine[bestI]||'',log,t:Date.now()}; A.st.chat=res; A.st.ans=A.st.ans||{}; A.st.ans[i]=mine; A.save();
    add('sys','Percakapan selesai. Menyiapkan rapor…');
    setTimeout(()=>{ if(!live()) return; A.deskOff(); ok(i); report(res,true); },1800); }
  function report(C,fresh){ const sc=Math.max(0,C.score-(C.bad?1:0)), st3=sc>=6?3:sc>=4?2:1, miss=CRIT.filter(c=>!C.met[c.id]), calm=C.emo<=40;
    const R={pass:true,tag:s.tag,v:C.score,of:CRIT.length,unit:'dari '+CRIT.length+' kriteria',stars:st3,
      title:calm?'Leia pulang dengan tenang':'Leia masih ragu',sub:'Penilaian otomatis dari kata dan pola kalimatmu.',
      stats:[[C.score+'/'+CRIT.length,'Kriteria','g'],[emoFace(C.emo)+' '+emoTxt(C.emo),'Emosi Leia','o'],[C.bad?'Ada':'Tidak ada','Kalimat menyalahkan',C.bad?'r':'g']],
      nh:'Lembar nilai',ni:'📝',notes:CRIT.map(c=>({ok:!!C.met[c.id],q:c.n})).concat([{ok:!C.bad,q:C.bad?'Menyalahkan: "'+C.bad+'"':'Tanpa menyalahkan'}]),
      extra:'<div class="sgr-tips">'+(C.best?'<div class="rbest"><small>Kalimat terbaikmu</small>"'+esc(C.best)+'"</div>':'')
        +'<div class="rtip"><small>'+(miss.length?'Coba perbaiki':'Pertahankan')+'</small>'+(miss.length?esc(miss[0].tip):'Semua kriteria terpenuhi. Kamu siap menghadapi Kasus Akhir!')+'</div></div>',
      again:'Ulangi chat'};
    saveRes(i,R); showRes(i,R,()=>{ A.st.chat=null; A.save(); chat(s); },fresh); }
}

/* =================== KASUS AKHIR (Tahap 3) =================== */
/* empat keputusan bernilai 0-2, tanpa coba lagi; suasana Leia berubah tiap pilihan */
const SCL=['Kurang tepat','Cukup','Sangat tepat'];
function caseG(s){ const i=A.st.i, N=s.ds.length;
  const C=A.st.case||(A.st.case={pick:{},log:{},emo:s.emo});
  let last=s.ds[0].say;
  const side=()=>'<aside class="lside"><div class="lface"><i></i><b>'+emoFace(C.emo)+'</b></div><strong>Bu Leia</strong><span class="lemo">'+emoTxt(C.emo)+'</span>'
    +meter(C.emo,'Emosi')+'<div class="lsay" id="lsay">'+esc(last)+'</div></aside>';
  const leiaSay=t=>{ last=t; const b=$('#lsay',panel); if(b){ b.textContent=t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } };
  const total=()=>Object.values(C.log).reduce((a,v)=>a+v,0);
  const rd=k=>'<div class="bg-rd cs-rd">'+s.ds.map((d,j)=>{ const g=C.log[j]; return '<span class="'+(g!=null?'s'+g:j===k?'c':'')+'">'+(j+1)+'. '+d.lb+'</span>'; }).join('')+'</div>';
  function round(){ const k=s.ds.findIndex((d,j)=>C.log[j]==null); if(k<0) return summary(); const d=s.ds[k]; last=d.say;
    panel.innerHTML='<div class="bg2 cs" style="--ec:'+emoCol(C.emo)+'">'+side()+'<div class="bmain">'
     +'<span class="tag">'+esc(s.tag)+' · Keputusan '+(k+1)+' dari '+N+'</span><h2 class="h cs-h">'+esc(d.q)+'</h2>'+rd(k)
     +'<div class="opts">'+d.o.map((o,j)=>'<button class="opt" data-k="'+j+'" type="button"><span class="k">'+'ABC'[j]+'</span>'+esc(o.t)+'</button>').join('')+'</div>'
     +'<div id="fb"></div></div></div>';
    if(k===0) A.cmd(s.lead,false); A.speak('leia',d.say.replace(/^“|”$/g,''),true);
    const root=$('.bg2',panel);
    $$('.opt',root).forEach(b=>b.addEventListener('click',()=>{ if(C.log[k]!=null) return; const o=d.o[+b.dataset.k];
      C.pick[k]=+b.dataset.k; C.log[k]=o.sc; C.emo=Math.max(5,Math.min(100,C.emo+(o.sc===2?-22:o.sc===1?-6:12))); A.save(); A.hideCmd();
      $$('.opt',root).forEach(x=>x.disabled=true); b.classList.add(o.sc===2?'good':o.sc===1?'mid':'bad');
      setMeter(root,C.emo); root.classList.remove('calm','hot'); void root.offsetWidth; root.classList.add(o.sc?'calm':'hot'); leiaSay(o.r);
      $('.cs-rd',root).outerHTML=rd(k+1);
      $('#fb',root).innerHTML='<div class="fb cs-fb s'+o.sc+'"><em>'+(o.sc===2?'+2':o.sc===1?'+1':'0')+'</em><div><b>'+SCL[o.sc]+'.</b> '+esc(o.fb)+'</div></div>'
       +'<button class="btn qnext" id="csn" type="button">'+(k+1<N?'Keputusan berikutnya':'Lihat ringkasan kasus')+'<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>';
      $('#csn',root).addEventListener('click',round); })); }
  function summary(){ const t=total(); last=t>=6?'Terima kasih, Mbak. Saya lega mobilnya bisa dipakai besok.':t>=4?'Baik, saya tunggu kabarnya ya.':'Saya masih kecewa, tapi ya sudah.';
    A.markDone(i); A.drawParts(); A.foot();
    panel.innerHTML='<div class="bg2 cs end" style="--ec:'+emoCol(C.emo)+'">'+side()+'<div class="bmain">'
     +'<span class="tag">'+esc(s.tag)+' · Ringkasan</span><h2 class="h cs-h">Empat keputusan selesai</h2>'
     +'<div class="cs-sum"><div class="cs-big"><b>'+t+'</b><span>dari '+(N*2)+' poin</span></div><div class="cs-list">'
     +s.ds.map((d,j)=>{ const g=C.log[j]; return '<div class="s'+g+'"><i>'+(g===2?'✓':g===1?'~':'✕')+'</i><span>'+esc(d.lb)+'</span><em>'+SCL[g]+'</em></div>'; }).join('')+'</div></div>'
     +'<p class="cs-note">Hasil lengkap dan pengiriman ke pengajar ada di bagian akhir. Kasus bisa diulang dari halaman hasil.</p>'
     +'<div class="acts" style="justify-content:flex-start;margin-top:16px"><button class="btn y" id="csgo" type="button">Lanjut: pesan penutup<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div></div></div>';
    $('#csgo',panel).addEventListener('click',()=>A.go(i+1)); }
  round(); }

/* pesan penutup lewat WhatsApp di meja SA: satu pesan, dinilai lima kriteria */
const WCRIT=[
 {id:'sapa',n:'Sapa & sebut nama',f:t=>RX.greet.test(t)&&RX.name.test(t)},
 {id:'info',n:'Kabar mobil sudah selesai',f:t=>/(selesai|sudah siap|siap diambil|bisa diambil|sudah beres|sudah jadi|sudah bisa)/.test(t)},
 {id:'jelas',n:'Jelaskan perbaikannya',f:t=>/(bearing|laher|roda belakang|dengung|diganti|ganti|perbaik)/.test(t)},
 {id:'maaf',n:'Maaf atau terima kasih',f:t=>/(maaf|terima kasih|makasih|kesabaran|sabar menunggu)/.test(t)},
 {id:'lanjut',n:'Tindak lanjut / garansi',f:t=>/(garansi|cek lagi|dicek lagi|hubungi|kabari|jangan ragu|kalau masih|bila masih|jika masih|hati-hati|selamat jalan|perjalanan)/.test(t)}
];
const waScore=n=>n>=4?2:n>=2?1:0;
function wa(s){ const i=A.st.i; let sim=null, box=null, txt=null, busy=false;
  const WC=s.crit?s.crit.map(c=>({id:c[0],n:c[1],sg:c[4]||'',f:t=>new RegExp(c[2]).test(t)&&(!c[3]||new RegExp(c[3]).test(t))})):WCRIT, WHO2=s.who2||'Bu Leia';
  const W=A.st.wa||null;
  const DOTS='<em class="ty-tdots" aria-hidden="true"><i></i><i></i><i></i></em>';
  const hold=A.deskOn(i);
  hold.innerHTML='<div class="ty"></div>'
   +'<aside class="cxs cxl"><span class="tag">'+esc(s.tag)+'</span><h3>'+esc(s.t)+'</h3><p>'+esc(s.lead)+'</p>'
   +'<div class="wa-file">'+s.facts.map(f=>'<div><i>'+f[0]+'</i><span><b>'+esc(f[1])+'</b>'+esc(f[2])+'</span></div>').join('')+'</div>'
   +'<p class="cx-how1">Ketik pesanmu, lalu tekan <kbd>Enter</kbd> untuk kirim</p><div class="wa-help" id="wahelp"></div></aside>'
   +'<aside class="cxs cxr crub"><h3>Yang dinilai</h3><p id="wahint">Klik 💡 saran kata untuk menambahkannya, lalu ubah dengan gayamu. Satu kali kirim.</p>'
   +WC.map((c,j)=>'<div class="cr2" data-c="'+c.id+'" style="--c:'+['#2F6FD6','#0D8BA8','#F27A21','#E0332D','#7A4BD8'][j%5]+'"><span class="ck"></span><span class="cn">'+c.n+'</span>'+(c.sg?'<button type="button" class="ws-c" data-c="'+c.id+'"><i>💡</i>'+esc(c.sg)+'</button>':'')+'</div>').join('')
   +'<div class="wa-res" id="wares" hidden></div></aside>';
  const live=()=>A.st.i===i&&hold.isConnected&&!hold.hidden;
  const screen=(scr,typed)=>{ if(!box||!scr.contains(box)){
      scr.innerHTML='<div class="ty-app cx wa"><header><i class="ty-dots"><b></b><b></b><b></b></i><span>'+esc(s.chat||'WhatsApp · Bu Leia')+'</span><em>'+esc(s.badge||'Pesan penutup')+'</em></header>'
       +'<div class="ty-chat cx-chat"></div><div class="ty-type ty-free cx-in"><span class="ty-lab">Pesanmu sebagai Zoe · Enter untuk kirim</span><p class="ty-txt"></p></div></div>';
      box=$('.cx-chat',scr); txt=$('.cx-in .ty-txt',scr); }
    txt.innerHTML=(typed?esc(typed):'<span class="ty-ph">'+(busy||A.st.wa?'Pesan sudah terkirim.':'Ketik pesan WhatsApp untuk '+WHO2+'…')+'</span>')+'<span class="cur"> </span>'; wsug(scr,typed); };
  /* saran kata di bawah tiap kriteria: tampil bila kriteria belum termuat; klik untuk menambahkan. Kriteria yang sudah termuat berkedip */
  function wsug(scr,typed){ const low=(typed||'').toLowerCase(), sent=busy||!!A.st.wa;
    let one=false; WC.forEach(c=>{ const r=$('[data-c="'+c.id+'"]',hold); if(!r) return; const has=!!typed&&c.f(low), show=!sent&&!has&&!!c.sg&&!one; if(show) one=true; r.classList.toggle('lv',!sent&&has); r.classList.toggle('sg',show); });
    const h=$('#wahint',hold); if(h) h.textContent=sent?'Nilai sudah dikunci setelah pesan dikirim.':'Klik 💡 saran kata untuk menambahkannya, lalu ubah dengan gayamu. Satu kali kirim.'; }
  hold.addEventListener('click',e=>{ const b=e.target.closest('.ws-c'); if(!b||busy||A.st.wa) return; const c=WC.find(x=>x.id===b.dataset.c); if(c&&sim&&sim.insert) sim.insert(c.sg); });
  const add=(w,t2,anim)=>{ const p=document.createElement('p');
    if(w==='me'){ p.className='ty-msg out'+(anim?' ty-new':''); p.innerHTML='<span>Zoe (kamu)</span>'+esc(t2); }
    else if(w==='sys'){ p.className='cx-sys'; p.textContent=t2; }
    else { p.className='ty-msg in'+(anim?' ty-new':''); p.innerHTML=(anim?DOTS:'')+'<span class="tx"><span>'+esc(WHO2)+'</span>'+esc(t2)+'</span>'; }
    box.appendChild(p); box.scrollTop=box.scrollHeight; setTimeout(()=>{ if(box) box.scrollTop=box.scrollHeight; },900); };
  const reply=sc=>s.replies?s.replies[sc]:sc===2?'Wah, terima kasih banyak, Mbak! Penjelasannya jelas. Saya ambil sekarang ya.':sc===1?'Oke, makasih. Jadi sudah bisa diambil ya, Mbak?':'Hmm, maksudnya gimana, Mbak? Mobil saya sudah bisa diambil belum?';
  const waRes=(R,anim)=>{ WC.forEach(c=>{ const el=$('[data-c="'+c.id+'"]',hold); el.classList.toggle('ok',!!R.met[c.id]); if(anim&&R.met[c.id]){ el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } });
    const r=$('#wares',hold); r.hidden=false;
    r.innerHTML='<div class="wa-sc s'+R.sc+'"><b>'+R.sc+'</b><span>dari 2 poin · '+SCL[R.sc]+'</span></div><button class="btn y" id="wago" type="button">'+esc(s.nextT||'Lanjut ke hasil')+'<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>';
    $('#wago',hold).addEventListener('click',()=>A.go(i+1)); };
  sim=TypingSim.mount(hold,{ty:'ext'},{screen,send:raw=>{ if(busy||A.st.wa) return false; const v=raw.replace(/\s+/g,' ').trim();
    if(v.length<15){ A.toast('Tulis pesan yang lengkap dulu, ya',true); return false; }
    const low=v.toLowerCase(), met={}; WC.forEach(c=>{ if(c.f(low)) met[c.id]=1; }); const sc=waScore(Object.keys(met).length);
    busy=true; sim.lock(true); add('me',v,true); A.st.wa={text:v,met,sc,t:Date.now()}; A.save();
    setTimeout(()=>{ if(!live()) return; add('leia',reply(sc),true); if(!s.who2) A.speak('leia',reply(sc),true); waRes(A.st.wa,true); A.markDone(i); A.drawParts(); A.foot(); },900);
    return true; }});
  const SY=s.sys||['17.10','20.45 · Rian: mobil Bu Leia selesai, bearing sudah diganti']; add('sys',SY[0]); add('leia',s.prev,false); if(SY[1]) add('sys',SY[1]);
  if(W){ add('me',W.text,false); add('leia',reply(W.sc),false); busy=true; sim.lock(true); waRes(W,false); }
  sim.enter();
  const tour=force=>{ if(!window.Coach||!live()) return; Coach.run([
    {el:()=>$('.cxl',hold),ic:'📌',t:'Misi kamu',d:'Baca dulu situasinya di sini: siapa yang mengirim pesan dan apa yang ia butuhkan.'},
    {el:()=>$('.wa-file',hold),ic:'🗂️',t:'Fakta penting',d:'Tiga fakta ini sebaiknya ada di balasanmu: jadwal, lama servis, dan batas waktu pelanggan.'},
    {el:()=>$('.dk.active .cx-chat'),ic:'💬',t:'Pesan pelanggan',d:'Pesan '+esc(WHO2)+' dan catatan admin muncul di layar WhatsApp ini.'},
    {el:()=>$('.crub .cr2.sg .ws-c',hold),ic:'💡',t:'Saran kata',d:'Bingung mulai dari mana? Klik saran ini untuk menambahkannya ke pesan, lalu ubah dengan kata-katamu sendiri. Saran berikutnya muncul di kriteria yang belum ada.'},
    {el:()=>$('.dk.active .cx-in'),ic:'⌨️',t:'Ketik di sini',d:'Langsung ketik dengan keyboard, tangan di layar ikut bergerak. Tekan <kbd>Enter</kbd> untuk kirim. Hanya satu kali kirim.'},
    {el:()=>$('.crub',hold),ic:'✅',t:'Yang dinilai',d:'Lima kriteria ini dinilai. Saat kalimatmu sudah memuatnya, sarannya hilang dan titiknya berkedip kuning. Nilai terkunci setelah dikirim.'}
  ],{key:force?null:'wa-'+i,force,doneT:'Mulai mengetik',onEnd:()=>{ if(live()&&sim&&!busy&&!A.st.wa) sim.focus(); }}); };
  const hb=$('#wahelp',hold); if(hb&&window.Coach){ hb.appendChild(Coach.button('Lihat tutorial',()=>tour(true))); }
  if(!W) setTimeout(()=>tour(false),700); }

/* hasil akhir + kirim ke pengajar (format sama dengan web utama: nama, kelas, jawaban1, jawaban2, skor, maks, percobaan, detail) */
const WK='dcc.who';
const who=()=>{ try{ const w=JSON.parse(localStorage.getItem(WK)||'null'); if(w&&w.nama) return w; }catch(e){} return {nama:'',kelas:''}; };
function askWho(cb){ let d=document.getElementById('whoV2');
  if(!d){ document.body.insertAdjacentHTML('beforeend','<dialog class="wdlg" id="whoV2" aria-labelledby="whoV2t"><form method="dialog" id="whoV2f"><span class="ic"><svg viewBox="0 0 24 24"><path d="M4 4h16v12H5.2L4 17.2z"/><path d="M8 9h8M8 12h5"/></svg></span>'
    +'<h3 id="whoV2t">Kirim hasil ke pengajar</h3><p class="sub">Isi namamu supaya hasilmu bisa diterima pengajar.</p>'
    +'<p class="priv"><b>Data yang dikirim:</b> nama, kelas/NIM (jika diisi), jawaban tertulis, skor, dan jumlah percobaan. Data ini hanya untuk penilaian oleh pengajar dan disimpan di lembar kerja pengajar (Google Sheets). Kalau tidak mau mengirim, pilih "Tidak kirim" lalu simpan hasilmu lewat Unduh hasil.</p>'
    +'<label for="whoV2n">Nama</label><input id="whoV2n" autocomplete="name" required minlength="2" maxlength="60"><label for="whoV2k">Kelas / NIM (boleh dikosongkan)</label><input id="whoV2k" maxlength="30">'
    +'<div class="acts"><button class="btn y" type="submit">Kirim hasil</button><button class="btn ghost" id="whoV2x" type="button">Tidak kirim</button></div></form></dialog>');
    d=document.getElementById('whoV2');
    $('#whoV2x',d).addEventListener('click',()=>{ d._cb=null; d.close(); });
    $('#whoV2f',d).addEventListener('submit',e=>{ e.preventDefault(); const n=$('#whoV2n',d).value.trim(); if(n.length<2) return; const w={nama:n,kelas:$('#whoV2k',d).value.trim()};
      try{ localStorage.setItem(WK,JSON.stringify(w)); }catch(x){} const cb=d._cb; d._cb=null; d.close(); if(cb) cb(w); }); }
  const w=who(); $('#whoV2n',d).value=w.nama||localStorage.getItem('dcc.name')||''; $('#whoV2k',d).value=w.kelas||''; d._cb=cb; d.showModal(); setTimeout(()=>$('#whoV2n',d).focus(),50); }
function readJ(k){ try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ return null; } }
/* daftar penilaian: dari peta hari kerja (st.map.list) atau, untuk data lama, dari empat keputusan kasus */
function items(){ const M=A.st.map; if(M&&M.list&&M.list.length) return M.list.map(x=>({lb:x.lb,sc:x.sc}));
  const cs=A.S.find(x=>x.ty==='case'), C=A.st.case; return cs&&C?cs.ds.map((d,j)=>({lb:d.lb,sc:C.log[j]!=null?C.log[j]:0})):[]; }
function payload(w){ const W=A.st.wa, t1=readJ('dcc.v2.t1'), t2=readJ('dcc.v2.t2'), pre=readJ('dcc.pre'), L=items();
  const a1=t1&&t1.ans?Object.values(t1.ans).find(v=>typeof v==='string'&&v.trim()):'';
  const ch=t2&&t2.chat?'Chat Bebas Tahap 2: '+t2.chat.score+'/6':'';
  const M=A.st.map, rep=M?'Reputasi akhir: '+M.rep+'/100':'';
  return {nama:w.nama,kelas:w.kelas,jawaban1:a1||'',jawaban2:W?W.text:'',skor:L.reduce((s,x)=>s+x.sc,0),maks:L.length*2,percobaan:A.st.att||1,
    detail:[pre?'Pretest: '+pre.skor+'/'+pre.maks:'',ch,rep].concat(L.map(x=>x.lb+': '+x.sc)).concat([W?((A.S.find(x=>x.ty==='wa')||{}).lb||'Pesan penutup')+': '+W.sc+'/2':'']).filter(Boolean).join('; ')}; }
function downloadCSV(p){ const keys=['waktu','nama','kelas','jawaban1','jawaban2','skor','maks','percobaan','detail'], row=Object.assign({waktu:new Date().toLocaleString('id-ID')},p);
  const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"', csv='﻿'+keys.join(',')+'\r\n'+keys.map(k=>q(row[k])).join(',');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})); a.download='hasil-'+(p.nama||'siswa').replace(/[^\w-]+/g,'_')+'.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1500); }
/* rincian hasil dikelompokkan per pelanggan supaya ringkas (detail lengkap tetap ikut terkirim) */
const GRP=[['Antrean pagi',['antre']],['Mbak Sari',['sari1','est','sari2']],['Pak Darto',['darto']],['Telepon booking',['tel']],['Koh Hendra',['hendra1','hendra2']],['Bu Leia & eskalasi',['leia0','leia1','leia2','leia3','esk']]];
function groups(){ const M=A.st.map; if(!M||!M.list) return items().map(x=>({ok:x.sc===2,q:x.lb+' · '+SCL[x.sc]}));
  return GRP.map(([n,ks])=>{ const it=M.list.filter(x=>ks.includes(x.k)); if(!it.length) return null; const g=it.reduce((a,x)=>a+x.sc,0), m=it.length*2; return {ok:g===m,q:n+' · '+g+'/'+m}; }).filter(Boolean); }
function final(s){ const i=A.st.i, mi=A.S.findIndex(x=>x.ty==='map'||x.ty==='case'), wi=A.S.findIndex(x=>x.ty==='wa');
  const M=A.st.map, W=A.st.wa, L=items(), dayDone=M?!!M.f.end:(A.st.case&&Object.keys(A.st.case.log).length>=4);
  if(!dayDone||!W){
    panel.innerHTML='<div class="fin-miss"><span class="tag">'+esc(s.tag)+'</span><h2 class="h">Hari kerja belum selesai</h2><p class="lead">Selesaikan dulu bagian yang belum, lalu kembali ke sini untuk melihat skor dan mengirim hasil.</p>'
     +'<div class="fin-todo"><button type="button" class="'+(dayDone?'ok':'')+'" data-go="'+mi+'"><i>'+(dayDone?'✓':'1')+'</i>Hari kerja di bengkel<em>'+(dayDone?'Selesai':'Belum selesai')+'</em></button>'
     +'<button type="button" class="'+(W?'ok':'')+'" data-go="'+wi+'"><i>'+(W?'✓':'2')+'</i>'+((A.S.find(x=>x.ty==='wa')||{}).lb||'Pesan penutup')+'<em>'+(W?'Terkirim':'Belum')+'</em></button></div></div>';
    $$('[data-go]',panel).forEach(b=>b.addEventListener('click',()=>A.go(+b.dataset.go))); return; }
  const t=L.reduce((a,x)=>a+x.sc,0), mx=L.length*2, pct=t/mx, st3=pct>=.75?3:pct>=.5?2:1, fresh=!A.st.finSeen; A.st.finSeen=1; A.st.att=A.st.att||1; A.save();
  const R={pass:true,tag:s.tag,v:t,of:mx,unit:'dari '+mx+' poin',stars:st3,
    title:pct>=.75?'Service Advisor teladan':pct>=.5?'Hari kerja yang baik':'Masih perlu latihan',
    sub:pct>=.75?'Pelanggan puas dan reputasi bengkel naik. Kamu siap menghadapi pelanggan sulit.':pct>=.5?'Sebagian besar pelanggan terlayani dengan baik. Perhatikan catatan yang masih kurang.':'Ulangi hari kerja dan pakai rumus Dengar, Empati, Solusi, Tindak Lanjut.',
    stats:[[t+'/'+mx,'Keputusan',pct>=.75?'g':pct>=.5?'o':'r'],[W.sc+'/2',(A.S.find(x=>x.ty==='wa')||{}).lb||'Pesan penutup',W.sc===2?'g':W.sc===1?'o':'r'],[M?M.rep:A.st.att,M?'Reputasi':'Percobaan','o']],
    nh:'Rincian per pelanggan',ni:'📋',notes:groups().concat([{ok:W.sc===2,q:(A.S.find(x=>x.ty==='wa')||{}).lb?(A.S.find(x=>x.ty==='wa').lb+' · '+W.sc+'/2'):'Pesan penutup · '+W.sc+'/2'}]),
    extra:'<div class="snd" id="snd"><div class="snd-st" id="sndst"></div><div class="snd-acts"><button class="btn y" id="sndgo" type="button">Kirim ke pengajar</button><button class="btn ghost" id="sndl" type="button">Unduh hasil</button></div></div>',
    again:'Ulangi hari kerja'};
  A.markDone(i); A.drawParts(); A.foot();
  const redo=()=>{ A.st.map=null; A.st.case=null; A.st.wa=null; A.st.finSeen=0; A.st.sent=null; A.st.att=(A.st.att||1)+1; [mi,wi,i].forEach(k=>A.done.delete(k)); A.save(); A.drawParts(); A.go(mi); };
  showRes(i,R,redo,fresh);
  const stEl=$('#sndst',panel), btn=$('#sndgo',panel);
  const status=(m,c)=>{ stEl.className='snd-st '+(c||''); stEl.innerHTML=m; };
  const sent=A.st.sent; if(sent&&sent.att===A.st.att) status('<b>✓</b> Hasilmu sudah dikirim ke pengajar atas nama <b>'+esc(sent.nama)+'</b>.','ok'); else status('Hasil belum dikirim. Tekan <b>Kirim ke pengajar</b>.','');
  const send=w=>{ const p=payload(w); status('Mengirim hasil ke pengajar…','');
    if(navigator.onLine===false){ status('Belum terkirim karena tidak ada internet. Coba lagi, atau Unduh hasil lalu serahkan ke pengajar.','err'); return; }
    btn.disabled=true;
    fetch(A.D.sheet,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(p)})
      .then(()=>{ A.st.sent={att:A.st.att,nama:w.nama,t:Date.now()}; A.save(); if(window.DCC_TRACK) DCC_TRACK('kirim','Mengirim hasil Tahap 3 ke pengajar',{tahap:3,skor:p.skor,maks:p.maks}); status('<b>✓</b> Hasilmu sudah dikirim ke pengajar atas nama <b>'+esc(w.nama)+'</b>.','ok'); btn.textContent='Kirim ulang'; })
      .catch(()=>status('Belum terkirim. Periksa internet lalu tekan Kirim ulang, atau Unduh hasil dan serahkan ke pengajar.','err'))
      .finally(()=>{ btn.disabled=false; }); };
  if(sent&&sent.att===A.st.att) btn.textContent='Kirim ulang';
  btn.addEventListener('click',()=>askWho(send));
  $('#sndl',panel).addEventListener('click',()=>{ const w=who(); downloadCSV(payload(w.nama?w:{nama:localStorage.getItem('dcc.name')||'',kelas:''})); });
  if(fresh&&!(sent&&sent.att===A.st.att)) setTimeout(()=>{ if(A.st.i===i) askWho(send); },1400); }

return {sort,detect,branch,phone,chat,case:caseG,wa,final};
};
})();
