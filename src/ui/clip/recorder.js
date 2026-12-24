// The recorder behind clip capture (MAX-036). Nothing here runs until arm(); disarm() lets go of every encoder, stream and buffer.
// Way 1, WebCodecs (Chrome, Edge, Firefox 130+, Safari 26; needs a secure page, and file:// is one): every frame drawn in a shift is
//   scaled to 1280x720 and encoded at 30 fps, a keyframe each second, into ./ring.js. Saving cuts the last 10 s at a keyframe and
//   writes MP4 (H.264, so QuickTime and every social site take it) or WebM (VP8) when H.264 is missing. Game audio comes along when
//   the browser can read a MediaStream track (Chrome, Edge).
// Way 2, MediaRecorder (older Safari, a page served over plain http): two recorders take turns, each restarted every 20 s, 10 s apart;
//   the clip is the older one's take, 10 to 20 s long, without the end card.
// Neither ('still'): a picture of the shift is kept twice a second, and the share card is all a player gets.
import { ring } from './ring.js';
import { mp4, webm, opusHead } from './mux.js';

const VW = 1280, VH = 720, FPS = 30, KEEP = 10e6, us = () => Math.round(performance.now() * 1000);
const VIDEO = [{ codec: 'avc1.4d0028', box: 'mp4' }, { codec: 'avc1.42e01f', box: 'mp4' }, { codec: 'vp8', box: 'webm' }, { codec: 'vp09.00.10.08', box: 'webm' }];
const AUDIO = { mp4: ['mp4a.40.2', 'opus'], webm: ['opus'] };
const hasCodecs = () => typeof VideoEncoder === 'function' && typeof VideoFrame === 'function' && typeof isSecureContext !== 'undefined' && isSecureContext;
const hasRecorder = () => typeof MediaRecorder === 'function' && typeof HTMLCanvasElement !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream;

