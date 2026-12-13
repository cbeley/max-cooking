import { makeRig, physics } from '/src/art/encora/rig.js';
import { figure } from '/src/art/encora/figure.js';
const cv = document.getElementById('c'), c = cv.getContext('2d'), q = new URLSearchParams(location.search), V = JSON.parse(q.get('v') || '[{}]'), W = +(q.get('w') || 1100), H = +(q.get('h') || 900);
cv.width = W * V.length; cv.height = H; c.fillStyle = '#128078'; c.fillRect(0, 0, cv.width, H);
V.forEach((v, i) => { const S = makeRig(); S.t = 2.4; S.look = q.get('look') || ''; Object.assign(S.v, v); physics(S, 1 / 60); const z = +(q.get('z') || 1); c.save(); c.beginPath(); c.rect(W * i, 0, W, H); c.clip(); c.translate(W * (i + 0.5) + +(q.get('x') || 0), 620 + +(q.get('y') || 0)); c.scale(z, z); figure(c, S, { lw: 1.15 }); c.restore(); }); window.ready = true;
