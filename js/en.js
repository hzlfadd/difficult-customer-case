/* Istilah bahasa Inggris dicetak miring (sesuai kaidah penulisan istilah asing).
   Berjalan di semua halaman: memindai teks yang tampil, termasuk yang muncul belakangan (dialog, kartu, hasil),
   lalu membungkus istilah dengan elemen <en-term> (bukan <i> atau <span>, supaya tidak tertukar dengan gaya ikon atau teks lain). Tidak menyentuh kolom ketik, tombol keyboard virtual, atau teks yang sedang diketik. */
(function(){
if(window.__enItalic) return; window.__enItalic=1;
const TERMS=['customer service','service advisor','service quality','service recovery','front office','first impression','body language','soft skill','hard skill',
 'walk-in','follow-up','follow up','booking','express','chat','bearing','intangibility','inseparability','variability','perishability',
 'reliability','responsiveness','assurance','empathy','tangibles','review','online','briefing','handling','complaint','feedback','rating',
 'queue','tools','pretest','posttest','smartphone','email','upselling','deadline','checklist','reminder','developer'];
const L='A-Za-zÀ-ÿ';
const RX=new RegExp('(?<!['+L+'])('+TERMS.slice().sort((a,b)=>b.length-a.length).map(t=>t.replace(/[-]/g,'\\-')).join('|')+')(?!['+L+'])','gi');
const SKIP='script,style,textarea,input,select,code,kbd,i,em,svg,canvas,title,en-term,.en,.ty-txt,.ty-type,.ty-kb,.ty-in,[contenteditable],[data-noen]';
function wrapText(n){ const s=n.nodeValue; if(!s||s.length<4) return; RX.lastIndex=0; if(!RX.test(s)) return; RX.lastIndex=0;
  const f=document.createDocumentFragment(); let last=0, m;
  while((m=RX.exec(s))){ if(m.index>last) f.appendChild(document.createTextNode(s.slice(last,m.index))); const i=document.createElement('en-term'); i.className='en'; i.textContent=m[0]; f.appendChild(i); last=m.index+m[0].length; }
  if(last<s.length) f.appendChild(document.createTextNode(s.slice(last)));
  n.parentNode.replaceChild(f,n); }
/* gelembung bicara: tiap kata ada di <span class="w"> sendiri, jadi istilah dua kata dicocokkan per urutan kata */
function wrapWords(box){ const ws=[...box.querySelectorAll(':scope > .w')]; if(!ws.length) return; const low=ws.map(w=>w.textContent.toLowerCase().replace(/[^a-zà-ÿ-]/g,''));
  for(const t of TERMS){ const parts=t.split(' '); for(let k=0;k+parts.length<=ws.length;k++){ if(parts.every((p,j)=>low[k+j]===p||low[k+j]===p.replace(/-/g,''))) for(let j=0;j<parts.length;j++) ws[k+j].classList.add('en'); } } }
function scan(root){ if(!root||root.nodeType!==1&&root.nodeType!==3) return;
  if(root.nodeType===3){ const p=root.parentElement; if(p&&!p.closest(SKIP)) wrapText(root); return; }
  if(root.closest&&root.closest(SKIP)) return;
  const boxes=new Set([...root.querySelectorAll('.w')].map(w=>w.parentElement)); if(root.classList.contains('w')&&root.parentElement) boxes.add(root.parentElement); boxes.forEach(wrapWords);
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{ const p=n.parentElement; return !p||p.closest(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT; }});
  const list=[]; while(tw.nextNode()) list.push(tw.currentNode); list.forEach(wrapText); }
let q=new Set(), raf=0;
const flush=()=>{ raf=0; const items=[...q]; q.clear(); items.forEach(n=>{ if(n.isConnected) scan(n); }); };
const mo=new MutationObserver(ms=>{ for(const m of ms){ if(m.type==='characterData') q.add(m.target); else m.addedNodes.forEach(n=>{ if(!(n.nodeType===1&&n.classList&&n.classList.contains('en'))) q.add(n); }); } if(!raf) raf=requestAnimationFrame(flush); });
function start(){ scan(document.body); mo.observe(document.body,{childList:true,subtree:true,characterData:true}); }
const st=document.createElement('style'); st.textContent='en-term,.w.en{font-style:italic}'; document.head.appendChild(st);
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
