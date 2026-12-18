// Plays the story's mini-games (MAX-125) in a real page with real keys, like a person who watches the screen: used by tools/e2e.mjs and tools/story-campaign.mjs.
// It reads where things are from the running game (as tools/e2e.mjs reads Encora's pupils), and only ever answers with key presses.
/** From the friend's ask on the map: LET'S GO, play to the stamp, press it away, her last word, back to the map. Returns the result. */
export async function playMini(pg, id, o = {}) {
  const until = (fn, a, ms = 20000) => pg.waitForFunction(fn, a, { timeout: ms, polling: 40 });
  await until((id) => MAX.ui.screen === 'mini' && MAX.ui.data.id === id && MAX.ui.data.say === 'ask' && !MAX.ui.kit.wiping(), id); await pg.waitForTimeout(900); if (o.snap) await o.snap(id + '-ask');
  await pg.keyboard.press('Enter'); await until(() => MAX.modes.running && MAX.modes.running.g); await pg.waitForTimeout(700); await pg.keyboard.press('Space'); // the intro, cut short
  let held = null, shot = false; const t0 = Date.now();
  for (;;) {
    if (Date.now() - t0 > 60000) throw new Error(id + ' never reached its stamp');
    const s = await pg.evaluate(() => { const g = MAX.modes.running && MAX.modes.running.g; return g && { phase: g.phase, ready: !!g.tables && g.tables.some((t) => !t.fed && Math.abs(t.x - g.ring) < 40), aim: g.aim, x: g.x }; });
    if (!s) throw new Error(id + ' closed before its stamp'); if (s.phase === 'stamp') break;
    if (s.ready) await pg.keyboard.press('Space');
    if (s.x != null) { const want = s.aim == null ? null : s.aim < s.x - 25 ? 'ArrowLeft' : s.aim > s.x + 25 ? 'ArrowRight' : null; if (want !== held) { if (held) await pg.keyboard.up(held); if (want) await pg.keyboard.down(want); held = want; } }
    if (!shot && o.snap && Date.now() - t0 > 12000) { shot = true; await o.snap(id + '-play'); }
    await pg.waitForTimeout(25);
  }
  if (held) await pg.keyboard.up(held); await pg.waitForTimeout(1600); if (o.snap) await o.snap(id + '-stamp'); const result = await pg.evaluate(() => MAX.modes.running.g.result); await pg.keyboard.press('Space');
  await until(() => !MAX.modes.running && MAX.ui.screen === 'mini' && MAX.ui.data.say !== 'ask' && !MAX.ui.kit.wiping()); await pg.waitForTimeout(900); if (o.snap) await o.snap(id + '-after');
  const say = await pg.evaluate(() => MAX.ui.data.say); if (say !== (result.won ? 'win' : 'ok')) throw new Error(id + ': last word ' + say + ' for ' + JSON.stringify(result));
  await pg.keyboard.press('Enter'); await until(() => MAX.ui.screen === 'map' && !MAX.ui.kit.wiping()); return result;
}
