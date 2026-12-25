// MINI-GAMES in the story (MAX-125): short, punchy games between shifts, each asked for once by a friend on the map.
//   SCREENS.mini   { id, say: 'ask' | 'win' | 'ok' | 'skip' }   the friend asks; LET'S GO opens the game (src/modes/<name>), SKIP costs nothing.
//   MAX.minis.open(id, back)   opens one directly (title or tests); back(result) under the wipe when it closes. result null: skipped.
// Each is asked for once, on the map, right after the shift named in `after`, and only while the next shift is still unplayed, like the dare.
// The game itself has its own stamp; this screen only has the friend's one line before and after. Nothing here is needed to finish the story.
const MAX = window.MAX, { ui, vn, story } = MAX, K = ui.kit, { C, OUT, SCREENS, BACK, at, backOut, button, panel, para, rays, txt } = K;

export const MINIS = {
  doris: { mode: 'dorisDelivery', who: 'brenda', title: 'DORIS DELIVERY', how: 'One button. Thirty seconds. No brakes.', world: 1, shift: 0, music: 'diner', col: ['#ff8a1f', '#ffa64d'], rays: C.pink,
    say: { ask: 'BREAKER BREAKER! Doris has a breakfast run and no plate-flinger. Hop in the back, buddy!', rival: 'Rematch on wheels, buddy! I drive, you fling. Fling faster than I talk. Ha!',
      win: 'TEN-FOUR! Best flinger on the CB! Doris honked twice. She never honks twice.', ok: 'Road pancakes are still pancakes, buddy. Doris had a ball. Again sometime!', skip: 'No sweat. Doris will idle right here. Loudly. Ten-four.' } },
  mangia: { mode: 'mangia', who: 'nonna', title: 'MANGIA', how: 'Left and right. Mouth open. Get ROUND.', world: 3, shift: 2, music: 'volcano', col: ['#ff6a3d', '#ff8a5e'], rays: C.red,
    say: { ask: 'You go to bring my girl home? On an EMPTY stomach? Sit. No, stand. Open. MANGIA!', rival: 'You said it did not need salt. Fine. Then you eat it ALL, plain. Open!',
      win: 'Good. NOW you are a person. Go. Bring her home. Take a dumpling for the road.', ok: 'Half on the floor. Is fine. The floor was also looking thin.', skip: 'No time? I pack you eleven dumplings. For the road. Do not argue.' } },
};
const RIVAL = { doris: 'brenda', mangia: 'nonna' };
const MOOD = { ask: 'happy', rival: 'smug', win: 'love', ok: 'happy', skip: 'smug' };
const key = (id) => 'mini-' + id, nextOf = (m) => (m.shift === 2 ? [m.world + 1, 0] : [m.world, m.shift + 1]);
/** Its shift is cleared and the one after it is not played yet. */
const between = (m) => MAX.progress.stars(m.world, m.shift) > 0 && MAX.progress.stars(...nextOf(m)) === 0;
/** Due on the map: right after its shift, before the next one is played, never for bots, once per save. */
function due(id) { const m = MINIS[id]; return !story.silent() && !story.seen(key(id)) && story.seen(m.world + '-' + m.shift + '-post') && between(m); }
for (const id of Object.keys(MINIS)) { const m = MINIS[id]; story.mapFirst.push((d) => d.world === m.world && d.shift === m.shift && !story.silent() && !story.seen(key(id)) && MAX.progress.stars(...nextOf(m)) === 0); }
// On FIVE STOVE STREET (MAX-126) the friend stands beside the way to the next shift; walking into her, or E (MAX-168: ENTER always goes to the shift), is the ask.
const TEASE = { doris: 'Breaker breaker! Got a minute?', mangia: 'You look THIN. Come here.' };
for (const id of Object.keys(MINIS)) MAX.overworld.people.push(() => (due(id) ? Object.assign(MAX.overworld.inTheWay(), { id: 'mini-' + id, who: MINIS[id].who, mood: 'happy', block: true, badge: '!', say: TEASE[id], fn: () => { story.book().seen[key(id)] = 1; MAX.save.commit(); K.go('mini', { id, say: 'ask' }); } }) : null));

/** Opens a mini-game under the wipe, and calls back(result) under the same wipe when it closes. */
function open(id, back) {
  const m = MINIS[id]; K.go(null, null, () => {
    ui.show('minigame'); try { MAX.audio.music(m.music); } catch (e) { /* audio is optional */ }
    const run = MAX.modes[m.mode].start({ rival: (story.road().flags || {})[RIVAL[id]] === 'rival', leave: (r) => { MAX.modes.running = null; MAX.input.clear(); back(r); } });
    MAX.modes.running = run;
  });
}
SCREENS.minigame = (c) => { c.fillStyle = OUT; c.fillRect(0, 0, 1600, 900); }; // what is under the game's own canvas
const toMap = () => K.go('map');
const play = (id) => open(id, (r) => ui.show('mini', { id, say: !r ? 'skip' : r.won ? 'win' : 'ok', result: r }));
SCREENS.mini = (c) => {
  const id = ui.data.id, m = MINIS[id], s = ui.data.say || 'ask', rival = s === 'ask' && (story.road().flags || {})[RIVAL[id]] === 'rival', line = m.say[rival ? 'rival' : s], asks = s === 'ask', k = backOut((ui.age - 0.1) / 0.4), talk = ui.age > 0.3 && ui.age < 0.3 + line.length / 34 ? 0.5 + 0.5 * Math.sin(ui.t * 24) : 0;
  rays(c, m.col[0], m.col[1], 1130, 480);
  at(c, 1150, 960 + (1 - Math.min(1, k)) * 200, 0, 1.5, () => vn.person(c, m.who, { t: ui.t, mood: MOOD[rival ? 'rival' : s], talk }));
  at(c, 450, 110, -0.03, Math.max(0.01, k), () => txt(c, asks ? m.title + '!' : s === 'win' ? 'LEGENDARY!' : s === 'ok' ? 'NICE ONE!' : 'NEXT TIME!', 0, 0, 80, { fill: C.yellow, lw: 22, max: 760 }));
  at(c, 450, 340, 0, Math.max(0.01, backOut((ui.age - 0.25) / 0.35)), () => { const tail = () => { c.beginPath(); c.moveTo(330, -46); c.lineTo(452, 14); c.lineTo(330, 40); c.closePath(); }; tail(); c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = OUT; c.stroke(); panel(c, -350, -140, 700, 280, '#fff', { r: 34 }); tail(); c.fillStyle = '#fff'; c.fill(); para(c, line, 0, 0, 40, 620, { middle: true, lines: 5 }); });
  if (!asks) { if (ui.data.result) txt(c, ui.data.result.rank, 450, 540, 44, { fill: '#fff', max: 720 }); button(c, 'on', 'ON WITH THE SHOW', 450, 660, 480, 110, C.pink, { first: true, delay: 0.4, fn: toMap }); return; }
  button(c, 'go', 'LET\'S GO!', 450, 590, 480, 116, m.rays, { first: true, delay: 0.4, size: 52, sub: m.how, fn: () => play(id) });
  button(c, 'skip', 'SKIP', 450, 730, 300, 80, C.purple, { delay: 0.5, fn: () => ui.show('mini', { id, say: 'skip' }) }); txt(c, 'Just for fun. Skipping costs nothing.', 450, 818, 24, { max: 720 });
};
BACK.mini = toMap;
MAX.minis = { MINIS, open, due };
