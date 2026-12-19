// Logika landing Butik: ambil data dari /api/site, lalu gambar halamannya.

var DATA = null;
var kategoriAktif = 'Semua';

function el(tag, kelas, teks) {
  var e = document.createElement(tag);
  if (kelas) e.className = kelas;
  if (teks !== undefined && teks !== null) e.textContent = teks;
  return e;
}

// Bahasa antarmuka (v1.3.7): teks dinamis memakai T() supaya ikut
// pengalih ID/EN. Data dari server (/api/site) (nama model, deskripsi, TnC) tetap
// bahasa Indonesia — hanya antarmuka yang beralih bahasa.
// v1.3.31 (D1): pengecualian — judul/subjudul/catatan hero dan
// deskripsi katalog punya padanan Inggris di kamus di bawah
// (TERJEMAHAN_HERO_EN / DESKRIPSI_KATALOG_EN); nama model tidak
// diterjemahkan (nama diri), sisanya tetap bahasa Indonesia.
function T(teksId, teksEn) {
  return window.butikBahasa ? window.butikBahasa.T(teksId, teksEn) : teksId;
}

// v1.3.31 (D1): terjemahan Inggris untuk teks hero + catatan dan
// deskripsi katalog yang datang dari /api/site. Data pemilik di DB tetap
// bahasa Indonesia; kamus ini hanya memetakan teks Indonesia yang ada
// sekarang — bila pemilik mengubah teksnya, tidak ada padanan dan teks
// Indonesia tampil apa adanya (fallback aman, bukan terjemahan salah).
var TERJEMAHAN_HERO_EN = {
  'Gaun, kebaya, dan dress jahitan rapi untuk hari istimewamu': 'Beautifully tailored gowns, kebaya, and dresses for your special day',
  'Konsultasi, ukur, dan fitting dalam satu atap — dijahit sesuai ukuran dan gayamu.': 'Consultation, measuring, and fitting under one roof — tailored to your measurements and your style.',
  'Contoh tampilan template — isi, foto, dan harga contoh bisa diganti dari dashboard.': 'Sample template view — sample content, photos, and prices are editable from the dashboard.'
};
var DESKRIPSI_KATALOG_EN = {
  k1: "Satin evening gown with an A-line cut and draped waist detail. Sample design, colour and size can be customised.",
  k2: "Modern brocade kebaya with a soft lining, perfect for graduations and engagements. Sample design.",
  k3: "Simple, elegant midi satin dress for parties and formal events. Sample design.",
  k4: "Clean white akad kebaya with delicate beadwork on the bodice and sleeves. Sample design.",
  k5: "Velvet party gown with a side slit and thin shoulder straps. Sample design.",
  k6: "Modern-cut batik dress, comfortable for office events and weddings. Sample design."
};
function teksHero(teksId) {
  if (window.butikBahasa && window.butikBahasa.aktif() === 'en' && TERJEMAHAN_HERO_EN[teksId]) return TERJEMAHAN_HERO_EN[teksId];
  return teksId;
}
function deskripsiKatalog(item) {
  if (window.butikBahasa && window.butikBahasa.aktif() === 'en' && DESKRIPSI_KATALOG_EN[item.id]) return DESKRIPSI_KATALOG_EN[item.id];
  return item.description;
}

// Format harga tampil (v1.3.5 D1): data menyimpan angka mentah
// ('850000', '0') atau teks yang sudah berformat ('Rp —'). Angka murni
// diformat Rupiah Indonesia; 0 berarti gratis; kosong/null tampil '—'.
// Nilai data tidak diubah — hanya tampilannya. 'Gratis' mengikuti
// bahasa antarmuka (v1.3.7).
function formatHarga(nilai) {
  if (nilai === null || nilai === undefined) return '—';
  var teks = String(nilai).trim();
  if (!teks) return '—';
  if (/^0+$/.test(teks)) return T('Gratis', 'Free');
  if (/^\d+$/.test(teks)) return 'Rp' + teks.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return teks;
}

// Ikon Lucide 1.92.0 (ISC, sama seperti dashboard v1.2) — path disalin
// verbatim dari paket lucide-static. Lucide 1.92.0 TIDAK lagi punya
// ikon merek (instagram/facebook dihapus), jadi sebagai pengganti:
// at-sign untuk handle @, globe untuk profil web/Facebook, music-2
// untuk TikTok. String di bawah ini konstanta — tidak ada data pengguna
// di dalamnya, jadi aman dipakai sebagai isi SVG.
var IKON = {
  'pesan': '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />',
  'telepon': '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />',
  'email': '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" />',
  'alamat': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" />',
  'jam': '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
  'tanda': '<circle cx="12" cy="12" r="4" /><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />',
  'web': '<circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" />',
  'musik': '<path d="m19 6-5.2-3.9a.5.5 0 0 0-.8.4V18" /><circle cx="9" cy="18" r="4" />',
  // v1.3.14 (G12): bintang untuk nilai ulasan — path yang sama dengan
  // ikon menu Ulasan di dashboard; isinya diisi (fill) per bintang
  // lewat ikonBintang(), bukan path terpisah.
  // v1.3.17: gambar untuk ubin galeri yang hilang + putar untuk ubin
  // video galeri — path yang sama dengan ikon kartu kosong
  // portofolio (image) dan tombol putar video portofolio (play).
  'gambar': '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  'putar': '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>'
};

function ikon(nama, kelas) {
  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  if (kelas) svg.setAttribute('class', kelas);
  svg.innerHTML = IKON[nama] || '';
  return svg;
}

