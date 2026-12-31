import { bacaSimpanan, tambahCatatan } from './logic.js';

const KUNCI = 'aku-katolik';
let isi;
try { isi = bacaSimpanan(localStorage.getItem(KUNCI)); } catch { isi = bacaSimpanan(null); }

export const ambil = () => isi;
let pendengar;
export const saatBerubah = (f) => { pendengar = f; };
export function ubah(perubahan) {
  isi = { ...isi, ...perubahan };
  try { localStorage.setItem(KUNCI, JSON.stringify(isi)); } catch { /* simpanan diblokir: tetap berlaku selama aplikasi terbuka */ }
  pendengar?.();
  return isi;
}
export const catat = (tanggal, apa) => ubah({ catatan: tambahCatatan(isi.catatan, tanggal, apa) });
