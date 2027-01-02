// Things that must make sense on the ground: who can fire over what, what a shell does to the sand and to a body, and where the tanks go in the morning.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Sim, DT } from '../js/sim/sim.js';
import { buildMap } from '../js/sim/map.js';
import { MONSTERS } from '../js/sim/data.js';
import { spawnMonster } from '../js/sim/monsters.js';
import { fit } from '../js/sim/lay.js';
import { PARTS } from '../js/view/parts.js';

const quiet = (seed = 3) => { const sim = new Sim({ seed, plain: true }); sim.waves = []; sim.phase = 'night'; sim.phaseT = sim.len = 1e4; sim.soldiers.length = 0; sim.lightAt = () => 1; return sim; };
const run = (sim, s, each) => { for (let i = 0; i < s / DT; i++) { sim.step(DT); if (each?.(sim)) return i * DT; sim.events.length = 0; } return s; };
const beast = (sim, k, x, z) => { const m = spawnMonster(sim, k, x, z); m.rise = -1; m.out = true; return m; };
const still = (m) => { m.hp = m.max = 1e7; m.def = { ...m.def, speed: 0 }; return m; };
const man = (sim, k, p) => { const m = sim._soldier(k, p.x, p.z); m.post = p; p.by = m.id; m.at = true; m.order = { x: p.x, z: p.z, cx: p.x, cz: p.z }; return m; };

test('behind the sea wall, sandbags and trenches they stand up to fire', () => {
  const sim = quiet(), P = sim.posts.filter((p) => !p.s && p.stance === 'aim').slice(8, 11); assert.equal(P.length, 3); for (const [k, z] of [['bags', -30], ['trench', 0], ['foxhole', 30]]) { const s = sim._put(k, -45, z, Math.PI / 2, 1); sim._restruct(); P.push(sim.posts.find((p) => p.s === s)); }
  const men = P.map((p, i) => man(sim, i === 1 ? 'mg' : 'rifle', p)); for (const p of P) still(beast(sim, 'brute', p.x + 24, p.z)); const fired = new Set(); run(sim, 9, () => { for (const e of sim.events) if (e.t === 'shot') { const m = men.reduce((a, b) => (Math.hypot(a.x - e.x, a.z - e.z) < Math.hypot(b.x - e.x, b.z - e.z) ? a : b)); fired.add(m); assert.ok(e.y - m.y > 1.35 + 0.95 * Math.sin(m.pitch), `${m.k} at ${m.post.key} fires ${(e.y - m.y).toFixed(2)} m up`); } });
  assert.equal(fired.size, men.length, 'each of them fires');
});

test('nobody fires through a house', () => {
  const sim = quiet(), hq = sim.hq, m = sim._soldier('rifle', hq.x + 16, hq.z); m.order = { x: m.x, z: m.z, cx: m.x, cz: m.z }; const q = still(beast(sim, 'drowned', hq.x - 14, hq.z)); let shots = 0; run(sim, 5, () => { m.x = hq.x + 16; m.z = hq.z; shots += sim.events.filter((e) => e.t === 'shot').length; }); assert.equal(shots, 0); assert.ok(sim.wallAt(m.x, m.y + 1.4, m.z, q.x, q.y + 1.2, q.z) < 1);
  q.x = hq.x + 40; q.z = hq.z; run(sim, 5, () => { q.x = hq.x + 40; m.x = hq.x + 16; m.z = hq.z; shots += sim.events.filter((e) => e.t === 'shot').length; }); assert.ok(shots > 0, 'in the open he does');
});

test('shells on the same sand make it rough, not a mountain range', () => {
  const m = buildMap(5), h = (x, z) => m.height(x, z), was = []; for (let z = -8; z <= 8; z++) for (let x = 6; x <= 22; x++) was.push(h(x, z)); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 400; i++) m.crater(8 + r() * 12, -6 + r() * 12, 1.2 + r() * 3, 0.32 * (1.2 + r() * 3));
  let i = 0, steep = 0; for (let z = -8; z <= 8; z++) for (let x = 6; x <= 22; x++) { const d = h(x, z) - was[i++]; assert.ok(d > -2 && d < 1.1, `${d.toFixed(2)} m at ${x}, ${z}`); steep = Math.max(steep, Math.abs(h(x + 1, z) - h(x, z)), Math.abs(h(x, z + 1) - h(x, z))); } assert.ok(steep < 0.85, `steepest step ${steep.toFixed(2)}`);
});

test('a gun stands on a bed that hardly leans', () => {
  const m = buildMap(5); for (const x of [-60, -80, -52]) for (const z of [-60, -20, 25, 60]) { const [, lay] = fit(m, 'pak40', x, z, Math.PI / 2, [1.9, 2.2]); assert.ok(!lay || Math.max(Math.abs(lay[0]), Math.abs(lay[1])) <= 0.161); }
});

