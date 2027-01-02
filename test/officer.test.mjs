// The officer gathers the men around him into a squad, watches from behind it, and has one grenade to blind and one to stun.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim, DT } from '../js/sim/sim.js';
import { spawnMonster } from '../js/sim/monsters.js';
import { SQUAD, STUN } from '../js/sim/data.js';
import { stunAt } from '../js/sim/officer.js';
import { scare } from '../js/sim/morale.js';

const quiet = (seed = 3) => { const sim = new Sim({ seed, plain: true }); sim.waves = []; sim.phase = 'night'; sim.phaseT = sim.len = 1e4; sim.soldiers.length = 0; sim.lightAt = () => 1; return sim; };
const run = (sim, s, each) => { for (let i = 0; i < s / DT; i++) { sim.step(DT); if (each?.(sim)) return i * DT; sim.events.length = 0; } return s; };
const beast = (sim, k, x, z) => { const m = spawnMonster(sim, k, x, z); m.rise = -1; m.out = true; return m; };
const hold = (m) => { m.order = { x: m.x, z: m.z, cx: m.x, cz: m.z }; return m; };
const men = (sim, n, x, z, k = 'rifle') => Array.from({ length: n }, (_, i) => sim._soldier(k, x, z + i * 1.6));

test('he can be bought from the first night on, and takes one place', () => { const sim = new Sim({ seed: 2 }), n = sim.men(); sim.gold = 500; assert.equal(sim.hire('officer'), ''); assert.equal(sim.men(), n + 1); });

test('he gathers the men near him, no more than he can lead, and stands behind them', () => {
  const sim = quiet(), L = men(sim, 12, -90, -9), o = sim._soldier('officer', -110, 0), doc = sim._soldier('medic', -92, 3); run(sim, 45); const S = o.squad;
  assert.ok(S.men.length <= SQUAD.n && S.men.length > SQUAD.n - 3, `${S.men.length} men`); assert.ok(S.men.every((m) => L.includes(m) && m.led === o)); assert.equal(doc.led, null, 'a medic has his own work'); assert.ok(o.x < S.x - 5, `he stands ${(S.x - o.x).toFixed(0)} m behind them`); const far = S.men.map((m) => Math.hypot(m.x - S.x, m.z - S.z)).sort((a, b) => a - b); assert.ok(far[5] < 20, `most of them hold one stretch: ${far.map((d) => d.toFixed(0))}`);
});

test('a man who is led runs faster, hits more often and is harder to frighten', () => {
  const time = (led) => { const sim = quiet(), m = men(sim, 1, -100, 0)[0]; m.led = led ? {} : null; m.order = { x: -70, z: 0, cx: -70, cz: 0 }; return run(sim, 30, () => m.x > -73); }; const a = time(false), b = time(true); assert.ok(b < a * 0.9, `${b} s instead of ${a} s`);
  const hits = (led) => { const sim = quiet(); let n = 0; const m = hold(men(sim, 1, -60, 0)[0]), q = beast(sim, 'drowned', -15, 0); q.def = { ...q.def, speed: 0 }; m.led = led ? {} : null; sim.hurt = () => { n++; }; run(sim, 90, () => { m.arm.mag = 20; m.fear = 0; }); return n / sim.stats.shots; }; const c = hits(false), d = hits(true); assert.ok(d > c * 1.08, `${d.toFixed(2)} of his rounds hit instead of ${c.toFixed(2)}`);
  const sim = quiet(), [p, r] = men(sim, 2, -60, 0); r.led = {}; scare(sim, p, 0.4); scare(sim, r, 0.4); assert.ok(r.fear < p.fear * 0.7);
});

test('he watches through his glasses and does not fire at what is far away, but shoots what comes close', () => {
  const sim = quiet(), o = hold(sim._soldier('officer', -80, 0)); o.smoke = o.bang = 0; const q = beast(sim, 'drowned', -40, 0); q.def = { ...q.def, speed: 0 }; let glass = 0; run(sim, 12, () => { if (o.anim === 'glass') glass++; }); assert.equal(sim.stats.shots, 0); assert.ok(glass > 150, `glasses up for ${glass} steps`);
  q.x = -72; run(sim, 10, () => q.dead); assert.ok(sim.stats.shots > 0, 'he draws his pistol'); assert.ok(q.dead);
});

