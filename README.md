# The Difficult Customer Case

**Media pembelajaran interaktif untuk melatih *Customer Service* bengkel otomotif menghadapi pelanggan sulit.**

Siswa berperan sebagai Zoe, *Service Advisor* di sebuah bengkel. Mereka belajar bersama empat karakter, berlatih lewat permainan singkat dan simulasi mengetik, lalu menjalani satu hari kerja penuh di peta bengkel yang bisa dijelajahi. Tampilannya bergaya *visual novel*: latar ilustrasi, karakter setengah badan, kartu materi, dan kotak dialog.

**▶ Coba sekarang: [hzlfadd.github.io/difficult-customer-case](https://hzlfadd.github.io/difficult-customer-case/)**

![Layar pembuka The Difficult Customer Case](docs/screenshots/01-pembuka-baru.jpg)

---

## Daftar isi

- [Untuk siapa](#untuk-siapa)
- [Yang dipelajari](#yang-dipelajari)
- [Alur belajar](#alur-belajar)
- [Karakter](#karakter)
- [Fitur](#fitur)
- [Tampilan](#tampilan)
- [Cara memakai](#cara-memakai)
- [Pengiriman hasil ke pengajar](#pengiriman-hasil-ke-pengajar)
- [Struktur proyek](#struktur-proyek)
- [Teknologi](#teknologi)
- [Menjalankan di komputer sendiri](#menjalankan-di-komputer-sendiri)
- [Tim pengembang](#tim-pengembang)
- [Lisensi](#lisensi)

---

## Untuk siapa

- **Siswa SMK** jurusan otomotif atau layanan pelanggan yang perlu berlatih komunikasi di meja layanan bengkel.
- **Guru** yang butuh media latihan siap pakai, lengkap dengan pengumpulan nilai otomatis ke Google Sheets.

Tampilan dirancang untuk **laptop** (acuan 1366×768).

## Yang dipelajari

| Tahap | Topik |
|---|---|
| Tahap 1 · Kenali Dasarnya | Tiga peran *Customer Service* (Penyambut, Penghubung, Penyelesai) dan empat ciri layanan (tidak berwujud, tak terpisahkan, bervariasi, tidak tahan lama) |
| Tahap 2 · Latih Responmu | Harapan vs kenyataan, lima dimensi kualitas layanan, empat bentuk pelanggan sulit, lima langkah menerima keluhan, respons yang bikin kesal vs menenangkan (Dengar, Empati, Solusi, Tindak lanjut) |
| Tahap 3 · Kasus Akhir | Persona pelanggan, prioritas antrean, biaya tambahan, eskalasi ke atasan, dan tindak lanjut, dipraktikkan dalam satu hari kerja |

Rincian setiap layar ada di [docs/MATERI.md](docs/MATERI.md).

## Alur belajar

```
Pembuka ─► Kenali Karakter ─► Tes awal (pretest) ─► Peta Belajar
                                                        │
                    ┌───────────────────────────────────┼───────────────────────────────────┐
                    ▼                                   ▼                                   ▼
             Tahap 1                             Tahap 2                             Tahap 3
             Kenali Dasarnya          ─►         Latih Responmu           ─►         Kasus Akhir
             8 layar                             16 layar                            hari kerja, dinilai
```

Belajar dibuat **berurutan** supaya siswa tidak melompat:

- Tahap 1 terbuka setelah tes awal selesai, Tahap 2 setelah Tahap 1 selesai, Tahap 3 setelah Tahap 2 selesai. Tahap yang belum terbuka juga terkunci bila dibuka langsung lewat alamat.
- Di dalam tahap, bagian berikutnya terbuka setelah bagian sebelumnya selesai, dan tombol **Lanjut** aktif setelah latihan di layar itu dikerjakan.
- Setelah tahap selesai, siswa langsung diarahkan ke tahap berikutnya, dan Peta Belajar menyorot tahap yang baru terbuka.

## Karakter

| Karakter | Peran | Fungsi dalam materi |
|---|---|---|
| **Host** | Pemandu belajar | Menjelaskan konsep dan alasan di balik setiap jawaban |
| **Zoe** | *Service Advisor* | Tokoh yang diperankan siswa |
| **Rian** | Mekanik | Menjelaskan pemeriksaan teknis kendaraan |
| **Leia** | Pelanggan | Menunjukkan kebutuhan dan emosi pelanggan |

Di Tahap 3 ada tokoh tambahan di peta bengkel: Pak Bima (kepala bengkel), Mbak Sari, Pak Darto, Pak Yanto, dan Koh Hendra.

## Fitur

- **Kartu materi interaktif:** kartu dibuka atau dibalik satu per satu, kata kunci ditandai.
- **Permainan singkat di Tahap 2:** *Sortir Kilat* (memilah contoh ke kotak yang tepat, berwaktu atau santai), *Detektif Keluhan* (menandai informasi penting dan mengisi PKB), *Jaga Emosi Leia* (percakapan bercabang dengan meteran emosi), *Telepon Berdering*, dan *Chat Bebas* dengan Leia dan Rian.
- **Simulasi mengetik di meja kerja:** layar monitor, keyboard, dan tangan yang ikut bergerak. Jawaban bebas dinilai otomatis dari kata dan pola kalimat, dengan **saran kata** yang bisa diklik.
- **Hari kerja di peta bengkel (Tahap 3):** jelajahi bengkel dengan keyboard, layani pelanggan sesuai jam, jaga reputasi bengkel, lalu dapat ulasan di akhir hari.
- **Tutorial di bagian yang sulit:** bagian layar disorot satu per satu dengan tombol Lanjut, Kembali, dan Lewati, serta bisa diputar ulang.
- **Musik latar dan efek suara** dibuat langsung di browser (Web Audio API), tanpa file audio. Bisa dimatikan dari kanan atas.
- **Istilah bahasa Inggris dicetak miring** secara otomatis di semua halaman.
- **Hasil bisa dilihat lagi:** setiap permainan menyimpan hasil terakhir.
- **Progres tersimpan otomatis** di browser (`localStorage`). Bisa dihapus lewat **Bantuan → Hapus progres**.
- **Kirim hasil ke pengajar** melalui Google Apps Script ke Google Sheets, atau **unduh hasil** sebagai file CSV.
- **Tanpa instalasi:** HTML, CSS, dan JavaScript murni, tanpa *framework* atau proses *build*.

## Tampilan

| | |
|---|---|
| ![Peta Belajar](docs/screenshots/02-peta-belajar.jpg) | ![Tahap 1](docs/screenshots/03-tahap1-kartu.jpg) |
| **Peta Belajar.** Tahap terbuka berurutan; tahap berikutnya disorot. | **Tahap 1.** Kartu dibalik untuk melihat penjelasan dan contoh di bengkel. |
| ![Tutorial Tahap 2](docs/screenshots/04-tahap2-tutorial.jpg) | ![WhatsApp Tahap 3](docs/screenshots/05-tahap3-whatsapp.jpg) |
| **Tahap 2.** Tutorial menyorot cara main sebelum *Sortir Kilat*. | **Tahap 3.** Membalas WhatsApp pelanggan dengan saran kata. |
| ![Peta bengkel](docs/screenshots/06-tahap3-peta.jpg) | ![Tim pengembang](docs/screenshots/07-tim-pengembang.jpg) |
| **Tahap 3.** Hari kerja di peta bengkel. | **Tim Pengembang.** Kelompok 5. |

## Cara memakai

1. Buka situs, lalu tekan **MULAI**.
2. Kenali keempat karakter, lalu kerjakan **tes awal** (10 soal).
3. Di **Peta Belajar**, mulai dari Tahap 1. Ikuti petunjuk di bagian bawah layar, lalu tekan **Lanjut** di kanan bawah.
4. Kembali ke Peta Belajar kapan saja lewat tombol **Peta Belajar** di kiri atas.
5. Di akhir Tahap 3, isi nama dan kelas atau NIM untuk mengirim hasil ke pengajar, atau pilih **Tidak kirim** lalu **Unduh hasil**.

Panduan untuk guru ada di [docs/PANDUAN-PENGAJAR.md](docs/PANDUAN-PENGAJAR.md).

## Pengiriman hasil ke pengajar

Di akhir Tahap 3, hasil siswa dikirim ke Google Sheets milik pengajar melalui Google Apps Script:

| Kolom | Isi |
|---|---|
| `nama` | Nama siswa |
| `kelas` | Kelas atau NIM (opsional) |
| `jawaban1` | Jawaban tertulis dari Tahap 1 |
| `jawaban2` | Pesan WhatsApp yang ditulis siswa di Tahap 3 |
| `skor`, `maks` | Skor hari kerja di Tahap 3 dan skor maksimal (tiap keputusan bernilai 0–2) |
| `percobaan` | Berapa kali Tahap 3 dikerjakan |
| `detail` | Skor tes awal, skor *Chat Bebas* Tahap 2, reputasi akhir, skor per keputusan, dan nilai pesan WhatsApp |

Siswa diberi tahu data apa saja yang dikirim dan boleh memilih untuk tidak mengirim. Alamat Apps Script diatur di `sheet` pada [v2/data3.js](v2/data3.js). Cara memasang lembar kerja sendiri ada di [docs/PANDUAN-PENGAJAR.md](docs/PANDUAN-PENGAJAR.md#menyiapkan-google-sheets).

## Struktur proyek

```
.
├── index.html            Pembuka, kenali karakter, tes awal, Peta Belajar, Bantuan, Tim Pengembang
├── css/style.css         Tampilan halaman utama
├── js/
│   ├── script1.js        Data dan pembuat slide halaman utama
│   ├── script2.js        Navigasi halaman utama, kunci tahap, Peta Belajar
│   ├── pretest.js        Tes awal (10 soal)
│   ├── audio.js          Musik latar dan efek suara (Web Audio API)
│   ├── typing.js         Simulasi mengetik di meja kerja
│   └── en.js             Cetak miring istilah bahasa Inggris
├── v2/
│   ├── index.html        Tahap 1 · Kenali Dasarnya   (data.js)
│   ├── tahap2.html       Tahap 2 · Latih Responmu    (data2.js)
│   ├── tahap3.html       Tahap 3 · Kasus Akhir       (data3.js)
│   ├── v2.js, v2.css     Mesin tampilan tahap: kartu, kuis, navigasi, progres
│   ├── games.js          Permainan Tahap 2, WhatsApp, hasil akhir dan pengiriman
│   ├── map.js            Hari kerja di peta bengkel
│   └── coach.js          Tutorial pemakaian
├── images/               Latar, karakter, dan foto tim (.webp)
├── docs/                 Rincian materi, panduan pengajar, tangkapan layar
├── LICENSE
└── README.md
```

## Teknologi

- HTML5, CSS3, dan JavaScript murni, tanpa *library*
- Canvas 2D untuk peta bengkel
- Web Audio API untuk musik dan efek suara
- `localStorage` untuk menyimpan progres
- Google Apps Script dan Google Sheets untuk pengumpulan nilai
- GitHub Pages untuk *hosting*

## Menjalankan di komputer sendiri

Jalankan lewat server lokal, jangan membuka `index.html` langsung dari folder:

```bash
python -m http.server 5500
```

Lalu buka `http://localhost:5500`. Untuk menguji tanpa harus menyelesaikan tahap satu per satu, buka `http://localhost:5500/?mode=open` (semua tahap terbuka, hanya berlaku di *localhost*). `?mode=live` mengembalikan aturan berurutan.

## Tim pengembang

Disusun oleh **Kelompok 5**:

| Nama | NIM |
|---|---|
| Meyliana Permatasari | 1101624026 |
| Muhammad Fadhli | 1101624083 |
| Nandra Sabilla Putri | 1101624024 |
| Rezza Fahlefi | 1101624084 |

## Lisensi

Hak cipta © 2026 hzlfadd. Semua hak dilindungi. Lihat [LICENSE](LICENSE).

Repo ini dapat dilihat publik, tetapi kode, materi, dan ilustrasinya tidak boleh disalin, diubah, atau disebarluaskan tanpa izin tertulis.
