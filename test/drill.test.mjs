// The mortar team works as one: a bomb leaves its box only after the last one has left the tube. Creatures walk round houses. The dead lie down.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Sim, DT } from '../js/sim/sim.js';
import { spawnMonster } from '../js/sim/monsters.js';
import { MONSTERS } from '../js/sim/data.js';
import { loaderAt, bombAt, tubeAt, about, MOUTH, LOADER, READY, OVER, GO } from '../js/sim/drill.js';

const quiet = (seed = 4) => { const sim = new Sim({ seed, plain: true }); sim.waves = []; sim.phase = 'night'; sim.phaseT = sim.len = 1e5; sim.soldiers.length = 0; sim.sees = () => true; sim.lightAt = () => 1; return sim; };
const run = (sim, s, each) => { for (let i = 0; i < s / DT; i++) { sim.step(DT); if (each?.(sim)) return true; sim.events.length = 0; } return false; };
const team = (pit) => {
  const sim = quiet(); sim.tech.mortar = 1; sim.gold = 1e4; if (pit) { sim._put('mortarpit', -84, 10, Math.PI / 2, 1); sim._restruct(); } assert.equal(sim.hire('mortar'), ''); run(sim, 70);
  const gun = sim.soldiers.find((m) => m.role === 0), load = sim.soldiers.find((m) => m.role === 1); assert.ok(gun.at && load.at); return { sim, gun, load };
};
const target = (sim, gun, dz = 0) => { for (let i = 0; i < 8; i++) { const m = spawnMonster(sim, 'drowned', gun.x + 80 + (i % 3), gun.z + dz + i); m.rise = -1; m.out = true; m.hp = m.max = 1e7; m.home = [m.x, m.z]; } return () => { for (const m of sim.monsters) { [m.x, m.z] = m.home; m.under = false; } }; };

for (const pit of [false, true]) test(`the next bomb is taken up only after the shot${pit ? ', in the pit too' : ''}`, () => {
  const { sim, gun, load } = team(pit), keep = target(sim, gun), shots = [], us = []; let last = null;
  run(sim, 40, () => { keep(); const u = loaderAt(gun), shot = sim.events.find((e) => e.t === 'cannon'); if (shot) { shots.push(sim.t); assert.ok(last > 0.9, `the bomb was still at ${last} when the shot went off`); assert.ok(!bombAt(last).shown, 'it is inside the tube by then'); assert.ok(u < 0.1); const [x, z] = about(tubeAt(gun.post), gun.yaw, [MOUTH[0], MOUTH[2]]); assert.ok(Math.hypot(shot.x - x, shot.z - z) < 0.05, 'the fire comes out of the tube'); } else if (last != null && u < last - 0.001 && last > READY + 0.01 && last < OVER + 0.001) { /* nothing to shoot at for a moment: he lowers it */ } else if (last != null) assert.ok(u >= last - 1e-6 || last <= OVER + 1e-6, `the drill ran backwards from ${last} to ${u}`); last = u; us.push(u); });
  assert.equal(gun.mate, load); assert.ok(shots.length >= 6, `${shots.length} shots`); assert.ok(us.some((u) => u > 0.2 && u < READY) && us.some((u) => u > GO));
});
test('the bomb goes from the box to the mouth of the tube', () => {
  const box = bombAt(0.27).p, over = bombAt((OVER + GO) / 2).p, m = [MOUTH[2] - LOADER[1], MOUTH[1], LOADER[0]]; assert.ok(box[1] < 0.4 && box[0] < -0.2, 'low, at his right hand'); const d = Math.hypot(over[0] - m[0], over[1] - m[1], over[2] - m[2]); assert.ok(d > 0.12 && d < 0.32 && over[1] > m[1], `held ${d} from the mouth`); assert.ok(!bombAt(0.1).shown && bombAt(0.5).shown && !bombAt(0.96).shown);
});
test('one man alone still serves the mortar, more slowly', () => {
  const count = (alone) => { const { sim, gun, load } = team(false), keep = target(sim, gun); if (alone) { load.dead = true; sim.soldiers.splice(sim.soldiers.indexOf(load), 1); } let n = 0; run(sim, 60, () => { keep(); if (sim.events.some((e) => e.t === 'cannon')) n++; }); return n; }; const two = count(false), one = count(true); assert.ok(one >= 4 && one < two, `${one} alone, ${two} together`);
});

