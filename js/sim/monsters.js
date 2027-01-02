// What comes out of the sea. They follow one shared flow towards the command post and turn on whatever lives or stands in reach.
import { smokeOf } from './rockets.js';
import { smoulder } from './flame.js';
import { choke } from './gas.js';
import { clamp, angDiff, smooth, turnTo, TAU } from './util.js';
import { HQ, coast, X1 } from './map.js';
import { inBox, cellOf } from './nav.js';
import { MONSTERS, HARDY } from './data.js';
import { shelterOf, shutTo, inFront, wayRound } from './shelter.js';
import { speak } from './speak.js';
import { worm, slam, body, LONG } from './worm.js';
import { coat, seek } from './coat.js';
import { kraken, seekCrowd } from './kraken.js';
import { roll, snag, ROLL } from './urchin.js';
import { eel } from './eel.js';
import { jelly, over, VEIL } from './jelly.js';
import { mound } from './mound.js';
import { fallIn, follow as behind, stand, leave as breakOff } from './hermit.js';
import { meet, vault, keepOff, parted, sill } from './wall.js';
import { own } from './traits.js';

/** hard: how much more it takes and how much harder it hits the works; grit: how much more it takes on top of that. */
export function spawnMonster(sim, k, x, z, hard = 1, grit = 1) {
  const def = MONSTERS[k], R = sim.R, look = def.look[R() < 0.62 ? 0 : def.look.length - 1], hp = def.hp * (def.boss ? 1.15 : HARDY) * R.range(0.85, 1.15) * hard * grit, scale = def.boss ? 1 : R.range(0.9, 1.12);
  const m = { id: sim.id++, k, def, look, hard, grit, x: Math.min(X1 - 4, x), z, y: 0, yaw: -Math.PI / 2, hp, max: hp, scale, r: def.r * scale, anim: 'idle', animT: R() * 3, phase: R() * 4, stun: 0, flash: 0, cd: R() * def.cd, atk: 0, target: null, tk: '', thinkT: R() * 0.4, speed: 0, shade: R(), sway: R() * TAU, air: def.fly || 0, under: !!def.burrow, rise: -1, wet: 1, spitT: def.spit ? def.spit.cd * R.range(0.6, 1.2) : 0, broodT: def.brood?.cd || 0, dose: -1, hop: 0, hopY: 0, charge: 0, dead: false, kx: 0, kz: 0, pace: R.range(0.86, 1.14), out: false, lane: 0, off: R.range(-9, 9) };
  const q = R(); m.lane = z < -45 ? (q < 0.5 ? 1 : q < 0.75 ? 3 : 0) : z > 45 ? (q < 0.5 ? 2 : q < 0.75 ? 3 : 0) : q < 0.55 ? 3 : q < 0.7 ? 1 : q < 0.85 ? 2 : 0;
  m.y = sim.map.height(m.x, m.z); sim.monsters.push(m); return m;
}

