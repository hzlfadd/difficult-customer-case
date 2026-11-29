# The Difficult Customer Case

**Media pembelajaran interaktif untuk melatih Customer Service bengkel otomotif menghadapi pelanggan sulit.**

Peserta berperan sebagai Customer Service atau Service Advisor di sebuah bengkel. Mereka belajar bersama empat karakter, berlatih memilih respons yang tepat, lalu menghadapi satu kasus pelanggan kecewa dari awal sampai akhir. Tampilannya bergaya *visual novel*: latar ilustrasi, karakter setengah badan, kartu materi, dan kotak dialog.

**▶ Coba sekarang: [hzlfadd.github.io/difficult-customer-case](https://hzlfadd.github.io/difficult-customer-case/)**

![Layar pembuka The Difficult Customer Case](docs/screenshots/01-pembuka.jpg)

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
- [Publikasi lewat GitHub Pages](#publikasi-lewat-github-pages)
- [Lisensi](#lisensi)

---

## Untuk siapa

- **Siswa SMK dan mahasiswa** jurusan otomotif atau pelayanan pelanggan yang perlu berlatih komunikasi di meja layanan bengkel.
- **Guru dan dosen** yang butuh media latihan siap pakai, lengkap dengan pengumpulan nilai otomatis ke Google Sheets.
- **Pelatih internal bengkel** yang ingin membekali Service Advisor baru.

## Yang dipelajari

| Topik | Isi |
|---|---|
| Peran Customer Service | Penyambut, Penghubung, Penyelesai |
| Karakteristik layanan | Intangibility, Inseparability, Variability, Perishability |
| Service quality | Harapan vs kenyataan, lima dimensi (Tangibles, Reliability, Responsiveness, Assurance, Empathy) |
| Responsiveness dan Competence | Menyambut, menggali keluhan, mencatat, merangkum dan mengonfirmasi |
| Identifikasi masalah dan keluhan | Empat bentuk pelanggan sulit, lima langkah menerima keluhan, ILSR dan PKB |
| Complaint handling | Pelanggan kesal, bingung, dan terburu-buru |
| Bad vs Good Response | Empat respons yang harus dihindari, empat langkah respons yang baik (Dengar, Empati, Solusi, Tindak Lanjut) |
| Penerapan | Studi kasus tagihan servis, praktik telepon, dan kasus akhir yang dinilai |

Rincian materi per slide ada di [docs/MATERI.md](docs/MATERI.md).

## Alur belajar

```
Pembuka ─► Kenali Karakter ─► Peta Belajar
                                 │
          ┌──────────────────────┼──────────────────────┐
          ▼                      ▼                      ▼
   Tahap 1                Tahap 2                 Tahap 3
   Kenali Dasarnya        Latih Responmu          Kasus Akhir
   5 slide                63 slide, 9 sub-topik   7 slide, dinilai
```

Setiap tahap mengikuti pola yang sama: **penjelasan → contoh → latihan**.

1. **Tahap 1 · Kenali Dasarnya.** Tiga peran Customer Service dan empat karakteristik layanan otomotif, ditutup tiga soal uji pemahaman.
2. **Tahap 2 · Latih Responmu.** Sembilan sub-topik yang boleh dikerjakan dengan urutan bebas. Ringkasan tahap terbuka setelah semua sub-topik selesai.
3. **Tahap 3 · Kasus Akhir.** Peserta menjadi Zoe dan menghadapi Leia yang kecewa karena janji selesai meleset. Ada empat keputusan, masing-masing bernilai 0–2, lalu skor akhir dan umpan balik.

Semua tahap bisa dibuka langsung dari Peta Belajar. Untuk mengunci tahap lagi, ubah daftar `OPEN_STAGES` di [js/script2.js](js/script2.js).

## Karakter

| Karakter | Peran | Fungsi dalam materi |
|---|---|---|
| **Host** | Pemandu belajar | Menjelaskan konsep dan alasan di balik setiap jawaban |
| **Zoe** | Service Advisor | Memperagakan tindakan Customer Service |
| **Rian** | Mekanik | Menjelaskan pemeriksaan teknis kendaraan |
| **Leia** | Pelanggan | Menunjukkan kebutuhan dan emosi pelanggan |

## Fitur

- **Aktivitas beragam:** pilihan ganda, seret-dan-lepas untuk mencocokkan dan mengurutkan, kartu yang dibuka satu per satu, slider perbandingan, isian jawaban tertulis, dan simulasi telepon.
- **Umpan balik langsung:** jawaban salah boleh dicoba lagi, dan Host menjelaskan alasannya. Di Kasus Akhir setiap keputusan dinilai dan memengaruhi indikator suasana hati Leia.
- **Progres tersimpan otomatis** di browser (`localStorage`), sehingga peserta bisa melanjutkan dari posisi terakhir. Progres bisa dihapus lewat menu Bantuan.
- **Kirim hasil ke pengajar** melalui Google Apps Script ke Google Sheets, atau **unduh hasil** sebagai file CSV.
- **Efek suara** dibuat langsung di browser (Web Audio API), tanpa file audio. Bisa dimatikan.
- **Navigasi** dengan tombol, panah keyboard, gulir mouse, atau geser layar sentuh.
- **Responsif** untuk laptop, tablet, dan ponsel.
- **Aksesibel:** label ARIA, fokus keyboard yang terlihat, dan dukungan *reduced motion* untuk pengguna yang sensitif terhadap animasi.
- **Tanpa instalasi:** cukup HTML, CSS, dan JavaScript murni, tanpa framework atau proses build.

## Tampilan

| | |
|---|---|
| ![Kenali karakter](docs/screenshots/02-karakter.jpg) | ![Peta belajar](docs/screenshots/03-peta-belajar.jpg) |
| **Kenali karakter.** Ketuk kartu untuk mendengar perkenalan. | **Peta Belajar.** Pilih salah satu dari tiga tahap. |
| ![Tahap 1](docs/screenshots/04-tahap1-peran-cs.jpg) | ![Tahap 2](docs/screenshots/05-tahap2-sub-topik.jpg) |
| **Tahap 1.** Kartu peran beserta contoh di bengkel. | **Tahap 2.** Sembilan sub-topik dengan urutan bebas. |
| ![Berkas kasus](docs/screenshots/06-tahap3-berkas-kasus.jpg) | ![Keputusan](docs/screenshots/07-tahap3-keputusan.jpg) |
| **Tahap 3.** Berkas kasus sebelum menghadapi Leia. | **Tahap 3.** Empat keputusan yang dinilai. |

## Cara memakai

1. Buka halaman situs, lalu tekan **MULAI**.
2. Ketuk keempat kartu karakter untuk berkenalan, lalu buka **Peta Belajar**.
3. Pilih tahap. Di dalam tahap, gunakan tombol **Lanjut** dan **Kembali** di bagian bawah, atau panah kiri dan kanan di keyboard.
4. Kembali ke daftar tahap kapan saja lewat **Daftar Materi** di kiri bawah.
5. Setelah Kasus Akhir, isi nama dan kelas atau NIM untuk mengirim hasil ke pengajar, atau pilih **Tidak kirim** lalu **Unduh hasil**.

Panduan lengkap untuk guru dan dosen ada di [docs/PANDUAN-PENGAJAR.md](docs/PANDUAN-PENGAJAR.md).

## Pengiriman hasil ke pengajar

Di akhir Kasus Akhir, hasil peserta dikirim ke Google Sheets milik pengajar melalui Google Apps Script. Data yang dikirim:

| Kolom | Isi |
|---|---|
| `nama` | Nama peserta |
| `kelas` | Kelas atau NIM (opsional) |
| `jawaban1`, `jawaban2` | Dua jawaban tertulis pertama yang diisi peserta |
| `skor`, `maks` | Skor Kasus Akhir dan skor maksimal (8) |
| `percobaan` | Berapa kali Kasus Akhir dikerjakan |
| `detail` | Skor per keputusan |

Peserta diberi tahu data apa saja yang dikirim, dan boleh memilih untuk tidak mengirim. Alamat Apps Script diatur di konstanta `SHEET_URL` dalam [js/script1.js](js/script1.js). Contoh skrip penerima dan cara memasangnya ada di [docs/PANDUAN-PENGAJAR.md](docs/PANDUAN-PENGAJAR.md#menyiapkan-google-sheets).

## Struktur proyek

```
.
├── index.html            Kerangka halaman: navigasi, slide pembuka, menu tahap, dialog
├── css/
│   └── style.css         Seluruh tampilan, animasi, dan tata letak responsif
├── js/
│   ├── script1.js        Data materi Tahap 1–3, pembuat slide, pengiriman hasil
│   └── script2.js        Navigasi, dialog karakter, kuis, progres, suara
├── images/               Latar dan ilustrasi karakter (.webp)
├── docs/
│   ├── MATERI.md         Rincian materi per tahap dan sub-topik
│   ├── PANDUAN-PENGAJAR.md
│   └── screenshots/      Gambar untuk dokumentasi
├── .nojekyll             Agar GitHub Pages menyajikan file apa adanya
├── LICENSE
└── README.md
```

## Teknologi

- HTML5, CSS3, dan JavaScript (ES2020) murni, tanpa library
- Web Audio API untuk efek suara
- `localStorage` untuk menyimpan progres
- Google Fonts: Barlow Condensed dan Plus Jakarta Sans
- Google Apps Script dan Google Sheets untuk pengumpulan nilai
- GitHub Pages untuk hosting

## Menjalankan di komputer sendiri

Karena halaman memuat file CSS, JS, dan gambar terpisah, jalankan lewat server lokal, jangan dengan membuka `index.html` langsung dari folder. Pilih salah satu:

```bash
# Python
python -m http.server 5500

# Node.js
npx serve -l 5500
```

Lalu buka `http://localhost:5500`. Ekstensi **Live Server** di VS Code juga bisa dipakai.

## Publikasi lewat GitHub Pages

1. Buka **Settings → Pages** di repo ini.
2. Pada **Source**, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Simpan. Situs akan tersedia di `https://<username>.github.io/<nama-repo>/` dalam satu sampai dua menit.

## Lisensi

Hak cipta © 2026 hzlfadd. Semua hak dilindungi. Lihat [LICENSE](LICENSE).

Repo ini dapat dilihat publik, tetapi kode, materi, dan ilustrasinya tidak boleh disalin, diubah, atau disebarluaskan tanpa izin tertulis.
