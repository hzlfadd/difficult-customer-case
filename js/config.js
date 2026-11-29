/* Pengaturan yang paling sering diubah pengajar. */

/* Alamat Web App Google Apps Script penerima hasil (lihat docs/PANDUAN-PENGAJAR.md). */
export const SHEET_URL = 'https://script.google.com/macros/s/AKfycbzdSRv3p6DHfVFEcAgyzKUAhwZxVVxPGmXKlMRYq8Mmf2tB9_fP_9NrlGjEaPvFflwF-g/exec';

/* Tahap yang selalu terbuka. Tahap yang tidak ada di daftar ini baru terbuka
   setelah tahap sebelumnya selesai. [] = semua berurutan, [2,3] = semua terbuka. */
export const OPEN_STAGES = [2, 3];

/* Kunci penyimpanan progres di browser. Ganti versinya bila struktur materi berubah besar. */
export const STORAGE_KEY = 'dcc.progress.v8';
export const WHO_KEY = 'dcc.who';
