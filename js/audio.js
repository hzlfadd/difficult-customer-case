/* Suara bersama untuk semua halaman (web utama + v2).
   Semua efek dan musik disintesis langsung di browser dengan Web Audio API: tanpa file, tanpa hak cipta pihak lain.
   - DCC_AUDIO.play(nama): efek suara singkat (lihat daftar SFX).
   - Musik latar: lo-fi hip-hop santai (Rhodes jazzy, ketukan lembut, melodi pendek), volume rendah supaya tidak mengganggu.
   - Pengaturan disimpan di localStorage 'dcc.audio' {sfx, music}. Konteks audio baru dibuat setelah klik/ketukan pertama. */
(function(){
if(window.DCC_AUDIO) return;
const KEY='dcc.audio';
/* efek suara: diingat permanen. Musik: SELALU menyala setiap halaman dibuka; tombol musik hanya berlaku di halaman itu. */
let S={sfx:true,music:true}; try{ const o=JSON.parse(localStorage.getItem(KEY)||'{}'); if(o.sfx===false) S.sfx=false; sessionStorage.removeItem(KEY+'.music'); }catch(e){}
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify({sfx:S.sfx})); }catch(e){} };
let meter=null, ac=null, master=null, sfxBus=null, musBus=null, verbIn=null, started=false;
const SFXV=2.8, MUSV=1.7; /* volume efek dan musik: musik cukup jelas terdengar di volume laptop 20-30% */
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

function ctx(){ if(ac) return ac; try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; }
  /* rantai keluaran: kompresor (meratakan) -> penguat (lebih keras) -> limiter (tidak pecah). meter membaca keluaran akhir */
  const comp=ac.createDynamicsCompressor(); comp.threshold.value=-20; comp.knee.value=10; comp.ratio.value=4; comp.attack.value=.005; comp.release.value=.25;
  const make=ac.createGain(); make.gain.value=1.35;
  const lim=ac.createDynamicsCompressor(); lim.threshold.value=-1.5; lim.knee.value=0; lim.ratio.value=20; lim.attack.value=.001; lim.release.value=.12;
  comp.connect(make); make.connect(lim); lim.connect(ac.destination);
  master=ac.createGain(); master.gain.value=1; master.connect(comp); meter=ac.createAnalyser(); meter.fftSize=2048; lim.connect(meter);
  sfxBus=ac.createGain(); sfxBus.gain.value=S.sfx?SFXV:0; const sfxLp=ac.createBiquadFilter(); sfxLp.type='lowpass'; sfxLp.frequency.value=6500; sfxLp.Q.value=.5; sfxBus.connect(sfxLp); sfxLp.connect(master);
  musBus=ac.createGain(); musBus.gain.value=0; const lp=ac.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=3200; musBus.connect(lp); lp.connect(master);
  /* gema sederhana untuk musik */
  verbIn=ac.createGain(); const d=ac.createDelay(1); d.delayTime.value=.33; const fb=ac.createGain(); fb.gain.value=.32; const wet=ac.createGain(); wet.gain.value=.35;
  verbIn.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(musBus);
  return ac; }

/* ---------- blok pembuat suara ---------- */
function osc(f,dur,o){ o=o||{}; const c=ac, t=c.currentTime+(o.at||0), g=c.createGain(), n=c.createOscillator();
  n.type=o.type||'sine'; n.frequency.setValueAtTime(f,t); if(o.to) n.frequency.exponentialRampToValueAtTime(o.to,t+dur);
  const v=o.v==null?.2:o.v; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+(o.a||.008)); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  n.connect(g); g.connect(o.bus||sfxBus); if(o.send) g.connect(verbIn); n.start(t); n.stop(t+dur+.05); }
