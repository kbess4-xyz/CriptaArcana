/* ---------- ganchos do fluxo ---------- */
function startGear(pl, b) {
  if (typeof grantStartGear === 'function') return grantStartGear(pl, b);
  pl.unlocked = { q: true, e: true, r: true }; pl.tier = Math.min(3, 1 + Math.ceil(b / 3)); setWeapon(pl);
  pl.mods = shuffle(modPool(pl)).slice(0, Math.min(4, Math.ceil(b * 0.6))); pl.maxHp += 8 * b; pl.hp = pl.maxHp;
}
function onRunStart() {
  const snap = S.restoreSnap && S.restoreSnap.b === S.startBiome ? S.restoreSnap : null; S.restoreSnap = null;

  const R = mkRng(S.runSeed);
  S.gold = snap ? snap.gold : 25 * upL('ouro'); S.runCr = 0; S.forceElite = 0; S.traveler = null; S.lastEvent = null; S.shopReturn = false; S.near = null; S.step = 0;
  S.traitor = STY ? STY.sortearTraidor(R) : null;
  S.comp = snap ? { ...snap.comp } : {};
  S.route = snap ? snap.route : null;
  for (const a of [...allies]) removeAlly(a);
  DQ.length = 0; DLG = null; SHOP = null;
  for (const id of ['#dlg', '#shop', '#sanct']) $(id).classList.add('hide');
  $('#hud').classList.remove('cover'); S.goldShown = -1;
  for (const pl of players) {
    const gear = snap?.gear?.[pl.slot];
    if (gear?.weapons[gear.equipped]) {
      pl.weapons = gear.weapons.slice();
      pl.weapon = pl.weapons[gear.equipped];
      pl.tier = gear.tier;
      pl.branch = gear.branch;
      setWeapon(pl);
    }
    pl.maxHp += 10 * upL('vida'); pl.hp = pl.maxHp;
    if (upL('runa') && typeof modPool === 'function') { const m = shuffle(modPool(pl))[0]; if (m) takeRune(pl,m); }
  }
  storyRunStart(snap);
  if (snap) for (const id of snap.allies) if (NPCS[id]) addAlly(id, 0, 0);
  S.chapStart = S.startBiome;
}
function onBiomeStart(b, fresh) {
  if (upL('fonte')) for (const f of MAP.fountains) f.extra = 1;
  const r0 = MAP.start, cx = r0.x + r0.w / 2, z = r0.z + r0.h * 0.82;
  allies.forEach((a, i) => { a.pos.set(cx + (i - (allies.length - 1) / 2) * 1.6, 0, z); a.maxHp = Math.round(a.d.hp * (1 + 0.12 * lvlOf(b))); a.hp = a.maxHp; a.down = false; a.mesh.rotation.z = 0; });
  const B = BIOMES[b];
  storyBiomeStart(b, fresh);
  if (!fresh) { const n = gainCrystals(1); lore(`+${n} Cristal de Alma por chegar a ${B.name}.`, 3); if (B.ch > META.chap || (advancedMode() && B.ch > (META.modeChapters[S.diff] || 1))) {
    recordMilestone(() => {
      META.chap = Math.max(META.chap, B.ch);
      if (advancedMode()) META.modeChapters[S.diff] = Math.max(META.modeChapters[S.diff] || 1, B.ch);
    });
  } }
  if (S.traveler && S.traveler.due <= S.step) travelerReturns();
  if (BIOMES[b].key !== 'temple') hint('chave', 'Dica: a porta do chefão está trancada. A chave está numa das salas do mapa: ninguém sabe qual.');
  setupEvents(b);
}
function travelerReturns() {
  S.traveler = null;
  const R = Math.random(), gold = Math.round(50 * (1 + 0.1 * lvlOf()));
  const join = R < 0.34 && !allies.some(a => a.id === 'tobias');
  queueDialog([{ who: 'Tobias', text: join ? 'Me recuperei graças a vocês. Deixem um velho curandeiro ajudar na estrada!' : R < 0.67 ? `Achei isto na estrada. São ${gold} moedas, para quem me ajudou.` : 'Eu guardava isto para um dia especial. Escolham com sabedoria.', fn() {
    if (join) { const p = players.find(q => !q.dead) || players[0]; addAlly('tobias', p.pos.x + 1.2, p.pos.z + 1.2); }
    else if (R < 0.67) S.gold += gold;
    else startChoice('reliquia');
  } }]);
}
function onBossStart() { storyBossStart(); }
function onBossCleared() {
  const B = BIOMES[S.biome], n = gainCrystals(3 + (B.ch || 1));
  for (const a of allies) if (a.down) { a.down = false; a.hp = a.maxHp * 0.5; a.mesh.rotation.z = 0; }
  if (B.key === 'prison' && !META.prisonCleared) recordMilestone(() => { META.prisonCleared = true; });
  storyBossCleared(S.biome);
  lore(`+${n} Cristais de Alma`, 3);
}
function afterPortal() {
  const nb = nextBiome(S.biome);
  if (nb === 'route') { openRouteChoice(() => afterPortal()); return; }
  if (typeof nb !== 'number') { loadBiome(S.biome); return; }
  const go = () => { S.keepAllies = true; S.hpCarry = players.map(p => p.dead ? 0.3 : p.hp / p.maxHp); S.tripCarry = players.map(p => p.dead ? 0.1 : p.hp / p.maxHp); loadBiome(nb); S.keepAllies = false; };
  const B = BIOMES[S.biome];
  go(); // o mercador não aparece mais entre os mapas: ele fica dentro de alguns mapas (ZEFIRO_SPOTS)
}
function clearFlow() {
  for (const c of coins) scene.remove(c.m); coins.length = 0;
  for (const s of allyShots) scene.remove(s.m); allyShots.length = 0;
  inter.length = 0; S.near = null; if (promptEl) promptEl.classList.add('hide');
  S.forceElite = 0;
  if (!S.keepAllies) for (const a of [...allies]) removeAlly(a);
  storyClear();
}
function flowEnd(win) {
  if (win) {
    const newMode = !META.won ? 'Pesadelo' : S.diff === 'pesadelo' && !META.nightmareWon ? 'Infernal' : '';
    META.won = true;
    if (S.diff === 'pesadelo') META.nightmareWon = true;
    gainCrystals(15);
    endingScreen();
    if (newMode) $('#endP').insertAdjacentHTML('beforeend', `<strong class="endcr">Modo ${newMode} desbloqueado! Escolha a nova dificuldade no menu.</strong>`);
    S.startBiome = CAMPAIGN[1] && CAMPAIGN[1].first >= 0 ? CAMPAIGN[1].first : 0; $('#again').textContent = 'Jogar de novo';
  } else {
    const ch = chapterOf(S.biome) || CAMPAIGN[0];
    S.startBiome = Math.max(0, ch.first);
    S.restoreSnap = S.chapSnap && S.chapSnap.b === S.startBiome ? S.chapSnap : null;
    $('#endP').textContent = `A jornada terminou em ${BIOMES[S.biome].name}. Vocês recomeçam do início do ${ch.ch ? 'capítulo ' + ch.ch : 'prólogo'}, ${ch.name}, com equipamento à altura dele${ch.routes ? '. A encruzilhada espera uma nova escolha' : ''}.`;
    $('#again').textContent = ch.ch ? `Recomeçar o capítulo ${ch.ch}` : 'Recomeçar o prólogo';
  }
  saveMeta();
  $('#endS').insertAdjacentHTML('beforeend', `<div><b>${S.runCr || 0}</b>Cristais de Alma</div><div><b>${DIFF().n}</b>Dificuldade</div>`);
  for (const a of allies) a.bar.classList.add('hide');
}

