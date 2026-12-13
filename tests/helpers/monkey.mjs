// Random but repeatable button presses, for tests that try to break the game.
export const makeRandom = (seed) => {
  let s = (seed * 7919 + 17) % 2147483647 || 1;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
};

/** Holds random directions and buttons for random times. `player` (see player.mjs), if given, takes over for a while now and then, so the kitchen gets into real situations. */
export function makeMonkey(seed, player, share = 0.5) {
  const rnd = makeRandom(seed),
    hands = [0, 1].map(() => ({ left: 0, sensible: false, pad: {} }));
  return (p, g, dt) => {
    const good = player ? player(p, g, dt) : [];
    return g.chefs.map((ch, i) => {
      const h = hands[i];
      if (--h.left <= 0) {
        h.sensible = !!player && rnd() < share;
        h.left = h.sensible ? 60 + rnd() * 400 : 1 + rnd() * 45;
        const a = rnd() * Math.PI * 2,
          still = rnd() < 0.2;
        h.pad = {
          x: still ? 0 : Math.round(Math.cos(a) * 10) / 10,
          y: still ? 0 : Math.round(Math.sin(a) * 10) / 10,
          grab: rnd() < 0.4,
          action: rnd() < 0.3,
          dash: rnd() < 0.2,
          max: rnd() < 0.1,
        };
      }
      return h.sensible ? good[i] : h.pad;
    });
  };
}
