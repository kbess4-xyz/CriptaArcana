/* ---------- salvamento ---------- */
const SAVE_KEY = 'cripta-arcana-v2';
const META = (() => {
  const d = { crystals: 0, chap: 1, won: false, nightmareWon: false, prisonCleared: false, modeChapters: {}, up: {}, diff: 'normal' };
  try { return Object.assign(d, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { return d; }
})();
function saveMeta() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(META)); } catch (e) { /* sem armazenamento: segue sem salvar */ } }
const upL = k => META.up[k] || 0;

/* ---------- dificuldade e escala ---------- */
const DIFFS = {
  /* heal = cura ao fim de cada sala; orb = chance de orbe verde; fonte = fração curada; tempo = ritmo de tudo o que os monstros fazem
     (andar, esperar, preparar o golpe); boss = vida extra dos chefes; chase = velocidade mínima do chefe ao perseguir, em fração da do herói;
     lunge = segundos que um herói pode ficar longe do chefe antes de ele dar uma investida; xtra = chefe ganha um ataque extra em cada fase */
  facil: { n: 'Fácil', d: 'Monstros mais fracos e lentos. Um pouco de cura ao limpar cada sala.', hp: 0.85, dmg: 0.8, count: 0.9, heal: 0.15, trip: 0.6, orb: 0.08, fonte: 1, tempo: 0.92, boss: 0.9, chase: 0.5, lunge: 99, xtra: 0, elite: 0, gold: 1.15, cr: 0.6 },
  normal: { n: 'Normal', d: 'Monstros duros, chefes que perseguem de verdade.', hp: 1.45, dmg: 1.9, count: 1.3, heal: 0, trip: 0.2, orb: 0.03, fonte: 0.6, tempo: 1.12, boss: 1.0, chase: 0.75, lunge: 3.2, xtra: 0, elite: 0.1, gold: 1, cr: 1.3 },
  dificil: { n: 'Difícil', d: 'Tudo mais rápido e mais forte. Chefes caçam quem foge, golpes dão menos tempo de reação.', hp: 1.9, dmg: 2.6, count: 1.5, heal: 0, trip: 0.08, orb: 0.015, fonte: 0.4, tempo: 1.35, boss: 1.2, chase: 1.0, lunge: 1.5, xtra: 1, elite: 0.22, gold: 1, cr: 2 },
  pesadelo: { n: 'Pesadelo', d: 'Elites por toda parte e ritmo brutal. Para quem quer sofrer.', hp: 2.3, dmg: 3.2, count: 1.6, heal: 0, trip: 0.05, orb: 0.01, fonte: 0.3, tempo: 1.5, boss: 1.4, chase: 1.1, lunge: 1.0, xtra: 1, elite: 0.32, gold: 1, cr: 2.6 },
  infernal: { n: 'Infernal', d: 'Quase metade dos encontros pode trazer elites. Chefes perseguem sem descanso e as fontes recuperam pouca vida.', hp: 2.8, dmg: 3.9, count: 1.8, heal: 0, trip: 0.03, orb: 0.006, fonte: 0.2, tempo: 1.65, boss: 1.65, chase: 1.2, lunge: 0.85, xtra: 1, elite: 0.44, gold: 1, cr: 3.2 }
};
const modeRequirement = key => {
  if (key === 'pesadelo' && !META.won) return 'Conclua a campanha uma vez';
  if (key === 'infernal' && !META.nightmareWon) return 'Conclua a campanha no Pesadelo';
  return '';
};
S.diff = Object.hasOwn(DIFFS, META.diff) && !modeRequirement(META.diff) ? META.diff : 'normal';
const heroGoals = {
  nyra: 'Derrote o Carcereiro na Prisão de Pedra Negra.',
  lira: 'Chegue ao capítulo 2.',
  toran: 'Chegue ao capítulo 3.'
};
function heroOpen(key) {
  switch (key) {
    case 'kael': return true;
    case 'nyra': return META.prisonCleared || META.chap >= 2 || META.won;
    case 'lira': return META.chap >= 2 || META.won;
    case 'toran': return META.chap >= 3 || META.won;
    default: return false;
  }
}
function recordMilestone(change) {
  const locked = CHAR_KEYS.filter(k => !heroOpen(k));
  change();
  saveMeta();
  for (const k of locked) if (heroOpen(k)) lore(CHARS[k].name + ' desbloqueado! Disponível na seleção de heróis.', 5);
}
S.gold = 0;
const DIFF = () => DIFFS[S.diff] || DIFFS.normal;
function diffMul(k) { return DIFF()[k]; }
/* nos primeiros mapas a dificuldade entra pela metade e sobe até o pleno no 4º mapa, para o começo não ser uma parede */
const tempoNow = () => diffRamp('tempo');
function diffRamp(k) { const v = DIFF()[k], f = Math.min(1, 0.30 + 0.14 * lvlOf()); return 1 + (v - 1) * f; }
/* vida dos monstros: curva suave pela posição do mapa na campanha (14 mapas), dificuldade e jogadores */
function enemyHpMul(T) {
  const n = NP() - 1;
  if (T.ai === 'boss') return diffRamp('hp') * diffMul('boss') * (1 + 0.6 * n) * routeMul();
  return diffRamp('hp') * (1 + 0.12 * lvlOf()) * (1 + 0.3 * n) * routeMul();
}
const waveMul = () => (1 + 0.5 * (NP() - 1)) * diffRamp('count') * Math.min(1.10, 0.78 + 0.045 * lvlOf());
/* com 3 ou mais jogadores o chefe ganha um ataque a mais em cada fase */
function bossPool(B, ph) {
  const p = B.pools[ph - 1];
  if (NP() < 3 && !diffMul('xtra')) return p;
  const extra = (B.pools[Math.min(2, ph)] || []).find(a => !p.includes(a)) || (p.includes('summon') ? 'spiral' : 'summon');
  return p.includes(extra) ? p : [...p, extra];
}
function waveSpawned(e) {
  if (!e) return;
  if (S.forceElite > 0 || (S.cur?.category==='elite' && !S.cur.eliteSpawned)) { makeElite(e); if(S.cur) S.cur.eliteSpawned=true; }
  else if (Math.random() < diffMul('elite') * Math.min(1, 0.25 + 0.12 * lvlOf())) makeElite(e);
}
function makeElite(e) {
  if (e.elite || isBoss(e)) return;
  e.elite = true;
  e.T = { ...e.T, dmg: Math.round((e.T.dmg || 10) * 1.3), speed: e.T.speed * 1.08 };
  e.hp = e.maxHp = Math.round(e.maxHp * 2.4);
  e.baseScale *= 1.28;
  const a = new THREE.Mesh(ringGeo(), fadeMat(0xffb020, 0.75)); a.scale.setScalar(e.r * 1.7 / e.baseScale); a.position.y = 0.06; e.mesh.add(a); e.aura = a;
  for (const o of e.mats) { o.e = 0xff8a10; o.i = 0.32; }
}

