// What an officer can order his squad to do, by himself or in the player's name.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim, DT } from '../js/sim/sim.js';
import { spawnMonster } from '../js/sim/monsters.js';
import { HQ, coast } from '../js/sim/map.js';
import { WAIT } from '../js/sim/data.js';
import { cannot, now, tell } from '../js/sim/orders.js';
import { take } from '../js/sim/soldiers.js';
import { toward } from '../js/sim/speak.js';

const quiet = (seed = 3) => { const sim = new Sim({ seed, plain: true }); sim.waves = []; sim.phase = 'night'; sim.phaseT = sim.len = 1e4; sim.soldiers.length = 0; sim.lightAt = () => 1; return sim; };
const run = (sim, s, each) => { for (let i = 0; i < s / DT; i++) { sim.step(DT); if (each?.(sim)) return i * DT; sim.events.length = 0; } return s; };
const beast = (sim, k, x, z, still = true) => { const m = spawnMonster(sim, k, x, z); m.rise = -1; m.out = true; if (still) m.def = { ...m.def, speed: 0 }; return m; };
/** An officer with n men who have found their places. There are no guns to serve, which would draw them away. */
const squad = (n = 6, x = -88, z = 0) => { const sim = quiet(); sim.structs = sim.structs.filter((s) => !s.def.gun && !s.def.roof); sim._restruct(); const o = sim._soldier('officer', x - 12, z), L = Array.from({ length: n }, (_, i) => sim._soldier('rifle', x, z - n * 0.8 + i * 1.6)); o.smoke = o.bang = 0; run(sim, 0.2); o.squad.ready = true; o.squad.line = { x, z }; run(sim, 20); assert.ok(o.squad.men.length >= n - 1, `${o.squad.men.length} men`); return { sim, o, S: o.squad, L }; };
const middle = (S) => S.men.reduce((a, m) => a + m.x, 0) / S.men.length;

test('hold: nobody gives up his place where they would have run, and the same order again takes it back', () => {
  const broke = (hold) => { const { sim, o, S } = squad(); S.backT = 1e9; S.stand = -1e9; if (hold) assert.equal(tell(sim, [o], 'hold'), ''); else S.stand = 1e9 - 1, S.told.move = null; const run0 = new Set(); if (!hold) { S.stand = 0; o.squad.men.forEach((m) => { m.led = null; }); o.squad.men = []; o.k = 'medic'; sim.soldiers.splice(sim.soldiers.indexOf(o), 1); } const L = sim.soldiers.filter((m) => m.k === 'rifle'); for (const m of L) for (let i = 0; i < 9; i++) { const q = beast(sim, 'drowned', m.x + 5 + (i % 3) * 0.6, m.z - 2 + (i % 5)); q.hp = q.max = 1e5; } run(sim, 5, () => { for (const m of L) if (m.back > 0) run0.add(m.id); }); return run0.size; };
  assert.equal(broke(true), 0); assert.ok(broke(false) >= 3, 'without an officer they do run');
  const { sim, o, S } = squad(); tell(sim, [o], 'hold'); assert.equal(now(S, sim.t).move, 'hold'); run(sim, 20); assert.equal(now(S, sim.t).move, 'hold', 'it stands until it is taken back'); tell(sim, [o], 'hold'); assert.equal(S.told.move, null); run(sim, 1); assert.equal(now(S, sim.t).move, null);
});

test('hold: an engineer does not go off to mend something, and who is on his way up a tower goes on up', () => {
  for (const hold of [false, true]) { const { sim, o, S } = squad(), e = sim._soldier('engineer', S.men[0].x - 2, S.men[0].z); run(sim, 6); assert.equal(e.led, o); if (hold) tell(sim, [o], 'hold'); const w = sim._put('pak40', e.x - 26, e.z, 1.57, 1); sim._restruct(); sim.hitStruct(w, 1e6); run(sim, 5); assert.equal(e.job === sim.broken[0], !hold, hold ? 'he stays' : 'he would have gone'); }
  const { sim, o, S } = squad(), t = sim._put('tower', S.x + 6, S.z + 14, 0, 1); sim._restruct(); const m = S.men[0], p = sim.posts.find((q) => q.s === t); sim._release(m); m.order = null; take(sim, m, p); assert.ok(run(sim, 20, () => !!m.stair) < 20, 'he has begun to climb'); tell(sim, [o], 'hold'); run(sim, 16); assert.ok(m.at && m.post === p, 'he is up there');
});

