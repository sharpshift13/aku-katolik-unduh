import { KATEGORI, WAKTU_ANGELUS, cariDoa, idDoaMenurutJam, jadwalPengingat, langkahRosario, pilihAyat, rosarioHariIni, sapaan, saringTersedia, tanggalLokal } from './logic.js';
import { ambil, saatBerubah, ubah } from './simpanan.js';
import { buka, el, ganti, kepala } from './ui.js';
import { ikon, jendelaBeranda, jendelaDoa, jendelaNovena, medali, segmen } from './kaca.js';
import { pengaturHuruf, tampilPembaca, terapkanUkuran } from './pembaca.js';
import { layarJalanSalib, layarKenaliRosario, layarKoronka, layarPilihRosario, layarRosario, layarTujuhPuluhTujuh, posisiRosario } from './langkah.js';
import { layarKalender, tautanPengingat } from './kalender.js';
import { barisMasa, layarMasa } from './masa.js';
import { layarUjud } from './ujud.js';
import { TUJUAN, layarDukung } from './dukung.js';
import { keteranganNovena, layarBacaNovena, layarDaftarNovena, layarKoronkaNovena, layarNovena, statusSekarang } from './novena.js';

const VERSI_APLIKASI = '2.4';
const layar = document.getElementById('layar');
const navigasi = document.getElementById('navigasi');
let ayatKini = null;
// iPad mengaku sebagai Mac, tetapi Mac tidak punya layar sentuh.
const IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const TERPASANG = !!window.Android || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

// Safari menghapus simpanan situs yang tujuh hari tidak dibuka, dan simpanannya terpisah dari aplikasi di Layar Utama.
const caraPasangIphone = () => [
  el('p', {}, 'Pasang dulu sebelum mulai berdoa. Kalau hanya dibuka di browser, catatanmu bisa terhapus sendiri.'),
  el('ol', { class: 'lima' },
    el('li', {}, el('span', {}, 'Buka halaman ini di Safari, lalu ketuk Bagikan. Kalau tidak terlihat, ketuk tombol titik tiga dulu.')),
    el('li', {}, el('span', {}, 'Gulir ke bawah, pilih “Tambah ke Layar Utama”, lalu ketuk Tambah.')),
    el('li', {}, el('span', {}, 'Buka sekali dari ikonnya saat ada internet. Sesudah itu bisa dipakai tanpa internet.')))];

const barisDoa = (d) => el('a', { class: 'baris', href: `#/doa/${d.id}` }, jendelaDoa(d), d.judul);

