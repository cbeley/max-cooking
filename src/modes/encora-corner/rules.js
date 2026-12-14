// ENCORA IN THE CORNER, what she thinks of your cooking. Logic only, no drawing: events go in, faces, short lines and sauce come out.
// Every MAX!!! pull is a drink to her: every third one adds a step of sauce, up to 4 in this small size. A new shift starts her sober.
import { create } from '../../art/encora/index.js';
import { deal } from '../../art/encora/rig.js';

/** Short enough for a small bubble. Two things at most, as ever. */
export const SAYS = {
  start: ['Surprise me.', 'I am watching. Twice.', 'Cook, darling.'],
  ready: ['One more second...', 'Wait for MAX.', 'Not yet. Not YET.'],
  risky: ['It is at MAX! Grab it!', 'Now, darling. NOW!'],
  max: ['MAX! Yes! YES!', 'Again! Again!', 'Be still, my gravy.'],
  perfect: ['Perfect. How safe.', 'Nearly brave.'],
  burnt: ['Crispy. Both sides.', 'I have done worse.', 'That was dinner.'],
  fire: ['FIRE! FIRE! Twice!', 'Is it warm in here?'],
  combo: ['Do not stop!', 'Who ARE you?', 'I feel faint.'],
  taco: ['TACO TIME!', 'Two tacos. One me.'],
  tacoIn: ['Golden taco! Catch!', 'Catch that taco!'],
  serve: ['Seconds, please!', 'Is that for me?', 'Divine.'],
  lost: ['They left? Rude.', 'Their loss. Twice.'],
  wrong: ['Not that one, love.', 'I would eat it.'],
  maxstart: ['MAXIMUM COOKING!', 'Ooh, hold my boat.'],
  end: ['Encore! Encore!', 'Same time tomorrow?'],
};
/** What she does: [importance, face, seconds, words, chance of words]. A bigger thing interrupts a smaller one, never the other way round. */
export const ACTS = {
  start: [2, 'wink', 1.6, 'start', 1], ready: [1, 'tempt', 1.3, 'ready', 0.35], risky: [1, 'hunger', 1.2, 'risky', 0.4], max: [4, 'thrilled', 1.7, 'max', 0.8], perfect: [2, 'tossed', 1.1, 'perfect', 0.3], burnt: [5, 'scandal', 1.8, 'burnt', 1], fire: [5, 'mindblown', 2, 'fire', 1],
  combo: [4, 'meme', 1.7, 'combo', 1], taco: [6, 'feral', 2.6, 'taco', 1], tacoIn: [5, 'reach', 2, 'tacoIn', 1], serve: [3, 'bliss', 1.4, 'serve', 0.45], serveMax: [4, 'kiss', 1.6, 'serve', 0.8], lost: [3, 'cry', 1.7, 'lost', 1], wrong: [3, 'deadpan', 1.4, 'wrong', 1], maxstart: [6, 'feral', 2.2, 'maxstart', 1], end: [7, 'love', 4, 'end', 1],
};
export function makeCorner(o = {}) {
  const her = create({ seed: o.seed || 9 }), S = { her, sauce: 0, pulls: 0, mood: 'neutral', say: null, busy: 0, rank: 0, t: 0, quiet: 0, hot: 0, seed: 77, hop: 0, act: '' };
  her.settle('neutral', { t: 2 });
  const chance = () => { S.seed = (S.seed * 16807) % 2147483647; return (S.seed & 0xfffff) / 0x100000; };
  /** True when she did it, false when she was busy with something bigger. */
  S.react = (name) => {
    const [rank, face, secs, words, p] = ACTS[name]; if (S.busy > 0 && rank < S.rank) return false;
    if (S.busy > 0 && S.act === name) return false; S.rank = rank; S.busy = secs; S.act = name; her.event({ type: 'face', face, hold: secs }); if (rank > 3) { her.event('jump'); her.S.hold = secs; S.hop = 1; }
    if ((rank > 4 || S.quiet <= 0) && chance() < p) { S.say = { text: deal(S, words, SAYS[words]), age: 0, life: Math.max(1.8, secs) }; S.quiet = 3.5; } return true;
  };
  S.on = (evt, d = {}) => {
    if (evt === 'shiftstart') { S.sauce = S.pulls = S.hot = 0; S.busy = 0; S.mood = 'neutral'; S.react('start'); }
    else if (evt === 'cookstage') { if (d.stage === 'perfect') S.react('ready'); else if (d.stage === 'max') S.react('risky'); }
    else if (evt === 'pull') { if (d.q === 'max') { S.pulls++; S.sauce = Math.min(4, Math.floor(S.pulls / 3)); S.react('max'); } else if (d.q === 'perfect') S.react('perfect'); }
    else if (evt === 'burnt') S.react('burnt'); else if (evt === 'fire') { S.hot = 6; S.react('fire'); } else if (evt === 'combo') { if (d.n > 2 && d.n % 3 === 0) S.react('combo'); }
    else if (evt === 'serve') S.react(d.q === 'max' ? 'serveMax' : 'serve'); else if (evt === 'taco_in') S.react('tacoIn'); else if (evt === 'taco_catch') S.react('taco');
    else if (evt === 'customer_lost') S.react('lost'); else if (evt === 'wrong') S.react('wrong'); else if (evt === 'maxstart') S.react('maxstart'); else if (evt === 'shiftend') S.react('end');
  };
  /** game is read only: { combo, maxT, chefs }. Between events her mood follows how it is going, and her eyes follow you. */
  S.update = (dt, game = {}) => {
    S.t += dt; S.busy = Math.max(0, S.busy - dt); S.quiet -= dt; S.hot = Math.max(0, S.hot - dt); S.hop = Math.max(0, S.hop - dt * 4); if (S.say && (S.say.age += dt) > S.say.life) S.say = null;
    S.mood = S.hot > 0 ? 'shocked' : game.maxT > 0 ? 'happy' : S.sauce > 2 ? 'tipsy' : (game.combo || 1) >= 3 ? 'love' : 'neutral';
    const ch = game.chefs && game.chefs[0], b = S.say && S.say.age * 26 < S.say.text.length ? Math.max(0, Math.sin(S.say.age * 24)) * 0.9 : 0;
    her.update(dt, { mood: S.busy > 0 ? undefined : S.mood, sauce: S.sauce, talk: b, gaze: ch ? { x: Math.max(-1, Math.min(0.4, (ch.x - 1525) / 700)), y: Math.max(-0.7, Math.min(0.7, (ch.y - 690) / 500)) } : undefined });
  };
  return S;
}
export const EVENTS = ['shiftstart', 'cookstage', 'pull', 'burnt', 'fire', 'combo', 'serve', 'taco_in', 'taco_catch', 'customer_lost', 'wrong', 'maxstart', 'shiftend'];
