/* Prototipe Tahap 1 tampilan baru: materi, cek cepat, praktik mengetik, ringkasan, uji pemahaman.
   Tanpa kotak dialog: karakter pemandu menjelaskan lewat balon bicara + tombol Dengarkan. */
(function(){
const D=window.T1, S=D.screens, IC=window.T1_IC;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const CAST={host:{n:'Host',img:'../images/host.webp'},zoe:{n:'Zoe · Service Advisor',img:'../images/zoe.webp'},
 rian:{n:'Rian · Mekanik',img:'../images/rian.webp'},leia:{n:'Leia · Pelanggan',img:'../images/leia.webp'}};
const CK='<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>';
const STAR='<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>';
const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

/* ---------- status tersimpan ---------- */
let st={i:0,done:[],seen:{},quiz:{}};
try{ const v=JSON.parse(localStorage.getItem(D.key)||'null'); if(v&&typeof v.i==='number') st=Object.assign(st,v); }catch(e){}
const done=new Set(st.done);
const save=()=>{ st.done=[...done]; try{ localStorage.setItem(D.key,JSON.stringify(st)); }catch(e){} };
const partScreens=p=>S.map((s,k)=>s.part===p?k:-1).filter(k=>k>=0);
const partDone=p=>partScreens(p).every(k=>done.has(k));

/* ---------- elemen ---------- */
const panel=$('#panel'), bub=$('#bub'), who=$('#who'), say=$('#say'), chr=$('#char'), next=$('#next'), prev=$('#prev'), hint=$('#hint'), nextT=$('#nextT');
let interacted=false, curSay='', curWho='host';
addEventListener('pointerdown',()=>{ interacted=true; },{once:true,capture:true});
addEventListener('keydown',()=>{ interacted=true; },{once:true,capture:true});

function speak(w,t,pop){ curWho=w; curSay=t; who.textContent=CAST[w].n; say.textContent=t;
  if(pop){ bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); }
  if(interacted&&window.Voice) Voice.play(w,t); }
$('#play').addEventListener('click',()=>{ interacted=true; if(window.Voice){ Voice.on=true; syncSnd(); Voice.play(curWho,curSay); } });
function syncSnd(){ const on=!window.Voice||Voice.on; $('#snd').setAttribute('aria-pressed',on);
  $('#sndIc').innerHTML=on?'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>':'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>'; }
$('#snd').addEventListener('click',()=>{ if(window.Voice){ Voice.on=!Voice.on; syncSnd(); } });

/* ---------- bar atas: bagian tahap ---------- */
function drawParts(){ const cur=S[st.i].part;
  $('#parts').innerHTML=D.parts.map(p=>{ const ks=partScreens(p.id), n=ks.filter(k=>done.has(k)).length, pct=Math.round(n/ks.length*100);
    return '<li class="'+(p.id===cur?'cur ':'')+(n===ks.length?'ok':'')+'"><span>'+p.n+'</span><i><b style="width:'+pct+'%"></b></i></li>'; }).join(''); }

/* ---------- navigasi ---------- */
const LOCK={cards:'Buka semua kartu dulu, ya.',check:'Jawab dengan benar dulu.',type:'Selesaikan ketikanmu dulu.',quiz:'Selesaikan semua soal dulu.'};
function canNext(){ const s=S[st.i]; return !LOCK[s.ty]||done.has(st.i); }
function foot(){ const s=S[st.i], ok=canNext();
  prev.style.visibility=st.i===0?'hidden':'visible';
  next.hidden=s.ty==='done';
  nextT.textContent=s.ty==='stage'?(done.size?'Lanjutkan belajar':'Mulai belajar'):s.ty==='summary'?'Mulai uji pemahaman':s.ty==='quiz'?'Selesaikan tahap':'Lanjut';
  next.classList.toggle('lock',!ok); next.classList.toggle('y',ok&&(s.ty==='summary'||s.ty==='quiz'));
  hint.textContent=ok?'':LOCK[s.ty];
  const ks=s.part?partScreens(s.part):[];
  $('#dots').innerHTML=ks.map(k=>'<i class="'+(k===st.i?'on ':'')+(done.has(k)&&k!==st.i?'ok':'')+'"></i>').join(''); }
function firstOpen(){ const k=S.findIndex((s,j)=>j>0&&s.ty!=='done'&&!done.has(j)); return k<0?S.length-1:k; }
next.addEventListener('click',()=>{ if(!canNext()){ hint.animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:240}); return; }
  if(S[st.i].ty==='stage'){ go(done.size?firstOpen():1); return; }
  if(S[st.i].ty==='summary') done.add(st.i);
  go(st.i+1); });
