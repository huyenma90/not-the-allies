// What falls out of the sky on the last morning, and on whom: pure numbers, drawn by raid.js and checked in test/ending.test.mjs.
// The first two rows of bombers hit the creatures in the surf. The rest lay their bombs over the whole beach, the sea wall and the ground behind
// it, and make no difference between what crawled out of the sea and the men who have been holding it back. Then the parachutes come down on all that.
import { coast, FLAG } from '../sim/map.js';
import { cellOf } from '../sim/nav.js';
import { packs } from '../sim/data.js';
import { clamp, lerp, rng } from '../sim/util.js';
import { spawnMonster } from '../sim/monsters.js';

const PI = Math.PI, TAU = PI * 2;
export const V = 62, FALL = 13, V2 = 46, DROP = 22, SINK = 7.6, DRIFT = 1.3, SLOW = 0.45; // metres and seconds: bombers, their bombs, transports, when the first man jumps, how fast he sinks and drifts
/** The clock of the film: where it begins, the first bomb on the creatures, the first one on us, the men jump, the whole thing is over. */
export const RAID = { from: -26, bombs: -2.4, ours: 3.2, jump: DROP, end: 176 };
/** How far a bomb reaches, and how near to a house or the command post none of them falls. */
export const REACH = 9.5, AWAY = 17;
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/** Aeroplanes and bombs, laid out once. `sea`: one of the first rows, meant for the creatures alone. */
export function planRaid(sim, { rows = 6, seed = 44 } = {}) {
  const R = rng(seed), J = (k) => R.range(-k, k), map = sim.map, bombers = [], bombs = [], lifts = [], keep = [sim.hq, ...sim.homes];
  for (let r = 0; r < rows; r++) for (let c = -2; c <= 2; c++) { // boxes of nine: three arrowheads, one high, one low
    const bx = r * 150 + Math.abs(c) * 34 + J(12), bz = c * 196 + (r % 2 ? 62 : -34) + J(14), by = 138 + ((r + c + 8) % 3) * 13 + J(3);
    for (const [vx, vz, vy] of [[0, 0, 0], [52, 78, 13], [64, -76, -11]]) for (const [px, pz, py] of [[0, 0, 0], [27, 37, -3], [29, -36, 2]]) bombers.push({ row: r, ox: bx + vx + px + J(3), z: bz + vz + pz + J(3), y: by + vy + py + J(1.5), w: R() * 6.28 });
  }
  for (const p of bombers) {
    if (Math.abs(p.z) > 178) continue; const sea = p.row < 2, mid = Math.abs(p.z) < 62, n = sea ? 7 : mid ? 18 : 11, a = sea ? R.range(128, 146) : R.range(86, 100), s = sea ? R.range(15.5, 18.5) : mid ? R.range(9.5, 11) : R.range(15.5, 18); // the middle of the beach, where most of us stand, gets the most
    for (let i = 0; i < n; i++) { const z = p.z + J(9), x = coast(z) + a - i * s + J(4); if (sea && x < coast(z) + 24) continue; if (keep.some((h) => !h.dead && flat(h, { x, z }) < AWAY)) continue; const y1 = Math.max(0, map.height(x, z)), T = Math.sqrt((2 * (p.y - 3 - y1)) / FALL); bombs.push({ x, z, y1, y0: p.y - 3, z0: p.z, T, ti: (p.ox - x) / V, sea }); }
  }
  for (let r = 0; r < 4; r++) for (let c = -5; c <= 5; c++) lifts.push({ row: r, col: c, ox: r * 84 + Math.abs(c) * 13 + J(5), z: c * 35 + J(4), y: 104 + (r % 2) * 9 + J(3), w: R() * 6.28 });
  return { bombers, bombs: bombs.sort((a, b) => a.ti - b.ti), lifts };
}
const afoot = (m) => !m.dead && !m.ride && !m.inside && !m.up && !(m.fall > 0);
/** Who lives through it: of those under the bombs a little less than half, the ones with the most room between them and the nearest. Nobody up on a tower. */
export function spared(sim, bombs, { share = 0.45, least = 34 } = {}) {
  const L = bombs.filter((b) => !b.sea), d = new Map(); for (const m of sim.soldiers) if (afoot(m) && !m.room && !m.deck && m.y - sim.map.height(m.x, m.z) < 1.5) { let n = 99; for (const b of L) n = Math.min(n, flat(b, m)); if (n < 24) d.set(m, n); }
  return new Set([...d.keys()].sort((a, b) => d.get(b) - d.get(a)).slice(0, Math.ceil(d.size * clamp(least / Math.max(1, d.size), share, 0.6))));
}
/** One bomb goes off where it has fallen, whoever is there. Works and vehicles are broken like men and creatures. */
export function hit(sim, b, safe, crater = 0) {
  const all = sim.soldiers; sim.soldiers = all.filter((m) => !safe.has(m)); sim.blast(b.x, Math.max(0, sim.map.height(b.x, b.z)), b.z, REACH, 4000, { k: 'bomb', crater }); sim.soldiers = all;
  for (const s of [...sim.structs]) { if (s === sim.hq || s.home || s.dead || !s.def.box) continue; const d = Math.max(0, flat(s, b) - Math.max(...s.def.box)); if (d < 7) sim.hitStruct(s, 1300 * (1 - d / 9)); }
  for (const v of sim.vehicles) if (!v.dead && flat(v, b) < 6.5) sim.hitVehicle(v, 2600);
}
/** The smoke has not lifted yet: nothing that came out of the sea is alive, the men who are sit where they threw themselves down, and if the night had left too few of them there are a few more. */
export function settle(sim, { least = 30 } = {}) {
  const R = rng(71); for (const m of sim.monsters) if (!m.dead && !m.under && !m.def.burst) { sim.kill(m); m.animT = 6; } sim.monsters.length = sim.shells.length = sim.gas.length = sim.clouds.length = 0; if (sim.pending) { sim.pending = false; sim._restruct(); }
  const near = sim.soldiers.filter((m) => afoot(m) && Math.abs(m.z) < 70 && m.x > coast(m.z) - 46); for (let i = near.length, n = 0; i < least && n < 400; n++) { const z = R.range(-44, 44), x = coast(z) - R.range(5, 30); if (!open(sim, x, z) || sim.soldiers.some((m) => flat(m, { x, z }) < 1.4)) continue; const m = sim._soldier('rifle', x, z); m.hp = m.max * 0.4; i++; }
  for (const m of sim.soldiers) if (afoot(m)) { m.daze = 1e6; m.path = m.goal = m.target = null; }
}
/** Level ground with nothing on it. */
export const open = (sim, x, z) => { const c = cellOf(x, z), { nav, map } = sim; return map.height(x, z) > 0.25 && map.slope(x, z) < 0.5 && !nav.solid[c] && !nav.near(x, z) && nav.base[c] < 3.4; };

