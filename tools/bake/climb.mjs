// node tools/bake/climb.mjs [ids...]   Gives every creature that goes over the sea wall the clips for it: `climb`, and `climb2` with the other leg first.
// Run it after plant.mjs and again whenever a creature is baked anew or the curves in js/sim/wall.js change: old clips of these names are replaced.
// No source model is needed. The joints are read out of the clips that are there already: a joint is the one point that two bones carry to the same
// place in every frame. Hands and feet are then put where they belong on the wall, and elbows and knees follow.
import { readFileSync, writeFileSync } from 'node:fs';
import { MONSTERS } from '../../js/sim/data.js'; import { WALL, wayOver, over, glide } from '../../js/sim/wall.js';
const dir = new URL('../../assets/models/', import.meta.url).pathname, FRAMES = { climb: 34, step: 30, crawl: 28, leap: 14 };
/** Which bones move as one, as [from bone, piece]: P hips, S chest, N head, then upper arm, forearm and hand, thigh, shin and foot, left (A, L) and right (B, R).
 *  J: the two bones on either side of each joint. Where no arm is named the arms hang from the chest as they are.
 *  base: [clip, frame] it stands in, for one whose `idle` will not do. */
const RIG = {
  drowned: { k: 'drowned', of: [[0, 'P'], [1, 'L0'], [2, 'L1'], [3, 'L2'], [5, 'R0'], [6, 'R1'], [7, 'R2'], [9, 'S'], [12, 'A0'], [13, 'A1'], [14, 'A2'], [30, 'S'], [31, 'B0'], [32, 'B1'], [33, 'B2'], [49, 'N']], J: { S: [0, 9], N: [10, 49], A0: [11, 12], A1: [12, 13], A2: [13, 14], B0: [30, 31], B1: [31, 32], B2: [32, 33], L0: [0, 1], L1: [1, 2], L2: [2, 3], R0: [0, 5], R1: [5, 6], R2: [6, 7] } },
  husk: { k: 'runner', of: [[0, 'P'], [2, 'S'], [4, 'N'], [9, 'S'], [10, 'A0'], [11, 'A1'], [12, 'A2'], [32, 'S'], [34, 'B0'], [35, 'B1'], [36, 'B2'], [56, 'S'], [57, 'P'], [58, 'L0'], [59, 'L1'], [60, 'L2'], [62, 'P'], [63, 'R0'], [64, 'R1'], [65, 'R2']], J: { S: [1, 2], N: [3, 4], A0: [9, 10], A1: [10, 11], A2: [11, 24], B0: [33, 34], B1: [34, 35], B2: [35, 36], L0: [57, 58], L1: [58, 59], L2: [59, 60], R0: [62, 63], R1: [63, 64], R2: [64, 65] } },
  stalker: { k: 'stalker', of: [[0, 'L2'], [2, 'P'], [3, 'S'], [5, 'N'], [7, 'S'], [8, 'A0'], [9, 'A1'], [10, 'A2'], [21, 'S'], [22, 'B0'], [23, 'B1'], [24, 'B2'], [35, 'P'], [36, 'L0'], [37, 'L1'], [38, 'P'], [39, 'R0'], [40, 'R1'], [41, 'R2']], J: { S: [2, 3], N: [4, 5], A0: [7, 8], A1: [8, 9], A2: [9, 10], B0: [21, 22], B1: [22, 23], B2: [23, 24], L0: [2, 36], L1: [36, 37], L2: [37, 1], R0: [2, 39], R1: [39, 40], R2: [40, 41] } },
  ripper: { k: 'ripper', of: [[0, 'P'], [2, 'S'], [4, 'N'], [6, 'S'], [7, 'A0'], [8, 'A1'], [9, 'A2'], [13, 'S'], [14, 'B0'], [15, 'B1'], [16, 'B2'], [20, 'L0'], [21, 'L1'], [22, 'L2'], [24, 'R0'], [25, 'R1'], [26, 'R2']], J: { S: [1, 2], N: [3, 4], A0: [6, 7], A1: [7, 8], A2: [8, 9], B0: [13, 14], B1: [14, 15], B2: [15, 16], L0: [0, 20], L1: [20, 21], L2: [21, 22], R0: [0, 24], R1: [24, 25], R2: [25, 26] } },
  coat: { k: 'coat', of: [[0, 'P'], [1, 'S'], [3, 'N'], [6, 'P'], [9, 'A0'], [10, 'A1'], [11, 'A2'], [12, 'L0'], [13, 'L1'], [14, 'L2'], [16, 'P'], [17, 'B0'], [18, 'B1'], [19, 'B2'], [20, 'R0'], [21, 'R1'], [22, 'R2'], [24, 'P']], J: { S: [0, 1], N: [2, 4], A0: [2, 9], A1: [9, 10], A2: [10, 11], B0: [2, 17], B1: [17, 18], B2: [18, 19], L0: [0, 12], L1: [12, 13], L2: [13, 14], R0: [0, 20], R1: [20, 21], R2: [21, 22] } },
  bloater: { k: 'bloater', of: [[0, 'P'], [1, 'S'], [4, 'N'], [6, 'S'], [7, 'A0'], [8, 'A1'], [9, 'A2'], [10, 'S'], [11, 'B0'], [12, 'B1'], [13, 'B2'], [14, 'L0'], [15, 'L1'], [16, 'L2'], [18, 'R0'], [19, 'R1'], [20, 'R2']], J: { S: [0, 1], N: [3, 4], A0: [6, 7], A1: [7, 8], A2: [8, 9], B0: [10, 11], B1: [11, 12], B2: [12, 13], L0: [0, 14], L1: [14, 15], L2: [15, 17], R0: [0, 18], R1: [18, 19], R2: [19, 20] } },
  brute: { k: 'brute', of: [[0, 'P'], [1, 'L0'], [2, 'L1'], [3, 'L2'], [5, 'R0'], [6, 'R1'], [7, 'R2'], [9, 'S'], [49, 'N']], J: { S: [0, 9], N: [10, 49], L0: [0, 1], L1: [1, 2], L2: [2, 3], R0: [0, 5], R1: [5, 6], R2: [6, 7] } },
  goonch: { k: 'goonch', base: ['walk', 13], of: [[0, 'P'], [1, 'S'], [4, 'N'], [6, 'S'], [20, 'R0'], [21, 'R1'], [22, 'R2'], [24, 'L0'], [25, 'L1'], [26, 'L2']], J: { S: [0, 1], N: [3, 4], L0: [0, 24], L1: [24, 25], L2: [25, 26], R0: [0, 20], R1: [20, 21], R2: [21, 22] } },
  butcher: { k: 'butcher', of: [[0, 'P'], [1, 'S'], [4, 'N'], [13, 'S'], [59, 'L0'], [60, 'L1'], [61, 'L2'], [66, 'R0'], [67, 'R1'], [68, 'R2'], [73, 'R0'], [74, 'L0']], J: { S: [0, 1], N: [3, 4], L0: [0, 59], L1: [59, 60], L2: [60, 61], R0: [0, 66], R1: [66, 67], R2: [67, 68] } },
  hound: { k: 'hound', clip: 'run', turns: 0.5, at: 0.1 },
};
/** What the body does on its way, as [share of the time, ...]. lean: radians forward; sink: how much lower the hips are than when it stands; hand: where the hands are on the wall
 *  and how firmly; first, last: the two feet, [time, metres beyond the middle of the wall, above the ground]; 's' and 'e' are where it set out and where it arrives. */