function noise(dur,o){ o=o||{}; const c=ac, t=c.currentTime+(o.at||0), len=Math.ceil(c.sampleRate*dur), b=c.createBuffer(1,len,c.sampleRate), d=b.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=Math.random()*2-1; const s=c.createBufferSource(); s.buffer=b; const f=c.createBiquadFilter(); f.type=o.ft||'bandpass'; f.frequency.value=o.f||1500; f.Q.value=o.q||1;
  if(o.to) f.frequency.exponentialRampToValueAtTime(o.to,t+dur); const g=c.createGain(); const v=o.v==null?.15:o.v; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+Math.min(.02,dur*.3)); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f); f.connect(g); g.connect(o.bus||sfxBus); s.start(t); s.stop(t+dur+.02); }


/* ---------- efek suara (dipetakan ke animasi & interaksi) ---------- */
const SFX={
 /* nada: dikembalikan ke versi awal */
 tap:()=>{ osc(1800,.05,{type:'triangle',v:.09,to:1200}); },                                   /* klik tombol biasa */
 click:()=>{ osc(900,.07,{type:'triangle',v:.12,to:620}); },                                   /* pilih kartu/opsi */
 pop:()=>{ osc(420,.12,{type:'sine',v:.16,to:980}); },                                         /* kartu/dialog muncul */
 good:()=>{ osc(784,.16,{type:'triangle',v:.13}); osc(1175,.28,{type:'sine',v:.11,at:.09}); },   /* jawaban benar */
 bad:()=>{ osc(220,.22,{type:'square',v:.05,to:150}); osc(185,.26,{type:'sine',v:.08,at:.05,to:120}); }, /* jawaban salah */
 notify:()=>{ osc(988,.12,{type:'sine',v:.1}); osc(1319,.22,{type:'sine',v:.08,at:.08}); },     /* notifikasi/perintah */
 success:()=>{ [523,659,784,1047].forEach((f,i)=>osc(f,.32,{type:'triangle',v:.1,at:i*.075})); }, /* layar/tugas selesai */
 coin:()=>{ osc(1319,.09,{type:'square',v:.08}); osc(1760,.22,{type:'square',v:.07,at:.07}); },  /* reputasi naik */
 ring:()=>{ [0,.18,.5,.68].forEach(a=>osc(a%0.5<.1?1320:1100,.13,{type:'square',v:.09,at:a})); }, /* telepon berdering */
 start:()=>{ osc(523,.12,{type:'triangle',v:.1}); osc(784,.14,{type:'triangle',v:.1,at:.09}); osc(1046,.3,{type:'triangle',v:.1,at:.2}); },
 /* suara berbasis desis: dibuat ulang supaya tidak "cetar", disesuaikan dengan bendanya */
 flip:()=>{ noise(.12,{f:900,q:.5,v:.07,ft:'lowpass'}); osc(330,.07,{type:'triangle',v:.035,at:.09}); },   /* kartu dibalik: kibasan kertas + ketuk pelan di meja */
 whoosh:()=>{ noise(.3,{f:320,to:1200,q:.6,v:.14,ft:'lowpass'}); },                                 /* pindah layar: desir udara lembut */
 key:()=>{ noise(.03,{f:1700,q:.7,v:.045,ft:'lowpass'}); osc(170+Math.random()*30,.035,{type:'triangle',v:.03}); }, /* tombol keyboard: ketukan redup */
 step:()=>{ noise(.06,{f:430+Math.random()*80,q:.8,v:.08,ft:'lowpass'}); },                         /* langkah di peta */
 send:()=>{ osc(600,.14,{type:'sine',v:.1,to:1400}); noise(.1,{f:1300,q:.7,v:.022,ft:'lowpass',at:.02}); }, /* pesan terkirim */
 stamp:()=>{ noise(.1,{f:200,q:.6,v:.15,ft:'lowpass'}); osc(110,.15,{type:'sine',v:.15,to:60}); }   /* cap dokumen: hentakan berlapis bantalan */
};
let lastPlay={};
function play(n){ if(!S.sfx||reduce&&n==='step') return; if(!ctx()||ac.state!=='running') return; const f=SFX[n]; if(!f) return;
  const now=performance.now(); if(lastPlay[n]&&now-lastPlay[n]<(n==='key'||n==='step'?25:60)) return; lastPlay[n]=now; try{ f(); }catch(e){} }

