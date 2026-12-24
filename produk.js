// Website katalog: semua produk (aplikasi) dari toko_publik().produk.
//  produk.html            -> katalog
//  produk.html?p=<kode>   -> halaman produk (bila produk tidak punya halaman khusus seperti beli.html)
// Produk "Segera hadir" menampilkan form "Kabari saya" (daftar_minat). Harga hanya tampil saat toko dibuka & produk Dijual.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js?v=1.4.4';
import { pasangSitus, bagianTestimoni, bagianGaleri, pasangGaleri, daftarFaq, galeriProduk, tabelBanding, bagianCoba, pasangCoba, infoUpgrade, hariCoba } from './situs.js?v=1.7.40';

const Q = new URLSearchParams(location.search), DEMO = Q.has('demo'), KODE = Q.get('p');
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rp = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID');
const TEMA = { biru: ['#17345c', '#3284e8'], laut: ['#0b4a5e', '#14a3b8'], hijau: ['#0f4d3c', '#22a37a'], ungu: ['#3b2463', '#8b5cf6'], marun: ['#5c1a2b', '#e0566f'], cokelat: ['#4a3222', '#d08a3c'], grafit: ['#1f2937', '#3b82f6'] };
const warnaOk = (w) => /^#[0-9a-f]{6}$/i.test(w || '');
const waLink = (no, teks) => `https://wa.me/${encodeURIComponent(no)}?text=${encodeURIComponent(teks)}`;
const satuan = (p) => (p.bulan === 1 ? '/bulan' : p.bulan === 12 ? '/tahun' : p.bulan ? `/${p.bulan} bulan` : ' sekali bayar');
const SVG = {
  gigi: '<path d="M7 3c-2.5 0-4 2-4 4.5 0 2 .8 3.4 1.4 5 .6 1.8.8 4 1.4 6.2.4 1.6 1 2.3 1.7 2.3 1.2 0 1.3-2.2 1.8-4 .4-1.4.9-2.2 2.7-2.2s2.3.8 2.7 2.2c.5 1.8.6 4 1.8 4 .7 0 1.3-.7 1.7-2.3.6-2.2.8-4.4 1.4-6.2.6-1.6 1.4-3 1.4-5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3Z"/>',
  stetoskop: '<path d="M5 3v6a5 5 0 0 0 10 0V3"/><path d="M10 14v2a5 5 0 0 0 10 0v-3"/><circle cx="20" cy="11" r="2"/>',
  bayi: '<circle cx="12" cy="7" r="4"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/><path d="M10.5 7h.01M13.5 7h.01"/>',
  medis: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  otak: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a3 3 0 0 0-3-1ZM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
  aplikasi: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  mata: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  jantung: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/><path d="M3.5 12h4l2-3 3 6 2-3h6"/>',
  obat: '<rect x="1.5" y="8.5" width="21" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="m8.5 8.5 7 7"/>',
  lab: '<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7 15h10"/>',
  gizi: '<path d="M12 7c-1-2-3-3-5-2.5C4 5.5 3 9 4 12.5 5 16.5 8 21 10.5 21c.8 0 1-.5 1.5-.5s.7.5 1.5.5c2.5 0 5.5-4.5 6.5-8.5 1-3.5 0-7-3-8C15 4 13 5 12 7Z"/><path d="M12 7c0-2 1-3.5 3-4"/>',
  tulang: '<path d="M17 10c.7.7 2.1.6 2.8-.1a2 2 0 0 0-1.4-3.4 2 2 0 0 0-3.4-1.4c-.7.7-.8 2.1-.1 2.8l-6.8 6.8c-.7-.7-2.1-.6-2.8.1a2 2 0 0 0 1.4 3.4 2 2 0 0 0 3.4 1.4c.7-.7.8-2.1.1-2.8Z"/>',
  sikat: '<path d="M5.5 7.5c-1.75 0-2.8 1.4-2.8 3.15 0 1.4 .56 2.38 .98 3.5 .42 1.26 .56 2.8 .98 4.34 .28 1.12 .7 1.61 1.19 1.61 .84 0 .91-1.54 1.26-2.8 .28-.98 .63-1.54 1.89-1.54s1.61 .56 1.89 1.54c.35 1.26 .42 2.8 1.26 2.8 .49 0 .91-.49 1.19-1.61 .42-1.54 .56-3.08 .98-4.34 .42-1.12 .98-2.1 .98-3.5C15.3 8.9 14.25 7.5 12.5 7.5c-1.4 0-2.1 .7-3.5 .7S6.9 7.5 5.5 7.5Z"/><path d="M20 11v10.5"/><rect x="18.5" y="2" width="3" height="9" rx="1.5"/><path d="M15.5 4h3M15.5 6.5h3M15.5 9h3"/>',
};
const ikon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${SVG[n] || SVG.aplikasi}</svg>`;

// Mode ?demo: data contoh saja, tidak menyentuh database.
const DEMO_TOKO = { situs: { banner: { teks: 'Contoh banner promo: hemat 30% paket tahunan', tombol: 'Lihat paket', link: 'beli.html?demo', warna: 'merah', sampai: new Date(Date.now() + 3 * 864e5).toISOString(), hitung: true },
    jam_cs: { hari: [{ buka: false, dari: '08:00', sampai: '17:00' }, ...Array.from({ length: 5 }, () => ({ buka: true, dari: '08:00', sampai: '17:00' })), { buka: true, dari: '08:00', sampai: '14:00' }], catatan: '' },
    testimoni: [{ nama: 'drg. Contoh Satu', peran: 'Klinik Gigi Contoh, Pontianak', bintang: 5, isi: 'Contoh testimoni. Diatur dari Portal Bisnis › Website & Toko › Testimoni.' }, { nama: 'Contoh Dua', peran: 'Terapis gigi', bintang: 4, isi: 'Contoh testimoni kedua dengan rating empat bintang.' }],
    galeri: [{ url: './gambar/app-beranda.webp', teks: 'Beranda' }, { url: './gambar/app-rekam-medis.webp', teks: 'Rekam medis' }, { url: './gambar/app-antrean.webp', teks: 'Antrean' }], faq: [] }, profil: { pengelola: 'Nama Pengelola Contoh', peran: 'Contoh: tenaga kesehatan & pengembang aplikasi', teks: 'Contoh cerita singkat. Teks ini diatur dari Portal Bisnis › Website & Toko › Profil usaha.', kota: 'Kota Contoh', sejak: '2024', email: 'halo@contoh.id', instagram: 'contoh', tiktok: 'contoh', facebook: 'contoh', youtube: 'contoh' }, nama_website: 'Nama Website Contoh', slogan_website: 'Contoh slogan: aplikasi praktik kesehatan yang datanya tetap milik Anda.', buka: true, whatsapp: '6281200000000', paket: [
  { kode: 'LITE', produk: 'kgk-basic', nama: 'KGK Pro Dental Lite (sekali bayar)', harga_rp: 1250000, bulan: null },
  { kode: 'PREMIUM_TAHUNAN', produk: 'kgk-basic', nama: 'KGK Pro Dental Premium tahunan', harga_rp: 2990000, bulan: 12 }],
  produk: [
    { kode: 'kgk-basic', nama: 'KGK Pro Dental', untuk: 'Dokter gigi & klinik gigi', tagline: 'Rekam medis, antrean, kasir dan laporan klinik gigi di Google Drive milik klinik sendiri.', fitur: ['Rekam medis & odontogram', 'Antrean & booking', 'Kasir & laporan', 'Data di Google Drive klinik'], ikon: 'gigi', warna: '#0f766e', halaman: 'beli.html', demo: 'demo/', status: 'TERSEDIA' },
    { kode: 'kgk-pro-terapis-gigi', nama: 'KGK Pro Terapis Gigi', untuk: 'Terapis gigi & mulut', tagline: 'Rekam asuhan kesehatan gigi dan mulut, jadwal, kasir dan laporan praktik terapis gigi di Google Drive milik sendiri.', fitur: ['Rekam asuhan kesehatan gigi & mulut', 'Odontogram, OHI-S & DMF-T', 'Penyuluhan & rujukan', 'Jadwal & antrean pasien'], ikon: 'sikat', warna: '#0e7490', halaman: 'beli.html?p=kgk-pro-terapis-gigi', demo: 'demo-terapis/', status: 'TERSEDIA' },
    { kode: 'contoh-bidan', nama: 'Contoh: Aplikasi Bidan', untuk: 'Bidan praktik mandiri', tagline: 'Contoh produk berstatus Segera hadir.', deskripsi: 'Ini hanya contoh tampilan. Isi deskripsi produk diatur dari Portal Bisnis › Produk.', fitur: ['Contoh fitur 1', 'Contoh fitur 2', 'Contoh fitur 3'], ikon: 'bayi', warna: '#be185d', status: 'SEGERA' },
    { kode: 'contoh-psikolog', nama: 'Contoh: Aplikasi Psikoterapi', untuk: 'Psikolog & terapis', tagline: 'Contoh produk berstatus Segera hadir.', fitur: [], ikon: 'otak', warna: '#7c3aed', status: 'SEGERA' }] };

async function rpc(nama, arg) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${nama}`, { method: 'POST', headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(arg || {}) });
  const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch { d = null; }
  if (!r.ok) throw new Error((d && (d.message || d.hint)) || 'Server sedang sibuk. Coba lagi.');
  return d;
}
function toast(t) { const el = $('#bToast'); el.textContent = t; el.hidden = false; clearTimeout(toast.w); toast.w = setTimeout(() => { el.hidden = true; }, 2600); }

