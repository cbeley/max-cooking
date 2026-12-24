// Loads the whole built game without a browser and hands back a fresh MAX.
// This is the ONLY file that knows how Node tests and tools start the game. It runs the same script as dist/max-cooking.html,
// and builds it first when the source has changed.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { ensureBuilt } from '../../tools/build.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const BUNDLE = (await ensureBuilt()).replace(/html$/, 'js');
const SCRIPT = new vm.Script(fs.readFileSync(BUNDLE, 'utf8'), { filename: BUNDLE });

/**
 * Source text of some layers of the game (folders of src/), for checks that can only be made by reading code.
 * sourceOf('ui', 'render'), or sourceOf('sim', { except: ['mods.js'] })
 */
export function sourceOf(...layers) {
  const { except = [] } = typeof layers.at(-1) === 'object' ? layers.pop() : {};
  return layers
    .flatMap((layer) => fs.readdirSync(path.join(ROOT, 'src', layer), { recursive: true }).map((f) => `src/${layer}/${f}`))
    .filter((f) => f.endsWith('.js') && !except.includes(path.basename(f)))
    .sort()
    .map(read)
    .join('\n');
}
const LAYERS = ['core', 'content', 'sim', 'art', 'render', 'audio', 'ui', 'app'].filter((l) => fs.existsSync(path.join(ROOT, 'src', l)));

