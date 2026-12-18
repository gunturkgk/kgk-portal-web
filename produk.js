// Website katalog: semua produk (aplikasi) dari toko_publik().produk.
//  produk.html            -> katalog
//  produk.html?p=<kode>   -> halaman produk (bila produk tidak punya halaman khusus seperti beli.html)
// Produk "Segera hadir" menampilkan form "Kabari saya" (daftar_minat). Harga hanya tampil saat toko dibuka & produk Dijual.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js?v=1.4.4';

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
};
const ikon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${SVG[n] || SVG.aplikasi}</svg>`;

// Mode ?demo: data contoh saja, tidak menyentuh database.
const DEMO_TOKO = { nama_website: 'Nama Website Contoh', slogan_website: 'Contoh slogan: aplikasi praktik kesehatan yang datanya tetap milik Anda.', buka: true, whatsapp: '6281200000000', paket: [
  { kode: 'LITE', produk: 'kgk-basic', nama: 'KGK Basic Lite (sekali bayar)', harga_rp: 1250000, bulan: null },
  { kode: 'PREMIUM_TAHUNAN', produk: 'kgk-basic', nama: 'KGK Basic Premium tahunan', harga_rp: 2990000, bulan: 12 }],
  produk: [
    { kode: 'kgk-basic', nama: 'KGK Basic', untuk: 'Dokter gigi & klinik gigi', tagline: 'Rekam medis, antrean, kasir dan laporan klinik gigi di Google Drive milik klinik sendiri.', fitur: ['Rekam medis & odontogram', 'Antrean & booking', 'Kasir & laporan', 'Data di Google Drive klinik'], ikon: 'gigi', warna: '#0f766e', halaman: 'beli.html', demo: 'demo/', status: 'TERSEDIA' },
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
const namaWeb = () => T.nama_website || (T.nama_portal && T.nama_portal !== 'Portal Bisnis' ? T.nama_portal : 'KGK');
const tautanProduk = (p) => (p.halaman ? p.halaman : 'produk.html?p=' + encodeURIComponent(p.kode)) + (DEMO ? (p.halaman ? '?demo' : '&demo') : '');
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

function kartu(p) {
  const st = STATUS[p.status] || STATUS.SEGERA, pk = (T.paket || []).filter((x) => x.produk === p.kode), mulai = pk.length ? Math.min(...pk.map((x) => x.harga_rp)) : null;
  return `<article class="k-kartu muncul" style="--warna:${esc(warnaOk(p.warna) ? p.warna : '#0f766e')}">
    <div class="k-kepala"><span class="k-ikon">${ikon(p.ikon)}</span><span class="k-status ${st[0]}">${st[1]}</span></div>
    <h3>${esc(p.nama)}</h3>${p.untuk ? `<p class="k-untuk">${esc(p.untuk)}</p>` : ''}<p>${esc(p.tagline || '')}</p>
    ${(p.fitur || []).length ? `<ul class="k-fitur">${p.fitur.slice(0, 4).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
    <div class="k-bawah">${mulai != null && p.status === 'TERSEDIA' ? `<span class="k-harga"><small>Mulai</small> ${rp(mulai)}</span>` : ''}
      <a class="b-btn ${p.status === 'SEGERA' ? 'b-btn-biasa' : 'b-btn-utama'}" href="${esc(tautanProduk(p))}">${p.status === 'SEGERA' ? 'Kabari saya' : 'Lihat produk'}</a>
      ${p.demo && p.status !== 'SEGERA' ? `<a class="b-btn b-btn-biasa" href="${esc(p.demo)}">Coba demo</a>` : ''}</div></article>`;
}

