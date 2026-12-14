// The lost player: somebody who has never played a game, does exactly what the arrow says, and does it slowly.
// Knows nothing about orders, recipes, timing or targets. Looks only at MAX.nextStep, which is what the screen shows.
const tile = (x, y) => [Math.floor((x - 160) / 80), Math.floor((y - 260) / 80)],
  SIDES = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

function firstStep(S, ch, isGoal) {
  const start = tile(ch.x, ch.y),
    from = new Map([[start.join(), null]]),
    queue = [start];
  for (const at of queue) {
    if (isGoal(...at)) {
      let a = at;
      for (let b = from.get(a.join()); b && from.get(b.join()); b = from.get(a.join())) a = b;
      return { there: at === start, next: a };
    }
    for (const [dc, dr] of SIDES) {
      const n = [at[0] + dc, at[1] + dr];
      if (S.isSolid(...n) || from.has(n.join())) continue;
      from.set(n.join(), at);
      queue.push(n);
    }
  }
  return null;
}

/** A function for MAX.input.override. `react`: how old the arrow is by the time they act on it. `rest`: seconds between two presses. */
export function makeLostPlayer(MAX, { react = 0.7, rest = 1 } = {}) {
  const S = MAX.sim,
    eyes = [[], []],
    tired = [0, 0];
  function act(ch, g, dt) {
    const o = { x: 0, y: 0, grab: false, action: false, dash: false, max: false },
      seen = eyes[ch.id],
      n = MAX.nextStep(ch.id);
    tired[ch.id] -= dt;
    seen.push({ t: g.t, n: n && { ...n } });
    while (seen.length > 1 && seen[1].t <= g.t - react) seen.shift();
    const hint = seen[0].t <= g.t - react ? seen[0].n : null;
    if (!hint) return o;
    const [gc, gr] = tile(hint.x, hint.y),
      onto = !hint.station,
      way = firstStep(S, ch, (c, r) => (onto ? c === gc && r === gr : Math.abs(c - gc) + Math.abs(r - gr) === 1));
    if (!way) throw new Error(`the arrow says ${hint.label} at ${gc},${gr}, and nobody can get there`);
    const head = (x, y) => {
      const d = Math.hypot(x, y);
      if (d > 5) Object.assign(o, { x: x / d, y: y / d });
    };
    if (!way.there) {
      const [c, r] = tile(ch.x, ch.y),
        dx = 200 + way.next[0] * 80 - ch.x,
        dy = 300 + way.next[1] * 80 - ch.y;
      if (way.next[0] !== c) head(dx, Math.abs(dy) > 10 ? dy * 3 : 0);
      else if (way.next[1] !== r) head(Math.abs(dx) > 10 ? dx * 3 : 0, dy);
      return o;
    }
    const dx = hint.x - ch.x,
      dy = hint.y - ch.y;
    if (hint.verb === 'run') head(dx, dy);
    else if (hint.verb === 'wait') {
      if (Math.hypot(dx, dy) > 74) head(dx, dy);
    } else if (onto) {
      head(dx, dy);
      if (Math.hypot(dx, dy) < 40 && tired[ch.id] <= 0) press();
    } else {
      const fx = Math.abs(gc - tile(ch.x, ch.y)[0]),
        off = fx ? dy : dx,
        along = fx ? dx : dy;
      if (Math.abs(off) > 14) head(fx ? 0 : off, fx ? off : 0);
      else {
        head(fx ? along : 0, fx ? 0 : along);
        if (hint.verb === 'chop' || hint.verb === 'extinguish') o.action = true;
        else if (Math.abs(along) < 72 && tired[ch.id] <= 0) press();
      }
    }
    function press() {
      o.grab = true;
      tired[ch.id] = rest;
    }
    return o;
  }
  return (p, g, dt) => g.chefs.map((ch) => act(ch, g, dt));
}
