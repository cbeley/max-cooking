// Validates src/content/story.js: structure, lengths, speakers, moods, art references, bark events. Usage: node tools/validate-story.mjs [--print <scene>|all]
import { loadGame, sourceOf } from '../tests/helpers/load.mjs';

const box = { MAX: loadGame() };
const { cast = {}, scenes = {}, barks = {}, finale = [] } = box.MAX.STORY || {};
const errors = [], ok = (c, m) => { if (!c) errors.push(m); }, str = (v) => typeof v === 'string' && v.trim().length > 0;
const MOODS = ['neutral', 'happy', 'angry', 'sad', 'shocked', 'smug', 'tipsy', 'love'], WORLDS = ['diner', 'neon', 'inferno', 'volcano', 'orbit'];
const LINE = 90, BARK = 45, DERIVED = ['max', 'trick', 'hurry', 'win', 'lose', 'dare', 'dare_won', 'dare_burnt', 'dare_safe', 'ignored', 'sauced']; // the last six: Encora in the kitchen (src/ui/encora)
const clean = (t, at) => { ok(/^[\x20-\x7e]*$/.test(t), `${at}: plain ASCII only`); ok(t === t.trim() && !/ {2}/.test(t), `${at}: stray spaces`); };

// cast
const customers = Object.keys(box.MAX.art.customer);
for (const [id, c] of Object.entries(cast)) {
  for (const k of ['name', 'title', 'color', 'voice', 'art']) ok(str(c[k]), `cast ${id}: missing ${k}`);
  ok(/^#[0-9a-f]{6}$/i.test(c.color), `cast ${id}: bad color`);
  const [kind, ref] = String(c.art).split(':');
  ok(kind === 'new' || (kind === 'chef' && /^[0-3]$/.test(ref)) || (kind === 'customer' && customers.includes(ref)) || (kind === 'boss' && WORLDS.includes(ref)), `cast ${id}: unknown art "${c.art}"`);
}

// scenes: the exact set the game asks for
const want = ['intro', 'endless', ...finale];
for (let w = 0; w < 5; w++) want.push(...(w ? [`${w}-0-pre`] : []), // before 1-1 there is the intro
   `${w}-0-post`, `${w}-1-pre`, `${w}-1-post`, `boss-${w}-in`, `boss-${w}-down`, `${w}-2-post`);
ok(finale[finale.length - 1] === 'ending', 'finale must finish with "ending"');
for (const k of want) ok(scenes[k], `missing scene ${k}`);
for (const k of Object.keys(scenes)) ok(want.includes(k), `scene ${k} is never played`);
const order = box.MAX.STORY.order || [], titles = box.MAX.STORY.titles || {};
ok(order.length === new Set(want).size && want.every((k) => order.includes(k)), 'order must list every scene once'); for (const k of want) ok(str(titles[k]), `no title for ${k}`);
const DIRECTIONS = { look: /^(apron|stage|evening|blouse)$/, show: /^\w+$/, close: /^true$/ }, props = new Set((/PROPS = \{([\s\S]*?)\n  \};/.exec(sourceOf('ui')) || ['', ''])[1].match(/^    (\w+)/gm)?.map((q) => q.trim()) || []);
const said = new Map(); let lines = 0, chars = 0;
const once = (t, at) => { ok(!said.has(t), `${at}: same text as ${said.get(t)}`); said.set(t, at); };
for (const [k, S] of Object.entries(scenes)) {
  ok(Array.isArray(S) && S.length >= 4 && S.length <= 8, `${k}: ${S.length} lines, want 4 to 8`);
  S.forEach((l, i) => {
    const at = `${k}[${i}]`; lines++; chars += String(l.text).length;
    ok(cast[l.who], `${at}: unknown speaker "${l.who}"`); ok(MOODS.includes(l.mood), `${at}: unknown mood "${l.mood}"`);
    ok(str(l.text), `${at}: empty`); ok(l.text.length <= LINE, `${at}: ${l.text.length} characters, limit ${LINE}`); clean(l.text, at); once(l.text, at);
    for (const [q, v] of Object.entries(l)) if (!['who', 'mood', 'text'].includes(q)) ok(DIRECTIONS[q] && DIRECTIONS[q].test(v), `${at}: unknown stage direction "${q}:${v}"`);
    if (l.show) ok(props.has(l.show), `${at}: nothing to show for "${l.show}"`);
  });
}
for (const id of Object.keys(cast)) ok(Object.values(scenes).some((S) => S.some((l) => l.who === id)), `cast ${id} never speaks in a scene`);

const dare = box.MAX.STORY.dare || {}; for (const k of ['ask', 'win', 'lose', 'later']) { const at = `dare.${k}`; ok(str(dare[k]) && dare[k].length <= LINE, `${at}: missing or longer than ${LINE}`); clean(String(dare[k]), at); once(dare[k], at); }

// barks: every event must really be emitted by the engine, or be one of the derived names
const emitted = new Set([...sourceOf('sim').matchAll(/emit\(\s*'(\w+)'/g)].map((m) => m[1]));
let nb = 0;
for (const [who, E] of Object.entries(barks)) {
  ok(cast[who], `barks: unknown speaker "${who}"`);
  for (const [ev, L] of Object.entries(E)) {
    ok(emitted.has(ev) || DERIVED.includes(ev), `barks ${who}.${ev}: no such engine event`); ok(Array.isArray(L) && L.length, `barks ${who}.${ev}: empty`);
    L.forEach((t, i) => { const at = `barks ${who}.${ev}[${i}]`; nb++; ok(str(t) && t.length <= BARK, `${at}: ${t.length} characters, limit ${BARK}`); clean(t, at); once(t, at); });
  }
}

const p = process.argv.indexOf('--print');
if (p > 0) for (const [k, S] of Object.entries(scenes)) if (process.argv[p + 1] === 'all' || process.argv[p + 1] === k) { console.log(`\n[${k}]`); for (const l of S) console.log(`  ${cast[l.who]?.name || l.who} (${l.mood}): ${l.text}`); }
if (errors.length) { console.error(errors.join('\n')); console.error(`${errors.length} story problems`); process.exit(1); }
console.log(`story OK: ${Object.keys(cast).length} characters, ${Object.keys(scenes).length} scenes, ${lines} lines (average ${Math.round(chars / lines)} characters), ${nb} barks`);
