/* Simulasi mengetik sudut pandang orang pertama (meja CS Shop & Drive).
   Lapisan terpisah: latar (SVG), monitor (DOM, teks asli), keyboard (DOM, perspektif 3D), dua tangan (SVG).
   Semua digerakkan oleh tombol keyboard fisik: tombol turun-naik, tangan bergeser ke tombol, jari yang tepat menekan. */
(function(){
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* tata letak keyboard: [kode, label, lebar] */
const ROWS=[
 [['Digit1','1'],['Digit2','2'],['Digit3','3'],['Digit4','4'],['Digit5','5'],['Digit6','6'],['Digit7','7'],['Digit8','8'],['Digit9','9'],['Digit0','0'],['Minus','-'],['Backspace','⌫',1.9]],
 [['KeyQ','Q'],['KeyW','W'],['KeyE','E'],['KeyR','R'],['KeyT','T'],['KeyY','Y'],['KeyU','U'],['KeyI','I'],['KeyO','O'],['KeyP','P'],['BracketLeft','['],['BracketRight',']']],
 [['KeyA','A'],['KeyS','S'],['KeyD','D'],['KeyF','F'],['KeyG','G'],['KeyH','H'],['KeyJ','J'],['KeyK','K'],['KeyL','L'],['Semicolon',';'],['Quote',"'"],['Enter','↵',1.6]],
 [['ShiftLeft','Shift',1.9],['KeyZ','Z'],['KeyX','X'],['KeyC','C'],['KeyV','V'],['KeyB','B'],['KeyN','N'],['KeyM','M'],['Comma',','],['Period','.'],['Slash','/'],['ShiftRight','Shift',1.9]],
 [['Space','',7]]
];
/* jari: tangan (L/R) + nomor jari 0 kelingking .. 3 telunjuk, 4 jempol */
const FING={};
[['L',0,'Digit1 KeyQ KeyA KeyZ ShiftLeft'],['L',1,'Digit2 KeyW KeyS KeyX'],['L',2,'Digit3 KeyE KeyD KeyC'],['L',3,'Digit4 Digit5 KeyR KeyT KeyF KeyG KeyV KeyB'],
 ['R',3,'Digit6 Digit7 KeyY KeyU KeyH KeyJ KeyN KeyM'],['R',2,'Digit8 KeyI KeyK Comma'],['R',1,'Digit9 KeyO KeyL Period'],['R',0,'Digit0 Minus KeyP BracketLeft BracketRight Semicolon Quote Slash ShiftRight Backspace Enter']]
 .forEach(([h,f,list])=>list.split(' ').forEach(c=>FING[c]=[h,f]));
function codeOf(ch){ if(ch===' ') return 'Space'; const l=ch.toLowerCase();
  if(/[a-z]/.test(l)) return 'Key'+l.toUpperCase(); if(/[0-9]/.test(ch)) return 'Digit'+ch;
  return {',':'Comma','.':'Period','/':'Slash','?':'Slash','-':'Minus',';':'Semicolon',':':'Semicolon',"'":'Quote','"':'Quote','!':'Digit1'}[ch]||''; }
const same=(a,b)=>a.toLowerCase()===b.toLowerCase();
const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

/* ---------- ilustrasi latar 1600x900: dinding, jendela, rak, poster, lampu, meja, properti ---------- */
const SCENE=`<svg class="ty-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs>
 <linearGradient id="tyWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4ECDF"/><stop offset="1" stop-color="#E9DECB"/></linearGradient>
 <linearGradient id="tySide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E4D8C4"/><stop offset="1" stop-color="#EDE3D2"/></linearGradient>
 <linearGradient id="tyBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#AEBACA"/><stop offset="1" stop-color="#9AA8BA"/></linearGradient>
 <linearGradient id="tyDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1E8D9"/><stop offset=".5" stop-color="#E8DCC8"/><stop offset="1" stop-color="#DACAB1"/></linearGradient>
 <linearGradient id="tyGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9D8E6"/><stop offset="1" stop-color="#9FB2C4"/></linearGradient>
 <linearGradient id="tySun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6E2" stop-opacity=".75"/><stop offset="1" stop-color="#FFF6E2" stop-opacity="0"/></linearGradient>
 <radialGradient id="tyVig" cx=".5" cy=".45" r=".8"><stop offset=".65" stop-color="#3B2A14" stop-opacity="0"/><stop offset="1" stop-color="#3B2A14" stop-opacity=".22"/></radialGradient>
</defs>
<rect width="1600" height="900" fill="url(#tyWall)"/>
<path d="M0 0 H360 V500 H0 Z" fill="url(#tySide)"/>
<rect x="356" y="0" width="6" height="500" fill="#D9CCB6"/>
<rect x="362" y="318" width="1238" height="190" fill="url(#tyBand)"/><rect x="362" y="314" width="1238" height="6" fill="#8E9DB0"/>
<path d="M0 330 H360 V500 H0 Z" fill="#A3B0C1"/><rect x="0" y="326" width="360" height="6" fill="#8E9DB0"/>
<g transform="translate(24 46)">
 <rect width="318" height="268" fill="#C9332A"/><rect x="12" y="12" width="294" height="244" fill="url(#tyGlass)"/>
 <g transform="translate(12 12)">
  <rect width="294" height="92" fill="#DCE4EC"/><g fill="#FFFFFF" opacity=".95"><rect x="22" y="22" width="90" height="8" rx="3"/><rect x="160" y="30" width="96" height="8" rx="3"/></g>
  <rect y="92" width="294" height="110" fill="#B9C6D3"/><g fill="#E9EFF5" opacity=".8"><rect x="150" y="104" width="54" height="40"/><rect x="214" y="104" width="54" height="40"/></g>
  <g fill="#D33A2E"><rect x="96" y="70" width="12" height="150"/><rect x="200" y="70" width="12" height="150"/><rect x="96" y="70" width="116" height="10"/></g>
  <path d="M10 196 q10 -38 54 -42 h66 q34 4 52 40 v20 h-172z" fill="#3A4250"/><circle cx="46" cy="214" r="17" fill="#22272F"/><circle cx="150" cy="214" r="17" fill="#22272F"/><path d="M62 160 h50 l22 24 h-86z" fill="#9DB3C8"/>
  <rect y="226" width="294" height="18" fill="#8E9AA6"/>
 </g>
 <path d="M12 12 L120 12 L40 256 L12 256 Z" fill="#fff" opacity=".18"/>
</g>
<path d="M362 40 L600 40 L930 500 L620 500 Z" fill="url(#tySun)" opacity=".55"/>
<path d="M650 40 L760 40 L1080 500 L960 500 Z" fill="url(#tySun)" opacity=".4"/>
<g transform="translate(1262 62)"><rect width="150" height="190" fill="#4A4C52"/><rect x="10" y="10" width="130" height="170" fill="#F7F7F5"/>
 <rect x="22" y="26" width="76" height="12" fill="#8D9097"/><g fill="#C9CCD2"><rect x="22" y="56" width="104" height="6"/><rect x="22" y="72" width="96" height="6"/><rect x="22" y="88" width="104" height="6"/><rect x="22" y="104" width="70" height="6"/></g></g>
<g transform="translate(1440 52)"><rect width="170" height="200" fill="#4A4C52"/><rect x="10" y="10" width="150" height="180" fill="#F7F7F5"/>
 <rect x="22" y="26" width="110" height="26" fill="#8D9097"/><g fill="#C9CCD2"><rect x="22" y="70" width="120" height="6"/><rect x="22" y="86" width="110" height="6"/><rect x="22" y="102" width="120" height="6"/><rect x="22" y="118" width="90" height="6"/></g></g>
<rect x="1240" y="452" width="370" height="60" fill="#E2D6C2"/><rect x="1240" y="446" width="370" height="10" fill="#EFE5D5"/>
<g transform="translate(1250 386)"><g fill="#3E444C"><path d="M0 18 h120 l-8 14 h-104z"/><path d="M0 40 h120 l-8 14 h-104z"/></g><g fill="#F6F6F4"><rect x="10" y="10" width="100" height="8"/><rect x="10" y="32" width="100" height="8"/></g></g>
<g transform="translate(1390 316)">
 <rect width="44" height="132" rx="3" fill="#4C5560"/><rect x="48" width="44" height="132" rx="3" fill="#D9433A"/><rect x="96" width="44" height="132" rx="3" fill="#3F8FC4"/><rect x="144" width="44" height="132" rx="3" fill="#2D4A6E"/><g fill="url(#tySpine)"><rect width="44" height="132" rx="3"/><rect x="48" width="44" height="132" rx="3"/><rect x="96" width="44" height="132" rx="3"/><rect x="144" width="44" height="132" rx="3"/></g>
 <g fill="#F4F1EA"><rect x="9" y="14" width="26" height="40" rx="2"/><rect x="57" y="14" width="26" height="40" rx="2"/><rect x="105" y="14" width="26" height="40" rx="2"/><rect x="153" y="14" width="26" height="40" rx="2"/></g>
 <g fill="#22262C"><circle cx="22" cy="104" r="7"/><circle cx="70" cy="104" r="7"/><circle cx="118" cy="104" r="7"/><circle cx="166" cy="104" r="7"/></g></g>
<path d="M0 500 H1600 V900 H0 Z" fill="url(#tyDesk)"/>
<rect x="0" y="500" width="1600" height="12" fill="#F7F0E4"/><rect x="0" y="512" width="1600" height="4" fill="#D8C9B1" opacity=".7"/>
<g transform="translate(40 392)"><rect width="60" height="140" rx="4" fill="#5A626C"/><rect x="66" y="8" width="60" height="132" rx="4" fill="#6B737D"/><g fill="url(#tySpine)"><rect width="60" height="140" rx="4"/><rect x="66" y="8" width="60" height="132" rx="4"/></g>
 <g fill="#F4F1EA"><rect x="12" y="16" width="36" height="50" rx="2"/><rect x="78" y="22" width="36" height="46" rx="2"/></g><g fill="#D9433A"><rect x="12" y="16" width="36" height="8"/><rect x="78" y="22" width="36" height="8"/></g>
 <g fill="#2A2F36"><circle cx="30" cy="114" r="8"/><circle cx="96" cy="114" r="8"/></g></g>
<defs>
 <filter id="tySh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
 <filter id="tySh2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
 <linearGradient id="tyCer" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#DCDFE4"/><stop offset=".22" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F3F4F6"/><stop offset="1" stop-color="#B9BEC6"/></linearGradient>
 <radialGradient id="tyCof" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#8A5530"/><stop offset=".6" stop-color="#5A3218"/><stop offset="1" stop-color="#3A1E0C"/></radialGradient>
 <linearGradient id="tyBand2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0A57A3"/><stop offset=".3" stop-color="#2F8CE8"/><stop offset="1" stop-color="#084C8B"/></linearGradient>
 <linearGradient id="tyPh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FAFAF8"/><stop offset=".6" stop-color="#E8E9E6"/><stop offset="1" stop-color="#C9CCCF"/></linearGradient>
 <linearGradient id="tyHs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#ECEDEB"/><stop offset="1" stop-color="#BFC3C8"/></linearGradient>
 <linearGradient id="tyCup" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9AA4B1"/><stop offset=".3" stop-color="#E9EDF2"/><stop offset=".7" stop-color="#D3D9E0"/><stop offset="1" stop-color="#8C96A3"/></linearGradient>
 <linearGradient id="tyStand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#151B25"/><stop offset=".45" stop-color="#3A4558"/><stop offset="1" stop-color="#151B25"/></linearGradient>
 <linearGradient id="tySpine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".25" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
</defs>
<!-- penyangga monitor: bayangan kontak + logam -->
<ellipse cx="800" cy="560" rx="170" ry="22" fill="#5A4426" opacity=".28" filter="url(#tySh)"/>
<path d="M772 470 h56 l10 78 h-76z" fill="url(#tyStand)"/>
<ellipse cx="800" cy="551" rx="128" ry="18" fill="#1B222E"/><ellipse cx="800" cy="545" rx="114" ry="12" fill="#3A4558"/><ellipse cx="770" cy="542" rx="60" ry="4" fill="#fff" opacity=".18"/>
<!-- tempat pena silinder -->
<g transform="translate(176 450)">
 <ellipse cx="38" cy="86" rx="46" ry="10" fill="#5A4426" opacity=".3" filter="url(#tySh2)"/>
 <g stroke-linecap="round"><path d="M22 14 L12 -40" stroke="#B4322A" stroke-width="8"/><path d="M22 14 L12 -40" stroke="#E86A60" stroke-width="3"/>
  <path d="M36 12 L38 -52" stroke="#1E3556" stroke-width="8"/><path d="M36 12 L38 -52" stroke="#4E72A6" stroke-width="3"/>
  <path d="M50 14 L62 -38" stroke="#2C74AE" stroke-width="8"/><path d="M50 14 L62 -38" stroke="#7DB9E8" stroke-width="3"/>
  <path d="M60 16 L74 -24" stroke="#B88A2C" stroke-width="7"/></g>
 <path d="M0 10 v66 a38 10 0 0 0 76 0 v-66z" fill="url(#tyCup)"/><ellipse cx="38" cy="10" rx="38" ry="10" fill="#7F8995"/><ellipse cx="38" cy="10" rx="33" ry="7" fill="#4A535E"/>
 <rect x="10" y="22" width="6" height="50" rx="3" fill="#fff" opacity=".55"/></g>
<!-- mug kopi keramik + uap -->
<g transform="translate(120 630)">
 <ellipse cx="50" cy="124" rx="70" ry="14" fill="#5A4426" opacity=".32" filter="url(#tySh)"/>
 <path d="M78 34 c40 -6 44 54 4 58" stroke="#C3C8CF" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M78 34 c40 -6 44 54 4 58" stroke="url(#tyCer)" stroke-width="12" fill="none" stroke-linecap="round"/>
 <path d="M0 6 v100 a16 16 0 0 0 16 16 h56 a16 16 0 0 0 16 -16 v-100z" fill="url(#tyCer)"/>
 <rect x="0" y="44" width="88" height="20" fill="url(#tyBand2)"/>
 <ellipse cx="44" cy="6" rx="44" ry="11" fill="#E9EBEE"/><ellipse cx="44" cy="7" rx="38" ry="8" fill="url(#tyCof)"/><ellipse cx="34" cy="5" rx="12" ry="2.5" fill="#fff" opacity=".35"/>
 <rect x="10" y="16" width="7" height="90" rx="3.5" fill="#fff" opacity=".7"/>
 <g class="ty-steam" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"><path d="M30 -8 c-10 -16 10 -24 0 -42"/><path d="M52 -10 c-10 -16 10 -24 0 -44"/></g></g>
<!-- telepon meja bervolume -->
<g transform="translate(1262 586)">
 <ellipse cx="110" cy="128" rx="130" ry="16" fill="#5A4426" opacity=".3" filter="url(#tySh)"/>
 <path d="M14 48 q-8 70 44 76 h104 q52 -6 44 -76z" fill="url(#tyPh)" stroke="#B8BCC1" stroke-width="2"/>
 <path d="M30 60 q80 -10 160 0" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/>
 <rect x="112" y="66" width="74" height="44" rx="8" fill="#D2D5D8"/>
 <g><circle cx="128" cy="78" r="5" fill="#9AA0A8"/><circle cx="149" cy="78" r="5" fill="#9AA0A8"/><circle cx="170" cy="78" r="5" fill="#9AA0A8"/><circle cx="128" cy="97" r="5" fill="#9AA0A8"/><circle cx="149" cy="97" r="5" fill="#9AA0A8"/><circle cx="170" cy="97" r="5" fill="#9AA0A8"/></g>
 <g fill="#fff" opacity=".7"><circle cx="126.5" cy="76.5" r="1.6"/><circle cx="147.5" cy="76.5" r="1.6"/><circle cx="168.5" cy="76.5" r="1.6"/></g>
 <rect x="30" y="68" width="66" height="26" rx="5" fill="#7FA08A"/><rect x="34" y="72" width="58" height="8" rx="3" fill="#A9C6B2"/>
 <path d="M-4 30 q112 -58 228 0 q8 6 0 16 q-114 -36 -228 0 q-8 -10 0 -16z" fill="url(#tyHs)" stroke="#B3B8BE" stroke-width="2"/>
 <path d="M20 22 q90 -34 180 0" stroke="#fff" stroke-width="5" fill="none" opacity=".9" stroke-linecap="round"/>
 <path d="M6 44 c-30 10 -10 24 -30 30 c-20 8 0 22 -22 30 c-20 8 2 22 -18 30" stroke="#C9CCD0" stroke-width="5" fill="none" stroke-linecap="round"/></g>
<!-- tumpukan kertas -->
<g transform="translate(1396 762)">
 <ellipse cx="96" cy="26" rx="110" ry="10" fill="#5A4426" opacity=".25" filter="url(#tySh2)"/>
 <rect width="194" height="22" fill="#E2E2DE"/><g fill="#CFCFCA"><rect y="6" width="194" height="2"/><rect y="13" width="194" height="2"/></g>
 <rect x="3" y="-16" width="190" height="18" fill="#F0F0EC"/><rect x="-2" y="-30" width="192" height="16" fill="#FBFBF9"/>
 <g fill="#C5C8CD"><rect x="18" y="-25" width="110" height="5" rx="2"/></g></g>
<rect width="1600" height="900" fill="url(#tyVig)"/>
</svg>`;

/* tangan kiri (tampak punggung tangan, jari ke atas). Tangan kanan = cermin. */
const HAND=`<svg class="ty-hsvg" viewBox="-60 -10 340 460" aria-hidden="true">
 <defs>
  <radialGradient id="tyBk" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#F8D2B2"/><stop offset=".65" stop-color="#EDB993"/><stop offset="1" stop-color="#D99C76"/></radialGradient>
  <linearGradient id="tyFg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#F6CDAB"/><stop offset=".6" stop-color="#EDBB95"/><stop offset="1" stop-color="#D99E78"/></linearGradient>
  <linearGradient id="tySl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8F1C17"/><stop offset=".35" stop-color="#D3312B"/><stop offset=".7" stop-color="#B8271F"/><stop offset="1" stop-color="#7E1813"/></linearGradient>
 </defs>
 <g transform="rotate(24 120 250)">
  <g class="ty-arm"><path d="M76 252 C 70 300 60 360 48 460 L 210 460 C 196 360 176 300 168 252 Z" fill="url(#tySl)"/>
   <path d="M74 250 Q121 266 170 250 L172 270 Q121 286 72 270 Z" fill="#A3231D"/><path d="M90 300 q-6 60 -14 150" stroke="#7E1813" stroke-width="3" fill="none" opacity=".45"/><path d="M152 300 q8 60 16 150" stroke="#7E1813" stroke-width="3" fill="none" opacity=".45"/></g>
  <g class="ty-f f4"><path d="M175.5 221.2 Q195.4 189.5 210.3 154.8 C218.6 140.8 194.5 126.5 186.2 140.5 Q162.9 170.2 144.5 202.8 Z" fill="url(#tyFg)" stroke="#B9785A" stroke-width="1.5"/><ellipse cx="196.1" cy="151.2" rx="12.9" ry="14.0" transform="rotate(30.7 196.1 151.2)" fill="#C98763" opacity=".22"/><ellipse cx="200.0" cy="144.7" rx="7.8" ry="5.6" transform="rotate(30.7 200.0 144.7)" fill="#F6D9C6" stroke="#D9A88A" stroke-width=".8"/><ellipse cx="198.5" cy="144.7" rx="2.8" ry="1.7" transform="rotate(30.7 200.0 144.7)" fill="#fff" opacity=".7"/><circle class="tip" cx="204.0" cy="138.0" r="1" fill="none"/></g>
  <g class="ty-f f0"><path d="M84.9 157.9 Q81.7 126.7 73.8 96.2 C71.8 81.8 47.0 85.3 49.0 99.6 Q49.7 131.2 55.1 162.1 Z" fill="url(#tyFg)" stroke="#B9785A" stroke-width="1.5"/><ellipse cx="61.9" cy="101.6" rx="11.5" ry="12.5" transform="rotate(-7.9 61.9 101.6)" fill="#C98763" opacity=".22"/><path d="M75.1 128.5 Q66.2 132.7 56.5 131.0" stroke="#B9785A" stroke-width="1.5" fill="none" opacity="0.55" stroke-linecap="round"/><path d="M72.3 108.3 Q63.4 112.6 53.7 110.9" stroke="#B9785A" stroke-width="1.5" fill="none" opacity="0.4" stroke-linecap="round"/><ellipse cx="61.0" cy="94.9" rx="7.0" ry="5.0" transform="rotate(-7.9 61.0 94.9)" fill="#F6D9C6" stroke="#D9A88A" stroke-width=".8"/><ellipse cx="59.5" cy="94.9" rx="2.5" ry="1.5" transform="rotate(-7.9 61.0 94.9)" fill="#fff" opacity=".7"/><circle class="tip" cx="60.0" cy="88.0" r="1" fill="none"/></g><g class="ty-f f1"><path d="M114.0 149.2 Q113.1 106.5 107.0 64.1 C106.2 48.4 79.3 49.8 80.1 65.5 Q78.5 108.3 82.0 150.8 Z" fill="url(#tyFg)" stroke="#B9785A" stroke-width="1.5"/><ellipse cx="93.8" cy="68.8" rx="12.4" ry="13.5" transform="rotate(-3.0 93.8 68.8)" fill="#C98763" opacity=".22"/><path d="M105.9 109.2 Q96.1 112.7 85.9 110.2" stroke="#B9785A" stroke-width="1.5" fill="none" opacity="0.55" stroke-linecap="round"/><path d="M104.5 82.3 Q94.7 85.8 84.5 83.3" stroke="#B9785A" stroke-width="1.5" fill="none" opacity="0.4" stroke-linecap="round"/><ellipse cx="93.4" cy="61.5" rx="7.6" ry="5.4" transform="rotate(-3.0 93.4 61.5)" fill="#F6D9C6" stroke="#D9A88A" stroke-width=".8"/><ellipse cx="91.8" cy="61.5" rx="2.7" ry="1.6" transform="rotate(-3.0 93.4 61.5)" fill="#fff" opacity=".7"/><circle class="tip" cx="93.0" cy="54.0" r="1" fill="none"/></g><g class="ty-f f2"><path d="M143.5 146.2 Q145.3 100.8 141.9 55.3 C142.0 39.1 114.1 38.8 113.9 55.1 Q109.6 100.4 110.5 145.8 Z" fill="url(#tyFg)" stroke="#B9785A" stroke-width="1.5"/><ellipse cx="127.8" cy="59.4" rx="12.9" ry="14.0" transform="rotate(0.6 127.8 59.4)" fill="#C98763" opacity=".22"/><path d="M137.8 103.3 Q127.4 106.2 117.1 103.1" stroke="#B9785A" stroke-width="1.5" fill="none" opacity="0.55" stroke-linecap="round"/><path d="M138.1 74.7 Q127.7 77.6 117.3 74.5" stroke="#B9785A" stroke-width="1.5" fill="none" opacity="0.4" stroke-linecap="round"/><ellipse cx="127.9" cy="51.8" rx="7.8" ry="5.6" transform="rotate(0.6 127.9 51.8)" fill="#F6D9C6" stroke="#D9A88A" stroke-width=".8"/><ellipse cx="126.2" cy="51.8" rx="2.8" ry="1.7" transform="rotate(0.6 127.9 51.8)" fill="#fff" opacity=".7"/><circle class="tip" cx="128.0" cy="44.0" r="1" fill="none"/></g><g class="ty-f f3"><path d="M172.0 153.2 Q176.4 112.7 175.6 71.8 C176.8 56.2 149.9 54.1 148.7 69.7 Q141.8 110.1 140.0 150.8 Z" fill="url(#tyFg)" stroke="#B9785A" stroke-width="1.5"/><ellipse cx="161.9" cy="74.8" rx="12.4" ry="13.5" transform="rotate(4.4 161.9 74.8)" fill="#C98763" opacity=".22"/><path d="M168.9 114.1 Q158.7 116.4 148.9 112.6" stroke="#B9785A" stroke-width="1.5" fill="none" opacity="0.55" stroke-linecap="round"/><path d="M170.9 88.4 Q160.7 90.6 150.9 86.8" stroke="#B9785A" stroke-width="1.5" fill="none" opacity="0.4" stroke-linecap="round"/><ellipse cx="162.4" cy="67.5" rx="7.6" ry="5.4" transform="rotate(4.4 162.4 67.5)" fill="#F6D9C6" stroke="#D9A88A" stroke-width=".8"/><ellipse cx="160.8" cy="67.5" rx="2.7" ry="1.6" transform="rotate(4.4 162.4 67.5)" fill="#fff" opacity=".7"/><circle class="tip" cx="163.0" cy="60.0" r="1" fill="none"/></g>
  <path class="ty-palm" d="M84 258 C 74 236 60 206 56 182 C 52 164 58 152 70 150 Q 86 142 104 146 Q 122 138 140 144 Q 158 140 170 150 Q 184 154 186 170 C 188 192 180 220 170 240 C 166 250 162 256 158 260 Z" fill="url(#tyBk)"/>
  <path d="M84 258 C 74 236 60 206 56 182 C 52 164 58 152 70 150" stroke="#B9785A" stroke-width="1.7" fill="none"/>
  <path d="M170 150 Q 184 154 186 170 C 188 192 180 220 170 240 C 166 250 162 256 158 260" stroke="#B9785A" stroke-width="1.7" fill="none"/>
  <g fill="#FCDDC4" opacity=".7"><ellipse cx="68" cy="158" rx="11" ry="6"/><ellipse cx="96" cy="150" rx="12" ry="6.5"/><ellipse cx="127" cy="147" rx="12" ry="6.5"/><ellipse cx="157" cy="153" rx="11" ry="6"/></g>
  <g stroke="#CF9470" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"><path d="M96 162 Q 100 196 106 230"/><path d="M127 160 Q 126 196 124 230"/><path d="M155 166 Q 148 198 142 230"/></g>
  <path d="M72 214 Q 120 240 174 212" stroke="#C98763" stroke-width="12" fill="none" opacity=".16" stroke-linecap="round"/>
 </g>
</svg>`;

function build(root,spec){
  root.innerHTML=`<div class="ty-stage">${SCENE}
   <div class="ty-mon"><div class="ty-scr" aria-live="polite"></div><span class="ty-led"></span></div>
   <div class="ty-kbw"><div class="ty-kb">${ROWS.map(r=>'<div class="ty-row">'+r.map(([c,l,w])=>'<span class="ty-k" data-c="'+c+'"'+(w?' style="--w:'+w+'"':'')+'><i>'+esc(l)+'</i></span>').join('')+'</div>').join('')}</div></div>
   <div class="ty-hw L"><div class="ty-hi">${HAND}</div></div>
   <div class="ty-hw R"><div class="ty-hi">${HAND}</div></div>
   <button class="ty-start" type="button"><b>Klik di sini untuk mulai mengetik</b><span>Gunakan keyboard laptopmu</span></button>
  </div><input class="ty-in" type="text" aria-label="Ketik balasan di sini" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">`;
}

function mount(sl,spec,opt){
  const root=$('.ty',sl); build(root,spec);
  const scr=$('.ty-scr',root), inp=$('.ty-in',root), kb=$('.ty-kb',root), stage=$('.ty-stage',root);
  const H={L:{el:$('.ty-hw.L',root),rx:0,ry:0,mx:0,my:0,t:0},R:{el:$('.ty-hw.R',root),rx:0,ry:0,mx:0,my:0,t:0}};
  const S={li:0,typed:[],keys:0,good:0,t0:0,tEnd:0,lock:false,fin:false,tick:null,last:[]};
  const key=c=>$('.ty-k[data-c="'+c+'"]',kb);
  const free=spec.ty==='text', tgt=()=>free?'':spec.lines[S.li][1];
  const WHO={host:'Host',zoe:'Zoe',rian:'Rian',leia:'Bu Leia'};

  function setHand(h,quick){ const o=H[h]; o.el.classList.toggle('back',!quick);
    o.el.style.transform='translate('+(o.rx+o.mx)+'px,'+(o.ry+o.my)+'px) rotate('+(o.rot||0)+'deg)'; }
  function center(el){ const r=el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; }
  /* posisi istirahat: telunjuk kiri di F, telunjuk kanan di J */
  function calibrate(){ ['L','R'].forEach(h=>{ const o=H[h]; o.rx=o.ry=o.mx=o.my=0; o.rot=0; o.el.classList.add('back'); o.el.style.transform='none';
    const tip=$('.f3 .tip',o.el), k=key(h==='L'?'KeyF':'KeyJ'); if(!tip||!k) return; const [tx,ty]=center(tip), [kx,ky]=center(k);
    o.rx=kx-tx; o.ry=ky-ty+6; setHand(h,false); }); }
  function press(code){ const k=key(code); if(k){ k.classList.remove('dn'); void k.offsetWidth; k.classList.add('dn'); setTimeout(()=>k.classList.remove('dn'),120); }
    const f=FING[code]||(code==='Space'?[S.space=(S.space==='L'?'R':'L'),4]:null); if(!f||!k||reduce) return;
    const [h,fi]=f, o=H[h], fg=$('.f'+fi,o.el), tip=$('.tip',fg);
    const [tx,ty]=center(tip), [kx,ky]=center(k);
    /* tangan bergeser sebagian, sisanya dijangkau jari; sedikit acak supaya tidak monoton */
    o.mx=Math.max(-150,Math.min(150,o.mx+(kx-tx)*.82+(Math.random()-.5)*4)); o.my=Math.max(-70,Math.min(50,o.my+(ky-ty)*.62));
    o.rot=(Math.random()-.5)*3+(h==='L'?-1:1)*Math.min(3,Math.abs(o.mx)/60); setHand(h,true);
    fg.classList.remove('p'); void fg.getBoundingClientRect(); fg.classList.add('p'); setTimeout(()=>fg.classList.remove('p'),140);
    const now=performance.now(); S.last=S.last.filter(t=>now-t<1200); S.last.push(now); root.classList.toggle('fast',S.last.length>=5);
    clearTimeout(o.t); o.t=setTimeout(()=>{ o.mx=o.my=0; o.rot=0; setHand(h,false); },420); }

  function stats(){ const ms=(S.tEnd||performance.now())-(S.t0||performance.now()), min=Math.max(ms/60000,1/60);
    return {wpm:S.t0?Math.round((S.good/5)/min):0, acc:S.keys?Math.round(S.good/S.keys*100):100, time:S.t0?ms:0}; }
  const mmss=ms=>{ const s=Math.floor(ms/1000); return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); };
  function render(){ root.classList.toggle('fin',S.fin); if(free) return renderFree(); const T=tgt(), n=S.typed.length, st=stats();
    if(S.fin){ scr.innerHTML=`<div class="ty-app"><header><i class="ty-dots"><b></b><b></b><b></b></i><span>Chat · Bu Leia</span></header><div class="ty-done">
      <span class="ty-badge">Latihan selesai</span><h3>Chat Bu Leia terbalas!</h3><div class="ty-big"><div><b>${st.wpm}</b><span>WPM</span></div><div><b>${st.acc}%</b><span>Akurasi</span></div><div><b>${mmss(st.time)}</b><span>Waktu</span></div></div>
      <div class="ty-acts"><button type="button" class="ty-btn" data-next>Lanjut</button><button type="button" class="ty-btn ghost" data-again>Ulangi</button></div></div></div>`;
      $('[data-next]',scr).onclick=()=>{ const nx=document.getElementById('next'); if(nx) nx.click(); };
      $('[data-again]',scr).onclick=()=>{ reset(); inp.focus({preventScroll:true}); }; return; }
    const chat=spec.lines.slice(0,S.li+1).map(([q,a],j)=>'<p class="ty-msg in"><span>Bu Leia</span>'+esc(q)+'</p>'+(j<S.li?'<p class="ty-msg out"><span>Zoe (kamu)</span>'+esc(a)+'</p>':'')).join('');
    const chars=[...T].map((c,j)=>{ let cls=(j<n?(same(S.typed[j],c)?'ok':'no'):(j===n?'cur':''))+(j===n-1?' nw':''); const show=j<n&&!same(S.typed[j],c)?(c===' '?'·':esc(c)):(c===' '?' ':esc(c)); return '<span class="'+cls+'">'+show+'</span>'; }).join('');
    const prog=((S.li+n/T.length)/spec.lines.length*100).toFixed(1);
    scr.innerHTML=`<div class="ty-app"><header><i class="ty-dots"><b></b><b></b><b></b></i><span>Chat · Bu Leia</span><em>${mmss(st.time)}</em></header>
     <div class="ty-chat">${chat}</div>
     <div class="ty-type"><span class="ty-lab">Ketik balasan ${S.li+1} dari ${spec.lines.length}</span><p class="ty-txt">${chars}</p></div>
     <footer><div class="ty-pg"><i style="width:${prog}%"></i></div><span><b>${st.wpm}</b> WPM</span><span><b>${st.acc}%</b> Akurasi</span></footer></div>`;
    const ch=$('.ty-chat',scr); ch.scrollTop=ch.scrollHeight;
    $$('.ty-k.nx',kb).forEach(k=>k.classList.remove('nx')); const nk=key(codeOf(T[n]||'')); if(nk) nk.classList.add('nx'); }

  /* mode jawaban bebas (pertanyaan terbuka): tanpa teks target, jawaban siswa tampil langsung di monitor */
  const words=t=>t.trim()?t.trim().split(/\s+/).length:0;
  function renderFree(){ const st=stats(), txt=S.typed.join(''), w=words(txt), ok3=txt.trim().length>=3;
    const bar='<header><i class="ty-dots"><b></b><b></b><b></b></i></header>';
    if(S.fin){ scr.innerHTML='<div class="ty-app">'+bar.replace(/<em>.*<\/em>/,'')+'<div class="ty-done">'
      +'<svg class="ty-check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="M15 27l7 7 15-16"/></svg>'
      +'<h3>Jawaban tersimpan</h3><p class="ty-quote">'+esc(txt.trim())+'</p><p class="ty-note2">Jawabanmu ikut dikirim ke pengajar setelah Kasus Akhir selesai.</p>'
      +'<div class="ty-acts"><button type="button" class="ty-btn" data-next>Lanjut <i>&rarr;</i></button></div></div></div>';
      $('[data-next]',scr).onclick=()=>{ const nx=document.getElementById('next'); if(nx) nx.click(); }; return; }
    const pre=spec.pre?'<div class="ty-ctx2"><span>Konteks</span>'+spec.pre+'</div>':'';
    const body=txt?esc(txt.slice(0,-1))+'<span class="nw">'+esc(txt.slice(-1))+'</span>':'<span class="ty-ph">Mulai ketik jawabanmu…</span>';
    scr.innerHTML='<div class="ty-app ty-fm">'+bar
     +'<div class="ty-qb"><span>Pertanyaan</span><p>'+esc(spec.q)+'</p></div>'
     +'<div class="ty-type ty-free"><span class="ty-lab">Jawabanmu</span><p class="ty-txt">'+body+'<span class="cur"> </span></p></div>'
     +'<footer><span class="ty-msgx">'+(S.msg||'')+'</span>'
     +'<button type="button" class="ty-btn ty-send'+(ok3?' ready'+(S.wasReady?'':' wake'):'')+'" data-send'+(ok3?'':' disabled')+'>Kirim Jawaban <i>&rarr;</i></button></footer></div>';
    S.wasReady=ok3; const tb=$('.ty-free',scr); tb.scrollTop=tb.scrollHeight;
    $('[data-send]',scr).onclick=submit; }
  function submit(){ const txt=S.typed.join('').trim(); if(txt.length<3){ S.msg='Tulis jawabanmu dulu, ya.'; render(); return; }
    S.msg=''; S.fin=true; S.tEnd=performance.now(); clearInterval(S.tick); if(opt.sfx&&opt.sfx.good) opt.sfx.good(); render(); if(opt.submit) opt.submit(txt); }
  function reset(){ S.li=0; S.typed=[]; S.keys=0; S.good=0; S.t0=0; S.tEnd=0; S.fin=false; S.lock=false; clearInterval(S.tick); S.tick=null; render(); }
  function lineDone(){ S.lock=true; if(opt.sfx&&opt.sfx.good) opt.sfx.good(); scr.classList.add('sent');
    setTimeout(()=>{ scr.classList.remove('sent'); S.lock=false; if(S.li<spec.lines.length-1){ S.li++; S.typed=[]; render(); }
      else { S.fin=true; S.tEnd=performance.now(); clearInterval(S.tick); $$('.ty-k.nx',kb).forEach(k=>k.classList.remove('nx')); render(); if(opt.done) opt.done(); } },650); }

  function typeChar(ch,code){ if(S.fin||S.lock) return; const T=tgt(); if(!free&&S.typed.length>=T.length) return;
    if(!S.t0){ S.t0=performance.now(); S.tick=setInterval(()=>{ if(!S.fin) render(); },1000); }
    if(free){ if(S.typed.length>=600) return; S.typed.push(ch); S.keys++; S.good++; S.msg=''; press(code||codeOf(ch)); render(); return; }
    const ok=same(ch,T[S.typed.length]); S.typed.push(ch); S.keys++; if(ok) S.good++;
    press(code||codeOf(ch)); render(); if(S.typed.length===T.length) lineDone(); }
  function back(){ if(S.fin||S.lock) return; press('Backspace'); if(S.typed.length){ S.typed.pop(); render(); } }
  inp.addEventListener('keydown',e=>{ if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing) return; const code=e.code||codeOf(e.key);
    if(e.key==='Shift'){ press(code); return; }
    if(e.key==='Tab'||e.key==='Unidentified'||e.key==='Process') return;
    if(S.fin){ if(e.key==='Enter'){ e.preventDefault(); const nx=document.getElementById('next'); if(nx) nx.click(); } return; }
    if(e.key==='Backspace'){ e.preventDefault(); back(); return; }
    if(free&&e.key==='Enter'){ e.preventDefault(); press('Enter'); submit(); return; }
    if(e.key.length!==1) return;
    e.preventDefault(); typeChar(e.key,code); });
  /* cadangan: keyboard ponsel/IME atau teks yang disisipkan tanpa keydown */
  inp.addEventListener('beforeinput',e=>{ if(e.inputType==='deleteContentBackward'){ e.preventDefault(); back(); } });
  inp.addEventListener('input',()=>{ const v=inp.value; inp.value=''; [...v].forEach(ch=>typeChar(ch)); });

  const focus=()=>{ inp.focus({preventScroll:true}); };
  inp.addEventListener('focus',()=>root.classList.add('on')); inp.addEventListener('blur',()=>root.classList.remove('on'));
  stage.addEventListener('pointerdown',e=>{ if(e.target.closest('button[data-next],button[data-again],button[data-send]')) return; e.preventDefault(); focus(); });
  $('.ty-start',root).addEventListener('click',focus);
  addEventListener('resize',()=>{ if(sl.classList.contains('active')) calibrate(); });
  render();
  return { enter(){ requestAnimationFrame(()=>requestAnimationFrame(()=>{ calibrate(); render(); focus(); })); } };
}
window.TypingSim={mount};
})();
