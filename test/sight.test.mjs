// What an officer sees through his field glasses, what hides it from him, and where he points them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim, DT } from '../js/sim/sim.js';
import { spawnMonster } from '../js/sim/monsters.js';
import { newVehicle } from '../js/sim/soldiers.js';
import { spies, vista } from '../js/sim/sight.js';

const quiet = (seed = 3) => { const sim = new Sim({ seed, plain: true }); sim.waves = []; sim.phase = 'night'; sim.phaseT = sim.len = 1e4; sim.soldiers.length = 0; sim.vehicles.length = 0; sim.lightAt = () => 1; return sim; };
const run = (sim, s, each) => { for (let i = 0; i < s / DT; i++) { sim.step(DT); each?.(sim); sim.events.length = 0; } };
const beast = (sim, k, x, z) => { const q = spawnMonster(sim, k, x, z); Object.assign(q, { rise: -1, out: true, y: sim.map.height(x, z) }); q.def = { ...q.def, speed: 0 }; q.hp = q.max = 1e6; return q; };
const park = (sim, k, x, z, yaw = 0) => { const v = newVehicle(sim, k, x, z); Object.assign(v, { x, z, yaw, y: sim.map.height(x, z), home: [x, z] }); sim.vehicles.push(v); return v; };
const from = (sim, x, z, q) => spies(sim, x, sim.map.height(x, z) + 1.65, z, q);

test('a rise in the ground, a house, a hedge, the sea wall and smoke hide what is behind them', () => {
  const sim = quiet(), { map } = sim; const q = beast(sim, 'drowned', -60, 0); assert.ok(from(sim, -84, 0, q), 'nothing is between them'); const real = map.height; map.height = (x, z) => (x > -74 && x < -70 ? 40 : real(x, z)); assert.ok(!from(sim, -84, 0, q), 'a ridge'); map.height = real;
  const b = sim.tall.find((t) => t.top - map.height(t.x, t.z) > 3 && !t.work && !t.fine), r = b.r + 3, p = beast(sim, 'drowned', b.x + r, b.z); assert.ok(!from(sim, b.x - r, b.z, p), 'a house');
  const h = map.hedges.find((e) => Math.abs(map.height(e.x - 4, e.z) - map.height(e.x + 4, e.z)) < 0.3 && Math.abs(map.height(e.x, e.z) - map.height(e.x + 4, e.z)) < 0.3), c = beast(sim, 'hound', h.x + 3, h.z); c.def = { ...c.def, h: 0.75 }; /* lying flat */ assert.ok(!from(sim, h.x - 3, h.z, c), 'a hedge');
  const w = map.walls.find((e) => Math.abs(e.z) < 60), d = beast(sim, 'hound', w.x + 1.6, w.z); d.def = { ...d.def, h: 0.75 }; assert.ok(!from(sim, w.x - 12, w.z, d), 'the sea wall');
  sim.smokes.push({ x: -70, z: 0, r: 7, age: 1 }); assert.ok(!from(sim, -84, 0, q), 'smoke');
});

test('a tank hides a man-sized creature but not one that looks over it, sandbags hide neither', () => {
  const sim = quiet(), q = beast(sim, 'drowned', -60, 0), big = beast(sim, 'leviathan', -52, 0); assert.ok(from(sim, -80, 0, q)); const v = park(sim, 'tiger', -63, 0); assert.ok(!from(sim, -80, 0, q), 'behind the tank'); assert.ok(from(sim, -80, 0, big), 'taller than the tank'); v.z = 12; assert.ok(from(sim, -80, 0, q), 'the tank has gone');
  sim._put('bags', -63, 0, Math.PI / 2, 1); sim._restruct(); assert.ok(from(sim, -80, 0, q), 'over sandbags'); sim._put('tower', -70, 0, Math.PI / 2, 1); sim._restruct(); assert.ok(from(sim, -80, 0, q), 'between the legs of a tower');
});

test('he does not point out what he cannot see, and lets go of what has gone behind something', () => {
  const sim = quiet(), o = sim._soldier('officer', -82, 0), L = Array.from({ length: 4 }, (_, i) => sim._soldier('rifle', -76, -14 + i * 1.6)); for (const m of [o, ...L]) m.order = { x: m.x, z: m.z, cx: m.x, cz: m.z }; run(sim, 0.2); o.squad.ready = true; const q = beast(sim, 'coat', -42, 0); run(sim, 4); assert.equal(o.squad.mark, q); assert.ok(o.squad.seen);
  const v = park(sim, 'tiger', -76.5, 0); v.hold = true; v.crew = []; run(sim, 1); assert.equal(o.squad.mark, q, 'for a moment he still knows where it is'); assert.ok(!o.squad.seen); run(sim, 4); assert.equal(o.squad.mark, null); v.x = -120; v.z = 60; v.home = [-120, 60]; run(sim, 2); assert.equal(o.squad.mark, q, 'there it is again');
});

test('with nothing to watch he looks along the skyline, not at the ground, and not into a wall', () => {
  for (const [x, z] of [[-88, -14], [-80, 20], [-60, 0]]) { const sim = quiet(), o = sim._soldier('officer', x, z); o.order = { x, z, cx: x, cz: z }; let low = 0, glass = 0; run(sim, 30, () => { if (o.anim === 'glass') { glass++; low = Math.min(low, o.pitch); } }); assert.ok(glass > 200, `${glass} steps`); assert.ok(low > -0.16, `he looks down by ${(-low * 57.3).toFixed(0)} degrees`); }
  const sim = quiet(), o = sim._soldier('officer', -88, -14); o.order = { x: -88, z: -14, cx: -88, cz: -14 }; for (const a of [-5, 0]) { const v = park(sim, 'tiger', -82.5, -14 + a, 0); v.hold = true; v.crew = []; } run(sim, 8); let into = 0, n = 0; run(sim, 40, () => { if (o.anim !== 'glass' || sim.t % 4.5 < 2.5) return; n++; if (vista(sim, o.x, o.y + 1.65, o.z, o.yaw).far < 12) into++; }); assert.ok(n > 60 && into < n * 0.15, `${into} of ${n}`);
});
