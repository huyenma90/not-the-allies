// The officer. He does not fight: he stands back from the line with his field glasses and gathers the men around him into a squad.
// They hold one stretch of the front together, all fire at the beast he points out, share the small ones between them, and give
// ground and take it back as one. As long as he is on his feet they run faster, hit more often and keep their heads.
// He has a pistol for whatever comes too close, one smoke grenade to blind them and one stun grenade to stop them for a moment.
import { HQ } from './map.js';
import { angDiff, clamp, turnTo } from './util.js';
import { cellOf } from './nav.js';
import { SQUAD, STUN } from './data.js';
import { SMOKE } from './medic.js';
import { company, scare } from './morale.js';
import { brace, part, stepOrders } from './orders.js';
import { speak, toward } from './speak.js';
import { stepClimb, upThere } from './climb.js';
import { NEAR, outlook, shut, spies, vista } from './sight.js';
import { disband, stepPlatoon, strength, volunteer } from './platoon.js';
import { arrive, aside, goPost, goTo, nearestAmmo, rearward, refill, shoot, take, walk } from './soldiers.js';

/** Who can be led. Medics, mortars and the crews of vehicles have their own work. */
const LED = new Set(['rifle', 'smg', 'mg', 'flamer', 'gasser', 'sniper', 'engineer']);
/** From how far off he draws his pistol, how far his glasses reach, and how close to the command post a squad may be pushed back. Metres. */
export const PISTOL = 13; const GLASS = 125, LAST = 70;
/** For how long he keeps the squad on a beast that has gone out of his sight, and how much open ground he needs before him to be of use. Seconds, metres. */
const LINGER = 2, OPEN = 30;
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), mass = (q) => (q.def.hp > 1000 ? 5 : q.def.hp > 400 ? 3 : 1);
const fit = (m) => LED.has(m.k) && !m.own?.deaf && !m.dead && !m.inside && !m.ride && !(m.fall > 0), gunner = (m) => m.post?.crew >= 0 && m.at, lost = (o) => o.dead || o.down || o.gone;
/** How many creatures are near a place, the large ones counting for more. */
export function crowd(sim, x, z, r) { let n = 0; sim.mb.each(x, z, r, (q) => { if (!q.dead && !q.under && Math.hypot(q.x - x, q.z - z) < r) n += mass(q); }); return n; }

/** x, z: the middle of the squad. ready: he has reached the men he means to lead. line: the stretch of the front he has chosen for them.
 *  mark: what they all fire at. aims: how many of them have picked each creature for themselves.
 *  told: what the player has ordered. stand: until when he has told them to stand himself. firm: nobody gives up his place. salvo: until when they fire with care.
 *  seen: he has the mark before his glasses now. seenT: when he last had it.
 *  place: where the player has gathered them or sent them. held: that place, or the one he has sent the officer to. */
const muster = (o) => ({ o, men: [], x: o.x, z: o.z, ready: false, line: null, mark: null, aims: new Map(), keep: 0, backT: 0, calm: 0, waits: 0, told: { move: null, fire: null, q: null }, stand: 0, firm: false, bound: null, salvo: 0, place: null, seen: false, seenT: -9 });
/** The men of these officers who go where he goes when the player sends him somewhere. Those who serve a gun stay with it. */
export const band = (men) => men.flatMap((o) => (o.k === 'officer' && o.squad ? o.squad.men.filter((m) => !m.hero && !gunner(m) && !men.includes(m)) : []));
/** How much a place is worth less to a man for lying away from his squad. */
export const apart = (m, p) => { const S = m.led?.squad; return !S || p.crew >= 0 ? 0 : clamp((Math.hypot(p.x - S.x, p.z - S.z) - 9) / 9, 0, 3.5) * (m.k === 'sniper' ? 0.25 : 1); };
/** What a target is worth more or less because of the others: all of them on the marked one, no three on the same small one. */
export function share(m, q, pierce) { const S = m.led.squad; if (q === S.mark) return (q.def.armour && !pierce ? 0.5 : 1.3) * (S.told.fire ? 2.5 : 1); return q.def.hp > 250 ? 0 : -0.3 * Math.min(3, (S.aims.get(q) || 0) - (q === m.target ? 1 : 0)); }

