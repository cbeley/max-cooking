// NO 3D, NO TOWN (MAX-189). PAPER TOWN is the town, and it needs WebGL. When the browser gives none (or the graphics card stops drawing),
// the map screen says so plainly, says what to try and what the browser said, and stops there: no town, no 2D stand-in, no shifts.
// BACK goes to the title; TRY AGAIN asks for 3D once more. The reason is also logged to the console, once per failure.

const MAX = window.MAX, ui = MAX.ui, K = ui.kit, { BACK, C, OUT, txt, panel, button, at } = K;

/** NG.why: why there is no town right now (null while there is one). NG.retry: set by index.js, asks for 3D again. */
export const NG = { why: null, retry: null };
/** No town: say why. Logged once per reason. */
export function fail(why) { if (NG.why === why) return; NG.why = why; console.warn('[overworld3d] no 3D town: ' + why); }
export const ok = () => { NG.why = null; };

const LINES = ['MAX COOKING needs 3D graphics (WebGL) for the town, and this browser didn\'t give us any.',
  'Try: turn on hardware acceleration in the browser\'s settings, update the browser, or play in Chrome, Safari or Firefox.'];

/** The map screen without a town. S: the street's model (unused: nothing here can start a shift). */
export function noTown(c) {
  if (!NG.why) fail('the 3D town did not load'); // no renderer at all (a page without the town)
  c.fillStyle = '#2b1030'; c.fillRect(0, 0, 1600, 900);
  panel(c, 220, 150, 1160, 560, C.cream, { r: 34, drop: 10 });
  at(c, 800, 236, -0.02, 1, () => txt(c, 'NO 3D, NO TOWN', 0, 0, 64, { fill: C.yellow, lw: 12 }));
  LINES.forEach((s, i) => K.para(c, s, 800, 340 + i * 120, 30, 1040, { align: 'center', fill: OUT }));
  K.para(c, 'Why: ' + NG.why, 800, 600, 20, 1040, { align: 'center', fill: '#7a6284', body: true });
  button(c, 'nogl_again', 'TRY AGAIN', 640, 790, 300, 76, C.yellow, { fn: () => { if (NG.retry) NG.retry(); } });
  button(c, 'back', 'BACK', 960, 790, 300, 76, C.pink, { fn: BACK.map });
}