// Bintang nilai ulasan (v1.3.14, G12): terisi = fill currentColor,
// kosong = outline saja (fill none dari ikon()).
function ikonBintang(terisi) {
  var svg = ikon('bintang');
  if (terisi) svg.setAttribute('fill', 'currentColor');
  return svg;
}

function gambarKatalog(item) {
  if (item.image_key) {
    var img = document.createElement('img');
    img.src = 'assets/' + encodeURIComponent(item.image_key);
    img.alt = item.name;
    img.loading = 'lazy';
    return img;
  }
  var m = el('div', 'monogram', (item.name || 'B').replace(/^Contoh — /, '').charAt(0));
  m.setAttribute('aria-hidden', 'true');
  return m;
}

function terapkanMode(mode) {
  // v1.3.10: "system" tidak ada lagi — nilai lama dimigrasikan ke
  // preferensi OS saat itu, lalu disimpan eksplisit (lihat mode.js).
  if (mode !== 'light' && mode !== 'dark') {
    mode = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-mode', mode);
  try { localStorage.setItem('butik-mode', mode); } catch (e) {}
  document.querySelectorAll('[data-mode-pilih]').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b.getAttribute('data-mode-pilih') === mode));
  });
}

function muatModeAwal() {
  var mode = 'light';
  try { mode = localStorage.getItem('butik-mode') || 'light'; } catch (e) {}
  terapkanMode(mode);
  document.querySelectorAll('[data-mode-pilih]').forEach(function (b) {
    b.addEventListener('click', function () { terapkanMode(b.getAttribute('data-mode-pilih')); });
  });
}

// Pengalih bahasa ID/EN (v1.3.7): terapkan bahasa tersimpan segera
// (sebelum data dirender, supaya tidak ada teks yang berkedip
// berganti bahasa), lalu pasang pendengar tombol ID/EN. Ganti bahasa
// menggambar ulang konten dinamis (gambar()) supaya label, harga,
// dan tombol yang dirender JS ikut beralih; data dari server (/api/site) tetap
// bahasa Indonesia, kecuali teks hero + deskripsi katalog yang
// punya padanan Inggris di kamus site.js (v1.3.31, D1).
function muatBahasaAwal() {
  if (!window.butikBahasa) return;
  window.butikBahasa.terapkan(window.butikBahasa.tersimpan());
  document.querySelectorAll('[data-bahasa]').forEach(function (b) {
    b.addEventListener('click', function () {
      window.butikBahasa.terapkan(b.getAttribute('data-bahasa'));
      if (DATA) gambar();
    });
  });
}

function tautanWA(settings) {
  var nomor = (settings.whatsapp || '').replace(/[^0-9]/g, '');
  if (!nomor) return null;
  return 'https://wa.me/' + nomor + '?text=' + encodeURIComponent(T('Halo Butik Shiro, saya mau tanya soal jahit.', 'Hi Butik Shiro, I would like to ask about tailoring.'));
}

// Tautan WhatsApp per model: pesannya menyebut nama model itu, jadi
// Pemilik langsung tahu model mana yang ditanyakan. Nomor tetap nomor
// bisnis yang sama dengan tombol umum. Pesan tetap bahasa Indonesia
// dalam bahasa apa pun antarmukanya — penerima pesannya pemilik butik.
function tautanWAModel(settings, item) {
  var nomor = (settings.whatsapp || '').replace(/[^0-9]/g, '');
  if (!nomor) return null;
  return 'https://wa.me/' + nomor + '?text=' + encodeURIComponent(T('Halo, saya mau tanya ', 'Hi, I would like to ask about ') + (item.name || '') + T(', apakah masih tersedia?', ', is it still available?'));
}

// Hitungan klik WA per model dicatat di server (bukan di peramban),
// supaya jumlahnya bertahan dan terlihat di dashboard. Dikirim
// dengan sendBeacon agar tidak tertahan saat tautan dibuka; kegagalan
// pengiriman diabaikan — tautan WhatsApp tetap jalan. v1.3.14 (S2):
// server hanya menerima JSON, jadi Beacon-nya memakai Blob
// application/json (bukan string text/plain) — kalau tidak, server
// menolak 400 dan klik tidak tercatat.
function catatKlikWA(id) {
  try {
    var data = JSON.stringify({ id: id });
    if (navigator.sendBeacon) {
      /* demo statis: klik WA tidak dicatat */
      return;
    }
    
  } catch (e) {}
}

