# Suara dialog

Suara tiap kalimat dibuat offline dengan [Piper](https://github.com/rhasspy/piper), TTS open source,
memakai suara `id_ID-news_tts-medium` dari [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices).
Hasilnya disimpan di `audio/vo/` sebagai MP3. Nama file = hash teks kalimat, jadi setelah dialog diubah
cukup jalankan ulang skrip ini: hanya kalimat baru yang dibuat, dan file yang tidak terpakai dihapus.

```
pip install piper-tts lameenc
# unduh id_ID-news_tts-medium.onnx dan .onnx.json ke folder model/ (di luar repo)
python tools/voice/vo_extract.py lines.json
python tools/voice/vo_gen.py lines.json audio/vo js/vo-list.js model/id_ID-news_tts-medium.onnx
```

Lalu naikkan `?v=` di index.html. Tinggi nada tiap karakter diatur di `RATE` dalam `js/voice.js`.
