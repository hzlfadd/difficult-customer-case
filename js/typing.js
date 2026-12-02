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
  <radialGradient id="tyBk" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#FADDC5"/><stop offset=".55" stop-color="#F1C4A1"/><stop offset="1" stop-color="#E1A986"/></radialGradient>
  <linearGradient id="tyFg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F8D6BC"/><stop offset=".55" stop-color="#F1C4A1"/><stop offset="1" stop-color="#E2AA87"/></linearGradient>
  <linearGradient id="tySl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#93231D"/><stop offset=".35" stop-color="#C9302A"/><stop offset=".75" stop-color="#B02821"/><stop offset="1" stop-color="#851B16"/></linearGradient>
 </defs>
 <g transform="rotate(24 120 250)">
  <g class="ty-arm"><path d="M78 254 C 72 302 62 362 50 460 L 208 460 C 194 362 174 302 166 254 Z" fill="url(#tySl)"/>
   <path d="M76 252 Q121 266 168 252 L170 272 Q121 288 74 272 Z" fill="#A3271F"/>
   <path d="M94 306 q-6 60 -14 150" stroke="#7A1915" stroke-width="2.5" fill="none" opacity=".35"/><path d="M150 306 q8 60 16 150" stroke="#7A1915" stroke-width="2.5" fill="none" opacity=".35"/></g>
  <g class="ty-f f4"><path d="M173.5 223.2 Q190.7 191.0 207.8 158.6 C217.0 143.2 192.1 128.4 182.9 143.8 Q159.1 172.1 142.5 204.8 Z" fill="none" stroke="#CF997A" stroke-width="3.0" stroke-linejoin="round"/><path d="M173.5 223.2 Q190.7 191.0 207.8 158.6 C217.0 143.2 192.1 128.4 182.9 143.8 Q159.1 172.1 142.5 204.8 Z" fill="url(#tyFg)"/><ellipse cx="187.8" cy="176.6" rx="4.7" ry="22.4" transform="rotate(30.7 187.8 176.6)" fill="#FFE6D2" opacity=".55"/><ellipse cx="197.6" cy="147.5" rx="7.8" ry="6.1" transform="rotate(30.7 197.6 147.5)" fill="#F7DCCB" opacity=".9"/><circle class="tip" cx="202.0" cy="140.0" r="1" fill="none"/></g>
  <g class="ty-f f0"><path d="M86.8 163.6 Q84.9 131.6 74.1 101.1 C71.7 85.8 47.0 89.8 49.5 105.1 Q54.2 136.6 57.2 168.4 Z" fill="none" stroke="#CF997A" stroke-width="3.0" stroke-linejoin="round"/><path d="M86.8 163.6 Q84.9 131.6 74.1 101.1 C71.7 85.8 47.0 89.8 49.5 105.1 Q54.2 136.6 57.2 168.4 Z" fill="url(#tyFg)"/><ellipse cx="70.7" cy="124.4" rx="3.9" ry="19.5" transform="rotate(-9.2 70.7 124.4)" fill="#FFE6D2" opacity=".55"/><path d="M71.9 120.5 Q65.2 124.1 57.7 122.7" stroke="#D9A486" stroke-width="1.2" fill="none" opacity=".7" stroke-linecap="round"/><ellipse cx="61.2" cy="99.4" rx="6.8" ry="5.2" transform="rotate(-9.2 61.2 99.4)" fill="#F7DCCB" opacity=".9"/><circle class="tip" cx="60.0" cy="92.0" r="1" fill="none"/></g><g class="ty-f f1"><path d="M115.0 155.2 Q115.8 112.1 108.1 69.4 C107.2 52.7 80.3 54.1 81.1 70.8 Q82.5 113.8 83.0 156.8 Z" fill="none" stroke="#CF997A" stroke-width="3.0" stroke-linejoin="round"/><path d="M115.0 155.2 Q115.8 112.1 108.1 69.4 C107.2 52.7 80.3 54.1 81.1 70.8 Q82.5 113.8 83.0 156.8 Z" fill="url(#tyFg)"/><ellipse cx="102.0" cy="101.8" rx="4.2" ry="25.5" transform="rotate(-2.9 102.0 101.8)" fill="#FFE6D2" opacity=".55"/><path d="M103.7 96.8 Q96.1 99.7 88.3 97.6" stroke="#D9A486" stroke-width="1.2" fill="none" opacity=".7" stroke-linecap="round"/><ellipse cx="94.4" cy="66.1" rx="7.3" ry="5.7" transform="rotate(-2.9 94.4 66.1)" fill="#F7DCCB" opacity=".9"/><circle class="tip" cx="94.0" cy="58.0" r="1" fill="none"/></g><g class="ty-f f2"><path d="M143.5 152.2 Q145.9 106.5 141.9 60.7 C142.0 43.4 114.0 43.1 113.9 60.5 Q111.5 106.1 110.5 151.8 Z" fill="none" stroke="#CF997A" stroke-width="3.0" stroke-linejoin="round"/><path d="M143.5 152.2 Q145.9 106.5 141.9 60.7 C142.0 43.4 114.0 43.1 113.9 60.5 Q111.5 106.1 110.5 151.8 Z" fill="url(#tyFg)"/><ellipse cx="133.5" cy="94.9" rx="4.3" ry="27.0" transform="rotate(0.6 133.5 94.9)" fill="#FFE6D2" opacity=".55"/><path d="M135.5 89.7 Q127.6 92.1 119.7 89.5" stroke="#D9A486" stroke-width="1.2" fill="none" opacity=".7" stroke-linecap="round"/><ellipse cx="127.9" cy="56.4" rx="7.6" ry="5.9" transform="rotate(0.6 127.9 56.4)" fill="#F7DCCB" opacity=".9"/><circle class="tip" cx="128.0" cy="48.0" r="1" fill="none"/></g><g class="ty-f f3"><path d="M171.0 159.2 Q173.5 118.2 174.6 77.1 C175.8 60.4 148.9 58.4 147.6 75.1 Q140.3 115.7 139.0 156.8 Z" fill="none" stroke="#CF997A" stroke-width="3.0" stroke-linejoin="round"/><path d="M171.0 159.2 Q173.5 118.2 174.6 77.1 C175.8 60.4 148.9 58.4 147.6 75.1 Q140.3 115.7 139.0 156.8 Z" fill="url(#tyFg)"/><ellipse cx="164.6" cy="106.7" rx="4.2" ry="24.5" transform="rotate(4.3 164.6 106.7)" fill="#FFE6D2" opacity=".55"/><path d="M166.8 102.2 Q159.0 104.1 151.6 101.0" stroke="#D9A486" stroke-width="1.2" fill="none" opacity=".7" stroke-linecap="round"/><ellipse cx="161.4" cy="72.1" rx="7.3" ry="5.7" transform="rotate(4.3 161.4 72.1)" fill="#F7DCCB" opacity=".9"/><circle class="tip" cx="162.0" cy="64.0" r="1" fill="none"/></g>
  <path class="ty-palm" d="M86 262 C 76 238 62 210 58 186 C 55 168 60 156 72 152 C 90 146 108 146 126 146 C 144 146 160 148 170 156 C 182 164 186 178 184 196 C 182 220 174 240 164 256 C 160 262 158 264 156 266 Z" fill="url(#tyBk)"/>
  <path d="M86 262 C 76 238 62 210 58 186 C 55 168 60 156 72 152" stroke="#CF997A" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <path d="M170 156 C 182 164 186 178 184 196 C 182 220 174 240 164 256 C 160 262 158 264 156 266" stroke="#CF997A" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <g fill="#FFE4CF" opacity=".55"><ellipse cx="74" cy="164" rx="10" ry="5"/><ellipse cx="100" cy="156" rx="11" ry="5.5"/><ellipse cx="128" cy="153" rx="11" ry="5.5"/><ellipse cx="155" cy="158" rx="10" ry="5"/></g>
  <ellipse cx="104" cy="196" rx="34" ry="22" fill="#FFE6D2" opacity=".35"/>
  <path d="M74 226 Q 120 248 172 224" stroke="#D89F7E" stroke-width="14" fill="none" opacity=".14" stroke-linecap="round"/>
 </g>