const ACT = {
  climb: {
    lean: [[0, 0], [0.2, 0.22], [0.46, 0.8], [0.62, 0.9], [0.8, 0.4], [0.92, 0.55], [1, 0]], sink: [[0, 0], [0.2, 0.05], [0.46, 0.0], [0.62, 0.2], [0.8, 0.02], [0.92, 0.24], [1, 0]],
    hand: [[0, -0.3, 0], [0.15, -0.3, 1], [0.48, -0.3, 1], [0.6, 0.28, 1], [0.8, 0.3, 1], [0.93, 0.5, 0], [1, 0.5, 0]],
    first: [[0, 's', 0], [0.22, 's', 0], [0.34, -0.7, 0.55], [0.44, -0.52, 1.25], [0.5, -0.24, 1.22], [0.66, -0.2, 1.22], [0.74, 0.3, 1.3], [0.82, 0.68, 0.7], [0.91, 'e', 0], [1, 'e', 0]],
    last: [[0, 's', 0], [0.38, 's', 0], [0.48, -0.72, 0.5], [0.56, -0.56, 1.24], [0.63, -0.02, 1.27], [0.69, 0.22, 1.24], [0.77, 0.66, 0.72], [0.86, 'e', 0], [1, 'e', 0]],
  },
  step: {
    lean: [[0, 0], [0.24, 0.18], [0.5, 0.36], [0.72, 0.2], [0.88, 0.14], [1, 0]], sink: [[0, 0], [0.24, 0.03], [0.6, 0.08], [0.82, 0.1], [1, 0]],
    first: [[0, 's', 0], [0.05, 's', 0], [0.17, -1, 0.95], [0.27, -0.4, 1.5], [0.35, 0, 1.22], [0.7, 0, 1.22], [0.84, 0.75, 1], [0.95, 'e', 0], [1, 'e', 0]],
    last: [[0, 's', 0], [0.38, 's', 0], [0.48, -0.95, 1], [0.57, -0.1, 1.55], [0.68, 0.8, 0.9], [0.78, 'e', 0], [1, 'e', 0]],
  },
  crawl: { lean: [[0, 0], [0.13, -0.5], [0.24, -1.15], [0.4, -1.3], [0.52, -0.7], [0.6, -0.1], [0.68, 0.35], [0.8, 0.85], [0.9, 0.6], [0.97, 0.18], [1, 0]] },
  leap: { lean: [[0, 0], [0.16, -0.5], [0.5, 0], [0.84, 0.45], [1, 0]] },
};

