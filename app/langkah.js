import { langkahJalanSalib, langkahKoronka, langkahRosario, langkahTujuhPuluhTujuh, rosarioHariIni, tanggalLokal } from './logic.js';
import { ambil, catat, ubah } from './simpanan.js';
import { buka, el, ganti, kembali, kepala, tandaDraf } from './ui.js';
import { jagaLayar } from './pembaca.js';
import { tombolKalender } from './kalender.js';
import { gambarHitungan, gambarManik, mawarSelesai, medali, segmen } from './kaca.js';
import { kotakUjud } from './ujud.js';

const getar = (panjang) => (window.Android?.getar ? window.Android.getar(panjang) : navigator.vibrate?.(panjang ? 300 : 40));

export function tampilLangkah(wadah, { judul, namaBagian, jumlahBagian = 5, idMedali, langkah, doa, diperiksa, kembaliKe, mulaiDari = 0, simpan, teksSelesai, saatSelesai }) {
  let i = mulaiDari;
  const manik = el('div');
  const kemajuan = el('div', { class: 'kemajuan' });
  const isi = el('div', { class: 'gulir', tabindex: 0, 'aria-live': 'polite', 'aria-label': 'Langkah doa' });
  const petunjuk = el('button', { onclick: () => { ubah({ petunjuk: !ambil().petunjuk }); gambar(); } }, 'Petunjuk');
  const pindah = (d) => {
    if (i + d < 0) return kembali(kembaliKe);
    i += d;
    if (i >= langkah.length) return selesai();
    simpan?.(i);
    // Getaran yang lebih kuat menandai satu kelompok selesai, supaya bisa berdoa tanpa melihat layar.
    if (d > 0 && langkah[i - 1].ke) getar(langkah[i].bagian !== langkah[i - 1].bagian);
    gambar();
    isi.scrollTop = 0;
  };
  const lanjut = el('button', { class: 'pokok', onclick: () => pindah(1) });
  const bilah = el('div', { class: 'bilah' }, el('div', { class: 'dua' },
    el('button', { onclick: () => pindah(-1) }, 'Kembali'),
    lanjut));

  function gambar() {
    const l = langkah[i];
    const sebagian = langkah.map((x, n) => ({ ...x, n })).filter((x) => x.bagian === l.bagian);
    const berManik = sebagian.filter((x) => x.manik);
    const kecil = berManik.filter((x) => x.manik !== 'besar').length;
    const lewat = berManik.filter((x) => x.n < i).length;
    kemajuan.replaceChildren(segmen(jumlahBagian, l.bagian - 1, l.bagian - 1));
    manik.replaceChildren(berManik.length ? gambarManik(kecil, l.manik || !lewat ? (l.manik ? lewat : -1) : berManik.length) : '');
    const peristiwa = sebagian.find((x) => x.peristiwa)?.peristiwa;
    const d = l.doaId && doa.find((x) => x.id === l.doaId);
    const posisi = l.bagian === 0 ? 'Pembuka' : l.bagian > jumlahBagian ? 'Penutup' : `${namaBagian} ${l.bagian} dari ${jumlahBagian}`;
    petunjuk.setAttribute('aria-pressed', ambil().petunjuk);
    lanjut.classList.toggle('hitung', Boolean(l.ke));
    lanjut.replaceChildren(...(l.ke ? [el('b', {}, String(l.ke)), el('span', {}, ' dari 77 '), el('span', {}, 'Tekan jika selesai')] : ['Lanjut']));
    isi.replaceChildren(
      el('div', { class: 'sejajar' }, idMedali && medali(idMedali),
        el('p', { class: 'redup' }, posisi, d && peristiwa && el('b', {}, peristiwa.judul))),
      el('h2', {}, d?.judul ?? l.judul ?? l.peristiwa.judul, l.ke && ` ke-${l.ke}`, typeof l.manik === 'number' && el('span', { class: 'redup' }, ` ke-${l.manik} dari ${kecil}`), l.ulang && el('span', { class: 'redup' }, ` ${l.ulang}`)),
      el('div', { class: 'doa' }, d
        ? [l.awalan && el('p', {}, `${l.awalan},`), ...d.teks.map((b) => el('p', {}, b))]
        : l.teks ? l.teks.map((b) => el('p', {}, b))
        : [el('p', {}, 'Hening sejenak.'), el('p', {}, l.peristiwa.renungan), el('p', { class: 'redup' }, l.peristiwa.rujukan)]),
      ...[l.ujud && kotakUjud(true), l.ke && gambarHitungan(l.ke), ambil().petunjuk && el('p', { class: 'cara' }, l.petunjuk), tandaDraf(d ? d.diperiksa : diperiksa)].filter(Boolean));
  }
  function selesai() {
    saatSelesai?.();
    manik.remove();
    kemajuan.remove();
    petunjuk.remove();
    isi.replaceChildren(el('div', { class: 'selesai' }, mawarSelesai(), el('h2', {}, teksSelesai), el('p', {}, 'Semoga damai Tuhan menyertaimu.')));
    bilah.replaceChildren(el('button', { class: 'pokok', onclick: () => kembali('#/') }, 'Ke Beranda'));
    isi.focus();
  }

  wadah.append(kepala(judul, kembaliKe, petunjuk), kemajuan, manik, isi, bilah);
  gambar();
  return jagaLayar();
}

