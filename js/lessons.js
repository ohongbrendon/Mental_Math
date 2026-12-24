// MM.lessons — 10 pelajaran trik mental math, berurutan.
(function () {
  var MM = (window.MM = window.MM || {});
  MM.lessons = [
    {
      id: 'add', practiceType: 'add', level: 2,
      title: 'Penjumlahan dari kiri',
      summary: 'Jumlahkan puluhan dulu, baru satuan — seperti membaca.',
      steps: [
        'Di sekolah kita menjumlah dari kanan (satuan dulu). Di kepala, lebih mudah <b>dari kiri</b>: angka terbesar dulu, jadi kamu sudah tahu "kira-kira" hasilnya sejak awal.',
        'Pecah angka kedua menjadi puluhan dan satuan. Tambahkan puluhannya dulu, lalu satuannya.',
        'Variasi: jika satuan angka kedua besar (7, 8, 9), bulatkan ke atas lalu kurangi. Contoh: + 39 = + 40 − 1.'
      ],
      example: {
        problem: '47 + 38',
        walk: ['Puluhan dulu: 47 + 30 = 77', 'Lalu satuan: 77 + 8 = 85', 'Cara bulat: 47 + 40 − 2 = 85', 'Jawaban: 85']
      }
    },
    {
      id: 'sub', practiceType: 'sub', level: 2,
      title: 'Pengurangan dengan pembulatan',
      summary: 'Bulatkan angka pengurang, lalu kembalikan selisihnya.',
      steps: [
        'Mengurangi angka bulat (10, 20, 50…) jauh lebih mudah daripada angka acak.',
        'Bulatkan pengurang ke <b>atas</b> ke puluhan terdekat, kurangi, lalu <b>tambahkan kembali</b> kelebihannya.',
        'Alternatif "menghitung naik": dari angka kecil, berapa langkah sampai angka besar? 47 → 50 (3) → 83 (33) → total 36.'
      ],
      example: {
        problem: '83 − 47',
        walk: ['Bulatkan 47 menjadi 50 (kelebihan 3)', '83 − 50 = 33', 'Kembalikan kelebihan: 33 + 3 = 36', 'Jawaban: 36']
      }
    },
    {
      id: 'x5', practiceType: 'x5', level: 1, practiceLevels: [1, 2, 3],
      title: 'Kali 5, 25, dan 50',
      summary: '×5 = ×10 lalu bagi 2. ×25 = ×100 lalu bagi 4.',
      steps: [
        '5 adalah setengah dari 10. Jadi <b>n × 5 = (n × 10) ÷ 2</b>. Tambah nol, lalu bagi dua.',
        '25 adalah seperempat dari 100. Jadi <b>n × 25 = (n × 100) ÷ 4</b> — tambah dua nol, bagi 2 dua kali.',
        '50 adalah setengah dari 100: <b>n × 50 = (n × 100) ÷ 2</b>.',
        'Tips: membagi dulu juga boleh jika angkanya genap: 48 × 5 = 24 × 10 = 240.'
      ],
      example: {
        problem: '36 × 25',
        walk: ['36 × 100 = 3600', '3600 ÷ 2 = 1800', '1800 ÷ 2 = 900', 'Jawaban: 900']
      }
    },
    {
      id: 'x9', practiceType: 'x9', level: 1, practiceLevels: [1, 3],
      title: 'Kali 9 dan 99',
      summary: '×9 = ×10 dikurangi angka itu sendiri.',
      steps: [
        '9 = 10 − 1, jadi <b>n × 9 = n × 10 − n</b>.',
        '99 = 100 − 1, jadi <b>n × 99 = n × 100 − n</b>.',
        'Kalikan dengan 10 atau 100 itu mudah (tambah nol), lalu satu pengurangan saja.'
      ],
      example: {
        problem: '47 × 99',
        walk: ['47 × 100 = 4700', '4700 − 47 = 4653', 'Jawaban: 4653']
      }
    },
    {
      id: 'x11', practiceType: 'x11', level: 1, practiceLevels: [1, 2],
      title: 'Kali 11',
      summary: 'Pisahkan digit, sisipkan jumlahnya di tengah.',
      steps: [
        'Untuk angka 2 digit <b>AB × 11</b>: tulis A, lalu (A + B), lalu B.',
        'Contoh 53 × 11: 5 | 5+3 | 3 → <b>583</b>.',
        'Jika A + B ≥ 10, simpan 1 ke digit kiri. 78 × 11: 7 | 15 | 8 → 7+1 | 5 | 8 → <b>858</b>.',
        'Untuk 3 digit ABC: A | A+B | B+C | C (dengan simpanan dari kanan). 243 × 11 = 2 | 6 | 7 | 3 = 2673.'
      ],
      example: {
        problem: '78 × 11',
        walk: ['Digit: 7 dan 8', 'Tengah: 7 + 8 = 15 → tulis 5, simpan 1', 'Kiri: 7 + 1 = 8', 'Jawaban: 858']
      }
    },
    {
      id: 'sq5', practiceType: 'sq5', level: 1,
      title: 'Kuadrat angka berakhiran 5',
      summary: 'n × (n+1), lalu tempelkan 25.',
      steps: [
        'Untuk angka berakhiran 5, ambil bagian depannya (n). Contoh 65 → n = 6.',
        'Hitung <b>n × (n + 1)</b>: 6 × 7 = 42.',
        'Tempelkan <b>25</b> di belakang: 4225. Selesai!',
        'Berlaku juga untuk 3 digit: 115² → 11 × 12 = 132 → 13225.'
      ],
      example: {
        problem: '85²',
        walk: ['n = 8', '8 × 9 = 72', 'Tempel 25 → 7225', 'Jawaban: 7225']
      }
    },
    {
      id: 'near100', practiceType: 'near100', level: 1,
      title: 'Kali angka dekat 100',
      summary: 'Pakai selisih dari 100, lalu kalikan selisihnya.',
      steps: [
        'Hitung selisih tiap angka dari 100. 96 → kurang 4, 97 → kurang 3.',
        'Kurangi salah satu angka dengan selisih yang lain: 96 − 3 = 93 (atau 97 − 4 = 93). Ini dua digit pertama.',
        'Kalikan kedua selisih: 4 × 3 = 12. Ini dua digit terakhir (tulis 2 digit, mis. 2 → 02). Hasil: <b>9312</b>.',
        'Di atas 100: 104 × 107 → 104 + 7 = 111, 4 × 7 = 28 → 11128.',
        'Campuran (satu di bawah, satu di atas): 97 × 104 → 97 + 4 = 101 → 10100, lalu kurangi 3 × 4 = 12 → 10088.'
      ],
      example: {
        problem: '93 × 98',
        walk: ['Selisih: 7 dan 2', '93 − 2 = 91 → 9100', '7 × 2 = 14', 'Jawaban: 9114']
      }
    },
    {
      id: 'mul2d', practiceType: 'mul2d', level: 1,
      title: 'Perkalian 2 digit dengan memecah',
      summary: 'Pecah satu angka menjadi puluhan + satuan, kalikan masing-masing.',
      steps: [
        'Pecah angka yang lebih "rumit": 47 = 40 + 7.',
        'Kalikan tiap bagian lalu jumlahkan: 47 × 6 = 40 × 6 + 7 × 6 = 240 + 42 = 282.',
        'Untuk 2 digit × 2 digit, pecah salah satunya saja: 23 × 14 = 23 × 10 + 23 × 4 = 230 + 92 = 322.',
        'Kadang lebih mudah membulatkan: 49 × 6 = 50 × 6 − 6 = 294.'
      ],
      example: {
        problem: '36 × 7',
        walk: ['30 × 7 = 210', '6 × 7 = 42', '210 + 42 = 252', 'Jawaban: 252']
      }
    },
    {
      id: 'div', practiceType: 'div', level: 2,
      title: 'Pembagian dengan memecah',
      summary: 'Pecah angka yang dibagi menjadi bagian yang mudah dibagi.',
      steps: [
        'Cari kelipatan pembagi yang mudah (×10, ×20, ×30…) yang mendekati angka yang dibagi.',
        '252 ÷ 7: 210 adalah 7 × 30. Sisanya 252 − 210 = 42 = 7 × 6. Jadi 30 + 6 = <b>36</b>.',
        'Untuk ÷ 4: bagi 2 dua kali. Untuk ÷ 5: kali 2 lalu bagi 10 (85 ÷ 5 = 170 ÷ 10 = 17).'
      ],
      example: {
        problem: '378 ÷ 9',
        walk: ['9 × 40 = 360', '378 − 360 = 18 = 9 × 2', '40 + 2 = 42', 'Jawaban: 42']
      }
    },
    {
      id: 'pct', practiceType: 'pct', level: 1,
      title: 'Menghitung persen',
      summary: 'Mulai dari 10% dan 50%, lalu susun.',
      steps: [
        '<b>10%</b> = geser koma satu kali (bagi 10). <b>50%</b> = setengah. <b>25%</b> = seperempat.',
        '<b>5%</b> = setengah dari 10%. <b>15%</b> = 10% + 5%. <b>20%</b> = 10% × 2. <b>75%</b> = 50% + 25%.',
        'Trik tukar: <b>a% dari b = b% dari a</b>. 8% dari 50 = 50% dari 8 = 4.'
      ],
      example: {
        problem: '15% dari 80',
        walk: ['10% dari 80 = 8', '5% = setengahnya = 4', '8 + 4 = 12', 'Jawaban: 12']
      }
    },
    {
      id: 'x4', practiceType: 'x4', level: 1, practiceLevels: [1, 2],
      title: 'Kali 4 dan 8',
      summary: 'Gandakan 2 kali untuk ×4, 3 kali untuk ×8.',
      steps: [
        'Menggandakan (×2) jauh lebih mudah daripada mengalikan dengan 4 atau 8.',
        '<b>×4 = gandakan 2 kali.</b> 37 × 4: 37 → 74 → 148.',
        '<b>×8 = gandakan 3 kali.</b> 37 × 8: 37 → 74 → 148 → 296.',
        'Tips menggandakan: gandakan puluhan dan satuan terpisah. 74 × 2 = 140 + 8 = 148.'
      ],
      example: {
        problem: '43 × 8',
        walk: ['Gandakan 1×: 86', 'Gandakan 2×: 172', 'Gandakan 3×: 344', 'Jawaban: 344']
      }
    },
    {
      id: 'x15', practiceType: 'x15', level: 1, practiceLevels: [1, 2],
      title: 'Kali 15',
      summary: 'n × 10, lalu tambah setengahnya.',
      steps: [
        '15 = 10 + 5, dan 5 adalah setengah dari 10.',
        'Jadi <b>n × 15 = (n × 10) + setengah dari (n × 10)</b>.',
        '24 × 15: 240 + 120 = 360.',
        'Angka ganjil juga bisa: 37 × 15 = 370 + 185 = 555.'
      ],
      example: {
        problem: '46 × 15',
        walk: ['46 × 10 = 460', 'Setengahnya: 230', '460 + 230 = 690', 'Jawaban: 690']
      }
    },
    {
      id: 'from100', practiceType: 'from100', level: 1, practiceLevels: [1, 2],
      title: 'Pengurangan dari 100 dan 1000',
      summary: 'Semua digit dari 9, digit terakhir dari 10.',
      steps: [
        'Untuk 100, 1000, 10000 dikurangi suatu angka: kurangi <b>setiap digit dari 9</b>, kecuali <b>digit terakhir dari 10</b>.',
        '1000 − 367: 9−3 = 6, 9−6 = 3, 10−7 = 3 → <b>633</b>.',
        '100 − 58: 9−5 = 4, 10−8 = 2 → 42.',
        'Jika angkanya berakhiran 0, abaikan nol itu dulu: 1000 − 360 → 100 − 36 = 64 → 640.'
      ],
      example: {
        problem: '1000 − 478',
        walk: ['9 − 4 = 5', '9 − 7 = 2', '10 − 8 = 2', 'Jawaban: 522']
      }
    },
    {
      id: 'sum10', practiceType: 'sum10', level: 1, practiceLevels: [1, 2],
      title: 'Puluhan sama, satuan berjumlah 10',
      summary: 'Puluhan × (puluhan+1), lalu tempel satuan × satuan.',
      steps: [
        'Berlaku jika puluhannya sama dan satuannya berjumlah 10, misalnya 43 × 47 (3 + 7 = 10).',
        'Kalikan puluhan dengan (puluhan + 1): 4 × 5 = 20.',
        'Kalikan kedua satuan: 3 × 7 = 21. Tempel di belakang: <b>2021</b>.',
        'Hasil satuan selalu ditulis 2 digit: 81 × 89 → 8 × 9 = 72, 1 × 9 = 09 → 7209.',
        'Ini perluasan trik kuadrat berakhiran 5 (35 × 35 juga satuannya 5 + 5 = 10).'
      ],
      example: {
        problem: '62 × 68',
        walk: ['6 × 7 = 42', '2 × 8 = 16', 'Tempel: 42 | 16', 'Jawaban: 4216']
      }
    },
    {
      id: 'diffsq', practiceType: 'diffsq', level: 1, practiceLevels: [1, 2],
      title: 'Selisih kuadrat',
      summary: 'Dua angka berjarak sama dari angka bulat: tengah² − jarak².',
      steps: [
        'Jika dua angka sama jauhnya dari satu angka bulat, pakai <b>(m − d) × (m + d) = m² − d²</b>.',
        '48 × 52: tengahnya 50, jaraknya 2 → 2500 − 4 = <b>2496</b>.',
        '67 × 73: tengah 70, jarak 3 → 4900 − 9 = 4891.',
        'Cara cari tengah: jumlahkan kedua angka lalu bagi 2.'
      ],
      example: {
        problem: '37 × 43',
        walk: ['Tengah: 40, jarak: 3', '40² = 1600', '3² = 9', '1600 − 9 = 1591', 'Jawaban: 1591']
      }
    },
    {
      id: 'sq2d', practiceType: 'sq2d', level: 1, practiceLevels: [1, 2],
      title: 'Kuadrat 2 digit apa saja',
      summary: 'Bulatkan ke puluhan, geser yang lain sama jauh, tambah jarak².',
      steps: [
        'n² = (n + d) × (n − d) + d². Pilih d supaya salah satu angka menjadi puluhan bulat.',
        '47²: naik 3 ke 50, turun 3 ke 44 → 50 × 44 = 2200, tambah 3² = 9 → <b>2209</b>.',
        '62²: turun 2 ke 60, naik 2 ke 64 → 60 × 64 = 3840, tambah 4 → 3844.',
        'Pilih arah pembulatan yang terdekat agar d kecil.'
      ],
      example: {
        problem: '38²',
        walk: ['Naik 2 → 40, turun 2 → 36', '40 × 36 = 1440', '2² = 4', '1440 + 4 = 1444', 'Jawaban: 1444']
      }
    },
    {
      id: 'cross', practiceType: 'cross', level: 1, practiceLevels: [1, 2],
      title: 'Perkalian silang (2 digit × 2 digit)',
      summary: 'Satuan, lalu silang, lalu puluhan — dari kanan ke kiri.',
      steps: [
        'Untuk AB × CD, hitung tiga bagian dari kanan: <b>satuan</b> (B × D), <b>silang</b> (A × D + B × C), <b>puluhan</b> (A × C).',
        'Setiap bagian hanya menyisakan satu digit; kelebihannya disimpan ke bagian kiri.',
        '23 × 41: satuan 3 × 1 = 3; silang 2 × 1 + 3 × 4 = 14 → tulis 4 simpan 1; puluhan 2 × 4 = 8 + 1 = 9 → <b>943</b>.',
        '47 × 36: 7 × 6 = 42 → 2 simpan 4; 4 × 6 + 7 × 3 = 45 + 4 = 49 → 9 simpan 4; 4 × 3 = 12 + 4 = 16 → 1692.'
      ],
      example: {
        problem: '32 × 24',
        walk: ['Satuan: 2 × 4 = 8', 'Silang: 3 × 4 + 2 × 2 = 16 → tulis 6, simpan 1', 'Puluhan: 3 × 2 = 6, + 1 = 7', 'Jawaban: 768']
      }
    },
    {
      id: 'div5', practiceType: 'div5', level: 1, practiceLevels: [1, 2],
      title: 'Bagi 5 dan 25',
      summary: '÷5 = ×2 lalu ÷10. ÷25 = ×4 lalu ÷100.',
      steps: [
        'Membagi dengan 5 sama dengan mengalikan 2 lalu membagi 10: <b>340 ÷ 5 = 680 ÷ 10 = 68</b>.',
        'Membagi dengan 25 sama dengan mengalikan 4 lalu membagi 100: <b>900 ÷ 25 = 3600 ÷ 100 = 36</b>.',
        'Kebalikan dari trik kali 5 dan kali 25 di pelajaran 3.'
      ],
      example: {
        problem: '475 ÷ 25',
        walk: ['475 × 4 = 1900', '1900 ÷ 100 = 19', 'Jawaban: 19']
      }
    }
  ];
  // 10 soal latihan pelajaran; level bergiliran agar semua varian trik muncul.
  MM.lessonPractice = function (lesson, rng) {
    var lv = lesson.practiceLevels || [lesson.level], items = [];
    for (var i = 0; i < 10; i++) items.push(MM.gen.make(lesson.practiceType, lv[i % lv.length], rng));
    return items;
  };
  MM.lessonById = function (id) {
    for (var i = 0; i < MM.lessons.length; i++) if (MM.lessons[i].id === id) return MM.lessons[i];
    return null;
  };
})();
