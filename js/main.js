/* Titik masuk aplikasi: router berbasis hash dan pengelola layar.
   Rute: #/  #/karakter  #/peta  #/tahap/2  #/tahap/2/2-g3-4 */
import { $ } from './core/dom.js';
import { store } from './core/store.js';
import { wireWhoDialog } from './core/results.js';
import { getStage, getSlide, resumeSlide, stageLocked } from './course.js';
import { homeScreen } from './screens/home.js';
import { castScreen } from './screens/cast.js';
import { mapScreen } from './screens/map.js';
import { stageScreen } from './screens/stage.js';
import { toast } from './core/ui.js';

const app = $('#app');
let current = null;     // layar aktif { el, destroy, stage?, show? }
let flash = null;       // pesan Host untuk layar Peta Belajar berikutnya
let pendingDir = 0;

const nav = {
  go(path) { location.hash = '#/' + path; },
  map(message) { flash = message || null; nav.go('peta'); },
  slide(stage, id, dir = 0) { pendingDir = dir; nav.go('tahap/' + stage + (id ? '/' + id : '')); }
};

function mount(screen) {
  if (current) current.destroy();
  current = screen;
  app.replaceChildren(screen.el);
  screen.el.classList.add('screen-in');
  window.scrollTo(0, 0);
}

function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [page, n, id] = parts;
  document.body.dataset.screen = page || 'home';

  if (page === 'karakter') return mount(castScreen());
  if (page === 'peta') { const m = flash; flash = null; return mount(mapScreen(nav.go, m)); }
  if (page === 'tahap') {
    const stageN = +n;
    if (!getStage(stageN)) return nav.go('peta');
    if (stageLocked(stageN)) { toast(`Tahap ini terkunci. Selesaikan Tahap ${stageN - 1} dulu.`); return nav.go('peta'); }
    if (!id || !getSlide(id) || getSlide(id).stage !== stageN) {
      history.replaceState(null, '', '#/tahap/' + stageN + '/' + resumeSlide(stageN));
      return route();
    }
    if (!current || current.stage !== stageN) mount(stageScreen(stageN, nav));
    current.show(id, pendingDir);
    pendingDir = 0;
    return;
  }
  mount(homeScreen(nav.go));
}

/* Bantuan dan hapus progres */
$('#helpClose').addEventListener('click', () => $('#help').close());
$('#resetBtn').addEventListener('click', () => {
  if (!confirm('Hapus semua progres di perangkat ini? Tindakan ini tidak bisa dibatalkan.')) return;
  store.reset();
  $('#help').close();
  location.hash = '#/';
  location.reload();
});
wireWhoDialog();

addEventListener('hashchange', route);
route();

/* Untuk pengujian dari konsol browser. */
window.dcc = { store, nav, getSlide };
