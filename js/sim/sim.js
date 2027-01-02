// The battle itself. No graphics here: the renderer reads this state and the events it leaves behind.
import { rng, clamp, lerp, smooth, angDiff, turnTo, TAU } from './util.js';
import { buildMap, coast, FLAKS, HQ, X0, X1, Z0, Z1, DEEP, REAR } from './map.js';
import { Nav, cellOf, inBox } from './nav.js';
import { LightGrid } from './light.js';
import { UNITS, STRUCTS, MONSTERS, WEAPONS, SUPPORT, flightOf, jumper, packs, stick, SKIES, TECH, START, LAST, STAND, ROOM, PREP, DOOM, nightPlan, seats, few, gloomOf } from './data.js';
import { stepTeams } from './team.js';
import { stepRockets, stepTubes } from './rockets.js';
import { stepCommand, herald } from './command.js';
import { deploy } from './armour.js';
import { parking, unpile } from './traffic.js';
import { ABLAZE, forfeit, ignite, leave, stepMend, sweep } from './mend.js';
import { stepSoldier, newSoldier, stepVehicle, newVehicle, callCrew, drive, leaveCar, CREW } from './soldiers.js';
import { alight, boardTruck, stepTrucks } from './truck.js';
import { stepMonsters, spawnMonster } from './monsters.js';
import { off } from './worm.js';
import { speak, nearest } from './speak.js';
import { scare, shake } from './morale.js';
import { bolts } from './recruit.js';
import { endow, heed, mourn, own, unpack } from './traits.js';
import { roomOf, outOf, stepDoors, WINGS, WING_TOP } from './room.js';
import { shelterOf, thrownAt, roofed } from './shelter.js';
import { HALL, lineFrom } from './homes.js';
import { village, villaPlan, stepHalls, collapse, putOut } from './village.js';
import { doorstep } from './climb.js';
import { settle, rise, LEVEL } from './lay.js';
import { clearance, poseAt, standOf } from './flight.js';
import { singe, burst, flameLight } from './flame.js';
import { GAS, leak, stepGas } from './gas.js';
import { spread } from './space.js';
import { keepClear } from './clear.js';
import { keepOff } from './feet.js';
import { tumble } from './vault.js';
import { PLATE, scatter } from './ownfire.js';
import { shaped } from './solid.js';
import { glance } from './hermit.js';
import { slump, sever } from './kraken.js';
import { ROLL, spines } from './urchin.js';
import { veilLight } from './jelly.js';
import { spill } from './mound.js';
import { TEAMS, fall, tents, stepCrews, reckon, veil } from './medic.js';
import { band, stepSquads, stunAt } from './officer.js';
import { enter, heads, wants } from './platoon.js';
import { carry } from './hatch.js';
import { part, trust } from './orders.js';
import { foeOf, graves, line, unearth } from './roster.js';
import { CARRY, credit, grade } from './rank.js';

export const DT = 0.05;
/** Once the beach is clear, how long the stretcher parties may go on bringing men in. */
const GRACE = 60, LATE = 240;
export const HQ_YAW = Math.PI / 2;
export const place = (s, lx, lz) => { const c = Math.cos(s.yaw), n = Math.sin(s.yaw); return [s.x + lx * c + lz * n, s.z - lx * n + lz * c]; };

/** Buckets for quick "who is near" questions. */
class Buckets {
  constructor(size) { this.s = size; this.m = new Map(); }
  fill(list) { this.m.clear(); for (const o of list) { const k = (Math.floor(o.x / this.s) + 512) * 1024 + Math.floor(o.z / this.s) + 512; const b = this.m.get(k); if (b) b.push(o); else this.m.set(k, [o]); } }
  each(x, z, r, fn) { const s = this.s, i0 = Math.floor((x - r) / s), i1 = Math.floor((x + r) / s), j0 = Math.floor((z - r) / s), j1 = Math.floor((z + r) / s); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const b = this.m.get((i + 512) * 1024 + j + 512); if (b) for (const o of b) fn(o); } }
}

const SHORE = 84; // on most nights the fog comes no nearer than this
const SOLID = new Set(['hq', 'casemate', 'villa', 'rubble', 'flaktower', 'aid', 'workshop', 'hangar']);
/** Merit for holding night n. Up to two more for a command post hardly scratched and for few losses. */
const earn = (n) => (n > 8 ? 3 : 2);
const lay = (w) => w.map(([type, n, a, b, lane]) => ({ type, n, a, b, lane, out: 0 }));
export class Sim {
  constructor({ seed = 1944, who = seed, map = null, save = null, plain = false } = {}) {
    this.plain = plain; /* nobody has any traits: for measuring what is common to all men */ this.who = save?.who ?? who; /* which men this campaign has */ this.born = 0; this.fallen = []; this.hold = false; /* while he is being taught, the minute of preparation waits */ this.seed = seed; this.map = map || buildMap(seed); this.homes = village(this.map, save?.homes); this.R = rng(seed * 7 + (save?.night || 0) * 131 + 1); this.fate = rng(seed * 13 + (save?.night || 0) * 977 + 5); /* decides who is beyond help, apart from everything else that is left to chance */ this.doom = { ...DOOM }; this.nav = new Nav(this.map); this.light = new LightGrid();
    this.t = 0; this.tick = 0; this.phase = 'prep'; this.phaseT = PREP; this.night = 0; this.gold = START.gold; this.merit = START.merit; this.tech = {}; this.fresh = {}; this.loose = 0; this.soldiers = []; this.vehicles = []; this.monsters = []; this.corpses = []; this.structs = []; this.broken = []; this.shells = []; this.events = []; this.flares = []; this.fires = []; this.gas = []; this.clouds = []; this.queue = []; this.waves = []; this.support = {}; this.wing = []; this.wounded = []; this.bodies = []; this.crews = []; this.squads = []; this.smokes = []; this.strikes = []; this.worms = []; this.alive = []; this.id = 1; this.hero = null; this.input = null; this.stats = this._stats(); this.total = { kills: 0, lost: 0, nights: 0, clean: 0, falls: 0 }; /* clean: nights in a row without a man lost; falls: how often the command post fell. A campaign from before these were counted has neither */ this.toll = null; /* what last night cost: men lost, and out of how many */ this.mb = new Buckets(4); this.sb = new Buckets(6); this.posts = []; this.lane = [];
    this.hq = this._put('hq', HQ.x, HQ.z, HQ_YAW, 1); if (save) this._load(save); else this._opening(); this._restruct(); unpile(this); this.beginPrep(); if (save?.night && !save.eve) this.loose = Math.max(0, earn(save.night - 1) + 2 - save.merit); /* kept by an older version, which did not note what was chosen that evening */ if (save?.picks) this._again({ ...save.picks });
  }
  _stats() { return { kills: 0, lost: 0, slain: 0, down: 0, saved: 0, blown: 0, gold: 0, shots: 0, hero: 0, calls: 0, tanks: 0, by: {} }; }
  lvl(k) { return this.tech[k] || 0; }
  /** How thick the smoke is between two places, or at one: 0 clear, 1 nothing to be seen. */
  smoked(x, z, x1 = x, z1 = z) { return this.smokes.length ? veil(this.smokes, x, z, x1, z1) : 0; }
  emit(t, o) { if (this.events.length < 4000) this.events.push({ t, ...o }); }

