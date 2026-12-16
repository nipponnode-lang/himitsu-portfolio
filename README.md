# Himitsu 秘密 — Games, Music & Stories

Portofolio web bilingual (Indonesia/English) milik Himitsu: prototipe game yang bisa dimainkan langsung di browser, video faceless, premis naskah, dan slot musik — dari satu meja kerja yang tenang di Indonesia.

A bilingual (Indonesian/English) web portfolio by Himitsu: playable game prototypes right in the browser, a faceless video, a script premise, and a music slot — from one quiet workbench in Indonesia.

## Karya / Works

- **Faded Within: Room 13** — prototipe playable Day 0, horor kriminal psikologis tanpa unsur supernatural. / Playable Day 0 prototype, psychological crime horror with nothing supernatural.
- **Restaurant Playtest** — simulasi manajemen restoran (Warung Kuro) berbahasa Indonesia. / Indonesian-language restaurant-management simulation.
- **Empty for Six Months — Part 1** — contoh konten faceless dari dunia Room 13, dengan caption ID/EN. / Faceless-content sample from the Room 13 world, with ID/EN captions.
- **Naskah / Script v2** — hanya premis publik yang ditampilkan di sini, bebas spoiler. Naskah lengkapnya tetap di arsip pribadi dan tidak disertakan di repo ini. / Only the public, spoiler-free premise is shown here. The full script stays in a private archive and is not included in this repo.
- **Musik / Music** — preview trek FL Studio menyusul. / FL Studio track preview coming soon.

Selain karya kreatif, Himitsu juga memperbaiki komputer, laptop, dan ponsel sebagai layanan lokal terpisah. Kontak lewat tombol WhatsApp di situs. / Beyond the creative work, Himitsu also repairs computers, laptops, and phones as a separate local service. Contact via the WhatsApp buttons on the site.

## Menjalankan lokal / Run locally

Situs statis murni — tanpa build step. Sajikan folder ini dengan server statis apa pun, misalnya:

Pure static site — no build step. Serve this folder with any static server, e.g.:

```sh
python3 -m http.server 8000
# lalu buka / then open http://localhost:8000
```

Membuka `index.html` langsung dari file juga bisa, tapi server lokal lebih mirip kondisi deploy (iframe game, video, dan font termuat sama persis). / Opening `index.html` directly also works, but a local server matches deployment conditions (game iframes, video, and fonts load exactly the same).

## Struktur / Structure

- `index.html` — halaman portofolio (ID/EN, dark mode, hitam-putih). / The portfolio page (ID/EN, dark mode, black-and-white).
- `assets/` — kedua game HTML5 playable, video + caption, poster, font self-host, favicon 秘密 (SVG/PNG/apple-touch), dan gambar share. / Both playable HTML5 games, video + captions, posters, self-hosted fonts, the 秘密 favicon (SVG/PNG/apple-touch), and the share image.
- `_headers` — header cache & keamanan untuk Cloudflare Pages. / Cache & security headers for Cloudflare Pages.

## Deploy

Folder ini adalah root deploy apa adanya: commit ke GitHub, lalu hubungkan repo ke Cloudflare Pages (framework preset: None, build command kosong, output directory: `/`). / This folder is the deploy root as-is: commit it to GitHub, then connect the repo to Cloudflare Pages (framework preset: None, no build command, output directory: `/`).