const D = [0, 0], E = [0, 0];
/** Which way to the command post for this one: head-on over the beach, then its own lane, a little beside the others. */
function way(sim, m) {
  const n = sim.nav; n.dir(m.x, m.z, D, m.lane); if (m.x > HQ.x + 42) { const b = m.z + m.off; if (!n.solid[cellOf(m.x, b)]) { n.dir(m.x, b, E, m.lane); D[0] = D[0] * 0.45 + E[0] * 0.55; D[1] = D[1] * 0.45 + E[1] * 0.55; } }
  const u = m.x - coast(m.z), k = clamp((u - 9) / 30) * 0.9; if (k > 0) { D[0] = D[0] * (1 - k) - k; D[1] *= 1 - k; } const c = crowd, i = clamp(Math.floor((m.x + 240) / 6), 1, 78), j = clamp(Math.floor((m.z + 210) / 6), 1, 68) * 80 + i, g = clamp((c[j + 80] - c[j - 80]) * 0.05, -0.5, 0.5); D[1] -= g; const l = Math.hypot(D[0], D[1]) || 1; D[0] /= l; D[1] /= l;
}
const crowd = new Float32Array(80 * 70);
/** Pushes a round body of radius r out of an upright box. P holds the place and is moved. */
const P = [0, 0]; function outOf(b, hw, hd, r) {
  const c = Math.cos(b.yaw), s = Math.sin(b.yaw), dx = P[0] - b.x, dz = P[1] - b.z, lx = dx * c - dz * s, lz = dx * s + dz * c, ax = Math.abs(lx) - hw, az = Math.abs(lz) - hd; if (ax >= r || az >= r) return; let ox = 0, oz = 0;
  if (ax > 0 && az > 0) { const d = Math.hypot(ax, az); if (d >= r) return; const k = (r - d) / (d || 1); ox = ax * k; oz = az * k; } else if (ax > az) ox = r - ax; else oz = r - az;
  ox *= Math.sign(lx) || 1; oz *= Math.sign(lz) || 1; P[0] += ox * c + oz * s; P[1] += oz * c - ox * s;
}
/** Nobody walks into a wall, however big: houses first, then the works that stand in the way. */
function keepOut(sim, m, x, z) {
  P[0] = x; P[1] = z; m.walled = false; keepOff(sim.map, m, P); const H = sim.nav.houses.get(cellOf(x, z)), S = sim.nav.near(x, z); if (!H && !S) return; if (S) for (const s of S) if (!s.dead && s.built >= 1 && !s.def.pass && !s.def.dig && !((m.def.leap || m.def.arms) && s.def.cat === 'def')) outOf(s, s.def.box[0], s.def.box[1], s.k === 'hq' ? m.r * 0.65 : Math.min(m.r, 2) * 0.6);
  if (!H) return; const a = P[0], c = P[1]; for (let i = 0; i < 2; i++) for (const b of H) outOf(b, b.hw, b.hd, Math.min(m.r * 0.92, 3.4));
  m.walled = Math.abs(P[0] - a) + Math.abs(P[1] - c) > 1e-4; // a house is felt along; a work it has to break
}
/** With a house between it and its prey it looks for the way round instead of pushing against the wall. */
function trail(sim, m, T) {
  m.trail = null; if (m.air || Math.hypot(T.x - m.x, T.z - m.z) > 60 || !sim.nav.between(m.x, m.z, T.x, T.z, Math.min(m.r, 1.2) * 0.6)) return; if (sim.trailT !== sim.tick) { sim.trailT = sim.tick; sim.trailN = 0; } if (sim.trailN++ > 5) { m.trail = m.trail0 || null; return; }
  m.trail = m.trail0 = sim.nav.path(m.x, m.z, T.x, T.z, 3000); m.ti = 0;
}
/** The next corner of that way. */
function follow(m) { const p = m.trail, r = Math.max(1.3, m.r + 0.8); while (m.ti < p.length - 2 && Math.hypot(p[m.ti] - m.x, p[m.ti + 1] - m.z) < r) m.ti += 2; const x = p[m.ti] - m.x, z = p[m.ti + 1] - m.z, l = Math.hypot(x, z) || 1; E[0] = x / l; E[1] = z / l; }
export function stepMonsters(sim, dt) {
  const list = sim.monsters; sim.worms = list.filter((m) => m.land && !m.dead); sim.hermits = list.filter((m) => m.def.shell && !m.dead); sim.vaults = list.filter((m) => m.vault && !m.dead); let k = 0; const heat = new Float32Array(10); crowd.fill(0); for (const m of list) crowd[clamp(Math.floor((m.z + 210) / 6), 0, 69) * 80 + clamp(Math.floor((m.x + 240) / 6), 0, 79)]++;
  for (let i = 0; i < list.length; i++) { const m = list[i]; if (!m.dead) stepOne(sim, m, dt); if (!m.dead) { list[k++] = m; heat[clamp(Math.floor((m.z + 180) / 36), 0, 9)]++; } } list.length = k; const top = Math.max(12, ...heat); sim.heat = heat.map((h, i) => (h + 0.5 * ((heat[i - 1] || 0) + (heat[i + 1] || 0))) / top / 1.6);
  for (const c of sim.corpses) c.animT += dt;
}

