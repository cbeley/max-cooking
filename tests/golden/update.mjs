// Re-records the golden runs. Only do this when the rules, numbers or kitchens changed ON PURPOSE, and say so in the commit.
// Never do it during the reorganisation into ES modules: there, a difference means something broke.
// usage: node tests/golden/update.mjs
import fs from 'node:fs';
import { lists, record, replay } from '../helpers/trace.mjs';

const RUNS = [
  { name: 'diner, one player', seconds: 140, shift: { world: 0, shift: 1, players: 1, seed: 101 } },
  { name: 'neon, two players, chill', seconds: 75, shift: { world: 1, shift: 1, players: 2, seed: 202, difficulty: 'chill' } },
  { name: 'inferno boss, one player', seconds: 90, shift: { world: 2, shift: 2, players: 1, seed: 303 } },
  { name: 'volcano, two players, MAX', seconds: 140, shift: { world: 3, shift: 1, players: 2, seed: 404, difficulty: 'max' } },
  { name: 'orbit boss, two players, with upgrades', seconds: 90, shift: { world: 4, shift: 2, players: 2, seed: 505, bossLosses: 1, upgrades: ['cannon', 'stickyhands', 'meteor', 'overdrive', 'robochop'] } },
  { name: 'endless, one player, with upgrades', seconds: 150, shift: { world: 0, shift: 0, players: 1, seed: 606, endless: true, upgrades: ['skyhigh', 'insurance', 'charcoal', 'backdraft', 'preheat'] } },
];
const file = new URL('./golden.json', import.meta.url), runs = RUNS.map(({ name, seconds, shift }) => { const inputs = record(shift, seconds), result = replay(shift, inputs); console.log(`${name}: score ${result.score}, ${result.stats.served} served, ${result.mode}`); return { name, shift, inputs, result }; });
fs.writeFileSync(file, JSON.stringify({ lists: lists(), runs }, null, 1) + '\n'); console.log('wrote ' + file.pathname);
