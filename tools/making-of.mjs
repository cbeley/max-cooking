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

/**
 * The studio's sleep schedule (MAX-122, MAX-124). The studio runs on a tank of tokens that refills every five hours; it burns
 * the tank in well under an hour, then waits. How we know when it was awake: every commit, and every client message in
 * moments.json, is a sign of life. Signs closer together than NAP belong to one burst of cooking; a silence of NAP or more
 * is a nap. Why not the fuel logs that tools/fuel.py reads? They are Claude Code's own logs on one Mac, outside the
 * repository, and the website is built on GitHub, where only git exists. Checked on 2026-12-17: the 13 bursts found
 * here started within minutes of the 13 five-hour windows `python3 tools/fuel.py -v` lists.
 * The gauge also logged 3 real "you hit your limit" errors; the rest of the time the studio stopped itself at RED
 * (docs/STUDIO.md), so a nap here means "out of fuel, or saving the last of it", and some nights also "the client is asleep".
 * signs: [{ when: 'YYYY-MM-DD HH:MM' Pacific, say?: commit subject }]
 */
export const NAP = 120;
export function bursts(signs) {
  const list = [];
  for (const s of [...signs].sort((a, b) => (a.when < b.when ? -1 : a.when > b.when ? 1 : 0))) {
    const last = list.at(-1), at = minutes(s.when);
    if (!last || at - last.endAt >= NAP) list.push({ start: s.when, end: s.when, startAt: at, endAt: at, commits: 0, last: '' });
    const b = list.at(-1);
    b.end = s.when;
    b.endAt = at;
    if (s.say != null) {
      b.commits++;
      b.last = s.say;
    }
  }
  return list.map((b, i) => ({ start: b.start, startAt: b.startAt, mins: b.endAt - b.startAt, commits: b.commits, last: b.last, napAfter: list[i + 1] ? list[i + 1].startAt - b.endAt : null }));
}

const days = (min) => Math.round(min / 144) / 10;
const clock = (at) => new Date(at * 60000).toLocaleString('en-US', { timeZone: 'UTC', weekday: 'long', hour: 'numeric', minute: '2-digit' }).replace(',', '');

/** The token maxing numbers, the cooking-versus-napping bar and the log, from the bursts. */
export function tokenMaxing(list) {
  if (list.length < 2) return null;
  const cook = list.reduce((n, b) => n + b.mins, 0),
    naps = list.filter((b) => b.napAfter != null),
    nap = naps.reduce((n, b) => n + b.napAfter, 0),
    long = naps.reduce((a, b) => (b.napAfter > a.napAfter ? b : a)),
    wake = list[list.indexOf(long) + 1],
    mid = [...list.map((b) => b.mins)].sort((a, b) => a - b)[list.length >> 1],
    date = (at) => new Date(at * 60000).toISOString().slice(0, 10),
    on = new Set(list.flatMap((b) => [date(b.startAt), date(b.startAt + b.mins)])),
    stat = (value, label, small) => ({ value: String(value), label, small });
  return {
    stats: [
      stat(on.size, 'active cooking days', 'days on which the kitchen was open at all, even for twenty minutes'),
      stat(days(nap), 'days waiting for the sweet sweet token refresh', `every silence of ${NAP / 60} hours or more, added up. Some of it was the client asleep. We cannot tell which part`),
      stat(Math.round(long.napAfter / 60) + ' h', 'the longest nap', `from ${clock(long.startAt + long.mins)} to ${clock(wake.startAt)}. The kitchen stayed dark the whole time`),
      stat(naps.length, 'times we ran dry and came back', `${list.length} bursts of cooking, ${naps.length} naps in between, ${naps.length} glorious comebacks`),
      stat(mid + ' min', 'from wake-up to empty tank', 'the median burst of cooking. Then: nap'),
    ],
    bar: { cook, nap },
    log: list,
  };
}

/** Every commit and every client message, as signs of life. Null without the full git history (a zip, a shallow clone). */
function signsOf(moments) {
  try {
    const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 << 20 }).trim();
    if (git('rev-parse', '--is-shallow-repository') !== 'false') return null;
    const commits = git('log', '--format=%aI%x09%s').split('\n').map((line) => {
      const [at, ...say] = line.split('\t');
      return { when: pacific(at), say: say.join('\t') };
    });
    return commits.concat(moments.map((m) => ({ when: m.when })));
  } catch {
    return null;
  }
}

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
    signs = signsOf(moments),
    data = { numbers: await countNumbers(moments), tokens: signs && tokenMaxing(bursts(signs)), moments },
    site = process.argv.indexOf('--site');
  fs.writeFileSync(path.join(home, 'data.js'), dataScript(data));
  if (site > 0) {
    const dir = path.resolve(process.argv[site + 1]);
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(path.join(home, 'data.js'), path.join(dir, 'data.js'));
    fs.cpSync(path.join(home, 'media'), path.join(dir, 'media'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), sitePage(fs.readFileSync(path.join(home, 'index.html'), 'utf8'), process.env.GITHUB_REPOSITORY || 'cbeley/max-cooking'));
  }
  console.log(`making-of: ${moments.length} moments, ${data.numbers.concat(data.tokens ? data.tokens.stats : []).map((n) => `${n.value} ${n.label}`).join(', ')}`);
}
