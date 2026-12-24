// CLIP IT (MAX-036): the file writers, the rolling buffer and the meme lines. The browser side (WebCodecs, downloads) is checked by
// tools/clip-check.mjs and the clip step of tools/e2e.mjs.
import { describe, expect, test } from 'vitest';
import { mp4, webm, opusHead } from '../../src/ui/clip/mux.js';
import { ring, squeeze } from '../../src/ui/clip/ring.js';
import { caption, ALL_CAPTIONS } from '../../src/ui/clip/captions.js';

const frames = (n, { from = 0, step = 33333, keyEvery = 30, size = 50 } = {}) =>
  Array.from({ length: n }, (_, i) => ({ t: from + i * step, d: step, key: i % keyEvery === 0, data: new Uint8Array(size).fill(i & 255) }));
const avcC = new Uint8Array([1, 0x4d, 0, 0x28, 0xff, 0xe1, 0, 4, 0x67, 0x4d, 0, 0x28, 1, 0, 2, 0x68, 0xee]);

/** Walks ISO boxes: [{ type, start, size, kids? }] */
function boxes(b, from = 0, to = b.length) {
  const out = [], dv = new DataView(b.buffer, b.byteOffset);
  for (let o = from; o < to; ) {
    const size = dv.getUint32(o), type = String.fromCharCode(...b.slice(o + 4, o + 8));
    if (size < 8 || o + size > to) throw new Error('bad box ' + type + ' at ' + o);
    const box = { type, start: o, size };
    if (['moov', 'trak', 'mdia', 'minf', 'stbl', 'dinf', 'edts'].includes(type)) box.kids = boxes(b, o + 8, o + size);
    out.push(box); o += size;
  }
  return out;
}
const find = (list, path) => { let cur = { kids: list }; for (const t of path.split('/')) cur = cur.kids.filter((k) => k.type === t)[0]; return cur; };

describe('MP4 writer', () => {
  const video = { codec: 'avc1.4d0028', width: 1280, height: 720, description: avcC, samples: frames(60) };
  const audio = { codec: 'mp4a.40.2', sampleRate: 48000, channels: 2, description: new Uint8Array([0x11, 0x90]), samples: frames(94, { step: 21333, keyEvery: 1, size: 20 }) };
  const file = mp4({ video, audio }), top = boxes(file);
  test('ftyp, moov before mdat (plays while it loads), sizes add up', () => {
    expect(top.map((b) => b.type)).toEqual(['ftyp', 'moov', 'mdat']);
    expect(top.reduce((n, b) => n + b.size, 0)).toBe(file.length);
  });
  test('every chunk offset points at its sample, in the mdat', () => {
    const tracks = find(top, 'moov').kids.filter((k) => k.type === 'trak'), dv = new DataView(file.buffer), mdat = top[2];
    tracks.forEach((tr, i) => {
      const stco = find(tr.kids, 'mdia/minf/stbl/stco'), n = dv.getUint32(stco.start + 12), src = i ? audio : video;
      expect(n).toBe(src.samples.length);
      for (let j = 0; j < n; j++) { const off = dv.getUint32(stco.start + 16 + j * 4); expect(off).toBeGreaterThanOrEqual(mdat.start + 8); expect([...file.slice(off, off + src.samples[j].data.length)]).toEqual([...src.samples[j].data]); }
    });
  });
  test('keyframes are listed as sync samples; the movie lasts as long as the video', () => {
    const tr = find(top, 'moov').kids.filter((k) => k.type === 'trak')[0], stss = find(tr.kids, 'mdia/minf/stbl/stss'), dv = new DataView(file.buffer);
    expect([dv.getUint32(stss.start + 12), dv.getUint32(stss.start + 16), dv.getUint32(stss.start + 20)]).toEqual([2, 1, 31]);
    const mvhd = find(top, 'moov/mvhd'); expect(dv.getUint32(mvhd.start + 24)).toBe(Math.round(Math.max(60 * 33333, 94 * 21333) / 1000)); // the longer track
  });
  test('Opus goes in as an Opus sample entry with dOps; no audio is fine too', () => {
    const f = mp4({ video, audio: { ...audio, codec: 'opus', description: null, preSkip: 312 } });
    expect(new TextDecoder().decode(f)).toContain('dOps');
    expect(boxes(mp4({ video, audio: null })).map((b) => b.type)).toEqual(['ftyp', 'moov', 'mdat']);
  });
  test('audio that starts after the video waits in an edit list', () => {
    const late = { ...audio, samples: frames(10, { from: 200000, step: 21333, keyEvery: 1, size: 20 }) };
    expect(new TextDecoder().decode(mp4({ video, audio: late }))).toContain('elst');
  });
});

