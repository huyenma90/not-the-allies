// The numbers of the game. Lengths in metres, times in seconds.

export const WEAPONS = {
  g43: { dmg: 34, rate: 0.95, mag: 25, mags: 3, range: 78, acc: 0.72, reload: 2.4, spread: 0.012, snd: 'rifle', model: 'gewehr' },
  mp40: { dmg: 17, rate: 8, mag: 50, mags: 2, range: 40, acc: 0.6, reload: 2.2, spread: 0.035, burst: 6, rest: 0.45, snd: 'smg', model: 'mp40' },
  mg42: { dmg: 22, rate: 12, mag: 150, mags: 2, range: 105, acc: 0.52, reload: 4.6, spread: 0.022, burst: 18, rest: 0.55, stun: 2.6, snd: 'mg', model: 'mg42' },
  flame: { dmg: 24, rate: 10, mag: 100, mags: 1, range: 17, acc: 1, reload: 3, spread: 0, flame: 1, snd: 'flame', model: 'flamer' },
  gas: { dmg: 26, rate: 10, mag: 120, mags: 1, range: 16, acc: 1, reload: 3, spread: 0, flame: 1, gas: 1, snd: 'gas', model: 'flamer' }, // the same lance and the same way of aiming it, but what comes out is gas (gas.js)
  m712: { dmg: 42, rate: 3, mag: 20, mags: 1, range: 45, acc: 0.72, reload: 2, spread: 0.022, snd: 'smg', model: 'm712' },
  kar98: { dmg: 250, rate: 0.4, mag: 5, mags: 9, range: 150, acc: 0.98, reload: 2.8, spread: 0.004, pierce: 0.7, scope: 1, snd: 'rifle', model: 'kar98' },
  flak38: { dmg: 42, rate: 12, mag: 200, mags: 4, range: 140, acc: 0.62, reload: 3.6, spread: 0.016, burst: 14, rest: 0.45, pierce: 0.5, air: 1, burstAt: 2.2, snd: 'flak38' },
  mortar: { shell: 1, dmg: 190, blast: 6.6, rate: 0.27, mag: 1, mags: 26, range: 175, min: 26, crater: 2.3, snd: 'mortar' },
  pak: { shell: 1, direct: 1, sight: 2.6, dmg: 620, blast: 3.2, rate: 0.27, mag: 1, mags: 40, range: 190, crater: 1.6, snd: 'pak' },
  flak: { shell: 1, direct: 1, sight: 2.6, dmg: 900, blast: 5.2, rate: 0.24, mag: 1, mags: 40, range: 190, crater: 2.4, snd: 'flak' },
  tank: { shell: 1, direct: 1, dmg: 460, blast: 4.2, rate: 0.2, mag: 1, mags: 999, range: 120, crater: 1.9, snd: 'pak' },
  nebel: { shell: 1, salvo: 6, gap: 0.45, dmg: 380, blast: 8, scatter: 7, rate: 0.048, mag: 1, mags: 40, range: 200, min: 46, least: 5, crater: 2.5, snd: 'nebel' }, // six rockets at a time, spread over a circle that wide (rockets.js). Below `least` the crowd is not worth them
  schreck: { shell: 1, direct: 1, carry: 1, sight: 1.7, big: 600, dmg: 1150, blast: 2.4, rate: 1, reload: 7, mag: 1, mags: 6, range: 88, crater: 1.3, snd: 'schreck', model: 'schreck' }, // carried: when all six are gone he has to fetch new ones. big: what has less strength than this is not worth a rocket
  kwk36: { shell: 1, direct: 1, dmg: 900, blast: 4.8, rate: 0.17, mag: 1, mags: 999, range: 150, crater: 2.2, snd: 'pak' }, // the 88 of the Tiger
};

/** Soldiers for hire. `n` is how many men come out of the bunker for the price. */
export const UNITS = {
  rifle: { gold: 25, hp: 100, w: 'g43', n: 1, speed: 4.5 },
  smg: { gold: 40, hp: 115, w: 'mp40', n: 1, speed: 4.9 },
  mg: { gold: 70, hp: 100, w: 'mg42', n: 1, speed: 4.0 },
  flamer: { gold: 60, hp: 130, w: 'flame', n: 1, speed: 4.1, tech: 'flamer' },
  gasser: { gold: 90, hp: 130, w: 'gas', n: 1, speed: 4.1, tech: 'gasser' },
  sniper: { gold: 85, hp: 90, w: 'kar98', n: 1, speed: 4.4, tech: 'sniper' },
  engineer: { gold: 35, hp: 100, w: 'mp40', n: 1, speed: 4.7, build: 2.6 },
  officer: { gold: 120, hp: 130, w: 'm712', n: 1, speed: 4.9 },
  mortar: { gold: 110, hp: 95, w: 'mortar', n: 2, speed: 4.0, tech: 'mortar' },
  schreck: { gold: 160, hp: 110, w: 'schreck', n: 2, speed: 4.3, tech: 'schreck' },
  medic: { gold: 70, hp: 120, w: 'm712', n: 2, speed: 5, tech: 'aid' },
  halftrack: { gold: 420, hp: 1500, vehicle: 'halftrack', w: 'mg42', speed: 5.2, tech: 'halftrack', box: [1.3, 3.1] },
  // tank: where its turret turns (metres before the middle of the hull), how far the muzzle is from there and from the trunnions, how high it lies, how fast the turret goes round, the commander's hatch in the turret (to the left, up, before the ring), and where the machine gun beside the gun fires (before the ring, up)
  panzer: { gold: 780, hp: 4200, vehicle: 'panzer', w: 'tank', speed: 4.2, tech: 'panzer', box: [1.6, 3.4], tank: { ring: -0.55, tube: 4.15, arm: 3.22, high: 2.12, turn: 1.3, hatch: [0, 1.62, -0.53], coax: [2, 2.02] } },
  // quad: four barrels that also fire steeply upwards (muzzle.js), lay: how fast they go up and down. The turret is open at the top, and the armour of it is thin
  wirbel: { gold: 690, hp: 2700, vehicle: 'wirbel', w: 'flak38', speed: 4.6, tech: 'wirbel', box: [1.6, 3.4], tank: { ring: -0.55, tube: 1.55, arm: 1.5, high: 2.43, turn: 2.1, lay: 1.7, quad: 1, hatch: [0.55, 1.77, -0.62] } },
  tiger: { gold: 1450, hp: 7600, vehicle: 'tiger', w: 'kwk36', speed: 3.4, tech: 'tiger', box: [1.8, 3.3], tank: { ring: 0.15, tube: 5.65, arm: 4.62, high: 2.28, turn: 0.8, hatch: [0.47, 1.8, -0.62], coax: [1.75, 2.3] } },
};

/** The squad an officer leads. n: how many men, join: from how far he takes a man in, hold: at what distance he loses him, back: how far he stands
 *  behind them, metres; speed, aim: how much faster they run and more often they hit; nerve: what is left of a fright, rest: how much faster it wears off. */