  // --- the state of the coast when the story starts ---------------------------------------------------------
  _opening() {
    this._village(); const m = this.map; for (const [x, z, yaw] of m.hogs) this._put('hedgehog', x, z, yaw, 1); for (const [x, z, yaw] of m.bagRing) this._put('bags', x, z, yaw, 1);
    for (const [x, z] of [[-45, -62], [-46, 60]]) this._put('casemate', x, z, HQ_YAW + (z < 0 ? 0.25 : -0.2), 1); this._put('nest', -83, -4, HQ_YAW, 1); this._put('foxhole', -26, -14, HQ_YAW, 1); this._put('foxhole', -24, 52, HQ_YAW, 1);
    for (const [u, z] of [[8, -88], [8, -82], [10, 78], [10, 84], [9, -10], [9, 4]]) this._put('wire', coast(z) + u, z, HQ_YAW + this.R.range(-0.1, 0.1), 1); for (const [u, z] of [[20, -84], [21, 84]]) this._put('mines', coast(z) + u, z, 0, 1);
    this._guard(1); this._put('dump', -98, 6, HQ_YAW, 1); this._put('searchlight', -88, 28, HQ_YAW, 1); for (const [x, z] of [[-112, -14], [-108, 24]]) this._put('lamp', x, z, 0, 1);
    this.settling = true; /* those who are here from the first night do what they are told: with them the player learns to give orders */ for (let i = 0; i < 6; i++) this._soldier('rifle', -100 + this.R.range(-8, 8), -10 + i * 6); this._soldier('mg', -88, -2); this.settling = false;
  }
  /** The empty houses near the command post. A saved game from before they could be entered gets them too. */
  _village() { for (const [x, z, yaw] of this.map.villas) this._put('villa', x, z, yaw, 1); }
  /** Two light anti-aircraft towers flank the command post from the first night: free, and before their kind is unlocked. One that was
   * torn down is marked out again for the men to put up before the next night. What stood in the way in an older saved game is paid back. */
  _guard(built) {
    for (const [x, z] of FLAKS) { let s = this.structs.find((q) => q.k === 'flaktower' && !q.dead && Math.hypot(q.x - x, q.z - z) < 1); if (!s) { const [hw, hd] = STRUCTS.flaktower.box, box = { x, z, yaw: HQ_YAW, hw, hd }; for (const q of [...this.structs]) if (q.def.box && !q.dead && overlap(box, { x: q.x, z: q.z, yaw: q.yaw, hw: q.def.box[0], hd: q.def.box[1] }, 0.05)) { q.dead = q.gone = true; this.structs.splice(this.structs.indexOf(q), 1); this.gold += q.def.gold || 0; } s = this._put('flaktower', x, z, HQ_YAW, built); this.pending = true; } s.given = true; }
  }
  _put(k, x, z, yaw, built = 0) {
    const def = STRUCTS[k], s = { id: this.id++, k, def, x, z, y: this.map.height(x, z), yaw, hp: 1, max: 1, built, builders: 0, dead: false, turret: 0, pitch: 0, recoil: 0, crew: [], flash: 0, aim: null, cool: 0, burn: 0 };
    if (settle(this.map, s, this.structs.filter((q) => !q.dead && q.def.box).map((q) => ({ x: q.x, z: q.z, yaw: q.yaw, hw: q.def.box[0], hd: q.def.box[1] })))) this.emit('ground', {}); if (LEVEL[s.k] || roomOf({ ...s, built: 1 }) || k === 'rubble') { this.map.pits.push({ x: s.x, z: s.z, yaw: s.yaw, hw: s.def.box[0] + 1.1, hd: s.def.box[1] + 1.1 }); this.map.version++; } // no grass grows through a floor
    s.max = this._maxHp(k); s.hp = s.max * Math.max(0.12, built); if (k === 'villa') s.plan = villaPlan(x, z); else if (k === 'hq') { s.plan = 'hq'; s.ajar = 0; } if (def.light) { s.sweep = this.R() * TAU; s.beam = yaw; } if (k === 'mines') this._layMines(s); this.structs.push(s); if (def.dig && built >= 1) this._dig(s); return s;
  }
  _dig(s) { if (s.dug) return; s.dug = true; this.map.dig(s.x, s.z, s.yaw, s.def.box[0] - 0.35, s.def.box[1] - 0.45, s.def.dig); this.emit('ground', {}); }
  _maxHp(k) { return STRUCTS[k].hp * (k === 'hq' ? 1 + 0.45 * this.lvl('hq') : 1 + 0.35 * this.lvl('walls')); }
  _layMines(s) { s.mines = []; const R = rng(Math.round(s.x * 31 + s.z * 17) + 9999); for (let i = 0; i < s.def.count; i++) { let x, z, n = 0; do { const a = R.range(0, TAU), r = Math.sqrt(R()) * s.def.spread; x = s.x + Math.cos(a) * r; z = s.z + Math.sin(a) * r; } while (n++ < 30 && s.mines.some((m) => Math.hypot(m.x - x, m.z - z) < 1.3)); /* no two on top of each other */ s.mines.push({ x, z, y: this.map.height(x, z), live: true }); } }
  _soldier(k, x, z, o = {}) { const s = newSoldier(this, k, x, z, o); this.soldiers.push(s); return s; }

  /** Rebuilds paths and the list of places to fight from whenever the works change. */
  /** The wings of a stronger command post, as blocks of the map. */
  _wing(w) { const [x, z] = place(this.hq, (w.x[0] + w.x[1]) / 2, (w.z[0] + w.z[1]) / 2); return { x, z, yaw: this.hq.yaw, hw: (w.x[1] - w.x[0]) / 2, hd: (w.z[1] - w.z[0]) / 2, h: WING_TOP, wing: 1 }; }
  /** Puts them there, or takes them away again. A work of an older saved game that stood in the way is paid back, and whoever stood there steps out to the front. */
  _wings() {
    const on = this.lvl('hq') > 0; if (on === !!this.winged) return; this.winged = on; const M = this.map, L = WINGS.map((w) => this._wing(w)); M.blocks = M.blocks.filter((b) => !b.wing); if (on) {
      M.blocks.push(...L); for (const q of [...this.structs]) if (q !== this.hq && !q.dead && q.def.box && L.some((b) => overlap(b, { x: q.x, z: q.z, yaw: q.yaw, hw: q.def.box[0], hd: q.def.box[1] }, 0))) { q.dead = q.gone = true; this.structs.splice(this.structs.indexOf(q), 1); this.gold += q.given ? 0 : q.paid || q.def.gold || 0; }
    }
    this.nav.settle(); if (!on) return; this.nav._room(this.structs);
    for (const m of [...this.soldiers, ...this.vehicles]) L.forEach((b, i) => { if (m.dead || !inBox(b, m.x, m.z, m.vehicle ? 2.6 : 0.5)) return; let [x, z] = place(this.hq, 9 + (m.id % 6), i ? -14 - (m.id % 3) : 3 + (m.id % 3)); if (m.vehicle) [x, z] = this.nav.roomy(...place(this.hq, 4, 24)); m.x = m.px = x; m.z = m.pz = z; m.path = null; m.y = m.py = M.height(x, z); });
  }
  _restruct() {
    this._wings();
    this._tall(); this.nav.setStructures(this.structs); if (!this.nav.ready) { for (let i = 0; i < 4; i++) this.nav.flow(i); this.nav.ready = true; this._lanes(); } else this.nav.renew(); const old = new Map(this.posts.map((p) => [p.key, p])), out = []; const add = (p) => { const o = old.get(p.key); if (o) { o.ok = 1; p.by = o.by; Object.assign(o, p); out.push(o); } else out.push(p); };
    this.map.posts.forEach((q, i) => add({ key: `m${i}`, x: q.x, z: q.z, y: this.map.height(q.x, q.z), yaw: Math.PI / 2, stance: q.stand ? 'aim' : 'kneel', cover: q.cover, high: q.high, by: 0, s: null, crew: -1, ...(q.role != null ? { role: q.role, pair: q.pair } : {}) }));
    for (const s of this.structs) { if (s.dead || s.built < 1) continue; (s.def.posts || []).forEach((p, i) => { const [x, z] = place(s, p[0], p[1]); add({ key: `s${s.id}-${i}`, x, z, y: s.def.dig ? this.map.height(x, z) : s.y + rise(s, p[0], p[1]) + p[4], h: p[4], yaw: s.yaw + (p[5] || 0), stance: p[2], cover: p[3], high: p[4] > 2 ? 1 : 0, by: 0, s, crew: i < (s.def.crew || 0) ? i : -1 }); }); }
    for (const p of this.cmd?.posts || []) add(p); // where the command post has drawn a line for the moment
    const live = new Set(out); for (const m of this.soldiers) if (m.post && !live.has(m.post)) { m.post = null; m.at = false; m.busy = 0; m.thinkT = 0; } this.posts = out; for (const s of this.structs) if (s.def.crew) { s.crew = out.filter((p) => p.s === s && p.crew >= 0); }
    for (const p of out) p.val ??= this._postValue(p);
  }
  /** Sample points along the ways monsters will probably come. */
  _lanes() { const L = [], d = [0, 0]; for (let z = -140; z <= 140; z += 20) { const lane = [0, 1, 2, 3][((z + 140) / 20) % 4]; let x = coast(z) + 95, q = z; for (let i = 0; i < 150; i++) { this.nav.dir(x, q, d, this.nav.ready ? lane : 0); x += d[0] * 3; q += d[1] * 3; if (i % 5 === 0) L.push([x, q, this.map.height(x, q) + 0.9]); if (Math.hypot(x - HQ.x, q - HQ.z) < 20) break; } } this.lane = L; }
  _postValue(p) { let v = 0; const y = p.y + 1.3; for (const [x, z, h] of this.lane) { const d = Math.hypot(x - p.x, z - p.z); if (d < 6 || d > 80) continue; const w = d < 45 ? 1 : 1 - (d - 45) / 45; if (this.sees(p.x, y, p.z, x, h, z, 5) && this.wallAt(p.x, y, p.z, x, h, z) > 1) v += w; } return v / 34; }
  /** Nothing of the ground between two points. */
  /** Houses, bunkers and tents that no bullet goes through: boxes with a top. */
  _tall() { const M = this.map, L = M.blocks.filter((b) => b.h > 1.4).map((b) => ({ ...b, top: M.height(b.x, b.z) + b.h, hall: b.home })); for (const s of this.structs) if (SOLID.has(s.k) && !s.dead && s.built >= 1) L.push({ x: s.x, z: s.z, yaw: s.yaw, hw: s.def.box[0], hd: s.def.box[1], top: s.y + s.def.h, fine: shaped(s.k), work: roomOf(s) ? s : null, hall: s.k === 'hq' ? s : null }); for (const b of L) { b.c = Math.cos(b.yaw); b.s = Math.sin(b.yaw); b.r = Math.hypot(b.hw, b.hd); } this.tall = L; }
  /** How far along the line from one point to another the first of them stands in the way (0 to 1), or 2. Whoever is in it or on it fires out of it, from a bunker only through its gap. `fine`: leaves out what js/sim/solid.js knows in its true shape. */
  wallAt(x0, y0, z0, x1, y1, z1, fine = false) {
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1; let best = 2; for (const b of this.tall) { if (fine && b.fine) continue;
      if (b.hall && Math.hypot(b.x - x0, b.z - z0) < 12) { const t = lineFrom(b.hall, x0, y0, z0, x1, y1, z1); if (t !== undefined) { if (t < best) best = t; continue; } }
      const ex = b.x - x0, ez = b.z - z0, along = (ex * dx + ez * dz) / L; if (along < -b.r || along > L + b.r || Math.abs(ex * dz - ez * dx) / L > b.r) continue;
      const ax = -ex * b.c + ez * b.s, az = -ex * b.s - ez * b.c, ux = dx * b.c - dz * b.s, uz = dx * b.s + dz * b.c; if (Math.abs(ax) < b.hw + 0.2 && Math.abs(az) < b.hd + 0.2) { const t = b.work ? outOf(b.work, x0, y0, z0, x1, y1, z1) : undefined; if (t < best) best = t; continue; } let a = 0, e = 1;
      for (const [p, u, h] of [[ax, ux, b.hw], [az, uz, b.hd]]) { if (Math.abs(u) < 1e-6) { if (Math.abs(p) > h) { e = -1; break; } continue; } const q = (-h - p) / u, w = (h - p) / u; a = Math.max(a, Math.min(q, w)); e = Math.min(e, Math.max(q, w)); }
      if (e <= a || a >= best) continue; const h0 = y0 + (y1 - y0) * a, h1 = y0 + (y1 - y0) * e; if (Math.min(h0, h1) < b.top) best = h0 < b.top ? a : a + (e - a) * (h0 - b.top) / (h0 - h1);
    } return best;
  }
  sees(x0, y0, z0, x1, y1, z1, n = 7) { for (let i = 1; i < n; i++) { const t = i / n; if (this.map.height(lerp(x0, x1, t), lerp(z0, z1, t)) > lerp(y0, y1, t) + 0.05) return false; } return true; }
  /** Light at a place. Fog throws it back, so even a searchlight shows little inside the bank. */
  lightAt(x, z) { const v = this.light.at(x, z), f = this.fogAt(x, z); return f ? this.light.ambient + (v - this.light.ambient) * (1 - 0.72 * f) : v; }
  /** Where the fog bank ends, going inland: far out at the start; by the first third of the night at the water's edge, or with `ashore` over nearly the whole beach; gone with the sun. */
  _bank() { const w = this.sky(); if (!w.bank) { this.bank = null; return; } const p = this.phase === 'night' ? this.progress() : this.phase === 'prep' ? 0 : 1, ease = (k) => k * k * (3 - 2 * k), away = this.phase === 'dawn' ? 0.5 + 0.5 * clamp(this.dawnT / 18) : this.stand && this.phase === 'night' ? 0.5 + 0.3 * (1 - this.phaseT / this.len) : ease(clamp((p - 0.86) / 0.14)) * 0.5; this.bank = { x: lerp(lerp(w.ashore ? 140 : 112, w.ashore ? -6 + 5 * Math.sin(this.t * 0.06) : SHORE + 5 * Math.sin(this.t * 0.05), ease(clamp((p - 0.03) / 0.27))), 170, away), k: w.bank * (this.stand && this.phase === 'night' ? lerp(1, 0.7, this.phaseT / this.len) : 1 - away * 0.6) }; }
  fogAt(x) { const b = this.bank; return b ? b.k * clamp((x - b.x) / 9 + 0.5) : 0; }
  /** How far off something standing at x, z can still be made out tonight, in metres. */
  seeAt(x, z) { return lerp(this.sky().see, 24, this.fogAt(x, z)); }

