// MM.gen — pembuat soal per jenis & level (1..3).
(function () {
  var MM = (window.MM = window.MM || {});

  function ri(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function gcd(a, b) { while (b) { var t = b; b = a % b; a = t; } return a; }
  function P(type, text, answer) { return { type: type, text: text, answer: answer }; }
  function mulP(type, a, b, rng) { return rng() < 0.5 ? P(type, a + ' × ' + b, a * b) : P(type, b + ' × ' + a, a * b); }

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
    pct: function (L, r) {
      var p = L === 1 ? pick(r, [10, 50, 25]) : L === 2 ? pick(r, [5, 15, 20, 75]) : pick(r, [12, 35, 45, 65, 120]);
      var step = 100 / gcd(p, 100);
      var maxK = L === 1 ? 20 : L === 2 ? 30 : 15;
      var n = step * ri(r, 1, maxK);
      if (n < 20) n = step * Math.ceil(20 / step);
      return P('pct', p + '% dari ' + n, Math.round(p * n / 100));
    }
  };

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
      { id: 'pct', name: 'Persen' }
    ],
    make: function (type, level, rng) {
      var f = makers[type];
      if (!f) throw new Error('jenis soal tidak dikenal: ' + type);
      var L = Math.max(1, Math.min(3, Number(level) || 1));
      return f(L, rng || Math.random);
    },
    name: function (type) {
      for (var i = 0; i < this.types.length; i++) if (this.types[i].id === type) return this.types[i].name;
      return type;
    }
  };
})();
