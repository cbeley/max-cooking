// Kitchens as ASCII maps on the 16x8 grid, and the builder that turns them into stations. Owner: Agent 1.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  // .  floor      #  counter   B board   P pan   O pot   G grill   F fryer   V oven   D plates   S pass   T trash   E extinguisher
  // > < ^ v belts (walkable)   1-8 crate of crates[n-1]   a b chef spawns   C any cooker this menu needs
  // x  dining nook: solid and out of reach, takes nothing; render.js seats served customers there (MAX-059)
  const TYPE = { x: 'decor', '#': 'counter', B: 'board', P: 'pan', O: 'pot', G: 'grill', F: 'fryer', V: 'oven', D: 'plates', S: 'pass', T: 'trash', E: 'extinguisher' };
  const DIR = { '>': 'right', '<': 'left', '^': 'up', v: 'down' }, OPP = { right: 'left', left: 'right', up: 'down', down: 'up' };
  const VEC = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
  const WORLDS = (MAX.WORLDS = [
    { id: 'diner', name: "Max's Diner", gimmick: null }, { id: 'neon', name: 'Neon Noodle Alley', gimmick: 'conveyor' }, { id: 'inferno', name: 'Taqueria Inferno', gimmick: 'flare' },
    { id: 'volcano', name: "Nonna's Volcano", gimmick: 'quake' }, { id: 'orbit', name: 'Orbital Bistro', gimmick: 'lowgrav' },
  ]);

  // unlock: shift second (endless: wave) at which recipes[i] joins the menu. patience / calm: x customer time / x overcook time.
  // spawn / max: seconds between customers and how many wait at once, [solo, duo]. stars: [solo, duo] thresholds.
  const L = (MAX.LEVELS = [
    [ // ---- Max's Diner -------------------------------------------------------------------------------
      { name: 'Opening Shift', duration: 120, patience: 1.45, calm: 1.25, spawn: [15, 9], max: [3, 4],
        recipes: ['smash', 'cheesefries'], unlock: [0, 22], crates: ['bun', 'beef', 'potato', 'cheese'],
        map: ['###1D#TSSST#D4##',
              '................',
              '...2GG#..B3FF...',
              '................',
              '.....a....b.....',
              '##E##########E##',
              'xxxxxxxxxxxxxxxx',
              'xxxxxxxxxxxxxxxx'] },
      { name: 'Lunch Rush', duration: 135, patience: 1.25, calm: 1.15, spawn: [14, 8], max: [3, 5],
        recipes: ['smash', 'cheesefries', 'lucy', 'hotchicken'], unlock: [0, 12, 0, 40], crates: ['bun', 'beef', 'potato', 'cheese', 'chicken', 'chili'],
        map: ['#1#D##TSSS##D#4#',
              '................',
              '..2GG#....#FF5..',
              '................',
              '..##...BB...##..',
              '.......36.......',
              '....a......b....',
              '###E########T###'] },
      { name: 'Big Rig Brenda', boss: { hp: [71, 120] }, duration: 150, patience: 1.2, calm: 1.1, spawn: [0, 0], max: [2, 3],
        recipes: ['smash', 'cheesefries', 'lucy', 'hotchicken', 'horseshoe', 'skyscraper'], crates: ['bun', 'beef', 'potato', 'cheese', 'chicken', 'chili', 'egg'],
        map: ['#1#4#TDSSSSD#41#',
              '................',
              '.GG#........#FF.',
              '.2#..........#5.',
              '................',
              '....#BB##PP#....',
              '....#36##7##....',
              '.E.a........b.T.'] },
    ],
    [ // ---- Neon Noodle Alley: belts, and every so often they reverse --------------------------------------
      { name: 'Slurp Street', duration: 120, patience: 1.2, calm: 1.1, spawn: [12.5, 7.5], max: [3, 5],
        recipes: ['onigiri', 'soba'], unlock: [0, 0], crates: ['rice', 'seaweed', 'noodle'],
        map: ['##2#D#TSSSS#D#2#',
              '................',
              '.>>>>>>>>>>>>>>.',
              '................',
              '..1#OO#..#OO#3..',
              '................',
              '.....a....b.....',
              '####E######T####'] },
      { name: 'The Dividing Wall', duration: 135, patience: 1.2, calm: 1.1, spawn: [14, 8], max: [3, 5],
        recipes: ['onigiri', 'soba', 'tempuraudon', 'tonkotsu'], unlock: [0, 0, 8, 40], crates: ['rice', 'seaweed', 'noodle', 'pork', 'egg', 'shrimp'],
        map: ['##2#D#TSSST#D#2#',
              '................',
              '...1.v.##.^.O...',
              '...3.v.BB.^.O...',
              '...5.v.##.^.O...',
              '...4.v.##.^.P...',
              '...6........F...',
              '##.#E.a..b.T#.##'] },
      { name: 'DJ Slurpquake', boss: { hp: [36, 62] }, duration: 150, patience: 1.15, spawn: [0, 0], max: [2, 3],
        recipes: ['onigiri', 'soba', 'tempuraudon', 'tonkotsu', 'dragonroll', 'dragonramen'], crates: ['rice', 'seaweed', 'noodle', 'pork', 'egg', 'shrimp', 'avocado'],
        map: ['#2#D##TSSSST#D2#',
              '................',
              '..>>>>>>>>>>>v..',
              '..^.1O#BB#O3.v..',
              '..^.5P#47#F6.v..',
              '..^..........v..',
              '..^<<<<<<<<<<<..',
              '##E#.a....b.####'] },
    ],
    [ // ---- Taqueria Inferno: cookers flare to double speed ---------------------------------------------------
      { name: 'The Horseshoe', duration: 120, patience: 1.15, spawn: [12.5, 7.5], max: [3, 5],
        recipes: ['elote', 'guac'], unlock: [0, 0], crates: ['avocado', 'tortilla', 'corn', 'cheese'],
        map: ['##4#D##SSS##D#4#',
              '................',
              '..##GG#..#FF##..',
              '..#..........#..',
              '..3..#BBB#...2..',
              '..#..##1##...#..',
              '..####....####..',
              'T....a....b....E'] },
      { name: 'Over The Bar', duration: 135, patience: 1.15, spawn: [14, 8], max: [3, 5],
        recipes: ['elote', 'guac', 'alpastor', 'quesabirria'], unlock: [0, 10, 0, 40], crates: ['avocado', 'tortilla', 'corn', 'cheese', 'pork', 'pineapple', 'beef'],
        map: ['#4#D#TSSSS#D#2##',
              '................',
              '................',
              '...GG##BB##PP...',
              '...5#3###6#4#...',
              '................',
              '....a......b....',
              '##1#FF#E#OO#7###'] },
      { name: 'Scorchard the Unspiced', boss: { hp: [98, 165] }, duration: 150, patience: 1.15, spawn: [0, 0], max: [2, 3],
        recipes: ['elote', 'guac', 'alpastor', 'quesabirria', 'tlayuda', 'molcajete'], crates: ['avocado', 'tortilla', 'corn', 'cheese', 'pork', 'pineapple', 'beef', 'chili'],
        map: ['#4#2#DSSSSSD#2#4',
              '................',
              '..GG#..BB..#PP..',
              '..58#..16..#O7..',
              '................',
              '................',
              '...#3FF##OO#....',
              'T.a..........b.E'] },
    ],
    [ // ---- Nonna's Volcano: quakes slide things off counters ---------------------------------------------------
      { name: 'Tremor Trattoria', duration: 120, patience: 1.15, spawn: [13, 7.5], max: [3, 5],
        recipes: ['cacio', 'focaccia'], unlock: [0, 0], crates: ['noodle', 'cheese', 'dough', 'tomato'],
        map: ['###2#D#SSS#D#2##',
              '................',
              '................',
              '.1OO#......#VV3.',
              '................',
              '......4BB4......',
              '.....a....b.....',
              '#E############T#'] },
      { name: 'The Fault Line', duration: 135, patience: 1.15, spawn: [14, 8], max: [3, 5],
        recipes: ['cacio', 'focaccia', 'arrabbiata', 'parm'], unlock: [0, 10, 0, 40], crates: ['noodle', 'cheese', 'dough', 'tomato', 'chili', 'chicken'],
        map: ['#2#D##TSSS##D##2',
              '................',
              '.1OOO...........',
              '....#4BB........',
              '........#5FF6...',
              '............VV3.',
              '..a....b........',
              'E####D##########'] },
      { name: 'Nonna Magma', boss: { hp: [103, 172] }, duration: 150, patience: 1.15, spawn: [0, 0], max: [2, 3],
        recipes: ['cacio', 'focaccia', 'arrabbiata', 'parm', 'margherita', 'timpano'], crates: ['noodle', 'cheese', 'dough', 'tomato', 'chili', 'chicken', 'basil'],
        map: ['#2#7#DSSSSSD#7#2',
              '................',
              '.OO#........#VV.',
              '.O1#..#BB#..#3V.',
              '......#45#......',
              '................',
              '...T#FF6##D#E...',
              '...a........b...'] },
    ],
    [ // ---- Orbital Bistro: floaty chefs, enormous throws -----------------------------------------------------------
      { name: 'Docking Bay', duration: 120, patience: 1.2, spawn: [13, 7.5], max: [3, 5],
        recipes: ['lavacake', 'pavlova'], unlock: [0, 0], crates: ['chocolate', 'icecream', 'egg', 'strawberry'],
        map: ['##2#D##SSS##D#2#',
              '................',
              '......#..#......',
              '..#1VV#..#BB4#..',
              '..#3VV#.........',
              '......#..#......',
              '.....a....b.....',
              '###E########T###'] },
      { name: 'The Airlock', duration: 135, patience: 1.25, spawn: [15, 8.5], max: [3, 5],
        recipes: ['lavacake', 'pavlova', 'croquembouche', 'volauvent'], unlock: [0, 10, 0, 40], crates: ['chocolate', 'icecream', 'egg', 'strawberry', 'dough', 'lobster', 'mushroom'],
        map: ['#2#D#SS#SS#D#2##',
              '................',
              '..1VV..B..OO6...',
              '..3#5..B..7V5...',
              '.......#........',
              '..4#...#..PP#...',
              '.......#........',
              'T..a.......b...E'] },
      { name: 'Glorbulon the Peckish', boss: { hp: [64, 103] }, duration: 160, patience: 1.2, spawn: [0, 0], max: [2, 3],
        recipes: ['lavacake', 'pavlova', 'croquembouche', 'volauvent', 'wellington', 'supernova'], crates: ['chocolate', 'icecream', 'egg', 'strawberry', 'dough', 'lobster', 'mushroom', 'beef'],
        map: ['#2#8#DSSSSSD#8#2',
              '................',
              '..VVV......OOP..',
              '..153......67P..',
              '................',
              '.....#BBB#......',
              'T....#4#4#.....E',
              '...a........b...'] },
    ],
  ]);
  const ENDLESS = (MAX.ENDLESS_LEVEL = { name: 'Endless Service', patience: 1.15, spawn: [13, 7.5], max: [3, 5],
    map: ['#T#D#SSSSSS#D#E#',
          '................',
          '..1#CC5..6CC#2..',
          '..3#CC7..8CC#4..',
          '................',
          '.....#BBBB#.....',
          '................',
          '###.a......b.###'] });
  // Score needed for 1, 2, 3 stars: STARS[world][shift] = [solo, duo]. About 20 / 55 / 100% of what the average bot (no upgrades, cook) scores; bosses: of its winning runs.
  // Scores follow balance: after changing prices, spawns, combos, fire or boss HP, measure again with tools/playtest.mjs --runs 40.
  const STARS = (MAX.STAR_TABLE = [
    [[[650, 1800, 3300], [1250, 3400, 6200]], [[1500, 4100, 7400], [2600, 7200, 13000]], [[900, 2400, 4500], [1800, 5000, 9200]]],
    [[[900, 2500, 4600], [1700, 4700, 8500]], [[700, 1900, 3400], [1700, 4600, 8400]], [[600, 1700, 3000], [1250, 3400, 6200]]],
    [[[800, 2300, 4100], [1700, 4700, 8600]], [[850, 3000, 5400], [3000, 8300, 15100]], [[1250, 3500, 6300], [2600, 7100, 12900]]],
    [[[1050, 2900, 5300], [2200, 6200, 11200]], [[1100, 3100, 5600], [3000, 8300, 15100]], [[1250, 3400, 6200], [2500, 7000, 12700]]],
    [[[800, 2100, 3900], [1450, 4000, 7300]], [[650, 2200, 4000], [2200, 6000, 10800]], [[750, 2100, 3700], [1450, 3900, 7100]]],
  ]);

  function endlessDef(w) {
    const recs = Object.keys(MAX.RECIPES).filter((id) => MAX.RECIPES[id].world === WORLDS[w].id).sort((a, b) => (MAX.RECIPES[a].tier + (MAX.RECIPES[a].legendary ? 1 : 0)) - (MAX.RECIPES[b].tier + (MAX.RECIPES[b].legendary ? 1 : 0))).filter((id) => !MAX.RECIPES[id].legendary);
    const crates = []; for (const id of recs) for (const p of MAX.RECIPES[id].parts) { const i = p.split('.')[0]; if (crates.indexOf(i) < 0) crates.push(i); }
    const map = ENDLESS.map.slice(); if (WORLDS[w].id === 'neon') { map[4] = '>>>>>>>>>>>>>>>>'; }
    return Object.assign({}, ENDLESS, { recipes: recs, unlock: [1, 1, 2, 4, 6], crates, map });
  }

  /** Build fresh stations and tunables for a kitchen. */
  MAX.buildLevel = function (w, s, endless, players) {
    const def = endless ? endlessDef(w) : L[w][s], stations = [], grid = new Array(128).fill(null), spawns = [], use = {};
    const states = new Set(); // "ing.state" for every step on the way to one of this menu's parts; nothing else can be chopped or cooked here
    for (const id of def.recipes) for (const p of MAX.RECIPES[id].parts) { const seg = p.split('.'); for (let k = 2; k <= seg.length; k++) states.add(seg.slice(0, k).join('.')); const c = seg[seg.length - 1]; if (c !== 'raw' && c !== 'chopped') use[c] = (use[c] || 0) + 1; }
    const wild = Object.keys(use).sort((a, b) => use[b] - use[a]); for (const c of wild.slice()) if (wild.length < 8) wild.push(c); let wi = 0;
    def.map.forEach((row, r) => { for (let c = 0; c < 16; c++) {
      const ch = row[c], x = 160 + c * 80 + 40, y = 260 + r * 80 + 40; if (ch === '.') continue;
      if (ch === 'a' || ch === 'b') { spawns[ch === 'a' ? 0 : 1] = { x, y: y + 10 }; continue; }
      const st = { id: stations.length, type: TYPE[ch], col: c, row: r, x, y, item: null, fire: 0, fireAge: 0, spread: 0, p: 0, stage: null, flare: 0, warn: 0 };
      if (DIR[ch]) { st.type = 'belt'; st.dir = DIR[ch]; } else if (ch === 'C') st.type = wild[wi++ % wild.length] || 'counter';
      else if (ch >= '1' && ch <= '8') { const ing = def.crates[+ch - 1]; if (ing) { st.type = 'crate'; st.ing = ing; } else st.type = 'counter'; }
      stations.push(st); grid[r * 16 + c] = st;
    } });
    for (const b of stations) if (b.type === 'belt') { // direction after a reversal: back towards whatever feeds this tile
      b.fwd = b.dir; b.rev = OPP[b.dir]; for (const n of stations) if (n.type === 'belt' && n.col + VEC[n.dir][0] === b.col && n.row + VEC[n.dir][1] === b.row) b.rev = OPP[n.dir];
    }
    const solid = (c, r) => c >= 0 && c < 16 && !!grid[r * 16 + c] && grid[r * 16 + c].type !== 'belt'; for (const st of stations) { st.joinL = solid(st.col - 1, st.row); st.joinR = solid(st.col + 1, st.row); } // the art caps the ends of counter runs
    const i = players === 2 ? 1 : 0;
    return { name: def.name, def, worldId: WORLDS[w].id, gimmick: WORLDS[w].gimmick, recipes: def.recipes, states, unlock: def.unlock || def.recipes.map(() => 0), duration: def.duration || 0, patience: def.patience || 1, calm: def.calm || 1,
      spawnSolo: def.spawn[0], spawnDuo: def.spawn[1], maxSolo: def.max[0], maxDuo: def.max[1], boss: def.boss || null, stars: endless ? [0, 0, 0] : STARS[w][s][i], stations, grid, spawns };
  };
})();
