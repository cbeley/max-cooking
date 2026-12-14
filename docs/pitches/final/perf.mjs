// Whole duel frames and story portraits, timed at 1280x720 with the pixels included. node docs/pitches/final/perf.mjs
import { open } from './shot.mjs';
const L = await open('docs/pitches/final/index.html', 1280, 720); await L.p.goto(L.url('f=neutral')); await L.p.waitForFunction('window.ready');
console.log(JSON.stringify(await L.p.evaluate(async () => {
  const R = await import('/src/modes/one-more-second/rules.js'), M = await import('/src/modes/one-more-second/index.js'), cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720; const c = cv.getContext('2d', { alpha: false, willReadFrequently: true }), res = {};
  const time = (name, n, fn) => { const T = []; for (let i = 0; i < n; i++) { const a = performance.now(); fn(i); c.getImageData(5, 5, 1, 1); if (i > 20) T.push(performance.now() - a); } T.sort((a, b) => a - b); res[name] = `median ${T[T.length >> 1].toFixed(1)}  95% ${T[Math.floor(T.length * 0.95)].toFixed(1)}`; };
  for (const sauce of [0, 2, 5]) { const g = R.newDuel({ seed: 5, sauce }); R.button(g); time('duel, sauce ' + sauce, 600, () => { R.tick(g, 1 / 60); c.setTransform(0.8, 0, 0, 0.8, 0, 0); M.draw(c, g); }); }
  let t = 0; const bg = () => { c.setTransform(0.8, 0, 0, 0.8, 0, 0); c.fillStyle = '#128078'; c.fillRect(0, 0, 1600, 900); };
  const st = (name, o) => { let m = 0; time('story, ' + name, 480, (i) => { t += 1 / 60; if (i % 60 === 0) m++; bg(); c.save(); c.translate(800, 880); lab.portrait(c, { t, mood: lab.encora.MOODS[m % 8], talk: (i % 20) / 20, ...o }); c.restore(); }); }; st('all moods', {}); st('no halo', { halo: false }); st('no ghost', { ghost: 0 }); st('neither', { ghost: 0, halo: false }); st('stage', { look: 'stage' }); st('apron', { look: 'apron' });
  return res;
}), null, 1)); await L.close();
