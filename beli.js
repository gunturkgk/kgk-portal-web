// Website penjualan KGK Pro Dental. Membaca toko_publik() dan membuat pesanan lewat buat_pesanan().
// Rekening, WhatsApp, harga dan status buka/tutup diatur di Portal Bisnis > Pengaturan > Toko & Pembayaran.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js?v=1.4.4';
import { PROVINSI, KOTA } from './kota-id.js?v=1.7.6';
import { pasangSitus, galeriProduk, tabelBanding, pasangGaleri, bagianCoba, pasangCoba, infoUpgrade, hariCoba } from './situs.js?v=1.7.40';

const DEMO = new URLSearchParams(location.search).has('demo');
// V1.7.39: satu halaman beli untuk beberapa produk yang memakai aplikasi yang sama (beli.html?p=<kode produk>).
const KODE_P = (new URLSearchParams(location.search).get('p') || 'kgk-basic').toLowerCase().replace(/[^a-z0-9-]/g, '');
let NAMA = 'KGK Pro Dental';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rp = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID');
const TEMA = { biru: ['#17345c', '#3284e8'], laut: ['#0b4a5e', '#14a3b8'], hijau: ['#0f4d3c', '#22a37a'], ungu: ['#3b2463', '#8b5cf6'], marun: ['#5c1a2b', '#e0566f'], cokelat: ['#4a3222', '#d08a3c'], grafit: ['#1f2937', '#3b82f6'] };
const warnaOk = (w) => /^#[0-9a-f]{6}$/i.test(w || '');

const DEMO_TOKO = { nama_portal: 'KGK', produk: [{ kode: 'kgk-basic', nama: 'KGK Pro Dental', ekstra: { coba_hari: 14, upgrade: { jenis: 'RP', nilai: 500000 }, galeri: [{ url: './gambar/app-rekam-medis.webp', judul: 'Rekam medis & odontogram' }, { url: './gambar/app-antrean.webp', judul: 'Antrean pasien' }], banding: [{ fitur: 'Rekam medis & odontogram', nilai: { LITE: 'ya', PREMIUM_BULANAN: 'ya', PREMIUM_TAHUNAN: 'ya' } }, { fitur: 'Pengingat WhatsApp', nilai: { LITE: 'tidak', PREMIUM_BULANAN: 'ya', PREMIUM_TAHUNAN: 'ya' } }, { fitur: 'Akun staf', nilai: { LITE: '2 akun', PREMIUM_BULANAN: 'Tanpa batas', PREMIUM_TAHUNAN: 'Tanpa batas' } }] } }, { kode: 'kgk-pro-terapis-gigi', nama: 'KGK Pro Terapis Gigi', untuk: 'Terapis gigi & mulut', tagline: 'Rekam asuhan kesehatan gigi dan mulut, jadwal, kasir dan laporan praktik terapis gigi di Google Drive milik sendiri.', ikon: 'sikat', demo: 'demo-terapis/', ekstra: { coba_hari: 14, galeri: [], banding: [] } }, { kode: 'contoh-bidan' }], buka: true, ada_voucher: true, whatsapp: '6281200000000', bank: 'Bank Dummy', rekening: '000 111 2222', atas_nama: 'Contoh Pemilik Rekening', catatan: 'Kode aktivasi dikirim lewat WhatsApp setelah transfer dicek.', ewallet: { dana: '081200000000', gopay: '081200000000', atas_nama: 'Contoh Nama' }, qris: 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21" shape-rendering="crispEdges"><rect width="21" height="21" fill="#fff"/><path d="M1 1h7v7H1zM13 1h7v7h-7zM1 13h7v7H1z" fill="#000"/><path d="M2 2h5v5H2zM14 2h5v5h-5zM2 14h5v5H2z" fill="#fff"/><path d="M3 3h3v3H3zM15 3h3v3h-3zM3 15h3v3H3zM10 2h1v3h-1zM9 9h3v1H9zM13 10h2v2h-2zM10 13h4v1h-4zM16 14h3v3h-3zM12 17h2v2h-2z" fill="#000"/><text x="10.5" y="11.5" font-size="2" text-anchor="middle" fill="#c00">CONTOH</text></svg>'), paket: [
  { kode: 'LITE', nama: 'KGK Pro Dental Lite (sekali bayar)', harga_rp: 1250000, bulan: null, keterangan: 'Sekali bayar untuk praktik kecil. RME, odontogram, resep, kasir, laporan dan stok dasar.' },
  { kode: 'PREMIUM_BULANAN', nama: 'KGK Pro Dental Premium bulanan', harga_rp: 299000, bulan: 1, keterangan: 'Langganan bulanan. Semua modul yang sudah dirilis.' },
  { kode: 'PREMIUM_TAHUNAN', nama: 'KGK Pro Dental Premium tahunan', harga_rp: 2990000, harga_coret: 3588000, label_promo: 'Hemat 2 bulan', bulan: 12, keterangan: 'Langganan tahunan, lebih hemat. Semua modul yang sudah dirilis.' },
  { kode: 'TERAPIS_LITE', produk: 'kgk-pro-terapis-gigi', nama: 'KGK Pro Terapis Gigi Lite (sekali bayar)', harga_rp: 1250000, bulan: null, keterangan: 'Sekali bayar untuk praktik mandiri.' },
  { kode: 'TERAPIS_PREMIUM_TAHUNAN', produk: 'kgk-pro-terapis-gigi', nama: 'KGK Pro Terapis Gigi Premium tahunan', harga_rp: 2990000, bulan: 12, keterangan: 'Langganan tahunan.' }] };

async function rpc(nama, arg) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${nama}`, { method: 'POST', headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(arg || {}) });
  const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch { d = null; }
  if (!r.ok) throw new Error((d && (d.message || d.hint)) || 'Server sedang sibuk. Coba lagi.');
  return d;
}
function toast(t) { const el = $('#bToast'); el.textContent = t; el.hidden = false; clearTimeout(toast.w); toast.w = setTimeout(() => { el.hidden = true; }, 2600); }
const waLink = (no, teks) => `https://wa.me/${encodeURIComponent(no)}?text=${encodeURIComponent(teks)}`;
const EWALLET = [['dana', 'DANA'], ['ovo', 'OVO'], ['gopay', 'GoPay'], ['shopeepay', 'ShopeePay']];
const adaEw = () => EWALLET.some(([k]) => T.ewallet && T.ewallet[k]);
const satuan = (p) => (p.bulan === 1 ? '/bulan' : p.bulan === 12 ? '/tahun' : p.bulan ? `/${p.bulan} bulan` : ' sekali bayar');

