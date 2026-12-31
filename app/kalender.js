import { catatanDoa, hariBesar, hariKeNovena, jadwalNovena, rosarioHariIni, tanggalLokal } from './logic.js';
import { ambil } from './simpanan.js';
import { buka, el, kepala } from './ui.js';
import { lilinKecil, ikon, jendelaNovena, medali } from './kaca.js';
import { barisMasa, hariLiturgi } from './masa.js';

const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const keDate = (tanggal) => { const [t, b, h] = tanggal.split('-').map(Number); return new Date(t, b - 1, h); };
export const tulis = (tanggal, bentuk) => keDate(tanggal).toLocaleDateString('id-ID', bentuk);
const panjang = (tanggal) => tulis(tanggal, { weekday: 'long', day: 'numeric', month: 'long' });

// Hanya di APK, dan hanya selama pengingatnya belum dinyalakan.
export const tautanPengingat = (kunci) => window.Android?.pengingat && ![ambil()[kunci]].flat().some(Boolean)
  && el('a', { class: 'tombol', href: '#/pengaturan' }, 'Nyalakan pengingat');

export const tombolKalender = () => el('button', { onclick: () => buka('#/kalender') }, 'Kalender');

// Tanggal pilihan bertahan saat pengguna membuka novena lalu kembali, tetapi hanya di hari yang sama.
let pilihan = { hariIni: null, tanggal: null };