// Posisi tersimpan hanya berlaku pada tanggal rosario itu dimulai.
export function posisiRosario() {
  const r = ambil().rosario;
  return r && r.tanggal === tanggalLokal(new Date()) ? r : null;
}

export function layarPilihRosario(wadah, _, { rosario }) {
  wadah.append(kepala('Rosario', null, tombolKalender()));
  const isi = el('div', { class: 'gulir' });
  wadah.append(isi);
  const kenali = el('a', { class: 'baris', href: '#/rosario/kenali' }, 'Baru belajar? Kenali rosario');
  if (!rosario.length) {
    isi.append(el('p', {}, 'Teks rosario sedang disiapkan.'), kenali);
    return;
  }
  const hariIni = rosarioHariIni(rosario, new Date());
  const posisi = posisiRosario();
  let dipilih = rosario.find((r) => r.id === posisi?.id) ?? hariIni;
  function gambar() {
    const lanjut = posisi?.id === dipilih.id;
    isi.replaceChildren(
      el('p', {}, 'Pilih peristiwa yang ingin direnungkan.'),
      el('div', { class: 'pilihan peristiwa' }, rosario.map((r) => el('button', {
        'aria-pressed': String(r === dipilih),
        onclick: () => { dipilih = r; gambar(); isi.querySelector('[aria-pressed=true]').focus(); },
      }, medali(r.id), el('span', {}, r.nama, r === hariIni && el('small', {}, 'Hari ini')), r === dipilih && el('span', { class: 'centang' }, '✓')))),
      el('button', { class: 'pokok', onclick: () => buka(`#/rosario/${dipilih.id}`) }, lanjut ? 'Lanjutkan' : 'Mulai'),
      ...(lanjut ? [el('button', { onclick: () => { ubah({ rosario: null }); buka(`#/rosario/${dipilih.id}`); } }, 'Mulai dari awal')] : []),
      el('section', { class: 'kartu' }, el('h2', {}, `Lima ${dipilih.nama.toLowerCase()}`),
        el('ol', { class: 'lima' }, dipilih.peristiwa.map((p) => el('li', {}, el('span', {}, p.judul, el('small', {}, p.rujukan)))))),
      kenali);
  }
  gambar();
}

export function layarRosario(wadah, id, { rosario, doa }) {
  const set = rosario.find((r) => r.id === id);
  if (!set) return ganti('#/rosario');
  const posisi = posisiRosario();
  const lanjut = posisi?.id === id;
  const tanggal = lanjut ? posisi.tanggal : tanggalLokal(new Date());
  return tampilLangkah(wadah, {
    judul: set.nama, namaBagian: 'Peristiwa', idMedali: set.id, langkah: langkahRosario(set), doa, diperiksa: set.diperiksa,
    kembaliKe: '#/rosario', mulaiDari: lanjut ? posisi.langkah : 0,
    simpan: (langkah) => ubah({ rosario: langkah ? { tanggal, id, langkah } : null }),
    teksSelesai: 'Rosario selesai. Amin.', saatSelesai: () => { ubah({ rosario: null }); catat(tanggal, `rosario/${id}`); },
  });
}

