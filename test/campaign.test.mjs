// The twenty nights, the creatures that came with them, snipers, flak towers, grenades, and what comrades are worth.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { Sim, DT } from '../js/sim/sim.js';
import { spawnMonster } from '../js/sim/monsters.js';
import { NIGHTS, LAST, STAND, TECH, MONSTERS, AID, CARDS, helped, nightPlan } from '../js/sim/data.js';
import { nerves, scare, swamped } from '../js/sim/morale.js';
import { RADIO } from '../js/lines.js';
import { HQ, coast } from '../js/sim/map.js';

const HQ_YAW = Math.PI / 2;
const quiet = (seed = 3) => { const sim = new Sim({ seed, plain: true }); sim.waves = []; sim.phase = 'night'; sim.phaseT = sim.len = 1e4; sim.soldiers.length = 0; sim.lightAt = () => 1; sim.doom.man = sim.doom.car = 0; return sim; };
const run = (sim, s, each) => { for (let i = 0; i < s / DT; i++) { sim.step(DT); each?.(sim); sim.events.length = 0; } };
const beast = (sim, k, x, z) => { const m = spawnMonster(sim, k, x, z); m.rise = -1; m.out = true; return m; };
const crewed = (sim, k, x, z, kind = 'rifle') => { const s = sim._put(k, x, z, HQ_YAW, 1); sim._restruct(); for (const p of sim.posts.filter((q) => q.s === s && (q.crew >= 0 || !s.def.gun))) { const m = sim._soldier(kind, p.x, p.z); m.post = p; p.by = m.id; m.at = true; m.y = p.y; } return s; };

test('twenty nights, each fuller than the last few, with something new on most of them', () => {
  assert.equal(NIGHTS.length, 20); assert.equal(LAST, 19); const n = (i) => nightPlan(i).w.reduce((a, w) => a + w[1], 0), hp = (i) => nightPlan(i).w.reduce((a, w) => a + w[1] * MONSTERS[w[0]].hp, 0) * nightPlan(i).hard;
  assert.ok(n(LAST) > 2000, `${n(LAST)} on the last night`); for (let i = 5; i < 20; i++) assert.ok(hp(i) > hp(i - 5), `night ${i + 1} is harder than night ${i - 4}`); assert.ok(NIGHTS.filter((q) => q.new.length).length >= 14); assert.ok(Object.keys(TECH).length >= 36);
});

test('the first three nights are for learning, after that they take more killing, but never hit the works harder for it', () => {
  for (let i = 0; i < 3; i++) assert.equal(nightPlan(i).grit ?? 1, 1, `night ${i + 1}`); assert.ok(NIGHTS.slice(3).filter((q) => q.grit > 1).length >= 12);
  const [a, b] = [1, 1.3].map((grit) => { const sim = quiet(); let hp = 0, m; for (let i = 0; i < 400; i++) { m = spawnMonster(sim, 'drowned', 60, 0, 2, grit); hp += m.max; } assert.equal(m.hard, 2, 'what its blows do to a wall'); assert.equal(m.grit, grit, 'and what it brings forth is like itself'); return hp; }); assert.ok(Math.abs(b / a - 1.3) < 0.05, `${b / a}`);
  const sim = new Sim({ seed: 3 }); sim.night = 7; sim.beginPrep(); sim.startNight(); for (let i = 0; i < 40; i++) sim.step(DT); assert.ok(sim.monsters.length && sim.monsters.every((m) => m.grit === NIGHTS[7].grit), 'those of the night have it');
});

test('a hound leaps over sandbags to get at a man', () => {
  const sim = quiet(); for (const z of [-5, 0, 5]) sim._put('bags', -36, z, HQ_YAW, 1); sim._restruct(); const m = sim._soldier('rifle', -42, 0); m.hp = m.max = 1e5; m.arm.mag = m.arm.mags = 0; m.order = { x: -42, z: 0, cx: -42, cz: 0 }; beast(sim, 'hound', -22, 0).hp = 1e6; let high = 0; run(sim, 12, () => { for (const q of sim.monsters) high = Math.max(high, q.hopY || 0); }); assert.ok(high > 0.8, 'off the ground'); assert.ok(m.hp < m.max, 'and catches him as he runs');
});

