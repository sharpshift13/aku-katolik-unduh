// Gambar aplikasi: kaca patri, manik, lilin, dan ikon. Semua SVG dibuat dari angka dan warna di berkas ini saja.
const gambar = (svg) => {
  const t = document.createElement('template');
  t.innerHTML = svg;
  return t.content.firstElementChild;
};
const f = (n) => n.toFixed(1);
const titik = (r, a) => `${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`;
const PUTAR = 2 * Math.PI;

const kaca = (warna, tebal) => `fill="${warna}" stroke="var(--timah)" stroke-width="${f(tebal)}"`;
const KILAU = 'fill="#fff" opacity=".2"';

// Bidang di antara dua lingkaran, dari sudut a0 sampai a1.
const bidang = (r0, r1, a0, a1) => `M${titik(r0, a0)}L${titik(r1, a0)}A${f(r1)} ${f(r1)} 0 0 1 ${titik(r1, a1)}L${titik(r0, a1)}A${f(r0)} ${f(r0)} 0 0 0 ${titik(r0, a0)}z`;

// Kelopak dari jari-jari r0 ke r1; separuhnya diberi kilau supaya tampak dua keping kaca.
function kelopak(r0, r1, a, lebar, warna, tebal) {
  const [dalam, luar, m] = [titik(r0, a), titik(r1, a), r0 + (r1 - r0) * 0.6];
  return `<path d="M${dalam}Q${titik(m, a - lebar)} ${luar}Q${titik(m, a + lebar)} ${dalam}z" ${kaca(warna, tebal)}/>`
    + `<path d="M${dalam}Q${titik(m, a - lebar)} ${luar}z" ${KILAU}/><path d="M${dalam}L${luar}" stroke="var(--timah)" stroke-width="${f(tebal / 2)}"/>`;
}

// Jendela mawar lengkap berjari-jari r. w: empat warna kaca.
function mawar(w, r, tebal) {
  const k = r / 250;
  let o = `<circle r="${r}" fill="var(--timah)"/>`;
  for (let i = 0; i < 16; i++) {
    const a = (PUTAR * i) / 16;
    const s = PUTAR / 32;
    o += `<path d="${bidang(166 * k, 246 * k, a - s, a + s)}" ${kaca(w[i % 2], tebal)}/><path d="${bidang(166 * k, 246 * k, a - s, a)}" ${KILAU}/>`;
    const [x, y] = titik(209 * k, a).split(' ').map(Number);
    o += `<circle cx="${x}" cy="${y}" r="${f(27 * k)}" ${kaca(w[2 + (i % 2)], tebal)}/>`;
    for (let j = 0; j < 4; j++) {
      const b = a + (PUTAR * (j + 0.5)) / 4;
      o += `<circle cx="${f(x + 12 * k * Math.cos(b))}" cy="${f(y + 12 * k * Math.sin(b))}" r="${f(8 * k)}" fill="#fff" opacity=".42"/>`;
    }
  }
  for (let i = 0; i < 48; i++) o += `<path d="${bidang(150 * k, 164 * k, (PUTAR * i) / 48, (PUTAR * (i + 1)) / 48)}" ${kaca(i % 2 ? '#f6e3b0' : w[2], tebal * 0.6)}/>`;
  o += `<circle r="${f(149 * k)}" ${kaca(w[1], tebal)}/>`;
  for (let i = 0; i < 8; i++) {
    const a = (PUTAR * i) / 8;
    o += kelopak(96 * k, 147 * k, a, 0.16, w[2], tebal * 0.8) + kelopak(44 * k, 147 * k, a + PUTAR / 16, 0.36, w[i % 2 ? 3 : 0], tebal);
  }
  o += `<circle r="${f(46 * k)}" ${kaca(w[0], tebal)}/>`;
  for (let i = 0; i < 8; i++) o += kelopak(10 * k, 44 * k, (PUTAR * i) / 8, 0.45, w[2], tebal * 0.6);
  return `${o}<circle r="${f(14 * k)}" ${kaca('#f6e3b0', tebal * 0.8)}/>`;
}