function gambar() {
  var s = DATA.settings;
  var sections = s.sections || {};
  var merekNama = (s.brand_name || 'Butik Shiro').replace(' — Contoh', '');
  document.title = merekNama + ' — ' + T('Jahit Kebaya & Gaun', 'Kebaya & Gown Sewing');
  document.getElementById('merek').textContent = merekNama;
  document.getElementById('label-merek').textContent = s.tagline || 'Gaun, kebaya & dress';
  document.getElementById('hero-judul').textContent = teksHero(s.hero_title || 'Gaun, kebaya, dan dress jahitan rapi untuk hari istimewamu');
  document.getElementById('hero-subjudul').textContent = teksHero(s.hero_subtitle || '');
  document.getElementById('hero-catatan').textContent = teksHero(s.hero_note || '');
  document.getElementById('kaki-merek').textContent = merekNama + ' — ' + T('Jahit Kebaya & Gaun', 'Kebaya & Gown Sewing');

  var wa = tautanWA(s);
  [document.getElementById('tombol-wa'), document.getElementById('tombol-wa-2')].forEach(function (a) {
    if (wa) {
      a.href = wa;
      a.textContent = '';
      a.appendChild(ikon('pesan', 'ikon-tombol'));
      a.appendChild(document.createTextNode(T('Tanya lewat WhatsApp', 'Ask on WhatsApp')));
    } else { a.href = '#kontak'; a.textContent = T('Nomor WhatsApp belum diisi', 'WhatsApp number not set yet'); }
  });

  // Seksi yang dimatikan di dashboard disembunyikan.
  var peta = { hero: 'hero', katalog: 'katalog', layanan: 'layanan', bahan: 'bahan', cara: 'cara', portofolio: 'portofolio', galeri: 'galeri', ulasan: 'ulasan', tnc: 'tnc', kontak: 'kontak' };
  Object.keys(peta).forEach(function (k) {
    var node = document.getElementById(peta[k]);
    if (node) node.hidden = sections[k] === false;
  });

  gambarKatalogFilter();
  gambarLayanan();
  gambarBahan();
  gambarPorto();
  gambarGaleri();
  gambarUlasan();
  document.getElementById('teks-tnc').textContent = (s.tnc || '').replace(/\\n/g, '\n');
  // TnC kosong (belum diisi pemilik) disembunyikan (v1.3.5 D4): judul tanpa
  // isi hanya menyisakan seksi ~285px yang hampir kosong di antara
  // Ulasan dan Kontak — itulah ruang gelap besar di tangkapan layar.
  var tncNode = document.getElementById('tnc');
  if (tncNode && !(s.tnc || '').trim()) tncNode.hidden = true;
  gambarKontak();
  // v1.3.13: gambar() dipanggil ulang saat ganti bahasa — bila modal
  // sedang terbuka, label tombol WA-nya ikut diperbarui.
  if (modalItem) perbaruiTombolWAModal();
}

function gambarKatalogFilter() {
  // v1.3.8: urutan kategori mengikuti daftar yang diatur pemilik di
  // dashboard (settings.categories); kategori dari data katalog yang
  // belum ada di daftar itu tetap muncul di belakang, supaya model
  // lama tidak kehilangan filternya.
  var cats = ['Semua'];
  var daftarServer = (DATA.settings && Array.isArray(DATA.settings.categories)) ? DATA.settings.categories : [];
  daftarServer.forEach(function (c) { if (cats.indexOf(c) === -1) cats.push(c); });
  DATA.catalog.forEach(function (c) { if (cats.indexOf(c.category) === -1) cats.push(c.category); });
  var wadah = document.getElementById('filter-katalog');
  wadah.innerHTML = '';
  cats.forEach(function (c) {
    var b = el('button', null, c === 'Semua' ? T('Semua', 'All') : c);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(c === kategoriAktif));
    b.addEventListener('click', function () {
      if (c === kategoriAktif) return;
      kategoriAktif = c;
      // Transisi filter (v1.3.7): seksi katalog dilepas dari
      // .terlihat sebentar lalu dipasang lagi setelah grid dirender
      // ulang — kartu-kartu baru masuk dengan stagger (.muncul-anak),
      // bukan hilang-muncul instan.
      var seksi = document.getElementById('katalog');
      var tampak = seksi.classList.contains('terlihat');
      if (tampak) seksi.classList.remove('terlihat');
      gambarKatalogFilter();
      if (tampak) {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { seksi.classList.add('terlihat'); });
        });
      }
    });
    wadah.appendChild(b);
  });
  var grid = document.getElementById('grid-katalog');
  grid.innerHTML = '';
  var daftar = DATA.catalog.filter(function (c) { return kategoriAktif === 'Semua' || c.category === kategoriAktif; });
  document.getElementById('katalog-kosong').hidden = daftar.length > 0;
  daftar.forEach(function (c, i) {
    var kartu = el('article', 'kartu-katalog' + (i === 0 ? ' lebar' : ''));
    // Stagger reveal (v1.3.7): kartu masuk satu per satu saat seksi
    // terlihat; --d dibatasi 6 langkah supaya antrean tidak panjang.
    kartu.classList.add('muncul-anak');
    kartu.style.setProperty('--d', Math.min(i, 6) * 60 + 'ms');
    var g = el('div', 'gambar');
    g.appendChild(gambarKatalog(c));
    kartu.appendChild(g);
    var isi = el('div', 'isi');
    if (c.badge) isi.appendChild(el('span', 'lencana', c.badge));
    isi.appendChild(el('div', 'kategori', c.category));
    isi.appendChild(el('h3', null, c.name));
    isi.appendChild(el('p', 'deskripsi', deskripsiKatalog(c)));
    isi.appendChild(el('p', 'harga', formatHarga(c.price)));
    var waModel = tautanWAModel(DATA.settings, c);
    if (waModel) {
      var a = el('a', 'tombol kecil tombol-wa-model', null);
      a.href = waModel;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute('aria-label', T('Tanya ', 'Ask about ') + c.name + T(' lewat WhatsApp', ' on WhatsApp'));
      a.appendChild(ikon('pesan', 'ikon-tombol'));
      a.appendChild(document.createTextNode(T('Tanya model ini', 'Ask about this model')));
      a.addEventListener('click', function () { catatKlikWA(c.id); });
      isi.appendChild(a);
    }
    kartu.appendChild(isi);
    // v1.3.13: kartu bisa diklik (dan difokuskan + Enter/Spasi) untuk
    // membuka modal detail. Klik pada tautan WA di dalam kartu tidak
    // membuka modal — tautan itu tetap membuka WhatsApp.
    kartu.setAttribute('tabindex', '0');
    kartu.setAttribute('role', 'button');
    kartu.setAttribute('aria-label', T('Lihat detail ', 'View details of ') + c.name);
    kartu.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      bukaModal(c);
    });
    kartu.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bukaModal(c); }
    });
    grid.appendChild(kartu);
  });
  rapikanBarisKatalog(grid);
}

