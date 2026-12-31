import { hariBesar, masaBerikutnya, masaLiturgi, tanggalLokal } from './logic.js';
import { el, kepala, tandaDraf } from './ui.js';
import { jendelaMasa } from './kaca.js';
import { tulis } from './kalender.js';

const MASA = {
  'Masa Adven': ['api', 'Sekitar empat minggu menantikan kelahiran Yesus, dengan hati yang berharap dan bertobat.'],
  'Masa Natal': ['bintang', 'Merayakan Yesus yang lahir dan dinyatakan kepada dunia. Berakhir pada pesta Pembaptisan Tuhan.'],
  'Masa Biasa': ['buku', 'Mengikuti hidup dan ajaran Yesus dari minggu ke minggu. Hijau melambangkan harapan yang terus bertumbuh.'],
  'Masa Prapaskah': ['duri', 'Masa tobat menuju Paskah: berdoa, berpuasa, dan berbagi. Dimulai pada Rabu Abu.'],
  'Trihari Suci': ['salib', 'Mengenangkan perjamuan terakhir, wafat, dan kebangkitan Yesus. Dimulai pada malam Kamis Putih. Pada Jumat Agung warnanya merah.'],
  'Masa Paskah': ['bakung', 'Lima puluh hari merayakan kebangkitan Yesus. Ditutup dengan Pentakosta, yang berwarna merah.'],
};

// Hari besar bila ada, selain itu masanya.
export function hariLiturgi(tanggal) {
  const masa = masaLiturgi(tanggal);
  const besar = hariBesar(Number(tanggal.slice(0, 4))).find((h) => h.tanggal === tanggal);
  const { nama, warna, lambang } = besar ?? { ...masa, lambang: MASA[masa.nama][0] };
  return { besar: Boolean(besar), nama, gambar: () => jendelaMasa(warna, lambang), keterangan: `${besar ? `${masa.nama}, warna` : 'Warna masa:'} ${warna}` };
}
export function barisMasa(tanggal) {
  const h = hariLiturgi(tanggal);
  return el('a', { class: 'baris', href: '#/masa' }, h.gambar(), el('span', {}, h.nama, el('small', {}, h.keterangan)));
}

export function layarMasa(wadah) {
  const tgl = (x, tahun) => tulis(x, { day: 'numeric', month: 'long', ...(tahun && { year: 'numeric' }) });
  wadah.append(kepala('Masa liturgi', history.state?.dari ?? '#/'), el('div', { class: 'gulir' },
    el('p', {}, 'Sepanjang tahun, Gereja berjalan bersama Yesus dari masa ke masa. Setiap masa punya warnanya sendiri.'),
    masaBerikutnya(tanggalLokal(new Date())).map((m, i) => el('section', { class: i ? 'kartu masa' : 'kartu masa kini' },
      el('div', { class: 'sejajar' }, jendelaMasa(m.warna, MASA[m.nama][0]),
        el('div', {}, i === 0 && el('p', { class: 'sekarang' }, 'Sekarang'), el('h2', {}, m.nama), el('p', { class: 'redup' }, `Warna: ${m.warna}`))),
      el('p', {}, el('b', {}, `${tgl(m.mulai, m.mulai.slice(0, 4) !== m.selesai.slice(0, 4))} sampai ${tgl(m.selesai, true)}`)), el('p', {}, MASA[m.nama][1]))),
    el('p', { class: 'redup' }, 'Tanggal dihitung oleh aplikasi menurut kebiasaan di Indonesia. Pesta para kudus belum ditampilkan, dan warnanya bisa berbeda dari warna masa. Ikuti jadwal parokimu.'),
    tandaDraf(false)));
}