// Lambang 24x24, digambar garis.
const LAMBANG = {
  salib: '<path d="M12 3v18M6.500 8.500h11"/>',
  hati: '<path d="M12 21C5 16 3.500 13 3.500 10.500a4.300 4.300 0 0 1 8.500-1.200 4.300 4.300 0 0 1 8.500 1.200C20.500 13 19 16 12 21zM12 6.500V1M9.800 3h4.400M7 13l3 1.500M17 13l-3 1.500"/>',
  merpati: '<path d="M3 5c3 5 6 6 9 6 0-3 2-5 4.500-5 1.500 0 2.500 1 3 2l2 .8-2 1c0 5-3.500 8.200-8 8.200l-4 3 .5-4C5 16 3 11 3 5zM8 17l3-3"/>',
  bakung: '<path d="M12 13c-4-2-5-6-3.500-9 1.800.5 3 2 3.500 4 .5-2 1.700-3.500 3.500-4 1.500 3 .5 7-3.500 9zM12 8v14M12 19c-3 0-5-1.500-6-4M12 21c3 0 5-1.500 6-4"/>',
  mawar: '<path d="M12 14c-4 0-6-2.500-6-5.500 0-2 1-3.500 2.500-4.500 1 1 2.200 1.200 3.500 1.200S14.500 5 15.500 4C17 5 18 6.500 18 8.500c0 3-2 5.500-6 5.500zM9 8.500c1 1.700 5 1.700 6 0M12 14v8M12 19c2 0 4-1 5-3"/>',
  roti: '<path d="M3 13c0-4 4-6.500 9-6.500s9 2.500 9 6.500c0 1.500-1 2.500-2 2.500V19H5v-3.500c-1 0-2-1-2-2.500zM8.500 10l1.500 2.500M12 9.500l1.500 2.500M15.500 10l1.500 2.500"/>',
  bintang: '<path d="M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3zM5 4.500l1.500 1.500M19 4.500L17.500 6M5 19.500L6.500 18M19 19.500L17.500 18"/>',
  mahkota: '<path d="M3.500 8l4 4L12 5l4.500 7 4-4L19 18H5zM5 21h14M12 5V2.500M10.800 3.500h2.400"/>',
  api: '<path d="M12 2c5 5 7 8 7 12a7 7 0 0 1-14 0c0-2.500 1.500-4 2.500-5.500.5 1.500 1.500 2 2.500 2C9.500 7 10 4.500 12 2zM12 21c-2 0-3-1.500-3-3s1.500-2.500 3-4.500c1.500 2 3 3 3 4.500s-1 3-3 3z"/>',
  duri: '<circle cx="12" cy="12" r="7"/><path d="M12 5l2-3M17 7l3.500-1M19 12l3 2M17 17l1 3.500M12 19l-2 3M7 17l-3.500 1M5 12l-3-2M7 7L6 3.500M12 8v8M9 11h6"/>',
  piala: '<path d="M6 10h12c0 4-2.500 6-6 6s-6-2-6-6zM12 16v4M8 21h8"/><circle cx="12" cy="5" r="3"/>',
  lonceng: '<path d="M5 17c2-2 2-4 2-7a5 5 0 0 1 10 0c0 3 0 5 2 7zM10 20a2 2 0 0 0 4 0M12 5V2.500"/>',
  tritunggal: '<circle cx="12" cy="8.500" r="5"/><circle cx="8.500" cy="14.500" r="5"/><circle cx="15.500" cy="14.500" r="5"/>',
  buku: '<path d="M12 6c-2-1.500-5-2-9-1.500v14c4-.5 7 0 9 1.500 2-1.500 5-2 9-1.500v-14C19 4 14 4.500 12 6zM12 6v14M7.500 8.500v6M5.500 10.500h4"/>',
  tasbih: '<ellipse cx="12" cy="8" rx="8" ry="6" stroke-dasharray=".1 3.550" stroke-width="3"/><path d="M12 14v8M9.500 17h5"/>',
};
const garis = (nama, skala, warna = '#fff') => `<g transform="scale(${skala}) translate(-12 -12)" fill="none" stroke="${warna}" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round">${LAMBANG[nama]}</g>`;

