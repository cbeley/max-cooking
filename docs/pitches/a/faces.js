// The key faces. Each is only what differs from BASE. Off-model on purpose. hl/hr = [x, y, angle, pose, onHead, elbow]
(function () {
  'use strict';
  const K = window.PITCH, F = K.face;
  K.FACES = {
    sultry: { eo: [.6, .5], et: .42, bh: [.7, -.1], mc: .55, ms: .55, mw: .95, ha: -.07, turn: .1 },
    tempt: { lean: .62, eo: [.52, .46], et: .5, bh: [.5, .2], mw: .5, mo: .16, mc: .1, lp: 1.5, te: 0, ha: .13, hy: -10, pu: 1.35, bl: .7, hl: [-72, 128, .5, 'point', 1, 90], lean2: 0 },
    dare: { lean: 1.16, eo: [1.22, .5], es: [1.12, 1], et: .45, bh: [1.1, -.7], ba: .25, mw: 1.75, mo: .55, mc: 1.5, ms: .5, te: 1.1, gr: .5, mq: 2.4, pu: .62, ha: -.1, sh: 20, hl: [-330, 170, -.2, 'claw'], hr: [330, 170, .2, 'claw'], boat: 0 },
    thrilled: { eo: 1.42, es: 1.16, et: 0, bh: 1.2, mw: 1.45, mo: 1.65, mc: 1.5, ms: 0, te: 1, mq: 2.1, star: 1, sq: .13, hy: -16, bl: 1, jaw: .4, hl: [-236, -120, -.35, 'open'], hr: [236, -120, .35, 'open'], boat: 0, sh: 18, hair: .12 },
    scandal: { eo: [1.6, 1.5], es: [1.2, 1.1], et: -.1, bh: [1.7, 1.4], ir: .62, pu: .4, mw: .5, mo: 1.5, mc: -.2, ms: 0, te: .3, lp: 1.1, jaw: 1.15, sq: .2, fw: .9, hy: -24, ca: -.06, ha: -.1, turn: -.35, hl: [-60, 6, .9, 'flat', 0, 120], sh: 26, hair: .2 },
    devastated: { eo: [.85, .75], et: -.95, low: .5, bh: [.9, .7], ba: -1.25, mw: 1.5, mo: .85, mc: -1.7, ms: .15, te: 0, wob: 1, pu: 1.6, ir: 1.12, tear: 1, melt: .3, ha: .17, hy: 40, sh: -26, bl: .9, jaw: .25, hl: [-214, 160, -.3, 'limp'], boat: 1, nose: .3 },
    rage: { eo: [.62, .62], es: .84, et: 1.15, low: .55, bh: [-1.15, -1.15], ba: 1.6, pu: .34, ir: .68, ex: -12, ey: 18, cran: 1.18, mw: 2.05, mo: 1.05, mc: -.55, ms: 0, gr: 1, te: 1, mq: 4.5, mb: 1.12, my: 8, jaw: .35, fw: 1.1, cheek: .3, lean: .45, shake: 1, vein: 1, bl: 1, sh: 34, flame: 1, hl: [-250, 60, .1, 'fist'], hr: [250, 60, -.1, 'fist'], boat: 0, hair: .4 },
    bored: { eo: [.34, .28], et: -.3, low: .55, bh: [-.3, -.5], bc: 0, mw: .8, mo: 0, mc: -.45, ms: -.75, mx: 12, gx: .9, gy: -.3, ha: .34, hx: -58, hy: 62, cheek: 0, sh: -18, hl: [-106, 66, .5, 'fist', 1, 60], bl: .2, sq: -.08, noLook: 1 },
    glass: { lean: 1.42, glass: 1, eo: [1.15, 1.2], es: [1.15, 1.3], et: 0, cr: .18, bh: 1, mw: 1.2, mo: .3, mc: -.1, ms: 0, lp: 2.4, te: .5, mr: -.09, my: 8, pu: 1.1, cheek: .9, sq: -.12, hl: [-178, 20, -.25, 'open', 1, 40], hr: [178, 20, .25, 'open', 1, 40], boat: 0, hy: -36 },
    smug: { eo: [.42, .3], et: .55, low: .45, bh: [1, .5], bc: 1.8, mw: 1.35, mo: 0, mc: 1.5, ms: .5, lp: .9, ha: -.17, turn: -.5, nod: -.6, hy: -18, gx: .5, hr: [150, 0, -.5, 'open', 1, 120], boat: 0, bl: .6 },
    bite: { eo: 1.1, es: .78, et: .6, ba: .8, ey: -52, bh: .2, pu: .5, mw: 2.35, mo: 3.5, mc: .5, ms: 0, te: 1.7, mq: 2.6, mb: 1, jaw: 1.7, fw: 1.15, lean: .5, sq: .2, hy: -30, my: -18, to: .5, hl: [-300, 20, -.5, 'claw'], hr: [300, 20, .5, 'claw'], boat: 0, hair: .2 },
    deadpan: { eo: [.95, .95], es: .62, et: 0, low: .9, bh: [-.4, -.4], bc: -1, ir: .75, pu: .7, ex: 14, mw: .55, mo: 0, mc: 0, ms: 0, lp: .45, bl: 0, fw: 1.04, noLook: 1, still: 1, sh: -8, my: -6 },
    bliss: { eo: 0, low: -1, et: -.15, bh: [.9, 1.1], ba: -.7, mw: 1.3, mo: .75, mc: 1.5, te: .3, to: 1.05, melt: 1, bl: 1.4, drool: 1, ha: .2, hy: 16, hl: [-104, 46, .55, 'cup', 1, 80], sh: 10 },
    mindblown: { eo: 1.75, es: [1.55, 1.35], et: 0, pop: 1.05, bh: 2, ir: .72, pu: .45, mw: 1.05, mo: 2.7, mc: -.2, te: .8, jaw: 2, sq: .3, hair: 1, hy: -26, fw: .95, to: .6, hl: [-250, -190, -.6, 'open', 0, 40], hr: [250, -190, .6, 'open', 0, 40], boat: 0, shake: .5, mb: .9, sh: 30 },
    soot: { eo: 1.3, es: 1.05, et: 0, soot: 1, bh: -.2, ir: .66, pu: .55, mw: .62, mo: .1, mc: -.5, ms: 0, lp: .7, hair: .85, still: 1, noLook: 1, sh: -10, bl: 0, hy: 10, wob: .3 },
    kiss: { lean: .7, eo: [.62, 0], lowR: -1.7, et: .4, bh: [.9, .4], mw: .34, mo: .12, mc: 0, ms: 0, lp: 3.1, te: 0, my: 4, ha: .12, bl: 1, hr: [112, 130, -.6, 'open', 1, 90], boat: 0, sq: .05 },
    boop: { eo: [1.1, 1.1], es: 1.1, cr: 1, gy: .7, et: -.15, bh: [.9, .5], mw: .5, mo: .1, mc: -.5, ms: .2, lp: 1.3, nose: 1, sq: -.2, cheek: .5, noLook: 1, hy: 18 },
    dizzy: { eo: [1.2, 1.35], es: [1.1, 1.3], spiral: 1, et: -.2, bh: [.6, 1.1], ba: -.5, mw: 1.35, mo: .5, wob: 1.6, mc: -.2, te: .5, to: 1.15, twist: .5, ha: -.22, hl: [-240, -40, -.8, 'limp'], bl: 1 },
    feral: { lean: .95, eo: [1.5, .85], es: [1.3, .95], et: .5, bh: [1.2, -.6], ba: .7, ir: .85, pu: .34, puR: 1, mw: 2.35, mo: 1.15, mc: 1.65, ms: .3, gr: 1, te: 1, mq: 2.6, mb: .86, my: 2, jaw: .6, ha: -.2, twist: .12, hl: [-178, 60, -.35, 'claw', 1, 70], hr: [320, 120, .3, 'claw'], boat: 0, hair: .45, sh: 30, shake: .35 },
    wink: { eo: [.8, 0], lowR: -1.8, et: .35, bh: [.9, -.5], mw: 1.35, mo: .4, mc: 1.5, ms: .7, te: 1, ha: .14, hr: [150, 60, .35, 'up2', 1, 80], boat: 0, bl: .9, to: .5 },
    suspicious: { eo: [.2, .42], et: .35, low: .42, bh: [-.95, .7], ba: .7, gx: -.9, mw: .75, mo: 0, mc: -.6, ms: -.5, mx: -14, turn: .6, ha: .08, hx: 30, pu: .6, lp: .8 },
    innocent: { eo: 1.5, es: 1.46, et: -.35, low: 1.05, ir: 1.35, pu: 1.75, ex: 4, bh: [.8, .8], ba: -1.1, mw: .5, mo: .06, mc: .9, ms: 0, lp: 1, my: 10, ha: .16, hy: 18, cheek: .4, bl: 1.1, nod: .2, hl: [-40, -6, .75, 'cup', 0, 110], sh: 16 },
    chug: { eo: [.5, .4], low: -.2, et: -.3, bh: [1.3, 1.1], mw: .6, mo: .5, mc: .2, lp: 1.6, cheek: 1.8, fw: 1.06, nod: -1, ha: -.24, hy: -24, hr: [88, 22, -.95, 'hold', 1, 110], tilt: -.75, boat: 1, sq: .12, bl: 1.2, te: 0 },
    flinch: { eo: [.25, .1], low: .1, et: -.7, ba: -.5, bh: [.2, 0], mw: 1.5, mo: .42, mc: -.8, gr: 1, te: 1, mq: 3.6, ha: .2, hx: 56, hy: -8, turn: .75, sq: -.16, sh: 44, sweat: 1, hl: [-150, 0, -.5, 'open', 0, 60], noLook: 1 },
    hunger: { lean: .34, eo: [.95, .8], et: .35, gy: 1, noLook: 1, pu: 1.6, bh: [.6, .3], mw: 1.3, mo: .22, mc: .9, ms: .3, te: 1.2, lp: 1.2, drool: .9, nod: .5, bl: 1, hl: [-156, 148, .3, 'pinch', 0, 60] },
    reach: { eo: [.9, .75], et: .45, gy: 1, gx: -.4, noLook: 1, mw: .9, mc: .9, ms: .6, lean: .42, turn: -.25, bh: [.2, .9], hl: [-116, 170, 2.2, 'pinch', 0, 90], to: .4, mo: .2 },
    passout: { eo: [0, .16], low: .9, et: -.2, bh: [.5, 1], mw: 1.2, mo: .3, mc: 1.4, ms: .5, to: 1.1, ha: 1.15, hx: -110, hy: 236, x: -50, melt: .35, bl: 1.6, drool: 1, sh: -10, still: 1, hl: [-330, 170, -1, 'limp'], hr: [260, 170, .6, 'limp'] },
  };
  for (const k in K.FACES) K.FACES[k] = F(K.FACES[k]);
  K.SHEET = ['sultry', 'tempt', 'dare', 'hunger', 'thrilled', 'mindblown', 'bliss', 'bite', 'scandal', 'devastated', 'rage', 'flinch', 'bored', 'glass', 'smug', 'deadpan', 'soot', 'kiss', 'wink', 'boop', 'dizzy', 'innocent', 'suspicious', 'chug', 'feral', 'passout', 'reach'];
})();