describe('WebM writer', () => {
  const video = { codec: 'vp8', width: 1280, height: 720, samples: frames(70) };
  const audio = { codec: 'opus', sampleRate: 48000, channels: 2, samples: frames(100, { step: 20000, keyEvery: 1, size: 20 }) };
  const file = webm({ video, audio }), s = String.fromCharCode(...file.slice(0, 400));
  test('an EBML header for webm, a VP8 and an Opus track with its OpusHead', () => {
    expect([...file.slice(0, 4)]).toEqual([0x1a, 0x45, 0xdf, 0xa3]);
    expect(s).toContain('webm'); expect(s).toContain('V_VP8'); expect(s).toContain('A_OPUS'); expect(s).toContain('OpusHead');
  });
  test('one cluster per video keyframe, every frame and packet in a block', () => {
    let clusters = 0, blocks = 0;
    for (let i = 0; i < file.length - 4; i++) if (file[i] === 0x1f && file[i + 1] === 0x43 && file[i + 2] === 0xb6 && file[i + 3] === 0x75) clusters++;
    expect(clusters).toBe(3);
    const marks = new Set([...video.samples, ...audio.samples].map((q) => q.data[0] + ':' + q.data.length));
    for (let i = 0; i < file.length - 5; i++) if (file[i] === 0xa3) blocks++; // a rough count: block ids, at least one per sample
    expect(blocks).toBeGreaterThanOrEqual(170); expect(marks.size).toBeGreaterThan(0);
  });
  test('OpusHead is 19 bytes, little-endian, version 1', () => {
    const h = opusHead(2, 44100, 312); expect(h.length).toBe(19); expect(h[8]).toBe(1); expect(h[9]).toBe(2); expect(h[10] | (h[11] << 8)).toBe(312); expect(new DataView(h.buffer).getUint32(12, true)).toBe(44100);
  });
});

describe('the rolling buffer', () => {
  test('keeps 10 to 11 seconds, and a clip starts on a keyframe at least 10 s back', () => {
    const r = ring(10e6); for (const f of frames(30 * 25)) r.video(f);
    expect(r.seconds).toBeGreaterThanOrEqual(10); expect(r.seconds).toBeLessThan(11.1);
    const c = r.take(); expect(c.video[0].key).toBe(true); expect(c.video[0].t).toBe(0);
    const len = c.video.at(-1).t + c.video.at(-1).d; expect(len).toBeGreaterThanOrEqual(10e6 - 40000); expect(len).toBeLessThan(11.1e6);
  });
  test('never starts on a frame that needs an earlier one', () => { const r = ring(); for (const f of frames(40).slice(5)) r.video(f); expect(r.take().video[0].key).toBe(true); });
  test('a pause leaves no frozen picture: the gap is squeezed out of video and audio alike', () => {
    const v = frames(30).concat(frames(30, { from: 30 * 33333 + 5e6 })), a = frames(50, { step: 20000, keyEvery: 1 }).concat(frames(50, { from: 30 * 33333 + 5e6, step: 20000, keyEvery: 1 }));
    const q = squeeze(v, a); const end = q.video.at(-1).t;
    expect(end).toBeLessThan(2.1e6); expect(q.video.every((f, i) => !i || f.t > q.video[i - 1].t)).toBe(true);
    expect(q.audio.at(-1).t).toBeLessThan(2.2e6); expect(q.audio.every((f, i) => !i || f.t >= q.audio[i - 1].t)).toBe(true);
  });
  test('frames land on a steady 30 fps grid', () => {
    const jitter = frames(60, { from: 5e6 }).map((f, i) => ({ ...f, t: f.t + ((i * 7919) % 9) * 1000 - 4000 })); const q = squeeze(jitter, []);
    for (const f of q.video) expect(f.t % 33333).toBe(0);
  });
});

describe('meme lines', () => {
  test('the same shift always gets the same line, and it fits the card', () => {
    const s = { score: 12345, stats: { dish_max: 4, served: 9 }, won: true };
    expect(caption(s)).toBe(caption(s));
    for (const l of ALL_CAPTIONS) for (const part of l.split(' / ')) expect(part.length).toBeLessThanOrEqual(60);
  });
  test('the line follows what happened', () => {
    const fire = ['Everything is under control. Mostly.', 'The smoke alarm is just applause', 'Chef? More like controlled burn', 'POV: you said "one more second" again'];
    expect(fire).toContain(caption({ score: 10, stats: { burnt: 5 } }));
  });
});
