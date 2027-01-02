// The hermit: a crab as big as a house with one of the steel tanks for its shell. It carries the tank crosswise before it like a shield, and the small
// ones walk up the beach behind it. What comes from ahead glances off the steel; from the side and from above it is only a crab.
import { angDiff, clamp } from './util.js';

/** front: up to what angle from straight ahead the steel is in the way; steel: what is left of a rifle or machine gun round that hits it, of a shell
 *  that flies flat, and of a round on the soft flank; heavy: the guns that go through it all the same; keep: how often it stops a shot at one behind it. */
export const SHELL = { front: 1.05, round: 0.06, shell: 0.35, soft: 1.25, heavy: new Set(['flak', 'flak88', 'kwk36', 'schreck']), keep: 0.8 };
/** How many walk behind one of them, from how far they come, in rows of how many, and how far apart. */
export const TRAIN = { most: 28, near: 17, row: 7, gap: 1.15, back: 3.4, aside: -1.3, rest: 12 };
/** Is a place before its shield? */
export const before = (m, x, z) => Math.abs(angDiff(m.yaw, Math.atan2(x - m.x, z - m.z))) < SHELL.front;
/** What is left of a blow. from: where a flat shell was fired, w: out of what. small: a rifle or a machine gun. */
export function glance(sim, m, { x, z, small, from, w }) {
  const at = from || (small ? [x, z] : null); if (!at || at[0] == null) return 1; if (!before(m, at[0], at[1])) return SHELL.soft; if (w && SHELL.heavy.has(w)) return 1;
  if (sim.t >= (m.clangT || 0)) { m.clangT = sim.t + 0.09; const a = Math.atan2(at[0] - m.x, at[1] - m.z), s = sim.R.range(-0.5, 0.5); sim.emit('clang', { x: m.x + Math.sin(a + s) * 2.3, y: m.y + sim.R.range(1.9, 5.2), z: m.z + Math.cos(a + s) * 2.3, big: !small, a }); } return small ? SHELL.round : SHELL.shell;
}
/** A shot at somebody who walks behind one: does the steel catch it? */
export function covers(sim, q, x, z) { const h = q.lee; return !!h && !h.dead && before(h, x, z) && !before(h, q.x, q.z) && Math.hypot(x - h.x, z - h.z) > 6 ? h : null; }

/** Where number i walks, behind the tank. */
const slot = (h, i) => { const n = TRAIN.row, a = TRAIN.aside + ((i % n) - (n - 1) / 2) * TRAIN.gap, b = -TRAIN.back - Math.floor(i / n) * TRAIN.gap, s = Math.sin(h.yaw), c = Math.cos(h.yaw); return [h.x + a * c + b * s, h.z - a * s + b * c]; };
const small = (d) => d.r < 0.6 && d.speed < 3.3 && !d.fly && !d.needle && !d.burst;
/** Small ones without a prey of their own fall in behind the nearest. */
export function fallIn(sim, m) {
  if (m.lee && (m.lee.dead || m.target)) leave(m); if (m.lee || m.target || !small(m.def) || !m.out || sim.t < (m.leeT || 0)) return;
  let best = null, bd = TRAIN.near; for (const h of sim.hermits) { h.train ||= new Map(); if (h.dead || !h.out || h.still > 2 || h.train.size >= TRAIN.most) continue; const d = Math.hypot(h.x - m.x, h.z - m.z); if (d < bd) { bd = d; best = h; } } if (!best) return;
  let i = 0; while (best.train.has(i)) i++; best.train.set(i, m); m.lee = best; m.leeI = i;
}
export function leave(m) { const h = m.lee; if (h?.train?.get(m.leeI) === m) h.train.delete(m.leeI); m.lee = null; }
/** Which way to its place, into O, and how fast as a share of its own speed. 0: it walks alone. */
export function follow(sim, m, O) {
  const h = m.lee; if (!h) return 0; if (h.dead || h.still > 3) { leave(m); m.leeT = sim.t + TRAIN.rest; return 0; } /* it stands and breaks something: round it and on */
  const [x, z] = slot(h, m.leeI), dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz); if (d > TRAIN.near * 2) { leave(m); return 0; } const k = clamp((d - 0.3) / 1.6), s = Math.sin(h.yaw), c = Math.cos(h.yaw); let ux = (dx / (d || 1)) * k + s * (1 - k), uz = (dz / (d || 1)) * k + c * (1 - k); const l = Math.hypot(ux, uz) || 1; O[0] = ux / l; O[1] = uz / l;
  return clamp((h.speed + d * 0.9) / m.def.speed, 0, 1.25);
}
/** One step of the big one itself: how long it has been standing. */
export function stand(m, dt) { m.still = m.speed < 0.3 ? (m.still || 0) + dt : 0; }
