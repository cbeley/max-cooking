// ENCORA IN THE KITCHEN (MAX-089), what she does with her face. Logic only, no drawing: events go in, faces, sauce and a lean come out.
// Her words are not here: they are the story's barks (src/content/story.js), said through src/ui/story.js or by the dare in ./kitchen.js.
// Every third MAX!!! pull is a drink to her (cartoon gravy): her sauce goes up a step, to 5. A new shift starts her sober.
import { create } from '../../art/encora/index.js';

/** [importance, face, seconds]. A bigger thing interrupts a smaller one, never the other way round. */
export const ACTS = {
  start: [2, 'wink', 1.6], pullMax: [3, 'thrilled', 1.4], pullPerfect: [1, 'tossed', 1], burnt: [5, 'scandal', 1.8], fire: [5, 'mindblown', 2], combo: [4, 'bliss', 1.9],
  serveMax: [3, 'kiss', 1.5], lost: [3, 'cry', 1.7], wrong: [3, 'deadpan', 1.4], tacoIn: [5, 'reach', 2], taco: [6, 'feral', 2.4], maxstart: [6, 'feral', 2.2], sauced: [4, 'tipsy', 2],
  dare: [7, 'tempt', 2.2], dareWon: [7, 'feral', 2.4], dareBurnt: [7, 'scandal', 2.2], dareSafe: [4, 'bored', 2.2], ignored: [2, 'bored', 2.6], end: [8, 'love', 4],
};
/** The engine events she watches. */
export const EVENTS = ['shiftstart', 'pull', 'burnt', 'fire', 'combo', 'serve', 'taco_in', 'taco_catch', 'customer_lost', 'wrong', 'maxstart', 'shiftend'];
export const IGNORED = 45; // seconds without a MAX pull, a combo or a PERFECT or MAX plate before she sulks

export function makeKitchen(o = {}) {
  const her = create({ seed: o.seed || 9 }), S = { her, sauce: 0, pulls: 0, busy: 0, rank: 0, act: '', t: 0, hot: 0, hop: 0, lean: 0, sulk: 0, since: 0, mood: 'neutral', said: null };
  her.settle('neutral', { t: 2 });
  /** True when she did it, false when she was busy with something bigger. */
  S.react = (name) => {
    const [rank, face, secs] = ACTS[name]; if (S.busy > 0 && rank < S.rank) return false; if (S.busy > 0 && S.act === name && rank < 7) return false;
    S.rank = rank; S.busy = secs; S.act = name; her.event({ type: 'face', face, hold: secs }); if (rank > 3) { her.event('jump'); S.hop = 1; } if (name === 'dare') S.lean = 1; if (name === 'dareSafe' || name === 'ignored') S.sulk = secs; return true;
  };
  /** What happened in the kitchen. Returns the name of a line she wants to say about it herself (only 'sauced' and 'ignored'), or null. */
  S.on = (evt, d = {}) => {
    if (evt === 'shiftstart') { Object.assign(S, { sauce: 0, pulls: 0, hot: 0, busy: 0, since: 0, sulk: 0, lean: 0 }); S.react('start'); return null; }
    if (evt === 'pull') { if (d.q === 'max' && !d.dare) { S.since = 0; S.pulls++; const was = S.sauce; S.sauce = Math.min(5, Math.floor(S.pulls / 3)); if (S.sauce > was) { S.react('sauced'); return 'sauced'; } S.react('pullMax'); } else if (d.q === 'perfect') S.react('pullPerfect'); return null; }
    if (evt === 'burnt') { if (!d.dare) S.react('burnt'); return null; } if (evt === 'fire') { S.hot = 6; S.react('fire'); return null; }
    if (evt === 'combo') { if (d.n >= 3 && d.n % 3 === 0) { S.since = 0; S.react('combo'); } return null; }
    if (evt === 'serve' && (d.q === 'max' || d.q === 'perfect')) S.since = 0;
    const one = { serve: d.q === 'max' ? 'serveMax' : null, taco_in: 'tacoIn', taco_catch: 'taco', customer_lost: 'lost', wrong: 'wrong', maxstart: 'maxstart', shiftend: 'end' }[evt]; if (one) S.react(one); return null;
  };
  /** game is read only: { combo, maxT, chefs }. dare: { tell 0..1 } while a dare is on. Returns 'ignored' when she starts to sulk. */
  S.update = (dt, game = {}, dare = null, talk = 0) => {
    S.t += dt; S.busy = Math.max(0, S.busy - dt); S.hot = Math.max(0, S.hot - dt); S.hop = Math.max(0, S.hop - dt * 4); S.sulk = Math.max(0, S.sulk - dt); S.lean += ((dare ? 1 : 0) - S.lean) * Math.min(1, dt * 5);
    let out = null; if ((S.since += dt) > IGNORED && S.busy <= 0) { S.since = 0; if (S.react('ignored')) out = 'ignored'; }
    S.mood = S.hot > 0 ? 'shocked' : S.sulk > 0 ? 'sad' : game.maxT > 0 ? 'happy' : S.sauce > 2 ? 'tipsy' : (game.combo || 1) >= 3 ? 'love' : 'neutral';
    const ch = game.chefs && game.chefs[0], i = { mood: S.busy > 0 ? undefined : S.mood, sauce: S.sauce, talk, gaze: ch ? { x: Math.max(-1, Math.min(0.4, (ch.x - 1520) / 700)), y: Math.max(-0.7, Math.min(0.7, (ch.y - 640) / 500)) } : undefined };
    if (dare) { i.pupil = 1.45 - dare.tell * 1.15; i.tell = dare.tell; } // her pupils are the dare's meter, as in the duel
    her.update(dt, i); return out;
  };
  return S;
}
