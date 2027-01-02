// What breaks is not lost at once. A work that has been torn down lies there as a heap, a car that has blown up stands there burnt
// out, and the engineers can bring either of them back, as long as they are done before the last stretcher team is home in the morning.
// What is still broken then is lost for good. One car in ten goes up with all it carries (DOOM in data.js, v.blown): of that one nothing is left to mend. Nobody orders an engineer about: he weighs what a repair is worth against the way there, the
// danger there, and what his own post would lose without him.
import { gasAt } from './gas.js';
import { clamp, turnTo } from './util.js';
import { cellOf } from './nav.js';
import { HQ } from './map.js';
import { nearest, speak } from './speak.js';
import { own } from './traits.js';
import { send, wingOf } from './command.js';

/** From this share of its strength on a car is on fire and about to blow up. Seconds until it does: the crew of a tank is quicker out. */
export const ABLAZE = 0.15, FUSE = { tank: 5.5, car: 7.5 };
/** Seconds a burnt-out car has to cool before anyone can touch it. How far an engineer looks around him at night. How long a morning lasts at least, as he reckons it. Share of its strength it has again afterwards. */
const COOL = 9, SEE = 70, WALK = 4.4, MORNING = 40, BACK = { work: 0.6, car: 0.5 };
const NEVER = new Set(['hq', 'villa', 'rubble']);

export const isCar = (q) => !!q.vehicle;
/** Is it destroyed (and not merely damaged)? */
export const down = (q) => (isCar(q) ? q.dead : !!q.ruin);
/** Work it takes to bring it back, in the same measure as building it. */
export const labour = (q) => (isCar(q) ? clamp(q.u.gold / 14, 28, 80) : Math.max(4, q.def.build * 0.8));
const price = (q) => (isCar(q) ? clamp(q.u.gold / 160, 2, 7) : clamp((q.def.gold || 60) / 70, 0.8, 5));
const alive = (sim, q) => (isCar(q) ? sim.vehicles.includes(q) && !q.gone && !q.lost : q.ruin ? sim.broken.includes(q) && !q.lost : !q.dead && sim.structs.includes(q));

/** A work has been torn down: what is left of it stays where it stood. `tip`: which way it fell. */
export function leave(sim, s, tip = null) { if (NEVER.has(s.k) || !s.def.box) return; sim.broken.push({ id: s.id, ruin: true, k: s.k, def: s.def, lay: s.lay, x: s.x, z: s.z, y: s.y, yaw: s.yaw, given: s.given, paid: s.paid, fix: 0, builders: 0, tip, t: sim.t }); }
/** Something new is put up in the same place: the heap is cleared away. */
export function sweep(sim, hit) { sim.broken = sim.broken.filter((r) => !hit(r)); }
/** The last stretcher team is back at the aid station and the morning is over: whatever is still broken now is lost. */
export function forfeit(sim) {
  let works = 0, cars = 0; for (const r of sim.broken) if (!r.lost) { r.lost = true; works++; } for (const v of sim.vehicles) if (v.dead && !v.lost) { v.lost = true; cars++; }
  sim.stats.scrap = works + cars; if (works + cars) sim.emit('forfeit', { works, cars }); for (const m of sim.soldiers) { if (m.job && (m.job.ruin || m.job.vehicle) && m.job.lost) { m.job = null; m.thinkT = 0; } if (m.fixCall?.q.lost) m.fixCall = null; }
}

