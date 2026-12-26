// A very small WebGL layer for the 3D overworld (MAX-142): one shader, flat-colour meshes, paper cutouts from 2D canvases, a few matrices.
// No library: the whole game stays one small file. Everything is WebGL 1 so that old Macs and software rendering cope.

const VS = `attribute vec3 aP; attribute vec3 aN; attribute vec2 aT; attribute vec3 aC;
uniform mat4 uVP; uniform mat4 uM; varying vec2 vT; varying vec3 vC; varying float vL;
void main() { vec4 w = uM * vec4(aP, 1.0); gl_Position = uVP * w; vec3 n = normalize((uM * vec4(aN, 0.0)).xyz);
  vL = 0.6 + 0.4 * max(dot(n, normalize(vec3(-0.45, 0.85, 0.55))), 0.0); vT = aT; vC = aC; }`;
const FS = `precision mediump float; uniform sampler2D uS; uniform float uTex; uniform vec4 uTint; uniform float uLit; uniform float uCut;
varying vec2 vT; varying vec3 vC; varying float vL;
void main() { vec4 c = uTex > 0.5 ? texture2D(uS, vT) : vec4(vC, 1.0); if (c.a < uCut) discard; float l = mix(1.0, vL, uLit); gl_FragColor = vec4(c.rgb * l * uTint.rgb, c.a * uTint.a); }`;

/** Why the last open() gave nothing, in the browser's words when it said any (MAX-189: the no-3D screen shows it). */
export let whyNot = '';
/** A GL context on `canvas`, or null when there is none (no WebGL, a blocked GPU); whyNot says why. */
export function open(canvas) {
  let gl = null, said = ''; whyNot = '';
  const heard = (e) => { said = (e && e.statusMessage) || said; }; canvas.addEventListener('webglcontextcreationerror', heard);
  try { if (typeof WebGLRenderingContext === 'undefined') { whyNot = 'this browser has no WebGL at all'; return null; } gl = canvas.getContext('webgl', { alpha: false, antialias: true, depth: true, premultipliedAlpha: false, preserveDrawingBuffer: true, powerPreference: 'low-power' }); } catch (e) { whyNot = 'asking for WebGL threw: ' + (e && e.message); return null; } finally { canvas.removeEventListener('webglcontextcreationerror', heard); }
  if (!gl || !(gl instanceof WebGLRenderingContext)) { whyNot = said ? 'the browser said: ' + said : 'the browser has WebGL but would not make a context (hardware acceleration off, or the GPU is blocked)'; return null; }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const A = {}, U = {}; for (const a of ['aP', 'aN', 'aT', 'aC']) { A[a] = gl.getAttribLocation(prog, a); }
  for (const u of ['uVP', 'uM', 'uS', 'uTex', 'uTint', 'uLit', 'uCut']) U[u] = gl.getUniformLocation(prog, u);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  return { gl, A, U };
}

// ---------------------------------------------------------------- meshes
/** Collects triangles: 11 floats a vertex (position, normal, uv, colour). */
export function builder() {
  const v = [];
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const vert = (p, n, t, c) => v.push(p[0], p[1], p[2], n[0], n[1], n[2], t[0], t[1], c[0], c[1], c[2]);
  /** A flat quad a-b-c-d (counter-clockwise seen from the front). */
  function quad(a, b, c, d, col, n) {
    const k = typeof col === 'string' ? rgb(col) : col;
    if (!n) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; n = n.map((q) => q / l); }
    vert(a, n, [0, 1], k); vert(b, n, [1, 1], k); vert(c, n, [1, 0], k); vert(a, n, [0, 1], k); vert(c, n, [1, 0], k); vert(d, n, [0, 0], k);
  }
  const shade = (hex, f) => rgb(hex).map((q) => Math.min(1, q * f));
  /** An axis-aligned box. top: colour of the lid (default a little lighter). */
  function box(x0, y0, z0, x1, y1, z1, col, top) {
    const s = shade(col, 0.82), f = rgb(col), t = top ? rgb(top) : shade(col, 1.12);
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], f); quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], s);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], s); quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], s);
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], t);
  }
  /** A pyramid-ish cone (n sides) standing on y0. */
  function cone(x, y0, z, r, h, col, n = 10, rTop = 0) {
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, P = (q, rr, y) => [x + Math.cos(q) * rr, y, z + Math.sin(q) * rr];
      const sh = 0.75 + 0.35 * Math.max(0, Math.sin((a + b) / 2)); quad(P(b, r, y0), P(a, r, y0), P(a, rTop || 0.01, y0 + h), P(b, rTop || 0.01, y0 + h), shade(col, sh)); }
  }
  /** Flat ground rectangle at height y. */
  const ground = (x0, z0, x1, z1, col, y = 0) => quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], col, [0, 1, 0]);
  return { v, quad, box, cone, ground, rgb, shade };
}
/** Uploads a builder's triangles. */
export function mesh(G, b) { const { gl } = G, buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(b.v), gl.STATIC_DRAW); return { buf, n: b.v.length / 11 }; }
/** The one unit quad every cutout uses: x -0.5..0.5, y 0..1, facing +z. */
export function unitQuad(G) { const b = builder(); b.quad([-0.5, 0, 0], [0.5, 0, 0], [0.5, 1, 0], [-0.5, 1, 0], '#ffffff', [0, 0, 1]); return mesh(G, b); }

