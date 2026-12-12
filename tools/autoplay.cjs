// A simple planner-driven player used by sim-test (headless) and for tuning. make(opts) -> MAX.input.override function.
// opts: greed (p to pull at), react (seconds of dithering between decisions), maxMode (use MAX)
globalThis.makeAutoplay = function (opts) {
  opts = Object.assign({ greed: 1.12, react: 0.25, maxMode: true }, opts); const mem = [];
  function path(g, ch, goal) { // BFS over floor tiles; goal(c,r) true when done. Returns next waypoint
    const S = MAX.sim, c0 = Math.floor((ch.x - 160) / 80), r0 = Math.floor((ch.y - 260) / 80), prev = new Map([[r0 * 16 + c0, -1]]), q = [[c0, r0]]; let end = -1;
    for (let i = 0; i < q.length; i++) { const [c, r] = q[i]; if (goal(c, r)) { end = r * 16 + c; break; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (r + b) * 16 + c + a; if (!S.isSolid(c + a, r + b) && !prev.has(n)) { prev.set(n, r * 16 + c); q.push([c + a, r + b]); } } }
    if (end < 0) return null; const out = []; for (let n = end; n >= 0; n = prev.get(n)) out.unshift([n % 16, (n / 16) | 0]); return out;
  }
  return function (p, g, dt) {
    for (const ch of g.chefs) {
      const m = mem[ch.id] || (mem[ch.id] = { wait: 0, press: 0 }), o = p[ch.id]; Object.assign(o, { x: 0, y: 0, grab: false, action: false, dash: false, max: false }); m.wait -= dt;
      if (opts.maxMode && g.meter >= 1 && g.maxT <= 0 && !ch.prev.max) o.max = true;
      if (ch.prev.grab || m.wait > 0) continue;
      const plan = MAX.sim.plan(ch, opts.greed); if (!plan) continue;
      const tgt = plan.st || plan.loose, tx = tgt.x, ty = tgt.y;
      if (plan.loose) {
        if (ch.loose === tgt) { o.grab = true; m.wait = opts.react; continue; }
        const w = path(g, ch, (c, r) => c === Math.floor((tx - 160) / 80) && r === Math.floor((ty - 260) / 80)), n = w && w.length > 1 ? [200 + w[1][0] * 80, 300 + w[1][1] * 80] : [tx, ty], d = Math.hypot(n[0] - ch.x, n[1] - ch.y) || 1; o.x = (n[0] - ch.x) / d; o.y = (n[1] - ch.y) / d; continue;
      }
      const w = path(g, ch, (c, r) => Math.abs(c - tgt.col) + Math.abs(r - tgt.row) === 1); if (!w) continue;
      const last = w[w.length - 1], cx = 200 + last[0] * 80, cy = 300 + last[1] * 80;
      if (w.length > 1) { const n = [200 + w[1][0] * 80, 300 + w[1][1] * 80]; let dx = n[0] - ch.x, dy = n[1] - ch.y; const cur = [200 + w[0][0] * 80, 300 + w[0][1] * 80]; if (w[1][0] !== w[0][0]) dy = Math.abs(cur[1] - ch.y) > 10 ? (cur[1] - ch.y) * 3 : 0; else dx = Math.abs(cur[0] - ch.x) > 10 ? (cur[0] - ch.x) * 3 : 0; const d = Math.hypot(dx, dy) || 1; o.x = dx / d; o.y = dy / d; if (w.length > 4 && ch.dashCd <= 0 && opts.react < 0.2) o.dash = true; continue; }
      const fx = tgt.col - last[0], fy = tgt.row - last[1]; const off = fx ? ty - ch.y : tx - ch.x; // line up, then face it
      if (Math.abs(off) > 16) { if (fx) { o.y = Math.sign(off); o.x = 0; } else { o.x = Math.sign(off); o.y = 0; } continue; }
      if (ch.fx * fx + ch.fy * fy < 0.9 || ch.target !== tgt) { o.x = fx; o.y = fy; if (plan.act !== 'action' || tgt.fire <= 0) continue; if (ch.fx * fx + ch.fy * fy < 0.9) continue; }
      if (plan.act === 'action') { o.action = true; continue; }
      if (plan.act === 'wait') continue;
      o.grab = true; m.wait = opts.react;
    }
    return p;
  };
};