export const SQUAD = { n: 8, join: 26, hold: 46, back: 13, speed: 1.18, aim: 1.22, nerve: 0.55, rest: 1.7, firm: 0.6 };
/** Told to wait: they fire once something is this close to the squad (r) or to a man (self), and the first seconds (last) are laid with more care (aim). */
export const WAIT = { r: 34, self: 16, last: 5, aim: 1.3 };
/** His stun grenade: how wide it works, for how long, how far he throws it. */
export const STUN = { r: 7, last: 1, reach: 17 };

/**
 * Structures. box: half width and half depth; build: man-seconds; detour: how many extra metres a monster would rather
 * walk than break it; men: what it costs a soldier to cross (50 and up is closed); posts: places to fight from
 * [x, z, stance, cover, height]; crew: posts that serve the gun; ward, duck, slit: how it protects (shelter.js);
 * a stance of 'aim' is a place behind something too high to fire over on one knee: he stands up to fire and goes down to load;
 * aim, punch: how much better the men in it hit, and how much harder.
 */
export const STRUCTS = {
  hq: { hp: 5200, box: [9, 7], build: 1, detour: 0, men: 99, h: 5, ammo: 1, fixed: 1, posts: [[-3.4, 9.9, 'kneel', 0.6, 0], [0.4, 9.9, 'kneel', 0.6, 0], [3.6, 1.6, 'kneel', 0.7, 4.05], [12.4, 3.7, 'aim', 0.6, 0, 1.0], [12.4, 1.9, 'kneel', 0.6, 0, 1.4]] },
  // an empty stone house: windows on three floors, four men to a floor
  villa: { hp: 3000, box: [4.2, 3.5], build: 30, detour: 24, men: 99, h: 9, roof: 1, fixed: 1, round: 1, ward: 'shut', slit: 0.22, aim: 1.1, posts: [5.75, 2.95, 0.15].flatMap((h) => [[-1.9, 2.5, 'aim', 0.85, h], [1.9, 2.5, 'aim', 0.85, h], [3.2, 0.9, 'aim', 0.85, h, 1.57], [-3.2, 0.9, 'aim', 0.85, h, -1.57]]) },
  rubble: { hp: 1200, box: [4.4, 3.7], build: 1, detour: 9, men: 99, h: 1.5, fixed: 1, posts: [[-2.4, -4.25, 'aim', 0.6, 0], [0, -4.25, 'aim', 0.6, 0], [2.4, -4.25, 'aim', 0.6, 0]] }, // what is left of it
  bags: { gold: 25, hp: 420, box: [2.0, 0.45], build: 5, detour: 9, men: 60, h: 1, cat: 'def', posts: [[-1.2, -0.95, 'aim', 0.55, 0], [0, -0.85, 'aim', 0.55, 0], [1.2, -0.95, 'aim', 0.55, 0]] },
  wire: { gold: 20, hp: 260, box: [2.2, 0.7], build: 4, detour: 7, men: 70, h: 1, cat: 'def', slow: 0.28, dps: 7, pass: 1 },
  hedgehog: { gold: 15, hp: 600, box: [0.85, 0.85], build: 3, detour: 3, men: 8, h: 1.2, cat: 'def', pass: 1, slow: 0.75 },
  teeth: { gold: 60, hp: 2600, box: [4.6, 1.7], build: 11, detour: 14, men: 30, h: 1.1, cat: 'def', pass: 1, slow: 0.45, big: 1 },
  mines: { gold: 45, hp: 1, box: null, build: 5, h: 0.1, cat: 'def', count: 7, spread: 3.4, dmg: 210, blast: 3.4 },
  foxhole: { gold: 30, hp: 360, box: [1.3, 1.2], build: 5, detour: 3, men: 2, h: 0.5, cat: 'def', posts: [[-0.5, 0.15, 'aim', 0.72, -0.42], [0.55, 0.15, 'aim', 0.72, -0.42]], dig: 0.55, ward: 'front', duck: 0.75 },
  trench: { gold: 70, hp: 700, box: [3.4, 1.0], build: 11, detour: 4, men: 2, h: 0.5, cat: 'def', posts: [[-2.4, 0.05, 'aim', 0.72, -0.42], [-0.8, 0.05, 'aim', 0.72, -0.42], [0.8, 0.05, 'aim', 0.72, -0.42], [2.4, 0.05, 'aim', 0.72, -0.42]], dig: 0.7, ward: 'front', duck: 0.6 },
  nest: { gold: 130, hp: 760, box: [1.8, 1.7], build: 10, detour: 9, men: 1, h: 1, cat: 'gun', gun: 'mg42', crew: 1, posts: [[0, -0.62, 'gunner', 0.62, 0], [-1.05, -0.4, 'kneel', 0.6, 0], [1.05, -0.4, 'kneel', 0.6, 0]], gunAt: [0, 0, 0.22], ward: 'shut', aim: 1.15, punch: 1.1 },
  casemate: { gold: 340, hp: 3600, box: [3.1, 2.6], build: 26, detour: 30, men: 3, h: 3, cat: 'gun', gun: 'mg42', crew: 1, tech: 'concrete', roof: 1, posts: [[0, -0.2, 'gunner', 0.92, 0.12], [-1.05, 0.85, 'aim', 0.92, 0.12], [1.05, 0.85, 'aim', 0.92, 0.12]], gunAt: [0, 0.13, 0.65], ward: 'shut', slit: 0.3, aim: 1.2, punch: 1.15 },
  mortarpit: { gold: 140, hp: 620, box: [2.2, 2.2], build: 10, detour: 8, men: 1, h: 0.8, cat: 'gun', gun: 'mortar', crew: 2, tech: 'mortar', posts: [[-0.38, 0, 'crew', 0.55, 0], [0.54, 0.4, 'loader', 0.55, 0, -1.57]], gunAt: [0, 0, 0.12], ward: 'shut', aim: 1.3, punch: 1.1 },
  pak40: { gold: 300, hp: 900, box: [1.9, 2.2], build: 14, detour: 10, men: 1, h: 1.4, cat: 'gun', gun: 'pak', crew: 2, tech: 'pak40', posts: [[-0.75, -0.75, 'crew', 0.6, 0, 0.1], [0.8, -1.2, 'crew', 0.6, 0, -0.3]], gunAt: [0, 0, 0], tip: [1.15, 3.35], ward: 'shut' },
  flak88: { gold: 560, hp: 1600, box: [3.4, 3.4], build: 24, detour: 14, men: 1, h: 2.2, cat: 'gun', gun: 'flak', crew: 3, tech: 'flak88', posts: [[-1.35, -1.6, 'crew', 0.55, 0, 0.2], [1.35, -1.8, 'crew', 0.55, 0, -0.2], [0.3, -3, 'crew', 0.5, 0, 0]], gunAt: [0, 0, 0], tip: [1.92, 3.95], ward: 'shut' },
  flaktower: { gold: 320, hp: 1900, box: [2.95, 2.95], build: 20, detour: 12, men: 60, h: 4.2, cat: 'gun', gun: 'flak38', crew: 3, tech: 'flak38', posts: [[0, -1.85, 'crew', 0.6, 3.4, 0], [-1.75, -0.7, 'crew', 0.6, 3.4, 0.5], [1.75, 0.3, 'crew', 0.6, 3.4, -0.6]], gunAt: [0, 3.76, 0.1], quad: 1, ward: 'shut', guard: 17 },
  nebel: { gold: 300, hp: 640, box: [2.7, 2.6], build: 14, detour: 9, men: 1, h: 0.9, cat: 'gun', gun: 'nebel', crew: 3, tech: 'nebel', posts: [[-1.02, -0.95, 'crew', 0.55, 0, 0.2], [0.95, -1.15, 'crew', 0.55, 0, -0.3], [-0.35, -1.75, 'crew', 0.5, 0, 0]], gunAt: [0, 0, 0.35], ward: 'shut' },
  tower: { gold: 160, hp: 700, box: [1.9, 1.9], build: 14, detour: 8, men: 60, h: 10, cat: 'gun', tech: 'tower', posts: [[-1.05, 0.78, 'aim', 0.5, 8.6], [0.35, 0.95, 'aim', 0.5, 8.6]], perch: 1, far: 1.35, aim: 1.3, bar: ['mortar', 'medic', 'flamer', 'gasser', 'schreck'], light: { len: 70, wide: 0.16, power: 0.9, y: 9.74 }, ward: 'shut' },
  searchlight: { gold: 110, hp: 420, box: [1.4, 1.7], build: 9, detour: 6, men: 60, h: 2.6, cat: 'sup', light: { len: 135, wide: 0.105, power: 1.5, y: 2.2 } },
  lamp: { gold: 25, hp: 120, box: [0.3, 0.3], build: 3, detour: 1, men: 60, h: 5, cat: 'sup', pool: 15 },
  dump: { gold: 80, hp: 520, box: [2.0, 1.3], build: 8, detour: 8, men: 60, h: 1.7, cat: 'sup', ammo: 1 },
  aid: { gold: 120, hp: 420, box: [2.5, 3.4], build: 9, detour: 8, men: 60, h: 2.4, cat: 'sup', tech: 'aid', care: 1 },
  hangar: { gold: 420, hp: 1500, box: [9.4, 7.6], build: 26, detour: 14, men: 60, h: 5.7, cat: 'sup', tech: 'stuka', pool: 12, max: 3, slots: 1, rearm: 34 },
  workshop: { gold: 240, hp: 700, box: [3.0, 2.3], build: 16, detour: 8, men: 60, h: 2.8, cat: 'sup', tech: 'workshop', income: 110, max: 4 },
};
// (the hangar goes on one of the plots beside the airstrip, and brings its own plane)
/** How many places in the army one purchase takes. A tank brings no men of its own: its crew comes from those already here. */
export const seats = (k) => (UNITS[k].vehicle ? 0 : UNITS[k].n);
/** Does he carry a tank on his back, with fire or with gas? */
export const packs = (k) => !!WEAPONS[UNITS[k]?.w]?.flame;
/** Has he a weapon of his own that is worth more in his hands than any gun he could serve? He neither mans a fixed gun nor a vehicle. */
export const keeps = (k) => k === 'sniper' || k === 'schreck' || packs(k);
/** The men and vehicles on the field, counted by kind. */
export const head = (sim) => { const n = {}; for (const m of [...sim.soldiers, ...sim.vehicles]) if (!m.dead) n[m.k] = (n[m.k] || 0) + 1; return n; };
export const BUILD_MENU = ['dump', 'bags', 'wire', 'hedgehog', 'mines', 'foxhole', 'trench', 'teeth', 'nest', 'casemate', 'mortarpit', 'nebel', 'pak40', 'flak88', 'flaktower', 'tower', 'searchlight', 'lamp', 'aid', 'workshop', 'hangar'];
export const HIRE_MENU = ['rifle', 'smg', 'mg', 'officer', 'flamer', 'gasser', 'sniper', 'engineer', 'medic', 'mortar', 'schreck', 'halftrack', 'wirbel', 'panzer', 'tiger'];

