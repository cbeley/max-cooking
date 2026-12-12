// Validates js/data/food.js (and js/data/flavor.js when present) against DESIGN.md. Usage: node tools/validate-data.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const data = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'js', 'data');
const box = { console }; box.window = box; vm.createContext(box);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(data, f), 'utf8'), box, { filename: f });
load('food.js');
const hasFlavor = fs.existsSync(path.join(data, 'flavor.js'));
if (hasFlavor) load('flavor.js');

const errors = [];
const ok = (cond, msg) => { if (!cond) errors.push(msg); };
const str = (v) => typeof v === 'string' && v.trim().length > 0;
const { INGREDIENTS: I = {}, RECIPES: R = {}, FLAVOR: F } = box.MAX;
const WORLDS = ['diner', 'neon', 'inferno', 'volcano', 'orbit'];
const COOKERS = ['pan', 'pot', 'grill', 'fryer', 'oven'];
const LEGAL = /^(raw|chopped|(chopped\.)?(pan|pot|grill|fryer|oven))$/;
const cooker = (part) => COOKERS.find((c) => part.split('.').slice(1).includes(c));
const ings = Object.entries(I), recs = Object.entries(R);

ok(ings.length === 24, `expected 24 ingredients, got ${ings.length}`);
for (const a of ['A', 'B']) { const n = ings.filter(([, v]) => v.artist === a).length; ok(n === 12, `artist ${a} has ${n} ingredients, expected 12`); }

const needed = new Set();
for (const [, r] of recs) for (const p of r.parts || []) {
  const [id, ...steps] = p.split('.');
  needed.add(id + '.raw');
  steps.forEach((_, i) => needed.add([id, ...steps.slice(0, i + 1)].join('.')));
}
for (const [k, v] of ings) {
  ok(v.id === k, `${k}: id mismatch`);
  ok(str(v.name) && str(v.look), `${k}: missing name/look`);
  ok(/^#[0-9a-f]{6}$/i.test(v.color), `${k}: bad color ${v.color}`);
  ok(v.states[0] === 'raw', `${k}: first state must be raw`);
  ok(new Set(v.states).size === v.states.length, `${k}: duplicate states`);
  for (const s of v.states) {
    ok(LEGAL.test(s), `${k}: illegal state ${s}`);
    ok(needed.has(`${k}.${s}`), `${k}: unused state ${s}`);
    ok(v.look.includes(s + ':'), `${k}: look does not describe ${s}`);
    if (s.startsWith('chopped.')) ok(v.states.includes('chopped'), `${k}: ${s} has no chopped path`);
  }
  ok(recs.some(([, r]) => r.parts.some((p) => p.startsWith(k + '.'))), `${k}: ingredient never used`);
}

ok(recs.length === 30, `expected 30 recipes, got ${recs.length}`);
const sets = new Map();
for (const [k, r] of recs) {
  ok(r.id === k, `${k}: id mismatch`);
  ok(WORLDS.includes(r.world), `${k}: bad world ${r.world}`);
  ok([1, 2, 3].includes(r.tier), `${k}: bad tier`);
  for (const f of ['name', 'look', 'blurb', 'fact']) ok(str(r[f]), `${k}: missing ${f}`);
  ok(r.price >= 40 && r.price <= 200, `${k}: price ${r.price}`);
  ok(r.time >= 45 && r.time <= 90, `${k}: time ${r.time}`);
  const want = r.legendary ? 5 : r.tier + 1;
  ok(r.parts.length === want, `${k}: ${r.parts.length} parts, expected ${want}`);
  ok(new Set(r.parts).size === r.parts.length, `${k}: duplicate parts`);
  for (const p of r.parts) {
    const dot = p.indexOf('.'), id = p.slice(0, dot), s = p.slice(dot + 1);
    ok(I[id] && I[id].states.includes(s), `${k}: unknown part ${p}`);
    ok(!(['beef', 'pork', 'chicken', 'shrimp', 'lobster', 'egg', 'dough', 'rice', 'potato', 'noodle'].includes(id) && !cooker(p)), `${k}: ${p} must be cooked`);
  }
  if (r.tier === 1) ok(r.parts.filter(cooker).length <= 1, `${k}: tier 1 has more than one cook step`);
  const sig = [...r.parts].sort().join('+');
  ok(!sets.has(sig), `${k}: same parts as ${sets.get(sig)}`);
  sets.set(sig, k);
}

const allCookers = new Set();
for (const w of WORLDS) {
  const rs = recs.map(([, r]) => r).filter((r) => r.world === w);
  const count = (t) => rs.filter((r) => !r.legendary && r.tier === t).length;
  ok(count(1) === 2 && count(2) === 2 && count(3) === 1, `${w}: tiers ${count(1)}/${count(2)}/${count(3)}, expected 2/2/1`);
  ok(rs.filter((r) => r.legendary).length === 1, `${w}: needs exactly one legendary`);
  const parts = rs.flatMap((r) => r.parts);
  const ids = [...new Set(parts.map((p) => p.split('.')[0]))], cs = [...new Set(parts.map(cooker).filter(Boolean))];
  cs.forEach((c) => allCookers.add(c));
  ok(ids.length <= 8, `${w}: ${ids.length} ingredients`);
  ok(cs.length <= 4, `${w}: ${cs.length} cooker types`);
  console.log(`${w.padEnd(8)} ${ids.length} ingredients [${ids.join(' ')}]  cookers [${cs.join(' ')}]`);
}
COOKERS.forEach((c) => ok(allCookers.has(c), `cooker ${c} never used`));

if (hasFlavor) {
  ok(F, 'flavor.js did not set MAX.FLAVOR');
  const list = (name, arr, min, maxLen) => {
    ok(Array.isArray(arr) && arr.length >= min, `flavor.${name}: ${arr && arr.length} lines, need ${min}`);
    const seen = new Set();
    for (const s of arr || []) {
      ok(str(s), `flavor.${name}: empty line`);
      ok(s.length <= maxLen, `flavor.${name}: ${s.length} chars > ${maxLen}: ${s}`);
      ok(!seen.has(s), `flavor.${name}: duplicate: ${s}`); seen.add(s);
    }
  };
  for (const b of ['orders', 'happy', 'max', 'angry', 'burnt']) list(b, F[b], 30, 60);
  list('tips', F.tips, 25, 110); list('newspaper', F.newspaper, 30, 70); list('ranks', F.ranks, 8, 30);
  ok(F.ranks[0] === 'Dishwasher' && F.ranks.at(-1) === 'GOD OF MAX', 'ranks must run Dishwasher to GOD OF MAX');
  for (const w of WORLDS) {
    const b = F.bosses[w];
    ok(b && str(b.name) && str(b.title) && str(b.intro) && str(b.defeat), `boss ${w}: missing field`);
    if (b) { list(`bosses.${w}.taunts`, b.taunts, 6, 60); ok(b.intro.length <= 90 && b.defeat.length <= 90, `boss ${w}: intro/defeat too long`); }
  }
}

if (errors.length) { console.error(`\nFAIL: ${errors.length} problem(s)`); errors.forEach((e) => console.error(' - ' + e)); process.exit(1); }
console.log(`\nOK: ${ings.length} ingredients, ${ings.reduce((n, [, v]) => n + v.states.length, 0)} states, ${recs.length} recipes${hasFlavor ? ', flavor valid' : ' (flavor.js not present yet)'}`);
