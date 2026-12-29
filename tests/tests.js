(function () {
  var results = [];
  function test(name, fn) {
    try { fn(); results.push({ name: name, ok: true }); }
    catch (e) { results.push({ name: name, ok: false, msg: e && e.message ? e.message : String(e) }); }
  }
  function assert(cond, msg) { if (!cond) throw new Error(msg || 'assertion failed'); }
  function assertEq(a, b, msg) {
    if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((msg || '') + ' expected ' + JSON.stringify(b) + ' got ' + JSON.stringify(a));
  }
  function evalText(text) {
    var m = text.match(/^(\d+)% dari (\d+)$/);
    if (m) return Number(m[1]) / 100 * Number(m[2]);
    var expr = text.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/²/g, '**2');
    if (!/^[\d\s+\-*/]+$/.test(expr)) throw new Error('bad text: ' + text);
    return Function('return (' + expr + ')')();
  }
  function operands(text) { return (text.match(/\d+/g) || []).map(Number); }

  var MM = window.MM || {};

  // ---------- Task 1: generators ----------
  test('generators: MM.gen exists', function () { assert(MM.gen && MM.gen.make, 'MM.gen.make missing'); });

  var TYPES = ['add', 'sub', 'mul', 'div', 'x11', 'sq5', 'x9', 'x5', 'near100', 'mul2d', 'pct',
    'x4', 'x15', 'from100', 'sum10', 'diffsq', 'sq2d', 'cross', 'div5'];
  test('generators: types list', function () {
    assertEq(MM.gen.types.map(function (t) { return t.id; }), TYPES);
    MM.gen.types.forEach(function (t) { assert(t.name && t.name.length, 'name for ' + t.id); });
  });

  TYPES.forEach(function (type) {
    [1, 2, 3].forEach(function (level) {
      test('generators: ' + type + ' L' + level + ' valid x200', function () {
        for (var i = 0; i < 200; i++) {
          var p = MM.gen.make(type, level);
          assertEq(p.type, type, 'type');
          assert(Number.isInteger(p.answer) && p.answer >= 0, p.text + ' answer ' + p.answer);
          var v = evalText(p.text);
          assert(Math.abs(v - p.answer) < 1e-9, p.text + ' = ' + v + ' but answer ' + p.answer);
          var ops = operands(p.text);
          if (type === 'sq5') assert(ops[0] % 10 === 5, 'sq5 operand ' + p.text);
          if (type === 'x11') assert(ops.indexOf(11) >= 0, 'x11 ' + p.text);
          if (type === 'x9') assert(ops.indexOf(9) >= 0 || ops.indexOf(99) >= 0, 'x9 ' + p.text);
          if (type === 'x5') assert(ops.indexOf(5) >= 0 || ops.indexOf(25) >= 0 || ops.indexOf(50) >= 0, 'x5 ' + p.text);
          if (type === 'near100') assert(ops.every(function (o) { return o >= 90 && o <= 110; }), 'near100 ' + p.text);
          if (type === 'x4') assert(ops[1] === 4 || ops[1] === 8, 'x4 ' + p.text);
          if (type === 'x15') assert(ops[1] === 15, 'x15 ' + p.text);
          if (type === 'from100') assert([100, 1000, 10000].indexOf(ops[0]) >= 0 && ops[1] < ops[0] && ops[1] > ops[0] / 10, 'from100 ' + p.text);
          if (type === 'sum10') assert(Math.floor(ops[0] / 10) === Math.floor(ops[1] / 10) && ops[0] % 10 + ops[1] % 10 === 10, 'sum10 ' + p.text);
          if (type === 'diffsq') assert(ops[0] !== ops[1] && (ops[0] + ops[1]) % 20 === 0, 'diffsq ' + p.text);
          if (type === 'sq2d') assert(ops[0] >= 11 && ops[0] <= 99 && ops[0] % 10 !== 0, 'sq2d ' + p.text);
          if (type === 'cross') assert(ops.every(function (o) { return o >= 11 && o <= 99; }), 'cross ' + p.text);
          if (type === 'div5') assert(ops[1] === 5 || ops[1] === 25, 'div5 ' + p.text);
        }
      });
    });
  });

  test('generators: sq5 ranges', function () {
    for (var i = 0; i < 200; i++) {
      var a = operands(MM.gen.make('sq5', 1).text)[0]; assert(a >= 15 && a <= 45, 'L1 ' + a);
      var b = operands(MM.gen.make('sq5', 2).text)[0]; assert(b >= 55 && b <= 95, 'L2 ' + b);
      var c = operands(MM.gen.make('sq5', 3).text)[0]; assert(c >= 105 && c <= 195, 'L3 ' + c);
    }
  });

  test('generators: trick levels (x11 carry at L2, x5 ×25 at L2 / ×50 at L3, x9 ×99 at L3)', function () {
    for (var i = 0; i < 200; i++) {
      var n1 = operands(MM.gen.make('x11', 1).text)[0];
      assert(Math.floor(n1 / 10) + n1 % 10 < 10, 'x11 L1 no carry ' + n1);
      var n2 = operands(MM.gen.make('x11', 2).text)[0];
      assert(n2 < 100 && Math.floor(n2 / 10) + n2 % 10 >= 10, 'x11 L2 carry ' + n2);
      assert(operands(MM.gen.make('x5', 2).text).indexOf(25) >= 0, 'x5 L2 uses 25');
      assert(operands(MM.gen.make('x5', 3).text).indexOf(50) >= 0, 'x5 L3 uses 50');
      assert(operands(MM.gen.make('x9', 3).text).indexOf(99) >= 0, 'x9 L3 uses 99');
    }
  });

  test('lessonPractice: 10 items covering the lesson levels', function () {
    function has(items, lvlTest) { return items.some(lvlTest); }
    var x5 = MM.lessonPractice(MM.lessonById('x5'));
    assertEq(x5.length, 10);
    [5, 25, 50].forEach(function (k) { assert(has(x5, function (p) { return operands(p.text).indexOf(k) >= 0; }), 'x5 practice has ×' + k); });
    var x9 = MM.lessonPractice(MM.lessonById('x9'));
    assert(has(x9, function (p) { return operands(p.text).indexOf(99) >= 0; }), 'x9 practice has ×99');
    var x11 = MM.lessonPractice(MM.lessonById('x11'));
    assert(has(x11, function (p) { var n = operands(p.text)[0]; return n < 100 && Math.floor(n / 10) + n % 10 >= 10; }), 'x11 practice has carry');
    MM.lessons.forEach(function (l) {
      MM.lessonPractice(l).forEach(function (p) { assertEq(p.type, l.practiceType, l.id); });
    });
  });

  test('generators: rng injectable (deterministic)', function () {
    function seeded() { var s = 42; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
    assertEq(MM.gen.make('mul2d', 2, seeded()), MM.gen.make('mul2d', 2, seeded()));
  });

  // ---------- Task 2: lessons & daily ----------
  {
    test('lessons: 10 lessons with valid practiceType', function () {
      assertEq(MM.lessons.length, 18);
      var ids = MM.gen.types.map(function (t) { return t.id; });
      MM.lessons.forEach(function (l) {
        assert(l.id && l.title && l.summary && l.steps.length && l.example && l.example.walk.length, 'fields ' + l.id);
        assert(ids.indexOf(l.practiceType) >= 0, 'practiceType ' + l.practiceType);
      });
      assertEq(MM.lessons.map(function (l) { return l.practiceType; }),
        ['add', 'sub', 'x5', 'x9', 'x11', 'sq5', 'near100', 'mul2d', 'div', 'pct',
         'x4', 'x15', 'from100', 'sum10', 'diffsq', 'sq2d', 'cross', 'div5']);
    });
    test('daily: build with nothing completed -> 20 items', function () {
      var s = MM.daily.build({ completed: [], levels: {} });
      assertEq(s.items.length, 20);
      s.items.forEach(function (p) { assert(Number.isInteger(p.answer), 'answer'); });
    });
    test('daily: build with all completed -> 20 items, 10+ focus', function () {
      var all = MM.lessons.map(function (l) { return l.id; });
      var s = MM.daily.build({ completed: all, levels: {} });
      assertEq(s.items.length, 20);
      var f = s.items.filter(function (p) { return p.type === s.focusType; }).length;
      assert(f >= 10, 'expected >=10 focus items, got ' + f);
    });
    test('daily: all lessons done -> focus rotates by day', function () {
      var all = MM.lessons.map(function (l) { return l.id; });
      var seen = {};
      for (var d = 1; d <= 18; d++) seen[MM.daily.build({ completed: all }, null, new Date(2026, 11, d, 9)).focusType] = 1;
      assertEq(Object.keys(seen).length, 18);
      var a = MM.daily.build({ completed: all }, null, new Date(2026, 11, 5, 1)).focusType;
      var b = MM.daily.build({ completed: all }, null, new Date(2026, 11, 5, 23)).focusType;
      assertEq(a, b, 'same day same focus');
    });
    test('daily: build tolerates missing fields', function () {
      assertEq(MM.daily.build({}).items.length, 20);
    });
    test('daily: nextLevel', function () {
      assertEq(MM.daily.nextLevel(1, 0.95), 2);
      assertEq(MM.daily.nextLevel(3, 0.95), 3);
      assertEq(MM.daily.nextLevel(2, 0.5), 1);
      assertEq(MM.daily.nextLevel(1, 0.5), 1);
      assertEq(MM.daily.nextLevel(2, 0.75), 2);
    });
    test('daily: applyResults adjusts only types with >=3 answers', function () {
      var res = [];
      for (var i = 0; i < 10; i++) res.push({ type: 'sq5', correct: true });
      res.push({ type: 'add', correct: false }, { type: 'add', correct: false });
      for (i = 0; i < 4; i++) res.push({ type: 'sub', correct: false });
      var lv = MM.daily.applyResults({ add: 2, sub: 2 }, res);
      assertEq(lv, { add: 2, sub: 1, sq5: 2 });
    });
    test('lessons: worked examples are arithmetically right', function () {
      MM.lessons.forEach(function (l) {
        var last = l.example.walk[l.example.walk.length - 1];
        var ans = Number(last.replace('Jawaban: ', ''));
        assert(Math.abs(evalText(l.example.problem) - ans) < 1e-9, l.id + ': ' + l.example.problem + ' != ' + ans);
      });
    });
  }

  // ---------- Task 3: storage ----------
  {
    function fakeStorage(init) {
      var d = init || {};
      return { getItem: function (k) { return k in d ? d[k] : null; }, setItem: function (k, v) { d[k] = String(v); }, _d: d };
    }
    test('store: empty -> defaults', function () {
      var s = MM.store.load(fakeStorage());
      assertEq(s.completed, []); assertEq(s.streak, 0); assertEq(s.lastDay, null);
    });
    test('store: corrupt JSON -> defaults', function () {
      var s = MM.store.load(fakeStorage({ 'mm.v1': '{not json' }));
      assertEq(s.streak, 0); assertEq(s.levels, {});
    });
    test('store: partial JSON merged with defaults', function () {
      var s = MM.store.load(fakeStorage({ 'mm.v1': '{"streak":3}' }));
      assertEq(s.streak, 3); assertEq(s.completed, []); assertEq(s.stats, {});
    });
    test('store: save/load roundtrip', function () {
      var st = fakeStorage(); var s = MM.store.load(st); s.completed.push('add');
      MM.store.save(s, st); assertEq(MM.store.load(st).completed, ['add']);
    });
    test('store: dateKey local', function () {
      assertEq(MM.store.dateKey(new Date(2026, 11, 22, 23, 30)), '2026-12-22');
      assertEq(MM.store.dateKey(new Date(2026, 11, 23, 0, 30)), '2026-12-23');
      assertEq(MM.store.dateKey(new Date(2026, 0, 5, 12)), '2026-01-05');
    });
    test('store: streak rules', function () {
      var s = MM.store.load(fakeStorage());
      MM.store.finishDaily(s, new Date(2026, 11, 21, 9), 18, 20); assertEq(s.streak, 1);
      MM.store.finishDaily(s, new Date(2026, 11, 22, 9), 18, 20); assertEq(s.streak, 2);
      MM.store.finishDaily(s, new Date(2026, 11, 22, 20), 10, 20); assertEq(s.streak, 2);
      assertEq(s.days['2026-12-22'], { count: 40, correct: 28 });
      MM.store.finishDaily(s, new Date(2026, 11, 25, 9), 20, 20); assertEq(s.streak, 1);
      // across month boundary
      var t = MM.store.load(fakeStorage());
      MM.store.finishDaily(t, new Date(2026, 11, 31, 23, 50), 1, 1);
      MM.store.finishDaily(t, new Date(2027, 0, 1, 0, 10), 1, 1); assertEq(t.streak, 2);
    });
    test('store: currentStreak drops to 0 after missed day', function () {
      var s = MM.store.load(fakeStorage());
      MM.store.finishDaily(s, new Date(2026, 11, 20, 9), 1, 1);
      assertEq(MM.store.currentStreak(s, new Date(2026, 11, 21, 9)), 1);
      assertEq(MM.store.currentStreak(s, new Date(2026, 11, 22, 9)), 0);
    });
    test('store: record stats', function () {
      var s = MM.store.load(fakeStorage());
      MM.store.record(s, 'add', true, 1000); MM.store.record(s, 'add', false, 3000);
      assertEq(s.stats.add, { n: 2, correct: 1, ms: 4000 });
    });
    test('checkAnswer', function () {
      assertEq(MM.checkAnswer('', 5), null);
      assertEq(MM.checkAnswer('abc', 5), null);
      assertEq(MM.checkAnswer('  ', 5), null);
      assertEq(MM.checkAnswer('012', 12), true);
      assertEq(MM.checkAnswer('13', 12), false);
      assertEq(MM.checkAnswer(' 12 ', 12), true);
    });
  }

  // ---------- RPG ----------
  {
    var R = MM.rpg || {};
    function fresh() { return MM.store.load({ getItem: function () { return null; }, setItem: function () {} }); }
    function nodeStatus(st, id) { var n = R.nodes(st).filter(function (x) { return x.id === id; })[0]; return n && n.status; }

    test('rpg: old state gets RPG defaults', function () {
      var s = MM.store.load({ getItem: function () { return '{"completed":["add"],"streak":2}'; } });
      assertEq([s.xp, s.gold, s.bosses, s.items, s.owned], [0, 0, [], { potion: 0 }, []]);
      assertEq(s.equip, { weapon: null, armor: null, avatar: null });
      assertEq(s.completed, ['add']);
      var t = MM.store.load({ getItem: function () { return '{"xp":"x","gold":-5,"items":5}'; } });
      assertEq([t.xp, t.gold, t.items], [0, 0, { potion: 0 }]);
    });
    test('rpg: levelInfo / xpToNext', function () {
      assertEq(R.xpToNext(1), 50); assertEq(R.xpToNext(2), 75);
      assertEq(R.levelInfo(0), { level: 1, into: 0, need: 50 });
      assertEq(R.levelInfo(49), { level: 1, into: 49, need: 50 });
      assertEq(R.levelInfo(50), { level: 2, into: 0, need: 75 });
      assertEq(R.levelInfo(130), { level: 3, into: 5, need: 100 });
      assertEq(R.levelInfo(1e9).level, 50);
    });
    test('rpg: addXp multi-level', function () {
      var s = fresh(); var r = R.addXp(s, 130);
      assertEq(r, { before: 1, after: 3 }); assertEq(s.xp, 130);
    });
    test('rpg: heroStats base and equipment', function () {
      var s = fresh();
      assertEq(R.heroStats(s), { maxHp: 100, atk: 20 });
      s.xp = 50; assertEq(R.heroStats(s), { maxHp: 110, atk: 22 });
      s.owned = ['sword1', 'armor1']; s.equip.weapon = 'sword1'; s.equip.armor = 'armor1';
      assertEq(R.heroStats(s), { maxHp: 140, atk: 27 });
    });
    test('rpg: 6 areas x 3 lessons cover all lessons in order', function () {
      assertEq(R.AREAS.length, 6);
      var ids = []; R.AREAS.forEach(function (a) { assertEq(a.lessons.length, 3); ids = ids.concat(a.lessons); assert(a.boss.name && a.boss.emoji, 'boss'); });
      assertEq(ids, MM.lessons.map(function (l) { return l.id; }));
      MM.lessons.forEach(function (l) { assert(R.MONSTERS[l.id] && R.MONSTERS[l.id].emoji, 'monster ' + l.id); });
    });
    test('rpg: node unlocking', function () {
      var s = fresh();
      assertEq(R.nodes(s).length, 24);
      assertEq(nodeStatus(s, 'add'), 'open'); assertEq(nodeStatus(s, 'sub'), 'locked'); assertEq(nodeStatus(s, 'boss-1'), 'locked');
      s.completed = ['add', 'sub', 'x5'];
      assertEq(nodeStatus(s, 'add'), 'cleared'); assertEq(nodeStatus(s, 'boss-1'), 'open'); assertEq(nodeStatus(s, 'x9'), 'locked');
      s.bosses = ['boss-1'];
      assertEq(nodeStatus(s, 'boss-1'), 'cleared'); assertEq(nodeStatus(s, 'x9'), 'open');
    });
    test('rpg: old save with all lessons done opens bosses one at a time', function () {
      var s = fresh(); s.completed = MM.lessons.map(function (l) { return l.id; });
      assertEq(nodeStatus(s, 'boss-1'), 'open'); assertEq(nodeStatus(s, 'boss-2'), 'locked'); assertEq(nodeStatus(s, 'boss-6'), 'locked');
      assertEq(nodeStatus(s, 'x9'), 'cleared');
      s.bosses = ['boss-1']; assertEq(nodeStatus(s, 'boss-2'), 'open'); assertEq(nodeStatus(s, 'boss-3'), 'locked');
    });
    test('rpg: potion max 3 per battle', function () {
      var s = fresh(); s.items.potion = 5; var b = R.startBattle(s, 'add');
      for (var i = 0; i < 4; i++) {
        R.answer(b, false, 6000); R.answer(b, false, 6000);
        var ok = R.usePotion(s, b);
        assertEq(ok, i < 3, 'potion #' + (i + 1));
      }
      assertEq(s.items.potion, 2); assertEq(R.POTION_LIMIT, 3);
    });
    test('rpg: dailyPreview uses streak after today', function () {
      var s = fresh();
      assertEq(R.dailyPreview(s, new Date(2026, 11, 29)).mult, 1.1);
      s.streak = 3; s.lastDay = '2026-12-28';
      assertEq(R.dailyPreview(s, new Date(2026, 11, 29)), { xp: 420, gold: 42, mult: 1.4 });
      s.lastDay = '2026-12-29';
      assertEq(R.dailyPreview(s, new Date(2026, 11, 29)).mult, 1.3);
      s.lastDay = '2026-12-20';
      assertEq(R.dailyPreview(s, new Date(2026, 11, 29)).mult, 1.1);
    });
    test('rpg: monster stats', function () {
      assertEq(R.monsterFor('add').maxHp, 140); assertEq(R.monsterFor('add').atk, 15);
      assertEq(R.monsterFor('x5').maxHp, 180); assertEq(R.monsterFor('x5').atk, 19);
      assertEq(R.monsterFor('boss-1').maxHp, 396); assertEq(R.monsterFor('boss-1').atk, 25);
      assertEq(R.monsterFor('div5').maxHp, 480);
    });
    test('rpg: battle damage, combo crit, fast bonus, taking hits', function () {
      var s = fresh(); var b = R.startBattle(s, 'add');
      assertEq([b.hero.hp, b.hero.maxHp, b.monster.hp], [100, 100, 140]);
      var e = R.answer(b, true, 6000); assertEq([e.dmg, e.crit, e.fast], [20, false, false]);
      e = R.answer(b, true, 2000); assertEq([e.dmg, e.fast], [24, true]);
      e = R.answer(b, true, 6000); assertEq([e.dmg, e.crit], [30, true]);
      e = R.answer(b, false, 6000); assertEq([e.dmg, e.taken], [0, 15]); assertEq(b.combo, 0); assertEq(b.hero.hp, 85);
      assertEq(b.monster.hp, 140 - 74);
    });
    test('rpg: battle ends once; later answers ignored', function () {
      var s = fresh(); var b = R.startBattle(s, 'add'); var e;
      for (var i = 0; i < 20 && !b.over; i++) e = R.answer(b, true, 6000);
      assert(b.over && b.won && e.over && e.won, 'won');
      assertEq(b.monster.hp, 0);
      var again = R.answer(b, true, 6000); assertEq(again, null);
      var s2 = fresh(); var b2 = R.startBattle(s2, 'add');
      for (i = 0; i < 20 && !b2.over; i++) R.answer(b2, false, 6000);
      assert(b2.over && !b2.won && b2.hero.hp === 0, 'lost');
    });
    test('rpg: nextProblem fits node', function () {
      var s = fresh(); var b = R.startBattle(s, 'x5');
      for (var i = 0; i < 10; i++) assertEq(R.nextProblem(b).type, 'x5');
      var bb = R.startBattle(s, 'boss-2'), types = {};
      for (i = 0; i < 60; i++) types[R.nextProblem(bb).type] = 1;
      assertEq(Object.keys(types).sort(), ['sq5', 'x11', 'x9']);
    });
    test('rpg: finishBattle rewards', function () {
      var s = fresh(); var b = R.startBattle(s, 'add');
      while (!b.over) R.answer(b, true, 6000);
      var r = R.finishBattle(s, b);
      assertEq(r.cleared, true); assertEq(s.completed, ['add']);
      assertEq(r.gold, 20); assertEq(s.gold, 20);
      assertEq(r.xp, b.correct * 10 + 50); assertEq(s.xp, r.xp);
      // menang lagi: tidak duplikat completed
      var b2 = R.startBattle(s, 'add'); while (!b2.over) R.answer(b2, true, 6000);
      R.finishBattle(s, b2); assertEq(s.completed, ['add']);
      // kalah: xp dari jawaban benar saja, tanpa gold
      var s3 = fresh(); var b3 = R.startBattle(s3, 'add');
      R.answer(b3, true, 6000); while (!b3.over) R.answer(b3, false, 6000);
      var r3 = R.finishBattle(s3, b3);
      assertEq([r3.cleared, r3.gold, r3.xp, s3.gold, s3.completed], [false, 0, 10, 0, []]);
      // bos: x3 hadiah, masuk bosses
      var s4 = fresh(); s4.completed = ['add', 'sub', 'x5']; var b4 = R.startBattle(s4, 'boss-1');
      while (!b4.over) R.answer(b4, true, 6000);
      var r4 = R.finishBattle(s4, b4);
      assertEq(s4.bosses, ['boss-1']); assertEq(r4.gold, 3 * (20 + 5 * 2));
    });
    test('rpg: potion use rules', function () {
      var s = fresh(); var b = R.startBattle(s, 'add');
      assertEq(R.usePotion(s, b), false); // tidak punya
      s.items.potion = 2;
      assertEq(R.usePotion(s, b), false); // HP penuh
      R.answer(b, false, 6000); R.answer(b, false, 6000); R.answer(b, false, 6000); // 55
      assertEq(R.usePotion(s, b), true); assertEq(b.hero.hp, 100); assertEq(s.items.potion, 1);
      R.answer(b, false, 6000); assertEq(b.hero.hp, 85);
      assertEq(R.usePotion(s, b), true); assertEq(b.hero.hp, 100);
    });
    test('rpg: shop buy & equip', function () {
      var s = fresh();
      assertEq(R.buy(s, 'sword1'), 'gold');
      s.gold = 250;
      assertEq(R.buy(s, 'sword1'), true); assertEq(s.gold, 150); assertEq(s.equip.weapon, 'sword1');
      assertEq(R.buy(s, 'sword1'), 'owned'); assertEq(s.gold, 150);
      assertEq(R.buy(s, 'potion'), true); assertEq(R.buy(s, 'potion'), true); assertEq(s.items.potion, 2); assertEq(s.gold, 90);
      assertEq(R.equip(s, 'sword2'), false); // belum punya
      assertEq(R.heroStats(s).atk, 25, 'bought weapon auto-equipped');
      R.equip(s, 'sword1'); assertEq(s.equip.weapon, null, 'toggle off'); assertEq(R.heroStats(s).atk, 20);
      R.equip(s, 'sword1'); assertEq(s.equip.weapon, 'sword1', 'toggle on');
      assertEq(R.buy(s, 'nope'), false);
      R.SHOP.forEach(function (it) { assert(it.id && it.name && it.emoji && it.price > 0 && it.kind, 'item ' + it.id); });
    });
    test('rpg: daily reward multiplier', function () {
      var s = fresh();
      s.streak = 0; s.lastDay = null;
      assertEq(R.dailyReward(s, 18, 20, new Date(2026, 11, 29)), { xp: 280, gold: 30, mult: 1 });
      s.streak = 3; s.lastDay = '2026-12-29';
      assertEq(R.dailyReward(s, 20, 20, new Date(2026, 11, 29)), { xp: 390, gold: 39, mult: 1.3 });
      s.streak = 25;
      assertEq(R.dailyReward(s, 0, 20, new Date(2026, 11, 29)).mult, 2);
      assertEq(R.arenaXp(7), 35);
    });
  }

  var fails = results.filter(function (r) { return !r.ok; });
  var out = results.map(function (r) { return (r.ok ? 'ok   ' : 'FAIL ') + r.name + (r.ok ? '' : ' :: ' + r.msg); }).join('\n');
  out += '\n' + (fails.length ? 'FAIL ' + fails.length + ' of ' + results.length : 'PASS ' + results.length + '/' + results.length);
  document.getElementById('out').textContent = out;
})();