/** Calls for help from outside. Each has a number of uses per night. */
export const SUPPORT = {
  flare: { gold: 15, uses: 6, cd: 6, r: 46, last: 30 },
  barrage: { gold: 0, uses: 1, cd: 25, r: 15, tech: 'barrage', shells: 12, dmg: 260, blast: 7 },
  stuka: { gold: 0, uses: 0, cd: 1, r: 13, seek: 20, tech: 'stuka', dmg: 1500, blast: 13 },
  para: { gold: 0, uses: 1, cd: 40, r: 12, tech: 'para', men: 8, more: 4, alt: 46, speed: 40, gap: 0.17, lead: 4.2 },
};
/** How many men jump at this level of it: from the third on a full stick of twelve, two of them with a machine gun. */
export const stick = (lvl) => SUPPORT.para.men + (lvl > 2 ? SUPPORT.para.more : 0);
export const jumper = (i, lvl) => (i % 4 === 3 ? 'smg' : lvl > 2 && i % 6 === 2 ? 'mg' : 'rifle');
/** Where the transport is t seconds after the call, along its line of flight: the picture and the men who jump both use this. */
export const flightOf = (t, men = SUPPORT.para.men) => { const d = SUPPORT.para; return (t - d.lead - ((men - 1) / 2) * d.gap) * d.speed; };

/**
 * Monsters. r: body radius, reach: how far a blow carries, aggro: how near a man must be to draw it,
 * gold: bounty, armour: share of small-arms damage it shrugs off, danger: how much a sniper wants it dead,
 * leap: jumps over low works, siege: goes for the works and breaks them faster,
 * burrow: digs through sand, land: how fast it crawls where there is none (worm.js),
 * arms: reaches for men, vehicles and works with ten of them, each a creature of its own (`limb`, kraken.js),
 * shell: turns away what comes from ahead, and the small ones walk behind it (hermit.js),
 * needle: seeks out the wounded and turns them (coat.js),
 * hover: flies and spits from this far off, brood: what it brings forth, how many, and how often,
 * roll: rolls over men and wire and sticks on steel, and its spines fly when it dies (urchin.js), arc: throws lightning that jumps from man to man (eel.js),
 * veil: drifts over the others and heals them, sink: how fast it comes down when it is dead (jelly.js), maw: eats the dead and grows by it (mound.js).
 */