/** Nobody is seen through smoke, only bumped into. */
const hidden = (sim, m, s) => sim.smokes.length > 0 && Math.hypot(s.x - m.x, s.z - m.z) > 2.6 && sim.smoked(m.x, m.z, s.x, s.z) > 0.45;
function choose(sim, m) {
  const d = m.def; let best = null, bd = 1e9; m.tk = '';
  if (d.veil) { m.target = over(sim, m); m.tk = 's'; return; } if (d.needle && seek(sim, m)) return; if (d.arms) { if (!seekCrowd(m)) m.target = null; return; }
  const plume = smokeOf(sim, m); if (plume && d.siege) { m.target = plume; m.tk = 's'; return; } if (d.siege) { for (const s of sim.structs) if (s.def.box && !s.def.pass && s.k !== 'hq' && s.def.cat !== 'sup' && s.built > 0.3) { const e = Math.hypot(s.x - m.x, s.z - m.z) * (s.def.gun ? 0.6 : 1); if (e < 46 && e < bd) { bd = e; best = s; m.tk = 's'; } } if (best) { m.target = best; return; } } // the guns first, then whatever else is in the way
  if (d.hide && sim.R() < 0.7) for (const s of sim.structs) if (s.def.light && s.built > 0.2) { const e = Math.hypot(s.x - m.x, s.z - m.z); if (e < 60 && e < bd) { bd = e; best = s; m.tk = 's'; } }
  if (!best) sim.sb.each(m.x, m.z, Math.min(d.aggro, 60), (s) => { const e = Math.hypot(s.x - m.x, s.z - m.z) + (s.y - m.y > 2.5 ? 6 : 0) + (s.k === 'medic' ? 7 : 0) + own(s).seen; if (e < d.aggro && e < bd && !(s.fall > 2) && !hidden(sim, m, s) && !(d.needle && shutTo(shelterOf(s), m, s))) { bd = e; best = s; m.tk = 'm'; } });
  if (d.aggro > 60 && !best) for (const s of sim.alive) { const e = Math.hypot(s.x - m.x, s.z - m.z) - (d.hover && s.post?.crew >= 0 ? 30 : 0) - (plume && s.post?.s === plume ? 40 : 0) + own(s).seen; if (e < bd && !(s.fall > 2) && !hidden(sim, m, s)) { bd = e; best = s; m.tk = 'm'; } }
  if (!best && plume && !d.fly) { m.target = plume; m.tk = 's'; return; } // nobody near: the smoke shows where the rockets came from
  if (best && m.tk === 'm') { const p = shelterOf(best); if (best.up) { if (!d.fly || best.inside) { best = best.ride; m.tk = 'v'; } } else if (shutTo(p, m, best)) { best = p; m.tk = 's'; } } if (!best && !d.needle) for (const v of sim.vehicles) if (!v.dead && !(v.burn > 0)) { const e = Math.hypot(v.x - m.x, v.z - m.z); if (e < d.aggro + 3 && e < bd) { bd = e; best = v; m.tk = 'v'; } }
  m.target = best;
}
const reachOf = (m, t) => m.def.reach + (m.tk === 's' ? Math.max(0, Math.min(...(t.def.box || [0.3]))) + 0.15 : m.tk === 'v' ? 1.8 : 0.3);
const gap = (m, t) => { if (m.tk !== 's' || !t.def.box) return Math.hypot(t.x - m.x, t.z - m.z) - (m.tk === 'v' ? 1.8 : 0.3) - m.r * 0.6; const c = Math.cos(t.yaw), s = Math.sin(t.yaw), dx = m.x - t.x, dz = m.z - t.z, a = Math.max(0, Math.abs(dx * c - dz * s) - t.def.box[0]), b = Math.max(0, Math.abs(dx * s + dz * c) - t.def.box[1]); return Math.hypot(a, b) - m.r * 0.8; };

/** Which way it faces: where it means to go, and where a cliff, a wall or the crowd takes it elsewhere, the way it really goes. Otherwise it would slide along sideways like a crab. */
export function heading(m, ux, uz, vx, vz, dt) {
  const k = Math.min(1, dt * 5), want = Math.atan2(ux, uz); m.gx = (m.gx ?? vx) + (vx - (m.gx ?? vx)) * k; m.gz = (m.gz ?? vz) + (vz - (m.gz ?? vz)) * k; if (m.air || m.land || Math.hypot(m.gx, m.gz) < 0.3) return want; // held fast, it faces what holds it
  const off = angDiff(want, Math.atan2(m.gx, m.gz)); return want + off * smooth(0.25, 0.7, Math.abs(off)) * smooth(0.35, 0.7, Math.hypot(m.gx, m.gz) / Math.max(m.speed, 1)); // jostled on the spot it does not turn to where every push sends it
}