/** Draws a mesh with model matrix m. o: { tex, tint:[r,g,b,a], lit (0..1), cut } */
export function draw(G, me, m, o = {}) {
  const { gl, A, U } = G; gl.bindBuffer(gl.ARRAY_BUFFER, me.buf);
  const S = 44; gl.enableVertexAttribArray(A.aP); gl.vertexAttribPointer(A.aP, 3, gl.FLOAT, false, S, 0); gl.enableVertexAttribArray(A.aN); gl.vertexAttribPointer(A.aN, 3, gl.FLOAT, false, S, 12);
  gl.enableVertexAttribArray(A.aT); gl.vertexAttribPointer(A.aT, 2, gl.FLOAT, false, S, 24); gl.enableVertexAttribArray(A.aC); gl.vertexAttribPointer(A.aC, 3, gl.FLOAT, false, S, 32);
  gl.uniformMatrix4fv(U.uM, false, m); gl.uniform1f(U.uTex, o.tex ? 1 : 0); if (o.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex); gl.uniform1i(U.uS, 0); }
  const t = o.tint || WHITE; gl.uniform4f(U.uTint, t[0], t[1], t[2], t[3] == null ? 1 : t[3]); gl.uniform1f(U.uLit, o.lit == null ? 1 : o.lit); gl.uniform1f(U.uCut, o.cut == null ? 0.5 : o.cut);
  gl.drawArrays(gl.TRIANGLES, 0, me.n);
}
const WHITE = [1, 1, 1, 1];

// ---------------------------------------------------------------- textures from canvases
/** A texture holding a 2D canvas; tex.put(canvas) replaces the picture. */
export function texture(G, canvas) {
  const { gl } = G, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  t.put = (cv) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); };
  if (canvas) t.put(canvas); return t;
}

// ---------------------------------------------------------------- matrices (column-major, like GL)
export function perspective(fovy, aspect, near, far) { const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far); return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]); }
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** View matrix and the camera's own axes (for picking). roll: radians around the view direction. */
export function lookAt(eye, at, roll = 0) {
  const f = norm(sub(at, eye)); let up = [Math.sin(roll), Math.cos(roll), 0]; const r = norm(cross(f, up)); up = cross(r, f);
  const m = new Float32Array([r[0], up[0], -f[0], 0, r[1], up[1], -f[1], 0, r[2], up[2], -f[2], 0, -(r[0] * eye[0] + r[1] * eye[1] + r[2] * eye[2]), -(up[0] * eye[0] + up[1] * eye[1] + up[2] * eye[2]), f[0] * eye[0] + f[1] * eye[1] + f[2] * eye[2], 1]);
  return { m, r, up, f, eye };
}
export function mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
/** translate(x,y,z) * rotateY(ry) * rotateX(rx) * rotateZ(rz) * scale(sx,sy,1), in one go. */
export function place(x, y, z, sx, sy, ry = 0, rx = 0, rz = 0, out = new Float32Array(16)) {
  const cy = Math.cos(ry), sY = Math.sin(ry), cx = Math.cos(rx), sX = Math.sin(rx), cz = Math.cos(rz), sZ = Math.sin(rz);
  // R = Ry * Rx * Rz
  const r00 = cy * cz + sY * sX * sZ, r01 = -cy * sZ + sY * sX * cz, r02 = sY * cx, r10 = cx * sZ, r11 = cx * cz, r12 = -sX, r20 = -sY * cz + cy * sX * sZ, r21 = sY * sZ + cy * sX * cz, r22 = cy * cx;
  out[0] = r00 * sx; out[1] = r10 * sx; out[2] = r20 * sx; out[3] = 0; out[4] = r01 * sy; out[5] = r11 * sy; out[6] = r21 * sy; out[7] = 0; out[8] = r02; out[9] = r12; out[10] = r22; out[11] = 0; out[12] = x; out[13] = y; out[14] = z; out[15] = 1;
  return out;
}
export const IDENT = place(0, 0, 0, 1, 1);
