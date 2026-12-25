// The way into Encora's duel ONE MORE SECOND (src/modes/one-more-second): the button on the title, and the one dare of the story.
//   MAX.duel.open()   from the title and back to it
//   SCREENS.dare      once in the campaign, on the map between 1-2 and the first boss: she asks, the player accepts or not, she has the last word.
// Saying no costs nothing and neither does losing. The words are S.dare in src/content/story.js.
const MAX = window.MAX, { ui, vn, story } = MAX, K = ui.kit, { C, OUT, SCREENS, BACK, at, backOut, button, cached, panel, para, rays, reduced, txt } = K;

/** Opens the duel under the wipe, and calls back(result) under the same wipe when it closes. result is null when the player left early. */
function launch(o, back) {
  K.go(null, null, () => {
    let result = null;
    ui.show('duel'); // the game below stands still until leave()
    try { MAX.audio.music('map'); } catch (e) { /* audio is optional */ } // slow lounge swing: her kind of tune
    const duel = MAX.modes.oneMoreSecond.start(Object.assign({ music: true, seed: 1 + Math.floor(Math.random() * 1e6), done: (r) => (result = r), leave: () => { MAX.modes.running = null; MAX.input.clear(); back(result); } }, o));
    MAX.modes.running = duel;
  });
}
const open = () => launch({}, () => ui.show('title', { from: 'oms' })); // the button she was opened with stays chosen
SCREENS.duel = (c) => { c.fillStyle = OUT; c.fillRect(0, 0, 1600, 900); }; // what is under the duel's own canvas

/** Her face in a round frame, for the button on the title. Drawn once per mood. */
const face = (c, x, y, r, on) => at(c, x, y, on && !reduced() ? Math.sin(ui.t * 9) * 0.06 : -0.04, 1, () => { const d = r * 2 + 16; c.translate(-d / 2, -d / 2); cached(c, 'omsface/' + r + on, d, d, (g) => vn.face(g, 'encora', d / 2, d / 2, r, { t: 2, mood: on ? 'smug' : 'neutral' })); });

// ---- The dare --------------------------------------------------------------------------------------------------
const due = () => !story.silent() && story.seen('0-1-post') && !story.seen('dare') && !story.seen('boss-0-in') && MAX.progress.stars(0, 2) === 0;
story.mapFirst.push((d) => d.world === 0 && d.shift === 1 && !story.seen('dare') && !story.seen('boss-0-in') && MAX.progress.stars(0, 2) === 0); // MAX-120: clearing 1-2 leads to the map, where she waits
// On FIVE STOVE STREET (MAX-126) she stands beside the way to the first boss; walking into her, or E (MAX-168: ENTER always goes to the shift), is the dare.
MAX.overworld.people.push(() => (due() ? Object.assign(MAX.overworld.inTheWay(), { id: 'dare', who: 'encora', mood: 'smug', block: true, badge: '!', say: 'Psst. A little dare, chef?', fn: () => { story.book().seen.dare = 1; MAX.save.commit(); K.go('dare', { say: 'ask' }); } }) : null));
const toMap = () => K.go('map'), later = () => ui.show('dare', { say: 'later' });
// Best of three: two good pulls put her under the table, two bad ones cost both yolks.
const accept = () => launch({ top: 1, nerve: 2, once: true }, (r) => ui.show('dare', { say: r ? (r.won ? 'win' : 'lose') : 'later' }));
const MOOD = { ask: 'smug', win: 'shocked', lose: 'love', later: 'smug' };
SCREENS.dare = (c) => {
  const s = ui.data.say || 'ask', line = MAX.STORY.dare[s], asks = s === 'ask', k = backOut((ui.age - 0.1) / 0.4), talk = ui.age > 0.3 && ui.age < 0.3 + line.length / 34 ? 0.5 + 0.5 * Math.sin(ui.t * 24) : 0;
  rays(c, '#e86aa4', '#ee85b5', 1130, 480);
  at(c, 1140, 960 + (1 - Math.min(1, k)) * 200, 0, 1.62, () => vn.person(c, 'encora', { t: ui.t, mood: MOOD[s], talk }));
  at(c, 430, 110, -0.03, Math.max(0.01, k), () => txt(c, asks ? 'A DARE FROM ABOVE!' : s === 'win' ? 'GODDESS DOWN!' : s === 'lose' ? 'SO CLOSE!' : 'ANOTHER TIME', 0, 0, 76, { fill: C.yellow, lw: 22, max: 720 }));
  at(c, 430, 350, 0, Math.max(0.01, backOut((ui.age - 0.25) / 0.35)), () => { const tail = () => { c.beginPath(); c.moveTo(330, -46); c.lineTo(452, 14); c.lineTo(330, 40); c.closePath(); }; tail(); c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = OUT; c.stroke(); panel(c, -350, -140, 700, 280, '#fff', { r: 34 }); tail(); c.fillStyle = '#fff'; c.fill(); para(c, line, 0, 0, 40, 620, { middle: true, lines: 5 }); });
  if (!asks) { button(c, 'on', 'ON WITH THE SHOW', 430, 640, 480, 110, C.pink, { first: true, delay: 0.4, fn: toMap }); return; }
  button(c, 'dare', 'BRING IT ON!', 430, 596, 480, 116, C.pink, { first: true, delay: 0.4, size: 50, sub: 'Best of three', fn: accept });
  button(c, 'later', 'NOT NOW', 430, 734, 300, 80, C.purple, { delay: 0.5, fn: later }); txt(c, 'Just for fun. You can duel her any time from the title screen.', 430, 820, 24, { max: 720 });
};
BACK.dare = toMap;
MAX.duel = { open, face, due };
