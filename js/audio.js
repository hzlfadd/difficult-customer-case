/* Suara bersama untuk semua halaman (web utama + v2).
   Semua efek dan musik disintesis langsung di browser dengan Web Audio API: tanpa file, tanpa hak cipta pihak lain.
   - DCC_AUDIO.play(nama): efek suara singkat (lihat daftar SFX).
   - Musik latar: lo-fi lembut (akor Fmaj7-Em7-Dm7-Cmaj7, petikan pelan, gema), volume rendah supaya tidak mengganggu.
   - Pengaturan disimpan di localStorage 'dcc.audio' {sfx, music}. Konteks audio baru dibuat setelah klik/ketukan pertama. */
(function(){
if(window.DCC_AUDIO) return;
const KEY='dcc.audio';
let S={sfx:true,music:true}; try{ Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}')); }catch(e){}
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} };
let meter=null, ac=null, master=null, sfxBus=null, musBus=null, verbIn=null, started=false;
const SFXV=2.6, MUSV=1.7; /* volume efek dan musik (musik sengaja lebih pelan) */
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

function ctx(){ if(ac) return ac; try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; }
  const lim=ac.createDynamicsCompressor(); lim.threshold.value=-12; lim.knee.value=8; lim.ratio.value=6; lim.attack.value=.003; lim.release.value=.2; lim.connect(ac.destination);
  master=ac.createGain(); master.gain.value=1; master.connect(lim); meter=ac.createAnalyser(); meter.fftSize=2048; master.connect(meter);
  sfxBus=ac.createGain(); sfxBus.gain.value=S.sfx?SFXV:0; sfxBus.connect(master);
  musBus=ac.createGain(); musBus.gain.value=0; const lp=ac.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=2200; musBus.connect(lp); lp.connect(master);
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
  if(o.to) f.frequency.exponentialRampToValueAtTime(o.to,t+dur); const g=c.createGain(); const v=o.v==null?.15:o.v; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f); f.connect(g); g.connect(o.bus||sfxBus); s.start(t); s.stop(t+dur+.02); }

/* ---------- efek suara (dipetakan ke animasi & interaksi) ---------- */
const SFX={
 tap:()=>{ osc(1800,.05,{type:'triangle',v:.09,to:1200}); },                                   /* klik tombol biasa */
 click:()=>{ osc(900,.07,{type:'triangle',v:.12,to:620}); },                                   /* pilih kartu/opsi */
 flip:()=>{ noise(.18,{f:1200,to:3800,q:.8,v:.12}); osc(520,.12,{type:'sine',v:.05,to:780,at:.04}); }, /* kartu dibalik */
 pop:()=>{ osc(420,.12,{type:'sine',v:.16,to:980}); },                                         /* kartu/dialog muncul */
 good:()=>{ osc(784,.16,{type:'triangle',v:.13}); osc(1175,.28,{type:'sine',v:.11,at:.09}); },   /* jawaban benar */
 bad:()=>{ osc(220,.22,{type:'square',v:.05,to:150}); osc(185,.26,{type:'sine',v:.08,at:.05,to:120}); }, /* jawaban salah */
 notify:()=>{ osc(988,.12,{type:'sine',v:.1}); osc(1319,.22,{type:'sine',v:.08,at:.08}); },     /* notifikasi/perintah */
 success:()=>{ [523,659,784,1047].forEach((f,i)=>osc(f,.32,{type:'triangle',v:.1,at:i*.075})); }, /* layar/tugas selesai */
 whoosh:()=>{ noise(.32,{f:400,to:2600,q:.7,v:.16}); },                                        /* pindah layar */
 key:()=>{ noise(.035,{f:3200,q:2.5,v:.08,ft:'highpass'}); osc(140+Math.random()*30,.04,{type:'square',v:.025}); }, /* tombol keyboard */
 step:()=>{ noise(.07,{f:520+Math.random()*120,q:1.2,v:.14,ft:'lowpass'}); },                /* langkah di peta */
 coin:()=>{ osc(1319,.09,{type:'square',v:.08}); osc(1760,.22,{type:'square',v:.07,at:.07}); },  /* reputasi naik */
 ring:()=>{ [0,.18,.5,.68].forEach(a=>osc(a%0.5<.1?1320:1100,.13,{type:'square',v:.09,at:a})); }, /* telepon berdering */
 send:()=>{ osc(600,.14,{type:'sine',v:.1,to:1400}); noise(.12,{f:2500,q:1,v:.04,at:.02}); },    /* pesan terkirim */
 stamp:()=>{ noise(.12,{f:180,q:.8,v:.35,ft:'lowpass'}); osc(90,.14,{type:'sine',v:.2,to:50}); }, /* cap dokumen */
 start:()=>{ osc(523,.12,{type:'triangle',v:.1}); osc(784,.14,{type:'triangle',v:.1,at:.09}); osc(1046,.3,{type:'triangle',v:.1,at:.2}); }
};
let lastPlay={};
function play(n){ if(!S.sfx||reduce&&n==='step') return; if(!ctx()||ac.state!=='running') return; const f=SFX[n]; if(!f) return;
  const now=performance.now(); if(lastPlay[n]&&now-lastPlay[n]<(n==='key'||n==='step'?25:60)) return; lastPlay[n]=now; try{ f(); }catch(e){} }