export function recorder() {
  let way = null, cv = null, sc = null, sx = null, venc = null, aenc = null, buf = null, vcfg = null, acfg = null, box = 'mp4';
  let adesc = null, audioTry = 0, off = 0, pausedAt = null, lastCap = -1e9, frames = 0, nextKey = 0, toCard = null, holding = false, shift = 0, mr = null, audio = null, probe = null;
  const stats = { frames: 0, dropped: 0, ms: 0, worst: 0 };

  /** Which codecs this browser has; asked once, before the first shift. */
  async function choose() {
    if (!hasCodecs()) return hasRecorder() ? 'recorder' : 'still';
    for (const v of VIDEO) {
      try {
        const c = { codec: v.codec, width: VW, height: VH, bitrate: 4e6, framerate: FPS, latencyMode: 'realtime' }; if (v.box === 'mp4') c.avc = { format: 'avc' };
        if ((await VideoEncoder.isConfigSupported(c)).supported) { vcfg = c; box = v.box; break; }
      } catch (e) { /* try the next */ }
    }
    if (!vcfg) return hasRecorder() ? 'recorder' : 'still';
    return 'codecs';
  }
  async function chooseAudio(rate, ch) {
    if (typeof AudioEncoder !== 'function') return null;
    for (const codec of AUDIO[box]) {
      const c = { codec, sampleRate: rate, numberOfChannels: ch, bitrate: 128000 };
      try { if ((await AudioEncoder.isConfigSupported(c)).supported) return c; } catch (e) { /* next */ }
    }
    return null;
  }

  // ---------------------------------------------------------------- WebCodecs
  function startVideo() {
    buf = ring(KEEP); let desc = null;
    venc = new VideoEncoder({
      output: (chunk, meta) => {
        if (meta && meta.decoderConfig && meta.decoderConfig.description) desc = new Uint8Array(meta.decoderConfig.description.buffer || meta.decoderConfig.description).slice();
        const data = new Uint8Array(chunk.byteLength); chunk.copyTo(data); const c = { t: chunk.timestamp, d: chunk.duration || 1e6 / FPS, key: chunk.type === 'key', data };
        if (toCard) toCard.push(c); else buf.video(c);
      },
      error: (e) => { console.warn('[clip] video encoder stopped:', e.message); venc = null; },
    });
    venc.configure(vcfg); venc.desc = () => desc;
    sc = document.createElement('canvas'); sc.width = VW; sc.height = VH; sx = sc.getContext('2d', { alpha: false });
  }
  /** Game audio: the mix's last node also feeds a MediaStream, read frame by frame and encoded beside the video. */
  async function startAudio() {
    const A = window.MAX && window.MAX.audio, ac = A && A.context, out = A && A.output;
    if (typeof MediaStreamTrackProcessor !== 'function') { audioTry = Infinity; return; } // this browser cannot read the mix: video only
    if (!ac || !out || !ac.createMediaStreamDestination || audio) return;
    const ch = 2; acfg = await chooseAudio(ac.sampleRate, ch); if (!acfg) { audioTry = Infinity; return; } if (way !== 'codecs' || audio) return;
    const dest = ac.createMediaStreamDestination(); dest.channelCount = ch; out.connect(dest);
    const track = dest.stream.getAudioTracks()[0], reader = new MediaStreamTrackProcessor({ track }).readable.getReader();
    aenc = new AudioEncoder({ output: (chunk, meta) => { if (meta && meta.decoderConfig && meta.decoderConfig.description) adesc = new Uint8Array(meta.decoderConfig.description.buffer || meta.decoderConfig.description).slice(); const data = new Uint8Array(chunk.byteLength); chunk.copyTo(data); if (!toCard && buf) buf.audio({ t: chunk.timestamp, d: chunk.duration || 20000, key: true, data }); }, error: (e) => { console.warn('[clip] audio encoder stopped:', e.message); aenc = null; } });
    aenc.configure(acfg);
    audio = { dest, out, track, reader, t: null, rate: ac.sampleRate };
    (async () => {
      for (;;) {
        let r; try { r = await reader.read(); } catch (e) { return; } if (r.done) return; const ad = r.value;
        try {
          if (!aenc || holding || !live()) { audio && (audio.t = null); continue; }
          // Re-stamped on the page clock, so it lines up with the frames and leaves a gap where they do (a pause).
          const n = ad.numberOfFrames, nc = Math.min(ch, ad.numberOfChannels), now = clock(), len = Math.round((n / ad.sampleRate) * 1e6);
          if (audio.t == null || Math.abs(audio.t + len - now) > 120000) audio.t = now - len;
          const data = new Float32Array(n * ch); for (let i = 0; i < ch; i++) ad.copyTo(data.subarray(i * n, (i + 1) * n), { planeIndex: Math.min(i, nc - 1), format: 'f32-planar' });
          const f = new AudioData({ format: 'f32-planar', sampleRate: ad.sampleRate, numberOfFrames: n, numberOfChannels: ch, timestamp: audio.t, data }); audio.t += len;
          aenc.encode(f); f.close();
        } catch (e) { /* a frame lost is a click, not a crash */ } finally { ad.close(); }
      }
    })();
  }
  let live = () => false;
  /** Called every animation frame while armed. Cheap when it is not a capture frame. */
  /** The recording clock: page time minus the time nothing was live (a pause, a scene), so 10 s means 10 s of cooking. */
  const clock = () => us() - off + shift;
  function frame(now) {
    if (holding || !live()) { if (pausedAt == null) pausedAt = now; return; }
    if (pausedAt != null) { off += Math.max(0, now - pausedAt - 1000 / FPS) * 1000; pausedAt = null; }
    if (way === 'codecs' && !audio && now - audioTry > 2000) { audioTry = now; startAudio().catch(() => {}); } // the sound may start after the shift did (no key pressed yet)
    if (!venc) { // without WebCodecs only the card's picture is kept, twice a second
      if (way !== 'codecs' && now - lastCap > 500) { lastCap = now; if (!sc) { sc = document.createElement('canvas'); sc.width = VW / 2; sc.height = VH / 2; sx = sc.getContext('2d', { alpha: false }); } sx.drawImage(cv, 0, 0, sc.width, sc.height); }
      return;
    }
    const fps = window.MAX && window.MAX.view && window.MAX.view.level > 0 ? 20 : FPS; // the frame governor has had to step in: film less often
    if (now - lastCap < 1000 / fps - 4) return;
    if (venc.encodeQueueSize > 3) { stats.dropped++; return; } // the encoder is behind: skip a frame rather than queue them up
    const t0 = performance.now(); lastCap = now;
    sx.drawImage(cv, 0, 0, VW, VH);
    const t = clock(), key = t >= nextKey; if (key) nextKey = t + 1e6;
    const vf = new VideoFrame(sc, { timestamp: t, duration: Math.round(1e6 / FPS) }); venc.encode(vf, { keyFrame: key }); vf.close();
    const ms = performance.now() - t0; stats.frames++; stats.ms += (ms - stats.ms) * 0.05; if (ms > stats.worst) stats.worst = ms; frames++;
  }
  /** The last 10 s plus the end card, as a file. */
  async function saveCodecs(card) {
    holding = true;
    try {
      await venc.flush(); if (aenc) await aenc.flush().catch(() => {});
      const clip = buf.take(KEEP); if (!clip || clip.video.length < 2) return null;
      let end = [];
      if (card) { // two frames of the card make 2 s at the end of the clip; the next live frame is a keyframe again
        toCard = []; const end1 = document.createElement('canvas'); end1.width = VW; end1.height = VH; end1.getContext('2d').drawImage(card, 0, 0, VW, VH); const t = clock();
        for (const [dt, key] of [[0, true], [1.9e6, false]]) { const vf = new VideoFrame(end1, { timestamp: t + dt, duration: 1e5 }); venc.encode(vf, { keyFrame: key }); vf.close(); }
        await venc.flush(); end = toCard; toCard = null; shift += 2.1e6; nextKey = 0;
        const last = clip.video[clip.video.length - 1], z = last.t + last.d; end.forEach((c, i) => { c.t = z + (i ? 1.9e6 : 0); c.d = i ? 1e5 : 1.9e6; });
      }
      const video = { codec: vcfg.codec, width: VW, height: VH, description: venc.desc(), samples: clip.video.concat(end) };
      const aud = aenc && clip.audio.length ? { codec: acfg.codec, sampleRate: acfg.sampleRate, channels: acfg.numberOfChannels, bitrate: acfg.bitrate, preSkip: 312, description: acfg.codec === 'opus' ? opusHead(acfg.numberOfChannels, acfg.sampleRate) : adesc, samples: clip.audio } : null;
      const bytes = box === 'mp4' ? mp4({ video, audio: aud }) : webm({ video, audio: aud });
      return { blob: new Blob([bytes], { type: box === 'mp4' ? 'video/mp4' : 'video/webm' }), ext: box, seconds: (clip.video[clip.video.length - 1].t + clip.video[clip.video.length - 1].d) / 1e6, card: end.length ? 2 : 0, audio: !!aud };
    } finally { toCard = null; holding = false; }
  }

  // ---------------------------------------------------------------- MediaRecorder
  function startRecorder() {
    const stream = cv.captureStream(FPS), A = window.MAX && window.MAX.audio;
    try { if (A && A.context && A.output) { const d = A.context.createMediaStreamDestination(); A.output.connect(d); stream.addTrack(d.stream.getAudioTracks()[0]); mr = { dest: d }; } } catch (e) { /* video only */ }
    const type = ['video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) || '';
    const make = () => { const r = { parts: [], since: performance.now(), rec: new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 4e6 } : {}) }; r.rec.ondataavailable = (e) => { if (e.data && e.data.size) r.parts.push(e.data); }; r.rec.start(1000); return r; };
    mr = Object.assign(mr || {}, { stream, make, type: type || 'video/webm', pair: [make(), null], timer: null });
    mr.timer = setInterval(() => { // each recorder lives 20 s; the second starts 10 s after the first
      const now = performance.now(); if (!mr.pair[1] && mr.pair[0] && now - mr.pair[0].since > 10000) mr.pair[1] = make();
      mr.pair.forEach((r, i) => { if (r && now - r.since > 20000) { r.rec.stop(); mr.pair[i] = make(); } });
    }, 500);
  }
  async function saveRecorder() {
    const r = mr.pair.filter(Boolean).sort((a, b) => a.since - b.since)[0]; if (!r) return null;
    const secs = (performance.now() - r.since) / 1000; await new Promise((ok) => { r.rec.onstop = ok; r.rec.stop(); });
    mr.pair[mr.pair.indexOf(r)] = mr.make(); const ext = /mp4/.test(mr.type) ? 'mp4' : 'webm';
    return { blob: new Blob(r.parts, { type: mr.type.split(';')[0] }), ext, seconds: secs, audio: !!mr.dest };
  }

  return {
    stats, get way() { return way; }, get seconds() { return buf ? buf.seconds : mr ? (performance.now() - Math.min(...mr.pair.filter(Boolean).map((r) => r.since))) / 1000 : 0; },
    get bytes() { return buf ? buf.bytes : 0; },
    get snapshot() { return sc; },
    /** Starts recording the canvas while live() is true. Resolves to the way it records ('codecs', 'recorder') or null. */
    async arm(canvas, isLive) {
      cv = canvas; live = isLive; if (probe == null) probe = await choose(); way = probe;
      if (way === 'codecs') { startVideo(); audioTry = performance.now(); startAudio().catch(() => {}); } else if (way === 'recorder') startRecorder();
      return way;
    },
    frame,
    /** Lets go of everything: encoders, streams, the buffer. */
    disarm() {
      live = () => false; const v = venc, a = aenc; venc = aenc = null; buf = null; sc = sx = null; toCard = null; holding = false;
      try { if (v && v.state !== 'closed') v.close(); } catch (e) { /* closed */ } try { if (a && a.state !== 'closed') a.close(); } catch (e) { /* closed */ }
      if (audio) { try { audio.reader.cancel(); audio.track.stop(); audio.out.disconnect(audio.dest); } catch (e) { /* gone */ } audio = null; }
      if (mr) { clearInterval(mr.timer); for (const r of mr.pair) if (r && r.rec.state !== 'inactive') r.rec.stop(); if (mr.dest) try { window.MAX.audio.output.disconnect(mr.dest); } catch (e) { /* gone */ } for (const t of mr.stream.getVideoTracks()) t.stop(); mr = null; }
      way = null; frames = 0;
    },
    /** Resolves to { blob, ext, seconds, audio } or null when there is nothing yet. card: a canvas shown for 2 s at the end. */
    async save(card) { if (way === 'codecs' && venc && buf) return saveCodecs(card); if (way === 'recorder' && mr) return saveRecorder(); return null; },
  };
}
