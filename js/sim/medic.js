// The wounded, and the men who go out for them. A man whose strength is gone falls and lies where he fell, still breathing.
// Two medics with a stretcher weigh up whether they can get to him, run out, lift him and carry him to the aid station.
// Whoever has not been brought in when the night is over is dead. One in ten is dead as he falls (DOOM in data.js): nobody is sent out for him.
// While nobody lies out there they go round to the men who are hurt but still standing, and bind their wounds on the spot.
import { packs } from './data.js';
import { HQ } from './map.js';
import { angDiff, clamp, lerp, turnTo } from './util.js';
import { place } from './sim.js';
import { speak } from './speak.js';
import { company, calm } from './morale.js';
import { goTo, walk, shoot } from './soldiers.js';
import { tubeAt } from './drill.js';
import { firm } from './space.js';
import { inCar } from './solid.js';
import { behind } from './wall.js';
import { bury } from './roster.js';
import { CARRY, earn } from './rank.js';
import { mean } from './traits.js';
import { ABOARD, leaveTruck, liftFor, stepBearer, stepLift, worldOf } from './truck.js';

/** By level of the aid station: seconds to patch a man up, how many at once, how much of his strength he gets back. */
export const CARE = [[24, 4, 0.7], [11, 8, 1]];
/** How many teams one aid station can keep busy, and how far apart two bearers walk. */
export const TEAMS = 3, SPAN = 2.25;
/** Binding wounds on the spot: below what share of his strength a man needs it, how much danger they take for it, how near a
 *  creature may come before they break off, how much strength a second of it gives back (by level of the aid station), how long at most. */
export const DRESS = { below: 0.65, dare: 0.8, clear: 9, rate: [0.13, 0.22], time: 7 };
/** A smoke bomb: how wide the cloud grows, how long it stays, how far it can be thrown. */
export const SMOKE = { r: 8, last: 15, reach: 24 };
/** Above this much danger the medics wait. A cloud of smoke lets them dare more. */
const DARE = 1, DARE_SMOKE = 3;

export const tents = (sim) => sim.structs.filter((s) => s.def.care && s.built >= 1 && !s.dead);
const care = (sim) => CARE[clamp(sim.lvl('aid') - 1, 0, 1)];

/** Smoke between two places. */
export function veil(list, x0, z0, x1, z1) { let v = 0; const dx = x1 - x0, dz = z1 - z0, l = dx * dx + dz * dz; for (const s of list) { const t = l ? clamp(((s.x - x0) * dx + (s.z - z0) * dz) / l) : 0, d = Math.hypot(x0 + dx * t - s.x, z0 + dz * t - s.z); v = Math.max(v, clamp((s.r - d) / 2.5) * clamp((SMOKE.last - s.age) / 2.5)); } return v; }

/** Down, and as a rule not dead. Whoever is (m.slain) goes straight to the bodies, where no medic looks. He keeps his place on the ground; the pose decides on which side of it his body lies. */
export function fall(sim, s, from) {
  if (s.ride?.k === 'halftrack') leaveTruck(sim, s); const w = s.post?.s, up = s.up ? s.ride : null; if (up) { s.x = up.x - Math.sin(up.yaw) * 4; s.z = up.z - Math.cos(up.yaw) * 4; } else if (w?.def.box && !w.def.dig && s.at && (w.def.roof || s.post.h > 0.5 || w.k === 'hq')) [s.x, s.z] = w.k === 'hq' ? place(w, 5.6 + sim.R.range(-2.5, 2.5), 12) : place(w, sim.R.range(-1, 1), -w.def.box[1] - 1.2); // out of the door and no further
  s.slip = null; if (s.k === 'mortar' && s.at && s.post) { const [tx, tz] = tubeAt(s.post), a = Math.atan2(s.x - tx, s.z - tz), b = a + Math.PI / 2; s.slip = [s.x, s.z]; s.x += Math.sin(a) * 1.15; s.z += Math.cos(a) * 1.15; from = Math.abs(angDiff(from, b)) < Math.PI / 2 ? b : b + Math.PI; } // away from the tube, so that the next man can kneel there
  sim._release(s); s.y = sim.map.height(s.x, s.z); s.up = s.inside = false; if (s.ride?.gunner === s) s.ride.gunner = null; s.ride = null; Object.assign(s, { down: true, fellT: sim.t, back: 0, order: null, job: null, goal: null, path: null, target: null, daze: 0, dodge: null, fetchT: 0, want: 'idle', bed: null, litter: null, care: 0, tryT: 0, side: !packs(s.k) && sim.R() < 0.6 ? 0 : 1, yaw: from, slain: sim.fate() < sim.doom.man }); clearOfWall(sim, s); sim.stats.down++; if (!s.slain) { sim.wounded.push(s); return; } s.down = false; sim.bodies.push(s); sim.stats.slain++; sim.stats.lost++; sim.total.lost++; bury(sim, s, 'slain');
}
/** A man at the sea wall does not fall into the concrete: he goes down the other way. There is room past his head then for whoever bends over him. The flamethrower is on his back, so that one turns round. */
function clearOfWall(sim, s) { const into = (side, yaw) => { const d = side ? 2.1 : -2.3; return behind(sim.map, s, s.x + Math.sin(yaw) * d, s.z + Math.cos(yaw) * d, 0.1); }; if (!into(s.side, s.yaw)) return; if (packs(s.k)) { if (!into(s.side, s.yaw + Math.PI)) s.yaw += Math.PI; } else if (!into(1 - s.side, s.yaw)) s.side = 1 - s.side; }
/** Where his body lies, seen from the spot he stood on. */
export const bodyAt = (c) => { const d = c.side ? 0.34 : -0.54; return [c.x + Math.sin(c.yaw) * d, c.z + Math.cos(c.yaw) * d]; };

