---
inclusion: always
---

# The Difficult Customer Case — aturan proyek

Media belajar visual novel untuk siswa SMK: pelayanan pelanggan di bengkel mobil.
Semua teks yang dilihat siswa memakai Bahasa Indonesia yang sederhana dan jelas.

## Teknologi
- HTML, CSS, dan JavaScript biasa (tanpa framework, tanpa build step, tanpa npm).
- Di-host di GitHub Pages dari branch `main`.

## Struktur
- `index.html`, `js/script2.js`, `css/style.css`: aplikasi utama (beranda, Kenali Tim, Peta Belajar, pretest).
- `v2/index.html` + `v2/data.js`: Tahap 1. `v2/tahap2.html` + `v2/data2.js`: Tahap 2. `v2/tahap3.html` + `v2/data3.js` + `v2/map.js`: Tahap 3 (hari kerja di peta bengkel top-down, lalu pesan penutup dan kirim hasil ke Google Sheet pengajar). `v2/proto-peta.html` adalah prototipe awalnya.
- `v2/v2.js`: mesin layar bersama (membaca `window.T1` dari file data).
- `v2/games.js`: permainan Tahap 2 dan 3 (sort, detect, branch, phone, chat, case, wa, final), didaftarkan lewat `window.V2X`. Format kiriman ke pengajar (nama, kelas, jawaban1, jawaban2, skor, maks, percobaan, detail) jangan diubah.
- `v2/v2.css`: semua gaya v2. Perubahan baru ditambahkan sebagai blok di akhir file dengan komentar `v2-NN`.
- `js/typing.js` + `css/typing.css`: adegan meja SA (monitor, keyboard, tangan) untuk latihan mengetik.

## Aturan wajib
1. Jangan merge atau deploy ke `main` tanpa persetujuan pemilik. Kerja di branch `rombak`.
2. Setiap mengubah CSS/JS, naikkan nomor `?v=` di tag `<link>`/`<script>` pada HTML yang memuatnya (cache browser).
3. Target layar laptop 1366x768: setiap layar harus muat tanpa scroll (cek `panel.scrollHeight === panel.clientHeight`).
4. Saat menguji, selalu ganti `window.fetch` dengan stub supaya tidak ada data yang terkirim ke Google Sheet pengajar.
5. Animasi pendek dan halus; jangan ada transisi kasar.
6. Progres disimpan di localStorage: `dcc.v2.t1`, `dcc.v2.t2`, `dcc.pre`, `dcc.progress.v9`, `dcc.name`. Jangan ubah nama kunci ini.
7. Jangan menulis kata sandi, token, atau data pribadi di kode.

## Menjalankan lokal
Server pratinjau: `python ..\.claude\serve.py` (port 5500), lalu buka http://localhost:5500/.
