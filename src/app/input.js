// Keyboard + gamepad -> MAX.input.p[]. Owner: Agent 1.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const blank = () => ({ x: 0, y: 0, grab: false, action: false, dash: false, max: false });
  const KEYS = [
    { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], grab: ['Space'], action: ['KeyE'], dash: ['ShiftLeft'], max: ['KeyQ'] },
    { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], grab: ['Enter', 'NumpadEnter'], action: ['Slash'], dash: ['ShiftRight'], max: ['Period'] },
  ];
  const MOVE = new Set(); for (const k of KEYS) for (const d of ['left', 'right', 'up', 'down']) for (const c of k[d]) MOVE.add(c);
  const BTN = ['grab', 'action', 'dash', 'max'], down = new Set(), latch = new Set(), held = new Set(), seen = new Set(), gap = new Set();
  // latch keeps taps shorter than a frame; gap marks keys let go and pressed again between two samples (or in a hitstop), so the new press is still a press
  // held is what the fingers are doing, in menus too; seen is what the last sample reported as down
  const on = (codes) => codes.some((c) => !gap.has(c) && (down.has(c) || latch.has(c)));
  const sampled = () => { seen.clear(); for (const c of down) if (!gap.has(c)) seen.add(c); for (const c of latch) if (!gap.has(c)) { seen.add(c); latch.delete(c); } gap.clear(); };
  const padPrev = [];
  const input = (MAX.input = {
    p: [blank(), blank()], KEYS, down,
    /** Bot hook, called every sim step as override(p, game, dt). Mutate p[i] or return a replacement array. */
    override: null,
    key(code, isDown) { if (isDown) { if (!down.has(code)) { latch.add(code); if (seen.has(code)) gap.add(code); } down.add(code); } else down.delete(code); },
    clear() { down.clear(); latch.clear(); gap.clear(); seen.clear(); },
    /** Track a physical key in every mode. */
    finger(code, isDown) { if (isDown) held.add(code); else held.delete(code); },
    lift() { held.clear(); input.clear(); },
    /** Is this physical key down right now (any mode)? The overworld walks with it (MAX-126). */
    holding(code) { return held.has(code); },
    /** Back from a pause: directions still held down keep walking; buttons need a fresh press. */
    regrip() { for (const c of held) if (MOVE.has(c)) down.add(c); },
    /** The sim is frozen (countdown): forget taps so they do not all fire at GO. */
    settle() { latch.clear(); gap.clear(); },
    /** Read the devices into p[]; the sim calls this once per fixed step. */
    sample(g, dt) {
      const p = input.p; for (const q of p) { q.x = q.y = 0; q.grab = q.action = q.dash = q.max = false; }
      if (input.override) { latch.clear(); return input.override(p, g, dt) || p; }
      const solo = g.players === 1;
      KEYS.forEach((k, i) => {
        const q = p[solo ? 0 : i], x = (on(k.right) ? 1 : 0) - (on(k.left) ? 1 : 0), y = (on(k.down) ? 1 : 0) - (on(k.up) ? 1 : 0);
        if (x || y) { const l = Math.hypot(x, y); q.x = x / l; q.y = y / l; }
        for (const b of BTN) if (on(k[b])) q[b] = true;
      });
      sampled();
      const pads = input.pads(); // solo: any pad. 2P with one pad: the pad is player 2, keyboard player 1.
      pads.forEach((gp, i) => {
        const q = p[solo ? 0 : pads.length === 1 ? 1 : Math.min(i, 1)], B = (n) => !!(gp.buttons[n] && gp.buttons[n].pressed); let x = gp.axes[0] || 0, y = gp.axes[1] || 0; const l = Math.hypot(x, y);
        if (l < 0.25) x = y = 0; else { const s = Math.min(1, (l - 0.25) / 0.6) / l; x *= s; y *= s; }
        if (B(14)) x = -1; if (B(15)) x = 1; if (B(12)) y = -1; if (B(13)) y = 1;
        if (x || y) { q.x = x; q.y = y; }
        if (B(0)) q.grab = true; if (B(2) || B(7)) q.action = true; if (B(1) || B(5)) q.dash = true; if (B(3)) q.max = true;
      });
      if (MAX.touch) MAX.touch.sample(p, g, dt); // a finger on the screen (MAX-076); does nothing unless one was used
      return p;
    },
    pads() { const l = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : []; const out = []; for (const q of l) if (q && q.connected) out.push(q); return out; },
    /** True once when any pad's Start button goes down. */
    startPressed() { let hit = false; input.pads().forEach((gp, i) => { const s = !!(gp.buttons[9] && gp.buttons[9].pressed); if (s && !padPrev[i]) hit = true; padPrev[i] = s; }); return hit; },
  });
})();
