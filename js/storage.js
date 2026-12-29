// MM.store — progres, streak, statistik (localStorage, kunci 'mm.v1').
(function () {
  var MM = (window.MM = window.MM || {});
  var KEY = 'mm.v1';

  function defaults() {
    return { completed: [], levels: {}, streak: 0, lastDay: null, days: {}, stats: {},
      xp: 0, gold: 0, bosses: [], items: { potion: 0 }, owned: [],
      equip: { weapon: null, armor: null, avatar: null }, heroName: 'Pahlawan' };
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function isNum(x) { return typeof x === 'number' && isFinite(x) && x >= 0; }
  function isObj(x) { return x && typeof x === 'object' && !Array.isArray(x); }

  MM.store = {
    KEY: KEY,
    dateKey: dateKey,
    addDays: addDays,

    load: function (storage) {
      var s = defaults(), raw = null;
      try { storage = storage || window.localStorage; raw = JSON.parse(storage.getItem(KEY)); } catch (e) { raw = null; }
      if (isObj(raw)) {
        if (Array.isArray(raw.completed)) s.completed = raw.completed;
        if (isObj(raw.levels)) s.levels = raw.levels;
        if (typeof raw.streak === 'number') s.streak = raw.streak;
        if (typeof raw.lastDay === 'string') s.lastDay = raw.lastDay;
        if (isObj(raw.days)) s.days = raw.days;
        if (isObj(raw.stats)) s.stats = raw.stats;
        if (isNum(raw.xp)) s.xp = raw.xp;
        if (isNum(raw.gold)) s.gold = raw.gold;
        if (Array.isArray(raw.bosses)) s.bosses = raw.bosses;
        if (Array.isArray(raw.owned)) s.owned = raw.owned;
        if (isObj(raw.items) && isNum(raw.items.potion)) s.items.potion = raw.items.potion;
        if (isObj(raw.equip)) ['weapon', 'armor', 'avatar'].forEach(function (k) {
          if (typeof raw.equip[k] === 'string' && s.owned.indexOf(raw.equip[k]) >= 0) s.equip[k] = raw.equip[k];
        });
        if (typeof raw.heroName === 'string' && raw.heroName.trim()) s.heroName = raw.heroName.slice(0, 20);
      }
      return s;
    },

    save: function (state, storage) {
      try { (storage || window.localStorage).setItem(KEY, JSON.stringify(state)); } catch (e) { /* penyimpanan penuh/diblokir */ }
    },

    record: function (state, type, correct, ms) {
      var st = state.stats[type] || (state.stats[type] = { n: 0, correct: 0, ms: 0 });
      st.n++; if (correct) st.correct++; st.ms += Math.max(0, Math.round(ms || 0));
    },

    finishDaily: function (state, today, correct, total) {
      var key = dateKey(today);
      var d = state.days[key] || (state.days[key] = { count: 0, correct: 0 });
      d.count += total; d.correct += correct;
      if (state.lastDay !== key) {
        state.streak = state.lastDay === dateKey(addDays(today, -1)) ? state.streak + 1 : 1;
        state.lastDay = key;
      }
    },

    currentStreak: function (state, today) {
      if (!state.lastDay) return 0;
      if (state.lastDay === dateKey(today) || state.lastDay === dateKey(addDays(today, -1))) return state.streak;
      return 0;
    },

    doneToday: function (state, today) { return !!state.days[dateKey(today)]; }
  };

  // true/false, atau null jika input kosong / bukan angka.
  MM.checkAnswer = function (input, answer) {
    var s = String(input == null ? '' : input).trim();
    if (!/^-?\d+$/.test(s)) return null;
    return Number(s) === answer;
  };
})();