/* ---------- musik latar: lo-fi hip-hop santai (±86 BPM) ----------
   Rhodes jazzy Dm9-G13-Cmaj9-Am9, bass bulat, ketukan lembut (kick, rim, hi-hat swing), melodi pentatonik sesekali.
   4 bar pembuka tanpa drum, lalu groove masuk; tiap 16 bar ada jeda 2 bar tanpa kick supaya tidak monoton. */
const N=m=>440*Math.pow(2,(m-69)/12);
const BPM=86, BEAT=60/BPM, BAR=BEAT*4, S16=BEAT/4, SWING=.055;
const PROG=[{b:50,c:[53,57,60,64,67]},{b:43,c:[53,57,59,64,65]},{b:48,c:[52,55,59,62,64]},{b:45,c:[55,59,60,64,67]}]; /* Dm9 G13 Cmaj9 Am9 */
const PENTA=[62,65,67,69,72,74,77];
let bar=0, nextT=0, timer=0, duck=null;
function keys(c,t,v,len){ c.forEach((m,i)=>{ const f=N(m), g=ac.createGain(), o1=ac.createOscillator(), o2=ac.createOscillator(), g2=ac.createGain();
  o1.type='sine'; o1.frequency.value=f*(1+(i%2?.0015:-.0015)); o2.type='sine'; o2.frequency.value=f*2; g2.gain.value=.18;
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.012); g.gain.exponentialRampToValueAtTime(v*.35,t+.5); g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(duck); g.connect(verbIn); o1.start(t); o2.start(t); o1.stop(t+len+.05); o2.stop(t+len+.05); }); }
function bassN(m,t,len){ const g=ac.createGain(), o=ac.createOscillator(), lp=ac.createBiquadFilter(); o.type='triangle'; o.frequency.value=N(m); lp.type='lowpass'; lp.frequency.value=520;
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.16,t+.02); g.gain.exponentialRampToValueAtTime(.06,t+len*.6); g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(lp); lp.connect(g); g.connect(musBus); o.start(t); o.stop(t+len+.05); }
function kick(t){ const g=ac.createGain(), o=ac.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(130,t); o.frequency.exponentialRampToValueAtTime(48,t+.16);
  g.gain.setValueAtTime(.2,t); g.gain.exponentialRampToValueAtTime(.0001,t+.3); o.connect(g); g.connect(musBus); o.start(t); o.stop(t+.35);
  duck.gain.cancelScheduledValues(t); duck.gain.setValueAtTime(.55,t); duck.gain.linearRampToValueAtTime(1,t+.28); }
function nz(t,dur,f,type,v,q){ const len=Math.ceil(ac.sampleRate*dur), b=ac.createBuffer(1,len,ac.sampleRate), d=b.getChannelData(0); for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
  const s=ac.createBufferSource(); s.buffer=b; const fl=ac.createBiquadFilter(); fl.type=type; fl.frequency.value=f; fl.Q.value=q||1; const g=ac.createGain(); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(fl); fl.connect(g); g.connect(musBus); s.start(t); s.stop(t+dur+.02); }
const rim=t=>{ nz(t,.09,1900,'bandpass',.12,1.4); const g=ac.createGain(), o=ac.createOscillator(); o.type='triangle'; o.frequency.value=330; g.gain.setValueAtTime(.05,t); g.gain.exponentialRampToValueAtTime(.0001,t+.06); o.connect(g); g.connect(musBus); o.start(t); o.stop(t+.08); };
const hat=(t,v,open)=>nz(t,open?.22:.045,8000,'highpass',v);
function lead(m,t,len){ const g=ac.createGain(), o=ac.createOscillator(); o.type='triangle'; o.frequency.value=N(m);
  const vib=ac.createOscillator(), vg=ac.createGain(); vib.frequency.value=5; vg.gain.value=N(m)*.004; vib.connect(vg); vg.connect(o.frequency);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.05,t+.03); g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g); g.connect(musBus); g.connect(verbIn); o.start(t); vib.start(t); o.stop(t+len+.05); vib.stop(t+len+.05); }
