// Draws the walk-ins' bubbles, the birthday party hat and the Pigeon Inspector (MAX-029; rules in src/sim/happenings.js).
// Reads MAX.game only. Everything sits on the dining side or the pass, never over a cooker or a board. Owner: lead writer.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {}), OUT = '#2b1030', TAU = Math.PI * 2;
  const BODY = '"Trebuchet MS","Helvetica Neue",Arial,sans-serif', FONT = '"Arial Black","Helvetica Neue",Impact,sans-serif';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function wrap(c, s, w, lines) {
    const words = s.split(' '), out = []; let cur = '';
    for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (c.measureText(t).width > w && cur) { out.push(cur); cur = wd; } else cur = t; }
    if (cur) out.push(cur); if (out.length > lines) { out.length = lines; out[lines - 1] += '...'; } return out;
  }
  /** A walk-in's bubble beside the head (never over the face or the order bubble): the line, and their name on a little tab.
   *  side 'left': the bubble sits left of (tx, ty) with its tail pointing right at the head; 'right' mirrors it. */
  function bubble(c, ln, tx, ty, name, o) {
    if (!ln || ln.t < 0) return; const k = Math.min(1, ln.t * 7), fade = clamp((ln.life - ln.t) * 4, 0, 1); if (fade <= 0) return;
    c.save(); c.globalAlpha = fade; c.font = '700 17px ' + BODY; const L = wrap(c, ln.s, 190, 3), w = Math.max(...L.map((s) => c.measureText(s).width)) + 24, h = L.length * 20 + 14;
    const right = !!(o && o.right), x = clamp(right ? tx + 14 : tx - 14 - w, 6, 1594 - w), y = clamp(ty - h / 2, 140, 900 - h), my = clamp(ty, y + 10, y + h - 10);
    c.translate(tx, ty); c.scale(k, k); c.translate(-tx, -ty);
    const fill = (o && o.fill) || '#fffdf4', ex = right ? x : x + w;
    c.beginPath(); c.roundRect(x, y, w, h, 12); c.fillStyle = fill; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.moveTo(ex, my - 8); c.lineTo(tx, ty); c.lineTo(ex, my + 8); c.fillStyle = fill; c.fill(); c.stroke();
    c.fillRect(right ? ex - 0.5 : ex - 4.5, my - 6.5, 5, 13);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = OUT; L.forEach((s, i) => c.fillText(s, x + w / 2, y + 17 + i * 20));
    if (name) {
      c.font = '900 13px ' + FONT; const nw = c.measureText(name).width + 16, nx = right ? x + 10 : x + w - 10 - nw, ny = y - 12;
      c.beginPath(); c.roundRect(nx, ny, nw, 20, 10); c.fillStyle = (o && o.tab) || '#ff3d9e'; c.fill(); c.lineWidth = 3; c.strokeStyle = OUT; c.stroke();
      c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(name, nx + 8, ny + 10.5);
    }
    c.restore();
  }

  /** A paper party hat with a pom-pom, perched on the birthday customer's head. */
  function partyHat(c, x, y, t) {
    c.save(); c.translate(x, y + Math.sin(t * 6) * 2); c.rotate(-0.18 + Math.sin(t * 3) * 0.05);
    c.beginPath(); c.moveTo(-17, 0); c.lineTo(0, -40); c.lineTo(17, 0); c.closePath(); c.fillStyle = '#ff3d9e'; c.fill();
    c.save(); c.clip(); c.fillStyle = '#ffd21f'; for (let i = 0; i < 4; i++) c.fillRect(-20, -34 + i * 10, 40, 4); c.restore();
    c.lineWidth = 3.5; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.arc(0, -42, 6, 0, TAU); c.fillStyle = '#7fe9ff'; c.fill(); c.stroke(); c.restore();
  }

  /** Under the order bubble, where the regulars wear their quirk: a party pill that says what the birthday pays, and a balloon. */
  function pill(c, x, y, t) {
    balloon(c, x + 62, y - 26, t);
    c.save(); c.beginPath(); c.roundRect(x - 60, y - 15, 120, 30, 15); const gr = c.createLinearGradient(x - 60, 0, x + 60, 0); gr.addColorStop(0, '#ff3d9e'); gr.addColorStop(1, '#ff8a1f');
    c.fillStyle = gr; c.fill(); c.lineWidth = 3.5; c.strokeStyle = OUT; c.stroke();
    c.font = '900 15px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeText('B-DAY +50%', x, y + 1); c.fillStyle = '#fff'; c.fillText('B-DAY +50%', x, y + 1); c.restore();
  }
  /** A birthday balloon on a string, tied to the counter under the order bubble, where it never hides a face. */
  function balloon(c, x, y, t) {
    const sway = Math.sin(t * 2.2) * 4; c.save(); c.lineWidth = 2; c.strokeStyle = OUT; c.beginPath(); c.moveTo(x + sway, y + 17); c.quadraticCurveTo(x - 6, y + 28, x, y + 34); c.stroke();
    c.translate(x + sway, y); c.beginPath(); c.ellipse(0, 0, 14, 17, 0, 0, TAU); c.fillStyle = '#ffd21f'; c.fill(); c.lineWidth = 3.5; c.stroke();
    c.beginPath(); c.moveTo(-3, 17); c.lineTo(3, 17); c.lineTo(0, 21); c.closePath(); c.fillStyle = '#ffd21f'; c.fill(); c.lineWidth = 2; c.stroke();
    c.beginPath(); c.ellipse(-5, -6, 3.5, 6, -0.4, 0, TAU); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); c.restore();
  }

  /** The Pigeon Inspector: a plump bird in a tiny inspector's cap with a clipboard, strutting along the pass. */
  function pigeon(c, e, t) {
    const step = Math.sin(t * 12), bob = Math.abs(step) * 3, nod = e.nod > 0 ? Math.sin(e.nod * 20) * 4 : Math.sin(t * 12) * 2;
    c.save(); c.translate(e.x, 242 - bob); c.scale(e.dir * 1.6, 1.6); // along the front of the dining side, above the kitchen
    c.globalAlpha = 0.3; c.fillStyle = OUT; c.beginPath(); c.ellipse(0, 6 + bob, 22, 6, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.lineWidth = 3; c.strokeStyle = '#e8792b'; c.beginPath(); c.moveTo(-5, -2); c.lineTo(-5 - step * 3, 6); c.moveTo(5, -2); c.lineTo(5 + step * 3, 6); c.stroke();
    c.lineWidth = 3.5; c.strokeStyle = OUT; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-24, -14); c.lineTo(-34, -20); c.lineTo(-30, -8); c.closePath(); c.fillStyle = '#6f7aa8'; c.fill(); c.stroke(); // tail
    c.beginPath(); c.ellipse(0, -14, 24, 15, 0, 0, TAU); c.fillStyle = '#a9b3d8'; c.fill(); c.stroke(); // body
    c.beginPath(); c.ellipse(-4, -14, 13, 8, -0.2, 0, TAU); c.fillStyle = '#8c97c4'; c.fill(); // wing
    c.save(); c.translate(14, -30 + nod);
    c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fillStyle = '#7ac4a0'; c.fill(); c.stroke(); // shiny green-purple neck and head
    c.beginPath(); c.arc(-3, 3, 6, 0, Math.PI); c.fillStyle = '#b58ad8'; c.fill();
    c.beginPath(); c.moveTo(9, -2); c.lineTo(17, 1); c.lineTo(9, 4); c.closePath(); c.fillStyle = '#ffb02e'; c.fill(); c.lineWidth = 2.5; c.stroke(); // beak
    c.beginPath(); c.arc(4, -3, 3.4, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(5, -3, 1.8, 0, TAU); c.fillStyle = OUT; c.fill();
    c.beginPath(); c.roundRect(-11, -16, 20, 7, 3); c.fillStyle = '#2f4fd0'; c.fill(); c.lineWidth = 2.5; c.stroke(); // inspector's cap
    c.beginPath(); c.roundRect(2, -11, 12, 4, 2); c.fillStyle = '#1d2f8a'; c.fill();
    c.restore();
    c.save(); c.translate(8, -12); c.rotate(0.2); c.fillStyle = '#c9803c'; c.fillRect(-7, -10, 14, 18); c.fillStyle = '#fffdf4'; c.fillRect(-5, -7, 10, 13); c.lineWidth = 2.5; c.strokeStyle = OUT; c.strokeRect(-7, -10, 14, 18); // clipboard
    c.fillStyle = '#37d67a'; if (e.ok) { c.font = '900 11px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✓', 0, 0); } c.restore();
    c.restore();
    if (e.line) bubble(c, e.line, e.x + (e.x < 800 ? 44 : -44), 196, 'INSPECTOR COO', { right: e.x < 800, fill: '#eef3ff', tab: '#2f4fd0' });
  }

  /** Minnie and Colette sometimes sit in an everyday customer's seat (src/ui/guests.js) and speak for themselves. */
  const guest = (o) => { const q = MAX.guests && MAX.guests.now; return !!(q && q.uid === o.uid); };
  function draw(c, g, now) {
    if (!g.hap || !g.hap.on) return;
    for (const o of g.customers) {
      if (o.bday && (o.state === 'wait' || o.state === 'enter' || o.state === 'eat')) { partyHat(c, o.x - 6, 136, now + o.uid); if (o.state !== 'eat') pill(c, o.x + 96, 236, now + o.uid); }
      if (o.chat && !o.special && !guest(o)) { const r = o.x < 330; bubble(c, o.chat, o.x + (r ? 44 : -44), 178, o.chat.who, Object.assign({ right: r }, o.bday ? { fill: '#fff3b0' } : null)); } // the order bubble is on the right, so talk to the left
    }
    const e = g.happening; if (e && e.kind === 'pigeon') pigeon(c, e, now);
  }

  // A cheer when something happens, a ding when it pays. The audio engineer can give these their own sounds later.
  if (MAX.on) MAX.on('happening', (e) => { const A = MAX.audio; if (!A || !A.sfx) return; if (e.what === 'start') A.sfx('cheer', { x: e.x }); else if (e.what === 'pay') A.sfx(e.kind === 'bday' ? 'cheer' : 'star', { x: e.x }); });
  MAX.drawHappenings = { draw, bubble, pigeon }; // pigeon: Inspector Coo also patrols PAPER TOWN's square (MAX-178)
})();
