// The promo page (docs/promo/index.html), published at /promo/ next to the game, the board and the making-of page.
//   node tools/promo.mjs               writes docs/promo/live.js (not tracked), so the page can be opened from the folder with Encora alive
//   node tools/promo.mjs --site DIR    writes the finished page for the website into DIR (pages.yml). Run tools/making-of.mjs --site first
// live.js is the game's own Encora, cast and band (tools/promo-live.js), bundled. Numbers and moments are not counted here:
// the page reads the making-of page's data.js and the board's data.js, so every number on it is one the studio already counts.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  home = path.join(root, 'docs/promo');

/** The live part, as one minified classic script (works from file:// too). */
export async function bundle() {
  const { build } = await import('vite'),
    r = await build({
      configFile: false,
      root,
      logLevel: 'warn',
      build: { write: false, minify: true, target: 'es2022', lib: { entry: path.join(root, 'tools/promo-live.js'), formats: ['iife'], name: 'MAXPROMO', fileName: () => 'live.js' } },
    }),
    code = (Array.isArray(r) ? r[0] : r).output.find((f) => f.type === 'chunk').code;
  return `// Made by tools/promo.mjs from src/art and src/audio. Do not edit.\n${code}`;
}

/** Pictures from docs/media that the page shows. On the website they sit in promo/stills/. */
export const stillsOf = (html) => [...new Set([...html.matchAll(/"\.\.\/media\/([\w.-]+)"/g)].map((m) => m[1]))];

/** The page as the website serves it: links to the published game, board and download, plus link preview tags. */
export function sitePage(html, repository) {
  const [owner, repo] = repository.split('/'),
    base = `https://${owner}.github.io/${repo}/promo/`,
    title = 'MAX COOKING: free, loud, and ready in your browser',
    text = 'Food goes GOOD. Then PERFECT. Then MAX!!! Then it is ON FIRE. You decide when to pull it. A free arcade cooking game with a goddess, a band and five hungry bosses. No ads, no account, MIT.',
    tags = [
      ['name', 'description', text],
      ['property', 'og:type', 'website'],
      ['property', 'og:title', title],
      ['property', 'og:description', text],
      ['property', 'og:url', base],
      ['property', 'og:image', base + 'media/social.jpg'],
      ['property', 'og:image:width', '1200'],
      ['property', 'og:image:height', '630'],
      ['property', 'og:image:alt', 'MAX COOKING: Encora, Goddess of Seconds, grins over a giant PLAY button that says MAX!!!'],
      ['name', 'twitter:card', 'summary_large_image'],
    ].map(([key, name, content]) => `<meta ${key}="${name}" content="${content}">\n`);
  return html
    .replaceAll('"../../index.html" download', '"../max-cooking.html" download')
    .replaceAll('"../../index.html"', '"../"')
    .replaceAll('"../../tracker/board.html"', '"../tracker/"')
    .replaceAll('"../../tracker/data.js"', '"../tracker/data.js"')
    .replaceAll('"../../src/audio/samples.js"', '"samples.js"')
    .replaceAll('"../making-of/index.html', '"../making-of/')
    .replaceAll('"../media/', '"stills/')
    .replace(/<meta name="description"[^>]*>\n/, '')
    .replace('</head>', () => tags.join('') + '</head>');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const code = await bundle(),
    site = process.argv.indexOf('--site');
  if (site > 0) {
    const dir = path.resolve(process.argv[site + 1]),
      html = fs.readFileSync(path.join(home, 'index.html'), 'utf8');
    fs.mkdirSync(path.join(dir, 'stills'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'live.js'), code);
    fs.copyFileSync(path.join(root, 'src/audio/samples.js'), path.join(dir, 'samples.js'));
    fs.cpSync(path.join(home, 'media'), path.join(dir, 'media'), { recursive: true });
    for (const f of stillsOf(html)) fs.copyFileSync(path.join(root, 'docs/media', f), path.join(dir, 'stills', f));
    fs.writeFileSync(path.join(dir, 'index.html'), sitePage(html, process.env.GITHUB_REPOSITORY || 'cbeley/max-cooking'));
    console.log(`promo: page, live.js ${Math.round(code.length / 1024)} KB, ${stillsOf(html).length} stills`);
  } else {
    fs.writeFileSync(path.join(home, 'live.js'), code);
    console.log(`promo: docs/promo/live.js ${Math.round(code.length / 1024)} KB`);
  }
}