export function layarTujuhPuluhTujuh(wadah, _, { doa }) {
  const d = doa.find((x) => x.id === 'bapa-kami-77');
  return tampilLangkah(wadah, {
    judul: d.judul, namaBagian: 'Kelompok', jumlahBagian: 7, langkah: langkahTujuhPuluhTujuh(), doa, diperiksa: d.diperiksa,
    kembaliKe: '#/doa/bapa-kami-77', mulaiDari: ambil().tujuhPuluhTujuh,
    simpan: (langkah) => ubah({ tujuhPuluhTujuh: langkah }),
    teksSelesai: '77 Bapa Kami selesai. Amin.', saatSelesai: () => { ubah({ tujuhPuluhTujuh: 0 }); catat(tanggalLokal(new Date()), 'bapa-kami-77'); },
  });
}

export function layarKoronka(wadah, _, { doa }) {
  return tampilLangkah(wadah, {
    judul: 'Koronka', namaBagian: 'Puluhan', langkah: langkahKoronka(), doa, kembaliKe: '#/doa/koronka',
    teksSelesai: 'Koronka selesai. Amin.', saatSelesai: () => catat(tanggalLokal(new Date()), 'koronka'),
  });
}

export function layarJalanSalib(wadah, _, { doa }) {
  return tampilLangkah(wadah, {
    judul: 'Jalan Salib', namaBagian: 'Perhentian', jumlahBagian: 14, langkah: langkahJalanSalib(), doa, kembaliKe: '#/doa/jalan-salib',
    teksSelesai: 'Jalan Salib selesai. Amin.', saatSelesai: () => catat(tanggalLokal(new Date()), 'jalan-salib'),
  });
}

export function layarKenaliRosario(wadah) {
  const bagian = (judul, ...teks) => el('section', { class: 'kartu' }, el('h2', {}, judul), ...teks.map((t) => (typeof t === 'string' ? el('p', {}, t) : t)));
  wadah.append(kepala('Kenali rosario', '#/rosario'), el('div', { class: 'gulir' },
    bagian('Apa itu rosario?', 'Rosario adalah doa sambil merenungkan hidup Yesus bersama Bunda Maria. Mulut mengucapkan doa, hati memandang peristiwanya.'),
    bagian('Bagian rosario',
      'Salib: tempat memulai dengan Tanda Salib dan Aku Percaya.',
      'Manik besar: satu Bapa Kami.', 'Manik kecil: satu Salam Maria.',
      gambarManik(10, -1), 'Satu manik besar dan sepuluh manik kecil disebut satu peristiwa. Satu rosario berisi lima peristiwa.'),
    bagian('Cara memegang manik', 'Jepit satu manik dengan ibu jari dan telunjuk. Setelah satu doa selesai, geser ke manik berikutnya. Tidak punya rosario? Pakai jari tangan, atau ikuti gambar manik di aplikasi.'),
    bagian('Urutan doa',
      '1. Pembuka: Tanda Salib, Aku Percaya, Kemuliaan, Bapa Kami, tiga Salam Maria, Kemuliaan, dan Terpujilah.',
      '2. Lima peristiwa. Setiap peristiwa: hening sejenak, Bapa Kami, sepuluh Salam Maria, Kemuliaan, Terpujilah, dan Doa Fatima.',
      '3. Penutup: Salam ya Ratu dan Tanda Salib.'),
    bagian('Tidak perlu terburu-buru', 'Pikiran yang melayang itu wajar. Kembalilah pelan-pelan ke peristiwanya. Kalau harus berhenti, kamu bisa melanjutkannya di hari yang sama.'),
    tandaDraf(false),
    el('button', { class: 'pokok', onclick: () => kembali('#/rosario') }, 'Pilih rosario')));
}
