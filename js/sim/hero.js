// The man the player has become. He walks, aims and fires as the player says, with the weapon he carries.
import { clamp, lerp, angDiff } from './util.js';
import { HQ, coast } from './map.js';
import { SQUAD, STUN } from './data.js';
import { inBox } from './nav.js';
import { strike, inCar, THIN } from './solid.js';
import { ROOM, DECK, roomAt, inWall, floorIn, into } from './room.js';
import { stands, hallAt, floorOf, HALL } from './homes.js';
import { place } from './sim.js';
import { heroClimb, heroMounts } from './climb.js';
import { across, vault } from './vault.js';
import { armNow, fullMags, leaveCar, refill } from './soldiers.js';
import { gets, jet, tank } from './flame.js';
import { masked } from './gas.js';
import { throwIt } from './officer.js';
import { tell } from './orders.js';
import { spies } from './sight.js';
import { climbIn, commands, steer, wants } from './platoon.js';
import { SMOKE } from './medic.js';
import { body } from './worm.js';
import { MOUNT, dropGun, empty, eyeAt, gunBy, muzzleAt, pointGun, short, stay, takeGun } from './gunner.js';
import { muzzle as mouth } from './muzzle.js';
import { own } from './traits.js';

/** Who can be taken over, and how his weapon behaves in the player's hands. per: seconds between rounds, kick: how far one round throws the muzzle,
 *  calm: how fast it comes back, reach: metres, still / walk: how far a round strays, in radians, sight: what is left of that when he aims,
 *  full: metres up to which a round hits with full force, zoom: how much the scope enlarges, bolt: he works the bolt after every round.
 *  glass: how much his field glasses enlarge. He raises them instead of aiming, and cannot fire while he looks through them. */
export const HERO = {
  rifle: { per: 0.2, kick: 0.45, calm: 5, reach: 150, still: 0.006, walk: 0.022, sight: 0.45, fov: 34 },
  smg: { per: 0.12, kick: 0.3, calm: 1.9, reach: 120, full: 45, still: 0.01, walk: 0.024, sight: 0.6, fov: 42 },
  flamer: { fuel: 1, fov: 46 },
  gasser: { fuel: 1, fov: 46 },
  officer: { per: 0.15, kick: 0.5, calm: 3.4, reach: 90, full: 30, still: 0.011, walk: 0.024, sight: 1, fov: 34, glass: 6 },
  sniper: { per: 1.5, kick: 1.7, calm: 2.3, reach: 330, still: 0.03, walk: 0.06, sight: 0.012, fov: 40, zoom: 4, bolt: 1 },
};
export const canPlay = (m) => !!HERO[m?.k] && !m.vehicle && !m.dead && (!m.inside || commands(m)) && !(m.fall > 0);
/** What he has in his hands at the moment: his own weapon, or the fixed gun he has taken (gunner.js). */
export const handles = (m) => (m.gun ? MOUNT : HERO[m.k]);
/** Is there anything for him at a supply: rounds of his own, or belts for the gun he has served? */
export const lacks = (sim, m) => m.arm.mags < fullMags(sim, m.arm) || m.arm.mag < fullOf(sim, m.arm) || short(sim, m.gunRef);
/** Better scopes enlarge more. */
export const zoomOf = (sim, m) => { if (m.gun) return 1; const { zoom: z, glass } = HERO[m.k] || {}; return glass || (z ? z + sim.lvl('optics') : 1); };
export const fullOf = (sim, a) => (a.d.flame ? tank(sim, a.d) : a.d.mag);
/** How far a round may stray at this moment, in radians. */
export const strays = (sim, m, crouch) => { const H = handles(m); return ((m.moving ? H.walk : H.still) * (crouch && !m.gun ? 0.6 : 1) * lerp(1, H.sight, m.sight || 0)) / (m.deck?.def.aim || m.gun?.def.aim || 1) / sim.sky().aim / (m.led ? SQUAD.aim : 1) / (m.skill || 1) + (m.recoil || 0) * 0.012 * (H.zoom ? 0.1 : 1); };

