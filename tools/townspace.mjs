// PAPER TOWN, how roomy does it feel (MAX-167)? Plays the built game in WebKit (the only engine here with WebGL) and, from fixed spots on
// Five Stove Street and in two dining rooms, measures:
//   hud    share of the screen covered by the 2D layer over the 3D picture (HUD, goal strip, prompt, arrow, cursor): the 3D picture is
//          replaced by one key colour for a frame (MAX.overworld.town.probe = { no3d: true }) and every pixel that is not the key counts.
//          Measured standing still, so the HUD is at full strength (it fades to about a quarter while you walk).
//   near   share of the screen inside the projected boxes of standees (people, guests, friends, the street's silly things) whose feet are
//          within 2 m (200 units) of the eye (measured along the ground), as an upper bound (boxes, not silhouettes); `nearSeen` weighs each box by how opaque it is drawn.
// Usage: node tools/townspace.mjs [--shot DIR] [--xmas 0|1]   (prints a table; DIR gets a picture from every spot)
import { createRequire } from 'module';
import path from 'path';
import fs from 'fs';
import { pathToFileURL } from 'url';
import { ensureBuilt } from './build.mjs';
process.env.PLAYWRIGHT_BROWSERS_PATH = process.env.PLAYWRIGHT_BROWSERS_PATH || process.env.HOME + '/.cache/max-cooking/browsers';
process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = '1';
const req = createRequire((process.env.PW_DIR || process.env.HOME + '/.cache/max-cooking/pw') + '/x.js');
const { webkit } = req('playwright-core');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const shotDir = arg('shot', null); if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
const URL_ = pathToFileURL(await ensureBuilt()).href + '?splash=0&xmas=' + arg('xmas', '0');

const browser = await webkit.launch();
const pg = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
let errors = 0; pg.on('pageerror', (e) => { errors++; console.log('PAGE ERROR', e.message); }); pg.on('console', (m) => { if (m.type() === 'error') { errors++; console.log('CONSOLE', m.text()); } });
await pg.goto(URL_); await pg.waitForFunction(() => window.MAX && MAX.ui && MAX.ui.screen === 'title', null, { timeout: 20000 });
// the same save every time: worlds 1 to 4 cleared, no story scenes, the 3D town kept (never folded flat by a slow frame)
await pg.evaluate(() => { localStorage.clear(); const s = MAX.save.get('settings'); s.town = '3d'; const b = MAX.save.get('story'); for (const k of Object.keys(MAX.STORY.scenes)) b.seen[k] = 1; const st = MAX.save.get('stars'); for (let w = 0; w < 4; w++) for (let q = 0; q < 3; q++) st[w + '-' + q] = 3; MAX.save.commit(); MAX.ui.go('map'); });
await pg.waitForFunction(() => MAX.ui.screen === 'map' && MAX.overworld.three && !MAX.ui.kit.wiping(), null, { timeout: 20000 });
const sleep = (ms) => pg.waitForTimeout(ms);
await pg.mouse.move(800, 450); await sleep(5000); // Encora's hello comes and goes

const KEY = [255, 0, 255];
/** Share of the screen covered by the 2D layer: one frame with the 3D picture replaced by the key colour. */
async function hudShare() {
  await pg.evaluate(() => { MAX.overworld.town.probe = { no3d: true }; }); await sleep(250);
  const buf = await pg.screenshot(); await pg.evaluate(() => { MAX.overworld.town.probe = null; });
  if (shotDir && !rows.length) fs.writeFileSync(path.join(shotDir, '00-hud-only.png'), buf); // what is counted, from the first spot
  return pg.evaluate(async (b64) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode(); const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const g = cv.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, cv.width, cv.height).data; let n = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 255) + d[i + 1] + Math.abs(d[i + 2] - 255) > 24) n++;
    return n / (cv.width * cv.height);
  }, buf.toString('base64'));
}
/** Share of the screen inside the boxes of standees within 2 m of the eye (and the same, weighed by how opaque each is drawn). */
const nearShare = () => pg.evaluate(() => {
  const m = MAX.overworld.town.upm || 100, rs = MAX.overworld.town.rects().filter((q) => q.standee && q.d < 2 * m), C = 8, W = 1600 / C, H = 900 / C, raw = new Float32Array(W * H), seen = new Float32Array(W * H);
  for (const q of rs) for (let y = Math.max(0, Math.floor(q.y / C)); y < Math.min(H, Math.ceil((q.y + q.h) / C)); y++) for (let x = Math.max(0, Math.floor(q.x / C)); x < Math.min(W, Math.ceil((q.x + q.w) / C)); x++) { raw[y * W + x] = 1; seen[y * W + x] = Math.max(seen[y * W + x], q.alpha == null ? 1 : q.alpha); }
  let a = 0, b = 0; for (let i = 0; i < raw.length; i++) { a += raw[i]; b += seen[i]; } return { near: a / raw.length, nearSeen: b / raw.length, n: rs.length };
});

