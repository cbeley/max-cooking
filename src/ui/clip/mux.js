// Writes encoded video and audio into a file a player can open: MP4 (H.264 with AAC or Opus) or WebM (VP8/VP9 with Opus).
// Pure and synchronous, no DOM, so the unit tests run it in Node. Part of clip capture (MAX-036), see ./index.js.
//   mp4({ video, audio })  -> Uint8Array      webm({ video, audio }) -> Uint8Array
// A track is { codec, samples: [{ t, d, key, data }] } with times in microseconds from 0, plus
//   video: width, height, description (the avcC from VideoEncoder's decoderConfig, for H.264)
//   audio: sampleRate, channels, description (AudioSpecificConfig for AAC, or an OpusHead), preSkip (Opus)
// audio may be null. Samples are in decode order; the encoders are run without B-frames, so that is also display order.

function concat(parts) {
  let n = 0; for (const p of parts) n += p.length;
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
}
const u8 = (...a) => new Uint8Array(a);
const u16 = (v) => u8((v >> 8) & 255, v & 255);
const u24 = (v) => u8((v >> 16) & 255, (v >> 8) & 255, v & 255);
const u32 = (v) => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, Math.max(0, Math.round(v)) >>> 0); return b; };
const i16 = (v) => { const b = new Uint8Array(2); new DataView(b.buffer).setInt16(0, v); return b; };
const str = (s) => Uint8Array.from(s, (ch) => ch.charCodeAt(0) & 255); // names and tags are ASCII
const zeros = (n) => new Uint8Array(n);
const bytes = (d) => (d instanceof Uint8Array ? d : d ? new Uint8Array(d.buffer ? d.buffer.slice(d.byteOffset || 0, (d.byteOffset || 0) + d.byteLength) : d) : new Uint8Array(0));

/** Opus identification header (RFC 7845), used as WebM CodecPrivate; MP4 carries the same numbers in dOps. */
export function opusHead(channels, sampleRate, preSkip = 312) {
  const b = new Uint8Array(19), v = new DataView(b.buffer); b.set(str('OpusHead')); b[8] = 1; b[9] = channels; v.setUint16(10, preSkip, true); v.setUint32(12, sampleRate, true); v.setInt16(16, 0, true); b[18] = 0; return b;
}
const isOpus = (a) => /^opus$/i.test(a.codec);