test('the crawler and the howler are gone from the sea, and nothing is left of them in the game', () => {
  for (const k of ['crawler', 'howler']) { assert.ok(!MONSTERS[k], k); for (const f of [`models/${k}.bin`, `models/${k}.webp`, `icons/k-${k}.webp`]) assert.ok(!existsSync(new URL(`../assets/${f}`, import.meta.url)), f); }
  for (let n = 0; n < 40; n++) for (const [k] of nightPlan(n).w) assert.ok(MONSTERS[k], `${k} on night ${n + 1}`); for (const [k] of [...STAND.w, ...STAND.over]) assert.ok(MONSTERS[k], k); for (const d of Object.values(MONSTERS)) assert.ok(!d.brood || MONSTERS[d.brood.k]);
});

test('every creature comes a night earlier than it used to, and from the seventh night on no night is without urchins', () => {
  const first = {}; for (let n = 0; n < 30; n++) for (const k of nightPlan(n).new) first[k] ??= n + 1;
  assert.deepEqual(first, { drowned: 1, bloater: 2, runner: 2, stalker: 3, hound: 4, brute: 5, mantis: 6, urchin: 7, ripper: 8, leviathan: 9, ray: 10, worm: 11, butcher: 12, goonch: 13, coat: 13, matron: 14, hermit: 17, kraken: 18, eel: 20, jelly: 21, mound: 22 });
  for (let n = 0; n < 40; n++) assert.equal(nightPlan(n).w.some((w) => w[0] === 'urchin'), n >= 6, `night ${n + 1}`);
});

test('the generators that keep the lamps alight under lightning are sold once the eel is known, not before', () => {
  const sim = new Sim({ seed: 3 }); sim.merit = 9; for (const [n, why] of [[0, 'late'], [LAST - 1, 'late'], [LAST, ''], [LAST + 3, '']]) { sim.night = n; assert.equal(sim.canLearn('power'), why, `night ${n + 1}`); } assert.ok(NIGHTS[TECH.power.from].new.includes('eel'));
});

test('a butcher passes the men by and goes for the works', () => {
  const sim = quiet(); const s = sim._put('casemate', -44, 0, HQ_YAW, 1); sim._restruct(); for (const z of [-9, 9]) { const m = sim._soldier('rifle', -30, z); m.hp = m.max = 1e5; m.arm.mag = m.arm.mags = 0; m.order = { x: -30, z, cx: -30, cz: z }; } const q = beast(sim, 'butcher', -16, 0); q.hp = 1e6; run(sim, 14); assert.ok(s.hp < s.max, 'the bunker is being torn down');
});

test('a flak tower takes what flies first, and brings it down', () => {
  const sim = quiet(); sim.fliers = true; const s = crewed(sim, 'flaktower', -60, 0); for (let i = 0; i < 6; i++) { const r = beast(sim, 'ray', -10 + i * 2, -10 + i * 4); r.air = MONSTERS.ray.fly; } for (let i = 0; i < 6; i++) beast(sim, 'drowned', -30, -8 + i * 3).hp = 1e6; const first = []; run(sim, 25, () => { for (const m of sim.soldiers) if (m.post?.crew === 0 && m.target) first.push(m.target.k); }); assert.ok(first.slice(0, 40).filter((k) => k === 'ray').length > 30, `${first.length}: ${first.slice(0, 40).join()}`); assert.ok(sim.stats.by.ray >= 3, `${sim.stats.by.ray} of 6 down`); void s;
});

test('a sniper picks the dangerous one out of the crowd', () => {
  const sim = quiet(); sim.tech.sniper = 1; const m = sim._soldier('sniper', -70, 0); for (let i = 0; i < 10; i++) beast(sim, 'drowned', -20, -9 + i * 2).hp = 1e6; const h = beast(sim, 'coat', -8, 3); h.hp = 1e6; const seen = {}; run(sim, 6, () => { if (m.target) seen[m.target.k] = (seen[m.target.k] || 0) + 1; }); assert.ok((seen.coat || 0) > (seen.drowned || 0), JSON.stringify(seen));
});

