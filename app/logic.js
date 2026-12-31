const HARI_MS = 86400000;

export function tanggalLokal(date) {
  const dua = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${dua(date.getMonth() + 1)}-${dua(date.getDate())}`;
}

// Date.UTC supaya hari yang panjangnya bukan 24 jam (perubahan jam) tetap dihitung satu.
const keUtc = (tanggal) => {
  const [t, b, h] = tanggal.split('-').map(Number);
  return Date.UTC(t, b - 1, h);
};
export const selisihHari = (dari, sampai) => (keUtc(sampai) - keUtc(dari)) / HARI_MS;

const tambahHari = (tanggal, n) => new Date(keUtc(tanggal) + n * HARI_MS).toISOString().slice(0, 10);

// Minggu Paskah kalender Gregorian (algoritma Meeus/Jones/Butcher).
export function paskah(tahun) {
  const bagi = (x, y) => Math.floor(x / y);
  const a = tahun % 19, b = bagi(tahun, 100), c = tahun % 100;
  const h = (19 * a + b - bagi(b, 4) - bagi(b - bagi(b + 8, 25) + 1, 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * bagi(c, 4) - h - (c % 4)) % 7;
  const n = h + l - 7 * bagi(a + 11 * h + 22 * l, 451) + 114;
  return `${tahun}-${String(bagi(n, 31)).padStart(2, '0')}-${String((n % 31) + 1).padStart(2, '0')}`;
}

const hariKe = (tanggal) => new Date(keUtc(tanggal)).getUTCDay();
const adven = (tahun) => tambahHari(`${tahun}-12-25`, -21 - (hariKe(`${tahun}-12-25`) || 7));
// Di Indonesia Penampakan Tuhan dirayakan pada Minggu di antara 2 dan 8 Januari.
const penampakan = (tahun) => tambahHari(`${tahun}-01-02`, (7 - hariKe(`${tahun}-01-02`)) % 7);
const pembaptisan = (tahun) => tambahHari(penampakan(tahun), penampakan(tahun) >= `${tahun}-01-07` ? 1 : 7);

// Semua masa yang menyentuh satu tahun kalender, urut dan bersambung.
function masaSetahun(tahun) {
  const p = (n) => tambahHari(paskah(tahun), n);
  const mulai = [
    ['Masa Natal', 'putih', `${tahun - 1}-12-25`], ['Masa Biasa', 'hijau', tambahHari(pembaptisan(tahun), 1)], ['Masa Prapaskah', 'ungu', p(-46)],
    ['Trihari Suci', 'putih', p(-3)], ['Masa Paskah', 'putih', p(0)], ['Masa Biasa', 'hijau', p(50)], ['Masa Adven', 'ungu', adven(tahun)], ['Masa Natal', 'putih', `${tahun}-12-25`],
  ];
  return mulai.map(([nama, warna, m], i) => ({ nama, warna, mulai: m, selesai: mulai[i + 1] ? tambahHari(mulai[i + 1][2], -1) : pembaptisan(tahun + 1) }));
}
export function masaBerikutnya(tanggal) {
  const tahun = Number(tanggal.slice(0, 4));
  return [...masaSetahun(tahun), ...masaSetahun(tahun + 1).slice(1)].filter((m) => m.selesai >= tanggal).slice(0, 7);
}
export const masaLiturgi = (tanggal) => masaBerikutnya(tanggal)[0];

// Hanya hari besar yang tanggalnya pasti. Pesta lain bisa dipindahkan menurut aturan setempat.
export function hariBesar(tahun) {
  const p = (n) => tambahHari(paskah(tahun), n);
  return [
    [`${tahun}-01-01`, 'Santa Maria Bunda Allah', 'putih', 'mawar'], [penampakan(tahun), 'Penampakan Tuhan', 'putih', 'bintang'], [pembaptisan(tahun), 'Pembaptisan Tuhan', 'putih', 'merpati'],
    [p(-46), 'Rabu Abu', 'ungu', 'salib'], [p(-7), 'Minggu Palma', 'merah', 'mahkota'], [p(-3), 'Kamis Putih', 'putih', 'piala'], [p(-2), 'Jumat Agung', 'merah', 'duri'],
    [p(-1), 'Sabtu Suci', 'putih', 'api'], [p(0), 'Minggu Paskah', 'putih', 'bakung'], [p(39), 'Kenaikan Tuhan', 'putih', 'mahkota'], [p(49), 'Pentakosta', 'merah', 'merpati'],
    [p(56), 'Tritunggal Mahakudus', 'putih', 'tritunggal'], [p(63), 'Tubuh dan Darah Kristus', 'putih', 'piala'], [p(68), 'Hati Yesus yang Mahakudus', 'putih', 'hati'],
    [`${tahun}-11-01`, 'Semua Orang Kudus', 'putih', 'mahkota'], [`${tahun}-11-02`, 'Arwah Semua Orang Beriman', 'ungu', 'salib'], [tambahHari(adven(tahun), -7), 'Kristus Raja Semesta Alam', 'putih', 'mahkota'],
    [adven(tahun), 'Minggu Adven I', 'ungu', 'api'], [`${tahun}-12-25`, 'Hari Raya Natal', 'putih', 'bintang'],
  ].map(([tanggal, nama, warna, lambang]) => ({ tanggal, nama, warna, lambang }));
}

// kalender.mulai: tanggal tetap "BB-HH". kalender.paskah: hari pertama, dihitung dari Minggu Paskah.
export function jadwalNovena({ kalender }, tahun) {
  if (!kalender) return null;
  const mulai = kalender.mulai ? `${tahun}-${kalender.mulai}` : tambahHari(paskah(tahun), kalender.paskah);
  return { mulai, selesai: tambahHari(mulai, 8) };
}
export function hariKeNovena(novena, tanggal) {
  const jadwal = jadwalNovena(novena, Number(tanggal.slice(0, 4)));
  const hari = jadwal ? selisihHari(jadwal.mulai, tanggal) + 1 : 0;
  return hari >= 1 && hari <= 9 ? hari : 0;
}

export const catatanDoa = (catatan, tanggal) => catatan[tanggal] ?? [];
export const tambahCatatan = (catatan, tanggal, apa) => ({ ...catatan, [tanggal]: [...new Set([...catatanDoa(catatan, tanggal), apa])] });

export const rosarioHariIni = (rosario, date) => rosario.find((r) => r.hari.includes(date.getDay()));

// Pada Masa Paskah, dari Minggu Paskah sampai Pentakosta, Malaikat Tuhan diganti Ratu Surga.
export function doaAngelus(date) {
  const tanggal = tanggalLokal(date);
  const mulai = paskah(date.getFullYear());
  return tanggal >= mulai && tanggal <= tambahHari(mulai, 49) ? 'ratu-surga' : 'malaikat-tuhan';
}

export function idDoaMenurutJam(date) {
  const jam = date.getHours();
  if (jam >= 3 && jam < 11) return 'doa-pagi';
  if (jam >= 11 && jam < 18) return doaAngelus(date);
  return 'doa-malam';
}

export function sapaan(date) {
  const jam = date.getHours();
  if (jam < 3 || jam >= 18) return 'Selamat malam';
  if (jam < 11) return 'Selamat pagi';
  return jam < 15 ? 'Selamat siang' : 'Selamat sore';
}

export function pilihAyat(ayat, rujukanTerakhir, acak = Math.random) {
  const lain = ayat.filter((a) => a.rujukan !== rujukanTerakhir);
  const calon = lain.length ? lain : ayat;
  return calon[Math.floor(acak() * calon.length)];
}

export function cariDoa(doa, kata, kategori) {
  const k = kata.trim().toLowerCase();
  const cocok = doa.filter((d) => (!kategori || d.kategori === kategori)
    && (!k || `${d.judul}\n${d.teks.join('\n')}`.toLowerCase().includes(k)));
  return [...new Set(cocok.map((d) => (d.bagianDari ? doa.find((x) => x.id === d.bagianDari) : d)))];
}

const SEBUTAN = ['Salam Putri Allah Bapa', 'Salam Bunda Allah Putra', 'Salam Mempelai Allah Roh Kudus'];

export function langkahRosario(set) {
  const l = (bagian, manik, doaId, petunjuk, lain) => ({ bagian, manik, doaId, petunjuk, ...lain });
  return [
    l(0, null, 'tanda-salib', 'Pegang salib rosario, lalu buat Tanda Salib.', { ujud: true }),
    l(0, null, 'aku-percaya', 'Masih memegang salib, nyatakan imanmu.'),
    l(0, null, 'kemuliaan', 'Muliakan Allah Tritunggal sebelum melanjutkan.'),
    l(0, 'besar', 'bapa-kami', 'Pindah ke manik besar pertama.'),
    ...SEBUTAN.map((awalan, i) => l(0, i + 1, 'salam-maria',
      i ? 'Pindah ke manik kecil berikutnya.' : 'Pindah ke manik kecil. Ada tiga Salam Maria pembuka.', { awalan })),
    l(0, null, 'kemuliaan', 'Tiga Salam Maria selesai. Muliakan Allah Tritunggal.'),
    l(0, null, 'terpujilah', 'Setelah ini kita masuk ke peristiwa pertama.'),
    ...set.peristiwa.flatMap((peristiwa, p) => [
      { bagian: p + 1, manik: null, peristiwa, petunjuk: 'Bayangkan peristiwa ini sebelum mulai berdoa.' },
      l(p + 1, 'besar', 'bapa-kami', 'Pegang manik besar.'),
      ...Array.from({ length: 10 }, (_, i) => l(p + 1, i + 1, 'salam-maria',
        i ? 'Geser satu manik kecil sambil tetap merenungkan peristiwanya.' : 'Pindah ke manik kecil. Satu manik untuk satu Salam Maria.')),
      l(p + 1, null, 'kemuliaan', 'Sepuluh Salam Maria selesai. Muliakan Allah Tritunggal.'),
      l(p + 1, null, 'terpujilah', 'Seruan yang biasa didoakan umat di Indonesia.'),
      l(p + 1, null, 'doa-fatima', p < 4 ? 'Setelah ini lanjut ke peristiwa berikutnya.' : 'Setelah ini doa penutup.'),
    ]),
    l(6, null, 'salam-ya-ratu', 'Tutup rosario dengan menyapa Bunda Maria.'),
    l(6, null, 'tanda-salib', 'Akhiri dengan Tanda Salib.'),
  ];
}

export function langkahKoronka() {
  const l = (bagian, manik, doaId, petunjuk, lain) => ({ bagian, manik, doaId, petunjuk, ...lain });
  return [
    l(0, null, 'koronka-pembuka', 'Doa pukul 15.00, saat mengenang wafat Yesus. Di jam lain boleh dilewati.', { ujud: true }),
    l(0, null, 'bapa-kami', 'Koronka memakai manik rosario biasa.'),
    l(0, null, 'salam-maria', 'Satu Salam Maria.'),
    l(0, null, 'aku-percaya', 'Nyatakan imanmu.'),
    ...[1, 2, 3, 4, 5].flatMap((p) => [
      l(p, 'besar', 'koronka-besar', 'Pegang manik besar.'),
      ...Array.from({ length: 10 }, (_, i) => l(p, i + 1, 'koronka-kecil', i ? 'Geser satu manik kecil.' : 'Pindah ke manik kecil.')),
    ]),
    ...[1, 2, 3].map((n) => l(6, null, 'koronka-penutup', 'Didoakan tiga kali.', { ulang: `ke-${n} dari 3` })),
    l(6, null, 'koronka-akhir', 'Tutup Koronka dengan berserah kepada kerahiman Allah.'),
  ];
}

export function langkahJalanSalib() {
  const l = (bagian, doaId, petunjuk, lain) => ({ bagian, doaId, petunjuk, ...lain });
  return [
    l(0, 'tanda-salib', 'Pandanglah salib, lalu buat Tanda Salib.'),
    l(0, 'jalan-salib-pembuka', 'Setelah ini kita masuk ke perhentian pertama.', { ujud: true }),
    ...Array.from({ length: 14 }, (_, i) => [
      l(i + 1, `jalan-salib-${i + 1}`, i === 11 ? 'Berlutut dan hening sejenak sebelum doanya.' : 'Baca renungannya, hening sejenak, lalu doakan.'),
      l(i + 1, 'bapa-kami', 'Satu Bapa Kami.'),
      l(i + 1, 'salam-maria', 'Satu Salam Maria.'),
      l(i + 1, 'kemuliaan', i < 13 ? 'Setelah ini lanjut ke perhentian berikutnya.' : 'Setelah ini doa penutup.'),
    ]).flat(),
    l(15, 'jalan-salib-penutup', 'Tutup Jalan Salib dengan memohon belas kasih Allah.'),
    l(15, 'tanda-salib', 'Akhiri dengan Tanda Salib.'),
  ];
}

export const langkahTujuhPuluhTujuh = () => [
  { bagian: 0, doaId: 'tanda-salib', petunjuk: 'Mulai dengan Tanda Salib.' },
  { bagian: 0, judul: 'Tuhan, kasihanilah kami', petunjuk: 'Mohon belas kasihan Tuhan sebelum berdoa.',
    teks: ['Tuhan, kasihanilah kami.\nKristus, kasihanilah kami.\nTuhan, kasihanilah kami.', 'Kristus, dengarkanlah doa kami.\nKristus, kabulkanlah doa kami.'] },
  { bagian: 0, doaId: 'aku-percaya', petunjuk: 'Nyatakan imanmu.' },
  { bagian: 0, judul: 'Permohonanmu', ujud: true, petunjuk: 'Setelah ini kita mulai Bapa Kami yang pertama.',
    teks: ['Ya Bapa, kami menghadap kepada-Mu.\nKabulkanlah permohonan kami.', 'Sebutkan permohonanmu dengan kata-katamu sendiri, lalu serahkan kepada kehendak Allah.'] },
  ...Array.from({ length: 77 }, (_, i) => ({ bagian: Math.floor(i / 11) + 1, ke: i + 1, doaId: 'bapa-kami',
    petunjuk: i % 11 === 10 && i < 76 ? 'Satu kelompok selesai. Boleh berhenti sejenak sebelum lanjut.' : 'Doakan pelan-pelan, lalu tekan tombol angka.' })),
  { bagian: 8, doaId: 'kemuliaan', petunjuk: 'Bapa Kami ke-77 selesai. Muliakan Allah Tritunggal.' },
  { bagian: 8, doaId: 'tanda-salib', petunjuk: 'Akhiri dengan Tanda Salib.' },
];

export function statusNovena(kemajuan, hariIni) {
  const { mulai, selesai, terakhir } = kemajuan;
  if (selesai >= 9) return { keadaan: 'tamat', hari: 9, terlewat: 0 };
  const hari = selesai + 1;
  if (terakhir === hariIni) return { keadaan: 'selesai-hari-ini', hari, terlewat: 0 };
  const terlewat = terakhir ? selisihHari(terakhir, hariIni) - 1 : selisihHari(mulai, hariIni);
  return terlewat > 0 ? { keadaan: 'terlewat', hari, terlewat } : { keadaan: 'siap', hari, terlewat: 0 };
}

export function tandaiSelesai(kemajuan, tanggalDibuka) {
  if (kemajuan.terakhir === tanggalDibuka || kemajuan.selesai >= 9) return { ...kemajuan };
  return { ...kemajuan, selesai: kemajuan.selesai + 1, terakhir: tanggalDibuka };
}

export const WAKTU_ANGELUS = [6, 12, 18];

function jadwalAngelus(waktu, sekarang) {
  const hasil = [];
  for (let h = 0; h < 60; h++) {
    for (const jam of waktu) {
      const kapan = new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate() + h, jam);
      if (kapan <= sekarang) continue;
      const id = doaAngelus(kapan);
      hasil.push({
        kapan: kapan.getTime(), judul: id === 'ratu-surga' ? 'Ratu Surga' : 'Malaikat Tuhan',
        isi: `Sudah pukul ${String(jam).padStart(2, '0')}.00. Mari berhenti sejenak dan berdoa.`, tujuan: `#/doa/${id}`, jenis: 'angelus',
      });
    }
  }
  return hasil;
}