// --- a car on fire --------------------------------------------------------------------------------------------------------------
/** It has taken too much. Everybody out: the fuse is burning. */
export function ignite(sim, v) { v.burn = v.fuse = v.u.tank ? FUSE.tank : FUSE.car; v.hp = Math.max(1, v.hp); v.path = v.order = v.aid = v.run = null; v.target = null; sim.emit('ablaze', { x: v.x, y: v.y, z: v.z, k: v.k }); }
/** One step of the fire. */
export function burn(sim, v, dt) {
  v.burn -= dt; if (v.burn > 0) return; v.burn = 0; v.hp = 0; v.dead = true; if (v.u.tank) sim.stats.tanks++; v.deadT = 0; v.fix = 0; v.builders = 0; v.blown = v.lost = sim.fate() < sim.doom.car; if (v.blown) { sim.stats.blown++; nearest(sim, v.x, v.z, 'wrecked', 60); } sim.emit('wreck', { k: v.k, x: v.x, y: v.y, z: v.z, yaw: v.yaw, vehicle: 1, blown: v.blown }); sim.fires.push({ x: v.x, z: v.z, t: COOL }); sim.blast(v.x, v.y + 1, v.z, 6.5, 130, { k: 'shell', by: v });
}
/** He is out of it and runs: away from the car, and rather towards the rear than towards the beach. */
export function bolt(sim, m, v) {
  let best = null, bs = -1e9; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + sim.R() * 0.4, r = 13 + sim.R() * 4, x = v.x + Math.sin(a) * r, z = v.z + Math.cos(a) * r; if (!sim.map.inside(x, z) || !sim.nav.walkable(cellOf(x, z))) continue; let foes = 0; sim.mb.each(x, z, 12, () => { foes++; }); const s = (HQ.x < v.x ? -1 : 1) * Math.sin(a) * 2 - foes * 0.6 - Math.hypot(x - m.x, z - m.z) * 0.12 + sim.R() * 0.6; if (s > bs) { bs = s; best = [x, z]; } }
  m.bolt = best && { x: best[0], z: best[1], t: sim.t + 5 }; m.thinkT = 0; m.carT = sim.t + 12;
}

// --- what is there to do? ---------------------------------------------------------------------------------------------------------
const crowd = (sim, x, z, r) => { let n = 0; sim.mb.each(x, z, r, (q) => { if (!q.dead && !q.under && Math.hypot(q.x - x, q.z - z) < r) n += clamp(q.def.hp / 150, 0.5, 14); }); return n; };
/** How many others are on their way to it or at it. It is asked before anyone sets out: five who arrive where four fit would all turn round, and all come back. */
const sent = (sim, q, m) => { let n = 0; for (const o of sim.alive) if (o !== m && o.job === q && o.want === 'build') n++; return n; };
/** How much it is worth to him to go and do it: what it is, how far off, how long it takes, how many are at it already. Below zero: not at all. */
export function worth(sim, m, q) {
  const w = (m.u.build || 1) * (1 + 0.3 * sim.lvl('tools')), d = Math.max(0, Math.hypot(q.x - m.x, q.z - m.z) - 3), hands = Math.max(0, (q.builders || 0) - (m.job === q ? 1 : 0)), full = isCar(q) || (q.def?.build || 0) > 12 ? 4 : 2; if (m.job !== q ? hands >= full || sent(sim, q, m) >= full : hands >= full && !atHand(q, m)) return -1; let v, T;
  if (down(q)) { if (isCar(q) && q.deadT < COOL - d / WALK) return -1; T = (labour(q) * (1 - (q.fix || 0))) / w / (1 + hands); if (sim.phase === 'night' && d / WALK + T > sim.phaseT + MORNING) return -1; /* it would hardly be done in time */ v = price(q) + (q.fix || 0) * 2; }
  else if (isCar(q)) { const lack = 1 - q.hp / q.max; if (q.burn > 0 || lack < (m.job === q ? 0.02 : 0.25) || Math.abs(q.speed) > 1.5 || q.run) return -1; T = (lack * q.max) / (w * 16); v = price(q) * lack * 1.2; }
  else if (q.built < 1) { T = ((1 - q.built) * q.def.build) / w; v = 2.6; } else { if (q.def.fixed || q.hp > q.max * (m.job === q ? 0.995 : 0.92)) return -1; T = ((1 - q.hp / q.max) * q.max) / (w * 14); v = price(q) * (1 - q.hp / q.max) * 1.3; }
  return v / (1 + (d / WALK + T * 0.5) / 26) - hands * 0.3 + (m.job === q ? 0.5 : 0);
}
/** What his own place would lose without him. */
export function hold(sim, m) { if (sim.phase !== 'night') return 0; const foes = crowd(sim, m.x, m.z, 46); let mates = 1; sim.sb.each(m.x, m.z, 14, (o) => { if (o !== m && !(o.fall > 0) && o.k !== 'medic' && Math.hypot(o.x - m.x, o.z - m.z) < 14) mates++; }); return (m.at && m.post ? (m.post.crew >= 0 ? 1.3 : 0.25) : 0) + clamp((foes / mates) * 0.28, 0, 4); }
/** An engineer looks for work. Returns the thing he goes to, or null, and says why he stays if that is worth a word. */
export function pick(sim, m) {
  const night = sim.phase === 'night', call = m.fixCall && !sim.cmd?.net.some((n) => n.x === m.fixCall.q.x && n.z === m.fixCall.q.z) /* not before it has come over the radio */ ? m.fixCall.q : null; let best = null, bs = 0, hot = 0; const look = (q) => { if (q.lost || (sim.clouds.length && gasAt(sim, q.x, q.z)) || (night && q !== call && q !== m.job && Math.hypot(q.x - m.x, q.z - m.z) > SEE)) return; const v = worth(sim, m, q); if (v <= bs) return; if (crowd(sim, q.x, q.z, 15) > 1.5) { hot = Math.max(hot, v); return; } bs = v; best = q; };
  for (const q of sim.structs) if (q.built < 1 || q.hp < q.max * 0.995) look(q); for (const q of sim.broken) look(q); for (const q of sim.vehicles) if (!q.gone) look(q);
  const own = hold(sim, m); if (best && (bs > own || m.job === best)) { m.fixCall = null; if (isCar(best) && Math.hypot(best.x - m.x, best.z - m.z) < 14) best.stayT = sim.t + 1.3; /* its driver waits for him */ return best; } if (call || (best && bs > 1.4) || hot > 1.6) { if (best ? own > 0.6 : hot) speak(sim, m, 'later'); } if (call && !best) m.fixCall = null; else if (call && sim.t - m.fixCall.t > 16) m.fixCall = null; return null;
}
/** Where he stands while he works on it: on the near side, but with room between him and the others. */
export function beside(sim, q, m) {
  const [hw, hd] = isCar(q) ? q.u.box : q.def.box || [1.4, 1.4], out = 0.58, X = hw + out, Z = hd + out, round = 4 * (X + Z), n = Math.max(6, Math.floor(round / 1.7)), s = Math.sin(q.yaw), c = Math.cos(q.yaw), taken = sim.alive.filter((o) => o !== m && o.job === q && o.spot).map((o) => o.spot); let best = null, bd = 1e9;
  for (let i = 0; i < n; i++) { let u = ((i + 0.5) / n) * round, a, b; if (u < 2 * X) { a = u - X; b = -Z; } else if ((u -= 2 * X) < 2 * Z) { a = X; b = u - Z; } else if ((u -= 2 * Z) < 2 * X) { a = X - u; b = Z; } else { a = -X; b = Z - (u - 2 * X); } const x = q.x + a * c + b * s, z = q.z - a * s + b * c; let d = Math.hypot(x - m.x, z - m.z); if (!sim.nav.walkable(cellOf(x, z)) || sim.nav.feet.at(x, z)) d += 40; for (const t of taken) if (Math.hypot(t[0] - x, t[1] - z) < 1.6) d += 25; if (d < bd) { bd = d; best = [x, z]; } } return (m.spot = best);
}

