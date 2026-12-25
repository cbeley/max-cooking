// The story walker (MAX-123, docs/story/choices.md 8.6). Plays the whole campaign as data, no game and no browser: every scene in campaign
// order, every choice by a policy, then the router and the ending. Proves that every scene, option, conditional line, variant and ending is
// reachable, that no road ends without an ending, that scenes keep their length on every road, and that cooking never decides an ending.
// usage: node tools/story-paths.mjs [--seeds N]      also run by tests/unit/choices.test.js
import { pathToFileURL } from 'node:url';
import { loadGame } from '../tests/helpers/load.mjs';

const DIFFICULTIES = ['story', 'chill', 'cook', 'max'];
/** Kitchen facts a player can bring home on a difficulty. Colette can only go unserved where a customer can be lost. */
/** Random walks run on the empty and the best kitchen; the other words of Colette get the fixed policies only. */
const KITCHENS = (d) => [{ name: 'empty', cook: {}, random: true }, { name: 'best', cook: { minnie: 1, colette: 'more' }, random: true }, { name: 'correct', cook: { minnie: 1, colette: 'correct' } }, { name: 'fine', cook: { colette: 'fine' } }, { name: 'brave', cook: { minnie: 1, colette: 'brave' } }, ...(d === 'cook' || d === 'max' ? [{ name: 'absent', cook: { colette: 'absent' } }] : [])];
/** The routes of choices.md 5.9; everything not listed is option 1. */
export const ROUTES = {
  seconds: {}, oneplate: { biscuit: 'no', girl: 'sun', toast: 'knobs' }, late: { biscuit: 'no', windowseat: 'okay', radio: 'cover', stay: 'sit', plate: 'none' }, lukewarm: { plate: 'none' },
  mums: { biscuit: 'ate', radio: 'invite', swan: 'fold', warning: 'sit', plate: 'two' }, royale: { stool: 'race', lastsong: 'battle', tag: 'match', salt: 'argue', guest: 'host' },
  honk: { goose: 'two', blessing: 'geese' },
  branches: { sign: 'crew', pockets: 'bandit', glasses: 'specs' }, // MAX-175: the Night Shift at the last boss, the coat check variant, Baron's spectacles
};
/** The ending a route must reach, when it is not the route's own name. */
export const ROUTE_END = { honk: 'seconds', branches: 'seconds' };

