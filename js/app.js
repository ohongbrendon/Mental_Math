// UI & router.
(function () {
  var MM = window.MM;
  var app = document.getElementById('app');
  var state = MM.store.load();
  var session = null;   // sesi yang sedang berjalan
  var timers = [];      // timeout/interval aktif untuk sesi

  function save() { MM.store.save(state); }
  function now() { return new Date(); }
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  function clearTimers() { timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); timers = []; }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function secs(ms) { return (ms / 1000).toFixed(1).replace('.', ','); }
  function topbar(title, back) {
    return '<div class="topbar"><button class="back" data-go="' + (back || '#home') + '" aria-label="Kembali">‹</button><h1>' + title + '</h1></div>';
  }
  function isUnlocked(i) { return i === 0 || state.completed.indexOf(MM.lessons[i - 1].id) >= 0 || state.completed.indexOf(MM.lessons[i].id) >= 0; }
  function nextLesson() {
    for (var i = 0; i < MM.lessons.length; i++) if (state.completed.indexOf(MM.lessons[i].id) < 0) return MM.lessons[i];
    return null;
  }

  // ---------- Beranda ----------
  function viewHome() {
    var today = now();
    var streak = MM.store.currentStreak(state, today);
    var done = MM.store.doneToday(state, today);
    var nl = nextLesson();
    // kalender 4 minggu (minggu ini + 3 sebelumnya), mulai Senin
    var monday = MM.store.addDays(today, -((today.getDay() + 6) % 7));
    var start = MM.store.addDays(monday, -21);
    var cal = '';
    var names = ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'];
    names.forEach(function (n) { cal += '<div style="background:none">' + n + '</div>'; });
    var todayKey = MM.store.dateKey(today);
    for (var i = 0; i < 28; i++) {
      var d = MM.store.addDays(start, i);
      var k = MM.store.dateKey(d);
      if (k > todayKey) break;
      cal += '<div class="' + (state.days[k] ? 'on ' : '') + (k === todayKey ? 'today' : '') + '">' + d.getDate() + '</div>';
    }
    return '' +
      '<h1>Mental Math</h1>' +
      '<div class="card"><div class="row spread"><div class="streak">🔥 ' + streak + ' <small>hari beruntun</small></div></div>' +
      '<div class="cal">' + cal + '</div></div>' +
      '<button class="btn primary" data-go="#session/daily">' + (done ? '✓ Latihan hari ini selesai — ulangi' : '▶ Mulai Latihan Harian') + '</button>' +
      (nl ? '<a class="card" href="#lesson/' + nl.id + '"><div class="muted">Pelajaran berikutnya</div><div class="row spread"><b>' +
        (MM.lessons.indexOf(nl) + 1) + '. ' + nl.title + '</b><span>›</span></div></a>'
        : '<div class="card"><b>🎓 Semua pelajaran selesai!</b><div class="muted">Latihan harian akan terus mengulang semua trik.</div></div>') +
      '<div class="grid2">' +
      '<button class="btn" data-go="#lessons">📘 Tutorial</button>' +
      '<button class="btn" data-go="#free">🎯 Latihan Bebas</button>' +
      '</div>' +
      '<button class="btn" data-go="#stats">📊 Statistik</button>';
  }

  // ---------- Tutorial ----------
  function viewLessons() {
    var html = topbar('Tutorial');
    MM.lessons.forEach(function (l, i) {
      var done = state.completed.indexOf(l.id) >= 0, open = isUnlocked(i);
      html += '<a class="card lesson-item ' + (done ? 'done' : open ? '' : 'locked') + '" ' + (open ? 'href="#lesson/' + l.id + '"' : '') + '>' +
        '<div class="num">' + (done ? '✓' : open ? i + 1 : '🔒') + '</div>' +
        '<div><div class="t">' + l.title + '</div><div class="muted">' + l.summary + '</div></div></a>';
    });
    return html;
  }

  function viewLesson(id) {
    var l = MM.lessonById(id);
    if (!l) return viewLessons();
    var i = MM.lessons.indexOf(l);
    var html = topbar((i + 1) + '. ' + l.title, '#lessons');
    html += '<div class="card">' + l.steps.map(function (s) { return '<p>' + s + '</p>'; }).join('') + '</div>';
    html += '<div class="example"><div class="muted">Contoh</div><div class="prob">' + l.example.problem + '</div><ol id="walk"></ol>' +
      '<button class="btn small" id="nextStep" style="margin-top:8px">Langkah berikutnya ›</button></div>';
    html += '<button class="btn primary" data-go="#session/lesson-' + l.id + '">Latihan (10 soal)</button>';
    html += '<p class="muted" style="text-align:center">Benar minimal 8 dari 10 untuk menyelesaikan pelajaran.</p>';
    return html;
  }
  function bindLesson(id) {
    var l = MM.lessonById(id); if (!l) return;
    var shown = 0, ol = document.getElementById('walk'), btn = document.getElementById('nextStep');
    btn.onclick = function () {
      if (shown < l.example.walk.length) {
        var li = document.createElement('li'); li.textContent = l.example.walk[shown++]; ol.appendChild(li);
      }
      if (shown >= l.example.walk.length) btn.style.display = 'none';
    };
  }

  // ---------- Latihan bebas ----------
  function viewFree() {
    var opts = MM.gen.types.map(function (t) { return '<option value="' + t.id + '">' + t.name + '</option>'; }).join('');
    return topbar('Latihan Bebas') +
      '<div class="card">' +
      '<label for="fType">Jenis soal</label><select id="fType"><option value="mix">Campuran (semua)</option>' + opts + '</select>' +
      '<label for="fLevel">Level</label><select id="fLevel"><option value="1">1 — Mudah</option><option value="2">2 — Sedang</option><option value="3">3 — Sulit</option></select>' +
      '<label for="fCount">Jumlah soal</label><select id="fCount"><option>10</option><option selected>20</option><option>30</option></select>' +
      '<label for="fTimer">Batas waktu per soal</label><select id="fTimer"><option value="0">Tanpa batas</option><option value="10">10 detik</option><option value="5">5 detik</option></select>' +
      '</div><button class="btn primary" id="fStart">Mulai</button>';
  }
  function bindFree() {
    document.getElementById('fStart').onclick = function () {
      var v = function (id) { return document.getElementById(id).value; };
      go('#session/free-' + v('fType') + '-' + v('fLevel') + '-' + v('fCount') + '-' + v('fTimer'));
    };
  }

  // ---------- Statistik ----------
  function viewStats() {
    var tn = 0, tc = 0, rows = '';
    MM.gen.types.forEach(function (t) {
      var s = state.stats[t.id];
      if (!s || !s.n) return;
      tn += s.n; tc += s.correct;
      rows += '<tr><td>' + t.name + '</td><td>' + s.n + '</td><td>' + pct(s.correct, s.n) + '%</td><td>' + secs(s.ms / s.n) + ' d</td></tr>';
    });
    var days = Object.keys(state.days).length;
    return topbar('Statistik') +
      '<div class="grid2">' +
      '<div class="card"><div class="muted">Total soal</div><div class="big">' + tn + '</div></div>' +
      '<div class="card"><div class="muted">Akurasi</div><div class="big">' + pct(tc, tn) + '%</div></div>' +
      '<div class="card"><div class="muted">Hari latihan</div><div class="big">' + days + '</div></div>' +
      '<div class="card"><div class="muted">Pelajaran selesai</div><div class="big">' + state.completed.length + '/' + MM.lessons.length + '</div></div>' +
      '</div>' +
      '<div class="card"><h2>Per jenis soal</h2>' + (rows ?
        '<table><tr><th>Jenis</th><th>Soal</th><th>Benar</th><th>Rata²</th></tr>' + rows + '</table>' :
        '<p class="muted">Belum ada data. Mulai latihan dulu!</p>') + '</div>' +
      '<button class="btn" id="reset" style="background:none;color:var(--muted)">Hapus semua data</button>';
  }
  function bindStats() {
    document.getElementById('reset').onclick = function () {
      if (confirm('Hapus semua progres, streak, dan statistik?')) {
        state = MM.store.load({ getItem: function () { return null; } }); save(); render();
      }
    };
  }

  // ---------- Sesi soal ----------
  function makeSession(mode) {
    var items, title, timer = 0, m;
    if (mode === 'daily') {
      items = MM.daily.build(state, null, now()).items; title = 'Latihan Harian';
    } else if ((m = mode.match(/^lesson-(\w+)$/)) && MM.lessonById(m[1])) {
      var l = MM.lessonById(m[1]); items = MM.lessonPractice(l); title = l.title;
    } else if ((m = mode.match(/^free-(\w+)-([123])-(\d+)-(\d+)$/))) {
      var n = Math.min(50, Number(m[3]) || 10); items = [];
      var ids = MM.gen.types.map(function (t) { return t.id; });
      for (var j = 0; j < n; j++) {
        var t = m[1] === 'mix' || ids.indexOf(m[1]) < 0 ? ids[Math.floor(Math.random() * ids.length)] : m[1];
        items.push(MM.gen.make(t, Number(m[2])));
      }
      timer = Number(m[4]) || 0; title = 'Latihan Bebas';
    } else return null;
    return { mode: mode, title: title, items: items, startedAt: now(), idx: 0, input: '', results: [], timer: timer, t0: 0, locked: false };
  }

  function viewSession() {
    var s = session, p = s.items[s.idx];
    return '<div class="topbar"><button class="back" id="quit" aria-label="Keluar">✕</button>' +
      '<div class="progress"><div style="width:' + pct(s.idx, s.items.length) + '%"></div></div>' +
      '<span class="muted">' + (s.idx + 1) + '/' + s.items.length + '</span></div>' +
      (s.timer ? '<div class="timerbar"><div id="tbar"></div></div>' : '') +
      '<div class="session">' +
      '<div class="muted" style="text-align:center">' + MM.gen.name(p.type) + '</div>' +
      '<div class="problem">' + p.text + ' =</div>' +
      '<div class="answer" id="ans">' + (s.input || '&nbsp;') + '</div>' +
      '<div class="feedback" id="fb"></div>' +
      '<div class="keypad">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return '<button data-k="' + k + '">' + k + '</button>'; }).join('') +
      '<button data-k="del" aria-label="Hapus">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok">OK</button>' +
      '</div></div>';
  }

  function bindSession() {
    var s = session;
    document.getElementById('quit').onclick = function () {
      if (!s.results.length || confirm('Keluar dari sesi? Progres sesi ini tidak disimpan.')) { session = null; clearTimers(); go('#home'); }
    };
    app.querySelectorAll('.keypad button').forEach(function (b) {
      b.onclick = function () { press(b.getAttribute('data-k')); };
    });
    s.t0 = Date.now();
    if (s.timer) {
      var bar = document.getElementById('tbar'), limit = s.timer * 1000;
      timers.push(setInterval(function () {
        var left = Math.max(0, 1 - (Date.now() - s.t0) / limit);
        bar.style.width = (left * 100) + '%';
        if (left <= 0 && !s.locked) submit(true);
      }, 100));
    }
  }

  function press(k) {
    var s = session; if (!s || s.locked) return;
    if (k === 'ok') return submit(false);
    if (k === 'del') s.input = s.input.slice(0, -1);
    else if (s.input.length < 7) s.input += k;
    document.getElementById('ans').innerHTML = s.input || '&nbsp;';
  }

  function submit(timedOut) {
    var s = session, p = s.items[s.idx];
    var ok = timedOut ? false : MM.checkAnswer(s.input, p.answer);
    if (ok === null) {
      var a = document.getElementById('ans'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake');
      return;
    }
    s.locked = true; clearTimers();
    var ms = Date.now() - s.t0;
    s.results.push({ type: p.type, text: p.text, answer: p.answer, given: s.input, correct: ok, ms: ms });
    MM.store.record(state, p.type, ok, ms); save();
    var fb = document.getElementById('fb');
    fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
    fb.textContent = ok ? '✓ Benar!' : (timedOut ? '⏱ Waktu habis — ' : '✗ ') + 'Jawaban: ' + p.answer;
    timers.push(setTimeout(function () {
      s.idx++; s.input = ''; s.locked = false;
      if (s.idx >= s.items.length) finish(); else { app.innerHTML = viewSession(); bindSession(); }
    }, ok ? 550 : 1600));
  }

  function finish() {
    var s = session, r = s.results;
    var c = r.filter(function (x) { return x.correct; }).length;
    var ms = r.reduce(function (a, x) { return a + x.ms; }, 0);
    var msg = '';
    if (s.mode === 'daily') {
      MM.store.finishDaily(state, s.startedAt, c, r.length); // dicatat di hari sesi dimulai
      state.levels = MM.daily.applyResults(state.levels, r);
      msg = '🔥 Streak: ' + MM.store.currentStreak(state, now()) + ' hari';
    } else if (s.mode.indexOf('lesson-') === 0) {
      var id = s.mode.slice(7);
      if (c >= 8) {
        if (state.completed.indexOf(id) < 0) state.completed.push(id);
        var nl = nextLesson();
        msg = '🎉 Pelajaran selesai!' + (nl ? ' Berikutnya: ' + nl.title : '');
      } else msg = 'Butuh minimal 8 benar. Baca lagi triknya lalu coba lagi 💪';
    }
    save();
    // Ganti URL sesi dengan beranda agar tombol kembali tidak memulai sesi baru.
    history.replaceState(null, '', '#home');
    var wrong = r.filter(function (x) { return !x.correct; });
    app.innerHTML = '<h1>' + s.title + ' — selesai</h1>' +
      '<div class="grid2">' +
      '<div class="card"><div class="muted">Benar</div><div class="big">' + c + '/' + r.length + '</div></div>' +
      '<div class="card"><div class="muted">Rata-rata</div><div class="big">' + secs(r.length ? ms / r.length : 0) + ' d</div></div>' +
      '</div>' +
      (msg ? '<div class="card"><b>' + msg + '</b></div>' : '') +
      (wrong.length ? '<div class="card"><h2>Yang salah</h2><ul class="wrong-list">' + wrong.map(function (x) {
        return '<li>' + x.text + ' = <b>' + x.answer + '</b> <span class="muted">(kamu: ' + (x.given || '—') + ')</span></li>';
      }).join('') + '</ul></div>' : '') +
      '<button class="btn primary" id="again">Ulangi</button>' +
      '<button class="btn" data-go="#home">Kembali ke beranda</button>';
    document.getElementById('again').onclick = function () { startSession(s.mode); };
    session = null;
  }

  function startSession(mode) {
    clearTimers();
    session = makeSession(mode);
    if (!session) return go('#home');
    app.innerHTML = viewSession(); bindSession();
  }

  // ---------- Router ----------
  function render() {
    clearTimers(); session = null;
    var h = location.hash.replace(/^#/, '') || 'home';
    var parts = h.split('/');
    window.scrollTo(0, 0);
    if (parts[0] === 'session' && parts[1]) return startSession(parts[1]);
    if (parts[0] === 'lessons') app.innerHTML = viewLessons();
    else if (parts[0] === 'lesson' && parts[1]) { app.innerHTML = viewLesson(parts[1]); bindLesson(parts[1]); }
    else if (parts[0] === 'free') { app.innerHTML = viewFree(); bindFree(); }
    else if (parts[0] === 'stats') { app.innerHTML = viewStats(); bindStats(); }
    else app.innerHTML = viewHome();
  }

  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-go]');
    if (el) { e.preventDefault(); go(el.getAttribute('data-go')); }
  });
  document.addEventListener('keydown', function (e) {
    if (!session) return;
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
    else if (e.key === 'Enter') press('ok');
  });
  window.addEventListener('hashchange', function () {
    // Tombol kembali Android di tengah sesi: minta konfirmasi dulu.
    if (session && session.results.length && !confirm('Keluar dari sesi? Progres sesi ini tidak disimpan.')) {
      history.pushState(null, '', '#session/' + session.mode);
      return;
    }
    render();
  });
  render();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