  // --- what the player does -------------------------------------------------------------------------------------
  cap() { return ROOM[this.lvl('hq')]; }
  men() { let n = this.queue.length; for (const s of this.soldiers) if (!s.dead) n++; return n; }
  canHire(k) { const u = UNITS[k]; if (u.tech && !this.lvl(u.tech)) return 'locked'; if (k === 'medic') { const n = tents(this).length; if (!n) return 'aid'; if (this.soldiers.filter((m) => m.k === k && !m.dead).length + this.queue.filter((q) => q.k === k).length > n * TEAMS * 2 - 2) return 'crews'; } if (this.gold < u.gold) return 'gold'; const free = this.cap() - this.men(); return !seats(k) || seats(k) <= free ? '' : free > 0 ? 'pair' : 'cap'; }
  hire(k) { const why = this.canHire(k); if (why) return why; const u = UNITS[k]; this.gold -= u.gold; const team = u.n > 1 ? this.id++ : 0; for (let i = 0; i < (u.n || 1); i++) this.queue.push({ k, team, role: i }); this.emit('hire', { k }); return ''; }
  /** Why something cannot stand there, or '' if it can. */
  /** The free plot nearest to a point, for works that only stand on plots. */
  plot(x, z) { let best = null, bd = 1e9; for (const q of this.map.strip.slots) { if (this.structs.some((s) => !s.dead && s.k === 'hangar' && Math.hypot(s.x - q.x, s.z - q.z) < 4)) continue; const d = Math.hypot(q.x - x, q.z - z); if (d < bd) { bd = d; best = q; } } return best; }
  canPlace(k, x, z, yaw = HQ_YAW) {
    const d = STRUCTS[k], A = this.map.strip; if (d.slots) { if (d.tech && !this.lvl(d.tech)) return 'locked'; const q = this.plot(x, z); if (!q) return 'max'; if (Math.hypot(q.x - x, q.z - z) > 1) return 'plot'; return this.gold < d.gold ? 'gold' : ''; } if (x > A.x - 40 && x < A.x + A.hw + 5 && Math.abs(z) < A.len / 2 + 4) return 'strip'; if (d.tech && !this.lvl(d.tech)) return 'locked'; if (!this.map.inside(x, z)) return 'place'; if (this.map.height(x, z) < 0.35) return 'water'; if (this.map.slope(x, z) > (d.box && d.box[0] > 1.5 ? 0.55 : 0.8)) return 'steep'; if (d.max && this.structs.filter((s) => !s.dead && s.k === k).length >= d.max) return 'max'; const [hw, hd] = d.box || [2.6, 2.6];
    const q = { x, z, yaw, hw, hd }; for (const b of this.map.blocks) if (overlap(q, b, 0.2)) return 'place'; if (!this.winged) for (const w of WINGS) if (overlap(q, this._wing(w), 0.2)) return 'place'; /* kept free for a stronger command post */ for (const s of this.structs) if (!s.dead && (s.def.box || k === 'mines') && overlap(q, { x: s.x, z: s.z, yaw: s.yaw, hw: (s.def.box || [2.4, 2.4])[0], hd: (s.def.box || [2.4, 2.4])[1] }, k === s.k && ['bags', 'wire'].includes(k) ? -0.45 : 0.05)) return 'place'; if (this._blocksStairs(k, q)) return 'place';
    if (Math.hypot(x - HQ.x - 11, z - HQ.z - 6) < 4) return 'place'; if (this.gold < d.gold) return 'gold'; return '';
  }
  /** The foot of the stairs or the ladder of a high work stays free. */
  _blocksStairs(k, q) { const own = doorstep({ ...q, k }), box = (s) => ({ x: s.x, z: s.z, yaw: s.yaw, hw: s.def.box[0], hd: s.def.box[1] }); for (const s of this.structs) { if (s.dead || !s.def.box) continue; const o = doorstep(s); if ((o && !STRUCTS[k].pass && overlap(q, o)) || (own && !s.def.pass && overlap(own, box(s)))) return true; } return !!own && this.map.blocks.some((b) => overlap(own, b)); }
  build(k, x, z, yaw = HQ_YAW) { const why = this.canPlace(k, x, z, yaw); if (why) return why; this.gold -= STRUCTS[k].gold; const s = this._put(k, x, z, yaw, 0); if (s.def.box) { const B = (q) => ({ x: q.x, z: q.z, yaw: q.yaw, hw: q.def.box[0], hd: q.def.box[1] }); sweep(this, (r) => overlap(B(s), B(r), 0)); } s.paid = STRUCTS[k].gold; this.emit('plan', { k, x, z }); return ''; }
  cancel(s) { if (s.def.fixed || s.given || s.dead) return; const back = s.built < 1 ? s.paid || 0 : Math.round((s.def.gold || 0) * 0.4 * (s.hp / s.max)); this.gold += back; s.dead = true; s.gone = true; this.structs.splice(this.structs.indexOf(s), 1); this._restruct(); this.emit('cancel', { x: s.x, z: s.z, back }); }
  /** Sends the nearest of these men into a vehicle: as its crew if it needs one, and as passengers of a half-track. */
  board(men, v) { men = heed(this, men); const o = wants(v) ? men.filter((q) => q.k === 'officer' && !q.hero && q.ride !== v).sort((a, b) => Math.hypot(a.x - v.x, a.z - v.z) - Math.hypot(b.x - v.x, b.z - v.z))[0] : null; if (o) { v.empty = false; enter(this, v, o); } const L = men.filter((q) => !q.hero && q.k !== 'mortar' && q.k !== 'medic' && q.k !== 'officer' && q.ride !== v).sort((a, b) => Math.hypot(a.x - v.x, a.z - v.z) - Math.hypot(b.x - v.x, b.z - v.z)), m = L[0]; if (!m || v.dead || v.burn > 0) return !!o; if (v.u.tank) { v.empty = false; const free = CREW - (v.crew || []).length; for (const q of L.slice(0, free)) { leaveCar(this, q); callCrew(this, v, q); } return !!o || free > 0; } return boardTruck(this, v, L); }
  /** Everybody climbs out, and the crew stays out until someone is sent back in. */
  unload(v) { if (v.k === 'halftrack') { const L = v.men || []; if (L.length) for (const m of [...L]) { m.held = false; alight(this, m); } else { v.empty = true; for (const m of [v.driver, v.gunner]) if (m) alight(this, m); } return; } v.empty = true; for (const m of [...(v.crew || [])]) leaveCar(this, m); }
  /** An officer takes his squad along, and stands a few steps behind it. */
  order(men, x, z, hush = false) { men = [...heed(this, men), ...band(men)].filter((m) => m.k !== 'medic' && !(m.up && m.ride && m.ride.driver === m) && !(m.up && m.ride && m.ride.gunner === m)); for (const { squad: S } of men) if (S?.place) { part(S); if (S.told.move === 'rally') S.told.move = null; } const n = men.length, w = Math.ceil(Math.sqrt(n)); if (!n) return; men.forEach((m, i) => { const ox = ((i % w) - (w - 1) / 2) * 1.7, oz = (Math.floor(i / w) - (w - 1) / 2) * 1.7; m.order = { x: x + ox, z: z + oz, cx: x, cz: z }; if (m.k === 'officer' && m.squad?.men.length) { const a = this.nav.walkable(cellOf(x - 9, z)) ? x - 9 : x; m.order = { x: a, z, cx: a, cz: z }; } if (m.ride?.k === 'halftrack') alight(this, m); else leaveCar(this, m); this._release(m); m.path = null; m.thinkT = 0; m.job = null; }); if (hush) return; this.emit('order', { x, z }); for (const m of men) if (speak(this, m, 'order')) break; }
  free(men) { for (const o of heads(men)) trust(o); for (const m of [...men, ...band(men)]) { m.order = null; if (m.vehicle) { m.did = m.home = null; m.empty = false; } else this._release(m); m.thinkT = 0; } }
  _release(m) { if (m.post) { if (m.post.by === m.id) m.post.by = 0; m.post = null; } m.at = false; }
  supportLeft(k) { const d = SUPPORT[k]; if (d.tech && !this.lvl(d.tech)) return -1; return (this.support[k]?.left ?? 0); }
  canSupport(k) { const d = SUPPORT[k], s = this.support[k]; if (d.tech && !this.lvl(d.tech)) return 'locked'; if (k === 'stuka') { this._hangars(); return !this.wing.length ? 'hangar' : this.wing.some((p) => p.state === 'ready') ? '' : 'flying'; } if (!s || s.left <= 0) return 'uses'; if (s.cd > 0) return 'wait'; if (this.gold < d.gold) return 'gold'; return ''; }
  /** Seconds until it can be called once more: 0 is now, null is not again tonight. */
  supportIn(k) { const why = this.canSupport(k), s = this.support[k]; return !why ? 0 : why === 'flying' ? s.wait : why === 'wait' && this.gold >= SUPPORT[k].gold ? s.cd : null; }
  call(k, x, z) {
    const why = this.canSupport(k); if (why) return why; const d = SUPPORT[k], s = this.support[k]; if (k !== 'stuka') { s.left--; s.cd = d.cd * (1 - 0.35 * this.lvl('radio')); } this.stats.calls++; this.gold -= d.gold; this.emit('support', { k, x, z });
    if (k === 'flare') { const f = { x, z, y: this.map.height(x, z) + 42, t: -1.6, last: d.last * (1 + 0.5 * this.lvl('bright')), r: d.r }; this.flares.push(f); this.emit('flareup', { x, z }); }
    if (k === 'barrage') scatter(this, x, z, d.r + d.blast * 0.8, 4.4 + 0.42 * (d.shells + 4 * (this.lvl('barrage') - 1)));
    if (k === 'barrage') for (let i = 0; i < d.shells + 4 * (this.lvl('barrage') - 1); i++) { const a = this.R.range(0, TAU), r = Math.sqrt(this.R()) * d.r; this.shells.push({ k: 'arty', x0: X0, z0: z, y0: 90, x: x + Math.cos(a) * r, z: z + Math.sin(a) * r, t: -1.8 - i * 0.42, T: 1.3, dmg: d.dmg, blast: d.blast, crater: 3, side: 0, h: 60 }); }
    if (k === 'stuka') { const up = this.wing.filter((q) => q.state === 'fly'); let p = null, plan = null; for (const q of this.wing) if (q.state === 'ready') { const c = clearance(this.map, q.slot, x, z, up); if (!plan || c.wait + c.marks.drop < plan.wait + plan.marks.drop) { p = q; plan = c; } } Object.assign(p, { state: 'fly', t: -plan.wait, plan, tx: x, tz: z, did: {} }); this.sent = p; this._ready(); } // the one that can be there first
    if (k === 'para') { const top = this.map.height(x, z) + d.alt; const l = this.lvl('para'), men = stick(l); this.emit('ju52', { x, z, y: top, men }); for (let i = 0; i < men; i++) { const t = d.lead + i * d.gap; this.queue.push({ k: jumper(i, l), drop: [x + this.R.range(-0.5, 0.5), clamp(z + flightOf(t, men) - 6, Z0 + 6, Z1 - 6), top - 1.6], wait: t }); } } // one after another through the door as the plane passes over
    return '';
  }
  canLearn(k) { const t = TECH[k], l = this.lvl(k); if (l >= t.cost.length) return 'max'; if ((t.late <= l && this.night <= LAST) || this.night < t.from) return 'late'; if (t.need && !this.lvl(t.need)) return 'need'; if (this.merit < t.cost[l]) return 'merit'; return ''; }
  /** Chooses once more what had been chosen this evening before the game was put aside. In rounds, since one may need another first. */
  _again(picks) { for (let more = true; more; ) { more = false; for (const k in picks) if (picks[k] > 0 && TECH[k] && !this.learn(k)) { picks[k]--; more = true; } } }
  learn(k) { const why = this.canLearn(k); if (why) return why; const eve = this.phase === 'prep'; this.merit -= TECH[k].cost[this.lvl(k)]; this._level(k, 1); if (eve) { this.fresh[k] = (this.fresh[k] || 0) + 1; for (const m of this.soldiers) m.hp = m.max; } if (eve && k === 'sappers' && this.lvl(k) > 1) for (const s of this.structs) if (s.mines && !s.dead) { s.was = s.mines; this._layMines(s); } /* bought in the evening, it already counts for this night */ this._charges(); if (eve && this.lvl('stuka')) this._ready(); return ''; }
  /** One level up or down, and everything whose strength hangs on it. */
  _level(k, by) { const f = this.structs.map((s) => s.hp / s.max); this.tech[k] = this.lvl(k) + by; if (!this.tech[k]) delete this.tech[k]; if (k === 'hq') { this._wings(); this.pending = true; } this.structs.forEach((s, i) => { s.max = this._maxHp(s.k); s.hp = s.max * f[i]; }); for (const m of this.soldiers) { m.max = this.manHp(m.k, m); m.hp = Math.min(m.hp, m.max); } for (const v of this.vehicles) { const h = v.hp / v.max; v.max = this.carHp(v.k); v.hp = v.max * h; } }
  /** Merit spent this evening can be taken back until night falls, unless something has already been done with it ('used'). What was chosen on earlier nights stays ('old').
   *  `loose`: how much merit may still be taken back from anything at all, in a campaign that does not know what was chosen on which evening. */
  canUndo(k) {
    if (this.phase !== 'prep' || (!this.fresh[k] && !(this.lvl(k) && TECH[k].cost[this.lvl(k) - 1] <= this.loose))) return 'old'; if (k === 'hq' && this.men() > ROOM[this.lvl(k) - 1]) return 'used'; if (this.lvl(k) > 1) return '';
    const by = (q) => (UNITS[q] || STRUCTS[q]).tech === k; if (this.soldiers.some((m) => !m.dead && by(m.k)) || this.vehicles.some((v) => !v.dead && by(v.k)) || this.queue.some((q) => UNITS[q.k]?.tech === k) || this.structs.some((s) => !s.dead && !s.def.fixed && STRUCTS[s.k].tech === k)) return 'used';
    for (const [q, d] of Object.entries(TECH)) if (d.need === k && this.lvl(q)) { const why = (this.fresh[q] || 0) < this.lvl(q) ? 'old' : this.canUndo(q); if (why) return why; } return '';
  }
  /** Takes back the last level of it, and whatever was built upon it this evening. */
  undo(k) {
    const why = this.canUndo(k); if (why) return why; if (this.lvl(k) === 1) for (const [q, d] of Object.entries(TECH)) if (d.need === k) while (this.lvl(q)) this.undo(q);
    this._level(k, -1); const back = TECH[k].cost[this.lvl(k)]; this.merit += back; if (!this.fresh[k]) this.loose -= back; else if (!--this.fresh[k]) delete this.fresh[k]; if (k === 'sappers') for (const s of this.structs) if (s.was) { s.mines = s.was; s.was = null; }
    for (const [q, d] of Object.entries(SUPPORT)) if (d.tech && !this.lvl(d.tech)) delete this.support[q]; this._charges(); if (this.lvl('stuka')) this._ready(); return '';
  }
  /** The last share of it goes while it burns, so there is that much more of it. */
  carHp(k) { return (UNITS[k].hp * (1 + 0.4 * this.lvl('plate'))) / (1 - ABLAZE); }
  manHp(k, m = null) { return UNITS[k].hp * (1 + 0.25 * this.lvl('vigor')) * (m ? own(m).hp : 1); }
  _charges() { for (const [k, d] of Object.entries(SUPPORT)) { const l = this.lvl(k), u = d.uses + (k === 'flare' ? 4 * this.lvl('bright') : k === 'stuka' ? 0 : (l > 1 ? 1 : 0) + (l > 2 ? 1 : 0) + this.lvl('radio')); if (!d.tech || this.lvl(d.tech)) this.support[k] = { left: u, cd: 0 }; } }

