# Mental Math PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** PWA berbahasa Indonesia untuk latihan mental math: tutorial trik, program harian adaptif, latihan bebas, statistik.

**Architecture:** Halaman tunggal (vanilla JS, classic `<script>` — bukan ES module agar jalan dari `file://`), semua modul menempel ke `window.MM`. Logika murni (generator soal, program harian, penyimpanan) dipisah dari UI agar bisa dites di `tests/test.html` lewat Chrome headless. Service worker men-cache semua aset untuk offline.

**Tech Stack:** HTML/CSS/JS tanpa dependensi, localStorage, Service Worker, Web App Manifest. Tes: runner assert mini + `chrome --headless --dump-dom`.

**Spec:** `docs/specs/2026-12-22-mental-math-pwa-design.md`

## Global Constraints

- Semua teks UI berbahasa Indonesia.
- Tanpa dependensi eksternal / CDN (harus offline).
- Data hanya di localStorage, kunci tunggal `mm.v1`.
- Layout mobile-first (lebar 360px), keypad angka di layar (tidak bergantung keyboard HP).
- Folder bukan repo git: langkah commit dilewati kecuali user minta.

## Review Focus

1. Pergantian hari / tengah malam: streak memakai tanggal lokal `YYYY-MM-DD`, bukan UTC — dites di Task 3 (`dateKey` dengan jam 23:30 dan 00:30 lokal).
2. localStorage kosong / JSON rusak → kembali ke default tanpa crash — dites di Task 3.
3. Setiap generator × setiap level menghasilkan jawaban bilangan bulat ≥ 0 dan sesuai trik (mis. kuadrat berakhiran 5 benar-benar berakhiran 5) — dites 200 kali per kombinasi di Task 1.
4. Jawaban kosong / bukan angka tidak dihitung salah dan tidak tersimpan — dites di Task 3 (`checkAnswer('')` → `null`).
5. Program harian saat belum ada pelajaran selesai / semua selesai tetap menghasilkan sesi berisi soal — dites di Task 2.

---

## File Structure

| File | Tanggung jawab |
|---|---|
| `index.html` | kerangka halaman, memuat script & manifest |
| `css/style.css` | tampilan |
| `js/generators.js` | `MM.gen` — generator soal per jenis & level |
| `js/lessons.js` | `MM.lessons` — isi 10 pelajaran |
| `js/storage.js` | `MM.store` — progres, streak, statistik |
| `js/daily.js` | `MM.daily` — menyusun sesi harian & level adaptif |
| `js/app.js` | router layar & UI (beranda, tutorial, sesi, latihan bebas, statistik) |
| `manifest.webmanifest`, `sw.js`, `icons/icon-192.png`, `icons/icon-512.png` | PWA |
| `tools/make_icons.py` | buat PNG ikon (stdlib saja) |
| `tests/test.html`, `tests/tests.js` | runner tes |
| `README.md` | cara pakai & pasang di HP |

### Task 1: Generator soal

**Files:** Create `js/generators.js`, `tests/test.html`, `tests/tests.js`

**Interfaces — Produces:**
- `MM.gen.types`: array `{id, name}` dengan id: `add`, `sub`, `mul`, `div`, `x11`, `sq5`, `x9`, `x5`, `near100`, `mul2d`, `pct`.
- `MM.gen.make(typeId: string, level: 1|2|3, rng?: () => number) -> {type, text, answer: number}`; `text` memakai `×`, `÷`, `−`.

Level: `add/sub` 1=1 digit+1 digit… 2=2 digit, 3=3 digit; `sub` tak pernah negatif; `div` selalu habis dibagi; `x11` 2-digit (L1 jumlah digit<10, L2 bebas, L3 3-digit); `sq5` L1 15–45, L2 55–95, L3 105–195; `x9` 9/99 × angka; `x5` × 5/25/50; `near100` perkalian dua angka 90–110; `mul2d` 2-digit × 1-digit (L1), 2×2 (L2–3); `pct` p% dari n dengan hasil bulat.

- [ ] Step 1: tulis `tests/tests.js` dengan runner mini (`test(name, fn)`, `assertEq`) yang menulis hasil ke `<pre id="out">` dan baris akhir `PASS n/n` atau `FAIL ...`. Tes: untuk tiap type × level, 200 kali `make()` → `Number.isInteger(answer) && answer >= 0`, dan `answer` sama dengan evaluasi `text` (ganti simbol, `%` → `p/100*n`). `sq5`: operand berakhiran 5. `x11`: salah satu operand 11.
- [ ] Step 2: jalankan `chrome --headless=new --disable-gpu --allow-file-access-from-files --dump-dom file:///.../tests/test.html` → FAIL (MM tidak ada).
- [ ] Step 3: implementasi `js/generators.js`.
- [ ] Step 4: jalankan ulang → `PASS`.

### Task 2: Pelajaran & program harian

**Files:** Create `js/lessons.js`, `js/daily.js`; Modify `tests/tests.js`, `tests/test.html`

