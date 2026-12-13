// Dev server and one-file build for the classic-script game. index.html in the repository root stays the source of truth.
import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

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
 * Puts every `<script src="...">` of index.html inside the page, in the same order, so the result is one file that runs
 * from file://. The code is copied unchanged. A missing script stops the build.
 */
function singleFile() {
  let root;
  return {
    name: 'max-cooking:single-file',
    apply: 'build',
    configResolved(config) { root = config.root; },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const page = html.replace(/<script src="([^"]+)"><\/script>/g, (_, src) => {
          const code = fs.readFileSync(path.join(root, src), 'utf8');
          // These would end or confuse an inline script element.
          if (/<\/script|<!--/i.test(code)) throw new Error(`${src} contains "</script" or "<!--"; split the string so it can be inlined`);
          return `<script>/* ${src} */\n${code}\n</script>`;
        });
        return { html: page, tags: socialTags(process.env.GITHUB_REPOSITORY) };
      },
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const page = bundle['index.html'];
        if (!page) this.error('the build produced no index.html');
        if (/<script[^>]*\ssrc=|<link[^>]*\shref=/i.test(page.source)) this.error('the page still loads a separate file');
        page.fileName = OUT;
        const extra = Object.values(bundle).filter((f) => f !== page).map((f) => f.fileName);
        if (extra.length) this.error(`expected one output file, also got: ${extra.join(', ')}`);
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
    watch: { ignored: ['.claude', 'tracker', 'docs', 'tests', 'test-results'].map((d) => `${import.meta.dirname}/${d}/**`) },
  },
  build: { outDir: 'dist', emptyOutDir: true },
});