export const MONSTERS = {
  drowned: { hp: 84, speed: 2.05, r: 0.42, h: 1.78, reach: 1.35, dmg: 13, cd: 1.5, hit: 0.5, aggro: 14, gold: 1, look: ['drowned', 'husk'] },
  runner: { hp: 56, speed: 5.0, r: 0.4, h: 1.72, reach: 1.3, dmg: 10, cd: 1.1, hit: 0.5, aggro: 22, gold: 2, look: ['husk'] },
  bloater: { hp: 420, speed: 1.6, r: 0.75, h: 2.3, reach: 1.7, dmg: 0, cd: 9, hit: 0.2, aggro: 9, gold: 6, blast: 6, burst: 170, danger: 1.5, look: ['bloater'] },
  stalker: { hp: 190, speed: 4.6, r: 0.48, h: 1.9, reach: 1.5, dmg: 34, cd: 1.3, hit: 0.5, aggro: 34, gold: 6, hide: 1, danger: 1.6, look: ['stalker'] },
  ripper: { hp: 420, speed: 3.1, r: 0.5, h: 2.05, reach: 1.9, dmg: 42, cd: 1.0, hit: 0.5, aggro: 15, gold: 7, regen: 9, danger: 1.4, look: ['ripper'] },
  brute: { hp: 2300, speed: 3.1, r: 1.25, h: 3.6, reach: 3.0, dmg: 130, cd: 2.0, hit: 0.5, aggro: 9, gold: 30, armour: 0.35, crush: 2.2, charge: 6.2, danger: 1.2, look: ['brute'] },
  mantis: { hp: 150, speed: 7.5, r: 0.7, h: 1.7, reach: 2.0, dmg: 28, cd: 1.2, hit: 0.5, aggro: 200, gold: 8, fly: 7, danger: 2, look: ['mantis'] },
  goonch: { hp: 1500, speed: 2.2, r: 0.95, h: 2.9, reach: 2.4, dmg: 70, cd: 2.0, hit: 0.5, aggro: 9, gold: 30, armour: 0.5, spit: { range: 46, dmg: 75, blast: 3.4, cd: 6.5 }, danger: 2.2, look: ['goonch'] },
  hound: { hp: 120, speed: 7.6, r: 0.5, h: 1.45, reach: 1.7, dmg: 22, cd: 1.0, hit: 0.5, aggro: 38, gold: 3, leap: 1, look: ['hound'] },
  butcher: { hp: 1350, speed: 2.4, r: 0.95, h: 3.1, reach: 2.6, dmg: 62, cd: 1.7, hit: 0.5, aggro: 7, gold: 24, armour: 0.4, siege: 3, danger: 1.8, look: ['butcher'] },
  coat: { hp: 190, speed: 2.9, r: 0.5, h: 2.05, reach: 1.7, dmg: 26, cd: 1.5, hit: 0.5, aggro: 60, gold: 14, needle: 1, danger: 3, look: ['coat'] },
  hermit: { hp: 4300, speed: 1.75, r: 2.6, h: 5.2, reach: 4.4, dmg: 150, cd: 2.6, hit: 0.5, aggro: 8, gold: 70, armour: 0.3, siege: 1.6, crush: 2.4, shell: 1, danger: 1.2, look: ['hermit'] },
  kraken: { hp: 6500, speed: 7.6, r: 2.4, h: 8.2, reach: 5, dmg: 140, cd: 2.4, hit: 0.5, aggro: 0, gold: 260, armour: 0.2, crush: 1.6, boss: 1, arms: 1, danger: 1.6, look: ['kraken'] },
  krakenarm: { hp: 300, speed: 0, r: 0.7, h: 1.6, reach: 0, dmg: 0, cd: 9, hit: 0.5, aggro: 0, gold: 6, limb: 1, danger: 1.4, look: ['krakenarm'] },
  ray: { hp: 170, speed: 6.4, r: 0.85, h: 1.6, reach: 0.4, dmg: 0, cd: 2, hit: 0.5, aggro: 200, gold: 9, fly: 11, hover: 22, spit: { range: 36, dmg: 46, blast: 2.6, cd: 6 }, danger: 2.6, look: ['ray'] },
  matron: { hp: 15000, speed: 2.3, r: 3, h: 6.2, reach: 6, dmg: 170, cd: 2.8, hit: 0.5, aggro: 13, gold: 300, armour: 0.4, crush: 3, boss: 1, brood: { k: 'hound', n: 3, cd: 9 }, danger: 1.5, look: ['matron'] },
  worm: { hp: 9000, speed: 6, r: 2.4, h: 3.4, reach: 7, dmg: 260, cd: 3.2, hit: 0.5, aggro: 60, gold: 80, armour: 0.45, burrow: 1, land: 3.2, crush: 1, boss: 1, look: ['worm'] },
  urchin: { hp: 620, speed: 6.6, r: 1.1, h: 2.6, reach: 2.1, dmg: 44, cd: 1.9, hit: 0.5, aggro: 11, gold: 14, armour: 0.2, leap: 1, roll: 1, danger: 1.7, look: ['urchin'] },
  eel: { hp: 1500, speed: 2.6, r: 0.9, h: 1.7, reach: 2.7, dmg: 52, cd: 1.6, hit: 0.5, aggro: 10, gold: 26, armour: 0.15, arc: 1, danger: 2.8, look: ['eel'] },
  jelly: { hp: 2100, speed: 2.1, r: 2.6, h: 2.6, reach: 7, dmg: 120, cd: 3, hit: 0.52, aggro: 0, gold: 34, fly: 10, veil: 1, sink: 3.6, danger: 2.4, look: ['jelly'] },
  mound: { hp: 11000, speed: 1.85, r: 3, h: 5.2, reach: 5.2, dmg: 190, cd: 2.8, hit: 0.5, aggro: 11, gold: 220, armour: 0.35, crush: 3, boss: 1, maw: 1, danger: 1.5, look: ['mound'] },
  leviathan: { hp: 42000, speed: 1.9, r: 5.5, h: 13, reach: 11, dmg: 420, cd: 3.4, hit: 0.5, aggro: 14, gold: 1500, armour: 0.55, crush: 5, spit: { range: 95, dmg: 150, blast: 7, cd: 7, n: 3 }, brood: { k: 'drowned', n: 9, cd: 14 }, boss: 1, look: ['leviathan'] },
};

/** So many coats from every side. */
const coats = (n) => ['n', 'c', 's'].map((e) => ['coat', n, 0.3, 0.8, e]);
/** Each night: length, sky, and what comes out of the water. [type, count, from, to, lanes] with times as shares of the night.
 * grit: how much more killing they take that night. It is their flesh alone and not their blows: late in the campaign a handful of them
 * can pull down a sound command post in half a minute as it is, while the army still stands. The first three nights are for learning,
 * the ninth has the leviathan, the thirteenth is where an army short of tanks breaks for good, and the seventeenth is hard enough as it is: these have none.
 * From the seventh on there are urchins in every one of them. */
