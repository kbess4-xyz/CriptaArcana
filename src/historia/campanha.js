/* ================= história: O Selo das Quatro Chamas =================
   Usa window.STORY (story.js) como fonte das falas. Aqui ficam: falantes e retratos,
   falas de mapa e de chefe, o prólogo jogável, a escolha de rota do capítulo 4,
   as quatro chamas (bênçãos e especial do herdeiro), companheiros do roteiro
   (oferta, recusa, pistas, traição, confronto) e os dois finais. */

/* ---------- interface própria da história ---------- */
(() => {
  const st = document.createElement('style');
  st.textContent = `
#obj{position:absolute;top:58px;left:50%;transform:translateX(-50%);max-width:min(620px,80vw);text-align:center;font-size:15px;line-height:1.35;color:#fff3d0;border-color:#c9a24a;background:rgba(26,16,32,.88)}
#obj b{color:#ffd27a}#obj.hide{display:none}
#flames{position:absolute;top:50px;right:150px;display:flex;gap:4px;align-items:center}
#flames .fl{width:24px;height:30px;position:relative}
#flames .fl svg{width:24px;height:30px}
#flames .fl.off svg{opacity:.28;filter:grayscale(1)}
#flames .fl.stolen svg{opacity:.5;filter:grayscale(.6)}
#flames .fl.stolen:after{content:'';position:absolute;left:2px;right:2px;top:14px;height:2px;background:#ff4a4a;transform:rotate(-35deg)}
#flames .fl.tr{animation:flTrem .18s infinite}
#flames .fag{width:14px;height:14px;border-radius:50%;background:radial-gradient(#fff6c0,#ff9a2a);box-shadow:0 0 8px #ffb04a;margin-left:3px}
@keyframes flTrem{0%{transform:translate(0,0)}25%{transform:translate(1px,-1px)}50%{transform:translate(-1px,1px)}75%{transform:translate(1px,1px)}}
@media(max-width:760px){#flames{right:16px;top:84px}}
.rnote{flex-basis:100%;font-size:13.5px;opacity:.8;margin-top:4px}
#route .mbox{width:min(1100px,100%)}
#route .rintro{font-size:16px;line-height:1.45;margin:0 auto 14px;max-width:760px;opacity:.92}
#route .rintro b{color:#ffd27a}
#route .rgrid{display:flex;gap:16px;justify-content:center;flex-wrap:wrap}
.rcard{flex:1 1 380px;max-width:500px;text-align:left;background:linear-gradient(#1e1426,#140c1a);border:2px solid #3a2c40;border-radius:18px;padding:16px 18px;color:inherit;font:inherit;cursor:pointer;display:flex;flex-direction:column;gap:8px}
.rcard[aria-pressed="true"]{border-color:#ffd27a;box-shadow:0 0 0 1px #ffd27a,0 0 26px rgba(255,210,122,.18)}
.rcard h2{margin:0;font-family:Cinzel,serif;font-size:24px;color:#ffe2a0}
.rcard .rmaps{font-size:13px;letter-spacing:.05em;text-transform:uppercase;opacity:.75}
.rcard .rsum{font-size:15px;opacity:.9}
.rcard ul{margin:0;padding-left:0;list-style:none;display:flex;flex-direction:column;gap:5px;font-size:14px;line-height:1.35}
.rcard li{padding-left:22px;position:relative}
.rcard li.p:before{content:'+';position:absolute;left:4px;color:#7aff9a;font-weight:800}
.rcard li.m:before{content:'−';position:absolute;left:5px;color:#ff7a7a;font-weight:800}
.rcard .rk{margin-top:auto;font-size:13px;opacity:.7}
#route .rhint{margin-top:14px;font-size:13.5px;opacity:.75}
.ehp.ally em{position:absolute;right:-26px;top:-4px;font-style:normal;font-size:12px;color:#ff9a8a;font-weight:800}
.endx{display:block;margin-top:10px}.endx b{color:#ffd27a}
.endep{display:block;font-size:15px;opacity:.9;margin-top:4px}
.endcr{display:block;margin-top:14px;font-size:13px;opacity:.65;letter-spacing:.04em}
.sflame{display:flex;gap:7px;align-items:center;font-size:12.5px;margin-bottom:3px}
.sflame svg{width:18px!important;height:22px!important;background:none!important;border:0!important;padding:0!important}
.sflame.off{opacity:.5}
`;
  document.head.appendChild(st);
  const hud = $('#hud');
  const o = document.createElement('div'); o.id = 'obj'; o.className = 'chip hide'; hud.appendChild(o);
  const f = document.createElement('div'); f.id = 'flames'; f.title = 'As quatro chamas'; hud.appendChild(f);
  const r = document.createElement('div'); r.id = 'route'; r.className = 'scr hide';
  r.innerHTML = '<div class="mbox"><h1 style="font-size:clamp(28px,4vw,44px)">A Encruzilhada</h1><p class="rintro" id="rIntro"></p><div class="rgrid" id="rGrid"></div><p class="rhint" id="rHint"></p></div>';
  document.body.appendChild(r);
  const pr = $('#pause .row');
  if (pr) { const b = document.createElement('button'); b.className = 'btn alt hide'; b.id = 'skipPro'; b.textContent = 'Pular prólogo'; pr.appendChild(b); }
})();
const setObj = html => { const el = $('#obj'); if (!html) { el.classList.add('hide'); return; } el.innerHTML = html; el.classList.remove('hide'); };

/* ---------- falantes, retratos e falas ---------- */
const PORT = {
  mestre: '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="#3a2a14"/><path d="M12 80c2-16 13-24 28-24s26 8 28 24z" fill="#e8dcc0"/><path d="M20 60h40l-4 6H24z" fill="#c9a24a"/><circle cx="40" cy="36" r="14" fill="#d8a880"/><path d="M26 32c0-12 28-12 28 0l-3-6c-6-4-16-4-22 0z" fill="#e8e8e8"/><circle cx="34" cy="36" r="2" fill="#1a1010"/><circle cx="46" cy="36" r="2" fill="#1a1010"/><path d="M28 42c2 18 22 18 24 0l-3 16c-6 6-12 6-18 0z" fill="#f2f2f2"/></svg>',
  arauto: '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="#14081e"/><path d="M10 80c4-26 14-40 30-40s26 14 30 40z" fill="#120a18"/><path d="M18 46C18 18 62 18 62 46L56 30C48 20 32 20 24 30z" fill="#2a1240"/><ellipse cx="40" cy="40" rx="13" ry="16" fill="#f2eee6"/><circle cx="35" cy="38" r="2.4" fill="#ff3a6a"/><circle cx="45" cy="38" r="2.4" fill="#ff3a6a"/></svg>',
  eco: '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="#0a1a2a"/><path d="M40 10c10 14 18 22 18 36a18 18 0 0 1-36 0c0-10 6-16 10-22 2 8 4 10 8 12 0-10 0-18 0-26z" fill="#9ae8ff" opacity=".9"/><path d="M40 40c5 6 8 9 8 14a8 8 0 0 1-16 0c0-5 4-8 8-14z" fill="#e8fbff"/></svg>',
  morvath: '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="#1a0408"/><ellipse cx="40" cy="40" rx="26" ry="14" fill="#3a0a12"/><ellipse cx="40" cy="40" rx="16" ry="11" fill="#ff4a6a"/><ellipse cx="40" cy="40" rx="3.5" ry="10" fill="#140204"/></svg>',
  chefe: c => `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="#1a0e14"/><circle cx="40" cy="40" r="30" fill="none" stroke="${c}" stroke-width="3" opacity=".7"/><g transform="translate(16 14)">${ICONS.skull}</g></svg>`
};
const FLAME_SVG = c => `<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M12 1c4 6 9 10 9 17a9 9 0 0 1-18 0c0-5 3-8 5-11 1 4 2 5 4 6 0-4 0-8 0-12z" fill="${c}"/><path d="M12 15c2.5 3 4 4.5 4 7a4 4 0 0 1-8 0c0-2.5 2-4 4-7z" fill="#fff6d8" opacity=".85"/></svg>`;
const j1 = () => players[0] || { char: S.defChar, input: 'kb' };
const bossShort = b => { const B = BIOMES[b ?? S.biome], T = B && B.boss && ETYPES[B.boss]; return T ? T.name.split(',')[0] : ''; };
const KEYTXT = {
  kb: { mover: 'W A S D', atacar: 'clique esquerdo', esquiva: 'Espaço', escudo: 'botão direito', q: 'Q', e: 'E', r: 'R', ficha: 'Tab' },
  kb2: { mover: 'setas', atacar: '.', esquiva: ',', escudo: ';', q: 'K', e: 'L', r: 'Ç', ficha: 'Tab' },
  pad: { mover: 'analógico esquerdo', atacar: 'RT', esquiva: 'A', escudo: 'LT', q: 'X', e: 'Y', r: 'B', ficha: 'Select' }
};
const inKind = pl => typeof pl.input === 'number' ? 'pad' : pl.input;
/* teclas para as dicas: um jogador mostra só as dele; vários mostram J1 ..., J2 ... */
function keyCtx() {
  const kinds = []; for (const pl of players.length ? players : [j1()]) { const k = inKind(pl); if (!kinds.some(x => x[0] === k)) kinds.push([k, pl.slot ?? 0]); }
  const out = {};
  for (const key in KEYTXT.kb) out[key] = kinds.length === 1 ? `<kbd>${KEYTXT[kinds[0][0]][key]}</kbd>` : kinds.map(([k, s]) => `J${s + 1} <kbd>${KEYTXT[k][key]}</kbd>`).join(' · ');
  return out;
}
function storyCtx(extra = {}) {
  const ally = allies.find(a => a.d.story && !a.down);
  return { heroi: j1().char, chefe: extra.chefe || S.bossShort || bossShort(), companheiro: extra.comp || (ally ? ally.d.n : 'um amigo'), traidor: S.traitorShown ? S.traitor : null, teclas: extra.teclas || keyCtx() };
}
function storyText(t, extra) {
  let s = STY.resolver(t, storyCtx(extra));
  for (const [a, b] of STORY_FIX) s = s.split(a).join(b);
  return s;
}
function spkName(q) {
  if (q === 'heroi') return CHARS[j1().char].name;
  if (q === 'narrador') return 'Narrador';
  if (q === 'chefe') return S.bossShort || bossShort() || 'Chefe';
  if (q === 'morvath') return S.morvathKnown ? 'Morvath' : STY.falantes.morvath.nome;
  if (NPCS[q]) return NPCS[q].n;
  return (STY.falantes[q] || {}).nome || q;
}
function spkColor(q) {
  if (q === 'heroi') return players[0] ? players[0].css : null;
  if (q === 'chefe') { const B = BIOMES[S.biome], T = B && ETYPES[B.boss]; return T ? hexCss(T.color) : '#ff7a7a'; }
  return (STY.falantes[q] || {}).cor || null;
}
function storyLines(list, extra) { return (list || []).map(l => ({ who: spkName(l.q), text: storyText(l.t, extra), color: spkColor(l.q), q: l.q })); }
function sayLine(l, dur = 4) { const e = storyLines([l])[0]; say(e.who === 'Narrador' ? e.text : `${e.who}: ${e.text}`, dur); }
function registerSpeakers() {
  if (!STY) return;
  SPEAKERS[STY.falantes.mestre.nome] = PORT.mestre; SPEAKERS[STY.falantes.arauto.nome] = PORT.arauto; SPEAKERS[STY.falantes.eco.nome] = PORT.eco;
  SPEAKERS[STY.falantes.morvath.nome] = PORT.morvath; SPEAKERS.Morvath = PORT.morvath;
  for (const b of BIOMES) if (b.boss && ETYPES[b.boss]) SPEAKERS[bossShort(BIOMES.indexOf(b))] = PORT.chefe(hexCss(ETYPES[b.boss].color));
}