/** What it would mean to walk in there: how many are near and how big, against how many of ours cover the place. */
export function danger(sim, x, z) {
  for (const s of sim.strikes) if (Math.hypot(s.x - x, s.z - z) < s.r) return 99; // our own shells are about to land there
  let foes = 0, guns = 0; sim.mb.each(x, z, 24, (q) => { if (q.dead || q.under) return; const d = Math.hypot(q.x - x, q.z - z); if (d < 24) foes += (q.def.hp > 500 ? 5 : q.def.speed > 5 ? 1.7 : 1) * (1 - d / 28) * (sim.smoked(q.x, q.z) > 0.4 ? 0.2 : 1); });
  sim.sb.each(x, z, 20, (o) => { if (o.k !== 'medic' && Math.hypot(o.x - x, o.z - z) < 20) guns += o.post?.crew >= 0 ? 2.5 : 1; }); return foes / (1 + guns * 0.5);
}
/** The worst of the way there and of the place itself. */
export function risk(sim, a, x, z) { let w = danger(sim, x, z); for (const k of [0.45, 0.75]) w = Math.max(w, danger(sim, lerp(a.x, x, k), lerp(a.z, z, k)) * 0.8); return w; }

/** Runs every team and everybody in the aid stations. Called once a step, before the men move. */
export function stepCrews(sim, dt) {
  const L = sim.crews, T = tents(sim); for (let i = L.length - 1; i >= 0; i--) { const t = L[i]; if (!t.a.dead && !t.b.dead) continue; drop(sim, t); part(t); for (const m of [t.a, t.b]) { m.crew = null; m.bear = 0; } L.splice(i, 1); }
  const free = sim.alive.filter((m) => m.k === 'medic' && !L.includes(m.crew) && !(m.fall > 0)); while (free.length > 1) { const a = free.shift(); let j = 0, bd = 1e9; free.forEach((o, i) => { const d = Math.hypot(o.x - a.x, o.z - a.z) - (o.team && o.team === a.team ? 1e3 : 0); if (d < bd) { bd = d; j = i; } }); const b = free.splice(j, 1)[0], t = { a, b, st: 'wait', c: null, t: 0, low: 0, x: a.x, z: a.z, yaw: Math.PI / 2, id: sim.id++ }; a.crew = b.crew = t; L.push(t); }
  for (const t of L) team(sim, t, dt, T); beds(sim, dt);
  for (const s of sim.smokes) { s.age += dt; s.r = SMOKE.r * clamp(s.age / 1.6) * (s.age > SMOKE.last - 3 ? clamp((SMOKE.last - s.age) / 3) * 0.4 + 0.6 : 1); } if (sim.smokes.length && sim.smokes[0].age > SMOKE.last) sim.smokes.shift();
}
function beds(sim, dt) {
  const [time, n, back] = care(sim), used = new Map(); for (const c of sim.wounded) {
    if (!c.bed) { if (!c.litter && sim.tick % 50 === c.id % 50) speak(sim, c, 'help', 0.3); continue; }
    if (c.bed.dead) { const a = c.id * 2.4; c.x = c.bed.x + Math.sin(a) * 4.5; c.z = c.bed.z + Math.cos(a) * 4.5; c.y = sim.map.height(c.x, c.z); c.bed = null; c.cot = null; continue; }
    const k = used.get(c.bed) || 0; used.set(c.bed, k + 1); c.cot = k; if (k >= n) continue; c.care += dt; if (c.care > time) heal(sim, c, back);
  }
  if (sim.wounded.some((c) => !c.down)) sim.wounded = sim.wounded.filter((c) => c.down);
}
/** Back on his feet, outside the aid station. */
function heal(sim, c, share) { const o = c.bed, n = (o.rise = o.rise && sim.t - o.rise.t < 8 ? { n: o.rise.n + 1, t: sim.t } : { n: 0, t: sim.t }).n, [x, z] = place(o, [1.7, -1.7, 2.8, -2.8, 3.9][n % 5] + sim.R.range(-0.15, 0.15), 6.2 + Math.floor(n / 5) * 1.2); /* side by side, not in one another */ Object.assign(c, { down: false, dead: false, bed: null, cot: null, hp: c.max * share, x, z, px: x, pz: z, y: sim.map.height(x, z), yaw: Math.PI / 2, fear: 0, thinkT: 0, anim: 'idle', reT: 0, saw: false, quiet: 0 }); c.py = c.y; c.arm.mag = c.arm.d.mag; if (!sim.soldiers.includes(c)) sim.soldiers.push(c); for (const m of c.savers || []) m.saved = (m.saved || 0) + 1; c.savers = null; sim.stats.saved++; sim.total.saved = (sim.total.saved || 0) + 1; speak(sim, c, 'mended'); sim.emit('mended', { m: c, x, z }); }
/** The night is over: those in the aid station live, the others do not. */
export function reckon(sim) { let lost = 0; for (const c of sim.wounded) if (c.bed) heal(sim, c, 1); else { c.down = false; c.litter = null; sim.bodies.push(c); bury(sim, c, 'bled'); lost++; } sim.wounded = []; sim.crews = []; for (const m of sim.soldiers) { m.crew = null; m.bear = 0; m.nurse = null; } sim.stats.lost += lost; sim.total.lost += lost; return lost; }