/** The men who jump: from the sand to behind the command post, on every side of whoever is left. They run a few steps, kneel and keep their rifles on the nearest of us. */
export function planDrop(sim, lifts, { low = false, seed = 45 } = {}) {
  const R = rng(seed), J = (k) => R.range(-k, k), map = sim.map, men = [], key = (x, z) => `${Math.round(x / 3.2)},${Math.round(z / 3.2)}`, taken = new Set(), us = sim.soldiers.filter(afoot);
  for (const s of [...sim.soldiers, ...sim.wounded, ...sim.bodies, ...sim.vehicles]) for (const a of [-1.6, 1.6]) for (const b of [-1.6, 1.6]) taken.add(key(s.x + a, s.z + b));
  const free = (x, z) => open(sim, x, z) && Math.hypot(x - FLAG[0], z - FLAG[1]) > 8 && !sim.vehicles.some((v) => Math.abs(v.x - x) < 4 && Math.abs(v.z - z) < 4);
  const find = (x, z, far) => { for (let i = 0; i < 18; i++) { const k = (i / 17) * far, u = x + J(k), v = z + J(k); if (free(u, v) && !taken.has(key(u, v))) { taken.add(key(u, v)); return [u, v]; } } return null; };
  const foe = (x, z) => { let b = null, bd = 1e9; for (const m of us) { const d = Math.hypot(m.x - x, m.z - z); if (d < bd) { bd = d; b = m; } } return [b, bd]; }, n = low ? 11 : 16, gap = low ? 27 : 18.5;
  for (const p of lifts) { if (Math.abs(p.col) > 4) continue; for (let i = 0; i < n; i++) { // nobody jumps over water: the first man steps out above the sand, the last one behind the command post
    const at = find(coast(p.z) + 36 - i * gap - (p.row % 2) * gap * 0.5 + J(6), p.z + J(9), 22); if (!at) continue; const [x, z] = at, y1 = map.height(x, z), y0 = p.y + 1.5, down = (y0 - y1) / SINK, te = DROP + (p.ox + 3 - (x + DRIFT * down)) / V2; // over the spot, upwind of it
    const [who, far] = foe(x, z), a = who ? Math.atan2(who.x - x, who.z - z) + J(0.5) : R() * TAU, go = clamp(far - R.range(8, 14), R.range(2, 5), 17); let gx = x, gz = z; for (let k = 1; k <= Math.ceil(go / 1.5); k++) { const u = x + Math.sin(a) * k * 1.5, v = z + Math.cos(a) * k * 1.5; if (!free(u, v)) break; gx = u; gz = v; } const g = find(gx, gz, 3) || [x, z], [aim, off] = foe(...g);
    const d = Math.hypot(g[0] - x, g[1] - z); men.push({ x, z, zp: p.z + 1.2 + J(0.2), down, y0, y1, te: te - SLOW, tl: te + down, gx: g[0], gz: g[1], d, run: Math.atan2(g[0] - x, g[1] - z), wait: R.range(1.3, 3), v: R.range(3.5, 4.4), end: off < 46 ? (R() < 0.45 ? 'aim' : 'kneel') : R() < 0.75 ? 'kneel' : 'idle', yaw: aim ? Math.atan2(aim.x - g[0], aim.z - g[1]) + J(0.06) : J(PI), hang: PI / 2 + J(0.5), shade: R(), sway: R() * 6.28, spin: J(1.4) });
  } }
  return men;
}
/** Where a man under his parachute is at a moment, into `o`. He leaves with the speed of the aeroplane, and the air takes it from him. */
export function hang(m, t, o = {}) { const rest = Math.max(0, m.tl - t), u = Math.exp(-Math.max(0, t - m.te) / SLOW) * SLOW; o.x = m.x + DRIFT * rest + V2 * u; o.y = m.y1 + SINK * rest - SINK * u; o.z = lerp(m.z, m.zp, clamp(rest / m.down)); return o; }

