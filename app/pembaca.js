import { pikselPerDetik, ukuranAntarmuka } from './logic.js';
import { ambil, ubah } from './simpanan.js';
import { el, kepala, tandaDraf } from './ui.js';
import { hiasan, ikon } from './kaca.js';
import { kotakUjud } from './ujud.js';

const JARAK_BARIS = 1.55;

export function terapkanUkuran(huruf) {
  const gaya = document.documentElement.style;
  gaya.setProperty('--huruf', `${huruf}px`);
  gaya.setProperty('--ui', `${ukuranAntarmuka(huruf).toFixed(1)}px`);
}

export function jagaLayar() {
  if (window.Android) { // aplikasi APK (LayarUtama.java)
    window.Android.layarMenyala(true);
    return () => window.Android.layarMenyala(false);
  }
  let aktif = true;
  let kunci;
  const minta = async () => {
    if (!aktif || document.visibilityState !== 'visible') return;
    try {
      const baru = await navigator.wakeLock.request('screen');
      if (aktif) kunci = baru; else baru.release();
    } catch { /* tidak didukung atau baterai hemat: layar mengikuti aturan HP */ }
  };
  document.addEventListener('visibilitychange', minta);
  minta();
  return () => {
    aktif = false;
    document.removeEventListener('visibilitychange', minta);
    kunci?.release().catch(() => {});
  };
}

export function pengaturHuruf(sebelum, sesudah) {
  const angka = el('b', {}, String(ambil().huruf));
  const geser = (d) => {
    const huruf = Math.min(40, Math.max(18, ambil().huruf + d));
    sebelum?.();
    ubah({ huruf });
    terapkanUkuran(huruf);
    angka.textContent = String(huruf);
    sesudah?.();
  };
  return el('div', { class: 'atur' },
    el('button', { 'aria-label': 'Perkecil huruf', onclick: () => geser(-2) }, 'A−'), el('output', {}, 'Huruf ', angka),
    el('button', { 'aria-label': 'Perbesar huruf', onclick: () => geser(2) }, 'A+'));
}

// bait: teks biasa, atau { judul, teks: [bait] } untuk doa umum di dalam novena.
export function tampilPembaca(wadah, { judul, lambang, kembaliKe, cara, tautan, ujud, bait, sumber, diperiksa, idFavorit, tombolAkhir = [] }) {
  const paragraf = (b) => (typeof b === 'string' ? el('p', {}, b) : [el('h2', {}, b.judul), ...b.teks.map(paragraf)]);
  const gulir = el('article', { class: 'gulir', tabindex: 0, 'aria-label': 'Teks doa' },
    el('div', { class: 'pembuka' }, lambang, hiasan()),
    cara && el('p', { class: 'cara' }, el('b', {}, 'Cara mendoakan: '), cara),
    tautan,
    ujud && el('p', { class: 'cara' }, el('b', {}, 'Ujud hari ini: '), ujud),
    kotakUjud(false),
    el('div', { class: 'doa' }, bait.flatMap(paragraf)),
    hiasan(),
    tandaDraf(diperiksa),
    el('p', { class: 'redup' }, `Sumber: ${sumber}`),
    [tombolAkhir].flat().map(({ teks, aksi }, i) => el('button', { class: i ? '' : 'pokok', onclick: aksi }, teks)));

  let jalan = false;
  let pos = 0;
  let waktu = 0;
  const diAkhir = () => gulir.scrollTop + gulir.clientHeight >= gulir.scrollHeight - 1;
  const tombol = el('button', { class: 'pokok', onclick: () => atur(!jalan) }, 'Mulai gulir otomatis');
  function atur(nyala) {
    if (nyala === jalan) return;
    jalan = nyala;
    tombol.textContent = nyala ? 'Jeda' : 'Mulai gulir otomatis';
    if (!nyala) return;
    if (diAkhir()) gulir.scrollTop = 0;
    pos = gulir.scrollTop;
    waktu = 0;
    requestAnimationFrame(langkah);
  }
  function langkah(t) {
    if (!jalan) return;
    if (Math.abs(gulir.scrollTop - pos) > 2) return atur(false); // digulir dari luar, misalnya pembaca layar
    if (waktu) {
      const { kecepatan, huruf } = ambil();
      // pos menyimpan pecahan piksel; scrollTop bisa membulatkannya dan membuat kecepatan rendah macet.
      pos += (pikselPerDetik(kecepatan, huruf * JARAK_BARIS) * (t - waktu)) / 1000;
      gulir.scrollTop = pos;
    }
    waktu = t;
    if (diAkhir()) atur(false); else requestAnimationFrame(langkah);
  }
  const henti = () => atur(false);
  for (const e of ['pointerdown', 'wheel']) gulir.addEventListener(e, henti, { passive: true });
  gulir.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) henti();
  });
  const saatSembunyi = () => { if (document.hidden) henti(); };
  document.addEventListener('visibilitychange', saatSembunyi);

  let bagian = 0;
  const pengatur = pengaturHuruf(
    () => { bagian = (jalan ? pos : gulir.scrollTop) / gulir.scrollHeight; },
    () => { pos = bagian * gulir.scrollHeight; gulir.scrollTop = pos; });

  const laju = el('b', {}, String(ambil().kecepatan));
  const geserLaju = (d) => {
    const kecepatan = Math.min(5, Math.max(1, ambil().kecepatan + d));
    ubah({ kecepatan });
    laju.textContent = String(kecepatan);
  };
  const pengaturLaju = el('div', { class: 'atur' },
    el('button', { 'aria-label': 'Lebih pelan', onclick: () => geserLaju(-1) }, '−'), el('output', {}, 'Laju ', laju),
    el('button', { 'aria-label': 'Lebih cepat', onclick: () => geserLaju(1) }, '+'));

  const bintang = idFavorit && el('button', { class: 'ikon', onclick: () => {
    const { favorit } = ambil();
    ubah({ favorit: favorit.includes(idFavorit) ? favorit.filter((x) => x !== idFavorit) : [...favorit, idFavorit] });
    gambarBintang();
  } }, ikon('bintang'));
  const gambarBintang = () => {
    const ya = ambil().favorit.includes(idFavorit);
    bintang.classList.toggle('penuh', ya);
    bintang.setAttribute('aria-label', ya ? 'Hapus dari favorit' : 'Tambah ke favorit');
  };
  if (bintang) gambarBintang();

  const bilah = el('div', { class: 'bilah' }, el('div', { class: 'sepasang' }, pengatur, pengaturLaju), tombol);
  wadah.append(kepala(judul, kembaliKe, bintang), gulir, bilah);

  // Dinilai dengan ruang saat kontrol tampil, supaya kontrol tidak berkedip muncul-hilang.
  let tinggiPenuh = 0;
  const pengamat = new ResizeObserver(() => {
    if (!tombol.hidden) tinggiPenuh = bilah.offsetHeight;
    const ruang = gulir.clientHeight + bilah.offsetHeight - tinggiPenuh;
    const isi = [...gulir.children].reduce((n, x) => n + x.getBoundingClientRect().height + 14, 32 - 14);
    tombol.hidden = pengaturLaju.hidden = isi <= ruang;
    if (tombol.hidden) henti();
  });
  pengamat.observe(gulir);
  for (const x of gulir.children) pengamat.observe(x);

  const lepas = jagaLayar();
  return () => {
    henti();
    lepas();
    pengamat.disconnect();
    document.removeEventListener('visibilitychange', saatSembunyi);
  };
}
