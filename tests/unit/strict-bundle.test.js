// MAX-151: the one-file build is strict, like the ES modules it is made of. In a sloppy script a function declared inside a block also
// becomes a variable of the whole enclosing function (Annex B), so in one big script it could replace another module's function of the
// same name: a block-level tick() in one module once replaced the concert's tick() and the concert never started.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, test } from 'vitest';

const BUNDLE = path.resolve(import.meta.dirname, '../../dist/max-cooking.js');
// Two "modules" in one script, as the bundler joins them: the second declares tick() inside a block.
const JOINED = 'function a() { function tick() { return "concert"; } { if (true) { function tick() { return "clip"; } } } return tick(); } a();';

describe('the built script is strict (MAX-151)', () => {
  test('dist/max-cooking.js starts with "use strict"', () => { expect(fs.readFileSync(BUNDLE, 'utf8').startsWith('"use strict";')).toBe(true); });
  test('why: sloppy, a block-level function replaces the outer one; strict, it stays in its block', () => {
    expect(vm.runInNewContext(JOINED)).toBe('clip');
    expect(vm.runInNewContext('"use strict";' + JOINED)).toBe('concert');
  });
});