  // --- the course of a night --------------------------------------------------------------------------------------
  plan() { return nightPlan(this.night); }
  sky() { return this.stand || SKIES[this.plan().sky]; }
  /** The weather of the last morning: what the night brought passes over, and a thin mist is left on the sea. */
  _clear() { const a = SKIES[this.plan().sky], b = SKIES.haze, k = smooth(0, 80, this.len - this.phaseT), s = (this.stand ||= {}); for (const n in b) s[n] = lerp(a[n], b[n], k); s.thunder = a.thunder && k < 0.15 ? 1 : 0; }
  beginPrep() { this.gloom = gloomOf(this.toll, this.night - 1); this.stand = this.tide = null; this.bombed = false; this.fresh = {}; this.loose = 0; this.broken = []; this.vehicles = this.vehicles.filter((v) => !v.dead && !v.gone); for (const v of this.vehicles) v.burn = 0; for (const m of this.soldiers) { m.fixCall = m.bolt = m.rout = m.dash = null; m.again = m.rage = m.dashT = m.dozeT = 0; m.nap = false; m.froze = false; } this._guard(0); for (const m of this.soldiers) if (m.k === 'medic' && m.ride) leaveCar(this, m); for (const v of this.vehicles) { if (v.run) v.run = null; v.team = null; } this.relief = false; this.smokes = []; this.strikes = []; this.crews = []; for (const m of this.soldiers) { m.crew = null; m.bear = 0; m.nurse = null; m.dodge = null; } this.wounded = []; this.bodies = []; this.phase = 'prep'; this.fogged = false; this._bank(); this.phaseT = PREP; this.stats = this._stats(); this.monsters.length = 0; this.shells.length = 0; this.fires.length = 0; this.gas.length = 0; this.clouds.length = 0; this.flares.length = 0; this._charges(); for (const p of this.wing) Object.assign(p, { state: 'ready', plan: null, t: 0, armT: 0 }); this._hangars(); if (this.lvl('stuka')) this._ready(); this.light.ambient = 0.1 + 0.12 * this.sky().moon; this.fliers = this.plan().w.some((w) => MONSTERS[w[0]].fly); for (const s of this.structs) s.out = 0; for (const m of this.soldiers) { m.thrown = 0; m.daze = 0; if (m.k === 'officer') { m.smoke = m.bang = 1; m.arm.mag = m.arm.d.mag; } m.hp = m.max; m.thinkT = this.R() * 0.5; } this.waves = lay(this.plan().w); }
  startNight() { if (this.phase !== 'prep') return; this.fresh = {}; this.loose = 0; this.gold += Math.round(this.phaseT * 0.6); this.phase = 'night'; this.phaseT = this.plan().len; this.len = this.phaseT; this.emit('nightfall', {}); }
  /** Share of the night gone by, 0 to 1. */
  progress() { return this.phase === 'night' && !this.stand ? 1 - this.phaseT / this.len : this.phase === 'prep' ? 0 : 1; }
  _spawn(dt) {
    const p = 1 - this.phaseT / this.len, next = p + dt / this.len; for (const w of this.waves) { if (p < w.a || w.out >= w.n) continue; const due = Math.min(w.n, Math.ceil(w.n * clamp((next - w.a) / (w.b - w.a)))); while (w.out < due) { if (this.monsters.length > 1400) return; w.out++; this._emerge(w); } }
  }
  /** One more of them comes out of the sea. Those of one kind keep to one stretch of the coast for a while. */
  _emerge(w) { const R = this.R, pick = w.lane === 'a' ? ['n', 'c', 's'][Math.floor((w.out / 14 + w.a * 10) % 3)] : w.lane, z = pick === 'n' ? R.range(-150, -40) : pick === 's' ? R.range(40, 150) : R.range(-45, 45); spawnMonster(this, w.type, coast(z) + R.range(124, 142), z, this.plan().hard, this.plan().grit); if (w.out === 1 && MONSTERS[w.type].boss) this.emit('boss', { k: w.type, z }); }
  /** The last morning is won, but the bombers are not over the beach yet: they come on until the first bomb falls. */
  _tide(dt) { if (!this.tide) this.tide = lay(STAND.over.map(([k, n], i) => [k, n, i * 0.1, 1, 'a'])); for (const w of this.tide) { w.due = (w.due ?? this.R()) + w.n * dt; while (w.due >= 1) { w.due--; if (this.monsters.length < STAND.most) { w.out++; this._emerge(w); } } } }
  step(dt = DT) {
    const over = this.phase === 'won' || this.phase === 'lost'; // the field stays alive behind the last page
    this.t += dt; this.tick++; this._bank(); if (this.bank && this.phase === 'night' && !this.fogged && this.bank.x < 40) { this.fogged = true; nearest(this, 5, 0, 'fogin', 170); } if (!over && !(this.hold && this.phase === 'prep')) this.phaseT -= dt; if (this.phase === 'prep' && this.phaseT <= 0) this.startNight();
    if (this.phase === 'night') { if (this.stand) this._hold(); this._spawn(dt); if (this.phaseT <= 0) this._dawn(); } else if (this.phase === 'dawn') this._morning(dt); else if (this.phase === 'won' && this.relief && !this.bombed) this._tide(dt);
    for (const s of Object.values(this.support)) if (s.cd > 0) s.cd -= dt;
    this._queue(dt); this.alive = this.soldiers.filter((s) => !s.dead); this.mb.fill(this.monsters); this.sb.fill(this.alive); if (this.tick % 5 === 1) this._lights(); if (this.nav.tick()) { this._lanes(); this.valI = 0; } if (this.valI < this.posts.length) for (let i = 0; i < 12 && this.valI < this.posts.length; i++, this.valI++) this.posts[this.valI].val = this._postValue(this.posts[this.valI]);
    this._calls(dt); this._air(dt); this._structs(dt); for (let i = this.strikes.length - 1; i >= 0; i--) if ((this.strikes[i].t -= dt) <= 0) this.strikes.splice(i, 1); stepCrews(this, dt); stepDoors(this, dt); stepHalls(this, dt); if (this.tick % 10 === 3) { stepTeams(this); stepTubes(this); } if (this.tick % 20 === 13) stepMend(this); if (this.tick % 10 === 1) stepSquads(this); if (this.tick % 10 === 8) stepCommand(this); if (this.tick % 10 === 6 && this.vehicles.length) deploy(this); if (this.tick % 10 === 5) stepTrucks(this, (v, x, z) => drive(this, v, x, z)); for (const m of this.alive) if (!m.dead) stepSoldier(this, m, dt); spread(this); for (const v of this.vehicles) { stepVehicle(this, v, dt); carry(v); } keepClear(this, dt); keepOff(this, dt); stepMonsters(this, dt); this._shells(dt); this._hazards(dt);
    this.soldiers = this.soldiers.filter((s) => !s.dead); this.vehicles = this.vehicles.filter((v) => !v.gone); if (this.pending) { this.pending = false; this._restruct(); }
  }
  /** What nobody decides alone: the alarm at the command post, and daybreak. */
  _calls(dt) {
    if (this.phase === 'night' && this.tick % 20 === 7) { let n = 0; this.mb.each(HQ.x, HQ.z, 40, () => { n++; }); if (n >= 3) nearest(this, HQ.x, HQ.z, 'hq', 220); }
    if (this.cheerT > 0 && this.alive.length) { const was = this.cheerT; this.cheerT -= dt; if (Math.floor(was / 0.8) !== Math.floor(this.cheerT / 0.8)) speak(this, this.alive[(this.tick * 7) % this.alive.length], 'dawn'); }
  }
  _queue(dt) { this.qT = (this.qT || 0) - dt; for (let i = 0; i < this.queue.length; i++) { const q = this.queue[i]; if (q.drop) { q.wait -= dt; if (q.wait <= 0) { this.queue.splice(i--, 1); const s = this._soldier(q.k, q.drop[0], q.drop[1]); s.fall = s.drop = Math.max(6, q.drop[2] - s.y); s.yaw = 0; s.order = null; } continue; } if (this.qT > 0) continue; this.queue.splice(i--, 1); this.qT = 0.55; const [x, z] = place(this.hq, 5.6, 10.6); if (UNITS[q.k].vehicle) { const v = newVehicle(this, q.k, HQ.x - 18, HQ.z - 15.5); [v.x, v.z] = parking(this, v, v.x, v.z); this.vehicles.push(v); } else { const s = this._soldier(q.k, x + this.R.range(-0.4, 0.4), z + this.R.range(-0.5, 0.5), { team: q.team, role: q.role }); s.yaw = HQ_YAW; speak(this, s, 'ready'); } } }
  /** Daybreak: nothing more comes out of the sea, but what is already here fights on until the last of it is dead. */
  /** Daybreak. Only after the last night do they come on regardless, and then somebody else comes as well. */
  _dawn() { if (this.night === LAST) { if (this.stand) { this.relief = true; this._win(); } else { this.phaseT = this.len = STAND.len; this.waves = lay(STAND.w); this._clear(); this.emit('stand', {}); herald(this, 'stand'); } return; } this.phase = 'dawn'; this.phaseT = 0; this.dawnT = 0; this.clearT = 0; for (const w of this.waves) w.out = w.n; this.fixSaid = false; this.emit('dawn', { n: this.monsters.length }); }
  /** While they hold on after the last night. All the rules of the night go on, only the light comes. */
  _hold() { const on = this.len - this.phaseT; if (this.tick % 20 === 0) this._clear(); this.light.ambient = lerp(0.1 + 0.12 * SKIES[this.plan().sky].moon, 1, clamp(on / 40)); }
  _morning(dt) { this.dawnT += dt; const a = 0.1 + 0.12 * this.sky().moon; this.light.ambient = lerp(a, 1, clamp(this.dawnT / 14)); if (this.monsters.some((m) => !m.dead)) { this.clearT = 0; return; } if (!this.clearT) { this.emit('clear', {}); this.cheerT = 2.4; for (const c of this.wounded) c.tryT = 0; } this.clearT += dt; if (this.clearT > 4 && !this.rescue()) this._win(); }
  /** Seconds the stretcher parties still have once the beach is clear, or 0 when nobody is left to fetch. */
  /** Seconds the stretcher teams still have. Nobody sets out once they are over, but whoever is out there already brings his man in. */
  rescue() { const left = GRACE - this.clearT; if (!this.crews.length || !tents(this).length) return 0; return left > 0 && this.wounded.some((c) => !c.bed) ? left : this.clearT < LATE && this.crews.some((t) => t.c) ? 0.5 : 0; }
  _win() { if (!this.relief) forfeit(this); if (this.relief) { this.stats.saved += this.wounded.length; this.crews = []; for (const m of this.soldiers) { m.crew = null; m.bear = 0; m.nurse = null; } } else reckon(this); this.phase = 'won'; for (const m of this.soldiers) grade(this, m); /* one more night behind them */ const n = this.night, hp = this.hq.hp / this.hq.max; this.reward = { gold: Math.round(START.grant(n) * (1 + 0.2 * this.lvl('supply'))) + this.structs.filter((s) => s.k === 'workshop' && s.built >= 1 && !s.dead).length * STRUCTS.workshop.income, merit: earn(n) + (hp > 0.75 ? 1 : 0) + (this.stats.lost <= few(n) ? 1 : 0), hp, toll: [this.stats.lost, this.stats.lost + this.soldiers.filter((m) => !m.dead).length + this.wounded.length] }; this.total.nights++; this.total.clean = this.stats.lost ? 0 : (this.total.clean || 0) + 1; this.emit('won', {}); }
  /** Moves on to the next evening. */
  nextNight() { if (this.phase !== 'won') return; this.gold += this.reward.gold; this.merit += this.reward.merit; this.toll = this.reward.toll; this.night++; this.hq.hp = Math.min(this.hq.max, this.hq.hp + this.hq.max * 0.35); for (const s of this.homes) if (!s.dead) s.hp = Math.min(s.max, s.hp + s.max * 0.25); for (const s of this.structs) if (s !== this.hq && !s.dead) { s.hp = Math.min(s.max, s.hp + s.max * 0.25); if (s.mines) { if (this.lvl('sappers') > 1) this._layMines(s); else s.mines = s.mines.filter((m) => m.live); } } this.structs = this.structs.filter((s) => !s.dead && !(s.mines && !s.mines.length)); this.corpses.length = 0; this.reward = null; this._restruct(); this.beginPrep(); }