/** Keeps the squads together. Called twice a second. */
export function stepSquads(sim) {
  for (const S of sim.squads) if (lost(S.o)) { part(S); disband(S.cars, S.o); S.cars = []; for (const m of S.men) if (m.led === S.o) { m.led = null; scare(sim, m, 0.12); } S.o.squad = null; const m = S.men.find((q) => !q.dead); if (m) speak(sim, m, 'leaderless'); }
  sim.squads = []; for (const o of sim.alive) if (o.k === 'officer' && !(o.fall > 0)) { o.squad ||= muster(o); sim.squads.push(o.squad); }
  for (const S of sim.squads) {
    if (S.o.hero) { S.ready = true; if (S.held && !S.place && !S.men.some((m) => m.order)) S.held = null; } // the player leads: nothing moves them but his word
    const { o } = S, was = S.men.length, away = S.line && !S.held ? S : o; S.men = S.men.filter((m) => { const d = Math.min(far(m, o), far(m, away)), on = m.led === o && fit(m) && (d < SQUAD.hold || ((m.want === 'ammo' || m.aid || sim.t < S.keep) && d < SQUAD.hold * 4)); if (!on && m.led === o) m.led = null; if (!on && m.order?.led) m.order = null; return on; });
    if (S.ready && S.men.length < SQUAD.n) {
      const L = []; for (const m of sim.alive) if (!m.led && fit(m) && (S.held || (!m.order && m.post?.s?.k !== 'hq'))) { const d = Math.min(far(m, o), far(m, S)); if (d < SQUAD.join) L.push([d + (gunner(m) ? 12 : 0), m]); } L.sort((a, b) => a[0] - b[0]);
      for (const [, m] of L.slice(0, SQUAD.n - S.men.length)) { m.led = o; S.men.push(m); if (S.line && !gunner(m)) m.reT = Math.min(m.reT ?? 0, 0.5); }
      if (was < 3 && S.men.length > 2) { speak(sim, o, 'gather'); const m = S.men.find((q) => !q.target); if (m) speak(sim, m, 'formup'); }
    }
    stepOrders(sim, S); stepPlatoon(sim, S);
    // together they go to the stretch of the front that needs them most
    if (S.ready && !o.hero && !S.held && !S.line && sim.phase !== 'dawn' && S.men.length > 2 && ((S.waits += 0.5) > 9 || S.waits > 1.5 && S.men.filter((m) => m.at).length > S.men.length * 0.6) && !crowd(sim, S.x, S.z, 30)) { S.line = stretch(sim, S); if (far(S.line, S) > 12) lead(sim, S, S.line.x, S.line.z, 'lead', 25); }
    if (sim.phase === 'prep' && S.line && S.line.x > S.x + 3 && !S.held && !o.hero) lead(sim, S, S.line.x, S.line.z, null, 15); middle(sim, S);
    S.aims.clear(); for (const m of S.men) if (m.target) S.aims.set(m.target, (S.aims.get(m.target) || 0) + 1); point(sim, S); if (sim.phase === 'night') bound(sim, S);
  }
}
/** Those of them he can move about: not at a gun, not under a roof, not sent somewhere by anybody else. */
const loose = (S) => S.men.filter((m) => !m.order && !m.aid && !m.hero && !gunner(m) && !m.post?.s?.def.roof);
/** Moves the whole squad to another place. For a while nobody is left behind because he is still on the way. */
export function lead(sim, S, x, z, word, keep) { S.x = x; S.z = z; S.keep = sim.t + keep; for (const m of loose(S)) { if (word === 'fallback') { sim._release(m); m.back = 5; m.fled = true; } m.reT = 0; } if (word) speak(sim, S.o, toward(sim, word, x, z)); }
/** The best stretch of the front for so many men: cover for all of them, a view of the way the creatures come, and few others there already. */
function stretch(sim, S) {
  const mine = new Set(S.men.map((m) => m.id)), w = (p) => p.val * 0.6 + p.cover * 1.2 + p.high * 0.3 + (p.s ? 0.4 : 0) + clamp((p.x - HQ.x) / 120) * 1.2 - clamp((p.x - HQ.x - 170) / 40, 0, 1.5), L = sim.posts.filter((p) => p.crew < 0 && p.role == null && !p.aid && (!p.by || mine.has(p.by)) && p.s?.k !== 'hq' && !rearward(p) && !p.s?.def.roof).map((p) => [p, w(p)]); let best = null, bs = -1e9;
  for (const [p] of L) {
    const N = L.filter(([q]) => Math.abs(q.x - p.x) < 9 && Math.abs(q.z - p.z) < 9).map((e) => e[1]).sort((a, b) => b - a).slice(0, S.men.length); let v = N.reduce((a, b) => a + b, 0) - far(p, S) / 150 + (sim.heat?.[clamp(Math.floor((p.z + 180) / 36), 0, 9)] || 0) * 2 - Math.abs(p.z) / 60; sim.sb.each(p.x, p.z, 14, (m) => { if (!mine.has(m.id) && far(m, p) < 14) v -= 0.5; });
    for (const q of sim.squads) if (q !== S && q.line && far(q, p) < 34) v -= 6; if (v > bs) { bs = v; best = p; }
  } const here = S.men.reduce((v, m) => v + (m.post && !gunner(m) ? (rearward(m.post) ? 0 : w(m.post)) : 1), 0); if (best && bs > here + 2) return { x: best.x, z: best.z }; // moving costs time and breaks up what stands well: only for something plainly better
  const mid = (k) => { const v = S.men.map((m) => (m.post || m)[k]).sort((a, b) => a - b); return v[v.length >> 1]; }; S.x = mid('x'); S.z = mid('z'); return { x: S.x, z: S.z }; // they already have the best there is
}
/** Where the squad is. If the command post has called half of it to a hole, all of it goes there. In the morning it follows its hunters. */
function middle(sim, S) {
  if (S.held) { S.x = S.held.x; S.z = S.held.z; S.line = null; return; } const away = S.men.filter((m) => m.aid), L = away.length && away.length * 2 >= S.men.length ? away : null; if (L) S.gone = true; else if (S.gone) { S.gone = false; if (S.line) lead(sim, S, S.line.x, S.line.z, null, 12); }
  const H = L || (sim.phase === 'dawn' || !S.line ? S.men.filter((m) => !m.aid && !m.hero && m.want !== 'ammo' && !m.order) : []); if (!H.length || sim.t < S.keep && !L) return; let x = 0, z = 0; for (const m of H) { const p = m.post || m; x += p.x; z += p.z; } const k = L ? 0.6 : 0.12; S.x += (x / H.length - S.x) * k; S.z += (z / H.length - S.z) * k;
}
/** Through his glasses he picks the beast that matters most, and the squad fires at it, even where the men themselves see nothing. */
function point(sim, S) {
  const { o, told: T } = S, old = S.mark, any = T.fire === 'focus' ? 0.3 : 0; if (T.fire && !any) { S.mark = null; return; } if (T.q) { S.mark = T.q.under ? null : T.q; S.seen = spies(sim, o.x, o.y + 1.65, o.z, T.q); return; }
  let best = any && old && !old.dead && !old.under ? old : null, seen = false; const L = []; if (sim.phase !== 'prep' && !(o.target || o.goal && o.back > 0)) for (const q of sim.monsters) {
    if (q.dead || q.under || (q.y < -1.1 && !q.air)) continue; const w = (q.def.hp > 200 ? clamp(q.def.hp / 500, 0.8, 4) : 0) + (q.def.danger || 0) || any; if (!w) continue; const r = far(q, o), d = far(q, S); if (r > GLASS || d > 80 || r > sim.seeAt(q.x, q.z) * 2) continue;
    L.push([w * (1.25 - d / 80) * (q === old ? 1.4 : 1), q]);
  } L.sort((a, b) => b[0] - a[0]); for (const [, q] of L.slice(0, 12)) { const clear = spies(sim, o.x, o.y + 1.65, o.z, q); if (!clear && !(q === old && sim.t - S.seenT < LINGER)) continue; best = q; seen = clear; break; } // for a moment he knows where it is, though something has come between
  S.seen = seen; if (seen) S.seenT = sim.t; S.mark = best; if (best && best !== old && strength(S) > 2 && (any || best.def.hp > 1000)) speak(sim, o, best.def.hp > 1000 ? 'focus' : 'thatone');
}
/** Many of them among the men: they are to stand. Too many: the whole squad gives one bound of ground at once. When it is quiet again it goes back. */
function bound(sim, S) {
  if (S.told.move || S.gone || S.o.hero) return; const press = crowd(sim, S.x, S.z, 12) / (6 + 2.2 * S.men.length), can = !S.held && loose(S).length > 2 && sim.t > S.backT && S.x - 20 > HQ.x + LAST * 0.6;
  if (can && press > 1) { S.backT = sim.t + 22; S.veil = sim.t + 4; S.stand = 0; S.firm = false; S.bound = { k: 'back', t: sim.t + 7 }; lead(sim, S, S.x - 20, S.z * 0.92, 'fallback', 7); return; } brace(sim, S, press, can); if (S.held) return;
  S.calm = crowd(sim, S.x, S.z, 45) ? 0 : S.calm + 0.5; if (S.calm > 5 && S.line && S.line.x - S.x > 6) { S.calm = 0; S.bound = { k: 'up', t: sim.t + 7 }; lead(sim, S, S.line.x, S.line.z, 'forward', 9); }
}

