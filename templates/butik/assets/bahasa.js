// Pengalih bahasa ID/EN (v1.3.7) — pola yang sama dengan portofolio
// Himitsu: tiap teks antarmuka punya versi Indonesia dan Inggris
// lewat atribut data-id / data-en di HTML, dan teks yang dirender
// JS memakai T() di site.js. Pilihan tersimpan di localStorage
// ('butik-lang') dan diterapkan sebelum first paint sebisa mungkin:
// mode.js memasang atribut lang/data-lang di <html> dari <head>,
// berkas ini memuat kamus dan fungsi terapkanBahasa yang dipanggil
// site.js segera setelah DOM siap.
// Yang diterjemahkan HANYA antarmuka. Data dari server (/api/site) (nama model,
// deskripsi katalog/layanan/bahan, TnC) tetap bahasa Indonesia —
// itu isi pemilik, bukan untuk diterjemahkan otomatis. Pesan WhatsApp
// juga tetap bahasa Indonesia karena penerima pesannya pemilik butik.
// v1.3.31 (D1): pengecualian — judul/subjudul/catatan hero dan
// deskripsi katalog punya padanan Inggris di kamus site.js
// (TERJEMAHAN_HERO_EN / DESKRIPSI_KATALOG_EN); sisanya tetap ID.

(function () {
  var LANGS = ['id', 'en'];

  function bahasaTersimpan() {
    try {
      var b = localStorage.getItem('butik-lang');
      if (b !== 'id' && b !== 'en') b = document.documentElement.getAttribute('data-lang') || 'id';
      return LANGS.indexOf(b) === -1 ? 'id' : b;
    } catch (e) { return 'id'; }
  }

  // Bahasa aktif saat ini (dibaca dari atribut <html>, dipasang
  // mode.js sebelum cat pertama).
  function bahasaAktif() {
    var b = document.documentElement.getAttribute('data-lang') || 'id';
    return LANGS.indexOf(b) === -1 ? 'id' : b;
  }

  // T(id, en): teks dinamis di site.js memakai ini.
  function T(teksId, teksEn) {
    return bahasaAktif() === 'en' ? teksEn : teksId;
  }

  // Ganti teks semua elemen [data-id]/[data-en] dan aria-label
  // [data-id-aria]/[data-en-aria] ke bahasa yang dipilih.
  function terapkanBahasa(bahasa) {
    if (LANGS.indexOf(bahasa) === -1) bahasa = 'id';
    document.documentElement.setAttribute('lang', bahasa);
    document.documentElement.setAttribute('data-lang', bahasa);
    try { localStorage.setItem('butik-lang', bahasa); } catch (e) {}
    document.querySelectorAll('[data-id]').forEach(function (el) {
      var teks = bahasa === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-id');
      if (teks === null || teks === '') return;
      // <video>: teks fallback-nya adalah node teks setelah <source>;
      // textContent biasa akan menghapus <source>, jadi hanya node
      // teksnya yang diganti.
      if (el.tagName === 'VIDEO') {
        Array.prototype.forEach.call(el.childNodes, function (n) {
          if (n.nodeType === 3 && n.textContent.trim()) n.textContent = ' ' + teks + ' ';
        });
        return;
      }
      el.textContent = teks;
    });
    document.querySelectorAll('[data-id-aria]').forEach(function (el) {
      var label = bahasa === 'en' ? el.getAttribute('data-en-aria') : el.getAttribute('data-id-aria');
      if (label) el.setAttribute('aria-label', label);
    });
    document.querySelectorAll('[data-bahasa]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-bahasa') === bahasa));
    });
  }

  window.butikBahasa = {
    aktif: bahasaAktif,
    terapkan: terapkanBahasa,
    tersimpan: bahasaTersimpan,
    T: T,
  };
})();