</svg>`;

/* ID gradasi/filter dibuat unik per adegan dan per tangan: kalau ID kembar dan adegan pertama disembunyikan,
   gambar di adegan lain kehilangan warnanya (tampak transparan, tinggal garis) */
let HID=0; const uniq=h=>{ const n=++HID; return h.replace(/\b(ty(?:Band2|Band|Bk|Cer|Cof|Cup|Desk|Fg|Glass|Hs|Ph|Sh2|Sh|Side|Sl|Spine|Stand|Sun|Vig|Wall))\b/g,'$1_'+n); };
const hand=()=>uniq(HAND);
function build(root,spec){
  root.innerHTML=`<div class="ty-stage">${uniq(SCENE)}
   <div class="ty-mon"><div class="ty-scr" aria-live="polite"></div><span class="ty-led"></span></div>
   <div class="ty-kbw"><div class="ty-kb">${ROWS.map(r=>'<div class="ty-row">'+r.map(([c,l,w])=>'<span class="ty-k" data-c="'+c+'"'+(w?' style="--w:'+w+'"':'')+'><i>'+esc(l)+'</i></span>').join('')+'</div>').join('')}</div></div>
   <div class="ty-hw L"><div class="ty-hi">${hand()}</div></div>
   <div class="ty-hw R"><div class="ty-hi">${hand()}</div></div>
   <button class="ty-start" type="button"><b>Klik di sini untuk mulai mengetik</b><span>Gunakan keyboard laptopmu</span></button>
  </div><input class="ty-in" type="text" aria-label="Ketik balasan di sini" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">`;
}