test('all of them fire at the beast he points out', () => {
  const sim = quiet(), o = sim._soldier('officer', -82, 0), L = men(sim, 6, -66, -4); L.forEach(hold); hold(o); run(sim, 0.2); o.squad.ready = true; const big = beast(sim, 'coat', -30, 14); big.def = { ...big.def, speed: 0 }; for (let i = 0; i < 8; i++) { const q = beast(sim, 'drowned', -30, -14 + i * 3); q.def = { ...q.def, speed: 0 }; q.hp = 1e5; } big.hp = 1e5; run(sim, 5);
  assert.equal(o.squad.mark, big); const on = L.filter((m) => m.target === big).length; assert.ok(on >= 5, `${on} of 6`);
});

test('the stun grenade stops everything near for one second, and only for one', () => {
  const sim = quiet(), a = beast(sim, 'drowned', -50, 0), b = beast(sim, 'brute', -52, 3), c = beast(sim, 'drowned', -50, STUN.r + 3), big = beast(sim, 'leviathan', -45, 2); run(sim, 1); const at = [a, b, c].map((m) => [m.x, m.z]); a.atk = 1; stunAt(sim, -50.5, 1); assert.equal(a.atk, 0, 'a blow that had begun is lost'); assert.ok(!big.numb, 'the largest do not notice'); let still = 0; run(sim, 0.9, () => { if (a.speed === 0 && b.speed === 0) still++; });
  assert.ok(still >= 17, `still for ${still} steps`); assert.ok(Math.hypot(a.x - at[0][0], a.z - at[0][1]) < 0.4 && Math.hypot(b.x - at[1][0], b.z - at[1][1]) < 0.4); assert.ok(Math.hypot(c.x - at[2][0], c.z - at[2][1]) > 0.8, 'those further off come on'); run(sim, 1); assert.ok(!(a.numb > 0) && a.speed > 0.3, 'then it goes on');
});

test('he throws each of his grenades once, and gets new ones at an ammunition dump when it is quiet', () => {
  const sim = quiet(), o = sim._soldier('officer', -84, 0), L = men(sim, 8, -70, -6); [o, ...L].forEach(hold); run(sim, 1); let stun = 0, smoke = 0; for (let i = 0; i < 46; i++) { const q = beast(sim, 'drowned', -54 + (i % 6) * 2, -9 + (i % 9) * 2); q.hp = q.max = 900; } run(sim, 14, () => { for (const v of sim.events) { if (v.t === 'stun') stun++; if (v.t === 'smoke') smoke++; } });
  assert.equal(stun, 1); assert.equal(smoke, 1); assert.equal(o.smoke + o.bang, 0); assert.ok(!o.dead); for (const q of sim.monsters) q.dead = true; o.order = null; run(sim, 60, () => o.smoke + o.bang === 2); assert.equal(o.smoke + o.bang, 2);
});

test('sent somewhere, he takes his squad along, and without him it is a squad no more', () => {
  const sim = quiet(), o = sim._soldier('officer', -100, 0), L = men(sim, 6, -88, -4); run(sim, 6); assert.equal(o.squad.men.length, 6); sim.order([o], -72, 40); run(sim, 30); const guns = L.filter((m) => m.post?.crew >= 0); assert.ok(guns.length < 2 && L.every((m) => guns.includes(m) || Math.hypot(m.x + 72, m.z - 40) < 9), L.map((m) => `${m.x.toFixed(0)},${m.z.toFixed(0)}`).join(' ')); assert.ok(o.x < -76 && Math.abs(o.z - 40) < 4, 'he keeps behind them');
  sim.free([o]); assert.ok(L.every((m) => !m.order)); run(sim, 1); sim.hitMan(o, 1e4, { x: o.x + 2, z: o.z }); run(sim, 1); assert.ok(L.every((m) => m.led === null)); assert.equal(sim.squads.length, 0);
});

test('he is kept from one night to the next', () => { const sim = new Sim({ seed: 2 }); sim._soldier('officer', -90, 0); const back = new Sim({ save: JSON.parse(JSON.stringify(sim.save())) }), o = back.soldiers.find((m) => m.k === 'officer'); assert.ok(o); assert.equal(o.smoke, 1); assert.equal(o.bang, 1); });