function layarBeranda(wadah, _, { doa, rosario, novena, ayat }) {
  const isi = el('div', { class: 'gulir beranda' }, el('div', { class: 'salam' }, el('h1', { tabindex: -1 }, sapaan(new Date())),
    el('p', { class: 'redup' }, new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })),
    barisMasa(tanggalLokal(new Date())),
    el('div', { class: 'pintasan' }, el('a', { class: 'tombol', href: '#/kalender' }, ikon('kalender'), 'Kalender doa'),
      el('a', { class: 'tombol', href: '#/ujud' }, ikon('tulis'), 'Ujud doa'))));
  wadah.append(el('div', { class: 'kaca' }, jendelaBeranda(),
    el('a', { class: 'tombol', href: '#/pengaturan' }, ikon('atur'), 'Pengaturan')), isi);
  if (IPHONE && !TERPASANG) isi.append(el('section', { class: 'kartu' }, el('h2', {}, 'Pasang di iPhone'), caraPasangIphone()));

  if (rosario.length) {
    const posisi = posisiRosario();
    const lanjut = rosario.find((r) => r.id === posisi?.id);
    const set = lanjut ?? rosarioHariIni(rosario, new Date());
    const bagian = lanjut && langkahRosario(set)[posisi.langkah].bagian;
    isi.append(el('section', { class: 'kartu' },
      el('div', { class: 'sejajar' }, medali(set.id), el('div', {}, el('p', { class: 'redup' }, 'Rosario hari ini'), el('h2', {}, set.nama))),
      lanjut && segmen(5, bagian - 1, bagian - 1),
      el('button', { class: 'pokok', onclick: () => buka(`#/rosario/${set.id}`) }, lanjut ? 'Lanjutkan' : 'Mulai berdoa')));
  }
  if (ayat.length) {
    const kartu = el('section', { class: 'kartu ayat', 'aria-live': 'polite' });
    const gambar = () => kartu.replaceChildren(
      el('p', { class: 'redup' }, 'Ayat untukmu'),
      el('div', { class: 'sejajar' }, el('h2', {}, ayatKini.tema),
        el('button', { class: 'bulat', 'aria-label': 'Ayat lain', onclick: () => { acak(); gambar(); kartu.querySelector('button').focus(); } }, ikon('acak'))),
      ...(ayatKini.teks ? [el('p', {}, ayatKini.teks)] : []),
      el('p', {}, el('b', {}, ayatKini.rujukan)),
      el('p', { class: 'redup' }, ayatKini.teks ? 'Terjemahan Baru © LAI 1974' : 'Buka Alkitabmu dan bacalah pelan-pelan.'));
    const acak = () => { ayatKini = pilihAyat(ayat, ambil().ayatTerakhir); ubah({ ayatTerakhir: ayatKini.rujukan }); };
    if (!ayatKini) acak();
    gambar();
    isi.append(kartu);
  }
  const daftar = (judul, baris) => baris.length && isi.append(el('section', {}, el('h2', {}, judul), baris));
  daftar('Novena berjalan', novena.filter((n) => statusSekarang(n.id) && statusSekarang(n.id).keadaan !== 'tamat')
    .map((n) => el('a', { class: 'baris', href: `#/novena/${n.id}` }, jendelaNovena(n.id), el('span', {}, n.judul, el('small', {}, keteranganNovena(n.id)), segmen(9, ambil().novena[n.id].selesai)))));
  daftar('Doa saat ini', doa.filter((d) => d.id === idDoaMenurutJam(new Date())).map(barisDoa));
  daftar('Doa favorit', doa.filter((d) => ambil().favorit.includes(d.id)).map(barisDoa));
}

function layarDaftarDoa(wadah, _, { doa }) {
  let kategori = '';
  const hasil = el('div', { 'aria-live': 'polite' });
  const cari = el('input', { type: 'search', 'aria-label': 'Cari doa', placeholder: 'Cari doa', oninput: () => gambar() });
  const pilihan = [['', 'Semua'], ...Object.entries(KATEGORI).filter(([k]) => doa.some((d) => d.kategori === k))]
    .map(([k, nama]) => el('button', { 'data-k': k, onclick: () => { kategori = k; gambar(); } }, nama));
  function gambar() {
    for (const t of pilihan) t.setAttribute('aria-pressed', String(t.dataset.k === kategori));
    const d = cariDoa(doa, cari.value, kategori);
    hasil.replaceChildren(...(d.length ? d.map(barisDoa) : [el('p', {}, 'Doa tidak ditemukan. Coba kata lain.')]));
  }
  wadah.append(kepala('Doa'), el('div', { class: 'gulir' }, cari, el('div', { class: 'pilihan' }, pilihan), hasil));
  gambar();
}

const DIPANDU = { koronka: 'Mulai per manik', 'jalan-salib': 'Mulai per perhentian' };