export function walk({ seeds = 5000, MAX = loadGame() } = {}) {
  const P = MAX.plot, S = MAX.STORY, errors = [], err = (m) => { if (errors.length < 60 && !errors.includes(m)) errors.push(m); };
  const picked = new Map(), cond = new Map(), variants = new Set(), endings = {}, played = new Set(), size = {};
  const choices = P.choices(), campaign = S.order.filter((k) => k !== 'endless' && S.order.indexOf(k) <= S.order.indexOf('4-2-post'));
  for (const c of choices) for (const o of c.node.options) picked.set(c.id + '.' + o.id, 0);
  for (const k of Object.keys(S.scenes)) S.scenes[k].forEach((l) => { if (l.if || l.pick) cond.set(l, { at: k, shown: 0, hidden: 0 }); });
  for (const c of choices) for (const o of c.node.options) o.lines.forEach((l) => { if (l.if || l.pick) cond.set(l, { at: c.id + '.' + o.id, shown: 0, hidden: 0 }); });

  /** One player: policy(choiceNode, id) -> option. Returns the ending id and the scenes played. */
  function play(policy, cook) {
    const book = { seen: {}, picks: {}, cook, duels: {}, endings: {} }, keys = [];
    const scene = (base) => {
      const key = P.resolve(base, P.state(book)), lines = (S.scenes[key] || []).slice(); if (!S.scenes[key]) { err('no scene ' + key); return; } if (key !== base) variants.add(key);
      let n = 0, choices = 0, st = P.state(book);
      for (let i = 0; i < lines.length; i++) {
        const l = lines[i];
        if (l.choice) { const o = policy(l, l.choice); if (!o) { err(key + ': the policy picked nothing'); continue; } book.picks[l.choice] = o.id; st = P.state(book); picked.set(l.choice + '.' + o.id, picked.get(l.choice + '.' + o.id) + 1); lines.splice(i, 1, ...o.lines); i--; choices++; continue; }
        const on = P.visible(lines, i, st), c = cond.get(l); if (c) on ? c.shown++ : c.hidden++; if (on) n++;
      }
      const lo = 4, hi = choices ? 10 : 12; if (n < lo || n > hi) err(`${key}: ${n} lines on a road, want ${lo} to ${hi}`);
      const z = size[key] || (size[key] = [99, 0]); z[0] = Math.min(z[0], n); z[1] = Math.max(z[1], n);
      book.seen[key] = 1; book.seen[base] = 1; played.add(key); keys.push(key);
    };
    for (const k of campaign) scene(k);
    const st = P.state(book), e = P.ending(st); if (!e) { err('a road with no ending: ' + JSON.stringify(book.picks)); return { keys }; }
    if (e.scenes[0] !== '4-2-post') err(e.id + ': an ending must start at 4-2-post');
    for (const k of e.scenes.slice(1)) scene(k); for (const s of P.stingers(P.state(book))) { scene(s.scene); endings[s.id] = (endings[s.id] || 0) + 1; }
    endings[e.id] = (endings[e.id] || 0) + 1; return { id: e.id, keys, book };
  }

  const first = (l) => l.options[0], last = (l) => l.options[l.options.length - 1];
  let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const per = {};
  for (const d of DIFFICULTIES) for (const kit of KITCHENS(d)) {
    const got = new Set(), tag = d + '/' + kit.name, run = (policy) => { const r = play(policy, Object.assign({}, kit.cook)); if (r.id) got.add(r.id); return r; };
    if (run(first).id !== 'seconds') err(tag + ': option 1 everywhere is not the canon ending');
    run(last);
    for (const c of choices) for (const o of c.node.options) run((l) => (l.choice === c.id ? o : first(l)));
    for (const [id, picks] of Object.entries(ROUTES)) { const r = run((l) => l.options.find((o) => o.id === picks[l.choice]) || first(l)); const want = ROUTE_END[id] || id; if (r.id !== want) err(`${tag}: route ${id} reached ${r.id}`); if (id === 'honk' && !(r.book && P.stingers(P.state(r.book)).length)) err(tag + ': HONK route has no stinger'); }
    seed = 7; for (let i = 0; i < (kit.random ? seeds : 0); i++) run((l) => l.options[Math.floor(rnd() * l.options.length)]);
    per[tag] = [...got].sort();
  }
  // Cooking never decides an ending (rule 4): every difficulty and kitchen reaches the same endings.
  const sets = Object.values(per).map((v) => v.join()); if (new Set(sets).size > 1) err('the endings reached differ by kitchen or difficulty: ' + JSON.stringify(per));
  for (const [k, n] of picked) if (!n) err('option never picked: ' + k);
  for (const [l, c] of cond) { if (!c.shown) err(`never shown: ${c.at}: ${l.text}`); if (!c.hidden) err(`never hidden: ${c.at}: ${l.text}`); }
  for (const k of Object.keys(S.when || {})) if (!variants.has(k)) err('variant never plays: ' + k);
  for (const k of Object.keys(S.scenes)) if (k !== 'endless' && !played.has(k)) err('scene never plays: ' + k);
  for (const e of [...S.endings, ...(S.stingers || [])]) if (!endings[e.id]) err('ending never reached: ' + e.id);
  return { errors, endings, per, size, options: picked.size, conditions: cond.size };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf('--seeds'), r = walk({ seeds: i > 0 ? +process.argv[i + 1] : 2000 });
  console.log('endings reached (walks):'); for (const [id, n] of Object.entries(r.endings)) console.log('  ' + id.padEnd(10) + n);
  console.log(`${r.options} options and ${r.conditions} conditional lines, all covered on ${Object.keys(r.per).length} difficulty x kitchen runs`);
  if (r.errors.length) { console.error(r.errors.join('\n')); console.error(r.errors.length + ' story path problems'); process.exit(1); }
  console.log('story paths OK: every scene, option, condition and ending reachable on story, chill, cook and max, no dead ends');
}
