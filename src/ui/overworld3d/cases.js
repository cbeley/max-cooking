// PAPER TOWN (MAX-153, MAX-155): MISSING SPICE, an optional mini-case in every dining room (the cases: casebook.js). Poke the room's case
// file twice to open it; something went missing; poke things for clues and catch the culprit before time runs out (20 to 45 s).
// Never needed, never in the way: ENTER still starts the next shift and the case just drops. A solved case stamps its file SOLVED and keeps
// the best time (settings.paper.cases[w]; the diner's also in settings.paper.spice, as before). No effect on the sim, the stars or the story.
import { CASES, fresh, open, tick, pokeCase } from './casebook.js';

const MAX = window.MAX, K = MAX.ui.kit, { C, txt, rr, reduced } = K;

export { CASES };
export const CASE = fresh();
const paper = () => MAX.save.get('settings').paper || {};
/** Best time of room w's case in seconds, 0 while unsolved. */
export const best = (w) => { const p = paper(); return (p.cases && p.cases[w]) || (w === 0 && p.spice) || 0; };
export const solved = (w) => best(w) > 0;
/** How many of the five are closed. */
export const closed = () => CASES.filter((q, w) => solved(w)).length;
export const start = (w) => open(CASE, w);
export function stop() { CASE.on = false; }
/** Time passes; true when the case went cold this frame. */
export const update = (dt) => tick(CASE, dt);
/** Somebody poked `id` while the case is on. Returns { line, solved, secs, first, all } or null (not part of the case). */
export function poke(id) {
  const w = CASE.w, r = pokeCase(CASE, id); if (!r || !r.solved) return r;
  const st = MAX.save.get('settings'), p = (st.paper = Object.assign({}, st.paper)); p.cases = Object.assign({}, p.cases);
  r.first = !best(w); if (!p.cases[w] || r.secs < p.cases[w]) p.cases[w] = r.secs; if (w === 0 && (!p.spice || r.secs < p.spice)) p.spice = r.secs;
  MAX.save.commit(); r.all = r.first && closed() === CASES.length; return r;
}
/** The case file's own line when it is poked and no case is on. */
export const fileLine = (w) => (solved(w) ? 'CASE CLOSED in ' + best(w) + ' s. Casebook: ' + closed() + '/5. Poke me again to beat your time.' : 'An unsolved case: the missing ' + CASES[w].what.toLowerCase() + '! Poke me again to open it. ' + CASES[w].limit + ' seconds, tops.');
/** The strip at the top while a case runs. */
export function drawHud(c) {
  if (!CASE.on) return; const cs = CASES[CASE.w], left = Math.max(0, Math.ceil(cs.limit - CASE.t)), hot = left <= 10 && !reduced() && Math.sin(CASE.t * 12) > 0;
  rr(c, 500, 168, 600, 66, 20, '#2b1030'); rr(c, 506, 172, 588, 56, 16, hot ? C.red : C.yellow);
  txt(c, 'MISSING ' + cs.what, 700, 200, 30, { fill: '#fff', lw: 8, max: 360 }); txt(c, '0:' + String(left).padStart(2, '0'), 948, 200, 34, { fill: '#fff', lw: 8 });
  txt(c, 'clues ' + CASE.clues, 1048, 200, 20, { body: true, fill: '#2b1030' });
}