/** Where men are who have nobody to lead them. */
export function scout(sim, o, S) {
  const at = (m) => m.post || m, L = sim.alive.filter((m) => fit(m) && (!m.led || m.led === o) && !m.order && !(m.post && rearward(m.post)) && !gunner(m)); let best = null, bs = -1e9;
  for (const m of L) { const p = at(m); let n = 0; for (const q of L) if (Math.hypot(at(q).x - p.x, at(q).z - p.z) < SQUAD.join * 0.7) n++; let v = Math.min(n, SQUAD.n) - far(p, o) / 40; for (const q of sim.squads) if (q !== S && Math.hypot(q.x - p.x, q.z - p.z) < 34) v -= 3; if (v > bs) { bs = v; best = p; } } if (best) { S.x = best.x; S.z = best.z; S.line = null; S.waits = 0; S.ready = false; }
}
/** Somewhere behind his men from which he can see over them: high if he can, behind something if there is anything. */
function stand(sim, o, S) {
  const x = S.x - SQUAD.back, z = S.z, view = (p) => shut(sim, p.x, p.y + 1.65, p.z, S.x + 26, Math.max(0, sim.map.height(S.x + 26, S.z)) + 1, S.z) === Infinity && vista(sim, p.x, p.y + 1.65, p.z, Math.PI / 2).far > OPEN; let best = null, bs = -1e9;
  for (const p of sim.posts) { if ((p.by && p.by !== o.id) || p.aid || p.role != null || p.crew >= 0 || p.s?.k === 'hq' || p.s?.def.roof || p.x > S.x - 7) continue; const d = Math.hypot(p.x - x, p.z - z); if (d > 13) continue; const v = p.cover * 0.6 + p.high * 0.5 - d / 8 + (p === o.post ? 0.3 : 0) + (view(p) ? 0.8 : 0); if (v > bs) { bs = v; best = p; } }
  for (const [a, b] of [[0, 0], [0, 5], [0, -5], [-5, 0], [4, 4], [4, -4], [-5, 7], [-5, -7], [-9, 0]]) { const p = { x: x + a, z: z + b }; if (!sim.nav.walkable(cellOf(p.x, p.z)) || sim.map.slope(p.x, p.z) > 0.6) continue; p.y = sim.map.height(p.x, p.z); const v = -Math.hypot(a, b) / 8 + (view(p) ? 0.8 : 0) - 0.1; if (v > bs) { bs = v; best = p; } }
  return best || { x: Math.max(HQ.x + 20, x), z, y: 0 };
}

