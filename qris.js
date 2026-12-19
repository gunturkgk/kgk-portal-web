// V1.7.7: QRIS dengan nominal otomatis.
// Payload QRIS statis dibaca dari gambar QRIS toko (di browser pembeli), lalu diubah menjadi QRIS dinamis
// (tag 01 = "12", tag 54 = nominal, CRC tag 63 dihitung ulang). Kalau gambar tidak terbaca, halaman memakai QRIS statis.
import qrcode from './vendor/qrcode.mjs?v=2.0.4';

export function crc16(s) {
  let c = 0xffff;
  for (let i = 0; i < s.length; i++) {
    c ^= s.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, '0');
}
export function uraiTlv(s) {
  const out = [];
  for (let i = 0; i < s.length;) {
    const tag = s.slice(i, i + 2), n = Number(s.slice(i + 2, i + 4));
    if (!/^\d{2}$/.test(tag) || !/^\d{2}$/.test(s.slice(i + 2, i + 4)) || i + 4 + n > s.length) return null;
    out.push([tag, s.slice(i + 4, i + 4 + n)]); i += 4 + n;
  }
  return out;
}
const tlv = (t, v) => t + String(v.length).padStart(2, '0') + v;
export function qrisSah(s) {
  if (typeof s !== 'string' || !s.startsWith('000201') || s.length < 30) return false;
  const d = uraiTlv(s); if (!d || d[d.length - 1][0] !== '63') return false;
  return crc16(s.slice(0, -4)) === s.slice(-4).toUpperCase() && d.some(([t]) => t === '58') && d.some(([t]) => t === '59');
}
// nominal: rupiah bulat (bilangan bulat positif).
export function qrisDinamis(statis, nominal) {
  if (!qrisSah(statis) || !Number.isSafeInteger(nominal) || nominal <= 0) return null;
  const d = uraiTlv(statis).filter(([t]) => !['54', '55', '56', '57', '63'].includes(t)).map(([t, v]) => (t === '01' ? [t, '12'] : [t, v]));
  if (!d.some(([t]) => t === '01')) d.splice(1, 0, ['01', '12']);
  d.push(['54', String(nominal)]);
  d.sort((a, b) => Number(a[0]) - Number(b[0]));
  const isi = d.map(([t, v]) => tlv(t, v)).join('') + '6304';
  return isi + crc16(isi);
}
function muatJsQR() {
  if (window.jsQR) return Promise.resolve(window.jsQR);
  return new Promise((ok, gagal) => { const s = document.createElement('script'); s.src = './vendor/jsQR.js?v=1.4.0'; s.onload = () => ok(window.jsQR); s.onerror = gagal; document.head.appendChild(s); });
}
export async function bacaQris(src) {
  const jsQR = await muatJsQR();
  const img = await new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = gagal; i.src = src; });
  for (const lebar of [img.naturalWidth, 1000, 700]) {
    const k = lebar / img.naturalWidth, c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    const h = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'attemptBoth' });
    if (h && qrisSah(h.data)) return h.data;
  }
  return null;
}
export function gambarQr(teks) {
  const q = qrcode(0, 'M'); q.addData(teks); q.make();
  return q.createDataURL(8, 4);
}
export const namaMerchant = (s) => ((uraiTlv(s) || []).find(([t]) => t === '59') || [])[1] || '';
