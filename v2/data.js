/* Isi Tahap 1 versi baru: bahasa sederhana untuk siswa SMK.
   Setiap layar menentukan latar (bg), karakter pemandu (who) dan balon bicaranya (say).
   Latar: depan = depan bengkel, ruang = ruang layanan, meja = meja SA. */
(function(){
const IC={
 smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
 link:'<path d="M8 12h8M5 8a3 3 0 1 0 0 8M19 8a3 3 0 1 1 0 8"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5 5-5.5"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 users:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3 3-5 6-5s6 2 6 5M15 14c3 0 6 1.5 6 4"/>',
 shuffle:'<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
 hour:'<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',
 book:'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
 award:'<circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/>',
 key:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>'
};
const PX=id=>'https://images.pexels.com/photos/'+id+'/pexels-photo-'+id+'.jpeg?auto=compress&cs=tinysrgb&w=900';

window.T1={
 stage:1, title:'Kenali Dasarnya', key:'dcc.v2.t1',
 parts:[
  {id:'peran', n:'Tiga peran CS', d:'Penyambut, penghubung, dan penyelesai', ic:IC.users, min:5},
  {id:'ciri', n:'Empat ciri layanan', d:'Kenapa layanan beda dengan barang', ic:IC.eye, min:5},
  {id:'ringkas', n:'Ringkasan', d:'Tes ingatan singkat', ic:IC.list, min:2},
  {id:'uji', n:'Uji pemahaman', d:'Tiga soal dengan skor', ic:IC.award, min:3}
 ],
 screens:[
  {ty:'stage', bg:'depan', who:'host',
   say:'Selamat datang di Tahap 1. Kita kenalan dulu dengan tugasmu di meja layanan bengkel.',
   lead:'Sebelum menghadapi pelanggan, kenali dulu tugasmu dan cara kerja layanan di bengkel.'},

  {ty:'cards', part:'peran', bg:'ruang', who:'zoe', tag:'Konsep',
   t:'Tiga peran di meja layanan',
   lead:'Ketuk tiap kartu untuk melihat artinya. Kata kunci ditandai kuning.', okT:'Semua kartu sudah dibuka. Lanjut!',
   say:'Halo, aku Zoe. Ini tiga peran yang kujalani setiap hari di meja layanan.',
   items:[
    {n:'Penyambut', s:'Kesan pertama', ic:IC.smile, img:PX(4269203),
     d:'Kamu **orang pertama** yang ditemui pelanggan. Dari **sapaan dan sikapmu**, pelanggan langsung menilai bengkelnya.',
     ex:'"Selamat pagi, Bu. Ada yang bisa kami bantu?"',
     say:'Sapa pelanggan dalam beberapa detik pertama. Senyum dan sapaan itu kesan pertama mereka.'},
    {n:'Penghubung', s:'Jembatan', ic:IC.link, img:PX(6720525),
     d:'Kamu menghubungkan pelanggan dengan mekanik. Istilah teknis kamu ubah jadi **bahasa yang mudah dimengerti**.',
     ex:'"Bearing roda aus" jadi "ada komponen roda yang sudah aus, jadi perlu diganti".',
     say:'Pelanggan tidak paham istilah mekanik. Tugasku menerjemahkannya jadi bahasa sehari-hari.'},
    {n:'Penyelesai', s:'Sampai tuntas', ic:IC.check, img:PX(8101312),
     d:'Kamu mencatat keluhan, mencari solusinya, lalu **memastikan pelanggan benar-benar terbantu**.',
     ex:'Setelah servis, kamu menelepon pelanggan untuk memastikan masalahnya sudah beres.',
     say:'Pekerjaanku belum selesai saat mobil keluar. Aku telepon pelanggan untuk memastikan semuanya beres.'}
   ]},

  {ty:'check', part:'peran', bg:'ruang', who:'zoe', tag:'Cek cepat',
   say:'Coba tebak, peran mana yang kujalankan di situasi ini?',
   q:'Zoe mengubah "bearing roda aus" jadi "ada komponen roda yang aus dan perlu diganti" supaya pelanggan paham. Ini peran apa?',
   o:['Penyambut','Penghubung','Penyelesai'], a:1,
   ok:'Tepat! Penghubung menerjemahkan istilah teknis ke bahasa pelanggan.',
   no:'Belum tepat. Lihat lagi: Zoe sedang menerjemahkan bahasa mekanik.'},

  {ty:'type', part:'peran', bg:'meja', who:'leia', tag:'Praktik mengetik',
   say:'Permisi, saya mau servis mobil. Bisa dibantu?',
   lines:[['Permisi, saya mau servis mobil. Bisa dibantu?','Selamat pagi, Bu. Ada yang bisa kami bantu?'],
          ['AC mobil saya kurang dingin, Mbak.','Baik, Bu. Sejak kapan AC-nya kurang dingin?']]},

  {ty:'flip', part:'ciri', bg:'depan', who:'rian', tag:'Konsep',
   t:'Empat ciri layanan di bengkel',
   lead:'Ketuk kartu untuk membaliknya. Perhatikan kata yang ditandai kuning.', okT:'Semua kartu sudah dibalik. Lanjut!',
   say:'Aku Rian, mekanik. Layanan servis itu beda dengan jualan barang. Ini empat cirinya.',
   items:[
    {n:'Tidak berwujud', s:'Intangibility', ic:IC.eye, img:PX(8834029),
     d:'**Tidak bisa dicoba dulu.** Pelanggan menilai dari **yang terlihat**, seperti ruang tunggu dan caramu bicara.',
     ex:'Ruang tunggu yang bersih membuat pelanggan percaya servisnya rapi.',
     say:'Servis tidak bisa dicoba dulu. Jadi pelanggan menilai dari yang mereka lihat.'},
    {n:'Tak terpisahkan', s:'Inseparability', ic:IC.users, img:PX(7144226),
     d:'Layanan dibuat dan dirasakan **pada saat yang sama**. Pelanggan langsung merasakan sikapmu saat itu juga.',
     ex:'Kalau kamu sudah terlanjur ketus, tidak ada kesempatan untuk mengulang.',
     say:'Pelanggan merasakan layanan saat itu juga. Sikap ketus tidak bisa ditarik lagi.'},
    {n:'Bervariasi', s:'Variability', ic:IC.shuffle, img:PX(4173199),
     d:'Kualitas layanan **bisa berbeda**, tergantung **siapa yang melayani**, kapan, dan di mana.',
     ex:'Karena itu bengkel butuh sapaan dan prosedur yang sama di setiap meja.',
     say:'Supaya layanan tetap sama bagusnya, semua orang di bengkel pakai prosedur yang sama.'},
    {n:'Tidak tahan lama', s:'Perishability', ic:IC.hour, img:'', art:'sched',
     d:'Layanan **tidak bisa disimpan**. Jadwal servis yang kosong hari ini tidak bisa dijual lagi besok.',
     ex:'Slot servis jam 10 yang kosong hilang begitu saja.',
     say:'Jadwal servis yang kosong itu rugi. Waktunya tidak bisa disimpan untuk besok.'}
   ]},

  {ty:'check', part:'ciri', bg:'depan', who:'rian', tag:'Cek cepat',
   say:'Satu soal dulu sebelum lanjut, ya.',
   q:'Pelanggan dilayani sabar oleh petugas A, tapi terburu-buru oleh petugas B. Kesannya jadi beda tiap datang. Ini ciri yang mana?',
   o:['Tidak berwujud','Tidak tahan lama','Bervariasi'], a:2,
   ok:'Betul! Kualitas layanan bisa berbeda tergantung siapa yang melayani.',
   no:'Belum tepat. Perhatikan: yang berbeda adalah petugasnya.'},

  {ty:'text', part:'ciri', bg:'meja', who:'rian', tag:'Jawab dengan kata-katamu',
   say:'Sekarang coba jelaskan dengan kata-katamu sendiri, ya.',
   q:'Menurutmu, kenapa ruang tunggu yang bersih penting bagi pelanggan bengkel?',
   pre:'Ingat ciri layanan "tidak berwujud": pelanggan menilai dari hal yang terlihat.'},

  {ty:'summary', part:'ringkas', bg:'ruang', who:'host', tag:'Ringkasan',
   t:'Yang sudah kamu pelajari',
   say:'Bagus! Ini ringkasannya. Setelah ini ada uji pemahaman singkat.',
   cols:[
    {h:'Tiga peran CS', ic:IC.users, li:[['Penyambut','memberi kesan pertama'],['Penghubung','menerjemahkan bahasa teknis'],['Penyelesai','memastikan masalah beres']]},
    {h:'Empat ciri layanan', ic:IC.eye, li:[['Tidak berwujud','dinilai dari yang terlihat'],['Tak terpisahkan','dirasakan saat itu juga'],['Bervariasi','tergantung siapa yang melayani'],['Tidak tahan lama','tidak bisa disimpan']]}
   ]},

  {ty:'quiz', part:'uji', bg:'meja', who:'host', tag:'Uji pemahaman',
   say:'Tiga soal saja. Kalau salah, kamu bisa langsung lihat jawaban yang benar.',
   qs:[
    {q:'Setelah servis selesai, Zoe menelepon Leia untuk memastikan keluhannya sudah hilang. Peran apa yang ia jalankan?', o:['Penyambut','Penghubung','Penyelesai'], a:2,
     fb:'Penyelesai memantau sampai pelanggan benar-benar terbantu.'},
    {q:'Pelanggan baru masuk dan Zoe langsung menyapanya dengan ramah. Peran apa ini?', o:['Penyambut','Penghubung','Penyelesai'], a:0,
     fb:'Penyambut memberi kesan pertama lewat sapaan dan sikap.'},
    {q:'Jadwal servis jam 10 kosong dan tidak bisa dipakai lagi besok. Ini ciri layanan yang mana?', o:['Bervariasi','Tidak tahan lama','Tak terpisahkan'], a:1,
     fb:'Tidak tahan lama: layanan tidak bisa disimpan seperti barang.'}
   ]},

  {ty:'done', bg:'depan', who:'host',
   say:'Tahap 1 selesai! Kamu sudah siap belajar cara melayani pelanggan di Tahap 2.'}
 ]
};
window.T1_IC=IC;
})();
