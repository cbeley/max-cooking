// CHOICES HAVE CONSEQUENCES (MAX-123): the rules of the branching story, with no drawing and no storage. Design: docs/story/choices.md.
// The words and the tables (choices, flags, variants, endings) are in src/content/story.js. The director (src/ui/story.js) asks this file
// which line shows, which variant of a scene plays and which ending a save has earned. tools/story-paths.mjs walks every road with it.
//
// A "book" is what the save keeps about the story: { seen, picks, cook, duels, endings } (all plain objects, any may be missing).
// MAX.plot = {
//   test(cond, st)          does a condition hold. cond: 'a=b+c>=2|!d' ('+' and, '|' or), '' is always true
//   state(book)             -> st: { flags, book }. Flags are derived from the picks every time, never stored (choices.md 8.1)
//   visible(lines, i, st)   is line i shown: its [if:] holds, and in a run of [pick] lines it is the first that fits
//   lines(key, st)          the lines of a scene as a player on this road sees them, before any choice in it is made
//   resolve(key, st)        'key' or the variant 'key~name' that replaces it on this road (STORY.when)
//   ending(st), stingers(st)  the ending this road has earned (the router), the stingers that follow it
//   choices(), choice(id)   every choice node in campaign order { id, scene, node }; one by id
//   apply(flags, opt)       an option's effects on the flags (adds, multiplies, sets; nothing ever goes down)
// }
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const S = () => MAX.STORY || {};
  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

  // ---- conditions -------------------------------------------------------------------------------------------------
  const TERM = /^(!?)([\w.~-]+?)(?:(>=|<=|!=|=|>|<)([\w.-]+))?$/;
  const parsed = new Map();
  /** 'a=b+c|d' -> [[term, term], [term]] or throws. */
  function parse(cond) {
    if (parsed.has(cond)) return parsed.get(cond);
    const out = String(cond || '').split('|').filter((s) => s !== '' || cond === '').map((all) => all.split('+').filter(Boolean).map((t) => {
      const m = TERM.exec(t); if (!m) throw new Error('bad condition "' + cond + '" at "' + t + '"'); return { not: !!m[1], name: m[2], op: m[3] || null, value: m[4] };
    }));
    parsed.set(cond, out); return out;
  }
  /** The value a name has on this road. */
  function valueOf(name, st) {
    const b = st.book || {}, dot = name.indexOf('.');
    if (dot > 0) {
      const kind = name.slice(0, dot), k = name.slice(dot + 1);
      if (kind === 'cook') return (b.cook || {})[k];
      if (kind === 'duel') return (b.duels || {})[k];
      if (kind === 'seen') return (b.seen || {})[k] ? 1 : 0;
      if (kind === 'ending') return (b.endings || {})[k] ? 1 : 0;
    }
    return st.flags[name];
  }
  function term(t, st) {
    const v = valueOf(t.name, st); let r;
    if (!t.op) r = v !== undefined && v !== null && v !== 0 && v !== '' && v !== false;
    else if (t.op === '=') r = v !== undefined && String(v) === t.value;
    else if (t.op === '!=') r = v === undefined || String(v) !== t.value;
    else { const a = Number(v) || 0, b = Number(t.value); r = t.op === '>=' ? a >= b : t.op === '<=' ? a <= b : t.op === '>' ? a > b : a < b; }
    return t.not ? !r : r;
  }
  const test = (cond, st) => { if (cond == null || cond === '' || cond === true) return true; const any = parse(cond); return !any.length || any.some((all) => all.every((t) => term(t, st))); };

  // ---- the choices, in campaign order -----------------------------------------------------------------------------
  let list = null, byId = null;
  /** Scene keys in the order a campaign meets them: each base scene, then its variants. */
  function sceneOrder() {
    const s = S(), keys = Object.keys(s.scenes || {}), out = [];
    for (const k of s.order || []) { out.push(k); for (const v of keys) if (v.startsWith(k + '~')) out.push(v); }
    for (const k of keys) if (!out.includes(k)) out.push(k);
    return out;
  }
  function choices() {
    if (list && list.src === S().scenes) return list;
    list = []; byId = {}; list.src = S().scenes;
    for (const key of sceneOrder()) for (const l of S().scenes[key]) if (l && l.choice) { if (!byId[l.choice]) { byId[l.choice] = { id: l.choice, scene: key, scenes: [key], node: l }; list.push(byId[l.choice]); } else if (!byId[l.choice].scenes.includes(key)) byId[l.choice].scenes.push(key); }
    return list;
  }
  const choice = (id) => (choices(), byId[id] || null);

  // ---- the road -----------------------------------------------------------------------------------------------------
  function fresh() {
    const f = {}; for (const [k, d] of Object.entries(S().flags || {})) if (d.start !== undefined) f[k] = d.start; return f;
  }
  function cap(flags, k) { const d = (S().flags || {})[k]; if (d && d.max != null && typeof flags[k] === 'number') flags[k] = Math.min(d.max, flags[k]); }
  function apply(flags, opt) {
    if (!opt) return flags;
    for (const [k, v] of Object.entries(opt.add || {})) { flags[k] = (Number(flags[k]) || 0) + v; cap(flags, k); }
    for (const [k, v] of Object.entries(opt.times || {})) { flags[k] = (Number(flags[k]) || 0) * v; cap(flags, k); }
    for (const [k, v] of Object.entries(opt.set || {})) flags[k] = v;
    return flags;
  }
  /** The option a save is on for a choice: its pick, or option 1 if the scene was played before choices existed, or none yet. */
  function picked(c, b) {
    const id = (b.picks || {})[c.id], o = c.node.options.find((x) => x.id === id); if (o) return o;
    return c.scenes.some((k) => (b.seen || {})[k]) ? c.node.options[0] : null;
  }
  function state(book) {
    const b = isObj(book) ? book : {}, st = { flags: fresh(), book: b };
    for (const c of choices()) { const o = picked(c, b); if (o) { st.flags[c.id] = o.id; apply(st.flags, o); } }
    for (const [k, eff] of Object.entries(S().cookEffects || {})) if ((b.cook || {})[k]) apply(st.flags, eff);
    return st;
  }

  // ---- lines ----------------------------------------------------------------------------------------------------------
  function visible(lines, i, st) {
    const l = lines[i]; if (!l) return false; if (l.choice) return true;
    if (l.if && !test(l.if, st)) return false;
    if (l.pick) for (let j = i - 1; j >= 0 && lines[j] && lines[j].pick; j--) if (!lines[j].if || test(lines[j].if, st)) return false;
    return true;
  }
  const lines = (key, st) => { const all = (S().scenes || {})[key] || []; return all.filter((_, i) => visible(all, i, st)); };
  function resolve(key, st) {
    const when = S().when || {}; for (const [v, cond] of Object.entries(when)) if (v.startsWith(key + '~') && (S().scenes || {})[v] && test(cond, st)) return v;
    return key;
  }
  const ending = (st) => (S().endings || []).find((e) => test(e.when, st)) || null;
  const stingers = (st) => (S().stingers || []).filter((e) => test(e.when, st));

  /** Keeps only what this script knows (choices.md 8.2): a pick names a choice and one of its options, or it goes (and counts as option 1 if seen).
   *  Changes the book in place and returns it. */
  function tidy(b) {
    if (!isObj(b)) return b; for (const k of ['seen', 'met', 'picks', 'found', 'endings', 'cook', 'duels']) if (!isObj(b[k])) b[k] = {};
    for (const [id, o] of Object.entries(b.picks)) { const c = choice(id); if (!c || !c.node.options.some((x) => x.id === o)) delete b.picks[id]; }
    const ends = new Set([...(S().endings || []), ...(S().stingers || [])].map((e) => e.id)); for (const id of Object.keys(b.endings)) if (!ends.has(id)) delete b.endings[id];
    for (const k of Object.keys(b.found)) { const [id, o] = k.split('.'); const c = choice(id); if (!(c && c.node.options.some((x) => x.id === o)) && !(S().scenes || {})[k]) delete b.found[k]; }
    const cook = S().cook || {}; for (const [k, v] of Object.entries(b.cook)) if (!cook[k] || !cook[k].some((x) => String(x) === String(v))) delete b.cook[k];
    const duels = S().duels || {}; for (const [k, v] of Object.entries(b.duels)) if (!duels[k] || !/^(win|lose|skip)$/.test(v)) delete b.duels[k];
    return b;
  }

  MAX.plot = { tidy, parse, test, state, visible, lines, resolve, ending, stingers, choices, choice, apply, picked, sceneOrder, fresh };
})();