// Malaikat Tuhan pada waktu pilihannya, ditambah satu pengingat per hari untuk doa lain pada jam pilihan. Doa yang berjalan diingatkan sampai 14 hari sejak aplikasi terakhir dibuka,
// supaya tidak terus mengganggu orang yang sudah berhenti; novena di kalender sampai setahun lebih.
export function jadwalPengingat(simpanan, { novena, rosario }, sekarang) {
  const { ingatAngelus, ingatBerjalan, ingatKalender, ingatJam, novena: kemajuan, rosario: posisi, tujuhPuluhTujuh } = simpanan;
  const [jam, menit] = ingatJam.split(':').map(Number);
  const hasil = jadwalAngelus(ingatAngelus, sekarang);
  for (let h = 0; h < 400 && (ingatBerjalan || ingatKalender); h++) {
    const kapan = new Date(sekarang.getFullYear(), sekarang.getMonth(), sekarang.getDate() + h, jam, menit);
    if (kapan <= sekarang) continue;
    const tanggal = tanggalLokal(kapan);
    const baris = [];
    const tambah = (teks, tujuan) => baris.push({ teks, tujuan });
    if (ingatBerjalan && h < 14) {
      for (const n of novena) {
        const s = kemajuan[n.id] && statusNovena(kemajuan[n.id], tanggal);
        if (s && ['siap', 'terlewat'].includes(s.keadaan)) tambah(`${n.judul}, hari ke-${s.hari} dari 9`, `#/novena/${n.id}`);
      }
      const set = posisi?.tanggal === tanggal && rosario.find((r) => r.id === posisi.id);
      if (set) tambah(`Rosario ${set.nama} belum selesai`, `#/rosario/${set.id}`);
      if (tujuhPuluhTujuh) tambah('Bapa Kami 77 kali belum selesai', '#/doa/bapa-kami-77');
    }
    const berjalan = baris.length > 0;
    if (ingatKalender) {
      for (const n of novena) {
        if (kemajuan[n.id] && kemajuan[n.id].selesai < 9) continue;
        if (hariKeNovena(n, tanggal) === 1) tambah(`${n.judul} mulai hari ini`, `#/novena/${n.id}`);
        else if (hariKeNovena(n, tambahHari(tanggal, 1)) === 1) tambah(`${n.judul} mulai besok`, `#/novena/${n.id}`);
      }
    }
    if (baris.length) {
      hasil.push({
        kapan: kapan.getTime(), judul: berjalan ? 'Waktunya berdoa' : 'Kalender doa',
        isi: baris.map((b) => b.teks).join('\n'), tujuan: baris.length === 1 ? baris[0].tujuan : '#/',
      });
    }
  }
  return hasil.sort((a, b) => a.kapan - b.kapan);
}

