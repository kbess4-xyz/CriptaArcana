/* ---------- eventos nas salas calmas ---------- */
const inter = [];
let promptEl = null;
function mkRng(s) { s = s >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function freeSpot(r, R) {
  const cand = [[0.25, 0.5], [0.75, 0.5], [0.5, 0.28], [0.5, 0.72], [0.28, 0.3], [0.72, 0.7], [0.3, 0.72], [0.7, 0.3], [0.5, 0.5]];
  for (const [fx, fz] of cand) { const x = r.x + r.w * fx, z = r.z + r.h * fz; if (!blocked(x, z, 1.3) && !inLava(x, z, 1) && !nearDoor(r, x, z, 3.2) && !inter.some(o => Math.hypot(o.x - x, o.z - z) < 3)) return { x, z }; }
  return null;
}
/* ---------- Zéfiro dentro dos mapas ----------
   Ele não aparece mais entre os mapas. Fica numa sala calma de 5 mapas, cada vez com um motivo para estar ali. */
const ZEFIRO_SPOTS = {
  prison:{lead:'No entreposto da guarda.',fala:['Tenho suprimentos para a fuga. Querem negociar?']},
  sewers: { lead: 'Nos esgotos, entre caixotes de contrabando.', fala: ['Psiu! Aqui embaixo, longe dos guardas. Zéfiro, a seu dispor.', 'Os esgotos são a estrada dos contrabandistas. Tudo o que a Ordem confisca na prisão passa por aqui antes de chegar ao mercado.', 'Fugitivos são os meus melhores clientes. Pagam bem e não fazem perguntas.'] },
  mines: { lead: 'Preso nas Minas com a mercadoria inteira.', fala: ['Vocês de novo! Eu vim comprar minério dos anões, mas os túneis desabaram e o culto tomou as galerias.', 'Estou preso aqui com a carroça cheia. Comprem alguma coisa, que eu preciso de ouro para pagar quem me tire daqui.'] },
  lake: { lead: 'Na sua balsa, atracada na ilha.', fala: ['Ninguém atravessa o lago escuro sem passar pela minha balsa. Nem os Sem-Rosto, que pagam em dobro.', 'Para vocês, preço normal. Hoje eu estou de bom humor.'] },
  elven: { lead: 'Acampado entre as ruínas élficas, cavando relíquias.', fala: ['Não me olhem assim. As ruínas estão cheias de coisas que os elfos não usam mais.', 'Eu escavo, limpo e vendo. Os mortos não reclamam, e vocês saem mais fortes. Todo mundo ganha.'] },
  village: { lead: 'Na sua loja de verdade, na praça da vila.', disc: 0.25, fala: ['Bem-vindos à minha casa! Esta é a minha loja de verdade, que eu herdei do meu pai.', 'Quem veio pela Trilha das Cinzas ganha desconto. A estrada me deu sorte hoje.'] }
};
const ZEF_LOOK = { c1: 0x8a3a2a, c2: 0x3a1a4a, skin: 0xe8b890, hood: true, beard: 0x5a3a2a, wpn: 'staff' };
function placeZefiro(b) {
  const key = BIOMES[b].key, Z = ZEFIRO_SPOTS[key]; if (!Z) return null;
  const r = MAP.rooms.find(q => q.category === 'merchant') || MAP.rooms.find(q => q.t === 'calm') || MAP.start, p = freeSpot(r, Math.random); if (!p) return null;
  const g = buildNPC(ZEF_LOOK); g.position.set(p.x, 0, p.z); g.rotation.y = Math.PI; rAdd(g);
  const st = new THREE.Group(), wood = std(0x6a4426);
  part(st, G('zfT', () => new THREE.BoxGeometry(1.6, 0.12, 0.8)), wood, 0, 0.85, 0);
  for (const sx of [-0.7, 0.7]) for (const sz of [-0.3, 0.3]) part(st, G('zfL', () => new THREE.BoxGeometry(0.1, 0.85, 0.1)), wood, sx, 0.42, sz);
  part(st, G('zfS', () => new THREE.BoxGeometry(0.35, 0.3, 0.3)), std(0x8a5a2a), -0.45, 1.06, 0);
  part(st, G('zfP', () => new THREE.SphereGeometry(0.12, 10, 8)), BM(0x5aff8a), 0.2, 1.03, 0.1);
  part(st, G('zfP2', () => new THREE.SphereGeometry(0.1, 10, 8)), BM(0xc37bff), 0.5, 1.01, -0.1);
  st.position.set(p.x, 0, p.z + 1.1); rAdd(st); addSpot(p.x, p.z + 1, 0xffc070, 10);
  const mark = new THREE.Mesh(G('npMark', () => new THREE.OctahedronGeometry(0.16)), BM(0xffd04a)); mark.position.set(p.x, 2.75, p.z); roomGroup.add(mark);
  const shop = { lead: Z.lead, disc: Z.disc && S.route === 'A' ? Z.disc : 0 };
  addInter({ x: p.x, z: p.z + 0.4, label: 'Falar com o mercador Zéfiro', anim(dt) { mark.rotation.y += dt * 2; mark.position.y = 2.75 + Math.sin(S.clock * 3) * 0.1; },
    use(o) {
      const open = () => { openShop(() => { o.done = false; }, shop); };
      if (!shop.met) { shop.met = true; queueDialog([...Z.fala.map(t => ({ who: 'Mercador Zéfiro', text: t })), { who: 'Mercador Zéfiro', text: 'E então, vão querer alguma coisa?', choices: [{ t: 'Ver as mercadorias', fn: open }, { t: 'Agora não', sub: 'Dá para voltar enquanto estiverem neste mapa', fn() { o.done = false; } }] }]); }
      else open();
    } });
  if (!S.zefHint) { S.zefHint = true; hint('zefiro', 'Dica: o mercador Zéfiro só aparece em alguns mapas. Guardem ouro para quando o encontrarem.'); }
  return r;
}
function setupEvents(b) {
  const R = mkRng(S.runSeed + b * 977), calm = MAP.rooms.filter(r => r.t === 'calm');
  if (BIOMES[b].sdef && BIOMES[b].sdef.prologue) return;
  for(const room of MAP.rooms.filter(r=>r.category==='secret')){
    const door=room.doorGroups[0];
    for(const [x,z] of door.cells) setCell(x,z,2);
    const wall=new THREE.Mesh(G('secretPanel',()=>new THREE.BoxGeometry(1,1,1)),MAP.secretWallMaterial);
    wall.scale.set(1,3.4,door.cells.length); wall.position.set(door.cx,1.7,door.cz);
    roomGroup.add(wall);
    addInter({x:door.cx+door.ox*1.5,z:door.cz+door.oz*1.5,label:'Acionar o ferrolho oculto',
      use(o){openGates(room); wall.visible=false; room.revealed=true; o.done=true;}});
  }
  const used = placeCompanions(b, R);
  const zr = placeZefiro(b); if (zr) used.push(zr);
  if (!calm.length) return;
  let rooms = calm.filter(r => !used.includes(r));
  const kinds = ['altar', 'curse', 'mimic', 'traveler'];
  for (const r of rooms.length ? rooms : calm) {
    if ((r.category && !['calm','event'].includes(r.category)) || (r.category!=='event' && R()>0.85)) continue;
    let k = kinds[Math.floor(R() * kinds.length)];
    if (k === S.lastEvent) k = kinds[(kinds.indexOf(k) + 1) % kinds.length];
    if (k === 'traveler' && (S.traveler || allies.some(a => a.id === 'tobias'))) k = 'altar';
    const p = freeSpot(r, R); if (!p) continue;
    S.lastEvent = k; EVENTS[k](r, p, R);
  }
}
function addInter(o) { o.done = false; inter.push(o); return o; }
function addSpot(x, z, color, base = 14) { MAP.spots.push({ x, y: 1.6, z, color, base, flame: false }); }
const EVENTS = {
  altar(r, p, R) {
    const g = new THREE.Group(), stone = std(0x3a3036, { roughness: 0.95 });
    part(g, G('alB', () => new THREE.BoxGeometry(1.6, 0.9, 1.1)), stone, 0, 0.45, 0);
    part(g, G('alT', () => new THREE.BoxGeometry(1.8, 0.15, 1.3)), std(0x5a1a24), 0, 0.97, 0);
    const cr = part(g, G('alC', () => new THREE.OctahedronGeometry(0.35)), std(0x1a0a20, { emissive: 0x8a2aff, emissiveIntensity: 1.2, flatShading: true }), 0, 1.75, 0); cr.scale.set(1, 1.7, 1);
    for (const s of [-1, 1]) { part(g, G('alCa', () => new THREE.CylinderGeometry(0.06, 0.06, 0.35, 6)), std(0xe8dcc0), s * 0.7, 1.2, 0.4); part(g, G('cflame', () => new THREE.SphereGeometry(0.06, 6, 5)), BM(0xff5a7a), s * 0.7, 1.42, 0.4); }
    g.position.set(p.x, 0, p.z); rAdd(g); addObs(p.x, p.z, 0.9); addSpot(p.x, p.z, 0x9a3aff);
    const kind = R() < 0.6 ? 'poder' : 'reliquia';
    addInter({ x: p.x, z: p.z, label: 'Tocar o altar', anim(dt) { cr.rotation.y += dt * 1.5; cr.position.y = 1.75 + Math.sin(S.clock * 2) * 0.1; },
      use(o) { queueDialog([{ who: 'Altar de Sangue', text: `Uma voz sussurra: sangue por poder. Cada herói perde 20% da vida máxima e ganha ${kind === 'poder' ? 'um poder' : 'uma relíquia'}.`, choices: [
        { t: 'Sacrificar', sub: '-20% de vida máxima', fn() { o.done = true; cr.visible = false; for (const pl of players) { pl.maxHp = Math.max(40, Math.round(pl.maxHp * 0.8)); pl.hp = Math.min(pl.hp, pl.maxHp); emit(pl.pos.x, 1, pl.pos.z, 0xff2a4a, 24, { speed: 3, up: 3, life: 0.6, size: 0.5 }); } flashAt(p.x, p.z, 0x9a3aff, 90); startChoice(kind); } },
        { t: 'Ir embora', fn() {} }] }]); } });
    SPEAKERS['Altar de Sangue'] = '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="#2a0a1a"/><path d="M40 12l12 26-12 30-12-30z" fill="#8a2aff"/><path d="M40 12l12 26H28z" fill="#c890ff"/></svg>';
  },
  curse(r, p, R) {
    const g = new THREE.Group(), stone = std(0x2a2428, { roughness: 1, flatShading: true });
    for (let i = 0; i < 3; i++) part(g, G('toS' + i, () => new THREE.DodecahedronGeometry(0.5 - i * 0.08)), stone, 0, 0.45 + i * 0.75, 0);
    part(g, G('skullS', () => new THREE.SphereGeometry(0.17, 10, 8)), std(0xe6dcc0), 0, 2.5, 0).scale.setScalar(1.8);
    for (const s of [-1, 1]) part(g, G('toE', () => new THREE.SphereGeometry(0.06, 6, 6)), BM(0xff2020), s * 0.11, 2.55, 0.26);
    const ring = new THREE.Mesh(ringGeo(), fadeMat(0xff2a2a, 0.5)); ring.scale.setScalar(1.6); ring.position.y = 0.05; g.add(ring);
    g.position.set(p.x, 0, p.z); rAdd(g); addObs(p.x, p.z, 0.7); addSpot(p.x, p.z, 0xff2a2a);
    addInter({ x: p.x, z: p.z, label: 'Examinar o totem', anim(dt) { ring.rotation.y += dt; },
      use(o) { queueDialog([{ who: 'Totem Amaldiçoado', text: 'Ossos sussurram um desafio: uma onda de elite nesta sala. Quem sobreviver leva duas recompensas.', choices: [
        { t: 'Aceitar o desafio', sub: 'Elites e portas trancadas', fn() { o.done = true; ring.visible = false; cursedRoom(r, p); } },
        { t: 'Deixar quieto', fn() {} }] }]); } });
    SPEAKERS['Totem Amaldiçoado'] = `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="#2a0a0a"/><g transform="translate(16 14)">${ICONS.skull}</g></svg>`;
  },
  mimic(r, p) {
    const g = buildChest('arma'); g.position.set(p.x, 0, p.z); rAdd(g); addObs(p.x, p.z, 0.8);
    const sp = makeSign('arma', p.x, 2.4, p.z, 1.4);
    addInter({ x: p.x, z: p.z, label: 'Abrir o baú', anim(dt, o) { if (o.t !== undefined) { o.t += dt; g.rotation.z = Math.sin(o.t * 40) * 0.08; if (o.t > 0.6 && !o.sprung) { o.sprung = true; roomGroup.remove(g); roomGroup.remove(sp); obstacles = obstacles.filter(q => !(q.x === p.x && q.z === p.z)); const e = spawnEnemy('mimico', p.x, p.z); e.spawnT = 0.2; banner('É um mímico!', 'Baús de verdade não têm dentes'); shake(0.4); } } },
      use(o) { o.done = true; o.t = 0; say('O baú começa a tremer...', 1.5); } });
  },
  traveler(r, p) {
    const d = NPCS.tobias, g = buildNPC(d); g.position.set(p.x, -0.35, p.z); g.rotation.y = Math.PI * 0.9; g.userData.arms[1].rotation.x = -0.8; rAdd(g);
    addInter({ x: p.x, z: p.z, label: 'Falar com o viajante', use(o) {
      const price = Math.round(20 * (1 + 0.1 * lvlOf()));
      queueDialog([{ who: 'Tobias', text: 'Fui atacado pela Ordem na estrada... Vocês têm algo para um velho ferido?', choices: [
        { t: `Dar ${price} de ouro`, sub: S.gold >= price ? `Vocês têm ${S.gold}` : 'Ouro insuficiente', off: S.gold < price, fn() { S.gold -= price; helped(); } },
        { t: 'Dividir a vida', sub: 'Cada herói perde 15 de vida', fn() { for (const pl of players) if (!pl.dead) pl.hp = Math.max(1, pl.hp - 15); helped(); } },
        { t: 'Seguir caminho', fn() { say('Tobias: Entendo... a estrada é dura para todos.', 2.5); } }], dflt: 1 }]);
      function helped() { o.done = true; S.traveler = { due: (S.step || 0) + 1 }; say('Tobias: Obrigado. Eu não esqueço quem me ajuda.', 3); g.visible = false; emit(p.x, 1, p.z, 0xffe0a0, 24, { speed: 2, up: 3, life: 0.8, size: 0.5 }); }
    } });
  }
};
function cursedRoom(r, p) {
  const keys = []; for (const q of BIOMES[S.biome].rooms) for (const w of q.waves || []) for (const k in w) if (ETYPES[k] && ETYPES[k].ai !== 'brute' && !keys.includes(k)) keys.push(k);
  const a = keys[0] || 'sk', b2 = keys[1] || a;
  r.waves = [{ [a]: 3, [b2]: 2 }]; r.reward = 'runa'; r.cursed = true;
  S.forceElite = 99;
  activateRoom(r, players.find(pl => !pl.dead) || players[0]);
}
/* um companheiro do roteiro se oferece: aceitar, recusar ou trocar por outro se o grupo estiver cheio */
function placeNPC(id, r, p) {
  const d = NPCS[id], C = d.story, g = buildNPC(d); g.position.set(p.x, 0, p.z); g.rotation.y = Math.PI; rAdd(g);
  const mark = new THREE.Mesh(G('npMark', () => new THREE.OctahedronGeometry(0.16)), BM(0xffe14a)); mark.position.set(p.x, 2.75, p.z); roomGroup.add(mark);
  S.comp[id] = 'met';
  const gone = () => { roomGroup.remove(g); roomGroup.remove(mark); };
  addInter({ x: p.x, z: p.z, label: `Falar com ${d.n}`, anim(dt) { mark.rotation.y += dt * 2; mark.position.y = 2.75 + Math.sin(S.clock * 3) * 0.1; },
    use(o) {
      const cost = C.custoOuro || 0, lines = storyLines(C.oferta), last = lines[lines.length - 1];
      const join = () => {
        o.done = true; gone();
        const a = addAlly(id, p.x, p.z); a.joinB = S.biome; S.comp[id] = 'ally';
        queueDialog(storyLines(C.aceita)); emit(p.x, 1, p.z, 0xffe14a, 20, { speed: 2, up: 3, life: 0.6, size: 0.5 });
      };
      const accept = () => {
        if (cost) S.gold -= cost;
        const max = STY.companheirosRegras.maxNoGrupo, cur = allies.filter(a => NPCS[a.id].story);
        if (cur.length < max) return join();
        queueDialog([{ who: d.n, text: `Vocês já andam em ${cur.length}. Alguém vai ter que ficar para trás.`, choices: [
          ...cur.map(a => ({ t: `Dispensar ${a.d.n}`, sub: a.d.t, fn() { S.comp[a.id] = 'left'; say(`${a.d.n}: Entendi. Boa sorte no Cume.`, 3); emit(a.pos.x, 1, a.pos.z, 0xd8d8d8, 20, { speed: 2, up: 3, life: 0.6, size: 0.5 }); removeAlly(a); join(); } })),
          { t: `Deixar ${d.n} para trás`, fn() { if (cost) S.gold += cost; refuse(); } }], dflt: cur.length }]);
      };
      const refuse = () => { o.done = true; gone(); refuseCompanion(id, r, p); };
      last.choices = [
        { t: cost ? `Contratar ${d.n}` : `Aceitar ${d.n}`, sub: (cost ? `${cost} de ouro · ` : '') + C.attr.habilidade, off: cost > 0 && S.gold < cost, fn: accept },
        { t: 'Recusar', sub: 'Seguir sem companhia', fn: refuse }];
      last.dflt = cost > 0 && S.gold < cost ? 1 : 0;
      queueDialog(lines);
    } });
}
function updInter(dt) {
  if (!promptEl) promptEl = $('#iprompt');
  let near = null, nd = 2.4 ** 2;
  for (const o of inter) {
    if (o.anim) o.anim(dt, o);
    if (o.done) continue;
    for (const pl of players) { if (pl.dead) continue; const d = (pl.pos.x - o.x) ** 2 + (pl.pos.z - o.z) ** 2; if (d < nd) { nd = d; near = o; } }
  }
  const can = near && S.mode === 'play' && S.state === 'explore';
  S.near = can ? near : null;
  promptEl.classList.toggle('hide', !can);
  if (can) {
    const [sx, sy] = toScreen(near.x, 2.9, near.z);
    const pad = players.some(p => typeof p.input === 'number'), kb = players.some(p => p.input === 'kb' || p.input === 'kb2');
    promptEl.innerHTML = `${kb ? '<kbd>E</kbd> ou <kbd>Enter</kbd>' : ''}${kb && pad ? ' · ' : ''}${pad ? '<kbd>A</kbd>' : ''} ${esc(near.label)}`;
    promptEl.style.transform = `translate(${sx}px,${sy}px) translate(-50%,-100%)`;
    for (const k in padState) if (padState[k].pressed.has(0) && players.some(p => p.input === +k && !p.dead)) { useInter(); break; }
  }
}
function useInter() { const o = S.near; if (!o || o.done) return; S.near = null; o.use(o); }

