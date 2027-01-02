// The last creatures to come out of the deep: the urchin (from the seventh night on), the electric eel (the twentieth), and in the nights after the campaign the cloud jelly and the heap of the dead.
import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync, readFileSync } from 'node:fs';
import { Sim, DT } from '../js/sim/sim.js'; import { spawnMonster } from '../js/sim/monsters.js'; import { newVehicle } from '../js/sim/soldiers.js'; import { ROLL } from '../js/sim/urchin.js'; import { ARC, chain } from '../js/sim/eel.js'; import { VEIL } from '../js/sim/jelly.js'; import { MAW, near } from '../js/sim/mound.js';
import { AFTER, LAST, MONSTERS, NIGHTS, nightPlan } from '../js/sim/data.js'; import { worth } from '../js/sim/rank.js'; import { KEYS, NAMES } from '../js/i18n.js'; import { LINES } from '../js/lines.js';
const NEW = ['urchin', 'eel', 'jelly', 'mound'], X = -40, field = (seed = 3, night = 21) => { const s = new Sim({ seed, plain: true }); s.night = night; s.beginPrep(); s.soldiers.length = 0; s.vehicles.length = 0; s.structs.length = 0; s._restruct(); s.startNight(); s.waves = []; s.len = 1e4; s.doom.man = s.doom.car = 0; return s; };
const man = (s, x, z) => { const m = s._soldier('rifle', x, z); m.order = { x, z }; m.arm.mag = m.arm.mags = 0; m.spot = [x, z]; m.hp = m.max = 100; return m; };
/** Men who stand where they were put: without ammunition they would run for more. */
const run = (s, t, each) => { const E = []; for (let a = 0; a < t; a += DT) { for (const m of s.soldiers) if (m.spot && !m.dead) { m.x = m.px = m.spot[0]; m.z = m.pz = m.spot[1]; } s.step(DT); E.push(...s.events); s.events.length = 0; if (each?.(E) === false) break; } return E; };
const beast = (s, k, x, z = 0) => { const m = spawnMonster(s, k, x, z, 1, 1); m.out = true; m.yaw = -Math.PI / 2; return m; };
const dead = (s, x, z, k = 'drowned') => { const m = beast(s, k, x, z); s.kill(m); m.animT = 3; return m; };