function layarDoa(wadah, id, { doa }) {
  const d = doa.find((x) => x.id === id);
  if (!d) return ganti('#/doa');
  const mulai = () => buka('#/doa/bapa-kami-77/hitung');
  const langkah = ambil().tujuhPuluhTujuh;
  const tombolAkhir = id !== 'bapa-kami-77' ? [] : langkah
    ? [{ teks: 'Lanjutkan', aksi: mulai }, { teks: 'Mulai dari awal', aksi: () => { ubah({ tujuhPuluhTujuh: 0 }); mulai(); } }]
    : [{ teks: 'Mulai', aksi: mulai }];
  return tampilPembaca(wadah, { ...d, lambang: jendelaDoa(d), bait: [...d.teks, ...doa.filter((x) => x.bagianDari === id)], kembaliKe: '#/doa',
    tautan: DIPANDU[id] ? el('button', { class: 'pokok', onclick: () => buka(`#/doa/${id}/mulai`) }, DIPANDU[id]) : ['malaikat-tuhan', 'ratu-surga'].includes(id) && tautanPengingat('ingatAngelus'), idFavorit: id, tombolAkhir });
}

function bagianPengingat(bagian, pilih) {
  const izin = el('div', { 'aria-live': 'polite' });
  const nyala = () => ambil().ingatAngelus.length > 0 || ambil().ingatBerjalan || ambil().ingatKalender;
  const isiIzin = () => {
    if (nyala() && !window.Android.bolehNotifikasi()) {
      return [el('p', {}, el('b', {}, 'Notifikasi masih dimatikan di HP ini.'), ' Izinkan dulu supaya pengingatnya muncul.'),
        el('button', { onclick: () => window.Android.setelanNotifikasi() }, 'Buka setelan notifikasi')];
    }
    if (ambil().ingatAngelus.length && !window.Android.bolehTepat()) {
      return [el('p', {}, 'Pengingat bisa terlambat sampai satu jam.'),
        el('button', { onclick: () => window.Android.izinTepat() }, 'Izinkan tepat waktu')];
    }
    return [];
  };
  const gambarIzin = () => izin.replaceChildren(...isiIzin());
  const berubah = () => { if (nyala() && !window.Android.bolehNotifikasi()) window.Android.mintaIzin(); gambarIzin(); };
  addEventListener('izin', gambarIzin);
  document.addEventListener('visibilitychange', gambarIzin);
  gambarIzin();
  const saklar = [[true, 'Nyala'], [false, 'Mati']];
  const waktu = WAKTU_ANGELUS.map((jam, i) => {
    const gambar = () => t.setAttribute('aria-pressed', String(ambil().ingatAngelus.includes(jam)));
    const t = el('button', { onclick: () => {
      const { ingatAngelus } = ambil();
      ubah({ ingatAngelus: ingatAngelus.includes(jam) ? ingatAngelus.filter((x) => x !== jam) : [...ingatAngelus, jam] });
      gambar();
      berubah();
    } }, ['Pagi 06.00', 'Siang 12.00', 'Petang 18.00'][i]);
    gambar();
    return t;
  });
  return {
    kartu: bagian('Pengingat',
      el('h3', {}, 'Malaikat Tuhan'),
      el('p', {}, 'Ketuk waktu yang ingin diingatkan.'),
      el('div', { class: 'pilihan' }, waktu),
      izin,
      el('p', { class: 'redup' }, 'Di Masa Paskah, doanya otomatis menjadi Ratu Surga. Pengingat berhenti bila aplikasi tidak dibuka selama 60 hari.'),
      el('h3', { class: 'sekat' }, 'Novena dan doa lain'),
      el('p', { class: 'redup' }, 'Satu notifikasi sehari, hanya kalau ada yang perlu diingatkan.'),
      el('h4', {}, 'Doa yang sedang berjalan'), pilih('ingatBerjalan', saklar, berubah),
      el('h4', {}, 'Novena di kalender'), pilih('ingatKalender', saklar, berubah),
      el('label', { class: 'jam' }, 'Jam pengingat', el('input', {
        type: 'time', required: true, value: ambil().ingatJam, onchange: (e) => { if (e.target.value) ubah({ ingatJam: e.target.value }); else e.target.value = ambil().ingatJam; },
      })),
      el('p', { class: 'redup' }, 'Bisa terlambat beberapa menit. Doa yang berjalan berhenti diingatkan bila aplikasi tidak dibuka selama 14 hari.')),
    bersihkan: () => { removeEventListener('izin', gambarIzin); document.removeEventListener('visibilitychange', gambarIzin); },
  };
}