test('when the beach is clear the tanks go back to their places and keep apart', () => {
  const sim = new Sim({ seed: 2 }); for (const k of ['halftrack', 'panzer']) sim.tech[k] = 1; sim.tech.hq = 3; sim.night = 6; sim.gold = 1e6; for (let i = 0; i < 40; i++) sim.hire('rifle'); for (let i = 0; i < 6; i++) sim.hire('panzer'); sim.waves = []; run(sim, 75, () => { sim.phaseT = Math.max(sim.phaseT, 100); });
  const cars = sim.vehicles.filter((v) => !v.dead); assert.equal(cars.length, 6); sim.phase = 'night'; sim.waves = []; sim.phaseT = 1; for (let i = 0; i < 12; i++) { const m = beast(sim, 'drowned', 8, -44 + i * 8); m.hp = 60; m.def = { ...m.def, speed: 0.3 }; } let far = -999; run(sim, 40, () => { for (const v of cars) far = Math.max(far, v.x); return !sim.monsters.length; });
  run(sim, 70, () => sim.phase === 'won' && cars.every((v) => !v.path && v.speed < 0.1)); for (const v of cars) assert.ok(Math.hypot(v.x - v.home[0], v.z - v.home[1]) < 12, `a tank is at ${v.x.toFixed(0)}, ${v.z.toFixed(0)}`); for (const a of cars) for (const b of cars) if (a.id < b.id) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 8, 'two tanks stand close together');
});

test('whoever an explosion kills is marked with where it was and how near', () => {
  const sim = quiet(); beast(sim, 'drowned', 10, 0); beast(sim, 'drowned', 14, 0); const far = still(beast(sim, 'brute', 11, 2)); run(sim, DT); const [a, b] = sim.monsters; sim.blast(10, a.y, 0, 6.6, 1e4); assert.ok(a.dead && b.dead); assert.ok(a.blown.near > b.blown.near && b.blown.near > 0); assert.ok(a.blown.over > 1); assert.equal(far.blown, undefined, 'who lives is not thrown'); const c = beast(sim, 'drowned', 20, 0); sim.hurt(c, 1e4, { x: 0, z: 0 }); assert.ok(c.dead && !c.blown, 'a bullet throws nobody');
});

test('every small creature knows where it comes apart', () => {
  for (const k of ['drowned', 'runner', 'stalker', 'ripper', 'hound', 'mantis']) for (const look of MONSTERS[k].look) {
    const f = new URL(`../assets/models/${look}.bin`, import.meta.url), b = readFileSync(f), meta = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString()), P = PARTS[look]; assert.ok(P, look); assert.equal(P.of.length, meta.bones, `${look}: one letter for every bone`); assert.equal(P.up.length, P.joints.length); for (const [bone] of P.joints) assert.ok(bone < meta.bones); for (const c of P.of) assert.ok(parseInt(c, 36) < P.up.length); for (let i = 1; i < P.up.length; i++) { assert.ok(P.of.includes(i.toString(36)), `${look} piece ${i}`); assert.ok(P.up[P.up[i]] === 0, 'at most two joints from the hips'); }
  }
});

test('a thrown body lands where it was meant to, and pieces lie on the ground', async () => {
  const three = new URL('../vendor/three/three.module.js', import.meta.url).href, src = readFileSync(new URL('../js/view/blown.js', import.meta.url), 'utf8').replace("from 'three'", `from '${three}'`), B = await import(`data:text/javascript,${encodeURIComponent(src)}`), T = await import(three);
  const map = buildMap(5), at = { spin: new T.Vector3() }; for (let i = 0; i < 40; i++) { const m = { x: 10, z: i - 20, y: map.height(10, i - 20), r: 0.42, air: 0 }; B.toss(m, { x: 9, z: i - 20.5, r: 6.6, near: i / 40 }, map); const f = m.fling; let n = 0, top = -9; while (B.along(f, map, 0.02, at) < 1 && n++ < 400) { top = Math.max(top, at.y); assert.ok(at.y > map.height(at.x, at.z) - 1.3); } assert.ok(Math.hypot(at.x - f.x1, at.z - f.z1) < 0.2); assert.ok(top - m.y < 6, 'not into the clouds'); assert.ok(Math.hypot(f.x1 - 9, f.z1 - i + 20.5) > Math.hypot(1, 0.5), 'away from it'); }
  const rim = [[0.4, 0, 0], [-0.4, 0, 0], [0, 0.06, 0], [0, -0.06, 0], [0, 0, 0.1], [0, 0, -0.1]].map((p) => new T.Vector3(...p)); for (let i = 0; i < 20; i++) { const o = { p: { rim, flat: new T.Vector3(0, 1, 0) }, x: 12, y: map.height(12, i) + 1.2, z: i, vx: 3, vy: 4, vz: 1, q: new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), i), w: new T.Vector3(3, 2, i % 5), hits: 0, rest: 0 }; let n = 0; while (o.rest < 2 && n++ < 500) B.fly(o, 1, map, 0.02); assert.equal(o.rest, 2, 'it comes to rest'); const low = Math.min(...rim.map((p) => p.clone().applyQuaternion(o.q).y)); assert.ok(Math.abs(o.y + low - map.height(o.x, o.z)) < 0.08, 'and touches the ground'); assert.ok(Math.abs(new T.Vector3(1, 0, 0).applyQuaternion(o.q).y) < 0.5, 'lying down'); }
});