test('hold: the command post does not call these men away', () => {
  const { sim, o, S } = squad(); tell(sim, [o], 'hold'); const at = S.men.map((m) => [m, m.x, m.z]); for (let i = 0; i < 24; i++) { const q = beast(sim, 'drowned', -50, 95 + (i % 6)); q.hp = q.max = 1e5; } run(sim, 25); for (const [m, x, z] of at) assert.ok(Math.hypot(m.x - x, m.z - z) < 3, `${m.name} went ${Math.hypot(m.x - x, m.z - z).toFixed(0)} m`);
});

test('back and up: the whole squad goes one bound together and stays there', () => {
  for (const [k, dir] of [['back', -1], ['up', 1]]) for (const sent of [false, true]) {
    const { sim, o, S } = squad(6, -60); if (sent) { sim.order([o], -60, 20); run(sim, 15); } const from = middle(S), n = S.men.length; assert.equal(tell(sim, [o], k), ''); run(sim, 14); const d = (middle(S) - from) * dir; assert.ok(d > 9 && d < 34, `${k}${sent ? ' after being sent' : ''}: ${d.toFixed(0)} m`); assert.equal(S.men.length, n, 'nobody is lost on the way'); const at = middle(S); run(sim, 20); assert.ok(Math.abs(middle(S) - at) < 7, `${k}: they stay, ${(middle(S) - at).toFixed(0)} m`); assert.ok(o.x < middle(S), 'he comes along behind them');
  }
});

test('no order without men, none back into the command post, none into the sea', () => {
  const sim = quiet(), o = sim._soldier('officer', -100, 0); run(sim, 1); assert.equal(cannot(sim, o, 'hold'), 'men'); assert.equal(tell(sim, [o], 'hold'), 'men'); const { sim: s2, o: a, S } = squad(); S.men.forEach((m) => { m.x = HQ.x + 34; }); assert.equal(cannot(s2, a, 'back'), 'back'); assert.equal(cannot(s2, a, 'up'), ''); S.men.forEach((m) => { m.x = coast(m.z) - 20; }); assert.equal(cannot(s2, a, 'up'), 'up');
});

test('focus: all of them at the one the player has picked, even a small one, and after it at the next', () => {
  const { sim, o, S } = squad(6, -66); const X = S.x; const L = []; for (let i = 0; i < 9; i++) { const q = beast(sim, 'drowned', X + 32, S.z - 12 + i * 3); q.hp = q.max = 1e5; L.push(q); } run(sim, 3); const q = L[7], on = () => S.men.filter((m) => m.target === q).length, can = S.men.filter((m) => sim.sees(m.x, m.y + 1.3, m.z, q.x, q.y + q.def.h * 0.75, q.z, 6)).length, before = on(); tell(sim, [o], 'focus', q); run(sim, 2.5); assert.ok(can > 2 && on() >= can && on() > before, `${on()} of ${can} who see it, ${before} before`);
  q.hp = 1; run(sim, 6, () => q.dead); assert.ok(q.dead); run(sim, 2); assert.equal(now(S, sim.t).fire, 'focus'); assert.ok(S.mark && S.mark !== q, 'he picks the next one himself');
});

test('free: everybody picks his own, even with a large one there', () => {
  const { sim, o, S } = squad(6, -66); const big = beast(sim, 'butcher', S.x + 34, S.z + 8); big.hp = 1e5; for (let i = 0; i < 9; i++) { const q = beast(sim, 'drowned', S.x + 26, S.z - 12 + i * 3); q.hp = q.max = 1e5; } run(sim, 4); assert.equal(now(S, sim.t).fire, 'focus', 'by himself he points at the large one'); tell(sim, [o], 'free'); run(sim, 3); assert.equal(S.mark, null); assert.ok(new Set(S.men.map((m) => m.target)).size >= 4, 'many targets');
});

test('wait: not a shot until they are close, then all at once and with care', () => {
  const { sim, o, S } = squad(); const q = beast(sim, 'drowned', S.x + 50, S.z), r = [beast(sim, 'drowned', S.x + 52, S.z + 3), beast(sim, 'drowned', S.x + 52, S.z - 3)]; tell(sim, [o], 'wait'); const n = sim.stats.shots; run(sim, 8); assert.equal(sim.stats.shots, n, 'they hold their fire'); assert.ok(S.men.some((m) => m.target), 'but they have picked somebody'); [q, ...r].forEach((e, i) => { e.x = S.x + WAIT.r - 5 + i; }); run(sim, 2); assert.ok(sim.stats.shots >= n + 4, `${sim.stats.shots - n} shots`); assert.equal(S.told.fire, null, 'the order is done'); assert.ok(S.salvo > sim.t);
});