prev.addEventListener('click',()=>go(Math.max(0,st.i-1)));

function go(i){ st.i=Math.max(0,Math.min(S.length-1,i)); save(); render(); }

/* ---------- render layar ---------- */
function render(){ const s=S[st.i];
  $$('.bgi').forEach(b=>b.classList.toggle('on',b.dataset.bg===s.bg));
  const c=CAST[s.who]; if(chr.getAttribute('src')!==c.img){ chr.classList.add('swap'); setTimeout(()=>{ chr.src=c.img; chr.alt=c.n; chr.classList.remove('swap'); },160); }
  speak(s.who,s.say,true);
  panel.classList.remove('in'); void panel.offsetWidth; panel.classList.add('in'); panel.scrollTop=0;
  ({stage,cards,check,type,summary,quiz,done:fin})[s.ty](s);
  drawParts(); foot(); }

function head(s,h1){ return '<span class="tag">'+s.tag+'</span><h2 class="h'+(h1?' h1':'')+'">'+s.t+'</h2><div class="u"></div>'; }

function stage(s){ const curP=(D.parts.find(p=>!partDone(p.id))||{}).id;
  panel.innerHTML='<span class="eyb">Tahap '+D.stage+'</span><h1 class="h h1">'+D.title+'</h1><div class="u"></div><p class="lead">'+s.lead+'</p>'
   +'<div class="plist">'+D.parts.map(p=>{ const ks=partScreens(p.id), n=ks.filter(k=>done.has(k)).length, ok=n===ks.length;
     const lab=ok?'<small class="ok">Selesai ✓</small>':n?'<small class="go">Lanjutkan · '+n+'/'+ks.length+'</small>':(p.id===curP?'<small class="go">Mulai di sini</small>':'<small>Belum mulai</small>');
     return '<button class="pitem'+(p.id===curP?' cur':'')+'" data-p="'+p.id+'" type="button"><span class="ic">'+'<svg viewBox="0 0 24 24">'+p.ic+'</svg></span><span><b>'+p.n+'</b>'+lab+'</span></button>'; }).join('')+'</div>';
  $$('.pitem',panel).forEach(b=>b.addEventListener('click',()=>{ const p=b.dataset.p, i=D.parts.findIndex(x=>x.id===p);
    const reach=D.parts.slice(0,i).every(x=>partDone(x.id)); if(!reach){ hint.textContent='Selesaikan bagian sebelumnya dulu.'; return; }
    const ks=partScreens(p); go(ks.find(k=>!done.has(k))??ks[0]); })); }

function cards(s){ const seen=new Set(st.seen[st.i]||[]);
  panel.innerHTML=head(s)+'<p class="lead">'+s.lead+'</p><div class="prog"><span id="pn"></span><i><b id="pb"></b></i></div>'
   +'<div class="cw"><div class="clist">'+s.items.map((it,k)=>'<button class="citem'+(seen.has(k)?' seen':'')+'" data-k="'+k+'" type="button" aria-pressed="false"><span class="ic sm"><svg viewBox="0 0 24 24">'+it.ic+'</svg></span><span><b>'+it.n+'</b><small>'+it.s+'</small></span><span class="st">'+CK+'</span></button>').join('')+'</div>'
   +'<div class="detail" id="det"><div class="empty"><span class="ic"><svg viewBox="0 0 24 24"><path d="M9 11V6a2 2 0 1 1 4 0v5M13 10a2 2 0 1 1 4 0v3M17 12a2 2 0 1 1 4 0v3a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.4L4 15a2 2 0 0 1 3.4-2L9 15"/></svg></span>Ketuk salah satu kartu di kiri untuk melihat penjelasan dan contohnya.</div></div></div>';
  const upd=()=>{ $('#pn').textContent=seen.size+' dari '+s.items.length+' dibuka'; $('#pb').style.width=(seen.size/s.items.length*100)+'%'; };
  upd();
  $$('.citem',panel).forEach(b=>b.addEventListener('click',()=>{ const k=+b.dataset.k, it=s.items[k];
    $$('.citem',panel).forEach(x=>{ x.classList.remove('sel'); x.setAttribute('aria-pressed','false'); }); b.classList.add('sel','seen'); b.setAttribute('aria-pressed','true');
    const ph=it.img?'<div class="ph" style="background-image:url('+it.img+')"></div>'
      :'<div class="sched"><div><span>08.00</span><span>09.00</span><span class="x">10.00</span><span>11.00</span></div></div>';
    $('#det').innerHTML=ph+'<div class="db"><div class="dt"><b>'+it.n+'</b><em>'+it.s+'</em></div><p>'+it.d+'</p><div class="ex"><span>Di bengkel</span>'+esc(it.ex)+'</div></div>';
    seen.add(k); st.seen[st.i]=[...seen]; upd();
    speak(s.who,it.say,true);
    if(seen.size===s.items.length&&!done.has(st.i)){ done.add(st.i); drawParts(); }
    save(); foot(); })); }