// Bila baris terakhir grid katalog hanya berisi satu kartu, kartu itu
// ditengahkan (kelas 'sendiri', posisi diatur CSS per template). Tanpa
// ini kartu terakhir V2 nyangkut di kiri dengan lubang besar di
// kanannya. Dipanggil tiap kali grid dirender ulang (termasuk saat
// filter berubah), jadi berlaku untuk jumlah item berapa pun.
function rapikanBarisKatalog(grid) {
  var kartu = Array.prototype.slice.call(grid.querySelectorAll('.kartu-katalog'));
  kartu.forEach(function (k) { k.classList.remove('sendiri'); });
  if (kartu.length === 0) return;
  var baris = {};
  kartu.forEach(function (k) {
    var atas = Math.round(k.offsetTop / 4) * 4;
    (baris[atas] = baris[atas] || []).push(k);
  });
  Object.keys(baris).forEach(function (atas) {
    var isi = baris[atas];
    if (isi.length === 1) isi[0].classList.add('sendiri');
  });
}

function gambarLayanan() {
  var ul = document.getElementById('daftar-layanan');
  ul.innerHTML = '';
  document.getElementById('layanan-kosong').hidden = DATA.services.length > 0;
  DATA.services.forEach(function (s, i) {
    var li = document.createElement('li');
    li.classList.add('muncul-anak');
    li.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
    var kiri = document.createElement('div');
    kiri.appendChild(el('h3', null, s.name));
    kiri.appendChild(el('p', 'deskripsi', s.description));
    var kanan = document.createElement('div');
    kanan.appendChild(el('div', 'harga', formatHarga(s.price)));
    // Durasi live saat ini kosong — elemen kosong hanya menyisakan
    // baris kosong di bawah harga, jadi hanya dirender bila ada isi.
    if (s.duration) kanan.appendChild(el('div', 'waktu', s.duration));
    li.appendChild(kiri);
    li.appendChild(kanan);
    ul.appendChild(li);
  });
}

// Label stok bahan memakai kosakata yang terkendali (Habis/Menipis),
// jadi labelnya boleh mengikuti bahasa antarmuka; nilai lain dari
// data ditampilkan apa adanya.
// v1.3.31 (K5): stok DB berupa int 0 (server mengubah string digit
// jadi int) — petakan 0 dan '0' ke "Habis" seperti kosakata yang
// sudah ada. Display-only, nilai DB tidak diubah.
function labelStok(stok) {
  if (stok === 'Habis' || stok === 0 || stok === '0') return T('Habis', 'Sold out');
  if (stok === 'Menipis') return T('Menipis', 'Low stock');
  return stok;
}

function gambarBahan() {
  var tb = document.getElementById('tabel-bahan');
  tb.innerHTML = '';
  document.getElementById('bahan-kosong').hidden = DATA.fabrics.length > 0;
  DATA.fabrics.forEach(function (b, i) {
    var tr = document.createElement('tr');
    tr.classList.add('muncul-anak');
    tr.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
    tr.appendChild(el('td', null, b.name));
    tr.appendChild(el('td', null, b.type));
    tr.appendChild(el('td', null, b.color));
    // v1.3.31 (K5): kelas 'stok-habis' juga untuk int 0 / '0',
    // supaya tampilannya sama dengan stok 'Habis'.
    var habis = b.stock === 'Habis' || b.stock === 0 || b.stock === '0';
    var stok = el('td', habis ? 'stok-habis' : (b.stock === 'Menipis' ? 'stok-menipis' : ''), labelStok(b.stock));
    tr.appendChild(stok);
    tr.appendChild(el('td', null, formatHarga(b.price)));
    tb.appendChild(tr);
  });
}

function gambarPorto() {
  var grid = document.getElementById('grid-porto');
  grid.innerHTML = '';
  document.getElementById('porto-kosong').hidden = DATA.portfolio.length > 0;
  DATA.portfolio.forEach(function (p, i) {
    var fig = document.createElement('figure');
    fig.classList.add('muncul-anak');
    fig.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
    var g = el('div', 'gambar');
    if (p.image_key) {
      var img = document.createElement('img');
      img.src = 'assets/' + encodeURIComponent(p.image_key);
      img.alt = p.title;
      img.loading = 'lazy';
      g.appendChild(img);
    } else {
      g.appendChild(el('div', 'monogram', (p.title || 'B').charAt(0)));
    }
    fig.appendChild(g);
    var cap = document.createElement('figcaption');
    cap.appendChild(el('strong', null, p.title));
    cap.appendChild(el('p', null, p.description));
    fig.appendChild(cap);
    grid.appendChild(fig);
  });
}

// Galeri (v1.3.17): satu tempat untuk mengecek semua foto & video —
// tiap foto katalog/portofolio yang punya Kunci foto muncul di sini,
// dan video portofolio jadi ubin pertama bila berkasnya ada (HEAD).
// Bila berkas foto belum ada di server (404), ubinnya tetap tampil
// dengan keterangan jujur "Foto belum terunggah" + kuncinya, supaya
// Pemilik langsung tahu mana yang gagal — bukan hilang diam-diam.
function tandaiHilang(fig, kunci) {
  fig.classList.add('hilang');
  var g = fig.querySelector('.gambar');
  if (!g) return;
  g.innerHTML = '';
  g.appendChild(ikon('gambar', 'ikon-kosong'));
  g.appendChild(el('p', 'galeri-hilang-teks', T('Foto belum terunggah', 'Photo not uploaded yet')));
  g.appendChild(el('p', 'galeri-kunci', kunci));
}