const ROSARIO = {
  gembira: [['#1e7460', '#17594a', '#e3a32b', '#5fae8f'], 'bintang'], sedih: [['#8f2440', '#5d3f8e', '#c25a6c', '#a78fcb'], 'duri'],
  terang: [['#2f6fb0', '#a86a08', '#f3cd70', '#8dbbe6'], 'piala'], mulia: [['#22418f', '#a62b45', '#e3a32b', '#5b84d6'], 'mahkota'],
};
export function medali(id) {
  const [w, lambang] = ROSARIO[id];
  let o = '<circle r="31.500" fill="var(--timah)"/>';
  for (let i = 0; i < 12; i++) {
    const a = (PUTAR * i) / 12;
    const s = PUTAR / 24;
    o += `<path d="${bidang(20, 30.5, a - s, a + s)}" ${kaca(w[i % 2], 1.1)}/><path d="${bidang(20, 30.5, a - s, a)}" ${KILAU}/>`;
    const [x, y] = titik(25.4, a).split(' ');
    o += `<circle cx="${x}" cy="${y}" r="2.700" ${kaca(w[2 + (i % 2)], 0.8)}/>`;
  }
  return gambar(`<svg class="medali" viewBox="-32 -32 64 64" aria-hidden="true">${o}<circle r="19.500" ${kaca(w[0], 1.4)}/><path d="M-19-4A19.500 19.500 0 0 1 19-4Q0 5-19-4z" fill="#fff" opacity=".13"/>${garis(lambang, 1.12)}</svg>`);
}

// Satu mawar di tengah untuk HP; mawar di kiri dan kanannya baru terlihat di layar lebar.
export function jendelaBeranda() {
  const w = ['#22418f', 'var(--kaca)', '#e3a32b', '#a62b45'];
  const di = (id, x, y) => `<use href="#${id}" x="${x}" y="${y}"/>`;
  return gambar(`<svg viewBox="-195 0 390 196" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
<defs><g id="mawar-besar">${mawar(w, 262, 3)}</g><g id="mawar-kecil">${mawar(w, 60, 1.6)}</g>
<radialGradient id="cahaya"><stop offset="0" stop-color="#fff3d0" stop-opacity=".55"/><stop offset=".45" stop-color="#fff3d0" stop-opacity=".08"/><stop offset="1" stop-color="#0a1030" stop-opacity=".45"/></radialGradient></defs>${
    [-3, -2, -1, 0, 1, 2, 3].map((i) => `${di('mawar-besar', i * 524, 0)}<circle cx="${i * 524}" r="262" fill="url(#cahaya)"/>`).join('')}${[-5, -3, -1, 1, 3, 5].map((i) => di('mawar-kecil', i * 262, 192)).join('')}</svg>`);
}
export const mawarSelesai = () => gambar(`<svg class="mawar-selesai" viewBox="-102 -102 204 204" aria-hidden="true">${mawar(['#22418f', '#3f7fc0', '#e3a32b', '#a62b45'], 100, 1.6)}</svg>`);