// --- numbers ------------------------------------------------------------------------------------------------------
const f2 = new Float32Array(1), u2 = new Uint32Array(f2.buffer), toF = (h) => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return e ? s * 2 ** (e - 15) * (1 + f / 1024) : s * 2 ** -14 * (f / 1024); };
const toH = (v) => { f2[0] = v; const x = u2[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112, m = x & 0x7fffff; if (e <= 0) { if (e < -10) return s; const k = (m | 0x800000) >> (1 - e); return s | ((k + 0x1000) >> 13); } return s | (((e << 10) | (m >> 13)) + ((m >> 12) & 1)); };
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), len = (a) => Math.sqrt(dot(a, a)), unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** A stiff motion: R turns (nine numbers, row by row), t moves. */
const spin = (ax, w) => { const [x, y, z] = unit(ax), c = Math.cos(w), s = Math.sin(w), k = 1 - c; return [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k]; };
const mul = (A, B) => [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => A[i * 3] * B[j] + A[i * 3 + 1] * B[j + 3] + A[i * 3 + 2] * B[j + 6])), turn = (R, v) => [0, 1, 2].map((i) => R[i * 3] * v[0] + R[i * 3 + 1] * v[1] + R[i * 3 + 2] * v[2]), ONE = [1, 0, 0, 0, 1, 0, 0, 0, 1];
/** The turn that takes direction a to b by the shortest way. */
const swing = (a, b, k = 1) => { const u = unit(a), v = unit(b), c = cross(u, v), w = Math.atan2(len(c), dot(u, v)); return w < 1e-5 ? ONE : spin(len(c) < 1e-6 ? [1, 0, 0] : c, w * k); };
/** Turns about the point `at`, which comes to lie on `to`. */
const about = (R, at, to) => ({ R, t: sub(to, turn(R, at)) }), go = (X, v) => add(turn(X.R, v), X.t);

function load(id) {
  const raw = readFileSync(`${dir}${id}.bin`), buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length), n = new DataView(buf).getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), T = { Uint16Array, Int8Array, Uint8Array, Uint32Array }, view = ([at, l, type]) => new T[type](buf.slice(4 + n + at, 4 + n + at + l * T[type].BYTES_PER_ELEMENT));
  for (const l of meta.lods) for (const k in l) if (Array.isArray(l[k])) l[k] = view(l[k]); let A = view(meta.anim); const W = meta.bones * 12; for (const k of ['climb2', 'climb']) if (meta.clips[k]) { A = A.slice(0, Math.min(A.length, meta.clips[k].start * W)); delete meta.clips[k]; } meta.anim = A; return meta;
}
function save(id, meta) {
  const parts = []; let at = 0; const put = (a) => { const e = [at, a.length, a.constructor.name]; parts.push([at, a]); at = Math.ceil((at + a.byteLength) / 4) * 4; return e; }, M = { ...meta, lods: meta.lods.map((l) => Object.fromEntries(Object.entries(l).map(([k, v]) => [k, ArrayBuffer.isView(v) ? put(v) : v]))) }; M.anim = put(meta.anim);
  const txt = new TextEncoder().encode(JSON.stringify(M)), head = new Uint8Array(Math.ceil((txt.length + 4) / 4) * 4 - 4).fill(32); head.set(txt); const out = new Uint8Array(4 + head.length + at); new DataView(out.buffer).setUint32(0, head.length, true); out.set(head, 4); for (const [o, a] of parts) out.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), 4 + head.length + o); writeFileSync(`${dir}${id}.bin`, out); return out.length;
}