/** The nearest place on the outside of it: what he works on, and looks at. */
const face = (q, m) => { const [hw, hd] = isCar(q) ? q.u.box : q.def.box, s = Math.sin(q.yaw), c = Math.cos(q.yaw), dx = m.x - q.x, dz = m.z - q.z, a = clamp(dx * c - dz * s, 0.3 - hw, hw - 0.3), b = clamp(dx * s + dz * c, 0.3 - hd, hd - 0.3); return [q.x + a * c + b * s, q.z - a * s + b * c]; };
/** Is he close enough to lay hands on it? Nothing is built or mended from farther off, whatever he was sent to do. */
export const atHand = (q, m) => Math.hypot(q.x - m.x, q.z - m.z) <= Math.hypot(...(isCar(q) ? q.u.box : q.def.box || [1.4, 1.4])) + 2.2;
/** One step of work on something broken, or on a car. */
export function mend(sim, m, dt) {
  const q = m.job; if (!alive(sim, q) || (isCar(q) && (q.burn > 0 || (!q.dead && q.hp >= q.max)))) { m.job = null; m.thinkT = 0; return; } if (!atHand(q, m)) { m.job = null; m.thinkT = 0; return; }
  const S = m.spot, sd = S ? Math.hypot(S[0] - m.x, S[1] - m.z) : 0; if (sd > 0.1 && sd < 1.6 && m.job === q) { const st = Math.min(sd, dt * 1.3); m.x += ((S[0] - m.x) / sd) * st; m.z += ((S[1] - m.z) / sd) * st; m.y = sim.map.height(m.x, m.z); m.yaw = turnTo(m.yaw, Math.atan2(S[0] - m.x, S[1] - m.z), dt * 7); m.moving = true; m.speed = 1.3; m.phase += st; m.anim = 'walk'; return; } // the last step up to it
  const [px, pz] = face(q, m); m.moving = false; m.speed = 0; m.yaw = turnTo(m.yaw, Math.atan2(px - m.x, pz - m.z), dt * 7); m.anim = 'build'; const w = dt * (m.u.build || 1) * own(m).build * (1 + 0.3 * sim.lvl('tools')); (q.team2 ||= new Set()).add(m.id); q.touch = sim.t; if (isCar(q)) q.stayT = sim.t + 1; if (sim.tick % 9 === m.id % 9) sim.emit('work', { x: (q.x + m.x) / 2, y: m.y + 0.5, z: (q.z + m.z) / 2, k: q.k, iron: isCar(q) ? 1 : 0 });
  if (!down(q)) { q.hp = Math.min(q.max, q.hp + w * 16); if (q.hp >= q.max) { m.job = null; speak(sim, m, 'runs'); } return; } q.fix = Math.min(1, q.fix + w / labour(q)); if (q.fix < 1) return; m.job = null; m.thinkT = 0;
  if (isCar(q)) { q.dead = false; q.fix = 0; q.hp = q.max * BACK.car; q.empty = q.wake = true; /* the crew comes when he is done with it */ q.stayT = sim.t + 4; q.crew = []; q.men = []; q.driver = q.gunner = null; q.laid = false; q.lack = 0; q.did = null; sim.stats.fixed = (sim.stats.fixed || 0) + 1; sim.emit('rebuilt', { k: q.k, x: q.x, y: q.y, z: q.z, car: 1 }); speak(sim, m, 'runs'); return; }
  sim.broken = sim.broken.filter((r) => r !== q); const s = sim._put(q.k, q.x, q.z, q.yaw, 1); s.hp = s.max * BACK.work; s.given = q.given; s.paid = q.paid; sim.pending = true; sim.stats.fixed = (sim.stats.fixed || 0) + 1; sim.emit('rebuilt', { k: q.k, x: q.x, y: q.y, z: q.z }); speak(sim, m, 'fixed');
}

