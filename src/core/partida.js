/* ---------- fluxo ---------- */
function clearWorld() {
  clearEmberTrap();
  for (const e of enemies) { clearTechnique(e); scene.remove(e.mesh); e.bar.remove(); if (e.line) scene.remove(e.line); }
  enemies.length = 0;
  for (const p of projs) scene.remove(p.m); projs.length = 0;
  for (const t of turrets) scene.remove(t.g); turrets.length = 0;
  for (const v of vortexes) scene.remove(v.g); vortexes.length = 0;
  for (const t of teles) scene.remove(t.g); teles.length = 0;
  for (const o of drops) scene.remove(o.m); drops.length = 0;
  for (const f of fxs) scene.remove(f.o); fxs.length = 0;
  for (const f of floats) f.d.remove(); floats.length = 0;
  for (const t of traps) scene.remove(t.g); traps.length = 0;
  for (const h of hammers) scene.remove(h.m); hammers.length = 0;
  for (const c of chests) { scene.remove(c.g); scene.remove(c.sp); } chests.length = 0; clearKeys();
  zones.length = 0;
  for (let i = hazards.length - 1; i >= 0; i--) if (!hazards[i].static) { scene.remove(hazards[i].mesh); hazards.splice(i, 1); }
  removePortal(); CHO = null; $('#choice').classList.add('hide'); clearFlow();
  parts.length = 0; sayQ.length = 0; sayT = 0; $('#sub').classList.remove('on');
}
function resetHeroState(pl, full) {
  if (pl.dead) revive(pl, 1);
  if (full) pl.hp = pl.maxHp;
  pl.energy = 100; for (const k in pl.cd) pl.cd[k] = 0;
  Object.assign(pl, { storm: 0, charge: null, dash: null, leap: null, invuln: 1, slowT: 0 });
  if (pl.mesh.userData.hammer) pl.mesh.userData.hammer.visible = true;
}
function snapCam() { const c = centroid(players); camTarget.set(c.x, 0, c.z); }
function loadBiome(b) {
  clearWorld(); S.biome = b; S.step = (S.step || 0) + 1; buildBiome(b);
  placePlayers();
  const carry = S.tripCarry; S.tripCarry = null;
  players.forEach((pl, i) => { resetHeroState(pl, true); if (carry) pl.hp = Math.max(1, Math.min(pl.maxHp, Math.round(pl.maxHp * ((carry[i] ?? 1) + (diffMul('trip') ?? 0.3))))); });
  Object.assign(S, { state: 'explore', cur: null, wave: 0, boss: null, transDone: false, queue: [] });
  $('#bossbox').classList.add('hide');
  snapCam();
  requestAnimationFrame(() => $('#fade').classList.remove('on'));
  banner(BIOMES[b].name, BIOMES[b].sub);
  heroLines(b); onBiomeStart(b);
}
function startGame() {
  if (modeRequirement(S.diff)) S.diff = 'normal';
  if (!CAMPAIGN.some(c => c.first === S.startBiome && chapOpen(c))) S.startBiome = CAMPAIGN.find(c => c.ch === 1).first;
  if (!lobby.length) lobby.push({ input:'kb', char:'kael' });
  for (const slot of lobby) if (!heroOpen(slot.char)) slot.char = 'kael';
  clearWorld(); removePlayers();
  S.runSeed = S.restoreSnap?.b === S.startBiome ? S.restoreSnap.seed : crypto.getRandomValues(new Uint32Array(1))[0];
  S.biome = S.startBiome; buildBiome(S.biome);
  lobby.forEach((L, i) => players.push(makePlayer(i, L.input, L.char)));
  if (lvlOf() > 0) for (const pl of players) startGear(pl, lvlOf());
  onRunStart();
  placePlayers();
  Object.assign(S, { mode: 'play', time: 0, wave: 0, kills: 0, reacts: 0, rooms: 0, state: 'explore', queue: [], hints: {}, boss: null, endT: -1, loseT: -1, zoom: 1, cur: null });
  snapCam(); buildHUD();
  for (const id of ['#menu', '#end', '#pause', '#bossbox', '#choice']) $(id).classList.add('hide');
  $('#hud').classList.remove('hide'); $('#fade').classList.remove('on');
  banner(BIOMES[S.biome].name, BIOMES[S.biome].sub);
  heroLines(S.biome);
  if (players.some(p => typeof p.input === 'number')) hint('pad', 'Controle: analógico esquerdo anda, direito mira e ataca. X, Y e B são os poderes, A esquiva, LT escudo.');
  else hint('controls', 'Use W A S D para andar, o mouse para mirar e clique para atacar.');
  onBiomeStart(S.biome, true);
  if (BIOMES[S.biome].key === 'prison') hint('explore', 'Dica: explorem à vontade. Nenhuma porta diz o que há do outro lado: algumas salas guardam baús, outras só monstros. Os poderes Q, E e R vêm dos Grimórios.');
}
function fmtTime(t) { const m = Math.floor(t / 60), s = Math.floor(t % 60); return `${m}:${String(s).padStart(2, '0')}`; }
function endGame(win) {
  S.mode = 'end'; mouseL = mouseR = false;
  const names = players.map(p => CHARS[p.char].name), pl2 = names.length > 1;
  const who = names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' e ' + names[names.length - 1];
  const al = players.filter(p => !p.dead), c = centroid(al.length ? al : players), r = roomAt(c.x, c.z);
  $('#endT').textContent = win ? 'Vitória!' : (pl2 ? 'Vocês caíram...' : 'Você caiu...');
  $('#endP').textContent = win ? `${who} ${pl2 ? 'libertaram' : 'libertou'} a Floresta Antiga. A jornada das profundezas da cripta até a luz do dia está completa.`
    : `A jornada terminou em ${BIOMES[S.biome].name}${r ? ', na sala ' + r.n : ''}. A morte é permanente: a próxima jornada recomeça ${S.startBiome === 0 ? 'na cripta' : 'no ponto de treino escolhido'}.`;
  const st = [['Tempo', fmtTime(S.time)], ['Abates', S.kills], ['Reações', S.reacts], ['Salas limpas', S.rooms], ['Região', `${Math.max(1, playSeq().indexOf(S.biome) + 1)} de ${playSeq(S.route || 'A').length}`]];
  $('#endS').innerHTML = st.map(([k, v]) => `<div><b>${v}</b>${k}</div>`).join('');
  $('#again').textContent = S.startBiome === 0 ? 'Recomeçar da cripta' : 'Recomeçar o treino';
  $('#end').classList.remove('hide'); $('#hud').classList.add('hide'); $('#hurt').style.opacity = '0'; flowEnd(win);
  for (const pl of players) pl.aimRing.visible = false;
}
function toMenu() {
  showMenuPage('home');
  clearWorld(); removePlayers();
  S.mode = 'menu'; S.boss = null;
  if (!MAP || MAP.b !== S.startBiome) buildBiome(S.startBiome);
  for (const id of ['#end', '#pause', '#hud', '#choice']) $(id).classList.add('hide');
  $('#menu').classList.remove('hide'); $('#hurt').style.opacity = '0'; $('#fade').classList.remove('on');
  renderMenu();
}
function setPause(on) {
  if (on && S.mode === 'play') { S.mode = 'pause'; $('#pause').classList.remove('hide'); mouseL = mouseR = false; for (const k in keys) keys[k] = false; }
  else if (!on && S.mode === 'pause') { S.mode = 'play'; $('#pause').classList.add('hide'); }
}

