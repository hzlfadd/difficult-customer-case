/* Isi Tahap 3 versi baru (Kasus Akhir). Satu kasus utuh tanpa petunjuk:
   baca berkas -> empat keputusan bernilai -> pesan penutup (mencipta) -> hasil dikirim ke pengajar.
   Kasus sama dengan web utama (Leia, dengung roda belakang, kunjungan ke-2) supaya tidak tabrakan dengan Tahap 2. */
(function(){
const IC={
 doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
 angry:'<circle cx="12" cy="12" r="9"/><path d="M8 16s1.5-2 4-2 4 2 4 2M8 8l2 1.5M16 8l-2 1.5"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
 award:'<circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/>',
 car:'<path d="M5 16h14v-4l-2-5H7l-2 5z"/><circle cx="8" cy="16" r="2"/><circle cx="16" cy="16" r="2"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 heart:'<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>',
 wrench:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
 users:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3 3-5 6-5s6 2 6 5M15 14c3 0 6 1.5 6 4"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
 up:'<path d="M12 19V5M5 12l7-7 7 7"/>',
 phone:'<path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.2c1.1.4 2.3.6 3.6.6a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.6 3.6a1 1 0 0 1-.3 1z"/>',
 repeat:'<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>'
};

window.T1_IC=IC;
window.T1={
 stage:3, title:'Kasus Akhir', key:'dcc.v2.t3',
 sheet:'https://script.google.com/macros/s/AKfycbzdSRv3p6DHfVFEcAgyzKUAhwZxVVxPGmXKlMRYq8Mmf2tB9_fP_9NrlGjEaPvFflwF-g/exec',
 parts:[
  {id:'mutu', n:'Pengantar', ic:IC.doc},
  {id:'respons', n:'Latihan mengetik', ic:IC.chat},
  {id:'keluhan', n:'Hari kerja', ic:IC.car},
  {id:'uji', n:'Hasil & kirim', ic:IC.award}
 ],
 screens:[
  {ty:'stage', bg:'depan', who:'host',
   say:'Ini tahap terakhir. Kamu bekerja satu hari penuh sebagai Zoe, dan setiap keputusan dinilai.',
   lead:'Pelajari dulu lima materi lanjutan, berlatih membalas WhatsApp pelanggan, lalu jalani satu hari kerja di bengkel dan kirim hasilmu.'},

  /* ===== 1. PENGANTAR (memahami materi lanjutan) ===== */
  {ty:'cards', wide:1, part:'mutu', bg:'ruang', who:'host', tag:'Pengantar',
   t:'Lima bekal sebelum hari kerja',
   lead:'Buka kelima kartu. Semua ini akan kamu praktikkan di bengkel nanti.', okT:'Bekal lengkap. Sekarang latihan mengetik dulu!',
   say:'Sebelum bekerja seharian, kenali dulu lima hal yang akan kamu hadapi.',
   items:[
    {n:'Persona pelanggan', s:'Kenali sifatnya', ic:IC.users,
     d:'Tiap pelanggan beda sifat: **terburu-buru, cemas & awam, perfeksionis, pemarah**. Gaya bicaramu menyesuaikan.',
     ex:'Pelanggan terburu-buru butuh jam yang pasti, bukan "sebentar lagi".',
     say:'Cara bicara yang sama tidak cocok untuk semua orang.'},
    {n:'Prioritas antrean', s:'Siapa dulu?', ic:IC.list,
     d:'Urutannya: **keselamatan dulu**, lalu pelanggan yang **sudah janji**, lalu walk-in. Yang menunggu tetap dikabari.',
     ex:'Rem bermasalah didahulukan dari ganti oli biasa.',
     say:'Keselamatan selalu nomor satu.'},
    {n:'Biaya tambahan', s:'Izin dulu', ic:IC.doc,
     d:'Temuan baru harus dijelaskan dan **disetujui pelanggan sebelum dikerjakan**. Cek estimasi sebelum dikirim.',
     ex:'"Kampasnya habis, cakram masih bagus. Totalnya Rp550 ribu. Apakah Ibu setuju?"',
     say:'Jangan mengerjakan apa pun tanpa persetujuan pelanggan.'},
    {n:'Eskalasi', s:'Lapor ke atasan', ic:IC.up,
     d:'Bila butuh keputusan atasan, laporkan **singkat dan lengkap**: siapa, masalahnya, yang sudah dilakukan, dan yang diminta.',
     ex:'Supaya pelanggan tidak perlu bercerita ulang dari awal.',
     say:'Laporan yang lengkap membuat atasan cepat memutuskan.'},
    {n:'Tindak lanjut', s:'Setelah selesai', ic:IC.phone,
     d:'Layanan belum selesai saat mobil diserahkan. **Kabari, jelaskan hasil, dan tanyakan kepuasan** setelahnya.',
     ex:'"Mobil Ibu sudah selesai. Kalau masih ada bunyi, hubungi saya ya."',
     say:'Tindak lanjut membuat pelanggan merasa diperhatikan.'}
   ]},

  /* ===== 2. LATIHAN MENGETIK (menerapkan, dinilai) ===== */
  {ty:'wa', wide:1, part:'respons', bg:'meja', who:'host', tag:'Latihan mengetik',
   t:'Balas WhatsApp Pak Darto',
   lead:'Pukul 07.30, sebelum bengkel buka. Balas pesan Pak Darto dengan kalimatmu sendiri.',
   who2:'Pak Darto', chat:'WhatsApp · Pak Darto', badge:'Sebelum shift', lb:'Balas WhatsApp', nextT:'Lanjut ke hari kerja',
   prev:'Mbak, saya booking jam 8 ya, servis berkala. Tapi jam 11 mobil harus sudah siap, saya jemput rombongan. Bisa?',
   sys:['07.30','Catatan admin: servis berkala sekitar 2 jam, slot jam 8 kosong'],
   facts:[['🕗','Jam 08.00','Slot servis untuk Pak Darto masih kosong'],['🔧','Servis berkala','Biasanya selesai sekitar 2 jam'],['🚐','Jam 11.00','Mobil harus siap untuk jemput rombongan']],
   crit:[['sapa','Sapa & sebut nama','(selamat (pagi|siang|malam)|halo|hai|assalamualaikum|permisi)','(pak|bapak|darto)','Selamat pagi, Pak Darto.'],
    ['jadwal','Konfirmasi jadwal','(jam 8|jam delapan|08[.:]?00|pukul 8|pukul delapan|terjadwal|booking|dicatat|kami catat|saya catat|konfirmasi|bisa)','','Jam 8 untuk servis berkala sudah kami catat ya, Pak.'],
    ['waktu','Kepastian waktu selesai','(jam 10|jam 11|jam sepuluh|pukul 10|pukul 11|sebelum jam|selesai sekitar|selesai jam|perkiraan|estimasi|2 jam|dua jam|siap jam|siap sebelum)','','Servisnya sekitar 2 jam, jadi mobil siap sekitar jam 10, sebelum jam 11.'],
    ['sopan','Terima kasih atau maaf','(terima kasih|makasih|mohon maaf|maaf)','','Terima kasih sudah booking, Pak.'],
    ['lanjut','Tindak lanjut','(kabari|kabarin|hubungi|info|telepon|telpon|kalau ada|jika ada|ditunggu|sampai jumpa)','','Kalau ada perubahan, saya kabari ya, Pak.']],
   replies:['Hmm, jadi bisa atau nggak, Mbak? Saya butuh kepastian.','Oke, makasih. Tapi beneran jam 11 sudah siap ya?','Siap, jelas. Saya datang jam 8. Makasih, Mbak!']},

  /* ===== 3. HARI KERJA DI PETA BENGKEL (semua praktik, dinilai) ===== */
  {ty:'map', wide:1, part:'keluhan', bg:'ruang', who:'host', tag:'Hari kerja', emo:82,
   lead:'Pilih satu jawaban di tiap keputusan. Tidak ada coba lagi, setiap pilihan dinilai.',
   ds:[
    {lb:'Identifikasi masalah', q:'Apa inti masalah yang dirasakan Leia?',
     say:'“Kemarin kalian bilang hari ini beres jam tiga! Ini sudah jam empat, dan ini kunjungan kedua untuk masalah yang sama! Besok pagi saya harus berangkat!”',
     o:[{t:'Pelayanan tidak sesuai harapan: janji meleset, keluhan berulang, dan ia butuh mobil siap besok pagi.',sc:2,fb:'Kamu menangkap ketiga hal penting: janji, keluhan berulang, dan kebutuhannya.',r:'Iya, itu yang saya rasakan. Saya capek bolak-balik.'},
        {t:'Leia hanya ingin mobilnya selesai lebih cepat.',sc:1,fb:'Sebagian benar, tetapi keluhan berulang dan kebutuhannya besok pagi terlewat.',r:'Bukan cuma soal cepat, Mbak. Ini sudah kedua kalinya!'},
        {t:'Leia ingin potongan biaya servis.',sc:0,fb:'Leia tidak membahas harga. Ia butuh kepastian.',r:'Saya tidak minta diskon! Saya minta mobil saya beres!'}]},
    {lb:'Memilih respons', q:'Leia membentak: “Kalian niat benerin mobil saya atau tidak?!” Apa jawabanmu?',
     say:'“Kalian niat benerin mobil saya atau tidak?!”',
     o:[{t:'“Saya mengerti, Bu, pasti sangat mengecewakan. Mohon maaf janjinya meleset dan ini kunjungan kedua. Boleh saya jelaskan temuan terbarunya dan carikan solusi supaya mobil siap untuk besok?”',sc:2,fb:'Mendengar, berempati, mengakui kesalahan, lalu mengarah ke solusi.',r:'...Ya sudah, coba jelaskan.'},
        {t:'“Mohon maaf, Bu. Ternyata ada kerusakan lain yang baru ketemu, jadi belum bisa selesai hari ini.”',sc:1,fb:'Sudah minta maaf, tetapi belum berempati dan belum menawarkan jalan keluar.',r:'Terus saya harus bagaimana?'},
        {t:'“Tenang dulu, Bu. Jangan marah-marah, nanti saya tanya Rian.”',sc:0,fb:'Menyuruh pelanggan tenang justru menaikkan emosinya.',r:'Jangan suruh saya tenang!'}]},
    {lb:'Penanganan keluhan', q:'Leia bertanya kapan mobilnya selesai. Bagaimana kamu menjelaskan?',
     say:'“Terus, kapan mobil saya bisa selesai? Yang penting besok jam enam saya sudah bisa jalan.”',
     o:[{t:'“Bu Leia, penyebab dengungnya bearing roda belakang yang aus, dan itu terlewat saat penyetelan lalu. Mohon maaf. Ada opsi express selesai sekitar 21.00, opsi standar besok siang, atau antar-jemput. Mana yang paling sesuai untuk Ibu?”',sc:2,fb:'Jujur soal penyebab, minta maaf, memberi pilihan, dan menanyakan kebutuhan Leia.',r:'Oke, jelas. Saya pilih yang express.'},
        {t:'“Bu, bearing-nya aus dan part baru ada besok. Kalau mau lebih cepat bisa express, nanti saya cek.”',sc:1,fb:'Informasinya ada, tetapi tanpa maaf dan tanpa menanyakan kebutuhan Leia.',r:'Dicek dulu? Jadi belum pasti?'},
        {t:'“Bu, itu masalah baru yang berbeda dari kemarin. Ibu harus menunggu part-nya.”',sc:0,fb:'Mengelak dan tanpa solusi membuat Leia makin kecewa.',r:'Masalah baru? Kemarin kalian yang tidak teliti!'}]},
    {lb:'Service recovery', q:'Leia memilih express dan minta terus dikabari. Apa langkahmu?',
     say:'“Baik, saya pilih express. Tapi tolong kabari saya terus ya.”',
     o:[{t:'Minta persetujuan supervisor dan pesan part bersama Rian, konfirmasi estimasi ±21.00 plus kendaraan pengganti bila meleset, kabari berkala, serahkan dengan penjelasan, lalu hubungi setelah serah terima.',sc:2,fb:'Lengkap: solusi dipastikan, dikonfirmasi, dikabari, diserahkan, dan ditindaklanjuti.',r:'Terima kasih, Mbak. Saya jadi tenang.'},
        {t:'Pesan part express dan kabari Leia saat mobil sudah siap.',sc:1,fb:'Cukup, tetapi belum ada kabar berkala dan tindak lanjut setelah serah terima.',r:'Oke, saya tunggu.'},
        {t:'Catat pesanan express, lalu tutup kasus setelah mobil diserahkan.',sc:0,fb:'Service recovery tidak berhenti saat mobil diserahkan.',r:'Ya sudah, terserah.'}]}
   ]},

  /* ===== 4. HASIL & KIRIM ===== */
  {ty:'final', wide:1, part:'uji', bg:'meja', who:'host', tag:'Hasil Kasus Akhir'},

  {ty:'done', bg:'depan', who:'host',
   say:'Semua tahap selesai! Kamu sudah siap menghadapi pelanggan sulit di bengkel.'}
 ]
};
})();
