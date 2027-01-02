// Every creature looks where it goes. A model that was baked at an angle walks sideways, like a crab.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { Sim, DT } from '../js/sim/sim.js'; import { spawnMonster } from '../js/sim/monsters.js'; import { angDiff } from '../js/sim/util.js'; import { cellOf } from '../js/sim/nav.js';
/** The same as `unpack` in js/view/crowd.js, which needs three.js and so cannot be read here. */
const unpack = (buf) => { const n = new DataView(buf).getUint32(0, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), view = ([at, len, type]) => new globalThis[type](buf, 4 + n + at, len); m.lods = m.lods.map((l) => Object.fromEntries(Object.entries(l).map(([k, v]) => [k, Array.isArray(v) ? view(v) : v]))); m.anim = view(m.anim); return m; };
const half = (h) => { const s = h >> 15 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return s * (e ? 2 ** (e - 15) * (1 + f / 1024) : (2 ** -14 * f) / 1024); }, DEG = 180 / Math.PI;
/** Where every corner of the coarse model is, frame by frame. */
function frames(id, clip) {
  const raw = readFileSync(new URL(`../assets/models/${id}.bin`, import.meta.url)), m = unpack(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), l = m.lods.at(-1), c = m.clips[clip], [lo, hi] = m.bbox, W = m.bones * 12, F = [];
  for (let f = 0; f < c.frames; f++) { const A = Float32Array.from({ length: W }, (_, k) => half(m.anim[(c.start + f) * W + k])); F.push(Array.from({ length: l.count }, (_, i) => { const p = [0, 1, 2].map((k) => lo[k] + (l.pos[i * 4 + k] / 65535) * (hi[k] - lo[k])), o = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = l.sw[i * 4 + k] / 255, b = l.si[i * 4 + k] * 12; if (w) for (let a = 0; a < 3; a++) o[a] += w * (A[b + a * 4] * p[0] + A[b + a * 4 + 1] * p[1] + A[b + a * 4 + 2] * p[2] + A[b + a * 4 + 3]); } return o; })); }
  return { F, H: m.height, fps: c.fps };
}
/** How far the body is turned from straight ahead: the upright mirror in which, over a whole step, its left looks most like its right. */
function turned({ F, H }) {
  const P = F[0].map((_, i) => [0, 1, 2].map((k) => F.reduce((s, f) => s + f[i][k], 0) / F.length)), mid = [0, 2].map((k) => P.reduce((s, p) => s + p[k], 0) / P.length); let best = 1e9, at = 0;
  for (let a = -90; a < 90; a += 5) { const nx = Math.cos(a / DEG), nz = -Math.sin(a / DEG); for (let o = -2; o <= 2; o++) { let s = 0; for (let i = 0; i < P.length; i += 2) { const d = (P[i][0] - mid[0]) * nx + (P[i][2] - mid[1]) * nz - o * 0.03 * H, x = P[i][0] - 2 * d * nx, z = P[i][2] - 2 * d * nz; let q = 1e9; for (const p of P) q = Math.min(q, (p[0] - x) ** 2 + (p[1] - P[i][1]) ** 2 + (p[2] - z) ** 2); s += Math.sqrt(q); } if (s < best) { best = s; at = a; } } } return at;
}
/** Which way the feet on the ground carry it. */
function carried({ F, H }) { let x = 0, z = 0; for (let f = 0; f < F.length; f++) { const a = F[f], b = F[(f + 1) % F.length]; for (let i = 0; i < a.length; i++) if (a[i][1] < 0.03 * H && b[i][1] < 0.03 * H) { x -= b[i][0] - a[i][0]; z -= b[i][2] - a[i][2]; } } return Math.atan2(x, z) * DEG; }

/** How far its step with the left leg is from its step with the right one, seen in a mirror: a part of its height, over a whole cycle. */
function lame({ F, H }) {
  const n = F.length, near = (L, p) => { let q = 1e9; for (const r of L) q = Math.min(q, (p[0] + r[0]) ** 2 + (p[1] - r[1]) ** 2 + (p[2] - r[2]) ** 2); return Math.sqrt(q); }; let sum = 0;
  for (let f = 0; f < n; f++) { const g = f + n / 2, a = Math.floor(g), u = g - a, A = F[a % n], B = F[(a + 1) % n], late = A.map((p, i) => p.map((x, k) => x + (B[i][k] - x) * u)), legs = F[f].filter((p) => p[1] < H / 2); sum += legs.reduce((s, p) => s + near(late, p), 0) / legs.length; } return sum / n / H;
}

const WALK = { drowned: 'walk', husk: 'walk', stalker: 'run', ripper: 'walk', bloater: 'walk', brute: 'walk', mantis: 'walk', goonch: 'walk', hound: 'walk', coat: 'walk', butcher: 'walk', matron: 'walk', leviathan: 'walk', ray: 'fly' }, DRAGS = new Set(['leviathan', 'ray']); // with long feelers behind it, in the air
for (const [id, clip] of Object.entries(WALK)) test(`the ${id} walks the way it looks`, () => {
  const f = frames(id, clip), a = turned(f); assert.ok(Math.abs(a) <= 15, `its body is turned ${a} degrees aside`); if (DRAGS.has(id)) return; const b = carried(f); assert.ok(Math.abs(b) < 12, `its feet go ${b.toFixed(0)} degrees aside`);
});

// A run cut out of a longer recording must be one straight run: the drowned once began to turn a corner in the middle of it, with knees together and a foot pointing aside.
for (const [id, clip] of [['drowned', 'walk'], ['drowned', 'run'], ['husk', 'walk'], ['husk', 'run'], ['stalker', 'run'], ['brute', 'walk'], ['brute', 'run'], ['coat', 'walk']]) test(`the ${id} puts both legs forward alike in its ${clip}`, () => {
  const f = frames(id, clip), k = lame(f), b = carried(f); assert.ok(k < 0.05, `left and right are ${(k * 100).toFixed(1)}% of its height apart`); assert.ok(Math.abs(b) < 12, `its feet go ${b.toFixed(0)} degrees aside`);
});

test('led along a wall, a creature turns to where it really goes', () => {
  const sim = new Sim({ seed: 3 }); sim.waves = []; sim.phase = 'night'; sim.phaseT = sim.len = 1e4; sim.soldiers.length = 0; let seen = 0, off = 0; const old = new Map();
  for (const b of sim.map.blocks) for (const k of ['butcher', 'bloater', 'stalker', 'drowned']) for (const d of [-3, 0, 3]) { const x = b.x + Math.max(b.hw, b.hd) + 3, z = b.z + d; if (sim.nav.solid[cellOf(x, z)]) continue; const m = spawnMonster(sim, k, x, z); m.out = true; m.hp = m.max = 1e6; }
  for (let t = 0; t < 15 / DT; t++) { for (const m of sim.monsters) old.set(m, [m.x, m.z]); sim.step(DT); sim.events.length = 0; for (const m of sim.monsters) { const [x, z] = old.get(m) || [m.x, m.z], v = Math.hypot(m.x - x, m.z - z) / DT; if (!m.walled || v < 0.8 || m.atk > 0) continue; seen++; if (Math.abs(angDiff(m.yaw, Math.atan2(m.x - x, m.z - z))) > 0.8) off++; } }
  assert.ok(seen > 300, `${seen} steps along a wall`); assert.ok(off < seen * 0.16, `${off} of ${seen} sideways`);
});