test('grenades fly into a crowd, and only so many of them', () => {
  const sim = quiet(); sim.tech.nades = 1; for (const z of [-3, 0, 3]) { const m = sim._soldier('rifle', -40, z); m.hp = m.max = 1e6; m.order = { x: -40, z, cx: -40, cz: z }; } for (let i = 0; i < 14; i++) beast(sim, 'drowned', -18 + (i % 4), -3 + (i % 5) * 1.4); let thrown = 0; run(sim, 25, () => { for (const e of sim.events) void e; for (const q of sim.shells) if (q.k === 'nade' && !q.seen) { q.seen = 1; thrown++; } if (sim.monsters.length < 9) for (let i = 0; i < 8; i++) beast(sim, 'drowned', -18 + (i % 4), -3 + (i % 5) * 1.4); }); assert.ok(thrown >= 1 && thrown <= 3, `${thrown} thrown`);
});

test('men who stand together keep their nerve, a man alone loses his', () => {
  const after = (n) => { const sim = quiet(), set = []; for (let i = 0; i < n; i++) { const m = sim._soldier('rifle', -40, i * 2.5); m.hp = m.max = 1e6; m.arm.mag = m.arm.mags = 0; set.push(m); } run(sim, 0.5); for (const m of set) nerves(sim, m, 99); for (const m of set) { m.fear = 0; scare(sim, m, 0.4); } const hit = set[0].fear; for (const m of set) m.thinkT = 99; run(sim, 2); return [hit, set[0].fear]; }, [a, a2] = after(1), [b, b2] = after(5);
  assert.ok(b < a * 0.7, `the same blow frightens him less in company: ${b} against ${a}`); assert.ok(b - b2 > (a - a2) * 1.5, 'and he recovers sooner'); assert.ok(swamped({ hp: 10, max: 10, bond: 0 }, 8) && !swamped({ hp: 10, max: 10, bond: 1 }, 8), 'and holds against more of them');
});

test('a man alone with something coming panics; the fall of a friend shakes those beside him', () => {
  const sim = quiet(), m = sim._soldier('rifle', -40, 0); for (let i = 0; i < 30; i++) nerves(sim, m, 7); assert.ok(m.fear > 0.6); assert.equal(nerves(sim, m, 5), 'alone', 'he runs');
  const S = quiet(), men = [0, 2, 4].map((z) => S._soldier('rifle', -40, z)), far = S._soldier('rifle', -40, 60); S.step(DT); S.hitMan(men[1], 1e6); assert.ok(men[0].fear > 0.08 && men[2].fear > 0.08); assert.equal(far.fear, 0);
});

/** A sim one tick before daybreak of a night, with a few creatures that nothing can kill. */
const before = (night) => { const sim = quiet(); sim.night = night; sim.len = 100; sim.phaseT = 0.01; for (let i = 0; i < 5; i++) beast(sim, 'drowned', 60, i * 3).hp = 1e6; return sim; };

test('at daybreak of the last night they do not stop: two more minutes that nobody is told of, then the victory', () => {
  const sim = before(LAST), m = sim._soldier('rifle', -20, 0); sim.hitMan(m, 1e6); m.bleed = 1e6; assert.equal(sim.wounded.length, 1); const saved = sim.stats.saved, said = [], told = []; const look = () => { for (const e of sim.events) { if (e.t === 'stand') told.push('stand'); if (e.t === 'radio') said.push([e.k, sim.stand ? Math.round(sim.len - sim.phaseT) : -1]); } sim.events.length = 0; };
  for (let i = 0; i < 4; i++) { sim.step(DT); look(); } assert.equal(sim.phase, 'night', 'the fight goes on'); assert.deepEqual(told, ['stand']); assert.equal(STAND.len, 120); let most = 0; for (const q of sim.monsters) q.hp = 1e6;
  for (let i = 0; i < 119 / DT; i++) { sim.step(DT); look(); for (const q of sim.monsters) { q.x = Math.max(q.x, 40); most = Math.max(most, sim.monsters.length); } if (i === Math.round(30 / DT)) assert.ok(sim.monsters.length > 40, `more of them come: ${sim.monsters.length}`); }
  assert.equal(sim.phase, 'night', 'not a second early'); assert.ok(sim.light.ambient > 0.99, 'broad daylight'); assert.ok(most > 200, `${most}`); assert.equal(said.filter((e) => e[0] === 'stand').length, 1, 'the command post says once that they are not stopping'); for (const L of RADIO.stand) for (const w of L) assert.doesNotMatch(w, /\d|phút|giây|minute|second|longer/i, 'and not how long it will last: nobody there knows');
  const sky = sim.sky(); assert.equal(sky.rain, 0, 'the rain has gone'); assert.ok(sim.bank.x > 104, 'and what mist is left lies on the sea');
  for (let i = 0; i < 2 / DT; i++) sim.step(DT); assert.equal(sim.phase, 'won'); assert.equal(sim.stats.saved, saved + 1, 'the wounded are reached in time'); assert.ok(sim.monsters.length, 'the last of them are still there for the bombers'); const hp = sim.hq.hp; sim.hitStruct(sim.hq, 500); assert.equal(sim.hq.hp, hp, 'nothing can take the victory back');
  sim.nextNight(); assert.equal(sim.relief, false, 'the nights after it are ordinary again'); assert.equal(sim.stand, null); assert.equal(sim.phase, 'prep');
});

