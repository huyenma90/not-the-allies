// The sea wall is solid: what comes out of the sea goes round it where an opening is near, and over it where there is none.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { Sim, DT } from '../js/sim/sim.js'; import { MONSTERS } from '../js/sim/data.js'; import { spawnMonster } from '../js/sim/monsters.js'; import { WALL, lineOf, pieceAt, parted, sill, beside, wayOver, over } from '../js/sim/wall.js';

const field = () => { const sim = new Sim({ seed: 1944, plain: true }); sim.soldiers.length = sim.queue.length = 0; sim.phase = 'night'; sim.len = sim.phaseT = 1e4; sim.waves = []; return sim; };
const put = (sim, k, x, z) => { const m = spawnMonster(sim, k, x, z); m.out = true; m.rise = -1; m.shade = 0.5; m.y = sim.map.height(x, z); return m; };
/** Metres in front of the wall, more than 0 towards the sea; null beside an opening. */
const before = (sim, m) => { const w = pieceAt(sim.map, m.x, m.z); return w ? (m.x - w.x) * w.c - (m.z - w.z) * w.s : null; };
/** Walks them until all are well behind the wall. Returns for each whether it climbed, how high it got and whether it was ever in the concrete. */
function walk(sim, L, secs = 30) {
  const R = new Map(L.map((m) => [m, { climbed: false, high: 0, inside: 0, z: m.z }])); for (let t = 0; t < secs && L.some((m) => !m.dead && m.x > -24); t += DT) {
    sim.step(DT); sim.events.length = 0; for (const m of L) { const r = R.get(m), a = before(sim, m); if (m.vault) r.climbed = true; r.high = Math.max(r.high, m.y - sim.map.height(m.x, m.z)); if (a != null && Math.abs(a) < WALL.hw && m.y + (m.hopY || 0) < sim.map.height(m.x, m.z) + 0.3) r.inside++; } } return L.map((m) => ({ ...R.get(m), m }));
}
const KINDS = Object.keys(MONSTERS).filter((k) => !MONSTERS[k].fly && !MONSTERS[k].limb && wayOver(MONSTERS[k]) !== 'tread');