  _lights() {
    const L = this.light; L.clear(); for (const l of this.map.lamps) if (!l.out) L.pool(l.x, l.z, l.r * 1.25, 0.95 * l.power); L.pool(HQ.x, HQ.z, 26, 0.4);
    for (const s of this.structs) { if (s.dead || s.built < 1 || s.out > 0) continue; const d = s.def; if (d.pool) L.pool(s.x, s.z, d.pool * 1.25, 0.95); if (d.light) L.beam(s.x, s.z, s.beam, d.light.len * (1 + 0.3 * this.lvl('lens')), d.light.wide, d.light.power); }
    for (const f of this.flares) if (f.t > 0) L.pool(f.x, f.z, f.r, 1.0); for (const f of this.fires) L.pool(f.x, f.z, 10, 0.7); flameLight(this, L); veilLight(this, L); for (const v of this.vehicles) if (!v.dead && !v.u.tank) L.beam(v.x, v.z, v.yaw, 34, 0.2, 0.7); /* tanks fight with their headlamps stowed */ if (this.hero && !this.hero.dead) L.beam(this.hero.x, this.hero.z, this.hero.yaw, 26, 0.22, 0.6);
  }
  // --- the airstrip -------------------------------------------------------------------------------------------------
  /** Every finished hangar has one plane. */
  _hangars() { for (const s of this.structs) if (s.k === 'hangar' && !s.dead && s.built >= 1 && !this.wing.some((p) => p.s === s)) { const slot = this.map.strip.slots.find((q) => Math.hypot(q.x - s.x, q.z - s.z) < 4) || s; this.wing.push({ id: this.id++, s, slot, state: 'ready', t: 0, plan: null, armT: 0 }); } }
  rearm() { return STRUCTS.hangar.rearm * (this.lvl('stuka') > 1 ? 0.55 : 1); }
  /** What the button shows: planes standing by, and how long until the next one is. */
  _ready() { const u = this.support.stuka || (this.support.stuka = { left: 0, cd: 0 }); let wait = 1e9; u.left = 0; for (const p of this.wing) { if (p.state === 'ready') u.left++; else wait = Math.min(wait, p.state === 'arm' ? p.armT : p.plan.end - p.t + this.rearm()); } u.cd = u.left || wait > 1e8 ? 0 : clamp(wait / (55 + this.rearm())); u.wait = u.left || wait > 1e8 ? 0 : wait; }
  _air(dt) {
    if (this.tick % 10 === 3) this._hangars(); if (!this.wing.length) { if (this.support.stuka) this.support.stuka.left = this.support.stuka.cd = 0; return; }
    for (let i = this.wing.length - 1; i >= 0; i--) { const p = this.wing[i], gone = p.s.dead; if (p.state !== 'fly' || (gone && p.t < 0)) { if (gone) { const g = standOf(this.map, p.slot); this.wing.splice(i, 1); this.blast(g.x, this.map.height(g.x, g.z) + 1, g.z, 7, 240, { k: 'shell' }); this.fires.push({ x: g.x, z: g.z, t: 30 }); this.emit('wreck', { k: 'plane', x: g.x, y: this.map.height(g.x, g.z), z: g.z, yaw: 0 }); continue; } if (p.state === 'arm' && (p.armT -= dt) <= 0) { p.state = 'ready'; this.emit('armed', { x: p.slot.x, z: p.slot.z }); } continue; }
      const F = p.plan, M = F.marks, was = p.t; p.t += dt; const hit = (t) => was < t && p.t >= t;
      if (was <= 0 && p.t > 0) { this.emit('scramble', { x: p.slot.x, z: p.slot.z, id: p.id }); nearest(this, this.map.strip.x, p.slot.z, 'scramble', 400); }
      if (hit(M.drop - 5.2)) this.emit('stuka', { x: p.tx, z: p.tz }); if (hit(M.drop - 3.4)) scatter(this, p.tx, p.tz, SUPPORT.stuka.blast + 4, 5); if (hit(M.drop - 1.2)) nearest(this, p.tx, p.tz, 'bombrun', 60);
      if (hit(M.drop)) { const o = poseAt(F, M.drop), d = SUPPORT.stuka; let bx = p.tx, bz = p.tz, bn = -1; for (let q = 0; q < 26; q++) { const a = q ? this.R.range(0, TAU) : 0, r = q ? Math.sqrt(this.R()) * d.seek : 0, x = p.tx + Math.cos(a) * r, z = p.tz + Math.sin(a) * r; let n = 0; this.mb.each(x, z, 8, (m) => { if (!m.dead && !m.under && Math.hypot(m.x - x, m.z - z) < 8) n += 1 + m.def.hp / 800; }); n -= r * 0.02; if (n > bn && !this.soldiers.some((s) => !s.dead && Math.hypot(s.x - x, s.z - z) < d.blast + 2 && Math.hypot(s.x - x, s.z - z) < Math.hypot(s.x - p.tx, s.z - p.tz))) { bn = n; bx = x; bz = z; } } // the pilot aims for the thickest of it
        this.shells.push({ k: 'bomb', x0: o.x, z0: o.z, y0: o.y - 1, x: bx, z: bz, t: 0, T: 0.85, dmg: d.dmg * (this.lvl('stuka') > 2 ? 1.4 : 1), blast: d.blast * (this.lvl('stuka') > 2 ? 1.25 : 1), crater: 5, side: 0, h: 0 }); p.did.drop = 1; }
      if (hit(M.touch)) this.emit('touch', { x: this.map.strip.x, z: poseAt(F, M.touch).z }); if (gone && p.t > M.drop + 7) { this.wing.splice(i, 1); continue; } if (p.t >= F.end) { p.state = 'arm'; p.armT = this.rearm(); p.plan = null; }
    }
    this._ready();
  }
  /** Searchlights hunt by themselves: the thickest crowd in reach, else they sweep. */
  _structs(dt) {
    for (const s of this.structs) {
      if (s.team) { s.builders = s.team.size; if (this.tick % 20 === 0) s.team.clear(); } if (s.dead) continue; if (s.flash > 0) s.flash -= dt * 5; if (s.recoil > 0) s.recoil = Math.max(0, s.recoil - dt * 1.4); if (s.burn > 0) s.burn -= dt; if (s.out > 0) s.out -= dt; const d = s.def; if (s.built < 1) continue; if (d.gun === 'nebel') stepRockets(this, s, dt);
      if (d.light) { s.scan = (s.scan || 0) - dt; if (s.scan <= 0) { s.scan = 0.7; let best = null, bv = 0; const len = d.light.len * (1 + 0.3 * this.lvl('lens')) * 0.92; if (!s.fix) for (let i = 0; i < 40 && this.monsters.length; i++) { const m = this.monsters[Math.floor(this.R() * this.monsters.length)], r = Math.hypot(m.x - s.x, m.z - s.z); if (r > len || r < 8 || m.under) continue; const a = Math.atan2(m.x - s.x, m.z - s.z); let v = 60 / (r + 25) + (m.def.hide ? 0.7 : 0) + (m.def.boss ? 1.5 : 0) - Math.abs(angDiff(s.beam, a)) * 0.35; for (const o of this.structs) if (o !== s && o.def.light && !o.dead && Math.abs(angDiff(o.beam, Math.atan2(m.x - o.x, m.z - o.z))) < 0.09) v -= 0.6; if (v > bv) { bv = v; best = m; } } s.aim = best; } if (s.aim && (s.aim.dead || s.aim.under)) s.aim = null; const want = s.fix != null ? s.fix : s.aim ? Math.atan2(s.aim.x - s.x, s.aim.z - s.z) : s.yaw + Math.sin(this.t * 0.16 + s.sweep) * 0.75; s.beam = turnTo(s.beam, want, dt * (s.aim ? 0.55 : 0.3)); s.turret = angDiff(s.yaw, s.beam); }
      if (s.mines) for (const q of s.mines) { if (!q.live) continue; let hit = false; this.mb.each(q.x, q.z, 1.2, (m) => { if (!hit && !m.under && !(m.air > 1) && Math.hypot(m.x - q.x, m.z - q.z) < 0.55 + m.r * 0.6) hit = true; }); if (hit) { q.live = false; this.blast(q.x, q.y, q.z, d.blast, d.dmg * (1 + 0.35 * this.lvl('sappers')), { crater: 1.5, k: 'mine' }); } }
      if (d.dps && this.tick % 4 === 0) this.mb.each(s.x, s.z, 3.2, (m) => { if (m.under || m.air > 1 || m.def.crush) return; if (inBox({ x: s.x, z: s.z, yaw: s.yaw, hw: d.box[0], hd: d.box[1] }, m.x, m.z, 0.2)) { this.hurt(m, d.dps * (1 + 1.2 * this.lvl('barbs')) * dt * 4, { quiet: 1 }); s.hp -= 0.35; if (s.hp <= 0) this.wreck(s); } });
    }
    for (const l of this.map.lamps) if (l.hp != null && l.hp <= 0) l.out = true;
  }