const LEAN = 0.08; // between furniture and through the narrow doors of a house he turns his shoulder
const solidAt = (sim, x, z, r, y) => { if (inCar(sim, x, z, r)) return true; for (const b of sim.map.blocks) if (!b.home && Math.abs(b.x - x) < 20 && Math.abs(b.z - z) < 20 && inBox(b, x, z, r)) return true; if (sim.nav.feet.stops(x, z)) return true; for (const s of sim.structs) if (Math.abs(s.x - x) < 6 && Math.abs(s.z - z) < 6 && (inWall(s, x, z, r, y) || (s.plan && stands(s, x, z, r - LEAN, y)))) return true; for (const s of [...sim.homes, sim.hq]) if (Math.abs(s.x - x) < 11 && Math.abs(s.z - z) < 11 && stands(s, x, z, r - LEAN, y)) return true; return sim.map.slope(x, z) > 1.5 && !roomAt(sim, x, z) && !hallAt(sim, x, z); };
/** Up on a tower or a roof there is only the platform to walk on, round what stands on it, and not over the hole the stairs come through. */
const keepOn = (m) => { const D = DECK[m.deck.k]; let [a, b] = into(m.deck, m.x, m.z); a = clamp(a, D.x[0], D.x[1]); b = clamp(b, D.z[0], D.z[1]); for (const [x0, x1, z0, z1] of D.not) if (a > x0 && a < x1 && b > z0 && b < z1) { const L = [[a - x0, x0, b, x0 >= D.x[0]], [x1 - a, x1, b, x1 <= D.x[1]], [b - z0, a, z0, z0 >= D.z[0]], [z1 - b, a, z1, z1 <= D.z[1]]].filter((q) => q[3]).sort((p, q) => p[0] - q[0]); if (L[0]) [, a, b] = L[0]; } [m.x, m.z] = place(m.deck, a, b); };

/** He walks straight against a wall he can climb, and keeps at it: over he goes. Not while he fires, aims or crouches behind it. */
const SHOVE = 0.4;
function climbsOver(sim, m, I, vx, vz, held, dt) {
  if (!held || !(I.mz > 0.3) || I.ads || I.crouch || m.deck || m.room) { m.shove = 0; return false; } m.shove = (m.shove || 0) + dt; if (m.shove < SHOVE) return false; m.shove = 0; const l = Math.hypot(vx, vz) || 1, A = across(sim.nav.feet, m.x, m.z, vx / l, vz / l); if (!A || solidAt(sim, A.x1, A.z1, 0.3, m.y)) return false; vault(m, A); return true;
}