/* ---------- as quatro chamas ---------- */
const FL_ORDER = ['arcana', 'furia', 'vento', 'terra'];
function initFlames(snap) {
  S.bless = { pw: 0, atk: 0 };
  if (!STY) { S.fl = null; return; }
  if (snap && snap.fl) S.fl = JSON.parse(JSON.stringify(snap.fl));
  else {
    const m = STY.montarChamas(j1().char), ch = (BIOMES[S.startBiome] || {}).ch || 0;
    S.fl = { ...m, have: [m.j1], stolen: null };
    if (ch >= 3) S.fl.have.push(m.g1);
    if (ch >= 4) S.fl.have.push(m.g2);
  }
  for (const k of S.fl.have) if (k !== S.fl.j1) applyBless(k, 1);
  renderFlames(true);
}
function applyBless(k, sign) {
  const b = STY.chamas[k].bencao;
  if (b.poderDano) S.bless.pw += b.poderDano * sign;
  if (b.atkVel) S.bless.atk += b.atkVel * sign;
  for (const pl of players) {
    if (b.vel) pl.speedMul = (pl.speedMul || 1) * (sign > 0 ? 1 + b.vel : 1 / (1 + b.vel));
    if (b.esquivaCd) pl.dashCd *= sign > 0 ? 1 + b.esquivaCd : 1 / (1 + b.esquivaCd);
    if (b.vidaMax) { pl.maxHp += b.vidaMax * sign; pl.hp = clamp(pl.hp + b.vidaMax * sign, 1, pl.maxHp); }
    if (b.escudoCusto) pl.shieldCost *= sign > 0 ? 1 + b.escudoCusto : 1 / (1 + b.escudoCusto);
  }
}
const flameCount = () => S.fl ? S.fl.have.length : 0;
function recoverFlame(k, why) {
  if (!S.fl || !k || S.fl.have.includes(k)) return false;
  S.fl.have.push(k); if (S.fl.stolen === k) S.fl.stolen = null;
  applyBless(k, 1); renderFlames(true); buildHUD();
  const C = STY.chamas[k], heir = players.find(p => p.char === C.heroi);
  banner(C.nome + (why === 'back' ? ' de volta!' : ' recuperada!'), `Bênção para o grupo: ${C.bencao.d}`);
  flashAt(players[0].pos.x, players[0].pos.z, parseInt(C.cor.slice(1), 16), 90);
  for (const pl of players) emit(pl.pos.x, 1.2, pl.pos.z, parseInt(C.cor.slice(1), 16), 30, { speed: 3, up: 4, life: 0.9, size: 0.6 });
  if (heir && why !== 'back') {
    const list = shuffle(freePowers(heir, true)).slice(0, 3);
    if (list.length) queueDialog([{ who: 'Narrador', text: `A ${C.nome} reconhece ${CHARS[heir.char].name}, o seu herdeiro. Um poder especial novo desperta.`, fn() {
      startChoice('poder', [{ pl: heir, opts: list.map(id => opt(heir, 'pw', id)) }]);
      $('#chT').textContent = `${C.nome}: especial do herdeiro`; $('#chP').textContent = `${CHARS[heir.char].name} escolhe um poder especial (R). Os outros heróis já receberam a bênção.`;
    } }]);
  }
  return true;
}
function stealFlame(k) {
  if (!S.fl || !S.fl.have.includes(k)) return;
  S.fl.have = S.fl.have.filter(x => x !== k); S.fl.stolen = k; applyBless(k, -1); renderFlames(true); buildHUD();
}
let flameKey = '';
function renderFlames(force) {
  const el = $('#flames'); if (!el) return;
  if (!S.fl || (BIOMES[S.biome] && BIOMES[S.biome].sdef && BIOMES[S.biome].sdef.prologue)) { el.innerHTML = ''; flameKey = ''; return; }
  const tr = allies.some(a => a.id === S.traitor && !a.down && players[0] && d2(a.pos, players[0].pos) < 16);
  const key = S.fl.have.join() + '|' + S.fl.stolen + '|' + tr + '|' + !!S.fagulha;
  if (!force && key === flameKey) return; flameKey = key;
  el.innerHTML = FL_ORDER.map(k => { const C = STY.chamas[k], on = S.fl.have.includes(k), own = k === S.fl.j1;
    const where = on ? (own ? 'com você desde o Templo' : 'recuperada') : S.fl.stolen === k ? 'roubada' : `com o general ${['g1', 'g2', 'g3'].find(g => S.fl[g] === k).slice(1)}`;
    return `<div class="fl${on ? '' : S.fl.stolen === k ? ' stolen' : ' off'}${own && tr ? ' tr' : ''}" title="${C.nome}: ${where}. ${on && !own ? C.bencao.d : ''}">${FLAME_SVG(C.cor)}</div>`; }).join('')
    + (S.fagulha ? '<div class="fag" title="Fagulha Primordial: vale uma chama no final"></div>' : '');
}
function flameSheet(pl, compact) {
  if (!S.fl || !STY || PRO) return '';
  const rows = FL_ORDER.map(k => { const C = STY.chamas[k], on = S.fl.have.includes(k), own = k === S.fl.j1, heir = C.heroi === pl.char;
    const st = on ? (own ? 'Escondida no herdeiro' : 'Recuperada') : S.fl.stolen === k ? 'Roubada pelo traidor' : 'Com um general';
    return `<div class="sflame${on ? '' : ' off'}">${FLAME_SVG(C.cor)}<div><b>${C.nome}</b>${heir ? ' <em>sua</em>' : ''}${compact ? '' : `<small>${st}${on && !own ? '. ' + C.bencao.d : ''}</small>`}</div></div>`; }).join('');
  return `<div class="sblk"><h4>Chamas ${flameCount()}/4${S.fagulha ? ' + Fagulha' : ''}</h4>${rows}</div>`;
}

