// THE ENCORE (MAX-071, docs/story/choices.md 5.1, docs/story/pantheon.md part 3): the reunion concert as the secret epilogue.
// Once the campaign has ended and all five Courses have been met, the next look at the map plays: 'concert-pre' -> the show (src/modes/concert,
// with 'concert-encore' in its blackout) -> 'concert-post' -> the map. Once per save; SKIP inside the show goes straight on to 'concert-post'.
// The 'reunion-*' scenes are not played yet (they want Al, who has no portrait). Nothing here is needed to finish the story.
//   MAX.concert.due()        true when the map would start it now
//   MAX.concert.open(then)   the whole thing from here, then then() under the wipe (tests, and the map)
const MAX = window.MAX, { ui, vn, story } = MAX, K = ui.kit, { OUT, SCREENS } = K, G = MAX.PANTHEON;
const LOOKS = { encora: 'stage', midnight: 'stage', umami: 'stage', hangry: 'stage', flambe: 'stage', mise: 'stage' };
let going = false;

const book = () => story.book();
const due = () => !!G && !going && !story.silent() && story.ended() && G.friends.every((w) => book().met[w]) && !book().seen['concert-post'];
/** One of the band's scenes on the VN stage, kept in the story book like any other. */
function scene(key, title, then) {
  const lines = G.scenes[key]; if (!lines) { then(); return; }
  vn.play(lines, { key, bg: 'orbit', world: 4, tone: 'night', place: 'The rings of Saturn', title, hold: true, looks: LOOKS }, () => { const b = book(); b.seen[key] = 1; MAX.save.commit(); then(); });
}
/** The wipe that opened the show stood still with the game while it ran; what comes next waits for it. */
const still = (fn) => (K.wiping() ? requestAnimationFrame(() => still(fn)) : fn());
function open(then) {
  going = true; const done = () => { going = false; then(); };
  K.go(null, null, () => { ui.show('scene'); scene('concert-pre', 'The reunion', () => K.go(null, null, () => {
    ui.show('concert');
    const run = MAX.modes.concert.start({ leave: (r) => {
      MAX.modes.running = null; MAX.input.clear(); const b = book(); b.seen['concert-encore'] = 1; if (r) b.concert = Math.max(b.concert || 0, r.score); MAX.save.commit(); MAX.emit('concert', { result: r });
      still(() => K.go(null, null, () => { ui.show('scene'); try { MAX.audio.music('results'); } catch (e) { /* audio is optional */ } scene('concert-post', 'After the show', done); }));
    } });
    MAX.modes.running = run;
  })); });
}
SCREENS.concert = (c) => { c.fillStyle = OUT; c.fillRect(0, 0, 1600, 900); }; // what is under the show's own canvas
story.on('map', () => { if (ui.age < 0.9 || K.wiping() || vn.active || !due() || (MAX.overworld && MAX.overworld.noTown)) return; /* not over NO 3D, NO TOWN (MAX-189) */ open(() => K.go('map')); });
MAX.concert = { due, open };
