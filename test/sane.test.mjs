// What looked absurd when somebody watched closely: men who change their minds with every step, who run on the spot, who run backwards with a stretcher, and creatures
// that turn round and round or go back out to the beach once they are past the wall.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim, DT } from '../js/sim/sim.js'; import { heading, spawnMonster } from '../js/sim/monsters.js'; import { lineOf, meet } from '../js/sim/wall.js'; import { angDiff } from '../js/sim/util.js'; import { answer } from '../js/sim/command.js'; import { SPAN } from '../js/sim/medic.js';
const quiet = (seed = 5, phase = 'prep') => { const s = new Sim({ seed, plain: true }); s.waves = []; s.phase = phase; s.phaseT = s.len = 1e4; s.soldiers.length = s.vehicles.length = s.queue.length = 0; s.lightAt = () => 1; s.doom.man = s.doom.car = 0; return s; };
const run = (s, t, each) => { for (let i = 0; i < t / DT; i++) { s.step(DT); s.events.length = 0; each?.(i * DT); } };

test('more engineers than a work has room for: four build it, and nobody leaves it and comes back', () => {
  const s = quiet(), w = s._put('casemate', -150, 0, Math.PI / 2, 0); s._restruct(); const M = Array.from({ length: 6 }, (_, i) => s._soldier('engineer', -150 + i, 30 + i * 2)), left = new Map(), was = new Map(); let most = 0;
  run(s, 16, () => { let n = 0; for (const m of M) { if (was.get(m) === w && m.job !== w && w.built < 1) left.set(m, (left.get(m) || 0) + 1); was.set(m, m.job); n += m.job === w ? 1 : 0; } most = Math.max(most, n); });
  assert.equal(most, 4); assert.equal(left.size, 0, [...left.values()].join()); assert.ok(w.built > 0);
});
test('a crowd that comes out of the command post for two rows of wire does not change its mind all the way', () => {
  const s = quiet(7), W = [-20, 20].map((z) => s._put('wire', -60, z, Math.PI / 2, 0)); s._restruct(); const M = Array.from({ length: 16 }, (_, i) => s._soldier(i % 2 ? 'rifle' : 'smg', -190 + (i % 4) * 2, -6 + i)), n = new Map(), was = new Map();
  run(s, 14, () => { for (const m of M) { const j = W.includes(m.job) ? m.job : null; if (was.has(m) && was.get(m) !== j) n.set(m, (n.get(m) || 0) + 1); was.set(m, j); } }); const worst = Math.max(0, ...n.values()); assert.ok(worst <= 2, `one of them changed ${worst} times`); assert.ok(W.every((w) => M.some((m) => m.job === w)) || W.every((w) => w.built > 0));
});
test('whoever makes way for a vehicle and has wire beside him does not run against it', () => {
  const s = quiet(5); s.structs = s.structs.filter((o) => o.k === 'hq'); for (const z of [-4, 0, 4]) s._put('hedgehog', -57.6, z, 0, 1); s._put('bags', -57.6, 2, 0, 1); s._restruct(); s.posts = []; const m = s._soldier('rifle', -60, 2); m.order = { x: -60, z: 2, cx: 1e3, cz: 1e3 }; m.thinkT = 1e9; m.give = { x: -54, z: 2, t: 2.2 }; let still = 0, worst = 0, x = m.x, z = m.z;
  run(s, 3, () => { const v = Math.hypot(m.x - x, m.z - z) / DT; still = v < 0.3 && m.anim === 'run' ? still + DT : 0; worst = Math.max(worst, still); x = m.x; z = m.z; m.thinkT = 1e9; }); assert.ok(worst < 0.5, `${worst.toFixed(2)} s on the spot`); assert.ok(!m.give);
});
test('when a stretcher turns back, the one behind leads, and nobody runs backwards', () => {
  for (const on of [false, true]) {
    const s = quiet(3, 'night'); s.tech.aid = 1; s._put('aid', -92, 20, Math.PI / 2, 1); s._restruct(); const [a, b] = [0, 1].map((i) => s._soldier('medic', -60 - i * SPAN, 20, { team: 77, role: i })), c = s._soldier('rifle', -30, 20); s.hitMan(c, 1e4, { x: -27, z: 20 }); let back = 0, worst = 0, seen = false; const P = new Map();
    const t = () => a.crew; run(s, 40, () => { if (!seen && t() && (on ? t().on && t().st === 'carry' : t().st === 'go' && a.x > -50)) { seen = true; if (!on) { c.down = false; c.dead = true; s.wounded.length = 0; } } for (const m of [a, b]) { const p = P.get(m); if (p) { const vx = (m.x - p[0]) / DT, vz = (m.z - p[1]) / DT, v = Math.hypot(vx, vz); back = v > 1.5 && Math.abs(angDiff(m.yaw, Math.atan2(vx, vz))) > 2.2 ? (p[2] || 0) + DT : 0; worst = Math.max(worst, back); P.set(m, [m.x, m.z, back]); } else P.set(m, [m.x, m.z, 0]); } });
    assert.ok(seen, 'they were on their way'); assert.ok(worst < 0.5, `${on ? 'laden' : 'empty'}: ${worst.toFixed(2)} s backwards`);
  }
});
test('a creature past the sea wall keeps to the land side, unless it is after somebody on the beach', () => {
  const s = quiet(3, 'night'); s.step(DT); s.vaults ??= []; const w = lineOf(s.map).W.find((q, i, L) => i > 4 && L[i - 3]?.run === q.run && L[i + 3]?.run === q.run), at = (p) => [w.x + p * w.c, w.z - p * w.s]; for (const k of ['drowned', 'runner', 'ripper', 'urchin', 'hound', 'brute']) {
    const [x, z] = at(-0.9), m = spawnMonster(s, k, x, z); m.out = true; m.rise = -1; m.target = null; const into = (D) => D[0] * w.c - D[1] * w.s, go = () => { const q = Math.SQRT1_2, D = [q * w.c + q * w.s, -q * w.s + q * w.c]; return [meet(s, m, D, 3, false, DT), D]; };
    for (let i = 0; i < 40; i++) { const [r, D] = go(); assert.equal(r, 1, k); assert.ok(!m.gate && !m.vault, k); assert.ok(into(D) < 0.01, `${k} still goes into the wall`); }
    const [tx, tz] = at(9), T = { x: tx, z: tz }; m.target = T; let over = false; for (let i = 0; i < 40 && !over; i++) { go(); over = !!(m.gate || m.vault); } assert.ok(over, `${k} goes after him`); if (m.vault) s.vaults.length = 0;
    m.target = null; m.gate = m.vault = null; m.pent = 0; let t = 0; while (t < 20 && !m.gate && !m.vault) { go(); t += DT; } assert.ok(t > 5 && t < 12, `${k} is not shut in for good: ${t.toFixed(1)} s`); s.vaults.length = 0;
  }
});
test('jostled on the spot it goes on looking where it wants to go, carried along it looks where it is carried', () => {
  const m = { speed: 3, r: 0.4 }; let worst = 0; for (let i = 0; i < 200; i++) { const a = i * 0.13; worst = Math.max(worst, Math.abs(angDiff(-Math.PI / 2, heading(m, -1, 0, Math.sin(a) * 0.8, Math.cos(a) * 0.8, DT)))); } assert.ok(worst < 0.2, worst.toFixed(2));
  const q = { speed: 3, r: 0.4 }; let h = 0; for (let i = 0; i < 60; i++) h = heading(q, -1, 0, 0, 2.8, DT); assert.ok(Math.abs(angDiff(h, 0)) < 0.1, h.toFixed(2));
});
test('the command post sends nobody to a place on which a vehicle stands', () => {
  const s = quiet(3, 'night'), m = s._soldier('rifle', -70, 0), P = (x, shut) => ({ x, z: 0, y: 0, cover: 0, by: 0, s: null, crew: -1, shut }), h = { posts: [P(-68, true), P(-60, false)], men: new Set(), from: {}, no: 0, yes: true }; let p = false; for (let i = 0; i < 40 && !p; i++) { m.call = { h, t: 0 }; p = answer(s, m); } assert.equal(p, h.posts[1]);
});
