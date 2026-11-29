/* Tahap 3 · Kasus Akhir — data materi. Jenis slide: brief, info, dec (keputusan bernilai 0-2), result. */
const brief=(o)=>Object.assign({ty:'brief',c:'host'},o);

const T4=[
brief({t:'Tahap 3 · Kasus Akhir',bg:'#s2',c:'leia',lead:'Tidak ada petunjuk lagi. Kamu berperan sebagai Zoe dan menghadapi Leia yang kecewa karena janji selesai meleset. Setiap keputusan mengubah suasana, dan di akhir kamu melihat skornya.',
 learn:['Satu kasus utuh: dengung roda belakang, kunjungan ke-2','Empat keputusan: masalah, respons, penanganan, service recovery','Skor dan umpan balik di akhir'],flow:['Baca berkas kasus','Ambil keputusan','Lihat skor'],btn:'Mulai Kasus',
 d:[['host','Hai, Sobat Otomotif! Ini kasus terakhirmu, yang menggabungkan semua materi.'],['host','Tidak ada coba lagi di tengah jalan, tetapi kamu boleh mengulang kasus dari awal setelah melihat skor.']]}),
{t:'Berkas Kasus',bg:'#s2',c:'leia',ty:'info',btn:'Hadapi Leia',
 h:'<p>Kamu adalah <b>Zoe</b>, service advisor. Rian baru saja menemukan penyebab dengung, dan Leia sedang menuju bengkel.</p><div class="tk"><h4>Berkas kasus · 16.00</h4><dl><dt>Keluhan</dt><dd>Dengung roda belakang</dd><dt>Riwayat</dt><dd>Kunjungan ke-2 (hanya disetel)</dd><dt>Janji selesai</dt><dd>15.00, sudah lewat</dd><dt>Kebutuhan Leia</dt><dd>Berangkat besok 06.00</dd><dt>Temuan Rian</dt><dd>Bearing aus, part tiba besok 10.00</dd></dl><span class="late">Janji meleset</span></div>',
 d:[['host','Baca berkas kasusnya dulu. Kamu berperan sebagai Zoe.'],['rian','Zoe, ini bearing roda belakang yang aus. Part standar baru tiba besok jam sepuluh.']]},
{t:'Keputusan 1 dari 4',bg:'#s2',c:'leia',ty:'dec',k:0,lb:'Identifikasi masalah',say:'“Kemarin kalian bilang hari ini beres jam tiga! Ini sudah jam empat, dan ini kunjungan kedua untuk masalah yang sama! Besok pagi saya harus berangkat!”',
 o:[{t:'Pelayanan tidak sesuai harapan: janji meleset, keluhan berulang, dan ia butuh mobil siap besok pagi.',sc:2,fb:'Tepat. Ini soal service quality: kenyataan tidak sesuai harapan Leia.'},
    {t:'Leia hanya ingin mobilnya selesai lebih cepat.',sc:1,fb:'Sebagian benar, tetapi kamu melewatkan keluhan berulang dan kebutuhannya besok pagi.'},
    {t:'Leia ingin potongan biaya servis.',sc:0,fb:'Belum tepat. Leia tidak membahas harga, ia ingin kepastian.'}],
 d:[['leia','Kemarin kalian bilang hari ini beres jam tiga! Ini sudah jam empat, dan ini kunjungan kedua untuk masalah yang sama! Besok pagi saya harus berangkat!']]},
{t:'Keputusan 2 dari 4',bg:'#s2',c:'leia',ty:'dec',k:1,lb:'Pilih respons',say:'“Kalian niat benerin mobil saya atau tidak?!”',
 o:[{t:'“Saya mengerti, Bu, pasti sangat mengecewakan. Mohon maaf janjinya meleset dan ini kunjungan kedua. Boleh saya jelaskan temuan terbarunya dan carikan solusi supaya mobil siap untuk besok?”',sc:2,fb:'Responsif dan kompeten: mendengar, berempati, mengakui janji meleset, dan mengarah ke solusi.'},
    {t:'“Mohon maaf, Bu. Ternyata ada kerusakan lain yang baru ketemu, jadi belum bisa selesai hari ini.”',sc:1,fb:'Sudah meminta maaf, tetapi belum berempati dan belum mengarah ke solusi.'},
    {t:'“Tenang dulu, Bu. Jangan marah-marah, nanti saya tanya Rian.”',sc:0,fb:'Bad Response: menyuruh pelanggan tenang membuat emosinya naik.'}],
 d:[['leia','Kalian niat benerin mobil saya atau tidak?!']]},
{t:'Keputusan 3 dari 4',bg:'#s2',c:'leia',ty:'dec',k:2,lb:'Complaint handling',say:'“Terus, kapan mobil saya bisa selesai? Yang penting besok jam enam saya sudah bisa jalan.”',
 o:[{t:'“Bu Leia, penyebab dengungnya bearing roda belakang yang aus, dan itu terlewat saat penyetelan lalu. Mohon maaf. Ada opsi express selesai sekitar 21.00, opsi standar besok siang, atau antar-jemput. Mana yang paling sesuai untuk Ibu?”',sc:2,fb:'Jujur soal penyebab, meminta maaf, memberi opsi, dan menanyakan kebutuhan Leia.'},
    {t:'“Bu, bearing-nya aus dan part baru ada besok. Kalau mau lebih cepat bisa express, nanti saya cek.”',sc:1,fb:'Informasinya ada, tetapi belum ada permintaan maaf maupun pertanyaan tentang kebutuhan Leia.'},
    {t:'“Bu, itu masalah baru yang berbeda dari kemarin. Ibu harus menunggu part-nya.”',sc:0,fb:'Mengelak dan tanpa solusi membuat Leia makin kecewa.'}],
 d:[['leia','Terus, kapan mobil saya bisa selesai? Yang penting besok jam enam saya sudah bisa jalan.']]},
{t:'Keputusan 4 dari 4',bg:'#s2',c:'leia',ty:'dec',k:3,lb:'Service recovery',say:'“Baik, saya pilih express. Tapi tolong kabari saya terus ya.”',
 o:[{t:'Minta persetujuan supervisor dan pesan part bersama Rian, konfirmasi estimasi ±21.00 dengan kendaraan pengganti bila meleset, kabari berkala, serahkan dengan penjelasan, lalu hubungi setelah serah terima.',sc:2,fb:'Lengkap: solusi dipastikan, dikonfirmasi, dikabari, diserahkan, dan ditindaklanjuti.'},
    {t:'Pesan part express dan kabari Leia saat mobil sudah siap.',sc:1,fb:'Cukup, tetapi belum ada kabar berkala dan tindak lanjut setelah serah terima.'},
    {t:'Catat pesanan express, lalu tutup kasus setelah mobil diserahkan.',sc:0,fb:'Service recovery tidak berhenti saat mobil diserahkan.'}],
 d:[['leia','Baik, saya pilih express. Tapi tolong kabari saya terus ya.']]},
{t:'Hasil Kasus Akhir',bg:'#s5',c:'host',ty:'result',fin:1,d:[['host','Ini hasil kasus akhirmu.']]}
];

export default { id:3, title:'Kasus Akhir', slides:T4 };
