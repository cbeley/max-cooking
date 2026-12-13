// Validates js/data/pantheon.js (The Five Courses): cast, bonds, scenes, gates, perks, barks, song.
// Usage: node tools/validate-pantheon.mjs [--print <id or scene>|song|all]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const box = { console }; box.window = box; vm.createContext(box);
const files = ['js/data/food.js', 'js/data/story.js', 'js/engine/mods.js', 'js/ui/upgrades.js', 'js/data/pantheon.js'];
if (fs.existsSync(path.join(root, 'js/data/bonds.js'))) files.push('js/data/bonds.js');
for (const f of files) vm.runInContext(read(f), box, { filename: f });
const { PANTHEON: G, STORY, RECIPES, UPGRADES, BONDS = {}, BOND_RULES, defaultMods } = box.MAX;
const errors = [], ok = (c, m) => { if (!c) errors.push(m); }, str = (v) => typeof v === 'string' && v.trim().length > 0, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const IDS = ['midnight', 'umami', 'al', 'hangry', 'flambe', 'mise'], LINE = 90, BARK = 45, DESC = 140;
const MOODS = ['neutral', 'happy', 'angry', 'sad', 'shocked', 'smug', 'tipsy', 'love'], REWARDS = ['recipeNote', 'title', 'perk', 'outfit', 'photo'];
const people = { ...STORY.cast, ...G.cast };