export const NIGHTS = [
  { len: 200, sky: 'clear', new: ['drowned'], w: [['drowned', 75, 0, 0.18, 'n'], ['drowned', 100, 0.22, 0.42, 's'], ['drowned', 165, 0.5, 0.78, 'a']] },
  { len: 215, sky: 'fog', new: ['bloater', 'runner'], w: [['drowned', 145, 0, 0.3, 'a'], ['runner', 50, 0.2, 0.38, 's'], ['bloater', 7, 0.3, 0.6, 'a'], ['drowned', 160, 0.42, 0.62, 'n'], ['runner', 60, 0.58, 0.78, 'a'], ['drowned', 110, 0.65, 0.82, 'c']] },
  { len: 230, sky: 'rain', new: ['stalker'], w: [['drowned', 215, 0, 0.3, 'a'], ['stalker', 14, 0.18, 0.4, 's'], ['runner', 80, 0.3, 0.5, 'n'], ['bloater', 10, 0.35, 0.65, 'a'], ['stalker', 20, 0.52, 0.76, 'a'], ['drowned', 230, 0.5, 0.8, 'a'], ['runner', 70, 0.66, 0.82, 's']] },
  { len: 240, sky: 'clear', grit: 1.05, new: ['hound'], w: [['drowned', 290, 0, 0.35, 'a'], ['hound', 35, 0.16, 0.3, 'n'], ['stalker', 24, 0.3, 0.55, 's'], ['hound', 50, 0.42, 0.56, 's'], ['bloater', 17, 0.4, 0.75, 'a'], ['drowned', 280, 0.5, 0.82, 'a'], ['hound', 60, 0.68, 0.82, 'a']] },
  { len: 250, sky: 'fog', grit: 1.05, new: ['brute'], w: [['drowned', 330, 0, 0.35, 'a'], ['brute', 2, 0.2, 0.32, 'n'], ['runner', 120, 0.3, 0.5, 's'], ['stalker', 34, 0.4, 0.65, 'a'], ['brute', 4, 0.52, 0.78, 'a'], ['drowned', 340, 0.5, 0.82, 'a'], ['bloater', 18, 0.6, 0.8, 'a'], ['hound', 30, 0.66, 0.8, 'n']] },
  { len: 260, sky: 'rain', grit: 1.06, new: ['mantis'], w: [['drowned', 375, 0, 0.35, 'a'], ['mantis', 26, 0.14, 0.32, 'a'], ['hound', 90, 0.3, 0.5, 'n'], ['runner', 130, 0.35, 0.58, 's'], ['stalker', 30, 0.4, 0.66, 'a'], ['mantis', 44, 0.52, 0.74, 'a'], ['brute', 6, 0.5, 0.8, 'a'], ['drowned', 385, 0.5, 0.82, 'a']] },
  { len: 265, sky: 'clear', grit: 1.08, new: ['urchin'], w: [['drowned', 415, 0, 0.36, 'a'], ['urchin', 4, 0.16, 0.32, 's'], ['runner', 170, 0.28, 0.52, 'a'], ['stalker', 44, 0.35, 0.62, 's'], ['mantis', 36, 0.42, 0.66, 'a'], ['urchin', 8, 0.5, 0.74, 'a'], ['hound', 100, 0.55, 0.78, 'n'], ['brute', 5, 0.5, 0.78, 'a'], ['drowned', 415, 0.5, 0.83, 'a']] },
  { len: 270, sky: 'seafog', grit: 1.08, new: ['ripper'], w: [['drowned', 440, 0, 0.36, 'a'], ['ripper', 22, 0.18, 0.4, 's'], ['runner', 180, 0.3, 0.55, 'a'], ['urchin', 9, 0.36, 0.72, 'a'], ['stalker', 24, 0.35, 0.65, 's'], ['hound', 100, 0.45, 0.66, 'n'], ['ripper', 36, 0.52, 0.8, 'a'], ['bloater', 14, 0.5, 0.8, 'a'], ['drowned', 440, 0.5, 0.83, 'a']] },
  { len: 300, sky: 'storm', new: ['leviathan'], w: [['drowned', 460, 0, 0.36, 'a'], ['runner', 160, 0.1, 0.4, 'a'], ['brute', 6, 0.2, 0.45, 'a'], ['leviathan', 1, 0.36, 0.38, 'c'], ['stalker', 68, 0.4, 0.7, 'a'], ['ripper', 78, 0.45, 0.78, 'a'], ['mantis', 48, 0.45, 0.78, 'a'], ['urchin', 9, 0.5, 0.76, 'a'], ['hound', 95, 0.55, 0.8, 'a'], ['drowned', 410, 0.46, 0.83, 'a']] },
  { len: 280, sky: 'clear', grit: 1.05, new: ['ray'], w: [['drowned', 540, 0, 0.36, 'a'], ['ray', 30, 0.14, 0.34, 'a'], ['hound', 265, 0.28, 0.5, 'a'], ['ripper', 135, 0.34, 0.62, 'n'], ['urchin', 4, 0.38, 0.56, 's'], ['ray', 57, 0.5, 0.76, 'a'], ['brute', 16, 0.5, 0.8, 's'], ['urchin', 7, 0.58, 0.78, 'a'], ['drowned', 540, 0.5, 0.83, 'a']] },
  { len: 285, sky: 'fog', grit: 1.03, new: ['worm'], w: [['drowned', 530, 0, 0.36, 'a'], ['worm', 3, 0.24, 0.26, 'c'], ['stalker', 130, 0.3, 0.6, 'a'], ['runner', 240, 0.35, 0.6, 'a'], ['worm', 3, 0.56, 0.58, 's'], ['urchin', 10, 0.4, 0.74, 'a'], ['mantis', 84, 0.45, 0.78, 'a'], ['bloater', 48, 0.5, 0.8, 'a'], ['ripper', 84, 0.5, 0.8, 'n'], ['drowned', 530, 0.5, 0.83, 'a']] },
  { len: 290, sky: 'rain', grit: 1.05, new: ['butcher'], w: [['drowned', 630, 0, 0.36, 'a'], ['butcher', 12, 0.18, 0.36, 's'], ['worm', 3, 0.42, 0.46, 'n'], ['hound', 330, 0.3, 0.55, 'a'], ['urchin', 13, 0.35, 0.76, 'a'], ['stalker', 110, 0.36, 0.64, 'n'], ['butcher', 27, 0.5, 0.78, 'a'], ['ray', 56, 0.45, 0.78, 'a'], ['runner', 240, 0.45, 0.75, 'n'], ['ripper', 96, 0.5, 0.8, 'a'], ['drowned', 630, 0.5, 0.83, 'a']] },
  { len: 295, sky: 'seafog', new: ['goonch', 'coat'], w: [['drowned', 640, 0, 0.36, 'a'], ['goonch', 9, 0.16, 0.36, 's'], ['ripper', 190, 0.3, 0.6, 'a'], ['runner', 280, 0.3, 0.6, 'a'], ['urchin', 12, 0.38, 0.76, 'a'], ['goonch', 18, 0.5, 0.78, 'a'], ['mantis', 125, 0.45, 0.8, 'a'], ['stalker', 165, 0.5, 0.82, 'n'], ['drowned', 640, 0.5, 0.84, 'a'], ['coat', 6, 0.3, 0.8, 'n'], ['coat', 6, 0.3, 0.8, 'c'], ['coat', 6, 0.3, 0.8, 's']] },
  { len: 300, sky: 'clear', grit: 1.1, new: ['matron'], w: [['drowned', 685, 0, 0.36, 'a'], ['hound', 180, 0.12, 0.34, 'a'], ['matron', 1, 0.26, 0.28, 'n'], ['urchin', 5, 0.32, 0.5, 's'], ['hound', 400, 0.35, 0.6, 'a'], ['butcher', 29, 0.4, 0.75, 'a'], ['ripper', 90, 0.45, 0.76, 'a'], ['matron', 1, 0.56, 0.58, 's'], ['ray', 74, 0.5, 0.8, 'a'], ['runner', 280, 0.5, 0.78, 'a'], ['urchin', 9, 0.56, 0.78, 'a'], ['drowned', 685, 0.5, 0.83, 'a'], ['coat', 7, 0.3, 0.8, 'n'], ['coat', 7, 0.3, 0.8, 'c'], ['coat', 7, 0.3, 0.8, 's']] },
  { len: 300, sky: 'storm', grit: 1.12, new: [], w: [['drowned', 675, 0, 0.36, 'a'], ['mantis', 170, 0.1, 0.36, 'a'], ['ray', 95, 0.24, 0.5, 'a'], ['runner', 420, 0.3, 0.6, 'a'], ['urchin', 16, 0.36, 0.76, 'a'], ['mantis', 215, 0.5, 0.78, 'a'], ['ray', 115, 0.55, 0.8, 'a'], ['bloater', 118, 0.45, 0.8, 'a'], ['drowned', 705, 0.5, 0.83, 'a'], ['coat', 8, 0.3, 0.8, 'n'], ['coat', 8, 0.3, 0.8, 'c'], ['coat', 8, 0.3, 0.8, 's']] },
  { len: 305, sky: 'fog', grit: 1.04, new: [], w: [['drowned', 610, 0, 0.36, 'a'], ['hound', 360, 0.1, 0.36, 'a'], ['stalker', 215, 0.25, 0.55, 'a'], ['urchin', 18, 0.32, 0.76, 'a'], ['worm', 4, 0.4, 0.5, 'a'], ['hound', 450, 0.52, 0.78, 'a'], ['ripper', 185, 0.45, 0.8, 'a'], ['drowned', 640, 0.5, 0.83, 'a'], ['coat', 9, 0.3, 0.8, 'n'], ['coat', 9, 0.3, 0.8, 'c'], ['coat', 9, 0.3, 0.8, 's']] },
  { len: 310, sky: 'rain', new: ['hermit'], w: [['drowned', 685, 0, 0.36, 'a'], ['brute', 20, 0.14, 0.4, 'a'], ['hermit', 2, 0.2, 0.24, 'a'], ['butcher', 34, 0.25, 0.55, 'a'], ['goonch', 25, 0.35, 0.7, 'a'], ['worm', 4, 0.36, 0.38, 'n'], ['urchin', 18, 0.4, 0.76, 'a'], ['brute', 20, 0.5, 0.78, 'a'], ['hermit', 4, 0.5, 0.72, 'a'], ['butcher', 36, 0.55, 0.8, 'a'], ['runner', 380, 0.4, 0.75, 'a'], ['drowned', 715, 0.5, 0.83, 'a'], ['coat', 8, 0.3, 0.8, 'n'], ['coat', 8, 0.3, 0.8, 'c'], ['coat', 8, 0.3, 0.8, 's']] },
  { len: 315, sky: 'seafog', grit: 1.07, new: ['kraken'], w: [['drowned', 740, 0, 0.36, 'a'], ['matron', 1, 0.2, 0.22, 's'], ['stalker', 265, 0.25, 0.55, 'a'], ['urchin', 20, 0.3, 0.76, 'a'], ['ray', 105, 0.4, 0.78, 'a'], ['matron', 1, 0.5, 0.52, 'n'], ['hermit', 4, 0.46, 0.7, 'a'], ['kraken', 3, 0.36, 0.6, 'a'], ['goonch', 9, 0.45, 0.78, 'a'], ['hound', 430, 0.5, 0.78, 'a'], ['ripper', 235, 0.5, 0.8, 'a'], ['drowned', 690, 0.5, 0.84, 'a'], ['coat', 10, 0.3, 0.8, 'n'], ['coat', 10, 0.3, 0.8, 'c'], ['coat', 10, 0.3, 0.8, 's']] },
  { len: 320, sky: 'clear', grit: 1.06, new: [], w: [['drowned', 800, 0, 0.36, 'a'], ['urchin', 7, 0.08, 0.28, 'n'], ['runner', 260, 0.16, 0.42, 'a'], ['worm', 2, 0.26, 0.28, 's'], ['mantis', 90, 0.28, 0.5, 'a'], ['hound', 500, 0.3, 0.6, 'a'], ['urchin', 9, 0.4, 0.58, 's'], ['butcher', 30, 0.36, 0.7, 'a'], ['stalker', 150, 0.45, 0.75, 'a'], ['worm', 3, 0.52, 0.6, 'a'], ['kraken', 3, 0.46, 0.66, 'a'], ['mantis', 100, 0.56, 0.78, 'a'], ['ripper', 250, 0.45, 0.8, 'a'], ['runner', 260, 0.55, 0.8, 'a'], ['urchin', 8, 0.66, 0.8, 'a'], ['drowned', 740, 0.5, 0.84, 'a'], ['coat', 10, 0.3, 0.8, 'n'], ['coat', 10, 0.3, 0.8, 'c'], ['coat', 10, 0.3, 0.8, 's']] },
  /* the last night: every creature there has been and the eel, which brings the lightning with it, and so that it can be held a good part fewer of each; most of them are ashore well before daybreak, because then it is not over yet */
  { len: 330, sky: 'storm', grit: 1.05, new: ['eel'], w: [['drowned', 640, 0, 0.36, 'a'], ['runner', 190, 0.04, 0.4, 'a'], ['hound', 280, 0.08, 0.3, 'a'], ['brute', 12, 0.16, 0.45, 'a'], ['bloater', 24, 0.2, 0.5, 'a'], ['hermit', 2, 0.24, 0.4, 'a'], ['stalker', 90, 0.25, 0.6, 'a'], ['leviathan', 1, 0.3, 0.32, 'n'], ['eel', 4, 0.26, 0.46, 'a'], ['coat', 10, 0.3, 0.75, 'n'], ['coat', 10, 0.3, 0.75, 'c'], ['coat', 10, 0.3, 0.75, 's'], ['ray', 60, 0.35, 0.7, 'a'], ['worm', 1, 0.38, 0.4, 's'], ['butcher', 12, 0.4, 0.72, 'a'], ['urchin', 12, 0.34, 0.74, 'a'], ['kraken', 2, 0.3, 0.42, 'a'], ['drowned', 560, 0.46, 0.83, 'a'], ['ripper', 75, 0.48, 0.78, 'a'], ['eel', 5, 0.5, 0.72, 'a'], ['mantis', 80, 0.48, 0.78, 'a'], ['goonch', 6, 0.48, 0.75, 'a'], ['matron', 1, 0.5, 0.52, 's'], ['kraken', 3, 0.5, 0.68, 'a']] },
];
/** The campaign is won on the morning after this night, counted from 0. */
export const LAST = NIGHTS.length - 1;
/** For those who play on after it. What the bombs broke open on the sea bed went on growing: a new creature each of the next two nights, all of them together in the third, one night under the eels and one of those that fly and roll, and then these five again, each time with more. */
export const AFTER = [
  { len: 310, sky: 'seafog', grit: 1.02, new: ['jelly'], w: [['drowned', 660, 0, 0.36, 'a'], ['jelly', 4, 0.1, 0.3, 'c'], ['brute', 17, 0.14, 0.42, 'a'], ['ripper', 210, 0.25, 0.58, 'a'], ['butcher', 31, 0.3, 0.6, 'a'], ['jelly', 9, 0.38, 0.62, 'a'], ['hermit', 3, 0.42, 0.66, 'a'], ['goonch', 23, 0.45, 0.78, 'a'], ['runner', 330, 0.4, 0.76, 'a'], ['urchin', 28, 0.46, 0.78, 'a'], ['eel', 7, 0.5, 0.78, 'a'], ['jelly', 8, 0.66, 0.8, 'a'], ['drowned', 680, 0.5, 0.83, 'a'], ...coats(8)] },
  { len: 320, sky: 'clear', grit: 1.14, new: ['mound'], w: [['drowned', 720, 0, 0.36, 'a'], ['runner', 290, 0.12, 0.4, 'a'], ['mound', 1, 0.14, 0.16, 'n'], ['butcher', 21, 0.2, 0.5, 'a'], ['hound', 380, 0.3, 0.6, 'a'], ['urchin', 40, 0.35, 0.7, 'a'], ['mound', 1, 0.3, 0.32, 's'], ['brute', 16, 0.4, 0.7, 'a'], ['mound', 1, 0.44, 0.46, 'c'], ['matron', 1, 0.5, 0.52, 'c'], ['mantis', 160, 0.45, 0.78, 'a'], ['ripper', 210, 0.48, 0.8, 'a'], ['mound', 1, 0.6, 0.62, 'n'], ['drowned', 690, 0.5, 0.84, 'a'], ...coats(10)] },
  { len: 330, sky: 'rain', grit: 1.1, new: [], w: [['drowned', 680, 0, 0.36, 'a'], ['urchin', 27, 0.06, 0.28, 'a'], ['hound', 290, 0.12, 0.4, 'a'], ['jelly', 7, 0.16, 0.4, 'a'], ['eel', 5, 0.2, 0.45, 'a'], ['mound', 1, 0.28, 0.3, 's'], ['stalker', 150, 0.3, 0.6, 'a'], ['butcher', 18, 0.35, 0.65, 'a'], ['hermit', 3, 0.35, 0.6, 'a'], ['ray', 100, 0.4, 0.74, 'a'], ['kraken', 2, 0.44, 0.56, 'a'], ['urchin', 32, 0.5, 0.76, 'a'], ['eel', 7, 0.52, 0.76, 'a'], ['jelly', 9, 0.52, 0.76, 'a'], ['mound', 1, 0.56, 0.58, 'n'], ['ripper', 170, 0.5, 0.8, 'a'], ['drowned', 680, 0.48, 0.84, 'a'], ...coats(9)] },
  { len: 305, sky: 'storm', grit: 1.04, new: [], w: [['drowned', 810, 0, 0.36, 'a'], ['eel', 6, 0.12, 0.34, 'n'], ['hound', 470, 0.16, 0.42, 'a'], ['stalker', 290, 0.28, 0.58, 'a'], ['eel', 10, 0.42, 0.66, 'a'], ['runner', 290, 0.35, 0.7, 'a'], ['worm', 4, 0.4, 0.5, 'a'], ['urchin', 40, 0.5, 0.78, 'a'], ['ripper', 320, 0.45, 0.8, 'a'], ['eel', 9, 0.68, 0.82, 's'], ['drowned', 850, 0.5, 0.83, 'a'], ...coats(8)] },
  { len: 300, sky: 'clear', grit: 1.08, new: [], w: [['drowned', 800, 0, 0.36, 'a'], ['urchin', 25, 0.1, 0.3, 's'], ['runner', 480, 0.24, 0.55, 'a'], ['mantis', 220, 0.3, 0.6, 'a'], ['urchin', 39, 0.44, 0.64, 'a'], ['brute', 21, 0.45, 0.78, 'a'], ['ripper', 160, 0.42, 0.78, 'a'], ['bloater', 110, 0.45, 0.8, 'a'], ['ray', 150, 0.5, 0.78, 'a'], ['urchin', 35, 0.68, 0.82, 'n'], ['drowned', 870, 0.5, 0.83, 'a'], ...coats(8)] },
];
/** The morning after that night does not stop them: for so many seconds more they come in daylight, and the command post has to stand until these are over.
 * They never thin out. The first rows are the fight itself; what follows them rises late, so that the sea is full when the bombers come, and most of it is too slow to reach the wall before then.
 * over: how many of each come out every second once those seconds are over, until the first bomb falls (Sim.bombed), as long as there are fewer than `most`. */