/** Throws one of his two grenades if it is worth it. */
function grenade(sim, o, S) {
  const ours = [o, ...S.men]; const go = (k, x, z, word) => { o.throwT = 1.1; o.animT = 0; o.toss = { k, x, z }; o.goal = null; o.path = null; speak(sim, o, word); return true; };
  if (o.bang > 0) { let best = null, bs = 3.5; sim.mb.each(o.x, o.z, STUN.reach, (q) => { if (q.dead || q.under || q.air > 3) return; const d = far(q, o); if (d > STUN.reach || d < 2) return; if (!ours.some((m) => far(m, q) < 6.5)) return; let n = 0; sim.mb.each(q.x, q.z, STUN.r, (e) => { if (!e.dead && !e.under && !e.def.boss && far(e, q) < STUN.r) n += mass(e); }); if (n > bs) { bs = n; best = q; } }); if (best) return go('stun', best.x, best.z, 'stun'); }
  if (o.smoke > 0) { const flee = S.veil > sim.t || o.near < 7; let n = 0, x = 0, z = 0; sim.mb.each(S.x, S.z, 30, (q) => { if (q.dead || q.under || q.air > 3) return; const d = far(q, o); if (d < 6 || d > SMOKE.reach) return; const w = mass(q) * (q.def.spit ? 2 : 1); n += w; x += q.x * w; z += q.z * w; }); if (n > (flee ? 3 : 9 + 1.6 * S.men.length)) return go('smoke', x / n, z / n, 'smoke'); }
  return false;
}
export function throwIt(sim, o) { const { k, x, z } = o.toss, R = sim.R; o.toss = null; if (k === 'smoke') o.smoke = 0; else o.bang = 0; sim.shells.push({ k, x0: o.x + Math.sin(o.yaw) * 0.4, z0: o.z + Math.cos(o.yaw) * 0.4, y0: o.y + 1.7, x: x + R.range(-0.7, 0.7), z: z + R.range(-0.7, 0.7), t: 0, T: 0.6 + Math.hypot(x - o.x, z - o.z) / 28, dmg: 0, blast: 0, crater: 0, h: 2.6, by: o, side: 0 }); }
/** Light and noise: everything near stands still for a moment and forgets what it was about to do. The largest do not notice. */
export function stunAt(sim, x, z) { let n = 0; sim.mb.each(x, z, STUN.r, (q) => { if (q.dead || q.under || q.def.boss || q.def.burrow || Math.hypot(q.x - x, q.z - z) > STUN.r) return; q.numb = STUN.last; q.atk = 0; q.pain = 1; q.hits = (q.hits || 0) + 1; q.kx = q.x - x; q.kz = q.z - z; n++; }); return n; }

