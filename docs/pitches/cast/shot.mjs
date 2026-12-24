// Pictures of the cast bench. node docs/pitches/cast/shot.mjs out.png "query" [...]. A query that starts with "page.html?" opens that page.
import { open } from '../final/shot.mjs';
const a = process.argv.slice(2);
for (let i = 0; i < a.length; i += 2) {
  const [page, q] = a[i + 1].includes('.html') ? a[i + 1].split('?') : ['index.html', a[i + 1]], L = await open('docs/pitches/cast/' + page); await L.p.goto(L.url(q)); await L.p.waitForFunction('window.ready', { timeout: 20000 }).catch(() => console.log('not ready'));
  const [w, h] = await L.p.evaluate(() => { const k = document.getElementById('c'); return [k.width, k.height]; }); await L.p.setViewportSize({ width: w, height: h }); await L.p.screenshot({ path: a[i] }); const m = await L.p.evaluate(() => window.msg); if (m) console.log(m); await L.close();
}