export const STAND = {
  len: 120, most: 1100,
  w: [['drowned', 230, 0, 0.8, 'a'], ['runner', 60, 0, 0.45, 'a'], ['hound', 60, 0.05, 0.7, 'a'], ['ripper', 16, 0.1, 0.6, 'a'], ['mantis', 12, 0.1, 0.6, 'a'], ['urchin', 3, 0.2, 0.6, 'a'],
    ['butcher', 10, 0.5, 1, 'a'], ['goonch', 8, 0.52, 1, 'a'], ['hermit', 3, 0.56, 0.9, 'a'], ['brute', 12, 0.6, 1, 'a'], ['runner', 150, 0.64, 1, 'a'], ['ripper', 24, 0.66, 1, 'a'], ['drowned', 260, 0.7, 1, 'a'], ['bloater', 10, 0.7, 1, 'a'], ['leviathan', 1, 0.74, 0.75, 'n'], ['hound', 30, 0.8, 1, 'a'], ['mantis', 10, 0.8, 1, 'a']],
  over: [['drowned', 6], ['runner', 2.8], ['hound', 0.6], ['ripper', 0.5], ['mantis', 0.2], ['brute', 0.2], ['butcher', 0.15], ['goonch', 0.1]],
};
/** Many men stand against them now, so every creature takes this much more killing than its card in the table says. */
export const HARDY = 1.4;
/** How much harder creatures are to kill, and how much harder they hit, as the nights go by. */
const TOUGH = (n) => 1 + n * 0.05 + Math.max(0, n - 2) * 0.2 + Math.max(0, n - 9) * 0.05;
export function nightPlan(n) {
  const hard = TOUGH(n); if (n <= LAST) return { ...NIGHTS[n], hard };
  const over = n - LAST, row = (over - 1) % AFTER.length, k = (1 + over * 0.08) / (1 + (row + 1) * 0.08), b = AFTER[row]; return { ...b, new: over > AFTER.length ? [] : b.new, hard, w: b.w.map(([t, c, a, e, l]) => [t, MONSTERS[t].boss ? c : Math.round(c * k), a, e, l]) }; // it goes on, worse each time
}
/**
 * The weather. aim: what is left of a man's chance to hit; see: how many metres off he can still make something out;
 * bank: a wall of fog comes up out of the sea every night. On most nights it stays out over the water; with `ashore` it
 * rolls in and lies over the beach until morning (Sim.fogAt).
 */
