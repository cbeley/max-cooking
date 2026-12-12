// usage: node tools/tune.mjs [--greed 1.12 --react 0.35 --runs 4 --players 1]  prints what autoplay scores per kitchen next to its star thresholds
import { createRequire } from 'module'; import path from 'path'; import { fileURLToPath } from 'url';
const req = createRequire(import.meta.url), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); globalThis.window = globalThis;
for (const f of ['data/food', 'data/flavor', 'engine/mods', 'engine/levels', 'engine/input', 'engine/sim', 'engine/boss']) req(path.join(root, 'js', f + '.js')); req('./autoplay.cjs');
const r = process.argv.slice(2), opt = (k, d) => { const i = r.indexOf('--' + k); return i < 0 ? d : +r[i + 1]; };
const runs = opt('runs', 4), players = opt('players', 1);
for (let w = 0; w < 5; w++) for (let s = 0; s < 3; s++) {
  const o = []; for (let k = 0; k < runs; k++) { MAX.input.override = makeAutoplay({ greed: opt('greed', 1.12), react: opt('react', 0.35) }); const g = MAX.startShift({ world: w, shift: s, players, seed: 100 + k * 7 }); let n = 0; while (g.mode === 'play' && n++ < 400 * 60) MAX.step(1 / 60); o.push({ sc: g.score, ...g.stats, hp: g.boss ? g.boss.hp : null, left: g.timeLeft }); }
  const avg = (f) => Math.round((o.reduce((a, b) => a + f(b), 0) / runs) * 10) / 10;
  console.log(`${w}-${s} score ${avg((q) => q.sc)} [${o.map((q) => q.sc).join(' ')}] stars ${MAX.game.stars.join('/')} served ${avg((q) => q.served)} lost ${avg((q) => q.lost)} wrong ${avg((q) => q.wrong)} burnt ${avg((q) => q.burnt)} fires ${avg((q) => q.fires)} max ${avg((q) => q.maxModes)}${o[0].hp != null ? ' boss hp ' + avg((q) => q.hp) + ' left ' + avg((q) => q.left) : ''}`);
}