// A press can begin and end between two steps, so presses are also noted in `input.tap` and kept until the man has acted on them.
export function stepHero(sim, m, dt) {
  const I = sim.input || {}, P = I.tap || {}, H = HERO[m.k] || HERO.rifle; if (m.ride && inHatch(sim, m, m.ride, I, P, H, dt)) return; if (m.gun && atGun(sim, m, m.gun, I, P, dt)) return;
  const a = m.arm, officer = m.k === 'officer', fire = !officer ? I.fire || P.fire : command(sim, m, I, P), reload = I.reload || P.reload, melee = I.melee || P.melee, tap = P.use, use = I.use || tap; P.reload = P.melee = P.use = false;
  m.yaw = I.yaw ?? m.yaw; m.pitch = I.pitch ?? 0; m.sight = clamp((m.sight || 0) + (I.ads ? dt : -dt) * 6); const l = Math.hypot(I.mx || 0, I.mz || 0), run = I.sprint && I.mz > 0.3 && !fire && !I.ads, load = clamp(m.u.speed / 4.5, 0.88, 1.08) * (m.led ? SQUAD.speed : 1) * own(m).speed, top = (I.crouch || ((H.zoom || H.glass) && I.ads) ? 1.7 : run ? 6.4 : H.fuel && fire && a.mag > 0 ? 2.6 : 3.9) * load;
  if (l > 0.05) { const s = Math.sin(m.yaw), c = Math.cos(m.yaw), k = Math.min(1, l) / l, vx = (I.mz * s - I.mx * c) * k, vz = (I.mz * c + I.mx * s) * k; if (m.stair || heroMounts(sim, m, vx, vz)) { m.speed = 0; const s = m.stair.s, r = heroClimb(sim, m, vx * Math.min(1, l), vz * Math.min(1, l), top, dt); if (r === 'top') { m.deck = s; m.stair = null; } else if (r === 'out') m.stair = null; } else { m.speed += (top * Math.min(1, l) * (1 - 0.4 * clamp(sim.map.slope(m.x, m.z))) - m.speed) * Math.min(1, dt * 9); const nx = m.x + vx * m.speed * dt, nz = m.z + vz * m.speed * dt, ox = m.x, oz = m.z, in0 = m.deck || solidAt(sim, m.x, m.z, 0.3, m.y); if (in0 || !solidAt(sim, nx, m.z, 0.35, m.y)) m.x = nx; if (in0 || !solidAt(sim, m.x, nz, 0.35, m.y)) m.z = nz; if (m.deck) keepOn(m); if (climbsOver(sim, m, I, vx, vz, !fire && Math.hypot(m.x - ox, m.z - oz) < 0.4 * m.speed * dt, dt)) return; m.x = clamp(m.x, HQ.x - 70, coast(m.z) + 118); m.z = clamp(m.z, -196, 196); m.phase += m.speed * dt * (I.mz < -0.2 ? -1 : 1); } } else m.speed *= 1 - Math.min(1, dt * 12);
  const in1 = m.room; m.room = m.deck || m.stair ? null : roomAt(sim, m.x, m.z) || hallAt(sim, m.x, m.z); if (m.room || in1) m.sillT = 0.5; else m.sillT = Math.max(0, (m.sillT || 0) - dt); const floor = m.stair ? m.y : m.deck ? m.deck.y + DECK[m.deck.k].y : m.room ? (HALL[m.room.k] ? floorOf(m.room) : floorIn(m.room, m.x, m.z, m.y)) : sim.map.height(m.x, m.z); m.y = m.sillT > 0 ? lerp(m.y, floor, Math.min(1, dt * 14)) : floor;
  const hands = m.stair && m.stair.how !== 'w' && (m.stair.how === 'l' || m.speed > 0.2); if (hands) { m.shut = 0.3; P.fire = false; } else m.shut = Math.max(0, (m.shut || 0) - dt); /* both hands on the rungs */
  m.moving = m.speed > 0.4; m.run = run; m.near = 1e9; m.recoil = Math.max(0, (m.recoil || 0) - dt * (H.calm || 5)); let dep = null; for (const s of sim.structs) if (s.def.ammo && s.built >= 1 && Math.hypot(s.x - m.x, s.z - m.z) < (s.k === 'hq' ? 14 : 4.2)) dep = s; for (const v of sim.vehicles) if (v.k === 'halftrack' && !v.dead && Math.hypot(v.x - m.x, v.z - m.z) < 5) dep = v; m.depotNear = !!dep; m.carNear = officer && !m.stair && !m.deck ? sim.vehicles.find((v) => wants(v) && Math.hypot(v.x - m.x, v.z - m.z) < 5.5) || null : null; m.gunNear = gunBy(sim, m); if (empty(m.gunNear)) m.gunRef = m.gunNear; /* he has seen that it needs belts */
  if (officer) { if (m.signT > 0) m.signT -= dt; if (m.throwT > 0) { m.throwT -= dt; m.anim = 'throw'; if (m.toss && m.throwT <= 0.55) throwIt(sim, m); P.fire = false; return; } }
  if (m.fetchT > 0) { m.fetchT -= dt; m.anim = 'fetch'; if (m.fetchT <= 0) { m.fetchT = 0; refill(sim, m); } P.fire = false; return; } if (use && dep && lacks(sim, m)) { m.fetchT = 1.3; m.reloadT = 0; return; } if (tap && m.carNear && !(sim.t - m.outT < 0.5)) { m.hatchT = 0; climbIn(sim, m.carNear, m); return; } if (tap && m.gunNear && takeGun(sim, m, m.gunNear)) { P.fire = false; return; }
  if (m.reloadT > 0) { P.fire = false; m.reloadT -= dt; if (m.reloadT <= 0 && a.mags > 0) { a.mags--; a.mag = a.d.mag; } } else if (!hands && (reload || (a.mag <= 0 && m.fireT <= 0)) && a.mags > 0 && a.mag < a.d.mag) { m.reloadT = a.d.reload / own(m).load; m.animT = 0; sim.emit('reload', { x: m.x, y: m.y, z: m.z, w: a.w, hero: 1 }); } else if (fire && m.fireT <= 0 && !(m.shut > 0)) { P.fire = false; if (a.mag <= 0) { m.fireT = 0.4; sim.emit('click', { x: m.x, y: m.y, z: m.z }); } else if (H.fuel) heroJet(sim, m, a, I, dt); else heroShot(sim, m, a, I, H, dt); }
  if (melee && m.meleeT <= 0) { m.meleeT = 0.75; m.animT = 0; sim.mb.each(m.x, m.z, 3, (q) => { if (Math.hypot(q.x - m.x, q.z - m.z) < 2 + q.r && Math.abs(angDiff(m.yaw, Math.atan2(q.x - m.x, q.z - m.z))) < 0.9) { sim.hurt(q, 60, { x: m.x, z: m.z, by: m }); sim.emit('stab', { x: q.x, y: q.y + 1, z: q.z, q, m }); } }); } if (m.meleeT > 0) m.meleeT -= dt;
  if (hands) { m.anim = m.stair.how === 'l' ? 'ladder' : 'climb'; return; }
  if (officer) { const up = I.ads && !m.moving && !(m.reloadT > 0); m.anim = m.meleeT > 0 ? 'melee' : up ? 'glass' : m.moving ? (run && m.speed > 2.4 ? 'run' : 'pwalk') : m.signT > 0 && !I.fp ? 'signal' : sim.t - (m.shotT || 0) < 0.22 ? 'pfire' : 'paim'; return; }
  const since = sim.t - (m.shotT || 0), shot = since < 0.2 && !H.fuel, low = H.fuel && !I.fp && since < 0.5 && sim.t >= (m.liftT || 0), high = H.fuel && !I.fp && sim.t < (m.liftT || 0); // held low while it burns, except where the player would not see it
  m.anim = m.meleeT > 0 ? 'melee' : m.reloadT > 0 ? (I.crouch && l < 0.05 ? 'kreload' : m.moving ? 'walk' : 'reload') : m.moving ? (m.speed > 2.4 && run ? 'run' : low ? 'fwalk' : high ? 'awalk.eye' : 'awalk') : low ? 'flame' : high ? 'aim.eye' : I.crouch ? (shot ? 'kfire' : 'kneel') : shot ? 'fire' : 'aim';
}
/** At a fixed machine gun. He stands where the gunner stands and only turns with the gun. False when he is no longer at it: it has been shot to pieces. */
function atGun(sim, m, s, I, P, dt) {
  if (s.dead || !m.at || m.post?.s !== s) { dropGun(sim, m); return false; } const use = P.use, reload = I.reload || P.reload; P.use = P.reload = P.melee = P.smoke = P.stun = false; if (use) { dropGun(sim, m); m.outT = sim.t; return true; }
  const a = armNow(sim, m), fire = m.k === 'officer' ? command(sim, m, { ...I, ads: false }, P) : I.fire || P.fire; m.sight = clamp((m.sight || 0) + (I.ads ? dt : -dt) * 6); [m.yaw, m.pitch] = pointGun(s, I.yaw ?? m.yaw, I.pitch ?? 0); s.manned = sim.t; s.help = 1; stay(m);
  m.anim = 'gunner'; m.speed = 0; m.moving = m.run = false; m.near = 1e9; m.depotNear = false; m.carNear = m.gunNear = null; m.recoil = Math.max(0, (m.recoil || 0) - dt * MOUNT.calm); if (m.signT > 0) m.signT -= dt;
  if (m.reloadT > 0) { P.fire = false; m.reloadT -= dt; if (m.reloadT <= 0 && a.mags > 0) { a.mags--; a.mag = a.d.mag; } } else if ((reload || (a.mag <= 0 && m.fireT <= 0)) && a.mags > 0 && a.mag < a.d.mag) { m.reloadT = a.d.reload / own(m).load; sim.emit('reload', { x: m.x, y: m.y, z: m.z, w: a.w, hero: 1 }); } else if (fire && m.fireT <= 0) { P.fire = false; if (a.mag <= 0) { m.fireT = 0.4; sim.emit('click', { x: m.x, y: m.y, z: m.z }); } else heroShot(sim, m, a, I, MOUNT, dt); }
  return true;
}
/** In the hatch of a tank: he looks round, gives his orders and tells the driver where to go. The gunner fires by himself, and first at what he is shown. */
function inHatch(sim, m, v, I, P, H, dt) {
  const a = m.arm, out = P.use && m.hatchT > 0.5; P.use = false; if (!commands(m) || out) { const burns = v.burn > 0 || v.dead; v.helm = null; leaveCar(sim, m); m.hatchT = 0; m.outT = sim.t; if (burns) { sim.emit('say', { k: 'bailout', id: m.id, m, x: m.x, y: m.y, z: m.z, urgent: true }); if (v.dead) sim.hitMan(m, sim.R.range(30, 90), { blast: 1 }); } return true; }
  const fire = command(sim, m, I, P), reload = I.reload || P.reload; P.reload = P.melee = false; m.yaw = I.yaw ?? m.yaw; m.pitch = I.pitch ?? 0; m.sight = clamp((m.sight || 0) + (I.ads ? dt : -dt) * 6); m.hatch = 1; m.hatchT = (m.hatchT || 0) + dt; m.speed = 0; m.moving = m.run = false; m.near = 1e9; m.depotNear = false; m.carNear = null; m.recoil = Math.max(0, (m.recoil || 0) - dt * H.calm); m.shut = 0;
  const x = I.mx || 0, z = I.mz || 0, l = Math.hypot(x, z); steer(v, m.yaw + Math.atan2(-x, z), v.hold ? 0 : l); if (m.signT > 0) m.signT -= dt; if (m.meleeT > 0) m.meleeT -= dt; if (m.throwT > 0) { m.throwT -= dt; m.anim = 'throw'; if (m.toss && m.throwT <= 0.55) throwIt(sim, m); P.fire = false; return true; }
  if (m.reloadT > 0) { P.fire = false; m.reloadT -= dt; if (m.reloadT <= 0 && a.mags > 0) { a.mags--; a.mag = a.d.mag; } } else if ((reload || (a.mag <= 0 && m.fireT <= 0)) && a.mags > 0 && a.mag < a.d.mag) { m.reloadT = a.d.reload / own(m).load; m.animT = 0; sim.emit('reload', { x: m.x, y: m.y, z: m.z, w: a.w, hero: 1 }); } else if (fire && m.fireT <= 0) { P.fire = false; if (a.mag <= 0) { m.fireT = 0.4; sim.emit('click', { x: m.x, y: m.y, z: m.z }); } else heroShot(sim, m, a, I, H, dt); }
  m.anim = I.ads && !(m.reloadT > 0) ? 'glass' : m.signT > 0 && !I.fp ? 'signal' : sim.t - (m.shotT ?? -9) < 0.22 ? 'pfire' : 'paim'; return true;
}
/** What the player does as an officer besides walking and firing. m.picking: he has called for fire on one creature and is looking for it. m.eyed: the one before his eyes.
 *  Returns whether he fires his pistol: not with the glasses up, and not with the press that has just picked a creature. */