const WARNA_KATEGORI = { dasar: '#22418f', harian: '#2f6fb0', maria: '#5d3f8e', keluarga: '#1e7460', sakit: '#a62b45', arwah: '#4c5675' };
// Lambang per doa dan novena; yang tidak disebut memakai salib.
const LAMBANG_DOA = {
  'bapa-kami': 'buku', 'bapa-kami-77': 'tasbih', koronka: 'hati', 'salam-maria': 'mawar', kemuliaan: 'tritunggal', 'doa-tobat': 'hati', terpujilah: 'bintang',
  'doa-fatima': 'api', 'salam-ya-ratu': 'mahkota', 'malaikat-tuhan': 'lonceng', 'ratu-surga': 'mahkota', 'doa-pagi': 'bintang', 'doa-malam': 'lonceng', 'sebelum-makan': 'roti', 'sesudah-makan': 'roti', ingatlah: 'hati', 'litani-maria': 'mawar', 'jalan-salib': 'duri',
};
const NOVENA = {
  'st-yudas-tadeus': ['#1e7460', 'api'], 'roh-kudus': ['#a62b45', 'merpati'], 'hati-kudus': ['#8f2440', 'hati'], 'st-yosef': ['#7a5410', 'bakung'],
  'st-antonius': ['#7a5410', 'roti'], 'bunda-penolong-abadi': ['#22418f', 'bintang'], 'maria-tak-bernoda': ['#2f6fb0', 'mahkota'], 'tiga-salam-maria': ['#5d3f8e', 'mawar'],
  'kerahiman-ilahi': ['#a62b45', 'hati'], natal: ['#22418f', 'bintang'], lourdes: ['#2f6fb0', 'bakung'], 'medali-wasiat': ['#5d3f8e', 'bintang'],
  'st-teresia-lisieux': ['#8f2440', 'mawar'], 'st-monika': ['#4c5675', 'hati'],
};
const LENGKUNG = 'M2 58V24C2 12 10 6 22 1.500 34 6 42 12 42 24v34z';
const jendela = (warna, lambang, garisLambang) => gambar(`<svg class="jendela" viewBox="0 0 44 60" aria-hidden="true"><path d="${LENGKUNG}" ${kaca('#e3a32b', 2)}/>
<path d="M6 54.500V25C6 15 13 10 22 6c9 4 16 9 16 19v29.500z" ${kaca(warna, 1.4)}/><path d="M6 25C6 15 13 10 22 6v48.500H6z" fill="#fff" opacity=".1"/>
<path d="M6 46.500h32M14 46.500v8M22 46.500v8M30 46.500v8" stroke="var(--timah)" stroke-width="1.200"/><path d="M6 46.500h8v8H6zM22 46.500h8v8h-8z" fill="#fff" opacity=".28"/>
<g transform="translate(22 29)">${garis(lambang, 1, garisLambang)}</g></svg>`);
export const jendelaDoa = (d) => jendela(WARNA_KATEGORI[d.kategori], LAMBANG_DOA[d.id] ?? 'salib');
const WARNA_LITURGI = { ungu: ['#5d3f8e'], putih: ['#fdf6e3', '#7a4a00'], hijau: ['#1e7460'], merah: ['#a62b45'] };
export const jendelaMasa = (warna, lambang) => jendela(WARNA_LITURGI[warna][0], lambang, WARNA_LITURGI[warna][1]);
export const jendelaNovena = (id) => jendela(...(NOVENA[id] ?? ['#22418f', 'salib']));

export const hiasan = () => gambar('<svg class="hiasan" viewBox="0 0 240 24" aria-hidden="true"><path d="M4 12h88M148 12h88"/><path class="isi" d="M120 1l3.500 7.500L131 12l-7.500 3.500L120 23l-3.500-7.500L109 12l7.500-3.500zM98 8.500l3.500 3.500-3.500 3.500-3.500-3.500zM142 8.500l3.500 3.500-3.500 3.500-3.500-3.500z"/></svg>');

export const lilin = (keadaan) => gambar(`<svg class="lilin ${keadaan}" viewBox="0 0 34 92" aria-hidden="true">${keadaan === 'lewat'
  ? '<circle class="api" cx="17" cy="14" r="14" opacity=".22"/><path class="api" d="M17 3c7 8 6 16 0 19-6-3-7-11 0-19z"/><path d="M17 12c3 4 3 7 0 9-3-2-3-5 0-9z" fill="#fff3d0"/>' : ''}
<path d="M17 21v7" stroke="var(--redup)" stroke-width="2"/><rect x="8" y="27" width="18" height="57" rx="4"/><path class="leleh" d="M8 31c0-3 2-4 4-4h10c2 0 4 1 4 4v9c0 3-4 3-4 0v-3c0-2-3-2-3 0v7c0 3-4 3-4 0v-8c0-2-3-2-3 0-1 2-4 2-4-1z"/><path class="alas" d="M3 83h28l-3 6H6z"/></svg>`);

// Kemajuan ringkas: penuh = jumlah bagian yang selesai, kini = bagian yang sedang berjalan.
export const segmen = (jumlah, penuh, kini) => gambar(`<svg class="segmen" viewBox="0 0 ${jumlah * 20 - 3} 6" preserveAspectRatio="none" aria-hidden="true">${
  Array.from({ length: jumlah }, (_, i) => `<rect class="${i < penuh ? 'lewat' : i === kini ? 'kini' : ''}" x="${i * 20}" width="17" height="6" rx="1.500"/>`).join('')}</svg>`);

