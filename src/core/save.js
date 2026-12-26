// The save: one localStorage entry, versioned, checked on every load. Also the campaign progress built on it (MAX.progress).
// docs/SAVES.md says when to raise VERSION or EPOCH and how to write a migration. Owner: boot engineer.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});

  const KEY = 'max-cooking-save', BACKUP = KEY + '.bak';
  /** The shape of the data. Raise by one when the shape of a fresh save changes, and add MIGRATE[old]. */
  const VERSION = 7;
  /** The game design generation. Raise it when old progress no longer makes sense; everybody then starts clean (settings and endless scores stay). */
  const EPOCH = 2;
  /** MIGRATE[n](save) turns a version-n save into a version-(n+1) save. Pure, never edited once released. */
  const MIGRATE = {
    /** 2: the Regulars (MAX-082). Friendship starts empty; nothing else moves. */
    1: (s) => Object.assign({}, s, { version: 2, bonds: { pts: {}, opened: {}, found: {}, seat: '', looks: {}, title: '' } }),
    /** 3: choices have consequences (MAX-123). The story book gains picks, found, endings, cook and duels; a save mid-campaign stays on the canon road. */
    2: (s) => { const st = s.story && typeof s.story === 'object' && !Array.isArray(s.story) ? s.story : {}; return Object.assign({}, s, { version: 3, story: Object.assign({}, st, { picks: {}, found: {}, endings: {}, cook: {}, duels: {} }) }); },
    /** 4: TODAY'S SPECIAL, the daily shift (MAX-048). No days played yet; nothing else moves. */
    3: (s) => Object.assign({}, s, { version: 4, daily: { days: {}, stamps: 0 } }),
    /** 5: a topper to wear for every full stamp card (MAX-150), and CHILL's ORDERS WAIT switch (MAX-038). Both start off. */
    4: (s) => { const d = s.daily && typeof s.daily === 'object' && !Array.isArray(s.daily) ? s.daily : {}, st = s.settings && typeof s.settings === 'object' && !Array.isArray(s.settings) ? s.settings : {}; return Object.assign({}, s, { version: 5, daily: Object.assign({}, d, { wear: '' }), settings: Object.assign({}, st, { calm: false }) }); },
    /** 6: TROPHIES (MAX-029). The shelf starts empty; trophies for progress already made are handed out quietly at the next start. */
    5: (s) => Object.assign({}, s, { version: 6, trophies: { got: {}, met: {}, seen: 0 } }),
    /** 7: FULL HEART scenes (MAX-177). None seen, nothing picked, no dishes judged by Saffron yet. */
    6: (s) => Object.assign({}, s, { version: 7, swoon: { seen: {}, pick: {}, judged: 0 } }),
  };
  const NOTICE = 'New recipe! We reset your progress. Your settings are safe.';

  const obj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const num = (v) => typeof v === 'number' && isFinite(v);
  const int = (v, lo, hi) => (num(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : null);
  const clamp01 = (v, d) => (num(v) ? Math.min(1, Math.max(0, v)) : d);
  const own = (o) => Object.keys(o).filter((k) => k !== '__proto__');

  const defaults = (version, epoch) => ({
    version, epoch,
    settings: { music: 0.7, sfx: 0.9, mute: false, reduced: null, shake: 1, arrows: true, barks: true, calm: false }, // calm: CHILL's ORDERS WAIT (MAX-038) // reduced null = follow the OS
    stars: {}, best: {},            // keyed 'world-shift'
    crowns: {},                     // 'world-shift' -> 1 for a 3-star clear on MAX difficulty
    difficulty: 'story', players: 1, // last choices; a new save is offered STORY first (MAX-116)
    cook: {},                       // recipeId -> times served
    facts: {},                      // recipeId -> 1 once its fact is earned
    run: { upgrades: [], cleared: {} }, // the current loadout; cleared shifts don't hand out a second draft
    bossLosses: {},                 // world -> defeats in a row; the engine eases the boss with each one
    endless: [],                    // [{name, score, wave, players}] best first, 10 max
    learned: {},                    // tutorial steps already done
    totals: { serves: 0, maxes: 0, shifts: 0 },
    story: { seen: {}, met: {}, picks: {}, found: {}, endings: {}, cook: {}, duels: {} }, // scenes played, people met (src/ui/story.js); choices (MAX-123): picks on this road, every option ever found, endings, kitchen facts, duels
    daily: { days: {}, stamps: 0, wear: '' },  // TODAY'S SPECIAL (MAX-048): 'YYYY-MM-DD' -> { s: best score, n: best stars, d: difficulty }, last 60 days; stamps = days ever played; wear = the topper worn (MAX-150)
    trophies: { got: {}, met: {}, seen: 0 }, // TROPHIES (src/ui/trophies.js): earned ids, walk-in types heard, how many the shelf has shown
    swoon: { seen: {}, pick: {}, judged: 0 }, // FULL HEART (src/ui/swoon.js): her scene seen, the option picked in it, Saffron's tastes so far
    bonds: { pts: {}, opened: {}, found: {}, seat: '', looks: {}, title: '' }, // the Regulars (src/sim/bonds.js): points, hearts opened, favourites found, saved seat, outfit and title worn
  });

  // ---- Checking values. Every value is checked; whatever does not fit falls back to its default. Unknown keys are kept. ----
  /** A map whose values must pass `ok(v)` -> cleaned value or null. Bad entries are dropped. */
  const table = (src, ok) => { const out = {}; if (obj(src)) for (const k of own(src)) { const v = ok(src[k]); if (v !== null) out[k] = v; } return out; };
  const count = (v) => int(v, 0, 1e12), flag = (v) => (v ? 1 : null), yes = (v) => (v === true || v === 1 ? v : null);
  function cleanSettings(src, d) {
    const s = Object.assign({}, d); if (!obj(src)) return s;
    for (const k of own(src)) if (!(k in d)) s[k] = src[k]; // another module's setting
    for (const k of ['music', 'sfx', 'shake']) s[k] = clamp01(src[k], d[k]);
    for (const k of ['mute', 'arrows', 'barks', 'calm']) s[k] = typeof src[k] === 'boolean' ? src[k] : d[k];
    s.reduced = typeof src.reduced === 'boolean' ? src.reduced : null;
    return s;
  }
  function cleanEndless(src) {
    if (!Array.isArray(src)) return [];
    const out = [];
    for (const e of src) if (obj(e) && num(e.score) && e.score >= 0) out.push(Object.assign({}, e, { name: typeof e.name === 'string' && e.name ? e.name.slice(0, 8) : 'MAX', score: e.score, wave: int(e.wave, 1, 1e6) || 1, players: e.players === 2 ? 2 : 1 }));
    return trimEndless(out);
  }
  /** MAX-099: CHILL and STORY never end by themselves, so their scores keep a cozy wall of their own and cannot push real scores off the main one. */
  const cozy = (e) => e.difficulty === 'chill' || e.difficulty === 'story';
  const board = (d) => (d === 'chill' || d === 'story' ? 'cozy' : 'main');
  function trimEndless(list) {
    const seen = { cozy: 0, main: 0 };
    return list.sort((a, b) => b.score - a.score).filter((e) => seen[cozy(e) ? 'cozy' : 'main']++ < 10);
  }
  /** The Regulars. Ids are checked against the cast later, by src/sim/bonds.js, which loads after the content. */
  const word = (v) => (typeof v === 'string' && /^[\w-]{0,40}$/.test(v) ? v : null);
  function cleanBonds(src) {
    const b = obj(src) ? src : {};
    return { pts: table(b.pts, count), opened: table(b.opened, (v) => int(v, 0, 5)), found: table(b.found, flag), seat: word(b.seat) || '', looks: table(b.looks, (v) => word(v) || null), title: word(b.title) || '' };
  }
  /** TODAY'S SPECIAL (MAX-048): days that look like dates, with a score, stars and a known difficulty; the newest 60. */
  function cleanDaily(src) {
    const b = obj(src) ? src : {}, days = {};
    const keys = obj(b.days) ? own(b.days).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && obj(b.days[k])).sort().slice(-60) : [];
    for (const k of keys) { const e = b.days[k]; days[k] = { s: num(e.s) && e.s >= 0 ? e.s : 0, n: int(e.n, 0, 3) || 0, d: /^(story|chill|cook|max)$/.test(e.d) ? e.d : 'story' }; }
    return { days, stamps: Math.max(count(b.stamps) || 0, keys.length), wear: word(b.wear) || '' };
  }
  /** Any parsed save at the right version and epoch -> a complete, safe save object. */
  function clean(s, version, epoch) {
    const d = defaults(version, epoch);
    for (const k of own(s)) if (!(k in d)) d[k] = s[k]; // keys written by other modules
    d.settings = cleanSettings(s.settings, d.settings);
    d.stars = table(s.stars, (v) => int(v, 0, 3)); d.best = table(s.best, (v) => (num(v) && v >= 0 ? v : null));
    d.crowns = table(s.crowns, flag); d.cook = table(s.cook, count); d.facts = table(s.facts, flag); d.bossLosses = table(s.bossLosses, count);
    d.learned = table(s.learned, yes);
    d.difficulty = /^(story|chill|cook|max)$/.test(s.difficulty) ? s.difficulty : d.difficulty; d.players = s.players === 2 ? 2 : 1;
    const run = obj(s.run) ? s.run : {};
    d.run = Object.assign({}, own(run).reduce((o, k) => ((o[k] = run[k]), o), {}), { upgrades: Array.isArray(run.upgrades) ? run.upgrades.filter((id) => typeof id === 'string').slice(0, 200) : [], cleared: table(run.cleared, flag) });
    d.endless = cleanEndless(s.endless);
    const t = obj(s.totals) ? s.totals : {}; d.totals = Object.assign(table(t, count), { serves: count(t.serves) || 0, maxes: count(t.maxes) || 0, shifts: count(t.shifts) || 0 });
    const st = obj(s.story) ? s.story : {}; d.story = Object.assign(table(st, (v) => v), { seen: table(st.seen, yes), met: table(st.met, yes), picks: table(st.picks, word), found: table(st.found, flag), endings: table(st.endings, flag), cook: table(st.cook, (v) => (num(v) ? v : word(v))), duels: table(st.duels, (v) => (/^(win|lose|skip)$/.test(v) ? v : null)) }); // ids are checked against the script by MAX.plot.tidy
    d.bonds = cleanBonds(s.bonds);
    d.daily = cleanDaily(s.daily);
    const tr = obj(s.trophies) ? s.trophies : {}; const one = (v) => (v === 1 || v === true ? 1 : null); d.trophies = { got: table(tr.got, one), met: table(tr.met, one), seen: count(tr.seen) || 0 }; // unknown ids are harmless: the shelf only counts its own
    const sw = obj(s.swoon) ? s.swoon : {}; d.swoon = { seen: table(sw.seen, one), pick: table(sw.pick, (v) => (typeof v === 'string' && /^\w{1,20}$/.test(v) ? v : null)), judged: count(sw.judged) || 0 };
    return d;
  }

  /** What a save text says about itself, or null when it cannot be read. Saves from before epochs have no `epoch` (epoch 1) and call the version `v`. */
  function peek(text) {
    try {
      const s = JSON.parse(text); if (!obj(s)) return null;
      const epoch = s.epoch === undefined ? 1 : s.epoch, version = s.version === undefined ? s.v : s.version;
      return { s, epoch: Number.isInteger(epoch) && epoch >= 1 ? epoch : null, version: Number.isInteger(version) && version >= 1 ? version : null };
    } catch (e) { return null; }
  }
  const rank = (p) => (p && p.epoch && p.version ? p.epoch * 1e6 + p.version : 0);

  /**
   * The whole load decision, with no storage involved. text is what was stored (null = nothing).
   * Returns {data, status, ...}: status 'new' | 'ok' | 'migrated' | 'reset' (reason 'unreadable' | 'epoch' | 'newer' | 'migration').
   * A reset keeps the settings and the valid endless scores of the old save.
   */
  function evaluate(text, o) {
    o = Object.assign({ version: VERSION, epoch: EPOCH, migrate: MIGRATE }, o);
    if (text === null || text === undefined) return { data: defaults(o.version, o.epoch), status: 'new' };
    const p = peek(text);
    const reset = (reason) => {
      const d = defaults(o.version, o.epoch);
      if (p) { d.settings = cleanSettings(p.s.settings, d.settings); d.endless = cleanEndless(p.s.endless); }
      return { data: d, status: 'reset', reason };
    };
    if (!p || !p.epoch || !p.version) return reset('unreadable');
    if (p.epoch !== o.epoch) return reset('epoch');
    if (p.version > o.version) return reset('newer');
    let s = p.s;
    try {
      for (let v = p.version; v < o.version; v++) { if (typeof o.migrate[v] !== 'function') return reset('migration'); s = o.migrate[v](JSON.parse(JSON.stringify(s))); if (!obj(s)) return reset('migration'); }
    } catch (e) { return reset('migration'); }
    return { data: clean(s, o.version, o.epoch), status: p.version < o.version ? 'migrated' : 'ok' };
  }

  /**
   * One save store over a storage. `storage()` may throw (blocked storage). Options are for tests: another version, epoch or migrations
   * stand in for another build of the game.
   */
  function makeSave(storage, o) {
    o = Object.assign({ version: VERSION, epoch: EPOCH, migrate: MIGRATE }, o);
    let locked = false;
    const get = (k) => { try { return storage().getItem(k); } catch (e) { return null; } };
    const put = (k, v) => { try { storage().setItem(k, v); return true; } catch (e) { return false; } };
    /** Keeps the best backup: a readable save is never replaced by something of lower rank or by garbage, unless `force`. */
    function backup(text, force) {
      if (text === null || text === undefined) return true;
      const old = get(BACKUP);
      if (!force && old !== null && old !== text && rank(peek(text)) < rank(peek(old))) return true;
      return put(BACKUP, text);
    }
    let notice = null;
    function load() {
      let text = get(KEY);
      // A newer build set a save aside while an older build was played. If this build can read it, it comes back.
      const bak = get(BACKUP), pb = bak === null ? null : peek(bak), pc = text === null ? null : peek(text);
      if (pb && pb.epoch === o.epoch && pb.version && pb.version <= o.version && rank(pb) > rank(pc)) { if (text !== null) put(BACKUP, text); put(KEY, bak); text = bak; }
      const r = evaluate(text, o);
      if (r.status === 'reset') {
        const stored = backup(text);
        if (!stored && r.reason === 'newer') locked = true; // could not set the newer save aside: never write over it
        notice = NOTICE;
      } else if (r.status === 'migrated') backup(text);
      if (r.status === 'reset' || r.status === 'migrated') { if (!locked) put(KEY, JSON.stringify(r.data)); }
      return r.data;
    }
    let data = load();
    // Every write also stamps its time, and hands the text and the same time to a mirror if one is set (src/core/save-copy.js keeps a second copy, MAX-107).
    const write = () => { if (MAX.noSave || locked) return; const t = JSON.stringify(data), at = Date.now(); put(KEY, t); put(KEY + '.at', String(at)); if (api.mirror) api.mirror(t, at); };
    const api = {
      get: (k) => data[k], set(k, v) { data[k] = v; write(); }, commit: write,
      /** Erase progress, keep settings. The old save is set aside first. */
      reset() { if (!locked) backup(get(KEY), true); const s = data.settings; data = defaults(o.version, o.epoch); data.settings = s; write(); },
      VERSION: o.version, EPOCH: o.epoch, KEY, BACKUP,
      /** The friendly line for the title when this load reset the save; null otherwise. */
      get notice() { return notice; }, ack() { notice = null; },
      /** The whole save object, for tests and tools. */
      get data() { return data; },
      /** When the last write happened (ms), 0 if never: the second copy is only taken when it is newer than this. */
      get at() { return Number(get(KEY + '.at')) || 0; },
      /** Take a save text from somewhere else (the second copy, a file): checked like a load. False, and nothing changes, if it cannot be read. */
      adopt(text, keep) { if (locked) return false; const r = evaluate(text, o); if (r.status === 'reset') return false; if (keep) backup(get(KEY), true); data = r.data; write(); return true; }, // keep: set the old save aside first, as RESET does
      mirror: null,
    };
    return api;
  }

  const store = (MAX.save = makeSave(() => window.localStorage));
  Object.assign(store, { make: makeSave, evaluate, defaults, MIGRATE, NOTICE });
  const save = store, data = new Proxy({}, { get: (_, k) => save.data[k] });

  // ================= PROGRESSION =================
  const key = (w, s) => w + '-' + s;
  const P = (MAX.progress = {
    stars: (w, s) => data.stars[key(w, s)] || 0,
    crown: (w, s) => !!data.crowns[key(w, s)],
    crownCount: () => Object.keys(data.crowns).length,
    best: (w, s) => data.best[key(w, s)] || 0,
    total() { let n = 0; for (const k in data.stars) n += data.stars[k]; return n; },
    unlocked(w, s) { return s > 0 ? P.stars(w, s - 1) > 0 : w === 0 || P.stars(w - 1, 2) > 0; },
    endlessUnlocked: () => P.stars(0, 2) > 0,
    bossLosses: (w) => data.bossLosses[w] || 0,
    /** Where "continue" should go: the first open shift without a star. */
    next() { for (let w = 0; w < 5; w++) for (let s = 0; s < 3; s++) if (!P.stars(w, s)) return { world: w, shift: s }; return { world: 4, shift: 2 }; },
    /** Record a finished campaign shift. draft = this clear earns an upgrade. */
    record(w, s, stars, score, difficulty) {
      if (stars >= 3 && difficulty === 'max') data.crowns[key(w, s)] = 1;
      const k = key(w, s), newBest = score > P.best(w, s), draft = stars > 0 && !data.run.cleared[k];
      data.stars[k] = Math.max(P.stars(w, s), stars); if (newBest) data.best[k] = score;
      if (stars > 0) data.run.cleared[k] = 1;
      if (s === 2) data.bossLosses[w] = stars > 0 ? 0 : P.bossLosses(w) + 1;
      data.totals.shifts++; save.commit(); return { newBest, draft };
    },
    addUpgrade(id) { data.run.upgrades.push(id); save.commit(); },
    newRun() { save.set('run', { upgrades: [], cleared: {} }); },
    hasCooked: (id) => MAX.RECIPES[id].parts.some((k) => /\.(pan|pot|grill|fryer|oven)$/.test(k)),
    /** Count a serve. Facts need an all-MAX plate (or any serve, for dishes with nothing to cook). Returns {recipe, fact} for new unlocks. */
    served(recipe, q, allMax) { if (!recipe || !MAX.RECIPES[recipe]) return {}; const fact = !data.facts[recipe] && (allMax || !P.hasCooked(recipe)); if (fact) data.facts[recipe] = 1; const first = !data.cook[recipe]; data.cook[recipe] = (data.cook[recipe] || 0) + 1; data.totals.serves++; if (q === 'max') data.totals.maxes++; if (first || fact) save.commit(); return { recipe: first, fact }; },
    /** Rank on the wall for this difficulty (0 = best), or -1. CHILL and STORY share one wall, the other difficulties the other (MAX-099). */
    endlessRank: (score, difficulty) => { const l = P.endlessWall(difficulty), i = l.findIndex((e) => score > e.score); return i >= 0 ? i : l.length < 10 ? l.length : -1; },
    endlessWall: (difficulty) => data.endless.filter((e) => board(e.difficulty) === board(difficulty)),
    /** TODAY'S SPECIAL (MAX-048). The best try of day `day` ('YYYY-MM-DD'), or null. */
    daily: (day) => data.daily.days[day] || null,
    stamps: () => data.daily.stamps,
    /** MAX-150: the topper worn ('' = none). Which ones are earned is up to src/ui/onemore.js (one per full card). */
    wear: () => data.daily.wear, setWear(id) { data.daily.wear = typeof id === 'string' ? id : ''; save.commit(); },
    /** Record a finished daily shift. Returns { newBest, stamp } (stamp: the first try of this day, which earns a stamp). Missing a day costs nothing. */
    recordDaily(day, score, stars, difficulty) {
      const was = data.daily.days[day], stamp = !was, newBest = !was || score > was.s;
      data.daily.days[day] = { s: Math.max(score, was ? was.s : 0), n: Math.max(stars, was ? was.n : 0), d: newBest ? difficulty : was.d };
      if (stamp) data.daily.stamps++;
      const keys = Object.keys(data.daily.days).sort(); while (keys.length > 60) delete data.daily.days[keys.shift()];
      data.totals.shifts++; save.commit(); return { newBest, stamp };
    },
    addEndless(e) { data.endless.push(e); data.endless.splice(0, data.endless.length, ...trimEndless(data.endless)); save.commit(); },
  });
})();
