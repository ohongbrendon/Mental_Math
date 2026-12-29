// MM.rpg — logika game RPG (murni, tanpa DOM).
(function () {
  var MM = (window.MM = window.MM || {});
  var MAX_LEVEL = 50;

  var AREAS = [
    { id: 1, name: 'Padang Hitung', emoji: '🌾', lessons: ['add', 'sub', 'x5'], boss: { name: 'Raja Beruang Padang', emoji: '🐻' } },
    { id: 2, name: 'Hutan Sembilan', emoji: '🌲', lessons: ['x9', 'x11', 'sq5'], boss: { name: 'Treant Penjaga Hutan', emoji: '🌳' } },
    { id: 3, name: 'Gua Seratus', emoji: '🪨', lessons: ['near100', 'mul2d', 'div'], boss: { name: 'Naga Gua', emoji: '🐲' } },
    { id: 4, name: 'Menara Persen', emoji: '🗼', lessons: ['pct', 'x4', 'x15'], boss: { name: 'Penyihir Menara', emoji: '🧙‍♂️' } },
    { id: 5, name: 'Rawa Kuadrat', emoji: '🌫️', lessons: ['from100', 'sum10', 'diffsq'], boss: { name: 'Hidra Rawa', emoji: '🐉' } },
    { id: 6, name: 'Puncak Silang', emoji: '🏔️', lessons: ['sq2d', 'cross', 'div5'], boss: { name: 'Raja Iblis Puncak', emoji: '👹' } }
  ];

  var MONSTERS = {
    add: { name: 'Tikus Tambah', emoji: '🐀' },
    sub: { name: 'Kelelawar Kurang', emoji: '🦇' },
    x5: { name: 'Ular Lima', emoji: '🐍' },
    x9: { name: 'Serigala Sembilan', emoji: '🐺' },
    x11: { name: 'Kalajengking Sebelas', emoji: '🦂' },
    sq5: { name: 'Babi Hutan Kuadrat', emoji: '🐗' },
    near100: { name: 'Laba-laba Seratus', emoji: '🕷️' },
    mul2d: { name: 'Kadal Pemecah', emoji: '🦎' },
    div: { name: 'Kepiting Pembagi', emoji: '🦀' },
    pct: { name: 'Hantu Persen', emoji: '👻' },
    x4: { name: 'Burung Hantu Ganda', emoji: '🦉' },
    x15: { name: 'Troll Lima Belas', emoji: '🧌' },
    from100: { name: 'Katak Rawa', emoji: '🐸' },
    sum10: { name: 'Buaya Sepuluh', emoji: '🐊' },
    diffsq: { name: 'Cumi Selisih', emoji: '🦑' },
    sq2d: { name: 'Elang Kuadrat', emoji: '🦅' },
    cross: { name: 'Banteng Silang', emoji: '🦬' },
    div5: { name: 'Dino Pembagi', emoji: '🦖' }
  };

  var SHOP = [
    { id: 'potion', kind: 'potion', name: 'Ramuan Penyembuh', emoji: '🧪', price: 30, desc: 'Pulihkan 50% HP saat bertarung' },
    { id: 'sword1', kind: 'weapon', name: 'Belati', emoji: '🗡️', price: 100, atk: 5, desc: '+5 serangan' },
    { id: 'sword2', kind: 'weapon', name: 'Pedang Kembar', emoji: '⚔️', price: 300, atk: 12, desc: '+12 serangan' },
    { id: 'sword3', kind: 'weapon', name: 'Trisula Angka', emoji: '🔱', price: 800, atk: 25, desc: '+25 serangan' },
    { id: 'armor1', kind: 'armor', name: 'Perisai Kayu', emoji: '🛡️', price: 100, hp: 30, desc: '+30 HP' },
    { id: 'armor2', kind: 'armor', name: 'Jubah Pendekar', emoji: '🥋', price: 300, hp: 80, desc: '+80 HP' },
    { id: 'armor3', kind: 'armor', name: 'Zirah Kristal', emoji: '💠', price: 800, hp: 150, desc: '+150 HP' },
    { id: 'av-mage', kind: 'avatar', name: 'Penyihir', emoji: '🧙', price: 50, desc: 'Kostum' },
    { id: 'av-ninja', kind: 'avatar', name: 'Ninja', emoji: '🥷', price: 50, desc: 'Kostum' },
    { id: 'av-elf', kind: 'avatar', name: 'Pemanah', emoji: '🧝', price: 50, desc: 'Kostum' },
    { id: 'av-hero', kind: 'avatar', name: 'Pahlawan Super', emoji: '🦸', price: 150, desc: 'Kostum' },
    { id: 'av-dragon', kind: 'avatar', name: 'Naga', emoji: '🐉', price: 500, desc: 'Kostum' }
  ];
  var DEFAULT_AVATAR = '🧑';

  function item(id) { for (var i = 0; i < SHOP.length; i++) if (SHOP[i].id === id) return SHOP[i]; return null; }
  function lessonIndex(id) { for (var i = 0; i < MM.lessons.length; i++) if (MM.lessons[i].id === id) return i; return -1; }
  function areaOf(nodeId) {
    for (var i = 0; i < AREAS.length; i++) {
      if (nodeId === 'boss-' + AREAS[i].id || AREAS[i].lessons.indexOf(nodeId) >= 0) return AREAS[i];
    }
    return null;
  }

  function xpToNext(level) { return 50 + 25 * (level - 1); }
  function levelInfo(xp) {
    var level = 1, left = Math.max(0, Math.floor(xp || 0));
    while (level < MAX_LEVEL && left >= xpToNext(level)) { left -= xpToNext(level); level++; }
    return { level: level, into: level === MAX_LEVEL ? 0 : left, need: level === MAX_LEVEL ? 0 : xpToNext(level) };
  }

  function heroStats(state) {
    var L = levelInfo(state.xp).level;
    var w = state.equip && item(state.equip.weapon), a = state.equip && item(state.equip.armor);
    return { maxHp: 100 + 10 * (L - 1) + (a && a.hp || 0), atk: 20 + 2 * (L - 1) + (w && w.atk || 0) };
  }
  function avatar(state) { var a = state.equip && item(state.equip.avatar); return a ? a.emoji : DEFAULT_AVATAR; }

  function addXp(state, n) {
    var before = levelInfo(state.xp).level;
    state.xp = Math.max(0, (state.xp || 0) + Math.round(n));
    return { before: before, after: levelInfo(state.xp).level };
  }

  function nodes(state) {
    var out = [], prevCleared = true, prevBoss = true;
    AREAS.forEach(function (a) {
      a.lessons.forEach(function (lid) {
        var cleared = state.completed.indexOf(lid) >= 0;
        var m = MONSTERS[lid], l = MM.lessonById(lid);
        out.push({ id: lid, kind: 'stage', areaId: a.id, lessonId: lid, name: m.name, emoji: m.emoji, title: l.title,
          status: cleared ? 'cleared' : prevCleared ? 'open' : 'locked' });
        prevCleared = cleared;
      });
      var bid = 'boss-' + a.id, bc = state.bosses.indexOf(bid) >= 0;
      out.push({ id: bid, kind: 'boss', areaId: a.id, name: a.boss.name, emoji: a.boss.emoji, title: 'Bos ' + a.name,
        status: bc ? 'cleared' : prevCleared && prevBoss ? 'open' : 'locked' });
      // Tahap yang sudah selesai (progres lama) tetap terhitung, tapi bos harus berurutan.
      prevCleared = bc;
      prevBoss = bc;
    });
    return out;
  }

  // indeks kesulitan: tahap = indeks pelajaran; bos = indeks tahap terakhir wilayahnya.
  function diffIndex(nodeId) {
    var a = areaOf(nodeId);
    return nodeId.indexOf('boss-') === 0 ? lessonIndex(a.lessons[2]) : lessonIndex(nodeId);
  }
  function monsterFor(nodeId) {
    var a = areaOf(nodeId); if (!a) return null;
    var i = diffIndex(nodeId), hp = 140 + 20 * i, atk = 15 + 2 * i;
    if (nodeId.indexOf('boss-') === 0) return { name: a.boss.name, emoji: a.boss.emoji, maxHp: Math.round(hp * 2.2), atk: Math.round(atk * 1.3), boss: true };
    return { name: MONSTERS[nodeId].name, emoji: MONSTERS[nodeId].emoji, maxHp: hp, atk: atk, boss: false };
  }

  function startBattle(state, nodeId) {
    var m = monsterFor(nodeId); if (!m) return null;
    var h = heroStats(state);
    return {
      nodeId: nodeId, area: areaOf(nodeId), boss: m.boss,
      monster: { name: m.name, emoji: m.emoji, hp: m.maxHp, maxHp: m.maxHp, atk: m.atk },
      hero: { hp: h.maxHp, maxHp: h.maxHp, atk: h.atk },
      combo: 0, bestCombo: 0, correct: 0, wrong: 0, fast: 0, count: 0, over: false, won: false
    };
  }

  function nextProblem(b, rng) {
    rng = rng || Math.random;
    var p;
    if (b.boss) {
      var lid = b.area.lessons[Math.floor(rng() * b.area.lessons.length)];
      p = MM.gen.make(MM.lessonById(lid).practiceType, 2, rng);
    } else {
      var l = MM.lessonById(b.nodeId), lv = l.practiceLevels || [l.level];
      p = MM.gen.make(l.practiceType, lv[b.count % lv.length], rng);
    }
    b.count++;
    return p;
  }

  function answer(b, correct, ms) {
    if (b.over) return null;
    var ev = { dmg: 0, crit: false, fast: false, taken: 0, over: false, won: false };
    if (correct) {
      b.correct++; b.combo++; b.bestCombo = Math.max(b.bestCombo, b.combo);
      var mult = 1;
      if (b.combo >= 3) { ev.crit = true; mult *= 1.5; }
      if (ms < 4000) { ev.fast = true; mult *= 1.2; b.fast++; }
      ev.dmg = Math.round(b.hero.atk * mult);
      b.monster.hp = Math.max(0, b.monster.hp - ev.dmg);
      if (b.monster.hp === 0) { b.over = true; b.won = true; }
    } else {
      b.wrong++; b.combo = 0;
      ev.taken = b.monster.atk;
      b.hero.hp = Math.max(0, b.hero.hp - ev.taken);
      if (b.hero.hp === 0) { b.over = true; b.won = false; }
    }
    ev.over = b.over; ev.won = b.won;
    return ev;
  }

  var POTION_LIMIT = 3;
  function usePotion(state, b) {
    if (b.over || !state.items || !(state.items.potion > 0) || b.hero.hp >= b.hero.maxHp || (b.potions || 0) >= POTION_LIMIT) return false;
    state.items.potion--; b.potions = (b.potions || 0) + 1;
    b.hero.hp = Math.min(b.hero.maxHp, b.hero.hp + Math.round(b.hero.maxHp * 0.5));
    return true;
  }

  function finishBattle(state, b) {
    var i = diffIndex(b.nodeId), mult = b.boss ? 3 : 1;
    var xp = b.correct * 10 + b.fast * 5, gold = 0, cleared = false;
    if (b.won) {
      xp += (50 + 10 * i) * mult;
      gold = (20 + 5 * i) * mult;
      cleared = true;
      if (b.boss) { if (state.bosses.indexOf(b.nodeId) < 0) state.bosses.push(b.nodeId); }
      else if (state.completed.indexOf(b.nodeId) < 0) state.completed.push(b.nodeId);
    }
    state.gold += gold;
    var lv = addXp(state, xp);
    return { xp: xp, gold: gold, before: lv.before, after: lv.after, cleared: cleared };
  }

  function buy(state, id) {
    var it = item(id); if (!it) return false;
    if (it.kind !== 'potion' && state.owned.indexOf(id) >= 0) return 'owned';
    if (state.gold < it.price) return 'gold';
    state.gold -= it.price;
    if (it.kind === 'potion') state.items.potion = (state.items.potion || 0) + 1;
    else { state.owned.push(id); state.equip[it.kind] = id; }
    return true;
  }

  function equip(state, id) {
    var it = item(id); if (!it || it.kind === 'potion' || state.owned.indexOf(id) < 0) return false;
    state.equip[it.kind] = state.equip[it.kind] === id ? null : id;
    return true;
  }

  function dailyReward(state, correct, total, today) {
    var s = MM.store.currentStreak(state, today || new Date());
    var mult = Math.round((1 + 0.1 * Math.min(s, 10)) * 10) / 10;
    return { xp: Math.round((correct * 10 + 100) * mult), gold: Math.round(30 * mult), mult: mult };
  }
  // Perkiraan hadiah (20/20 benar) dengan streak setelah misi hari ini.
  function dailyPreview(state, today) {
    today = today || new Date();
    var proj = { streak: state.streak, lastDay: state.lastDay };
    if (!MM.store.doneToday(state, today) && state.lastDay !== MM.store.dateKey(today)) {
      proj.streak = state.lastDay === MM.store.dateKey(MM.store.addDays(today, -1)) ? state.streak + 1 : 1;
      proj.lastDay = MM.store.dateKey(today);
    }
    return dailyReward(proj, 20, 20, today);
  }
  function arenaXp(correct) { return correct * 5; }

  MM.rpg = {
    MAX_LEVEL: MAX_LEVEL, AREAS: AREAS, MONSTERS: MONSTERS, SHOP: SHOP, DEFAULT_AVATAR: DEFAULT_AVATAR,
    item: item, areaOf: areaOf, xpToNext: xpToNext, levelInfo: levelInfo, heroStats: heroStats, avatar: avatar,
    addXp: addXp, nodes: nodes, monsterFor: monsterFor, startBattle: startBattle, nextProblem: nextProblem,
    answer: answer, usePotion: usePotion, finishBattle: finishBattle, buy: buy, equip: equip,
    dailyReward: dailyReward, dailyPreview: dailyPreview, arenaXp: arenaXp, POTION_LIMIT: POTION_LIMIT
  };
})();