// Satu manik besar diikuti manik kecil. sekarang: nomor manik yang didoakan, -1 bila belum mulai.
export function gambarManik(jumlahKecil, sekarang) {
  const jarak = 34.2;
  const lebar = jumlahKecil * jarak;
  const y = (i) => f(22 + ((4.6 * jumlahKecil) * Math.sin((Math.PI * i) / jumlahKecil)));
  const x = (i) => f(195 - lebar / 2 + i * jarak);
  const tali = Array.from({ length: jumlahKecil * 4 + 1 }, (_, i) => `${x(i / 4)} ${y(i / 4)}`).join('L');
  const manik = Array.from({ length: jumlahKecil + 1 }, (_, i) => {
    const keadaan = i < sekarang ? 'lewat' : i === sekarang ? 'kini' : '';
    const r = keadaan === 'kini' ? 17 : i ? 11.5 : 15;
    const cahaya = keadaan === 'kini' ? `<circle class="cahaya" cx="${x(i)}" cy="${y(i)}" r="22"/>` : '';
    return `${cahaya}<circle class="${i ? '' : 'besar'} ${keadaan}" cx="${x(i)}" cy="${y(i)}" r="${r}"/><ellipse class="kilau" cx="${f(x(i) - r * 0.3)}" cy="${f(y(i) - r * 0.38)}" rx="${f(r * 0.32)}" ry="${f(r * 0.2)}"/>`;
  }).join('');
  return gambar(`<svg class="manik" viewBox="0 0 390 ${jumlahKecil > 5 ? 94 : 62}" aria-hidden="true"><path d="M${tali}"/>${manik}</svg>`);
}

const WARNA_BARIS = ['#22418f', '#3f7fc0', '#1e7460', '#c98a14', '#a62b45', '#5d3f8e', '#22418f'];
export function gambarHitungan(ke) {
  const manik = Array.from({ length: 77 }, (_, i) => {
    const keadaan = i + 1 < ke ? 'lewat' : i + 1 === ke ? 'kini' : '';
    const warna = keadaan === 'lewat' ? ` style="fill:${WARNA_BARIS[Math.floor(i / 11)]}"` : '';
    return `<circle class="${keadaan}"${warna} cx="${18 + (i % 11) * 31}" cy="${15 + Math.floor(i / 11) * 28}" r="${keadaan === 'kini' ? 12.5 : 9.5}"/>`;
  }).join('');
  return gambar(`<svg class="manik hitungan" viewBox="0 0 346 198" aria-hidden="true">${manik}</svg>`);
}

export const lilinKecil = () => gambar('<svg class="lilin-kecil" viewBox="0 0 16 20" aria-hidden="true"><path class="api" d="M8 0c4 4 4 9 0 10-4-1-4-6 0-10z"/><rect x="4.500" y="11" width="7" height="9" rx="1.500"/></svg>');

const IKON = {
  kiri: '<path d="M15 5l-7 7 7 7"/>',
  kanan: '<path d="M9 5l7 7-7 7"/>',
  kalender: '<rect x="4" y="5" width="16" height="15" rx="2.500"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>',
  kembali: '<path d="M20 12H4M11 5l-7 7 7 7"/>',
  tulis: '<path d="M4 20l1-4.500L15.500 5l3.500 3.500L8.500 19zM13 7.500l3.500 3.500"/>',
  acak: '<path d="M20 11a8 8 0 0 0-14.500-3.500L4 9M4 4v5h5M4 13a8 8 0 0 0 14.500 3.500L20 15M20 20v-5h-5"/>',
  atur: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>',
  bintang: '<path d="M12 3l2.700 5.800 6.300.7-4.700 4.300 1.300 6.200L12 16.900 6.400 20l1.300-6.200L3 9.500l6.300-.7z"/>',
};
export const ikon = (nama) => gambar(`<svg class="gambar-ikon" viewBox="0 0 24 24" aria-hidden="true">${IKON[nama]}</svg>`);
