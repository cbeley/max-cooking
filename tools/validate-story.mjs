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
const STO = box.MAX.STORY, endings = STO.endings || [], stingers = STO.stingers || [], when = STO.when || {};
for (const e of endings) for (const k of e.scenes) if (!want.includes(k)) want.push(k); for (const e of stingers) want.push(e.scene); for (const k of Object.keys(when)) want.push(k);
for (const k of want) ok(scenes[k], `missing scene ${k}`);
for (const k of Object.keys(scenes)) ok(want.includes(k), `scene ${k} is never played`);
const order = box.MAX.STORY.order || [], titles = box.MAX.STORY.titles || {};
const bases = want.filter((k) => !k.includes('~') && !k.startsWith('stinger')); ok(order.length === new Set(bases).size && bases.every((k) => order.includes(k)), 'order must list every scene once'); for (const k of want) ok(str(titles[k]), `no title for ${k}`);
for (const k of want) if (k.includes('~')) ok(scenes[k.split('~')[0]], `${k}: variant of a scene that does not exist`);
const DIRECTIONS = { look: /^(apron|stage|evening|blouse)$/, show: /^\w+$/, close: /^true$/, pick: /^true$/, if: /./ }, props = new Set((/PROPS = \{([\s\S]*?)\n  \};/.exec(sourceOf('ui')) || ['', ''])[1].match(/^    (\w+)/gm)?.map((q) => q.trim()) || []);
const said = new Map(); let lines = 0, chars = 0;
const once = (t, at) => { ok(!said.has(t), `${at}: same text as ${said.get(t)}`); said.set(t, at); };
// conditions (MAX-123): every name is a flag, a choice id, or a known cook, duel, seen or ending key, with a value that exists
const P = box.MAX.plot, flags = STO.flags || {}, choiceIds = new Map(P.choices().map((c) => [c.id, c.node.options.map((o) => o.id)]));
function checkCond(cond, at) {
  let any; try { any = P.parse(cond); } catch (e) { ok(false, `${at}: ${e.message}`); return; }
  for (const all of any) for (const t of all) {
    const [kind, key] = t.name.includes('.') ? t.name.split('.') : [null, t.name], v = t.value, num = /^[<>]/.test(t.op || '');
    if (kind === 'cook') ok(STO.cook && STO.cook[key] && (!t.op || num || STO.cook[key].map(String).includes(v)), `${at}: unknown kitchen fact ${t.name}${t.op || ''}${v || ''}`);
    else if (kind === 'duel') ok(STO.duels && STO.duels[key] && (!t.op || /^(win|lose|skip)$/.test(v)), `${at}: unknown duel ${t.name}`);
    else if (kind === 'seen') ok(scenes[key], `${at}: unknown scene ${key}`);
    else if (kind === 'ending') ok([...endings, ...stingers].some((e) => e.id === key), `${at}: unknown ending ${key}`);
    else if (kind) ok(false, `${at}: unknown kind of name ${t.name}`);
    else if (choiceIds.has(key)) ok(!t.op || choiceIds.get(key).includes(v), `${at}: ${key} has no option "${v}"`);
    else if (flags[key]) ok(!t.op || (flags[key].count ? /^\d+$/.test(v) : (flags[key].values || []).includes(v)), `${at}: ${key} is never "${v}"`);
    else ok(false, `${at}: unknown flag "${key}"`);
  }
}
const checkLine = (l, at) => {
  lines++; chars += String(l.text).length;
  ok(cast[l.who], `${at}: unknown speaker "${l.who}"`); ok(MOODS.includes(l.mood), `${at}: unknown mood "${l.mood}"`);
  ok(str(l.text), `${at}: empty`); ok(l.text.length <= LINE, `${at}: ${l.text.length} characters, limit ${LINE}`); clean(l.text, at);
  for (const [q, v] of Object.entries(l)) if (!['who', 'mood', 'text'].includes(q)) ok(DIRECTIONS[q] && DIRECTIONS[q].test(v), `${at}: unknown stage direction "${q}:${v}"`);
  if (l.show) ok(props.has(l.show), `${at}: nothing to show for "${l.show}"`); if (l.if) checkCond(l.if, at);
};
const done = new Set(), nodes = new Set(); let nChoices = 0;
for (const [k, S] of Object.entries(scenes)) {
  const plain = S.filter((l) => !l.choice && !l.if && !l.pick).length, picks = S.filter((l) => l.pick && !l.if).length, hasChoice = S.some((l) => l.choice);
  ok(Array.isArray(S) && plain + picks + (hasChoice ? 1 : 0) >= 4 && plain <= 10, `${k}: ${plain} lines everybody sees, want 4 to 10 (tools/story-paths.mjs checks every road)`);
  ok(!S[0] || !S[0].choice, `${k}: a scene cannot open with a choice`); ok(S.filter((l) => l.choice).length <= 2, `${k}: at most two choices in a scene`);
  S.forEach((l, i) => {
    const at = `${k}[${i}]`; if (done.has(l)) return; done.add(l);
    if (l.choice) {
      if (nodes.has(l)) return; nodes.add(l); nChoices++; const ids = l.options.map((o) => o.id);
      ok(l.options.length >= 2 && l.options.length <= 3, `${at}: ${l.choice} needs 2 or 3 options`); ok(new Set(ids).size === ids.length, `${at}: ${l.choice} has two options with one id`);
      ok(/^(say|tag|do|big|timed:\d+)$/.test(l.kind), `${at}: ${l.choice}: unknown kind "${l.kind}"`); ok(str(l.ask) && l.ask.length <= 40, `${at}: ${l.choice}: ask missing or over 40`);
      ok(!flags[l.choice], `${at}: choice id ${l.choice} is also a flag`); if (/^timed/.test(l.kind)) ok(l.options.filter((o) => o.timeout).length === 1, `${at}: a timed choice needs one timeout option`);
      for (const o of l.options) {
        const oa = `${l.choice}.${o.id}`; ok(str(o.label) && o.label.length <= 40, `${oa}: label missing or over 40 characters`); clean(String(o.label), oa); ok(!o.toast || o.toast.length <= 45, `${oa}: toast over 45 characters`);
        ok(o.lines.length >= 1 && o.lines.length <= 4, `${oa}: ${o.lines.length} lines, want 1 to 4`);
        for (const [f, m] of Object.entries(Object.assign({}, o.add, o.times, o.set))) ok(flags[f], `${oa}: unknown flag ${f}`), ok(!(f in (o.add || {})) || m > 0, `${oa}: effects never subtract`);
        for (const [f, v] of Object.entries(o.set || {})) ok((flags[f] && (flags[f].values || []).includes(v)), `${oa}: ${f} is never "${v}"`);
        for (const who of Object.keys(o.bond || {})) ok(box.MAX.BONDS && box.MAX.BONDS[who], `${oa}: no friend ${who}`); if (o.duel) ok(STO.duels && STO.duels[o.duel], `${oa}: no duel lines for ${o.duel}`);
        o.lines.forEach((ln, j) => { if (!done.has(ln)) { done.add(ln); checkLine(ln, `${oa}[${j}]`); once(ln.text, `${oa}[${j}]`); } });
      }
      return;
    }
    checkLine(l, at); once(l.text, at);
  });
}
for (const [k, c] of Object.entries(when)) { ok(scenes[k] && k.includes('~'), `when: ${k} is not a variant`); checkCond(c, 'when ' + k); }
endings.forEach((e, i) => { for (const k of e.scenes) ok(scenes[k], `ending ${e.id}: no scene ${k}`); ok((e.when === '') === (i === endings.length - 1), `ending ${e.id}: only the last ending has no condition`); checkCond(e.when, 'ending ' + e.id); ok(str(e.title) && str(e.hint), `ending ${e.id}: title and hint`); });
for (const e of stingers) { ok(scenes[e.scene], `stinger ${e.id}: no scene`); checkCond(e.when, 'stinger ' + e.id); }
for (const [b, d] of Object.entries(STO.duels || {})) for (const r of ['win', 'lose', 'skip']) { const at = `duels.${b}.${r}`; ok(str(d[r]) && d[r].length <= LINE + 20, at + ': missing'); }
const fullHeart = Object.values((box.MAX.SWOON || {}).scenes || {}).map((s) => s.lines); // FULL HEART scenes (MAX-177, src/content/hearts.js) count too
for (const id of Object.keys(cast)) ok(Object.values(scenes).concat(fullHeart).some((S) => S.some((l) => l.who === id)), `cast ${id} never speaks in a scene`);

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
console.log(`story OK: ${Object.keys(cast).length} characters, ${Object.keys(scenes).length} scenes, ${lines} lines (average ${Math.round(chars / lines)} characters), ${nChoices} choices, ${endings.length} endings, ${nb} barks`);