test('every kind that walks gets over the middle of a long stretch, and none of them through it', () => {
  for (const k of KINDS) { const sim = field(), [r] = walk(sim, [put(sim, k, -7, 20)]); assert.ok(r.m.x < -20, `${k} stands at ${r.m.x.toFixed(1)}`); assert.ok(r.climbed, `${k} never climbed`); assert.equal(r.inside, 0, `${k} was in the concrete`); assert.ok(r.high > 0.6, `${k} only got ${r.high.toFixed(2)} m up`); }
});
test('near an opening they walk round the end of it', () => {
  const sim = field(), run = lineOf(sim.map).runs.find((r) => Math.abs(r.ends[0].z + 32) < 3), e = run.ends[0]; for (const k of ['drowned', 'brute']) { const [r] = walk(sim, [put(sim, k, e.x + 5, e.z + 3)]); assert.ok(r.m.x < -20, k); assert.equal(r.climbed, false, `${k} climbed`); assert.equal(r.inside, 0, k); }
});
test('a crowd in front of it comes over and round, and nobody is left behind', () => {
  const sim = field(), L = []; for (let i = 0; i < 90; i++) L.push(put(sim, i % 4 ? 'drowned' : 'runner', -6 + (i % 5), -34 + i * 0.5)); const R = walk(sim, L, 60), n = R.filter((r) => r.climbed).length; assert.equal(R.filter((r) => r.m.x > -20).length, 0); assert.equal(R.reduce((s, r) => s + r.inside, 0), 0); assert.ok(n > 30 && n < 88, `${n} climbed`);
});
test('the hound clears it in one leap, the giants do not even notice it', () => {
  const sim = field(), [h] = walk(sim, [put(sim, 'hound', -4, 20)]); assert.ok(h.high > WALL.top, `${h.high}`); for (const k of ['leviathan', 'matron', 'hermit', 'kraken', 'worm']) assert.equal(wayOver(MONSTERS[k]), 'tread', k);
});
test('one that jumps over after a man at the foot of the wall stays on his side of it', () => {
  for (const [k, dz] of [['urchin', -6], ['urchin', 6], ['hound', -6]]) {
    const sim = field(), w = lineOf(sim.map).W.reduce((a, o) => (Math.abs(o.z - 36) < Math.abs(a.z - 36) ? o : a)), at = (p) => w.x + p * w.c, man = sim._soldier('rifle', at(-1.1), w.z + dz); man.hp = man.max = 1e5; man.arm.mag = man.arm.mags = 0; const x = man.x, z = man.z, m = put(sim, k, at(3.5), w.z); let n = 0, was = false;
    for (let t = 0; t < 9; t += DT) { man.x = x; man.z = z; sim.step(DT); sim.events.length = 0; if (m.vault && !was) n++; was = !!m.vault; } assert.ok(n <= 1, `${k} crossed it ${n} times`); assert.ok(man.hp < 1e5, `${k} never reached him`);
  }
});
test('a stunned one hangs on the wall, a dead one is no longer on its way', () => {
  const sim = field(), m = put(sim, 'drowned', -7, 20); for (let i = 0; i < 200 && !(m.vault?.p > 0.4); i++) sim.step(DT); assert.ok(m.vault); const p = m.vault.p; m.numb = 0.5; for (let i = 0; i < 8; i++) sim.step(DT); assert.equal(m.vault.p, p); sim.kill(m); const x = m.x; for (let i = 0; i < 20; i++) sim.step(DT); assert.equal(m.x, x);
});
test('whoever is lower than the wall cannot strike through it', () => {
  const sim = field(), w = pieceAt(sim.map, -11.5, 20), a = { x: w.x + w.c * 0.9, z: w.z - w.s * 0.9 }, b = { x: w.x - w.c * 0.9, z: w.z + w.s * 0.9 }; assert.ok(parted(sim.map, a, b)); assert.ok(!parted(sim.map, a, { x: a.x + 3, z: a.z }));
});
test('the dead come to lie beside it', () => {
  const sim = field(), w = pieceAt(sim.map, -11.5, 20), C = (o) => [-0.9, 0.9].flatMap((d) => [w.x + (o + d) * w.c, w.z - (o + d) * w.s]); for (const o of [-1.2, -0.3, 0.2, 1.1]) { const d = beside(sim.map, C(o)); assert.ok(d, `${o}`); const P = C(o).map((v, i) => v + d[i % 2]); assert.equal(beside(sim.map, P.map((v, i) => v + Math.sign(d[i % 2]) * 1e-3)), null); assert.equal(Math.sign(d[0]), Math.sign(o)); } assert.equal(beside(sim.map, C(2.5)), null); assert.equal(beside(sim.map, C(-2.5)), null);
});
test('the wall carries what is laid over it, and nothing beyond its ends', () => {
  const sim = field(), m = sim.map; for (const w of lineOf(m).W) { assert.ok(Math.abs(m.height(w.x, w.z) + sill(m, w.x, w.z) - w.top) < 1e-6); assert.equal(sill(m, w.x + 3 * w.c, w.z - 3 * w.s, 1), 0); } const e = lineOf(m).runs[1].ends[1]; assert.equal(sill(m, e.x + e.w.s * 3, e.z + e.w.c * 3, 1), 0);
});
test('each of them has the picture for it, and begins and ends on the ground', () => {
  for (const k of KINDS) for (const id of MONSTERS[k].look) { const b = readFileSync(new URL(`../assets/models/${id}.bin`, import.meta.url)), M = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString()); assert.ok(M.clips.climb, `${id} has no climb`); assert.ok(M.clips.climb.start + M.clips.climb.frames <= M.anim[1] / (M.bones * 12), id); }
  for (const k of KINDS) { const D = MONSTERS[k], way = wayOver(D), [u0, h0] = over(D, way, 0), [u1, h1] = over(D, way, 1); assert.ok(u0 < -WALL.hw && u1 > WALL.hw && Math.abs(h0) < 1e-9 && Math.abs(h1) < 1e-9, k); }
});