function ubinVideoGaleri() {
  var fig = document.createElement('figure');
  fig.classList.add('muncul-anak');
  var g = el('div', 'gambar');
  var tombol = document.createElement('button');
  tombol.type = 'button';
  tombol.className = 'galeri-putar';
  tombol.setAttribute('aria-label', T('Putar video portofolio', 'Play portfolio video'));
  var poster = document.createElement('img');
  poster.src = 'assets/portfolio-poster.svg';
  poster.alt = '';
  poster.loading = 'lazy';
  tombol.appendChild(poster);
  var putar = el('span', 'tombol-putar');
  putar.setAttribute('aria-hidden', 'true');
  putar.appendChild(ikon('putar'));
  tombol.appendChild(putar);
  tombol.addEventListener('click', function () {
    var video = document.createElement('video');
    video.controls = true;
    video.autoplay = true;
    video.poster = 'assets/portfolio-poster.svg';
    var src = document.createElement('source');
    src.src = 'assets/portfolio-video.mp4';
    src.type = 'video/mp4';
    video.appendChild(src);
    g.innerHTML = '';
    g.appendChild(video);
    var janji = video.play();
    if (janji && janji.catch) janji.catch(function () {});
  });
  g.appendChild(tombol);
  fig.appendChild(g);
  var cap = document.createElement('figcaption');
  cap.appendChild(el('strong', null, T('Video portofolio', 'Portfolio video')));
  cap.appendChild(el('p', null, T('Contoh koleksi butik', 'Sample boutique collections')));
  fig.appendChild(cap);
  return fig;
}

function gambarGaleri() {
  var grid = document.getElementById('grid-galeri');
  if (!grid) return;
  grid.innerHTML = '';
  var daftar = [];
  DATA.catalog.forEach(function (c) {
    if (c.image_key) daftar.push({ kunci: c.image_key, judul: c.name || '', jenis: T('Katalog', 'Catalog') });
  });
  DATA.portfolio.forEach(function (p) {
    if (p.image_key) daftar.push({ kunci: p.image_key, judul: p.title || '', jenis: T('Portofolio', 'Portfolio') });
  });
  var kosong = document.getElementById('galeri-kosong');
  kosong.hidden = daftar.length > 0;
  daftar.forEach(function (item, i) {
    var fig = document.createElement('figure');
    fig.classList.add('muncul-anak');
    fig.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
    var g = el('div', 'gambar');
    var img = document.createElement('img');
    img.src = 'assets/' + encodeURIComponent(item.kunci);
    img.alt = item.judul;
    // Galeri dimuat eager (bukan lazy seperti katalog): tujuannya
    // justru mengecek — status ada/hilang harus ketahuan begitu
    // seksi dirender, tanpa menunggu digulir. Ubinnya sedikit.
    img.loading = 'eager';
    img.addEventListener('error', function () { tandaiHilang(fig, item.kunci); });
    g.appendChild(img);
    fig.appendChild(g);
    var cap = document.createElement('figcaption');
    cap.appendChild(el('strong', null, item.judul));
    cap.appendChild(el('p', null, item.jenis));
    fig.appendChild(cap);
    grid.appendChild(fig);
  });
  // v1.3.42 (CLS): ubin video disisipkan LANGSUNG bersama ubin foto,
  // dalam satu pass render yang sama — dulu menunggu HEAD
  // /portfolio-video.mp4, jadi ubin mendarat satu frame belakangan
  // dan menggeser kaki halaman selagi sudah terlihat (terukur +0,12
  // CLS dari footer saat HEAD telat 3 detik). Berkas video adalah
  // bagian situs; HEAD kini hanya untuk MENCABUT ubin bila berkasnya
  // ternyata tidak ada.
  var ubinVideo = ubinVideoGaleri();
  grid.insertBefore(ubinVideo, grid.firstChild);
  kosong.hidden = true;
  fetch('assets/portfolio-video.mp4', { method: 'HEAD' }).then(function (res) {
    if (!res.ok) {
      ubinVideo.remove();
      kosong.hidden = daftar.length > 0;
    }
  }).catch(function () {
    ubinVideo.remove();
    kosong.hidden = daftar.length > 0;
  });
}

function gambarUlasan() {
  var wadah = document.getElementById('daftar-ulasan');
  wadah.innerHTML = '';
  var kosong = document.getElementById('ulasan-kosong');
  kosong.hidden = DATA.reviews.length > 0;
  // v1.3.42: seksi Ulasan disembunyikan seluruhnya bila belum ada ulasan
  // DAN belum ada tautan Google Business — judul tanpa isi hanya
  // menyisakan seksi kosong (pola yang sama dengan TnC, v1.3.5 D4).
  // Hanya menyembunyikan, tidak pernah membuka: bila dashboard
  // mematikan seksi ini, pengaturan itu tetap berlaku.
  var seksiUlasan = document.getElementById('ulasan');
  if (seksiUlasan && DATA.reviews.length === 0 && !DATA.settings.google_business_url) seksiUlasan.hidden = true;
  if (DATA.reviews.length) {
    DATA.reviews.forEach(function (r) {
      var k = el('blockquote', 'kartu-info');
      k.appendChild(el('p', null, r.text));
      // v1.3.14 (G12): nilai tampil sebagai 5 bintang (terisi sesuai
      // rating), bukan teks "4/5" — angka tetap terbaca pembaca layar
      // lewat aria-label.
      var nilai = Math.max(0, Math.min(5, Number(r.rating) || 0));
      var meta = el('p', null, '— ' + r.author + ' · ' + r.source + ' · ');
      var bintang = el('span', 'bintang');
      bintang.setAttribute('aria-label', nilai + ' dari 5');
      for (var i = 1; i <= 5; i++) bintang.appendChild(ikonBintang(i <= nilai));
      meta.appendChild(bintang);
      k.appendChild(meta);
      wadah.appendChild(k);
    });
  }
  var tautan = document.getElementById('ulasan-tautan');
  tautan.innerHTML = '';
  // Hanya tautan https yang dipakai — nilai dari database tidak boleh
  // menjadi skrip atau skema lain saat diklik pengunjung.
  if (DATA.settings.google_business_url && /^https:\/\//.test(DATA.settings.google_business_url)) {
    var a = document.createElement('a');
    a.href = DATA.settings.google_business_url;
    a.textContent = T('Lihat profil Google Business kami', 'View our Google Business profile');
    a.target = '_blank';
    a.rel = 'noopener';
    tautan.appendChild(a);
  }
}

