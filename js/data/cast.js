/* Karakter, warna, dan dialog layar pengantar. */
export const CAST={
  host:{label:'HOST',name:'Host',role:'Pemandu belajar',img:'images/host.webp',tags:['Ramah','Sabar','Tidak pernah menyalahkan'],
    intro:'Aku Host-mu. Aku jelaskan konsepnya dan beri tahu alasan di balik setiap jawaban, jadi tenang saja kalau kamu salah.'},
  zoe:{label:'ZOE',name:'Zoe',role:'Service Advisor',img:'images/zoe.webp',tags:['Proaktif','Tenang','Komunikatif'],
    intro:'Aku Zoe, service advisor. Aku menerima keluhan, menjelaskan estimasi, dan memastikan pelanggan selalu dapat kabar.'},
  rian:{label:'RIAN',name:'Rian',role:'Mekanik',img:'images/rian.webp',tags:['Teliti','Terus terang','Teknis'],
    intro:'Aku Rian, mekanik. Aku yang memeriksa mobilnya. Kadang temuanku bukan kabar baik, dan itu perlu disampaikan dengan tepat.'},
  leia:{label:'LEIA',name:'Leia',role:'Pelanggan',img:'images/leia.webp',tags:['Sibuk','Menghargai kejelasan','Bisa kesal'],
    intro:'Aku Leia. Mobilku sedang bermasalah dan waktuku sempit. Tolong perlakukan aku dengan baik, ya.'}
};
export const COL={host:'#17B3D4',zoe:'#E0332D',rian:'#0A2A5A',leia:'#F27A21'};
export const ROLE_IN_CASE={host:'Mengarahkan dan menjelaskan materi.',zoe:'Memperagakan tindakan Customer Service.',rian:'Menjelaskan pemeriksaan teknis kendaraan.',leia:'Menunjukkan kebutuhan dan emosi pelanggan.'};
/* gelembung bicara di layar pembuka, berurutan untuk leia, zoe, rian, host: [teks, nada panas?] */
export const HERO_LINES=[['Katanya selesai jam 12!',1],['Mohon maaf, Kak. Saya cek statusnya sekarang.',0],['Mobilnya sudah saya periksa. Ada temuan tambahan.',0],['Satu kalimat bisa mengubah suasana. Siap?',0]];
export const CAST_INTRO=[['host','Selamat datang di Shop & Drive! Hari ini kamu berperan sebagai Customer Service.'],['host','Kenalan dulu dengan timmu. Ketuk tiap kartu karakter untuk mendengar perkenalannya.'],['host','Salah itu boleh. Aku akan menjelaskan alasannya.']];
export const MAP_INTRO=[['host','Kamu sudah mengenal timmu. Sekarang pilih tahap belajarmu.'],['host','Semua tahap sudah terbuka. Disarankan mulai dari Tahap 1, lalu lanjut berurutan.']];