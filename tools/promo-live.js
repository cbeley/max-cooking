// The promo page's live part (docs/promo): the game's own Encora, cast and band, bundled by tools/promo.mjs into live.js.
// Only drawing and music come along: no simulation, no menus, no game loop. The page talks to window.PROMO_LIVE.
import { encora } from '../src/art/encora/index.js';
import { max } from '../src/art/cast/max/index.js';
import { rosa } from '../src/art/cast/rosa/index.js';
import { bandit } from '../src/art/cast/bandit/index.js';
import { baron } from '../src/art/cast/baron/index.js';
import { minnie } from '../src/art/cast/minnie/index.js';
import { brenda } from '../src/art/cast/brenda/index.js';
import { dj } from '../src/art/cast/dj/index.js';
import { scorchard } from '../src/art/cast/scorchard/index.js';
import { nonna } from '../src/art/cast/nonna/index.js';
import { glorbulon } from '../src/art/cast/glorbulon/index.js';
import { colette } from '../src/art/cast/colette/index.js';
import { ethel } from '../src/art/cast/ethel/index.js';
import { gerald } from '../src/art/cast/gerald/index.js';
import { dennis } from '../src/art/cast/dennis/index.js';
import { loin } from '../src/art/cast/loin/index.js';
import { mayor } from '../src/art/cast/mayor/index.js';
import '../src/audio/music.js';

window.PROMO_LIVE = {
  encora,
  cast: { max, rosa, bandit, baron, minnie, brenda, dj, scorchard, nonna, glorbulon, colette, ethel, gerald, dennis, loin, mayor },
  music: window.MAX.music,
};