/** A few times a second he looks about him and makes up his mind. */
function ponder(sim, o) {
  const S = (o.squad ||= muster(o)), a = o.arm, night = sim.phase !== 'prep'; company(sim, o); o.near = 99; o.target = null; let foe = null, pack = 0; S.held = S.place || (o.order ? { x: o.order.cx + 9, z: o.order.cz } : null);
  sim.mb.each(o.x, o.z, 46, (q) => { if (q.dead || q.under || q.air > 6) return; const d = far(q, o); if (d < 8) pack += mass(q); if (d < o.near) { o.near = d; foe = q; } });
  if (o.ride) { const v = o.ride, x = v.x - Math.sin(v.yaw) * 4.4, z = v.z - Math.cos(v.yaw) * 4.4; o.want = 'mount'; o.viewT = 0; if (!o.goal || Math.hypot(o.goal.x - x, o.goal.z - z) > 1.2) goTo(sim, o, x, z, 0.9); return; }
  const steps = o.stair && !o.at; if (night && !steps && grenade(sim, o, S)) return;
  if (pack > 5 && !(o.back > 0) && o.x > HQ.x + 45) { o.back = 4.5; sim._release(o); o.spot = null; o.want = 'fight'; goTo(sim, o, Math.max(HQ.x + 14, o.x - 24), o.z * 0.85, 2); speak(sim, o, 'retreat'); }
  if (o.back > 0 && o.goal) return; if (foe && o.near < PISTOL && a.mag + a.mags > 0 && (o.near < 3 || sim.wallAt(o.x, o.y + 1.4, o.z, foe.x, foe.y + (foe.air || 0) + foe.def.h * 0.6, foe.z) >= 1)) o.target = foe;
  // more rounds, and new grenades once it is quiet
  const dry = a.mag + a.mags <= 0, want = !(o.smoke > 0 && o.bang > 0) && o.near > 45 && !crowd(sim, S.x, S.z, 40); if (o.want !== 'ammo' && (dry || want) && o.near > 9 && !(sim.t < (o.shopT || 0))) { const p = nearestAmmo(sim, o); if (p && (dry || far(p, o) < 90)) { sim._release(o); o.spot = null; o.want = 'ammo'; o.depot = p; goTo(sim, o, p.x, p.z, p.r); } o.shopT = sim.t + 6; }
  if (o.want === 'ammo') { if (!o.depot || o.depot.s?.dead) o.want = 'fight'; else { if (!o.goal && !o.fetchT) { if (far(o, o.depot) < o.depot.r + 1.5) o.fetchT = 1.7; else goTo(sim, o, o.depot.x, o.depot.z, o.depot.r); } return; } }
  o.want = 'fight'; if (o.moving) o.viewT = o.blind = 0; else if (sim.t > (o.viewT || 0)) { o.viewT = sim.t + 3; o.view = outlook(sim, o.x, o.y + 1.65, o.z); o.blind = o.view.every((v) => v.far < OPEN) ? (o.blind || 0) + 1 : 0; }
  if (o.order) { const c = o.order, up = sim.posts.find((p) => upThere(p) && (!p.by || p.by === o.id) && Math.hypot(p.s.x - c.cx, p.s.z - c.cz) < 3); if (up) { o.spot = null; S.ready = true; if (o.post !== up) take(sim, o, up); else if (!o.at) goPost(sim, o); return; } if (aside(sim, o, c)) { o.spot = null; S.ready = true; return; } if (Math.hypot(o.x - c.x, o.z - c.z) > 1.1) { if (!o.goal || Math.hypot(o.goal.x - c.x, o.goal.z - c.z) > 0.6) { sim._release(o); goTo(sim, o, c.x, c.z); } } else { o.goal = null; S.ready = true; } o.spot = null; return; }
  if (volunteer(sim, o)) return;
  // his place: behind the men he leads, or where there are some to be led
  if (S.men.length < 3 && !S.told.move && sim.t > (o.lookT || 0)) { o.lookT = sim.t + (S.men.length ? 12 : 5); scout(sim, o, S); } if (far(o, S) < SQUAD.back + 8) S.ready = true;
  if (!o.spot || (o.post && o.post.by !== o.id) || (o.blind > 1 && sim.t > (o.moveAt || 0)) || (sim.t > (o.moveAt || 0) && Math.hypot(o.spot.x - S.x + SQUAD.back, o.spot.z - S.z) > 15)) { o.moveAt = sim.t + 5; o.blind = 0; const p = stand(sim, o, S); if (p !== o.spot) { sim._release(o); o.goal = null; o.spot = p; if (p.key) { o.post = p; p.by = o.id; } } }
  if (!o.spot.s?.def.roof && aside(sim, o, o.spot)) return; if (o.at || o.goal || far(o, o.spot) < 0.8) return; if (o.post) { goPost(sim, o); if (!o.post) o.spot = null; } else goTo(sim, o, o.spot.x, o.spot.z, 0.5);
}

