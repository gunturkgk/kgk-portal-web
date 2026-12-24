// V1.7.33: konten website dari Portal (toko_publik().situs): banner promo + hitung mundur, jam CS di tombol WhatsApp,
// judul/deskripsi SEO, pemantau pengunjung (Google Analytics / Meta Pixel), testimoni, galeri dan tanya jawab.
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const URL_GAMBAR = /^(https:\/\/kpduxeprdxwjognwoetm\.supabase\.co\/storage\/v1\/object\/public\/situs\/[A-Za-z0-9/_.-]+(\?v=\d+)?|data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+|\.\/gambar\/[a-z0-9-]+\.webp)$/;
const gambarOk = (u) => URL_GAMBAR.test(u || '');

function sekarangWib() {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const g = (t) => (p.find((x) => x.type === t) || {}).value;
  return { hari: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), menit: Number(g('hour')) * 60 + Number(g('minute')) };
}
const keMenit = (s) => { const [h, m] = String(s || '0:0').split(':').map(Number); return h * 60 + m; };
export function statusCs(j) {
  if (!j || !Array.isArray(j.hari)) return null;
  const n = sekarangWib(), h = j.hari[n.hari] || {};
  const buka = h.buka && n.menit >= keMenit(h.dari) && n.menit < keMenit(h.sampai);
  let berikut = '';
  if (!buka) for (let i = 0; i < 8; i++) { const d = (n.hari + i) % 7, x = j.hari[d]; if (x && x.buka && (i > 0 || n.menit < keMenit(x.dari))) { berikut = (i === 0 ? 'hari ini' : i === 1 ? 'besok' : HARI[d]) + ' ' + x.dari.replace(':', '.'); break; } }
  return { buka, jam: h.buka ? `${h.dari.replace(':', '.')}–${h.sampai.replace(':', '.')} WIB` : 'Libur', berikut };
}

