// The command post thinks for the whole field, and it is the only one that knows the whole field. The men see what is near them
// and report it by radio; the command post puts the reports together, notices where the line is thin or broken, and asks for men
// to close the hole. Every man decides for himself whether he can leave his place (answer). A wing that nobody is left to report
// from goes silent, and the command post has to guess how far they have come.
import { clamp } from './util.js';
import { roomOf } from './room.js';
import { HQ, X0, X1, Z0, Z1, coast } from './map.js';
import { cellOf } from './nav.js';
import { speak } from './speak.js';

export const WINGS = ['left', 'centre', 'right'], wingOf = (z) => (z < -45 ? 0 : z > 45 ? 2 : 1);
/** How far a man sees, how often the post thinks, how long word takes to go out, how fast men run. Metres and seconds. */
const SIGHT = 60, WORD = 2.4, RUN = 4.3, PACK = 5, LEAD = 20, G = 12, GX = Math.ceil((X1 - X0) / G), GZ = Math.ceil((Z1 - Z0) / G);
const FORCE = { rifle: 1, smg: 1.2, mg: 1.8, sniper: 1, flamer: 1.8, gasser: 2, schreck: 1.4, mortar: 0.5, engineer: 0.7, medic: 0.2, officer: 0.3 }, force = (m) => (FORCE[m.k] || 1) * (m.post?.crew === 0 && m.at ? 1.5 : 1), weight = (q) => clamp(q.def.hp / 150, 0.5, 14);
const fresh = () => ({ wings: WINGS.map((k) => ({ k, men: [], force: 0, start: 0, foes: 0, tide: 0, head: null, last: null, bad: 0, askT: -99, held: false })), rest: [], holes: [], posts: [], net: [], told: {}, netT: 0, id: 0 });

/** Puts a message on the air. from: 'hq' or the wing that speaks; w: the wing it is about. */
const REST = { call: 30, send: 30, lost: 30, weak: 70, held: 30, no: 30, yes: 20, tank: 45, hq: 50, fix: 24, fixcar: 24, fixsoon: 90 };
export function send(sim, C, k, w, from, at = null) { const id = k === 'yes' || k === 'tank' || k.startsWith('fix') ? k : `${k}${w}`; if (C.net.some((n) => n.k === k) || sim.t - (C.told[id] ?? -99) < (REST[k] || 0)) return; C.told[id] = sim.t; C.net.push({ k, w, from, t0: sim.t, x: at?.x, z: at?.z }); if (k === 'hq') C.net.sort((a, b) => (b.k === 'hq') - (a.k === 'hq')); }
/** What the command post has to tell everybody at once. Whatever else was waiting to be said is not said any more. */
export function herald(sim, k) { const C = sim.cmd; if (C?.on) { C.net.length = 0; C.netT = sim.t + 8; } sim.emit('radio', { k, w: 3, from: 'hq' }); }
function air(sim, C) { while (C.net.length && sim.t - C.net[0].t0 > 9) C.net.shift(); if (sim.t < C.netT || !C.net.length) return; const { t0, ...n } = C.net.shift(); void t0; C.netT = sim.t + 4; sim.emit('radio', n); }

const seen = new Uint8Array(GX * GZ), spot = (x, z) => clamp(Math.floor((x - X0) / G), 0, GX - 1) + clamp(Math.floor((z - Z0) / G), 0, GZ - 1) * GX;
function mark(x, z, r) { const n = Math.ceil(r / G), i = Math.floor((x - X0) / G), j = Math.floor((z - Z0) / G); for (let b = Math.max(0, j - n); b <= Math.min(GZ - 1, j + n); b++) for (let a = Math.max(0, i - n); a <= Math.min(GX - 1, i + n); a++) if (Math.hypot(a - i, b - j) * G <= r + 4) seen[a + b * GX] = 1; }
const crowdAt = (sim, x, z, r) => { let n = 0; sim.mb.each(x, z, r, (q) => { if (!q.dead && Math.hypot(q.x - x, q.z - z) < r) n += weight(q); }); return n; };
const menAt = (sim, x, z, r) => { let n = 0; sim.sb.each(x, z, r, (m) => { if (!(m.fall > 0) && Math.hypot(m.x - x, m.z - z) < r) n += force(m); }); return n; };

