import { ikon } from './kaca.js';

export function el(tag, atribut = {}, ...anak) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(atribut)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...anak.flat().filter((x) => x != null && x !== false));
  return e;
}

export const buka = (hash) => { location.hash = hash; };
// Mengganti layar tanpa menambah riwayat. `dari` di history.state (diisi app.js) tetap menunjuk layar sebelumnya.
export function ganti(hash) {
  history.replaceState(history.state, '', hash);
  queueMicrotask(() => dispatchEvent(new Event('hashchange')));
}
let mundur = false;
export function kembali(hash) {
  if (mundur) return; // ketukan ganda tidak boleh mundur dua kali
  if (history.state?.dari !== hash) return ganti(hash);
  mundur = true;
  addEventListener('popstate', () => { mundur = false; }, { once: true });
  history.back();
}

export const kepala = (judul, kembaliKe, kanan) => el('header', { class: 'kepala' },
  kembaliKe && el('button', { class: 'ikon', 'aria-label': 'Kembali', onclick: () => kembali(kembaliKe) }, ikon('kembali')),
  el('h1', { tabindex: -1 }, judul), kanan);

export const tandaDraf = (diperiksa) => !diperiksa && el('p', { class: 'draf' }, 'Teks belum diperiksa');

export function tanya(judul, pesan, teksYa) {
  return new Promise((selesai) => {
    const d = el('dialog', { 'aria-label': judul }, el('form', { method: 'dialog' },
      el('h2', {}, judul), el('p', {}, pesan),
      el('button', { value: '', class: 'pokok' }, 'Batal'),
      el('button', { value: 'ya' }, teksYa)));
    d.addEventListener('close', () => { d.remove(); selesai(d.returnValue === 'ya'); });
    document.body.append(d);
    d.showModal();
  });
}
