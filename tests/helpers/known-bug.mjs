import { test } from 'vitest';
/** A test for a bug that is filed but not fixed. It is expected to fail. The moment the bug is fixed this turns red: change `knownBug('MAX-000', ` to `test(` and it guards the fix. */
export const knownBug = (issue, name, fn) => test.fails(`${name} [known bug ${issue}]`, fn);
