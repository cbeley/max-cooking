// The Regulars engine (MAX-082): friendship points, seats, hearts and perks. Rules: docs/story/regulars.md. Numbers and words: src/content/bonds.js.
// Owner: gameplay engineer. No drawing and no events of its own: src/ui/friends.js listens to the game and calls this.
//
// Every function takes the friendship state `st` (the save's `bonds` object) and, where the campaign matters, `ctx`:
//   ctx.cleared('w-s') -> true once that shift has a star. Default: the real save (MAX.progress).
//   ctx.met(who)       -> true once a band member's 'meet-<id>' scene has played. Default: the story's book (save.story.met).
// The band (MAX-133): the Five Courses from src/content/pantheon.js (MAX.PANTHEON.friends) join this list after the cast. Each one must be
// met first: her `joins` shift cleared, everybody in her `needs` met, then her meet scene (src/ui/friends.js offers it). A heart of anybody
// waits ('story') while a band member who speaks in it has not been met.
// So tests and tools can run the rules on a pretend save, with no storage and no browser.
//
// MAX.bonds = {
//   ids                               friends in file order, then the band
//   band(who), due(ctx)               a Five Courses member; band members ready to be met now, in meeting order
//   fresh(), tidy(st)                 an empty state; drop unknown ids and impossible values (after loading)
//   joined(who, ctx), away(who, ctx)  can be seated by now; gone for the story right now
//   seats(st, ctx, menu)              [saved, dropIn, dropIn] for a shift serving the recipe ids in `menu`
//   session(seats)                    what one shift remembers: who sits, plate points so far
//   serve(st, ses, recipe, q)         a plate went out -> [{ who, add, found, heart }] for the ones whose points moved
//   end(st, ses), wave(st, ses, n)    a shift ended (+stay each); Endless wave n began (every 5 done: +stay, fresh cap)
//   heart(st, who, ctx)               { n, need, have, state: 'ready' | 'filling' | 'story' | 'away' | 'done' } about the next heart
//   ready(st, ctx)                    friends with a heart to open now, in file order
//   open(st, who, ctx)                opens the next heart if ready -> the heart, or null
//   perk(st, ctx)                     upgrade id of the saved friend's perk, or null. Pass it in startShift({ upgrades })
//   menuOf(world, shift, endless)     the recipe ids a shift can order
// }
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const R = MAX.BOND_RULES, G = MAX.PANTHEON, BAND = {};
  if (!R) return;
  for (const who of (G && G.friends) || []) if (G.bonds[who] && !(MAX.BONDS || {})[who]) BAND[who] = G.bonds[who];
  const B = Object.assign({}, MAX.BONDS || {}, BAND); // MAX.BONDS itself stays the cast's, so its validator still checks only its own
  const ids = Object.keys(B), N = R.need.length;
  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const book = () => { const b = MAX.save && MAX.save.get('story'); return (b && b.met) || {}; };
  const realCtx = { cleared: (k) => { const m = /^(\d)-(\d)$/.exec(k || ''); return !!m && !!MAX.progress && MAX.progress.stars(+m[1], +m[2]) > 0; }, met: (who) => !!book()[who] };
  const cleared = (ctx, k) => !k || (ctx || realCtx).cleared(k);
  const band = (who) => !!BAND[who];
  /** Only the band (all of MAX.PANTHEON.cast, Al too) needs meeting. A ctx without met() has met nobody, so old tests and tools never see the band. */
  const met = (ctx, who) => !(G && G.cast[who]) || !!((ctx || realCtx).met && (ctx || realCtx).met(who));

  const fresh = () => ({ pts: {}, opened: {}, found: {}, seat: '', looks: {}, title: '' });
  /** Keeps only what this build knows: friends, looks and titles that exist. Changes st in place and returns it. */
  function tidy(st) {
    if (!isObj(st)) return fresh();
    for (const k of ['pts', 'opened', 'found', 'looks']) { if (!isObj(st[k])) st[k] = {}; for (const who of Object.keys(st[k])) if (!B[who]) delete st[k][who]; }
    for (const who of Object.keys(st.pts)) { const v = st.pts[who]; st.pts[who] = Number.isFinite(v) && v > 0 ? Math.floor(v) : 0; }
    for (const who of Object.keys(st.opened)) { const v = st.opened[who]; st.opened[who] = Number.isFinite(v) ? Math.max(0, Math.min(N, Math.floor(v))) : 0; }
    for (const who of Object.keys(st.looks)) { const h = B[who].hearts.slice(0, st.opened[who] || 0).find((x) => x.reward.type === 'outfit' && x.reward.look === st.looks[who]); if (!h) delete st.looks[who]; }
    if (typeof st.seat !== 'string' || !B[st.seat]) st.seat = '';
    if (typeof st.title !== 'string' || !titles(st).some((t) => t.id === st.title)) st.title = '';
    return st;
  }
  const pts = (st, who) => st.pts[who] || 0, opened = (st, who) => st.opened[who] || 0;

  /** Her shift is cleared and everybody she needs has been met: she may knock. */
  const knocks = (who, ctx) => band(who) && cleared(ctx, B[who].joins) && (B[who].needs || []).every((n) => met(ctx, n));
  const joined = (who, ctx) => !!B[who] && (band(who) ? knocks(who, ctx) && met(ctx, who) : cleared(ctx, B[who].joins));
  /** Band members waiting at the door, in the order the player meets them. */
  const due = (ctx) => ((G && G.order) || []).filter((who) => knocks(who, ctx) && !met(ctx, who));
  const away = (who, ctx) => { const a = B[who] && B[who].away; return !!a && cleared(ctx, a.from) && !cleared(ctx, a.until); };
  /** Somebody who speaks in this scene is away (only friends can be). */
  const speakerAway = (h, ctx) => h.scene.some((l) => B[l.who] && away(l.who, ctx));
  /** Somebody from the band speaks in this scene and has not been met yet. */
  const speakerNew = (h, ctx) => h.scene.some((l) => !met(ctx, l.who));
  const likes = (who, menu) => !menu || menu.includes(B[who].favourite) || B[who].likes.some((r) => menu.includes(r));

  /** About the next heart of `who`. state: done (all open), ready, filling (needs points), story (gate shut), away (a speaker is gone). */
  function heart(st, who, ctx) {
    const n = opened(st, who), have = pts(st, who); if (n >= N) return { n, need: R.need[N - 1], have, prev: R.need[N - 1], state: 'done' };
    const h = B[who].hearts[n], need = h.need, prev = n ? B[who].hearts[n - 1].need : 0;
    const state = have < need ? 'filling' : !cleared(ctx, h.after) || speakerNew(h, ctx) ? 'story' : speakerAway(h, ctx) ? 'away' : 'ready';
    return { n, need, have, prev, state, heart: h };
  }
  const ready = (st, ctx) => ids.filter((who) => heart(st, who, ctx).state === 'ready');
  function open(st, who, ctx) { const h = heart(st, who, ctx); if (h.state !== 'ready') return null; st.opened[who] = h.n + 1; return h.heart; }

  /** Seated friends for one shift: the saved one (if it can sit) and two drop-ins, by the rules of regulars.md. */
  function seats(st, ctx, menu) {
    const can = (who) => joined(who, ctx) && !away(who, ctx), saved = can(st.seat) ? st.seat : '';
    const out = [saved || null];
    const waiting = (who) => { const h = heart(st, who, ctx); return h.state === 'story' || h.state === 'away'; };
    const left = (who) => pts(st, who) < R.need[N - 1];
    let pool = ids.filter((who) => who !== saved && can(who) && left(who) && !waiting(who));
    const fits = pool.filter((who) => likes(who, menu)); if (fits.length) pool = fits;
    const gap = (who) => R.need.find((n) => n > pts(st, who)) - pts(st, who); // to the next heart still to fill
    const pick = (score) => { let best = null; for (const who of pool) if (best === null || score(who) < score(best)) best = who; if (best) pool = pool.filter((w) => w !== best); return best; };
    out.push(pick(gap)); out.push(pick((who) => pts(st, who)));
    return out.slice(0, R.seats);
  }

  const session = (seated) => ({ seats: seated.slice(), plate: {}, waves: 0 });
  /** Adds points, never takes any. Returns the heart number that just filled, or -1. */
  function add(st, who, n) {
    const before = pts(st, who); st.pts[who] = before + n; const h = B[who].hearts; let filled = -1;
    for (let i = 0; i < h.length; i++) if (before < h[i].need && before + n >= h[i].need) filled = i;
    return filled;
  }
  function serve(st, ses, recipe, q) {
    const out = [];
    for (const who of ses.seats) {
      if (!who || !B[who]) continue; const b = B[who];
      let plate = (recipe === b.favourite ? R.favourite : b.likes.includes(recipe) ? R.like : 0) + (q === 'max' ? R.maxPlate : 0);
      plate = Math.max(0, Math.min(plate, R.plateCap - (ses.plate[who] || 0))); ses.plate[who] = (ses.plate[who] || 0) + plate;
      const found = recipe === b.favourite && !st.found[who]; if (found) st.found[who] = 1;
      const n = plate + (found ? R.found : 0); if (!n) continue;
      out.push({ who, add: n, found, heart: add(st, who, n) });
    }
    return out;
  }
  function stay(st, ses) { return ses.seats.filter((w) => w && B[w]).map((who) => ({ who, add: R.stay, heart: add(st, who, R.stay) })); }
  function end(st, ses) { if (ses.ended) return []; ses.ended = true; return stay(st, ses); }
  /** Endless: wave n just began, so n - 1 are done. Every endlessWaves of them count as a shift. */
  function wave(st, ses, n) { const done = n - 1; if (done <= 0 || done % R.endlessWaves || done <= ses.waves) return []; ses.waves = done; ses.plate = {}; return stay(st, ses); }

  /** The perk reward of a friend's hearts, if that heart is open. */
  const perkOf = (who, st) => { const i = B[who] ? B[who].hearts.findIndex((h) => h.reward.type === 'perk') : -1; return i >= 0 && opened(st, who) > i ? B[who].hearts[i].reward : null; };
  function perk(st, ctx) { const who = st.seat; if (!who || !joined(who, ctx) || away(who, ctx)) return null; const p = perkOf(who, st); return p ? p.id : null; }
  /** Rewards open so far, for the book. */
  const rewards = (st, who) => B[who].hearts.slice(0, opened(st, who)).map((h) => h.reward);
  const titles = (st) => ids.flatMap((who) => rewards(st, who).filter((r) => r.type === 'title'));

  function menuOf(world, shift, endless) {
    const W = MAX.WORLDS && MAX.WORLDS[world]; if (!W) return [];
    if (endless) return Object.keys(MAX.RECIPES || {}).filter((id) => MAX.RECIPES[id].world === W.id && !MAX.RECIPES[id].legendary);
    const L = MAX.LEVELS && MAX.LEVELS[world] && MAX.LEVELS[world][shift]; return L ? L.recipes.slice() : [];
  }

  // Perks are upgrades that are never drafted (max 0). Only the saved friend's goes into startShift.
  if (MAX.UPGRADES) for (const who of ids) for (const h of B[who].hearts) { const r = h.reward; if (r.type === 'perk' && !MAX.UPGRADES[r.id]) MAX.UPGRADES[r.id] = { id: r.id, name: r.name, tag: 'friend', rarity: 'friend', max: 0, icon: r.icon, desc: r.desc, apply: r.apply, friend: who }; }

  MAX.bonds = { ids, all: B, band, due, rules: R, fresh, tidy, joined, away, seats, session, serve, end, wave, heart, ready, open, perk, perkOf, rewards, titles, menuOf, likes, ctx: realCtx };
})();