function stepOne(sim, m, dt) {
  const d = m.def, R = sim.R; if (d.limb) return; /* the body moves it */ m.flash = Math.max(0, m.flash - dt * 6); if (m.pain > 0) m.pain = Math.max(0, m.pain - dt * 3); m.animT += dt; if (m.stun > 0) m.stun -= dt; m.cd -= dt; if (d.regen && m.hp < m.max) m.hp = Math.min(m.max, m.hp + d.regen * dt);
  if (m.burn > 0) { smoulder(sim, m, dt); if (m.dead) return; } if (m.gas > 0) { choke(sim, m, dt); if (m.dead) return; }
  if (m.vault) { vault(sim, m, dt); return; }
  if (m.numb > 0) { m.numb -= dt; m.speed = 0; m.charge = Math.min(m.charge, 0); if (m.rise < 0) m.anim = 'idle'; m.y = sim.map.height(m.x, m.z); return; } // a stun grenade: it stands there and knows nothing
  if (d.burrow && worm(sim, m, dt)) return; if (d.needle && coat(sim, m, dt)) return; if (d.shell) stand(m, dt); if (d.arms && kraken(sim, m, dt, spawnMonster)) return; if (d.roll && roll(sim, m, dt)) return; if (d.arc && eel(sim, m, dt)) return; if (d.maw && mound(sim, m, dt)) return; if (d.veil) jelly(sim, m, dt); if (m.rise >= 0) { m.rise += dt; m.anim = 'rise'; m.speed = 0; if (m.rise > 1.55) { m.rise = -1; m.out = true; } m.y = sim.map.height(m.x, m.z); return; }
  m.thinkT -= dt; if (m.thinkT <= 0) { m.thinkT = 0.35 + R() * 0.3; if (!(m.atk > 0)) { choose(sim, m); if (m.target) trail(sim, m, m.target); else m.trail = null; if (sim.hermits.length || m.lee) fallIn(sim, m); } if (d.brood && sim.phase === 'night' && (m.broodT -= 0.5) <= 0) { m.broodT = d.brood.cd; if (sim.monsters.length < 1300) for (let i = 0; i < d.brood.n; i++) { const a = R.range(0, TAU), q = spawnMonster(sim, d.brood.k, m.x + Math.sin(a) * (d.r + 1.5), m.z + Math.cos(a) * (d.r + 1.5), m.hard, m.grit); q.out = true; q.born = 1; } } }
  if (m.target && (m.target.dead || m.target.gone)) { m.target = null; m.atk = 0; }
  // A blow that has begun is finished.
  if (m.atk > 0) { const was = m.atk; m.atk -= dt; const T = m.target, dur = Math.min(d.cd * 0.85, 1.5); if (T) m.yaw = turnTo(m.yaw, Math.atan2(T.x - m.x, T.z - m.z), dt * (d.shell ? 1.1 : 5)); const at = dur * (1 - d.hit); if (was > at && m.atk <= at && T && !T.dead && gap(m, T) < d.reach + 0.6) strike(sim, m, T); m.speed = 0; if (m.atk > at && m.tk === 'm' && T && T.speed > 1.5 && !d.crush && gap(m, T) > 0.5) { const v = Math.min(d.speed, T.speed * 1.2) * dt, x = m.x + Math.sin(m.yaw) * v, z = m.z + Math.cos(m.yaw) * v; P[0] = x; P[1] = z; if (!keepOff(sim.map, m, P) && !sim.nav.near(x, z)?.some((s) => !s.dead && s.def.box && !s.def.pass && !s.def.dig && inBox({ x: s.x, z: s.z, yaw: s.yaw, hw: s.def.box[0], hd: s.def.box[1] }, x, z, m.r))) { m.x = x; m.z = z; } } m.y = sim.map.height(m.x, m.z); return; } // it keeps up with a man who runs
  if (d.spit && (!d.fly || d.hover)) { m.spitT -= dt; if (m.spitT <= 0 && (sim.phase === 'night' || sim.phase === 'dawn')) spit(sim, m); if (m.spitAnim > 0) { m.spitAnim -= dt; m.anim = 'attack'; m.speed = 0; return; } }
  const T = m.target, barred = !!T && d.h < 1.5 && !m.air && parted(sim.map, m, T), hole = T && m.tk === 'm' && !d.fly && !d.crush ? shelterOf(T) : null, round = hole?.def.ward === 'front' && inFront(hole, m.x, m.z) && Math.hypot(T.x - m.x, T.z - m.z) < 9 ? hole : null; m.lap = round ? (m.lap || 0) + dt : Math.max(0, (m.lap || 0) - dt * 2);
  if (T && !d.hover && !barred && !(m.hop > 0) && m.tk !== 'w' && m.cd <= 0 && (!round || m.lap > 6) && gap(m, T) < d.reach && Math.abs((T.y ?? m.y) - m.y - (m.air || 0)) < (m.tk === 's' ? 30 : 2.6)) { if (d.burst) { sim.kill(m); return; } m.cd = d.cd * R.range(0.85, 1.2); m.atk = Math.min(d.cd * 0.85, 1.5); m.anim = 'attack'; m.animT = 0; m.alt = R() < 0.5; m.speed = 0; if (m.air) m.air = Math.max(0.2, m.air); return; }
  // Where to. keen: torn between its prey and the way the others go, it is slower
  let keen = 1; const g = T ? gap(m, T) : 0; let ux, uz; if (T && (g < 9 || d.fly || m.tk === 'm' || m.tk === 'w' || T.plume > sim.t)) { const l = Math.hypot(T.x - m.x, T.z - m.z) || 1; ux = (T.x - m.x) / l; uz = (T.z - m.z) / l; if (m.trail) { follow(m); ux = E[0]; uz = E[1]; } else if (g > 14 && !d.fly) { way(sim, m); keen = Math.hypot(ux + D[0], uz + D[1]) / 2; const w = 0.25 * (1 + ux * D[0] + uz * D[1]); ux = ux * (1 - w) + D[0] * w; uz = uz * (1 - w) + D[1] * w; const q = Math.hypot(ux, uz) || 1; ux /= q; uz /= q; } } else if (sim.phase === 'lost' && m.x < HQ.x + 34) { const a = (m.sway - Math.PI) * 0.16; ux = -Math.cos(a); uz = Math.sin(a) + (Math.abs(m.z - HQ.z) < 13 && m.x > HQ.x - 9 && !d.crush ? (m.z < HQ.z ? -1.1 : 1.1) : 0); const l = Math.hypot(ux, uz); ux /= l; uz /= l; if (m.x < HQ.x - 56) { m.dead = true; return; } } else { way(sim, m); ux = D[0]; uz = D[1]; if (d.fly) { const l = Math.hypot(HQ.x - m.x, HQ.z - m.z) || 1; ux = (HQ.x - m.x) / l; uz = (HQ.z - m.z) / l; } const w = Math.sin(sim.t * 0.5 + m.sway) * (sim.smoked(m.x, m.z) > 0.4 ? 1.6 : 0.34); const a = ux, b = uz; ux = a - b * w; uz = b + a * w; }
  if (d.hover && T) { const dx = T.x - m.x, dz = T.z - m.z, l = Math.hypot(dx, dz) || 1, k = clamp((l - d.hover) / 9, -1, 1), w = (1 - Math.abs(k) * 0.75) * (m.id & 1 ? 1 : -1); ux = (dx / l) * k - (dz / l) * w; uz = (dz / l) * k + (dx / l) * w; const q = Math.hypot(ux, uz) || 1; ux /= q; uz /= q; } // circles at a distance
  const led = m.lee && !T ? behind(sim, m, E) : 0; if (led) { ux = E[0]; uz = E[1]; keen = 1; } else if (m.lee && T) breakOff(m);
  if (round && m.lap <= 6) { wayRound(round, T, m, E); const l = Math.hypot(E[0] - m.x, E[1] - m.z) || 1; if (sim.tick % 10 === m.id % 10 && m.lap > 0.5) speak(sim, T, 'flank'); ux = (E[0] - m.x) / l; uz = (E[1] - m.z) / l; }
  let sp = (m.land ? d.land : d.speed) * m.pace * (d.arms ? m.drag || 1 : Math.max(0.5, keen)); if (T && g < d.reach * 0.7 && !round && !barred && !(m.hop > 0) && m.tk !== 'w') sp = 0; /* a jump is finished before the blow: it does not hang in the air over the sandbags while it bites */ if (d.needle && !m.sick && !(T && (m.tk === 's' || g < 24))) sp *= 0.65; /* nobody lies about and nobody is near yet: it keeps behind the others */ if (m.stun > 0) sp *= 0.45; if (sim.smokes.length && sim.smoked(m.x, m.z) > 0.4) sp *= 0.55; if (m.y < -0.4) sp *= 0.85; else { const s = sim.map.slope(m.x, m.z); sp *= 1 - 0.35 * clamp(s); }
  if (d.veil && m.alone) sp *= VEIL.slow; if (led) sp = Math.min(sp * 1.25, d.speed * led);
  if (m.slip > 0) { m.slip -= dt; const a = m.side * 1.35, c = Math.cos(a), s = Math.sin(a), x = ux; ux = x * c - uz * s; uz = x * s + uz * c; } // it was held up by a corner and feels its way along
  if (d.charge) { m.charge -= dt; if (m.charge < -7 && T && g > 7 && g < 26) { m.charge = 3; sim.emit('roar', { x: m.x, y: m.y + 3, z: m.z, k: m.k }); } if (m.charge > 0) sp = d.charge; }
  if (d.fly) { const want = T && !d.hover && !d.veil && Math.hypot(T.x - m.x, T.z - m.z) < 11 ? (T.y - m.y) * (T.at ? 1 : 0) + 0.1 : d.fly + (d.hover ? Math.sin(sim.t * 0.9 + m.sway) * 1.3 : 0); m.air += clamp(want - m.air, -dt * 7, dt * 4); if (m.stun > 0) m.air = Math.max(1.5, m.air - dt * 4); }
  if (!m.air) { E[0] = ux; E[1] = uz; const k = meet(sim, m, E, sp, !!T && !barred && m.tk !== 'w' && g < d.reach, dt); if (k < 0) return; ux = E[0]; uz = E[1]; sp *= k; } // the sea wall: round it or over it
  if (m.land) { m.yaw = turnTo(m.yaw, Math.atan2(ux, uz), dt * 0.7); ux = Math.sin(m.yaw); uz = Math.cos(m.yaw); } // so long a body comes round slowly, and only goes where its head points
  // Room for one another
  let px = 0, pz = 0, n = 0; sim.mb.each(m.x, m.z, m.r + 0.9, (o) => { if (o === m || o.dead || o.under || o.vault?.p > 0.35 || n > 10 || !!o.air !== !!m.air) return; const ex = m.x - o.x, ez = m.z - o.z, rr = (m.r + o.r) * 0.92, q = ex * ex + ez * ez; if (q < rr * rr) { const l = Math.sqrt(q) || 0.01, f = ((rr - l) / rr) * (o.r > m.r * 1.6 ? 1.5 : o.r < m.r * 0.6 ? 0.1 : 0.62); px += (ex / l || Math.sin(m.sway)) * f; pz += (ez / l || Math.cos(m.sway)) * f; n++; } });
  if (!m.air) for (const w of sim.worms) if (w !== m && Math.hypot(w.x - m.x, w.z - m.z) < LONG + 3) body(w, (x, z) => { const ex = m.x - x, ez = m.z - z, l = Math.hypot(ex, ez) || 0.01, rr = (m.r + w.r) * 0.8; if (l < rr) { const f = (1 - l / rr) * 1.6; px += (ex / l) * f; pz += (ez / l) * f; } });
  if (m.hop > 0) { m.hop -= dt; m.hopY = m.hop > 0 ? Math.sin(Math.PI * (1 - m.hop / HOP)) * 1.3 : 0; }
  let low = false; if (!m.air) { let block = null; const near = sim.nav.near(m.x, m.z); if (near) for (const s of near) { if (s.dead || !s.def.box || (d.arms && s.def.cat === 'def')) continue; const b = { x: s.x, z: s.z, yaw: s.yaw, hw: s.def.box[0], hd: s.def.box[1] }; if (d.roll && ROLL.stops.has(s.k)) { if (m.speed > 1 && inBox(b, m.x + ux * 0.7, m.z + uz * 0.7, 0.45) && snag(sim, m, s)) return; continue; } if (d.leap && s.def.cat === 'def' && !(d.roll && s.k === 'wire')) { if (inBox(b, m.x, m.z, 0.7)) low = true; if (!(m.hop > 0) && m.speed > 2 && inBox(b, m.x + ux * 1.5, m.z + uz * 1.5, 0.25)) { m.hop = HOP; low = true; } continue; } if (s.def.pass) { if (inBox(b, m.x, m.z, 0.25)) { if (d.crush || d.siege) sim.hitStruct(s, 400 * dt * (d.crush || d.siege)); else if (d.roll) { sim.hitStruct(s, ROLL.wire * dt); sp *= 0.8; } else { sp *= s.def.slow * (s.def.big && m.r > 0.9 ? 0.6 : 1); if (s.def.dps && !d.crush && R() < dt * 0.6) { m.target = s; m.tk = 's'; } } } } else if (s.def.dig && !d.crush && !(sim.t - (s.held ?? -9) < 0.5)) { if (inBox(b, m.x, m.z, 0.1)) sp *= 0.7; } else if (inBox(b, m.x + ux * 0.5, m.z + uz * 0.5, m.r * (s.def.dig ? 0.3 : 0.75))) block = s; }
    if (block) { if (!d.arms && m.target !== block && (!T || g > 1.2) && !(block.def.dig && !d.crush)) { m.target = block; m.tk = 's'; m.thinkT = 1.2; } const c = Math.cos(block.yaw), s = Math.sin(block.yaw), dx = m.x - block.x, dz = m.z - block.z, lx = (dx * c - dz * s) / block.def.box[0], lz = (dx * s + dz * c) / block.def.box[1]; let nx, nz; if (Math.abs(lx) > Math.abs(lz)) { nx = c * Math.sign(lx); nz = -s * Math.sign(lx); } else { nx = s * Math.sign(lz); nz = c * Math.sign(lz); } const into = ux * nx + uz * nz; if (into < 0) { ux -= nx * into; uz -= nz * into; if (block.def.dig && Math.hypot(ux, uz) < 0.4) { const w = m.id & 1 ? 1 : -1; ux += nz * w * 0.8; uz -= nx * w * 0.8; } } if (inBox({ x: block.x, z: block.z, yaw: block.yaw, hw: block.def.box[0], hd: block.def.box[1] }, m.x, m.z, m.r * 0.4)) { px += nx * 0.6; pz += nz * 0.6; } sp *= 0.6; if (block.k === 'hq' && m.cd <= 0) { m.target = block; m.tk = 's'; } } }
  m.speed += (sp - m.speed) * Math.min(1, dt * 5); let nx = m.x + ux * m.speed * dt + clamp(px, -1, 1) * dt * 3.4, nz = m.z + uz * m.speed * dt + clamp(pz, -1, 1) * dt * 3.4; if (!m.air) { const W = sim.nav.steep; if (!d.crush && !low && !(m.hop > 0) && W[cellOf(nx, nz)]) { if (!W[cellOf(nx, m.z)]) nz = m.z; else if (!W[cellOf(m.x, nz)]) nx = m.x; else if (!W[cellOf(m.x, m.z)]) { nx = m.x; nz = m.z; } m.walled = true; } else m.walled = false; const w = m.walled; keepOut(sim, m, nx, nz); nx = P[0]; nz = P[1]; m.walled ||= w; }
  const moved = Math.hypot(nx - m.x, nz - m.z) / dt, head = heading(m, ux, uz, (nx - m.x) / dt, (nz - m.z) / dt, dt); m.x = nx; m.z = nz; if (m.walled && moved < m.speed * 0.35 && m.speed > 0.3 && !(m.slip > 0) && !(T && g < d.reach && m.tk !== 'w')) { m.jam = (m.jam || 0) + dt; if (m.jam > 0.7) { m.jam = 0; m.slip = 1.1; m.side = -(m.side || (m.id & 1 ? 1 : -1)); } } else if (m.jam > 0) m.jam -= dt * 0.5; const h = sim.map.height(nx, nz); m.y = d.crush && (d.boss || d.shell) ? m.y + (h + (d.arms || d.maw ? sill(sim.map, nx, nz, 3) : 0) - m.y) * Math.min(1, dt * (d.arms ? 7 : 3)) : h; m.phase += Math.min(moved, m.speed + 1) * dt; if (m.speed > 0.2) m.yaw = turnTo(m.yaw, head, dt * (d.arms ? 2.6 : d.boss ? 1 : d.shell ? 0.8 : 5)); else if (T) m.yaw = turnTo(m.yaw, Math.atan2(T.x - m.x, T.z - m.z), dt * 5);
  m.anim = m.air > 0.8 ? 'fly' : m.speed > 0.25 ? 'move' : 'idle'; m.wet = h < 0.3 ? 1 : Math.max(0, m.wet - dt * 0.03);
  if (!m.out && h > -0.75) { m.out = true; if (m.look === 'drowned' && m.k === 'drowned' && R() < 0.42) { m.rise = 0; m.animT = 0; } sim.emit('emerge', { x: m.x, z: m.z, r: m.r, k: m.k }); }
  if (d.crush && sim.tick % 11 === m.id % 11 && moved > 0.6) sim.emit('stomp', { x: m.x, y: h, z: m.z, r: m.r });
}

