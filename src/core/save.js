// The save: one localStorage entry, versioned, checked on every load. Also the campaign progress built on it (MAX.progress).
// docs/SAVES.md says when to raise VERSION or EPOCH and how to write a migration. Owner: boot engineer.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});

  const KEY = 'max-cooking-save', BACKUP = KEY + '.bak';
  /** The shape of the data. Raise by one when the shape of a fresh save changes, and add MIGRATE[old]. */
  const VERSION = 3;
  /** The game design generation. Raise it when old progress no longer makes sense; everybody then starts clean (settings and endless scores stay). */
  const EPOCH = 2;
  /** MIGRATE[n](save) turns a version-n save into a version-(n+1) save. Pure, never edited once released. */
  const MIGRATE = {
    /** 2: the Regulars (MAX-082). Friendship starts empty; nothing else moves. */
    1: (s) => Object.assign({}, s, { version: 2, bonds: { pts: {}, opened: {}, found: {}, seat: '', looks: {}, title: '' } }),
    /** 3: choices have consequences (MAX-123). The story book gains picks, found, endings, cook and duels; a save mid-campaign stays on the canon road. */
    2: (s) => { const st = s.story && typeof s.story === 'object' && !Array.isArray(s.story) ? s.story : {}; return Object.assign({}, s, { version: 3, story: Object.assign({}, st, { picks: {}, found: {}, endings: {}, cook: {}, duels: {} }) }); },
  };
  const NOTICE = 'New recipe! We reset your progress. Your settings are safe.';

  const obj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const num = (v) => typeof v === 'number' && isFinite(v);
  const int = (v, lo, hi) => (num(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : null);
  const clamp01 = (v, d) => (num(v) ? Math.min(1, Math.max(0, v)) : d);
  const own = (o) => Object.keys(o).filter((k) => k !== '__proto__');

  const defaults = (version, epoch) => ({
    version, epoch,
    settings: { music: 0.7, sfx: 0.9, mute: false, reduced: null, shake: 1, arrows: true, barks: true }, // reduced null = follow the OS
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
    for (const k of ['mute', 'arrows', 'barks']) s[k] = typeof src[k] === 'boolean' ? src[k] : d[k];
    s.reduced = typeof src.reduced === 'boolean' ? src.reduced : null;
    return s;
  }
  function cleanEndless(src) {
    if (!Array.isArray(src)) return [];
    const out = [];
    for (const e of src) if (obj(e) && num(e.score) && e.score >= 0) out.push(Object.assign({}, e, { name: typeof e.name === 'string' && e.name ? e.name.slice(0, 8) : 'MAX', score: e.score, wave: int(e.wave, 1, 1e6) || 1, players: e.players === 2 ? 2 : 1 }));
    return out.sort((a, b) => b.score - a.score).slice(0, 10);
  }
  /** The Regulars. Ids are checked against the cast later, by src/sim/bonds.js, which loads after the content. */
  const word = (v) => (typeof v === 'string' && /^[\w-]{0,40}$/.test(v) ? v : null);
  function cleanBonds(src) {
    const b = obj(src) ? src : {};
    return { pts: table(b.pts, count), opened: table(b.opened, (v) => int(v, 0, 5)), found: table(b.found, flag), seat: word(b.seat) || '', looks: table(b.looks, (v) => word(v) || null), title: word(b.title) || '' };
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
    const write = () => { if (!MAX.noSave && !locked) put(KEY, JSON.stringify(data)); };
    return {
      get: (k) => data[k], set(k, v) { data[k] = v; write(); }, commit: write,
      /** Erase progress, keep settings. The old save is set aside first. */
      reset() { if (!locked) backup(get(KEY), true); const s = data.settings; data = defaults(o.version, o.epoch); data.settings = s; write(); },
      VERSION: o.version, EPOCH: o.epoch, KEY, BACKUP,
      /** The friendly line for the title when this load reset the save; null otherwise. */
      get notice() { return notice; }, ack() { notice = null; },
      /** The whole save object, for tests and tools. */
      get data() { return data; },
    };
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
    endlessRank: (score) => { const i = data.endless.findIndex((e) => score > e.score); return i >= 0 ? i : data.endless.length < 10 ? data.endless.length : -1; },
    addEndless(e) { data.endless.push(e); data.endless.sort((a, b) => b.score - a.score); data.endless.length = Math.min(10, data.endless.length); save.commit(); },
  });
})();
