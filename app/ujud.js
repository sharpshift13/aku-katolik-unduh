import { tanggalLokal } from './logic.js';
import { ambil, ubah } from './simpanan.js';
import { el, kepala, tanya } from './ui.js';
import { tulis } from './kalender.js';

const aktif = () => ambil().ujud.filter((u) => !u.terjawab);

// Ditampilkan di layar doa. Tidak ada apa-apa bila tidak ada ujud.
export const kotakUjud = (terbuka) => aktif().length > 0 && el('details', { class: 'ujud', open: terbuka },
  el('summary', {}, `Ujudku (${aktif().length})`), el('ul', {}, aktif().map((u) => el('li', {}, u.teks))));

export function layarUjud(wadah) {
  const daftar = el('div', { class: 'daftar-ujud' });
  const tulisan = el('textarea', { id: 'ujud-baru', rows: 2, maxlength: 200, placeholder: 'Misalnya: kesembuhan Ibu' });
  const lengkap = (t) => tulis(t, { day: 'numeric', month: 'long', year: 'numeric' });
  const ganti = (lama, baru) => {
    ubah({ ujud: ambil().ujud.flatMap((u) => (u !== lama ? [u] : baru ? [baru] : [])) });
    gambar();
    daftar.querySelector('h2').focus();
  };
  const tambah = () => {
    const teks = tulisan.value.trim();
    if (!teks) return tulisan.focus();
    ubah({ ujud: [{ teks, sejak: tanggalLokal(new Date()), terjawab: null }, ...ambil().ujud] });
    tulisan.value = '';
    gambar();
    daftar.querySelector('h2').focus();
  };
  const hapus = async (u) => { if (await tanya('Hapus ujud ini?', u.teks, 'Ya, hapus')) ganti(u); };
  const kartu = (u) => el('li', { class: u.terjawab ? 'kartu terjawab' : 'kartu' }, el('p', { class: 'isi-ujud' }, u.teks),
    el('p', { class: 'redup' }, u.terjawab ? `Terjawab ${lengkap(u.terjawab)}` : `Sejak ${lengkap(u.sejak)}`),
    el('div', { class: 'pilihan' },
      el('button', { onclick: () => ganti(u, { ...u, terjawab: u.terjawab ? null : tanggalLokal(new Date()) }) }, u.terjawab ? 'Doakan lagi' : 'Sudah terjawab'),
      el('button', { onclick: () => hapus(u) }, 'Hapus')));
  function gambar() {
    const terjawab = ambil().ujud.filter((u) => u.terjawab);
    daftar.replaceChildren(
      el('h2', { tabindex: -1 }, 'Sedang didoakan'),
      aktif().length ? el('ul', {}, aktif().map(kartu)) : el('p', { class: 'redup' }, 'Belum ada ujud. Tulis satu di atas, lalu bawa dalam doamu.'),
      ...(terjawab.length ? [el('h2', {}, 'Sudah terjawab'), el('ul', {}, terjawab.map(kartu))] : []));
  }
  wadah.append(kepala('Ujud doa', history.state?.dari ?? '#/'), el('div', { class: 'gulir' },
    el('p', {}, 'Tulis siapa atau apa yang ingin kamu doakan. Ujudmu muncul lagi saat kamu berdoa.'),
    el('section', { class: 'kartu' }, el('label', { for: 'ujud-baru' }, el('b', {}, 'Ujud baru')), tulisan,
      el('button', { class: 'pokok', onclick: tambah }, 'Tambah ujud')),
    daftar,
    el('p', { class: 'redup' }, 'Hanya tersimpan di HP ini. Kalau aplikasinya dihapus, daftarnya ikut hilang.')));
  gambar();
}