function command(sim, m, I, P) {
  const seek = m.picking || I.ads; m.eyed = seek ? eyed(sim, m, I) : null; if (P.fire && seek) { P.fire = false; m.block = true; if (m.eyed) { tell(sim, [m], 'focus', m.eyed); m.picking = false; } else sim.emit('click', { x: m.x, y: m.y, z: m.z }); } if (!I.fire) m.block = false;
  if ((P.smoke || P.stun) && !(m.throwT > 0) && !(m.fetchT > 0)) { const k = P.smoke ? 'smoke' : 'stun', n = k === 'smoke' ? 'smoke' : 'bang'; if (m[n] > 0 && !(m.shut > 0)) { const at = trace(sim, m, eye(m, I, m.yaw, m.pitch), 60, true), far = Math.min(k === 'smoke' ? SMOKE.reach : STUN.reach, Math.max(4, Math.hypot(at.x - m.x, at.z - m.z))); m.throwT = 1.1; m.animT = 0; m.reloadT = 0; m.toss = { k, x: m.x + Math.sin(m.yaw) * far, z: m.z + Math.cos(m.yaw) * far }; sim.emit('say', { k, id: m.id, m, x: m.x, y: m.y, z: m.z, urgent: true }); } } P.smoke = P.stun = false;
  return !seek && !m.block && (I.fire || P.fire);
}
/** The creature closest to the middle of what he sees, if it is close enough to it and nothing hides it. */
function eyed(sim, m, I) {
  const [ox, oy, oz, dx, dy, dz] = eye(m, I, m.yaw, m.pitch), wide = I.ads ? 0.022 : 0.06, L = []; for (const q of sim.monsters) { if (q.dead || q.under || (q.y < -1.1 && !q.air)) continue; const x = q.x - ox, y = q.y + (q.air || 0) + q.def.h * 0.55 - oy, z = q.z - oz, d = Math.hypot(x, y, z); if (d < 1 || d > 170) continue; const a = Math.acos(clamp((x * dx + y * dy + z * dz) / d, -1, 1)) - Math.atan2(Math.max(q.r, q.def.h * 0.4), d); if (a < wide) L.push([a - Math.min(0.02, q.def.hp / 60000), q, d]); }
  L.sort((a, b) => a[0] - b[0]); for (const [, q] of L.slice(0, 6)) if (spies(sim, m.x, m.y + 1.65, m.z, q)) return q; return null;
}
/** Where his eye looks: a point and a direction. */
const eye = (m, I, yaw, pit) => { const c = Math.cos(pit); return [I.ox ?? m.x, I.oy ?? m.y + 1.55, I.oz ?? m.z, Math.sin(yaw) * c, Math.sin(pit), Math.cos(yaw) * c]; };
/** The first thing on a straight line, up to `far` metres: a creature, a wall, the ground, or a work or a vehicle of ours, which stops a round but takes no
 *  harm from it. `lob`: what is thrown goes over whatever is not a house. `m`: who fires; the eye may be a camera behind him. `of`: what has been struck. */
