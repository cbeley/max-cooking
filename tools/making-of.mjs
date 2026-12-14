// Data for the making-of page (docs/making-of/index.html): the moments plus numbers counted here, so nobody types them.
//   node tools/making-of.mjs               writes docs/making-of/data.js. `node tools/build.mjs --release` does this too
//   node tools/making-of.mjs --site DIR    also writes the finished page for the website into DIR (pages.yml)
// The page must also work by double click, where a browser may not read a .json file; hence a script beside it, like the board's data.js.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  home = path.join(root, 'docs/making-of');

/** Width and height of a WebP picture, so the page can keep its place free while it loads. */
export function webpSize(file) {
  const b = fs.readFileSync(file),
    kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (kind === 'VP8L') return [(b.readUInt32LE(21) & 0x3fff) + 1, ((b.readUInt32LE(21) >> 14) & 0x3fff) + 1];
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  throw new Error(`${path.relative(root, file)} is not a WebP picture`);
}

/** The moments, checked, with the pictures' sizes added. A mistake in the file stops the build with a plain message. */
export function readMoments(text = fs.readFileSync(path.join(home, 'moments.json'), 'utf8')) {
  const { moments } = JSON.parse(text);
  for (const m of moments) {
    const wrong = (why) => {
      throw new Error(`moments.json, "${m.title || m.when}": ${why}`);
    };
    if (!/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(m.when || '')) wrong('`when` must look like 2026-12-11 23:22');
    for (const key of ['title', 'studio', 'tag']) if (!m[key]) wrong(`\`${key}\` is missing`);
    for (const [key, file] of [['image', m.image], ['sticker', m.sticker && `media/stickers/${m.sticker}.webp`]]) {
      if (!file) continue;
      if (!fs.existsSync(path.join(home, file))) wrong(`there is no ${file}`);
      m[key] = { src: file, size: webpSize(path.join(home, file)) };
    }
  }
  return moments;
}

const minutes = (when) => Date.parse(when.replace(' ', 'T') + 'Z') / 60000;
const pacific = (date) => new Date(date).toLocaleString('sv-SE', { timeZone: 'America/Los_Angeles' }).slice(0, 16);

/** Everything here is counted. What cannot be counted (a zip without git, a shallow clone) is left out. */
async function countNumbers(moments) {
  const list = [],
    add = (value, label, small) => list.push({ value: value.toLocaleString('en-US'), label, small }),
    whens = moments.map((m) => m.when).sort(),
    git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  add(Math.round((minutes(whens.at(-1)) - minutes(whens[0])) / 60), 'hours', 'from the first message to the latest moment, sleep included');
  try {
    if (git('rev-parse', '--is-shallow-repository') === 'false') {
      const late = Math.round((minutes(pacific(git('log', '--max-parents=0', '--format=%aI').split('\n').at(-1))) - minutes(whens[0])) / 60);
      add(+git('rev-list', '--count', 'HEAD'), 'commits', `merges included. The first one came ${late} hours late`);
    }
  } catch {
    /* no git here */
  }
  const issues = fs
      .readdirSync(path.join(root, 'tracker/issues'))
      .filter((f) => f.endsWith('.md'))
      .map((f) => fs.readFileSync(path.join(root, 'tracker/issues', f), 'utf8').split('\n---')[0]),
    points = (some) => some.reduce((n, text) => n + (+/^points: *(\d+)/m.exec(text)?.[1] || 0), 0),
    done = issues.filter((text) => /^status: *done/m.test(text));
  add(points(done), 'story points done', `of ${points(issues)} on the board`);
  add(done.length, 'issues closed', `${issues.length - done.length} still open`);
  const { loadGame } = await import('../tests/helpers/load.mjs'),
    { art, music } = loadGame();
  add(music.tracks.length, 'songs', 'by a composer who cannot hear');
  add(Object.keys(art.customer).length + Object.keys(art.boss).length + art.chefNames.length, 'characters drawn', 'chefs, customers and bosses, all by code');
  const code = fs.readdirSync(path.join(root, 'src'), { recursive: true }).filter((f) => f.endsWith('.js'));
  add(code.reduce((n, f) => n + (fs.readFileSync(path.join(root, 'src', f), 'utf8').match(/raccoon/gi) || []).length, 0), 'raccoons', 'in the source code. We check');
  return list;
}

export const dataScript = (data) => `// Made by tools/making-of.mjs from moments.json. Do not edit.\nwindow.MAKING_OF = ${JSON.stringify(data, null, 1)};\n`;

/** The page as the website serves it: links to the published game and board, plus link preview tags. */
export function sitePage(html, repository) {
  const [owner, repo] = repository.split('/'),
    base = `https://${owner}.github.io/${repo}/making-of/`,
    text = 'One client with a lot of capital letters and a crew of AI agents that cannot hear music. Every quote is real.',
    tags = [
      ['property', 'og:type', 'article'],
      ['property', 'og:title', 'Our EPIC journey to creating MAX COOKING'],
      ['property', 'og:description', text],
      ['property', 'og:url', base],
      ['property', 'og:image', base + 'media/social.jpg'],
      ['property', 'og:image:width', '1200'],
      ['property', 'og:image:height', '630'],
      ['property', 'og:image:alt', 'Our EPIC journey to creating MAX COOKING, with chefs Max and Rosa, Bandit the fox and a golden taco'],
      ['name', 'twitter:card', 'summary_large_image'],
    ].map(([key, name, content]) => `<meta ${key}="${name}" content="${content}">\n`);
  return html
    .replaceAll('"../../index.html"', '"../"')
    .replaceAll('"../../tracker/board.html"', '"../tracker/"')
    .replace('</head>', () => tags.join('') + '</head>');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const moments = readMoments(),
    data = { numbers: await countNumbers(moments), moments },
    site = process.argv.indexOf('--site');
  fs.writeFileSync(path.join(home, 'data.js'), dataScript(data));
  if (site > 0) {
    const dir = path.resolve(process.argv[site + 1]);
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(path.join(home, 'data.js'), path.join(dir, 'data.js'));
    fs.cpSync(path.join(home, 'media'), path.join(dir, 'media'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), sitePage(fs.readFileSync(path.join(home, 'index.html'), 'utf8'), process.env.GITHUB_REPOSITORY || 'cbeley/max-cooking'));
  }
  console.log(`making-of: ${moments.length} moments, ${data.numbers.map((n) => `${n.value} ${n.label}`).join(', ')}`);
}
