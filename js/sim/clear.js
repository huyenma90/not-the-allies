// A hull is solid for those on foot as well: nobody stands in a vehicle or walks through one. Whoever has a parked one in his way goes round it,
// whoever stands before one that comes along steps aside, to the side where there is room, and the driver waits until he is out of the way.
import { turnTo } from './util.js';
import { firm } from './space.js';
import { ABOARD, worldOf } from './truck.js';
import { berths, roomBetween } from './traffic.js';
import { place } from './sim.js';
import { parted } from './wall.js';

/** Half a man's width, and how far from the hull he walks when he goes round it. */
const PAD = 0.36, WIDE = 0.64;
/** How long a driver waits for somebody who cannot get up just now, in seconds. */
const PATIENCE = 5;
/** What a stretcher team may leave for a moment: nobody lies on the stretcher and nobody is being bandaged. */
const LIGHT = new Set(['wait', 'home', 'go', 'see']);
/** On his own feet and on the ground? */
export const afoot = (m) => !m.dead && !m.down && !m.inside && !m.ride && !m.up && !m.bail && !(m.fall > 0) && !m.stair && !m.room && !m.vault && m.plunge == null && !(m.crew && ABOARD.has(m.crew.st)) && !(m.at && m.post && (m.post.h > 0.5 || m.post.s?.def.dig != null));
/** Seen from the vehicle: to its left, and forward. */
const rel = (v, x, z) => { const s = Math.sin(v.yaw), c = Math.cos(v.yaw), dx = x - v.x, dz = z - v.z; return [dx * c - dz * s, dx * s + dz * c]; };
const within = (a, w, h) => Math.abs(a[0]) < w && Math.abs(a[1]) < h;
/** Does the straight line from a to b cross the box of half-width w and half-length h? */
function cuts(a, b, w, h) { let t0 = 0, t1 = 1; for (const [p, q, r] of [[a[0], b[0] - a[0], w], [a[1], b[1] - a[1], h]]) { if (Math.abs(q) < 1e-6) { if (Math.abs(p) >= r) return false; continue; } let u = (-r - p) / q, v = (r - p) / q; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 >= t1) return false; } return true; }
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** The four corners a man turns at, and whether he can stand there. Worked out again when it has moved, and now and then. */
function corners(sim, v) { const o = v.turns; if (o && sim.t - o.t < 1.5 && Math.abs(o.x - v.x) + Math.abs(o.z - v.z) + Math.abs(o.yaw - v.yaw) < 0.15) return o; const w = v.u.box[0] + WIDE, h = v.u.box[1] + WIDE, at = [[w, h], [w, -h], [-w, -h], [-w, h]]; return (v.turns = { t: sim.t, x: v.x, z: v.z, yaw: v.yaw, at, bad: at.map((q) => (firm(sim, ...worldOf(v, ...q)) ? 0 : 30)) }); }

/** Where a man has to go first when a vehicle stands between him and the next point on his way: [x, z], 'in' when that point lies in the vehicle, or null. */
export function skirt(sim, m, x, z) {
  for (const v of sim.vehicles) {
    if (v.gone || Math.abs(v.speed) > 1.5 || Math.abs(v.x - m.x) + Math.abs(v.z - m.z) > 14) continue; const w = v.u.box[0] + PAD - 0.03, h = v.u.box[1] + PAD - 0.03, A = rel(v, m.x, m.z), B = rel(v, x, z); if (within(B, w, h)) { if (gap(A, B) < v.u.box[1] + 3) return 'in'; continue; } if (within(A, w, h) || !cuts(A, B, w, h)) continue;
    const C = corners(sim, v); let best = null, bd = 1e9; for (let i = 0; i < 4; i++) { if (cuts(A, C.at[i], w, h) || gap(A, C.at[i]) < 0.2) continue; for (const turn of [1, 3]) { let j = i, d = gap(A, C.at[i]) + C.bad[i] - (m.turnAt === v.id * 8 + i ? 0.8 : 0); for (let n = 0; n < 2 && cuts(C.at[j], B, w, h); n++) { const k = (j + turn) % 4; d += gap(C.at[j], C.at[k]) + C.bad[k]; j = k; } d += gap(C.at[j], B); if (d < bd) { bd = d; best = i; } } }
    if (best != null) { m.turnAt = v.id * 8 + best; return worldOf(v, ...C.at[best]); }
  } return null;
}