function drop(sim, t) { const c = t.c; t.c = null; if (!c) return; c.litter = null; if (t.on) { c.x = t.x; c.z = t.z; c.yaw = t.yaw + (t.flip ? Math.PI : 0); c.y = sim.map.height(c.x, c.z); c.side = 0; c.fellT = sim.t - 9; const d = 0.54; c.x += Math.sin(c.yaw) * d; c.z += Math.cos(c.yaw) * d; if (t.loc && t.lift) { [c.x, c.z] = worldOf(t.lift, -2.5, -1.2); c.yaw = t.lift.yaw; c.y = sim.map.height(c.x, c.z); t.loc = null; } /* never under the car */ } t.on = false; }
const home = (T, x, z) => { let b = null, bd = 1e9; for (const s of T) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; b = s; } } return b; };
const foeNear = (sim, m, r) => { let best = null, bd = r; sim.mb.each(m.x, m.z, r, (q) => { if (q.dead || q.under || q.air > 6) return; const d = Math.hypot(q.x - m.x, q.z - m.z); if (d < bd) { bd = d; best = q; } }); return best; };

/** Picks whoever is near, reachable and worth the danger. */
function choose(sim, t) {
  if (sim.phase === 'dawn' && sim.clearT && sim.rescue() < 1) return null; let best = null, bs = 1e9; for (const c of sim.wounded) { if (c.bed || c.litter || c.tryT > sim.t || c.y < -0.7) continue; const [x, z] = bodyAt(c), r = risk(sim, t.a, x, z), max = t.a.smoke > 0 || t.b.smoke > 0 ? DARE_SMOKE : DARE; if (r > max * mean('dare', t.a, t.b)) { c.tryT = sim.t + 5; if (!best) t.shy = c; continue; } const v = Math.hypot(x - t.a.x, z - t.a.z) + r * 16; if (v < bs) { bs = v; best = c; } } return best;
}
/** Hurt, on his feet and on the ground, where two men with a stretcher can get to him. */
const ailing = (sim, m) => m.hp < m.max * DRESS.below && !m.dead && !m.down && !(m.fall > 0) && !m.inside && !m.up && !m.ride && !m.stair && !m.deck && m.k !== 'medic' && !(m.at && (m.post?.h > 0.5 || m.post?.s?.def.roof)) && m.y > -0.4;
function patient(sim, t) {
  let best = null, bs = 1e9; for (const m of sim.alive) { if (m.nurse || (m.nurseT || 0) > sim.t || !ailing(sim, m)) continue; const v = Math.hypot(m.x - t.a.x, m.z - t.a.z) + (m.hp / m.max) * 40; if (v >= bs) continue; if (risk(sim, t.a, m.x, m.z) > DRESS.dare * mean('dare', t.a, t.b)) { m.nurseT = sim.t + 4; continue; } bs = v; best = m; } return best;
}
/** They leave him, treated or not. */
const part = (t, until = 0) => { const h = t.h; t.h = null; t.near = false; if (h) { h.nurse = null; h.nurseT = until; } };
const seek = (sim, t, h) => { part(t); t.h = h; h.nurse = t; t.st = 'see'; t.t = 0.3; speak(sim, t.a, 'dress'); };
/** What a man does while they bind his wound: he kneels and holds out his arm. True as long as he has to keep still. */
export function tended(sim, m) {
  const t = m.nurse; if (!t || t.h !== m) return false; const d = Math.hypot(t.a.x - m.x, t.a.z - m.z); if (t.st !== 'tend') { if (t.st !== 'see' || d > 8 || m.near < 20 || m.want === 'ammo') return false; m.speed = 0; if (!m.at) m.anim = 'idle'; return true; }
  m.speed = 0; m.yaw = turnTo(m.yaw, Math.atan2(t.a.x - m.x, t.a.z - m.z), 0.35); m.anim = t.near ? 'treat' : m.at ? m.anim : 'idle'; return true;
}
function team(sim, t, dt, T) {
  const { a, b } = t; t.t -= dt; if (t.look && t.st !== 'wait' && t.st !== 'home') t.look = null; const s = home(T, a.x, a.z), low = (t.st === 'wait' && t.laid) || t.st === 'tend' || t.st === 'take' || t.st === 'load' || t.st === 'guard' || t.st === 'smoke' || t.st === 'give'; t.low = clamp(t.low + (low ? -dt : dt) * 2.2); t.apart = Math.hypot(a.x - b.x, a.z - b.z);
  if (t.st === 'wait') {
    t.on = false; const B = t.look || berth(sim, t, s), at = (m, i) => Math.hypot(m.x - B.at[i][0], m.z - B.at[i][1]) < 1.3; t.laid = at(a, 0) && at(b, 1) || (t.laid && t.apart < SPAN + 2); if (t.laid) { const k = Math.min(1, dt * 4); t.x += (B.bed[0] - t.x) * k; t.z += (B.bed[1] - t.z) * k; t.yaw = turnTo(t.yaw, t.look || !s ? Math.PI / 2 : s.yaw, k); } else { t.x = (a.x + b.x) / 2; t.z = (a.z + b.z) / 2; if (t.apart > 0.5) t.yaw = Math.atan2(a.x - b.x, a.z - b.z); } /* in their hands until both stand where they mean to wait */ if (s && t.t <= 0) { t.t = 0.7; const near = Math.hypot(a.x - s.x, a.z - s.z) < 9; if (near) for (const m of [a, b]) { m.arm.mag = m.arm.d.mag; m.smoke = 1; m.hp = Math.min(m.max, m.hp + m.max * 0.06); } t.shy = null; const c = choose(sim, t); if (c) { t.c = c; c.litter = t; t.st = 'go'; t.t = 0; speak(sim, a, 'medgo'); } else { const h = patient(sim, t); if (h) seek(sim, t, h); else { if (t.shy) speak(sim, a, 'medno', 0.5); const was = t.look; t.look = lookout(sim, t, T); if (t.look) t.berth = null; if (t.look !== was) { t.st = 'home'; t.t = 0.5; } } } }
    if (t.st === 'wait') return;
  }
  if (stepLift(sim, t, dt)) return; const c = t.c, F = sim.nav.feet, at = (x, z) => F.at(x, z) || F.clear(a.x, a.z, x, z); // not with a wall of sandbags between them
  if (t.st === 'go') {
    if (!c || !c.down || !s) { drop(sim, t); t.st = 'home'; return; } const [x, z] = bodyAt(c), d = Math.hypot(x - a.x, z - a.z);
    if (t.t <= 0) { t.t = 0.45; const r = risk(sim, a, x, z) / mean('dare', a, b); if (r > DARE && d < SMOKE.reach && d > 5) { const m = a.smoke > 0 ? a : b.smoke > 0 ? b : null; if (m) { t.st = 'smoke'; t.t = 1.1; t.by = m; t.to = [x, z]; m.animT = 0; speak(sim, m, 'smoke'); return; } if (r > DARE * 1.6) { c.tryT = sim.t + 9; drop(sim, t); t.st = 'home'; speak(sim, a, 'medno'); return; } } else if (r > DARE_SMOKE * 1.2) { c.tryT = sim.t + 9; drop(sim, t); t.st = 'home'; speak(sim, a, 'medno'); return; } }
    if (d < 1.9 && at(x, z) && t.apart < SPAN + 1.6) { t.st = 'load'; t.t = 2.4; t.x = x; t.z = z; t.yaw = c.yaw; speak(sim, a, 'lift'); }
  } else if (t.st === 'see') {
    const h = t.h; if (!h || h.dead || h.down || !ailing(sim, h) || !s) { part(t); t.st = 'home'; t.t = 0; return; } const d = Math.hypot(h.x - a.x, h.z - a.z);
    if (t.t <= 0) { t.t = 0.45; const c2 = choose(sim, t); if (c2) { part(t); t.c = c2; c2.litter = t; t.st = 'go'; speak(sim, a, 'medgo'); return; } if (risk(sim, a, h.x, h.z) > DRESS.dare * 1.3 * mean('dare', a, b)) { part(t, sim.t + 8); t.st = 'home'; return; } }
    if (d < 1.9 && at(h.x, h.z) && t.apart < SPAN + 1.6) { t.st = 'tend'; t.t = DRESS.time; t.near = false; }
  } else if (t.st === 'tend') {
    const h = t.h, end = () => { part(t, sim.t + 12); t.st = 'take'; t.t = 1.6; }; if (!h || h.dead || h.down || h.ride) return end(); const d = Math.hypot(h.x - a.x, h.z - a.z); if (d > (h.hero ? 3.2 : 2.6)) { t.st = 'see'; t.t = 0.3; return; }
    if (foeNear(sim, h, DRESS.clear)) { part(t, sim.t + 6); t.st = a.arm.mag + b.arm.mag > 0 ? 'guard' : 'home'; t.t = 4; return; }
    t.near = d < (h.hero ? 2.2 : 1); if (t.near) h.hp = Math.min(h.max, h.hp + h.max * DRESS.rate[clamp(sim.lvl('aid') - 1, 0, 1)] * mean('nurse', a, b) * dt); if (h.hp >= h.max || t.t <= 0) { sim.stats.dressed = (sim.stats.dressed || 0) + 1; if (!h.hero) speak(sim, h, 'dressed'); end(); }
  } else if (t.st === 'take') { if (t.t <= 0) { t.st = 'home'; t.t = 0; } }
  else if (t.st === 'smoke') { if (t.t < 0.55 && t.by) { const m = t.by, R = sim.R; t.by = null; m.smoke = 0; sim.shells.push({ k: 'smoke', x0: m.x + Math.sin(m.yaw) * 0.4, z0: m.z + Math.cos(m.yaw) * 0.4, y0: m.y + 1.7, x: t.to[0] + R.range(-1, 1) + 2.5, z: t.to[1] + R.range(-1, 1), t: 0, T: 0.8 + Math.hypot(t.to[0] - m.x, t.to[1] - m.z) / 26, dmg: 0, blast: 0, crater: 0, h: 3.6, by: m, side: 0 }); } if (t.t <= 0) t.st = t.on ? 'carry' : 'go'; }
  else if (t.st === 'load') { if (!c?.down) { t.c = null; t.st = 'home'; return; } if (t.t < 1.5 && !t.on) { t.on = true; c.x = t.x; c.z = t.z; } if (t.t <= 0) { if (s && Math.hypot(b.x - s.x, b.z - s.z) < Math.hypot(a.x - s.x, a.z - s.z)) { t.a = b; t.b = a; } t.gate = null; t.flip = Math.abs(angDiff(t.yaw, Math.atan2(t.a.x - t.b.x, t.a.z - t.b.z))) > Math.PI / 2; t.st = 'carry'; } }
  else if (t.st === 'carry') {
    if (!c) { t.st = 'home'; return; } if (s && Math.hypot(a.x - door(s, t)[0], a.z - door(s, t)[1]) < 1.1) { t.st = 'give'; t.t = 1.2; speak(sim, a, 'medin'); return; }
    if (t.t <= 0) { t.t = 0.4; const q = foeNear(sim, a, 9) || foeNear(sim, b, 9), m = a.smoke > 0 ? a : b.smoke > 0 ? b : null; if (q) { let n = 0; sim.mb.each(q.x, q.z, 8, () => { n++; }); if (m && n > 2 && Math.hypot(q.x - m.x, q.z - m.z) > 3.5) { t.st = 'smoke'; t.t = 1.1; t.by = m; t.to = [q.x - 2, q.z]; m.animT = 0; speak(sim, m, 'smoke'); } else if (a.arm.mag + b.arm.mag > 0) { t.st = 'guard'; t.t = 5; } } }
  } else if (t.st === 'guard') { const q = foeNear(sim, a, 12) || foeNear(sim, b, 12); if (!q || t.t <= 0 || a.arm.mag + b.arm.mag <= 0) { t.st = t.c ? 'carry' : 'home'; t.t = 2.5; } }
  else if (t.st === 'give') { if (t.t <= 0) { if (c && s) { c.bed = s; c.litter = null; c.care = 0; c.x = s.x; c.z = s.z; c.savers = [a, b]; for (const m of [a, b]) earn(sim, m, CARRY); } t.c = null; t.on = false; t.laid = false; t.st = 'home'; t.t = 0.3; } }
  else if (t.st === 'home') { if (t.t <= 0) { t.t = 0.5; if (foeNear(sim, a, 7) && a.arm.mag + b.arm.mag > 0) { t.st = 'guard'; t.t = 4; return; } const c2 = s && choose(sim, t); if (c2) { t.c = c2; c2.litter = t; t.st = 'go'; return; } const h = s && patient(sim, t); if (h) { seek(sim, t, h); return; } t.look = lookout(sim, t, T); } const p = base(sim, t, s); if (Math.hypot(a.x - p[0], a.z - p[1]) < 1.6 || (!t.look && !a.goal && Math.hypot(a.x - p[0], a.z - p[1]) < 5)) { t.st = 'wait'; t.laid = false; t.t = 0; } }
}

