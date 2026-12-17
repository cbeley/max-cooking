// Encora's poster colours: few of them, and they change all at once with her mood. Her skin is always china, never blue.
import { rgb, css, mix } from './ink.js';

const base = { ink: '#2b1030', skin: '#ffecda', skinS: '#ffb896', hair: '#5c1c1f', hairD: '#3a0f1c', hairM: '#94381f', hairH: '#f59038', spot: '#ff3d2e', lip: '#ea2036', gold: '#ffbe38', cloth1: '#fff3e2', cloth2: '#ff3d2e', glove: '#ee2b33', white: '#fffaf0', iris: '#ffb320', lid: '#17897f', lidH: '#5fd6bf', bg: '#128078', bg2: '#0d6a66' };
const WHITE = [255, 255, 255];
export const MOOD_COLOURS = {
  lounge: base,
  sunny: { ...base, bg: '#ffc21f', bg2: '#ffa114', lid: '#ff5a3c', lidH: '#ffb09a' },
  love: { ...base, bg: '#ff8fbc', bg2: '#ff6fa6', hair: '#6b1038', hairD: '#460a2c', hairM: '#b02a5c', hairH: '#ff86ab', spot: '#ff1f6b', lip: '#f0145c', cloth2: '#ff3a7c', glove: '#ff2f76', lid: '#f0508c', lidH: '#ffb3cf', skinS: '#ffb3ae' },
  fire: { ...base, bg: '#e0220e', bg2: '#b3080c', hair: '#3a0a18', hairD: '#220412', hairM: '#9c1a14', hairH: '#ff8a1f', spot: '#f0200e', lip: '#d90f1c', glove: '#c50d1c', lid: '#4a0a1c', lidH: '#d8341c', skinS: '#ffa880', iris: '#ff7a1a' },
  blue: { ...base, bg: '#2d48c9', bg2: '#2036a3', hair: '#1c1e5e', hairD: '#101040', hairM: '#3647ae', hairH: '#9dbcff', lip: '#c43a6a', cloth2: '#4b66f5', glove: '#3f5bea', gold: '#f3d58a', lid: '#7089f2', lidH: '#b9c8ff', skinS: '#f6c2b0' },
  max: { ...base, bg: '#ff4b2e', bg2: '#ff7a1c', hair: '#4a0f3c', hairD: '#2c0828', hairM: '#8c1c5e', hairH: '#ff4f8f', spot: '#ff1f5a', lip: '#f01350', glove: '#ff2a62', cloth2: '#ff2a62', gold: '#ffd02a', lid: '#ff2e74', lidH: '#ffa0c0' },
  pale: { ...base, bg: '#f2e2c4', bg2: '#e6cfa6', lid: '#2aa196', spot: '#ff6a4a' },
  divine: { ...base, bg: '#a3123a', bg2: '#760a2c', hair: '#4c1014', hairD: '#2a0710', hairM: '#a8371a', hairH: '#ffa02e', lid: '#ff2e4a', lidH: '#ffa08c', gold: '#ffc93a' },
};
/** What is under the china: molten gold, gravy and clockwork. */
const EMBER = { ...base, skin: '#ff9a26', skinS: '#e2560e', spot: '#ffe08a', lip: '#b3140f', white: '#fff3c8', iris: '#ff3d2e', lid: '#7a1410', lidH: '#ff6a2a', hairH: '#ffe08a' };
const STAGE = { cloth1: '#6a24b8', cloth2: '#ffd25e', glove: '#ff2f86' };
const KEYS = Object.keys(base);
export const rawPalette = (name, look) => { const m = { ...MOOD_COLOURS[name] || base, ...(look === 'stage' ? STAGE : null) }, o = {}; for (const k of KEYS) o[k] = rgb(m[k]); return o; };
export function blendInto(a, b, k) { for (const q of KEYS) for (let i = 0; i < 3; i++) a[q][i] += (b[q][i] - a[q][i]) * k; }
/** Raw colours to css strings, plus the shades made from them. */
export function cook(r) {
  const o = {}; for (const q of KEYS) o[q] = css(r[q]);
  o.goldS = css(mix(r.gold, [214, 78, 10], 0.55)); o.goldH = css(mix(r.gold, WHITE, 0.7)); o.lipS = css(mix(r.lip, r.ink, 0.35)); o.lipH = css(mix(r.lip, WHITE, 0.62)); o.maw = css(mix(r.ink, r.lip, 0.25)); o.tongue = css(mix(r.lip, r.skin, 0.42));
  o.irisH = css(mix(r.iris, [255, 250, 190], 0.6)); o.irisS = css(mix(r.iris, [170, 50, 0], 0.6)); o.gloveS = css(mix(r.glove, r.ink, 0.34)); o.gloveH = css(mix(r.glove, WHITE, 0.45)); o.clothS = css(mix(r.cloth2, r.ink, 0.35)); o.blush = css(mix(r.spot, r.skin, 0.42)); o.lidS = css(mix(r.lid, r.ink, 0.45)); o.skinH = css(mix(r.skin, WHITE, 0.65)); o.fold = css(mix(r.skinS, r.ink, 0.3)); o.whiteS = css(mix(r.white, r.ink, 0.22)); o.tear = '#8fe9ff';
  return o;
}
export const ember = cook(Object.fromEntries(KEYS.map((k) => [k, rgb(EMBER[k])]))); ember.molten = true;
/** The afterimage: a print of her in two inks, half a second late. */
export function ghostPalette(r) {
  const a = css(mix(r.bg, r.bg2, 0.5)), d = css(mix(r.bg2, r.ink, 0.45)), m = css(mix(r.bg, WHITE, 0.38)), o = cook(r);
  for (const k of ['skin', 'white', 'cloth1', 'irisH', 'goldH', 'lipH', 'skinH', 'tear', 'lidH', 'gloveH']) o[k] = m;
  for (const k of ['skinS', 'gold', 'iris', 'irisS', 'lid', 'goldS', 'tongue', 'cloth2', 'blush', 'hairM', 'hairH', 'whiteS', 'spot', 'lidS', 'fold']) o[k] = a;
  for (const k of ['hair', 'hairD', 'ink', 'lip', 'lipS', 'maw', 'glove', 'gloveS', 'clothS']) o[k] = d;
  o.ghost = true; return o;
}