test('whoever loses the command post in those two minutes has lost', () => {
  const sim = before(LAST); run(sim, 40); assert.equal(sim.phase, 'night'); sim.hitStruct(sim.hq, 1e6); run(sim, 1); assert.equal(sim.phase, 'lost');
});

test('on every other night daybreak is the end of it, and the wounded still have to be fetched', () => {
  const sim = before(4), m = sim._soldier('rifle', -20, 0); sim.hitMan(m, 1e6); for (let i = 0; i < 4; i++) sim.step(DT); assert.equal(sim.phase, 'dawn'); assert.ok(!sim.stand); const n = sim.monsters.length; run(sim, 5); assert.ok(sim.monsters.length <= n, 'no more of them');
});

test('those who come after daybreak are known by then, and those who rise late fill the sea without getting as far as the command post', () => {
  const met = new Set(NIGHTS.flatMap((q) => q.new)); for (const [k, n, a, b] of STAND.w) { assert.ok(met.has(k), k); assert.ok(n > 0 && a < b && b <= 1, k); } for (const [k, n] of STAND.over) { assert.ok(met.has(k) && n > 0, k); assert.ok(!MONSTERS[k].boss, k); }
  for (const [k, , a] of STAND.w.filter((w) => w[2] >= 0.5)) assert.ok((1 - a) * STAND.len * MONSTERS[k].speed * 1.14 < coast(0) + 124 - HQ.x, `${k}: the fight is decided by those before it`);
});

test('on the last morning they never stop coming out of the sea, more and bigger ones towards the end, until the first bomb falls', () => {
  const sim = before(LAST); sim.step(DT); sim.step(DT); assert.ok(sim.stand); let last = sim.id; const count = (t) => { let n = 0, big = 0; for (let i = 0; i < t / DT; i++) { sim.step(DT); for (const m of sim.monsters) if (m.id >= last) { n++; if (m.def.hp > 1000) big++; } last = sim.id; sim.monsters.length = 0; } return [n, big]; };
  const L = []; for (let i = 0; i < 29; i++) L.push(count(4)); assert.equal(sim.phase, 'night'); for (const [i, [n]] of L.entries()) assert.ok(n >= 6, `${n} in the four seconds from ${i * 4}`); const sum = (a, b, k) => L.slice(a, b).reduce((n, w) => n + w[k], 0);
  assert.ok(sum(22, 29, 0) > 2 * sum(0, 7, 0), `${sum(0, 7, 0)} at first, ${sum(22, 29, 0)} at last`); assert.ok(sum(20, 29, 1) >= 10, `${sum(20, 29, 1)} big ones`);
  count(4.5); assert.equal(sim.phase, 'won'); for (let i = 0; i < 10; i++) { const [n] = count(3); assert.ok(n >= 20, `${n} while the bombers are on their way`); }
  sim.blast(40, 0, 0, 5, 10, { k: 'bomb', from: [-100, 0] }); assert.ok(count(2)[0] > 10, 'a bomb of our own plane changes nothing'); sim.blast(40, 0, 0, 5, 10, { k: 'bomb' }); assert.equal(count(5)[0], 0, 'now it is over');
  sim.nextNight(); assert.equal(sim.bombed, false); assert.equal(sim.tide, null);
});