function gambarKontak() {
  var s = DATA.settings;
  var dl = document.getElementById('daftar-kontak');
  dl.innerHTML = '';
  var waTampil = s.whatsapp || '';
  // Baris kontak yang kosong DISEMBUNYIKAN dari pengunjung (v1.3.5 D5):
  // 'Belum diisi.' empat kali berturut-turut membuat situs terlihat
  // belum jadi. Datanya tidak dihapus — pemilik mengisinya lewat
  // dashboard (kolom yang kosong diberi catatan di sana).
  var baris = [
    ['WhatsApp', waTampil, 'pesan'],
    [T('Telepon', 'Phone'), s.phone || '', 'telepon'],
    ['Email', s.email || '', 'email'],
    [T('Alamat', 'Address'), s.address || '', 'alamat'],
    [T('Jam buka', 'Opening hours'), s.hours || '', 'jam'],
    ['Instagram', s.instagram || '', 'tanda'],
    ['Instagram 2', s.instagram_2 || '', 'tanda'],
    ['Facebook', s.facebook || '', 'web'],
    ['TikTok', s.tiktok || '', 'musik'],
  ];
  baris.forEach(function (b) {
    if (!b[1]) return;
    var dt = el('dt');
    dt.appendChild(ikon(b[2], 'ikon-kontak'));
    dt.appendChild(document.createTextNode(b[0]));
    dl.appendChild(dt);
    dl.appendChild(el('dd', null, b[1]));
  });
  // Kontak bantuan adalah kontak ADMIN di dashboard, bukan untuk
  // pengunjung. Seksi Kontak publik hanya berisi kontak butik.
}

// Video portofolio: yang tampil pertama adalah pratinjau (poster JPG
// + tombol putar). Diklik baru video dimuat dan langsung jalan dengan
// suara — autoplay bersuara diizinkan karena ini klik pengguna.
// Bila berkas video belum ada di server (mis. belum terunggah),
// pratinjau dan pemutar disembunyikan dan keterangan yang jujur
// tampil. Listener error saja tidak cukup: pemutar mulai memuat
// sebelum JS jalan, jadi galat bisa terjadi sebelum listener
// terpasang — karena itu keberadaan berkas juga diperiksa langsung
// dengan HEAD.
async function siapkanVideoPorto() {
  var video = document.getElementById('video-porto');
  var pratinjau = document.getElementById('porto-pratinjau');
  var kosong = document.getElementById('porto-video-kosong');
  if (!video || !pratinjau || !kosong) return;
  function tampilkanKosong() {
    video.hidden = true;
    pratinjau.hidden = true;
    kosong.hidden = false;
  }
  pratinjau.addEventListener('click', function () {
    pratinjau.hidden = true;
    video.hidden = false;
    var janji = video.play();
    if (janji && janji.catch) janji.catch(function () {});
  });
  var sumber = video.querySelector('source');
  if (sumber) sumber.addEventListener('error', tampilkanKosong);
  video.addEventListener('error', tampilkanKosong);
  try {
    var res = await fetch('assets/portfolio-video.mp4', { method: 'HEAD' });
    if (!res.ok) tampilkanKosong();
  } catch (e) { tampilkanKosong(); }
}

// Reveal saat scroll (v1.3.7): seksi memakai .muncul/.terlihat seperti
// dulu, ditambah anak-anaknya (.muncul-anak: kartu katalog, baris
// layanan, gambar portofolio, baris tabel bahan, sel langkah) yang
// masuk satu per satu dengan jeda --d saat seksinya terlihat.
// Langkah pemesanan/koleksi adalah HTML statis, jadi ditandai di
// sini; kartu dan baris yang dirender JS ditandai saat dibuat.
// Failsafe seperti dulu: tanpa IntersectionObserver, semua langsung
// terlihat (kelas .terlihat dipasang ke semua seksi).
// v1.3.41: kaki halaman (footer) ikut reveal dengan pola yang sama —
// tanpa JS atau tanpa IntersectionObserver kaki tetap terlihat penuh
// (kelas .muncul hanya dipasang JS; .terlihat dipasang failsafe).
function amatiMuncul() {
  var semua = document.querySelectorAll('main section');
  var kaki = document.querySelector('footer');
  if (kaki) kaki.classList.add('muncul');
  semua.forEach(function (s) {
    s.classList.add('muncul');
    s.querySelectorAll('.langkah > div').forEach(function (a, i) {
      a.classList.add('muncul-anak');
      a.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
    });
  });
  if (!('IntersectionObserver' in window)) {
    semua.forEach(function (s) { s.classList.add('terlihat'); });
    if (kaki) kaki.classList.add('terlihat');
    return;
  }
  // v1.3.43 (A6-K14): threshold 0 — seksi yang hanya tersingkap sebagian
  // (mis. lompat instan ke kaki) ikut terlihat; dulu 0,1 membuat seksi yang
  // <10% tampak tertinggal opacity 0 sampai digulir. Seksi di luar viewport
  // tetap tersembunyi sampai digulir ke sana (reveal normal tidak berubah).
  var obs = new IntersectionObserver(function (entri) {
    entri.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('terlihat'); obs.unobserve(e.target); } });
  }, { threshold: 0 });
  semua.forEach(function (s) { obs.observe(s); });
  if (kaki) obs.observe(kaki);
}

