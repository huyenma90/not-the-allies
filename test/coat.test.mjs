// The White Coat (js/sim/coat.js): it goes to the wounded first and turns them, and when nobody is wounded it hunts men.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { Sim, DT } from '../js/sim/sim.js'; import { spawnMonster } from '../js/sim/monsters.js'; import { NIGHTS } from '../js/sim/data.js'; import { NEEDLE, napeOf } from '../js/sim/coat.js'; import { angDiff } from '../js/sim/util.js'; import { behind } from '../js/sim/wall.js';
const quiet = () => { const sim = new Sim({ seed: 7, plain: true }); sim.doom.man = sim.doom.car = 0; sim.waves = []; sim.phase = 'night'; sim.phaseT = sim.len = 1e4; sim.soldiers.length = 0; sim.vehicles.length = 0; return sim; };
const run = (sim, s, each) => { for (let t = 0; t < s; t += DT) { sim.step(DT); each?.(sim.events); sim.events.length = 0; } };
const X = -60, hold = (m) => { m.order = { x: m.x, z: m.z }; m.arm.mag = m.arm.mags = 0; m.hp = m.max = 1e6; return m; };
const fallen = (sim, x, z, side = 0) => { const m = sim._soldier('rifle', x, z); sim.step(DT); sim.hitMan(m, 9999, { x: m.x + 2, z: m.z }); m.side = side; return m; };
const pin = (m, x, z) => () => { m.x = m.px = x; m.z = m.pz = z; };
const coatAt = (sim, x, z) => { const c = spawnMonster(sim, 'coat', x, z); c.out = true; c.cd = 0; return c; };