/** What comes in by radio: who is where, and what they see. */
function listen(sim, C) {
  seen.fill(0); mark(HQ.x, HQ.z, 90); C.rest = []; for (const w of C.wings) { w.men = []; w.force = 0; w.foes = 0; w.tide = 0; w.head = null; }
  for (const m of sim.alive) { if (m.fall > 0) continue; mark(m.x, m.z, m.k === 'officer' ? SIGHT * 1.7 : SIGHT); if (m.k === 'medic' || m.k === 'officer') continue; if (Math.hypot(m.x - HQ.x, m.z - HQ.z) < 50) C.rest.push(m); else { const w = C.wings[wingOf(m.z)]; w.men.push(m); w.force += force(m); } }
  const L = []; for (const q of sim.monsters) { if (q.dead || q.under || !seen[spot(q.x, q.z)]) continue; const w = C.wings[wingOf(q.z)]; if (q.y > -1.2) w.tide += weight(q); if (q.x > coast(q.z) - 2) continue; w.foes += weight(q); if (q.x < -16 && !(q.air > 1)) L.push([sim.nav.toHQ(q.x, q.z), q, w]); }
  L.sort((a, b) => a[0] - b[0]); let tries = 0; for (const [d, q, w] of L) { if (w.head || tries > 90) continue; tries++; const pack = crowdAt(sim, q.x, q.z, 13); if (pack >= PACK) w.head = { x: q.x, z: q.z, d, lane: q.lane || 0, v: clamp(q.def.speed, 1.2, 4), pack }; }
  for (const w of C.wings) if (w.head) w.last = { ...w.head, t: sim.t };
}

/** The way a pack will take from a point to the command post, a step every three metres. */
function road(sim, x, z, lane) { const P = [[x, z]], d = [0, 0]; for (let i = 0; i < 110; i++) { sim.nav.dir(x, z, d, lane); x += d[0] * 3; z += d[1] * 3; P.push([x, z]); if (Math.hypot(x - HQ.x, z - HQ.z) < 24) break; } return P; }

/** Who can be asked to go. The strongpoints and the guns keep their men; no wing gives away more than it can spare. */
function spare(sim, C, hole) {
  const out = [], can = (m) => !(m.hero || m.own?.deaf || m.order || m.ride || m.aid || m.call || m.nurse || m.k === 'medic' || m.k === 'mortar' || (m.k === 'schreck' && m.role) /* he goes where his gunner goes */ || m.k === 'officer' || m.back > 0 || m.want === 'ammo' || m.want === 'build' && m.k === 'engineer' || (m.deaf || 0) > sim.t || m.led?.squad?.firm || (m.post?.crew >= 0 && m.at) || (m.post?.s?.def.roof && m.post.s.def.gun) || m.arm?.mags + m.arm?.mag <= 0);
  const pick = (L, n) => { if (n > 0) out.push(...L.filter(can).map((m) => [m, Math.hypot(m.x - hole.x, m.z - hole.z) + (m.target ? 22 : 0) + (m.near < 40 ? 12 : 0)]).sort((a, b) => a[1] - b[1]).slice(0, n)); };
  pick(C.rest, C.rest.length - (hole.hq ? 0 : 3)); C.wings.forEach((w, i) => { if (i === hole.w && !hole.hq) return; const own = C.holes.some((h) => h !== hole && h.w === i && !h.over); const load = w.foes / (w.force + 1); pick(w.men, own ? 0 : Math.floor(w.men.length * (hole.hq ? 0.6 : load < 1 ? 0.5 : load < 2.5 ? 0.3 : 0.12))); });
  if (hole.w < 3) pick(C.wings[hole.w].men.filter((m) => m.x < hole.x + 8 && m.near > 20), 6); return out.sort((a, b) => a[1] - b[1]).map((e) => e[0]);
}