export const SKIES = {
  clear: { rain: 0, fog: 0.0011, low: 0.0, moon: 1, cloud: 0.18, wind: 0.35, sight: 1, aim: 1, see: 999, bank: 0.85 },
  fog: { rain: 0, fog: 0.0034, low: 0.024, moon: 0.62, cloud: 0.7, wind: 0.15, sight: 0.72, aim: 1, see: 58, bank: 1 },
  rain: { rain: 1, fog: 0.0024, low: 0.004, moon: 0.5, cloud: 1, wind: 0.8, sight: 0.82, aim: 0.75, see: 115, bank: 0.9 },
  storm: { rain: 1.35, fog: 0.0026, low: 0.004, moon: 0.45, cloud: 1.05, wind: 1.2, sight: 0.8, aim: 0.68, see: 100, thunder: 1, bank: 0.8 },
  seafog: { rain: 0, fog: 0.0018, low: 0.004, moon: 0.75, cloud: 0.55, wind: 0.12, sight: 0.8, aim: 1, see: 85, bank: 1, ashore: 1 },
  haze: { rain: 0, fog: 0.0013, low: 0.005, moon: 0.9, cloud: 0.4, wind: 0.25, sight: 0.95, aim: 1, see: 180, bank: 1 }, // what the last morning clears up to (Sim._clear)
};