/* ---------- musik latar generatif ---------- */
const N=m=>440*Math.pow(2,(m-69)/12);
const PROG=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]]; /* Fmaj7 Em7 Dm7 Cmaj7 */
const BAR=4.2; let bar=0, nextT=0, timer=0;
function pad(notes,t){ notes.forEach((m,i)=>{ [-.06,.06].forEach(dt=>{ const g=ac.createGain(), o=ac.createOscillator(); o.type=i?'triangle':'sine'; o.frequency.value=N(m)*(1+dt/100);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(i?.018:.03,t+1.2); g.gain.setValueAtTime(i?.018:.03,t+BAR-.9); g.gain.linearRampToValueAtTime(0,t+BAR+.6);
  o.connect(g); g.connect(musBus); o.start(t); o.stop(t+BAR+.7); }); }); }
function pluck(m,t,v){ const g=ac.createGain(), o=ac.createOscillator(); o.type='triangle'; o.frequency.value=N(m);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+1.1); o.connect(g); g.connect(musBus); g.connect(verbIn); o.start(t); o.stop(t+1.2); }
function bass(m,t){ const g=ac.createGain(), o=ac.createOscillator(); o.type='sine'; o.frequency.value=N(m-12);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.05,t+.05); g.gain.exponentialRampToValueAtTime(.001,t+BAR*.9); o.connect(g); g.connect(musBus); o.start(t); o.stop(t+BAR); }
function hat(t){ const len=Math.ceil(ac.sampleRate*.05), b=ac.createBuffer(1,len,ac.sampleRate), d=b.getChannelData(0); for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
  const s=ac.createBufferSource(); s.buffer=b; const f=ac.createBiquadFilter(); f.type='highpass'; f.frequency.value=7000; const g=ac.createGain(); g.gain.setValueAtTime(.012,t); g.gain.exponentialRampToValueAtTime(.0001,t+.05);
  s.connect(f); f.connect(g); g.connect(musBus); s.start(t); s.stop(t+.06); }
function schedule(){ if(!ac) return; while(nextT<ac.currentTime+1.5){ const ch=PROG[bar%PROG.length], t=nextT; pad(ch,t); bass(ch[0],t);
    const step=BAR/8; for(let k=0;k<8;k++){ if(Math.random()<.55){ const m=ch[(k*3+bar)%ch.length]+12+(Math.random()<.25?12:0); pluck(m,t+k*step+Math.random()*.02,.022+Math.random()*.012); } if(k%2) hat(t+k*step); }
    nextT+=BAR; bar++; } }
