// What the last creatures to come out of the deep do to the air around them: the spines of the urchin, the charge and the bolt of the eel,
// the light and the healing dust of the cloud jelly, and what flies about when the heap of the dead feeds. Their rules are in sim/urchin.js, eel.js, jelly.js and mound.js.
import { SPR, BLOOD } from './fx.js';
import { VEIL } from '../sim/jelly.js';

const R = Math.random, BLUE = [1.3, 3.2, 8.5], VIOLET = [0.9, 0.28, 0.95], GORE = [0.12, 0.05, 0.035], INK = [0.1, 0.035, 0.13];
/** How long a bolt can be seen, and how often it takes another way in that time. */
const BOLT = { time: 0.36, turn: 0.045 };
const near = (b, x, z, r) => { const c = b.stage.camera.position; return Math.hypot(x - c.x, z - c.z) + c.y * 0.5 < r; };
/** A straight thread of light that is there for this frame alone. */
function thread(fx, x0, y0, z0, x1, y1, z1, s, c, a = 1) { const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, d = Math.hypot(dx, dy, dz) || 1; fx.add((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, dx / d, dy / d, dz / d, { s, c, a, k: SPR.dot, add: 1, len: d * 0.62, once: 1 }); }
function sparks(fx, x, y, z, n, v = 6) { for (let i = 0; i < n; i++) fx.add(x, y, z, (R() - 0.5) * v * 2, R() * v, (R() - 0.5) * v * 2, { s: 0.022, life: 0.12 + R() * 0.25, c: BLUE, k: SPR.dot, add: 1, grav: 9, len: 0.12 }); }
function gore(fx, x, y, z, n, v, s = 1) { for (let i = 0; i < n; i++) fx.add(x, y, z, (R() - 0.5) * v * 2, 0.5 + R() * v, (R() - 0.5) * v * 2, { s: (0.07 + R() * 0.12) * s, g: 0.5, life: 0.5 + R() * 0.5, c: i % 3 ? GORE : BLOOD.drop, a: 0.85, k: SPR.clod, grav: 10, lit: 1 }); }

/** One thing each of them has just done. `b`: the battle as it is drawn. */
export const DEEP = {
  spines(b, v) {
    const fx = b.fx; if (v.y < 0.2) { fx.splash(v.x, v.z, 2); return; } b.ground.scar.blood(v.x, v.z, 2.1, 0.6); if (!near(b, v.x, v.z, 260)) return;
    for (let i = 0; i < 64; i++) { const a = R() * 6.28, up = R() * 0.7 - 0.06, w = 15 + R() * 12, c = Math.sqrt(1 - up * up); fx.add(v.x + Math.sin(a) * 0.9, v.y + up, v.z + Math.cos(a) * 0.9, Math.sin(a) * c * w, up * w, Math.cos(a) * c * w, { s: 0.06, life: (v.r / w) * (0.8 + R() * 0.5), c: i % 3 ? [0.5, 0.4, 0.54] : [0.2, 0.08, 0.24], a: 1, k: SPR.dot, grav: 5, len: 0.42 }); }
    for (let i = 0; i < 12; i++) fx.add(v.x, v.y, v.z, (R() - 0.5) * 5, R() * 3, (R() - 0.5) * 5, { s: 0.35, g: 1.5, life: 0.6 + R() * 0.3, c: INK, a: 0.6, k: SPR.smoke, lit: 1, drag: 2.5 }); gore(fx, v.x, v.y, v.z, 18, 5, 1.3); fx.dust(v.x, v.y - 1, v.z, 8, [0.7, 0.62, 0.48], 1.2);
  },
  charge(b, v) { if (near(b, v.x, v.z, 200)) sparks(b.fx, v.x, v.y, v.z, 8, 3); },
  arc(b, v) {
    (b.bolts ||= []).push({ P: v.P, F: v.F, t: 0, n: -1, J: null }); v.P.forEach(([x, , z], i) => b.light(x, z, i ? 13 : 9, [0.5, 1, 2.1], 2.6 * 0.94 ** i, BOLT.time)); if (near(b, v.x, v.z, 300)) v.P.forEach(([x, y, z], i) => { if (i) { sparks(b.fx, x, y, z, 12); b.fx.add(x, y + 0.3, z, 0, 0.5, 0, { s: 0.3, g: 0.8, life: 0.9, c: [0.5, 0.52, 0.56], a: 0.3, lit: 1, drag: 1.5 }); } });
  },
  fizzle(b, v) { sparks(b.fx, v.x, v.y, v.z, 26, 5); for (let i = 0; i < 6; i++) b.fx.add(v.x + (R() - 0.5) * 2, v.y, v.z + (R() - 0.5) * 2, 0, 0.8 + R(), 0, { s: 0.3, g: 0.9, life: 1.1, c: [0.5, 0.53, 0.58], a: 0.35, lit: 1, drag: 1 }); b.light(v.x, v.z, 8, [0.3, 0.7, 1.5], 1.2, 0.25); },
  mend(b, v) { if (!near(b, v.x, v.z, 190)) return; for (let i = 0; i < 7; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * VEIL.r * 0.85; b.fx.add(v.x + Math.sin(a) * r * 0.45, v.y + v.air - 1.5 - R() * 3, v.z + Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.16, -2.4 - R() * 1.4, Math.cos(a) * r * 0.16, { s: 0.05 + R() * 0.07, life: 2.2, c: VIOLET.map((q) => q * 2.4), a: 0.7, k: SPR.dot, add: 1 }); } },
  sting(b, v) { if (near(b, v.x, v.z, 170)) for (let i = 0; i < 6; i++) b.fx.add(v.x, v.y, v.z, (R() - 0.5) * 2, R() * 1.6, (R() - 0.5) * 2, { s: 0.03, life: 0.3 + R() * 0.3, c: VIOLET.map((q) => q * 5), k: SPR.dot, add: 1, grav: 3 }); },
  feast(b, v) { for (const [x, y, z] of v.L) { b.ground.scar.blood(x, z, 1.2, 0.5); if (near(b, x, z, 190)) { gore(b.fx, x, y + 0.5, z, 7, 3.4); b.fx.dust(x, y, z, 1, [0.6, 0.5, 0.4], 0.8); } } },
  shed(b, v) { b.ground.scar.blood(v.x, v.z, v.r + 1, 0.5); if (near(b, v.x, v.z, 230)) for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28; gore(b.fx, v.x + Math.sin(a) * v.r * 0.8, v.y, v.z + Math.cos(a) * v.r * 0.8, 7, 4, 1.3); } },
};
/** The bolts that are still in the air. Each goes its way in jags, and again in others. */
export function bolts(b, dt) {
  const L = b.bolts; if (!L?.length) return; for (let i = L.length - 1; i >= 0; i--) {
    const o = L[i]; o.t += dt; if (o.t > BOLT.time) { L.splice(i, 1); continue; } const n = Math.floor(o.t / BOLT.turn); if (n !== o.n) { o.n = n; o.k = R() < 0.25 ? 0.25 : 1; o.J = []; for (let j = 1; j < o.P.length; j++) { const A = o.P[o.F[j]], B = o.P[j], Q = [A], d = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), m = Math.max(3, Math.round(d / 1.1)), w = 0.16 + Math.min(0.55, d * 0.035); for (let q = 1; q < m; q++) { const f = q / m, h = Math.sin(f * Math.PI); Q.push([A[0] + (B[0] - A[0]) * f + (R() - 0.5) * 2 * w * (0.4 + h), A[1] + (B[1] - A[1]) * f + (R() - 0.4) * 1.6 * w * (0.4 + h) + h * d * 0.05, A[2] + (B[2] - A[2]) * f + (R() - 0.5) * 2 * w * (0.4 + h)]); } Q.push(B); o.J.push(Q); } }
    const k = (1 - o.t / BOLT.time) ** 0.7 * o.k, far = Math.max(1, Math.hypot(b.stage.camera.position.x - o.P[0][0], b.stage.camera.position.y, b.stage.camera.position.z - o.P[0][2]) / 45); for (const Q of o.J) for (let j = 1; j < Q.length; j++) { const A = Q[j - 1], B = Q[j]; thread(b.fx, ...A, ...B, 0.045 * far, [5 * k, 8 * k, 13 * k]); thread(b.fx, ...A, ...B, 0.3 * far, [0.25 * k, 0.75 * k, 2.2 * k], 0.55); }
  }
}
/** What can be seen on one of them all the time. d: how far off the eye is. */
export function breathe(b, m, x, y, z, d, dt) {
  const D = m.def, fx = b.fx; if (d > 170) return;
  if (D.roll) { if (m.stuck > 0) { if (R() < dt * 9) { const s = m.snagged; fx.impact((x + s.x) / 2, y + 0.5 + R() * 0.8, (z + s.z) / 2, 'steel', 1.3); } } else if (m.speed > 3 && y > 0.1 && !(m.hopY > 0.1) && R() < dt * 9) fx.dust(x - Math.sin(m.yaw) * 1.2, y, z - Math.cos(m.yaw) * 1.2, 1, [0.72, 0.64, 0.5], 0.9); }
  else if (m.glow > 0.05 && R() < dt * 50 * m.glow) { const o = (R() - 0.35) * 4.2 * m.scale, a = [x + Math.sin(m.yaw) * o, y + 0.5 + R() * 0.9, z + Math.cos(m.yaw) * o]; sparks(fx, ...a, 2, 2.6); thread(fx, ...a, a[0] + (R() - 0.5) * 1.6, a[1] + (R() - 0.3) * 1.3, a[2] + (R() - 0.5) * 1.6, 0.03, [3, 6, 11]); }
}
/** The light they give, on the ground below. `L`: the light map. */
export function shine(b, sim, L) { for (const m of sim.monsters) { if (m.dead) continue; if (m.glow > 0.02) { const k = m.glow * (0.8 + 0.3 * R()); L.pool(m.x, m.z, 6 + 6 * m.glow, 0.22 * k, 0.6 * k, 1.4 * k, 0.02); } else if (m.def.veil) { const k = 0.42 + 0.1 * Math.sin(b.time * 1.7 + m.id); L.pool(m.x, m.z, VEIL.glow, 0.8 * k, 0.34 * k, 0.95 * k, 0.012); } } }
