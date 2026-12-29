# Mental Math Quest (PWA)

Latihan berhitung cepat di kepala dalam bentuk game RPG: pahlawan ber-level (1–50), peta 6 wilayah berisi 18 tahap + 6 bos, pertarungan monster (jawaban benar = serang, combo = kritis), misi harian dengan bonus streak, toko (ramuan, senjata, zirah, kostum), Arena latihan bebas, dan profil statistik. Jalan offline setelah dipasang. Data tersimpan di HP (localStorage).

## Coba di komputer

```bash
python -m http.server 8000
```
Buka http://localhost:8000 di Chrome (perkecil jendela atau pakai mode perangkat F12 → ikon HP).

## Pasang di HP Android

Service worker (offline + instal sebagai aplikasi) hanya jalan di **HTTPS**. Cara termudah:

**GitHub Pages (gratis, permanen)**
1. Buat repo baru di github.com, unggah semua file folder ini (kecuali `docs/`, `tests/`, `tools/` — boleh ikut juga).
2. Settings → Pages → Source: *Deploy from a branch* → `main` / root → Save.
3. Buka `https://<username>.github.io/<repo>/` di Chrome Android.
4. Menu ⋮ → **Tambahkan ke layar utama** / **Instal aplikasi**.

**Netlify Drop**: buka app.netlify.com/drop, seret folder ini, lalu buka URL-nya di HP dan instal seperti di atas.

> Aplikasi mengambil versi terbaru setiap kali dibuka saat online, dan memakai salinan tersimpan saat offline. Jika menambah file baru, daftarkan di `ASSETS` dalam `sw.js`.

## Struktur

| File | Isi |
|---|---|
| `js/generators.js` | pembuat soal (11 jenis × 3 level) |
| `js/lessons.js` | isi 10 pelajaran |
| `js/daily.js` | susunan sesi harian & level adaptif |
| `js/storage.js` | progres, streak, statistik, XP, koin, barang |
| `js/rpg.js` | logika RPG: wilayah, monster, pertarungan, hadiah, toko |
| `js/app.js` | tampilan & navigasi |
| `sw.js`, `manifest.webmanifest`, `icons/` | PWA |

## Tes

- Unit: `bash tools/run_tests.sh` (Chrome headless), atau buka `tests/test.html` di browser.
- Alur UI: jalankan server lalu buka `http://localhost:8000/tests/e2e.html` (±40 detik). **Catatan:** tes ini menghapus data latihan di browser tersebut.
- Ikon: `python tools/make_icons.py`.