/** Where to stop them: far enough ahead of the pack that the men are there first, in a place from which they can fire up the road. */
function line(sim, C, h) {
  const R = road(sim, h.head.x, h.head.z, h.head.lane), pool = spare(sim, C, h).slice(0, h.need); let k = -1; const far = (x, z) => { const D = pool.map((m) => Math.hypot(m.x - x, m.z - z)).sort((a, b) => a - b); return D.length ? D[Math.floor((D.length - 1) * 0.6)] : 60; };
  for (let i = 9; i < R.length; i++) { if (sim.nav.toHQ(R[i][0], R[i][1]) < 36) break; k = i; if ((i * 3 - LEAD) / h.head.v > far(...R[i]) / RUN + (h.moves > 1 ? 0.8 : WORD)) break; } if (k < 0) k = Math.max(0, R.length - 5);
  const [px, pz] = R[k], up = R.slice(Math.max(0, k - 15), Math.max(1, k - 2)).map(([x, z]) => [x, z, sim.map.height(x, z) + 0.9]), dp = sim.nav.toHQ(px, pz), look = (x, y, z) => { let n = 0; for (const [a, c, b] of up) { const d = Math.hypot(a - x, c - z); if (d > 6 && d < 50 && sim.sees(x, y + 1.3, z, a, b, c, 5) && sim.wallAt(x, y + 1.3, z, a, b, c) > 1) n++; } return n / up.length; };
  h.x = px; h.z = pz; h.d = dp; const L = []; for (const p of sim.posts) if (!p.by && !p.shut && p.role == null && p.crew < 0 && !p.aid && Math.hypot(p.x - px, p.z - pz) < 19) { const v = look(p.x, p.y, p.z); if (v > 0.2) L.push([v + 0.45 + p.cover * 0.6 - Math.hypot(p.x - px, p.z - pz) / 24, p]); }
  for (let i = 0; i < 44; i++) { const r = 2 + 13 * Math.sqrt((i + 0.5) / 44), a = i * 2.39996, x = px + Math.cos(a) * r, z = pz + Math.sin(a) * r, y = sim.map.height(x, z); if (!sim.nav.walkable(cellOf(x, z)) || sim.map.slope(x, z) > 0.75 || y < 0.4 || sim.nav.toHQ(x, z) > dp + 5) continue; const v = look(x, y, z); if (v > 0.2) L.push([v - r / 24, { x, z, y }]); }
  L.sort((a, b) => b[0] - a[0]); const T = []; for (const [v, p] of L) { if (T.length >= h.need + 3) break; if (T.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < 2.3)) continue; if (p.key) { p.aid = h; T.push(p); } else { const [ux, uz] = up[0], n = { key: `c${h.id}-${h.moves}-${T.length}`, ...p, yaw: Math.atan2(ux - p.x, uz - p.z), stance: T.length % 3 ? 'kneel' : 'aim', cover: 0, high: 0, by: 0, s: null, crew: -1, val: v, aid: h, bare: true }; C.posts.push(n); sim.posts.push(n); T.push(n); } } h.posts = T;
}
function clear(sim, C, h) { const gone = new Set(); for (const p of h.posts) { p.aid = null; if (p.bare) gone.add(p); } h.posts = []; if (!gone.size) return; for (const m of sim.alive) if (m.post && gone.has(m.post)) { sim._release(m); m.thinkT = 0; } C.posts = C.posts.filter((p) => !gone.has(p)); sim.posts = sim.posts.filter((p) => !gone.has(p)); }

function open(sim, C, w, head, silent) {
  const hq = head.d < 46, h = { id: ++C.id, w: hq ? 3 : w, head, hq, silent, x: head.x, z: head.z, d: head.d, t0: sim.t, orderT: sim.t + WORD, need: 6, men: new Set(), no: 0, asked: 0, moves: 0, posts: [], calm: 0, from: {}, over: false }; C.holes.push(h); size(sim, h);
  if (hq) send(sim, C, 'hq', 3, 'hq', head); else if (silent) send(sim, C, 'lost', w, 'hq', head); else send(sim, C, 'call', w, WINGS[w], head); return h;
}
const size = (sim, h) => { const a = crowdAt(sim, h.head.x, h.head.z, 34); h.load = a; h.need = clamp(Math.ceil((h.silent ? 14 : a) / 2.4), 5, h.hq ? 16 : 13); };