/** How the men who are left meet them: a few take up their rifles once more, the others do not get up again. Each keeps his place. */
export function planPins(sim, men) {
  const R = rng(46), pins = new Map(); for (const m of sim.soldiers) { if (!afoot(m)) continue; let b = null, bd = 1e9; for (const q of men) { const d = Math.hypot(q.gx - m.x, q.gz - m.z); if (d < bd) { bd = d; b = q; } } if (!b || bd > 60) continue; const u = R(), fights = m.k !== 'medic' && m.k !== 'officer' && m.k !== 'mortar' && !packs(m.k);
    pins.set(m, { x: m.x, z: m.z, yaw: Math.atan2(b.gx - m.x, b.gz - m.z) + R.range(-0.1, 0.1), from: b.tl + R.range(-1.5, 1.5), name: fights && u < 0.5 ? (u < 0.15 ? 'aim' : 'kneel') : u < 0.8 ? 'squat' : 'cower', up: R.range(0, 5), rest: R() < 0.5 ? 'squat' : 'stand' }); }
  return pins;
}
/** The last of them, back to back on the open ground behind the sea wall, and the ring that has closed round them. */
export function planStand(sim, { ring = 22, many = 13 } = {}) {
  const R = rng(47), J = (k) => R.range(-k, k), { map } = sim, ok = (x, z) => open(sim, x, z) && !sim.vehicles.some((v) => Math.hypot(v.x - x, v.z - z) < 5), lies = [...sim.wounded, ...sim.bodies]; let best = [0, -20], top = -1e9;
  for (let z = -72; z <= 72; z += 4) for (let u = -40; u <= -17; u += 3) { let s = 0; const x = coast(z) + u; for (let a = -16; a <= 16; a += 4) for (let b = -16; b <= 16; b += 4) { const d = Math.hypot(a, b); if (d < 19 && ok(x + a, z + b)) s += (map.slope(x + a, z + b) < 0.2 ? 1 : 0.5) * (d < 6 ? 2.5 : 1); } for (const c of lies) if (Math.hypot(c.x - x, c.z - z) < 6) s -= 1.2; s -= Math.abs(z) * 0.06; if (s > top) { top = s; best = [z, u]; } }
  const [cz, u] = best, cx = coast(cz) + u, ours = new Map(), theirs = [], spot = (a, r, far) => { for (let i = 0; i < 16; i++) { const k = (i / 15) * far, x = cx + Math.sin(a) * r + J(k), z = cz + Math.cos(a) * r + J(k); if (ok(x, z) && ![...ours.values(), ...theirs].some((o) => Math.hypot((o.gx ?? o.x) - x, (o.gz ?? o.z) - z) < 1.1)) return [x, z]; } return null; };
  const men = sim.soldiers.filter((m) => afoot(m) && ['rifle', 'smg', 'sniper'].includes(m.k)).sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz)).slice(0, many);
  men.forEach((m, i) => { const out = i < 8, a = (i / 8) * TAU + 0.3 + J(0.18), at = spot(a, out ? 2.5 + R() * 0.7 : 0.5 + R() * 0.9, 1.6); if (!at) return; const [x, z] = at, yaw = Math.atan2(x - cx, z - cz) + J(0.2); ours.set(m, { x, z, yaw, name: !out ? 'squat' : i % 3 === 1 ? 'aim' : 'kneel', lay: out ? 109.5 + R() * 5.5 : 0, rest: i % 3 === 1 ? 'stand' : 'squat', gun: { k: m.arm.d.model, x: x + Math.sin(yaw) * 0.75 + J(0.1), z: z + Math.cos(yaw) * 0.75 + J(0.1), a: J(1.5), flip: R() < 0.5 ? 1 : -1 } }); });
  for (let i = 0; i < ring; i++) { const a = (i / ring) * TAU + J(0.1), r = R.range(11.5, 16), at = spot(a, r, 2.5); if (!at) continue; const [x, z] = at; theirs.push({ gx: x, gz: z, yaw: Math.atan2(cx - x, cz - z) + J(0.08), end: R() < 0.6 ? 'aim' : 'kneel', shade: R(), sway: R() * 6.28, face: null }); }
  return { x: cx, y: map.height(cx, cz), z: cz, ours, theirs };
}

