// PAPER TOWN (MAX-153): MISSING SPICE, an optional mini-case in Max's Diner. Poke the case file to start; somebody swiped the house paprika;
// poke things for clues and find it in 40 seconds. Never needed, never in the way: ENTER still starts the next shift, the case just drops.
// Solving it earns a gold SOLVED stamp on the case file (settings.paper.spice: the best time). No effect on the sim, the stars or the story.
const MAX = window.MAX, K = MAX.ui.kit, { C, txt, rr, reduced } = K;

export const LIMIT = 40;
export const CASE = { on: false, t: 0, clues: 0, seen: new Set() };
const CULPRIT = 'jukebox';
/** What each thing in the diner says while the case is on (ids from the room's pokeables). */
const CLUES = {
  plant: 'Not in the plant. But it smells... smoky? Paprika-y? It is coming from the MUSIC.',
  pie: 'The pie case is clean. Suspiciously clean. Something hummed past at 33 rpm.',
  'cust-0': '"I saw a little red cloud float towards the loud box. I said nothing. I am a customer."',
  'cust-1': '"Achoo! Sorry. Something by the jukebox keeps making me sneeze."',
  'cust-2': '"The paprika? It was dancing. Dancing! To the oldies!"',
  'cust-3': '"I did not take it. I only take ketchup. Professionally."',
  'cust-4': '"Have you checked the thing that goes BOOP-BOOP?"',
  ticket: 'The tickets swear they were busy. They are tickets. They are always busy.',
};
const best = () => { const p = MAX.save.get('settings').paper; return (p && p.spice) || 0; };
export const solved = () => best() > 0;
export function start() { if (CASE.on) return false; Object.assign(CASE, { on: true, t: 0, clues: 0 }); CASE.seen.clear(); return true; }
export function stop() { CASE.on = false; }
/** Seconds left, and whether time ran out this frame. */
export function update(dt) { if (!CASE.on) return false; CASE.t += dt; if (CASE.t >= LIMIT) { CASE.on = false; return true; } return false; }
/**
 * Somebody poked `id` while the case is on. Returns { line, solved } or null (not part of the case).
 */
export function poke(id) {
  if (!CASE.on) return null;
  if (id === CULPRIT) {
    CASE.on = false; const s = Math.max(1, Math.round(CASE.t)), p = MAX.save.get('settings'); p.paper = Object.assign({}, p.paper); if (!p.paper.spice || s < p.paper.spice) p.paper.spice = s; MAX.save.commit();
    return { solved: true, secs: s, line: 'FOUND IT! The paprika was hiding in the jukebox, doing the twist.' };
  }
  const key = id.startsWith('ticket') ? 'ticket' : id, line = CLUES[key]; if (!line) return null;
  if (!CASE.seen.has(key)) { CASE.seen.add(key); CASE.clues++; } return { line };
}
/** The case file's own line when it is poked and no case is on. */
export const fileLine = () => (solved() ? 'CASE CLOSED in ' + best() + ' s. Again? Poke me to beat your time.' : 'An unsolved case! Poke me again to open it. Takes 40 seconds, tops.');
/** The strip at the top while a case runs. */
export function drawHud(c) {
  if (!CASE.on) return; const left = Math.max(0, Math.ceil(LIMIT - CASE.t)), hot = left <= 10 && !reduced() && Math.sin(CASE.t * 12) > 0;
  rr(c, 520, 168, 560, 66, 20, '#2b1030'); rr(c, 526, 172, 548, 56, 16, hot ? C.red : C.yellow);
  txt(c, 'MISSING SPICE', 690, 200, 30, { fill: '#fff', lw: 8, max: 300 }); txt(c, '0:' + String(left).padStart(2, '0'), 900, 200, 34, { fill: '#fff', lw: 8 });
  txt(c, 'clues ' + CASE.clues, 1010, 200, 20, { body: true, fill: '#2b1030' });
}
