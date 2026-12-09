/* ---------- campanha e módulos de bioma ----------
   Cada mapa novo chama registerBiome({...}) num arquivo próprio (biomes/<key>.js).
   A ordem da história fica só aqui, em CAMPAIGN. Um mapa que ainda não existe é pulado.
   Capítulo 4 tem duas rotas (S.route 'A' ou 'B') que convergem no Cume. */
const GAME_EXPORTS = {}; // cada arquivo pode pôr funções aqui; viram window.__game.*
const STY = (typeof window !== 'undefined' && window.STORY) || null;
const capName = (id, k, d) => (STY && STY.capitulos[id] && STY.capitulos[id][k]) || d;
const CAMPAIGN = [
  { ch: 0, name: capName('prologo', 'sub', 'A Vigília'), sub: 'O Templo do Véu', keys: ['temple'], prologue: true },
  { ch: 1, name: capName('cap1', 'sub', 'A Fuga'), sub: 'Da prisão até a cripta dos Quatro', keys: ['prison', 'sewers', 'crypt'] },
  { ch: 2, name: capName('cap2', 'sub', 'As Profundezas'), sub: 'Minas, fogo e água escura', keys: ['mines', 'lava', 'lake'] },
  { ch: 3, name: capName('cap3', 'sub', 'A Luz'), sub: 'De volta ao céu aberto', keys: ['aurora', 'forest', 'elven', 'swamp'] },
  { ch: 4, name: capName('cap4', 'sub', 'A Montanha'), sub: 'Dois caminhos até o Cume', keys: ['village', 'desert', 'glacier', 'canyon', 'summit'],
    routes: { A: ['village', 'desert'], B: ['glacier', 'canyon'] }, final: 'summit' }
];
/* nível de perigo de cada mapa (escala de vida, dano, ouro e equipamento inicial) */
const MAP_LVL = { temple: 0, prison: 0, sewers: 1, crypt: 2, mines: 3, lava: 4, lake: 5, aurora: 6, forest: 7, elven: 8, swamp: 9, village: 10, glacier: 10, desert: 11, canyon: 11, summit: 13 };
/* id do roteiro (story.js) para a chave do mapa */
const STORY_KEY = { templo: 'temple', prisao: 'prison', esgotos: 'sewers', cripta: 'crypt', minas: 'mines', lava: 'lava', lago: 'lake', aurora: 'aurora', floresta: 'forest', ruinas: 'elven', pantano: 'swamp', vila: 'village', deserto: 'desert', geleira: 'glacier', desfiladeiro: 'canyon', cume: 'summit' };
const KEY_STORY = Object.fromEntries(Object.entries(STORY_KEY).map(([a, b]) => [b, a]));
/* ajustes de texto: o roteiro foi escrito antes de alguns chefes existirem */
const STORY_FIX = [
  ['Thalor nos traiu e levou os mapas da Montanha.', 'Aelindra nos traiu e levou os mapas da Montanha.'],
  ['Thalor foi meu mestre.', 'Aelindra foi minha mestra.'],
  ['Eu visitei Thalor na prisão dos elfos antes de ele fugir.', 'Eu visitei Aelindra na torre selada antes de ela cair.'],
  ['Ele traiu o próprio povo.', 'Ela traiu o próprio povo.']
];
const BIOME_MODS = {};
function registerBiome(def) {
  const bad = m => { console.error('registerBiome(' + def.key + '): ' + m); };
  if (!def.key || !def.rooms || !def.cors || !def.theme) return bad('faltam key, rooms, cors ou theme');
  for (const k in def.enemies || {}) { if (ETYPES[k]) bad('inimigo repetido ' + k); ETYPES[k] = def.enemies[k]; }
  for (const k in def.bosses || {}) { ETYPES[k] = { ...def.bosses[k].type, ai: 'boss', boss: k }; BOSSDEF[k] = def.bosses[k].def; }
  Object.assign(BOSS, def.bossPatterns || {});
  Object.assign(AI, def.ai || {});
  for (const k in def.hazards || {}) { HZK[k] = def.hazards[k]; if (def.hazards[k].color !== undefined) HZC[k] = [def.hazards[k].color, def.hazards[k].opacity ?? 0.35]; }
  BIOME_MODS[def.key] = def;
}
function assembleCampaign() {
  const base = {}; for (const b of BIOMES) base[b.key] = b;
  const list = [];
  for (const c of CAMPAIGN) for (const k of c.keys) {
    const b = BIOME_MODS[k] || base[k]; if (!b) continue;
    b.ch = c.ch; b.light = b.light || LIGHTS.crypt; b.spawnC = b.spawnC ?? 0x9a4aff; b.gateC = b.gateC ?? 0xb070ff;
    for (const r of b.rooms) for (const w of r.waves || []) for (const k2 in w) if (!ETYPES[k2]) console.error(`bioma ${k}, sala ${r.id}: inimigo desconhecido ${k2}`);
    if (c.routes) b.route = c.routes.A.includes(k) ? 'A' : c.routes.B.includes(k) ? 'B' : null;
    applyStoryToBiome(b);
    list.push(b);
  }
  BIOMES.splice(0, BIOMES.length, ...list);
  for (const c of CAMPAIGN) c.first = BIOMES.findIndex(b => b.ch === c.ch);
  if (STY && ETYPES.morvath) ETYPES.morvath.name = 'Morvath, o Devorador';
}
/* nome, subtítulo e falas do roteiro. As falas antigas do módulo saem quando o roteiro cobre o mapa. */
function applyStoryToBiome(b) {
  if (!STY) return;
  const id = KEY_STORY[b.key];
  if (id === 'templo') { b.name = STY.prologo.titulo; b.sub = STY.prologo.sub; b.sdef = { prologue: true }; b.story = null; b.heroLines = null; return; }
  const M = STY.mapas[id]; if (!M) return;
  b.name = M.nome; b.sub = M.sub; b.sdef = M; b.story = null; b.heroLines = null;
}
const chapterOf = b => CAMPAIGN.find(c => c.ch === (BIOMES[b] || {}).ch);
const biomeIdx = k => BIOMES.findIndex(b => b.key === k);
/* sequência jogável: prólogo, capítulos 1 a 3, a rota escolhida e o Cume */
function playSeq(route) {
  const out = [];
  for (const c of CAMPAIGN) {
    let keys = c.keys;
    if (c.routes) { const r = route || S.route; keys = r ? [...c.routes[r], c.final] : []; }
    for (const k of keys) { const i = biomeIdx(k); if (i >= 0) out.push(i); }
  }
  return out;
}
/* próximo mapa; null = fim; 'route' = falta escolher a rota do capítulo 4 */
function nextBiome(b) {
  const seq = playSeq(), i = seq.indexOf(b);
  if (i >= 0 && i < seq.length - 1) return seq[i + 1];
  if (BIOMES[b] && BIOMES[b].ch === 3 && !S.route && CAMPAIGN.find(c => c.ch === 4)) return 'route';
  if (i < 0 && BIOMES[b] && BIOMES[b].route) { const f = biomeIdx('summit'); return f > b ? f : null; }
  return null;
}
const isFinalBiome = b => BIOMES[b] && BIOMES[b].key === 'summit' || (BIOMES[b] && nextBiome(b) === null && BIOMES[b].ch === 4 && !BIOMES[b].route);
const lvlOf = b => { const B = BIOMES[b ?? S.biome]; return B ? (MAP_LVL[B.key] ?? (b ?? S.biome)) : 0; };
/* força dos monstros conforme a rota (A mais fraca, B mais forte) */
function routeMul() {
  const B = BIOMES[S.biome]; if (!B || !B.route || !STY) return 1;
  return B.route === 'A' ? 0.85 : 1.3;
}
const BASE_LINE_IDX = { crypt: 0, lava: 1, aurora: 2, forest: 3 };
function heroLines(b) {
  const B = BIOMES[b];
  if (B.sdef) return; // o roteiro já tem as falas de entrada
  for (const pl of players) {
    const l = B.heroLines ? B.heroLines[pl.char] : CHARS[pl.char].lines[BASE_LINE_IDX[B.key]];
    if (l) say(l.includes(':') && l.indexOf(':') < 12 ? l : `${CHARS[pl.char].name}: ${l}`, 3);
  }
}

/* ================= fluxo da campanha =================
   dificuldade e escala, ouro e mercador, Santuário (progressão entre partidas),
   diálogos e história, eventos nas salas calmas, companheiros e traidores. */