// ---------------------------------------------------------------- MP4
const box = (type, ...parts) => { const body = concat(parts); return concat([u32(body.length + 8), str(type), body]); };
const full = (type, version, flags, ...parts) => box(type, u8(version), u24(flags), ...parts);
const MATRIX = concat([u32(0x10000), u32(0), u32(0), u32(0), u32(0x10000), u32(0), u32(0), u32(0), u32(0x40000000)]);
/** Durations in a track's timescale that never drift: each is the difference of two rounded ends. */
function ticks(samples, scale) {
  return samples.map((s) => Math.round(((s.t + s.d) * scale) / 1e6) - Math.round((s.t * scale) / 1e6));
}
function stts(deltas) {
  const runs = []; for (const d of deltas) { const r = runs[runs.length - 1]; if (r && r[1] === d) r[0]++; else runs.push([1, d]); }
  return full('stts', 0, 0, u32(runs.length), ...runs.flatMap(([n, d]) => [u32(n), u32(d)]));
}
function esds(asc, bitrate) {
  const dsi = concat([u8(5, asc.length), asc]);
  const dcd = concat([u8(0x40, 0x15), u24(0), u32(bitrate), u32(bitrate), dsi]);
  const es = concat([u16(0), u8(0), u8(4, dcd.length), dcd, u8(6, 1, 2)]);
  return full('esds', 0, 0, u8(3, es.length), es);
}
function sampleEntry(tr, kind) {
  if (kind === 'v') {
    const desc = bytes(tr.description); if (!desc.length) throw new Error('H.264 needs its avcC description');
    return box('avc1', zeros(6), u16(1), zeros(16), u16(tr.width), u16(tr.height), u32(0x480000), u32(0x480000), u32(0), u16(1), zeros(32), u16(0x18), i16(-1), box('avcC', desc));
  }
  const head = concat([zeros(6), u16(1), zeros(8), u16(tr.channels), u16(16), u16(0), u16(0), u32(Math.min(65535, tr.sampleRate) * 65536)]);
  if (isOpus(tr)) return box('Opus', head, box('dOps', u8(0, tr.channels), u16(tr.preSkip || 312), u32(tr.sampleRate), i16(0), u8(0)));
  return box('mp4a', head, esds(bytes(tr.description), tr.bitrate || 128000));
}
function trak(tr, id, kind, scale, offsets, movieMs, startMs) {
  const s = tr.samples, d = ticks(s, scale), dur = d.reduce((a, b) => a + b, 0), ms = Math.round((dur / scale) * 1000);
  const keys = []; s.forEach((q, i) => { if (q.key) keys.push(i + 1); });
  const stbl = box('stbl',
    full('stsd', 0, 0, u32(1), sampleEntry(tr, kind)),
    stts(d),
    ...(kind === 'v' && keys.length < s.length ? [full('stss', 0, 0, u32(keys.length), ...keys.map(u32))] : []),
    full('stsc', 0, 0, u32(1), u32(1), u32(1), u32(1)),
    full('stsz', 0, 0, u32(0), u32(s.length), ...s.map((q) => u32(q.data.length))),
    full('stco', 0, 0, u32(s.length), ...offsets.map(u32)));
  const minf = box('minf', kind === 'v' ? full('vmhd', 0, 1, zeros(8)) : full('smhd', 0, 0, zeros(4)), box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))), stbl);
  const mdia = box('mdia', full('mdhd', 0, 0, u32(0), u32(0), u32(scale), u32(dur), u16(0x55c4), u16(0)),
    full('hdlr', 0, 0, u32(0), str(kind === 'v' ? 'vide' : 'soun'), zeros(12), str(kind === 'v' ? 'Video\0' : 'Sound\0')), minf);
  const edts = startMs > 0 ? [box('edts', full('elst', 0, 0, u32(2), u32(startMs), u32(0xffffffff), u16(1), u16(0), u32(ms), u32(0), u16(1), u16(0)))] : [];
  const tkhd = full('tkhd', 0, 3, u32(0), u32(0), u32(id), u32(0), u32(Math.min(movieMs, startMs + ms)), zeros(8), i16(0), i16(kind === 'v' ? 0 : 1), u16(kind === 'v' ? 0 : 0x100), u16(0), MATRIX,
    u32(kind === 'v' ? tr.width * 65536 : 0), u32(kind === 'v' ? tr.height * 65536 : 0));
  return box('trak', tkhd, ...edts, mdia);
}
export function mp4({ video, audio }) {
  const V = video, A = audio && audio.samples.length ? audio : null, vScale = 90000, aScale = A ? (isOpus(A) ? 48000 : A.sampleRate) : 1;
  const all = V.samples.map((s) => ({ s, k: 'v' })).concat(A ? A.samples.map((s) => ({ s, k: 'a' })) : []).sort((x, y) => x.s.t - y.s.t || (x.k === 'v' ? -1 : 1));
  const end = (tr) => { const l = tr.samples[tr.samples.length - 1]; return l ? l.t + l.d : 0; };
  const movieMs = Math.round(Math.max(end(V), A ? end(A) : 0) / 1000), aStart = A ? Math.round(A.samples[0].t / 1000) : 0;
  const moov = (vo, ao) => box('moov',
    full('mvhd', 0, 0, u32(0), u32(0), u32(1000), u32(movieMs), u32(0x10000), u16(0x100), zeros(10), MATRIX, zeros(24), u32(A ? 3 : 2)),
    trak(V, 1, 'v', vScale, vo, movieMs, Math.round(V.samples[0].t / 1000)), ...(A ? [trak(A, 2, 'a', aScale, ao, movieMs, aStart)] : []));
  const ftyp = box('ftyp', str('isom'), u32(0x200), str('isomiso2avc1mp41'));
  const place = (base) => { const vo = [], ao = []; let o = base; for (const q of all) { (q.k === 'v' ? vo : ao).push(o); o += q.s.data.length; } return [vo, ao]; };
  const size = moov(...place(0)).length, [vo, ao] = place(ftyp.length + size + 8);
  const payload = all.map((q) => bytes(q.s.data)), n = payload.reduce((a, p) => a + p.length, 0);
  return concat([ftyp, moov(vo, ao), u32(n + 8), str('mdat'), ...payload]);
}

