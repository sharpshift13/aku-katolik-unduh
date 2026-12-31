// VERSI diisi oleh `node scripts/cek.js --tulis-versi`. Jangan diubah dengan tangan.
const VERSI = '6500fdc55e96';
const BERKAS = [
  'index.html', 'style.css', 'app.js', 'dukung.js', 'kaca.js', 'kalender.js', 'langkah.js', 'logic.js', 'masa.js', 'novena.js', 'pembaca.js', 'simpanan.js', 'ui.js', 'ujud.js',
  'data/ayat.json', 'data/doa.json', 'data/kontak.json', 'data/novena.json', 'data/rosario.json',
  'manifest.webmanifest', 'ikon/ikon.svg', 'ikon/192.png', 'ikon/512.png', 'ikon/maskable-512.png', 'ikon/apple-180.png',
];
const AWALAN = 'aku-katolik-';
const NAMA = AWALAN + VERSI;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(NAMA).then((c) => c.addAll(BERKAS.map((b) => new Request(b, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(
    k.filter((n) => n.startsWith(AWALAN) && n !== NAMA).map((n) => caches.delete(n)))));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const cari = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.open(NAMA).then((c) => c.match(cari)).then((r) => {
    if (!r) return fetch(e.request);
    // Hosting yang mengalihkan index.html ke ./ menghasilkan respons yang ditolak browser untuk membuka halaman.
    return r.redirected ? new Response(r.body, { headers: r.headers }) : r;
  }));
});
