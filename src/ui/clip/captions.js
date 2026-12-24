// The meme line on a clip's share card (MAX-036). Original lines in well-worn internet formats; no real people, brands or images.
// caption(s) picks from what happened, and the same shift always gets the same line (no Math.random: the game's dice stay untouched).
//   s: { score, stars, boss, won, stats: { served, dish_max, burnt, bestCombo, lost, tricks }, chef, players, taco }

const LINES = {
  fire: ['Everything is under control. Mostly.', 'The smoke alarm is just applause', 'Chef? More like controlled burn', 'POV: you said "one more second" again'],
  max: ['Nobody: / Me, waiting for MAX!!!:', 'They said pull it at GOOD. I did not pull it at GOOD.', 'Patience is a flavour', 'Tell me you cook greedy without telling me you cook greedy'],
  streak: ['Combo so long it needs a passport', 'Streak? I live here now', 'Main character energy, x5'],
  boss: ['Fed the boss. Boss is now my fan.', 'Giant customer, giant tip energy', 'Big appetite. Bigger chef.'],
  bossLost: ['The boss is still hungry. So am I. For revenge.', 'Round one goes to the tummy'],
  lost: ['Customer service, but make it chaos', 'Some customers simply had to go', 'Rate my kitchen. Wrong answers only.'],
  taco: ['TACO TIME waits for no one', 'The golden taco chose me'],
  duo: ['Two chefs, one brain cell, zero regrets', 'Co-op? More like co-OOPS'],
  good: ['Chef\'s kiss, but louder', 'Me: one more shift. Also me, at 3 a.m.:', 'Main course. Main character.', 'This kitchen runs on vibes and MAX'],
  rough: ['It\'s fine. The kitchen is fine.', 'Learning experience: medium-rare', 'Next shift is the one. Trust.'],
};
const hash = (n) => { let h = Math.imul((n | 0) ^ 0x5bd1e995, 0x9e3779b1); h ^= h >>> 15; return h >>> 0; };
export function caption(s) {
  const st = (s && s.stats) || {}, n = (k) => +st[k] || 0;
  const pool = s.boss ? (s.won ? LINES.boss : LINES.bossLost)
    : n('burnt') >= 3 ? LINES.fire
      : n('dish_max') >= 3 ? LINES.max
        : n('bestCombo') >= 8 ? LINES.streak
          : s.taco ? LINES.taco
            : n('lost') >= 3 ? LINES.lost
              : s.players === 2 ? LINES.duo
                : s.won || n('served') >= 3 ? LINES.good : LINES.rough;
  return pool[hash((s.score || 0) + n('served') * 131 + n('burnt') * 17) % pool.length];
}
export const ALL_CAPTIONS = Object.values(LINES).flat();
