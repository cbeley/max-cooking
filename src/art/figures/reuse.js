// FRIENDS WHO ALREADY HAVE A BODY (MAX-159). The story's cast list says where each friend's art comes from (src/content/story.js, `art`):
//   'chef:N'        Max, Rosa, Baron, Bandit: the chef sprites you cook with (people.js, crew.js), facing you, at ease, a bit sad when the mood is low
//   'customer:id'   Ethel, Gerald, Colette, Dennis, Sir Loin, Mayor Mittens: the customer they walk into the kitchen as
// Those become their full figures in the town. A figure drawn by hand (encora.js, minnie.js, ...) always wins, so import this file last.
// No Santa hat over a chef's hat.
import { figure } from './kit.js';

const MAX = window.MAX, A = MAX.art;
const cast = (MAX.STORY && MAX.STORY.cast) || {};
for (const who of Object.keys(cast)) {
  const m = /^(chef|customer):(\w+)$/.exec(cast[who].art || ''); if (!m || (A.figure && A.figure[who])) continue;
  if (m[1] === 'chef') { const id = +m[2]; figure(who, (c, o) => { c.scale(1.08, 1.08); MAX.drawChef(c, id, { t: o.t || 0, id, dir: 'down', walk: 0, carry: false, act: 0, dash: false, max: false, sad: !!o.angry || (o.mood != null && o.mood < 0.3) }); }); }
  else { const id = m[2]; figure(who, (c, o) => MAX.drawCustomer(c, id, o), { x: 0, y: -80, s: 0.15 }); }
}
