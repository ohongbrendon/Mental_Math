# Mental Math PWA — Desain Singkat

**Tujuan:** Aplikasi latihan mental math untuk dipakai sendiri di Android, berisi tutorial trik dan program latihan harian.

**Pendekatan (dipilih: PWA):**
- PWA (HTML/CSS/JS, tanpa build tool) — dipasang lewat Chrome "Tambahkan ke layar utama", offline. **Dipilih**: tidak perlu memasang SDK, cukup untuk pemakaian pribadi.
- APK native (Kotlin/Flutter) — perlu Android SDK/JDK beberapa GB; tak perlu untuk pemakaian pribadi.
- Python/Kivy — build APK butuh Linux/WSL; berat dan UI kurang luwes.

**Fitur:**
- Tutorial ±10 pelajaran berurutan (penjelasan, contoh langkah, 10 soal latihan khusus trik).
- Program harian ±5 menit: pemanasan → trik yang sedang dipelajari → ulangan trik lama; kesulitan adaptif dari akurasi; streak & kalender.
- Latihan bebas: pilih jenis soal, level, dengan/tanpa timer.
- Statistik akurasi & rata-rata waktu per jenis soal.
- Data disimpan di localStorage. Bahasa Indonesia.

**Non-goal:** akun/login, server, Play Store.

**Diserahkan ke pembuat:** gaya visual, detail generator soal, cara menyajikan untuk dipasang di HP (server lokal / hosting statis).