/** Where they hand him in: two stretchers fit side by side before the door. */
const door = (s, t) => { if (t.gate?.s !== s) { const side = (t.a.x - s.x) * Math.cos(s.yaw) - (t.a.z - s.z) * Math.sin(s.yaw) > 0 ? 1 : -1, busy = (k) => s.gates?.[k] && s.gates[k] !== t && s.gates[k].on && s.gates[k].gate?.s === s; t.gate = { s, k: busy(side) && !busy(-side) ? -side : side }; (s.gates ||= {})[t.gate.k] = t; } return place(s, t.gate.k * 0.85, 6.2); };
/** Nobody needs seven teams standing about a tent. One for every two aid stations stays there, the others wait close behind the line, each
 *  before its own stretch of it, for as long as it is quiet round about. Hurt, or with the beasts near, they go back to the tent. */
const AHEAD = 96, ALONG = [0, 42, -42, 84, -84, 21, -21, 63, -63, 105, -105], ASIDE = [0, 3.5, -3.5, 7, -7, 10.5, -10.5];
function lookout(sim, t, T) {
  const n = sim.crews.indexOf(t) - Math.max(1, Math.ceil(T.length / 2)), { a, b } = t, out = !!t.look; if (n < 0 || !T.length || sim.phase === 'won' || sim.clearT || sim.t < (t.lookT || 0) || Math.min(a.hp / a.max, b.hp / b.max) < (out ? 0.6 : 0.95) || (!out && !(a.smoke > 0 && b.smoke > 0 && a.arm.mag + b.arm.mag > a.arm.d.mag))) return null; /* what they have used up is at the tent */
  const L = t.look || spotAhead(sim, HQ.x + AHEAD, ALONG[n % ALONG.length]); if (!L) { t.lookT = sim.t + 20; return null; } if (danger(sim, L.x, L.z) > 0.3) { t.lookT = sim.t + 14; return null; } if (!out && a.x < L.x - 15) speak(sim, a, 'medup'); return L;
}
function spotAhead(sim, x0, z0) {
  for (const dx of [0, -4, 4, -8]) for (const dz of ASIDE) { const x = x0 + dx, z = z0 + dz, at = [[x + SPAN / 2, z], [x - SPAN / 2, z]], bed = [x, z + 1]; if ([...at, bed].every((q) => firm(sim, ...q)) && !sim.posts.some((p) => Math.hypot(p.x - x, p.z - z) < 2.6) && !sim.crews.some((o) => o.look && Math.hypot(o.look.x - x, o.look.z - z) < 8)) return { x, z, at, bed }; } return null;
}
/** Where a team goes when it has nothing to do. */
const base = (sim, t, s) => (t.look || berth(sim, t, s)).at[0];
/** Where a team waits: beside the tent, the stretcher on the outer side of them, and every team in a place of its own. */
function berth(sim, t, s) {
  if (t.berth?.s === s && t.berth.v === sim.structs.length && !((sim.tick + t.id) % 30 === 0 && t.berth.at.some((q) => inCar(sim, q[0], q[1], 0.3)))) return t.berth; const used = new Set(sim.crews.filter((o) => o !== t && o.berth?.s === s).map((o) => o.berth.j)), at = (j, i, out = 0) => { const side = j % 2 ? 1 : -1, far = 3.4 + Math.floor(j / 2) * 2.3 + out; return s ? place(s, side * far, 2.6 + i * SPAN) : [HQ.x + 13 + j * 2.3 + out, HQ.z + 8 + i * SPAN]; };
  let j = 0; for (let k = 0; k < 14; k++) if (!used.has(k) && (!s || (firm(sim, ...at(k, 0)) && firm(sim, ...at(k, 1))))) { j = k; break; } return (t.berth = { s, j, v: sim.structs.length, at: [at(j, 0), at(j, 1)], bed: at(j, 0.5, 1) });
}
/** One medic's own movements. The one in front finds the way, the one behind is led by the stretcher between them. */
export function stepMedic(sim, m, dt) {
  company(sim, m); calm(sim, m, dt); const t = m.crew; m.want = t?.c || t?.h ? 'rescue' : 'idle'; m.near = 99; m.target = null; m.bear = 0; const ground = () => { m.y = sim.map.height(m.x, m.z); }, stop = (anim) => { m.goal = null; m.path = null; m.speed = 0; m.anim = anim; ground(); };
  if (m.arm.mag <= 0 || !t || t.st !== 'guard') { /* hands full, or nothing left to fire */ } else { const q = foeNear(sim, m, m.arm.d.range * 0.6); if (q) { m.target = q; m.near = Math.hypot(q.x - m.x, q.z - m.z); const want = Math.atan2(q.x - m.x, q.z - m.z); m.yaw = turnTo(m.yaw, want, dt * 9); m.pitch = clamp(Math.atan2(q.y + (q.air || 0) + q.def.h * 0.6 - m.y - 1.4, m.near), -0.9, 0.9); stop(m.shotT && sim.t - m.shotT < 0.22 ? 'pfire' : 'paim'); if (m.fireT <= 0) { shoot(sim, m, m.arm, q, m.near, null, false); m.animT = 0; } return; } }
  const T = tents(sim), s = home(T, m.x, m.z), idle = (i) => { const p = t ? (t.look || berth(sim, t, s)).at[i] : s ? place(s, -3.4, 8 + (m.id % 5) * 1.1) : [HQ.x + 11, HQ.z + 8 + (m.id % 5) * 1.1]; if (Math.hypot(p[0] - m.x, p[1] - m.z) > 0.7) { if (!m.goal) { m.thinkT -= dt; if (m.thinkT <= 0) { m.thinkT = 0.4; goTo(sim, m, p[0], p[1], 0.5); } } m.slow = 1; if (m.goal) walk(sim, m, dt); m.anim = m.speed > 2.4 ? 'run' : m.speed > 0.3 ? 'walk' : 'idle'; m.phase += m.speed * dt; ground(); return; } if (i && t?.look && t.laid) { m.yaw = turnTo(m.yaw, Math.atan2(t.x - m.x, t.z - m.z), dt * 4); return stop('duck'); } /* up at the line one keeps his head down beside the stretcher, the other watches */ stop('idle'); m.yaw = turnTo(m.yaw, Math.PI / 2 + Math.sin(sim.t * 0.21 + m.shade * 9) * 0.4, dt * 2); };
  if (!t) return idle(0); const lead = m === t.a, o = lead ? t.b : t.a; if (ABOARD.has(t.st)) return stepBearer(sim, m, t, dt);
  if (t.st === 'wait') return idle(lead ? 0 : 1);
  if (t.st === 'smoke') { if (t.by === m || t.t < 0.55) { m.yaw = turnTo(m.yaw, Math.atan2(t.to[0] - m.x, t.to[1] - m.z), dt * 9); } return stop(t.by === m || (t.t < 0.55 && m.smoke === 0 && m.animT < 1.2) ? 'throw' : t.on ? 'crew' : 'idle'); }
  if (t.st === 'guard') return stop(m.arm.mag > 0 ? 'paim' : 'crew');
  if (t.st === 'tend' && t.h) { // one binds the wound, the other keeps watch
    const h = t.h, d = Math.hypot(h.x - m.x, h.z - m.z), want = Math.atan2(h.x - m.x, h.z - m.z); if (lead) { m.yaw = turnTo(m.yaw, want, dt * 8); if (d > 1) { const v = Math.min(d - 0.85, 1.8 * dt) / d; m.x += (h.x - m.x) * v; m.z += (h.z - m.z) * v; m.speed = 1.6; m.phase += 1.6 * dt; m.anim = 'walk'; m.goal = null; m.path = null; ground(); return; } return stop(t.near ? 'tend' : 'idle'); }
    const q = foeNear(sim, m, 40); m.yaw = turnTo(m.yaw, q ? Math.atan2(q.x - m.x, q.z - m.z) : Math.PI / 2 + Math.sin(sim.t * 0.5 + m.shade * 9) * 0.7, dt * 4); return stop(q && m.arm.mag > 0 ? 'paim' : 'idle');
  }
  if (t.st === 'load' || t.st === 'take' || t.st === 'give') { if (t.st !== 'give') { const k = (lead ? 1 : -1) * (Math.hypot(t.x + Math.sin(t.yaw) - t.a.x, t.z + Math.cos(t.yaw) - t.a.z) < Math.hypot(t.x - Math.sin(t.yaw) - t.a.x, t.z - Math.cos(t.yaw) - t.a.z) ? 1 : -1), x = t.x + Math.sin(t.yaw) * k * SPAN / 2, z = t.z + Math.cos(t.yaw) * k * SPAN / 2, d = Math.hypot(x - m.x, z - m.z); if (d > 0.12) { const v = Math.min(d, 2.2 * dt) / d; m.x += (x - m.x) * v; m.z += (z - m.z) * v; m.yaw = turnTo(m.yaw, Math.atan2(x - m.x, z - m.z), dt * 9); m.speed = 1.4; m.phase += 1.6 * dt; m.anim = 'walk'; ground(); return; } m.yaw = turnTo(m.yaw, Math.atan2(t.x - m.x, t.z - m.z), dt * 8); } return stop('crew'); }
  // on the move: the leader walks, the other is towed
  const load = t.on ? 0.66 : 0.95;
  if (lead) {
    const p = liftFor(t) || (t.st === 'go' && t.c ? bodyAt(t.c) : t.st === 'see' && t.h ? [t.h.x, t.h.z] : s ? (t.st === 'carry' ? door(s, t) : base(sim, t, s)) : [HQ.x + 12, HQ.z + 6]); if (t.apart > SPAN + 0.9) { stop(t.on ? 'bear' : 'idle'); m.yaw = turnTo(m.yaw, Math.atan2(o.x - m.x, o.z - m.z), dt * 5); return; }
    if (!m.goal || Math.hypot(m.goal.x - p[0], m.goal.z - p[1]) > 1.5) { m.thinkT -= dt; if (m.thinkT <= 0) { m.thinkT = 0.3; goTo(sim, m, p[0], p[1], 0.8); if (!m.goal && m.noWay > 6) { m.noWay = 0; if (t.h) { part(t, sim.t + 25); t.st = 'home'; } else if (t.c && !t.on) { t.c.tryT = sim.t + 20; drop(sim, t); t.st = 'home'; } } } }
    if (m.path && !t.lift && t.apart < SPAN + 0.9 && !(t.turnT > sim.t)) { const x = m.path[m.pi] - m.x, z = m.path[m.pi + 1] - m.z, l = Math.hypot(x, z), a = o.x - m.x, b = o.z - m.z; if (l > 0.8 && x * a + z * b > l * Math.hypot(a, b) * 0.6) { t.a = o; t.b = m; if (t.on) t.flip = !t.flip; t.turnT = sim.t + 2; o.thinkT = 0; for (const q of [m, o]) q.goal = q.path = null; m.bear = 1; m.speed = 0; m.anim = 'bear'; ground(); return; } } // back the way they came: they do not turn the stretcher round, the one behind goes first now, or he would run backwards
    m.slow = load; if (m.goal) walk(sim, m, dt); else m.speed = 0; m.slow = 1;
  } else {
    const dx = m.x - o.x, dz = m.z - o.z, d = Math.hypot(dx, dz) || 1; if (d > SPAN + 0.9) { if (!m.goal || Math.hypot(m.goal.x - o.x, m.goal.z - o.z) > 2.5) { m.thinkT -= dt; if (m.thinkT <= 0) { m.thinkT = 0.3; goTo(sim, m, o.x, o.z, SPAN * 0.95); } } m.slow = 1; if (m.goal) walk(sim, m, dt); m.anim = m.speed > 2.4 ? 'run' : m.speed > 0.3 ? 'walk' : 'idle'; m.phase += m.speed * dt; ground(); return; }
    m.goal = null; m.path = null; const x = o.x + (dx / d) * SPAN, z = o.z + (dz / d) * SPAN, mv = Math.hypot(x - m.x, z - m.z), v = Math.min(mv, dt * 6.5) / (mv || 1); m.x += (x - m.x) * v; m.z += (z - m.z) * v; m.speed = lerp(m.speed, (mv * v) / dt, 0.3); m.yaw = turnTo(m.yaw, Math.atan2(o.x - m.x, o.z - m.z), dt * 8);
  }
  m.bear = 1; m.phase += m.speed * dt; m.anim = m.speed > 2.4 ? 'bearrun' : m.speed > 0.3 ? 'bearwalk' : 'bear'; ground();
  if (!lead) { const f = t.a; t.x = (f.x + m.x) / 2; t.z = (f.z + m.z) / 2; t.yaw = Math.atan2(f.x - m.x, f.z - m.z); if (t.on && t.c) { t.c.x = t.x; t.c.z = t.z; t.c.yaw = t.yaw; t.c.y = m.y; } }
}