function halKatalog() {
  const pr = T.produk || [];
  document.title = namaWeb() + ' · Aplikasi praktik & klinik';
  $('#kIsi').innerHTML = `<section class="b-hero"><span class="b-gelembung g1"></span><span class="b-gelembung g2"></span><div class="b-hero-wadah"><div class="b-hero-isi">
      <span class="b-eyebrow">${esc(namaWeb().toUpperCase())}</span>
      <h1>${esc(T.slogan_website || 'Aplikasi untuk praktik dan klinik kesehatan Anda.')}</h1>
      <p>Pilih aplikasi sesuai profesi. Data pasien disimpan di Google Drive milik praktik sendiri, bisa dibuka dari HP, tablet dan PC.</p>
      <div class="b-hero-tombol"><a class="b-btn b-btn-putih" href="#produk">Lihat produk</a>${T.whatsapp ? `<a class="b-btn b-btn-kaca" target="_blank" rel="noopener" href="${esc(waLink(T.whatsapp, 'Halo, saya ingin tanya aplikasi yang cocok untuk praktik saya.'))}">Tanya lewat WhatsApp</a>` : ''}</div>
    </div></div></section>
    <section class="b-bagian" id="produk"><span class="b-label">PRODUK</span><h2>Aplikasi kami</h2>
      ${pr.length ? `<div class="k-grid">${pr.map(kartu).join('')}</div>` : '<div class="b-kotak b-tutup"><p class="b-redup">Daftar produk segera hadir.</p></div>'}</section>
    <section class="b-bagian" id="kenapa"><span class="b-label">KENAPA KAMI</span><h2>Dibuat untuk praktik kecil sampai klinik</h2>
      <div class="b-grid"><div class="b-kartu"><b>Data milik Anda</b><p class="b-redup">Data pasien tersimpan di akun Google praktik sendiri, bukan di server kami.</p></div><div class="b-kartu"><b>Tanpa server khusus</b><p class="b-redup">Cukup akun Google dan browser di HP, tablet atau PC.</p></div><div class="b-kartu"><b>Dibantu sampai jalan</b><p class="b-redup">Tanya lewat WhatsApp. Bantuan jarak jauh hanya dengan izin Pemilik praktik.</p></div></div></section>`;
}

function halDetail(p) {
  if (p.halaman) { location.replace(tautanProduk(p)); return; }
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
      <div class="b-hero-tombol"><span class="k-status ${st[0]}">${st[1]}</span>${p.demo ? `<a class="b-btn b-btn-putih" href="${esc(p.demo)}">Coba demo</a>` : ''}</div></div></div></section>
    ${p.deskripsi || (p.fitur || []).length ? `<section class="b-bagian"><span class="b-label">TENTANG</span><h2>Apa yang bisa dilakukan</h2>${p.deskripsi ? `<p class="k-deskripsi">${esc(p.deskripsi)}</p>` : ''}${(p.fitur || []).length ? `<ul class="k-fitur besar">${p.fitur.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}</section>` : ''}
    ${harga ? `<section class="b-bagian"><span class="b-label">HARGA</span><h2>Paket</h2>${harga}</section>` : ''}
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
  T.produk = T.produk || [{ kode: 'kgk-basic', nama: 'KGK Basic', untuk: 'Dokter gigi & klinik gigi', tagline: 'Rekam medis, antrean, kasir dan laporan klinik gigi.', halaman: 'beli.html', demo: 'demo/', ikon: 'gigi', status: T.buka ? 'TERSEDIA' : 'TERSEDIA_TUTUP' }];
  terapkanTema();
  const p = KODE && T.produk.find((x) => x.kode === KODE);
  if (KODE && !p) { $('#kIsi').innerHTML = `<div class="b-bagian"><div class="b-kotak b-tutup"><p class="b-redup">Produk tidak ditemukan.</p><a class="b-btn b-btn-utama" href="produk.html${DEMO ? '?demo' : ''}">Lihat semua produk</a></div></div>`; return; }
  if (p) halDetail(p); else halKatalog();
  const el = document.querySelectorAll('.muncul');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.forEach((x) => x.classList.add('tampak')); return; }
  const io = new IntersectionObserver((xs) => xs.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('tampak'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  el.forEach((x, i) => { x.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(x); });
})();