function layarPengaturan(wadah) {
  const pilih = (kunci, opsi, saat) => {
    const tombol = opsi.map(([nilai, nama]) => el('button', { onclick: () => { ubah({ [kunci]: nilai }); saat?.(); gambar(); } }, nama));
    const gambar = () => tombol.forEach((t, i) => t.setAttribute('aria-pressed', String(opsi[i][0] === ambil()[kunci])));
    gambar();
    return el('div', { class: 'pilihan' }, tombol);
  };
  const bagian = (judul, ...anak) => el('section', { class: 'kartu' }, el('h2', {}, judul), ...anak);
  const pengingat = window.Android?.pengingat && bagianPengingat(bagian, pilih);
  wadah.append(kepala('Pengaturan', history.state?.dari ?? '#/'), el('div', { class: 'gulir' },
    bagian('Ukuran huruf', el('div', { class: 'doa' }, el('p', {}, 'Tuhan sertamu.')), pengaturHuruf()),
    pengingat?.kartu,
    bagian('Warna layar', pilih('tema', [['otomatis', 'Ikuti HP'], ['terang', 'Terang'], ['gelap', 'Gelap']], terapkanTema)),
    bagian('Petunjuk saat rosario', pilih('petunjuk', [[true, 'Tampilkan'], [false, 'Sembunyikan']])),
    IPHONE && bagian('Pengingat', el('p', {}, 'Pengingat doa belum tersedia di iPhone. Kamu bisa memakai alarm di aplikasi Jam.')),
    !TERPASANG && (IPHONE ? bagian('Pasang di iPhone', caraPasangIphone())
      : bagian('Pasang di HP', el('p', {}, 'Di Chrome, buka menu titik tiga, lalu pilih “Tambahkan ke layar utama”.'))),
    bagian('Tentang',
      el('p', {}, TUJUAN),
      el('p', {}, 'Doa dasar dan doa harian mengikuti teks di situs paroki dan keuskupan. Teks lain yang belum diperiksa pastor atau katekis diberi tanda. Sumber tertulis di bawah setiap doa, dan hak cipta tetap pada pemiliknya.'),
      el('p', {}, 'Pembagian peristiwa rosario mengikuti surat apostolik Rosarium Virginis Mariae.'),
      el('p', {}, 'Semua pengaturan, catatan, dan ujud hanya tersimpan di HP ini.'),
      el('p', { class: 'redup' }, `Versi ${VERSI_APLIKASI}`)),
  ));
  return pengingat?.bersihkan;
}

const hpGelap = matchMedia('(prefers-color-scheme: dark)');
function terapkanTema() {
  const { tema } = ambil();
  document.documentElement.dataset.tema = tema;
  window.Android?.tema(tema === 'gelap' || (tema === 'otomatis' && hpGelap.matches));
}