function strike(sim, m, T) {
  const d = m.def; if (d.burrow) { slam(sim, m, T); return; } let dmg = d.dmg * sim.R.range(0.8, 1.2) * (m.charge > 0 ? 1.7 : 1); m.charge = Math.min(m.charge, 0);
  const p = m.tk === 'm' ? shelterOf(T) : null; if (p && shutTo(p, m, T)) { m.target = p; m.tk = 's'; T = p; } else if (p?.def.ward === 'front' && !d.fly && inFront(p, m.x, m.z) && sim.R() < (d.crush ? 0.5 : 0.85)) { sim.emit('claw', { x: p.x + Math.sin(p.yaw) * p.def.box[1], y: p.y + 0.4, z: p.z + Math.cos(p.yaw) * p.def.box[1], tk: 's', big: d.h > 2.5 }); return; } // over their heads
  if (m.tk === 'm') { sim.hitMan(T, dmg, { x: m.x, z: m.z, by: m }); if (d.crush) sim.sb.each(m.x + Math.sin(m.yaw) * 2, m.z + Math.cos(m.yaw) * 2, 3.4, (s) => { if (s !== T && !shutTo(shelterOf(s), m, s) && Math.hypot(s.x - T.x, s.z - T.z) < 3) sim.hitMan(s, dmg * 0.6, { x: m.x, z: m.z, by: m }); }); } else if (m.tk === 'v') sim.hitVehicle(T, dmg * (d.crush ? 2.2 : 0.4)); else sim.hitStruct(T, dmg * (d.crush || d.siege || 0.8) * m.hard);
  sim.emit('claw', { x: m.x + Math.sin(m.yaw) * (m.r + 0.7), y: m.y + d.h * 0.55, z: m.z + Math.cos(m.yaw) * (m.r + 0.7), tk: m.tk, big: d.h > 2.5 });
}
/** Bile thrown in an arc at guns and huddled men. */
function spit(sim, m) {
  const s = m.def.spit, R = sim.R, reach = Math.min(s.range, sim.seeAt(m.x, m.z) * 1.4); m.spitT = s.cd * R.range(0.8, 1.3); let T = null, bs = 0; for (const o of sim.alive) { const r = Math.hypot(o.x - m.x, o.z - m.z); if (r < 9 || r > reach || hidden(sim, m, o)) continue; let n = 1; sim.sb.each(o.x, o.z, 4, () => { n++; }); const v = n + (o.post?.crew >= 0 ? 2 : 0) + (o.post?.s?.plume > sim.t ? 3 : 0) - r * 0.02 + R(); if (v > bs) { bs = v; T = o; } } if (!T) { const q = sim.structs.find((o) => o.def.box && !o.def.pass && Math.hypot(o.x - m.x, o.z - m.z) < s.range); if (!q) { m.spitT = 1.5; return; } T = q; }
  m.yaw = Math.atan2(T.x - m.x, T.z - m.z); m.spitAnim = 0.9; m.animT = 0; m.anim = 'attack'; const r = Math.hypot(T.x - m.x, T.z - m.z); for (let i = 0; i < (s.n || 1); i++) { const o = i ? 5 : 1.2; sim.shells.push({ k: 'spit', x0: m.x + Math.sin(m.yaw) * m.r, z0: m.z + Math.cos(m.yaw) * m.r, y0: m.y + (m.air || 0) + m.def.h * 0.75, x: T.x + R.range(-o, o), z: T.z + R.range(-o, o), t: -0.45 - i * 0.15, T: 0.9 + r / 34, dmg: s.dmg, blast: s.blast, crater: 0, h: 5 + r * 0.16, side: 1, by: m }); } sim.emit('spit', { x: m.x, y: m.y + (m.air || 0) + m.def.h * 0.7, z: m.z });
}
const HOP = 0.62;
void coast; void reachOf;