/** What the film opens on: the last wave wading ashore, and the men who are left lined up behind the sea wall. */
export function lastStand(sim, { many = 430 } = {}) {
  const R = rng(20), T = [['drowned', 0.4], ['runner', 0.38], ['stalker', 0.08], ['hound', 0.05], ['ripper', 0.045], ['bloater', 0.02], ['brute', 0.025]]; /* whatever is fighting at this moment stays where it is, the film only fills up the sea behind it */
  for (let i = sim.monsters.filter((m) => !m.dead).length; i < many; i++) { let u = R(), k = 'drowned'; for (const [n, p] of T) { if ((u -= p) < 0) { k = n; break; } } const z = R.range(-125, 125), m = spawnMonster(sim, k, coast(z) + 62 + 92 * Math.sqrt(R()), z); m.lane = 3; m.rise = -1; m.out = true; }
  sim.corpses = sim.corpses.filter((c) => Math.abs(c.x - coast(c.z) + 7) > 4 || Math.abs(c.z) > 34); // nobody kneels in a dead creature
  if (!sim.monsters.some((m) => m.def.boss && !m.dead)) { const boss = spawnMonster(sim, 'leviathan', coast(-34) + 118, -34); boss.rise = -1; boss.out = true; }
  const wall = sim.posts.filter((p) => !p.s && p.z > -34 && p.z < 34 && p.x > coast(p.z) - 12 && p.x < coast(p.z) - 2), men = sim.soldiers.filter((m) => !m.dead && !m.ride && !m.fall && ['rifle', 'smg'].includes(m.k)).sort((a, b) => b.x - a.x); for (const [i, p] of wall.entries()) {
    const m = men[i] || sim._soldier('rifle', p.x, p.z); if (m.post && m.post !== p) m.post.by = 0; const o = sim.soldiers.find((s) => s !== m && s.post === p); if (o) { o.post = null; o.at = false; } Object.assign(m, { x: p.x, z: p.z, px: p.x, pz: p.z, y: p.y, py: p.y, yaw: p.yaw, pyaw: p.yaw, post: p, at: true, goal: null, path: null, want: 'fight', job: null, fear: 0, hp: Math.max(m.hp, m.max * 0.5), order: { x: p.x, z: p.z, cx: p.x, cz: p.z } }); p.by = m.id; m.arm.mag = Math.max(m.arm.mag, 9);
  }
}