/** Looks after one hole until it is closed. */
function mind(sim, C, h) {
  const w = C.wings[Math.min(h.w, 2)], T = h.hq ? C.wings.map((v) => v.head).filter((q) => q && q.d < 70).sort((a, b) => a.d - b.d)[0] : w.head; for (const id of h.men) { const m = sim.alive.find((o) => o.id === id); if (!m || m.aid !== h || m.order || m.hero) { h.men.delete(id); if (m?.aid === h) m.aid = null; } }
  if (T) { h.head = T; h.silent = false; } else if (h.silent) { const R = road(sim, h.head.x, h.head.z, h.head.lane), i = Math.min(R.length - 1, 1); h.crawl = (h.crawl || 0) + 0.5 * h.head.v; if (h.crawl > 3) { h.crawl -= 3; h.head = { ...h.head, x: R[i][0], z: R[i][1], d: sim.nav.toHQ(R[i][0], R[i][1]) }; } }
  const left = crowdAt(sim, h.x, h.z, 42) + (T && T.d < h.d + 80 ? T.pack : 0); h.calm = left < 3 && (!h.silent || menAt(sim, h.x, h.z, 24) > 2) ? h.calm + 0.5 : 0; if (h.calm > 6 || sim.t - h.t0 > 150) { h.over = true; clear(sim, C, h); for (const m of sim.alive) { if (m.aid === h) { m.aid = null; m.reT = 0; } if (m.call?.h === h) m.call = null; } if (h.moves && h.men.size && !h.hq) send(sim, C, 'held', h.w, 'hq', h); return; }
  if (T && !h.hq && T.d < 50) { h.hq = true; h.w = 3; h.moves = 0; h.no = 0; h.told = false; send(sim, C, 'hq', 3, 'hq', T); } // it is about the command post itself now: everyone who can comes back
  if (sim.t < h.orderT) return; const have = [...h.men].length, coming = sim.alive.filter((m) => m.call?.h === h).length;
  // the first line, or a new one further back before a pack that is too big for them is among them
  if (!h.moves || (T && h.moves < 7 && sim.t - h.lineT > 5 && T.d < h.d + 13 && T.pack > menAt(sim, h.x, h.z, 20) * 1.3)) { size(sim, h); clear(sim, C, h); h.moves++; h.lineT = sim.t; line(sim, C, h); if (h.moves === 1 && !h.hq) send(sim, C, h.silent ? 'lost' : 'send', h.w, 'hq', h); for (const id of h.men) { const m = sim.alive.find((o) => o.id === id); if (m) { m.aid = null; m.call = { h, t: sim.t + sim.R() * 0.6 }; } } h.men.clear(); car(sim, C, h); return; }
  const want = h.need - have - coming; if (want > 0 && sim.t - (h.askT || 0) > 1.4) { h.askT = sim.t; for (const m of spare(sim, C, h).slice(0, want)) { m.call = { h, t: sim.t + 0.2 + sim.R() * 0.9 }; h.asked++; } }
}
/** A tank or a half-track (but not the one that is on call to carry men) that nobody has given an order and that has nothing to shoot at goes to stand behind the line. */
function car(sim, C, h) { if (h.car && !h.car.dead && h.car.aid === h) { h.car.aidNew = true; return; } let best = null, bd = 190; for (const v of sim.vehicles) { if (v.dead || v.gone || v.burn > 0 || v.order || v.aid || v.hold || v.run || v.duty || v.near < 34) continue; if (v.back || v.spent) continue; const d = Math.hypot(v.x - h.x, v.z - h.z) - (v.u.tank ? 40 : 0) + (v.wing != null && h.w < 3 && v.wing !== h.w ? 90 : 0); /* rather one of that wing, so that the others keep theirs */ if (d < bd) { bd = d; best = v; } } if (best) { h.car = best; best.aid = h; best.aidNew = true; send(sim, C, 'tank', h.w, 'hq', h); } }

/** Before a line breaks it gets thin: a few men to the free places of that wing. */
function thin(sim, C) {
  C.wings.forEach((w, i) => { w.start = Math.max(w.start, w.force); if (sim.t - w.askT < 26 || C.holes.some((h) => h.w === i) || w.foes < 14) return; const load = w.foes / (w.force + 1); if (load < 2.6 || w.force > w.start * 0.75 && load < 5) return; if (C.wings.some((o) => o !== w && o.foes / (o.force + 1) > load)) return;
    const free = sim.posts.filter((p) => !p.by && !p.aid && p.role == null && p.crew < 0 && wingOf(p.z) === i && p.x > HQ.x + 60 && crowdAt(sim, p.x, p.z, 9) < 2).sort((a, b) => b.val + b.cover * 0.6 - a.val - a.cover * 0.6); const n = Math.min(free.length, clamp(Math.ceil(w.foes / 4 - w.force * 0.6), 2, 6)); w.askT = sim.t; if (!n) return;
    const h = { id: ++C.id, w: i, x: free[0].x, z: free[0].z, thin: true, posts: free.slice(0, n + 2), men: new Set(), from: {}, no: 0, over: false }; let k = 0; for (const m of spare(sim, C, h).slice(0, n)) { m.call = { h, t: sim.t + WORD + sim.R() * 0.9 }; k++; } if (k) send(sim, C, 'weak', i, 'hq', free[0]); });
}