// The spots: on the street (feet x, y and which way you look), and in a room (kitchen, feet x, y, look). yaw 0 looks at the kitchens / the pass.
// 'crowd': 150 units in front of the street's middle-most person, looking at her (the closest a player usually gets to somebody).
const SPOTS = [
  ['square, at the start, at the fountain', 'street', 0, 300, 0],
  ['square, facing the diner door', 'street', -230, -320, 0],
  ['square, 1.5 m from somebody', 'crowd', 0, 0, 0],
  ['square, down Main Street', 'street', -1300, 505, 1.57],
  ['diner, from the door', 0, 0, 330, 0],
  ['diner, by the counter friends', 0, 160, 60, 0.9],
  ['noodle alley, from the door', 1, 0, 330, 0],
  ['noodle alley, mid-room looking at the booths', 1, -150, 100, -1.2],
];
const toStreet = async () => { if (await pg.evaluate(() => MAX.ui.screen !== 'map')) { await pg.evaluate(() => MAX.ui.show('map')); await pg.waitForFunction(() => MAX.ui.screen === 'map' && MAX.overworld.three, null, { timeout: 20000 }); await sleep(1200); } };
const rows = [];
for (const [name, where, x, y, yaw] of SPOTS) {
  await toStreet();
  if (where === 'street' || where === 'crowd') {
    await pg.keyboard.press('Digit0'); await sleep(900);
    await pg.evaluate(([where, x, y, yaw]) => {
      const me = MAX.overworld.town.me; if (where === 'crowd') { const p = MAX.overworld.crowd.filter((q) => !q.block && !q.stroller && q.poke == null && q.hx != null).sort((a, b) => Math.hypot(a.hx, a.hy) - Math.hypot(b.hx, b.hy))[0] || { hx: 0, hy: 0 }; x = p.hx; y = p.hy + 1.5 * (MAX.overworld.town.upm || 100); yaw = 0; }
      me.x = x; me.y = y; me.auto = null; MAX.overworld.town.face(yaw);
    }, [where, x, y, yaw]);
  } else { await pg.keyboard.press('Digit' + (where + 1)); await sleep(1300); await pg.evaluate(([x, y, yaw]) => { const me = MAX.overworld.town.me; me.x = x; me.y = y; me.auto = null; MAX.overworld.town.face(yaw); }, [x, y, yaw]); }
  await pg.mouse.move(800, 450); await sleep(1600); // still: the HUD at full strength, the room unfolded, nobody mid-sentence
  if (await pg.evaluate(() => MAX.ui.screen !== 'map')) { console.log('  (a screen opened at "' + name + '": skipped)'); continue; }
  const near = await nearShare(), hud = await hudShare();
  if (shotDir) await pg.screenshot({ path: path.join(shotDir, String(rows.length + 1).padStart(2, '0') + '-' + name.replace(/[^a-z0-9.]+/gi, '-').replace(/-+$/, '') + '.png') });
  rows.push({ name, hud, ...near });
}
// the scale (MAX-185): everything in metres from hood.js SIZE; a person's standee is sized so the person in it is SIZE.person tall
await toStreet(); await pg.keyboard.press('Digit0'); await sleep(1200); // out on the street
const sc = await pg.evaluate(() => { const H = MAX.overworld.town.hood; return H ? { m: H.METRE, Z: H.SIZE, road: (H.MAIN.y1 - H.MAIN.y0) / H.METRE, quad: H.standeeH('fig'), share: H.screenShare(4) } : null; });
if (sc) console.log(`scale: person ${sc.Z.person} m (a figure's standee ${sc.quad.toFixed(0)} units tall at ${sc.m} to the metre), door ${sc.Z.door} m = ${(sc.Z.door / sc.Z.person).toFixed(2)} people, storey ${sc.Z.storey} m, car ${sc.Z.car.len} x ${sc.Z.car.h} m, road ${sc.road.toFixed(1)} m, eye ${sc.Z.eye} m; somebody 4 m ahead fills ${(sc.share * 100).toFixed(0)}% of the screen`);
if (shotDir) { await pg.evaluate(() => { MAX.overworld.town.probe = { cam: { eye: [0, 2600, 2900], look: [0, 0, -150], fov: 0.95 } }; }); await sleep(600); await pg.screenshot({ path: path.join(shotDir, '99-overview.png') }); await pg.evaluate(() => { MAX.overworld.town.probe = null; }); }
await browser.close();
const pc = (v) => (v * 100).toFixed(1).padStart(5) + '%';
console.log('spot'.padEnd(46), '  HUD', ' near<2m', ' (seen)', ' n');
for (const r of rows) console.log(r.name.padEnd(46), pc(r.hud), pc(r.near), pc(r.nearSeen), String(r.n).padStart(2));
const avg = (k) => rows.reduce((p, r) => p + r[k], 0) / rows.length;
console.log('average'.padEnd(46), pc(avg('hud')), pc(avg('near')), pc(avg('nearSeen')));
console.log('console errors:', errors); process.exit(errors ? 1 : 0);
