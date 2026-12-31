import { langkahKoronka, statusNovena, tandaiSelesai, tanggalLokal } from './logic.js';
import { ambil, catat, ubah } from './simpanan.js';
import { buka, el, ganti, kembali, kepala, tandaDraf, tanya } from './ui.js';
import { tampilPembaca } from './pembaca.js';
import { jendelaNovena, lilin, segmen } from './kaca.js';
import { tampilLangkah } from './langkah.js';
import { tautanPengingat, tombolKalender } from './kalender.js';

const hariIni = () => tanggalLokal(new Date());
export const kemajuanNovena = (id) => ambil().novena[id];
export const statusSekarang = (id) => kemajuanNovena(id) && statusNovena(kemajuanNovena(id), hariIni());
const simpan = (id, k) => {
  const novena = { ...ambil().novena };
  if (k) novena[id] = k; else delete novena[id];
  ubah({ novena });
};
const mulai = (id) => simpan(id, { mulai: hariIni(), selesai: 0, terakhir: null });

const KETERANGAN = {
  siap: (s) => `Hari ke-${s.hari} dari 9`,
  terlewat: (s) => `Hari ke-${s.hari} dari 9`,
  'selesai-hari-ini': (s) => `Hari ke-${s.hari - 1} sudah didoakan`,
  tamat: () => 'Selesai',
};
export const keteranganNovena = (id) => { const s = statusSekarang(id); return s && KETERANGAN[s.keadaan](s); };

export function layarDaftarNovena(wadah, _, { novena }) {
  wadah.append(kepala('Novena', null, tombolKalender()), el('div', { class: 'gulir' },
    el('p', {}, 'Novena adalah doa selama sembilan hari berturut-turut dengan ujud tertentu.'),
    novena.length
      ? el('div', {}, novena.map((n) => el('a', { class: 'baris', href: `#/novena/${n.id}` },
        jendelaNovena(n.id), el('span', {}, n.judul, el('small', {}, keteranganNovena(n.id) ?? n.waktu), kemajuanNovena(n.id) && segmen(9, kemajuanNovena(n.id).selesai)))))
      : el('p', { class: 'redup' }, 'Teks novena sedang disiapkan.')));
}

export function layarNovena(wadah, id, { novena }) {
  const n = novena.find((x) => x.id === id);
  if (!n) return ganti('#/novena');
  const isi = el('div', { class: 'gulir' });
  wadah.append(kepala(n.judul, '#/novena'), isi);

  async function ulang() {
    if (await tanya('Mulai dari awal?', 'Hitungan kembali ke hari ke-1.', 'Ya, mulai dari awal')) { mulai(id); gambarUlang(); }
  }
  async function hentikan() {
    if (await tanya('Hentikan novena?', 'Kemajuan novena ini akan dihapus.', 'Ya, hentikan')) { simpan(id, null); gambarUlang(); }
  }
  const pokok = (teks, aksi) => el('button', { class: 'pokok', onclick: aksi }, teks);
  const baca = () => buka(`#/novena/${id}/baca`);

  function aksi(s) {
    if (!s) return [pokok('Mulai novena', () => { mulai(id); gambarUlang(); })];
    const berhenti = el('button', { onclick: hentikan }, 'Hentikan novena');
    if (s.keadaan === 'tamat') return [el('p', {}, el('b', {}, 'Novena selesai. Amin.')), pokok('Mulai lagi', () => { mulai(id); gambarUlang(); })];
    if (s.keadaan === 'selesai-hari-ini') return [el('p', {}, el('b', {}, `Sampai besok untuk hari ke-${s.hari}.`)), el('button', { onclick: baca }, 'Baca lagi doa hari ini'), berhenti];
    if (s.keadaan === 'terlewat') {
      return [el('p', {}, el('b', {}, `${s.terlewat === 1 ? 'Kemarin terlewat' : `${s.terlewat} hari terlewat`}. Tidak apa-apa.`)),
        pokok(`Lanjutkan hari ke-${s.hari}`, baca), el('button', { onclick: ulang }, 'Mulai dari awal'), berhenti];
    }
    return [pokok(`Doakan hari ke-${s.hari}`, baca), berhenti];
  }
  function gambar() {
    const s = statusSekarang(id);
    const selesai = kemajuanNovena(id)?.selesai ?? 0;
    const kini = s && ['siap', 'terlewat'].includes(s.keadaan) ? s.hari : 0;
    isi.replaceChildren(
      el('div', { class: 'sejajar pengantar' }, jendelaNovena(id), el('p', {}, n.tentang)),
      el('section', { class: 'kartu' },
        el('ol', { class: 'sembilan', 'aria-hidden': 'true' }, Array.from({ length: 9 }, (_, i) => {
          const h = i + 1;
          const kelas = h <= selesai ? 'lewat' : h === kini ? 'kini' : '';
          return el('li', { class: kelas }, lilin(kelas), String(h));
        })),
        el('p', {}, s ? `${selesai} dari 9 hari selesai.` : 'Satu lilin menyala untuk setiap hari yang kamu doakan.', kini > 0 && ` Berikutnya hari ke-${kini}.`)),
      ...aksi(s),
      ...[s && s.keadaan !== 'tamat' && tautanPengingat('ingatBerjalan')].filter(Boolean),
      el('section', { class: 'kartu' }, el('h2', {}, 'Cara mendoakan'), el('p', {}, n.cara), el('p', { class: 'redup' }, `Waktu: ${n.waktu}`)),
      ...[tandaDraf(n.diperiksa)].filter(Boolean));
  }
  function gambarUlang() { gambar(); isi.querySelector('.pokok').focus(); }
  gambar();
}

