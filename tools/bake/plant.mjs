// node tools/bake/plant.mjs [ids...] [--dry]   Puts the feet of every baked creature on the ground, frame by frame.
// Borrowed clips and hand-made poses leave a body hovering or sunk by some centimetres. For every frame this finds the lowest
// part of the feet and moves the whole pose so that it touches; it also puts
// each clip over the spot the game thinks the creature stands on, and measures how fast a planted foot travels, so
// that a walking creature covers exactly the ground its legs do. A creature is only done once per bake.
import { readFileSync, writeFileSync } from 'node:fs';
const dir = new URL('../../assets/models/', import.meta.url).pathname, args = process.argv.slice(2), dry = args.includes('--dry'), ids = args.filter((a) => a[0] !== '-');
const ALL = ['drowned', 'husk', 'stalker', 'bloater', 'brute', 'ripper', 'mantis', 'goonch', 'leviathan', 'hound', 'butcher', 'matron', 'ray', 'soldier', 'trooper'];
const SEATED = ['drive', 'sit', ...['', '.kar98', '.mp40', '.mg42', '.flamer'].flatMap((w) => ['bench' + w, 'beside' + w])];
/** Clips that are meant to leave the ground, and bodies that touch it with more than their feet. */
const FREE = { drowned: ['rise'], mantis: ['fly'], ray: ['idle', 'fly', 'attack'], soldier: ['hang', 'vault', 'hurdle', 'stile', ...SEATED], trooper: ['hang', ...SEATED] }, MEN = new Set(['soldier', 'trooper']), AIRBORNE = 0.25;
const f2 = new Float32Array(1), u2 = new Uint32Array(f2.buffer);
const toF = (h) => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return e ? s * 2 ** (e - 15) * (1 + f / 1024) : s * 2 ** -14 * (f / 1024); };
const toH = (v) => { f2[0] = v; const x = u2[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112, m = x & 0x7fffff; if (e <= 0) { if (e < -10) return s; const k = (m | 0x800000) >> (1 - e); return s | ((k + 0x1000) >> 13); } return s | (((e << 10) | (m >> 13)) + ((m >> 12) & 1)); };
/** A man who falls on his face ends with his toes dug into the sand, not held up by them. */
const dug = (name, t) => { if (name === 'moan2') return 1; if (name !== 'die2') return 0; const k = Math.min(1, Math.max(0, (t - 0.5) / 0.35)); return k * k * (3 - 2 * k); };
const T = { Uint16Array, Int8Array, Uint8Array, Uint32Array }, pct = (a, q) => { const s = Float32Array.from(a).sort(); return s[Math.min(s.length - 1, Math.floor(s.length * q))]; };

for (const id of ids.length ? ids.filter((i) => ALL.includes(i)) : ALL) {
  const raw = readFileSync(`${dir}${id}.bin`), buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length), n0 = new DataView(buf).getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n0))), base = 4 + n0; if (meta.planted && !dry) { console.log(id, 'already planted'); continue; }
  const view = ([at, len, type]) => new T[type](buf, base + at, len), L = meta.lods[Math.min(1, meta.lods.length - 1)], pos = view(L.pos), si = view(L.si), sw = view(L.sw), anim = view(meta.anim), B = meta.bones, n = L.count, [lo, hi] = meta.bbox, H = meta.height || 1.8;
  const P = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = lo[k] + (pos[i * 4 + k] / 65535) * (hi[k] - lo[k]);
  const posed = (row) => { const o = new Float32Array(n * 3), M = row * B * 12; for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const w = sw[i * 4 + k] / 255; if (!w) continue; const q = M + si[i * 4 + k] * 12; for (let a = 0; a < 3; a++) { const c = q + a * 4; o[i * 3 + a] += w * (toF(anim[c]) * P[i * 3] + toF(anim[c + 1]) * P[i * 3 + 1] + toF(anim[c + 2]) * P[i * 3 + 2] + toF(anim[c + 3])); } } return o; };
  const ys = (p, set) => set.map((i) => p[i * 3 + 1]), every = [...Array(n).keys()], stand = posed(meta.clips.idle.start), floor = pct(ys(stand, every), 0.01), feet = every.filter((i) => stand[i * 3 + 1] < floor + 0.06 * H), say = [];
  for (const [name, c] of Object.entries(meta.clips)) {
    const mid = (row, a) => { const p = posed(row); let s = 0; for (let i = 0; i < n; i++) s += p[i * 3 + a]; return s / n; }, last = c.start + c.frames - 1, at = name === 'rise' ? [last] : c.loop ? [...Array(c.frames).keys()].map((f) => c.start + f) : /^die/.test(name) ? [c.start] : [c.start, last];
    if (!MEN.has(id)) { const [dx, dz] = [0, 2].map((a) => at.reduce((s, r) => s + mid(r, a), 0) / at.length); if (Math.hypot(dx, dz - 0.05 * H) > 0.02) { say.push(`${name} was ${dx.toFixed(2)},${dz.toFixed(2)} off`); for (let r = c.start; r <= last; r++) for (let b = 0; b < B; b++) { const o = r * B * 12 + b * 12; anim[o + 3] = toH(toF(anim[o + 3]) - dx); anim[o + 11] = toH(toF(anim[o + 11]) - dz + 0.05 * H); } } }
    // where the body ends up, seen from where the creature stood: the shadow under it has to lie there
    if (/^die/.test(name)) { const p = posed(last), m = [0, 2].map((a) => { let s = 0; for (let i = 0; i < n; i++) s += p[i * 3 + a]; return s / n; }), w = [0, 2].map((a, k) => { const d = []; for (let i = 0; i < n; i++) d.push(Math.abs(p[i * 3 + a] - m[k])); return pct(d, 0.8); }); c.rest = [...m, ...w].map((x) => +x.toFixed(2)); }
    if (FREE[id]?.includes(name) || c.limp) continue; const lies = /^die/.test(name), run = name === 'run', low = [], poses = [];
    for (let f = 0; f < c.frames; f++) { const p = posed(c.start + f); poses.push(p); const a = pct(ys(p, feet), 0.04), b = lies ? pct(ys(p, every), 0.015) : a, l = lies ? Math.min(a, b) : a, k = MEN.has(id) ? dug(name, f / (c.frames - 1)) : 0; low.push(k ? l + (pct(ys(p, every), 0.045) - l) * k : l); }
    // a gallop keeps a little of its leap; everything else keeps a foot down
    const fix = low.map((v) => { const y = run && v > 0 ? Math.min(v * AIRBORNE, 0.012 * H) : lies ? -0.012 * H : -0.004 * H; return y - v; });
    for (let f = 0; f < c.frames; f++) for (let b = 0; b < B; b++) { const o = (c.start + f) * B * 12 + b * 12 + 7; anim[o] = toH(toF(anim[o]) + fix[f]); }
    const sl = []; if (c.speed) { const down = pct(low, 0.3) + 0.012 * H; for (let f = 1; f < c.frames; f++) { if (low[f] > down || low[f - 1] > down) continue; let s = 0, k = 0; for (const i of feet) if (poses[f][i * 3 + 1] < low[f] + 0.014 * H && poses[f - 1][i * 3 + 1] < low[f - 1] + 0.014 * H) { s -= (poses[f][i * 3 + 2] - poses[f - 1][i * 3 + 2]) * c.fps; k++; } if (k > 2) sl.push(s / k); } }
    const old = c.speed; if (sl.length > 4 && !run && !MEN.has(id)) { const v = pct(sl, 0.5); if (v > old * 0.5 && v < old * 1.6) c.speed = +v.toFixed(3); } say.push(`${name} ${Math.min(...low).toFixed(3)}..${Math.max(...low).toFixed(3)}${old ? ` speed ${old}->${c.speed}${sl.length ? ` (${pct(sl, 0.5).toFixed(2)})` : ''}` : ''}`);
  }
  console.log(`${id} (${H} m): ${say.join(' | ')}`); if (dry) continue;
  meta.planted = 1; let head = new TextEncoder().encode(JSON.stringify(meta)); const padded = new Uint8Array(Math.ceil((head.length + 4) / 4) * 4 - 4).fill(32); padded.set(head); head = padded; const out = new Uint8Array(4 + head.length + buf.byteLength - base); new DataView(out.buffer).setUint32(0, head.length, true); out.set(head, 4); out.set(new Uint8Array(buf, base), 4 + head.length); writeFileSync(`${dir}${id}.bin`, out);
}
