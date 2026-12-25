// THE CREDITS and THE FINALE (MAX-179): who made the game, honestly, and the last boss ends in credits, never the map.
import { describe, expect, test } from 'vitest';
import fs from 'node:fs';
import { loadGame } from '../helpers/load.mjs';

const MAX = loadGame();
const CR = MAX.CREDITS;
const words = () => JSON.stringify(CR);

describe('the credits data', () => {
  test('is there, with the studio, the numbers, the crew and the cast', () => {
    expect(CR.blocks.length).toBeGreaterThan(8);
    expect(CR.numbers.length).toBeGreaterThan(4);
    const rows = CR.blocks.flatMap((b) => b.rows);
    expect(rows.filter((r) => Array.isArray(r) && r.length === 3).length).toBeGreaterThan(30); // every worker, each with what they built
    expect(words()).toContain('God (the client)');
    expect(words()).toContain('Claude');
    expect(words()).toContain('King of Tokens');
    expect(words()).toContain('SIL Open Font License');
  });
  test('every ending has a party', () => {
    for (const e of MAX.STORY.endings) { const p = CR.party[e.id]; expect(p, e.id).toBeTruthy(); expect(p.caption.length, e.id).toBeLessThanOrEqual(70); expect(MAX.vn.PROPS[p.prop], e.id).toBeTypeOf('function'); }
  });
  test('every cast member in it can be drawn, and every story cast member is in it', () => {
    const cast = CR.blocks.flatMap((b) => b.rows).filter((r) => r.cast).map((r) => r.cast);
    for (const who of cast) expect(MAX.STORY.cast[who] || (MAX.PANTHEON && MAX.PANTHEON.cast[who]) || (MAX.art.figure && MAX.art.figure[who]), who).toBeTruthy();
    for (const who of Object.keys(MAX.STORY.cast)) expect(cast, who).toContain(who);
  });
  test('no paths, emails, hex ids, agent ids or worktree names', () => {
    const s = words();
    expect(s).not.toMatch(/[\w.+-]+@[\w-]+\.\w+/); // email
    expect(s).not.toMatch(/(^|[\s"'(])(\/|~\/|[A-Z]:\\)[\w.-]+/); // a path
    expect(s).not.toMatch(/\b(src|docs|tools|tests|Users|home)\//);
    expect(s).not.toMatch(/\b[0-9a-f]{7,40}\b/i); // a commit or agent id
    expect(s).not.toMatch(/agent-|worktree|\.claude/i);
  });
  test('the word the making-of page counts appears 0 times in the file', () => {
    const src = fs.readFileSync(new URL('../../src/content/credits.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('../../src/ui/finale.js', import.meta.url), 'utf8');
    expect(src.match(/raccoon/gi)).toBeNull();
  });
});

describe('the finale', () => {
  test('beating the last boss after the ending rolls the credits, not the draft or the map', () => {
    MAX.headless = false;
    const b = MAX.save.get('story'); for (const k of MAX.STORY.order) { if (k === '4-2-post') break; b.seen[k] = 1; }
    const K = MAX.ui.kit, go = K.go, play = MAX.vn.play, ended = [];
    K.go = (n, d, fn) => { if (fn) fn(); else MAX.ui.show(n, d); }; // no wipe in a test
    MAX.vn.play = (lines, o, done) => done(); // every scene, said at once
    MAX.on('story_ending', (e) => ended.push(e.id));
    try {
      let drafted = false;
      MAX.story.after({ world: 4, shift: 2, starsN: 3, stars: 3 }, () => { drafted = true; }, null);
      expect(ended.length).toBe(1);
      expect(drafted).toBe(false);
      expect(MAX.ui.screen).toBe('party'); // the ending's party picture first
      expect(MAX.ui.data.id).toBe(ended[0]);
      MAX.finale.roll();
      expect(MAX.ui.screen).toBe('credits');
      expect(MAX.finale.rolling.first).toBe(true);
    } finally { K.go = go; MAX.vn.play = play; }
  });
});
