/* ---------- câmera e laço ---------- */
const camTarget = new THREE.Vector3();
function sunFollow() { sun.position.set(camTarget.x + 8, 22, camTarget.z + 10); sun.target.position.set(camTarget.x, 0, camTarget.z); }
function updCamera(dt) {
  if (S.mode === 'menu' || !players.length) {
    const r = MAP.start, cx = r.x + r.w / 2, cz = r.z + r.h / 2, a = S.clock * 0.07;
    camera.position.set(cx + Math.sin(a) * 18, 17, cz + Math.cos(a) * 16); camera.lookAt(cx, 0, cz - 2); camTarget.set(cx, 0, cz); sunFollow(); return;
  }
  const al = players.filter(p => !p.dead), c = centroid(al.length ? al : players);
  let spread = 0; for (const p of players) spread = Math.max(spread, Math.hypot(p.pos.x - c.x, p.pos.z - c.z));
  const zk = clamp(1 + (spread - 5) / 14, 1, 1.6) + cameraDistanceOffset;
  S.zoom = (S.zoom || 1) + (zk - (S.zoom || 1)) * (1 - Math.exp(-3 * dt));
  camTarget.x += (c.x - camTarget.x) * (1 - Math.exp(-7 * dt));
  camTarget.z += (c.z - camTarget.z) * (1 - Math.exp(-7 * dt));
  const s = S.shake;
  camera.position.set(camTarget.x + (Math.random() - 0.5) * s, CAM_OFF.y * S.zoom + (Math.random() - 0.5) * s, camTarget.z + CAM_OFF.z * S.zoom + (Math.random() - 0.5) * s);
  camera.lookAt(camTarget.x, 0, camTarget.z);
  S.shake *= Math.exp(-7 * dt);
  sunFollow();
}
let spotT = 0;
function ambient(dt) {
  spotT -= dt;
  if (spotT <= 0 && MAP) {
    spotT = 0.25;
    const near = MAP.spots.map(s => [s, (s.x - camTarget.x) ** 2 + (s.z - camTarget.z) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, NT).map(a => a[0]);
    for (const t of torches) if (t.spot && !near.includes(t.spot)) t.spot = null;
    for (const s of near) if (!torches.some(t => t.spot === s)) { const t = torches.find(t => !t.spot); if (t) { t.spot = s; t.k = 0; t.l.color.set(s.color); t.l.position.set(s.x + (s.lx || 0), s.y + 0.3, s.z + (s.lz || 0)); } }
  }
  for (const t of torches) {
    if (!t.spot) { t.l.intensity = 0; continue; }
    t.k = Math.min(1, t.k + dt * 3); const s = t.spot;
    t.l.intensity = s.base * t.k * (s.flame ? 0.82 + 0.12 * Math.sin(S.clock * 9 + t.ph) + 0.08 * Math.sin(S.clock * 23 + t.ph * 2) : 0.9 + 0.1 * Math.sin(S.clock * 2 + t.ph));
  }
  if (MAP) for (const s of MAP.spots) if (s.flame && Math.abs(s.x - camTarget.x) < 26 && Math.abs(s.z - camTarget.z) < 20 && Math.random() < dt * 26)
    emit(s.x + (s.lx || 0) * 0.45, s.y + 0.05, s.z + (s.lz || 0) * 0.45, Math.random() < 0.5 ? 0xff9a3a : 0xffd060, 1, { speed: 0.3, up: 1.8, life: 0.45, size: 0.55, grav: 1.5 });
  for (const l of flashes) l.intensity *= Math.exp(-9 * dt);
  for (const f of ticks) f(dt);
  updGates(dt); updLighting(dt);
}
let last = performance.now(), infoT = 0, miniT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (S.mode === 'menu' && menuPage === 'closed') { pollPads(); menuPads(); return; }
  for (let i = 0; i < DBG.steps; i++) tick(DBG.steps > 1 ? 0.05 : dt);
  if (!DBG.noRender) renderer.render(scene, camera);
}
const DBG = { steps: 1, noRender: false };
function tick(dt) {
  pollPads();
  if (S.mode === 'menu') { menuPads(); infoT -= dt; if (infoT <= 0) { infoT = 0.5; updPadInfo(); } }
  else if (S.mode === 'play') { if (anyPadPressed(9)) setPause(true); }
  else if (S.mode === 'choice') choicePads();
  else if (S.mode === 'dialog' || S.mode === 'shop' || S.mode === 'sanct' || S.mode === 'route') flowPads();
  else if (S.mode === 'pause') { if (anyPadPressed(9) || anyPadPressed(0)) setPause(false); else if (anyPadPressed(8)) toMenu(); }
  else if (S.mode === 'end') { if (anyPadPressed(0) || anyPadPressed(9)) startGame(); else if (anyPadPressed(1)) toMenu(); }
  if (S.mode !== 'pause') {
    S.clock += dt; ambient(dt);
    if (S.mode === 'play') {
      ray.setFromCamera(ndc, camera); if (ray.ray.intersectPlane(aimPlane, hitV)) mouseAim.copy(hitV);
      S.time += S.endT > 0 || S.loseT > 0 ? 0 : dt;
      updPlayers(dt); updateEmberTrap(dt); updEnemies(dt); updProjs(dt); updGadgets(dt); updTeles(dt); updHazards(dt); updDrops(dt); updRooms(dt); updFlow(dt); updSay(dt);
    }
    updFx(dt); updParticles(dt); updFloats(dt);
  }
  updCamera(dt);
  if (S.mode === 'play' || S.mode === 'pause' || S.mode === 'choice' || S.mode === 'dialog' || S.mode === 'shop' || S.mode === 'route') { updHUD(); miniT -= dt; if (miniT <= 0) { miniT = 0.1; drawMini(); } }
}
window.__game = { S, players, enemies, get MAP() { return MAP; }, startGame, loadBiome, roomAt, chests, lobby, get CHO() { return CHO; }, choose, hurtEnemy, killEnemy, BIOMES, camTarget, joinLobby, DBG, tick, renderer, render: () => renderer.render(scene, camera) };
Object.assign(window.__game, GAME_EXPORTS);
assembleCampaign();
buildBiome(0);
renderMenu();
$('#load').classList.add('hide');
$('#menu').classList.remove('hide');
requestAnimationFrame(frame);
}