function schedule(){ if(!ac) return; if(!duck){ duck=ac.createGain(); duck.connect(musBus); }
  while(nextT<ac.currentTime+1.2){ const ch=PROG[bar%4], t=nextT, intro=bar<1, brk=bar%16>=14, sw=k=>t+k*S16+(k%2?SWING:0);
    /* rhodes: akor di ketukan 1, sentuhan kecil di "dan" ketukan 2 */
    keys(ch.c,t,intro?.06:.042,BAR*.95); if(!intro&&Math.random()<.6) keys(ch.c.slice(1,4),sw(6),.02,BEAT*1.2);
    /* bass: ketukan 1, "dan" 2, ketukan 4 */
    if(!intro){ bassN(ch.b,t,BEAT*1.4); bassN(ch.b+(Math.random()<.5?7:12),sw(6),BEAT*.8); bassN(ch.b,t+BEAT*3,BEAT*.9); }
    /* drum */
    if(!intro){ if(!brk){ kick(t); kick(sw(10)); if(Math.random()<.4) kick(t+BEAT*3+S16*2); }
      rim(t+BEAT); rim(t+BEAT*3); for(let k=0;k<16;k+=2) hat(sw(k),(k%4?.035:.05)*(.8+Math.random()*.4),k===14&&bar%2===1); }
    /* melodi pendek tiap 2 bar */
    if(!intro&&bar%2===1&&Math.random()<.75){ let at=sw(2); const n=3+Math.floor(Math.random()*3); let ix=Math.floor(Math.random()*4);
      for(let k=0;k<n;k++){ lead(PENTA[ix],at,BEAT*.9); at+=S16*(Math.random()<.5?2:3); ix=Math.max(0,Math.min(PENTA.length-1,ix+(Math.random()<.5?-1:1)*(1+Math.floor(Math.random()*2)))); } }
    nextT+=BAR; bar++; } }
function musicOn(){ if(!ctx()) return; if(!timer){ nextT=Math.max(nextT,ac.currentTime+.1); schedule(); timer=setInterval(schedule,300); }
  musBus.gain.cancelScheduledValues(ac.currentTime); musBus.gain.setTargetAtTime(MUSV,ac.currentTime,1.2); }
function musicOff(){ if(!ac) return; musBus.gain.cancelScheduledValues(ac.currentTime); musBus.gain.setTargetAtTime(0,ac.currentTime,.4); setTimeout(()=>{ if(!S.music){ clearInterval(timer); timer=0; } },1500); }

/* ---------- mulai setelah interaksi pertama (aturan autoplay browser) ---------- */
let startedAt=0;
function begin(){ if(started) return; started=true; startedAt=performance.now(); boxes.forEach(b=>{ b.classList.remove('wait'); b.title=''; }); if(S.music) musicOn(); }
let gestAt=0;
function ensure(){ if(ac.state!=='running') return; begin(); if(S.music&&!timer) musicOn(); }
function unlock(e){ if(e&&!gestAt&&!started) gestAt=performance.now(); if(!ctx()) return; if(ac.state!=='running') ac.resume().then(ensure).catch(()=>{}); else ensure(); }
['pointerdown','pointerup','click','keydown','touchend'].forEach(ev=>addEventListener(ev,unlock,{capture:true,passive:true}));
/* klik pertama yang baru saja menyalakan suara tidak ikut mematikan tombolnya */
const fresh=()=>{ const t=performance.now(); return (gestAt&&t-gestAt<700)||(gestAt&&t-startedAt<700); };
document.addEventListener('visibilitychange',()=>{ if(!ac) return; if(document.hidden) ac.suspend(); else if(started) ac.resume().then(ensure).catch(()=>{}); });

