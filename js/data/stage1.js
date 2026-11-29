/* Tahap 1 · Kenali Dasarnya — data materi. */
const brief=(o)=>Object.assign({ty:'brief',c:'host'},o);

const A0=brief({t:'Tahap 1 · Kenali Dasarnya',bg:'#s4',lead:'Sebelum ketemu pelanggan sungguhan, kita kenalan dulu dengan medannya: apa saja peranmu di meja layanan, dan apa yang bikin jualan jasa beda dari jualan barang.',
 learn:['Tiga peran Customer Service di meja layanan','Empat ciri khas layanan di dunia otomotif'],flow:['Penjelasan','Ringkasan','Uji pemahaman'],btn:'Mulai Belajar',
 d:[['host','Selamat datang di Tahap 1. Santai dulu, belum ada soal yang menekan.'],['host','Soalnya baru muncul setelah kamu baca penjelasan dan ringkasannya. Siap? Tekan Mulai Belajar.']]});
const A3={t:'Tahap 1 · Ringkasan',bg:'#s3',c:'host',ty:'info',btn:'Mulai Uji Pemahaman',go:1,
 h:'<p><b>Ringkasan sebelum uji pemahaman</b></p><p><b>3 peran CS:</b> Penyambut (kesan pertama), Penghubung (menerjemahkan istilah teknis), Penyelesai (sampai tuntas).</p><p><b>4 karakteristik layanan:</b> Intangibility (tak berwujud), Inseparability (tak terpisahkan), Variability (bervariasi), Perishability (tak tahan lama).</p><p>Ingat contohnya di bengkel, bukan hanya istilahnya.</p>',
 d:[['host','Sebelum diuji, baca ringkasan ini sebentar. Tiga soal berikutnya berasal dari sini.']]};

const ROLES=[
 {n:'Penyambut',id:'Kesan pertama',ic:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  d:'Kamu orang pertama yang ditemui pelanggan. Dari sapaan dan sikapmu, mereka langsung menilai seperti apa bengkel ini.',e:'Pelanggan baru masuk, kamu menyapa dalam hitungan detik: “Selamat pagi, Bu. Ada yang bisa kami bantu?”'},
 {n:'Penghubung',id:'Jembatan',ic:'<path d="M8 12h8M5 8a3 3 0 1 0 0 8M19 8a3 3 0 1 1 0 8"/>',
  d:'Kamu jadi jembatan antara pelanggan, advisor, dan mekanik, sekaligus mengubah istilah teknis jadi bahasa yang gampang dimengerti.',e:'Dari “bearing roda aus” jadi “ada komponen roda yang sudah aus, jadi perlu diganti”.'},
 {n:'Penyelesai',id:'Sampai tuntas',ic:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5 5-5.5"/>',
  d:'Kamu mencatat keluhan, mencari solusinya, lalu memastikan pelanggan benar-benar terbantu sampai urusannya beres.',e:'Setelah servis selesai, kamu menghubungi pelanggan untuk memastikan masalahnya tidak muncul lagi.'}
];
const CHARS=[
 {n:'Intangibility',id:'Tidak berwujud',ic:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  d:'Layanan tidak bisa dipegang atau dicoba dulu sebelum dibeli, jadi pelanggan menilainya dari hal-hal yang terlihat di sekitarnya.',e:'Servis tidak bisa dicoba sebelum bayar. Karena itu pelanggan menilai dari kebersihan ruang tunggu dan caramu menjelaskan.'},
 {n:'Inseparability',id:'Tak terpisahkan',ic:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3 3-5 6-5s6 2 6 5M15 14c3 0 6 1.5 6 4"/>',
  d:'Layanan dibuat dan dirasakan pada saat yang sama, jadi pelanggan ikut hadir langsung dalam prosesnya.',e:'Pelanggan menilai sikapmu saat itu juga. Kalau sudah terlanjur ketus, tidak ada kesempatan mengulang.'},
 {n:'Variability',id:'Bervariasi',ic:'<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  d:'Kualitas layanan bisa berbeda-beda, tergantung siapa yang melayani, kapan, dan di mana.',e:'Itu sebabnya bengkel perlu standar sapaan dan prosedur yang sama di setiap meja layanan.'},
 {n:'Perishability',id:'Tidak tahan lama',ic:'<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',
  d:'Layanan tidak bisa disimpan sebagai stok. Kapasitas yang tidak terpakai langsung hilang begitu saja.',e:'Slot servis jam 10 yang kosong tidak bisa dijual lagi besok.'}
];

const QZ=[
 {q:'Zoe mengubah “bearing roda aus” menjadi “ada komponen roda yang sudah aus dan perlu diganti” supaya pelanggan paham. Ini peran Customer Service yang mana?',o:['Penyambut','Penghubung','Penyelesai'],a:1,fb:'Tepat! Sebagai Penghubung, kamu menerjemahkan istilah teknis dari mekanik ke bahasa pelanggan.'},
 {q:'Setelah servis selesai, Zoe menelepon Leia untuk memastikan keluhannya sudah benar-benar hilang. Peran apa yang sedang ia jalankan?',o:['Penyambut','Penghubung','Penyelesai'],a:2,fb:'Benar! Penyelesai tidak berhenti di servis, tapi memantau sampai pelanggan benar-benar terbantu.'},
 {q:'Pelanggan dilayani dengan sabar oleh petugas A, tapi terburu-buru oleh petugas B, jadi kesannya beda tiap kali datang. Ini karakteristik layanan yang mana?',o:['Intangibility','Perishability','Variability'],a:2,fb:'Betul! Itu Variability: kualitas layanan bergantung pada siapa, kapan, dan di mana layanan diberikan.'}
];

const CARDS1={t:'Tahap 1 · Peran Customer Service',bg:'#s4',c:'host',ty:'cards',lead:'Di meja layanan, kamu sebenarnya memegang tiga peran sekaligus.',q:'Ketuk satu peran untuk lihat artinya dan contohnya di bengkel.',it:ROLES,
 fn:'Tiga peran sudah kamu kenal. Sekarang kita lihat empat ciri khas layanan di bengkel.',
 d:[['host','Pertama, kita kenalan dulu sama tiga peran yang kamu pegang di meja layanan.']]};
const CARDS2={t:'Tahap 1 · Karakteristik Pelayanan',bg:'#s3',c:'host',ty:'cards',lead:'Jualan jasa itu beda dengan jualan barang. Ada empat ciri khas yang perlu kamu kenal.',q:'Ketuk satu karakteristik untuk lihat artinya dan contohnya.',it:CHARS,
 fn:'Empat ciri khasnya sudah kamu pegang. Yuk, coba uji pemahamanmu.',
 d:[['host','Layanan otomotif punya empat karakteristik khas. Ketuk satu per satu untuk memahaminya.']]};
const QUIZ=QZ.map((x,k)=>({t:'Uji Pemahaman '+(k+1)+' dari '+QZ.length,bg:'#s5',ty:'ch',q:'<p class="q">'+x.q+'</p>',o:x.o,a:x.a,
 ok:x.fb+(k===QZ.length-1?' Semua materi Tahap 1 selesai.':''),
 no:'Belum tepat. Pikirkan lagi apa yang diuji soal ini, lalu coba pilihan lain.',
 d:k===0?[['host','Uji pemahaman singkat: tiga soal, boleh coba lagi kalau salah.']]:[['host','Soal berikutnya. Baca pelan-pelan, ya.']]}));

export default { id:1, title:'Kenali Dasarnya', slides:[A0,CARDS1,CARDS2,A3,...QUIZ] };