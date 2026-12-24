// MM.gen — pembuat soal per jenis & level (1..3).
(function () {
  var MM = (window.MM = window.MM || {});

  function ri(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function gcd(a, b) { while (b) { var t = b; b = a % b; a = t; } return a; }
  function P(type, text, answer) { return { type: type, text: text, answer: answer }; }
  function mulP(type, a, b, rng) { return rng() < 0.5 ? P(type, a + ' × ' + b, a * b) : P(type, b + ' × ' + a, a * b); }

  function noTen(r, a, b) { var n; do { n = ri(r, a, b); } while (n % 10 === 0); return n; }

  var makers = {
    add: function (L, r) {
      var a, b;
      if (L === 1) { a = ri(r, 11, 99); b = ri(r, 2, 9); }
      else if (L === 2) { a = ri(r, 11, 99); b = ri(r, 11, 99); }
      else { a = ri(r, 101, 999); b = ri(r, 101, 999); }
      return P('add', a + ' + ' + b, a + b);
    },
    sub: function (L, r) {
      var a, b;
      if (L === 1) { a = ri(r, 11, 99); b = ri(r, 2, 9); }
      else if (L === 2) { a = ri(r, 30, 99); b = ri(r, 11, a - 1); }
      else { a = ri(r, 300, 999); b = ri(r, 101, a - 1); }
      return P('sub', a + ' − ' + b, a - b);
    },
    mul: function (L, r) {
      if (L === 1) return mulP('mul', ri(r, 2, 9), ri(r, 2, 9), r);
      if (L === 2) return mulP('mul', ri(r, 11, 19), ri(r, 2, 9), r);
      return mulP('mul', ri(r, 12, 25), ri(r, 12, 25), r);
    },
    div: function (L, r) {
      var b, q;
      if (L === 1) { b = ri(r, 2, 9); q = ri(r, 2, 10); }
      else if (L === 2) { b = ri(r, 2, 9); q = ri(r, 11, 50); }
      else { b = ri(r, 11, 25); q = ri(r, 2, 30); }
      return P('div', (b * q) + ' ÷ ' + b, q);
    },
    x11: function (L, r) {
      var n;
      if (L === 1) { var t = ri(r, 1, 8); n = t * 10 + ri(r, 0, 9 - t); }
      else if (L === 2) { var tt = ri(r, 2, 9); n = tt * 10 + ri(r, 10 - tt, 9); }
      else n = ri(r, 101, 999);
      return P('x11', n + ' × 11', n * 11);
    },
    sq5: function (L, r) {
      var n;
      if (L === 1) n = ri(r, 1, 4) * 10 + 5;
      else if (L === 2) n = ri(r, 5, 9) * 10 + 5;
      else n = ri(r, 10, 19) * 10 + 5;
      return P('sq5', n + '²', n * n);
    },
    x9: function (L, r) {
      if (L === 1) return mulP('x9', 9, ri(r, 2, 20), r);
      if (L === 2) return r() < 0.5 ? mulP('x9', 9, ri(r, 21, 99), r) : mulP('x9', 99, ri(r, 2, 9), r);
      return mulP('x9', 99, ri(r, 11, 99), r);
    },
    x5: function (L, r) {
      if (L === 1) return mulP('x5', 5, ri(r, 12, 98), r);
      if (L === 2) return mulP('x5', 25, ri(r, 4, 48), r);
      return mulP('x5', 50, ri(r, 52, 248), r);
    },
    near100: function (L, r) {
      var a, b;
      if (L === 1) { a = ri(r, 90, 99); b = ri(r, 90, 99); }
      else if (L === 2) { a = ri(r, 101, 110); b = ri(r, 101, 110); }
      else { a = ri(r, 90, 99); b = ri(r, 101, 110); }
      return mulP('near100', a, b, r);
    },
    mul2d: function (L, r) {
      if (L === 1) return mulP('mul2d', ri(r, 12, 99), ri(r, 2, 9), r);
      if (L === 2) return mulP('mul2d', ri(r, 11, 49), ri(r, 11, 29), r);
      return mulP('mul2d', ri(r, 21, 99), ri(r, 21, 99), r);
    },
    x4: function (L, r) {
      if (L === 1) return P('x4', ri(r, 12, 49) + ' × 4', 0);
      if (L === 2) return P('x4', ri(r, 12, 49) + ' × 8', 0);
      return P('x4', ri(r, 51, 199) + ' × ' + pick(r, [4, 8]), 0);
    },
    x15: function (L, r) {
      var n = L === 1 ? 2 * ri(r, 2, 20) : L === 2 ? ri(r, 11, 49) : ri(r, 51, 199);
      return P('x15', n + ' × 15', 0);
    },
    from100: function (L, r) {
      var base = L === 1 ? 100 : L === 2 ? 1000 : 10000;
      return P('from100', base + ' − ' + ri(r, base / 10 + 1, base - 1), 0);
    },
    sum10: function (L, r) {
      var t = L === 1 ? ri(r, 1, 4) : L === 2 ? ri(r, 5, 9) : ri(r, 10, 19);
      var u = ri(r, 1, 9);
      return P('sum10', (t * 10 + u) + ' × ' + (t * 10 + 10 - u), 0);
    },
    diffsq: function (L, r) {
      var m = L === 3 ? 10 * ri(r, 11, 19) : 10 * ri(r, 2, 9);
      var d = L === 1 ? ri(r, 1, 3) : ri(r, 1, 9);
      return P('diffsq', (m - d) + ' × ' + (m + d), 0);
    },
    sq2d: function (L, r) {
      var n = L === 1 ? noTen(r, 11, 39) : L === 2 ? noTen(r, 41, 69) : noTen(r, 71, 99);
      return P('sq2d', n + '²', n * n);
    },
    cross: function (L, r) {
      if (L === 1) return P('cross', ri(r, 11, 29) + ' × ' + ri(r, 11, 29), 0);
      if (L === 2) return P('cross', ri(r, 21, 59) + ' × ' + ri(r, 21, 59), 0);
      return P('cross', ri(r, 41, 99) + ' × ' + ri(r, 41, 99), 0);
    },
    div5: function (L, r) {
      var d, q;
      if (L === 1) { d = 5; q = ri(r, 11, 99); }
      else if (L === 2) { d = 25; q = ri(r, 4, 40); }
      else if (r() < 0.5) { d = 5; q = ri(r, 101, 400); }
      else { d = 25; q = ri(r, 41, 120); }
      return P('div5', (d * q) + ' ÷ ' + d, q);
    },
    pct: function (L, r) {
      var p = L === 1 ? pick(r, [10, 50, 25]) : L === 2 ? pick(r, [5, 15, 20, 75]) : pick(r, [12, 35, 45, 65, 120]);
      var step = 100 / gcd(p, 100);
      var maxK = L === 1 ? 20 : L === 2 ? 30 : 15;
      var n = step * ri(r, 1, maxK);
      if (n < 20) n = step * Math.ceil(20 / step);
      return P('pct', p + '% dari ' + n, Math.round(p * n / 100));
    }
  };

  // Jenis yang jawabannya dihitung dari teks soal (a × b / a − b).
  var LAZY = { x4: 1, x15: 1, from100: 1, sum10: 1, diffsq: 1, cross: 1 };

  MM.gen = {
    types: [
      { id: 'add', name: 'Penjumlahan' },
      { id: 'sub', name: 'Pengurangan' },
      { id: 'mul', name: 'Perkalian dasar' },
      { id: 'div', name: 'Pembagian' },
      { id: 'x11', name: 'Kali 11' },
      { id: 'sq5', name: 'Kuadrat berakhiran 5' },
      { id: 'x9', name: 'Kali 9 / 99' },
      { id: 'x5', name: 'Kali 5 / 25 / 50' },
      { id: 'near100', name: 'Kali dekat 100' },
      { id: 'mul2d', name: 'Kali 2 digit' },
      { id: 'pct', name: 'Persen' },
      { id: 'x4', name: 'Kali 4 / 8' },
      { id: 'x15', name: 'Kali 15' },
      { id: 'from100', name: 'Kurang dari 100 / 1000' },
      { id: 'sum10', name: 'Satuan berjumlah 10' },
      { id: 'diffsq', name: 'Selisih kuadrat' },
      { id: 'sq2d', name: 'Kuadrat 2 digit' },
      { id: 'cross', name: 'Perkalian silang' },
      { id: 'div5', name: 'Bagi 5 / 25' }
    ],
    make: function (type, level, rng) {
      var f = makers[type];
      if (!f) throw new Error('jenis soal tidak dikenal: ' + type);
      var L = Math.max(1, Math.min(3, Number(level) || 1));
      var p = f(L, rng || Math.random);
      var m = /^(\d+) ([×−]) (\d+)$/.exec(p.text);
      if (m && LAZY[type]) p.answer = m[2] === '×' ? Number(m[1]) * Number(m[3]) : Number(m[1]) - Number(m[3]);
      return p;
    },
    name: function (type) {
      for (var i = 0; i < this.types.length; i++) if (this.types[i].id === type) return this.types[i].name;
      return type;
    }
  };
})();