/* ---------- começo de partida, mapa e chefe ---------- */
function storyRunStart(snap) {
  Object.assign(S, { traitorShown: false, betrayed: false, fleeE: null, thief: null, thiefE: null, ch4Room: null, fagulha: snap ? !!snap.fagulha : false, finale: null, ending: null,
    morvathKnown: false, whisper: 0, talkMap: -1, confrontCh: -1, confE: null, aelinAmbush: -1, dornHostile: false, traitorRefused: snap ? !!snap.traitorRefused : false, protect: false, dmgTaken: 1, leftTxt: '', skipTitle: false, canyonRelic: false, compAfterBoss: null });
  if (snap && snap.memo) for (const id in snap.memo) if (snap.memo[id] === 'refused' && id === 'caius') S.comp.caius = 'killed';
  const B = BIOMES[S.startBiome], ch = chapterOf(S.startBiome);
  if (B && B.ch === 4) S.route = ch.first === S.startBiome ? null : (B.route || (snap && snap.route) || META.route || 'A');
  Object.assign(S, { summitPrep: false, refusedSpawned: false, dornElite: false, bFont: false, routeJustPicked: false });
  initFlames(snap);
  registerSpeakers();
}
function firstOfChapter(b) {
  const ch = chapterOf(b); if (!ch) return false;
  if (ch.first === b) return true;
  return S.route && playSeq().find(i => BIOMES[i].ch === ch.ch) === b;
}
function saveChapSnap(b) {
  const ch = chapterOf(b);
  S.chapSnap = { b: ch.first, seed: S.runSeed, gold: S.gold, comp: { ...S.comp }, allies: allies.filter(a => a.d.story).map(a => a.id), fl: S.fl && JSON.parse(JSON.stringify(S.fl)), route: S.route, fagulha: S.fagulha, traitorRefused: S.traitorRefused, memo: {} };
}
function storyBiomeStart(b, fresh) {
  const B = BIOMES[b], ch = chapterOf(b), M = B.sdef;
  S.bossShort = bossShort(b); S.morvathKnown = B.key === 'summit'; S.leftTxt = '';
  renderFlames(true);
  if (!STY || !M) return;
  if (M.prologue) { proStart(); return; }
  if (firstOfChapter(b)) saveChapSnap(b);
  const title = ch && ch.first === b || (ch && ch.routes && firstOfChapter(b) && !S.routeJustPicked);
  if (title && !S.skipTitle) queueDialog([{ title: true, who: ch.ch ? `Capítulo ${ch.ch}` : 'Prólogo', text: ch.name, sub: ch.sub }]);
  S.skipTitle = false; S.routeJustPicked = false;
  /* capítulo 4: a rota se escolhe na encruzilhada; começando direto num mapa de rota, ela vem dele */
  if (B.ch === 4 && !S.route) {
    if (B.route && ch.first !== b) S.route = B.route;
    else if (ch.first === b) { openRouteChoice(r => { if (BIOMES[b].route !== r) { const nb = playSeq()[playSeq().findIndex(i => BIOMES[i].ch === 4)]; S.skipTitle = true; S.routeJustPicked = true; loadBiome(nb); } else { saveChapSnap(b); queueDialog(storyLines(M.entrada)); routeArrive(b); } }); return; }
  }
  queueDialog(storyLines(M.entrada));
  routeArrive(b);
  /* recusas que voltam para cobrar */
  if (B.key === 'lava' && S.comp.bram === 'refused') {
    S.comp.bram = 'dead';
    const r = MAP.start, g = buildNPC(NPCS.bram); g.position.set(r.x + r.w * 0.72, 0.2, r.z + r.h * 0.4); g.rotation.z = Math.PI / 2; rAdd(g);
    queueDialog(storyLines(STY.companheiros.bram.recusa.depoisNaLava));
  }
  if (B.key === 'crypt' && S.comp.caius === 'killed') queueDialog([{ who: 'Narrador', text: 'Junto à fonte, o Irmão Caius está caído. Os cultistas chegaram antes de vocês desta vez.' }]);
  /* confronto: em toda fonte de sala calma dá para acusar um companheiro (1 vez por capítulo) */
  for (const f of MAP.fountains) {
    const r = roomAt(f.x, f.z); if (!r || r.t !== 'calm') continue;
    const p = { x: f.x, z: f.z + 2.6 }; if (blocked(p.x, p.z, 0.5)) { p.z = f.z - 2.6; if (blocked(p.x, p.z, 0.5)) continue; }
    addInter({ x: p.x, z: p.z, label: 'Confrontar um companheiro', anim(dt, o) { o.done = !canConfront(); }, use: confront });
  }
}
function routeArrive(b) {
  const B = BIOMES[b];
  if (B.route === 'B') {
    for (const r of MAP.rooms) if (r.t === 'combat' && r.waves && r.waves.length) r.waves = [...r.waves, r.waves[r.waves.length - 1]];
    const keep = S.bFont ? 0 : 1; S.bFont = true;
    MAP.fountains.forEach((f, i) => { if (i >= keep) { f.used = true; if (f.water) f.water.material.opacity = 0.12; } });
    lore(B.key === 'glacier' ? 'Trilha das Tempestades: monstros mais fortes, uma onda a mais por sala e só uma fonte até o Cume.' : 'Sem fonte neste trecho. Cada sala de combate ainda paga em dobro.', 5);
  }
  if (B.route === 'A' && B.key === 'village') { for (const f of MAP.fountains) f.extra = (f.extra || 0) + 1; lore('Trilha das Cinzas: monstros mais fracos e as fontes da vila curam duas vezes.', 5); }
  if (B.key === 'summit' && S.route === 'B' && S.hpCarry) players.forEach((p, i) => { p.hp = Math.max(1, Math.round(p.maxHp * Math.max(0.4, S.hpCarry[i] ?? 1))); });
}
function storyBossStart() {
  const B = BIOMES[S.biome], M = B.sdef;
  if (!STY || !M || !M.chefe) return;
  queueDialog(storyLines(M.chefe.antes));
}

/* ---------- por que ir de um mapa para o próximo ----------
   `saida` toca quando o chefão cai e explica o motivo concreto do próximo destino.
   Cada entrada abaixo retoma esse motivo no mapa seguinte. */
const SAIDAS = {
  prisao: [
    { q: 'heroi', t: 'Só a minha chama ficou. As outras três estão com os Sem-Rosto, e eu não sei para onde elas foram.' },
    { q: 'heroi', t: 'A porta da frente tem guardas demais. Os esgotos saem por baixo dos muros, e é o único caminho que eles não vigiam.' } ],
  esgotos: [
    { q: 'heroi', t: 'Quem vazou o rito saiu da Ordem. As respostas devem estar na cripta dos Quatro, onde a Ordem guarda os seus arquivos.' },
    { q: 'heroi', t: 'Esta grade leva direto para lá. Vou atrás de pistas sobre as chamas roubadas.' } ],
  cripta: [
    { q: 'heroi', t: 'Três generais, três chamas, todos indo para a Montanha. Preciso ir atrás de cada um, na ordem em que os rastros aparecerem.' },
    { q: 'heroi', t: 'O primeiro rastro desce: os Sem-Rosto escavam minas até a Montanha, por baixo da terra. Vou pelo mesmo caminho.' } ],
  minas: [
    { q: 'heroi', t: 'Os mineiros disseram que levaram uma chama para a forja. As cavernas de lava ficam logo abaixo destas minas.' } ],
  lava: [
    { q: 'heroi', t: 'Ignar disse que o Mascarado do Lago levou a chama. O túnel quente desce até o lago subterrâneo.' } ],
  lago: [
    { q: 'heroi', t: 'Este lago não tem outra saída além da fenda lá no alto. É a Passagem da Aurora: o caminho de volta para a superfície.' },
    { q: 'heroi', t: 'E os outros dois generais não estão aqui embaixo. Eles têm que estar lá em cima, rumo à Montanha.' } ],
  aurora: [
    { q: 'heroi', t: 'As veias negras da floresta apontam todas para a Montanha. Se eu seguir o veneno até a origem, acho o rastro dos mascarados.' } ],
  floresta: [
    { q: 'heroi', t: 'Sylvara mandou ir às ruínas élficas. Os elfos eram aliados da Ordem: se alguém viu para onde os generais foram, foram eles.' } ],
  ruinas: [
    { q: 'heroi', t: 'Quem traiu os elfos vendeu os mapas da Montanha aos Sem-Rosto. O rastro dos mapas termina no pântano, onde eles se reúnem.' },
    { q: 'heroi', t: 'O general que está com a próxima chama deve estar lá. Vou atrás dele.' } ],
  pantano: [
    { q: 'heroi', t: 'Falta uma chama, e o general dela já está subindo a Montanha. Daqui, só dois caminhos levam até lá em cima.' } ],
  vila: [
    { q: 'heroi', t: 'Os aldeões disseram que as marcas dos mascarados seguem para o deserto. O Templo ergueu o selo dos Quatro, e é lá que o último general quer chegar.' } ],
  deserto: [
    { q: 'heroi', t: 'Agora eu sei como o selo foi feito e como pode ser refeito. Só falta fazer isso onde ele vive: no Cume.' } ],
  geleira: [
    { q: 'heroi', t: 'Com a Fagulha eu sigo mais leve. O Desfiladeiro das Tempestades é o atalho até o Cume, e o último general vai passar por ele.' } ],
  desfiladeiro: [
    { q: 'heroi', t: 'As quatro chamas estão comigo. Só falta o Cume, onde o selo respira. É lá que isso termina.' } ]
};
if (STY) for (const k in SAIDAS) if (STY.mapas[k]) STY.mapas[k].saida = SAIDAS[k];

