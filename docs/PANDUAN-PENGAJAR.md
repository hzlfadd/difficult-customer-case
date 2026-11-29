# Panduan Pengajar

Panduan untuk guru, dosen, atau pelatih yang memakai **The Difficult Customer Case** di kelas.

---

## Persiapan kelas

1. Bagikan tautan situs kepada peserta.
2. Minta peserta memakai browser terbaru (Chrome, Edge, Firefox, atau Safari) di laptop, tablet, atau ponsel.
3. Sarankan memakai headphone bila kelas ramai. Suara bisa dimatikan lewat tombol speaker di kanan bawah.
4. Perkiraan durasi: Tahap 1 sekitar 10 menit, Tahap 2 sekitar 60–90 menit untuk semua sub-topik, dan Tahap 3 sekitar 10 menit.

## Cara peserta mengerjakan

- Progres tersimpan di browser yang dipakai. Peserta yang berganti perangkat atau membuka mode penyamaran akan mulai dari awal.
- Jawaban tertulis ikut tersimpan di browser, sehingga tetap terkirim setelah Kasus Akhir walau halaman sempat dimuat ulang. Peserta juga bisa memperbarui jawabannya dengan membuka slide itu lagi.
- Bagikan tautan langsung ke tahap tertentu, misalnya `…/#/tahap/3` untuk Kasus Akhir. Tautan tahap akan membuka posisi terakhir peserta di tahap itu.
- Di Kasus Akhir tidak ada kesempatan mencoba lagi di tengah jalan, tetapi kasus bisa diulang dari awal setelah skor muncul. Setiap pengulangan menambah angka `percobaan`.
- Progres bisa dihapus lewat menu **Bantuan → Hapus progres**.

## Menyiapkan Google Sheets

Hasil peserta dikirim ke Google Sheets melalui Google Apps Script. Langkah memasang lembar kerja sendiri:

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
5. Di [js/config.js](../js/config.js), ganti nilai `SHEET_URL` dengan URL tersebut, lalu commit dan push.

> Halaman mengirim data dengan mode `no-cors`, sehingga browser tidak bisa membaca balasan dari server. Pesan "Hasilmu sudah dikirim" berarti permintaan sudah terkirim. Pastikan baris baru benar-benar muncul di Google Sheets saat uji coba pertama.

## Membaca hasil

| Kolom | Arti |
|---|---|
| `skor` / `maks` | Skor Kasus Akhir dari 8 (empat keputusan, masing-masing 0–2) |
| `detail` | Skor per keputusan, misalnya `Identifikasi masalah: 2; Pilih respons: 1; ...` |
| `percobaan` | Berapa kali peserta mengerjakan Kasus Akhir sebelum hasil ini terkirim |
| `jawaban1`, `jawaban2` | Dua jawaban tertulis pertama yang diisi peserta, untuk penilaian kualitatif |

Peserta yang memilih **Tidak kirim** atau sedang tidak terhubung internet bisa menekan **Unduh hasil**. Mereka akan mendapat file CSV dengan kolom yang sama, yang bisa diserahkan langsung kepada pengajar.

## Privasi peserta

Sebelum mengirim, peserta melihat penjelasan data apa saja yang dikirim dan untuk apa. Mereka boleh menolak. Simpan Google Sheets hasil di akun pengajar dan jangan dibagikan secara publik.

## Mengatur tahap yang terbuka

Secara bawaan, ketiga tahap bisa dibuka langsung. Jika ingin peserta mengerjakan tahap secara berurutan, ubah baris ini di [js/config.js](../js/config.js):

```javascript
const OPEN_STAGES=[2,3];   // semua tahap terbuka
const OPEN_STAGES=[];      // Tahap 2 terbuka setelah Tahap 1 selesai, Tahap 3 setelah Tahap 2
const OPEN_STAGES=[3];     // hanya Kasus Akhir yang selalu terbuka
```
