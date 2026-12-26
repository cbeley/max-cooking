// Is the 3D town too heavy for this computer? (MAX-146) Fed the time between drawn frames, it says when the town has run slow for about
// SLOW.for seconds in a row, so the town can draw a smaller picture (index.js RES; never a flat one, MAX-189). No DOM: unit tests feed it numbers.
//   - A gap longer than SLOW.stall (a screen change, a hidden tab, building the town) is not a slow frame: it starts the count again, with grace.
//   - The first SLOW.grace seconds after that do not count either (textures upload, the camera swoops in).
//   - A smoothed frame time over SLOW.limit counts as slow. Fast frames pay the count back twice as fast, so a few hiccups never add up.

export const SLOW = { limit: 40, for: 3, stall: 250, grace: 0.5, smooth: 0.15 }; // ms, s, ms, s, weight of the newest frame

/** A fresh meter. tick(ms) takes the gap since the last drawn frame and returns true once, when the town has been slow long enough. */
export function slowMeter(o = SLOW) {
  let avg = 0, slow = 0, grace = o.grace, done = false;
  return {
    tick(ms) {
      if (done) return false;
      if (!(ms > 0) || ms > o.stall) { avg = 0; slow = 0; grace = o.grace; return false; }
      const s = ms / 1000; if (grace > 0) { grace -= s; return false; }
      avg = avg ? avg + (ms - avg) * o.smooth : ms;
      slow = avg > o.limit ? slow + s : Math.max(0, slow - 2 * s);
      if (slow >= o.for) { done = true; return true; }
      return false;
    },
    get avg() { return avg; }, get slow() { return slow; },
  };
}
