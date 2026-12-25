// Art core: registries, helpers, sprite cache, safe wrappers. Owner: manager.
(function () {
  'use strict';
  const MAX = (window.MAX = window.MAX || {});
  const OUT = '#2b1030';
  const art = (MAX.art = {
    OUT, food: {}, dish: {}, station: {}, customer: {}, boss: {}, icon: {},
    chef: null, floor: null, backdrop: null,
    /** Fill + outline the current path. */
    ink(c, fill, lw) {
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (lw !== 0) { c.lineWidth = lw || 4; c.strokeStyle = OUT; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
    },
    blob(c, x, y, rx, ry, fill, lw, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); art.ink(c, fill, lw); },
    rr(c, x, y, w, h, r, fill, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); art.ink(c, fill, lw); },
    poly(c, pts, fill, lw) { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); art.ink(c, fill, lw); },
    /** Un-outlined hard highlight. */
    shine(c, x, y, rx, ry, rot, a) { c.save(); c.globalAlpha *= a == null ? 0.65 : a; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.restore(); },
    /** Lighten (>0) or darken (<0) a #rrggbb colour. */
    shade(hex, k) {
      const n = parseInt(hex.slice(1), 16), t = k < 0 ? 0 : 255, a = Math.abs(k);
      const f = (v) => Math.round(v + (t - v) * a);
      return '#' + ((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1);
    },
    /** Deterministic RNG so cached art never shimmers. */
    rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); },
  });
  const cache = new Map(), warned = new Set();
  const warn = (k, e) => { if (!warned.has(k)) { warned.add(k); if (e) console.error('[art]', k, e); else console.debug('[art] missing', k); } };
  // MAX-081: the bitmaps are the memory, not the entries (a 512 px sprite is 1 MB), so the cache is capped by pixels, least recently used first.
  // Eviction only runs when a new sprite pushes it over, and drops to 75% at once, so it is a rare hiccup-free batch, never a per-frame cost.
  const BUDGET_PX = 16 * 1048576, MAX_N = 900; let tick = 0, total = 0;
  const evict = () => {
    const all = [...cache]; all.sort((a, b) => a[1].u - b[1].u);
    for (const [k, v] of all) { if (total <= BUDGET_PX * 0.75 && cache.size <= MAX_N * 0.75) break; cache.delete(k); total -= v.width * v.height; v.width = v.height = 0; }
  };
  /** Draw fn (in a box×box space) scaled to `size` px through an offscreen cache. */
  MAX.sprite = function (ctx, key, box, size, fn) {
    const res = Math.min(512, Math.ceil((size * (MAX.pixelRatio || 2)) / 32) * 32), k = key + '@' + res;
    let cv = cache.get(k);
    if (!cv) {
      cv = document.createElement('canvas'); cv.width = cv.height = res;
      const c = cv.getContext('2d'); c.translate(res / 2, res / 2); c.scale(res / box, res / box);
      try { fn(c); } catch (e) { warn(key, e); }
      total += res * res; cv.u = ++tick; cache.set(k, cv);
      if (total > BUDGET_PX || cache.size > MAX_N) evict();
    } else cv.u = ++tick;
    ctx.drawImage(cv, -size / 2, -size / 2, size, size);
  };
  MAX.clearSprites = () => { cache.clear(); total = 0; };
  MAX.spriteCount = () => cache.size;
  MAX.spriteStats = () => { let px = 0; const by = {}; for (const [k, v] of cache) { px += v.width * v.height; by[v.width] = (by[v.width] || 0) + 1; } return { n: cache.size, MB: +((px * 4) / 1048576).toFixed(1), by }; };
  const fallback = (c, label, color, r) => {
    art.blob(c, 0, 0, r, r, color || '#f5a'); c.fillStyle = '#fff'; c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.fillText(String(label).slice(0, 9), 0, 5);
  };
  MAX.drawFood = function (ctx, ing, state, size, o) {
    const burnt = !!(o && o.burnt);
    MAX.sprite(ctx, 'food/' + ing + '/' + state + (burnt ? '/burnt' : ''), 116, size * 1.16, (c) => {
      const f = art.food[ing];
      if (f) f(c, state, o || {}); else { warn('food/' + ing); const d = MAX.INGREDIENTS && MAX.INGREDIENTS[ing]; fallback(c, ing, d && d.color, 40); }
      if (burnt) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(22,12,18,.82)'; c.fillRect(-60, -60, 120, 120); }
    });
  };
  MAX.drawDish = function (ctx, id, size, o) {
    MAX.sprite(ctx, 'dish/' + id, 136, size * 1.14, (c) => { const f = art.dish[id]; if (f) f(c, o || {}); else { warn('dish/' + id); fallback(c, id, '#fff', 52); } });
  };
  MAX.drawIcon = function (ctx, name, size) {
    MAX.sprite(ctx, 'icon/' + name, 72, size * 1.125, (c) => { const f = art.icon[name]; if (f) f(c); else { warn('icon/' + name); fallback(c, name, '#86f', 28); } });
  };
  const live = (kind, get, fb) => (MAX['draw' + kind] = function (ctx, id, o) {
    const f = get(id); ctx.save();
    try { if (f) f(ctx, o || {}); else { warn(kind + '/' + id); fb(ctx, id); } } catch (e) { warn(kind + '/' + id, e); }
    ctx.restore();
  });
  live('Station', (id) => art.station[id], (c, id) => { art.rr(c, -38, -38, 76, 76, 8, '#b9a'); c.fillStyle = '#000'; c.font = '14px sans-serif'; c.textAlign = 'center'; c.fillText(id, 0, 4); });
  live('Customer', (id) => art.customer[id], (c, id) => { c.translate(0, -50); fallback(c, id, '#6bf', 45); });
  live('Boss', (id) => art.boss[id], (c, id) => { c.translate(0, -110); fallback(c, id, '#e44', 110); });
  live('Chef', () => art.chef, (c, id) => { c.translate(0, -45); fallback(c, 'chef' + id, '#fa3', 36); });
  MAX.drawFloor = function (ctx, world) {
    const pr = Math.min(2, MAX.pixelRatio || 1), k = 'floor/' + world + '@' + pr;
    let cv = cache.get(k);
    if (!cv) {
      cv = document.createElement('canvas'); cv.width = 1280 * pr; cv.height = 640 * pr; const c = cv.getContext('2d'); c.scale(pr, pr);
      if (art.floor) { try { art.floor(c, world); } catch (e) { warn(k, e); } } else for (let i = 0; i < 128; i++) { c.fillStyle = (i + (i >> 4)) % 2 ? '#e9d6c0' : '#d9bfa5'; c.fillRect((i % 16) * 80, (i >> 4) * 80, 80, 80); }
      total += cv.width * cv.height; cv.u = ++tick; cache.set(k, cv); if (total > BUDGET_PX) evict();
    } else cv.u = ++tick;
    ctx.drawImage(cv, 0, 0, 1280, 640);
  };
  MAX.drawBackdrop = function (ctx, world, t) {
    if (art.backdrop) { ctx.save(); try { art.backdrop(ctx, world, t); } catch (e) { warn('backdrop/' + world, e); } ctx.restore(); }
    else { ctx.fillStyle = '#3a2250'; ctx.fillRect(0, 0, 1600, 900); }
  };
})();
