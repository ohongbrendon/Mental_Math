# Mode RPG — Desain

**Tujuan:** Membuat latihan mental math terasa seperti game RPG supaya lebih semangat latihan tiap hari. Pemakai: pemilik aplikasi sendiri.

**Disetujui user (2026-12-29):**
- Pahlawan dengan level 1–50; XP dari jawaban benar (bonus cepat & combo).
- Peta petualangan: 18 pelajaran = 18 tahap dalam 6 wilayah (3 tahap + 1 bos per wilayah), terbuka berurutan.
- Pertarungan: kitab jurus (tutorial) lalu lawan monster ber-HP. Benar = serang, combo = kritis; salah/waktu habis = diserang. HP monster habis = menang (menggantikan aturan 8/10). HP pahlawan habis = kalah, bisa coba lagi.
- Bos wilayah mencampur jurus wilayah itu.
- Misi harian = latihan harian 20 soal; hadiah XP + koin; streak = pengali bonus.
- Toko: ramuan (dipakai saat bertarung), senjata, baju zirah, kostum (avatar).
- Grafik emoji + animasi CSS, tanpa aset luar (tetap offline).
- Latihan bebas → "Arena"; statistik → "Profil pahlawan".
- Progres lama tetap: pelajaran selesai = tahap selesai.

**Pendekatan:** logika game murni di `js/rpg.js` (dites unit), UI tipis di `js/app.js`. Alternatif yang ditolak: framework game/canvas (berat, butuh aset, sulit dites), atau menempelkan XP saja tanpa peta/pertarungan (tidak memenuhi "seperti game RPG").

**Keputusan pembuat (bisa dikoreksi):**
- Angka keseimbangan: HP pahlawan 100 + 10/level, serangan 20 + 2/level; monster tahap i: HP 140 + 20i, serangan 15 + 2i; bos: HP ×2,2, serangan ×1,3. Kritis ×1,5 saat combo ≥ 3; cepat (< 4 dtk) +20%.
- XP naik level: 50 + 25 × (level − 1).
- Tiap wilayah 3 tahap berurutan sesuai urutan pelajaran.
- Arena memberi 5 XP per benar, tanpa koin.
- Batas waktu per soal di pertarungan: tidak ada (sama seperti latihan pelajaran sebelumnya).