**Interfaces — Consumes:** `MM.gen.make`. **Produces:**
- `MM.lessons`: array 10 `{id, title, summary, steps: string[] (paragraf HTML pendek), example: {problem, walk: string[]}, practiceType, level}`. Urutan: penjumlahan dari kiri (`add`), pengurangan dengan pembulatan (`sub`), kali 5 (`x5`), kali 9 (`x9`), kali 11 (`x11`), kuadrat berakhiran 5 (`sq5`), kali dekat 100 (`near100`), kali 2-digit (`mul2d`), pembagian (`div`), persen (`pct`).
- `MM.daily.build(progress, rng?) -> {items: Problem[]}` — 20 soal: 5 pemanasan (`add`/`sub` level skill), 10 dari pelajaran terakhir yang selesai (atau `add` jika belum ada), 5 acak dari pelajaran selesai lainnya.
- `MM.daily.nextLevel(level, accuracy) -> level` — naik jika ≥0.9 (maks 3), turun jika <0.6 (min 1).

- [ ] Step 1: tes — `build({completed: []})` → 20 item; `build({completed: semua id})` → 20 item; tiap `practiceType` ada di `MM.gen.types`; `nextLevel(1,0.95)=2`, `nextLevel(3,0.95)=3`, `nextLevel(2,0.5)=1`, `nextLevel(1,0.5)=1`.
- [ ] Step 2: jalankan → FAIL.
- [ ] Step 3: implementasi. Bentuk `progress`: `{completed: string[], levels: {[type]: 1|2|3}}`.
- [ ] Step 4: jalankan → PASS.

### Task 3: Penyimpanan, streak, statistik

**Files:** Create `js/storage.js`; Modify tes.

**Interfaces — Produces:**
- `MM.store.load(storage = localStorage) -> State`; `MM.store.save(state, storage)`.
- State: `{completed: [], levels: {}, streak: 0, lastDay: null, days: {[dateKey]: {count, correct}}, stats: {[type]: {n, correct, ms}}}`.
- `MM.store.dateKey(date: Date) -> 'YYYY-MM-DD'` (lokal).
- `MM.store.record(state, type, correct: bool, ms)` — perbarui `stats`.
- `MM.store.finishDaily(state, today: Date, correct, total)` — catat `days`, perbarui streak (kemarin → +1, hari sama → tetap, lainnya → 1).
- `MM.checkAnswer(input: string, answer) -> true|false|null` (null jika kosong/bukan angka).

- [ ] Step 1: tes dengan storage palsu (objek `getItem/setItem`): JSON rusak → default; streak 21→22 Des = +1, 22→22 = tetap, 19→22 = 1; `dateKey(new Date(2026,11,22,23,30))='2026-12-22'`; `checkAnswer('')=null`, `checkAnswer('abc')=null`, `checkAnswer('012',12)=true`.
- [ ] Step 2: FAIL. Step 3: implementasi. Step 4: PASS.

### Task 4: UI aplikasi

**Files:** Create `index.html`, `css/style.css`, `js/app.js`

**Interfaces — Consumes:** semua di atas.

Layar (router hash `#home`, `#lessons`, `#lesson/<id>`, `#session/<mode>`, `#free`, `#stats`):
- **Beranda:** streak 🔥, tombol besar "Mulai Latihan Harian" (tanda ✓ jika hari ini sudah), kalender 4 minggu terakhir, pelajaran berikutnya, tautan Tutorial / Latihan Bebas / Statistik.
- **Tutorial:** daftar 10 pelajaran (terkunci berurutan; ✓ jika selesai). Halaman pelajaran: langkah, contoh yang dibuka langkah demi langkah, tombol "Latihan (10 soal)"; ≥8/10 benar → tandai selesai.
- **Sesi:** soal besar, kotak jawaban, keypad 0–9 / hapus / OK, umpan balik benar/salah (tampilkan jawaban benar), progres n/20, ringkasan akhir (akurasi, rata-rata detik). Selesai harian → `finishDaily` + `nextLevel` per jenis.
- **Latihan bebas:** pilih jenis, level, jumlah soal (10/20/30), timer per soal opsional (off/10s/5s).
- **Statistik:** tabel per jenis: jumlah, akurasi %, rata-rata detik.

- [ ] Step 1: implementasi.
- [ ] Step 2: verifikasi — screenshot headless (`--screenshot --window-size=390,844`) untuk `#home`, `#lesson/sq5`, `#session/daily`; tak ada error konsol (jalankan `--enable-logging=stderr --v=0` dan periksa `Uncaught`).

### Task 5: PWA & README

**Files:** Create `manifest.webmanifest`, `sw.js`, `tools/make_icons.py`, `icons/*.png`, `README.md`; Modify `index.html`

- Manifest: `name` "Mental Math", `display: standalone`, `start_url: "./"`, ikon 192 & 512.
- `sw.js`: cache-first semua aset, nama cache `mm-v1`.
- Registrasi SW hanya jika `location.protocol` http/https.
- README: jalankan lokal `python -m http.server`, pasang di HP via hosting HTTPS gratis (GitHub Pages / Netlify Drop) lalu Chrome → "Tambahkan ke layar utama".

- [ ] Step 1: `python tools/make_icons.py` → dua PNG.
- [ ] Step 2: verifikasi — `python -m http.server` + headless Chrome ke `http://localhost:8000/` tanpa error; tes Task 1–3 masih PASS.