let T = null;
function terapkanTema() {
  const tm = T.tema || {}, w = tm.nama === 'kustom' && warnaOk(tm.brand) && warnaOk(tm.accent) ? [tm.brand, tm.accent] : TEMA[tm.nama] || TEMA.biru;
  document.documentElement.style.setProperty('--brand', w[0]); document.documentElement.style.setProperty('--accent', w[1]);
  document.querySelector('meta[name="theme-color"]').setAttribute('content', w[0]);
  if (T.logo && /^data:image\//.test(T.logo)) { const l = $('#bLogo'); l.classList.add('ada-gambar'); l.innerHTML = `<img src="${esc(T.logo)}" alt="">`; }
  const web = T.nama_website || 'KGK Production';
  $('#bKaki').textContent = `© ${new Date().getFullYear()} ${web} · ${NAMA}`;
  $('#bNama').innerHTML = `${esc(web)}<small>${esc(NAMA)}</small>`; document.title = NAMA + ' · ' + web;
  // Logo, nama dan tombol kembali menuju katalog semua produk.
  for (const id of ['#bBalik', '#bLogo', '#bNama', '#bSemuaProduk']) { const a = $(id); if (a) a.href = 'produk.html' + (DEMO ? '?demo' : ''); }
  if (T.whatsapp) for (const id of ['#bWaAtas', '#bWaHero', '#bWaMelayang']) { const a = $(id); a.href = waLink(T.whatsapp, 'Halo, saya ingin tanya tentang ' + NAMA + '.'); a.hidden = false; }
}
function gambarPaket() {
  const el = $('#bPaket');
  if (!T.buka || !T.paket.length) { el.innerHTML = '<div class="b-kotak b-tutup" style="grid-column:1/-1"><h3>Segera hadir</h3><p class="b-redup">Harga dan pemesanan online belum dibuka.' + (T.whatsapp ? ' Silakan tanya lewat WhatsApp.' : '') + '</p></div>'; return; }
  el.innerHTML = T.paket.map((p) => `<article class="b-kartu-paket${p.bulan === 12 ? ' unggul' : ''}">${p.label_promo ? `<span class="b-promo">${esc(p.label_promo)}</span>` : ''}<h3>${esc(p.nama)}</h3>${p.harga_coret ? `<div class="b-coret"><s>${rp(p.harga_coret)}</s><span>-${Math.round((1 - p.harga_rp / p.harga_coret) * 100)}%</span></div>` : ''}<div class="b-harga">${rp(p.harga_rp)}<small>${satuan(p)}</small></div><p>${esc(p.keterangan || '')}</p><a class="b-btn b-btn-utama" href="#pesan" data-pilih="${esc(p.kode)}">Pilih paket ini</a></article>`).join('');
}
function gambarForm(pilih) {
  const el = $('#bPesanIsi');
  if (!T.buka || !T.paket.length) { el.innerHTML = `<div class="b-kotak b-tutup"><p class="b-redup">Pemesanan online belum dibuka.</p>${T.whatsapp ? `<a class="b-btn b-btn-hijau" href="${esc(waLink(T.whatsapp, 'Halo, saya ingin memesan ' + NAMA + '.'))}" target="_blank" rel="noopener">Pesan lewat WhatsApp</a>` : ''}</div>`; return; }
  const k = pilih || T.paket[0].kode;
  el.innerHTML = `<form class="b-kotak" id="bForm" novalidate><div class="b-form">
    <div class="penuh b-pilih-paket" role="radiogroup" aria-label="Paket">${T.paket.map((p) => `<label><input type="radio" name="paket" value="${esc(p.kode)}"${p.kode === k ? ' checked' : ''}><span>${esc(p.nama)}${p.label_promo ? ` <em class="b-promo kecil">${esc(p.label_promo)}</em>` : ''}</span><span class="b-harga-pilih">${p.harga_coret ? `<s>${rp(p.harga_coret)}</s>` : ''}<b>${rp(p.harga_rp)}</b></span></label>`).join('')}</div>
    <label>Nama klinik / praktik<input name="klinik" required minlength="3" maxlength="120" autocomplete="organization"></label>
    <label>Nama pemilik<input name="pemilik" required minlength="2" maxlength="100" autocomplete="name"></label>
    <label>Nomor WhatsApp<input name="wa" required inputmode="tel" maxlength="20" placeholder="08xx" autocomplete="tel"></label>
    <label>Email (akun Google klinik)<input name="email" type="email" required maxlength="254" autocomplete="email" placeholder="klinik@gmail.com"></label>
    <div class="penuh b-kota"><label for="bKota">Kota / kabupaten</label><input id="bKota" name="kota" required maxlength="80" autocomplete="off" placeholder="Ketik nama kota, mis. Singkawang" role="combobox" aria-expanded="false" aria-controls="bKotaDaftar" aria-autocomplete="list"><ul id="bKotaDaftar" class="b-kota-daftar" role="listbox" hidden></ul><small class="b-redup">Pilih dari daftar, atau ketik sendiri kalau tidak ada.</small></div>
    ${T.ada_voucher ? `<div class="penuh b-voucher"><label>Kode voucher (opsional)<span class="b-voucher-baris"><input name="voucher" maxlength="30" autocomplete="off" placeholder="Punya kode voucher?" style="text-transform:uppercase"><button type="button" class="b-btn b-btn-biasa" id="bPakaiV">Pakai</button></span></label><p id="bInfoV" class="b-info-v" role="status"></p></div>` : ''}
    <div class="penuh b-ringkas" id="bRingkas"></div>
    <label class="penuh b-setuju"><input type="checkbox" name="setuju" required><span>Data di atas benar. Saya akan transfer sesuai total lalu konfirmasi lewat WhatsApp.</span></label>
  </div><p class="b-galat" id="bGalat" role="alert"></p><div class="b-aksi"><button class="b-btn b-btn-utama" type="submit" id="bKirim">Kirim pesanan</button></div></form>`;
}
let VOUCHER = null;
const paketDipilih = () => T.paket.find((x) => x.kode === document.querySelector('#bForm input[name="paket"]:checked')?.value);
function gambarRingkas() {
  const el = $('#bRingkas'), p = paketDipilih(); if (!el || !p) return;
  const d = VOUCHER && VOUCHER.paket === p.kode ? VOUCHER.diskon_rp : 0;
  el.innerHTML = `<div><span>${esc(p.nama)}</span><b>${rp(p.harga_rp)}</b></div>${d ? `<div class="hemat"><span>Voucher ${esc(VOUCHER.kode)}</span><b>−${rp(d)}</b></div>` : ''}<div class="total"><span>Total bayar</span><b>${rp(p.harga_rp - d)}</b></div>`;
}
async function cekVoucher() {
  const fm = $('#bForm'), kode = (fm.elements.voucher?.value || '').trim().toUpperCase(), info = $('#bInfoV'), p = paketDipilih();
  VOUCHER = null; info.className = 'b-info-v';
  if (!kode) { info.textContent = ''; gambarRingkas(); return true; }
  info.textContent = 'Memeriksa…';
  try {
    const r = DEMO ? (kode === 'FOUNDING12' && p.kode === 'PREMIUM_TAHUNAN' ? { ok: true, kode, diskon_rp: Math.min(1000000, Math.floor(p.harga_rp * 0.33)), pesan: 'Voucher dipakai' } : { ok: false, pesan: 'Kode voucher tidak ditemukan atau tidak berlaku untuk paket ini.' }) : await rpc('cek_voucher', { p_kode: kode, p_paket_harga: p.kode });
    if (!r || !r.ok) { info.textContent = (r && r.pesan) || 'Voucher tidak bisa dipakai.'; info.classList.add('gagal'); gambarRingkas(); return false; }
    VOUCHER = { kode: r.kode || kode, diskon_rp: r.diskon_rp, paket: p.kode }; info.textContent = '✓ Hemat ' + rp(r.diskon_rp); info.classList.add('ok'); gambarRingkas(); return true;
  } catch (er) { info.textContent = er.message; info.classList.add('gagal'); gambarRingkas(); return false; }
}
// V1.7.6: isian Kota dengan pilihan 514 kabupaten/kota + bisa diketik sendiri.
const DAFTAR_KOTA = KOTA.map((x) => { const [n, p] = x.split('|'); const nilai = n + ', ' + PROVINSI[+p]; return { n, prov: PROVINSI[+p], nilai, cari: (n.replace(/^(Kab\.|Kota) /, '') + ' ' + nilai).toLowerCase() }; });
let KOTA_PILIH = -1;
function gambarKota(inp) {
  const ul = $('#bKotaDaftar'); if (!ul) return;
  const q = inp.value.trim().toLowerCase();
  if (!q) { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
  const kata = q.split(/\s+/);
  const hasil = DAFTAR_KOTA.filter((k) => kata.every((w) => k.cari.includes(w)))
    .sort((a, b) => (a.cari.startsWith(q) ? 0 : 1) - (b.cari.startsWith(q) ? 0 : 1)).slice(0, 8);
  const sama = hasil.some((k) => k.nilai.toLowerCase() === q);
  ul.innerHTML = hasil.map((k, i) => `<li role="option" id="bKotaO${i}" data-nilai="${esc(k.nilai)}"><b>${esc(k.n)}</b><small>${esc(k.prov)}</small></li>`).join('') +
    (sama ? '' : `<li role="option" id="bKotaO${hasil.length}" class="b-kota-sendiri" data-nilai="${esc(inp.value.trim())}"><b>+ Pakai "${esc(inp.value.trim())}"</b><small>Tidak ada di daftar? Tambahkan sendiri</small></li>`);
  KOTA_PILIH = -1; ul.hidden = false; inp.setAttribute('aria-expanded', 'true');
}
function pilihKota(li) { const inp = $('#bKota'); inp.value = li.dataset.nilai; $('#bKotaDaftar').hidden = true; inp.setAttribute('aria-expanded', 'false'); }
document.addEventListener('input', (e) => { if (e.target.id === 'bKota') gambarKota(e.target); });
document.addEventListener('focusin', (e) => { if (e.target.id === 'bKota' && e.target.value) gambarKota(e.target); });
document.addEventListener('mousedown', (e) => { const li = e.target.closest('#bKotaDaftar li'); if (li) { e.preventDefault(); pilihKota(li); } });
document.addEventListener('focusout', (e) => { if (e.target.id === 'bKota') setTimeout(() => { const ul = $('#bKotaDaftar'); if (ul) ul.hidden = true; e.target.setAttribute('aria-expanded', 'false'); }, 120); });
document.addEventListener('keydown', (e) => {
  if (e.target.id !== 'bKota') return;
  const ul = $('#bKotaDaftar'); if (!ul || ul.hidden) return;
  const li = [...ul.children];
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); KOTA_PILIH = (KOTA_PILIH + (e.key === 'ArrowDown' ? 1 : -1) + li.length) % li.length; }
  else if (e.key === 'Enter' && KOTA_PILIH >= 0) { e.preventDefault(); pilihKota(li[KOTA_PILIH]); return; }
  else if (e.key === 'Escape') { ul.hidden = true; return; } else return;
  li.forEach((x, i) => x.classList.toggle('aktif', i === KOTA_PILIH)); e.target.setAttribute('aria-activedescendant', li[KOTA_PILIH].id); li[KOTA_PILIH].scrollIntoView({ block: 'nearest' });
});
document.addEventListener('click', (e) => { if (e.target.id === 'bPakaiV') cekVoucher(); });
document.addEventListener('change', (e) => { if (e.target.name === 'paket' && e.target.closest('#bForm')) { if ($('#bForm').elements.voucher?.value) cekVoucher(); else gambarRingkas(); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.name === 'voucher') { e.preventDefault(); cekVoucher(); } });
async function siapkanQrisNominal(r) {
  const info = $('#bQrisInfo'), statis = `Masukkan nominal <b>${rp(r.harga_rp)}</b> saat membayar. <button class="b-salin" type="button" data-salin="${esc(r.harga_rp)}">Salin nominal</button>`;
  try {
    const q = await import('./qris.js?v=1.7.7');
    const payload = await q.bacaQris(T.qris), dinamis = payload && q.qrisDinamis(payload, Number(r.harga_rp));
    if (!dinamis) { info.innerHTML = statis; return; }
    const url = q.gambarQr(dinamis);
    $('#bQris .b-qris-gambar').innerHTML = `<img src="${url}" alt="QRIS ${esc(q.namaMerchant(dinamis))} nominal ${rp(r.harga_rp)}"><span class="b-qris-nama">${esc(q.namaMerchant(dinamis))}</span>`;
    $('#bQrisUnduh').href = url;
    info.innerHTML = `<span class="b-chip-ok">✓ Nominal ${rp(r.harga_rp)} sudah terisi otomatis</span><br>Scan, cek nominal, lalu bayar. Tidak perlu mengetik jumlah.`;
  } catch { info.innerHTML = statis; }
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-bayar]'); if (!t) return;
  document.querySelectorAll('[data-bayar]').forEach((b) => b.setAttribute('aria-selected', String(b === t)));
  document.querySelectorAll('[data-panel]').forEach((p) => (p.hidden = p.dataset.panel !== t.dataset.bayar));
  if (BAYAR) { BAYAR.metode = { qris: 'QRIS', ew: 'EWALLET', bank: 'TRANSFER' }[t.dataset.bayar]; if (!DEMO) rpc('pilih_metode', { p_nomor: BAYAR.nomor, p_whatsapp: BAYAR.wa, p_metode: BAYAR.metode }).catch(() => {}); }
});
// V1.7.12: unggah bukti bayar (dikecilkan di browser, maks ±1600 px JPEG).
async function kecilkanFoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = url; });
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    for (const q of [0.82, 0.7, 0.55, 0.4]) { const d = c.toDataURL('image/jpeg', q); if (d.length <= 1900000) return d; }
    throw new Error('Foto terlalu besar.');
  } finally { URL.revokeObjectURL(url); }
}
document.addEventListener('change', async (e) => {
  if (!e.target.matches('#bBukti input[type=file]')) return;
  const f = e.target.files[0], fm = e.target.closest('form'), pv = fm.querySelector('[data-bukti-pratinjau]'), lb = fm.querySelector('[data-bukti-label]');
  if (!f) return;
  try { fm._foto = await kecilkanFoto(f); pv.src = fm._foto; pv.hidden = false; lb.textContent = '✓ ' + f.name + ' · ketuk untuk ganti'; fm.querySelector('[data-bukti-info]').textContent = ''; }
  catch { fm._foto = null; pv.hidden = true; lb.textContent = '📷 Pilih foto bukti bayar'; fm.querySelector('[data-bukti-info]').textContent = 'Foto tidak terbaca. Coba foto lain.'; }
});
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'bBukti') return;
  e.preventDefault();
  const fm = e.target, info = fm.querySelector('[data-bukti-info]'), tb = fm.querySelector('button[type=submit]');
  if (!fm._foto) { info.textContent = 'Pilih foto bukti bayar dulu.'; return; }
  tb.disabled = true; info.textContent = 'Mengirim bukti…';
  try {
    const r = DEMO ? { ok: true, sementara_sampai: BAYAR.jenis === 'PERPANJANG' ? new Date(Date.now() + 3 * 864e5 + 7 * 36e5).toISOString().slice(0, 10) : null } : await rpc('kirim_bukti', { p_nomor: BAYAR.nomor, p_whatsapp: BAYAR.wa, p_metode: BAYAR.metode, p_gambar: fm._foto });
    if (!r || !r.ok) throw new Error((r && r.pesan) || 'Bukti belum terkirim.');
    // V1.7.48: perpanjangan bukan pembelian baru: tidak ada kode aktivasi. Bisa ada perpanjangan sementara selama dicek.
    const tglId = (d) => new Date(String(d).slice(0, 10) + 'T00:00:00Z').toLocaleDateString('id-ID', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
    const lanjut = BAYAR.jenis === 'BELI' ? 'lalu kode aktivasi dikirim ke email Anda.' : BAYAR.jenis === 'UPGRADE' ? 'lalu paket aplikasi Anda naik ke Premium.' : 'lalu masa aktif aplikasi Anda diperpanjang.';
    fm.innerHTML = `<div class="b-bukti-ok">✓ Bukti bayar diterima. Kami cek mutasinya, ${lanjut}${r.sementara_sampai ? `<br><b>Sambil menunggu, masa aktif diperpanjang sementara sampai ${esc(tglId(r.sementara_sampai))}.</b> Aplikasi tetap bisa dipakai seperti biasa.` : ''}</div>`;
    const sp = bacaLokal(K_PSN); if (sp) simpanLokal(K_PSN, { ...sp, bukti: true });
  } catch (er) { info.textContent = er.message + ' Coba lagi atau kirim lewat WhatsApp.'; tb.disabled = false; }
});
// V1.7.13: pesanan & isian tidak hilang saat sinyal putus atau halaman ter-refresh (disimpan di perangkat pembeli).
const AKHIR_K = KODE_P === 'kgk-basic' ? '' : '-' + KODE_P;
const K_DRAF = (DEMO ? 'kgk-beli-draf-demo' : 'kgk-beli-draf') + AKHIR_K, K_PSN = (DEMO ? 'kgk-beli-pesanan-demo' : 'kgk-beli-pesanan') + AKHIR_K;
const simpanLokal = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* penyimpanan penuh/diblokir */ } };
const bacaLokal = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const ISIAN_DRAF = ['klinik', 'pemilik', 'wa', 'email', 'kota', 'voucher'];
document.addEventListener('input', (e) => {
  const fm = e.target.closest('#bForm'); if (!fm) return;
  const d = { paket: fm.querySelector('input[name="paket"]:checked')?.value || null };
  ISIAN_DRAF.forEach((n) => { if (fm.elements[n]) d[n] = fm.elements[n].value; });
  simpanLokal(K_DRAF, d);
});
function pulihkanDraf() {
  const d = bacaLokal(K_DRAF), fm = $('#bForm'); if (!d || !fm) return;
  ISIAN_DRAF.forEach((n) => { if (d[n] && fm.elements[n] && !fm.elements[n].value) fm.elements[n].value = d[n]; });
  const r = d.paket && fm.querySelector(`input[name="paket"][value="${CSS.escape(d.paket)}"]`); if (r) { r.checked = true; gambarRingkas(); }
  if (ISIAN_DRAF.some((n) => d[n])) $('#bGalat').insertAdjacentHTML('beforebegin', '<p class="b-pulih">✓ Isian sebelumnya dipulihkan.</p>');
}
function tawarkanLanjutan() {
  const s = bacaLokal(K_PSN);
  if (!s || !s.r || !s.f || Date.now() - s.t > (s.bukti ? 7 : 3) * 864e5) { if (s) simpanLokal(K_PSN, null); return; }
  $('#bPesanIsi').insertAdjacentHTML('afterbegin', `<div class="b-lanjut" id="bLanjut"><div><b>Pesanan ${esc(s.r.nomor)} belum selesai</b><small>${esc(s.f.klinik)} · ${rp(s.r.harga_rp)} · dibuat ${new Date(s.t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</small></div>
    <div class="b-lanjut-aksi"><button type="button" class="b-btn b-btn-utama" data-lanjut>Lihat cara bayar &amp; kirim bukti</button><button type="button" class="b-btn b-btn-biasa" data-pesan-baru>Pesan baru</button></div></div>`);
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-lanjut]')) { const s = bacaLokal(K_PSN); if (s) gambarSukses(s.r, s.f, true); return; }
  if (e.target.closest('[data-pesan-baru]')) { simpanLokal(K_PSN, null); const el = $('#bLanjut'); if (el) el.remove(); if (!$('#bForm')) { gambarForm(); gambarRingkas(); } }
});
let BAYAR = null;
// V1.7.49: kartu fitur dan tangkapan layar untuk produk di luar profesi gigi.
const ISI_PRODUK = {
  'kgk-pro-fisioterapi': {
    fitur: {
      'Rekam medis & odontogram': ['Asesmen & rekam medis', 'Skala nyeri, gerak sendi, kekuatan otot, fungsi, diagnosis ICD-10 dan ICF, serta persetujuan tindakan.'],
      'Resep & farmasi': ['Program latihan & grafik nyeri', 'Catat latihan di rumah dan lihat perkembangan nyeri pasien di setiap kunjungan.'],
    },
    ikon: '<circle cx="13" cy="4.5" r="2"/><path d="M5 21l4-6 3-6 4 3 4-1M12 9L8 8 5 11M9.5 14l4.5 2 1 5"/>',
    gambar: './gambar/fisioterapi/',
    layar: { 'rekam-medis': ['rekam-medis', 'Rekam Medis', 'Daftar rekam medis dengan skala nyeri dan biaya'], farmasi: ['riwayat', 'Grafik Nyeri', 'Grafik perkembangan nyeri pasien antar kunjungan'] },
  },
};
function sesuaikanIsi(isi) {
  document.querySelectorAll('svg path[d^="M7 3c-2.5"]').forEach((g) => { g.parentNode.innerHTML = isi.ikon; }); // ikon gigi
  document.querySelectorAll('.b-modul .b-kartu').forEach((k) => { const b = k.querySelector('b'), g = b && isi.fitur[b.textContent.trim()]; if (g) { b.textContent = g[0]; k.querySelector('p').textContent = g[1]; } });
  document.querySelectorAll('.b-hero-visual img').forEach((i) => { i.src = i.getAttribute('src').replace('./gambar/', isi.gambar); });
  document.querySelectorAll('#bLayar img').forEach((i) => { const l = isi.layar[i.dataset.layar]; i.src = isi.gambar + 'app-' + (l ? l[0] : i.dataset.layar) + '.webp'; if (l) i.alt = l[2]; });
  document.querySelectorAll('.b-tab [data-layar]').forEach((t) => { const l = isi.layar[t.dataset.layar]; if (l) t.textContent = l[1]; });
}
// V1.7.39: teks halaman mengikuti produk yang dipilih (mis. KGK Pro Terapis Gigi).
function sesuaikanProduk(p) {
  NAMA = p.nama || NAMA;
  const ganti = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.nodeValue.includes('KGK Pro Dental')) n.nodeValue = n.nodeValue.replaceAll('KGK Pro Dental', NAMA); };
  ganti(document.body);
  const h1 = $('.b-hero-isi h1'); if (h1 && p.tagline) h1.textContent = p.tagline;
  const ey = $('.b-hero-isi .b-eyebrow'); if (ey && p.untuk) ey.textContent = p.untuk.toUpperCase();
  document.querySelectorAll('meta[name="description"],meta[property="og:description"]').forEach((m) => m.setAttribute('content', NAMA + ': ' + (p.tagline || '')));
  const og = $('meta[property="og:title"]'); if (og) og.setAttribute('content', NAMA);
  document.querySelectorAll('a[href="demo/"]').forEach((a) => { if (p.demo) a.href = p.demo; else a.remove(); });
  if (ISI_PRODUK[p.kode]) sesuaikanIsi(ISI_PRODUK[p.kode]);
}
// V1.7.45: buka tagihan; kalau sudah lunas (mis. baru kembali dari Midtrans) tampilkan hasilnya.
async function bukaTagihanAtauLunas(nomor, wa, dariMidtrans) {
  if (DEMO) { if (dariMidtrans) return tampilLunas({ status: 'LUNAS', jenis: 'PERPANJANG', aktif_sampai: new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10), paket: 'PREMIUM' }); return bukaTagihan(nomor, wa); }
  let st = null;
  for (let i = 0; i < (dariMidtrans ? 8 : 1); i++) {
    try { st = await rpc('status_bayar', { p_nomor: nomor, p_whatsapp: wa }); } catch { st = null; }
    if (!st || !st.ada || st.status !== 'BARU' || !dariMidtrans || /deny|cancel|expire|failure/.test(dariMidtrans)) break;
    if (i === 0) $('#bPesanIsi').innerHTML = '<div class="b-kotak b-oto-tunggu"><span class="b-putar"></span><b>Menunggu konfirmasi pembayaran…</b><small>Biasanya beberapa detik. Jangan tutup halaman ini.</small></div>', $('#pesan').scrollIntoView({ block: 'start' });
    await new Promise((ok) => setTimeout(ok, 3000));
  }
  if (st && st.ada && st.status === 'LUNAS') return tampilLunas(st);
  await bukaTagihan(nomor, wa);
  if (dariMidtrans && st && st.status === 'BARU') {
    const info = $('[data-oto-info]');
    if (info) info.textContent = /deny|cancel|expire|failure/.test(dariMidtrans) ? 'Pembayaran tadi tidak berhasil atau kedaluwarsa. Silakan coba lagi.' : 'Pembayaran belum terkonfirmasi. Kalau Anda sudah bayar, tunggu sebentar lalu muat ulang halaman ini.';
  }
}
function tampilLunas(st) {
  const tglId = (d) => new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const masa = st.paket === 'LITE' ? 'Lisensi Lite Anda aktif permanen.' : st.aktif_sampai ? `Masa aktif klinik sekarang sampai <b>${esc(tglId(st.aktif_sampai))}</b>.` : '';
  const isi = st.jenis === 'BELI' ? `Kode aktivasi dikirim ke email <b>${esc(st.email || '')}</b>. Cek juga folder Spam/Promosi.` : `${masa} Aplikasi membaca masa aktif baru saat tersambung ke internet.`;
  $('#bPesanIsi').innerHTML = `<div class="b-kotak b-lunas"><div class="b-lunas-ik">✓</div><div class="b-sukses-kepala">Pembayaran diterima</div><p>${isi}</p>
    ${T.whatsapp ? `<a class="b-btn b-btn-biasa" href="${esc(waLink(T.whatsapp, 'Halo, saya sudah membayar lewat Bayar otomatis. Ada yang ingin saya tanyakan.'))}" target="_blank" rel="noopener">Tanya lewat WhatsApp</a>` : ''}</div>`;
  $('#pesan').scrollIntoView({ block: 'start' });
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-bayar-otomatis]'); if (!b || !BAYAR) return;
  const info = $('[data-oto-info]');
  if (DEMO) { info.textContent = 'Mode demo: di website asli tombol ini membuka halaman bayar Midtrans.'; return; }
  b.disabled = true; b.textContent = 'Menyiapkan pembayaran…'; info.textContent = '';
  try {
    const r = await fetch(`${SUPABASE_URL}/functions/v1/midtrans`, { method: 'POST', headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ aksi: 'buat', nomor: BAYAR.nomor, wa: BAYAR.wa }) });
    const d = await r.json().catch(() => ({}));
    if (!d.ok || !d.redirect_url) throw new Error(d.pesan || 'Bayar otomatis belum bisa dipakai. Silakan bayar manual.');
    location.href = d.redirect_url;
  } catch (er) { info.textContent = er.message; b.disabled = false; b.textContent = 'Bayar otomatis sekarang'; }
});
// V1.7.38: tagihan dari Portal (upgrade, perpanjangan) dibuka dari link WA: beli.html?bayar=<nomor>&wa=<nomor WA>.
async function bukaTagihan(nomor, wa) {
  try {
    const r = DEMO ? { nomor, klinik: 'Klinik Contoh', email: 'contoh@gmail.com', paket: 'KGK Pro Dental Premium tahunan', ...(new URLSearchParams(location.search).has('perpanjang') ? { jenis: 'PERPANJANG', paket: 'KGK Pro Dental Premium bulanan', harga_rp: 299000, harga_normal_rp: 299000, diskon_rp: 0, voucher: null } : { jenis: 'UPGRADE', harga_rp: 2490000, harga_normal_rp: 2990000, diskon_rp: 500000, voucher: 'UPGRADE' }) } : await rpc('lihat_tagihan', { p_nomor: nomor, p_whatsapp: wa });
    gambarSukses({ nomor: r.nomor, jenis: r.jenis, paket: r.paket, harga_rp: r.harga_rp, diskon_rp: r.diskon_rp, voucher: r.voucher === 'UPGRADE' ? 'upgrade' : r.voucher }, { klinik: r.klinik, wa, email: r.email }, true);
    const k = $('.b-sukses-kepala'); if (k) k.outerHTML = `<span class="b-tagihan-kepala">Tagihan untuk ${esc(r.klinik)}</span><div class="b-sukses-kepala">${r.jenis === 'UPGRADE' ? 'Upgrade paket' : r.jenis === 'PERPANJANG' ? 'Perpanjangan langganan' : 'Tagihan pembelian'}</div>`;
    const nb = $('#bPesanIsi .b-bayar > .b-redup'); if (nb) nb.innerHTML = nb.innerHTML.replace('voucher upgrade hemat', 'potongan upgrade hemat');
    const ak = $('#bPesanIsi .b-redup.b-kecil:last-of-type'); if (ak && /tersimpan di perangkat/.test(ak.textContent)) ak.remove();
  } catch (er) {
    $('#bPesanIsi').innerHTML = `<div class="b-kotak b-tutup"><p class="b-galat">${esc(er.message)}</p>${T.whatsapp ? `<a class="b-btn b-btn-hijau" href="${esc(waLink(T.whatsapp, 'Halo, saya ingin menanyakan tagihan ' + nomor + '.'))}" target="_blank" rel="noopener">Tanya lewat WhatsApp</a>` : ''}</div>`;
    $('#pesan').scrollIntoView({ block: 'start' });
  }
}
function gambarSukses(r, f, lanjutan = false) {
  if (!lanjutan) { simpanLokal(K_PSN, { r, f, t: Date.now() }); simpanLokal(K_DRAF, null); }
  BAYAR = { nomor: r.nomor, wa: f.wa, metode: null, jenis: r.jenis || 'BELI' };
  const p = T.paket.find((x) => x.kode === f.paket) || {};
  const teks = `Halo, saya sudah memesan ${NAMA}.\nNo. pesanan: ${r.nomor}\nKlinik: ${f.klinik}\nPaket: ${r.paket || p.nama}\n${r.diskon_rp ? 'Voucher: ' + r.voucher + ' (-' + rp(r.diskon_rp) + ')\n' : ''}Total: ${rp(r.harga_rp)}\nBukti pembayaran saya lampirkan.`;
  const nominal = String(r.harga_rp), salinNom = `<button class="b-salin" type="button" data-salin="${esc(nominal)}">Salin nominal</button>`;
  const metode = [];
  if (T.qris) metode.push(['qris', 'QRIS', `<div class="b-qris" id="bQris"><div class="b-qris-gambar"><img src="${esc(T.qris)}" alt="Kode QRIS pembayaran"></div>
      <p class="b-qris-info" id="bQrisInfo">Menyiapkan QRIS dengan nominal otomatis…</p>
      <a class="b-btn b-btn-biasa" id="bQrisUnduh" href="${esc(T.qris)}" download="QRIS-${esc(r.nomor)}.png">Simpan gambar QRIS</a>
      <small>Bisa dibayar dari aplikasi bank atau e-wallet apa pun (DANA, GoPay, OVO, ShopeePay, m-banking).</small></div>`]);
  if (adaEw()) metode.push(['ew', 'E-wallet', `<div class="b-ew">${EWALLET.filter(([k]) => T.ewallet[k]).map(([k, n]) => `<div class="b-ew-baris"><i class="ew ew-${k}">${n.slice(0, 1)}</i><span>${n}</span><b>${esc(T.ewallet[k])}</b><button class="b-salin" type="button" data-salin="${esc(T.ewallet[k])}">Salin nomor</button></div>`).join('')}${T.ewallet.atas_nama ? `<small>Atas nama <b>${esc(T.ewallet.atas_nama)}</b></small>` : ''}
      <div class="b-nominal"><span>Nominal transfer</span><b>${rp(r.harga_rp)}</b>${salinNom}</div></div>`]);
  if (T.bank && T.rekening) metode.push(['bank', 'Bank', `<div class="b-rek"><span>Bank</span><b>${esc(T.bank)}</b><i></i><span>No. rekening</span><b>${esc(T.rekening)}</b><button class="b-salin" type="button" data-salin="${esc(String(T.rekening).replace(/[^0-9]/g, ''))}">Salin</button><span>Atas nama</span><b>${esc(T.atas_nama)}</b><i></i>
      <div class="b-nominal"><span>Nominal transfer</span><b>${rp(r.harga_rp)}</b>${salinNom}</div></div>`]);
  BAYAR.metode = { qris: 'QRIS', ew: 'EWALLET', bank: 'TRANSFER' }[metode[0] && metode[0][0]] || null;
  const tab = metode.length > 1 ? `<div class="b-tab-bayar" role="tablist">${metode.map(([k, n], i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-bayar="${k}">${n}</button>`).join('')}</div>` : '';
  $('#bPesanIsi').innerHTML = `<div class="b-kotak b-bayar"><div class="b-sukses-kepala">✓ Pesanan diterima</div>
    <p class="b-redup">Nomor pesanan <b>${esc(r.nomor)}</b> · ${esc(r.paket || p.nama)}${r.diskon_rp ? ` · voucher ${esc(r.voucher)} hemat <b>${rp(r.diskon_rp)}</b>` : ''}</p>
    <div class="b-total"><div><span>Total bayar</span><b>${rp(r.harga_rp)}</b></div>${salinNom}</div>
    ${T.midtrans && r.harga_rp > 0 ? `<div class="b-otomatis"><div class="b-oto-kepala"><span class="b-oto-ik">⚡</span><div><b>Bayar otomatis</b><small>QRIS, GoPay atau VA bank. Langsung terkonfirmasi tanpa kirim bukti.</small></div></div>
      <button type="button" class="b-btn b-btn-utama" data-bayar-otomatis>Bayar otomatis sekarang</button><p class="b-oto-info" data-oto-info aria-live="polite"></p></div>${metode.length ? '<p class="b-atau"><span>atau bayar manual</span></p>' : ''}` : ''}
    ${metode.length ? `<p class="b-langkah">Pilih cara bayar:</p>${tab}${metode.map(([k, , isi], i) => `<div class="b-panel-bayar" data-panel="${k}"${i ? ' hidden' : ''}>${isi}</div>`).join('')}` : ''}
    <p class="b-redup b-kecil">Bayar tepat ${rp(r.harga_rp)}. Biaya admin dari aplikasi bank/e-wallet pembayar (jika ada) ditanggung pembayar. Pesanan yang belum dibayar dalam 3 hari batal otomatis.</p>
    <form class="b-bukti" id="bBukti"><b>Sudah bayar? Kirim bukti bayar</b><small>Foto atau screenshot bukti transfer. Bukti tersimpan di sistem kami, jadi tidak hilang walau chat WhatsApp terhapus.</small>
      <label class="b-bukti-zona"><input type="file" name="foto" accept="image/*" required><span data-bukti-label>📷 Pilih foto bukti bayar</span><img data-bukti-pratinjau alt="" hidden></label>
      <button class="b-btn b-btn-utama" type="submit">Kirim bukti bayar</button><p class="b-bukti-info" data-bukti-info aria-live="polite"></p></form>
    ${T.catatan ? `<p class="b-redup">${esc(T.catatan)}</p>` : ''}
    <p class="b-redup">Kode aktivasi dikirim ke email <b>${esc(f.email)}</b> setelah pembayaran dicek. Bisa juga konfirmasi lewat WhatsApp.</p>
    <p class="b-redup b-kecil">Halaman ini tersimpan di perangkat Anda. Kalau sinyal putus atau halaman tertutup, buka lagi halaman ini lalu tekan <b>Lihat cara bayar</b>. Jangan pesan ulang.</p>
    <div class="b-aksi"><a class="b-btn b-btn-hijau" href="${esc(waLink(T.whatsapp, teks))}" target="_blank" rel="noopener">Konfirmasi lewat WhatsApp</a></div></div>`;
  if (T.qris) siapkanQrisNominal(r);
  $('#pesan').scrollIntoView({ block: 'start' });
}
document.addEventListener('click', async (e) => {
  const p = e.target.closest('[data-pilih]'); if (p) { VOUCHER = null; gambarForm(p.dataset.pilih); gambarRingkas(); }
  const s = e.target.closest('[data-salin]');
  if (s) { try { await navigator.clipboard.writeText(s.dataset.salin); toast('Tersalin'); } catch { toast(s.dataset.salin); } }
});
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'bForm') return;
  e.preventDefault();
  const fm = e.target, g = $('#bGalat'), b = $('#bKirim'), v = (n) => (fm.elements[n].value || '').trim();
  const f = { paket: fm.querySelector('input[name="paket"]:checked')?.value, klinik: v('klinik'), pemilik: v('pemilik'), wa: v('wa'), email: v('email'), kota: v('kota') };
  const wa = f.wa.replace(/[^0-9]/g, '');
  if (!fm.checkValidity() || wa.length < 9) { g.textContent = !fm.elements.setuju.checked ? 'Centang pernyataan di bawah form.' : wa.length < 9 && f.wa ? 'Nomor WhatsApp belum benar.' : 'Lengkapi semua isian (email harus valid).'; fm.reportValidity(); return; }
  const kodeV = (fm.elements.voucher?.value || '').trim().toUpperCase();
  if (kodeV && !(VOUCHER && VOUCHER.kode === kodeV && VOUCHER.paket === f.paket) && !(await cekVoucher())) { g.textContent = 'Periksa kode voucher, atau kosongkan isiannya.'; return; }
  g.textContent = ''; b.disabled = true; b.textContent = 'Mengirim…';
  try {
    const pd = T.paket.find((x) => x.kode === f.paket), dd = kodeV && VOUCHER ? VOUCHER.diskon_rp : 0;
    const r = DEMO ? { nomor: 'PSN-DEMO-' + Math.random().toString(36).slice(2, 6).toUpperCase(), paket: pd.nama, harga_rp: pd.harga_rp - dd, harga_normal_rp: pd.harga_rp, diskon_rp: dd, voucher: dd ? kodeV : null }
      : await rpc('buat_pesanan', { p_nama_klinik: f.klinik, p_nama_pemilik: f.pemilik, p_whatsapp: f.wa, p_email: f.email, p_kota: f.kota, p_paket_harga: f.paket, p_voucher: kodeV || null, p_sumber: 'website' + (document.referrer ? ' · ' + new URL(document.referrer).hostname : '') });
    gambarSukses(r, f);
  } catch (er) {
    const putus = !navigator.onLine || /fetch|network|jaringan|Failed/i.test(er.message || '');
    g.textContent = putus ? 'Koneksi terputus saat mengirim. Isian Anda tersimpan. Tunggu sinyal kembali lalu tekan Kirim pesanan lagi. Kalau ragu pesanan sudah masuk, tanyakan lewat WhatsApp dulu.' : er.message;
    b.disabled = false; b.textContent = 'Kirim pesanan';
  }
});

(async () => {
  try { T = DEMO ? DEMO_TOKO : await rpc('toko_publik'); } catch { T = null; }
  // V1.7.45: bayar otomatis lewat Midtrans (dinyalakan di Portal › Website & Toko › Pembayaran).
  if (T) { try { T.midtrans = DEMO ? new URLSearchParams(location.search).has('mt') : !!(await rpc('midtrans_publik')).aktif; } catch { T.midtrans = false; } }
  if (!T) { T = { buka: false, paket: [] }; $('#bPaket').innerHTML = '<p class="b-galat">Data toko belum bisa dimuat. Muat ulang halaman.</p>'; $('#bPesanIsi').innerHTML = ''; return; }
  // Paket produk yang dipilih (bawaan KGK Pro Dental). Produk lain yang memakai halaman ini: beli.html?p=<kode>.
  const prP = (T.produk || []).find((x) => x.kode === KODE_P);
  const kodeP = prP ? KODE_P : 'kgk-basic';
  T.paket = (T.paket || []).filter((x) => (x.produk || 'kgk-basic') === kodeP);
  if (prP && kodeP !== 'kgk-basic') sesuaikanProduk(prP);
  terapkanTema(); pasangSitus(T, { demo: DEMO }); gambarPaket();
  // V1.7.37: tabel perbandingan & galeri dari Portal › Produk.
  const pr = (T.produk || []).find((x) => x.kode === kodeP);
  if (pr && T.buka) { const bd = tabelBanding(pr, T.paket); if (bd) $('#bPaket').insertAdjacentHTML('afterend', bd); }
  if (pr) { const gl = galeriProduk(pr); if (gl) { $('#paket').insertAdjacentHTML('beforebegin', gl); pasangGaleri(); } }
  // V1.7.38: coba gratis N hari dan info potongan upgrade dari Lite.
  if (pr && T.buka) {
    const prT = { ...pr, status: 'TERSEDIA' }, up = infoUpgrade(prT, T.whatsapp ? waLink(T.whatsapp, 'Halo, saya sudah pakai ' + NAMA + ' Lite dan ingin upgrade ke paket langganan.') : '');
    if (up) ($('#paket .s-banding') || $('#bPaket')).insertAdjacentHTML('afterend', up);
    const cb = bagianCoba(prT);
    if (cb) { $('#pesan').insertAdjacentHTML('beforebegin', cb); const d = $('#bCobaDemo'), ht = $('.b-hero-tombol'); if (ht) ht.insertAdjacentHTML('afterbegin', `<a class="b-btn b-btn-putih" href="#coba-gratis">Coba gratis ${hariCoba(prT)} hari</a>`); if (d) { d.classList.replace('b-btn-putih', 'b-btn-kaca'); d.textContent = 'Lihat demo'; } }
    pasangCoba({ rpc, demo: DEMO });
  }
  document.querySelectorAll('#coba-gratis .muncul, .s-upgrade.muncul, .s-banding.muncul').forEach((e) => e.classList.add('tampak'));
  gambarForm(); gambarRingkas(); pulihkanDraf();
  const q = new URLSearchParams(location.search);
  if (q.get('bayar')) bukaTagihanAtauLunas(q.get('bayar'), q.get('wa') || '', q.get('transaction_status')); else tawarkanLanjutan(); document.querySelectorAll('#bPaket .b-kartu-paket').forEach((e) => e.classList.add('muncul', 'tampak'));
})();

// Etalase layar: tab + ganti otomatis tiap 4,5 detik (berhenti saat disentuh).
(() => {
  const tab = [...document.querySelectorAll('.b-tab [data-layar]')], img = [...document.querySelectorAll('#bLayar img')];
  let n = 0, jalan = !matchMedia('(prefers-reduced-motion: reduce)').matches, t;
  const pilih = (i) => { n = (i + tab.length) % tab.length; const k = tab[n].dataset.layar; tab.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.layar === k))); img.forEach((g) => g.classList.toggle('aktif', g.dataset.layar === k)); };
  tab.forEach((b, i) => b.addEventListener('click', () => { jalan = false; clearInterval(t); pilih(i); }));
  if (jalan) t = setInterval(() => { if (document.visibilityState === 'visible') pilih(n + 1); }, 4500);
})();
// Animasi muncul saat digulir.
(() => {
  const el = document.querySelectorAll('.muncul');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.forEach((e) => e.classList.add('tampak')); return; }
  const io = new IntersectionObserver((xs) => xs.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('tampak'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  el.forEach((e, i) => { e.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(e); });
})();
