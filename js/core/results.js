/* Mengirim hasil Kasus Akhir ke Google Sheets pengajar, atau mengunduhnya sebagai CSV. */
import { SHEET_URL } from '../config.js';
import { store } from './store.js';
import { $ } from './dom.js';

let lastSig = '';

export function buildPayload(decisions) {
  const s = store.state, who = store.who;
  const texts = Object.values(s.answers);
  return {
    nama: who.nama, kelas: who.kelas,
    jawaban1: texts[0] || '', jawaban2: texts[1] || '',
    skor: s.kase.score, maks: decisions.length * 2, percobaan: s.att,
    detail: decisions.map(d => d.lb + ': ' + (s.kase.log[d.k] ? s.kase.log[d.k].sc : '-')).join('; ')
  };
}

/* Kirim. onStatus(pesan, jenis) dengan jenis '', 'ok', atau 'err'. */
export function send(payload, onStatus, force) {
  const sig = [payload.percobaan, payload.nama, payload.skor, payload.detail].join('|');
  if (!force && sig === lastSig) return;
  lastSig = sig;
  onStatus('Mengirim hasil ke pengajar...', '');
  if (navigator.onLine === false) {
    lastSig = '';
    onStatus('Belum terkirim karena tidak ada internet. Tekan Kirim ulang, atau Unduh hasil lalu serahkan ke pengajar.', 'err');
    return;
  }
  fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
    .then(() => onStatus('Hasilmu sudah dikirim ke pengajar.', 'ok'))
    .catch(() => { lastSig = ''; onStatus('Belum terkirim. Periksa internet lalu tekan Kirim ulang, atau Unduh hasil dan serahkan ke pengajar.', 'err'); });
}

export function download(payload) {
  const keys = ['waktu', 'nama', 'kelas', 'jawaban1', 'jawaban2', 'skor', 'maks', 'percobaan', 'detail'];
  const row = Object.assign({ waktu: new Date().toLocaleString('id-ID') }, payload);
  const esc = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const csv = '﻿' + keys.join(',') + '\r\n' + keys.map(k => esc(row[k])).join(',');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'hasil-' + (payload.nama || 'siswa').replace(/[^\w-]+/g, '_') + '.csv';
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

/* Minta nama peserta lewat dialog #who. onYes() setelah terisi, onNo() bila memilih tidak kirim. */
export function askWho(onYes, onNo) {
  const d = $('#who'), w = store.who;
  $('#whoNama').value = w.nama; $('#whoKelas').value = w.kelas;
  d._yes = onYes; d._no = onNo;
  d.showModal();
  setTimeout(() => $('#whoNama').focus(), 50);
}

export function wireWhoDialog() {
  const d = $('#who');
  $('#whoForm').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#whoNama').value.trim();
    if (n.length < 2) return;
    store.who = { nama: n, kelas: $('#whoKelas').value.trim() };
    const cb = d._yes; d._yes = d._no = null; d.close();
    if (cb) cb();
  });
  $('#whoNo').addEventListener('click', () => { const cb = d._no; d._yes = d._no = null; d.close(); if (cb) cb(); });
}