function pasangBanner(b) {
  if (!b || !b.teks || document.getElementById('sBanner')) return;
  const kunci = 'kgk-banner-tutup:' + b.teks;
  try { if (sessionStorage.getItem(kunci)) return; } catch (_) {}
  const sampai = b.sampai ? new Date(b.sampai).getTime() : 0;
  if (sampai && sampai <= Date.now()) return;
  const d = document.createElement('div'); d.id = 'sBanner'; d.className = 's-banner w-' + (b.warna || 'merah'); d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Promo');
  const link = b.link && /^(https:\/\/|[A-Za-z0-9_./?=&#-]+$)/.test(b.link) ? b.link : '';
  d.innerHTML = `<div class="s-banner-isi"><span class="s-banner-teks">${esc(b.teks)}</span>${sampai && b.hitung !== false ? '<span class="s-hitung" aria-live="off"></span>' : ''}${link && b.tombol ? `<a class="s-banner-tombol" href="${esc(link)}"${/^https:/.test(link) ? ' target="_blank" rel="noopener"' : ''}>${esc(b.tombol)}</a>` : ''}</div><button type="button" class="s-banner-x" aria-label="Tutup promo">×</button>`;
  document.body.prepend(d);
  d.querySelector('.s-banner-x').onclick = () => { d.remove(); try { sessionStorage.setItem(kunci, '1'); } catch (_) {} };
  const h = d.querySelector('.s-hitung');
  if (h) {
    const dua = (n) => String(n).padStart(2, '0');
    const jalan = () => {
      const s = Math.max(0, Math.floor((sampai - Date.now()) / 1000));
      if (!s) { d.remove(); clearInterval(t); return; }
      const hr = Math.floor(s / 86400), j = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), dt = s % 60;
      h.innerHTML = (hr ? `<b>${hr}</b><small>hari</small>` : '') + `<b>${dua(j)}</b><small>jam</small><b>${dua(m)}</b><small>mnt</small><b>${dua(dt)}</b><small>dtk</small>`;
    };
    const t = setInterval(jalan, 1000); jalan();
  }
}

function pasangJamCs(j) {
  const st = statusCs(j), a = document.getElementById('bWaMelayang');
  if (!st || !a || a.hidden || document.getElementById('sJamCs')) return;
  const el = document.createElement('div'); el.id = 'sJamCs'; el.className = 's-jam-cs' + (st.buka ? ' buka' : '');
  el.innerHTML = st.buka ? `<i></i><span><b>CS online</b><small>Hari ini ${esc(st.jam)}</small></span>` : `<i></i><span><b>Di luar jam kerja</b><small>Pesan dibalas ${esc(st.berikut || 'saat jam kerja')}${j.catatan ? ' · ' + esc(j.catatan) : ''}</small></span>`;
  a.insertAdjacentElement('beforebegin', el);
  const tutup = document.createElement('button'); tutup.type = 'button'; tutup.className = 's-jam-x'; tutup.setAttribute('aria-label', 'Sembunyikan'); tutup.textContent = '×';
  tutup.onclick = () => el.remove(); el.append(tutup);
}

function setMeta(nama, isi, prop) {
  if (!isi) return;
  const sel = prop ? `meta[property="${nama}"]` : `meta[name="${nama}"]`;
  let m = document.head.querySelector(sel);
  if (!m) { m = document.createElement('meta'); m.setAttribute(prop ? 'property' : 'name', nama); document.head.append(m); }
  m.setAttribute('content', isi);
}
function pasangSeo(seo) {
  if (!seo) return;
  if (seo.judul) { document.title = seo.judul; setMeta('og:title', seo.judul, true); }
  if (seo.deskripsi) { setMeta('description', seo.deskripsi); setMeta('og:description', seo.deskripsi, true); }
  if (gambarOk(seo.gambar) && !/^data:/.test(seo.gambar)) setMeta('og:image', seo.gambar, true);
}

function pasangPemantau(an) {
  if (!an || window.__kgkPemantau) return; window.__kgkPemantau = true;
  if (/^G-[A-Z0-9]{4,15}$/.test(an.ga || '')) {
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + an.ga; document.head.append(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', an.ga, { anonymize_ip: true });
  }
  if (/^\d{8,20}$/.test(an.pixel || '')) {
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', an.pixel); window.fbq('track', 'PageView');
  }
}

// Dipanggil setiap halaman setelah toko_publik dimuat. seo: true hanya di halaman depan.
export function pasangSitus(T, { demo = false, seo = false } = {}) {
  const s = (T && T.situs) || {};
  try { pasangBanner(s.banner); } catch (e) { console.warn('banner', e); }
  try { pasangJamCs(s.jam_cs); } catch (e) { console.warn('jam cs', e); }
  if (seo) try { pasangSeo(s.seo); } catch (e) { console.warn('seo', e); }
  if (!demo) try { pasangPemantau(s.analitik); } catch (e) { console.warn('pemantau', e); }
}

export function bagianTestimoni(T) {
  const L = (((T && T.situs) || {}).testimoni || []).filter((x) => x && x.isi);
  if (!L.length) return '';
  const rata = (L.reduce((a, x) => a + (x.bintang || 5), 0) / L.length).toFixed(1).replace('.', ',');
  return `<section class="b-bagian" id="testimoni"><span class="b-label muncul">TESTIMONI</span><h2 class="muncul">Kata mereka yang sudah memakai</h2>
    <p class="b-pengantar muncul"><span class="s-bintang">★★★★★</span> Rata-rata ${rata} dari ${L.length} ulasan</p>
    <div class="s-testi-grid">${L.map((x) => `<figure class="s-testi muncul"><span class="s-bintang" aria-label="${x.bintang || 5} dari 5 bintang">${'★'.repeat(x.bintang || 5)}<i>${'★'.repeat(5 - (x.bintang || 5))}</i></span>
      <blockquote>${esc(x.isi)}</blockquote><figcaption>${gambarOk(x.foto) ? `<img src="${esc(x.foto)}" alt="" loading="lazy" width="44" height="44">` : `<span class="s-inisial">${esc((x.nama || '?').replace(/^(drg?|dr)\.?\s*/i, '').slice(0, 1).toUpperCase())}</span>`}<span><b>${esc(x.nama || 'Pengguna')}</b>${x.peran ? `<small>${esc(x.peran)}</small>` : ''}</span></figcaption></figure>`).join('')}</div></section>`;
}

export function bagianGaleri(T) {
  const L = (((T && T.situs) || {}).galeri || []).filter((x) => gambarOk(x.url));
  if (!L.length) return '';
  return `<section class="b-bagian k-latar" id="galeri"><span class="b-label muncul">GALERI</span><h2 class="muncul">Lihat tampilan aplikasinya</h2>
    <div class="s-galeri muncul" data-s-galeri><div class="s-galeri-jalur">${L.map((x, i) => `<figure class="s-slide"><img src="${esc(x.url)}" alt="${esc(x.teks || 'Tampilan aplikasi ' + (i + 1))}" loading="lazy">${x.teks ? `<figcaption>${esc(x.teks)}</figcaption>` : ''}</figure>`).join('')}</div>
    ${L.length > 1 ? `<button type="button" class="s-geser kiri" data-s-geser="-1" aria-label="Sebelumnya">‹</button><button type="button" class="s-geser kanan" data-s-geser="1" aria-label="Berikutnya">›</button><div class="s-titik">${L.map((_, i) => `<button type="button" data-s-titik="${i}" aria-label="Gambar ${i + 1}"${i ? '' : ' class="on"'}></button>`).join('')}</div>` : ''}</div></section>`;
}
export function pasangGaleri() { document.querySelectorAll('[data-s-galeri]').forEach(pasangSatuGaleri); }
function pasangSatuGaleri(g) {
  if (g.dataset.siap) return; g.dataset.siap = '1';
  const jalur = g.querySelector('.s-galeri-jalur'), titik = [...g.querySelectorAll('[data-s-titik]')], n = jalur.children.length;
  let i = 0, t = 0;
  const ke = (x) => { i = (x + n) % n; jalur.scrollTo({ left: jalur.children[i].offsetLeft - jalur.offsetLeft, behavior: 'smooth' }); titik.forEach((b, k) => b.classList.toggle('on', k === i)); };
  const otomatis = () => { clearInterval(t); if (n > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) t = setInterval(() => ke(i + 1), 5000); };
  g.addEventListener('click', (e) => { const a = e.target.closest('[data-s-geser]'), b = e.target.closest('[data-s-titik]'); if (a) ke(i + Number(a.dataset.sGeser)); if (b) ke(Number(b.dataset.sTitik)); otomatis(); });
  jalur.addEventListener('scroll', () => { const k = Math.round(jalur.scrollLeft / Math.max(1, jalur.clientWidth)); if (k !== i && k < n) { i = k; titik.forEach((b, x) => b.classList.toggle('on', x === i)); } }, { passive: true });
  g.addEventListener('pointerenter', () => clearInterval(t)); g.addEventListener('pointerleave', otomatis);
  otomatis();
}

export function daftarFaq(T, bawaan) {
  const L = (((T && T.situs) || {}).faq || []).filter((x) => x && x.tanya && x.jawab);
  return L.length ? L.map((x) => [esc(x.tanya), esc(x.jawab).replace(/\n/g, '<br>')]) : bawaan;
}

// V1.7.37: galeri screenshot & tabel perbandingan paket per produk (Portal › Produk › Ubah produk).
export function galeriProduk(p) {
  const L = (((p && p.ekstra) || {}).galeri || []).filter((x) => gambarOk(x.url));
  if (!L.length) return '';
  return `<section class="b-bagian" id="galeri-produk"><span class="b-label muncul">TAMPILAN</span><h2 class="muncul">Lihat aplikasinya</h2>
    <div class="s-galeri muncul" data-s-galeri><div class="s-galeri-jalur">${L.map((x, i) => `<figure class="s-slide"><img src="${esc(x.url)}" alt="${esc(x.judul || 'Tampilan ' + p.nama + ' ' + (i + 1))}" loading="lazy">${x.judul ? `<figcaption>${esc(x.judul)}</figcaption>` : ''}</figure>`).join('')}</div>
    ${L.length > 1 ? `<button type="button" class="s-geser kiri" data-s-geser="-1" aria-label="Sebelumnya">‹</button><button type="button" class="s-geser kanan" data-s-geser="1" aria-label="Berikutnya">›</button><div class="s-titik">${L.map((_, i) => `<button type="button" data-s-titik="${i}" class="${i ? '' : 'on'}" aria-label="Gambar ${i + 1}"></button>`).join('')}</div>` : ''}</div></section>`;
}
export function tabelBanding(p, paket) {
  const R = (((p && p.ekstra) || {}).banding || []).filter((r) => r && r.fitur), K = (paket || []).filter((x) => R.some((r) => (r.nilai || {})[x.kode]));
  if (!R.length || !K.length) return '';
  const sel = (v) => v === 'ya' ? '<span class="s-bd-ya" aria-label="Ada">✓</span>' : v === 'tidak' ? '<span class="s-bd-tidak" aria-label="Tidak ada">—</span>' : v ? `<span class="s-bd-teks">${esc(v)}</span>` : '<span class="s-bd-tidak" aria-label="Tidak ada">—</span>';
  return `<div class="s-banding muncul"><h3>Bandingkan paket</h3><div class="s-banding-gulir"><table><thead><tr><th scope="col">Fitur</th>${K.map((x) => `<th scope="col">${esc(x.nama)}</th>`).join('')}</tr></thead>
    <tbody>${R.map((r) => `<tr><th scope="row">${esc(r.fitur)}</th>${K.map((x) => `<td>${sel((r.nilai || {})[x.kode])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
}
