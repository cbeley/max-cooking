// Dev server (app.html) and one-file build of the game. Build with `npm run build` (tools/build.mjs), which also stamps the time and an id into the page.
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

const OUT = 'max-cooking.html';

/** Link preview tags for the copy on GitHub Pages. Only GitHub Actions sets GITHUB_REPOSITORY; other builds stay clean. */
function socialTags(repository) {
  if (!repository) return [];
  const [owner, repo] = repository.split('/');
  const base = `https://${owner}.github.io/${repo}/`;
  const image = `https://raw.githubusercontent.com/${repository}/main/docs/media/social.jpg`;
  const title = 'MAX COOKING';
  const text = 'GOOD. PERFECT. MAX!!! ON FIRE. You decide when to pull it. A free arcade cooking game, right in your browser.';
  const tag = (key, name, content) => ({ tag: 'meta', attrs: { [key]: name, content }, injectTo: 'head' });
  return [
    tag('name', 'description', text),
    tag('property', 'og:type', 'website'),
    tag('property', 'og:title', title),
    tag('property', 'og:description', text),
    tag('property', 'og:url', base),
    tag('property', 'og:image', image),
    tag('property', 'og:image:width', '1600'),
    tag('property', 'og:image:height', '800'),
    tag('property', 'og:image:alt', 'The MAX COOKING logo with Max, Rosa, Encora and five small angry bosses'),
    tag('name', 'twitter:card', 'summary_large_image'),
  ];
}

/**
 * Turns the bundle into one ordinary classic script inside the page, because browsers refuse module files from file://.
 * Output: max-cooking.html (the game) and max-cooking.js (the same script alone, for tools/sheet.html and the Node tests).
 */
function singleFile() {
  return {
    name: 'max-cooking:single-file',
    configureServer(server) {
      // The dev server's front page is app.html; index.html in the root is a finished build.
      server.middlewares.use((req, res, next) => {
        if (req.url === '/favicon.ico') return res.writeHead(204).end();
        req.url = req.url.replace(/^\/(index\.html)?(?=\?|$)/, '/app.html');
        next();
      });
    },
    transformIndexHtml: { order: 'pre', handler: (_, ctx) => (ctx.server ? [] : socialTags(process.env.GITHUB_REPOSITORY)) },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const files = Object.values(bundle), page = bundle['app.html'], code = files.find((f) => f.type === 'chunk')?.code;
        if (!page || !code || files.length !== 2) this.error(`expected one page and one script, got: ${files.map((f) => f.fileName).join(', ')}`);
        if (!code.startsWith('"use strict";')) this.error('the bundle must be strict from its first line (MAX-151): see output.strict below');
        // These would end or confuse an inline script element.
        const bad = /.*(<\/script|<!--).*/i.exec(code);
        if (bad) this.error(`the code contains "${bad[1]}"; split the string so it can be inlined: ${bad[0].slice(0, 200)}`);
        // The recorded instruments (1.6 MB of text) come in a second script after the game, so the title draws while they arrive (MAX-131).
        const late = fs.readFileSync(path.join(import.meta.dirname, 'src/audio/samples.js'), 'utf8');
        if (/<\/script|<!--/i.test(late)) this.error('src/audio/samples.js contains "</script" or "<!--"');
        const html = page.source
          .replace(/<script type="module"[^>]*><\/script>\n?/, '')
          .replace(/<script src="[^"]*samples\.js" data-late[^>]*><\/script>(<!--.*?-->)?\n?/, '')
          .replace(/<!-- The development page.*?-->/, '<!-- BUILT FILE, DO NOT EDIT. It is made from app.html and src/ by `npm run build`; see docs/ARCHITECTURE.md -->')
          .replace('data-build="dev"', () => `data-build="${process.env.MAX_BUILD || ''}"`)
          .replace('</body>', () => `<script>\n${code}</script>\n<script>\n${late}</script>\n</body>`);
        if (/<script[^>]*\ssrc=|<script type="module"|<link[^>]*\shref=/i.test(html.replace(code, '').replace(late, ''))) this.error('the page still loads a separate file');
        for (const name of Object.keys(bundle)) delete bundle[name];
        this.emitFile({ type: 'asset', fileName: OUT, source: html });
        this.emitFile({ type: 'asset', fileName: OUT.replace('.html', '.js'), source: code });
      },
    },
  };
}

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [singleFile()],
  optimizeDeps: { noDiscovery: true }, // no runtime dependencies to pre-bundle
  server: {
    host: '0.0.0.0', // reachable through a published container port
    port: 5173,
    strictPort: true, // a published port must not move; for a second server: npm run dev -- --port 5174
    // Anchored to this folder: agents' worktrees live under .claude/, so '**/.claude/**' would ignore everything there.
    watch: { ignored: ['.claude', 'tracker', 'docs', 'dist', 'tests', 'test-results'].map((d) => `${import.meta.dirname}/${d}/**`) },
  },
  build: {
    outDir: 'dist',
    target: 'esnext', // leave the syntax as we wrote it
    minify: false, // error reports and diffs stay readable
    modulePreload: false,
    rolldownOptions: {
      input: 'app.html',
      treeshake: false, // parts attach themselves to window.MAX, so nothing is safe to drop
      // Strict like the ES modules it is made of (and like the dev server runs them). Without it a function declared inside a block leaks out of
      // its module (Annex B) and can replace another module's function of the same name in the one big script (MAX-151).
      output: { format: 'iife', strict: true },
    },
  },
});