/** Event names the game can send, found in the code. */
export function emittedEvents() {
  const src = sourceOf(...LAYERS);
  return new Set([...src.matchAll(/\bemit\(\s*['"]([a-z_]+)['"]/g)].map((m) => m[1]));
}

/** Event names that audio, effects, UI and renderer listen to, once everything is wired up. */
export function listenedEvents(MAX) {
  if (MAX.music && MAX.music.init) {
    // the music director subscribes with a regex-readable on('name') when a real AudioContext starts, which we do not have here
    const body = sourceOf('audio');
    for (const m of body.matchAll(/\bon\('([a-z_]+)'/g)) if (!MAX._subs[m[1]]) MAX._subs[m[1]] = [];
  }
  return Object.keys(MAX._subs)
    .filter((e) => e !== '*')
    .sort();
}

// ---- Browser stand-ins -----------------------------------------------------------------------------------------
const num = (v) => typeof v !== 'number' || Number.isFinite(v);
/** A 2D context that draws nothing but is as strict as a browser about bad numbers. With `log`, records every call. */
export function makeContext(log) {
  const state = {
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      fillStyle: '#000',
      strokeStyle: '#000',
      lineWidth: 1,
      font: '10px sans-serif',
    },
    stack = [];
  const gradient = () => ({
    addColorStop(at, colour) {
      if (!(at >= 0 && at <= 1)) throw new RangeError('addColorStop outside 0..1: ' + at);
      if (log) log.push(['stop', at, colour]);
    },
  });
  const special = {
    save() {
      stack.push(Object.assign({}, state));
    },
    restore() {
      if (stack.length) Object.assign(state, stack.pop());
    },
    measureText: (s) => ({ width: String(s).length * (parseFloat(/([\d.]+)px/.exec(state.font)?.[1]) || 10) * 0.6 }),
    createLinearGradient: gradient,
    createRadialGradient: gradient,
    createConicGradient: gradient,
    createPattern: () => ({ setTransform() {} }),
    getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    getLineDash: () => [],
    isPointInPath: () => false,
    arc(x, y, r) {
      if (r < 0) throw new RangeError('arc with negative radius ' + r);
    },
    ellipse(x, y, a, b) {
      if (a < 0 || b < 0) throw new RangeError('ellipse with negative radius ' + a + ',' + b);
    },
  };
  const fns = new Map();
  return new Proxy(state, {
    get(_, k) {
      if (typeof k === 'symbol') return undefined;
      if (k in state) return state[k];
      if (!fns.has(k))
        fns.set(k, (...a) => {
          const bad = a.findIndex((v) => !num(v));
          if (bad >= 0) throw new TypeError(`canvas ${k}() got ${a[bad]} as argument ${bad + 1}`);
          if (log)
            log.push([
              k,
              ...a.map((v) => (v && typeof v === 'object' && !Array.isArray(v) ? v.steps || '[object]' : v)),
            ]);
          return special[k] ? special[k](...a) : undefined;
        });
      return fns.get(k);
    },
    set(_, k, v) {
      if (!num(v)) throw new TypeError(`canvas ${String(k)} set to ${v}`);
      state[k] = v;
      if (log) log.push([k, v && typeof v === 'object' ? '[object]' : v]);
      return true;
    },
  });
}
/** Path2D stand-in that remembers its steps, so drawings made from different paths are seen as different. */
class FakePath {
  constructor(from) {
    this.steps = from ? [typeof from === 'string' ? from : from.steps.slice()] : [];
  }
}
for (const step of 'moveTo lineTo bezierCurveTo quadraticCurveTo arc arcTo ellipse rect roundRect closePath addPath'.split(
  ' ',
)) {
  FakePath.prototype[step] = function (...a) {
    if (!a.every(num)) throw new TypeError(`Path2D ${step}() got ${a}`);
    this.steps.push([step, ...a]);
  };
}
function makeElement(tag) {
  let ctx = null;
  return {
    tagName: tag,
    style: {},
    width: 300,
    height: 150,
    getContext: () => (ctx = ctx || makeContext()),
    addEventListener() {},
    removeEventListener() {},
    appendChild() {},
    setAttribute() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1600, height: 900 }),
    toDataURL: () => 'data:,',
  };
}
/** localStorage stand-in. `blocked`: every use throws, as in some private windows. `full`: reading works, writing throws. */
export function makeStorage(initial = {}, { blocked, full } = {}) {
  const m = new Map(Object.entries(initial)),
    stop = () => {
      throw new Error('SecurityError: storage is blocked');
    };
  if (blocked) return { getItem: stop, setItem: stop, removeItem: stop, clear: stop, data: m };
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => {
      if (full) throw new Error('QuotaExceededError');
      m.set(k, String(v));
    },
    removeItem: (k) => m.delete(k),
    clear: () => m.clear(),
    data: m,
  };
}
const seeded = (s) => () => (s = (Math.imul(s, 48271) >>> 0) % 2147483647 || 1) / 2147483647;

/**
 * Start a fresh copy of the game. Nothing is shared between copies.
 * @param {object} [o]
 * @param {object} [o.storage]    from makeStorage(); `null` = the browser refuses even to hand over localStorage
 * @param {boolean} [o.reactions] let the UI and effects react to events (they also run the 3-2-1 countdown). Default false: pure simulation
 * @param {number} [o.noise]      seed for Math.random, which the simulation itself must never use
 * @param {Array} [o.gamepads]    what navigator.getGamepads() returns
 * Any console.error inside the game throws, so a hidden error always fails the test.
 */
export function loadGame(o = {}) {
  const listeners = {},
    listen = (e, f) => (listeners[e] = listeners[e] || []).push(f),
    storage = o.storage === undefined ? makeStorage() : o.storage,
    canvas = makeElement('canvas');
  const win = {
    console: {
      log() {},
      debug() {},
      info() {},
      warn() {},
      error(...a) {
        const e = a.find((x) => x && x.stack);
        throw new Error('console.error: ' + a.map((x) => (x && x.message) || x).join(' ') + (e ? '\n' + e.stack : ''));
      },
    },
    document: {
      readyState: 'complete',
      hidden: false,
      createElement: makeElement,
      getElementById: (id) => (id === 'game' ? canvas : null),
      querySelector: () => null,
      addEventListener: listen,
      body: makeElement('body'),
      documentElement: makeElement('html'),
    },
    navigator: { userAgent: 'test', getGamepads: () => o.gamepads || [] },
    location: { search: '', href: 'file:///index.html', protocol: 'file:' },
    innerWidth: 1600,
    innerHeight: 900,
    devicePixelRatio: 1,
    performance: { now: () => 0 },
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    setTimeout: () => 0,
    clearTimeout() {},
    setInterval: () => 0,
    clearInterval() {},
    addEventListener: listen,
    removeEventListener() {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    URLSearchParams,
    Path2D: FakePath,
  };
  win.window = win.self = win;
  if (storage) win.localStorage = storage;
  else
    Object.defineProperty(win, 'localStorage', {
      get() {
        throw new Error('SecurityError: no storage here');
      },
    });
  vm.createContext(win);
  win.Math = vm.runInContext('Math', win);
  win.Math.random = seeded(o.noise || 12345);
  SCRIPT.runInContext(win);
  const MAX = win.MAX;
  if (MAX.season) MAX.season.force(o.season || false); // MAX CHRISTMAS goes by the date; tests never do (MAX-141)
  MAX.headless = !o.reactions;
  MAX.manual = true;
  MAX.game.mode = 'title';
  Object.defineProperty(MAX, '__window', { value: win });
  Object.defineProperty(MAX, '__fire', {
    value: (type, ev) => {
      for (const f of listeners[type] || []) f(Object.assign({ preventDefault() {} }, ev));
    },
  });
  return MAX;
}
