// The sea wall, for what comes out of the sea. It is solid: whoever meets it walks round by an opening that is near enough, and where there is none
// it goes over the top, each kind in its own way. The same curves move it here and pose it in its clip (tools/bake/climb.mjs), so that its hands lie on the edge.
//   m.vault = { w, side, b, k, T, p, q }   the piece of wall it is on, from which side it came (1: the sea), where along the piece, how, how long that
//                                          takes, how far it is, 0 to 1, and how far it was a moment ago
//   m.gate = { P, i, t }                   the corners of its way round the end of the wall
import { clamp, lerp, smooth, turnTo } from './util.js';
import { Z0, Z1 } from './map.js';
import { cellOf } from './nav.js';

/** Metres: half as thick as it is, its top above the ground it was built on, and half the length of one piece. */
export const WALL = { hw: 0.46, top: 1.22, half: 2.15 };
/** How long one that is past it keeps to the land side before it believes that there is no way on but back over it, in seconds. */
const PENT = 8;
/** From how far a creature takes notice of it. */
const NOTICE = 7;
/** How a creature gets over it. tread: it is so big that it walks over it without noticing. */
export const wayOver = (d) => (d.boss || d.shell ? 'tread' : d.leap ? 'leap' : d.arc ? 'crawl' : d.h > 2.6 ? 'step' : 'climb');
/** How far in front of the middle of the wall it begins. */
const FROM = { climb: (d) => WALL.hw + Math.max(0.42, d.r * 0.9), crawl: () => 1.3, step: (d) => WALL.hw + d.r * 0.9, leap: () => 2.3 };
/** Share of the time, metres beyond the middle of the wall, and how high it is off the ground. For those who step over it the second number is in parts of where they began. */
const PATH = {
  climb: [[0, -0.88, 0], [0.2, -0.84, 0], [0.46, -0.52, 0.6], [0.62, -0.05, 0.86], [0.8, 0.56, 0.42], [0.92, 0.92, 0], [1, 1, 0]],
  crawl: [[0, -1.3, 0], [0.18, -0.98, 0.14], [0.38, -0.82, 0.74], [0.52, -0.46, 1.2], [0.6, 0, 1.27], [0.68, 0.46, 1.2], [0.82, 0.82, 0.66], [0.94, 1.04, 0.1], [1, 1.35, 0]],
  step: [[0, -1, 0], [0.24, -0.82, 0], [0.45, -0.32, 0.42], [0.6, 0.06, 0.74], [0.8, 0.62, 0.26], [1, 1.05, 0]],
};
/** A smooth line through keys [t, a, b, ...] that never swings out beyond them. */
export function glide(K, t, i) {
  let n = 1; while (n < K.length - 1 && t > K[n][0]) n++; const a = K[n - 1], b = K[n], w = b[0] - a[0], s = (b[i] - a[i]) / w, slope = (j) => { if (j < 1 || j > K.length - 2) return 0; const l = (K[j][i] - K[j - 1][i]) / (K[j][0] - K[j - 1][0]), r = (K[j + 1][i] - K[j][i]) / (K[j + 1][0] - K[j][0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const u = clamp((t - a[0]) / w), p = slope(n - 1) * w, q = slope(n) * w, c = s * w; return a[i] + u * (p + u * (3 * c - 2 * p - q + u * (p + q - 2 * c)));
}
/** Where it is at p of its way over: metres beyond the middle of the wall, and how high. */
export function over(d, k, p) {
  if (k === 'leap') return [lerp(-FROM.leap(), FROM.leap(), p), 4 * 1.75 * p * (1 - p)]; return [glide(PATH[k], p, 1) * (k === 'step' ? FROM.step(d) : k === 'climb' ? FROM.climb(d) / 0.88 : 1), glide(PATH[k], p, 2)];
}
/** How long it takes, in seconds: the quick are quick at this too. */
const TIME = { climb: (v) => clamp(0.7 + 3.4 / v, 1.25, 2.8), crawl: (v) => clamp(0.5 + 3.1 / v, 1.1, 2.4), step: (v) => clamp(0.5 + 3.4 / v, 1.3, 2.2), leap: (v) => 4.6 / Math.max(5, v) };
/** How much of its weight is on the wall. */
const held = (p) => smooth(0.15, 0.42, p) * (1 - smooth(0.74, 0.95, p));

const lines = new WeakMap();
/** The wall of a map: its pieces from north to south, each with the stretch it belongs to, and the two ends of every stretch. */
export function lineOf(map) {
  let L = lines.get(map); if (L) return L; const at = new Map(map.statics.filter((s) => s.k === 'wall').map((s) => [s.x + ' ' + s.z, s])), W = map.walls.map((w) => ({ x: w.x, z: w.z, c: Math.cos(w.yaw), s: Math.sin(w.yaw), lo: WALL.half, hi: WALL.half, top: (at.get(w.x + ' ' + w.z)?.y ?? map.height(w.x, w.z) - 0.5) + 0.5 + WALL.top })).sort((a, b) => a.z - b.z), runs = [];
  W.forEach((w, i) => { const p = W[i - 1]; if (p && Math.hypot(w.x - p.x, w.z - p.z) < 4.6) { p.hi = w.lo = 9; w.run = p.run; } else runs.push((w.run = { W: [] })); w.run.W.push(w); });
  for (const r of runs) r.ends = [[r.W[0], -1], [r.W.at(-1), 1]].map(([w, dir]) => ({ w, dir, x: w.x + w.s * WALL.half * dir, z: w.z + w.c * WALL.half * dir }));
  const by = Array.from({ length: Z1 - Z0 + 1 }, (_, i) => { let b = null, bd = 3.6; for (const w of W) { const d = Math.abs(w.z - Z0 - i); if (d < bd) { bd = d; b = w; } } return b; }); L = { W, runs, by }; lines.set(map, L); return L;
}
const close = (map, z) => lineOf(map).by[Math.round(clamp(z, Z0, Z1) - Z0)];
/** How far a point is from the middle of this piece: across it, more than 0 towards the sea, and along it. */
const across = (w, x, z) => (x - w.x) * w.c - (z - w.z) * w.s, along = (w, x, z) => (x - w.x) * w.s + (z - w.z) * w.c;
/** The piece of wall straight in front of or behind this point, or null at an opening. */
export function pieceAt(map, x, z) { const w = close(map, z); if (!w) return null; const b = along(w, x, z); return b > -w.lo && b < w.hi ? w : null; }
/** Is the wall between these two? */
export function parted(map, a, b) { const w = pieceAt(map, a.x, a.z); if (!w) return false; const p = across(w, a.x, a.z), q = across(w, b.x, b.z); if (p * q >= 0) return false; const t = p / (p - q); return !!pieceAt(map, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t); }

/** Is this place in the wall or beyond it, for somebody who is at `a`? `r`: how far off the concrete it has to be. */
export function behind(map, a, x, z, r = 0) { const w = pieceAt(map, x, z); return !!w && across(w, x, z) * (across(w, a.x, a.z) < 0 ? -1 : 1) < WALL.hw + r; }

/** How much higher than the ground something lies here because of the wall: on top of it by all its height, and from there down to nothing within `wide` metres. */
export function sill(map, x, z, wide = 0) {
  const w = close(map, z); if (!w) return 0; const a = Math.abs(across(w, x, z)) - WALL.hw; if (a > wide) return 0; const b = along(w, x, z), d = Math.hypot(Math.max(0, a), Math.max(0, b - w.hi, -w.lo - b)); if (d > wide) return 0;
  return Math.max(0, w.top - map.height(x, z)) * (d > 0 ? 1 - smooth(0, wide, d) : 1);
}
/** The ground with the wall on it, for bodies that are laid over both: the sand worm and the arms of the octopus. */
export const paved = (map, wide) => ({ height: (x, z) => map.height(x, z) + sill(map, x, z, wide) });
/** The same for the shader that lifts the feet of the giants (view/crowd.js). Four numbers for every metre from north to south: where the middle of the wall is, its top, the cosine of its yaw, and 1, or 0 where there is none. */
export function profile(map) {
  const D = new Float32Array((Z1 - Z0 + 1) * 4); for (let i = 0; i <= Z1 - Z0; i++) { const z = Z0 + i, L = lineOf(map); let w = L.by[i], on = 0; if (w) { const b = (z - w.z) / w.c; on = b > -w.lo && b < w.hi ? 1 : 0; } else w = L.W.reduce((a, o) => (Math.abs(o.z - z) < Math.abs(a.z - z) ? o : a)); D.set([w.x + (on ? ((z - w.z) * w.s) / w.c : 0), w.top, w.c, on], i * 4); } return D;
}
/** How far a dead body whose corners are C = [x, z, ...] has to be moved to lie beside the wall and not in it: [dx, dz], or null. Most of it decides to which side. */
export function beside(map, C) {
  let x = 0, z = 0; const n = C.length / 2; for (let i = 0; i < n; i++) { x += C[i * 2] / n; z += C[i * 2 + 1] / n; } const w = close(map, z); if (!w) return null; const side = across(w, x, z) < 0 ? -1 : 1; let d = 0;
  for (let i = 0; i < n; i++) { const b = along(w, C[i * 2], C[i * 2 + 1]); if (b > -w.lo - 0.3 && b < w.hi + 0.3) d = Math.max(d, WALL.hw + 0.06 - across(w, C[i * 2], C[i * 2 + 1]) * side); } return d > 0 && d < 9 ? [w.c * side * d, -w.s * side * d] : null;
}

/** Holds a body that goes to P = [x, z] out of the wall. Returns whether it touched it. */
export function keepOff(map, m, P) {
  const w = close(map, P[1]), k = wayOver(m.def); if (!w || k === 'tread') return false; const a = across(w, P[0], P[1]), b = along(w, P[0], P[1]); if (Math.abs(a) > 2.4) return false; const r = k === 'leap' ? WALL.hw + m.r : FROM[k](m.def), put = (p, q) => { P[0] = w.x + p * w.c + q * w.s; P[1] = w.z - p * w.s + q * w.c; return true; };
  if (b > -w.lo && b < w.hi) return Math.abs(a) < r ? put(a < 0 ? -r : r, b) : false;
  const e = b > 0 ? w.hi : -w.lo, p = clamp(a, -WALL.hw, WALL.hw), da = a - p, db = b - e, l = Math.hypot(da, db), R = m.r * 0.92; return l < R ? put(p + (da / (l || 1)) * R, e + (db / (l || 1)) * R) : false; // round the end of it
}

/** Can one walk past the end of this stretch? At both ends of the beach the cliff comes down to it. */
function open(sim, e) { if (e.nav !== sim.nav) { e.nav = sim.nav; const x = e.x + e.w.s * e.dir * 1.6, z = e.z + e.w.c * e.dir * 1.6; e.open = [-2.5, 0, 2.5].every((a) => !sim.nav.steep[cellOf(x + a * e.w.c, z - a * e.w.s)]); } return e.open; }
/** The corners of the way round the nearest end, if that is no further than `far` metres along the wall. */
function round(sim, m, w, a, far) {
  const fx = m.x - a * w.c, fz = m.z + a * w.s, side = a < 0 ? -1 : 1; let best = null; for (const e of w.run.ends) { const d = Math.hypot(e.x - fx, e.z - fz); if (d < far && open(sim, e)) { far = d; best = e; } } if (!best) return null;
  const o = (m.r + 0.5 + 0.9 * m.shade) * best.dir, x = best.x + best.w.s * o, z = best.z + best.w.c * o; return { P: [1.1, -1.5].map((n) => [x + best.w.c * n * side, z - best.w.s * n * side]), i: 0, t: 0 };
}

/**
 * On its way with the direction D = [x, z] at `sp` metres a second it may meet the wall. Changes D when it goes round, returns how much of its speed
 * is left, or -1 when it has begun to climb. `reach`: what it is after can be struck from here, over the wall.
 */
export function meet(sim, m, D, sp, reach, dt) {
  const G = m.gate; if (G) { G.t += dt; const p = G.P[G.i], x = p[0] - m.x, z = p[1] - m.z, l = Math.hypot(x, z); if (l < 0.55) { if (++G.i > 1) m.gate = null; } else if (reach || G.t > 12) m.gate = null; else { D[0] = x / l; D[1] = z / l; return 1; } }
  const w = pieceAt(sim.map, m.x, m.z); if (!w) return 1; const a = across(w, m.x, m.z), side = a < 0 ? -1 : 1, d = Math.abs(a), into = -(D[0] * w.c - D[1] * w.s) * side, k = wayOver(m.def); if (d > NOTICE) return 1;
  if (k === 'tread') return d < m.r + 0.4 ? 0.75 : 1; if (into < 0.2 || sp < 0.2) return 1;
  const T = m.target; if (T && Math.hypot(T.x - m.x, T.z - m.z) < 14 && across(w, T.x, T.z) * side > 0 && pieceAt(sim.map, T.x, T.z)) return 1; // what it is after stands on this side, close to the wall: over there it would only have to come back
  if (side < 0 && !(T && across(w, T.x, T.z) > 0) && (m.pent || 0) < PENT) { if (d < m.r + 1) { m.pent = (m.pent || 0) + dt; const x = D[0] - w.c * into, z = D[1] + w.s * into, l = Math.hypot(x, z); if (l > 0.15) { D[0] = x / l; D[1] = z / l; } } return 1; } // it has the wall behind it and nothing to look for out there: where its way runs along the wall it keeps to this side
  if (!(d < 1.6 && k === 'leap')) { const g = round(sim, m, w, a, (k === 'step' ? 9 : k === 'leap' ? 3 : 4.5 + 4.5 * m.shade) * (m.queue > 1.2 ? 1.8 : 1)); if (g) { m.gate = g; m.queue = 0; return 1; } }
  const from = FROM[k](m.def); if (d > from + 0.12 || reach) { if (d > from + 1) m.queue = 0; return 1; }
  const b = along(w, m.x, m.z), z = m.z; for (const o of sim.vaults) if (o.vault && (o.vault.p < 0.72 || o.vault.side !== side) && Math.abs(o.z - z) < (o.r + m.r) * 0.95 + 0.1 && Math.abs(o.x - m.x) < 6) { m.queue = (m.queue || 0) + dt; return 0.25; } // somebody is climbing here: it waits for its turn
  m.vault = { w, side, b, k, T: TIME[k](m.def.speed * m.pace), p: 0, q: 0, off: d - from }; m.queue = m.pent = 0; m.trail = null; m.slip = m.jam = 0; sim.vaults.push(m); return -1;
}

/** One moment on the wall. Nothing else moves it meanwhile. */
export function vault(sim, m, dt) {
  const V = m.vault, w = V.w; V.q = V.p; m.anim = 'climb'; m.speed = 0; if (m.numb > 0) { m.numb -= dt; return; } V.p = Math.min(1, V.p + ((m.stun > 0 ? 0.5 : 1) * dt) / V.T);
  const p = V.p, [u, h] = over(m.def, V.k, p), a = -V.side * (u - V.off * (1 - smooth(0, 0.25, p))), on = held(p), S = m.scale; m.x = w.x + a * w.c + V.b * w.s; m.z = w.z - a * w.s + V.b * w.c; const g = sim.map.height(m.x, m.z); // a shell may have dug a hole at its foot; the larger and the smaller ones put their hands on the same edge
  m.y = V.k === 'leap' ? g + h : lerp(g, w.top - WALL.top, on) + S * h + (1 - S) * WALL.top * on; m.yaw = turnTo(m.yaw, Math.atan2(-V.side * w.c, V.side * w.s), dt * 9); m.gx = m.gz = undefined;
  if (p >= 1) { m.vault = null; m.y = g; m.anim = 'move'; m.speed = m.def.speed * (V.k === 'leap' ? 1 : 0.4); m.thinkT = 0; }
}