/** He is getting out of the way of a vehicle. True for as long as it takes; then he goes on with what he was doing. */
export function giveWay(sim, m, dt) {
  const g = m.give, dx = g.x - m.x, dz = g.z - m.z, d = Math.hypot(dx, dz); if (g.px != null) g.held = Math.hypot(m.x - g.px, m.z - g.pz) < m.speed * dt * 0.3 ? (g.held || 0) + dt : 0; g.px = m.x; g.pz = m.z; if (g.held > 0.25) m.balk = { x: g.x, z: g.z, t: sim.t + 4 }; /* something he cannot get over: not that way then, rather than run against it */
  if ((g.t -= dt) <= 0 || d < 0.15 || g.held > 0.25) { m.give = null; m.thinkT = Math.max(m.thinkT, 0.35); m.speed = 0; return false; }
  m.speed += (m.u.speed - m.speed) * Math.min(1, dt * 9); const k = Math.min(1, (m.speed * dt) / d); m.x += dx * k; m.z += dz * k; m.yaw = turnTo(m.yaw, Math.atan2(dx, dz), dt * 10); m.y = sim.map.height(m.x, m.z); m.moving = true; m.at = false; m.anim = m.speed > 2.4 ? 'run' : 'walk'; m.phase += m.speed * dt; return true;
}

/** Those ahead of a vehicle, or behind it when it is backing, step aside, and it goes no faster than they let it. Returns how fast it may go on. */
export function shoo(sim, v, dt) {
  const [w, l] = v.u.box, D = v.rev ? -1 : 1, speed = Math.max(0, v.speed * D), far = l + 1.4 + speed * 0.9, on = (x, z) => rel(v, x, z).map((q) => q * D), at = (a, b) => worldOf(v, a * D, b * D); /* seen in the direction it goes */ let k = 1, wait = false;
  sim.sb.each(v.x, v.z, far + 1, (o) => {
    if (!afoot(o) || Math.abs(o.y - v.y) > 2.4) return; const [a, b] = on(o.x, o.z), lead = b - l; if (lead < -0.4 || b > far || Math.abs(a) > w + PAD + 0.25) return;
    if (Math.abs(a) < w + PAD) { k = Math.min(k, lead < 0.9 ? 0 : lead < 2.4 ? 0.3 : 0.65); if (lead < 0.9) wait = true; } if (o.hero || o.nurse || o.give || (o.k === 'medic' && o.crew && !LIGHT.has(o.crew.st))) return;
    const shut = (p) => !sim.nav.feet.clear(o.x, o.z, ...p) || (o.balk && sim.t < o.balk.t && gap(p, [o.balk.x, o.balk.z]) < 2); let best = null, bd = 1e9; for (const s of [1, -1]) { const p = at(s * (w + 0.95), b + 0.3), d = Math.abs(s * (w + 0.95) - a) + (firm(sim, ...p) ? 0 : 20) + (shut(p) ? 40 : 0); if (d < bd) { bd = d; best = p; } } if (bd > 15) best = at(a * 0.6, b + 4.5); /* walls on both sides: he goes on ahead of it */ if (bd > 15 && shut(best)) return; /* nor there: he stays where he is, and the driver waits */ o.give = { x: best[0], z: best[1], t: 2.2 };
  });
  v.steer = 0; for (const L of [sim.wounded, sim.bodies]) for (const c of L) { if (c.bed || c.litter?.on || Math.abs(c.x - v.x) + Math.abs(c.z - v.z) > 14) continue; const [a, b] = on(c.x, c.z); if (b < 0 || b > l + 5 || Math.abs(a) > w + 0.5) continue; v.steer = a > 0 ? -0.6 : 0.6; k = Math.min(k, 0.5); } // one of ours lies there: round him
  v.waitT = wait ? (v.waitT || 0) + dt : Math.max(0, (v.waitT || 0) - dt * 2); return wait && v.waitT > PATIENCE ? 0.25 : k;
}

