import { el, kepala } from './ui.js';

export const TUJUAN = 'Aplikasi ini bukan aplikasi resmi Gereja. Aku membuatnya untuk belajar berdoa, dan untuk siapa pun yang juga mau belajar. Kalau ada doa yang keliru, tolong beri tahu. Koreksimu sangat membantu.';

const JENIS = { Masukan: 'Tulis masukanmu', 'Permintaan doa': 'Doa atau fitur apa yang kamu inginkan?', 'Teks keliru': 'Doa yang mana, dan apa yang keliru?' };

function bagianMasukan(email, versi) {
  // Android bisa menutup aplikasi saat email terbuka; riwayat halaman ikut dipulihkan, jadi pesan disimpan di sana.
  const simpan = () => history.replaceState({ ...history.state, pesan: isi.value, jenis }, '');
  let jenis = history.state?.jenis ?? 'Masukan';
  const isi = el('textarea', { rows: 5, maxlength: 1500, 'aria-label': 'Pesan', oninput: () => simpan() });
  isi.value = history.state?.pesan ?? '';
  const kabar = el('p', { role: 'status' });
  const pilihan = Object.keys(JENIS).map((j) => el('button', { onclick: () => { jenis = j; gambar(); simpan(); } }, j));
  const gambar = () => {
    pilihan.forEach((t) => t.setAttribute('aria-pressed', String(t.textContent === jenis)));
    isi.placeholder = JENIS[jenis];
  };
  const kirim = () => {
    if (!isi.value.trim()) { kabar.textContent = 'Tulis pesanmu dulu.'; isi.focus(); return; }
    kabar.textContent = 'Aplikasi email akan terbuka. Tekan kirim di sana.';
    location.href = `mailto:${email}?subject=${encodeURIComponent(`Aku Katolik: ${jenis}`)}&body=${encodeURIComponent(`${isi.value.trim()}\n\nVersi ${versi}`)}`;
  };
  gambar();
  return el('section', { class: 'kartu' }, el('h2', {}, 'Masukan dan permintaan'),
    ...(email ? [el('p', {}, 'Ada doa yang kurang, teks yang keliru, atau ide baru? Tulis di sini.'),
      el('div', { class: 'pilihan' }, pilihan), isi,
      el('button', { class: 'pokok', onclick: kirim }, 'Kirim lewat email'), kabar,
      el('p', { class: 'redup' }, 'Pesan dikirim dari emailmu sendiri, jadi alamat emailmu akan terlihat oleh pembuat aplikasi.')]
      : [el('p', {}, 'Alamat untuk masukan segera tersedia.')]));
}

async function salin({ nama, nomor }, kabar) {
  try { await navigator.clipboard.writeText(nomor); kabar.textContent = `Nomor ${nama} tersalin.`; }
  catch { kabar.textContent = 'Belum bisa disalin. Tekan lama nomornya untuk menyalin.'; }
}

function bagianDonasi({ rekening, atasNama }) {
  const kabar = el('p', { role: 'status' });
  return el('section', { class: 'kartu' }, el('h2', {}, 'Donasi'),
    el('p', {}, 'Kalau aplikasi ini membantumu, kamu boleh ikut mendukung. Donasi sepenuhnya sukarela, dan semua doa tetap gratis.'),
    ...(rekening.length ? [...rekening.flatMap((r) => [el('p', {}, r.nama, el('b', { class: 'rekening' }, r.nomor)),
      el('button', { onclick: () => salin(r, kabar) }, `Salin nomor ${r.nama}`)]), kabar,
      atasNama && el('p', {}, 'Atas nama ', el('b', {}, atasNama)),
      el('p', { class: 'redup' }, 'Periksa lagi nama penerima sebelum mengirim.')]
      : [el('p', {}, 'Nomor rekening segera tersedia.')]));
}

function bagianWa(nomor) {
  const kabar = el('p', { role: 'status' });
  return el('section', { class: 'kartu' }, el('h2', {}, 'Butuh aplikasi?'),
    el('p', {}, 'Kalau kamu butuh aplikasi seperti ini atau yang lain, hubungi aku lewat WhatsApp.'),
    el('p', {}, 'WhatsApp', el('b', { class: 'rekening' }, nomor)),
    el('a', { class: 'tombol', href: `https://wa.me/62${nomor.slice(1)}` }, 'Buka WhatsApp'),
    el('button', { onclick: () => salin({ nama: 'WhatsApp', nomor }, kabar) }, 'Salin nomor WhatsApp'), kabar);
}

export const layarDukung = (versi) => (wadah, _, { kontak }) => {
  wadah.append(kepala('Masukan dan donasi'), el('div', { class: 'gulir' }, el('p', {}, TUJUAN), bagianMasukan(kontak.email, versi), bagianDonasi(kontak), kontak.wa && bagianWa(kontak.wa)));
};
