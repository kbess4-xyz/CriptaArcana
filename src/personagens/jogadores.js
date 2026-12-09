/* ---------- heróis em jogo ---------- */
function makePlayer(slot, input, char) {
  const c = ADVENTURER, color = PCOL[slot], mesh = buildAdventurer(); scene.add(mesh);
  const sh = new THREE.Group();
  sh.add(new THREE.Mesh(G('shS', () => new THREE.SphereGeometry(1.2, 24, 16)), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })));
  sh.add(new THREE.Mesh(G('shW', () => new THREE.IcosahedronGeometry(1.22, 1)), new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.55, toneMapped: false })));
  sh.position.y = 1; sh.visible = false; mesh.add(sh);
  const ring = new THREE.Mesh(ringGeo(), fadeMat(color, 0.85)); ring.scale.setScalar(0.8); scene.add(ring);
  const aimRing = new THREE.Mesh(ringGeo(), fadeMat(color, 0.7)); aimRing.scale.setScalar(0.45); scene.add(aimRing);
  const revRing = new THREE.Mesh(ringGeo(), fadeMat(0x5aff8a, 0.9)); revRing.visible = false; scene.add(revRing);
  const light = pLights[slot]; light.color.set(color); light.intensity = 10;
  const pl = { slot, input, char, weapon:createWeapon(), color, css: PCSS[slot], mesh, shield: sh, ring, aimRing, revRing, light, pos: new THREE.Vector3(), aim: new THREE.Vector3(0, 1, -5), padDir: [0, -1], aimDist: 6,
    r: 0.55, hp:c.hp, maxHp:c.hp, speed:c.speed, cd: { basic: 0, q: 0, e: 0, r: 0, dash: 0 }, energy: 100, shielding: false, invuln: 0, dash: null, leap: null, charge: null, storm: 0, stormT: 0,
    combo: 0, kb: new THREE.Vector3(), face: 0, walk: 0, castT: 0, punch: 0, punchSide: 0, dead: false, hurtV: 0, hzT: 0, revT: 0, mx: 0, mz: 0,
    tier: 1, mods: [], unlocked: { q: false, e: false, r: false }, cdMul: { q: 1, e: 1, r: 1 }, dashCd: DASH.cd, shieldCost: 1, slowT: 0, slowK: 0.55, iceT: 0, iv: new THREE.Vector3(), lockT: 0, vamp: 0, vampT: 0 };
  pl.weapons = [pl.weapon];
  setWeapon(pl);
  return pl;
}
function removePlayers() {
  for (const pl of players) { scene.remove(pl.mesh, pl.ring, pl.aimRing, pl.revRing); pl.ring.material.dispose(); pl.aimRing.material.dispose(); pl.revRing.material.dispose(); pl.light.intensity = 0; }
  players.length = 0;
}
function placePlayers() {
  const r = MAP.start, cx = r.x + r.w / 2, z = r.z + r.h * 0.62;
  players.forEach((pl, i) => { pl.pos.set(cx + (i - (players.length - 1) / 2) * 2, 0, z); pl.kb.set(0, 0, 0); pl.padDir = [0, -1]; });
}
function updPlayer(dt, I) {
  for (const k in P.cd) if (P.cd[k] > 0) P.cd[k] -= dt;
  if (P.invuln > 0) P.invuln -= dt;
  P.lockT -= dt; P.vampT -= dt; if (P.vampT <= 0) { P.vampT = 1; P.vamp = 0; }
  if (P.slowT <= 0) P.slowK = 0.55;
  if (P.slowT > 0) { P.slowT -= dt; if (Math.random() < dt * 10) emit(P.pos.x + rand(-0.4, 0.4), 0.5, P.pos.z + rand(-0.4, 0.4), 0xeaf6ff, 1, { speed: 0.2, up: 0.5, life: 0.5, size: 0.4, grav: 0 }); }
  P.hurtV = Math.max(0, P.hurtV - dt * 2.5);
  P.mx = I.mx; P.mz = I.mz;
  const ml = Math.hypot(I.mx, I.mz);
  if (P.dead) {
    P.mesh.rotation.z = Math.min(Math.PI / 2, P.mesh.rotation.z + dt * 4); P.shield.visible = false; P.aimRing.visible = false;
    P.mesh.position.set(P.pos.x, 0.2, P.pos.z); P.ring.position.set(P.pos.x, 0.04, P.pos.z); P.light.position.set(P.pos.x, 2.4, P.pos.z); return;
  }
  P.mesh.rotation.z = 0;
  if (I.q) tryCast('q');
  if (I.e) tryCast('e');
  if (I.r) tryCast('r');
  if (I.dash) tryDash();
  const want = I.shield && !P.leap && !P.dash && !P.charge;
  if (weaponProfile(P) === 'kael' && want && !P.guardHeld && P.energy >= 15) P.parryUntil = S.clock + (hasMod(P,'vigilia') ? 0.6 : 0.3);
  P.guardHeld = want;
  if (want && (P.shielding ? P.energy > 0 : P.energy >= 15)) { P.shielding = true; P.energy = Math.max(0, P.energy - 26 * P.shieldCost * dt); }
  else { P.shielding = false; P.energy = Math.min(100, P.energy + 20 * dt); }
  const groundStep = !P.leap && !P.dash && !P.charge && !P.dead && ml > 0;
  if (P.leap) {
    const L = P.leap; L.t += dt; const k = Math.min(1, L.t / L.dur);
    P.pos.x = L.sx + (L.tx - L.sx) * k; P.pos.z = L.sz + (L.tz - L.sz) * k;
    P.mesh.position.set(P.pos.x, Math.sin(k * Math.PI) * 3.2, P.pos.z);
    emit(P.pos.x, P.mesh.position.y + 1, P.pos.z, 0x5ff2e0, 2, { speed: 0.5, up: 0, life: 0.3, size: 0.5, grav: 0 });
    if (k >= 1) {
      P.leap = null; collide(P.pos, P.r);
      aoe(P.pos.x, P.pos.z, 3.6, 32, { status: 'stun', dur: 1.2, knock: 2.5, color: '#ffd86a' });
      ringFx(P.pos.x, P.pos.z, 0xffd86a, 3.8); emit(P.pos.x, 0.3, P.pos.z, 0xc9a070, 40, { speed: 7, up: 3, life: 0.6, size: 0.8 });
      flashAt(P.pos.x, P.pos.z, 0xffd86a, 50); shake(0.4);
    }
  } else if (P.dash) {
    P.dash.t -= dt; const st = 34 * dt / 3;
    for (let k = 0; k < 3; k++) { P.pos.x += P.dash.dx * st; P.pos.z += P.dash.dz * st; collide(P.pos, P.r); }
    emit(P.pos.x, 1, P.pos.z, P.color, 3, { speed: 0.5, up: 0.5, life: 0.35, size: 0.6, grav: 0 });
    if (P.dash.t <= 0) P.dash = null;
  } else if (P.charge) {
    const C = P.charge; C.t -= dt; const nx = P.pos.x + C.dx * 26 * dt, nz = P.pos.z + C.dz * 26 * dt;
    const stop = blocked(nx, nz, P.r); if (!stop) { P.pos.x = nx; P.pos.z = nz; }
    emit(P.pos.x, 0.3, P.pos.z, 0xc9b090, 3, { speed: 1.5, up: 1.5, life: 0.4, size: 0.7 });
    for (const e of enemies) if (!e.dead && e.spawnT <= 0 && !C.hit.has(e) && d2(e.pos, P.pos) < (e.r + P.r + 0.6) ** 2) { C.hit.add(e); hurtEnemy(e, 20, { status: 'stun', dur: 1.0, knock: 2.2, color: '#cfd8e3' }); shake(0.12); }
    if (C.t <= 0 || stop) { P.charge = null; ringFx(P.pos.x, P.pos.z, 0xcfd8e3, 2); }
  } else {
    const sp = P.speed * (P.shielding ? 0.45 : 1) * (P.slowT > 0 ? P.slowK : 1) * (P.speedMul || 1) * (P.runeHasteUntil>S.clock ? 1.18 : 1);
    if (P.iceT > 0) { P.iceT -= dt; const a = 1 - Math.exp(-2.4 * dt); P.iv.x += (I.mx * sp * 1.15 - P.iv.x) * a; P.iv.z += (I.mz * sp * 1.15 - P.iv.z) * a; }
    else P.iv.set(I.mx * sp, 0, I.mz * sp);
    P.pos.x += P.iv.x * dt; P.pos.z += P.iv.z * dt;
    if (ml) P.walk += dt * sp;
  }
  P.kb.multiplyScalar(Math.exp(-9 * dt)); P.pos.x += P.kb.x * dt; P.pos.z += P.kb.z * dt;
  collide(P.pos, P.r);
  if (P.storm > 0) {
    P.storm -= dt; P.stormT -= dt;
    const a = S.clock * 7; emit(P.pos.x + Math.sin(a) * 1.3, 1.2, P.pos.z + Math.cos(a) * 1.3, 0x8fd0ff, 1, { speed: 0.2, up: 0.5, life: 0.4, size: 0.5, grav: 0 });
    if (P.stormT <= 0) {
      P.stormT = 0.35;
      const list = enemies.filter(e => !e.dead && e.spawnT <= 0 && d2(e.pos, P.pos) < 81);
      if (list.length) { const e = list[Math.floor(Math.random() * list.length)]; bolt(new THREE.Vector3(e.pos.x + rand(-1, 1), 12, e.pos.z + rand(-1, 1)), new THREE.Vector3(e.pos.x, 1, e.pos.z), 0xbfe6ff); hurtEnemy(e, 16, { status: 'shock', dur: 3, color: '#ffe96a' }); }
    }
  }
  const [ax, az] = aimDir(); P.face = Math.atan2(ax, az);
  if (!P.leap) P.mesh.position.set(P.pos.x, 0, P.pos.z);
  P.mesh.rotation.y = P.face + (P.spinT > 0 ? P.spinA || 0 : 0);
  walkModel(P.mesh,dt,groundStep || (!P.leap && !P.dash && !P.charge && !ml && P.kb.lengthSq()<.1 && P.iceT<=0));
  P.mesh.visible = !(P.invuln > 0 && !P.leap && !P.dash && !P.charge && P.invuln < 0.35 && Math.floor(S.clock * 20) % 2);
  P.castT = Math.max(0, P.castT - dt);
  const ud = P.mesh.userData;
  if (ud.orb) ud.orb.scale.setScalar(1 + P.castT * 5 + Math.sin(S.clock * 6) * 0.1);
  if (ud.spin) for (const s of ud.spin) { s.rotation.x += dt * 2.2; s.rotation.y += dt * 3; }
  if (ud.sats) ud.sats.forEach((s, i) => { const a = S.clock * 3 + i * Math.PI; s.position.set(ud.satC[0] + Math.sin(a) * 0.32, ud.satC[1] + Math.cos(a * 0.7) * 0.08, ud.satC[2] + Math.cos(a) * 0.32); });
  if (ud.cape) ud.cape.rotation.x = 0.12 + (ml ? 0.35 + Math.sin(P.walk * 4.4) * 0.08 : Math.sin(S.clock * 1.6 + P.slot) * 0.04);
  P.punch = Math.max(0, P.punch - dt);
  if (ud.fists) ud.fists.forEach((f, i) => { f.position.z = 0.32 + (i === P.punchSide ? P.punch * 4 : 0); });
  if (ud.sword) { const k = P.punch > 0 ? 1 - Math.min(1, P.punch / 0.14) : 1, sd = P.punchSide ? 1 : -1; ud.sword.rotation.x = 1.0 + (P.punch > 0 ? (k - 0.4) * 2.4 : Math.sin(P.walk * 0.5) * 0.04); ud.sword.rotation.z = P.punch > 0 ? sd * (0.9 - k * 1.5) : 0.12; }
  if (ud.hammer) ud.hammer.rotation.x = P.punch > 0 ? -1.6 + (0.22 - P.punch) * 10 : 0;
  P.shield.visible = P.shielding;
  if (P.shielding) { P.shield.rotation.y += dt * 1.5; P.shield.scale.setScalar(1 + Math.sin(S.clock * 12) * 0.03); }
  P.light.position.set(P.pos.x, 2.4, P.pos.z);
  P.ring.position.set(P.pos.x, 0.04, P.pos.z);
  P.aimRing.visible = true; P.aimRing.position.set(P.aim.x, 0.05, P.aim.z);
  if (I.fire && !P.shielding) tryCast('basic');
}
function centroid(list) { if (!list.length) return { x: 0, z: 0 }; let x = 0, z = 0; for (const p of list) { x += p.pos.x; z += p.pos.z; } return { x: x / list.length, z: z / list.length }; }
function revive(pl, frac) {
  pl.dead = false; pl.hp = Math.max(1, Math.round(pl.maxHp * frac)); pl.invuln = 1.5; pl.revT = 0; pl.revRing.visible = false; pl.mesh.rotation.z = 0;
  floatText(pl.pos.x, 2.6, pl.pos.z, 'De pé!', '#5aff8a', 'big'); emit(pl.pos.x, 1, pl.pos.z, 0x5aff8a, 30, { speed: 3, up: 3, life: 0.6, size: 0.5 });
}
function updPlayers(dt) {
  for (const pl of players) { P = pl; updPlayer(dt, readInput(pl)); }
  kbQueue.length = 0;
  for (let i = 0; i < players.length; i++) for (let j = i + 1; j < players.length; j++) {
    const a = players[i], b = players[j]; if (a.leap || b.leap) continue;
    const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), m = a.r + b.r;
    if (d < m && d > 1e-3) { const p = (m - d) / 2; a.pos.x -= dx / d * p; a.pos.z -= dz / d * p; b.pos.x += dx / d * p; b.pos.z += dz / d * p; }
  }
  const alive = players.filter(p => !p.dead);
  if (alive.length > 1) {
    const c = centroid(alive);
    for (const pl of alive) { const dx = pl.pos.x - c.x, dz = pl.pos.z - c.z, d = Math.hypot(dx, dz); if (d > 13) { pl.pos.x = c.x + dx / d * 13; pl.pos.z = c.z + dz / d * 13; collide(pl.pos, pl.r); } }
  }
  for (const pl of players) {
    if (!pl.dead) { pl.revRing.visible = false; continue; }
    const helper = players.some(o => !o.dead && d2(o.pos, pl.pos) < 1.9 ** 2);
    pl.revT = helper ? pl.revT + dt : Math.max(0, pl.revT - dt * 0.5);
    pl.revRing.visible = pl.revT > 0; pl.revRing.position.set(pl.pos.x, 0.06, pl.pos.z); pl.revRing.scale.setScalar(0.4 + 1.4 * Math.min(1, pl.revT / 2.5));
    if (helper && Math.random() < dt * 14) emit(pl.pos.x + rand(-0.8, 0.8), 0.3, pl.pos.z + rand(-0.8, 0.8), 0x5aff8a, 1, { speed: 0.2, up: 1.5, life: 0.6, size: 0.4, grav: 0 });
    if (pl.revT >= 2.5) revive(pl, 0.4);
  }
}
function updGadgets(dt) {
  for (let i = turrets.length - 1; i >= 0; i--) {
    const t = turrets[i]; t.life -= dt; t.cd -= dt;
    t.head.scale.setScalar(1 + Math.sin(S.clock * 10) * 0.1);
    if (t.life <= 0) { removeTurret(t); continue; }
    if (t.cd <= 0) {
      const best = nearestEnemy(t.x, t.z, 11);
      if (best) {
        const dx = best.pos.x - t.x, dz = best.pos.z - t.z, l = Math.hypot(dx, dz) || 1;
        shoot({ x: t.x + dx / l * 0.5, z: t.z + dz / l * 0.5, dx: dx / l, dz: dz / l, speed: 26, dmg: 8, color: 0xffe96a, size: 0.16, status: 'shock', dur: 2.5, life: 0.6 });
        t.cd = 0.5;
      } else t.cd = 0.2;
    }
  }
  for (let i = vortexes.length - 1; i >= 0; i--) {
    const v = vortexes[i]; v.life -= dt; v.tick -= dt;
    v.t1.rotation.z += dt * 5; v.t2.rotation.z -= dt * 8;
    const a = S.clock * 9; emit(v.x + Math.sin(a) * 2.5, 0.6, v.z + Math.cos(a) * 2.5, 0xc37bff, 2, { speed: 0.4, up: 1, life: 0.5, size: 0.6, grav: 0 });
    for (const e of enemies) {
      if (e.dead || e.spawnT > 0) continue;
      const dx = v.x - e.pos.x, dz = v.z - e.pos.z, d = Math.hypot(dx, dz);
      if (d < 6.5 && d > 0.3) { const f = (isBoss(e) ? 0.8 : e.T.ai === 'brute' ? 3 : 7) * dt; e.pos.x += dx / d * f; e.pos.z += dz / d * f; }
    }
    if (v.tick <= 0) { v.tick = 0.5; for (const e of enemies) if (!e.dead && e.spawnT <= 0 && d2(e.pos, v) < 6.5 ** 2) hurtEnemy(e, 7, { status: 'arcane', dur: 2, color: '#d29bff' }); }
    if (v.life <= 0) {
      aoe(v.x, v.z, 4.2, 40, { status: 'arcane', dur: 2, knock: 1.5, color: '#d29bff' });
      boom(v.x, v.z, 0xb060ff, 60, 1.3); ringFx(v.x, v.z, 0xc37bff, 4.4); shake(0.4);
      scene.remove(v.g); vortexes.splice(i, 1);
    }
  }
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i]; z.life -= dt; z.tick -= dt;
    for (let k = 0; k < 3; k++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * z.r; emit(z.x + Math.sin(a) * r, 7, z.z + Math.cos(a) * r, 0xffa040, 1, { speed: 0, up: 16, down: true, life: 0.42, size: 0.45, grav: -10 }); }
    if (z.tick <= 0) { z.tick = 0.2; aoe(z.x, z.z, z.r, 7, { status: 'burn', dur: 3, color: '#ffb04a' }); emit(z.x, 0.2, z.z, 0xff7a2a, 6, { speed: 3, up: 1.5, life: 0.3, size: 0.5, spread: z.r }); }
    if (z.life <= 0) zones.splice(i, 1);
  }
  for (let i = traps.length - 1; i >= 0; i--) {
    const t = traps[i]; t.life -= dt; t.arm -= dt;
    t.disc.material.opacity = 0.25 + 0.15 * Math.sin(S.clock * 6);
    if (t.life <= 0) { removeTrap(t); continue; }
    if (t.arm > 0) continue;
    if (enemies.some(e => !e.dead && e.spawnT <= 0 && d2(e.pos, t) < (1.3 + e.r) ** 2)) {
      for (const e of enemies) if (!e.dead && e.spawnT <= 0 && d2(e.pos, t) < (3 + e.r) ** 2) { hurtEnemy(e, 22, { status: 'chill', dur: 4, color: '#8fd8ff' }); if (!e.dead) applyStatus(e, 'stun', 1.1); }
      boom(t.x, t.z, 0x8fd8ff, 40); ringFx(t.x, t.z, 0xbff0ff, 3.2); shake(0.2);
      removeTrap(t);
    }
  }
  for (let i = hammers.length - 1; i >= 0; i--) {
    const h = hammers[i], sp = 19;
    if (h.out) { h.x += h.dx * sp * dt; h.z += h.dz * sp * dt; h.dist += sp * dt; if (h.dist >= 10 || blocked(h.x, h.z, 0.2)) h.out = false; }
    else {
      const dx = h.owner.pos.x - h.x, dz = h.owner.pos.z - h.z, l = Math.hypot(dx, dz);
      if (l < 0.9 || h.owner.dead) { scene.remove(h.m); hammers.splice(i, 1); if (h.owner.mesh && h.owner.mesh.userData.hammer) h.owner.mesh.userData.hammer.visible = true; continue; }
      h.x += dx / l * sp * 1.15 * dt; h.z += dz / l * sp * 1.15 * dt;
    }
    h.m.position.set(h.x, 1.1, h.z); h.m.rotation.y += dt * 18; h.m.rotation.z = 1.2;
    emit(h.x, 1.1, h.z, Math.random() < 0.5 ? 0xffe96a : 0x5ff2ff, 2, { speed: 0.8, up: 0.5, life: 0.3, size: 0.5, grav: 0 });
    const set = h.out ? h.hitO : h.hitB;
    for (const e of enemies) if (!e.dead && e.spawnT <= 0 && !set.has(e) && d2(e.pos, h) < (e.r + 0.7) ** 2) { set.add(e); hurtEnemy(e, h.dmg ?? 18, { status: h.status ?? 'shock', dur: h.sdur ?? 3, knock: 0.5, color: '#ffe96a', from: h }); }
  }
  updPw(dt);
}
function dropOrb(x, z) {
  const m = new THREE.Mesh(G('orbG', () => new THREE.OctahedronGeometry(0.28)), BM(0x5aff8a)); m.position.set(x, 0.6, z); scene.add(m);
  drops.push({ m, x, z, life: 14 });
}
function updDrops(dt) {
  for (let i = drops.length - 1; i >= 0; i--) {
    const o = drops[i]; o.life -= dt; o.m.rotation.y += dt * 3; o.m.position.y = 0.6 + Math.sin(S.clock * 4 + i) * 0.12;
    o.m.visible = o.life > 3 || Math.floor(o.life * 8) % 2 === 0;
    if (Math.random() < 0.3) emit(o.x, 0.6, o.z, 0x5aff8a, 1, { speed: 0.3, up: 1, life: 0.5, size: 0.35, grav: 0 });
    const pl = players.find(p => !p.dead && d2(p.pos, o) < 1.4 ** 2);
    if (pl) {
      const h = Math.min(Math.round(8 + pl.maxHp * 0.06), pl.maxHp - pl.hp); pl.hp += h; floatText(pl.pos.x, 2.5, pl.pos.z, '+' + Math.round(h), '#5aff8a');
      emit(pl.pos.x, 1, pl.pos.z, 0x5aff8a, 20, { speed: 2, up: 3, life: 0.6, size: 0.5 }); o.life = 0;
    }
    if (o.life <= 0) { scene.remove(o.m); drops.splice(i, 1); }
  }
}

