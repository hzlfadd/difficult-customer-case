/* Tutorial pemakaian (coach mark): menyorot satu bagian layar, menjelaskan fungsinya, lalu Lanjut / Lewati.
   Coach.run(steps,{key,force,onStart,onEnd})
     steps: [{el:'selector' | ()=>Element, ic:'emoji', t:'judul', d:'penjelasan (boleh HTML sederhana)', pad:8}]
     key  : nama penyimpanan; tutorial otomatis hanya muncul sekali per key (Coach.seen(key)).
   Coach.button(label,onClick): tombol kecil "Lihat tutorial" untuk memutar ulang.
   Selama tutorial aktif, semua tombol keyboard ditahan (Enter/→ lanjut, ← kembali, Esc lewati). */
(function(){
if(window.Coach) return;
const K='dcc.coach.';
const seen=k=>{ try{ return localStorage.getItem(K+k)==='1'; }catch(e){ return false; } };
const mark=k=>{ try{ localStorage.setItem(K+k,'1'); }catch(e){} };
const AU=n=>{ if(window.DCC_AUDIO) DCC_AUDIO.play(n); };
const css=`
.coach{position:fixed;inset:0;z-index:9000;pointer-events:auto}
.coach .co-spot{position:fixed;border-radius:18px;box-shadow:0 0 0 200vmax rgba(6,20,45,.64);transition:left .38s cubic-bezier(.3,1.2,.4,1),top .38s cubic-bezier(.3,1.2,.4,1),width .38s cubic-bezier(.3,1.2,.4,1),height .38s cubic-bezier(.3,1.2,.4,1);pointer-events:none}
.coach .co-spot::after{content:"";position:absolute;inset:-6px;border-radius:22px;border:3px solid #E8F43C;animation:coRing 1.6s ease-in-out infinite}
@keyframes coRing{50%{inset:-11px;opacity:.35}}
.coach .co-card{position:fixed;width:380px;max-width:calc(100vw - 32px);padding:20px 22px 18px;border-radius:20px;background:#fff;color:#12233F;font-family:var(--f-body,inherit);
 box-shadow:0 24px 50px -18px rgba(4,16,40,.65);transition:left .38s cubic-bezier(.3,1.2,.4,1),top .38s cubic-bezier(.3,1.2,.4,1)}
.coach .co-card.in{animation:coIn .32s cubic-bezier(.2,.9,.3,1.25) both}
@keyframes coIn{from{opacity:0;transform:translateY(8px) scale(.96)}}
.coach .co-hd{display:flex;align-items:center;gap:12px;margin-bottom:8px}
.coach .co-ic{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:23px;background:linear-gradient(150deg,#FFF6B8,#E8F43C)}
.coach .co-n{display:block;font:800 12px/1 var(--f-body,inherit);letter-spacing:.1em;text-transform:uppercase;color:#5B6B85;margin-bottom:5px}
.coach .co-t{margin:0;font:800 19px/1.2 var(--f-body,inherit);color:#0A2A5A}
.coach .co-d{margin:0;font-size:15.5px;line-height:1.55;color:#33476A}
.coach .co-d kbd{display:inline-block;padding:1px 7px;border-radius:6px;background:#0A2A5A;color:#fff;font:800 12.5px/1.5 var(--f-body,inherit)}
.coach .co-ft{display:flex;align-items:center;gap:10px;margin-top:16px}
.coach .co-dots{display:flex;gap:5px;margin-right:auto}
.coach .co-dots i{width:7px;height:7px;border-radius:9px;background:#D5DFEE;transition:width .25s,background .25s}
.coach .co-dots i.on{width:20px;background:#1F5FBF}
.coach button{white-space:nowrap;border:0;cursor:pointer;font:800 14.5px/1 var(--f-body,inherit);border-radius:12px;padding:11px 16px;transition:transform .15s,background .2s}
.coach .co-skip{background:transparent;color:#5B6B85;padding:11px 8px}.coach .co-skip:hover{color:#0A2A5A}
.coach .co-prev{background:#EEF3FA;color:#0A2A5A}.coach .co-prev:hover{background:#E0E9F6}
.coach .co-next{background:#1F5FBF;color:#fff;box-shadow:0 6px 14px -6px #1F5FBF}.coach .co-next:hover{transform:translateY(-1px);background:#1A52A8}
.coach .co-arrow{position:fixed;width:16px;height:16px;background:#fff;transform:rotate(45deg);border-radius:3px;transition:left .38s cubic-bezier(.3,1.2,.4,1),top .38s cubic-bezier(.3,1.2,.4,1)}
.co-help{display:inline-flex;align-items:center;gap:7px;border:0;cursor:pointer;padding:7px 12px;border-radius:999px;background:rgba(31,95,191,.1);color:#1F5FBF;font:800 13px/1 var(--f-body,inherit);transition:background .2s}
.co-help:hover{background:rgba(31,95,191,.18)}.co-help i{font-style:normal;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;background:#1F5FBF;color:#fff;font-size:12px}
@media (prefers-reduced-motion:reduce){.coach .co-spot,.coach .co-card,.coach .co-arrow{transition:none}.coach .co-spot::after,.coach .co-card.in{animation:none}}`;
let styled=false, active=null;
/* gaya dipasang saat file dimuat, supaya tombol "Lihat tutorial" tetap rapi walau tutorial sudah pernah dilihat */
function addStyle(){ if(styled) return; const s=document.createElement('style'); s.textContent=css; document.head.appendChild(s); styled=true; }
addStyle();
function run(steps,opt){ opt=opt||{};
  if(active) active.end(false);
  if(opt.key&&!opt.force&&seen(opt.key)) return false;
  addStyle();
  const vis=el=>el&&el.isConnected&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
  const get=st=>{ const e=typeof st.el==='function'?st.el():document.querySelector(st.el); return vis(e)?e:null; };
  const list=steps.filter(st=>get(st)); if(!list.length) return false;
  if(document.activeElement&&document.activeElement.blur) document.activeElement.blur();
  const root=document.createElement('div'); root.className='coach'; root.setAttribute('role','dialog'); root.setAttribute('aria-modal','true');
  root.innerHTML='<div class="co-spot"></div><i class="co-arrow"></i><div class="co-card" aria-live="polite"></div>';
  document.body.appendChild(root);
  const spot=root.querySelector('.co-spot'), card=root.querySelector('.co-card'), arw=root.querySelector('.co-arrow');
  let k=0;
  function place(){ const st=list[k], el=get(st); if(!el){ return; } const r=el.getBoundingClientRect(), p=st.pad!=null?st.pad:8, W=innerWidth, H=innerHeight;
    const x=Math.max(6,r.left-p), y=Math.max(6,r.top-p), w=Math.min(W-12,r.right+p)-x, h=Math.min(H-12,r.bottom+p)-y;
    Object.assign(spot.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    const cw=card.offsetWidth, ch=card.offsetHeight, g=22, sp={right:W-(x+w),left:x,bottom:H-(y+h),top:y};
    let side=st.side||(sp.right>=cw+g+10?'right':sp.left>=cw+g+10?'left':sp.bottom>=ch+g+10?'bottom':'top');
    let cx,cy,ax,ay; const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
    if(side==='right'||side==='left'){ cx=side==='right'?x+w+g:x-g-cw; cy=cl(y+h/2-ch/2,12,H-ch-12); ax=side==='right'?cx-7:cx+cw-9; ay=cl(y+h/2-8,cy+16,cy+ch-32); }
    else { cy=side==='bottom'?y+h+g:y-g-ch; cx=cl(x+w/2-cw/2,12,W-cw-12); ay=side==='bottom'?cy-7:cy+ch-9; ax=cl(x+w/2-8,cx+20,cx+cw-36); }
    cy=cl(cy,8,H-ch-8); Object.assign(card.style,{left:cx+'px',top:cy+'px'}); Object.assign(arw.style,{left:ax+'px',top:ay+'px'}); }
  function show(){ const st=list[k], last=k===list.length-1;
    card.innerHTML='<div class="co-hd"><span class="co-ic">'+(st.ic||'💡')+'</span><div><span class="co-n">Tutorial · '+(k+1)+' dari '+list.length+'</span><h4 class="co-t">'+st.t+'</h4></div></div>'
      +'<p class="co-d">'+st.d+'</p><div class="co-ft"><span class="co-dots">'+list.map((_,j)=>'<i'+(j===k?' class="on"':'')+'></i>').join('')+'</span>'
      +(last?'':'<button type="button" class="co-skip">Lewati</button>')+(k>0?'<button type="button" class="co-prev">Kembali</button>':'')
      +'<button type="button" class="co-next">'+(last?(opt.doneT||'Mulai'):'Lanjut')+' →</button></div>';
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    const sk=card.querySelector('.co-skip'); if(sk) sk.onclick=()=>end(true);
    const pv=card.querySelector('.co-prev'); if(pv) pv.onclick=()=>go(-1);
    card.querySelector('.co-next').onclick=()=>go(1);
    place(); setTimeout(()=>{ const n=card.querySelector('.co-next'); if(n) n.focus({preventScroll:true}); },30); }
  function go(d){ const n=k+d; if(n<0) return; if(n>=list.length){ end(true); return; } k=n; AU('flip'); show(); }
  const kd=e=>{ if(e.key==='Tab') return; e.preventDefault(); e.stopImmediatePropagation();
    if(e.type!=='keydown') return;
    if(e.key==='Enter'||e.key==='ArrowRight'||e.key===' ') go(1); else if(e.key==='ArrowLeft') go(-1); else if(e.key==='Escape') end(true); };
  const rs=()=>place();
  addEventListener('keydown',kd,true); addEventListener('keyup',kd,true); addEventListener('resize',rs);
  const tm=setInterval(place,500);
  function end(done){ if(!root.isConnected) return; removeEventListener('keydown',kd,true); removeEventListener('keyup',kd,true); removeEventListener('resize',rs); clearInterval(tm);
    root.remove(); active=null; if(opt.key) mark(opt.key); if(done) AU('pop'); if(opt.onEnd) opt.onEnd(); }
  active={end};
  if(opt.onStart) opt.onStart();
  AU('notify'); show(); return true; }
function button(label,fn){ const b=document.createElement('button'); b.type='button'; b.className='co-help'; b.innerHTML='<i>?</i>'+(label||'Lihat tutorial'); b.addEventListener('click',e=>{ e.stopPropagation(); fn(); }); return b; }
window.Coach={run,button,seen,get active(){ return !!active; }};
})();