export function layarKalender(wadah, _, { rosario, novena }) {
  const hariIni = tanggalLokal(new Date());
  if (pilihan.hariIni !== hariIni) pilihan = { hariIni, tanggal: hariIni };
  const isi = el('div', { class: 'gulir' });

  const pilih = (tanggal) => { pilihan.tanggal = tanggal; gambar(); };
  const pindahBulan = (n) => {
    const [t, b] = pilihan.tanggal.split('-').map(Number);
    const awal = tanggalLokal(new Date(t, b - 1 + n, 1));
    pilih(awal.slice(0, 7) === hariIni.slice(0, 7) ? hariIni : awal);
  };
  const novenaPada = (tanggal) => novena.map((n) => ({ n, hari: hariKeNovena(n, tanggal) })).filter((x) => x.hari);
  const namaCatatan = (c) => {
    const [jenis, id] = c.split('/');
    if (jenis === 'rosario') return `Rosario, ${rosario.find((r) => r.id === id)?.nama ?? id}`;
    if (jenis === 'koronka') return 'Koronka Kerahiman Ilahi';
    if (jenis === 'jalan-salib') return 'Jalan Salib';
    return jenis === 'novena' ? novena.find((n) => n.id === id)?.judul ?? 'Novena' : 'Bapa Kami 77 kali';
  };

  function kotak(tanggal) {
    const ini = novenaPada(tanggal);
    const sudah = catatanDoa(ambil().catatan, tanggal).length > 0;
    const liturgi = hariLiturgi(tanggal);
    const label = [panjang(tanggal), tanggal === hariIni && 'hari ini', liturgi.besar && liturgi.nama, ...ini.map((x) => `${x.n.judul} hari ke-${x.hari}`), sudah && 'sudah berdoa'];
    return el('button', {
      class: [tanggal === hariIni && 'hari-ini', liturgi.besar && 'besar'].filter(Boolean).join(' '), 'data-tanggal': tanggal, 'aria-label': label.filter(Boolean).join(', '),
      'aria-pressed': String(tanggal === pilihan.tanggal), onclick: () => { pilih(tanggal); isi.querySelector('.bulan [aria-pressed=true]').focus(); },
    }, el('b', {}, String(Number(tanggal.slice(8)))), el('span', { class: 'tanda' }, sudah && lilinKecil()),
    ini.map((x) => el('i', { class: x.hari === 1 ? 'awal' : x.hari === 9 ? 'akhir' : null })));
  }

  function rincian() {
    const { tanggal } = pilihan;
    const set = rosarioHariIni(rosario, keDate(tanggal));
    const catatan = catatanDoa(ambil().catatan, tanggal);
    const barisRosario = set && [medali(set.id), el('span', {}, set.nama, el('small', {}, 'Rosario'))];
    return el('section', { class: 'kartu', 'aria-live': 'polite' }, el('h2', {}, panjang(tanggal)), barisMasa(tanggal),
      set && (tanggal === hariIni ? el('a', { class: 'baris', href: `#/rosario/${set.id}` }, barisRosario) : el('div', { class: 'baris diam' }, barisRosario)),
      novenaPada(tanggal).map(({ n, hari }) => el('a', { class: 'baris', href: `#/novena/${n.id}` }, jendelaNovena(n.id),
        el('span', {}, n.judul, el('small', {}, `Hari ke-${hari} dari 9`)))),
      catatan.length
        ? el('div', { class: 'catatan' }, el('p', {}, lilinKecil(), el('b', {}, 'Sudah didoakan')), catatan.map((c) => el('p', {}, namaCatatan(c))))
        : tanggal <= hariIni && el('p', { class: 'redup' }, 'Belum ada catatan doa di tanggal ini.'));
  }

  function gambar() {
    const [t, b] = pilihan.tanggal.split('-').map(Number);
    const bulan = pilihan.tanggal.slice(0, 7);
    const jumlah = new Date(t, b, 0).getDate();
    const kotakHari = Array.from({ length: jumlah }, (_, i) => kotak(`${bulan}-${String(i + 1).padStart(2, '0')}`));
    kotakHari[0].style.gridColumnStart = new Date(t, b - 1, 1).getDay() + 1;
    const jadwal = novena.map((n) => ({ n, ...jadwalNovena(n, t) }))
      .filter((x) => x.mulai && x.mulai.slice(0, 7) <= bulan && x.selesai.slice(0, 7) >= bulan)
      .sort((x, y) => (x.mulai < y.mulai ? -1 : 1));
    const besar = hariBesar(t).filter((h) => h.tanggal.slice(0, 7) === bulan);
    const tgl = (x) => tulis(x, { day: 'numeric', month: 'long' });
    isi.replaceChildren(
      el('div', { class: 'sejajar judul-bulan' },
        el('button', { class: 'bulat', 'aria-label': 'Bulan sebelumnya', onclick: () => { pindahBulan(-1); isi.querySelector('.bulat').focus(); } }, ikon('kiri')),
        el('h2', { 'aria-live': 'polite' }, tulis(pilihan.tanggal, { month: 'long', year: 'numeric' })),
        el('button', { class: 'bulat', 'aria-label': 'Bulan berikutnya', onclick: () => { pindahBulan(1); isi.querySelectorAll('.bulat')[1].focus(); } }, ikon('kanan'))),
      el('div', { class: 'bulan' },
        HARI.map((nama, h) => {
          const set = rosario.find((r) => r.hari.includes(h));
          return el('div', { class: 'nama-hari', 'aria-hidden': 'true' }, nama, set && medali(set.id));
        }), kotakHari),
      el('p', { class: 'arti redup' }, el('span', {}, lilinKecil(), 'Sudah berdoa'), el('span', {}, el('i', { class: 'awal akhir' }), 'Hari novena'), el('span', {}, el('i', { class: 'ketupat' }), 'Hari besar'), el('span', {}, 'Medali: peristiwa rosario')),
      rincian(),
      el('section', {}, el('h2', {}, 'Hari besar bulan ini'), besar.length
        ? besar.map((h) => el('div', { class: 'baris diam' }, hariLiturgi(h.tanggal).gambar(), el('span', {}, h.nama, el('small', {}, tulis(h.tanggal, { weekday: 'long', day: 'numeric', month: 'long' })))))
        : el('p', { class: 'redup' }, 'Tidak ada hari besar utama di bulan ini.')),
      el('section', {}, el('h2', {}, 'Novena bulan ini'), jadwal.length
        ? jadwal.map((x) => el('a', { class: 'baris', href: `#/novena/${x.n.id}` }, jendelaNovena(x.n.id),
          el('span', {}, x.n.judul, el('small', {}, `${tgl(x.mulai)} sampai ${tgl(x.selesai)}`))))
        : el('p', { class: 'redup' }, 'Tidak ada novena terjadwal. Novena boleh didoakan kapan saja.')),
      ...[tautanPengingat('ingatKalender')].filter(Boolean));
  }
  wadah.append(kepala('Kalender doa', history.state?.dari ?? '#/', el('button', { onclick: () => pilih(hariIni) }, 'Hari ini')), isi);
  gambar();
}