/** Called twice a second. */
export function stepCommand(sim) {
  const day = sim.phase === 'dawn', still = day && sim.cmd?.on && (sim.cmd.holes.length || sim.monsters.length > 60); if (day && still && !sim.cmd.day) { sim.cmd.day = true; send(sim, sim.cmd, 'dawn', 3, 'hq'); }
  if (sim.phase !== 'night' && !still) { if (sim.cmd?.on) { for (const h of sim.cmd.holes) { h.over = true; clear(sim, sim.cmd, h); } for (const m of sim.alive) m.aid = m.call = null; const last = day && !sim.cmd.day; sim.cmd = fresh(); if (last) sim.emit('radio', { k: 'dawn', w: 3, from: 'hq' }); } return; }
  const C = sim.cmd?.on ? sim.cmd : (sim.cmd = { ...fresh(), on: true }); if (!C.said) { C.said = true; send(sim, C, 'start', 3, 'hq'); } listen(sim, C);
  C.wings.forEach((w, i) => { if (w.men.length > 2) w.held = true; const H = C.holes.find((h) => h.w === i || (h.hq && w.head?.d < 60)); if (H) { w.bad = 0; return; }
    if (w.head) { const near = menAt(sim, w.head.x, w.head.z, 36), a = crowdAt(sim, w.head.x, w.head.z, 24); w.bad = a > near * 1.5 + 3 ? w.bad + 1 : 0; if (w.bad >= 2) { w.bad = 0; open(sim, C, i, w.head, false); } }
    else if (w.held && !w.men.length) { w.bad++; if (w.bad >= 6) { w.bad = 0; w.held = false; const l = w.last, z = i ? 80 : -84, g = l && sim.t - l.t < 40 ? l : { x: -20, z: i === 1 ? 0 : z, d: 0, lane: i === 1 ? 3 : i ? 2 : 1, v: 1.9, pack: 8 }; g.d = sim.nav.toHQ(g.x, g.z); open(sim, C, i, g, true); } } else w.bad = 0; });
  for (const h of C.holes) mind(sim, C, h); C.holes = C.holes.filter((h) => !h.over); if (sim.tick % 40 < 10) thin(sim, C); C.focus = C.holes.find((h) => h.head && !h.silent) || null; air(sim, C);
}

/** What keeps a man where he is, or null if he can go. */
export function stays(sim, m) {
  if (m.led?.squad?.firm) return 'held'; if (m.hp < m.max * 0.4) return 'hurt'; if (m.fear > 0.6 || m.rout) return 'fear'; if (m.near < 11 || crowdAt(sim, m.x, m.z, 22) > 2.5) return 'close';
  if (m.at && m.target && m.near < 48 && roomOf(m.post?.s)?.levels) return 'close'; // from an upstairs window he is worth more than down there
  if (m.k === 'sniper' && m.at && m.target && m.post?.high) return 'close'; // and so is a sniper on his edge
  let mates = 0; sim.sb.each(m.x, m.z, 14, (o) => { if (o !== m && !(o.fall > 0) && Math.hypot(o.x - m.x, o.z - m.z) < 14 && !o.call && o.k !== 'medic') mates++; }); return mates < 2 && Math.hypot(m.x - HQ.x, m.z - HQ.z) > 50 && crowdAt(sim, m.x, m.z, 42) > 4 ? 'only' : null;
}
/** The call reaches him. He looks around, and goes or stays. */
export function answer(sim, m) {
  const h = m.call.h; m.call = null; if (h.over || m.order || m.hero) return false; const from = Math.hypot(m.x - HQ.x, m.z - HQ.z) < 50 ? 'hq' : WINGS[wingOf(m.z)]; if (stays(sim, m)) { m.deaf = sim.t + 12; h.no++; speak(sim, m, 'stay'); const C = sim.cmd; if (h.no >= 2 && !h.told && from !== 'hq') { h.told = true; send(sim, C, 'no', wingOf(m.z), from, m); } return false; }
  let best = null, bd = 1e9; for (const p of h.posts) { if (p.by || p.shut) continue; const d = Math.hypot(p.x - m.x, p.z - m.z) - (p.s ? 3 : 0) - p.cover * 5; if (d < bd) { bd = d; best = p; } } if (!best) return false;
  m.aid = h; m.job = null; h.men.add(m.id); h.from[from] = (h.from[from] || 0) + 1; if (!h.yes) { h.yes = true; send(sim, sim.cmd, 'yes', h.w, from, h); } speak(sim, m, 'going'); return best;
}
