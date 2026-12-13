// A plain but competent player for whole-shift tests. Walks with path-finding and presses the real buttons; asks the game's planner what to do next.
// Deliberately separate from src/app/bot.js, so tuning the bots never changes these tests.
const tileX = (c) => 200 + c * 80,
  tileY = (r) => 300 + r * 80;
const blank = () => ({ x: 0, y: 0, grab: false, action: false, dash: false, max: false });

function route(S, ch, isGoal) {
  const c0 = Math.floor((ch.x - 160) / 80),
    r0 = Math.floor((ch.y - 260) / 80),
    from = new Map([[r0 * 16 + c0, -1]]),
    queue = [[c0, r0]];
  for (const [c, r] of queue) {
    if (isGoal(c, r)) {
      const way = [];
      for (let n = r * 16 + c; n >= 0; n = from.get(n)) way.unshift([n % 16, Math.floor(n / 16)]);
      return way;
    }
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const n = (r + dy) * 16 + c + dx;
      if (!S.isSolid(c + dx, r + dy) && !from.has(n)) {
        from.set(n, r * 16 + c);
        queue.push([c + dx, r + dy]);
      }
    }
  }
  return null;
}

/** Returns a function for MAX.input.override. greed: how done food must be before it is pulled. react: seconds between decisions. */
export function makePlayer(MAX, { greed = 1.12, react = 0.25, useMax = true } = {}) {
  const S = MAX.sim,
    wait = [0, 0];
  function decide(ch, g, dt) {
    const o = blank(),
      i = ch.id;
    wait[i] -= dt;
    if (useMax && g.meter >= 1 && g.maxT <= 0 && !ch.prev.max) o.max = true;
    if (ch.prev.grab || wait[i] > 0) return o;
    const job = S.plan(ch, greed);
    if (!job) return o;
    const t = job.st || job.loose,
      press = () => {
        o.grab = true;
        wait[i] = react;
        return o;
      },
      head = (x, y) => {
        const d = Math.hypot(x, y) || 1;
        o.x = x / d;
        o.y = y / d;
        return o;
      };
    if (job.loose) {
      if (ch.loose === t || (ch.loose && Math.hypot(t.x - ch.x, t.y - ch.y) < 40)) return press(); // in a pile, take what is on top
      const way = route(S, ch, (c, r) => c === Math.floor((t.x - 160) / 80) && r === Math.floor((t.y - 260) / 80));
      return way && way.length > 1
        ? head(tileX(way[1][0]) - ch.x, tileY(way[1][1]) - ch.y)
        : head(t.x - ch.x, t.y - ch.y);
    }
    const way =
      route(S, ch, (c, r) => Math.abs(c - t.col) + Math.abs(r - t.row) === 1) ||
      route(S, ch, (c, r) => Math.abs(c - t.col) === 1 && Math.abs(r - t.row) === 1);
    if (!way) return o; // a few counters touch the floor only at a corner
    if (way.length > 1) {
      let dx = tileX(way[1][0]) - ch.x,
        dy = tileY(way[1][1]) - ch.y;
      const offX = tileX(way[0][0]) - ch.x,
        offY = tileY(way[0][1]) - ch.y;
      if (way[1][0] !== way[0][0]) dy = Math.abs(offY) > 10 ? offY * 3 : 0;
      else dx = Math.abs(offX) > 10 ? offX * 3 : 0;
      return head(dx, dy);
    }
    if (way[0][0] !== t.col && way[0][1] !== t.row)
      return ch.target === t && job.act !== 'action' ? press() : head(t.x - ch.x, t.y - ch.y);
    const [c, r] = way[0],
      fx = t.col - c,
      fy = t.row - r,
      off = fx ? t.y - ch.y : t.x - ch.x,
      facing = ch.fx * fx + ch.fy * fy >= 0.9;
    if (Math.abs(off) > 16) return fx ? head(0, off) : head(off, 0);
    if (!facing || ch.target !== t) {
      o.x = fx;
      o.y = fy;
      if (job.act !== 'action' || !(t.fire > 0) || !facing) return o;
    }
    if (job.act === 'action') o.action = true;
    else if (job.act !== 'wait') press();
    return o;
  }
  return (p, g, dt) => g.chefs.map((ch) => decide(ch, g, dt));
}