  // --- harm ---------------------------------------------------------------------------------------------------------
  hurt(m, dmg, { quiet = 0, x = null, z = null, by = null, small = 0, from = null, w = null } = {}) {
    if (m.dead || m.under) return; if (m.stuck > 0) dmg *= ROLL.bare; if (m.gas > 0 && w !== 'gas') dmg *= GAS.weak; if (m.def.shell) dmg *= glance(this, m, { x, z, small, from, w }); if (small && m.def.armour) dmg *= 1 - m.def.armour * small; m.hp -= dmg; if (!quiet) m.flash = 1; if (x != null) { m.kx = (m.x - x); m.kz = (m.z - z); if (!quiet) { m.hits = (m.hits || 0) + 1; m.pain = Math.min(1, (m.pain || 0) * 0.6 + 0.5 + (2 * dmg) / m.max); } } /* pain is only shown: it neither slows it nor stops a blow */ if (m.hp <= 0) this.kill(m, by);
  }
  kill(m, by = null) {
    if (m.dead) return; m.dead = true; m.anim = 'die'; m.animT = 0; if (m.arms) slump(this, m); else if (m.def.limb) sever(this, m); else if (m.def.maw) spill(this, m); const g = Math.round(m.def.gold * (by?.hero ? 1.5 : 1)); this.gold += g; this.stats.gold += g; this.stats.kills++; this.total.kills++; this.stats.by[m.k] = (this.stats.by[m.k] || 0) + 1; if (by) { by.kills = (by.kills || 0) + 1; credit(this, by, m); } if (by?.hero) this.stats.hero++; this.emit('die', { m, x: m.x, y: m.y, z: m.z, k: m.k }); if (by?.hero) this.emit('herohit', { dead: true });
    if (m.def.burst) { this.blast(m.x, m.y + 0.6, m.z, m.def.blast, m.def.burst, { k: 'gas', hurtsAll: 1, by: m }); this.gas.push({ x: m.x, z: m.z, r: 5, t: 6 }); m.gone = true; } else { this.corpses.push(m); if (this.corpses.length > 420) this.corpses.shift(); } if (m.def.roll) spines(this, m, by);
  }
  hitMan(s, dmg, { x = null, z = null, blast = 0, open = 0, by = null } = {}) { if (s.dead || s.fall > 0 || s.inside) return; const cov = open ? 0 : s.at && s.post ? s.post.cover : s.room ? 0.92 : s.up ? 0.5 : 0; dmg *= 1 - cov * (blast ? 0.75 : 0.35); s.hp -= dmg; s.flash = 1; scare(this, s, dmg / 90); if (s.hp <= 0) { if (s.room && HALL[s.room.k]) putOut(this, s); /* they find him at the door */ tumble(this, s); s.dead = true; s.foe = foeOf(by); const from = x == null ? s.yaw : Math.atan2(x - s.x, z - s.z), hero = s === this.hero; fall(this, s, from); if (packs(s.k) && s.arm.mag > 15 && this.R() < 0.4) (s.arm.d.gas ? leak : burst)(this, s); this.emit('mandown', { s, x: s.x, y: s.y, z: s.z, from, hero, slain: s.slain }); nearest(this, s.x, s.z, s.slain ? 'slain' : 'down', 22, s); shake(this, s, 11, 0.3); mourn(this, s); } else if (!bolts(this, s) && (dmg > 6 || s.hp < s.max * 0.5)) speak(this, s, 'hurt', 0.6); }
  hitStruct(s, dmg) { if (s.dead || (s.k === 'hq' && this.phase === 'won')) return; s.hp -= dmg; s.flash = 1; if (s.hp <= 0) this.wreck(s); }
  wreck(s) {
    if (s.dead) return; if (s.home) return collapse(this, s); if (s.k === 'hq') { this._lose(); return; } s.dead = true; s.hp = 0; const tip = s.def.perch ? this._tip(s) : null; this.emit('wreck', { k: s.k, x: s.x, y: s.y, z: s.z, yaw: s.yaw, tip }); for (const m of [...this.soldiers]) if (m.post?.s === s || m.room === s || m.stair?.s === s || m.deck === s) { const high = (m.stair?.s === s || m.deck === s) && m.y - this.map.height(m.x, m.z) > 0.8; this._release(m); m.stair = null; if (high) { m.room = m.deck = null; m.goal = null; m.path = null; if (s.def.perch) this._thrown(m, s, tip); else m.plunge = 0; continue; } if (s.def.perch) continue; m.at = false; m.room = m.deck = null; m.y = this.map.height(m.x, m.z); if (s.k === 'casemate' || s.k === 'villa') this.hitMan(m, s.k === 'villa' ? 75 : 55, { blast: 1 }); } const i = this.structs.indexOf(s); if (i >= 0) this.structs.splice(i, 1); leave(this, s, tip); if (s.k === 'villa') this._put('rubble', s.x, s.z, s.yaw, 1); this.pending = true;
  }
  /** Which way a tower goes over when its legs give: away from those who tore at them, and rather not onto other works. */
  _tip(s) { let px = 0, pz = 0; this.mb.each(s.x, s.z, 11, (m) => { if (!m.dead) { px += s.x - m.x; pz += s.z - m.z; } }); const l = Math.hypot(px, pz) || 1; let best = 0, bs = -1e9; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, x = Math.sin(a), z = Math.cos(a); let v = (px * x + pz * z) / l + this.R() * 0.3; for (const o of this.structs) if (o !== s && o.def.box && !o.dead) for (const d of [4, 7, 10]) if (Math.hypot(s.x + x * d - o.x, s.z + z * d - o.z) < Math.max(...o.def.box) + 1.5) v -= 0.5; if (v > bs) { bs = v; best = a; } } return best; }
  /** He was up there when it fell. Where he comes down depends on how high he stood; the picture takes him there (m.fling). */
  _thrown(m, s, tip) {
    const x0 = m.x, y0 = m.y, z0 = m.z, h = y0 - this.map.height(x0, z0), R = this.R, sx = Math.sin(tip), sz = Math.cos(tip); let x = x0, z = z0; for (let i = 0; i < 8; i++) { const d = 1.6 + h * R.range(0.55, 0.85), w = (R() < 0.5 ? -1 : 1) * R.range(1.2, 2.8); x = s.x + sx * d + sz * w; z = s.z + sz * d - sx * w; if (this.map.inside(x, z) && !this.map.blocks.some((b) => inBox(b, x, z, 0.6)) && !this.structs.some((o) => o !== s && !o.dead && o.def.box && inBox({ x: o.x, z: o.z, yaw: o.yaw, hw: o.def.box[0], hd: o.def.box[1] }, x, z, 0.6))) break; }
    m.x = x; m.z = z; m.y = this.map.height(x, z); this.hitMan(m, 9999, { x: x + sx, z: z + sz, open: 1 }); m.fling = { x: x0, y: y0, z: z0, t: this.t };
  }
  _lose() { this.phase = 'lost'; const n = this.wounded.length; this.stats.lost += n; this.total.lost += n; this.hq.dead = true; this.hq.hp = 0; this.pending = true; this.emit('fall', { x: HQ.x, z: HQ.z }); for (const m of this.soldiers) if (!m.dead && m.at && m.post?.s === this.hq) this.hitMan(m, 9999, { blast: 1 }); }
  /** An explosion hurts everybody: it does not ask whose it was. Only our works are left standing by our own. */
  blast(x, y, z, r, dmg, { crater = 0, k = 'shell', hurtsAll = 0, by = null, foe = 0, from = null, flat = null } = {}) {
    if (k === 'bomb' && !from && this.relief) this.bombed = true; // the Allies', not one of our own planes', which has a place it came from
    const caught = (m, far) => { if (m.under) return; const d = Math.max(0, far - m.r); if (d < r && !(m.air > r) && !m.dead) { const harm = dmg * (k === 'gas' ? 0.35 : 1) * (1 - 0.7 * (d / r)); this.hurt(m, harm, { x, z, by, from: flat && from, w: flat }); if (m.dead) m.blown = { x, z, r, near: 1 - d / r, over: harm / m.max }; } }; // the picture throws him
    if (k === 'gas' || !foe) { this.mb.each(x, z, r + 3, (m) => { if (!m.land) caught(m, Math.hypot(m.x - x, m.z - z)); }); for (const m of this.worms) caught(m, off(m, x, z)); }
    const ours = !foe && !hurtsAll, memo = new Map(); for (const s of this.soldiers) { const d = Math.hypot(s.x - x, s.z - z); if (d >= r || s.dead) continue; const w = shelterOf(s); if (ours && w?.def.duck && d > 1.8 && this.R() < w.def.duck) continue; const left = w ? thrownAt(this, w, k, from, memo, s) : 1; if (left) { this.hitMan(s, dmg * left * (1 - 0.75 * (d / r)) * 0.6, { x, z, blast: 1, open: w && roofed(w, s) && k === 'spit', by: ours ? 'own' : by }); if (ours && s !== by) { this.stats.friendly = (this.stats.friendly || 0) + 1; nearest(this, x, z, 'friendly', 16, s); } } }
    if (foe || hurtsAll) for (const s of [...this.structs]) { if (!s.def.box) continue; const d = Math.max(0, Math.hypot(s.x - x, s.z - z) - Math.max(...s.def.box)); if (d < r) this.hitStruct(s, dmg * 1.4 * (1 - 0.6 * (d / r))); } for (const v of this.vehicles) { const d = Math.hypot(v.x - x, v.z - z); if (!v.dead && d < r + (ours ? 1 : 2) && v !== by) this.hitVehicle(v, ours ? dmg * PLATE * (1 - 0.6 * Math.min(1, d / r)) : dmg); }
    const surf = this.map.surface(x, z), box = crater && surf !== 'stone' && surf !== 'water' && y - this.map.height(x, z) < 1.2 && !this.structs.some((s) => s.def.box && Math.hypot(s.x - x, s.z - z) < Math.max(...s.def.box) + crater) ? this.map.crater(x, z, crater, crater * 0.32) : null; this.emit('blast', { x, y, z, r, k, surf, crater: box ? crater : 0, box });
  }
  hitVehicle(v, dmg) { if (v.dead || v.burn > 0) return; v.hp -= dmg; v.flash = 1; if (v.hp < v.max * ABLAZE) ignite(this, v); }
  _shells(dt) {
    for (let i = this.shells.length - 1; i >= 0; i--) { const s = this.shells[i], was = s.t; s.t += dt; if (was < 0 && s.t >= 0) this.emit('incoming', { k: s.k, x: s.x, z: s.z, T: s.T }); if (s.t < s.T) continue; this.shells.splice(i, 1); if (s.k === 'smoke') { this.smokes.push({ x: s.x, z: s.z, r: 0, age: 0 }); this.emit('smoke', { x: s.x, y: this.map.height(s.x, s.z), z: s.z }); continue; } if (s.k === 'stun') { stunAt(this, s.x, s.z); this.emit('stun', { x: s.x, y: Math.max(0, this.map.height(s.x, s.z)), z: s.z }); continue; } let y = s.y1 ?? this.map.height(s.x, s.z); if (y < 0 && this.map.height(s.x, s.z) < 0) y = 0; this.blast(s.x, y, s.z, s.blast, s.dmg, { crater: s.crater, k: s.k, by: s.by, foe: s.side, from: [s.x0, s.z0], flat: s.k === 'ap' ? s.w || 'ap' : null }); if (s.stun) this.stun(s.x, s.z, s.blast * 1.6, 1.2); }
  }
  /** Machine-gun fire and near misses slow the pack down. */
  stun(x, z, r, t) { this.mb.each(x, z, r, (m) => { if (!m.def.boss && !m.def.crush && Math.hypot(m.x - x, m.z - z) < r) m.stun = Math.max(m.stun, t); }); }
  _hazards(dt) {
    for (let i = this.flares.length - 1; i >= 0; i--) { const f = this.flares[i]; f.t += dt; if (f.t > 0) f.y -= dt * 1.05; if (f.t > f.last) this.flares.splice(i, 1); } for (let i = this.fires.length - 1; i >= 0; i--) if ((this.fires[i].t -= dt) <= 0) this.fires.splice(i, 1); if (this.tick % 5 === 0) singe(this);
    for (let i = this.gas.length - 1; i >= 0; i--) { const g = this.gas[i]; g.t -= dt; if (this.tick % 10 === 0) this.sb.each(g.x, g.z, g.r, (s) => { if (Math.hypot(s.x - g.x, s.z - g.z) < g.r) { const w = shelterOf(s); if (!w?.def.perch) this.hitMan(s, w && roofed(w, s) ? 0.8 : 4, {}); } }); if (g.t <= 0) this.gas.splice(i, 1); } stepGas(this, dt);
  }

  // --- keeping a campaign ---------------------------------------------------------------------------------------------
  /** What was chosen this evening is left out, and its merit is kept instead: whoever plays the night again chooses again. */
  save() { let merit = this.merit; const tech = { ...this.tech }; for (const [k, n] of Object.entries(this.fresh)) for (let i = 0; i < n; i++) { merit += TECH[k].cost[--tech[k]]; if (!tech[k]) delete tech[k]; } return { v: 2, guard: 1, eve: 1, homes: this.homes.map((s) => (s.dead ? 0 : +(s.hp / s.max).toFixed(2))), seed: this.seed, night: this.night, gold: this.gold, merit, tech, total: { ...this.total }, toll: this.toll, hq: this.hq.hp / this.hq.max, structs: this.structs.filter((s) => s !== this.hq && !s.dead).map((s) => [s.k, +s.x.toFixed(2), +s.z.toFixed(2), +s.yaw.toFixed(3), +s.built.toFixed(2), +(s.hp / s.max).toFixed(2)]), men: this.soldiers.map(line), who: this.who, born: this.born, fallen: graves(this.fallen), cars: this.vehicles.filter((v) => !v.dead).map((v) => [v.k, +v.x.toFixed(1), +v.z.toFixed(1)]) }; }
  _load(s) {
    if (!(s.v >= 2)) { this._village(); const back = (l) => l.map((q) => (q[1] < REAR ? [q[0], +(q[1] - DEEP).toFixed(2), ...q.slice(2)] : q)); s = { ...s, structs: back(s.structs), men: back(s.men), cars: back(s.cars || []) }; } // from before the map was made deeper
    Object.assign(this, { night: s.night, gold: s.gold, merit: s.merit, tech: { ...s.tech }, total: { ...s.total }, toll: s.toll || null }); this.hq.max = this._maxHp('hq'); this.hq.hp = this.hq.max * s.hq; for (const [k, x, z, yaw, b, hp] of s.structs) { const q = this._put(k, x, z, yaw, b); q.hp = q.max * hp; if (b < 1) q.paid = STRUCTS[k].gold; } for (const [k, x, z, team, role, name, kills, since = -1 - s.night, xp = kills || 0, traits = null, saved = k === 'medic' ? Math.floor(Math.max(0, xp - (kills || 0)) / CARRY) : 0] of s.men) { const m = this._soldier(k, x, z, { team, role }); m.name = name; m.kills = kills; m.since = since; m.xp = xp; m.saved = saved; endow(this, m, unpack(traits)); grade(this, m, true); if (team >= this.id) this.id = team + 1; } for (const [k, x, z] of s.cars || []) this.vehicles.push(newVehicle(this, k, x, z)); if (!s.guard) this._guard(1); this.born = s.born || 0; this.fallen = unearth(s.fallen); }
}

/** Two turned rectangles touching, checked by the axes of both. */
export function overlap(a, b, gap = 0) {
  const ax = [[Math.cos(a.yaw), -Math.sin(a.yaw)], [Math.sin(a.yaw), Math.cos(a.yaw)]], bx = [[Math.cos(b.yaw), -Math.sin(b.yaw)], [Math.sin(b.yaw), Math.cos(b.yaw)]], d = [b.x - a.x, b.z - a.z], dot = (p, q) => Math.abs(p[0] * q[0] + p[1] * q[1]);
  for (const n of [...ax, ...bx]) { const ra = a.hw * dot(ax[0], n) + a.hd * dot(ax[1], n), rb = b.hw * dot(bx[0], n) + b.hd * dot(bx[1], n); if (dot(d, n) > ra + rb + gap) return false; } return true;
}
void WEAPONS;