test('an anti-tank gun picks out a big creature in poor light far beyond a rifle', () => {
  const reach = (light, D) => { const sim = quiet(4); sim.lightAt = () => light; sim.gold = 1e4; const s = sim._put('pak40', -38, 10, Math.PI / 2, 1); sim._restruct(); for (let i = 0; i < 4; i++) sim.hire('rifle'); run(sim, 70); assert.equal(s.crew.filter((p) => p.by).length, 2); const m = spawnMonster(sim, 'brute', -38 + D, 10); m.rise = -1; m.out = true; m.hp = m.max = 1e7; return run(sim, 9, () => { m.x = -38 + D; m.z = 10; m.under = false; m.y = Math.max(-0.5, sim.map.height(m.x, m.z)); return sim.events.some((e) => e.t === 'cannon'); }); };
  assert.ok(reach(0.2, 100), 'a hundred metres in weak light'); assert.ok(reach(0.5, 180), 'and further when it is lit'); assert.ok(!reach(0, 100), 'but not in the pitch dark');
});

/** Inside the outline of a house, by how much. */
const within = (sim, m) => { let w = 0; for (const b of sim.map.blocks) { const dx = m.x - b.x, dz = m.z - b.z, c = Math.cos(b.yaw), s = Math.sin(b.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c; w = Math.max(w, Math.min(b.hw - Math.abs(lx), b.hd - Math.abs(lz))); } return w; };
test('creatures of every size walk round the houses, not into them', () => {
  for (const k of ['drowned', 'hound', 'brute', 'matron']) {
    const sim = quiet(7); assert.ok(sim.map.blocks[0].hw > 1, 'houses have an outline'); let deep = 0, still = 0, n = 0; for (let i = 0; i < 9; i++) { const m = spawnMonster(sim, k, -14, -52 + i * 12); m.rise = -1; m.out = true; m.hp = m.max = 1e7; }
    const at = new Map(); run(sim, 60, () => { if (sim.tick % 20) return; for (const m of sim.monsters) { if (m.under || m.dead) continue; n++; deep = Math.max(deep, within(sim, m)); const q = at.get(m); if (q && m.anim === 'move' && Math.hypot(m.x - q[0], m.z - q[1]) < 0.1) still++; at.set(m, [m.x, m.z]); } }); assert.ok(deep < 0.25, `${k} was ${deep.toFixed(2)} m inside a wall`); assert.ok(still < n * 0.03, `${k} walked on the spot ${still} of ${n}`);
  }
});

const meta = (id) => { const b = readFileSync(new URL(`../assets/models/${id}.bin`, import.meta.url)), i = b.indexOf('{'); let d = 0, j = i, q = false; for (; j < b.length; j++) { const c = b[j]; if (c === 34 && b[j - 1] !== 92) q = !q; if (q) continue; if (c === 123) d++; if (c === 125 && --d === 0) break; } return JSON.parse(b.subarray(i, j + 1)); };
test('every creature has a way to fall that ends flat on the ground', () => {
  const have = new Set(readdirSync(new URL('../assets/models/', import.meta.url))); let n = 0; for (const [k, D] of Object.entries(MONSTERS)) for (const look of D.look) { if (!have.has(`${look}.bin`)) continue; const m = meta(look); for (const [name, c] of Object.entries(m.clips)) if (/^die/.test(name)) { n++; assert.ok(c.rest, `${k}/${look} ${name} does not say where the body comes to rest`); assert.ok(!c.loop); assert.ok(c.rest[2] > 0.15 && c.rest[3] > 0.15, `${look} ${name} rests on a point`); } } assert.ok(n > 14, `${n} deaths`);
});