// Lompatan anchor (v1.3.5 D2/D3/M2): header sticky menutupi judul seksi
// bila lompatan diserahkan ke peramban — di mobil header 131–186px,
// lebih tinggi dari padding seksi, jadi label terpotong 96–151px
// (terukur). Di desktop lolos hanya karena padding 96px > header
// 74,6px. Karena itu lompatan dihitung dari tinggi header saat itu
// juga. Muat segar dengan hash juga diperbaiki: peramban melompat
// sebelum data dirender (#isi masih hidden), jadi scrollY tetap 0 —
// lompatan diulang setelah render selesai.
// ---------- v1.3.13 — Modal detail katalog ----------
// Model yang sedang ditampilkan di modal (null bila tertutup) dan
// elemen yang difokuskan sebelum modal dibuka (fokus dikembalikan
// ke sana saat modal ditutup).
var modalItem = null;
var modalTerakhirFokus = null;
function bukaModal(item) {
  modalItem = item;
  modalTerakhirFokus = document.activeElement;
  document.getElementById('modal-kategori').textContent = item.category || '';
  document.getElementById('modal-judul').textContent = item.name || '';
  document.getElementById('modal-deskripsi').textContent = deskripsiKatalog(item) || '';
  document.getElementById('modal-harga').textContent = formatHarga(item.price);
  var g = document.getElementById('modal-gambar');
  g.innerHTML = '';
  var media = gambarKatalog(item);
  var img = media.tagName === 'IMG' ? media : media.querySelector('img');
  if (img) img.loading = 'eager';
  g.appendChild(media);
  perbaruiTombolWAModal();
  var lapisan = document.getElementById('modal-katalog');
  lapisan.hidden = false;
  // Paksa reflow supaya transisi fade dari opacity 0 berjalan.
  void lapisan.offsetWidth;
  lapisan.classList.add('buka');
  // Kunci gulir halaman selama modal terbuka.
  document.body.style.overflow = 'hidden';
  document.getElementById('modal-tutup').focus();
}
function perbaruiTombolWAModal() {
  if (!modalItem) return;
  var a = document.getElementById('modal-wa');
  var wa = tautanWAModel(DATA.settings, modalItem);
  if (wa) {
    a.href = wa;
    a.textContent = '';
    a.appendChild(ikon('pesan', 'ikon-tombol'));
    a.appendChild(document.createTextNode(T('Tanya model ini', 'Ask about this model')));
    a.setAttribute('aria-label', T('Tanya ', 'Ask about ') + modalItem.name + T(' lewat WhatsApp', ' on WhatsApp'));
  } else {
    a.href = '#kontak';
    a.textContent = T('Nomor WhatsApp belum diisi', 'WhatsApp number not set yet');
    a.removeAttribute('aria-label');
  }
}
function tutupModal() {
  var lapisan = document.getElementById('modal-katalog');
  if (lapisan.hidden) return;
  lapisan.classList.remove('buka');
  modalItem = null;
  document.body.style.overflow = '';
  var kurangiGerak = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (kurangiGerak) lapisan.hidden = true;
  else setTimeout(function () { lapisan.hidden = true; }, 200);
  if (modalTerakhirFokus && modalTerakhirFokus.focus) modalTerakhirFokus.focus();
}
function pasangModal() {
  var lapisan = document.getElementById('modal-katalog');
  document.getElementById('modal-tutup').addEventListener('click', tutupModal);
  // Ketuk latar (di luar kartu dialog) menutup modal.
  lapisan.addEventListener('click', function (e) {
    if (e.target === lapisan) tutupModal();
  });
  document.getElementById('modal-wa').addEventListener('click', function () {
    if (modalItem) catatKlikWA(modalItem.id);
  });
  // Esc menutup; Tab dikurung di dalam modal (fokus hanya bolak-balik
  // antara tombol tutup dan tombol WA).
  lapisan.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); tutupModal(); return; }
    if (e.key !== 'Tab') return;
    var pertama = document.getElementById('modal-tutup');
    var terakhir = document.getElementById('modal-wa');
    if (e.shiftKey && document.activeElement === pertama) { e.preventDefault(); terakhir.focus(); }
    else if (!e.shiftKey && document.activeElement === terakhir) { e.preventDefault(); pertama.focus(); }
  });
}

