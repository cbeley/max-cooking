// ONE MORE SECOND as the climax of the story (MAX-132): the short SHOWDOWN (src/modes/showdown) that finishes each boss fight, and the rematch
// a rival pick asks for (docs/story/choices.md 4.3). Encora's own duel stays where it was: the title button and her one dare (src/ui/dare.js).
//   MAX.showdown.finisher(world, then)       the first time a boss is beaten, before its last word. then(result) under the wipe; result null: skipped.
//   MAX.showdown.rematch(who, stage, then)   after a scene whose pick said `duel: who`: the rematch, then the rival's one line (S.duels), then then().
//   MAX.showdown.open(world, o, back)        opens one directly (tests, ?mode=showdown has no story around it).
// Nothing here is needed to finish the story: SKIP (Esc, B) leaves at once, and STORY and CHILL cannot lose it.
const MAX = window.MAX, { ui, vn, story } = MAX, K = ui.kit, { OUT, SCREENS } = K;
const BOSS = ['brenda', 'dj', 'scorchard', 'nonna', 'glorbulon'];

/** The wipe that opened the showdown stood still with the game while it ran; what comes next waits until it has finished, or its own wipe would be refused. */
const still = (fn) => (K.wiping() ? requestAnimationFrame(() => still(fn)) : fn());
/** Opens the showdown under the wipe, and calls back(result) when it closes. The game below stands still. */
function open(world, o, back) {
  K.go(null, null, () => {
    ui.show('showdown'); try { MAX.audio.music('boss'); } catch (e) { /* audio is optional */ }
    const run = MAX.modes.showdown.start(Object.assign({ world }, o, { leave: (r) => { MAX.modes.running = null; MAX.input.clear(); still(() => back(r || null)); } }));
    MAX.modes.running = run;
  });
}
SCREENS.showdown = (c) => { c.fillStyle = OUT; c.fillRect(0, 0, 1600, 900); }; // what is under the showdown's own canvas

/** The finishing move, then on with the story. */
function finisher(world, then) { open(world, {}, (r) => { MAX.emit('showdown', { world, rival: false, result: r }); try { MAX.audio.music('results'); } catch (e) { /* audio is optional */ } then(r); }); }

/** 'who mood: text' -> a script line. */
const line = (s) => { const m = /^(\w+) (\w+): ([\s\S]+)$/.exec(s || ''); return m && { who: m[1], mood: m[2], text: m[3] }; };
/** The rematch: win, lose or skip is kept in the story book (`duels.<who>`), and the rival has one line about it. */
function rematch(who, stage, then) {
  const w = BOSS.indexOf(who); if (w < 0) { then(); return; }
  open(w, { rival: true }, (r) => {
    const how = !r ? 'skip' : r.won ? 'win' : 'lose', b = story.book(); b.duels[who] = how; MAX.save.commit(); MAX.emit('showdown', { world: w, rival: true, result: r });
    const said = line(((MAX.STORY.duels || {})[who] || {})[how]); if (!said) { K.go(null, null, then); return; }
    K.go(null, null, () => { ui.show('scene'); vn.play([said], Object.assign({}, stage, { key: 'duel-' + who, goal: null, hold: true }), () => then()); }); // the line has its own key, so the scene before it is not counted twice
  });
}
MAX.showdown = { open, finisher, rematch, BOSS };