function storyBossCleared(b) {
  const B = BIOMES[b], M = B.sdef;
  if (!STY || !M || !M.chefe) return;
  if (B.key === 'summit') return; // o final cuida disso
  const lines = storyLines(M.chefe.depois);
  if (M.chefe.general) { const slot = 'g' + M.chefe.general, k = S.fl && S.fl[slot]; if (lines.length) lines[lines.length - 1].fn = () => recoverFlame(k); else recoverFlame(k); }
  if (B.key === 'glacier') { S.fagulha = true; renderFlames(true); }
  queueDialog(lines);
  if (B.key === 'crypt') { queueDialog(storyLines(STY.eco.revelacao)); ecoQuestions([]); }
  else if (M.saida) queueDialog(storyLines(M.saida));
  if (S.compAfterBoss && STY.companheiros[S.compAfterBoss] && !S.comp[S.compAfterBoss]) {
    const r = MAP.rooms.find(q => q.t === 'boss'); const p = r && freeSpot(r, Math.random);
    if (p) placeNPC(S.compAfterBoss, r, p);
    S.compAfterBoss = null;
  }
}
function ecoQuestions(asked) {
  const qs = Object.keys(STY.eco.perguntas).filter(q => !asked.includes(q));
  queueDialog([{ who: spkName('eco'), color: spkColor('eco'), text: asked.length ? 'Mais alguma pergunta, herdeiro?' : 'Pergunte, herdeiro. O nosso tempo aqui é curto.', dflt: qs.length,
    choices: [...qs.map(q => ({ t: q, fn() { queueDialog(storyLines(STY.eco.perguntas[q])); ecoQuestions([...asked, q]); } })), { t: 'Seguir em frente', sub: 'O portal para as Minas está aberto', fn() { const M = BIOMES[S.biome].sdef; if (M && M.saida) queueDialog(storyLines(M.saida)); } }] }]);
}
function onRoomCleared(r) {
  const B = BIOMES[S.biome];
  if (B.route === 'B' && S.route === 'B' && r.reward) {
    const alt = ['arma', 'runa', 'poder', 'vida', 'reliquia'].filter(k => k !== r.reward)[Math.floor(Math.random() * 3)];
    spawnChest(r.x + r.w / 2 + 2.8, r.z + r.h / 2, alt);
  }
  if (B.key === 'canyon' && !S.canyonRelic) { S.canyonRelic = true; spawnChest(r.x + r.w / 2 - 2.8, r.z + r.h / 2, 'reliquia'); banner('Relíquia da trilha', 'A Trilha das Tempestades paga quem chega até aqui'); }
}
function onFountain(f) {
  for (const a of allies) {
    if (a.down) continue;
    if (a.id === S.traitor && d2(a.pos, f) < 64) { if (!a.fontLine) { a.fontLine = true; say(`${a.d.n}: Bebam vocês. Eu estou bem.`, 2.5); } continue; }
    a.hp = a.maxHp; emit(a.pos.x, 1, a.pos.z, f.c, 12, { speed: 2, up: 3, life: 0.6, size: 0.5 });
  }
}
function storyClear() { setObj(null); S.leftTxt = ''; if (PRO) proCleanup(); }

/* ---------- companheiros: onde aparecem, recusas, confronto e traição ---------- */
function placeCompanions(b, R) {
  const used = []; if (!STY) return used;
  const sid = KEY_STORY[BIOMES[b].key];
  for (const id of COMP_IDS) {
    const C = STY.companheiros[id];
    if (C.aparece.mapa !== sid || S.comp[id]) continue;
    if (C.rota && S.route && C.rota !== S.route) continue;
    const onde = C.aparece.onde, calm = MAP.rooms.filter(q => q.t === 'calm' && (!q.category || q.category==='calm'));
    let r = null;
    if (/depois do chefe/.test(onde)) { S.compAfterBoss = id; continue; }
    if (/entrada/.test(onde)) r = MAP.start;
    else if (/fonte/.test(onde)) r = calm.find(q => MAP.fountains.some(f => roomAt(f.x, f.z) === q)) || calm[0];
    else if (/meio/.test(onde)) r = [...calm].sort((p, q) => p.z - q.z)[Math.floor((calm.length - 1) / 2)];
    else r = calm[0];
    if (!r) continue;
    const p = freeSpot(r, R); if (!p) continue;
    placeNPC(id, r, p); used.push(r);
  }
  return used;
}
function refuseCompanion(id, r, p) {
  const C = STY.companheiros[id], d = NPCS[id];
  S.comp[id] = 'refused';
  if (S.chapSnap) S.chapSnap.memo[id] = 'refused';
  if (id === S.traitor) S.traitorRefused = true;
  const lines = storyLines(C.recusa.fala), last = lines[lines.length - 1];
  last.fn = () => {
    emit(p.x, 1, p.z, 0xd8d8d8, 20, { speed: 2, up: 3, life: 0.6, size: 0.5 });
    if (id === 'sela') { const g = Math.floor(S.gold * 0.3); S.gold -= g; if (g) lore(`Sela sumiu na escuridão com ${g} de ouro do grupo.`, 4); }
    else if (id === 'aelin') { S.aelinAmbush = S.biome; lore('Os elfos acham que vocês são Sem-Rosto. A próxima sala vai ser difícil.', 4); }
    else if (id === 'dorn') { S.dornHostile = true; }
    else if (id === 'yssa') {
      const order = ['reliquia', 'arma', 'poder', 'runa', 'vida'], cand = MAP.rooms.filter(q => q.t === 'combat' && q.reward && q.state === 'idle').sort((x, y) => order.indexOf(x.reward) - order.indexOf(y.reward))[0];
      if (cand) { cand.mark = true; lore(`Yssa marcou no mapa a sala do tesouro: ${cand.n}.`, 4.5); }
    }
  };
  queueDialog(lines);
}
const canConfront = () => STY && S.state === 'explore' && allies.some(a => a.d.story && !a.down) && S.confrontCh !== (BIOMES[S.biome].ch);
function confront() {
  const list = allies.filter(a => a.d.story && !a.down);
  queueDialog([{ who: 'Narrador', text: 'O Mestre disse para não confiar em quem mostra o rosto rápido demais. Quem você acusa de servir ao Arauto? Só dá para fazer isso uma vez por capítulo.', dflt: list.length,
    choices: [...list.map(a => ({ t: `Acusar ${a.d.n}`, sub: a.d.t, fn() { accuse(a); } })), { t: 'Ninguém. Foi um engano.', fn() {} }] }]);
}
function accuse(a) {
  S.confrontCh = BIOMES[S.biome].ch;
  const C = a.d.story;
  if (a.id === S.traitor) {
    S.traitorShown = true;
    const lines = [{ who: 'Narrador', text: `${a.d.n} fica em silêncio por tempo demais. Depois, sorri.` }, ...storyLines(C.revelacao)];
    lines[lines.length - 1].fn = () => { const e = turnHostile(a); const h = Math.round(a.d.hp * 1.5 * enemyHpMul(e.T)); e.hp = e.maxHp = h; S.confE = e; };
    queueDialog(lines);
  } else {
    queueDialog([{ who: a.d.n, text: 'Depois de tudo o que a gente passou junto? Sigam sem mim.', color: a.d.cor, fn() { S.comp[a.id] = 'left'; emit(a.pos.x, 1, a.pos.z, 0xd8d8d8, 20, { speed: 2, up: 3, life: 0.6, size: 0.5 }); removeAlly(a); banner(`${a.d.n} foi embora`, 'Era inocente'); } }]);
  }
}
function turnHostile(a, id, x, z) {
  if (a) { id = a.id; x = a.pos.x; z = a.pos.z; removeAlly(a); }
  if (S.comp) S.comp[id] = 'traitor';
  const e = spawnEnemy('npc_' + id, x, z); e.spawnT = 0.3;
  banner('Traição!', `${NPCS[id].n} serve ao Arauto`);
  flashAt(x, z, 0xff3030, 90); shake(0.4); ringFx(x, z, 0xff3030, 3);
  return e;
}
function checkBetrayal(a) {
  if (!STY || a.down || S.mode !== 'play' || S.betrayed) return;
  const B = BIOMES[S.biome];
  if (B.ch !== 4 || !S.cur || S.cur.t !== 'combat' || S.state !== 'fight' || S.wave < 2) return;
  if (S.ch4Room !== S.cur.id + '@' + B.key) return;
  if (flameCount() - 1 < 2) return;
  S.betrayed = true; a.betrayed = true; S.traitorShown = true;
  const fl = S.fl.have.filter(k => k !== S.fl.j1).slice(-1)[0], C = a.d.story, CH = STY.chamas[fl];
  const lines = [{ who: 'Narrador', text: `${a.d.n} para de lutar. Uma máscara branca cobre o rosto que você conhecia.` }, ...storyLines(C.revelacao),
    { who: 'Narrador', text: `${a.d.n} arranca a ${CH.nome} de você e corre para a saída. Derrubem antes que fuja!`, fn() { turnFlee(a, fl); } }];
  stealFlame(fl);
  queueDialog(lines);
}
function turnFlee(a, fl) {
  const id = a.id, x = a.pos.x, z = a.pos.z, r = S.cur; removeAlly(a);
  S.comp[id] = 'traitor';
  let door = null; if (r && r.doorGroups.length) door = [...r.doorGroups].sort((p, q) => p.cz - q.cz)[0];
  const e = spawnEnemy('npcf_' + id, x, z); e.spawnT = 0.2;
  e.flee = { x: door ? door.cx : x, z: door ? door.cz : r ? r.z : z - 20, flame: fl };
  S.fleeE = e; S.fleeT = STY.companheirosRegras.gatilhoTraicao.fuga.segundos;
  banner('Traição!', `${NPCS[id].n} foge com a ${STY.chamas[fl].nome}`); flashAt(x, z, 0xff3030, 90); shake(0.4);
}
function updBetrayal(dt) {
  const B = BIOMES[S.biome];
  if (B.ch === 4 && S.cur && S.cur.t === 'combat' && !S.ch4Room) S.ch4Room = S.cur.id + '@' + B.key;
  const first = S.cur && S.ch4Room === S.cur.id + '@' + B.key;
  /* traidor recusado: volta mascarado, como elite, na 1ª sala de combate do cap. 4 */
  if (first && S.traitorRefused && S.wave >= 2 && S.state === 'fight' && !S.refusedSpawned) {
    S.refusedSpawned = true; const p = spawnPoint(S.cur, 0.6); const e = spawnEnemy('npc_' + S.traitor, p.x, p.z); makeElite(e);
    banner(`${NPCS[S.traitor].n} volta mascarado`, 'Quem foi recusado escolheu o outro lado');
  }
  if (S.fleeE) {
    const e = S.fleeE; S.fleeT -= dt;
    setObj(`<b>${esc(NPCS[e.T.comp].n)}</b> foge com a chama: ${Math.max(0, Math.ceil(S.fleeT))} s`);
    if (e.dead) { S.fleeE = null; setObj(null); S.comp[e.T.comp] = 'traitor-dead'; recoverFlame(e.flee.flame, 'back'); queueDialog([{ who: 'Narrador', text: `A ${STY.chamas[e.flee.flame].nome} escapa das mãos de ${NPCS[e.T.comp].n} e volta para você.` }]); }
    else if (S.fleeT <= 0 || e.flee.reached) {
      S.fleeE = null; setObj(null); S.thief = { id: e.T.comp, flame: e.flee.flame }; S.comp[e.T.comp] = 'traitor-fled';
      emit(e.pos.x, 1, e.pos.z, 0x5a2a7a, 40, { speed: 3, up: 3, life: 0.9, size: 0.8 });
      e.dead = true; e.dying = 0.01; e.bar.remove();
      banner(`${NPCS[e.T.comp].n} fugiu`, `A ${STY.chamas[e.flee.flame].nome} foi levada para o Cume`);
    }
  }
  /* no Cume: o traidor que fugiu vira uma fase antes de Morvath; um traidor ainda escondido se revela */
  if (B.key === 'summit' && S.cur && S.cur.t === 'boss' && S.wave === 0 && !S.summitPrep) {
    S.summitPrep = true;
    const hid = allies.find(a => a.id === S.traitor);
    if (S.thief) { S.cur.waves = [{ ['npc_' + S.thief.id]: 1 }]; queueDialog([{ who: 'Narrador', text: `${NPCS[S.thief.id].n} espera no círculo, com a ${STY.chamas[S.thief.flame].nome} queimando nas mãos.` }, ...storyLines(STY.companheiros[S.thief.id].revelacao)]); }
    else if (hid) { S.traitorShown = true; const lines = [{ who: 'Narrador', text: `No último degrau, ${hid.d.n} para.` }, ...storyLines(hid.d.story.revelacao)]; lines[lines.length - 1].fn = () => turnHostile(hid); queueDialog(lines); }
  }
  if (S.thief && !S.thiefE) S.thiefE = enemies.find(e => e.type === 'npc_' + S.thief.id) || null;
  if (S.thief && S.thiefE && S.thiefE.dead) { const k = S.thief.flame; S.thief = null; S.thiefE = null; recoverFlame(k, 'back'); }
  if (S.confE && S.confE.dead) { const e = S.confE; S.confE = null; S.comp[e.T.comp] = 'traitor-dead'; spawnChest(e.pos.x, e.pos.z, 'reliquia'); banner('O traidor caiu', 'A Ordem agradece. Uma relíquia ficou para trás'); }
  /* recusas que viram luta */
  if (S.cur && S.cur.t === 'combat' && S.wave === 0 && !S.cur.storyMod) {
    S.cur.storyMod = true;
    if (S.aelinAmbush === S.biome) { S.aelinAmbush = -1; const w = S.cur.waves || []; S.cur.waves = [{ ...(w[0] || {}), npc_aelin: 1, ...(ETYPES.el_arqueiro ? { el_arqueiro: 2 } : { cu: 2 }) }, ...w.slice(1)]; say('Aelin: Arqueiros! Eles não passam daqui!', 3); }
    if (S.dornHostile && B.key === 'desert') { S.dornHostile = false; const w = S.cur.waves || []; S.cur.waves = [{ ...(w[0] || {}), npc_dorn: 1 }, ...w.slice(1)]; S.dornElite = true; say('Dorn: Nada pessoal. Os mascarados pagaram primeiro.', 3); }
  }
  if (S.dornElite) { const e = enemies.find(q => q.type === 'npc_dorn' && !q.dead); if (e && !e.elite) { makeElite(e); S.dornElite = false; } }
}
/* conversas de acampamento (pistas) e sussurros nas salas calmas */
function updCamp() {
  if (S.state !== 'explore' || S.mode !== 'play') return;
  const al = players.filter(p => !p.dead); if (!al.length) return;
  const c = centroid(al), r = roomAt(c.x, c.z);
  if (!r || r.t !== 'calm' || r === MAP.start) return;
  if (S.talkMap === S.biome) return;
  S.talkMap = S.biome;
  const B = BIOMES[S.biome];
  if (B.ch >= 3 && B.key !== 'summit') { const w = STY.sussurros[S.whisper++ % STY.sussurros.length]; queueDialog(storyLines([w])); }
  let delay = 0;
  for (const a of allies) {
    if (!a.d.story || a.down) continue;
    const l = STY.falaDeAcampamento(a.id, S.traitor, a.talk++, Math.random); if (!l) continue;
    sayLine(l, 5); delay++;
  }
}
let bossPh = 0;
function updStory(dt) {
  if (!STY) return;
  if (PRO) updPrologue(dt);
  updBetrayal(dt); updCamp(); renderFlames(false);
  const B = BIOMES[S.biome], M = B && B.sdef;
  if (S.boss && M && M.chefe && (M.chefe.fase2 || M.chefe.fase3)) {
    const k = S.boss.hp / S.boss.maxHp;
    if (bossPh < 1 && k < 0.66 && M.chefe.fase2) { bossPh = 1; for (const l of M.chefe.fase2) sayLine(l, 4); }
    if (bossPh < 2 && k < 0.33 && M.chefe.fase3) { bossPh = 2; for (const l of M.chefe.fase3) sayLine(l, 4); }
  } else if (!S.boss) bossPh = 0;
}