/** Improvements bought with merit, on the evening of each night, once it is known what is coming. late: from this level on (counted from 0) only for those who play on
 *  after the last night. from: not before the evening of this night (counted from 0). */
export const TECH = {
  aim: { cat: 'men', cost: [1, 2, 3] }, vigor: { cat: 'men', cost: [1, 2, 3] }, boots: { cat: 'men', cost: [1, 2] }, nerve: { cat: 'men', cost: [1, 2] }, sniper: { cat: 'men', cost: [1] }, optics: { cat: 'men', cost: [2, 2], need: 'sniper' }, flamer: { cat: 'men', cost: [2, 2] }, schreck: { cat: 'men', cost: [2] }, gasser: { cat: 'men', cost: [3], late: 0 }, nades: { cat: 'men', cost: [2, 2] }, aid: { cat: 'men', cost: [1, 2] },
  mags: { cat: 'arms', cost: [1, 2] }, ap: { cat: 'arms', cost: [2, 3] }, mgtech: { cat: 'arms', cost: [2, 3] }, mortar: { cat: 'arms', cost: [1] }, shells: { cat: 'arms', cost: [2, 3], need: 'mortar' }, nebel: { cat: 'arms', cost: [2], need: 'mortar' }, pak40: { cat: 'arms', cost: [2] }, flak88: { cat: 'arms', cost: [3], need: 'pak40' }, flak38: { cat: 'arms', cost: [2] }, fuse: { cat: 'arms', cost: [2], need: 'flak38' }, loaders: { cat: 'arms', cost: [2, 2] },
  concrete: { cat: 'works', cost: [1] }, walls: { cat: 'works', cost: [1, 2, 3] }, tools: { cat: 'works', cost: [1, 2] }, barbs: { cat: 'works', cost: [1] }, sappers: { cat: 'works', cost: [1, 2] }, camo: { cat: 'works', cost: [1, 2] }, tower: { cat: 'works', cost: [1] }, lens: { cat: 'works', cost: [1] }, power: { cat: 'works', cost: [1], from: LAST }, workshop: { cat: 'works', cost: [1] },
  halftrack: { cat: 'heavy', cost: [2] }, wirbel: { cat: 'heavy', cost: [3], need: 'halftrack' }, panzer: { cat: 'heavy', cost: [3], need: 'halftrack' }, tiger: { cat: 'heavy', cost: [4], need: 'panzer' }, plate: { cat: 'heavy', cost: [2], need: 'halftrack' }, barrage: { cat: 'heavy', cost: [2, 2, 3] }, para: { cat: 'heavy', cost: [2, 2, 3], late: 2 }, stuka: { cat: 'heavy', cost: [3, 2, 3] }, bright: { cat: 'heavy', cost: [1] },
  hq: { cat: 'hq', cost: [2, 3, 4, 5], late: 3 }, supply: { cat: 'hq', cost: [2, 2] }, radio: { cat: 'hq', cost: [2] },
};
/** How many men the command post can feed: at first, and after each of its improvements. Every one of them makes room for more than the last. */
export const ROOM = [64, 112, 168, 240, 320];
export const START = { gold: 780, merit: 0, grant: (n) => 420 + n * 70 };
/** Three cards are dealt every time a night is lost, and one of them is taken into the next try: a point of merit, about as much gold as a whole night brings with all that is shot in it, or nothing. */
export const CARDS = ['merit', 'gold', 'skip'];
export const AID = { gold: (n) => 300 + n * 200, merit: 1 };
/** The evening as it was kept, with the card that was taken. What came for an earlier try is still in it. `due`: a card is still to be taken. */
export const helped = ({ due, ...save }, card) => (!due || !CARDS.includes(card) || card === 'skip' ? save : { ...save, [card]: save[card] + (card === 'gold' ? AID.gold(save.night) : AID.merit) });
export const PREP = 60;
/** So many dead are few for night n: it earns a point of merit, and nobody loses heart over it. */
export const few = (n) => 4 + n * 0.5;
/** What a night that cost too many men does to those who are left, for the whole of the next one. from: the share of all who stood there that night, lost for good, at which it begins,
 *  and with half its weight at once; full: the share at which it is worst. At its worst: fear: how much faster they take fright; rest: how much slower it leaves them; hold: how much less of it
 *  they bear before they run; crowd: how many fewer creatures around them they stand up to; aim: what is gone from every shot. */
export const GLOOM = { from: 0.3, full: 0.6, fear: 0.6, rest: 0.35, hold: 0.16, crowd: 0.25, aim: 0.2 };
/** How low their spirits are after such a night, from 0 to 1. toll: how many were lost, and out of how many. */
export const gloomOf = (toll, n) => { if (!toll || toll[0] <= few(n) || toll[0] < toll[1] * GLOOM.from) return 0; return Math.min(1, 0.5 + 0.5 * (toll[0] / toll[1] - GLOOM.from) / (GLOOM.full - GLOOM.from)); };
/** What fear does to a man's aim: this much of it is gone when he is at his wits' end, and the less he is afraid the less. */
export const TREMBLE = 0.4;
/** A recruit with no officer near (recruit.js). near: how close an officer has to be, metres; fear: how much faster he takes fright; sight: from how far off the creatures frighten him by merely coming, metres, and dread: how fast, at the worst; hold: how much less of it he bears before he runs; down, up: how much fear
 *  keeps him from firing, and how little lets him begin again; face: what is this near he fires at all the same, metres; run: how often a hit sends him running to the command post; home: closer to it than this he has nowhere to run to, metres; mend: the share of his
 *  strength they give him back there every second; rest: how long he stays at least, again: for how long after that he does not run once more, seconds. */
export const GREEN = { near: 22, fear: 1.4, sight: 30, dread: 0.28, hold: 0.1, down: 0.5, up: 0.3, face: 5, run: 0.6, home: 30, mend: 0.05, rest: 6, again: 25 };
/** How often there is nothing left to save: of the men who fall, and of the vehicles that are destroyed. Everybody else can be brought home, everything else mended. */
export const DOOM = { man: 0.1, car: 0.1 };
