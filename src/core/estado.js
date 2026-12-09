/* ---------- estado ---------- */
const S = { mode: 'menu', defChar: 'kael', selSlot: 0, padBlocked: false, startBiome: 0, biome: 0, clock: 0, time: 0, wave: 0, kills: 0, reacts: 0, rooms: 0, state: 'explore', queue: [], spawnT: 0, breakT: 0, shake: 0, hints: {}, boss: null, endT: -1, loseT: -1, portal: null, cur: null };
const players = [], lobby = [];
let P = null;
const CHAR_KEYS = Object.keys(CHARS);
function eachPlayer(fn) { const keep = P; for (const pl of players) { if (pl.dead) continue; P = pl; fn(pl); } P = keep; }
function nearestPlayer(x, z) { let best = null, bd = 1e9; for (const p of players) { if (p.dead) continue; const d = (p.pos.x - x) ** 2 + (p.pos.z - z) ** 2; if (d < bd) { bd = d; best = p; } } return best; }
const enemies = [], projs = [], turrets = [], vortexes = [], teles = [], drops = [], fxs = [], floats = [], zones = [], traps = [], hammers = [], chests = [];
const fxL = $('#fx');
const CH = () => CHARS[P.char];
const dmgMul = () => diffRamp('dmg') * (1 + 0.055 * lvlOf()) * routeMul() * (S.dmgTaken || 1);
const NP = () => Math.max(1, players.length);