function check(s){ panel.innerHTML='<span class="tag">'+s.tag+'</span><p class="q">'+s.q+'</p><div class="opts">'
   +s.o.map((o,k)=>'<button class="opt" data-k="'+k+'" type="button"><span class="k">'+'ABC'[k]+'</span>'+o+'</button>').join('')+'</div><div id="fb"></div>';
  const solved=done.has(st.i);
  const mark=()=>{ const g=$$('.opt',panel)[s.a]; g.classList.add('good'); $$('.opt',panel).forEach(x=>x.disabled=true);
    $('#fb').innerHTML='<div class="fb good"><b>Tepat!</b> '+s.ok.replace(/^Tepat! |^Betul! /,'')+'</div>'; };
  if(solved) mark();
  $$('.opt',panel).forEach(b=>b.addEventListener('click',()=>{ const k=+b.dataset.k;
    if(k===s.a){ done.add(st.i); mark(); speak(s.who,s.ok,true); save(); drawParts(); foot(); }
    else { b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); $('#fb').innerHTML='<div class="fb bad">'+s.no+'</div>'; } })); }

function type(s){ const T=s.target, ok=done.has(st.i);
  panel.innerHTML=head(s)+'<p class="lead" style="margin-bottom:0">'+s.tip+'</p>'
   +'<div class="chat"><div class="ch"><span class="av"><img src="'+CAST.leia.img+'" alt=""></span>Leia<small>Chat pelanggan</small></div>'
   +'<div class="msgs" id="msgs"><div class="m">'+esc(s.say)+'</div>'+(ok?'<div class="m me">'+esc(T)+'</div>':'')+'</div>'
   +(ok?'':'<div class="tbox" id="tb" tabindex="0" role="textbox" aria-label="Ketik sapaan"></div>')+'</div>'
   +'<p class="tmeta" id="tm"><span class="ic sm"><svg viewBox="0 0 24 24">'+IC.key+'</svg></span><span id="tmt">'+(ok?'Pesan terkirim. Kerja bagus!':'Klik kotak di atas, lalu mulai mengetik.')+'</span></p>';
  if(ok) return;
  const tb=$('#tb'), inp=document.createElement('input'); inp.className='tin'; inp.autocomplete='off'; inp.spellcheck=false; inp.setAttribute('aria-label','Ketik di sini'); tb.appendChild(inp);
  const draw=()=>{ const v=inp.value; let h='';
    for(let k=0;k<T.length;k++){ const ch=esc(T[k]); if(k<v.length) h+='<span class="'+(v[k]===T[k]?'ok':'no')+'">'+ch+'</span>'; else h+='<span class="c'+(k===v.length?' cur':'')+'">'+ch+'</span>'; }
    tb.innerHTML=h; tb.appendChild(inp); inp.focus();
    const right=[...v].filter((c,k)=>c===T[k]).length;
    $('#tmt').textContent=v.length?(right+' dari '+T.length+' huruf benar'+(v.length>right?' · perbaiki huruf merah dengan Backspace':'')):'Klik kotak di atas, lalu mulai mengetik.';
    if(v===T){ tb.remove(); const m=document.createElement('div'); m.className='m me in'; m.textContent=T; $('#msgs').appendChild(m);
      $('#tmt').textContent='Pesan terkirim. Kerja bagus!'; done.add(st.i); save(); drawParts(); foot();
      setTimeout(()=>speak('leia','Selamat pagi juga, Mbak. Terima kasih sudah menyambut saya dengan ramah.',true),500); } };
  inp.addEventListener('input',()=>{ if(inp.value.length>T.length) inp.value=inp.value.slice(0,T.length); draw(); });
  inp.addEventListener('focus',()=>tb.classList.add('focus')); inp.addEventListener('blur',()=>tb.classList.remove('focus'));
  tb.addEventListener('click',()=>inp.focus()); draw(); }