export const SIMPANAN_AWAL = Object.freeze({
  huruf: 24, kecepatan: 2, tema: 'otomatis', petunjuk: true,
  favorit: [], ayatTerakhir: null, rosario: null, tujuhPuluhTujuh: 0, novena: {}, catatan: {}, ujud: [],
  ingatAngelus: [], ingatBerjalan: false, ingatKalender: false, ingatJam: '19:00',
});

const adalahObjek = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const adalahTanggal = (x) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
const bulatAntara = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const SAH = {
  huruf: (x) => bulatAntara(x, 18, 40),
  kecepatan: (x) => bulatAntara(x, 1, 5),
  tema: (x) => ['otomatis', 'terang', 'gelap'].includes(x),
  petunjuk: (x) => typeof x === 'boolean',
  favorit: (x) => Array.isArray(x) && x.every((i) => typeof i === 'string'),
  ayatTerakhir: (x) => typeof x === 'string',
  rosario: (x) => adalahObjek(x) && adalahTanggal(x.tanggal) && typeof x.id === 'string' && bulatAntara(x.langkah, 0, 85),
  tujuhPuluhTujuh: (x) => bulatAntara(x, 0, 82),
  novena: adalahObjek,
  catatan: adalahObjek,
  ujud: Array.isArray,
  ingatAngelus: (x) => Array.isArray(x) && x.every((j) => WAKTU_ANGELUS.includes(j)) && new Set(x).size === x.length,
  ingatBerjalan: (x) => typeof x === 'boolean',
  ingatKalender: (x) => typeof x === 'boolean',
  ingatJam: (x) => typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x),
};
const ujudSah = (u) => adalahObjek(u) && typeof u.teks === 'string' && u.teks !== '' && adalahTanggal(u.sejak) && (u.terjawab === null || adalahTanggal(u.terjawab));
const kemajuanSah = (k) => adalahObjek(k) && adalahTanggal(k.mulai) && bulatAntara(k.selesai, 0, 9)
  && (k.terakhir === null || adalahTanggal(k.terakhir));

