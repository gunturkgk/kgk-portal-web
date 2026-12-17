// Portal Bisnis KGK · halaman admin (Super Admin).
// Data dibaca dari Supabase lewat RLS (hanya email di tabel admin_portal). Aksi memakai RPC admin_*.
// Buka dengan ?demo untuk melihat tampilan memakai data contoh tanpa login.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const DEMO = new URLSearchParams(location.search).has('demo');
// supabase-js 2.49.4 disalin ke vendor/ (UMD, window.supabase) supaya tidak bergantung CDN.
const createClient = DEMO ? null : window.supabase && window.supabase.createClient;
if (!DEMO && !createClient) document.getElementById('isi').innerHTML = '<div class="kosong">Pustaka Supabase gagal dimuat. Muat ulang halaman.</div>';
const sb = DEMO ? null : createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, detectSessionInUrl: true } });
const $ = (s) => document.querySelector(s);
const ZONA = 'Asia/Jakarta';

// ---------------------------------------------------------------- ikon
const P = {
  ringkasan: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  klinik: '<path d="M3 21h18M5 21V8l7-5 7 5v13M10 10h4M12 8v4"/>',
  pesanan: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0"/>',
  kunci: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  perisai: '<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>',
  uang: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
  kalender: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  denyut: '<path d="M2 12h4l3-8 4 16 3-8h6"/>',
  server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
  db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  surat: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.6 7.3L3 20l1.3-5.1A8.5 8.5 0 1 1 21 11.5z"/>',
  drive: '<path d="M22 12H2M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/><path d="M6 16h.01M10 16h.01"/>',
  centang: '<path d="M20 6 9 17l-5-5"/>',
  silang: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
  salin: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  kanan: '<path d="m9 18 6-6-6-6"/>',
  kiri: '<path d="m15 18-6-6 6-6"/>',
  peringatan: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
  tim: '<circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 4a4 4 0 0 1 0 8M22 21v-1a6 6 0 0 0-4-5.6"/>',
  gembok: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  mata: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  mataTutup: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  masuk: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
};
const ik = (n, cls = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${cls}">${P[n] || ''}</svg>`;
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------------------------------------------------------- format
const rp = (n) => (n == null ? '—' : 'Rp' + Number(n).toLocaleString('id-ID'));
const fmt = (d, opsi) => (d ? new Intl.DateTimeFormat('id-ID', { timeZone: ZONA, ...opsi }).format(new Date(d)) : '—');
const tgl = (d) => fmt(d, { day: 'numeric', month: 'short', year: 'numeric' });
const jamMenit = (d) => (d ? fmt(d, { hour: '2-digit', minute: '2-digit', hour12: false }).replace(':', '.') + ' WIB' : '—');
const tglJam = (d) => (d ? tgl(d) + ', ' + jamMenit(d) : '—');
function relatif(d) {
  if (!d) return 'Belum pernah';
  const hari = (k) => fmt(k, { year: 'numeric', month: '2-digit', day: '2-digit' });
  if (hari(d) === hari(Date.now())) return 'Hari ini ' + jamMenit(d);
  if (hari(d) === hari(Date.now() - 864e5)) return 'Kemarin ' + jamMenit(d);
  return tglJam(d);
}
const hariLagi = (tglStr) => (tglStr ? Math.ceil((new Date(tglStr + 'T23:59:59+07:00') - Date.now()) / 864e5) : null);
const mb = (n) => (n == null ? '—' : n >= 1024 ? (n / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' GB' : n + ' MB');

// ---------------------------------------------------------------- data contoh (mode demo)
function dataDemo() {
  const now = Date.now(), h = (j) => new Date(now - j * 36e5).toISOString(), d = (n) => new Date(now + n * 864e5).toISOString().slice(0, 10);
  const klinik = [
    { id: 'k1', nama: 'Klinik Gigi Harmoni', kota: 'Pontianak', nama_pemilik: 'drg. Sari', paket: 'PREMIUM', aktif_sampai: d(17), status_lisensi: 'AKTIF', instalasi_id: 'INS-4TQP-9MZA', versi: 'V1.6.711.117', lapor_terakhir: h(14), akun_aktif: 6, email_sisa: 88, drive_terpakai_mb: 2150, drive_kuota_mb: 15360, wa_sisa: 640, wa_aktif_sampai: d(40), trigger_jalan: 3, trigger_total: 3, kota_buka_terakhir: 'Pontianak', buka_luar_kota_7h: 0, bantuan_sampai: new Date(now + 18 * 36e5).toISOString(), dibuat_pada: h(900) },
    { id: 'k2', nama: 'Klinik Gigi Senyum Ceria', kota: 'Ketapang', nama_pemilik: 'drg. Budi', paket: 'PREMIUM', aktif_sampai: d(47), status_lisensi: 'AKTIF', instalasi_id: 'INS-7HQM-W2XK', versi: 'V1.6.711.110', lapor_terakhir: h(0.5), akun_aktif: 7, email_sisa: 74, drive_terpakai_mb: 1400, drive_kuota_mb: 15360, wa_sisa: 812, wa_aktif_sampai: d(19), trigger_jalan: 3, trigger_total: 3, kota_buka_terakhir: 'Surabaya', buka_luar_kota_7h: 3, dibuat_pada: h(1080) },
    { id: 'k3', nama: 'drg. Rani Dental Care', kota: 'Singkawang', nama_pemilik: 'drg. Rani', paket: 'PREMIUM', aktif_sampai: d(5), status_lisensi: 'AKTIF', instalasi_id: 'INS-2KFD-QW8N', versi: 'V1.6.711.117', lapor_terakhir: h(10), akun_aktif: 3, email_sisa: 95, drive_terpakai_mb: 640, drive_kuota_mb: 15360, wa_sisa: 38, wa_aktif_sampai: d(6), trigger_jalan: 3, trigger_total: 3, kota_buka_terakhir: 'Singkawang', buka_luar_kota_7h: 0, dibuat_pada: h(2000) },
    { id: 'k4', nama: 'Praktik Gigi Mutiara', kota: 'Sintang', nama_pemilik: 'drg. Ayu', paket: 'LITE', aktif_sampai: null, status_lisensi: 'AKTIF', instalasi_id: 'INS-8PLM-3RTA', versi: 'V1.6.711.112', lapor_terakhir: h(150), akun_aktif: 2, email_sisa: 12, drive_terpakai_mb: 310, drive_kuota_mb: 15360, wa_sisa: null, trigger_jalan: 2, trigger_total: 3, kota_buka_terakhir: 'Sintang', buka_luar_kota_7h: 0, dibuat_pada: h(2400) },
    { id: 'k5', nama: 'drg. Fajar', kota: 'Singkawang', nama_pemilik: 'drg. Fajar', paket: 'LITE', aktif_sampai: null, status_lisensi: 'AKTIF', instalasi_id: null, dibuat_pada: h(60) },
  ];
  const pesanan = [
    { id: 'p1', nomor: 'PSN-261217-7QKD', dibuat_pada: h(6.5), nama_klinik: 'Klinik Gigi Bahagia', nama_pemilik: 'drg. Lestari', kota: 'Sintang', whatsapp: '6281200000123', email: 'lestari@contoh.id', paket: 'PREMIUM', periode: 'TAHUNAN', harga_rp: 2990000, status: 'BARU' },
    { id: 'p2', nomor: 'PSN-261217-2MFA', dibuat_pada: h(11), nama_klinik: 'drg. Rani Dental Care', nama_pemilik: 'drg. Rani', kota: 'Singkawang', whatsapp: '6281200000456', email: 'rani@contoh.id', paket: 'PREMIUM', periode: 'BULANAN', harga_rp: 299000, status: 'BARU', klinik_id: 'k3' },
    { id: 'p3', nomor: 'PSN-261215-P4QZ', dibuat_pada: h(55), nama_klinik: 'drg. Fajar', nama_pemilik: 'drg. Fajar', kota: 'Singkawang', whatsapp: '6281200000789', email: 'fajar@contoh.id', paket: 'LITE', periode: null, harga_rp: 1250000, status: 'LUNAS', lunas_pada: h(54), klinik_id: 'k5' },
  ];
  const kode = [
    { id: 'c1', klinik_id: 'k5', akhiran: 'P4QZ', dibuat_pada: h(54), berlaku_sampai: new Date(now + 12 * 864e5).toISOString(), dipakai_pada: null, dicabut_pada: null },
    { id: 'c2', klinik_id: 'k2', akhiran: 'LCB8', dibuat_pada: h(1090), berlaku_sampai: h(800), dipakai_pada: h(1080), dicabut_pada: null },
  ];
  const bantuan = [{ id: 'a1', klinik_id: 'k1', diminta_pada: h(1.3), diminta_oleh: 'drg. Sari', alasan: 'Struk kasir tidak tercetak sejak update kemarin, printer 58 mm sudah dicek nyala.', berlaku_sampai: new Date(now + 18 * 36e5).toISOString(), dicabut_pada: null }];
  const audit = [
    { waktu: h(0.5), pelaku: 'INS-7HQM-W2XK', aksi: 'LAPOR', objek: null, klinik_id: 'k2' },
    { waktu: h(27), pelaku: 'INS-7HQM-W2XK', aksi: 'BUKA_LUAR_KOTA', objek: 'Surabaya', klinik_id: 'k2' },
    { waktu: h(1080), pelaku: 'INS-7HQM-W2XK', aksi: 'AKTIVASI', objek: 'KGK-…-LCB8', klinik_id: 'k2' },
  ];
  return { klinik, pesanan, kode, bantuan, audit, infra: { db_bytes: 40054784, baris: 4812, koneksi: 6, koneksi_maks: 60 }, latensi: 142,
    tim: [{ email: 'guntur@demo', nama: 'Guntur', peran: 'PEMILIK', aktif: true, sudah_daftar: true, terakhir_masuk: new Date().toISOString() }, { email: 'rina@contoh.id', nama: 'Rina (Admin Penjualan)', peran: 'STAF', aktif: true, sudah_daftar: true, terakhir_masuk: new Date(Date.now() - 864e5).toISOString() }, { email: 'dodi@contoh.id', nama: 'Dodi', peran: 'STAF', aktif: true, sudah_daftar: false, terakhir_masuk: null }] };
}

// ---------------------------------------------------------------- state & muat data
let S = null;
let email = '';
let namaAdmin = '';
let peran = '';
const pemilik = () => DEMO || peran === 'PEMILIK';

async function muat() {
  if (DEMO) { S = dataDemo(); return; }
  const t0 = performance.now();
  const infra = await sb.rpc('admin_status_infra');
  const latensi = Math.round(performance.now() - t0);
  const [k, p, c, b] = await Promise.all([
    sb.from('v_klinik').select('*').order('dibuat_pada', { ascending: false }),
    sb.from('pesanan').select('*').order('dibuat_pada', { ascending: false }).limit(100),
    sb.from('kode_aktivasi').select('id,klinik_id,akhiran,dibuat_pada,berlaku_sampai,dipakai_pada,dicabut_pada').order('dibuat_pada', { ascending: false }).limit(50),
    sb.from('akses_bantuan').select('*').is('dicabut_pada', null).gt('berlaku_sampai', new Date().toISOString()).order('diminta_pada', { ascending: false }),
  ]);
  const galat = [infra, k, p, c, b].find((r) => r.error);
  if (galat) throw galat.error;
  let tim = [];
  if (pemilik()) { const t = await sb.rpc('admin_daftar_tim'); if (t.error) throw t.error; tim = t.data || []; }
  S = { klinik: k.data, pesanan: p.data, kode: c.data, bantuan: b.data, audit: [], infra: infra.data, latensi, tim };
}

// ---------------------------------------------------------------- turunan
const namaKlinik = (id) => S.klinik.find((k) => k.id === id)?.nama || '—';
function peringatan() {
  const w = [];
  for (const k of S.klinik) {
    if (k.buka_luar_kota_7h > 0) w.push({ jenis: 'merah', ik: 'pin', judul: 'Peringatan Lokasi', teks: `${k.nama} terdaftar di ${k.kota}, tapi aplikasinya dibuka dari ${k.kota_buka_terakhir} ${k.buka_luar_kota_7h} kali minggu ini`, ke: '#klinik/' + k.id, tombol: 'Periksa' });
    const sisa = hariLagi(k.aktif_sampai);
    if (k.paket === 'PREMIUM' && sisa != null && sisa <= 7) w.push({ jenis: 'kuning', ik: 'jam', judul: 'Pengingat Langganan', teks: `${k.nama} · Premium ${sisa >= 0 ? 'habis ' + tgl(k.aktif_sampai) + ' (' + sisa + ' hari lagi)' : 'sudah lewat ' + -sisa + ' hari'}`, ke: '#klinik/' + k.id, tombol: 'Lihat' });
    if (k.instalasi_id && (!k.lapor_terakhir || Date.now() - new Date(k.lapor_terakhir) > 3 * 864e5)) w.push({ jenis: 'biru', ik: 'denyut', judul: 'Pengingat Laporan Klinik', teks: `${k.nama} tidak lapor sejak ${relatif(k.lapor_terakhir)}`, ke: '#klinik/' + k.id, tombol: 'Lihat' });
  }
  return w;
}
function statusChip(k) {
  if (!k.instalasi_id) return `<span class="chip kuning">${ik('kunci')}Belum aktif</span>`;
  if (k.buka_luar_kota_7h > 0) return `<span class="chip merah">${ik('pin')}Lokasi janggal</span>`;
  const s = k.status_lisensi;
  if (s === 'AKTIF') return `<span class="chip hijau">${ik('centang')}Aktif</span>`;
  if (s === 'TENGGANG') return `<span class="chip kuning">${ik('jam')}Tenggang</span>`;
  return `<span class="chip merah">${ik('silang')}${s === 'DICABUT' ? 'Dicabut' : 'Terbatas'}</span>`;
}
const produk = (k) => `<span class="chip ${k.paket === 'PREMIUM' ? 'biru' : 'abu'}">${ik('perisai')}${{ PREMIUM: 'Basic Premium', LITE: 'Basic Lite', DEMO: 'Demo', PENGEMBANG: 'Pengembang' }[k.paket] || k.paket}</span>`;

// ---------------------------------------------------------------- komponen
const strip = (w) => `<div class="strip ${w.jenis}"><span class="ik">${ik(w.ik)}</span><div><b>${esc(w.judul)}</b><small>${esc(w.teks)}</small></div><a class="btn" href="${w.ke}">${esc(w.tombol)}${ik('kanan')}</a></div>`;
const kartu = (ikon, judul, isi, ekstra = '', cls = '') => `<section class="kartu ${cls}"><div class="bar">${ik(ikon)}<h2>${esc(judul)}</h2>${ekstra}</div>${isi}</section>`;
const meter = (pct, warna) => `<div class="meter"><i style="width:${Math.max(2, Math.min(100, pct))}%;background:${warna}"></i></div>`;
const warnaPct = (sisaPct) => (sisaPct <= 10 ? 'var(--merah)' : sisaPct <= 25 ? '#c98a00' : 'var(--hijau)');

function tabelKlinik(daftar) {
  if (!daftar.length) return '<div class="kosong">Belum ada klinik. Klinik muncul setelah pesanan ditandai lunas.</div>';
  return `<div class="gulir"><table><thead><tr><th class="kiri">Klinik</th><th>Produk</th><th>Masa aktif</th><th>Versi</th><th>Lapor terakhir</th><th>Status</th></tr></thead><tbody>${daftar.map((k) =>
    `<tr class="klik" data-ke="#klinik/${esc(k.id)}"><td class="kiri"><b>${esc(k.nama)}</b><small>${esc(k.kota || '—')} · ${esc(k.nama_pemilik)}</small></td><td>${produk(k)}</td><td>${k.aktif_sampai ? 's.d. ' + tgl(k.aktif_sampai) : 'Permanen'}</td><td>${esc(k.versi || '—')}</td><td>${k.instalasi_id ? relatif(k.lapor_terakhir) : 'Belum aktif'}</td><td>${statusChip(k)}</td></tr>`).join('')}</tbody></table></div>`;
}

function panelKuota() {
  const inf = S.infra || {};
  const dbMb = (inf.db_bytes || 0) / 1048576, dbPct = (dbMb / 500) * 100;
  const aktif = S.klinik.filter((k) => k.instalasi_id);
  const minBy = (f) => aktif.filter((k) => k[f] != null).sort((a, b) => a[f] - b[f])[0];
  const em = minBy('email_sisa'), wa = minBy('wa_sisa');
  const dr = aktif.filter((k) => k.drive_terpakai_mb != null).sort((a, b) => b.drive_terpakai_mb / (b.drive_kuota_mb || 1) - a.drive_terpakai_mb / (a.drive_kuota_mb || 1))[0];
  const chip = (txt, j) => `<span class="chip ${j}">${esc(txt)}</span>`;
  const jml = (f, batas) => aktif.filter((k) => k[f] != null && k[f] <= batas).length;
  const emLow = jml('email_sisa', 20), waLow = jml('wa_sisa', 50);
  const trg = aktif.filter((k) => k.trigger_total && k.trigger_jalan < k.trigger_total).length;
  const isi = `<div class="kuota">
    <div><div class="judul"><span class="ik">${ik('db')}</span>Supabase Portal${chip(dbPct < 80 ? 'Sehat' : 'Hampir penuh', dbPct < 80 ? 'hijau' : 'merah')}</div>
      <div class="angka">${dbMb.toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB <small>/ 500 MB</small></div>${meter(dbPct, dbPct < 80 ? 'var(--hijau)' : 'var(--merah)')}
      <p>${Number(inf.baris || 0).toLocaleString('id-ID')} baris · ${inf.koneksi ?? '—'} / ${inf.koneksi_maks ?? '—'} koneksi · ${S.latensi} ms</p></div>
    <div><div class="judul"><span class="ik">${ik('surat')}</span>Kuota Email${chip(emLow ? emLow + ' menipis' : 'Aman', emLow ? 'kuning' : 'hijau')}</div>
      <div class="angka">${em ? em.email_sisa : '—'} <small>sisa terendah hari ini</small></div>${meter(em ? em.email_sisa : 0, warnaPct(em ? em.email_sisa : 100))}
      <p>${em ? esc(em.nama) + ' · Gmail biasa 100 penerima/hari' : 'Belum ada laporan klinik.'}</p></div>
    <div><div class="judul"><span class="ik">${ik('wa')}</span>WhatsApp (Fonnte)${chip(waLow ? waLow + ' hampir habis' : 'Aman', waLow ? 'merah' : 'hijau')}</div>
      <div class="angka">${wa ? wa.wa_sisa.toLocaleString('id-ID') : '—'} <small>kuota terendah</small></div>${meter(wa ? Math.min(100, wa.wa_sisa / 10) : 0, wa && wa.wa_sisa <= 50 ? 'var(--merah)' : 'var(--hijau)')}
      <p>${wa ? esc(wa.nama) + (wa.wa_aktif_sampai ? ' · aktif s.d. ' + tgl(wa.wa_aktif_sampai) : '') : 'Belum ada laporan WhatsApp.'}</p></div>
    <div><div class="judul"><span class="ik">${ik('drive')}</span>Google Drive${chip(dr && dr.drive_terpakai_mb / dr.drive_kuota_mb > 0.8 ? 'Hampir penuh' : 'Aman', dr && dr.drive_terpakai_mb / dr.drive_kuota_mb > 0.8 ? 'merah' : 'hijau')}</div>
      <div class="angka">${dr ? mb(dr.drive_terpakai_mb) : '—'} <small>/ ${dr ? mb(dr.drive_kuota_mb) : '—'} tertinggi</small></div>${meter(dr ? (dr.drive_terpakai_mb / dr.drive_kuota_mb) * 100 : 0, 'var(--hijau)')}
      <p>${dr ? esc(dr.nama) : 'Belum ada laporan Drive.'}</p></div></div>
    <div class="kaki-kuota"><span class="chip hijau">${ik('perisai')}Tanda tangan HMAC aktif</span><span>Trigger klinik: ${trg ? `<b style="color:var(--merah)">${trg} klinik ada trigger mati</b>` : 'semua jalan'}</span><span style="margin-left:auto">Angka dari laporan harian ${aktif.length} klinik · tanpa data pasien</span></div>`;
  return kartu('server', 'Status Infrastruktur & Pemakaian Kuota', isi, `<span class="pil-garis" style="cursor:default">${jamMenit(Date.now())}</span>`);
}

// ---------------------------------------------------------------- halaman
function sapaan() {
  const j = Number(fmt(Date.now(), { hour: '2-digit', hour12: false }));
  return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam';
}
function hero({ judul, sub, tombol = '', kpi = '' }) {
  return `<section class="hero"><span class="pil">${ik('kalender')}${fmt(Date.now(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><h1>${judul}</h1><p>${sub}</p>${tombol ? `<div class="baris-tombol">${tombol}</div>` : ''}${kpi ? `<div class="kpi">${kpi}</div>` : ''}</section>`;
}
const tileKpi = (ikon, nilai, label) => `<div><span class="ik">${ik(ikon)}</span><div style="min-width:0"><b>${nilai}</b><span>${esc(label)}</span></div></div>`;

function halRingkasan() {
  const aktif = S.klinik.filter((k) => k.instalasi_id && k.status_lisensi !== 'DICABUT').length;
  const bulanIni = fmt(Date.now(), { year: 'numeric', month: '2-digit' });
  const pendapatan = S.pesanan.filter((p) => p.status === 'LUNAS' && fmt(p.lunas_pada, { year: 'numeric', month: '2-digit' }) === bulanIni).reduce((a, p) => a + p.harga_rp, 0);
  const menunggu = S.pesanan.filter((p) => p.status === 'BARU').length;
  const kodeBelum = S.kode.filter((c) => !c.dipakai_pada && !c.dicabut_pada && new Date(c.berlaku_sampai) > Date.now()).length;
  const nama = namaAdmin || (email.split('@')[0] || 'Admin').replace(/^./, (c) => c.toUpperCase());
  return hero({
    judul: `${sapaan()}, ${esc(DEMO ? 'Guntur' : nama)}`,
    sub: `Portal Bisnis · ${aktif} klinik aktif, ${menunggu} pesanan menunggu dicek.`,
    tombol: `<a class="btn btn-putih" href="#pesanan">${ik('plus')}Buat Kode Aktivasi</a><a class="btn btn-kaca" href="#pesanan">${ik('uang')}Cek Pembayaran</a>${pemilik() ? `<a class="btn btn-kaca" href="#bantuan">${ik('perisai')}Akses Bantuan</a>` : ''}`,
    kpi: tileKpi('klinik', aktif, 'Klinik aktif') + tileKpi('uang', rp(pendapatan), 'Pendapatan bulan ini') + tileKpi('pesanan', menunggu, 'Pesanan menunggu cek') + tileKpi('kunci', kodeBelum, 'Kode belum dipakai'),
  }) + peringatan().map(strip).join('') + panelKuota() + kartu('klinik', 'Klinik Terbaru', tabelKlinik(S.klinik.slice(0, 6)), `<a class="pil-garis" href="#klinik">Semua ${S.klinik.length} klinik</a>`, 'tegas');
}

function halKlinik() {
  return hero({ judul: 'Klinik Pelanggan', sub: `${S.klinik.length} klinik terdaftar. Klik baris untuk melihat detail, lokasi dan kuota.` }) + kartu('klinik', 'Semua Klinik', tabelKlinik(S.klinik), '', 'tegas');
}

async function halDetail(id) {
  const k = S.klinik.find((x) => x.id === id);
  if (!k) return '<div class="kosong">Klinik tidak ditemukan.</div>';
  let audit = S.audit.filter((a) => a.klinik_id === id);
  if (!DEMO) {
    const r = await sb.from('audit').select('waktu,pelaku,aksi,objek').eq('klinik_id', id).order('waktu', { ascending: false }).limit(30);
    audit = r.data || [];
  }
  const sisa = hariLagi(k.aktif_sampai);
  const kpi = tileKpi('perisai', k.status_lisensi === 'AKTIF' ? 'Aktif' : esc(k.status_lisensi), k.aktif_sampai ? 's.d. ' + tgl(k.aktif_sampai) : 'Permanen') + tileKpi('denyut', esc(k.versi || '—'), 'Versi aplikasi') + tileKpi('jam', k.lapor_terakhir ? jamMenit(k.lapor_terakhir) : '—', 'Lapor terakhir') + tileKpi('klinik', (k.akun_aktif ?? '—') + ' akun', 'Pemakaian');
  const bantuan = S.bantuan.find((b) => b.klinik_id === id);
  const tombol = `${k.whatsapp ? `<a class="btn btn-kaca" target="_blank" rel="noopener" href="https://wa.me/${esc(k.whatsapp)}">${ik('wa')}WhatsApp</a>` : ''}${bantuan ? `<a class="btn btn-putih" href="#bantuan">${ik('perisai')}Masuk sebagai Super Admin</a>` : ''}`;
  const lokasi = `<div class="isi-kartu"><div class="data-grid"><span>Alamat aktivasi</span><b>${esc(k.alamat || k.kota || '—')}</b><span>Dibuka dari</span><b style="color:${k.buka_luar_kota_7h ? 'var(--merah)' : 'inherit'}">${esc(k.kota_buka_terakhir || '—')}${k.buka_luar_kota_7h ? ` · ${k.buka_luar_kota_7h} kali minggu ini` : ''}</b></div><p style="font-size:12px;color:var(--redup);margin:12px 0 0;display:flex;gap:8px">${ik('peringatan')}Perkiraan dari alamat internet bisa meleset satu kota. Pakai sebagai tanda waspada, lalu tanyakan ke Pemilik.</p></div>`;
  const data = `<div class="isi-kartu"><div class="data-grid"><span>ID instalasi</span><b>${esc(k.instalasi_id || 'Belum aktif')}</b><span>Pemilik</span><b>${esc(k.nama_pemilik)}</b><span>Kuota email</span><b>${k.email_sisa ?? '—'} sisa hari ini</b><span>Google Drive</span><b>${mb(k.drive_terpakai_mb)} dari ${mb(k.drive_kuota_mb)}</b><span>WhatsApp</span><b>${k.wa_sisa != null ? k.wa_sisa.toLocaleString('id-ID') + ' kuota' : '—'}${k.wa_aktif_sampai ? ' · aktif s.d. ' + tgl(k.wa_aktif_sampai) : ''}</b><span>Trigger</span><b style="color:${k.trigger_total && k.trigger_jalan < k.trigger_total ? 'var(--merah)' : 'var(--hijau)'}">${k.trigger_total ? k.trigger_jalan + ' dari ' + k.trigger_total + ' jalan' : '—'}</b></div></div>`;
  const riwayat = audit.length ? `<div class="isi-kartu daftar">${audit.map((a) => `<div><span class="waktu">${relatif(a.waktu)}</span><span class="ik">${ik('denyut')}</span><span>${esc(a.aksi.replace(/_/g, ' ').toLowerCase())}${a.objek ? ' · ' + esc(a.objek) : ''}</span></div>`).join('')}</div>` : '<div class="kosong">Belum ada riwayat.</div>';
  return `<a href="#klinik" style="display:inline-flex;align-items:center;gap:6px;font-weight:700">${ik('kiri')}Semua klinik</a>` + hero({ judul: esc(k.nama), sub: `${esc(k.alamat || k.kota || '')} · Pemilik ${esc(k.nama_pemilik)} · pelanggan sejak ${tgl(k.dibuat_pada)}`, tombol, kpi }) +
    (sisa != null && sisa <= 7 && k.paket === 'PREMIUM' ? strip({ jenis: 'kuning', ik: 'jam', judul: 'Langganan hampir habis', teks: `Premium berakhir ${tgl(k.aktif_sampai)}`, ke: '#pesanan', tombol: 'Pesanan' }) : '') +
    `<div class="grid-2"><div style="display:flex;flex-direction:column;gap:14px">${kartu('pin', 'Lokasi', lokasi)}${kartu('server', 'Data instalasi & kuota', data)}</div>${kartu('jam', 'Riwayat', riwayat)}</div>`;
}

function halPesanan() {
  const baru = S.pesanan.filter((p) => p.status === 'BARU');
  const p = baru[0];
  const formLunas = p ? `<div class="isi-kartu" style="background:#eef6fd;border-bottom:1px solid #c6dcf5"><small style="color:var(--aksi-teks);font-weight:700">${esc(p.nomor)} · masuk ${relatif(p.dibuat_pada)}</small><div style="font-size:20px;font-weight:800;color:var(--brand);margin-top:4px">${esc(p.nama_klinik)}</div><small style="color:var(--redup)">${esc(p.nama_pemilik)} · ${esc(p.kota || '')} · ${esc(p.whatsapp)} · ${esc(p.email)}</small><div style="display:flex;align-items:baseline;gap:12px;margin-top:10px"><b style="font-size:28px;color:var(--brand)">${rp(p.harga_rp)}</b><span>KGK Basic ${p.paket === 'LITE' ? 'Lite' : 'Premium · ' + (p.periode || '').toLowerCase()}</span></div></div>
    <form class="isi-kartu" id="formLunas" data-id="${esc(p.id)}" data-klinik="${esc(p.klinik_id || '')}"><div class="form"><label class="isian">Jumlah diterima<input name="jumlah" inputmode="numeric" required value="${p.harga_rp}"></label><label class="isian">Metode<select name="metode"><option value="TRANSFER">Transfer bank</option><option value="QRIS">QRIS</option><option value="TUNAI">Tunai</option></select></label><label class="isian">Ref. mutasi<input name="ref" maxlength="120" placeholder="mis. BCA 1712 0931"></label></div>
    <div class="baris-tombol"><button class="btn btn-utama" type="submit" style="flex:1">${ik('centang')}Tandai lunas dan buat kode</button></div></form>` : '<div class="kosong">Tidak ada pesanan yang menunggu dicek.</div>';
  const daftar = S.pesanan.length ? `<div class="gulir"><table><thead><tr><th class="kiri">Pesanan</th><th>Masuk</th><th>Paket</th><th class="kanan">Harga</th><th>Status</th></tr></thead><tbody>${S.pesanan.map((x) => `<tr><td class="kiri"><b>${esc(x.nama_klinik)}</b><small>${esc(x.nomor)}</small></td><td>${relatif(x.dibuat_pada)}</td><td>${x.paket === 'LITE' ? 'Lite' : 'Premium ' + (x.periode || '').toLowerCase()}</td><td class="kanan">${rp(x.harga_rp)}</td><td><span class="chip ${x.status === 'LUNAS' ? 'hijau' : x.status === 'BATAL' ? 'merah' : 'kuning'}">${x.status === 'LUNAS' ? 'Lunas' : x.status === 'BATAL' ? 'Batal' : 'Menunggu cek'}</span></td></tr>`).join('')}</tbody></table></div>` : '<div class="kosong">Belum ada pesanan dari website.</div>';
  const kode = S.kode.length ? `<div class="isi-kartu daftar">${S.kode.map((c) => {
    const st = c.dicabut_pada ? ['abu', 'Dicabut'] : c.dipakai_pada ? ['hijau', 'Dipakai'] : new Date(c.berlaku_sampai) < Date.now() ? ['abu', 'Kedaluwarsa'] : ['biru', 'Belum dipakai'];
    const cabut = st[1] === 'Belum dipakai' ? `<button class="btn btn-bahaya" style="min-height:36px" data-cabut="${esc(c.id)}">${ik('silang')}Cabut</button>` : '';
    return `<div><div style="flex:1"><b>${esc(namaKlinik(c.klinik_id))}</b><small style="display:block;font-size:12px;color:var(--redup)">KGK-…-${esc(c.akhiran)} · dibuat ${tgl(c.dibuat_pada)}</small></div><span class="chip ${st[0]}">${st[1]}</span>${cabut}</div>`;
  }).join('')}</div>` : '<div class="kosong">Belum ada kode aktivasi.</div>';
  return hero({ judul: 'Pesanan &amp; Kode Aktivasi', sub: 'Pembeli dari website. Cek mutasi rekening, tandai lunas, lalu kode aktivasi dibuat otomatis.' }) +
    (baru.length ? strip({ jenis: 'kuning', ik: 'uang', judul: 'Menunggu Cek Mutasi', teks: `${baru.length} pesanan menunggu. Cocokkan jumlah dan nama pengirim di mutasi rekening sebelum tandai lunas.`, ke: '#pesanan', tombol: 'Cek' }) : '') +
    `<div id="kodeBaru"></div><div class="grid-2">${kartu('pesanan', 'Cek Pembayaran', formLunas)}${kartu('kunci', 'Kode aktivasi terbaru', kode)}</div>` + kartu('pesanan', 'Semua Pesanan', daftar, '', 'tegas');
}

function halBantuan() {
  const isi = S.bantuan.length ? S.bantuan.map((b) => `<div class="isi-kartu" style="border-bottom:1px solid var(--garis)"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span class="chip hijau">${ik('perisai')}Izin aktif · sampai ${tglJam(b.berlaku_sampai)}</span><b style="font-size:17px;color:var(--brand)">${esc(namaKlinik(b.klinik_id))}</b></div><p style="margin:8px 0;color:var(--redup)">Dinyalakan ${esc(b.diminta_oleh)}, ${relatif(b.diminta_pada)} · akses penuh termasuk data pasien</p><div style="padding:12px 14px;border-radius:12px;background:#eef3f9">"${esc(b.alasan)}"</div><div class="baris-tombol"><button class="btn btn-utama" data-token="${esc(b.id)}">${ik('kunci')}Buat token masuk</button></div><div data-hasil="${esc(b.id)}"></div></div>`).join('') : '<div class="kosong">Tidak ada klinik yang sedang menyalakan Akses Bantuan.<br>Pemilik klinik menyalakannya dari aplikasi: Pengaturan › Akses Bantuan.</div>';
  return hero({ judul: 'Akses Bantuan', sub: 'Masuk ke aplikasi klinik sebagai Super Admin, hanya setelah Pemilik klinik menyalakan izinnya. Semua langkah tercatat dan bisa dibaca Pemilik.' }) +
    strip({ jenis: 'biru', ik: 'perisai', judul: 'Cara masuk', teks: 'Buat token, buka aplikasi klinik, tekan Masuk Tim KGK di layar login, lalu ketik tokennya. Token sekali pakai dan hangus 10 menit.', ke: '#bantuan', tombol: 'Oke' }) +
    kartu('perisai', 'Izin yang sedang aktif', isi, `<span class="pil-garis" style="cursor:default">${S.bantuan.length} aktif</span>`, 'tegas');
}

function halTim() {
  const sandi = kartu('gembok', 'Kata sandi saya', `<form class="isi-kartu" id="formSandi"><p style="margin:0;color:var(--redup)">Buat atau ganti kata sandi supaya bisa masuk langsung dengan email dan sandi, tanpa menunggu tautan email.</p><label class="isian">Sandi baru (minimal 8 karakter)<input type="password" name="sandi" minlength="8" required autocomplete="new-password"></label><label class="isian">Ulangi sandi baru<input type="password" name="ulang" minlength="8" required autocomplete="new-password"></label><button class="btn btn-utama" type="submit">${ik('gembok')}Simpan sandi</button></form>`);
  if (!pemilik()) return hero({ judul: 'Akun Saya', sub: `${esc(namaAdmin || email)} · Staf portal` }) + sandi;
  const baris = S.tim.length ? `<div class="gulir"><table><thead><tr><th class="kiri">Nama</th><th>Peran</th><th>Status</th><th>Terakhir masuk</th><th>Aksi</th></tr></thead><tbody>${S.tim.map((t) => {
    const st = !t.aktif ? ['abu', 'Nonaktif'] : t.sudah_daftar ? ['hijau', 'Aktif'] : ['kuning', 'Belum daftar'];
    const saya = t.email === email;
    const aksi = saya ? '<small>Akun kamu</small>' : `<div class="aksi-tim"><button class="btn btn-garis" data-tim-aktif="${esc(t.email)}" data-nama="${esc(t.nama)}" data-peran="${esc(t.peran)}" data-aktif="${t.aktif ? 1 : 0}">${t.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button> <button class="btn btn-bahaya" data-tim-hapus="${esc(t.email)}">${ik('silang')}Hapus</button></div>`;
    return `<tr><td class="kiri"><b>${esc(t.nama)}</b><small>${esc(t.email)}</small></td><td><span class="chip ${t.peran === 'PEMILIK' ? 'biru' : 'abu'}">${t.peran === 'PEMILIK' ? 'Pemilik' : 'Staf'}</span></td><td><span class="chip ${st[0]}">${st[1]}</span></td><td>${t.terakhir_masuk ? relatif(t.terakhir_masuk) : '—'}</td><td>${aksi}</td></tr>`;
  }).join('')}</tbody></table></div>` : '<div class="kosong">Belum ada anggota tim.</div>';
  const form = `<form class="isi-kartu" id="formTim"><label class="isian">Nama karyawan<input name="nama" required autocomplete="off"></label><label class="isian">Email karyawan<input type="email" name="email" required autocomplete="off"></label><label class="isian">Peran<select name="peran"><option value="STAF">Staf: klinik, pesanan, kode aktivasi</option><option value="PEMILIK">Pemilik: semua, termasuk Akses Bantuan dan Tim</option></select></label><button class="btn btn-utama" type="submit">${ik('plus')}Tambah ke tim</button><p style="margin:0;color:var(--redup);font-size:13px">Setelah ditambahkan, karyawan buka portal, pilih <b>Karyawan baru? Buat sandi</b>, lalu konfirmasi sekali lewat email.</p></form>`;
  return hero({ judul: 'Tim Portal', sub: 'Atur siapa saja yang boleh mengelola Portal Bisnis. Staf tidak bisa membuka Akses Bantuan (data pasien) dan menu Tim.' }) +
    `<div class="grid-2">${kartu('tim', 'Anggota tim', baris, `<span class="pil-garis" style="cursor:default">${S.tim.length} orang</span>`, 'tegas')}<div>${kartu('plus', 'Tambah karyawan', form)}${sandi}</div></div>`;
}

// ---------------------------------------------------------------- menu & router
const MENU_SEMUA = [
  ['ringkasan', 'ringkasan', 'Ringkasan'], ['klinik', 'klinik', 'Klinik'], ['pesanan', 'pesanan', 'Pesanan'], ['pesanan', 'kunci', 'Kode'], ['bantuan', 'perisai', 'Akses Bantuan'], ['tim', 'tim', 'Tim'],
];
function gambarMenu(aktif) {
  const lenc = { klinik: S ? S.klinik.length : 0, pesanan: S ? S.pesanan.filter((p) => p.status === 'BARU').length : 0, bantuan: S ? S.bantuan.length : 0 };
  const MENU = MENU_SEMUA.filter(([h]) => pemilik() || h !== 'bantuan');
  const item = (bawah) => MENU.map(([h, i, l], n) => {
    if (bawah && n === 3 && MENU.length > 5) return '';
    const cur = h === aktif && (n !== 3) ? ' aria-current="page"' : '';
    const L = n === 3 ? '' : lenc[h] ? `<span class="lencana ${h === 'pesanan' || h === 'bantuan' ? 'biru' : ''}">${lenc[h]}</span>` : '';
    const pisah = !bawah && h === 'tim' ? '<!--pisah-->' : '';
    return bawah ? `<a href="#${h}"${cur}><span class="tab">${ik(i)}</span>${l === 'Akses Bantuan' ? 'Bantuan' : l}${L}</a>` : pisah + `<a href="#${h}"${cur} title="${l}">${ik(i)}<span class="teks">${l}</span>${L}</a>`;
  }).join('');
  const grup = (t) => `<div class="grup">${t}</div>`;
  const semua = item(false).split('<!--pisah-->');
  $('#menu').innerHTML = grup('MENU UTAMA') + semua[0] + (semua[1] ? grup('PENGATURAN') + semua[1] : '') + `<div class="versi">Portal V1.0${DEMO ? ' · demo' : ''}</div>`;
  $('#menuBawah').innerHTML = item(true);
}

async function router() {
  if (!S) return;
  document.body.classList.remove('di-masuk');
  const [hal, id] = (location.hash.slice(1) || 'ringkasan').split('/');
  gambarMenu(hal);
  const isi = $('#isi');
  try {
    isi.innerHTML = hal === 'klinik' && id ? await halDetail(id) : hal === 'klinik' ? halKlinik() : hal === 'pesanan' ? halPesanan() : hal === 'bantuan' && pemilik() ? halBantuan() : hal === 'tim' ? halTim() : halRingkasan();
  } catch (e) { isi.innerHTML = `<div class="kosong">Gagal menampilkan halaman: ${esc(e.message)}</div>`; }
  window.scrollTo(0, 0);
}

// tombol intip sandi untuk semua kolom sandi
function pasangIntip(akar = document) {
  akar.querySelectorAll('input[type=password]:not([data-intip])').forEach((inp) => {
    inp.dataset.intip = '1';
    const w = document.createElement('span'); w.className = 'sandi-bungkus';
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'intip'; b.setAttribute('aria-label', 'Lihat sandi'); b.innerHTML = ik('mata');
    b.onclick = () => { const lihat = inp.type === 'password'; inp.type = lihat ? 'text' : 'password'; b.innerHTML = ik(lihat ? 'mataTutup' : 'mata'); b.setAttribute('aria-label', lihat ? 'Sembunyikan sandi' : 'Lihat sandi'); };
    w.appendChild(b);
  });
}
new MutationObserver(() => pasangIntip()).observe(document.getElementById('isi'), { childList: true, subtree: true });

// ---------------------------------------------------------------- aksi
function toast(teks, galat = false) {
  const t = $('#toast'); t.textContent = teks; t.className = 'toast' + (galat ? ' galat' : ''); t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 4000);
}
async function rpc(nama, arg) {
  if (DEMO) throw new Error('Mode demo: aksi tidak disimpan.');
  const r = await sb.rpc(nama, arg);
  if (r.error) throw new Error(r.error.message);
  return r.data;
}
document.addEventListener('click', async (e) => {
  const tr = e.target.closest('tr[data-ke]');
  if (tr) { location.hash = tr.dataset.ke; return; }
  const cabut = e.target.closest('[data-cabut]');
  if (cabut) {
    if (!confirm('Cabut kode ini? Kode yang dicabut tidak bisa dipakai lagi.')) return;
    try { await rpc('admin_cabut_kode', { p_kode: cabut.dataset.cabut }); toast('Kode dicabut.'); await muat(); router(); } catch (er) { toast(er.message, true); }
    return;
  }
  const tok = e.target.closest('[data-token]');
  if (tok) {
    tok.disabled = true;
    try {
      const h = await rpc('admin_buat_token_bantuan', { p_akses: tok.dataset.token });
      document.querySelector(`[data-hasil="${tok.dataset.token}"]`).innerHTML = `<div class="hero" style="margin-top:12px;padding:18px"><span class="pil">${ik('kunci')}Token sekali pakai · hangus ${jamMenit(h.berlaku_sampai)}</span><div class="kode-besar" style="font-size:34px;letter-spacing:.12em">${esc(h.token)}</div></div>`;
    } catch (er) { toast(er.message, true); }
    tok.disabled = false;
  }
  const ta = e.target.closest('[data-tim-aktif]');
  if (ta) {
    try { await rpc('admin_simpan_tim', { p_email: ta.dataset.timAktif, p_nama: ta.dataset.nama, p_peran: ta.dataset.peran, p_aktif: ta.dataset.aktif !== '1' }); toast('Status anggota diperbarui.'); await muat(); router(); } catch (er) { toast(er.message, true); }
    return;
  }
  const th = e.target.closest('[data-tim-hapus]');
  if (th) {
    if (!confirm('Hapus ' + th.dataset.timHapus + ' dari tim portal?')) return;
    try { await rpc('admin_hapus_tim', { p_email: th.dataset.timHapus }); toast('Anggota dihapus dari tim.'); await muat(); router(); } catch (er) { toast(er.message, true); }
    return;
  }
  const salin = e.target.closest('[data-salin]');
  if (salin) { await navigator.clipboard.writeText(salin.dataset.salin); toast('Kode disalin.'); }
});
document.addEventListener('submit', async (e) => {
  if (e.target.id === 'formTim') {
    e.preventDefault();
    const f = e.target;
    try { await rpc('admin_simpan_tim', { p_email: f.email.value.trim(), p_nama: f.nama.value.trim(), p_peran: f.peran.value, p_aktif: true }); toast(f.nama.value.trim() + ' ditambahkan ke tim.'); await muat(); router(); } catch (er) { toast(er.message, true); }
    return;
  }
  if (e.target.id === 'formSandi') {
    e.preventDefault();
    const f = e.target;
    if (f.sandi.value !== f.ulang.value) { toast('Sandi dan ulangannya tidak sama.', true); return; }
    if (DEMO) { toast('Mode demo: sandi tidak disimpan.', true); return; }
    const r = await sb.auth.updateUser({ password: f.sandi.value });
    if (r.error) toast('Gagal simpan sandi: ' + r.error.message, true); else { f.reset(); toast('Sandi tersimpan. Lain kali masuk pakai email dan sandi ini.'); }
    return;
  }
  if (e.target.id !== 'formLunas') return;
  e.preventDefault();
  const f = e.target, btn = f.querySelector('button[type=submit]');
  const jumlah = Number(String(f.jumlah.value).replace(/[^0-9]/g, ''));
  if (!jumlah) { toast('Isi jumlah yang diterima.', true); return; }
  btn.disabled = true;
  try {
    const hasil = await rpc('admin_tandai_lunas', { p_pesanan: f.dataset.id, p_jumlah: jumlah, p_metode: f.metode.value, p_diterima: fmt(Date.now(), { year: 'numeric', month: '2-digit', day: '2-digit' }).split('/').reverse().join('-'), p_referensi: f.ref.value || null });
    let kodeHtml = '';
    if (!hasil.perpanjangan) {
      const k = await rpc('admin_buat_kode', { p_klinik: hasil.klinik_id, p_bulan: 12, p_hari_berlaku: 14 });
      kodeHtml = `<section class="hero"><span class="pil">${ik('kunci')}Kode siap · ${esc(k.klinik)}</span><div class="kode-besar">${esc(k.kode)}</div><p>Kode tampil sekali. Portal hanya menyimpan sidiknya. Berlaku sampai ${tglJam(k.berlaku_sampai)} dan hanya untuk satu instalasi.</p><div class="baris-tombol"><button class="btn btn-putih" data-salin="${esc(k.kode)}">${ik('salin')}Salin</button></div></section>`;
    }
    await muat(); await router();
    if (kodeHtml) $('#kodeBaru').innerHTML = kodeHtml;
    toast(hasil.perpanjangan ? 'Lunas. Masa aktif klinik diperpanjang.' : 'Lunas. Kode aktivasi dibuat.');
  } catch (er) { toast(er.message, true); btn.disabled = false; }
});

// ---------------------------------------------------------------- login
function halMasuk(pesan = '', mode = 'sandi') {
  document.body.classList.add('di-masuk');
  $('#menu').innerHTML = ''; $('#menuBawah').innerHTML = '';
  const err = pesan ? `<p style="margin:0;color:var(--merah)">${esc(pesan)}</p>` : '';
  const emailIn = `<label class="isian">Email<input type="email" name="email" required autocomplete="email"></label>`;
  const isi = {
    sandi: ['Masuk Portal Bisnis', `${emailIn}<label class="isian">Kata sandi<input type="password" name="sandi" required autocomplete="current-password"></label><button class="btn btn-utama" type="submit">${ik('masuk')}Masuk</button>${err}<div class="tautan-masuk"><a href="#" data-mode="tautan">Lupa sandi? Masuk lewat tautan email</a><a href="#" data-mode="daftar">Karyawan baru? Buat sandi</a></div>`],
    tautan: ['Masuk lewat tautan email', `<p style="margin:0;color:var(--redup)">Kami kirim tautan masuk ke email kamu. Setelah masuk, buat sandi di menu Tim supaya lain kali bisa langsung masuk.</p>${emailIn}<button class="btn btn-utama" type="submit">${ik('surat')}Kirim tautan masuk</button>${err}<div class="tautan-masuk"><a href="#" data-mode="sandi">Kembali ke masuk dengan sandi</a></div>`],
    daftar: ['Buat sandi karyawan', `<p style="margin:0;color:var(--redup)">Untuk email yang sudah ditambahkan Pemilik ke Tim. Kami kirim satu email konfirmasi, klik sekali, lalu kamu bisa masuk dengan sandi ini.</p>${emailIn}<label class="isian">Sandi baru (minimal 8 karakter)<input type="password" name="sandi" minlength="8" required autocomplete="new-password"></label><button class="btn btn-utama" type="submit">${ik('gembok')}Buat sandi</button>${err}<div class="tautan-masuk"><a href="#" data-mode="sandi">Sudah punya sandi? Masuk</a></div>`],
  }[mode];
  $('#isi').innerHTML = `<div class="masuk">${kartu(mode === 'daftar' ? 'gembok' : 'masuk', isi[0], `<form class="isi-kartu" id="formMasuk">${isi[1]}<a href="?demo" style="font-weight:700">Lihat mode demo dengan data contoh</a></form>`, '', 'tegas')}</div>`;
  $('#isi').querySelectorAll('[data-mode]').forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); halMasuk('', a.dataset.mode); }));
  $('#formMasuk').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target, em = f.email.value.trim().toLowerCase(), btn = f.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      if (mode === 'sandi') {
        const r = await sb.auth.signInWithPassword({ email: em, password: f.sandi.value });
        if (r.error) throw new Error(/Invalid login/i.test(r.error.message) ? 'Email atau sandi salah. Belum punya sandi? Masuk lewat tautan email dulu.' : /not confirmed/i.test(r.error.message) ? 'Email belum dikonfirmasi. Cek email konfirmasi dari Supabase (juga Spam).' : r.error.message);
        return mulaiSesi();
      }
      if (mode === 'tautan') {
        const r = await sb.auth.signInWithOtp({ email: em, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } });
        if (r.error) throw new Error('Gagal kirim tautan: ' + r.error.message);
        toast('Tautan masuk dikirim ke ' + em + '. Cek email kamu (juga folder Spam).');
      } else {
        const r = await sb.auth.signUp({ email: em, password: f.sandi.value, options: { emailRedirectTo: location.origin + location.pathname } });
        if (r.error) throw new Error(/already/i.test(r.error.message) ? 'Email ini sudah punya akun. Masuk dengan sandi, atau pakai Lupa sandi.' : 'Gagal buat sandi: ' + r.error.message);
        if (r.data.session) return mulaiSesi();
        toast('Cek email ' + em + ' dan klik tautan konfirmasi (juga folder Spam). Setelah itu masuk dengan sandimu.');
      }
    } catch (er) { toast(er.message, true); }
    btn.disabled = false;
  });
}