// ---------------------------------------------------------------- WebM (Matroska)
function idBytes(id) { const out = []; while (id > 0) { out.unshift(id & 255); id = Math.floor(id / 256); } return new Uint8Array(out); }
function vint(n) {
  for (let len = 1; len <= 8; len++) if (n < 2 ** (7 * len) - 1) { const b = new Uint8Array(len); let v = n; for (let i = len - 1; i >= 0; i--) { b[i] = v & 255; v = Math.floor(v / 256); } b[0] |= 1 << (8 - len); return b; }
  throw new Error('element too large');
}
const el = (id, ...parts) => { const body = concat(parts); return concat([idBytes(id), vint(body.length), body]); };
const uint = (id, v) => { const out = []; v = Math.round(v); do { out.unshift(v & 255); v = Math.floor(v / 256); } while (v > 0); return el(id, new Uint8Array(out)); };
const float = (id, v) => { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, v); return el(id, b); };
const text = (id, s) => el(id, str(s));
function block(track, rel, key, data) { const h = new Uint8Array(4); h[0] = 0x80 | track; new DataView(h.buffer).setInt16(1, rel); h[3] = key ? 0x80 : 0; return el(0xa3, h, bytes(data)); }
export function webm({ video, audio }) {
  const V = video, A = audio && audio.samples.length ? audio : null, ms = (t) => Math.round(t / 1000);
  const end = (tr) => { const l = tr.samples[tr.samples.length - 1]; return l ? l.t + l.d : 0; };
  const vCodec = /^vp09|^vp9/i.test(V.codec) ? 'V_VP9' : /^av01/i.test(V.codec) ? 'V_AV1' : 'V_VP8';
  const tracks = [el(0xae, uint(0xd7, 1), uint(0x73c5, 1), uint(0x83, 1), text(0x86, vCodec), el(0xe0, uint(0xb0, V.width), uint(0xba, V.height)))];
  if (A) {
    const head = bytes(A.description), priv = head.length >= 8 && String.fromCharCode(...head.slice(0, 8)) === 'OpusHead' ? head : opusHead(A.channels, A.sampleRate, A.preSkip);
    tracks.push(el(0xae, uint(0xd7, 2), uint(0x73c5, 2), uint(0x83, 2), text(0x86, 'A_OPUS'), el(0x63a2, priv), uint(0x56aa, Math.round(((A.preSkip || 312) / 48000) * 1e9)), uint(0x56bb, 80000000), el(0xe1, float(0xb5, A.sampleRate), uint(0x9f, A.channels))));
  }
  // A cluster starts at every video keyframe (block times are 16-bit offsets from it), and audio is interleaved by time.
  const all = V.samples.map((s) => ({ s, n: 1 })).concat(A ? A.samples.map((s) => ({ s, n: 2 })) : []).sort((x, y) => x.s.t - y.s.t || x.n - y.n);
  const clusters = []; let cur = null;
  for (const q of all) {
    const t = ms(q.s.t);
    if (!cur || (q.n === 1 && q.s.key) || t - cur.t > 30000) { cur = { t, parts: [] }; clusters.push(cur); }
    cur.parts.push(block(q.n, t - cur.t, q.n === 2 || q.s.key, q.s.data));
  }
  const info = el(0x1549a966, uint(0x2ad7b1, 1000000), text(0x4d80, 'MAX COOKING'), text(0x5741, 'MAX COOKING'), float(0x4489, Math.max(ms(end(V)), A ? ms(end(A)) : 0)));
  const segment = el(0x18538067, info, el(0x1654ae6b, ...tracks), ...clusters.map((c) => el(0x1f43b675, uint(0xe7, c.t), ...c.parts)));
  const head = el(0x1a45dfa3, uint(0x4286, 1), uint(0x42f7, 1), uint(0x42f2, 4), uint(0x42f3, 8), text(0x4282, 'webm'), uint(0x4287, 4), uint(0x4285, 2));
  return concat([head, segment]);
}