/* ---------- atualização e entrada ---------- */
let roomsSeen = 0;
function updFlow(dt) {
  updCoins(dt); updAllies(dt); updInter(dt); updStory(dt);
  if (goldAccT > 0) { goldAccT -= dt; if (goldAccT <= 0 && goldAcc) { const pl = players.find(p => !p.dead) || players[0]; floatText(pl.pos.x, 2.9, pl.pos.z, `+${goldAcc} ouro`, '#ffd04a'); goldAcc = 0; } }
  if (S.goldShown !== S.gold) { S.goldShown = S.gold; $('#gold').innerHTML = `${COIN}${S.gold}`; }
  for (const e of enemies) if (e.aura) e.aura.rotation.y += dt * 2;
  if (S.rooms !== roomsSeen) { if (S.rooms > roomsSeen) for (const a of allies) if (!a.down) a.rooms++; roomsSeen = S.rooms; }
  for (const r of MAP.rooms) if (r.cursed && r.state === 'cleared' && !r.bonus) { r.bonus = true; S.forceElite = 0; spawnChest(r.x + r.w / 2 + 2.5, r.z + r.h / 2, 'reliquia'); banner('Desafio vencido!', 'Duas recompensas para os corajosos'); }
  if (S.shopReturn && S.mode === 'play' && SHOP) { S.shopReturn = false; showShop(); return; }
  if (!DLG && DQ.length && S.mode === 'play' && S.state !== 'trans') openNextDialog();
}
function flowKey(e) {
  if (S.mode === 'dialog' && DLG) {
    e.preventDefault();
    const n = DLG.choices ? DLG.choices.length : 0;
    if (n && ['ArrowUp', 'KeyW'].includes(e.code)) { DLG.sel = (DLG.sel + n - 1) % n; renderDialog(); }
    else if (n && ['ArrowDown', 'KeyS'].includes(e.code)) { DLG.sel = (DLG.sel + 1) % n; renderDialog(); }
    else if (n && /^Digit[1-9]$/.test(e.code)) advanceDialog(+e.code.slice(-1) - 1);
    else if (['Enter', 'Space', 'KeyE', 'Period', 'NumpadEnter', 'NumpadDecimal'].includes(e.code) && !e.repeat) advanceDialog();
    return true;
  }
  if (S.mode === 'shop' && SHOP) {
    e.preventDefault(); const n = SHOP.items.length + 2;
    if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(e.code)) { SHOP.sel = (SHOP.sel + n - 1) % n; renderShop(); }
    else if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(e.code)) { SHOP.sel = (SHOP.sel + 1) % n; renderShop(); }
    else if (/^Digit[1-9]$/.test(e.code)) shopAct(+e.code.slice(-1) - 1);
    else if (['Enter', 'Space', 'Period', 'NumpadEnter'].includes(e.code) && !e.repeat) shopAct(SHOP.sel);
    else if (e.code === 'Escape') closeShop();
    return true;
  }
  if (S.mode === 'sanct' && SANCT) {
    e.preventDefault(); const n = UPGR.length + 1;
    if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(e.code)) { SANCT.sel = (SANCT.sel + n - 1) % n; renderSanct(); }
    else if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(e.code)) { SANCT.sel = (SANCT.sel + 1) % n; renderSanct(); }
    else if (['Enter', 'Space'].includes(e.code) && !e.repeat) sanctAct(SANCT.sel);
    else if (e.code === 'Escape') closeSanct();
    return true;
  }
  if (S.mode === 'route') { e.preventDefault(); routeKey(e); return true; }
  if (S.mode === 'play' && S.near && ['KeyE', 'KeyF', 'Enter', 'NumpadEnter'].includes(e.code) && !e.repeat) { e.preventDefault(); useInter(); return true; }
  return false;
}
function flowPads() {
  for (const k in padState) {
    const st = padState[k], up = st.pressed.has(12) || st.pressed.has(14) || st.flickYNew === -1 || st.flickNew === -1, dn = st.pressed.has(13) || st.pressed.has(15) || st.flickYNew === 1 || st.flickNew === 1, ok = st.pressed.has(0), back = st.pressed.has(1);
    if (S.mode === 'dialog' && DLG) {
      const n = DLG.choices ? DLG.choices.length : 0;
      if (n && up) { DLG.sel = (DLG.sel + n - 1) % n; renderDialog(); } else if (n && dn) { DLG.sel = (DLG.sel + 1) % n; renderDialog(); }
      if (ok) { advanceDialog(); return; }
    } else if (S.mode === 'shop' && SHOP) {
      const n = SHOP.items.length + 2;
      if (up) { SHOP.sel = (SHOP.sel + n - 1) % n; renderShop(); } else if (dn) { SHOP.sel = (SHOP.sel + 1) % n; renderShop(); }
      if (ok) { shopAct(SHOP.sel); return; } if (back) { closeShop(); return; }
    } else if (S.mode === 'route') { if (routePads(up, dn, ok, st)) return;
    } else if (S.mode === 'sanct' && SANCT) {
      const n = UPGR.length + 1;
      if (up) { SANCT.sel = (SANCT.sel + n - 1) % n; renderSanct(); } else if (dn) { SANCT.sel = (SANCT.sel + 1) % n; renderSanct(); }
      if (ok) { sanctAct(SANCT.sel); return; } if (back) { closeSanct(); return; }
    }
  }
}
Object.assign(GAME_EXPORTS, { keyObjs: () => keyObjs, unlockBoss, blockedAt: (x, z, r) => blocked(x, z, r), inLavaAt: (x, z) => inLava(x, z), projs: () => projs, shopAct, SHOP_ITEMS, shopPrice, WPOOLS: () => WPOOLS, EVENTS, NPCS, freeSpot, placeNPC, removeAlly, allyHurt, dlgNext() { dlgGuard = 0; advanceDialog(); }, META, allies, inter, useInter, openShop, openSanct, closeSanct, DIFFS, CAMPAIGN, dlg: () => DLG, shop: () => SHOP, queueDialog, addAlly, makeElite, gainCrystals, saveMeta });
