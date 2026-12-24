// Halaman panduan alamat pendek & domain sendiri: identitas website (logo, nama, tema, WhatsApp) dari toko_publik().
import { SUPABASE_URL, SUPABASE_KEY } from './config.js?v=1.4.4';
import { pasangSitus } from './situs.js?v=1.7.40';
const $ = (s) => document.querySelector(s);
const TEMA = { biru: ['#17345c', '#3284e8'], laut: ['#0b4a5e', '#14a3b8'], hijau: ['#0f4d3c', '#22a37a'], ungu: ['#3b2463', '#8b5cf6'], marun: ['#5c1a2b', '#e0566f'], cokelat: ['#4a3222', '#d08a3c'], grafit: ['#1f2937', '#3b82f6'] };
const warnaOk = (w) => /^#[0-9a-f]{6}$/i.test(w || '');
const waLink = (no, teks) => `https://wa.me/${encodeURIComponent(no)}?text=${encodeURIComponent(teks)}`;
const DEMO = new URLSearchParams(location.search).has('demo');

// Tombol Kembali: ke halaman sebelumnya bila datang dari website ini atau aplikasi, kalau tidak ke beranda.
$('#dKembali').addEventListener('click', (e) => {
  if (document.referrer && history.length > 1) { e.preventDefault(); history.back(); }
});

// Tab penyedia domain.
const tab = document.querySelectorAll('[data-penyedia]');
tab.forEach((b) => b.addEventListener('click', () => {
  tab.forEach((x) => { const on = x === b; x.setAttribute('aria-selected', on); document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
}));

async function toko() {
  if (DEMO) return { nama_website: 'KGK Production', whatsapp: '6281200000000' };
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/toko_publik`, { method: 'POST', headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' }, body: '{}' });
  if (!r.ok) throw new Error('toko');
  return r.json();
}
toko().then((T) => {
  if (!T) return;
  const tm = T.tema || {}, w = tm.nama === 'kustom' && warnaOk(tm.brand) && warnaOk(tm.accent) ? [tm.brand, tm.accent] : TEMA[tm.nama] || TEMA.biru;
  document.documentElement.style.setProperty('--brand', w[0]); document.documentElement.style.setProperty('--accent', w[1]);
  document.querySelector('meta[name="theme-color"]').setAttribute('content', w[0]);
  if (T.logo && /^data:image\//.test(T.logo)) { const l = $('#bLogo'); l.classList.add('ada-gambar'); l.innerHTML = ''; const i = new Image(); i.alt = ''; i.src = T.logo; l.append(i); }
  const nama = T.nama_website || 'KGK Production';
  $('#bNama').textContent = nama;
  $('#bKaki').textContent = `© ${new Date().getFullYear()} ${nama}`;
  if (T.whatsapp) {
    const pesan = 'Halo Tim KGK, saya butuh bantuan mengatur alamat pendek / domain untuk aplikasi klinik saya.';
    document.querySelectorAll('[data-wa]').forEach((a) => { a.href = waLink(T.whatsapp, pesan); a.hidden = false; });
  }
  pasangSitus(T, { demo: DEMO });
}).catch(() => {});