/* ---------- escolha de rota (capítulo 4) ---------- */
let ROUTE = null;
function openRouteChoice(then) {
  if (!STY) { S.route = 'A'; then('A'); return; }
  ROUTE = { sel: S.route === 'B' || META.route === 'B' ? 1 : 0, then };
  S.mode = 'route'; mouseL = mouseR = false; for (const k in keys) keys[k] = false;
  $('#hud').classList.add('cover');
  $('#rIntro').innerHTML = STY.rotas.encruzilhada.map(l => { const e = storyLines([l])[0]; return e.who === 'Narrador' ? esc(e.text) : `<b>${esc(e.who)}:</b> ${esc(e.text)}`; }).join('<br>');
  const tips = []; if (players.some(p => p.input === 'kb' || p.input === 'kb2')) tips.push('Teclado: setas ou A e D, 1 ou 2, Enter'); if (players.some(p => typeof p.input === 'number')) tips.push('Controle: direcional e A'); tips.push('ou clique na trilha');
  $('#rHint').textContent = tips.join(' · ') + '. A escolha vale para o grupo todo.';
  renderRoute(); $('#route').classList.remove('hide');
}
function renderRoute() {
  $('#rGrid').innerHTML = ['A', 'B'].map((k, i) => { const R = STY.rotas[k];
    return `<button class="rcard" data-k="${k}" aria-pressed="${ROUTE.sel === i}"><span class="rmaps">Rota ${k} · ${R.mapas.map(m => esc(STY.mapas[m].nome)).join(' e ')} · Cume</span><h2>${esc(R.nome)}</h2><span class="rsum">${esc(R.resumo)}</span>
      <ul>${R.vantagens.map(v => `<li class="p">${esc(v)}</li>`).join('')}${R.desvantagens.map(v => `<li class="m">${esc(v)}</li>`).join('')}</ul><span class="rk"><kbd>${i + 1}</kbd> escolher esta trilha</span></button>`; }).join('');
}
function pickRoute(k) {
  if (!ROUTE) return;
  const then = ROUTE.then; ROUTE = null;
  S.route = k; META.route = k; saveMeta();
  $('#route').classList.add('hide'); $('#hud').classList.remove('cover');
  if (S.mode === 'route') S.mode = 'play';
  lore(`${STY.rotas[k].nome}. ${STY.rotas[k].resumo}`, 4.5);
  if (then) then(k);
}
function routeKey(e) {
  if (!ROUTE) return;
  if (['ArrowLeft', 'KeyA', 'ArrowUp', 'KeyW'].includes(e.code)) { ROUTE.sel = 0; renderRoute(); }
  else if (['ArrowRight', 'KeyD', 'ArrowDown', 'KeyS'].includes(e.code)) { ROUTE.sel = 1; renderRoute(); }
  else if (e.code === 'Digit1') pickRoute('A'); else if (e.code === 'Digit2') pickRoute('B');
  else if (['Enter', 'Space', 'Period', 'NumpadEnter'].includes(e.code) && !e.repeat) pickRoute(ROUTE.sel ? 'B' : 'A');
}
function routePads(up, dn, ok) {
  if (!ROUTE) return false;
  if (up) { ROUTE.sel = 0; renderRoute(); } else if (dn) { ROUTE.sel = 1; renderRoute(); }
  if (ok) { pickRoute(ROUTE.sel ? 'B' : 'A'); return true; }
  return false;
}
$('#rGrid').addEventListener('click', ev => { const b = ev.target.closest('.rcard'); if (b) pickRoute(b.dataset.k); });
function autoRoute(k) { if (!ROUTE) return; const B = BIOMES[S.biome]; pickRoute(k || (B && B.route) || (ROUTE.sel ? 'B' : 'A')); }
/* Rota B: o primeiro baú de arma leva a arma direto ao nível 3 */
function armaBoost(pl) {
  const B = BIOMES[S.biome];
  if (S.route === 'B' && B && B.route === 'B' && CHO && CHO.kind === 'arma' && !pl.t3) { pl.t3 = true; if (pl.tier < 3) { pl.tier = 3; floatText(pl.pos.x, 3.2, pl.pos.z, 'Trilha das Tempestades: arma no nível 3!', '#ffd27a', 'big'); } }
}