function musicOn(){ if(!ctx()) return; if(!timer){ nextT=Math.max(nextT,ac.currentTime+.1); schedule(); timer=setInterval(schedule,500); }
  musBus.gain.cancelScheduledValues(ac.currentTime); musBus.gain.setTargetAtTime(MUSV,ac.currentTime,1.2); }
function musicOff(){ if(!ac) return; musBus.gain.cancelScheduledValues(ac.currentTime); musBus.gain.setTargetAtTime(0,ac.currentTime,.4); setTimeout(()=>{ if(!S.music){ clearInterval(timer); timer=0; } },1500); }

/* ---------- mulai setelah interaksi pertama (aturan autoplay browser) ---------- */
function unlock(){ if(!ctx()) return; if(ac.state!=='running') ac.resume(); if(!started){ started=true; boxes.forEach(b=>b.classList.remove('wait')); if(S.music) musicOn(); } }
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,unlock,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{ if(!ac) return; if(document.hidden) ac.suspend(); else if(started) ac.resume(); });

/* ---------- tombol pengaturan suara ---------- */
const IC={sfx:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',sfxOff:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
 mus:'<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',musOff:'<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path d="M3 3l18 18"/>'};
const boxes=[];
function paint(){ boxes.forEach(b=>{ const s=b.querySelector('[data-a=sfx]'), m=b.querySelector('[data-a=music]');
  s.setAttribute('aria-pressed',S.sfx); s.innerHTML='<svg viewBox="0 0 24 24">'+(S.sfx?IC.sfx:IC.sfxOff)+'</svg>'; s.title=S.sfx?'Matikan efek suara':'Nyalakan efek suara';
  m.setAttribute('aria-pressed',S.music); m.innerHTML='<svg viewBox="0 0 24 24">'+(S.music?IC.mus:IC.musOff)+'</svg>'; m.title=S.music?'Matikan musik latar':'Nyalakan musik latar'; }); }
function setSfx(on){ S.sfx=!!on; save(); if(sfxBus) sfxBus.gain.value=S.sfx?SFXV:0; paint(); }
function setMusic(on){ S.music=!!on; save(); if(S.music){ unlock(); musicOn(); } else musicOff(); paint(); }
function mount(parent,cls){ const b=document.createElement('div'); b.className='dcc-au '+(cls||''); b.innerHTML='<button type="button" data-a="sfx" aria-label="Efek suara"></button><button type="button" data-a="music" aria-label="Musik latar"></button>';
  b.querySelector('[data-a=sfx]').addEventListener('click',()=>{ setSfx(!S.sfx); if(S.sfx){ unlock(); play('pop'); } });
  b.querySelector('[data-a=music]').addEventListener('click',()=>setMusic(!S.music));
  if(!started){ b.classList.add('wait'); b.title='Klik di mana saja untuk menyalakan suara'; } parent.appendChild(b); boxes.push(b); paint(); return b; }
const st=document.createElement('style');
st.textContent='.dcc-au{display:inline-flex;gap:6px;align-items:center}.dcc-au button{width:38px;height:38px;border:0;border-radius:12px;display:grid;place-items:center;cursor:pointer;background:rgba(255,255,255,.14);color:#fff;transition:background .2s,transform .15s}'
 +'.dcc-au button:hover{background:rgba(255,255,255,.26);transform:translateY(-1px)}.dcc-au button[aria-pressed=false]{opacity:.6}.dcc-au svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
 +'.dcc-au.wait button{animation:auPulse 1.6s ease-in-out infinite}@keyframes auPulse{50%{box-shadow:0 0 0 6px rgba(232,244,60,.35)}}'
 +'.dcc-au.light button{background:rgba(10,42,90,.08);color:#0A2A5A}.dcc-au.light button:hover{background:rgba(10,42,90,.16)}';
document.head.appendChild(st);

window.DCC_AUDIO={play,mount,setSfx,setMusic,level(){ if(!meter) return 0; const a=new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(a); let p=0; for(const x of a) p=Math.max(p,Math.abs(x)); return +p.toFixed(3); },get state(){ return Object.assign({},S); },get running(){ return !!ac&&ac.state==='running'; }};
})();
