// Promotion: a hundred small creatures for the first step and more for every further one, big ones count for more, nights count too, and a rank is worth something.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim } from '../js/sim/sim.js'; import { buildMap } from '../js/sim/map.js'; import { MONSTERS } from '../js/sim/data.js'; import { spawnMonster } from '../js/sim/monsters.js'; import { strays } from '../js/sim/hero.js'; import { hands, scare } from '../js/sim/morale.js';
import { CARRY, COOL, NIGHT, SKILL, STEPS, TOP, ahead, earn, grade, points, rankOf, worth } from '../js/sim/rank.js'; import { line } from '../js/sim/roster.js';
const map = buildMap(1944), make = (o = {}) => new Sim({ plain: true, map, ...o }), kill = (s, m, k, n = 1) => { for (let i = 0; i < n; i++) s.kill(spawnMonster(s, k, 60, 0), m); }, twice = (s) => JSON.parse(JSON.stringify(s.save()));

test('a hundred small ones make the first step, and every further one takes more than the one before', () => {
  const s = make(), m = s.soldiers[0]; kill(s, m, 'drowned', 99); assert.equal(m.rank, 0); assert.deepEqual(ahead(s, m), [99, 100]); s.events.length = 0; kill(s, m, 'runner'); assert.equal(m.rank, 1); assert.equal(s.events.filter((e) => e.t === 'promoted').length, 1); assert.equal(m.kills, 100); assert.deepEqual(s.stats.rose, { [m.name]: 1 });
  for (let i = 2; i <= TOP; i++) assert.ok(STEPS[i] - STEPS[i - 1] > STEPS[i - 1] - STEPS[i - 2]); earn(s, m, 5000); assert.equal(m.rank, TOP); assert.equal(ahead(s, m), null);
});
test('the bigger the creature, the more it counts for, and the greatest make a whole step', () => {
  for (const k of ['drowned', 'runner', 'hound']) assert.equal(worth(MONSTERS[k]), 1, k); assert.equal(worth(MONSTERS.brute), 10); assert.equal(worth(MONSTERS.leviathan), STEPS[1]); const s = make(), m = s.soldiers[0]; kill(s, m, 'brute', 10); assert.equal(m.rank, 1); const q = s.soldiers[1]; s.kill(spawnMonster(s, 'leviathan', 60, 0), q); assert.equal(q.rank, 1);
});
test('nights lived through count, and so do men carried in', () => {
  const s = make(), m = s.soldiers[0]; m.xp = STEPS[1] - NIGHT; grade(s, m); assert.equal(m.rank, 0); s._win(); assert.equal(m.rank, 1, 'on the morning after'); assert.ok(s.stats.rose[m.name]); const p = points(s, m); s.nextNight(); assert.equal(points(s, m), p, 'once, not twice'); assert.equal(s.stats.rose, undefined, 'the next night has promotions of its own'); assert.ok(CARRY > 0 && CARRY < NIGHT);
});
test('whoever has risen hits more often and is harder to frighten', () => {
  for (let i = 1; i <= TOP; i++) assert.ok(COOL[i] < COOL[i - 1] && SKILL[i] > SKILL[i - 1]); assert.equal(COOL[0], 1); assert.equal(SKILL[0], 1); const s = make(), [a, b] = s.soldiers.filter((m) => m.k === 'rifle'); for (const m of [a, b]) Object.assign(m, { bond: 0, fear: 0, led: null }); earn(s, a, STEPS[TOP]); scare(s, a, 0.3); scare(s, b, 0.3); assert.ok(Math.abs(a.fear / b.fear - COOL[TOP]) < 1e-6); assert.ok(strays(s, a) < strays(s, b) * 0.85, 'the player feels it too');
  assert.ok(hands(s, a) / hands(s, b) > SKILL[TOP], 'after the same fright his hand is the steadier by more than his skill'); a.fear = b.fear = 0; assert.ok(Math.abs(hands(s, a) / hands(s, b) - SKILL[TOP]) < 1e-9); s.gloom = 1; assert.ok(hands(s, a) < SKILL[TOP] && hands(s, a) > hands(s, b), 'a bad night weighs on him as well, and he is still the better shot'); a.fear = b.fear = 0; scare(s, a, 0.1); scare(s, b, 0.1); assert.ok(a.fear > 0 && a.fear < b.fear);
});
test('a rank comes back from the save, and older saves go by the kills', () => {
  const s = make(), m = s.soldiers[0]; s.night = 3; kill(s, m, 'brute', 24); const k = twice(s), b = make({ save: k }); assert.equal(b.soldiers[0].rank, m.rank); assert.equal(b.soldiers[0].skill, SKILL[m.rank]); assert.deepEqual(b.soldiers.map(line), s.soldiers.map(line)); assert.equal(b.events.filter((e) => e.t === 'promoted').length, 0); k.men = k.men.map((q) => q.slice(0, 7)); k.men[0][6] = 120; assert.equal(make({ save: k }).soldiers[0].rank, 1);
});
test('officers have their commission, and the crew of a tank share what it kills', () => {
  const s = make(), o = s._soldier('officer', -90, 0); earn(s, o, 9999); assert.equal(o.rank, 0); assert.equal(ahead(s, o), null); assert.equal(rankOf({ k: 'officer', xp: 9999, since: 0 }, 5), 0); const crew = s.soldiers.filter((m) => m.k === 'rifle').slice(0, 5), v = { u: {}, k: 'panzer', vehicle: true, crew, kills: 0 }; s.kill(spawnMonster(s, 'brute', 60, 0), v); assert.ok(crew.every((m) => Math.abs(m.xp - 2) < 1e-9)); assert.equal(v.kills, 1);
});
