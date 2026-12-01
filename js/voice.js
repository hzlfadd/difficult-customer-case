/* ---------- suara dialog ----------
   File MP3 per kalimat dibuat offline dengan Piper TTS (github.com/rhasspy/piper,
   suara id_ID-news_tts-medium). Nama file = hash FNV-1a dari teks kalimat, jadi
   kalimat yang diubah otomatis tidak punya suara sampai file-nya dibuat ulang.
   Satu model suara dipakai semua karakter; tiap karakter dibedakan lewat tinggi nada. */
(function(){
  const LIST=new Set(window.VO_LIST||[]);
  const RATE={host:1, zoe:1.1, leia:1.16, rian:.84};
  const a=new Audio(); a.preload='auto';
  if('preservesPitch' in a) a.preservesPitch=false; else if('webkitPreservesPitch' in a) a.webkitPreservesPitch=false;
  let on=true;
  function fnv(t){ let h=0x811c9dc5; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,0x01000193)>>>0; } return ('0000000'+h.toString(16)).slice(-8); }
  function first(){ try{ return (localStorage.getItem('dcc.name')||'').trim().split(/\s+/)[0]; }catch(e){ return ''; } }
  function key(text){ const t=text.trim(); let k=fnv(t); if(LIST.has(k)) return k;
    const n=first(); if(n){ k=fnv(t.replace(', '+n,'')); if(LIST.has(k)) return k; }
    if(window.console) console.debug('[suara] belum ada file untuk:', t); return null; }
  function stop(){ try{ a.pause(); }catch(e){} }
  function play(who,text){ stop(); if(!on||!text) return; const k=key(text); if(!k) return;
    a.src=(window.VO_BASE||'audio/vo/')+k+'.mp3'; a.playbackRate=RATE[who]||1; const p=a.play(); if(p&&p.catch) p.catch(()=>{}); }
  window.Voice={play, stop, set on(v){ on=!!v; if(!on) stop(); }, get on(){ return on; }};
})();
