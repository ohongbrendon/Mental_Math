// UI & router — mode RPG.
(function () {
  var MM = window.MM, R = MM.rpg;
  var APP_VERSION = '4'; // samakan dengan CACHE di sw.js
  var app = document.getElementById('app');
  var state = MM.store.load();
  var active = null;   // kuis yang sedang berjalan: {kind:'session'|'battle', ...}
  var timers = [];
  var pendingReload = false; // versi baru siap, dimuat ulang setelah kuis selesai

  // ---------- util ----------
  function save() { MM.store.save(state); }
  function now() { return new Date(); }
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  function clearTimers() { timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); timers = []; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function secs(ms) { return (ms / 1000).toFixed(1).replace('.', ','); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function topbar(title, back, right) {
    return '<div class="topbar"><button class="back" data-go="' + (back || '#home') + '" aria-label="Kembali">‹</button><h1>' + title + '</h1>' + (right || '') + '</div>';
  }
  function bar(val, max, cls) { return '<div class="bar ' + (cls || '') + '"><div style="width:' + pct(val, max) + '%"></div></div>'; }
  function goldTag() { return '<span class="pill">🪙 ' + state.gold + '</span>'; }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 1800);
  }
  function nextOpenNode() { return R.nodes(state).filter(function (n) { return n.status === 'open'; })[0] || null; }
  function nodeById(id) { return R.nodes(state).filter(function (n) { return n.id === id; })[0] || null; }

  function heroCard(compact) {
    var li = R.levelInfo(state.xp), hs = R.heroStats(state);
    return '<div class="card hero">' +
      '<div class="row"><div class="avatar">' + R.avatar(state) + '</div>' +
      '<div style="flex:1"><div class="row spread"><b id="heroName">' + esc(state.heroName) + '</b><span class="lvl">Lv ' + li.level + '</span></div>' +
      (li.need ? bar(li.into, li.need, 'xp') + '<div class="muted small">XP ' + li.into + ' / ' + li.need + '</div>'
        : '<div class="muted small">Level maksimum!</div>') +
      '</div></div>' +
      (compact ? '' : '<div class="statrow"><span>❤️ ' + hs.maxHp + '</span><span>⚔️ ' + hs.atk + '</span><span>🪙 ' + state.gold + '</span><span>🧪 ' + state.items.potion + '</span><span>🔥 ' + MM.store.currentStreak(state, now()) + '</span></div>') +
      '</div>';
  }

  // ---------- Beranda ----------
  function viewHome() {
    var done = MM.store.doneToday(state, now());
    var nx = nextOpenNode();
    var rw = R.dailyPreview(state, now());
    return '<h1 class="title">⚔️ Mental Math Quest</h1>' + heroCard(false) +
      '<button class="btn primary big-btn" data-go="#daily">' +
      (done ? '✓ Misi harian selesai<br><small>Latihan tambahan (5 XP per benar)</small>' : '📜 Misi Harian<br><small>Hadiah hingga ' + rw.xp + ' XP · 🪙 ' + rw.gold + '</small>') + '</button>' +
      (nx ? '<a class="card next" href="#stage/' + nx.id + '"><div class="muted small">Petualangan berikutnya</div>' +
        '<div class="row spread"><span><span class="em">' + nx.emoji + '</span> <b>' + nx.name + '</b><br><span class="muted small">' + nx.title + '</span></span><span>›</span></div></a>'
        : '<div class="card"><b>👑 Semua wilayah ditaklukkan!</b><div class="muted">Kamu juara Mental Math. Terus jaga streak lewat misi harian.</div></div>') +
      '<div class="grid2">' +
      '<button class="btn" data-go="#map">🗺️ Peta</button>' +
      '<button class="btn" data-go="#arena">🏟️ Arena</button>' +
      '<button class="btn" data-go="#shop">🛒 Toko</button>' +
      '<button class="btn" data-go="#profile">👤 Profil</button>' +
      '</div>' +
      '<p class="muted small center" id="ver">Versi ' + APP_VERSION + '</p>';
  }

  // ---------- Peta ----------
  function viewMap() {
    var ns = R.nodes(state), html = topbar('Peta Petualangan', '#home', goldTag());
    R.AREAS.forEach(function (a) {
      var list = ns.filter(function (n) { return n.areaId === a.id; });
      var cleared = list.filter(function (n) { return n.status === 'cleared'; }).length;
      var locked = list[0].status === 'locked';
      html += '<div class="card area' + (locked ? ' locked' : '') + '"><div class="row spread"><h2>' + a.emoji + ' ' + a.name + '</h2><span class="muted small">' + cleared + '/4</span></div>';
      list.forEach(function (n) {
        var icon = n.status === 'cleared' ? '✅' : n.status === 'open' ? '⚔️' : '🔒';
        html += '<a class="node ' + n.status + (n.kind === 'boss' ? ' boss' : '') + '" ' + (n.status !== 'locked' ? 'href="#stage/' + n.id + '"' : '') + '>' +
          '<span class="em">' + (n.status === 'locked' ? '❔' : n.emoji) + '</span>' +
          '<span class="grow"><b>' + (n.status === 'locked' ? '???' : n.name) + '</b><br><span class="muted small">' + n.title + '</span></span>' +
          '<span>' + icon + '</span></a>';
      });
      html += '</div>';
    });
    return html;
  }

  // ---------- Tahap: kitab jurus + info monster ----------
  function viewStage(id) {
    var n = nodeById(id);
    if (!n) return viewMap();
    if (n.status === 'locked') return topbar('Terkunci', '#map') + '<div class="card">🔒 Kalahkan tahap sebelumnya dulu.</div>';
    var m = R.monsterFor(id), html = topbar(n.title, '#map');
    html += '<div class="card monster-card"><div class="monster-em idle">' + m.emoji + '</div><div><b>' + m.name + '</b>' +
      (m.boss ? ' <span class="pill boss">BOS</span>' : '') +
      '<div class="muted small">❤️ ' + m.maxHp + ' · ⚔️ ' + m.atk + '</div></div></div>';
    if (n.kind === 'stage') {
      var l = MM.lessonById(id);
      html += '<div class="card"><h2>📖 Kitab Jurus</h2>' + l.steps.map(function (s) { return '<p>' + s + '</p>'; }).join('') + '</div>';
      html += '<div class="example"><div class="muted">Contoh</div><div class="prob">' + l.example.problem + '</div><ol id="walk"></ol>' +
        '<button class="btn small" id="nextStep" style="margin-top:8px">Langkah berikutnya ›</button></div>';
    } else {
      var a = R.areaOf(id);
      html += '<div class="card"><h2>⚠️ Pertarungan Bos</h2><p>' + m.name + ' memakai semua jurus di ' + a.name + ':</p><ul>' +
        a.lessons.map(function (lid) { return '<li><a href="#stage/' + lid + '"><u>' + MM.lessonById(lid).title + '</u></a></li>'; }).join('') +
        '</ul><p class="muted small">Tips: siapkan 🧪 ramuan dari toko.</p></div>';
    }
    html += '<button class="btn primary" data-go="#battle/' + id + '">⚔️ Lawan!</button>';
    if (n.status === 'cleared') html += '<p class="muted small center">Sudah dikalahkan — bertarung lagi tetap memberi XP & koin.</p>';
    return html;
  }
  function bindStage(id) {
    var l = MM.lessonById(id), btn = $('nextStep'); if (!l || !btn) return;
    var shown = 0, ol = $('walk');
    btn.onclick = function () {
      if (shown < l.example.walk.length) { var li = document.createElement('li'); li.textContent = l.example.walk[shown++]; ol.appendChild(li); }
      if (shown >= l.example.walk.length) btn.style.display = 'none';
    };
  }

  // ---------- Arena (latihan bebas) ----------
  function viewArena() {
    var opts = MM.gen.types.map(function (t) { return '<option value="' + t.id + '">' + t.name + '</option>'; }).join('');
    return topbar('🏟️ Arena') +
      '<p class="muted">Latihan bebas. Setiap jawaban benar memberi 5 XP.</p>' +
      '<div class="card">' +
      '<label for="fType">Jenis soal</label><select id="fType"><option value="mix">Campuran (semua)</option>' + opts + '</select>' +
      '<label for="fLevel">Level</label><select id="fLevel"><option value="1">1 — Mudah</option><option value="2">2 — Sedang</option><option value="3">3 — Sulit</option></select>' +
      '<label for="fCount">Jumlah soal</label><select id="fCount"><option>10</option><option selected>20</option><option>30</option></select>' +
      '<label for="fTimer">Batas waktu per soal</label><select id="fTimer"><option value="0">Tanpa batas</option><option value="10">10 detik</option><option value="5">5 detik</option></select>' +
      '</div><button class="btn primary" id="fStart">Masuk Arena</button>';
  }
  function bindArena() {
    $('fStart').onclick = function () {
      var v = function (id) { return $(id).value; };
      go('#session/free-' + v('fType') + '-' + v('fLevel') + '-' + v('fCount') + '-' + v('fTimer'));
    };
  }

  // ---------- Toko ----------
  function viewShop() {
    var html = topbar('🛒 Toko', '#home', goldTag());
    [['potion', 'Ramuan'], ['weapon', 'Senjata'], ['armor', 'Zirah'], ['avatar', 'Kostum']].forEach(function (sec) {
      html += '<div class="card"><h2>' + sec[1] + '</h2>';
      R.SHOP.filter(function (it) { return it.kind === sec[0]; }).forEach(function (it) {
        var owned = state.owned.indexOf(it.id) >= 0, on = state.equip[it.kind] === it.id, btn;
        if (it.kind === 'potion') btn = '<button class="btn small buy" data-buy="' + it.id + '">🪙 ' + it.price + '</button>';
        else if (on) btn = '<button class="btn small on" data-equip="' + it.id + '">Dipakai ✓</button>';
        else if (owned) btn = '<button class="btn small" data-equip="' + it.id + '">Pakai</button>';
        else btn = '<button class="btn small buy" data-buy="' + it.id + '"' + (state.gold < it.price ? ' disabled' : '') + '>🪙 ' + it.price + '</button>';
        html += '<div class="shop-item"><span class="em">' + it.emoji + '</span><span class="grow"><b>' + it.name + '</b><br><span class="muted small">' + it.desc +
          (it.kind === 'potion' ? ' · punya ' + state.items.potion : '') + '</span></span>' + btn + '</div>';
      });
      html += '</div>';
    });
    return html;
  }
  function bindShop() {
    app.querySelectorAll('[data-buy]').forEach(function (b) {
      b.onclick = function () {
        var r = R.buy(state, b.getAttribute('data-buy'));
        if (r === true) { save(); toast('Berhasil dibeli!'); render(); }
        else if (r === 'gold') toast('Koin tidak cukup');
      };
    });
    app.querySelectorAll('[data-equip]').forEach(function (b) {
      b.onclick = function () { if (R.equip(state, b.getAttribute('data-equip'))) { save(); render(); } };
    });
  }

  // ---------- Profil (statistik) ----------
  function viewProfile() {
    var today = now(), tn = 0, tc = 0, rows = '';
    MM.gen.types.forEach(function (t) {
      var s = state.stats[t.id]; if (!s || !s.n) return;
      tn += s.n; tc += s.correct;
      rows += '<tr><td>' + t.name + '</td><td>' + s.n + '</td><td>' + pct(s.correct, s.n) + '%</td><td>' + secs(s.ms / s.n) + ' dtk</td></tr>';
    });
    var monday = MM.store.addDays(today, -((today.getDay() + 6) % 7)), start = MM.store.addDays(monday, -21), cal = '', todayKey = MM.store.dateKey(today);
    ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'].forEach(function (n) { cal += '<div class="hd">' + n + '</div>'; });
    for (var i = 0; i < 28; i++) {
      var d = MM.store.addDays(start, i), k = MM.store.dateKey(d);
      if (k > todayKey) break;
      cal += '<div class="' + (state.days[k] ? 'on ' : '') + (k === todayKey ? 'today' : '') + '">' + d.getDate() + '</div>';
    }
    var cleared = state.completed.length + state.bosses.length;
    return topbar('👤 Profil') + heroCard(false) +
      '<button class="btn small" id="rename">✏️ Ganti nama</button>' +
      '<div class="card"><div class="row spread"><b>🔥 ' + MM.store.currentStreak(state, today) + ' hari beruntun</b><span class="muted small">Misi harian</span></div><div class="cal">' + cal + '</div></div>' +
      '<div class="grid2">' +
      '<div class="card"><div class="muted">Total soal</div><div class="big">' + tn + '</div></div>' +
      '<div class="card"><div class="muted">Akurasi</div><div class="big">' + pct(tc, tn) + '%</div></div>' +
      '<div class="card"><div class="muted">Hari latihan</div><div class="big">' + Object.keys(state.days).length + '</div></div>' +
      '<div class="card"><div class="muted">Tahap ditaklukkan</div><div class="big">' + cleared + '/24</div></div>' +
      '</div>' +
      '<div class="card"><h2>Per jenis soal</h2>' + (rows ?
        '<table><tr><th>Jenis</th><th>Soal</th><th>Benar</th><th>Rata-rata</th></tr>' + rows + '</table>' :
        '<p class="muted">Belum ada data. Ayo bertarung!</p>') + '</div>' +
      '<button class="btn ghost" id="reset">Hapus semua data</button>';
  }
  function bindProfile() {
    $('rename').onclick = function () {
      var n = prompt('Nama pahlawan:', state.heroName);
      if (n && n.trim()) { state.heroName = n.trim().slice(0, 20); save(); render(); }
    };
    $('reset').onclick = function () {
      if (confirm('Hapus semua progres, level, koin, dan statistik?')) {
        state = MM.store.load({ getItem: function () { return null; } }); save(); render();
      }
    };
  }

  // ---------- Kuis bersama (keypad) ----------
  function keypad() {
    return '<div class="keypad">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return '<button data-k="' + k + '">' + k + '</button>'; }).join('') +
      '<button data-k="del" aria-label="Hapus">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok">OK</button></div>';
  }
  function bindKeypad() {
    app.querySelectorAll('.keypad button').forEach(function (b) { b.onclick = function () { press(b.getAttribute('data-k')); }; });
  }
  function press(k) {
    var q = active; if (!q || q.locked) return;
    if (k === 'ok') return submit(false);
    if (k === 'del') q.input = q.input.slice(0, -1);
    else if (q.input.length < 7) q.input += k;
    $('ans').innerHTML = q.input || '&nbsp;';
  }
  function submit(timedOut) {
    var q = active, p = q.problem;
    var ok = timedOut ? false : MM.checkAnswer(q.input, p.answer);
    if (ok === null) { var a = $('ans'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); return; }
    q.locked = true; clearTimers();
    var ms = Date.now() - q.t0;
    MM.store.record(state, p.type, ok, ms);
    q.results.push({ type: p.type, text: p.text, answer: p.answer, given: q.input, correct: ok, ms: ms });
    save();
    var delay = q.kind === 'battle' ? battleHit(ok, ms, timedOut) : sessionFeedback(ok, timedOut);
    later(function () {
      q.input = ''; q.locked = false;
      if (q.kind === 'battle') { if (q.b.over) finishBattleView(); else nextBattleQuestion(); }
      else { q.idx++; if (q.idx >= q.items.length) finishSession(); else showSessionQuestion(); }
    }, delay);
  }

  // ---------- Sesi: misi harian & arena ----------
  function makeSession(mode) {
    var items, title, timer = 0, m;
    if (mode === 'daily') { items = MM.daily.build(state, null, now()).items; title = '📜 Misi Harian'; }
    else if ((m = mode.match(/^free-(\w+)-([123])-(\d+)-(\d+)$/))) {
      var n = Math.min(50, Number(m[3]) || 10), ids = MM.gen.types.map(function (t) { return t.id; });
      items = [];
      for (var j = 0; j < n; j++) {
        var t = m[1] === 'mix' || ids.indexOf(m[1]) < 0 ? ids[Math.floor(Math.random() * ids.length)] : m[1];
        items.push(MM.gen.make(t, Number(m[2])));
      }
      timer = Number(m[4]) || 0; title = '🏟️ Arena';
    } else return null;
    return { kind: 'session', mode: mode, title: title, items: items, startedAt: now(), idx: 0, input: '', results: [], timer: timer, t0: 0, locked: false };
  }
  function showSessionQuestion() {
    var s = active; s.problem = s.items[s.idx];
    app.innerHTML = '<div class="topbar"><button class="back" id="quit" aria-label="Keluar">✕</button>' +
      bar(s.idx, s.items.length, 'prog') + '<span class="muted">' + (s.idx + 1) + '/' + s.items.length + '</span></div>' +
      (s.timer ? '<div class="timerbar"><div id="tbar"></div></div>' : '') +
      '<div class="session"><div class="muted center">' + MM.gen.name(s.problem.type) + '</div>' +
      '<div class="problem">' + s.problem.text + ' =</div><div class="answer" id="ans">&nbsp;</div>' +
      '<div class="feedback" id="fb"></div>' + keypad() + '</div>';
    bindQuit(); bindKeypad();
    s.t0 = Date.now();
    if (s.timer) {
      var tb = $('tbar'), limit = s.timer * 1000;
      timers.push(setInterval(function () {
        var left = Math.max(0, 1 - (Date.now() - s.t0) / limit);
        tb.style.width = (left * 100) + '%';
        if (left <= 0 && !s.locked) submit(true);
      }, 100));
    }
  }
  function sessionFeedback(ok, timedOut) {
    var fb = $('fb'), p = active.problem;
    fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
    fb.textContent = ok ? '✓ Benar!' : (timedOut ? '⏱ Waktu habis — ' : '✗ ') + 'Jawaban: ' + p.answer;
    return ok ? 550 : 1600;
  }
  function finishSession() {
    var s = active, r = s.results;
    var c = r.filter(function (x) { return x.correct; }).length, ms = r.reduce(function (a, x) { return a + x.ms; }, 0);
    var rewardHtml = '', lv;
    var firstToday = s.mode === 'daily' && !MM.store.doneToday(state, s.startedAt);
    if (s.mode === 'daily') {
      MM.store.finishDaily(state, s.startedAt, c, r.length); // dicatat di hari sesi dimulai
      state.levels = MM.daily.applyResults(state.levels, r);
    }
    if (firstToday) {
      var rw = R.dailyReward(state, c, r.length, s.startedAt);
      state.gold += rw.gold; lv = R.addXp(state, rw.xp);
      rewardHtml = '<div class="card reward"><b>🎁 Hadiah misi</b><div class="big">+' + rw.xp + ' XP · 🪙 +' + rw.gold + '</div>' +
        '<div class="muted small">🔥 Streak ' + MM.store.currentStreak(state, now()) + ' hari → bonus ×' + String(rw.mult).replace('.', ',') + '</div></div>';
    } else {
      var xp = R.arenaXp(c); lv = R.addXp(state, xp);
      rewardHtml = '<div class="card reward"><b>' + (s.mode === 'daily' ? '📜 Latihan tambahan' : '🏟️ Hadiah arena') + '</b><div class="big">+' + xp + ' XP</div>' +
        (s.mode === 'daily' ? '<div class="muted small">Hadiah misi hanya sekali sehari. Kembali besok!</div>' : '') + '</div>';
    }
    save();
    history.replaceState(null, '', '#home'); // tombol kembali tidak memulai ulang sesi
    var wrong = r.filter(function (x) { return !x.correct; });
    app.innerHTML = '<h1>' + s.title + ' — selesai</h1>' +
      (lv.after > lv.before ? levelUpHtml(lv.after) : '') +
      '<div class="grid2"><div class="card"><div class="muted">Benar</div><div class="big">' + c + '/' + r.length + '</div></div>' +
      '<div class="card"><div class="muted">Rata-rata</div><div class="big">' + secs(r.length ? ms / r.length : 0) + ' dtk</div></div></div>' +
      rewardHtml + wrongList(wrong) +
      '<button class="btn primary" id="again">Main lagi</button><button class="btn" data-go="#home">Kembali ke markas</button>';
    $('again').onclick = function () { startQuiz('session', s.mode); };
    active = null;
  }
  function wrongList(wrong) {
    return wrong.length ? '<div class="card"><h2>Yang salah</h2><ul class="wrong-list">' + wrong.map(function (x) {
      return '<li>' + x.text + ' = <b>' + x.answer + '</b> <span class="muted">(kamu: ' + (x.given || '—') + ')</span></li>';
    }).join('') + '</ul></div>' : '';
  }
  function levelUpHtml(lvl) { return '<div class="card levelup">⬆️ <b>Naik ke Level ' + lvl + '!</b><div class="muted small">HP dan serangan bertambah.</div></div>'; }

  // ---------- Pertarungan ----------
  function battleScreen() {
    var q = active, b = q.b;
    app.innerHTML = '<div class="topbar"><button class="back" id="quit" aria-label="Kabur">✕</button>' +
      '<span class="grow muted small">' + (b.boss ? '⚠️ BOS · ' : '') + b.area.name + '</span>' +
      '<button class="pill potion" id="potion">🧪 ' + state.items.potion + '</button></div>' +
      '<div class="arena-box">' +
      '<div class="fighter monster"><div class="name">' + b.monster.name + '</div>' + bar(b.monster.hp, b.monster.maxHp, 'hp mon') +
      '<div class="muted small" id="mhpT">' + b.monster.hp + ' / ' + b.monster.maxHp + '</div>' +
      '<div class="monster-em idle" id="mon">' + b.monster.emoji + '</div></div>' +
      '<div class="fighter hero-f"><span class="avatar sm" id="hero">' + R.avatar(state) + '</span><div class="grow">' + bar(b.hero.hp, b.hero.maxHp, 'hp me') +
      '<div class="muted small" id="hhpT">❤️ ' + b.hero.hp + ' / ' + b.hero.maxHp + '</div></div>' +
      '<span class="combo" id="combo">' + (b.combo >= 2 ? '🔥×' + b.combo : '') + '</span></div>' +
      '</div>' +
      '<div class="problem small-p slash-in">' + q.problem.text + ' =</div><div class="answer" id="ans">&nbsp;</div>' +
      '<div class="feedback" id="fb"></div>' + keypad();
    bindQuit(); bindKeypad();
    $('potion').onclick = function () {
      if (q.locked) return;
      if (R.usePotion(state, b)) {
        q.t0 = Date.now(); // waktu minum ramuan tidak dihitung
        save(); toast('🧪 HP dipulihkan!'); updateBars(); $('potion').textContent = '🧪 ' + state.items.potion;
      }
      else if ((b.potions || 0) >= R.POTION_LIMIT) toast('Maksimal ' + R.POTION_LIMIT + ' ramuan per pertarungan');
      else toast(state.items.potion > 0 ? 'HP masih penuh' : 'Tidak punya ramuan — beli di toko');
    };
  }
  function updateBars() {
    var b = active.b;
    app.querySelector('.bar.mon > div').style.width = pct(b.monster.hp, b.monster.maxHp) + '%';
    app.querySelector('.bar.me > div').style.width = pct(b.hero.hp, b.hero.maxHp) + '%';
    $('mhpT').textContent = b.monster.hp + ' / ' + b.monster.maxHp;
    $('hhpT').textContent = '❤️ ' + b.hero.hp + ' / ' + b.hero.maxHp;
    $('combo').textContent = b.combo >= 2 ? '🔥×' + b.combo : '';
  }
  // ---------- efek gaya anime ----------
  function restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function addFx(html, cls, ms) {
    var box = app.querySelector('.arena-box'); if (!box) return null;
    var el = document.createElement('div'); el.className = cls; el.innerHTML = html;
    box.appendChild(el); setTimeout(function () { el.remove(); }, ms);
    return el;
  }
  function floatText(targetId, text, cls) {
    var t = $(targetId); if (!t) return;
    var f = document.createElement('span'); f.className = 'anime-num ' + cls; f.textContent = text;
    if (cls === 'hurt') f.style.left = '34px'; else f.style.left = (45 + Math.random() * 10) + '%';
    t.parentNode.appendChild(f); setTimeout(function () { f.remove(); }, 1100);
    restart(t, 'hit');
  }
  function burst(o) {
    var box = app.querySelector('.arena-box'); if (!box) return;
    if (o.flash) addFx('', 'fx-flash ' + o.flash, 400);
    if (o.lines) addFx('', 'fx-lines', 600);
    if (o.tag) addFx(o.tag, 'fx-tag ' + (o.tagCls || ''), 900);
    restart(box, o.shake === 'l' ? 'shake-l' : 'shake-s');
  }
  function koBanner(won) {
    addFx(won ? 'MENANG!' : 'KALAH…', 'ko-banner ' + (won ? 'win' : 'lose'), 2000);
    if (won) { var m = $('mon'); if (m) { m.classList.remove('idle'); restart(m, 'ko'); } }
    burst({ flash: won ? 'white' : 'red', lines: won, shake: 'l' });
  }
  function battleHit(ok, ms, timedOut) {
    var q = active, ev = R.answer(q.b, ok, ms), fb = $('fb');
    updateBars();
    if (ev.over) { q.res = R.finishBattle(state, q.b); save(); } // simpan segera, sebelum layar hasil
    if (ok) {
      floatText('mon', '-' + ev.dmg, ev.crit ? 'crit' : 'dmg');
      if (ev.over) burst({ flash: 'white', shake: 'l' }); // serangan penentu: banner MENANG menyusul
      else if (ev.crit) burst({ flash: 'white', lines: true, shake: 'l', tag: 'KRITIS!!', tagCls: 'crit' });
      else if (ev.fast) burst({ lines: true, shake: 's', tag: 'KILAT!', tagCls: 'fast' });
      else burst({ shake: 's' });
      fb.className = 'feedback ok';
      fb.textContent = '✓ Serangan' + (ev.fast ? ' kilat' : '') + '! ' + (ev.crit ? 'Combo ' + q.b.combo + '!' : '');
      if (ev.over) { later(function () { koBanner(true); }, 350); return 1700; }
      return 700;
    }
    floatText('hero', '-' + ev.taken, 'hurt');
    burst({ flash: 'red', shake: 's' });
    fb.className = 'feedback bad';
    fb.textContent = (timedOut ? '⏱ ' : '✗ ') + 'Kamu terkena serangan! Jawaban: ' + q.problem.answer;
    if (ev.over) { later(function () { koBanner(false); }, 500); return 2200; }
    return 1600;
  }
  function nextBattleQuestion() {
    var q = active; q.problem = R.nextProblem(q.b);
    battleScreen(); q.t0 = Date.now();
  }
  function finishBattleView() {
    var q = active, b = q.b, res = q.res;
    history.replaceState(null, '', '#home');
    var nx = nextOpenNode(), wrong = q.results.filter(function (x) { return !x.correct; });
    var html = b.won
      ? '<div class="card win"><div class="monster-em defeated">' + b.monster.emoji + '</div><h1>🏆 Menang!</h1><p>' + b.monster.name + ' dikalahkan.</p></div>'
      : '<div class="card lose"><div class="monster-em idle">' + b.monster.emoji + '</div><h1>💀 Kalah…</h1><p>' + b.monster.name + ' terlalu kuat. Baca lagi kitab jurusnya atau beli perlengkapan.</p></div>';
    if (res.after > res.before) html += levelUpHtml(res.after);
    html += '<div class="card reward"><b>🎁 Hadiah</b><div class="big">+' + res.xp + ' XP' + (res.gold ? ' · 🪙 +' + res.gold : '') + '</div>' +
      '<div class="muted small">Benar ' + b.correct + ' · Salah ' + b.wrong + ' · Combo terbaik ' + b.bestCombo + '</div></div>';
    html += wrongList(wrong);
    if (b.won && nx) html += '<button class="btn primary" data-go="#stage/' + nx.id + '">➡️ Lanjut: ' + nx.name + '</button>';
    if (!b.won) html += '<button class="btn primary" id="again">⚔️ Coba lagi</button><button class="btn" data-go="#stage/' + b.nodeId + '">📖 Baca kitab jurus</button>';
    html += '<button class="btn" data-go="#map">🗺️ Peta</button>';
    app.innerHTML = html;
    if ($('again')) $('again').onclick = function () { startQuiz('battle', b.nodeId); };
    active = null;
  }

  function bindQuit() {
    $('quit').onclick = function () {
      if (!active.results.length || confirm('Keluar sekarang? Progres pertarungan/sesi ini hilang.')) { active = null; clearTimers(); go('#home'); }
    };
  }

  function startQuiz(kind, arg) {
    clearTimers();
    if (kind === 'battle') {
      var n = nodeById(arg);
      if (!n || n.status === 'locked') return go('#map');
      active = { kind: 'battle', b: R.startBattle(state, arg), input: '', results: [], locked: false, t0: 0 };
      nextBattleQuestion();
    } else {
      active = makeSession(arg);
      if (!active) return go('#home');
      showSessionQuestion();
    }
  }

  // ---------- Router ----------
  function render() {
    clearTimers(); active = null;
    if (pendingReload) { pendingReload = false; location.reload(); return; }
    var h = location.hash.replace(/^#/, '') || 'home', parts = h.split('/');
    // rute lama
    var legacy = { lessons: 'map', lesson: 'stage', free: 'arena', stats: 'profile' };
    if (legacy[parts[0]]) { history.replaceState(null, '', '#' + legacy[parts[0]] + (parts[1] ? '/' + parts[1] : '')); return render(); }
    window.scrollTo(0, 0);
    if (parts[0] === 'battle' && parts[1]) return startQuiz('battle', parts[1]);
    if (parts[0] === 'daily') return startQuiz('session', 'daily');
    if (parts[0] === 'session' && parts[1]) return startQuiz('session', parts[1]);
    if (parts[0] === 'map') app.innerHTML = viewMap();
    else if (parts[0] === 'stage' && parts[1]) { app.innerHTML = viewStage(parts[1]); bindStage(parts[1]); }
    else if (parts[0] === 'arena') { app.innerHTML = viewArena(); bindArena(); }
    else if (parts[0] === 'shop') { app.innerHTML = viewShop(); bindShop(); }
    else if (parts[0] === 'profile') { app.innerHTML = viewProfile(); bindProfile(); }
    else app.innerHTML = viewHome();
  }

  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-go]');
    if (el) { e.preventDefault(); go(el.getAttribute('data-go')); }
  });
  document.addEventListener('keydown', function (e) {
    if (!active) return;
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
    else if (e.key === 'Enter') { e.preventDefault(); press('ok'); }
  });
  window.addEventListener('hashchange', function () {
    // Tombol kembali Android di tengah kuis: minta konfirmasi dulu.
    if (active && active.results.length && !(active.b && active.b.over) && !confirm('Keluar sekarang? Progres pertarungan/sesi ini hilang.')) {
      history.pushState(null, '', active.kind === 'battle' ? '#battle/' + active.b.nodeId : '#session/' + active.mode);
      return;
    }
    render();
  });
  render();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    var hadController = !!navigator.serviceWorker.controller, reloaded = false;
    // Versi baru aktif -> muat ulang sekali supaya langsung memakai file terbaru (kecuali sedang bertarung).
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController || reloaded) return;
      if (active) { pendingReload = true; return; }
      reloaded = true; location.reload();
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () {}); });
    }).catch(function () {});
  }
})();
