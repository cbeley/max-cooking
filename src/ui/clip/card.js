// The share card of a clip (MAX-036): 1280x720, the size of the clip itself, so it is also the clip's last two seconds.
// A polaroid of the moment, the score, the chef in person, the meme line and the logo. Drawn once per save with ui.js's sticker kit.
//   card(info, still) -> canvas    info: { score, stars (null in a shift), boss, won, world, shift, endless, wave, chefs, players, stats }
import { caption } from './captions.js';

const CW = 1280, CH = 720;
export function card(info, still) {
  const MAX = window.MAX, K = MAX.ui.kit, { C, OUT, WORLDS, txt, para, rr, panel, at, star, rays } = K;
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const c = cv.getContext('2d');
  const w = WORLDS[info.world || 0] || WORLDS[0], line = caption(info);
  c.save(); c.scale(CW / 1600, CH / 900); rays(c, w.a, w.b, 1180, 520); c.restore();

  // the moment, as a polaroid
  at(c, 410, 372, -0.035, 1, () => {
    rr(c, -364 + 12, -214 + 16, 728, 460, 10, 'rgba(30,8,36,.45)'); rr(c, -364, -214, 728, 460, 10, '#fffaf0', 5);
    if (still) c.drawImage(still, -344, -194, 688, 387); else rr(c, -344, -194, 688, 387, 4, '#3a1f48');
    c.lineWidth = 3; c.strokeStyle = OUT; c.strokeRect(-344, -194, 688, 387);
    const where = info.endless ? 'ENDLESS, WAVE ' + (info.wave || 1) : info.boss ? 'BOSS: ' + w.name : w.name + '  ' + ((info.world || 0) + 1) + '-' + ((info.shift || 0) + 1);
    txt(c, where, 0, 220, 26, { body: true, fill: OUT, max: 660 });
  });
  // the meme line, two lines at most; "a / b" is a setup and a punchline
  at(c, 410, 92, -0.02, 1, () => {
    panel(c, -380, -66, 760, 132, '#fff', { r: 20, drop: 8 });
    const parts = line.split(' / ');
    if (parts.length === 2) { txt(c, parts[0], -350, -22, 34, { fill: OUT, lw: 0, align: 'left', max: 700 }); txt(c, parts[1], -350, 24, 34, { fill: C.pink, lw: 0, align: 'left', max: 700 }); }
    else para(c, line, 0, 0, 40, 700, { body: false, fill: OUT, lw: 0, lines: 2, middle: true, lh: 1.08 });
  });
  // the chef, in person
  const ids = (info.chefs && info.chefs.length ? info.chefs : [0]).slice(0, info.players === 2 ? 2 : 1), mood = info.won === false ? 'sad' : 'happy';
  ids.forEach((k, i) => { const ch = (MAX.CHEFS && MAX.CHEFS[k]) || { key: 'max' }, x = ids.length === 2 ? (i ? 1180 : 960) : 1070, s = ids.length === 2 ? 0.72 : 0.86;
    at(c, x, ids.length === 2 ? 600 : 640, 0, s, () => { if (i === 1) c.scale(-1, 1); if (MAX.vn && MAX.vn.person) MAX.vn.person(c, ch.key, { t: 2, mood, talk: 0 }); }); });
  // the score
  at(c, 1050, 578, 0.03, 1, () => {
    panel(c, -190, -62, 380, 124, C.cream, { r: 24, drop: 10 });
    txt(c, 'SCORE', 0, -34, 22, { fill: C.orange, max: 330 });
    txt(c, Math.round(info.score || 0).toLocaleString(), 0, 14, 62, { fill: C.yellow, max: 340 });
    if (info.stars != null) for (let i = 0; i < 3; i++) at(c, -150 + i * 46, -70, -0.1, 1, () => star(c, 0, 0, 22, i < info.stars ? C.yellow : '#d9c7b0', 5));
  });
  const who = ids.map((k) => ((MAX.CHEFS && MAX.CHEFS[k]) || { name: 'MAX' }).name).join(' + ');
  at(c, 1050, 672, 0.03, 1, () => { rr(c, -170, -24, 340, 48, 14, OUT); txt(c, 'CHEF ' + who, 0, 1, 26, { fill: '#fff', lw: 0, max: 310 }); });
  // the name of the game
  at(c, 1140, 74, 0.04, 1, () => {
    rr(c, -126, -44, 252, 88, 18, C.purple, 6, OUT);
    txt(c, 'MAX', 0, -12, 40, { fill: C.yellow, max: 220 }); txt(c, 'COOKING', 0, 24, 28, { fill: '#fff', max: 220 });
  });
  txt(c, 'free, open source, in your browser', 1140, 136, 18, { body: true, fill: '#fff', max: 260 });
  return cv;
}