/* ---------- tombol pengaturan suara ---------- */
const IC={sfx:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',sfxOff:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
 mus:'<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',musOff:'<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path d="M3 3l18 18"/>'};
const boxes=[];
function paint(){ boxes.forEach(b=>{ const s=b.querySelector('[data-a=sfx]'), m=b.querySelector('[data-a=music]');
  if(s){ s.setAttribute('aria-pressed',S.sfx); s.innerHTML='<svg viewBox="0 0 24 24">'+(S.sfx?IC.sfx:IC.sfxOff)+'</svg>'; s.title=S.sfx?'Matikan efek suara':'Nyalakan efek suara'; }
  if(m){ m.setAttribute('aria-pressed',S.music); m.innerHTML='<svg viewBox="0 0 24 24">'+(S.music?IC.mus:IC.musOff)+'</svg>'; m.title=S.music?'Matikan musik latar':'Nyalakan musik latar'; } }); }
function setSfx(on){ S.sfx=!!on; save(); if(sfxBus) sfxBus.gain.value=S.sfx?SFXV:0; paint(); }
function setMusic(on){ S.music=!!on; save(); if(S.music){ unlock(); musicOn(); } else musicOff(); paint(); }
function mount(parent,cls){ const b=document.createElement('div'); b.className='dcc-au '+(cls||''); b.innerHTML='<button type="button" data-a="sfx" aria-label="Efek suara"></button><button type="button" data-a="music" aria-label="Musik latar"></button>';
  b.querySelector('[data-a=sfx]').addEventListener('click',()=>{ if(fresh()&&S.sfx) return; setSfx(!S.sfx); if(S.sfx){ unlock(); play('pop'); } });
  b.querySelector('[data-a=music]').addEventListener('click',()=>{ if(fresh()&&S.music) return; setMusic(!S.music); });
  if(!started){ b.classList.add('wait'); b.title='Klik di mana saja untuk menyalakan suara'; } parent.appendChild(b); boxes.push(b); paint(); return b; }
const st=document.createElement('style');
st.textContent='.dcc-au{display:inline-flex;gap:6px;align-items:center}.dcc-au button{width:38px;height:38px;border:0;border-radius:12px;display:grid;place-items:center;cursor:pointer;background:rgba(255,255,255,.14);color:#fff;transition:background .2s,transform .15s}'
 +'.dcc-au button:hover{background:rgba(255,255,255,.26);transform:translateY(-1px)}.dcc-au button[aria-pressed=false]{opacity:.6}.dcc-au svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
 +'.dcc-au.wait button{animation:auPulse 1.6s ease-in-out infinite}@keyframes auPulse{50%{box-shadow:0 0 0 6px rgba(232,244,60,.35)}}'
 +'.dcc-au.light button{background:rgba(10,42,90,.08);color:#0A2A5A}.dcc-au.light button:hover{background:rgba(10,42,90,.16)}';
document.head.appendChild(st);

window.DCC_AUDIO={play,mount,setSfx,setMusic,get fresh(){ return fresh(); },level(){ if(!meter) return 0; const a=new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(a); let p=0; for(const x of a) p=Math.max(p,Math.abs(x)); return +p.toFixed(3); },get state(){ return Object.assign({},S); },get running(){ return !!ac&&ac.state==='running'; }};
/* coba langsung menyala saat halaman dibuka (kalau browser mengizinkan autoplay); kalau tidak, menyala pada klik/tombol pertama */
if(ctx()){ if(ac.state==='running') begin(); else ac.resume().then(()=>{ if(ac.state==='running') begin(); }).catch(()=>{}); }
})();