/* ---------- prólogo: O Templo do Véu ---------- */
let PRO = null;
const PRO_KEYS = { cultista: 'cu', esqueleto: 'sk', fagulha: 'fa', ogro: 'br' };
function proAssets() { return (BIOME_MODS.temple && BIOME_MODS.temple.assets) || {}; }
function proPD(src) {
  /* aceita pontos como [x, z] ou {x, z} */
  const pt = v => Array.isArray(v) ? { x: v[0], z: v[1] } : v, o = Object.assign({}, src);
  for (const k of ['circle', 'masterStart', 'arenaCenter', 'arautoSpawn']) if (o[k]) o[k] = pt(o[k]);
  if (o.circle && !o.circle.r) o.circle.r = 1.7;
  if (o.dummies) o.dummies = o.dummies.map(v => Array.isArray(v) ? v : [v.x, v.z]);
  if (o.spawns) o.spawns = o.spawns.map(v => Array.isArray(v) ? v : [v.x, v.z]);
  return o;
}
function proStart() {
  const B = BIOMES[S.biome], PD = proPD(B.prologue || {}), A = proAssets(), R = STY.prologo.regras;
  const ms = PD.masterStart || { x: MAP.start.x + MAP.start.w * 0.3, z: MAP.start.z + MAP.start.h * 0.5 };
  if (!ETYPES.ve_boneco) ETYPES.ve_boneco = { name: 'Boneco de treino', ai: 'dummy', hp: 99999, speed: 0, r: 0.55, h: 2.3, dmg: 0, build: A.buildDummy || (() => buildNPC({ c1: 0xc8a860, c2: 0x6a4a2a, skin: 0xc8a860, bald: true }, false)), color: 0xc8a860, gold: 0 };
  if (!ETYPES.ve_arauto) ETYPES.ve_arauto = { name: 'Arauto Sem-Rosto', ai: 'melee', hp: 6000, speed: 4.0, r: 0.9, h: 3.4, dmg: 20, atkCd: 1.1, wind: 0.45, build: A.buildArauto || (() => { const g = buildNPC({ c1: 0x120a18, c2: 0x2a1240, skin: 0xf2eee6, hood: true, wpn: 'greatsword' }, true); g.scale.setScalar(1.5); return g; }), color: 0x9a4aff, gold: 0 };
  if (!AI.dummy) AI.dummy = (e, dt, c) => {
    e.face = Math.atan2(c.ux, c.uz) * 0.15;
    if (e.hp < e.maxHp) { e.hit = (e.hit || 0) + 1; e.hp = e.maxHp; e.mesh.rotation.z = 0.12; } else e.mesh.rotation.z *= 0.9;
    if (PRO && PRO.wait === 'escudo') { e.atk -= dt; if (e.atk <= 0 && c.dist < 14) { e.atk = 1.7; enemyShot(e, c.ux, c.uz, 6.5, 4, 0xffd27a, 0.36); } }
  };
  const master = (A.buildMaster || (() => buildNPC({ c1: 0xe8dcc0, c2: 0xc9a24a, skin: 0xd8a880, beard: 0xeeeeee, wpn: 'staff', robe: true }, false)))();
  master.position.set(ms.x, 0, ms.z); scene.add(master);
  const bar = document.createElement('div'); bar.className = 'ehp ally'; bar.innerHTML = `<i></i><b>${esc(STY.falantes.mestre.nome)}</b><em></em>`; fxL.appendChild(bar);
  PRO = { phase: 'tut', step: -1, wait: null, done: new Set(), grace: 0, master, mpos: master.position, mhp: R.mestreAliado.hp, mmax: R.mestreAliado.hp, mdead: false, matk: 1, mface: Math.PI, bar,
    PD, wave: 0, queue: [], spawnT: 0, waveT: 0, dummies: [], arauto: null, doomT: 0, faintT: 0, path: [], walkT: 0, hallIn: false, saidWave: {} };
  S.protect = true; S.dmgTaken = 1;
  for (const pl of players) { pl.proPw = { q: pwOf(pl, 'q'), e: pwOf(pl, 'e'), uq: pl.unlocked.q, ue: pl.unlocked.e }; equipPower(pl, 'q', equippedType(pl).abilities.q); equipPower(pl, 'e', equippedType(pl).abilities.e); }
  buildHUD();
  if (MAP.dummyMeshes) for (const m of MAP.dummyMeshes) m.visible = false;
  for (const [x, z] of PD.dummies || [[MAP.start.x + 5, MAP.start.z + 5]]) { const e = spawnEnemy('ve_boneco', x, z); e.spawnT = 0.01; PRO.dummies.push(e); }
  PRO.completedLessons = [];
  $('#trainingHistory').textContent = '';
  $('#training').classList.remove('hide');
  proNextStep();
}
function proCleanup() {
  $('#training').classList.add('hide');
  if (!PRO) return;
  scene.remove(PRO.master); PRO.bar.remove(); PRO = null; S.protect = false; S.dmgTaken = 1; S.leftTxt = ''; setObj(null);
  const sp = $('#skipPro'); if (sp) sp.classList.add('hide');
}
const TRAINING_NAMES = { mover: 'Movimento', atacar: 'Ataque básico', esquiva: 'Esquiva', escudo: 'Escudo', poderQ: 'Primeiro poder', poderE: 'Segundo poder', ficha: 'Ficha do herói' };
function proNextStep() {
  const lessons = STY.prologo.tutorial;
  const st = lessons[++PRO.step];
  PRO.done.clear();
  PRO.grace = 0;
  S.sheetSeen = false;
  $('#advanceTraining').classList.add('hide');
  if (!st) {
    PRO.wait = null;
    PRO.readTime = 5;
    $('#trainingStep').textContent = 'Treinamento concluído';
    $('#trainingSpeech').textContent = 'O Mestre vai contar por que vocês treinam.';
    $('#trainingAction').textContent = '';
    return;
  }
  PRO.wait = st.espera;
  S.leftTxt = 'Treino com o Mestre';
  const slot = { atacar: 'basic', esquiva: 'dash', poderQ: 'q', poderE: 'e' }[PRO.wait];
  for (const pl of players) { pl.shT = 0; if (slot) pl.cd[slot] = 0; }
  $('#trainingStep').textContent = `Treino · ${PRO.step+1}/${lessons.length} · ${TRAINING_NAMES[PRO.wait]}`;
  $('#trainingSpeech').textContent = storyLines([st])[0].text;
  $('#trainingAction').innerHTML = storyText(st.dica,{}) + (players.length>1 ? ' · todos os heróis' : '');
}
function finishLesson(all) {
  const label = TRAINING_NAMES[PRO.wait];
  PRO.completedLessons.push(all ? label : label + ' (parcial)');
  $('#trainingHistory').textContent = '✓ Etapas concluídas: ' + PRO.completedLessons.join(' · ');
  proNextStep();
}
$('#skipTraining').addEventListener('click', () => {
  if (PRO?.phase === 'tut' && S.mode === 'play') proSeed();
});
$('#advanceTraining').addEventListener('click', () => {
  if (PRO?.phase === 'tut' && S.mode === 'play' && PRO.wait && PRO.grace >= 14) finishLesson(false);
});
function proCheck(pl) {
  const w = PRO.wait, c = PRO.PD.circle || { x: MAP.start.x + MAP.start.w / 2, z: MAP.start.z + MAP.start.h * 0.3, r: 1.6 };
  if (pl.dead) return false;
  if (w === 'mover') return Math.hypot(pl.pos.x - c.x, pl.pos.z - c.z) < c.r + 0.6;
  if (w === 'atacar') return pl.cd.basic > 0;
  if (w === 'esquiva') return !!pl.dash || pl.cd.dash > 0;
  if (w === 'escudo') return pl.shT > 0.6;
  if (w === 'poderQ') return pl.cd.q > 0;
  if (w === 'poderE') return pl.cd.e > 0;
  if (w === 'ficha') return !!S.sheetSeen;
  return true;
}
function proSeed() {
  PRO.phase = 'seed';
  PRO.wait = null;
  $('#training').classList.add('hide');
  for (const e of PRO.dummies) { e.dead = true; e.dying = 0.3; e.bar.remove(); emit(e.pos.x, 1, e.pos.z, 0xc8a860, 16, { speed: 2, up: 2, life: 0.5, size: 0.5 }); }
  PRO.dummies = [];
  const lines = storyLines(STY.prologo.semente);
  lines[lines.length - 1].fn = () => {
    PRO.phase = 'walk';
    const hall = MAP.rooms.find(r => r.t === 'prologue') || MAP.rooms[MAP.rooms.length - 1], ac = PRO.PD.arenaCenter || { x: hall.x + hall.w / 2, z: hall.z + hall.h / 2 };
    const d0 = MAP.start.doorGroups.slice().sort((p, q) => Math.hypot(p.cx - ac.x, p.cz - ac.z) - Math.hypot(q.cx - ac.x, q.cz - ac.z))[0];
    const d1 = hall.doorGroups.slice().sort((p, q) => Math.hypot(p.cx - MAP.start.x, p.cz - MAP.start.z) - Math.hypot(q.cx - MAP.start.x, q.cz - MAP.start.z))[0];
    PRO.hall = hall; PRO.path = [d0 && { x: d0.cx - d0.ox * 2, z: d0.cz - d0.oz * 2 }, d0 && { x: d0.cx + d0.ox, z: d0.cz + d0.oz }, d1 && { x: d1.cx + d1.ox, z: d1.cz + d1.oz }, d1 && { x: d1.cx - d1.ox * 2, z: d1.cz - d1.oz * 2 }, ac].filter(Boolean);
    setObj(`Siga o Mestre Eldrin até o <b>${esc(hall.n)}</b>`); S.leftTxt = 'Siga o Mestre';
  };
  queueDialog(lines);
}
function proEnterHall() {
  PRO.hallIn = true; PRO.phase = 'attack';
  const hall = PRO.hall, who = players.find(p => !p.dead && roomAt(p.pos.x, p.pos.z, 0.6) === hall) || players[0];
  for (const pl of players) if (roomAt(pl.pos.x, pl.pos.z, 0.6) !== hall) { const p = { x: who.pos.x + rand(-1, 1), z: who.pos.z + rand(-1, 1) }; collide(p, pl.r); pl.pos.x = p.x; pl.pos.z = p.z; }
  if (roomAt(PRO.mpos.x, PRO.mpos.z, 0.5) !== hall) { const ac = PRO.path[PRO.path.length - 1]; PRO.mpos.x = ac.x; PRO.mpos.z = ac.z; }
  closeGates(hall); setObj(null);
  const lines = storyLines(STY.prologo.ataque);
  lines[lines.length - 1].fn = () => { PRO.phase = 'waves'; proWave(); };
  queueDialog(lines);
}
function proWave() {
  const R = STY.prologo.regras, O = R.ondasInfinitas, n = ++PRO.wave;
  let cnt = Math.min(O.max, O.inicio + O.porOnda * (n - 1));
  cnt = Math.round(cnt * (1 + 0.5 * (NP() - 1)) * (PRO.doubled ? 2 : 1));
  const ve = ['ve_mascara', 've_lamina', 've_vidente'].filter(k => ETYPES[k]), base = O.tipos.map(t => PRO_KEYS[t]).filter(k => ETYPES[k]);
  const q = [];
  for (let i = 0; i < cnt; i++) {
    let k;
    if (n >= 3 && i === 0) k = 'br';
    else if (n >= 2 && i % 5 === 1) k = 'fa';
    else { const pool = [...ve, ...ve, ...base.filter(x => x !== 'br' && x !== 'fa')]; k = pool[Math.floor(Math.random() * pool.length)]; }
    q.push(k);
  }
  PRO.queue.push(...q); PRO.waveT = 0; S.leftTxt = `Onda ${n} · eles não param`;
  banner(`Onda ${n}`, PRO.doubled ? 'Não acabam nunca' : n === 1 ? 'Os Sem-Rosto invadem o templo' : 'Eles não param de chegar');
  const lines = STY.prologo.duranteOndas;
  if (n >= 2 && lines[n - 2] && !PRO.doubled) sayLine(lines[n - 2], 4);
  if (n === R.arautoNaOnda && !PRO.arauto) PRO.arautoT = 2.2;
}
function proSpawnPoint() {
  const sp = PRO.PD.spawns && PRO.PD.spawns.length ? PRO.PD.spawns.map(([x, z]) => ({ x, z })) : [spawnPoint(PRO.hall, 0.6)];
  let best = sp[0], bd = -1;
  for (let i = 0; i < 3; i++) { const p = sp[Math.floor(Math.random() * sp.length)], d = Math.min(...players.map(pl => Math.hypot(pl.pos.x - p.x, pl.pos.z - p.z))); if (d > bd) { bd = d; best = p; } }
  return { x: best.x + rand(-1, 1), z: best.z + rand(-1, 1) };
}
function proArauto() {
  const ap = PRO.PD.arautoSpawn || { x: PRO.hall.x + PRO.hall.w / 2, z: PRO.hall.z + 3 };
  const e = spawnEnemy('ve_arauto', ap.x, ap.z); e.spawnT = 0.8; e.inv = 1e9; PRO.arauto = e;
  flashAt(ap.x, ap.z, 0x9a4aff, 120); shake(0.5);
  banner(STY.falantes.arauto.nome, 'Ninguém consegue ferir o Arauto');
  const lines = storyLines(STY.prologo.morteDoMestre);
  lines[0].fn = () => { e.pos.x = PRO.mpos.x + Math.sin(PRO.mface) * 1.6; e.pos.z = PRO.mpos.z + Math.cos(PRO.mface) * 1.6; e.face = Math.atan2(PRO.mpos.x - e.pos.x, PRO.mpos.z - e.pos.z); };
  if (lines[1]) lines[1].fn = () => { PRO.mdead = true; PRO.mhp = 0; flashAt(PRO.mpos.x, PRO.mpos.z, 0x7a3aff, 140); shake(0.6); emit(PRO.mpos.x, 1.4, PRO.mpos.z, 0x9a4aff, 50, { speed: 5, up: 3, life: 0.9, size: 0.7 }); };
  lines[lines.length - 1].fn = () => {
    const D = STY.prologo.regras.depoisDaMorteDoMestre;
    PRO.phase = 'doom'; PRO.doubled = !!D.ondasDobradas; S.dmgTaken = D.danoRecebido; PRO.doomT = 0;
    S.leftTxt = 'Resistam'; setObj('Não há como vencer. <b>Lute até o fim.</b>');
    proWave();
  };
  queueDialog(lines);
}
function proFaint() {
  PRO.phase = 'faint'; setObj(null);
  const lines = storyLines(STY.prologo.desmaio);
  lines[lines.length - 1].fn = () => {
    PRO.phase = 'black'; PRO.faintT = 2;
    $('#fade').classList.add('on');
    for (const e of enemies) { if (!e.dead) { e.dead = true; e.dying = 0.01; e.bar.remove(); } }
    PRO.queue.length = 0;
    for (const pl of players) { pl.invuln = 99; pl.shielding = false; }
  };
  queueDialog(lines);
}
function proFinish(skipped) {
  if (!PRO && !skipped) return;
  for (const pl of players) {
    const k = pl.proPw; if (!pl.pw) pl.pw = { q: null, e: null, r: null };
    pl.pw.q = null; pl.pw.e = null; pl.unlocked.q = false; pl.unlocked.e = false; pl.cd.q = pl.cd.e = 0; pl.invuln = 1;
    if (k && k.uq) { pl.unlocked.q = true; pl.pw.q = k.q; } if (k && k.ue) { pl.unlocked.e = true; pl.pw.e = k.e; }
  }
  proCleanup();
  META.proDone = true; saveMeta();
  DQ.length = 0; DLG = null; $('#dlg').classList.add('hide'); $('#hud').classList.remove('cover');
  const nb = biomeIdx('prison'); const ch1 = chapterOf(nb);
  S.skipTitle = true;
  loadBiome(nb >= 0 ? nb : 1);
  buildHUD();
  DQ.unshift({ title: true, who: 'Capítulo 1', text: ch1 ? ch1.name : 'A Fuga', sub: ch1 ? ch1.sub : '' });
}
function updMaster(dt) {
  const m = PRO.master, p = PRO.mpos;
  const [sx, sy, vis] = toScreen(p.x, 2.9, p.z);
  PRO.bar.classList.toggle('hide', !vis || PRO.mdead); PRO.bar.style.transform = `translate(${sx - 22}px,${sy}px)`; PRO.bar.firstChild.style.width = (PRO.mhp / PRO.mmax * 100) + '%';
  if (PRO.mdead) { m.rotation.z = Math.min(Math.PI / 2, m.rotation.z + dt * 3); m.position.y = 0.15; return; }
  let mx = 0, mz = 0, sp = 3.6;
  let tg = null, td = 10 * 10;
  for (const e of enemies) { if (e.dead || e.spawnT > 0 || e.T.ai === 'dummy' || e === PRO.arauto) continue; const q = d2(e.pos, p); if (q < td) { td = q; tg = e; } }
  if (PRO.phase === 'walk' || (PRO.phase === 'attack' && PRO.path.length)) {
    const t = PRO.path[0];
    if (t) { const dx = t.x - p.x, dz = t.z - p.z, l = Math.hypot(dx, dz); if (l < 0.7) { PRO.path.shift(); PRO.walkT = 0; } else { mx = dx / l; mz = dz / l; PRO.mface = Math.atan2(dx, dz); PRO.walkT += dt; if (PRO.walkT > 4) { p.x = t.x; p.z = t.z; PRO.walkT = 0; } } }
  } else if (tg) {
    const dx = tg.pos.x - p.x, dz = tg.pos.z - p.z, l = Math.sqrt(td);
    PRO.mface = Math.atan2(dx, dz);
    if (l > 4.5) { mx = dx / l; mz = dz / l; }
    PRO.matk -= dt;
    if (PRO.matk <= 0 && l < 6.5) {
      PRO.matk = 1.5;
      const dmg = STY.prologo.regras.mestreAliado.dano * (1 + 0.25 * (NP() - 1)), fx = Math.sin(PRO.mface), fz = Math.cos(PRO.mface);
      for (const e of enemies) { if (e.dead || e.spawnT > 0 || e.inv > 0) continue; const ex = e.pos.x - p.x, ez = e.pos.z - p.z, d = Math.hypot(ex, ez); if (d < 6.5 + e.r && (ex * fx + ez * fz) / (d || 1) > 0.55) hurtEnemy(e, dmg, { ally: true, color: '#ffe8a0', knock: 0.9, from: p }); }
      for (let i = 0; i < 26; i++) { const a = PRO.mface + rand(-0.55, 0.55), r = rand(1, 6); emit(p.x + Math.sin(a) * r, 1.2, p.z + Math.cos(a) * r, 0xffe8a0, 1, { speed: 1.5, up: 1, life: 0.45, size: 0.7, grav: 0 }); }
      ringFx(p.x + fx * 2.5, p.z + fz * 2.5, 0xffd27a, 2.2);
    }
  } else if (PRO.phase === 'tut') {
    const al = players.filter(q => !q.dead), c = centroid(al.length ? al : players); PRO.mface = Math.atan2(c.x - p.x, c.z - p.z);
  }
  if (mx || mz) { p.x += mx * sp * dt; p.z += mz * sp * dt; collide(p, 0.5); m.position.y = Math.abs(Math.sin(S.clock * 8)) * 0.06; } else m.position.y = 0;
  m.rotation.y += (((PRO.mface - m.rotation.y + Math.PI * 3) % TAU) - Math.PI) * Math.min(1, dt * 8);
  if (walkModel(m,dt)) m.position.y=0;
  if (m.userData.orb) m.userData.orb.rotation.y += dt * 2;
}
function updPrologue(dt) {
  if (!PRO) return;
  updMaster(dt);
  $('#skipPro') && $('#skipPro').classList.remove('hide');
  if (PRO.phase === 'tut' && S.mode === 'play') {
    if (PRO.wait) {
      const living = players.filter(pl => !pl.dead);
      for (const pl of living) {
        pl.shT = pl.shielding ? (pl.shT || 0) + dt : 0;
        if (proCheck(pl)) PRO.done.add(pl.slot);
      }
      if (living.length && living.every(pl => PRO.done.has(pl.slot))) finishLesson(true);
      else if (PRO.done.size) {
        PRO.grace += dt;
        if (PRO.grace >= 14) $('#advanceTraining').classList.remove('hide');
      }
    } else if ((PRO.readTime -= dt) <= 0) proSeed();
  }
  if (PRO.phase === 'walk' && !PRO.hallIn && players.some(p => !p.dead && roomAt(p.pos.x, p.pos.z, 0.6) === PRO.hall)) proEnterHall();
  if (PRO.phase === 'waves' || PRO.phase === 'doom') {
    const alive = enemies.filter(e => !e.dead).length;
    PRO.spawnT -= dt;
    if (PRO.queue.length && PRO.spawnT <= 0 && alive < 16 + 4 * (NP() - 1)) { const k = PRO.queue.shift(), p = proSpawnPoint(); spawnEnemy(k, p.x, p.z); PRO.spawnT = 0.5 / Math.sqrt(NP()); }
    if (!PRO.queue.length) { PRO.waveT += dt; if (alive <= 2 || PRO.waveT >= STY.prologo.regras.ondasInfinitas.intervalo) proWave(); }
    if (PRO.arautoT > 0) { PRO.arautoT -= dt; if (PRO.arautoT <= 0) proArauto(); }
  }
  if (PRO.phase === 'doom') {
    PRO.doomT += dt;
    const al = players.filter(p => !p.dead);
    PRO.lowT = al.every(p => p.hp <= 1.01) ? (PRO.lowT || 0) + dt : 0;
    if (PRO.lowT > 1 || PRO.doomT > 28) proFaint();
  }
  if (PRO.phase === 'black') { PRO.faintT -= dt; if (PRO.faintT <= 0) proFinish(); }
}
$('#skipPro') && $('#skipPro').addEventListener('click', () => { if (!PRO) return; setPause(false); proFinish(true); });