// Hari novena dihitung menurut tanggal saat doa dibuka, walau selesainya lewat tengah malam.
let dibuka = null;
const selesaikan = (id) => {
  const tanggal = dibuka?.id === id ? dibuka.tanggal : hariIni();
  simpan(id, tandaiSelesai(kemajuanNovena(id), tanggal));
  catat(tanggal, `novena/${id}`);
};

export function layarBacaNovena(wadah, id, { novena, doa }) {
  const n = novena.find((x) => x.id === id);
  const s = n && statusSekarang(id);
  if (!s) return ganti(n ? `#/novena/${id}` : '#/novena');
  dibuka = { id, tanggal: hariIni() };
  const sudah = s.keadaan === 'selesai-hari-ini';
  const nomor = sudah ? s.hari - 1 : s.hari;
  const hari = n.hari[n.hari.length === 1 ? 0 : nomor - 1];
  const umum = hari.teks.map((b) => (typeof b === 'string' ? b : doa.find((d) => d.id === b.doa)));
  let tombolAkhir;
  if (n.koronka) tombolAkhir = { teks: 'Lanjut ke Koronka', aksi: () => buka(`#/novena/${id}/koronka`) };
  else if (!sudah && s.keadaan !== 'tamat') tombolAkhir = { teks: 'Selesai hari ini', aksi: () => { selesaikan(id); kembali(`#/novena/${id}`); } };
  return tampilPembaca(wadah, {
    judul: `${n.judul}, hari ke-${nomor}`, lambang: jendelaNovena(id), kembaliKe: `#/novena/${id}`, ujud: hari.ujud,
    bait: umum, sumber: n.sumber, diperiksa: n.diperiksa && umum.every((b) => typeof b === 'string' || b.diperiksa), tombolAkhir,
  });
}

export function layarKoronkaNovena(wadah, id, { novena, doa }) {
  const n = novena.find((x) => x.id === id && x.koronka);
  if (!n || !kemajuanNovena(id)) return ganti(n ? `#/novena/${id}` : '#/novena');
  return tampilLangkah(wadah, {
    judul: 'Koronka Kerahiman Ilahi', namaBagian: 'Puluhan', langkah: langkahKoronka(), doa, diperiksa: n.diperiksa,
    kembaliKe: `#/novena/${id}/baca`, teksSelesai: 'Koronka selesai. Amin.', saatSelesai: () => selesaikan(id),
  });
}
