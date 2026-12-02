# Panduan Pengajar

Panduan untuk guru yang memakai **The Difficult Customer Case** di kelas.

---

## Persiapan kelas

1. Bagikan tautan situs: [hzlfadd.github.io/difficult-customer-case](https://hzlfadd.github.io/difficult-customer-case/).
2. Minta siswa memakai **laptop** dengan browser terbaru (Chrome atau Edge). Tahap 2 dan 3 memakai keyboard untuk mengetik dan berjalan di peta.
3. Sarankan memakai *headphone* bila kelas ramai. Musik dan efek suara bisa dimatikan lewat dua tombol di kanan atas.
4. Perkiraan durasi: tes awal 5 menit, Tahap 1 sekitar 15 menit, Tahap 2 sekitar 40–60 menit, Tahap 3 sekitar 20–30 menit.

## Alur yang dikerjakan siswa

1. **Pembuka dan Kenali Karakter.** Siswa berkenalan dengan Host, Zoe, Rian, dan Leia.
2. **Tes awal (*pretest*).** Sepuluh soal pilihan ganda. Skornya ikut terkirim di akhir.
3. **Tahap 1 → Tahap 2 → Tahap 3, berurutan.** Tahap berikutnya baru terbuka setelah tahap sebelumnya selesai. Di dalam tahap, tombol **Lanjut** baru aktif setelah latihan di layar itu dikerjakan.
4. **Hasil dan kirim.** Di akhir Tahap 3 siswa melihat skor, lalu mengirim hasil ke pengajar atau mengunduhnya.

Bagian yang lebih sulit (mengetik, *Sortir Kilat*, *Detektif Keluhan*, *Jaga Emosi Leia*, WhatsApp, dan peta bengkel) dibuka dengan **tutorial** yang menyorot setiap bagian layar. Tutorial bisa dilewati dan diputar ulang.

## Hal yang perlu diketahui

- **Progres tersimpan di browser yang dipakai.** Siswa yang berganti perangkat atau membuka mode penyamaran akan mulai dari awal.
- **Jawaban salah boleh dicoba lagi** di Tahap 1 dan 2, dan Host menjelaskan alasannya. Di Tahap 3 setiap keputusan langsung dinilai.
- **Tahap bisa diulang** lewat tombol **Ulangi Tahap** di layar selesai. Tahap yang sudah terbuka tetap terbuka.
- **Menghapus semua progres:** **Bantuan → Hapus progres**. Pengaturan suara tetap tersimpan.

## Menyiapkan Google Sheets

Hasil siswa dikirim ke Google Sheets melalui Google Apps Script. Langkah memasang lembar kerja sendiri:

1. Buat Google Sheets baru. Di baris pertama, isi judul kolom berikut:

   `waktu | nama | kelas | jawaban1 | jawaban2 | skor | maks | percobaan | detail`

2. Buka **Extensions → Apps Script**, hapus isi bawaannya, lalu tempel skrip ini:

   ```javascript
   function doPost(e) {
     const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
     const d = JSON.parse(e.postData.contents);
     sheet.appendRow([
       new Date(),
       d.nama || '',
       d.kelas || '',
       d.jawaban1 || '',
       d.jawaban2 || '',
       d.skor,
       d.maks,
       d.percobaan,
       d.detail || ''
     ]);
     return ContentService.createTextOutput('ok');
   }
   ```

3. Klik **Deploy → New deployment**, pilih tipe **Web app**, lalu atur:
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**
4. Klik **Deploy**, izinkan aksesnya, lalu salin **Web app URL** yang berakhiran `/exec`.
5. Di [v2/data3.js](../v2/data3.js), ganti nilai `sheet` dengan URL tersebut, lalu *commit* dan *push*.

> Halaman mengirim data dengan mode `no-cors`, sehingga browser tidak bisa membaca balasan dari server. Pesan bahwa hasil sudah dikirim berarti permintaan sudah terkirim. Pastikan baris baru benar-benar muncul di Google Sheets saat uji coba pertama.

## Membaca hasil

| Kolom | Arti |
|---|---|
| `skor` / `maks` | Skor hari kerja di Tahap 3. Setiap keputusan bernilai 0–2 (0 kurang tepat, 1 cukup, 2 sangat tepat). |
| `detail` | Skor tes awal, skor *Chat Bebas* Tahap 2 (dari 6), reputasi akhir bengkel (dari 100), skor per keputusan di peta, dan nilai pesan WhatsApp (dari 2) |
| `percobaan` | Berapa kali siswa mengerjakan Tahap 3 sebelum hasil ini terkirim |
| `jawaban1` | Jawaban tertulis siswa di Tahap 1, untuk penilaian kualitatif |
| `jawaban2` | Pesan WhatsApp yang ditulis siswa di Tahap 3 |

Siswa yang memilih **Tidak kirim** atau sedang tidak terhubung internet bisa menekan **Unduh hasil** untuk mendapat file CSV dengan kolom yang sama.

## Privasi siswa

Sebelum mengirim, siswa melihat penjelasan data apa saja yang dikirim dan untuk apa, dan boleh menolak. Simpan Google Sheets hasil di akun pengajar dan jangan dibagikan secara publik.

## Menguji tanpa mengerjakan semua tahap

Saat menjalankan situs di komputer sendiri (`http://localhost:5500`), buka `http://localhost:5500/?mode=open` untuk membuka semua tahap sekaligus. `?mode=live` mengembalikan aturan berurutan. Pengaturan ini tidak berlaku di situs yang sudah online.
