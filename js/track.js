/* Pengirim aktivitas belajar ke Firebase, untuk aplikasi pantau pengajar (repo terpisah: dcc-pantau).
   - Aktif hanya bila js/firebase-config.js berisi konfigurasi proyek (window.DCC_FB). Tanpa itu, tidak ada yang dikirim.
   - Siswa masuk secara anonim (Firebase Anonymous Auth): tidak ada kata sandi, cukup nama dari pop-up Selamat Datang.
   - Yang dikirim: nama, aktivitas (layar/tahap/permainan selesai, skor), dan waktu. Tidak ada data lain dari perangkat.
   Pemakaian: DCC_TRACK('layar','Selesai: Cek cepat',{tahap:1,skor:1,maks:1}); DCC_TRACK.progress(1,{selesai:3,total:8}); */
(function(){
if(window.DCC_TRACK) return;
const CFG=window.DCC_FB||null, V='10.12.5', Q='dcc.trackq';
const nameNow=()=>{ try{ return (localStorage.getItem('dcc.name')||'').trim()||'Tamu'; }catch(e){ return 'Tamu'; } };
let ready=null, db=null, uid=null, FV=null;
const load=src=>new Promise((ok,no)=>{ const s=document.createElement('script'); s.src=src; s.onload=ok; s.onerror=no; document.head.appendChild(s); });
function init(){ if(ready) return ready; if(!CFG||!CFG.apiKey) return (ready=Promise.reject('tanpa konfigurasi'));
  const b='https://www.gstatic.com/firebasejs/'+V+'/';
  ready=load(b+'firebase-app-compat.js').then(()=>Promise.all([load(b+'firebase-auth-compat.js'),load(b+'firebase-firestore-compat.js')])).then(()=>{
    const app=firebase.apps.length?firebase.app():firebase.initializeApp(CFG); db=firebase.firestore(app); FV=firebase.firestore.FieldValue;
    return new Promise((ok,no)=>{ const off=firebase.auth().onAuthStateChanged(u=>{ if(u){ off(); uid=u.uid; ok(); } }); firebase.auth().signInAnonymously().catch(no); }); });
  ready.catch(()=>{}); return ready; }
/* antrean: aktivitas disimpan dulu di perangkat, lalu dikirim saat koneksi siap (tidak hilang bila sempat offline) */
const readQ=()=>{ try{ return JSON.parse(localStorage.getItem(Q)||'[]'); }catch(e){ return []; } };
const writeQ=a=>{ try{ localStorage.setItem(Q,JSON.stringify(a.slice(-200))); }catch(e){} };
let flushing=false;
function flush(){ if(flushing||!CFG) return; flushing=true;
  init().then(async()=>{ let q=readQ(); while(q.length){ const it=q[0];
      try{ if(it.k==='a') await db.collection('aktivitas').add(Object.assign({uid,nama:nameNow(),waktu:FV.serverTimestamp(),dibuat:it.t},it.d));
        else await db.collection('siswa').doc(uid).set(Object.assign({nama:nameNow(),terakhir:FV.serverTimestamp()},it.d),{merge:true});
      }catch(e){ break; }
      q=readQ(); q.shift(); writeQ(q); }
  }).catch(()=>{}).finally(()=>{ flushing=false; }); }
function clean(d){ const o={}; for(const k in d){ const v=d[k]; if(v==null) continue; if(typeof v==='string') o[k]=v.slice(0,160); else if(typeof v==='number'&&isFinite(v)) o[k]=v; } return o; }
function track(tipe,teks,extra){ if(!CFG) return; const q=readQ(); q.push({k:'a',t:Date.now(),d:clean(Object.assign({tipe:String(tipe||'info'),teks:String(teks||'')},extra||{}))}); writeQ(q);
  q.push({k:'s',t:Date.now(),d:{}}); writeQ(q); flush(); }
/* ringkasan progres per tahap pada dokumen siswa: progres.t1 = {selesai,total,fin,skor,maks} */
track.progress=function(tahap,p){ if(!CFG) return; const q=readQ(); const d={tahap:tahap}; d.progres={}; d.progres['t'+tahap]=clean(p); q.push({k:'s',t:Date.now(),d}); writeQ(q); flush(); };
track.pretest=function(skor,maks){ if(!CFG) return; const q=readQ(); q.push({k:'s',t:Date.now(),d:{pretest:{skor,maks}}}); writeQ(q); flush(); };
track.enabled=!!(CFG&&CFG.apiKey);
window.DCC_TRACK=track;
addEventListener('online',flush); if(track.enabled) setTimeout(flush,1500);
})();
