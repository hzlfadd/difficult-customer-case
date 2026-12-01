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
 repeat:'<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>'
};

window.T1_IC=IC;
window.T1={
 stage:3, title:'Kasus Akhir', key:'dcc.v2.t3',
 sheet:'https://script.google.com/macros/s/AKfycbzdSRv3p6DHfVFEcAgyzKUAhwZxVVxPGmXKlMRYq8Mmf2tB9_fP_9NrlGjEaPvFflwF-g/exec',
 parts:[
  {id:'mutu', n:'Berkas kasus', ic:IC.doc},
  {id:'keluhan', n:'Hadapi Leia', ic:IC.angry},
  {id:'respons', n:'Pesan penutup', ic:IC.chat},
  {id:'uji', n:'Hasil & kirim', ic:IC.award}
 ],
 screens:[
  {ty:'stage', bg:'depan', who:'host',
   say:'Ini kasus terakhirmu. Tidak ada petunjuk lagi, dan setiap keputusan dinilai.',
   lead:'Kamu berperan sebagai Zoe. Baca berkas kasus, hadapi Leia lewat empat keputusan, tulis pesan penutup, lalu kirim hasilmu ke pengajar.'},

  /* ===== 1. BERKAS KASUS (memahami situasi) ===== */
  {ty:'cards', wide:1, part:'mutu', bg:'ruang', who:'rian', tag:'Berkas kasus · 16.00',
   t:'Leia datang lagi, dan janji sudah meleset',
   lead:'Buka kelima bagian berkas. Ingat baik-baik, setelah ini tidak ada petunjuk.', okT:'Berkas sudah dibaca. Saatnya menghadapi Leia!',
   say:'Zoe, ini bearing roda belakang yang aus. Part standar baru tiba besok jam sepuluh.',
   items:[
    {n:'Keluhan', s:'Apa masalahnya', ic:IC.car,
     d:'**Dengung di roda belakang** saat mobil melaju.',
     ex:'"Bunyinya makin keras kalau di atas 60 km/jam, Mbak."',
     say:'Keluhannya dengung di roda belakang. Ini yang membuat Leia datang.'},
    {n:'Riwayat', s:'Kunjungan ke-2', ic:IC.repeat,
     d:'Ini **kunjungan kedua** untuk masalah yang sama. Minggu lalu hanya disetel.',
     ex:'Catatan PKB lama: "Setel roda belakang. Selesai."',
     say:'Keluhan berulang membuat pelanggan merasa tidak didengar.'},
    {n:'Janji selesai', s:'Sudah lewat', ic:IC.clock,
     d:'Dijanjikan selesai **pukul 15.00**. Sekarang sudah pukul 16.00.',
     ex:'Belum ada yang mengabari Leia soal keterlambatan.',
     say:'Janji meleset tanpa kabar. Keandalan bengkel sedang dipertaruhkan.'},
    {n:'Kebutuhan Leia', s:'Besok 06.00', ic:IC.heart,
     d:'Leia harus **berangkat besok pukul 06.00** untuk perjalanan luar kota.',
     ex:'Yang paling penting bagi Leia: mobil siap dan aman besok pagi.',
     say:'Ingat kebutuhan utamanya: mobil siap besok jam enam pagi.'},
    {n:'Temuan Rian', s:'Bearing aus', ic:IC.wrench,
     d:'Penyebabnya **bearing roda belakang aus**. Part standar tiba besok 10.00, part express bisa selesai sekitar 21.00.',
     ex:'"Kalau pakai part express, malam ini bisa beres, Zoe."',
     say:'Ada pilihan express. Itu bisa jadi solusi untuk kebutuhan Leia.'}
   ]},

  /* ===== 2. HADAPI LEIA (menerapkan & menganalisis, dinilai) ===== */
  {ty:'case', wide:1, part:'keluhan', bg:'ruang', who:'leia', tag:'Hadapi Leia', emo:82,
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

  /* ===== 3. PESAN PENUTUP (mencipta, dinilai) ===== */
  {ty:'wa', wide:1, part:'respons', bg:'meja', who:'leia', tag:'Pesan penutup',
   t:'Kabari Leia lewat WhatsApp',
   lead:'Pukul 20.45 mobil Leia selesai. Tulis pesan untuknya dengan kalimatmu sendiri.',
   prev:'Mbak, tolong kabari terus ya. Besok jam enam saya sudah harus jalan.',
   facts:[['🕘','20.45','Mobil selesai, lebih cepat dari estimasi 21.00'],['🔧','Bearing diganti','Part express, dengung sudah hilang saat tes jalan'],['🚗','Besok 06.00','Leia berangkat ke luar kota']]},

  /* ===== 4. HASIL & KIRIM ===== */
  {ty:'final', wide:1, part:'uji', bg:'meja', who:'host', tag:'Hasil Kasus Akhir'},

  {ty:'done', bg:'depan', who:'host',
   say:'Semua tahap selesai! Kamu sudah siap menghadapi pelanggan sulit di bengkel.'}
 ]
};
})();