/** Once a second. Counts the hands at work, and lets the command post call an engineer to what nobody looks after: only there do they know of everything. */
export function stepMend(sim) {
  const L = [...sim.broken, ...sim.vehicles]; for (const q of L) { q.builders = q.team2?.size || 0; q.team2?.clear(); } if (sim.phase === 'dawn' && sim.clearT > 0 && !sim.fixSaid && sim.rescue() && L.some((q) => !q.lost && down(q)) && sim.alive.some((m) => m.k === 'engineer')) { sim.fixSaid = true; sim.emit('radio', { k: 'fixsoon', w: 3, from: 'hq' }); } if (sim.phase !== 'night' || !L.length) return; const C = sim.cmd; if (!C?.on) return;
  const open = L.filter((q) => !q.lost && !(q.burn > 0) && (down(q) || (isCar(q) && q.hp < q.max * 0.5)) && !q.builders && !sim.alive.some((m) => m.job === q || m.fixCall?.q === q));
  if (sim.t - (C.fixT ?? -99) < 11) return; let best = null, who = null, bs = 0.8; for (const q of open) { if (sim.t - (q.askT ?? -99) < 30 || crowd(sim, q.x, q.z, 16) > 1.5) continue; for (const m of sim.alive) { if (m.k !== 'engineer' || m.hero || m.order || m.ride || m.job || m.aid || m.fall > 0 || m.want === 'ammo') continue; const v = worth(sim, m, q); if (v > bs) { bs = v; best = q; who = m; } } }
  if (best) { C.fixT = best.askT = sim.t; who.fixCall = { q: best, t: sim.t }; who.thinkT = Math.max(who.thinkT, 1.6); send(sim, C, isCar(best) ? 'fixcar' : 'fix', wingOf(best.z), 'hq', best); }
}
