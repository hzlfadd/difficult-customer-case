/* Peta gambar latar dan karakter. Kode latar '#s1'..'#s6' berasal dari data materi. */
export const BG = {
  '#s1': 'images/background-1.webp',
  '#s2': 'images/background-2.webp',
  '#s3': 'images/background-1.webp',
  '#s4': 'images/background-2.webp',
  '#s5': 'images/background-3.webp',
  '#s6': 'images/background-2.webp'
};
export const bgOf = code => BG[code] || BG['#s2'];
export const charImg = who => `images/${who}.webp`;