for (const id of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(RIG)) {
  const Q = RIG[id], D = MONSTERS[Q.k], way = wayOver(D), act = ACT[way], meta = load(id), B = meta.bones, W = B * 12, A = meta.anim, bone = (row, b) => Array.from({ length: 12 }, (_, i) => toF(A[row * W + b * 12 + i])), at = (M, v) => [0, 1, 2].map((i) => M[i * 4] * v[0] + M[i * 4 + 1] * v[1] + M[i * 4 + 2] * v[2] + M[i * 4 + 3]), N = FRAMES[way], rows = A.length / W, extra = [];
  const u0 = over(D, way, 0)[0], u1 = over(D, way, 1)[0];
  /** One frame: every bone of row `row`, moved along with its piece. */
  const write = (row, of) => { const o = new Uint16Array(W); for (let b = 0; b < B; b++) { const M = bone(row, b), X = of(b); for (let j = 0; j < 4; j++) { const c = [M[j], M[4 + j], M[8 + j]], v = turn(X.R, c); for (let i = 0; i < 3; i++) o[b * 12 + i * 4 + j] = toH(v[i] + (j === 3 ? X.t[i] : 0)); } } return o; };
  if (Q.clip) { // on all fours: the whole body turns, and its legs go on with what they do
    const c = meta.clips[Q.clip], mid = [0, 0.45 * meta.height, 0]; for (let f = 0; f < N; f++) { const p = f / (N - 1), X = about(spin([1, 0, 0], glide(act.lean, p, 1)), mid, mid); extra.push(write(c.start + Math.round(((Q.at || 0) + p * Q.turns) * c.frames) % c.frames, () => X)); }
  } else for (const flip of [0, 1]) {
    const base = Q.base ? meta.clips[Q.base[0]].start + Q.base[1] : meta.clips.idle.start, of = (b) => { let g = 'P'; for (const [from, k] of Q.of) if (b >= from) g = k; return g; }, J = {}, seen = []; for (const c of Object.values(meta.clips)) for (let f = 0; f < c.frames; f += 2) seen.push(c.start + f);
    for (const [k, [a, b]] of Object.entries(Q.J)) J[k] = joint(a, b); // where each joint is while it stands
    function joint(a, b) { // the point p for which (Ma - Mb) p = 0 in every frame, as near as can be to the corners that hang on both bones
      const l = meta.lods[0], mine = [0, 0, 0, 0], M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], v = [0, 0, 0]; for (let i = 0; i < l.count; i++) { let wa = 0, wb = 0; for (let k = 0; k < 4; k++) { if (l.si[i * 4 + k] === a) wa += l.sw[i * 4 + k]; if (l.si[i * 4 + k] === b) wb += l.sw[i * 4 + k]; } const w = wa * wb + wb * 1e-3; if (!w) continue; for (let k = 0; k < 3; k++) mine[k] += w * (meta.bbox[0][k] + (l.pos[i * 4 + k] / 65535) * (meta.bbox[1][k] - meta.bbox[0][k])); mine[3] += w; } const c = mine.slice(0, 3).map((x) => x / (mine[3] || 1));
      for (const r of seen) { const P = bone(r, a), K = bone(r, b); for (let k = 0; k < 3; k++) { const d = [0, 1, 2].map((i) => P[k * 4 + i] - K[k * 4 + i]), e = K[k * 4 + 3] - P[k * 4 + 3]; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) M[i][j] += d[i] * d[j]; v[i] += d[i] * e; } } }
      const w = ((M[0][0] + M[1][1] + M[2][2]) / 3 + 1e-12) * 2e-3; for (let i = 0; i < 3; i++) { M[i][i] += w; v[i] += w * c[i]; } const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]), E = det(M), p = [0, 1, 2].map((k) => det(M.map((row, i) => row.map((x, j) => (j === k ? v[i] : x)))) / E); return at(bone(base, a), p);
    }
    const hip = mix(J.L0, J.R0, 0.5), sizes = Object.fromEntries(['L', 'R', 'A', 'B'].filter((s) => J[s + '0']).map((s) => [s, [len(sub(J[s + '1'], J[s + '0'])), len(sub(J[s + '2'], J[s + '1']))]]));
    if (!flip) console.log(id, way, 'hips', hip[1].toFixed(2), 'legs', sizes.L.map((v) => v.toFixed(2)).join('+'), sizes.R.map((v) => v.toFixed(2)).join('+'), sizes.A ? `arms ${sizes.A.map((v) => v.toFixed(2)).join('+')} ${sizes.B.map((v) => v.toFixed(2)).join('+')}` : '', 'sets out', u0.toFixed(2));
    for (let f = 0; f < N; f++) {
      const p = f / (N - 1), [u, h] = over(D, way, p), X = {}, lean = glide(act.lean, p, 1), sink = glide(act.sink, p, 1) * hip[1] / 0.95;
      X.P = about(spin([1, 0, 0], lean * 0.55), hip, [hip[0], hip[1] - sink, hip[2]]); X.S = about(spin([1, 0, 0], lean), J.S, go(X.P, J.S)); X.N = about(spin([1, 0, 0], lean * 0.35), J.N, go(X.S, J.N));
      /** Two bones from a joint that is given to a point that is asked for; the joint between them goes to the side of `pole`. */
      const limb = (s, from, to, pole, R0) => { const [a, b] = sizes[s], j0 = J[s + '0'], j1 = J[s + '1'], j2 = J[s + '2'], S = go(from, j0); let d = sub(to, S), l = len(d); const most = (a + b) * 0.995, least = Math.abs(a - b) + 0.05; d = unit(d); l = Math.min(most, Math.max(least, l)); const c = (a * a + l * l - b * b) / (2 * l), y = Math.sqrt(Math.max(0, a * a - c * c)), q = unit(add(pole, d, -dot(pole, d))), K = add(add(S, d, c), q, y), E = add(S, d, l); X[s + '0'] = about(mul(swing(turn(R0, sub(j1, j0)), sub(K, S)), R0), j0, S); const R1 = X[s + '0'].R; X[s + '1'] = about(mul(swing(turn(R1, sub(j2, j1)), sub(E, K)), R1), j1, K); return E; };
      for (const s of ['L', 'R']) { const K = (s === 'L') !== !!flip ? act.first : act.last, j2 = J[s + '2'], unitU = way === 'step' ? -u0 : 1, keys = K.map(([t, a, b]) => [t, a === 's' ? u0 + j2[2] : a === 'e' ? u1 + j2[2] : a * unitU, b, a === 's' || a === 'e' ? 0 : 1]), to = [j2[0], j2[1] + glide(keys, p, 2) - h, glide(keys, p, 1) - u], hang = glide(keys, p, 3) * (p > 0.3 && p < 0.7 ? 0 : 1);
        const E = limb(s, X.P, to, [s === 'L' ? 0.22 : -0.22, 0, 1], spin([1, 0, 0], lean * 0.55)); X[s + '2'] = about(spin([1, 0, 0], 0.5 * hang), j2, E); }
      if (sizes.A) for (const s of ['A', 'B']) { const q = Math.min(1, Math.max(0, p + (s === 'A' ? -0.015 : 0.015))), j2 = J[s + '2'], k = glide(act.hand, q, 2), free = go(X.S, j2), side = Math.sign(J[s + '0'][0]) * Math.max(0.24, Math.abs(J[s + '0'][0]) * 1.15), E = limb(s, X.S, mix(free, [side, WALL.top + 0.07 - h, glide(act.hand, q, 1) - u], k), add(mix(sub(go(X.S, J[s + '1']), go(X.S, J[s + '0'])), [Math.sign(side) * 0.5, 0.1, -0.5], k), [0, 0, 1e-3]), X.S.R); X[s + '2'] = about(X[s + '1'].R, j2, E);
        const tip = sub(go(X[s + '1'], j2), go(X[s + '1'], J[s + '1'])); X[s + '2'] = about(mul(swing(tip, [0, -0.25, 1], k * 0.75), X[s + '1'].R), j2, E); }
      for (const s of ['A', 'B']) for (const i of [0, 1, 2]) X[s + i] ||= X.S; extra.push(write(base, (b) => X[of(b)]));
    }
  }
  const all = new Uint16Array(A.length + extra.length * W); all.set(A); extra.forEach((r, i) => all.set(r, A.length + i * W)); meta.anim = all; meta.clips.climb = { start: rows, frames: N, fps: 20 }; if (extra.length > N) meta.clips.climb2 = { start: rows + N, frames: N, fps: 20 }; console.log(`  ${extra.length} frames, ${(save(id, meta) / 1024).toFixed(0)} KB`);
}
