// Validates js/data/bonds.js (the Regulars): structure, ids, recipes, perks, moods, lengths, spoiler gates.
// Usage: node tools/validate-bonds.mjs [--print <who>|all]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const box = { console }; box.window = box; vm.createContext(box);
for (const f of ['js/data/food.js', 'js/data/story.js', 'js/engine/mods.js', 'js/ui/upgrades.js', 'js/data/bonds.js']) vm.runInContext(read(f), box, { filename: f });
const { BONDS = {}, BOND_RULES: RULES = {}, RECIPES, STORY, UPGRADES, defaultMods } = box.MAX, { cast } = STORY;
const errors = [], ok = (c, m) => { if (!c) errors.push(m); }, str = (v) => typeof v === 'string' && v.trim().length > 0;
// These must exist. More friends may be added without touching this list.
const WHO = ['encora', 'rosa', 'baron', 'bandit', 'brenda', 'dj', 'scorchard', 'nonna', 'glorbulon', 'colette', 'dennis', 'ethel', 'minnie'];
const MOODS = ['neutral', 'happy', 'angry', 'sad', 'shocked', 'smug', 'tipsy', 'love'], REWARDS = ['recipeNote', 'title', 'perk', 'outfit', 'photo'], LINE = 90, DESC = 140;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Campaign points: '' = 0, '0-0' = 1 ... '4-2' = 15
const at = (p) => (p === '' ? 0 : /^[0-4]-[0-2]$/.test(p) ? +p[0] * 3 + +p[2] + 1 : NaN);
// Earliest point at which somebody may speak in a bond scene: the crew always, friends once they have joined.
const speaksFrom = { max: 0, gerald: 1 }; for (const [id, b] of Object.entries(BONDS)) speaksFrom[id] = at(b.joins);
// Things the player must not read before the campaign has shown them.
const SPOILERS = [[/knob|Great Stove/i, '0-1'], [/Cuchara|wrestl(er|ing)/i, '2-1'], [/Scorch/i, '2-2'], [/Maxine/i, '2-2'], [/Dobbs|Mum's Kitchen/, '3-1'], [/Glorbulon/i, '4-2'], [/Minnie/i, '1-2'], [/ghost|haunt|Being dead/i, '3-0']];
const seen = new Map(); for (const S of Object.values(STORY.scenes)) for (const l of S) seen.set(l.text, 'story.js');
function line(t, where, point, max = LINE) {
  if (!str(t)) return ok(false, `${where}: empty`);
  ok(t.length <= max, `${where}: ${t.length} characters, limit ${max}`); ok(/^[\x20-\x7e]*$/.test(t), `${where}: plain ASCII only`); ok(t === t.trim() && !/ {2}/.test(t), `${where}: stray spaces`);
  ok(!seen.has(t), `${where}: same text as ${seen.get(t)}`); seen.set(t, where);
  ok(!/raccoon/i.test(t), `${where}: Bandit is a fox`);
  for (const [re, p] of SPOILERS) ok(!re.test(t) || point >= at(p), `${where}: "${t.match(re)}" is a spoiler before ${p}`);
}

// rules
for (const k of ['seats', 'stay', 'like', 'favourite', 'maxPlate', 'plateCap', 'found', 'endlessWaves']) ok(Number.isInteger(RULES[k]) && RULES[k] > 0, `BOND_RULES.${k} must be a whole number above 0`);
ok(Array.isArray(RULES.need) && RULES.need.length === 5 && RULES.need.every((n, i) => n > (RULES.need[i - 1] || 0)), 'BOND_RULES.need must be 5 rising numbers');

// perks may only use mods the engine declares and reads
const engine = fs.readdirSync(path.join(root, 'js/engine')).filter((f) => f !== 'mods.js').map((f) => read('js/engine/' + f)).join('\n');
const icons = new Set([...fs.readdirSync(path.join(root, 'js/art'))].flatMap((f) => [...read('js/art/' + f).matchAll(/\bI\.(\w+) = /g)].map((m) => m[1])));
function perk(r, where) {
  ok(icons.has(r.icon), `${where}: no icon "${r.icon}"`); ok(!UPGRADES[r.id], `${where}: id is also an upgrade`); if (typeof r.apply !== 'function') return ok(false, `${where}: apply must be a function`);
  const base = defaultMods(), m = defaultMods(); r.apply(m); const hit = Object.keys(m).filter((k) => !same(m[k], base[k]));
  ok(hit.length, `${where}: changes nothing`);
  for (const k of hit) {
    ok(k in base, `${where}: unknown mod "${k}"`); ok(new RegExp('\\b' + k + '\\b').test(engine), `${where}: the engine never reads "${k}"`);
    const pairs = typeof base[k] === 'object' && base[k] ? Object.keys(m[k]).map((j) => [m[k][j], base[k][j]]) : [[m[k], base[k]]];
    for (const [v, b] of pairs) { ok(typeof v === typeof b && (typeof v !== 'number' || Number.isFinite(v)), `${where}: bad value for "${k}"`); if (b === 1) ok(v >= 0.6 && v <= 1.4, `${where}: "${k}" x${v} is too strong for a perk`); }
  }
}

const ids = new Set(); let scenes = 0, lines = 0, chats = 0;
for (const w of WHO) ok(BONDS[w], `missing friend "${w}"`);
for (const [who, b] of Object.entries(BONDS)) {
  ok(cast[who], `${who}: not in the cast`); if (b.with !== undefined) ok(cast[b.with], `${who}: unknown partner "${b.with}"`);
  const join = at(b.joins); ok(join >= 0, `${who}: bad joins "${b.joins}"`); if (b.away) ok(at(b.away.from) < at(b.away.until), `${who}: bad away`);
  // dishes: the favourite must be cookable in Endless, so never a legendary one
  ok(RECIPES[b.favourite] && !RECIPES[b.favourite].legendary, `${who}: bad favourite "${b.favourite}"`);
  ok(Array.isArray(b.likes) && b.likes.length >= 3 && b.likes.length <= 4 && new Set(b.likes).size === b.likes.length && !b.likes.includes(b.favourite), `${who}: likes must be 3 or 4 different dishes, without the favourite`);
  for (const id of b.likes || []) ok(RECIPES[id] && !RECIPES[id].legendary, `${who}: bad like "${id}"`);
  line(b.hint, `${who}.hint`, join); line(b.found, `${who}.found`, join); if (RECIPES[b.favourite]) ok(!String(b.hint).toLowerCase().includes(RECIPES[b.favourite].name.toLowerCase()), `${who}.hint gives the dish away`);
  ok(Array.isArray(b.chat) && b.chat.length >= 10, `${who}: needs 10 or more chat lines`); (b.chat || []).forEach((t, i) => { line(t, `${who}.chat[${i}]`, join); chats++; });
  ok(Array.isArray(b.hearts) && b.hearts.length === 5, `${who}: needs 5 hearts`); let last = join;
  (b.hearts || []).forEach((h, i) => {
    const here = `${who} heart ${i + 1}`, gate = at(h.after); scenes++;
    ok(h.need === RULES.need[i], `${here}: need ${h.need}, rules say ${RULES.need[i]}`); ok(gate >= last, `${here}: gate "${h.after}" is bad, or earlier than joining or the heart before it`); last = gate;
    ok(Array.isArray(h.scene) && h.scene.length >= 4 && h.scene.length <= 8, `${here}: ${h.scene.length} lines, want 4 to 8`); ok(h.scene.some((l) => l.who === who || l.who === b.with), `${here}: ${who} never speaks`);
    h.scene.forEach((l, j) => {
      const spot = `${here}[${j}]`; lines++; line(l.text, spot, gate); ok(cast[l.who], `${spot}: unknown speaker "${l.who}"`); ok(MOODS.includes(l.mood), `${spot}: unknown mood "${l.mood}"`);
      ok((speaksFrom[l.who] ?? 99) <= gate, `${spot}: ${l.who} has not joined by "${h.after}"`); if (l.mood === 'tipsy') ok(l.who === 'encora' && gate < at('4-0'), `${spot}: only Encora is tipsy, and only before 4-0`);
    });
    const r = h.reward || {}; ok(r.type === REWARDS[i], `${here}: reward ${r.type}, want ${REWARDS[i]}`); ok(str(r.id) && !ids.has(r.id), `${here}: reward id "${r.id}" missing or used twice`); ids.add(r.id);
    ok(str(r.name) && r.name.length <= 32, `${here}: reward name missing or over 32 characters`); line(r.desc, `${here} reward`, gate, r.type === 'perk' ? LINE : DESC);
    if (r.type === 'recipeNote') ok(r.recipe === b.favourite, `${here}: the note must be about the favourite`); if (r.type === 'perk') perk(r, here + ' perk'); if (r.type === 'outfit') ok(/^[a-z]+$/.test(r.look), `${here}: bad look`);
  });
}

const p = process.argv.indexOf('--print'), name = (w) => cast[w]?.name || w;
if (p > 0) for (const [w, b] of Object.entries(BONDS)) if (['all', w].includes(process.argv[p + 1])) {
  console.log(`\n==== ${name(w)} ==== favourite ${b.favourite}, likes ${b.likes.join(', ')}\n  "${b.hint}"\n  "${b.found}"`);
  b.hearts.forEach((h, i) => { console.log(`\n[heart ${i + 1}, ${h.need} points${h.after ? ', after ' + h.after : ''}]`); for (const l of h.scene) console.log(`  ${name(l.who)} (${l.mood}): ${l.text}`); console.log(`  -> ${h.reward.type}: ${h.reward.name}. ${h.reward.desc}`); });
  console.log('\n[chat]'); for (const t of b.chat) console.log('  ' + t);
}
if (errors.length) { console.error(errors.join('\n')); console.error(`${errors.length} bond problems`); process.exit(1); }
console.log(`bonds OK: ${Object.keys(BONDS).length} friends, ${scenes} scenes, ${lines} lines, ${ids.size} rewards, ${chats} chat lines`);