function mount(sl,spec,opt){
  const root=$('.ty',sl); build(root,spec);
  const scr=$('.ty-scr',root), inp=$('.ty-in',root), kb=$('.ty-kb',root), stage=$('.ty-stage',root);
  const H={L:{el:$('.ty-hw.L',root),rx:0,ry:0,mx:0,my:0,t:0},R:{el:$('.ty-hw.R',root),rx:0,ry:0,mx:0,my:0,t:0}};
  const S={li:0,typed:[],keys:0,good:0,t0:0,tEnd:0,lock:false,fin:false,tick:null,last:[],at:0};
  /* pesan baru: animasi 'sedang mengetik' berjalan terus walau layar digambar ulang tiap ketukan (jeda negatif) */
  const nw=()=>{ const e=performance.now()-S.at; return e<1600?' ty-new" style="--t:-'+Math.round(e)+'ms':''; };
  const DOTS='<em class="ty-tdots" aria-hidden="true"><i></i><i></i><i></i></em>';
  const key=c=>$('.ty-k[data-c="'+c+'"]',kb);
  /* ext = layar monitor diisi dari luar (Chat Bebas): ketikan bebas, Enter mengirim lewat opt.send */
  const free=spec.ty==='text', ext=spec.ty==='ext', tgt=()=>free||ext?'':spec.lines[S.li][1];
  const WHO={host:'Host',zoe:'Zoe',rian:'Rian',leia:'Bu Leia'};

  function setHand(h,quick){ const o=H[h]; o.el.classList.toggle('back',!quick);
    o.el.style.transform='translate('+(o.rx+o.mx)+'px,'+(o.ry+o.my)+'px) rotate('+(o.rot||0)+'deg)'; }
  function center(el){ const r=el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; }
  /* posisi istirahat: telunjuk kiri di F, telunjuk kanan di J */
  function calibrate(){ ['L','R'].forEach(h=>{ const o=H[h]; o.rx=o.ry=o.mx=o.my=0; o.rot=0; o.el.classList.add('back'); o.el.style.transform='none';
    const tip=$('.f3 .tip',o.el), k=key(h==='L'?'KeyF':'KeyJ'); if(!tip||!k) return; const [tx,ty]=center(tip), [kx,ky]=center(k);
    o.rx=kx-tx; o.ry=ky-ty+6; setHand(h,false); }); }
  function press(code){ if(window.DCC_AUDIO) DCC_AUDIO.play('key'); const k=key(code); if(k){ k.classList.remove('dn'); void k.offsetWidth; k.classList.add('dn'); setTimeout(()=>k.classList.remove('dn'),120); }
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
  function render(){ root.classList.toggle('fin',S.fin); if(ext){ if(opt.screen) opt.screen(scr,S.typed.join(''),S); return; } if(free) return renderFree(); const T=tgt(), n=S.typed.length, st=stats();
    if(S.fin){ scr.innerHTML=`<div class="ty-app"><header><i class="ty-dots"><b></b><b></b><b></b></i><span>Chat · Bu Leia</span></header><div class="ty-done">
      <span class="ty-badge">Latihan selesai</span><h3>Chat Bu Leia terbalas!</h3><div class="ty-big"><div><b>${st.wpm}</b><span>WPM</span></div><div><b>${st.acc}%</b><span>Akurasi</span></div><div><b>${mmss(st.time)}</b><span>Waktu</span></div></div>
      <div class="ty-acts"><button type="button" class="ty-btn" data-next>Lanjut</button><button type="button" class="ty-btn ghost" data-again>Ulangi</button></div></div></div>`;
      $('[data-next]',scr).onclick=()=>{ const nx=document.getElementById('next'); if(nx) nx.click(); };
      $('[data-again]',scr).onclick=()=>{ reset(); inp.focus({preventScroll:true}); }; return; }
    const chat=spec.lines.slice(0,S.li+1).map(([q,a],j)=>{ const nI=j===S.li?nw():'', nO=j===S.li-1?nw():'';
      return '<p class="ty-msg in'+nI+'">'+(nI?DOTS:'')+'<span class="tx"><span>Bu Leia</span>'+esc(q)+'</span></p>'+(j<S.li?'<p class="ty-msg out'+nO+'"><span>Zoe (kamu)</span>'+esc(a)+'</p>':''); }).join('');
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
      +'<div class="ty-acts"><button type="button" class="ty-btn" data-next>Lanjut <i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.4h10.3l-3.7-3.7 2.3-2.3L20.5 12l-7.6 7.6-2.3-2.3 3.7-3.7H4z"/></svg></i></button></div></div></div>';
      $('[data-next]',scr).onclick=()=>{ const nx=document.getElementById('next'); if(nx) nx.click(); }; return; }
    const pre=spec.pre?'<div class="ty-ctx2"><span>Konteks</span>'+spec.pre+'</div>':'';
    const body=txt?esc(txt.slice(0,-1))+'<span class="nw">'+esc(txt.slice(-1))+'</span>':'<span class="ty-ph">Mulai ketik jawabanmu…</span>';
    scr.innerHTML='<div class="ty-app ty-fm">'+bar
     +'<div class="ty-qb'+nw()+'">'+(nw()?DOTS:'')+'<span class="tx"><span>Pertanyaan</span><p>'+esc(spec.q)+'</p></span></div>'
     +'<div class="ty-type ty-free"><span class="ty-lab">Jawabanmu</span><p class="ty-txt">'+body+'<span class="cur"> </span></p></div>'
     +'<footer><span class="ty-msgx">'+(S.msg||'')+'</span>'
     +'<button type="button" class="ty-btn ty-send'+(ok3?' ready'+(S.wasReady?'':' wake'):'')+'" data-send'+(ok3?'':' disabled')+'>Kirim Jawaban <i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.4h10.3l-3.7-3.7 2.3-2.3L20.5 12l-7.6 7.6-2.3-2.3 3.7-3.7H4z"/></svg></i></button></footer></div>';
    S.wasReady=ok3; const tb=$('.ty-free',scr); tb.scrollTop=tb.scrollHeight;
    $('[data-send]',scr).onclick=submit; }
  function submit(){ const txt=S.typed.join('').trim(); if(txt.length<3){ S.msg='Tulis jawabanmu dulu, ya.'; render(); return; }
    S.msg=''; S.fin=true; S.tEnd=performance.now(); clearInterval(S.tick); if(opt.sfx&&opt.sfx.good) opt.sfx.good(); render(); if(opt.submit) opt.submit(txt); }
  function reset(){ S.at=performance.now(); S.li=0; S.typed=[]; S.keys=0; S.good=0; S.t0=0; S.tEnd=0; S.fin=false; S.lock=false; clearInterval(S.tick); S.tick=null; render(); }
  function lineDone(){ S.lock=true; if(opt.sfx&&opt.sfx.good) opt.sfx.good(); scr.classList.add('sent');
    setTimeout(()=>{ scr.classList.remove('sent'); S.lock=false; if(S.li<spec.lines.length-1){ S.li++; S.typed=[]; S.at=performance.now(); render(); }
      else { S.fin=true; S.tEnd=performance.now(); clearInterval(S.tick); $$('.ty-k.nx',kb).forEach(k=>k.classList.remove('nx')); render(); if(opt.done) opt.done(); } },650); }

  function typeChar(ch,code){ if(S.fin||S.lock) return;
    if(ext){ if(S.typed.length>=400) return; S.typed.push(ch); S.keys++; press(code||codeOf(ch)); render(); return; }
    const T=tgt(); if(!free&&S.typed.length>=T.length) return;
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
    if(ext&&e.key==='Enter'){ e.preventDefault(); press('Enter'); if(!S.lock&&opt.send&&opt.send(S.typed.join(''))!==false){ S.typed=[]; render(); } return; }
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
  /* sisipkan frasa saran ke ketikan (mode ext); spasi otomatis bila perlu */
  function insert(str){ if(!ext||S.lock||S.fin||!str) return; const cur=S.typed.join(''), pre=cur&&!/\s$/.test(cur)?' ':''; for(const ch of pre+str){ if(S.typed.length>=400) break; S.typed.push(ch); }
    S.keys+=str.length; press('Space'); render(); focus(); }
  return { insert, lock(v){ S.lock=!!v; root.classList.toggle('lock',S.lock); render(); }, refresh(){ render(); }, focus,
    enter(){ requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(!S.fin&&!S.typed.length&&!S.t0) S.at=performance.now(); calibrate(); render(); focus(); })); } };
}
window.TypingSim={mount};
})();