let T = null;
const namaWeb = () => T.nama_website || 'KGK Production';
// Produk "Segera hadir" memakai halaman ringkas yang punya formulir daftar tunggu, walau halaman belinya sudah disiapkan.
const tautanProduk = (p) => { const u = p.halaman && p.status !== 'SEGERA' ? p.halaman : 'produk.html?p=' + encodeURIComponent(p.kode); return u + (DEMO ? (u.includes('?') ? '&demo' : '?demo') : ''); };
const STATUS = { TERSEDIA: ['ok', 'Tersedia'], TERSEDIA_TUTUP: ['segera', 'Segera dibuka'], SEGERA: ['segera', 'Segera hadir'] };

function terapkanTema() {
  const tm = T.tema || {}, w = tm.nama === 'kustom' && warnaOk(tm.brand) && warnaOk(tm.accent) ? [tm.brand, tm.accent] : TEMA[tm.nama] || TEMA.biru;
  document.documentElement.style.setProperty('--brand', w[0]); document.documentElement.style.setProperty('--accent', w[1]);
  document.querySelector('meta[name="theme-color"]').setAttribute('content', w[0]);
  if (T.logo && /^data:image\//.test(T.logo)) { const l = $('#bLogo'); l.classList.add('ada-gambar'); l.innerHTML = `<img src="${esc(T.logo)}" alt="">`; }
  $('#bNama').textContent = namaWeb();
  $('#bKaki').textContent = `© ${new Date().getFullYear()} ${namaWeb()}`;
  if (T.whatsapp) for (const id of ['#bWaAtas', '#bWaMelayang']) { const a = $(id); a.href = waLink(T.whatsapp, 'Halo, saya ingin tanya tentang aplikasi ' + namaWeb() + '.'); a.hidden = false; }
}

// V1.7.17: katalog dirombak — hero dengan tampilan aplikasi, produk unggulan, cara kerja, FAQ, ajakan WhatsApp.
const GAMBAR = { 'kgk-basic': { pc: './gambar/app-beranda.webp', hp: './gambar/hp-beranda.webp' },
  'kgk-pro-fisioterapi': { pc: './gambar/fisioterapi/app-beranda.webp', hp: './gambar/fisioterapi/hp-beranda.webp' } };
const IK = {
  awan: '<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 1 0 6 17.5"/><path d="M12 12v9M9 18l3 3 3-3"/>',
  hp: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  perisai: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  wa: '<path fill="currentColor" stroke="none" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  kunci: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  segar: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  orang: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  panah: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  kalender: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  surat: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.4 2.6 2.2 4.4 5 4.6"/>',
  fb: '<path d="M14 21v-8h3l.5-3.5H14V7.6c0-1 .3-1.6 1.7-1.6H18V3a24 24 0 0 0-2.7-.2C12.6 2.8 11 4.4 11 7.3v2.2H8V13h3v8"/>',
  yt: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9 5 3-5 3z"/>',
};
const ik2 = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IK[n] || ''}</svg>`;
const warnaP = (p) => esc(warnaOk(p.warna) ? p.warna : '#0f766e');
const hargaMulai = (p) => { const pk = (T.paket || []).filter((x) => x.produk === p.kode); return pk.length && p.status === 'TERSEDIA' ? Math.min(...pk.map((x) => x.harga_rp)) : null; };
const tombolProduk = (p) => `<div class="k-tombol">${p.status === 'SEGERA'
  ? `<a class="b-btn b-btn-utama" href="${esc(tautanProduk(p))}">Kabari saya</a>`
  : `<a class="b-btn b-btn-utama" href="${esc(tautanProduk(p))}">Lihat produk ${ik2('panah')}</a>${p.demo ? `<a class="b-btn b-btn-biasa" href="${esc(p.demo)}">Coba demo gratis</a>` : ''}`}</div>`;

function kartuUnggulan(p) {
  const st = STATUS[p.status] || STATUS.SEGERA, m = hargaMulai(p), g = GAMBAR[p.kode];
  return `<article class="k-unggul muncul" style="--warna:${warnaP(p)}">
    <div class="k-unggul-isi">
      <div class="k-kepala"><span class="k-ikon">${ikon(p.ikon)}</span><span class="k-status ${st[0]}">${st[1]}</span></div>
      ${p.untuk ? `<p class="k-untuk">${esc(p.untuk)}</p>` : ''}<h3>${esc(p.nama)}</h3><p>${esc(p.tagline || '')}</p>
      ${(p.fitur || []).length ? `<ul class="k-fitur dua">${p.fitur.slice(0, 6).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
      ${m != null ? `<p class="k-harga"><small>Mulai</small> ${rp(m)}${p.status === 'TERSEDIA' && hariCoba(p) ? ` <span class="k-coba">Coba gratis ${hariCoba(p)} hari</span>` : ''}</p>` : ''}
      ${tombolProduk(p)}
    </div>
    ${g ? `<div class="k-unggul-gambar" aria-hidden="true"><img class="pc" src="${g.pc}" alt="" loading="lazy" width="1280" height="768"><img class="hp" src="${g.hp}" alt="" loading="lazy" width="360" height="738"></div>` : `<div class="k-unggul-gambar polos" aria-hidden="true"><span class="k-ikon besar">${ikon(p.ikon)}</span></div>`}
  </article>`;
}
function kartu(p) {
  const st = STATUS[p.status] || STATUS.SEGERA;
  return `<article class="k-kartu muncul" style="--warna:${warnaP(p)}">
    <div class="k-kepala"><span class="k-ikon">${ikon(p.ikon)}</span><span class="k-status ${st[0]}">${st[1]}</span></div>
    <h3>${esc(p.nama)}</h3>${p.untuk ? `<p class="k-untuk">${esc(p.untuk)}</p>` : ''}<p>${esc(p.tagline || '')}</p>
    ${(p.fitur || []).length ? `<ul class="k-fitur">${p.fitur.slice(0, 4).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
    <div class="k-bawah">${tombolProduk(p)}</div></article>`;
}

// V1.7.18: tautan media sosial dari Portal › Website & Toko › Media sosial.
function sosmed() {
  const p = T.profil || {};
  return [p.instagram && ['ig', 'Instagram', 'https://instagram.com/' + encodeURIComponent(p.instagram)], p.tiktok && ['tiktok', 'TikTok', 'https://www.tiktok.com/@' + encodeURIComponent(p.tiktok)],
    p.facebook && ['fb', 'Facebook', 'https://facebook.com/' + encodeURIComponent(p.facebook)], p.youtube && ['yt', 'YouTube', 'https://www.youtube.com/@' + encodeURIComponent(p.youtube)],
    T.whatsapp && ['wa', 'WhatsApp', waLink(T.whatsapp, 'Halo ' + namaWeb() + '.')]].filter(Boolean);
}
const ikonSosmed = (kelas = '') => sosmed().map(([i, n, u]) => `<a class="k-sm k-sm-${i} ${kelas}" href="${esc(u)}" target="_blank" rel="noopener" aria-label="${n}" title="${n}">${ik2(i)}</a>`).join('');
const adaProfil = () => { const p = T.profil || {}; return !!(p.teks || p.pengelola || p.foto); };
function pasangNavKaki() {
  const link = [['#produk', 'Produk'], ['#cara', 'Cara mulai'], ['#kenapa', 'Kenapa kami'], adaProfil() && ['#tentang', 'Tentang kami'], ['#tanya', 'Tanya jawab']].filter(Boolean);
  const a = link.map(([h, n]) => `<a href="produk.html${DEMO ? '?demo' : ''}${h}">${n}</a>`).join('');
  $('.b-nav').innerHTML = a;
  $('#kMenu').innerHTML = `<nav>${a}</nav>${sosmed().length ? `<div class="k-menu-sm">${ikonSosmed()}</div>` : ''}`;
  const p = T.profil || {};
  $('.b-kaki').innerHTML = `<div class="k-kaki"><div class="k-kaki-merek"><b>${esc(namaWeb())}</b><p>${esc(T.slogan_website || 'Aplikasi untuk praktik dan klinik kesehatan.')}</p>${sosmed().length ? `<div class="k-kaki-sm">${ikonSosmed()}</div>` : ''}</div>
    <div><b>Jelajahi</b>${a}</div><div><b>Kontak</b>${T.whatsapp ? `<a href="${esc(waLink(T.whatsapp, 'Halo ' + namaWeb() + '.'))}" target="_blank" rel="noopener">WhatsApp +${esc(T.whatsapp)}</a>` : ''}${p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : ''}${p.kota ? `<span>${esc(p.kota)}</span>` : ''}</div></div>
    <div class="k-hak">© ${new Date().getFullYear()} ${esc(namaWeb())} · <a href="privasi.html">Kebijakan Privasi &amp; Ketentuan</a> · <a href="domain.html">Alamat aplikasi &amp; domain</a></div>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('#kBurger'), m = $('#kMenu');
  if (b) { const buka = m.hidden; m.hidden = !buka; b.setAttribute('aria-expanded', String(buka)); return; }
  if (m && !m.hidden && (e.target.closest('#kMenu a') || !e.target.closest('#kMenu'))) { m.hidden = true; $('#kBurger').setAttribute('aria-expanded', 'false'); }
});
// V1.7.17: profil usaha dari Portal Bisnis › Website & Toko. Hanya data yang diisi Pemilik yang tampil.
function profil() {
  const p = T.profil || {}, ada = p.teks || p.pengelola || p.foto;
  if (!ada) return '';
  const fakta = [p.kota && ['pin', 'Berbasis di ' + p.kota], p.sejak && ['kalender', 'Berdiri sejak ' + p.sejak], T.whatsapp && ['wa', 'WhatsApp +' + T.whatsapp], p.email && ['surat', p.email]].filter(Boolean);
  const tautan = { wa: T.whatsapp && waLink(T.whatsapp, 'Halo ' + namaWeb() + '.'), surat: p.email && 'mailto:' + p.email };
  return `<section class="b-bagian" id="tentang"><span class="b-label muncul">TENTANG KAMI</span><h2 class="muncul">Siapa di balik ${esc(namaWeb())}</h2>
    <div class="k-profil muncul">
      <div class="k-profil-foto">${p.foto ? `<img src="${esc(p.foto)}" alt="${esc(p.pengelola || namaWeb())}" loading="lazy">` : ikon('aplikasi')}</div>
      <div class="k-profil-isi">${p.pengelola ? `<h3>${esc(p.pengelola)}</h3>` : ''}${p.peran ? `<p class="k-peran">${esc(p.peran)}</p>` : ''}${p.teks ? `<p class="k-cerita">${esc(p.teks)}</p>` : ''}
        ${sosmed().length ? `<div class="k-profil-sm"><span>Ikuti kami</span>${ikonSosmed('besar')}</div>` : ''}
        ${fakta.length ? `<ul class="k-fakta">${fakta.map(([i, t]) => `<li>${tautan[i] ? `<a href="${esc(tautan[i])}" target="_blank" rel="noopener">` : ''}<span>${ik2(i)}</span>${esc(t)}${tautan[i] ? '</a>' : ''}</li>`).join('')}</ul>` : ''}</div>
    </div></section>`;
}
function halKatalog() {
  const pr = T.produk || [], ada = pr.filter((p) => p.status !== 'SEGERA'), segera = pr.filter((p) => p.status === 'SEGERA');
  const g = GAMBAR[(ada[0] || {}).kode] || GAMBAR['kgk-basic'];
  const wa = (t) => T.whatsapp ? esc(waLink(T.whatsapp, t)) : '';
  document.title = namaWeb() + ' · Aplikasi praktik & klinik';
  $('#kIsi').innerHTML = `<section class="b-hero k-hero-utama"><span class="b-gelembung g1"></span><span class="b-gelembung g2"></span><span class="b-gelembung g3"></span><div class="b-hero-wadah"><div class="b-hero-isi">
      <span class="b-eyebrow">${esc(namaWeb().toUpperCase())} · APLIKASI KESEHATAN</span>
      <h1>${esc(T.slogan_website || 'Aplikasi untuk praktik dan klinik kesehatan Anda.')}</h1>
      <p>Pilih aplikasi sesuai profesi. Rekam medis, antrean, kasir dan laporan berjalan di Google Drive milik praktik sendiri, bisa dibuka dari HP, tablet dan PC.</p>
      <div class="b-hero-tombol"><a class="b-btn b-btn-putih" href="#produk">Lihat produk</a>${T.whatsapp ? `<a class="b-btn b-btn-kaca" target="_blank" rel="noopener" href="${wa('Halo, saya ingin tanya aplikasi yang cocok untuk praktik saya.')}"><span class="b-ik">${ik2('wa')}</span>Tanya lewat WhatsApp</a>` : ''}</div>
      <ul class="b-lencana"><li><span class="b-ik">${ik2('awan')}</span>Data di Google Drive Anda</li><li><span class="b-ik">${ik2('hp')}</span>HP · tablet · PC</li><li><span class="b-ik">${ik2('wa')}</span>Dibantu lewat WhatsApp</li></ul>
    </div>
    <div class="b-hero-visual" aria-hidden="true">
      <div class="b-laptop"><div class="b-laptop-layar"><img src="${g.pc}" alt="" width="1280" height="768" fetchpriority="high"></div><div class="b-laptop-alas"></div></div>
      <div class="b-hp"><img src="${g.hp}" alt="" width="360" height="738"></div>
      <div class="b-melayang m1"><b>✓ Data aman</b><small>Tersimpan di Google Drive praktik</small></div>
      <div class="b-melayang m2"><b>☁ Bisa dari mana saja</b><small>HP, tablet dan PC</small></div>
    </div></div></section>

    <section class="b-bagian" id="produk"><span class="b-label muncul">PRODUK</span><h2 class="muncul">Aplikasi kami</h2><p class="b-pengantar muncul">Setiap aplikasi dibuat untuk satu profesi, jadi menu dan isian sesuai kebutuhan praktik Anda.</p>
      ${ada.length ? `<div class="k-daftar-unggul">${ada.map(kartuUnggulan).join('')}</div>` : ''}
      ${segera.length ? `<h3 class="k-subjudul muncul">Segera hadir</h3><div class="k-grid">${segera.map(kartu).join('')}</div>` : ''}
      ${!pr.length ? '<div class="b-kotak b-tutup"><p class="b-redup">Daftar produk segera hadir.</p></div>' : ''}</section>

    <section class="b-bagian k-latar" id="cara"><span class="b-label muncul">CARA MULAI</span><h2 class="muncul">Dari pesan sampai pakai, tanpa ribet</h2>
      <ol class="k-langkah"><li class="muncul"><span class="k-no">1</span><b>Pilih & pesan</b><p>Pilih paket di halaman produk, isi data praktik.</p></li><li class="muncul"><span class="k-no">2</span><b>Bayar</b><p>Transfer, QRIS atau e-wallet, lalu kirim bukti bayar di halaman yang sama.</p></li><li class="muncul"><span class="k-no">3</span><b>Pasang sendiri</b><p>Kode aktivasi dikirim ke email. Pasang ke Google Drive Anda dalam beberapa menit.</p></li><li class="muncul"><span class="k-no">4</span><b>Langsung pakai</b><p>Buka dari HP, tablet atau PC. Ajak staf dengan akun Google masing-masing.</p></li></ol></section>

    <section class="b-bagian" id="kenapa"><span class="b-label muncul">KENAPA KAMI</span><h2 class="muncul">Dibuat untuk praktik kecil sampai klinik</h2>
      <div class="k-alasan">${[
        ['awan', 'Data milik Anda', 'Data pasien tersimpan di akun Google praktik sendiri, bukan di server kami.'],
        ['server', 'Tanpa server khusus', 'Cukup akun Google dan browser. Tidak perlu beli komputer server.'],
        ['hp', 'Di perangkat apa saja', 'Tampilan menyesuaikan HP, tablet dan PC.'],
        ['kunci', 'Akses per peran', 'Pemilik, dokter dan staf melihat menu sesuai tugasnya.'],
        ['segar', 'Pembaruan dari kami', 'Versi baru dipasang lewat tombol Perbarui tanpa memindah data.'],
        ['perisai', 'Bantuan dengan izin', 'Bantuan jarak jauh hanya setelah Pemilik praktik menyalakan izinnya.'],
      ].map(([i, b, t]) => `<div class="b-kartu muncul"><span class="b-ik">${ik2(i)}</span><b>${b}</b><p class="b-redup">${t}</p></div>`).join('')}</div></section>

    ${bagianGaleri(T)}
    ${bagianTestimoni(T)}
    ${profil()}
    <section class="b-bagian" id="tanya"><span class="b-label muncul">PERTANYAAN</span><h2 class="muncul">Yang sering ditanyakan</h2>
      <div class="b-faq">${daftarFaq(T, [
        ['Di mana data pasien disimpan?', 'Di Google Sheets dan Google Drive milik akun Google praktik Anda. Kami tidak menyimpan data pasien di server kami.'],
        ['Apakah perlu internet?', 'Ya. Aplikasi berjalan di Google, jadi perangkat perlu tersambung ke internet saat dipakai.'],
        ['Bisa dipakai di HP?', 'Bisa. Aplikasi dibuka lewat browser dan tampilannya menyesuaikan HP, tablet maupun PC.'],
        ['Bagaimana cara bayar?', 'Lewat transfer bank, QRIS atau e-wallet sesuai yang tersedia di halaman bayar. Setelah pembayaran dicek, kode aktivasi dikirim ke email Anda.'],
        ['Kalau kesulitan memasang?', 'Hubungi kami lewat WhatsApp. Kami pandu langkah demi langkah sampai aplikasi bisa dipakai.'],
      ]).map(([q, a]) => `<details class="muncul"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>

    ${T.whatsapp ? `<section class="b-bagian"><div class="k-ajak muncul"><div><h2>Belum yakin aplikasi mana yang cocok?</h2><p>Ceritakan praktik Anda, kami bantu pilihkan. Gratis konsultasi lewat WhatsApp.</p></div><a class="b-btn b-btn-putih" target="_blank" rel="noopener" href="${wa('Halo, saya ingin konsultasi aplikasi untuk praktik saya.')}"><span class="b-ik">${ik2('wa')}</span>Chat WhatsApp</a></div></section>` : ''}`;
}

function halDetail(p) {
  if (p.halaman && p.status !== 'SEGERA') { location.replace(tautanProduk(p)); return; }
  document.title = p.nama + ' · ' + namaWeb();
  const pk = (T.paket || []).filter((x) => x.produk === p.kode), st = STATUS[p.status] || STATUS.SEGERA;
  const harga = p.status === 'TERSEDIA' && pk.length ? `<div class="b-paket">${pk.map((x) => `<article class="b-kartu-paket">${x.label_promo ? `<span class="b-promo">${esc(x.label_promo)}</span>` : ''}<h3>${esc(x.nama)}</h3>${x.harga_coret ? `<div class="b-coret"><s>${rp(x.harga_coret)}</s></div>` : ''}<div class="b-harga">${rp(x.harga_rp)}<small>${satuan(x)}</small></div>${x.keterangan ? `<p class="b-redup">${esc(x.keterangan)}</p>` : ''}${T.whatsapp ? `<a class="b-btn b-btn-utama" target="_blank" rel="noopener" href="${esc(waLink(T.whatsapp, 'Halo, saya ingin memesan ' + x.nama + '.'))}">Pesan lewat WhatsApp</a>` : ''}</article>`).join('')}</div>` : '';
  const form = `<form class="b-kotak" id="kForm" novalidate><p>${p.status === 'SEGERA' ? `<b>${esc(p.nama)}</b> sedang disiapkan. Tinggalkan nomor WhatsApp, kami kabari saat sudah bisa dipakai.` : 'Ingin dikabari saat pemesanan dibuka? Tinggalkan nomor WhatsApp Anda.'}</p>
    <div class="b-form"><label>Nama<input name="nama" required minlength="2" maxlength="120" autocomplete="name"></label><label>Nomor WhatsApp<input name="wa" required inputmode="tel" maxlength="20" placeholder="08xx" autocomplete="tel"></label>
    <label>Kota<input name="kota" maxlength="80" autocomplete="address-level2"></label><label>Profesi<input name="profesi" maxlength="80" placeholder="mis. Bidan"></label>
    <label class="penuh">Catatan (opsional)<input name="catatan" maxlength="300"></label></div>
    <p class="b-galat" id="kGalat" role="alert"></p><div class="b-aksi"><button class="b-btn b-btn-utama" type="submit" id="kKirim">Kabari saya</button></div></form>`;
  $('#kIsi').innerHTML = `<section class="b-hero k-hero" style="--warna:${esc(warnaOk(p.warna) ? p.warna : '#0f766e')}"><span class="b-gelembung g1"></span><div class="b-hero-wadah"><div class="b-hero-isi">
      <a class="k-kembali" href="produk.html${DEMO ? '?demo' : ''}">‹ Semua produk</a>
      <span class="b-eyebrow">${esc((p.untuk || '').toUpperCase())}</span><h1>${esc(p.nama)}</h1><p>${esc(p.tagline || '')}</p>
      <div class="b-hero-tombol"><span class="k-status ${st[0]}">${st[1]}</span>${p.status === 'TERSEDIA' && hariCoba(p) ? `<a class="b-btn b-btn-putih" href="#coba-gratis">Coba gratis ${hariCoba(p)} hari</a>` : ''}${p.demo ? `<a class="b-btn ${p.status === 'TERSEDIA' && hariCoba(p) ? 'b-btn-kaca' : 'b-btn-putih'}" href="${esc(p.demo)}">Coba demo</a>` : ''}</div></div></div></section>
    ${p.deskripsi || (p.fitur || []).length ? `<section class="b-bagian"><span class="b-label">TENTANG</span><h2>Apa yang bisa dilakukan</h2>${p.deskripsi ? `<p class="k-deskripsi">${esc(p.deskripsi)}</p>` : ''}${(p.fitur || []).length ? `<ul class="k-fitur besar">${p.fitur.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}</section>` : ''}
    ${galeriProduk(p)}
    ${harga ? `<section class="b-bagian"><span class="b-label">HARGA</span><h2>Paket</h2>${harga}${tabelBanding(p, pk)}${infoUpgrade(p, T.whatsapp ? waLink(T.whatsapp, 'Halo, klinik saya sudah pakai ' + p.nama + ' Lite dan ingin upgrade ke paket langganan.') : '')}</section>` : ''}
    ${bagianCoba(p)}
    ${p.status !== 'TERSEDIA' ? `<section class="b-bagian" id="kabari"><span class="b-label">KABARI SAYA</span><h2>Daftar tunggu</h2><div id="kFormIsi">${form}</div></section>` : ''}`;
}

document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'kForm') return;
  e.preventDefault();
  const f = e.target, g = $('#kGalat'), b = $('#kKirim'), v = (n) => (f.elements[n].value || '').trim(), wa = v('wa').replace(/[^0-9]/g, '');
  if (v('nama').length < 2) { g.textContent = 'Isi nama.'; return; }
  if (wa.length < 9) { g.textContent = 'Nomor WhatsApp belum benar.'; return; }
  g.textContent = ''; b.disabled = true; b.textContent = 'Mengirim…';
  try {
    const r = DEMO ? { ok: true, produk: (T.produk.find((p) => p.kode === KODE) || {}).nama } : await rpc('daftar_minat', { p_produk: KODE, p_nama: v('nama'), p_whatsapp: v('wa'), p_kota: v('kota') || null, p_profesi: v('profesi') || null, p_catatan: v('catatan') || null });
    $('#kFormIsi').innerHTML = `<div class="b-kotak"><div class="b-sukses-kepala">✓ Terima kasih, ${esc(v('nama'))}</div><p>Kami akan mengabari Anda lewat WhatsApp saat ${esc(r.produk || 'produk ini')} sudah bisa dipakai.${DEMO ? ' (Mode demo: data tidak disimpan.)' : ''}</p></div>`;
  } catch (er) { g.textContent = er.message; b.disabled = false; b.textContent = 'Kabari saya'; }
});

