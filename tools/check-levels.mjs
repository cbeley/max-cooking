// Validates every kitchen: map shape, legal recipes, recipe coverage, and that solo and 2P spawns can reach all they need.
// usage: node tools/check-levels.mjs
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
const req = createRequire(import.meta.url), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.window = globalThis;
for (const f of ['data/food', 'engine/mods', 'engine/levels']) req(path.join(root, 'js', f + '.js'));
let bad = 0; const fail = (n, m) => { bad++; console.log('FAIL', n, m); };
function check(name, w, s, endless) {
  const def = endless ? null : MAX.LEVELS[w][s]; if (def) def.map.forEach((r, i) => { if (r.length !== 16) fail(name, `row ${i} has ${r.length} cols`); }); if (def && def.map.length !== 8) fail(name, 'needs 8 rows');
  const lv = MAX.buildLevel(w, s, endless, 1), solid = (c, r) => c < 0 || r < 0 || c > 15 || r > 7 || (lv.grid[r * 16 + c] && lv.grid[r * 16 + c].type !== 'belt');
  if (lv.spawns.length !== 2 || !lv.spawns[0] || !lv.spawns[1]) return fail(name, 'missing spawn');
  for (const [pi, sp] of lv.spawns.entries()) {
    const seen = new Set(), q = [[Math.floor((sp.x - 160) / 80), Math.floor((sp.y - 260) / 80)]], touch = new Set(); seen.add(q[0].join());
    while (q.length) { const [c, r] = q.pop(); for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = c + dc, b = r + dr; if (solid(a, b)) { if (a >= 0 && b >= 0 && a < 16 && b < 8) touch.add(lv.grid[b * 16 + a]); } else if (!seen.has(a + ',' + b)) { seen.add(a + ',' + b); q.push([a, b]); } } }
    const types = new Set([...touch].map((s) => s.type)), ings = new Set([...touch].filter((s) => s.type === 'crate').map((s) => s.ing));
    for (const t of ['plates', 'pass', 'trash', 'extinguisher', 'counter']) if (!types.has(t)) fail(name, `P${pi + 1} cannot reach ${t}`);
    for (const id of lv.recipes) { const rec = MAX.RECIPES[id]; if (!rec) { fail(name, 'unknown recipe ' + id); continue; } for (const p of rec.parts) { const [ing, ...steps] = p.split('.'); if (!ings.has(ing)) fail(name, `P${pi + 1}: ${id} needs ${ing}`); if (!MAX.INGREDIENTS[ing].states.includes(steps.join('.'))) fail(name, 'illegal state ' + p); for (const k of steps) { const t = k === 'chopped' ? 'board' : k; if (k !== 'raw' && !types.has(t)) fail(name, `P${pi + 1}: ${id} needs ${t}`); } } }
    const idle = [...lv.stations].filter((s) => s.type !== 'belt' && s.type !== 'counter' && !touch.has(s)); if (idle.length && pi === 0) fail(name, 'unreachable: ' + idle.map((s) => s.type + (s.ing ? ':' + s.ing : '') + '@' + s.col + ',' + s.row));
  }
  const need = new Set(lv.recipes.flatMap((id) => MAX.RECIPES[id].parts.map((p) => p.split('.')[0]))); for (const s of lv.stations) if (s.type === 'crate' && !need.has(s.ing)) fail(name, 'useless crate ' + s.ing);
  const wId = lv.worldId; for (const id of lv.recipes) if (MAX.RECIPES[id] && (MAX.RECIPES[id].world !== wId || (MAX.RECIPES[id].legendary && !lv.boss))) fail(name, id + ' does not belong here');
}
for (let w = 0; w < 5; w++) { for (let s = 0; s < 3; s++) check(`${w}-${s} ${MAX.LEVELS[w][s].name}`, w, s, false); check(`${w} endless`, w, 0, true); }
console.log(bad ? bad + ' problem(s)' : 'all 15 kitchens and 5 endless variants OK'); process.exit(bad ? 1 : 0);
