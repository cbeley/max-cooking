// Builds the game into one file that runs by double click: dist/max-cooking.html.
//   node tools/build.mjs             the same as `npm run build`
//   node tools/build.mjs --release   also copies it to index.html in the root and refreshes docs/making-of/data.js. Integrator only, inside the merge commit on main
//   node tools/build.mjs --check     fails when index.html is not what today's source builds. Runs on main only
// The build carries its time and an id made from the source, shown on the title screen: the same id means the same game.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  page = path.join(root, 'dist/max-cooking.html'),
  release = path.join(root, 'index.html');
const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
const stampOf = (html) => /data-build="(\S*) (\w+)"/.exec(html) || [];

/** Short id of everything that goes into the game. */
export function sourceId() {
  const files = fs.readdirSync(path.join(root, 'src'), { recursive: true, withFileTypes: true }).filter((f) => f.isFile()),
    names = files.map((f) => path.relative(root, path.join(f.parentPath, f.name)).replaceAll('\\', '/')).sort(),
    hash = createHash('sha1');
  for (const name of [...names, 'app.html', 'vite.config.mjs', 'package-lock.json']) hash.update(name + '\0').update(read(path.join(root, name)));
  return hash.digest('hex').slice(0, 7);
}

/** Always builds. Returns the page as text. */
export async function buildGame() {
  const { build } = await import('vite'),
    id = sourceId();
  process.env.MAX_BUILD = `${new Date().toISOString().slice(0, 16)}Z ${id}`;
  const { output } = await build({ root, logLevel: 'warn', build: { write: false } });
  fs.mkdirSync(path.dirname(page), { recursive: true });
  for (const { fileName, source } of output.toReversed()) {
    // written beside the target and renamed, so another process never reads half a file; the page comes last
    const file = path.join(path.dirname(page), fileName);
    fs.writeFileSync(`${file}.${process.pid}`, source);
    fs.renameSync(`${file}.${process.pid}`, file);
  }
  return read(page);
}

/** Builds only when the source has changed since the last build, so tests and tools can never look at an old game. Returns the file's path. */
export async function ensureBuilt() {
  if (stampOf(read(page))[2] !== sourceId()) await buildGame();
  return page;
}
/** Vitest calls this once before the tests (vitest.config.mjs). */
export const setup = async () => void (await ensureBuilt());

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const plain = (html) => html.replace(/data-build="[^"]*"/, '');
  if (process.argv.includes('--check')) {
    delete process.env.GITHUB_REPOSITORY; // GitHub's copy has link preview tags; the one in the repository does not
    if (plain(read(release)) !== plain(await buildGame())) {
      console.error('index.html is not the game that src/ builds. Run: node tools/build.mjs --release');
      process.exit(1);
    }
    console.log('index.html is up to date');
  } else {
    const html = await buildGame(),
      [, time, id] = stampOf(html);
    if (process.argv.includes('--release')) {
      fs.writeFileSync(release, html);
      execFileSync(process.execPath, [path.join(root, 'tools/making-of.mjs')], { stdio: 'inherit' });
    }
    console.log(`built ${process.argv.includes('--release') ? 'index.html and ' : ''}dist/max-cooking.html, ${Math.round(html.length / 1024)} KB, ${time} ${id}`);
  }
}
