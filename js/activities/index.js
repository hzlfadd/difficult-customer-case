/* Daftar semua jenis aktivitas. Kunci = nilai ty di data materi. */
import { brief, info, text, vs, cf } from './basic.js';
import { ch, dec } from './choice.js';
import { cards } from './cards.js';
import { match, key } from './match.js';
import { cmp, qr, result } from './results.js';
import { sub } from './picker.js';
import { phone } from './phone.js';

export const ACTIVITIES = { brief, info, text, vs, cf, ch, dec, cards, match, key, cmp, qr, result, sub, phone };

/* Aktivitas yang butuh kartu lebar, jadi ilustrasi karakter di samping disembunyikan. */
export const NO_CHAR = new Set(['ch', 'match', 'key', 'sub', 'qr', 'phone', 'vs']);