// [pola, layar, menu aktif]; menu null berarti sedang berdoa, navigasi bawah disembunyikan.
const RUTE = [
  [/^#\/$/, layarBeranda, '#/'],
  [/^#\/doa$/, layarDaftarDoa, '#/doa'],
  [/^#\/doa\/([\w-]+)$/, layarDoa, null],
  [/^#\/doa\/bapa-kami-77\/hitung$/, layarTujuhPuluhTujuh, null],
  [/^#\/doa\/koronka\/mulai$/, layarKoronka, null],
  [/^#\/doa\/jalan-salib\/mulai$/, layarJalanSalib, null],
  [/^#\/rosario$/, layarPilihRosario, '#/rosario'],
  [/^#\/rosario\/kenali$/, layarKenaliRosario, '#/rosario'],
  [/^#\/rosario\/([\w-]+)$/, layarRosario, null],
  [/^#\/novena$/, layarDaftarNovena, '#/novena'],
  [/^#\/novena\/([\w-]+)$/, layarNovena, '#/novena'],
  [/^#\/novena\/([\w-]+)\/baca$/, layarBacaNovena, null],
  [/^#\/novena\/([\w-]+)\/koronka$/, layarKoronkaNovena, null],
  [/^#\/kalender$/, layarKalender, '#/kalender'],
  [/^#\/ujud$/, layarUjud, '#/ujud'],
  [/^#\/masa$/, layarMasa, '#/masa'],
  [/^#\/pengaturan$/, layarPengaturan, '#/pengaturan'],
  [/^#\/dukung$/, layarDukung(VERSI_APLIKASI), '#/dukung'],
];

let jadwalTerkirim;
function kirimPengingat(data) {
  const jadwal = JSON.stringify(jadwalPengingat(ambil(), data, new Date()));
  if (jadwal !== jadwalTerkirim) window.Android?.pengingat?.(jadwal);
  jadwalTerkirim = jadwal;
}

let bersihkan;
let saat;
const saatIni = () => `${tanggalLokal(new Date())} ${idDoaMenurutJam(new Date())} ${sapaan(new Date())}`;
function tampilkan(data, fokus) {
  bersihkan?.();
  saat = saatIni();
  bersihkan = undefined;
  for (const d of document.querySelectorAll('dialog')) d.close();
  layar.replaceChildren();
  const alamat = location.hash || '#/';
  const rute = RUTE.find(([pola]) => pola.test(alamat));
  if (!rute) return ganti('#/');
  const [pola, tampil, menu] = rute;
  navigasi.hidden = menu === null;
  for (const a of navigasi.children) {
    if (a.getAttribute('href') === menu) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  }
  bersihkan = tampil(layar, pola.exec(alamat)[1], data) || undefined;
  if (fokus) layar.querySelector('h1')?.focus();
}

async function muat() {
  const ambilJson = async (nama) => {
    const r = await fetch(`data/${nama}.json`);
    if (!r.ok) throw new Error(`${nama}: ${r.status}`);
    return r.json();
  };
  const [doa, rosario, novena, ayat, kontak] = await Promise.all(['doa', 'rosario', 'novena', 'ayat', 'kontak'].map(ambilJson));
  return { ...saringTersedia({ doa, rosario, novena }), ayat, kontak };
}

async function mulai() {
  layar.replaceChildren(el('p', { class: 'gulir' }, 'Memuat…'));
  let data;
  try { data = await muat(); } catch {
    layar.replaceChildren(el('div', { class: 'gulir' },
      el('p', {}, 'Isi belum bisa dimuat. Periksa internet, lalu coba lagi.'),
      el('button', { class: 'pokok', onclick: mulai }, 'Coba lagi')));
    return;
  }
  kirimPengingat(data);
  saatBerubah(() => kirimPengingat(data));
  let alamat = location.hash || '#/';
  addEventListener('hashchange', () => {
    if (!history.state) history.replaceState({ dari: alamat }, '');
    alamat = location.hash || '#/';
    tampilkan(data, true);
  });
  if (!history.state) history.replaceState({}, '');
  // Aplikasi yang dibuka lagi esok harinya digambar ulang, kecuali saat sedang berdoa.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) kirimPengingat(data);
    if (!document.hidden && !navigasi.hidden && saat !== saatIni()) tampilkan(data, false);
  });
  tampilkan(data, false);
}

terapkanTema();
terapkanUkuran(ambil().huruf);
mulai();
if (TERPASANG) navigator.storage?.persist?.().catch(() => { /* simpanan tetap jalan tanpa jaminan */ });
if (!window.Android) navigator.serviceWorker?.register('sw.js').catch(() => { /* tanpa simpanan luring, aplikasi tetap jalan */ });