test('an upgrade bought in the evening, with the creatures of the night known, counts for that night', () => {
  const sim = new Sim({ seed: 3 }); sim.night = 4; sim.beginPrep(); sim.merit = 30; const men = sim.soldiers.filter((m) => m.k === 'rifle'), before = men[0].max; assert.equal(sim.phase, 'prep');
  assert.equal(sim.learn('vigor'), ''); for (const m of men) { assert.ok(m.max > before, 'more to lose'); assert.equal(m.hp, m.max, 'and all of it from the start'); }
  const field = sim._put('mines', -30, 0, HQ_YAW, 1); sim._layMines(field); const n = field.mines.length; for (const m of field.mines.slice(0, 3)) m.live = false; while (sim.lvl('sappers') < 2) assert.equal(sim.learn('sappers'), ''); assert.equal(field.mines.filter((m) => m.live !== false).length, n, 'the field is laid afresh');
  const kept = new Sim({ seed: 3, save: JSON.parse(JSON.stringify(sim.save())) }); assert.equal(kept.lvl('vigor'), 0, 'whoever plays the night again chooses again'); assert.equal(kept.merit, 30);
});

test('a night played again starts with the merit of that evening unspent, and with the upgrades of earlier nights', () => {
  const again = (sim) => new Sim({ seed: 3, save: JSON.parse(JSON.stringify(sim.save())) }), sim = new Sim({ seed: 3 }); sim.night = 2; sim.merit = 9; sim.beginPrep(); sim.learn('hq'); sim.learn('walls'); sim.phase = 'won'; sim.reward = { gold: 0, merit: 4 }; sim.nextNight(); const merit = sim.merit, held = JSON.stringify(sim.tech);
  for (const k of ['walls', 'vigor', 'halftrack']) assert.equal(sim.learn(k), '', k); assert.ok(sim.merit < merit); let back = again(sim); assert.equal(back.merit, merit); assert.equal(JSON.stringify(back.tech), held); assert.equal(back.night, 3);
  assert.equal(back.canUndo('walls'), 'old', 'what was chosen on an earlier night stays'); assert.equal(back.loose, 0); assert.equal(back.learn('mortar'), '', 'something else this time'); back = again(back); assert.equal(back.merit, merit); assert.equal(back.lvl('mortar'), 0, 'as often as one likes');
});

test('every time a night is lost one card goes into the next try: merit, gold or nothing', () => {
  const sim = new Sim({ seed: 3 }); sim.night = 13; sim.gold = 200; sim.merit = 1; sim.beginPrep(); const eve = JSON.parse(JSON.stringify(sim.save())), lose = (s, card) => helped({ ...s, due: 1 }, card); assert.deepEqual(CARDS, ['merit', 'gold', 'skip']); assert.equal(AID.merit, 1);
  for (let n = 0; n < LAST; n++) assert.ok(AID.gold(n) > 0 && AID.gold(n + 1) > AID.gold(n) && Number.isInteger(AID.gold(n)), `night ${n + 1}`);
  assert.deepEqual(lose(eve, 'merit'), { ...eve, merit: 2 }); assert.deepEqual(lose(eve, 'gold'), { ...eve, gold: 200 + AID.gold(13) }); assert.deepEqual(lose(eve, 'skip'), eve); assert.deepEqual(lose(eve, 'hq'), eve, 'there is no other card'); assert.deepEqual(helped(eve, 'gold'), eve, 'no card without a night lost');
  const back = new Sim({ seed: 3, save: lose(lose(lose(eve, 'gold'), 'gold'), 'merit') }); assert.equal(back.gold, 200 + 2 * AID.gold(13), 'it adds up'); assert.equal(back.merit, 2); assert.ok(!('due' in back.save()));
});

test('a campaign put aside in the evening comes back with what had been chosen, and it can still be changed', () => {
  const sim = new Sim({ seed: 3 }); sim.night = 2; sim.merit = 30; sim.beginPrep(); sim.learn('walls'); sim.phase = 'won'; sim.reward = { gold: 0, merit: 0 }; sim.nextNight(); const full = sim.merit; for (const k of ['halftrack', 'panzer', 'walls', 'hq', 'hq']) assert.equal(sim.learn(k), '', k);
  const put = (picks) => new Sim({ seed: 3, save: JSON.parse(JSON.stringify({ ...sim.save(), picks })) }), back = put({ panzer: 1, ...sim.fresh }); assert.deepEqual(back.tech, sim.tech, 'whatever order they are noted in'); assert.equal(back.merit, sim.merit); assert.deepEqual({ ...back.fresh }, { ...sim.fresh });
  assert.equal(back.undo('panzer'), ''); for (const k of ['halftrack', 'walls', 'hq', 'hq']) assert.equal(back.undo(k), '', k); assert.equal(back.merit, full, 'not a point lost or won'); assert.equal(back.canUndo('walls'), 'old');
  const odd = put({ hq: 99, gone: 1 }); assert.ok(odd.merit >= 0); assert.equal(odd.lvl('hq'), TECH.hq.late, 'never more than is open that night');
});