function summary(s){ panel.innerHTML=head(s)+'<div class="sum">'+s.cols.map(c=>'<div class="sumc"><h3><span class="ic sm"><svg viewBox="0 0 24 24">'+c.ic+'</svg></span>'+c.h+'</h3><ul>'
   +c.li.map(l=>'<li><i>'+CK+'</i><span><b>'+l[0]+'</b>: '+l[1]+'</span></li>').join('')+'</ul></div>').join('')+'</div>'; }

function quiz(s){ const Q=st.quiz[st.i]||(st.quiz[st.i]={a:[]}); const n=Q.a.length;
  if(n>=s.qs.length){ const sc=Q.a.filter((x,k)=>x===s.qs[k].a).length;
    panel.innerHTML='<span class="tag">'+s.tag+'</span><div class="done"><div class="score">'+s.qs.map((q,k)=>'<i class="'+(k<sc?'on':'')+'">'+STAR+'</i>').join('')+'</div>'
     +'<h2 class="h" style="margin-top:8px">Skormu '+sc+' dari '+s.qs.length+'</h2><p class="lead" style="margin:10px auto 0">'+(sc===s.qs.length?'Sempurna! Semua jawabanmu benar.':sc?'Bagus! Baca lagi penjelasan soal yang salah, lalu coba ulangi.':'Tidak apa-apa. Ulangi soalnya setelah membaca ringkasan lagi.')+'</p>'
     +'<div class="acts"><button class="btn ghost" id="qr" type="button">Ulangi soal</button></div></div>';
    $('#qr').addEventListener('click',()=>{ st.quiz[st.i]={a:[]}; done.delete(st.i); save(); render(); });
    if(!done.has(st.i)){ done.add(st.i); save(); }
    return; }
  const q=s.qs[n];
  panel.innerHTML='<div class="qmeta"><span class="tag">'+s.tag+'</span><small>Soal '+(n+1)+' dari '+s.qs.length+'</small></div><p class="q">'+q.q+'</p><div class="opts">'
   +q.o.map((o,k)=>'<button class="opt" data-k="'+k+'" type="button"><span class="k">'+'ABC'[k]+'</span>'+o+'</button>').join('')+'</div><div id="fb"></div>';
  $$('.opt',panel).forEach(b=>b.addEventListener('click',()=>{ const k=+b.dataset.k, r=k===q.a;
    $$('.opt',panel).forEach(x=>x.disabled=true); $$('.opt',panel)[q.a].classList.add('good'); if(!r) b.classList.add('bad');
    $('#fb').innerHTML='<div class="fb '+(r?'good':'bad')+'"><b>'+(r?'Benar!':'Belum tepat.')+'</b> '+q.fb+'</div><button class="btn qnext" id="qn" type="button">'+(n+1<s.qs.length?'Soal berikutnya':'Lihat skor')+'<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>';
    Q.a.push(k); save();
    $('#qn').addEventListener('click',()=>{ render(); }); })); }

function fin(s){ const qi=S.findIndex(x=>x.ty==='quiz'), Q=st.quiz[qi]||{a:[]}, qs=S[qi].qs, sc=Q.a.filter((x,k)=>x===qs[k].a).length;
  panel.innerHTML='<div class="done"><span class="ic"><svg viewBox="0 0 24 24">'+IC.award+'</svg></span><h1 class="h h1" style="margin-top:16px">Tahap 1 selesai!</h1>'
   +'<div class="score">'+qs.map((q,k)=>'<i class="'+(k<sc?'on':'')+'">'+STAR+'</i>').join('')+'</div>'
   +'<p class="lead" style="margin:6px auto 0">Kamu sudah mengenal tiga peran CS dan empat ciri layanan. Skor uji pemahaman: '+sc+' dari '+qs.length+'.</p>'
   +'<div class="acts"><button class="btn ghost" id="rs" type="button">Ulangi Tahap 1</button><a class="btn y" href="../index.html#/peta" style="text-decoration:none">Kembali ke peta belajar</a></div></div>';
  $('#rs').addEventListener('click',()=>{ done.clear(); st={i:0,done:[],seen:{},quiz:{}}; save(); render(); }); }

syncSnd(); render();
})();
