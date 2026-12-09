/* ---------- baús, fontes e escolhas ---------- */
function buildChest(kind, rarity = CHEST_RARITIES.common) {
  const g = new THREE.Group(), wood = std({runa:0x422565, especial:0x1d3c68, arma:0x4a3940}[kind] || 0x6a4426),
    gold = std(rarity.trim, {metalness:0.7, roughness:0.3}), col = REWARDS[kind].col;
  part(g, G('chB', () => new THREE.BoxGeometry(1.3, 0.7, 0.85)), wood, 0, 0.35, 0);
  part(g, G('chBand', () => new THREE.BoxGeometry(1.34, 0.1, 0.89)), gold, 0, 0.18, 0);
  for (const s of [-1, 1]) part(g, G('chBandV', () => new THREE.BoxGeometry(0.1, 0.72, 0.89)), gold, s * 0.45, 0.36, 0);
  const lid = new THREE.Group(); lid.position.set(0, 0.7, -0.425); g.add(lid);
  const lm = part(lid, G('chLid', () => { const ge = new THREE.CylinderGeometry(0.425, 0.425, 1.3, 14, 1, false, 0, Math.PI); ge.rotateZ(Math.PI / 2); return ge; }), wood, 0, 0, 0.425);
  lm.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const b = part(lid, G('chLidB', () => { const ge = new THREE.CylinderGeometry(0.44, 0.44, 0.1, 14, 1, false, 0, Math.PI); ge.rotateZ(Math.PI / 2); return ge; }), gold, s * 0.45, 0, 0.425); b.rotation.x = -Math.PI / 2; }
  const clasp = kind === 'arma' ? 'chSword' : kind === 'especial' ? 'chSpecial' : 'chGem';
  const shape = () => kind === 'arma' ? new THREE.BoxGeometry(0.10,0.32,0.08)
    : kind === 'especial' ? new THREE.TorusGeometry(0.13,0.036,8,20) : new THREE.OctahedronGeometry(0.14);
  part(g,G(clasp,shape),BM(col),0,0.52,0.45);
  g.userData.lid = lid;
  return g;
}
function spawnChest(x, z, kind, source = 'chest') {
  let p = { x, z };
  for (let k = 0; k < 20 && (blocked(p.x, p.z, 1.1) || inLava(p.x, p.z)); k++) p = { x: x + rand(-5, 5), z: z + rand(-4, 4) };
  if (kind === 'poder') kind = 'especial';
  const rarity = rollChestRarity();
  const g = buildChest(kind, rarity); g.position.set(p.x, 0, p.z); scene.add(g);
  const sp = new THREE.Sprite(signTex(kind).m); sp.scale.set(1.3, 1.3 * 300 / 256, 1); sp.position.set(p.x, 2.4, p.z); scene.add(sp);
  chests.push({ g, sp, x: p.x, z: p.z, kind, source, rarity, open: false, t: 0, given: false });
  const c = REWARDS[kind].col; ringFx(p.x, p.z, c, 2.6, 0.6); emit(p.x, 0.5, p.z, c, 40, { speed: 4, up: 5, life: 0.8, size: 0.6 });
}
const keyObjs = [];
function spawnKey(r) {
  if (S.hasKey || keyObjs.length) return;
  const center = { x: r.x + r.w / 2, z: r.z + r.h / 2 };
  const safe = p => !blocked(p.x, p.z, 0.55) && !inLava(p.x, p.z);
  const spots = [];
  for (let z = r.z + 1.5; z < r.z + r.h - 1; z++) {
    for (let x = r.x + 1.5; x < r.x + r.w - 1; x++) {
      const spot = { x, z };
      if (safe(spot)) spots.push(spot);
    }
  }
  spots.sort((a, b) => d2(a, center) - d2(b, center));
  const p = spots.find(spot => players.every(pl => pl.dead || d2(pl.pos, spot) >= 2.2 ** 2)) || spots[0] || players.find(pl => !pl.dead && safe(pl.pos))?.pos;
  if (!p) { unlockBoss(); return; }
  const g = new THREE.Group(), gold = BM(0xffd04a);
  part(g, G('kyR', () => new THREE.TorusGeometry(0.28, 0.07, 8, 16)), gold, 0, 0.9, 0);
  part(g, G('kyS', () => new THREE.BoxGeometry(0.1, 0.8, 0.1)), gold, 0, 0.35, 0);
  part(g, G('kyT', () => new THREE.BoxGeometry(0.3, 0.1, 0.1)), gold, 0.15, 0.1, 0);
  g.position.set(p.x, 0.4, p.z); scene.add(g);
  const sp = new THREE.Sprite(signTex('chave').m); sp.scale.set(1.2, 1.2 * 300 / 256, 1); sp.position.set(p.x, 2.5, p.z); scene.add(sp);
  keyObjs.push({ g, sp, x: p.x, z: p.z }); ringFx(p.x, p.z, 0xffd04a, 2.4, 0.6); emit(p.x, 0.5, p.z, 0xffd04a, 30, { speed: 3, up: 4, life: 0.8, size: 0.6 });
}
function clearKeys() { for (const k of keyObjs) { scene.remove(k.g); scene.remove(k.sp); } keyObjs.length = 0; }
function unlockBoss() {
  S.hasKey = true;
  for (const r of MAP.rooms) if (r.locked) { r.locked = false; openGates(r); for (const s of r.signs) s.visible = false; }
  banner('Chave do chefão!', 'A porta do chefão se abriu');
  for (const pl of players) emit(pl.pos.x, 1, pl.pos.z, 0xffd04a, 20, { speed: 3, up: 3, life: 0.6, size: 0.5 });
}
function updKeys(dt) {
  for (let i = keyObjs.length - 1; i >= 0; i--) {
    const k = keyObjs[i]; k.g.rotation.y += dt * 2.5; k.g.position.y = 0.4 + Math.sin(S.clock * 3) * 0.12; k.sp.position.y = 2.5 + Math.sin(S.clock * 2.5) * 0.1;
    if (Math.random() < dt * 6) emit(k.x, 0.8, k.z, 0xffd04a, 1, { speed: 0.3, up: 1.2, life: 0.7, size: 0.4, grav: 0 });
    if (players.some(p => !p.dead && d2(p.pos, k) < 1.8 ** 2)) { scene.remove(k.g); scene.remove(k.sp); keyObjs.splice(i, 1); unlockBoss(); }
  }
  /* aviso na porta trancada */
  for (const r of MAP.rooms) if (r.locked && S.clock - (S.keyMsgT || -99) > 12 && players.some(p => !p.dead && p.pos.x > r.x - 5 && p.pos.x < r.x + r.w + 5 && p.pos.z > r.z - 5 && p.pos.z < r.z + r.h + 5)) { S.keyMsgT = S.clock; lore('Trancada: procure a chave do chefão em outra sala deste mapa.', 4.5); }
}
function updChests(dt) {
  for (const c of chests) {
    const col = REWARDS[c.kind].col;
    if (!c.open) {
      c.sp.position.y = 2.4 + Math.sin(S.clock * 2.5) * 0.12;
      if (Math.random() < dt * 6) emit(c.x + rand(-0.6, 0.6), 0.4, c.z + rand(-0.4, 0.4), col, 1, { speed: 0.2, up: 1.2, life: 0.8, size: 0.4, grav: 0 });
      if (players.some(p => !p.dead && d2(p.pos, c) < 1.9 ** 2)) { c.open = true; c.t = 0; scene.remove(c.sp); floatText(c.x, 2.6, c.z, REWARDS[c.kind].n, REWARDS[c.kind].css, 'big'); emit(c.x, 0.8, c.z, col, 50, { speed: 4, up: 6, life: 0.9, size: 0.6 }); flashAt(c.x, c.z, col, 60); }
      else continue;
    }
    c.t += dt; c.g.userData.lid.rotation.x = -Math.min(1, c.t / 0.4) * 1.9;
    if (c.t > 0.55 && !c.given && S.mode === 'play') { c.given = true; startChoice(c.kind, undefined, c.source, c.rarity); }
  }
}
function updFountains() {
  for (const f of MAP.fountains) {
    if (f.used || !players.some(p => !p.dead && d2(p.pos, f) < 2.7 ** 2)) continue;
    if (!players.some(p => p.dead || p.hp < p.maxHp - 1)) { hint('fountain', 'Dica: a fonte cura o grupo uma única vez. Voltem aqui quando precisarem.'); continue; }
    f.used = !(f.extra-- > 0);
    const fr = diffMul('fonte') ?? 1; for (const p of players) { if (p.dead) revive(p, fr * 0.6); p.hp = Math.max(p.hp, Math.min(p.maxHp, p.hp + Math.round(p.maxHp * fr))); floatText(p.pos.x, 2.6, p.pos.z, fr >= 1 ? 'Curado!' : 'Meia cura', '#5aff8a', 'big'); emit(p.pos.x, 1, p.pos.z, f.c, 24, { speed: 2, up: 3, life: 0.7, size: 0.5 }); }
    f.water.material.opacity = 0.2; ringFx(f.x, f.z, f.c, 4.5, 0.7); onFountain(f);
    lore((diffMul('fonte') ?? 1) >= 1 ? 'A fonte cura o grupo e se apaga.' : 'A fonte está fraca: cura metade da vida e se apaga.');
  }
}
/* escolhas de recompensa: ver p.js (CHO, startChoice, renderChoice, choose...) */