async function mulai() {
  setInterval(jam, 1000); jam();
  $('#tombolMuat').onclick = async () => { try { await muat(); router(); toast('Data diperbarui.'); } catch (e) { toast(e.message, true); } };
  if (DEMO) { email = 'guntur@demo'; tampilAkun(); await muat(); return router(); }
  const { data } = await sb.auth.getSession();
  if (!data.session) return halMasuk();
  return mulaiSesi();
}
async function mulaiSesi() {
  const { data } = await sb.auth.getSession();
  email = (data.session && data.session.user.email || '').toLowerCase();
  const saya = await sb.rpc('admin_saya');
  if (saya.error) { await sb.auth.signOut(); return halMasuk(/Hanya admin/.test(saya.error.message) ? 'Email ini belum terdaftar di Tim Portal atau belum dikonfirmasi. Hubungi Pemilik.' : saya.error.message); }
  namaAdmin = saya.data.nama || ''; peran = saya.data.peran || 'STAF';
  tampilAkun();
  $('#tombolKeluar').onclick = async () => { await sb.auth.signOut(); S = null; location.hash = ''; location.reload(); };
  try { await muat(); } catch (e) { return halMasuk(/Hanya admin/.test(e.message) ? 'Email ini bukan admin portal.' : e.message); }
  router();
}
function tampilAkun() {
  $('#akun').hidden = false;
  $('#akunInisial').textContent = (email[0] || 'A').toUpperCase();
  $('#akunNama').textContent = DEMO ? 'Guntur (demo)' : namaAdmin || email.split('@')[0];
  $('#akunPeran').textContent = pemilik() ? 'Pemilik · Super Admin' : 'Staf portal';
}
function jam() {
  $('#jamAngka').textContent = fmt(Date.now(), { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).replace(/:/g, '.');
  $('#jamTanggal').textContent = fmt(Date.now(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
window.addEventListener('hashchange', router);
mulai().catch((e) => { console.error(e); $('#isi').innerHTML = `<div class="kosong">Portal gagal dibuka: ${esc(e.message || e)}</div>`; });