// Campaign points: '0-0' = 1 ... '4-2' = 15. Earliest point at which somebody may speak: the crew always, others once the campaign has them.
const at = (p) => (/^[0-4]-[0-2]$/.test(p) ? +p[0] * 3 + +p[2] + 1 : NaN);
const from = { max: 0, rosa: 0, baron: 0, bandit: 0, encora: 0, ethel: 1, gerald: 10, dennis: 4, colette: 5, brenda: 3, dj: 6, scorchard: 9, nonna: 12, glorbulon: 15, minnie: 15 };
for (const id of IDS) from[id] = at(G.bonds[id]?.joins);
const SPOILERS = [[/knob|Great Stove/i, '0-1'], [/Cuchara|wrestl(er|ing)/i, '2-1'], [/Scorch/i, '2-2'], [/Maxine/i, '2-2'], [/Dobbs|Mum's Kitchen/, '3-1'], [/Glorbulon/i, '4-2'], [/Minnie/i, '1-2'],
  [/gave her two|and seconds|two seconds|never you/i, '4-2']]; // what Encora did, and what the poster says, belong to the ending
const seen = new Map(); for (const S of Object.values(STORY.scenes)) for (const l of S) seen.set(l.text, 'story.js');
for (const E of Object.values(STORY.barks)) for (const L of Object.values(E)) for (const t of L) seen.set(t, 'story.js');
for (const b of Object.values(BONDS)) { for (const t of b.chat) seen.set(t, 'bonds.js'); for (const h of b.hearts) for (const l of h.scene) seen.set(l.text, 'bonds.js'); }
function line(t, where, point, max = LINE) {
  if (!str(t)) return ok(false, `${where}: empty`);
  ok(t.length <= max, `${where}: ${t.length} characters, limit ${max}`); ok(/^[\x20-\x7e]*$/.test(t), `${where}: plain ASCII only`); ok(t === t.trim() && !/ {2}/.test(t), `${where}: stray spaces`);
  ok(!seen.has(t), `${where}: same text as ${seen.get(t)}`); seen.set(t, where); ok(!/raccoon/i.test(t), `${where}: Bandit is a fox`);
  for (const [re, p] of SPOILERS) ok(!re.test(t) || point >= at(p), `${where}: "${t.match(re)}" is a spoiler before ${p}`);
}
let lines = 0;
function scene(S, where, gate) {
  ok(Array.isArray(S) && S.length >= 4 && S.length <= 8, `${where}: ${S.length} lines, want 4 to 8`);
  S.forEach((l, i) => {
    const spot = `${where}[${i}]`; lines++; line(l.text, spot, gate); ok(people[l.who], `${spot}: unknown speaker "${l.who}"`); ok(MOODS.includes(l.mood), `${spot}: unknown mood "${l.mood}"`);
    ok((from[l.who] ?? 99) <= gate, `${spot}: ${l.who} is not around yet`);
    if (l.who === 'encora') ok(gate < at('4-0') || gate >= at('4-1'), `${spot}: Encora is away then`);
    if (l.who === 'encora' && l.mood === 'tipsy') ok(gate < at('4-0') && G.play.find((p) => p.key === where)?.until === '4-0', `${spot}: tipsy Encora needs until '4-0'`);
  });
}

// cast
ok(same(G.order, IDS) && same(Object.keys(G.cast).sort(), [...IDS].sort()), 'order and cast must be the six of them');
for (const [id, c] of Object.entries(G.cast)) {
  ok(!STORY.cast[id], `cast ${id}: already in story.js`); for (const k of ['name', 'title', 'course', 'color', 'voice', 'art']) ok(str(c[k]), `cast ${id}: missing ${k}`);
  ok(/^#[0-9a-f]{6}$/i.test(c.color) && Object.entries(people).every(([o, d]) => o === id || d.color !== c.color), `cast ${id}: bad or shared color`);
}

// bonds. Perks may only use mods the engine declares and reads
const engine = fs.readdirSync(path.join(root, 'js/engine')).filter((f) => f !== 'mods.js').map((f) => read('js/engine/' + f)).join('\n');
const icons = new Set(fs.readdirSync(path.join(root, 'js/art')).flatMap((f) => [...read('js/art/' + f).matchAll(/\bI\.(\w+) = /g)].map((m) => m[1])));
function perk(r, where) {
  ok(icons.has(r.icon), `${where}: no icon "${r.icon}"`); ok(!UPGRADES[r.id], `${where}: id is also an upgrade`); if (typeof r.apply !== 'function') return ok(false, `${where}: apply must be a function`);
  const base = defaultMods(), m = defaultMods(); r.apply(m); const hit = Object.keys(m).filter((k) => !same(m[k], base[k])); ok(hit.length, `${where}: changes nothing`);
  for (const k of hit) {
    ok(k in base, `${where}: unknown mod "${k}"`); ok(new RegExp('\\b' + k + '\\b').test(engine), `${where}: the engine never reads "${k}"`);
    ok(typeof m[k] === typeof base[k] && Number.isFinite(m[k]), `${where}: bad value for "${k}"`); if (base[k] === 1) ok(m[k] >= 0.6 && m[k] <= 1.4, `${where}: "${k}" x${m[k]} is too strong`);
  }
}
const ids = new Set(Object.values(BONDS).flatMap((b) => b.hearts.map((h) => h.reward.id))), favs = new Set(Object.values(BONDS).map((b) => b.favourite)), mine = new Set(); let chats = 0;
for (const id of IDS) {
  const b = G.bonds[id]; if (!b) { ok(false, `${id}: no bonds`); continue; } const join = at(b.joins);
  ok(join > 0, `${id}: bad joins`); for (const n of b.needs || []) ok(IDS.includes(n) && n !== id && from[n] <= join, `${id}: bad needs "${n}"`);
  ok(RECIPES[b.favourite] && !RECIPES[b.favourite].legendary && !favs.has(b.favourite) && !mine.has(b.favourite), `${id}: favourite "${b.favourite}" is missing, legendary, or somebody else's`); mine.add(b.favourite);
  ok(b.likes.length >= 3 && b.likes.length <= 4 && new Set([b.favourite, ...b.likes]).size === b.likes.length + 1, `${id}: likes must be 3 or 4 other dishes`); for (const d of b.likes) ok(RECIPES[d] && !RECIPES[d].legendary, `${id}: bad like "${d}"`);
  line(b.hint, `${id}.hint`, join); line(b.found, `${id}.found`, join); ok(!b.hint.toLowerCase().includes(RECIPES[b.favourite]?.name.toLowerCase()), `${id}.hint gives the dish away`);
  for (const k of ['name', 'rule', 'misfire']) ok(str(b.power?.[k]), `${id}: power.${k} missing`);
  ok(b.chat.length >= 10, `${id}: needs 10 or more chat lines`); b.chat.forEach((t, i) => { line(t, `${id}.chat[${i}]`, join); chats++; });
  ok(b.hearts.length === 5, `${id}: needs 5 hearts`); let last = join, need = 0;
  b.hearts.forEach((h, i) => {
    const here = `${id} heart ${i + 1}`, gate = at(h.after), r = h.reward || {}; ok(BOND_RULES ? h.need === BOND_RULES.need[i] : h.need > need, `${here}: bad need ${h.need}`); need = h.need;
    ok(gate >= last, `${here}: gate "${h.after}" is bad, or earlier than the one before`); last = gate; scene(h.scene, here, gate); ok(h.scene.some((l) => l.who === id), `${here}: she never speaks`);
    ok(r.type === REWARDS[i], `${here}: reward ${r.type}, want ${REWARDS[i]}`); ok(str(r.id) && !ids.has(r.id), `${here}: reward id missing or used twice`); ids.add(r.id);
    ok(str(r.name) && r.name.length <= 32, `${here}: reward name missing or over 32 characters`); line(r.desc, `${here} reward`, gate, r.type === 'perk' ? LINE : DESC);
    if (r.type === 'recipeNote') ok(r.recipe === b.favourite, `${here}: the note must be about the favourite`); if (r.type === 'perk') perk(r, here); if (r.type === 'outfit') ok(/^[a-z]+$/.test(r.look), `${here}: bad look`);
  });
}

// scenes: every one is playable, and nobody speaks before she has been met
ok(same(G.play.map((p) => p.key), Object.keys(G.scenes)), 'play must list every scene once');
for (const id of IDS) ok(G.scenes['meet-' + id], `missing scene meet-${id}`);
for (const k of ['reunion-doors', 'reunion-encora', 'reunion-poster', 'concert-pre', 'concert-encore', 'concert-post']) ok(G.scenes[k], `missing scene ${k}`);
for (const p of G.play) {
  const gate = at(p.after); ok(gate > 0, `${p.key}: bad after`); if (p.until) ok(at(p.until) > gate, `${p.key}: bad until`); scene(G.scenes[p.key], p.key, gate);
  for (const n of p.needs) ok(from[n] <= gate, `${p.key}: ${n} cannot have been met by ${p.after}`);
  for (const l of G.scenes[p.key]) if (G.cast[l.who]) ok(p.needs.includes(l.who), `${p.key}: ${l.who} speaks but is not in needs`);
}

// barks and song
const events = new Set(['max', 'trick', 'hurry', 'win', 'lose']); for (const f of fs.readdirSync(path.join(root, 'js/engine'))) for (const m of read('js/engine/' + f).matchAll(/emit\('(\w+)'/g)) events.add(m[1]);
let nb = 0; for (const id of IDS) { const E = G.barks[id] || {}; ok(E.lose && E.max, `barks ${id}: needs at least max and lose`); for (const [ev, L] of Object.entries(E)) { ok(events.has(ev), `barks ${id}.${ev}: no such event`); L.forEach((t, i) => { nb++; line(t, `barks ${id}.${ev}[${i}]`, from[id], BARK); }); } }
ok(str(G.song?.title) && G.song.sections.length > 5, 'song missing'); const part = new Set();
for (const s of G.song.sections) { ok(str(s.id) && !part.has(s.id), `song: section "${s.id}" used twice`); part.add(s.id); ok(str(s.note) && s.lines.length, `song ${s.id}: empty`); for (const l of s.lines) { ok(['all', 'crowd'].includes(l.who) || people[l.who], `song ${s.id}: unknown singer "${l.who}"`); ok(str(l.text) && l.text.length <= LINE && /^[\x20-\x7e]+$/.test(l.text), `song ${s.id}: bad line "${l.text}"`); } }

const i = process.argv.indexOf('--print'), q = process.argv[i + 1], name = (w) => people[w]?.name || w.toUpperCase(), show = (S) => { for (const l of S) console.log(`  ${name(l.who)}${l.mood ? ` (${l.mood})` : ''}: ${l.text}`); };
if (i > 0) {
  for (const [k, S] of Object.entries(G.scenes)) if (['all', k, k.replace('meet-', '')].includes(q)) { console.log(`\n[${k}]`); show(S); }
  for (const id of IDS) if (['all', id].includes(q)) { const b = G.bonds[id]; console.log(`\n==== ${name(id)} ==== favourite ${b.favourite}\n  "${b.hint}"\n  "${b.found}"`); b.hearts.forEach((h, n) => { console.log(`\n[heart ${n + 1}, after ${h.after}]`); show(h.scene); console.log(`  -> ${h.reward.type}: ${h.reward.name}. ${h.reward.desc}`); }); console.log('\n[chat]\n  ' + b.chat.join('\n  ') + '\n[barks]'); for (const [e, L] of Object.entries(G.barks[id])) console.log(`  ${e}: ${L.join(' / ')}`); }
  if (['all', 'song'].includes(q)) for (const s of G.song.sections) { console.log(`\n[${s.id}] ${s.note}`); show(s.lines); }
}
if (errors.length) { console.error(errors.join('\n')); console.error(`${errors.length} pantheon problems`); process.exit(1); }
console.log(`pantheon OK: ${IDS.length} characters, ${Object.keys(G.scenes).length} scenes and ${IDS.length * 5} hearts, ${lines} lines, ${chats} chat lines, ${nb} barks`);
