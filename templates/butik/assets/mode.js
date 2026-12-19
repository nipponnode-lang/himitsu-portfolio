// Mode tampilan (Terang/Gelap) dan tema terakhir, dan bahasa
// terakhir — diterapkan sebelum cat pertama supaya halaman tidak
// berkedip. Dimuat dari <head>, tanpa inline.
//
// v1.3.10: tidak ada lagi pilihan "Sistem". Aturan
// [data-mode="system"] di theme.css dibiarkan sebagai pengaman yang
// tidak lagi terpakai.
// v1.3.28: default permanen "light". Kunjungan pertama (atau nilai
// tersimpan lama "system") TIDAK lagi mengikuti preferensi sistem
// operasi — selalu "light", lalu disimpan eksplisit. Pilihan
// "Terang/Gelap" di situs tetap ada; yang berubah hanya nilai awal.
// Pengunjung yang sudah pernah memilih "dark" tetap melihat "dark"
// sampai mereka mengetuk "Terang".
// Audit dashboard: color-scheme + warna latar <html> ikut dipasang
// sebelum cat pertama (peta --latar tiap palet/mode dari theme.css),
// dan perubahan mode di tab lain disinkronkan lewat event storage.
(function () {
  var LATAR = {
    v1: ['#FBF7F0', '#1D150F'],
    v2: ['#F4F1E8', '#1C211A'],
    v3: ['#F8F2F4', '#221419'],
    v4: ['#F7F5F0', '#141B26'],
    v5: ['#FAF6F1', '#221A22'],
    v6: ['#FAF7FB', '#1F0F1E'],
    v7: ['#F3F6F6', '#151E1F'],
    v8: ['#F6F4F4', '#1D1819'],
    v9: ['#FAF9FA', '#1C161C']
  };
  function pasangMode(mode, tema) {
    var akar = document.documentElement;
    akar.setAttribute('data-mode', mode);
    akar.style.colorScheme = mode;
    var pasangan = LATAR[tema] || LATAR.v5;
    akar.style.backgroundColor = mode === 'dark' ? pasangan[1] : pasangan[0];
    var tombol = document.querySelectorAll('[data-mode-pilih]');
    for (var i = 0; i < tombol.length; i++) {
      tombol[i].setAttribute('aria-pressed',
        String(tombol[i].getAttribute('data-mode-pilih') === mode));
    }
  }
  try {
    var mode = localStorage.getItem('butik-mode');
    if (mode !== 'light' && mode !== 'dark') mode = localStorage.getItem('himitsu:theme');
    if (mode !== 'light' && mode !== 'dark') mode = 'light';
    var tema = localStorage.getItem('butik-theme') || 'v5';
    if (['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8', 'v9'].indexOf(tema) === -1) tema = 'v5';
    document.documentElement.setAttribute('data-theme', tema);
    pasangMode(mode, tema);
    // v1.3.7: bahasa terakhir (ID/EN) dipasang di sini supaya aturan
    // CSS per bahasa (mis. label tabel bahan di mobil) sudah benar
    // sebelum cat pertama; teksnya diganti bahasa.js + site.js.
    var bahasa = localStorage.getItem('butik-lang');
    if (bahasa !== 'id' && bahasa !== 'en') bahasa = localStorage.getItem('himitsu:lang');
    try { var q = new URLSearchParams(location.search).get('lang');
      if (q === 'id' || q === 'en') { bahasa = q; localStorage.setItem('butik-lang', q); } } catch (e) {}
    if (bahasa !== 'id' && bahasa !== 'en') bahasa = 'id';
    document.documentElement.setAttribute('lang', bahasa);
    document.documentElement.setAttribute('data-lang', bahasa);
  } catch (e) {}
  // Sinkron antar-tab: tab lain mengganti butik-mode -> tab ini ikut,
  // tanpa menulis ulang localStorage (menghindari ping-pong event).
  window.addEventListener('storage', function (e) {
    if (e.key !== 'butik-mode') return;
    if (e.newValue !== 'light' && e.newValue !== 'dark') return;
    pasangMode(e.newValue, document.documentElement.getAttribute('data-theme') || 'v5');
  });
})();