/* ---------- finais ---------- */
function startFinale() {
  if (!STY || S.finale || BIOMES[S.biome].key !== 'summit') return false;
  S.finale = 'choice';
  const F = STY.finais, have = flameCount(), total = have + (S.fagulha ? 1 : 0), canD = total >= 4;
  const comp = S.route === 'A' && allies.find(a => !a.down && a.d.story && a.id !== S.traitor);
  const lines = storyLines(F.escolha), last = lines[lines.length - 1];
  last.choices = [
    { t: `Selar: ${F.selar.nome}`, sub: S.route === 'B' ? 'Refazer o selo. Pela Trilha das Tempestades, quem fica no círculo é você.' : 'Refazer o selo. Uma alma fica no círculo para sempre.', fn() { ending('selar'); } },
    ...(comp ? [{ t: `Selar: ${comp.d.n} toma o seu lugar`, sub: 'O rito do Templo do Deserto permite que um companheiro vivo se ofereça', fn() { ending('selar', comp); } }] : []),
    { t: `Destruir: ${F.destruir.nome}`, sub: canD ? `Queimar as chamas de uma vez (${have}${S.fagulha ? ' + Fagulha' : ''})` : `Precisa de ${F.destruir.requisito}. Vocês têm ${have}${S.fagulha ? ' + Fagulha' : ''}.`, off: !canD, fn() { ending('destruir'); } }];
  last.dflt = 0;
  queueDialog(lines);
  return true;
}
function ending(kind, comp) {
  const F = STY.finais;
  S.ending = { kind, comp: comp ? comp.id : null };
  let lines;
  if (kind === 'destruir') lines = storyLines(F.destruir.falas);
  else if (comp) lines = [...storyLines(F.selar.falas.slice(1, 3)), ...storyLines(F.selar.sacrificioDoCompanheiro, { comp: comp.d.n })];
  else lines = storyLines(F.selar.falas);
  if (comp) { S.comp[comp.id] = 'sacrificio'; }
  lines[lines.length - 1].fn = () => endGame(true);
  queueDialog(lines);
}
function endingScreen() {
  if (!STY) return;
  const F = STY.finais, E = S.ending || { kind: 'selar' }, comp = E.comp && NPCS[E.comp];
  META.endings = META.endings || {}; META.endings[E.kind] = true;
  $('#endT').textContent = E.kind === 'destruir' ? F.destruir.nome : F.selar.nome;
  const names = players.map(p => CHARS[p.char].name), who = names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' e ' + names[names.length - 1];
  const hero = E.kind === 'destruir' ? `${who} ${names.length > 1 ? 'queimaram' : 'queimou'} as quatro chamas de uma vez. Morvath não existe mais, e os Quatro enfim descansam.`
    : comp ? `${comp.n} entrou no círculo no seu lugar. O selo vai durar mais mil anos, e ${who} ${names.length > 1 ? 'voltam' : 'volta'} para reconstruir a Ordem.`
    : `${CHARS[j1().char].name} ficou no círculo como o quinto guardião. O selo vai durar mais mil anos.`;
  const ep = [];
  for (const id of COMP_IDS) {
    const st = S.comp[id], C = STY.companheiros[id]; if (!st) continue;
    if (st === 'sacrificio') ep.push(`${C.nome} deu a vida pelo selo. O quinto nome na parede da cripta é ${C.nome}.`);
    else if (st.startsWith('traitor')) { if (C.epilogo.traiu) ep.push(C.epilogo.traiu); }
    else if (st === 'dead') ep.push(storyText(F.epilogoMorto, { comp: C.nome }));
    else if (st === 'ally') ep.push(C.epilogo.viva);
  }
  $('#endP').innerHTML = `<span class="endx">${esc(hero)}</span>${ep.map(t => `<span class="endep">${esc(t)}</span>`).join('')}<span class="endcr">${esc(STY.titulo)} · Rota ${S.route === 'B' ? STY.rotas.B.nome : STY.rotas.A.nome} · Chamas ${flameCount()}/4${S.fagulha ? ' + Fagulha' : ''} · Obrigado por jogar.</span>`;
  $('#endS').insertAdjacentHTML('beforeend', `<div><b>${Object.keys(META.endings).length}/2</b>Finais vistos</div>`);
}
Object.assign(GAME_EXPORTS, { storyLines, pickRoute, autoRoute, openRouteChoice, recoverFlame, stealFlame, startFinale, proFinish, flameSheet, playSeq, nextBiome, biomeIdx,
  pro: () => PRO, route: () => ROUTE, obs: () => obstacles, flames: () => S.fl, accuse, confront, refuseCompanion, turnFlee, setObj });