test('a campaign kept by an older version may change upgrades worth one night, since it does not know which are the newest', () => {
  const sim = new Sim({ seed: 3 }); sim.night = 10; const s = JSON.parse(JSON.stringify(sim.save())); delete s.eve; Object.assign(s, { merit: 0, tech: { halftrack: 1, panzer: 1, vigor: 2, nerve: 1 } }); const load = (o) => new Sim({ seed: 3, save: { ...s, ...o } });
  const back = load({}), c = (k, l) => TECH[k].cost[l - 1]; assert.equal(back.loose, 5); assert.equal(back.canUndo('halftrack'), 'old', 'the tank is built upon it'); assert.equal(back.undo('vigor'), ''); assert.equal(back.merit, c('vigor', 2)); assert.equal(back.loose, 5 - c('vigor', 2));
  let sum = back.merit; for (const k of ['vigor', 'panzer', 'halftrack', 'nerve']) if (!back.canUndo(k)) { sum += c(k, back.lvl(k)); assert.equal(back.undo(k), ''); } assert.ok(sum <= 5 && back.merit === sum && back.loose === 5 - sum, 'never more than one night'); assert.ok(Object.keys(back.tech).length);
  const l = back.loose; for (const k of Object.keys(TECH)) if (!back.canLearn(k)) { assert.equal(back.learn(k), ''); assert.equal(back.undo(k), ''); break; } assert.equal(back.loose, l, 'changing a new choice costs nothing of it');
  assert.equal(load({ merit: 5 }).loose, 0, 'nothing spent yet, nothing to give back'); back.startNight(); assert.equal(back.loose, 0); assert.equal(back.canUndo('nerve'), 'old');
});

test('the aircraft and the men of the last morning are in the repository', () => {
  for (const id of ['b17', 'c47', 'trooper', 'garand', 'cruiser', 'battleship', 'lcvp']) for (const x of ['bin', 'webp']) assert.ok(existsSync(new URL(`../assets/models/${id}.${x}`, import.meta.url)), `${id}.${x}`);
});

test('merit spent this evening can be taken back, what was chosen on earlier nights cannot', () => {
  const sim = new Sim({ seed: 5 }); sim.merit = 20; sim.gold = 5000; sim.learn('hq'); assert.equal(sim.canUndo('hq'), ''); sim.beginPrep(); assert.equal(sim.canUndo('hq'), 'old', 'a new evening: it stays'); assert.equal(sim.undo('hq'), 'old'); assert.equal(sim.lvl('hq'), 1);
  const before = JSON.stringify([sim.merit, sim.tech, sim.support, sim.structs.map((s) => [s.k, Math.round(s.max), Math.round(s.hp)]), sim.soldiers.map((m) => [m.max, m.hp])]); for (const k of ['halftrack', 'panzer', 'walls', 'walls', 'vigor', 'barrage', 'hq', 'sappers', 'sappers']) assert.equal(sim.learn(k), '', k);
  assert.equal(sim.undo('halftrack'), ''); assert.equal(sim.lvl('panzer'), 0, 'what was built upon it goes too'); for (const k of ['walls', 'walls', 'vigor', 'barrage', 'hq', 'sappers', 'sappers']) assert.equal(sim.undo(k), '', k); assert.equal(JSON.stringify([sim.merit, sim.tech, sim.support, sim.structs.map((s) => [s.k, Math.round(s.max), Math.round(s.hp)]), sim.soldiers.map((m) => [m.max, m.hp])]), before, 'as if nothing had been chosen');
  sim.learn('flamer'); sim.learn('flamer'); assert.equal(sim.hire('flamer'), ''); assert.equal(sim.undo('flamer'), '', 'the second level is not needed for the men'); assert.equal(sim.undo('flamer'), 'used'); sim.startNight(); assert.equal(sim.canUndo('flamer'), 'old');
});