// ---------- v1.3.13 — Menu hamburger HP ----------
function pasangMenuMobil() {
  var tombol = document.getElementById('tombol-menu-utama');
  var menu = document.getElementById('menu-mobil');
  if (!tombol || !menu) return;
  function aturLabel(buka) {
    tombol.setAttribute('aria-label', buka ? T('Tutup menu', 'Close menu') : T('Buka menu', 'Open menu'));
    tombol.setAttribute('data-id-aria', buka ? 'Tutup menu' : 'Buka menu');
    tombol.setAttribute('data-en-aria', buka ? 'Close menu' : 'Open menu');
  }
  function buka() {
    menu.classList.add('buka');
    tombol.classList.add('buka');
    tombol.setAttribute('aria-expanded', 'true');
    aturLabel(true);
    var tautan = menu.querySelector('nav a');
    if (tautan) tautan.focus();
  }
  function tutup(kembaliFokus) {
    if (!menu.classList.contains('buka')) return;
    menu.classList.remove('buka');
    tombol.classList.remove('buka');
    tombol.setAttribute('aria-expanded', 'false');
    aturLabel(false);
    if (kembaliFokus) tombol.focus();
  }
  tombol.addEventListener('click', function () {
    if (menu.classList.contains('buka')) tutup(false);
    else buka();
  });
  // Ketuk tautan di drawer: menu menutup, lompatan anchor (pasangLompatan)
  // tetap jalan seperti biasa.
  menu.querySelectorAll('nav a').forEach(function (a) {
    a.addEventListener('click', function () { tutup(false); });
  });
  // Ketuk di luar header menutup menu.
  document.addEventListener('click', function (e) {
    if (menu.classList.contains('buka') && !e.target.closest('header.bar')) tutup(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('buka')) tutup(true);
  });
  // Jendela diperlebar ke desktop: drawer menutup (CSS juga
  // menyembunyikannya di atas 760px).
  window.addEventListener('resize', function () {
    if (window.innerWidth > 760) tutup(false);
  });
}

// ---------- v1.3.13 — Tombol kembali ke atas ----------
function pasangTombolAtas() {
  var b = document.getElementById('tombol-atas');
  if (!b) return;
  var kurangiGerak = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function perbarui() { b.classList.toggle('tampil', window.scrollY > 600); }
  window.addEventListener('scroll', perbarui, { passive: true });
  perbarui();
  b.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: kurangiGerak ? 'auto' : 'smooth' });
  });
}

function lompatKe(id, instan) {
  var target = document.getElementById(id);
  if (!target || target.hidden) return false;
  var header = document.querySelector('header.bar');
  var tinggi = header ? header.getBoundingClientRect().height : 0;
  // v1.3.13: pakai offsetTop (posisi layout), BUKAN getBoundingClientRect.
  // Seksi punya kelas .muncul (translateY 14px) sampai reveal-nya jalan;
  // rect-nya 14px lebih rendah dari posisi akhir, jadi lompatan dari
  // rect mendarat benar lalu seksi naik 14px saat reveal (terukur di
  // 1360: sectionTop 90,86 → 76,86 selama 600ms). offsetTop tidak kena
  // transform, jadi lompatan mendarat di posisi akhir apa pun keadaan
  // reveal-nya — berlaku juga untuk klik nav ke seksi yang belum
  // terlihat. offset 16px (naik dari 12px, temuan audit: tepi atas
  // seksi di 390 tertutup 2,4px header karena lompatan jalan saat
  // header belum setinggi akhirnya).
  var atas = target.offsetTop - tinggi - 16;
  if (instan) {
    // Lompatan instan harus BENAR-BENAR instan: behavior 'auto' di
    // scrollTo mengikuti CSS scroll-behavior (smooth) sehingga
    // lompatan beranimasi ~500ms — re-jump fonts.ready lalu
    // menangkap posisi tengah animasi dan overshoot ~14px (terukur
    // di 1360: sectionTop 76,86 vs headerBottom 74,59). Matikan
    // sementara scroll-behavior, lompat, kembalikan.
    var root = document.documentElement;
    var dulu = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, Math.max(0, atas));
    root.style.scrollBehavior = dulu;
  } else {
    window.scrollTo({ top: Math.max(0, atas), behavior: 'smooth' });
  }
  return true;
}
function pasangLompatan() {
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      if (!id) return;
      if (lompatKe(id, false)) {
        e.preventDefault();
        try { history.pushState(null, '', '#' + id); } catch (err) {}
      }
    });
  });
  window.addEventListener('hashchange', function () {
    if (location.hash) lompatKe(location.hash.slice(1), false);
  });
}

async function mulai() {
  muatModeAwal();
  muatBahasaAwal();
  var tombolUlang = document.getElementById('tombol-muat-ulang');
  if (tombolUlang) tombolUlang.addEventListener('click', function () { location.reload(); });
  try {
    DATA = window.__SEED_SITE__; if (!DATA) throw new Error('seed kosong');
    var temaDemo=null, tplDemo=null; try{temaDemo=localStorage.getItem('butik-theme-demo');tplDemo=localStorage.getItem('butik-template-demo');}catch(e){} document.documentElement.setAttribute('data-theme', temaDemo || DATA.theme || 'v5');
    document.documentElement.setAttribute('data-template', tplDemo || DATA.template || 'v1');
    try { localStorage.setItem('butik-theme', DATA.theme || 'v1'); } catch (e) {}
    document.getElementById('status-muat').hidden = true;
    document.getElementById('isi').hidden = false;
    gambar();
    siapkanVideoPorto();
    amatiMuncul();
    pasangLompatan();
    pasangModal();
    pasangMenuMobil();
    pasangTombolAtas();
    // Bila halaman dibuka langsung dengan hash (mis. /#bahan), lompat
    // setelah render — lompatan asli peramban sudah gagal karena
    // konten belum ada saat itu.
    if (location.hash) {
      lompatKe(location.hash.slice(1), true);
      // v1.3.13: font yang termuat belakangan bisa membuat header
      // tumbuh setelah lompatan (inilah yang menutup 2,4px tepi
      // #katalog di 390, terukur audit). Setelah font siap, lompat
      // sekali lagi — tapi hanya bila pengguna belum menggulir
      // sendiri sejak lompatan pertama.
      var yAwal = window.scrollY;
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          if (location.hash && Math.abs(window.scrollY - yAwal) < 40) lompatKe(location.hash.slice(1), true);
        });
      }
    }
  } catch (e) {
    document.getElementById('status-muat').hidden = true;
    document.getElementById('status-gagal').style.display = '';
  }
}

mulai();
