// Encora's expressions: only the numbers that differ from REST. Any two can be blended.
(function () {
  'use strict';
  const E = window.ENC;
  // x,y: collar on screen. roll: whole body. hx,hy,tilt,yaw,pitch: head. oL/oR lid open, sL/sR lower lid squint, slant: cat eye.
  // gx,gy gaze, ir iris size, pu pupil size, bL/bR brow lift, aL/aR brow frown (+) or worry (-).
  // mw mouth width, mo open, mc smile, sk smirk to her left, te teeth, tg tongue, tout tongue out, pk pucker, wv wobble, grit clenched.
  // bl blush, tr tears, cross eyes, spin, heart, puff chest
  E.REST = { x: 0, y: 566, roll: 0, hx: 0, hy: 0, tilt: -0.05, yaw: 0.1, pitch: 0, jaw: 0, oL: 0.66, oR: 0.66, sL: 0.15, sR: 0.15, slant: 0.35, gx: 0, gy: 0, ir: 1, pu: 1, bL: 0.1, bR: 0.1, aL: 0, aR: 0, mw: 1, mo: 0, mc: 0.45, sk: 0.2, te: 1, tg: 0.6, tout: 0, pk: 0, wv: 0, grit: 0, bl: 0.45, tr: 0, cross: 0, spin: 0, heart: 0, clk: 0.1, puff: 0, boat: 0, zoom: 1, zy: 0 };
  E.FACES = {
    flirt: { oL: 0.58, oR: 0.52, sL: 0.3, sR: 0.3, tilt: -0.12, yaw: 0.2, bL: 0.35, bR: 0.05, mc: 0.75, sk: 0.45, bl: 0.7 },
    smug: { oL: 0.42, oR: 0.42, sL: 0.35, sR: 0.35, pitch: 0.12, tilt: 0.07, yaw: -0.16, bL: 0.75, bR: -0.1, aR: 0.3, mc: 0.8, sk: 1, mw: 1.05 },
    wink: { oL: 0.78, oR: 0.02, sL: 0.2, sR: 0.95, tilt: -0.16, yaw: 0.16, bL: 0.6, bR: -0.15, mc: 1.1, sk: 0.5, mo: 0.3, bl: 0.9 },
    laugh: { oL: 0.02, oR: 0.02, sL: 1, sR: 1, bL: 0.8, bR: 0.8, mo: 1, mw: 1.25, mc: 1.2, sk: 0, pitch: 0.2, tilt: 0.1, bl: 1, tg: 1 },
    kiss: { oL: 0.36, oR: 0.36, sL: 0.3, sR: 0.3, pk: 1, mc: 0, bL: 0.5, bR: 0.5, pitch: -0.05, tilt: -0.14, yaw: 0.08, bl: 1 },
    dare: { oL: 0.86, oR: 0.86, sL: 0.5, sR: 0.5, slant: 0.9, aL: 0.4, aR: 0.4, bL: -0.1, bR: -0.1, ir: 0.8, pu: 0.9, mo: 0.34, mw: 1.45, mc: 1.5, sk: 0.15, te: 1.4, tg: 0, pitch: -0.16, tilt: 0.04, yaw: 0, bl: 0.6 },
    shock: { oL: 1.34, oR: 1.34, sL: 0, sR: 0, slant: 0, ir: 0.5, pu: 0.8, bL: 1.1, bR: 1.1, aL: -0.4, aR: -0.4, mo: 0.8, mw: 0.62, mc: -0.3, sk: 0, te: 0.6, tilt: 0, yaw: 0, bl: 0.1 },
    greed: { oL: 1.15, oR: 1.15, ir: 1.28, pu: 1.5, gy: 0.9, bL: 0.9, bR: 0.9, aL: -0.5, aR: -0.5, mo: 0.45, mw: 1.1, mc: 1.1, sk: 0, tg: 1, pitch: -0.2, bl: 1.2 },
    fury: { oL: 0.8, oR: 0.8, sL: 0.5, sR: 0.5, slant: 1, aL: 1.25, aR: 1.25, bL: -0.45, bR: -0.45, ir: 0.55, pu: 0.8, mo: 0.6, mw: 1.15, mc: -0.8, sk: 0, grit: 1, pitch: -0.14, tilt: 0.02, yaw: 0, bl: 0.9 },
    bored: { oL: 0.3, oR: 0.3, sL: 0.05, sR: 0.05, slant: -0.2, gx: 0.8, gy: -0.4, bL: 0.1, bR: 0.5, mc: -0.35, sk: 0.3, mw: 0.8, tilt: 0.17, yaw: -0.14, bl: 0.2 },
    pout: { oL: 0.95, oR: 0.95, ir: 1.2, pu: 1.35, gy: -0.3, aL: -0.9, aR: -0.9, bL: 0.35, bR: 0.35, pk: 0.8, mc: -0.8, sk: 0, pitch: -0.2, tilt: 0.12, yaw: -0.1, bl: 1 },
    cry: { oL: 0.8, oR: 0.8, sL: 0.25, sR: 0.25, aL: -1.35, aR: -1.35, bL: 0.2, bR: 0.2, ir: 1.1, pu: 1.3, mo: 0.75, mw: 1.15, mc: -1.2, sk: 0, wv: 1, te: 0.8, tr: 1, tilt: 0.1, yaw: 0, bl: 1.2, slant: -0.5 },
    side: { oL: 0.55, oR: 0.55, sL: 0.3, sR: 0.3, gx: 1.15, gy: 0.1, yaw: -0.3, bL: -0.1, bR: 0.5, aL: 0.4, mc: -0.12, mw: 0.72, sk: 0, tilt: 0.03, bl: 0.2 },
    dead: { oL: 0.52, oR: 0.52, sL: 0.25, sR: 0.25, slant: -0.1, gx: 0, gy: 0, yaw: 0, tilt: 0, bL: -0.35, bR: -0.35, mc: -0.05, sk: 0, mw: 0.85, bl: 0 },
    tongue: { oL: 0.95, oR: 0.02, sL: 0.3, sR: 1, gx: 0.2, bL: 0.9, bR: 0.1, mo: 0.28, mw: 1.1, mc: 1.2, sk: 0.4, tout: 1, te: 0.8, tilt: -0.2, yaw: 0.1, bl: 1.1 },
    dizzy: { oL: 1.1, oR: 0.8, spin: 1, bL: 0.8, bR: 0.2, aL: -0.4, aR: 0.2, mo: 0.3, mw: 1, mc: 0.4, sk: -0.4, wv: 1.4, tilt: 0.2, yaw: 0.12, bl: 1.3, tg: 1 },
    love: { oL: 1.05, oR: 1.05, sL: 0.35, sR: 0.35, heart: 1, ir: 1.25, bL: 0.8, bR: 0.8, aL: -0.5, aR: -0.5, mo: 0.4, mc: 1.25, mw: 1.05, sk: 0, tilt: -0.14, pitch: 0.04, bl: 1.3, tg: 1 },
    meme: { oL: 1.2, oR: 0.6, sL: 0.1, sR: 0.65, ir: 0.62, pu: 0.8, bL: 1.25, bR: -0.5, aR: 0.9, grit: 1, mo: 0.36, mw: 1.55, mc: 1.3, sk: 0.1, tilt: 0.16, yaw: -0.1, pitch: -0.1, bl: 0.9, slant: 0.2 },
    sulk: { oL: 0.4, oR: 0.4, gx: -0.9, gy: 0.5, aL: 0.5, aR: 0.5, bL: -0.2, bR: -0.2, mc: -0.9, pk: 0.5, sk: 0, tilt: 0.14, yaw: -0.34, pitch: -0.1, bl: 0.9 },
    wince: { oL: 0.02, oR: 0.5, sL: 0.9, sR: 0.8, aL: 0.6, aR: -0.7, bL: -0.2, bR: 0.4, grit: 1, mo: 0.3, mw: 1.15, mc: 0.1, sk: 0, tilt: 0.18, yaw: 0.2, bl: 0.5, ir: 0.8 },
    awe: { oL: 1.2, oR: 1.2, ir: 1.1, pu: 1.3, gy: 0.5, bL: 1, bR: 1, aL: -0.4, aR: -0.4, mo: 0.35, mw: 0.5, mc: 0, sk: 0, tilt: -0.04, yaw: 0, pitch: -0.1, bl: 0.9 },
    talk: { mo: 0.35, mc: 0.6 },
  };
  E.faceOf = (n) => ({ ...E.REST, ...(E.FACES[n] || {}) });
})();