export function stepOfficer(sim, o, dt) {
  o.thinkT -= dt; if (o.thinkT <= 0 && !(o.throwT > 0)) { o.thinkT = 0.3 + sim.R() * 0.15; ponder(sim, o); } const a = o.arm; if (o.back > 0) o.back -= dt; if (o.signT > 0) o.signT -= dt; if (o.reloadT > 0 && (o.reloadT -= dt) <= 0 && a.mags > 0) { a.mags--; a.mag = a.d.mag; }
  if (o.stair && !(o.throwT > 0)) { const c = stepClimb(sim, o, dt); if (c === 'up') arrive(sim, o); else if (c) return; }
  if (o.throwT > 0) { o.throwT -= dt; o.speed = 0; o.anim = 'throw'; const g = o.toss; if (g) { o.yaw = turnTo(o.yaw, Math.atan2(g.x - o.x, g.z - o.z), dt * 9); if (o.throwT <= 0.55) throwIt(sim, o); } }
  else { if (o.goal && !(o.target && o.near < 6)) walk(sim, o, dt); if (!o.moving) watch(sim, o, a, dt); if (o.speed > 0.3) { o.anim = o.speed > 2.4 ? 'run' : 'walk'; o.phase += o.speed * dt; } }
  if (!o.stair || o.at) o.y = o.at && o.post?.h ? o.post.y : sim.map.height(o.x, o.z);
}
/** Standing still: the pistol if something is close, otherwise the glasses, and now and then he lowers them. */
function watch(sim, o, a, dt) {
  o.speed = 0; if (o.fetchT > 0) { o.fetchT -= dt; o.anim = 'fetch'; if (o.fetchT <= 0) { o.fetchT = 0; refill(sim, o); o.want = 'fight'; o.thinkT = 0; } return; }
  const T = o.target && !o.target.dead && !o.target.under ? o.target : null; if (T) return draw(sim, o, a, T, dt);
  if (o.signT > 0) { o.anim = 'signal'; o.pitch *= 0.8; o.yaw = turnTo(o.yaw, o.squad ? Math.atan2(o.squad.x - o.x, o.squad.z - o.z) : o.yaw, dt * 6); return; } // his arm goes up with the order
  if (a.mag < a.d.mag * 0.5 && a.mags > 0 && !(o.reloadT > 0)) o.reloadT = a.d.reload; gaze(sim, o, dt);
}
/** His pistol against something close. */
export function draw(sim, o, a, T, dt) {
  const w = Math.atan2(T.x - o.x, T.z - o.z), r = far(T, o); o.yaw = turnTo(o.yaw, w, dt * 9); o.pitch = clamp(Math.atan2(T.y + (T.air || 0) + T.def.h * 0.6 - o.y - 1.4, r), -0.9, 0.9); o.anim = o.shotT && sim.t - o.shotT < 0.22 ? 'pfire' : 'paim'; if (o.reloadT > 0) return; if (a.mag <= 0) { if (a.mags > 0) { o.reloadT = a.d.reload; sim.emit('reload', { x: o.x, y: o.y, z: o.z, w: a.w }); } return; }
  if (o.fireT <= 0 && Math.abs(angDiff(o.yaw, w)) < 0.15) { shoot(sim, o, a, T, r, null, false); o.animT = 0; }
}
/** The glasses go to the beast he has picked, as long as he can see it; otherwise from one open stretch of the front to the next, along the skyline and never into the ground at his feet. */
export function gaze(sim, o, dt) {
  const q = o.squad?.mark, e = o.y + 1.65, on = q && o.squad.seen ? q : null, turn = (sim.t * 0.06 + o.shade) % 1, L = o.view || [], open = L.filter((v) => v.far >= OPEN), n = Math.floor(sim.t / 4.5 + o.shade * 9), v = open.length ? open[(n * 5 + (n >> 2)) % open.length] : null;
  const w = on ? Math.atan2(q.x - o.x, q.z - o.z) : v ? v.yaw : Math.PI / 2, up = on ? Math.atan2(q.y + (q.air || 0) + q.def.h * 0.6 - e, far(q, o)) : v ? v.pitch : 0; o.yaw = turnTo(o.yaw, w, dt * (on ? 2.4 : 1.1)); o.pitch += (clamp(up, -0.5, 0.6) - o.pitch) * Math.min(1, dt * 3);
  o.anim = on ? (far(q, o) < NEAR ? 'idle' : 'glass') : !v || turn > (sim.phase === 'prep' ? 0.6 : 0.86) ? 'idle' : 'glass';
}
