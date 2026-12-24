// The rolling buffer behind clip capture (MAX-036): encoded chunks of the last few seconds, cut only at video keyframes.
// Pure, no DOM. Times are microseconds of the page clock. See ./index.js.
//   const r = ring(10e6)    r.video(chunk) / r.audio(chunk)   chunk: { t, d, key, data }   r.take() -> { video, audio } from 0
// Every keyframe can start a clip, so the recorder asks for one each second: the buffer holds 10 to 11 seconds and a clip is
// the last keyframe at least 10 seconds back up to now. Gaps (a pause, a story scene) are squeezed out by take().

/** Removes stretches with no video (a pause) from both tracks, so the clip runs straight on. frame: the length a gap becomes. */
export function squeeze(video, audio, maxGap = 150000, frame = 33333) {
  const cuts = []; // [after this time, take away this much]
  for (let i = 1; i < video.length; i++) { const g = video[i].t - video[i - 1].t; if (g > maxGap) cuts.push([video[i - 1].t + frame, g - frame]); }
  const map = (t) => { let s = 0; for (const [at, n] of cuts) if (t >= at) s += Math.min(n, t - at); return t - s; };
  // frames land on a steady 30 fps grid (a few social sites dislike uneven frame times); never two on one step
  const v = []; let prev = -Infinity; for (const c of video) { let t = Math.round(map(c.t) / frame) * frame; if (t <= prev) t = prev + frame; prev = t; v.push({ t: Math.round(t), d: c.d, key: c.key, data: c.data }); }
  for (let i = 0; i < v.length; i++) v[i].d = i + 1 < v.length ? v[i + 1].t - v[i].t : v[i].d || frame;
  const a = []; let end = -Infinity;
  for (const c of audio) { const t = map(c.t); if (t < end - 2000) continue; a.push({ t, d: c.d, key: true, data: c.data }); end = t + c.d; } // audio made inside a gap would overlap: dropped
  return { video: v, audio: a };
}

export function ring(keep = 10e6) {
  let v = [], a = [];
  /** Drops what is older than the last keyframe that is at least `keep` back. */
  function prune() {
    const last = v[v.length - 1]; if (!last) return;
    let cut = 0; for (let i = 0; i < v.length; i++) { if (v[i].t > last.t - keep) break; if (v[i].key) cut = i; }
    if (cut > 0) v = v.slice(cut);
    const from = v[0].t - 100000; let j = 0; while (j < a.length && a[j].t < from) j++; if (j) a = a.slice(j);
  }
  return {
    video(c) { if (!v.length && !c.key) return; v.push(c); prune(); },
    audio(c) { a.push(c); if (a.length > 2000) a = a.slice(-1500); },
    clear() { v = []; a = []; },
    get seconds() { return v.length > 1 ? (v[v.length - 1].t - v[0].t) / 1e6 : 0; },
    get bytes() { let n = 0; for (const c of v) n += c.data.length; for (const c of a) n += c.data.length; return n; },
    get last() { return v[v.length - 1] || null; },
    /** The clip: from the newest keyframe at least `keep` back (or the oldest one there is), times from 0, gaps squeezed. */
    take(len = keep) {
      if (!v.length) return null;
      const last = v[v.length - 1]; let s = 0; for (let i = 0; i < v.length; i++) { if (v[i].t > last.t - len) break; if (v[i].key) s = i; }
      const vs = v.slice(s), t0 = vs[0].t, as = a.filter((c) => c.t >= t0 && c.t <= last.t + last.d);
      const q = squeeze(vs, as); const z = q.video[0].t;
      for (const c of q.video) c.t -= z; for (const c of q.audio) c.t -= z;
      return { video: q.video, audio: q.audio.filter((c) => c.t >= 0) };
    },
  };
}