test('orders lapse at daybreak, and with "act freely"', () => {
  const { sim, o, S } = squad(); tell(sim, [o], 'hold'); tell(sim, [o], 'wait'); sim.free([o]); assert.deepEqual([S.told.move, S.told.fire], [null, null]); tell(sim, [o], 'hold'); tell(sim, [o], 'free'); beast(sim, 'drowned', 40, 100); sim.phaseT = 0.05; run(sim, 1); assert.equal(sim.phase, 'dawn'); assert.deepEqual([S.told.move, S.told.fire], [null, null]);
});

test('by himself he tells them to stand when they are hard pressed, and to go back when there are too many', () => {
  const { sim, S } = squad(8, -70); const n = S.men.length, put = (k) => { sim.monsters.length = 0; for (let i = 0; i < k * (6 + 2.2 * n); i++) { const q = beast(sim, 'drowned', S.x + 5 + (i % 5), S.z - 6 + (i % 12)); q.hp = q.max = 1e5; } }; put(0.8); run(sim, 1.2); assert.equal(now(S, sim.t).move, 'hold'); const x = S.x; put(1.3); run(sim, 1.2); assert.equal(now(S, sim.t).move, 'back'); assert.ok(S.x < x - 8);
});

test('rally: all of them come to where he stands, stay there, and hold that place if told to', () => {
  const { sim, o, S } = squad(); const at = [o.x, o.z], off = () => S.men.map((m) => Math.hypot(m.x - at[0], m.z - at[1])); assert.ok(Math.max(...off()) > 9); assert.equal(tell(sim, [o], 'rally'), ''); const n = S.men.length; run(sim, 12); assert.ok(Math.max(...off()) < 8, off().map((d) => d.toFixed(0)).join(' ')); assert.ok(Math.hypot(o.x - at[0], o.z - at[1]) < 2, 'he waits for them'); run(sim, 15); assert.equal(S.men.length, n); assert.ok(Math.max(...off()) < 8);
  const late = sim._soldier('rifle', at[0] - 14, at[1]); run(sim, 8); assert.equal(late.led, o); assert.ok(Math.hypot(late.x - at[0], late.z - at[1]) < 8, 'who joins later comes too'); tell(sim, [o], 'hold'); run(sim, 5); assert.ok(Math.max(...off()) < 8 && S.men.every((m) => m.order)); tell(sim, [o], 'hold'); assert.ok([o, ...S.men].every((m) => !m.order), 'and are free again'); tell(sim, [o], 'rally'); sim.order([o], -60, 30); assert.equal(S.told.move, null); run(sim, 14); assert.ok(S.men.every((m) => Math.hypot(m.x + 60, m.z - 30) < 10), 'being sent somewhere ends it');
});

test('rally when the player is the officer: they keep up with him, and go back when he is himself again', () => {
  const { sim, o, S } = squad(); sim._release(o); Object.assign(o, { hero: true, goal: null, path: null, order: null }); sim.hero = o; sim.input = { tap: {} }; assert.equal(tell(sim, [o], 'rally'), ''); run(sim, 9); const off = () => Math.max(...S.men.map((m) => Math.hypot(m.x - o.x, m.z - o.z))); assert.ok(off() < 9, `${off().toFixed(0)} m`); o.x += 24; o.z += 6; run(sim, 9); assert.ok(off() < 9, `after he has moved: ${off().toFixed(0)} m`); o.hero = false; sim.hero = null; run(sim, 1.2); assert.equal(S.told.move, null); assert.ok([o, ...S.men].every((m) => !m.order));
});

test('he calls a place by its name: the trench when they fall back to one, the sea wall when they are sent there', () => {
  const sim = quiet(), w = sim.map.walls[5], [x, z] = sim.map.trenches[0][2]; assert.equal(toward(sim, 'lead', w.x, w.z), 'towall'); assert.equal(toward(sim, 'onward', w.x - 30, w.z), 'onward'); assert.equal(toward(sim, 'fallback', x, z), 'totrench'); assert.equal(toward(sim, 'fallback', w.x, w.z), 'fallback'); assert.equal(toward(sim, 'stand', w.x, w.z), 'stand');
});