(async () => {
  try { T = DEMO ? DEMO_TOKO : await rpc('toko_publik'); } catch { T = null; }
  if (!T) { $('#kIsi').innerHTML = '<div class="b-bagian"><p class="b-galat">Data belum bisa dimuat. Muat ulang halaman.</p></div>'; return; }
  T.produk = T.produk || [{ kode: 'kgk-basic', nama: 'KGK Pro Dental', untuk: 'Dokter gigi & klinik gigi', tagline: 'Rekam medis, antrean, kasir dan laporan klinik gigi.', halaman: 'beli.html', demo: 'demo/', ikon: 'gigi', status: T.buka ? 'TERSEDIA' : 'TERSEDIA_TUTUP' }];
  terapkanTema();
  const p = KODE && T.produk.find((x) => x.kode === KODE);
  if (KODE && !p) { $('#kIsi').innerHTML = `<div class="b-bagian"><div class="b-kotak b-tutup"><p class="b-redup">Produk tidak ditemukan.</p><a class="b-btn b-btn-utama" href="produk.html${DEMO ? '?demo' : ''}">Lihat semua produk</a></div></div>`; return; }
  if (p) halDetail(p); else halKatalog();
  pasangCoba({ rpc, demo: DEMO });
  pasangNavKaki();
  pasangSitus(T, { demo: DEMO, seo: !KODE }); pasangGaleri();
  const el = document.querySelectorAll('.muncul');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.forEach((x) => x.classList.add('tampak')); return; }
  const io = new IntersectionObserver((xs) => xs.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('tampak'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  el.forEach((x, i) => { x.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(x); });
})();
