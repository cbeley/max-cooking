// MAX-074: the canvas follows the window, but its backing store never goes above 2x the logical 1600x900 (src/app/view.js, MAX-117).
// A 5K screen at full size would draw 5120x2880 (14.7 MP) a frame; capped, it draws 3200x1800 (5.8 MP), which is as sharp as the cached art.
import { describe, expect, test } from 'vitest';
import { loadGame } from '../helpers/load.mjs';

const at = (dpr) => { const MAX = loadGame(); MAX.__window.devicePixelRatio = dpr; return MAX.view; };
describe('render resolution cap (MAX-074)', () => {
  test.each([
    ['5K Retina, full screen (2560x1440 CSS px at 2x)', 2560 / 1600, 2, 2],
    ['4K at 1x', 3840 / 1600, 1, 2],
    ['MacBook Air 13 (1440x900 at 2x)', 1440 / 1600, 2, 1.8],
    ['a small window at 1x', 1280 / 1600, 1, 0.8],
  ])('%s', (_, css, dpr, want) => { expect(at(dpr).scale(css)).toBeCloseTo(want, 5); });
  test('never more than 3200x1800 backing pixels, whatever the screen', () => { for (const dpr of [1, 2, 3]) for (const css of [1, 2, 3, 5]) expect(at(dpr).scale(css) * 1600).toBeLessThanOrEqual(3200); });
});
