// MM.daily — susunan sesi harian dan level adaptif.
(function () {
  var MM = (window.MM = window.MM || {});

  function lvl(levels, type, fallback) { return levels[type] || fallback || 1; }

  MM.daily = {
    SIZE: 20,

    // progress: {completed: string[], levels: {[type]: 1|2|3}}
    build: function (progress, rng, today) {
      rng = rng || Math.random;
      progress = progress || {};
      var levels = progress.levels || {};
      var done = (progress.completed || []).filter(function (id) { return MM.lessonById(id); });
      var items = [];
      var i;

      // 1) Pemanasan: 5 soal tambah/kurang.
      for (i = 0; i < 5; i++) {
        var wt = i % 2 === 0 ? 'add' : 'sub';
        items.push(MM.gen.make(wt, lvl(levels, wt, 1), rng));
      }

      // 2) Fokus: 10 soal dari pelajaran terakhir yang selesai (atau penjumlahan).
      // Jika semua pelajaran selesai, fokus bergilir per hari.
      var focus;
      if (done.length >= MM.lessons.length) {
        var t = today || new Date();
        var dayNo = Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
        focus = MM.lessons[dayNo % MM.lessons.length];
      } else focus = done.length ? MM.lessonById(done[done.length - 1]) : MM.lessons[0];
      for (i = 0; i < 10; i++) items.push(MM.gen.make(focus.practiceType, lvl(levels, focus.practiceType, focus.level), rng));

      // 3) Ulangan: 5 soal acak dari pelajaran selesai lainnya (atau perkalian dasar).
      var others = done.filter(function (id) { return id !== focus.id; }).map(MM.lessonById);
      for (i = 0; i < 5; i++) {
        if (others.length) {
          var l = others[Math.floor(rng() * others.length)];
          items.push(MM.gen.make(l.practiceType, lvl(levels, l.practiceType, l.level), rng));
        } else {
          items.push(MM.gen.make('mul', lvl(levels, 'mul', 1), rng));
        }
      }
      return { items: items, focusType: focus.practiceType };
    },

    nextLevel: function (level, accuracy) {
      level = level || 1;
      if (accuracy >= 0.9) return Math.min(3, level + 1);
      if (accuracy < 0.6) return Math.max(1, level - 1);
      return level;
    },

    // results: [{type, correct}] -> levels baru (hanya jenis dengan ≥3 soal yang diubah)
    applyResults: function (levels, results) {
      var by = {};
      results.forEach(function (r) {
        var b = by[r.type] || (by[r.type] = { n: 0, c: 0 });
        b.n++; if (r.correct) b.c++;
      });
      var out = {};
      Object.keys(levels || {}).forEach(function (k) { out[k] = levels[k]; });
      Object.keys(by).forEach(function (t) {
        if (by[t].n >= 3) {
          var base = out[t] || (MM.lessonById(t) ? MM.lessonById(t).level : 1);
          out[t] = MM.daily.nextLevel(base, by[t].c / by[t].n);
        }
      });
      return out;
    }
  };
})();