for (const side of [0, 1]) test(`a wounded man it finds gets up as one of them, lying on his ${side ? 'face' : 'back'}`, () => {
  const sim = quiet(), m = fallen(sim, X, 0, side), c = coatAt(sim, X + 14, 5), lost = sim.stats.lost, said = []; let at = null; run(sim, 16, (L) => { for (const v of L) { said.push(v.t); if (v.t === 'prick') at = [v, c.x, c.z, c.yaw]; } });
  assert.ok(at, 'the needle went in'); const [nx, nz] = napeOf(m), d = Math.hypot(at[1] - nx, at[2] - nz); assert.ok(Math.abs(d - 1) < 0.12, `it kneels ${d.toFixed(2)} m from his neck`); assert.ok(Math.abs(angDiff(at[3], Math.atan2(nx - at[1], nz - at[2]))) < 0.1, 'and looks at it');
  assert.ok(said.includes('turned')); assert.equal(sim.wounded.length, 0); assert.equal(sim.stats.lost, lost + 1); assert.equal(sim.bodies.length, 0, 'he leaves no body'); const q = sim.monsters.find((o) => o.k === 'drowned'); assert.ok(q && q.hp > 0); assert.ok(!sim.soldiers.includes(m) && !sim.alive.includes(m)); assert.equal(c.dose, -1, 'and it is on its feet again');
});
test('it goes past a man on his feet to one who lies further off', () => { const sim = quiet(); hold(sim._soldier('rifle', X + 6, 5)); const m = fallen(sim, X - 10, 0), c = coatAt(sim, X + 18, 0); run(sim, 26); assert.ok(m.turned); void c; });
test('with nobody lying about it hunts men on their feet, past a work and a tank on the way', () => { const sim = quiet(), m = hold(sim._soldier('rifle', X, 0)); sim._put('bags', X + 14, 0, Math.PI / 2, 1); sim._restruct(); const B = sim.structs.at(-1), hp = B.hp, c = coatAt(sim, X + 30, 0), was = m.hp; const stay = pin(m, X, 0); let at = null; run(sim, 16, () => { stay(); if (c.tk === 's' || c.tk === 'v') at = c.tk; }); assert.ok(m.hp < was, 'it has reached him'); assert.equal(at, null); assert.equal(B.hp, hp, 'the work is left alone'); });
test('whoever it strikes down it turns next', () => { const sim = quiet(), m = sim._soldier('rifle', X, 0); m.arm.mag = m.arm.mags = 0; m.order = { x: X, z: 0 }; m.hp = 20; coatAt(sim, X + 6, 0); const stay = pin(m, X, 0); run(sim, 16, () => { if (!m.down) stay(); }); assert.ok(m.turned); });
test('it goes for the tent when all the wounded are in there', () => { const sim = quiet(); sim._put('aid', X, 0, 0, 1); sim._restruct(); const T = sim.structs.at(-1), m = fallen(sim, X + 9, 9); m.bed = T; m.x = T.x; m.z = T.z; const c = coatAt(sim, X + 24, 0), hp = T.hp; run(sim, 14); assert.ok(T.hp < hp); void c; });
test('a good hit makes it pull the needle out', () => {
  const sim = quiet(), m = fallen(sim, X, 0), c = coatAt(sim, X + 4, 0); let t = 0; while (c.dose < NEEDLE.in + 0.4 && t++ < 2000) sim.step(DT); assert.ok(c.dose > NEEDLE.in); sim.hurt(c, c.max * (NEEDLE.nerve + 0.05)); sim.step(DT); assert.equal(c.dose, -1); assert.ok(m.down && !m.turned); assert.ok(sim.wounded.includes(m)); sim.step(DT); assert.equal(c.dose, -1, 'it needs a moment');
  run(sim, 9); assert.ok(m.turned, 'left alone, it tries again');
});
test('a man in a tent or on a stretcher is safe from it', () => { const sim = quiet(), m = fallen(sim, X, 0), c = coatAt(sim, X + 4, 0); m.litter = { on: true }; run(sim, 3); assert.equal(c.dose, -1); m.litter = null; m.bed = { x: m.x, z: m.z, yaw: 0, dead: false }; run(sim, 3); assert.ok(!m.turned && c.dose === -1); });
test('smoke hides him', () => { const sim = quiet(), m = fallen(sim, X, 0), c = coatAt(sim, X + 22, 0); sim.smokes.push({ x: X + 9, z: 0, r: 8, age: 2 }); run(sim, 1); assert.ok(!c.sick); void m; });
test('two of them do not kneel over the same man', () => { const sim = quiet(); fallen(sim, X, -4); const L = [coatAt(sim, X + 9, -4), coatAt(sim, X + 10, -3)]; run(sim, 4); assert.ok(L.filter((c) => c.dose >= 0 || c.sick).length <= 1); });
test('one that is shot leaves the man to the next', () => { const sim = quiet(), m = fallen(sim, X, 0), a = coatAt(sim, X + 3, 0); let t = 0; while (a.dose < 1 && t++ < 2000) sim.step(DT); sim.kill(a); coatAt(sim, X + 8, 0); run(sim, 12); assert.ok(m.turned); });
test('its belly is good for two men, and the third is left alone', () => { const sim = quiet(), L = [-6, 0, 6].map((z) => fallen(sim, X, z)); coatAt(sim, X + 5, -6); run(sim, 45); assert.equal(L.filter((m) => m.turned).length, NEEDLE.fill); assert.equal(sim.wounded.length, 3 - NEEDLE.fill); });
test('it comes from the thirteenth night on, and the clip keeps the times of the simulation', () => {
  NIGHTS.forEach((n, i) => assert.equal(n.w.some((w) => w[0] === 'coat'), i >= 12, `night ${i + 1}`)); assert.ok(NIGHTS[12].new.includes('coat'));
  const b = readFileSync(new URL('../assets/models/coat.bin', import.meta.url)), c = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))).clips.inject; assert.ok(Math.abs(c.frames / c.fps - NEEDLE.time) < 0.12);
});
test('they come in numbers, and from every side', () => {
  for (const [i, q] of NIGHTS.entries()) { const L = q.w.filter((w) => w[0] === 'coat'); if (i < 12) continue; const n = L.reduce((a, w) => a + w[1], 0); assert.ok(n >= 18 && n <= 36, `night ${i + 1}: ${n}`); assert.deepEqual(L.map((w) => w[4]).sort(), ['c', 'n', 's'], `night ${i + 1}`); }
});
test('a man who falls at the sea wall lies on his own side of it, and there it kneels', () => {
  const sim = quiet(), W = sim.map.walls.filter((_, i) => i % 5 === 2); let n = 0; assert.ok(W.length > 5);
  for (const k of ['rifle', 'flamer']) for (const [i, w] of W.entries()) for (const from of [1, -1]) for (const off of [-0.9, 0.9]) { const m = sim._soldier(k, 0, 0); m.x = w.x + off * Math.cos(w.yaw); m.z = w.z - off * Math.sin(w.yaw); sim.hitMan(m, 9999, { x: m.x + from * 2, z: m.z + (i % 3) - 1 }); const [x, z] = napeOf(m), o = [m.x + (x - m.x) * 1.9, m.z + (z - m.z) * 1.9]; assert.ok(!behind(sim.map, m, x, z, 0.2) && !behind(sim.map, m, ...o), `${k} at ${m.x.toFixed(1)},${m.z.toFixed(1)}, side ${m.side}`); n++; } assert.ok(n > 40);
  const w = W[2], m = sim._soldier('rifle', w.x - 0.9, w.z); sim.soldiers = [m]; sim.wounded.length = 0; sim.step(DT); m.x = w.x - 0.9; m.z = w.z; sim.hitMan(m, 9999, { x: m.x + 2, z: m.z }); const c = coatAt(sim, w.x + 9, w.z); let at = null; run(sim, 40, (L) => { for (const v of L) if (v.t === 'prick') at = [c.x, c.z]; }); assert.ok(at, 'it finds its way to him'); assert.ok(!behind(sim.map, m, ...at), 'and round the wall or over it');
});