export function bacaSimpanan(teksJson) {
  let mentah;
  try { mentah = JSON.parse(teksJson); } catch { mentah = null; }
  const hasil = { ...SIMPANAN_AWAL, favorit: [], novena: {}, catatan: {}, ujud: [], ingatAngelus: [] };
  if (!adalahObjek(mentah)) return hasil;
  for (const k of Object.keys(SAH)) if (SAH[k](mentah[k])) hasil[k] = mentah[k];
  hasil.novena = Object.fromEntries(Object.entries(hasil.novena).filter(([, k]) => kemajuanSah(k)));
  hasil.ujud = hasil.ujud.filter(ujudSah);
  hasil.catatan = Object.fromEntries(Object.entries(hasil.catatan)
    .filter(([t, c]) => adalahTanggal(t) && Array.isArray(c) && c.every((x) => typeof x === 'string')));
  return hasil;
}

const BARIS_PER_MENIT = [6, 10, 14, 20, 28];
export const pikselPerDetik = (kecepatan, tinggiBarisPx) => (BARIS_PER_MENIT[kecepatan - 1] * tinggiBarisPx) / 60;
export const ukuranAntarmuka = (huruf) => 17 + ((huruf - 18) * 7) / 22;

export function saringTersedia({ doa, rosario, novena }) {
  const ada = new Set(doa.map((d) => d.id));
  const lengkap = (langkah) => langkah.every((l) => !l.doaId || ada.has(l.doaId));
  const koronkaLengkap = lengkap(langkahKoronka());
  return {
    doa,
    rosario: rosario.length && lengkap(langkahRosario(rosario[0])) ? rosario : [],
    novena: novena.filter((n) => (!n.koronka || koronkaLengkap)
      && n.hari.every((h) => h.teks.every((b) => typeof b === 'string' || ada.has(b.doa)))),
  };
}

export const KATEGORI = {
  dasar: 'Doa dasar', harian: 'Harian', maria: 'Maria', keluarga: 'Keluarga', sakit: 'Orang sakit', arwah: 'Arwah',
};