/** Once a step, after everybody has moved: whoever is in a hull all the same is put out of it, by the nearest side where there is room. */
export function keepClear(sim, dt) {
  const mark = sim.tick % 15 === 7; if (mark) for (const p of sim.posts) p.shut = false;
  for (const v of sim.vehicles) {
    if (v.gone) continue; const w = v.u.box[0] + PAD, h = v.u.box[1] + PAD, idle = Math.abs(v.speed) < 0.3 && !(v.path && !v.hold);
    if (mark && idle) for (const p of sim.posts) if (!(p.h > 0.5) && p.s?.def.dig == null && Math.abs(p.x - v.x) < 5 && Math.abs(p.z - v.z) < 5 && within(rel(v, p.x, p.z), w, h)) { p.shut = true; const m = p.by && sim.alive.find((o) => o.id === p.by); if (m) { sim._release(m); m.goal = m.path = null; m.thinkT = 0; } } // nobody can stand there as long as it does
    sim.sb.each(v.x, v.z, h + 1, (m) => {
      if (!afoot(m) || Math.abs(m.y - v.y) > 2.4) return; const A = rel(v, m.x, m.z); if (!within(A, w, h)) return; let best = null, bd = 1e9; for (const [d, a, b] of [[w - A[0], w, A[1]], [w + A[0], -w, A[1]], [h - A[1], A[0], h], [h + A[1], A[0], -h]]) { const c = d + (b === h * Math.sign(v.speed) && Math.abs(v.speed) > 0.5 ? 3 : 0) + (d > 0.2 && !firm(sim, ...worldOf(v, a * 1.06, b * 1.03)) ? 7 : 0); if (c < bd) { bd = c; best = [d, a, b]; } }
      const k = Math.min(1, (dt * (3.2 + Math.abs(v.speed) * 1.3)) / Math.max(best[0], 1e-3)), p = worldOf(v, A[0] + (best[1] - A[0]) * k, A[1] + (best[2] - A[1]) * k); m.x = p[0]; m.z = p[1]; if (m.at) { m.at = false; m.thinkT = Math.max(m.thinkT, 0.4); }
    });
  }
}

/** The nearest place to a point where a vehicle covers nobody's post, no door of an aid station and no team that waits beside one, and where no other vehicle stands or is about to. Not on a man who lies there, not on the other side of the sea wall, and if it can only be reached on foot then as near to it as the vehicle gets. */
export function berthFor(sim, x, z, v = null) {
  const near = [], r = 3.9, cars = v ? berths(sim, v) : []; const put = (a, b) => { if (Math.hypot(a - x, b - z) < 20) near.push([a, b]); }; for (const p of sim.posts) if (!(p.h > 0.5)) put(p.x, p.z); for (const s of sim.structs) if (s.def.care && !s.dead) { put(...place(s, 0, 6.5)); put(...place(s, 3.4, 4)); put(...place(s, -3.4, 4)); } for (const t of sim.crews) if (t.berth) for (const q of t.berth.at) put(...q); for (const c of sim.wounded) if (!c.bed && !c.litter?.on) put(c.x, c.z); const N = sim.nav, go = (q) => !v || N.reach(v.x, v.z, q[0], q[1]), lee = (q) => !parted(sim.map, { x, z }, { x: q[0], z: q[1] });
  const ok = (q) => near.every((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) > r) && roomBetween(cars, q) && lee(q) && go(q), c = N.roomy(x, z); if (ok(c)) return c; for (let d = 2; d <= 22; d += 2) for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, q = N.roomy(x + Math.sin(a) * d, z + Math.cos(a) * d); if (Math.hypot(q[0] - x, q[1] - z) < d + 3 && ok(q)) return q; } return c;
}