test('after the last night a new creature comes each of two nights, then all of them together, and every round of five is worse', () => {
  assert.ok(NIGHTS.every((n, i) => n.w.some((w) => w[0] === 'eel') === (i === LAST)), 'the eel comes on the last night'); const LATE = ['jelly', 'mound']; LATE.forEach((k, i) => { assert.ok(NIGHTS.every((n) => !n.w.some((w) => w[0] === k)), `${k} keeps to the nights after the campaign`); assert.deepEqual(nightPlan(LAST + 1 + i).new, [k]); assert.ok(nightPlan(LAST + 1 + i).w.some((w) => w[0] === k)); for (const q of LATE.slice(i + 1)) assert.ok(!nightPlan(LAST + 1 + i).w.some((w) => w[0] === q), `${q} is not there before its night`); });
  assert.ok(NEW.every((k) => nightPlan(LAST + 3).w.some((w) => w[0] === k))); const might = (n) => { const p = nightPlan(n); return p.w.reduce((a, [k, c]) => a + c * MONSTERS[k].hp, 0) * p.hard * (p.grit || 1); };
  for (let n = LAST + 1; n < LAST + 12; n++) { assert.ok(might(n + 5) > might(n) * 1.3, `night ${n + 6} against night ${n + 1}`); assert.equal(nightPlan(n + 5).new.length, 0); assert.equal(nightPlan(n + 5).sky, nightPlan(n).sky); } assert.ok(might(LAST + 5) > might(LAST + 1) * 1.3 && might(LAST + 2) > might(LAST + 1));
  for (const r of AFTER) { assert.ok(r.len >= 300); for (const [k, c, a, b] of r.w) { assert.ok(MONSTERS[k], k); assert.ok(c > 0 && a < b && b <= 0.84, k); } }
});
test('each of them has a card, a shout, a picture, a model and its worth, in both languages', () => {
  for (const k of NEW) { for (const e of ['', '.d', '.w']) { const q = KEYS[`k.${k}${e}`]; assert.ok(q?.[0] && q[1] && q[0] !== q[1], `k.${k}${e}`); } assert.ok(LINES[k]?.every((l) => l[0] && l[1]), k); assert.ok(existsSync(new URL(`../assets/icons/k-${k}.webp`, import.meta.url)), `icon ${k}`); for (const e of ['.bin', '.webp', '-n.webp']) assert.ok(existsSync(new URL(`../assets/models/${k}${e}`, import.meta.url)), k + e); }
  for (let n = LAST + 1; n <= LAST + 5; n++) assert.ok(NAMES[n]?.[0] && NAMES[n][1], `night ${n + 1} has a name`); assert.ok(worth(MONSTERS.mound) > worth(MONSTERS.hermit) && worth(MONSTERS.eel) > worth(MONSTERS.urchin));
});
test('no two glows are equally long: the shaders would be mixed up', () => { const src = readFileSync(new URL('../js/view/battle.js', import.meta.url), 'utf8'), G = [...src.slice(src.indexOf('GLOW = {'), src.indexOf('/** Structure ->')).matchAll(/(\w+): '([^']+)'/g)].map((m) => m[2].length); assert.ok(G.length >= 5); assert.equal(new Set(G).size, G.length); });

test('the urchin rolls over sandbags and wire, and sits fast on a hedgehog', () => {
  const go = (k) => { const s = field(), W = []; if (k) for (let z = -12; z <= 12; z += k === 'hedgehog' ? 1.6 : 4) W.push(s._put(k, X, z, Math.PI / 2, 1)); s._restruct(); const m = beast(s, 'urchin', X + 9); let t = 0; run(s, 9, () => { t += DT; return m.x > X - 6; }); return { m, t, torn: W.some((w) => w.hp < w.max) }; };
  const free = go(null), bags = go('bags'), wire = go('wire'), hog = go('hedgehog'); assert.ok(free.t < 3.6, `${free.t} s for 15 m`); assert.ok(bags.t < free.t + 1, `${bags.t} s over sandbags`); assert.ok(wire.t < free.t + 1.5, `${wire.t} s over wire`); assert.ok(wire.torn, 'the wire is torn'); assert.ok(hog.t > free.t + ROLL.hold * 0.6, `${hog.t} s over a hedgehog`); assert.ok(hog.torn);
});
test('where it sits fast it shows its soft inside', () => { const s = field(), m = beast(s, 'urchin', X), loss = () => { const a = m.hp; s.hurt(m, 10, {}); return a - m.hp; }, a = loss(); m.stuck = 2; assert.ok(loss() > a * 1.5); });
test('it knocks down the man it rolls over, and bursts when it dies: bad for those in the open and for its own', () => {
  const s = field(), a = man(s, X, 0), m = beast(s, 'urchin', X + 8); m.target = null; run(s, 3, () => a.hp === 100); assert.ok(a.hp < 100, 'rolled over');
  const q = field(), by = man(q, X + 3, 0), far = man(q, X + 12, 0), up = beast(q, 'urchin', X), weak = beast(q, 'drowned', X, 2.5); q.step(DT); q.events.length = 0; const h = weak.hp; q.kill(up); assert.ok(by.hp < 80, `${by.hp}`); assert.equal(far.hp, 100); assert.ok(weak.dead || weak.hp < h); assert.ok(q.events.some((e) => e.t === 'spines'));
});
test('it finishes its jump over the sandbags before it bites, and does not hang in the air meanwhile', () => {
  for (const k of ['urchin', 'hound']) for (const x of [-2, -3.5]) { const s = field(); for (let z = -8; z <= 8; z += 4) s._put('bags', X, z, Math.PI / 2, 1); s._restruct(); const a = man(s, X + x, 0), m = beast(s, k, X + 9); let up = 0, hops = 0, was = false; a.hp = a.max = 1e5; run(s, 8, () => { if (m.hopY > 0.05 && m.atk > 0) up++; const h = m.hop > 0; if (h && !was) hops++; was = h; }); assert.equal(up, 0, `${k} bit in the air for ${up} steps`); assert.ok(a.hp < 1e5, `${k} reached him`); assert.ok(hops <= 2, `${k} jumped ${hops} times`); }
});
test('a trench keeps most of the spines out', () => { const s = field(), w = s._put('trench', X, 0, Math.PI / 2, 1); s._restruct(); const p = s.posts.find((q) => q.s === w), a = man(s, p.x, p.z), b = man(s, p.x + 4.4, p.z), m = beast(s, 'urchin', p.x + 2.2, p.z); a.post = p; p.man = a; a.at = true; m.stuck = 9; s.step(DT); a.at = true; a.hp = b.hp = 100; s.kill(m); assert.ok(w && 100 - a.hp < (100 - b.hp) * 0.7, `${100 - a.hp} in the trench, ${100 - b.hp} outside`); });

test('the eel charges where everybody sees it, then its bolt goes from man to man', () => {
  const s = field(), M = [0, 4, 8, 12].map((z) => man(s, X - 16, z)), off = man(s, X - 16, 30), e = beast(s, 'eel', X); e.zapT = 0; let t0 = 0, t1 = 0, t = 0; const E = run(s, 4, (L) => { t += DT; if (!t0 && L.some((v) => v.t === 'charge')) t0 = t; if (!t1 && L.some((v) => v.t === 'arc')) t1 = t; return !t1; }), v = E.find((q) => q.t === 'arc');
  assert.ok(Math.abs(t1 - t0 - ARC.wind) < 0.12, `${t1 - t0} s of warning`); assert.equal(v.n, 4); assert.equal(v.P.length, 5); assert.ok(M.every((m) => m.hp < 100 && (m.dead || m.daze > 0))); assert.equal(off.hp, 100);
});
test('men who keep apart break the chain, rain makes it longer, and a bunker keeps it out', () => {
  const s = field(), L = [0, 7, 14].map((z) => man(s, X, z)); s.step(DT); assert.equal(chain(s, L[0], 'm').length, 1, 'seven metres apart'); const r = field(3, LAST); assert.ok(r.sky().rain, 'the night of the eel is wet'); const Q = [0, 7, 14].map((z) => man(r, X, z)); r.step(DT); assert.equal(chain(r, Q[0], 'm').length, 3); Q[1].inside = {}; assert.equal(chain(r, Q[0], 'm').length, 1);
});
test('hit hard while it charges, it loses the charge', () => { const s = field(); for (const z of [0, 3]) man(s, X - 14, z); const e = beast(s, 'eel', X); e.zapT = 0; const E = run(s, 3, (L) => { if (e.zap > 0.5) s.hurt(e, e.max * 0.2, {}); return !L.some((v) => v.t === 'fizzle'); }); assert.ok(E.some((v) => v.t === 'fizzle') && !E.some((v) => v.t === 'arc')); assert.ok(e.zapT > 2 && !(e.glow > 0)); });
test('an engine it strikes stands still for a while', () => { const s = field(), v = newVehicle(s, 'panzer', X - 15, 0); s.vehicles.push(v); const h = v.hp, e = beast(s, 'eel', X); e.zapT = 0; run(s, 3, (L) => !L.some((q) => q.t === 'arc')); assert.ok(v.hp < h && v.jolt > s.t + 3); });

test('the jelly mends what walks beneath it, not what burns and not what walks elsewhere', () => {
  const s = field(), j = beast(s, 'jelly', X), at = (z, o = {}) => { const m = beast(s, 'brute', X, z); m.hp = m.max * 0.4; m.stun = 9; Object.assign(m, o); return m; }; j.air = 10; const a = at(3), b = at(-3, { burn: 9 }), c = at(25); run(s, 2); assert.ok(a.hp > a.max * 0.45, `${a.hp / a.max}`); assert.ok(b.hp <= b.max * 0.4); assert.ok(c.hp <= c.max * 0.4 + 1); assert.ok(j.hp === j.max);
});
test('two of them over one do not mend it twice', () => { const gain = (n) => { const s = field(), m = beast(s, 'brute', X); m.hp = m.max * 0.3; m.stun = 9; for (let i = 0; i < n; i++) beast(s, 'jelly', X, i * 3).air = 10; const h = m.hp; run(s, 3); return m.hp - h; }; const a = gain(1), b = gain(2); assert.ok(b < a * 1.4, `${a} by one, ${b} by two`); });
test('it stings the man beneath it, flies high above every wall, and comes down dead', () => {
  const s = field(), a = man(s, X, 0), j = beast(s, 'jelly', X); j.air = 10; run(s, 2); assert.ok(a.hp < 100 && a.daze > 0); assert.ok(j.air > 8); s.kill(j); assert.ok(s.corpses.includes(j)); assert.ok(MONSTERS.jelly.fly / MONSTERS.jelly.sink < 3.4);
});
test('only when it hangs over the command post does it strike', () => { const s = field(), j = beast(s, 'jelly', X); man(s, X - 2, 0); run(s, 1); assert.equal(j.target, null); const h = s.hq.hp; j.x = j.px = s.hq.x + 4; j.z = j.pz = s.hq.z; run(s, 9); assert.ok(s.hq.hp < h); });

test('the heap of the dead stops where they lie, takes them in, and is whole again and stronger', () => {
  const s = field(), m = beast(s, 'mound', X); m.hp = m.max * 0.5; m.shed = 2; const max = m.max, L = []; for (let i = 0; i < 8; i++) L.push(dead(s, X - 2 + (i % 4), (i >> 2) * 3 - 1)); assert.ok(near(s, m).length >= 8); const h = m.hp; let fed = null; run(s, 6, (E) => { fed = E.find((v) => v.t === 'feast'); return !fed; }); assert.ok(fed?.L.length >= 8); assert.ok(L.every((c) => c.gone)); assert.ok(m.hp > h + max * 0.1); assert.ok(m.max > max && m.scale > 1);
  for (let i = 0; i < 300; i++) { m.max = Math.min(m.max0 * MAW.full, m.max + 1e3); } assert.ok(m.max <= m.max0 * MAW.full);
});
test('while it burns it cannot feed, and burns faster than others', () => {
  const s = field(), m = beast(s, 'mound', X), b = beast(s, 'matron', X, 40); for (let i = 0; i < 8; i++) dead(s, X - 2 + (i % 4), (i >> 2) * 3 - 1); m.hp = m.max * 0.9; m.burn = b.burn = 6; const h = m.hp, g = b.hp, E = run(s, 2); assert.ok(!E.some((v) => v.t === 'feast')); assert.ok((h - m.hp) / (g - b.hp) > 1.8, `${h - m.hp} against ${g - b.hp}`);
});
test('the drowned fall from it at each quarter, and more of them get up when it breaks down', () => {
  const s = field(), m = beast(s, 'mound', X), n = () => s.monsters.filter((q) => q.k === 'drowned' && !q.dead).length; run(s, 0.2); assert.equal(n(), 0); m.hp = m.max * 0.7; run(s, 0.2); assert.equal(n(), MAW.shed); run(s, 1); assert.equal(n(), MAW.shed, 'once for each quarter'); m.hp = m.max * 0.45; run(s, 0.2); assert.equal(n(), 2 * MAW.shed); s.kill(m); assert.equal(n(), 2 * MAW.shed + MAW.spill);
});