function trace(sim, m, [ox, oy, oz, dx, dy, dz], far, lob = false, thin = null) {
  let best = far, T = null, head = false, brick = false, of = null; const h2 = dx * dx + dz * dz || 1e-6;
  for (const q of sim.monsters) { if (q.dead || q.under) continue; const t = ((q.x - ox) * dx + (q.z - oz) * dz) / h2; if (t < 0.3 || t > best) continue; const px = ox + dx * t - q.x, pz = oz + dz * t - q.z, py = oy + dy * t - q.y - (q.air || 0), rr = q.r * 0.95 + 0.06; if (px * px + pz * pz < rr * rr && py > -0.05 && py < q.def.h * 1.02) { best = t; T = q; head = py > q.def.h * 0.84; } }
  for (const q of sim.worms) if (!q.dead) body(q, (x, z) => { const t = ((x - ox) * dx + (z - oz) * dz) / h2; if (t < 0.3 || t > best) return; const px = ox + dx * t - x, pz = oz + dz * t - z, py = oy + dy * t - sim.map.height(x, z); if (px * px + pz * pz < 2.6 && py > -0.05 && py < 3) { best = t; T = q; head = false; } }); // it is as long as a railway carriage
  for (let t = 1; t < best; t += t < 30 ? 0.5 : 1.5) { const y = oy + dy * t; if (y < Math.max(sim.map.height(ox + dx * t, oz + dz * t), y < 0 ? 0 : -9)) { best = t; T = null; break; } }
  const w = sim.wallAt(ox, oy, oz, ox + dx * best, oy + dy * best, oz + dz * best, !lob); if (w < 1) { best *= w; T = null; brick = true; of = 'stone'; } const own = lob ? null : strike(sim, ox, oy, oz, dx, dy, dz, best, Math.max(0, (m.x - ox) * dx + (m.y + 1.5 - oy) * dy + (m.z - oz) * dz), thin, m.ride); if (own) { best = own.d; T = null; brick = true; of = own.of; } return { d: best, x: ox + dx * best, y: oy + dy * best, z: oz + dz * best, T, head, brick, of };
}
const muzzle = (m, I, k) => mouth(m, k, I.crouch && !m.moving);
function heroShot(sim, m, a, I, H, dt) {
  const d = a.d, R = sim.R, G = m.gun, sp = strays(sim, m, I.crouch), yaw = m.yaw + R.range(-sp, sp), pit = m.pitch + R.range(-sp, sp), from = G && eyeAt(G, m.yaw, m.pitch, m.sight), E = eye(m, G ? { ox: from.x, oy: from.y, oz: from.z } : I, yaw, pit); m.fireT = Math.max(m.fireT, -dt) + H.per; m.shotT = sim.t; m.animT = 0; a.mag--; m.recoil = Math.min(H.zoom ? H.kick : 1.6, (m.recoil || 0) + H.kick); sim.stats.shots++;
  const { d: far, x, y, z, T, head, brick, of } = trace(sim, m, E, H.reach); if (T) { const up = (d.scope ? 1 + 0.35 * sim.lvl('optics') : a.w === 'mg42' ? 1 + 0.22 * sim.lvl('mgtech') : 1 + 0.2 * sim.lvl('ap')) * (G?.def.punch || 1), weak = H.full ? clamp(1 - (far - H.full) / (H.reach - H.full) * 0.65, 0.35) : 1; sim.hurt(T, d.dmg * up * weak * (head ? 2.4 : 1.15), { x: m.x, z: m.z, by: m, small: 1 - (d.pierce || 0) }); if (!T.dead) sim.emit('herohit', { head }); }
  if (d.stun && R() < 0.4) sim.stun(x, z, d.stun * (1 + 0.25 * sim.lvl('mgtech')), 0.8); /* what stands where the burst goes in is checked for a moment, as under any machine gun */
  sim.emit('shot', { m, ...(G ? muzzleAt(G, m.yaw, m.pitch) : muzzle(m, I, a.w)), tx: x, ty: y, tz: z, w: a.w, q: T, surf: T ? 'flesh' : brick ? of : far >= H.reach - 1 ? 'none' : y < 0.02 ? 'water' : sim.map.surface(x, z), hero: 1, fp: !!(G || I.fp), n: a.mag }); if (H.bolt && a.mag > 0) sim.emit('bolt', { x: m.x, y: m.y, z: m.z });
}
/** The jet leaves the nozzle and goes to where he is looking, as far as it carries. */
function heroJet(sim, m, a, I, dt) {
  const at = trace(sim, m, eye(m, I, m.yaw, m.pitch), 40, false, THIN), low = muzzle(m, I, 'low'); if (!I.fp && gets(sim, low, at.x, at.y, at.z) < 0.97 && gets(sim, muzzle(m, I, 'flame'), at.x, at.y, at.z) > 0.97) m.liftT = sim.t + 0.9; /* over a wall he raises it to his shoulder */
  const n = I.fp || sim.t < (m.liftT || 0) ? muzzle(m, I, 'flame') : low, { x: nx, y: ny, z: nz } = n, dx = at.x - nx, dz = at.z - nz, flat = Math.max(0.5, Math.hypot(dx, dz)), near = flat < 1.6, to = near ? { x: nx + Math.sin(m.yaw) * flat, y: ny + Math.tan(m.pitch) * flat, z: nz + Math.cos(m.yaw) * flat } : at, k = gets(sim, n, to.x, to.y, to.z), stop = at.brick || k < 0.97; m.fireT = Math.max(m.fireT, -dt) + 1 / a.d.rate; m.shotT = sim.t; a.mag--; sim.stats.shots++;
  jet(sim, m, a.d, { x: nx, y: ny, z: nz, yaw: near ? m.yaw : Math.atan2(dx, dz), rise: near ? Math.tan(m.pitch) : (at.y - ny) / flat, len: Math.min(a.d.range, stop ? Math.max(0.3, flat * k) : flat + 1.5), stop: stop && flat * k < a.d.range ? 1 : 0 });
}
/** One of ours in the way of the jet. */
export function mateAhead(sim, m) { let hit = false; sim.sb.each(m.x + Math.sin(m.yaw) * 7, m.z + Math.cos(m.yaw) * 7, 9, (o) => { if (hit || o === m || o.dead || o.inside || o.fall > 0 || (o.k === m.k && masked(o))) return; const dx = o.x - m.x, dz = o.z - m.z, e = Math.hypot(dx, dz); if (e < 16 && Math.abs(angDiff(m.yaw, Math.atan2(dx, dz))) < 0.09 + 0.4 / Math.max(0.6, e)) hit = true; }); return hit; }
