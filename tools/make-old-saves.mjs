// Makes the example saves in tests/fixtures/saves from the REAL old game: the code at the git tag `before-modules`
// (the last build before saves had an epoch), run in a browser and played through its own save API.
// usage: node tools/make-old-saves.mjs   (needs the tag; the committed fixtures are what tests use)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { open } from './music-tap.mjs';
import { root } from './music-tap.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'old-game-'));
execFileSync('sh', ['-c', `git archive before-modules | tar -x -C ${JSON.stringify(tmp)}`], { cwd: root });
const SAVES = {
  'opened-once': `MAX.save.commit();`,
  'a-few-shifts': `
    MAX.save.get('settings').music = 0.3; MAX.save.get('settings').sfx = 0.55; MAX.save.get('settings').mute = true; MAX.save.get('settings').reduced = true;
    MAX.progress.record(0, 0, 3, 1840, 'cook'); MAX.progress.record(0, 1, 2, 1200, 'cook'); MAX.progress.addUpgrade('zen'); MAX.progress.addUpgrade('pyro');
    MAX.progress.served('smash', 'max', true); MAX.save.set('difficulty', 'max'); MAX.save.set('players', 2);`,
  'beaten-campaign': `
    for (let w = 0; w < 5; w++) for (let s = 0; s < 3; s++) MAX.progress.record(w, s, 3, 3000 + w * 100 + s, 'max');
    for (const n of ['ZED', 'AAA', 'MAX']) MAX.progress.addEndless({ name: n, score: n === 'ZED' ? 9000 : 500, wave: 7, players: 1 });
    MAX.save.set('difficulty', 'cook');`,
};
const out = {};
for (const [name, code] of Object.entries(SAVES)) {
  const bad = [], { b, pg } = await open(48000, path.relative(root, path.join(tmp, 'index.html')), (t, m) => t === 'error' && bad.push(m));
  await pg.waitForTimeout(400);
  const text = await pg.evaluate((code) => { new Function(code)(); return localStorage.getItem('max-cooking-save'); }, code);
  await b.close(); if (bad.length || !text) throw new Error(name + ': ' + bad.join(' ') + ' ' + text);
  out[name] = text; fs.writeFileSync(path.join(root, 'tests/fixtures/saves', name + '.json'), text + '\n');
  console.log(name, text.length, 'bytes, v =', JSON.parse(text).v);
}
fs.rmSync(tmp, { recursive: true });
