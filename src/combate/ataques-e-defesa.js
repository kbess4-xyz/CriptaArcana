/* ---------- armas e runas ---------- */
const wpn = pl => weaponOf(pl);
const hasMod = (pl, k) => pl.mods.includes(k);
const basicCd = pl => wpn(pl).cd * (hasMod(pl, 'furia') ? 0.9 : 1) * (pl.overT > 0 ? 0.6 : 1) * (S.bless && S.bless.atk ? 1 - S.bless.atk : 1);
function slotCd(pl, k) { if (k === 'basic') return basicCd(pl); if (k === 'dash') return pl.dashCd; return pwCd(pl, k); }
function chainFrom(e, n, dmg) {
  let cur = e; const hit = new Set([e]);
  for (let k = 0; k < n; k++) {
    const nb = nearestEnemy(cur.pos.x, cur.pos.z, 7, hit); if (!nb) break;
    bolt(new THREE.Vector3(cur.pos.x, 1.1, cur.pos.z), new THREE.Vector3(nb.pos.x, 1.1, nb.pos.z));
    hurtEnemy(nb, dmg, { status: 'shock', dur: 2.5, color: '#ffe96a' }); hit.add(nb); cur = nb;
  }
}
function hitWithWeapon(pl, e, dmg, opts = {}) {
  if (e.dead || e.spawnT > 0) return;
  if (e.inv>0) return;
  dmg *= 1+resonance(pl.extraRunes || 0);
  const chilled=e.st.chill>0, opening=e.hp>=e.maxHp, finisher=e.hp<e.maxHp*.35;
  const W = opts.from?.weaponCrit || weaponOf(pl), runeCrit = hasMod(pl,'critico');
  const critical = Math.random() < W.crit + (runeCrit ? 0.10 : 0) || (runeCrit && e.markT > 0 && hasSyn(pl,'pontoFraco'));
  if (critical) { dmg *= runeCrit ? Math.max(2, W.critMult) : W.critMult; opts = { ...opts, color: '#ffd04a', cls: 'big' }; }
  S.inBasic = true; hurtEnemy(e, dmg, opts); S.inBasic = false;
  const defeatedByImpact=e.dead;
  invokeRuneEvent(pl,'third',e.pos);
  if(opening) invokeRuneEvent(pl,'opening',e.pos);
  if(finisher) invokeRuneEvent(pl,'finisher',e.pos);
  if(defeatedByImpact) invokeRuneEvent(pl,'kill',e.pos);
  if(pl.hp<pl.maxHp*.4) invokeRuneEvent(pl,'lastStand',e.pos);
  if(e.elite || isBoss(e)) invokeRuneEvent(pl,'hunt',e.pos);
  if (critical && chilled && hasSyn(pl,'estilhacoRunico') && (pl.fractureAt || 0)<=S.clock) {
    pl.fractureAt=S.clock+2; ringFx(e.pos.x,e.pos.z,0xa8ecff,3,.35);
    for(const other of enemies) if(other!==e && !other.dead && d2(other.pos,e.pos)<9)
      hurtEnemy(other,dmg*.32,{status:'chill',dur:1.2,color:'#a8ecff'});
    synFx(pl,'estilhacoRunico');
  }
  if (hasSyn(pl,'pulsoVital') && !pl.dead && (pl.pulseAt || 0)<=S.clock) {
    pl.pulseHits=(pl.pulseHits || 0)+1;
    if(pl.pulseHits===5){pl.pulseHits=0;pl.pulseAt=S.clock+2;pl.hp=Math.min(pl.maxHp,pl.hp+4);pl.energy=Math.min(100,pl.energy+8);ringFx(pl.pos.x,pl.pos.z,0x85edab,1.1,.35);synFx(pl,'pulsoVital');}
  }
  if (hasSyn(pl,'arcoVoltaico') && (pl.arcAt || 0)<=S.clock) {
    pl.arcHits=(pl.arcHits || 0)+1;
    if(pl.arcHits===3){pl.arcHits=0;pl.arcAt=S.clock+1.5;chainFrom(e,2,Math.max(4,dmg*.32));synFx(pl,'arcoVoltaico');}
  }
  if (hasMod(pl, 'vampiro') && !pl.dead && pl.vamp < 3) { pl.vamp++; pl.hp = Math.min(pl.maxHp, pl.hp + 1); }
  if (e.dead) return;
  if (hasMod(pl, 'fogo')) applyStatus(e, 'burn', 2.5);
  if (hasMod(pl, 'gelo') && !e.dead) applyStatus(e, 'chill', 2);
  if (hasMod(pl, 'arcano') && !e.dead) applyStatus(e, 'arcane', 2);
  if (hasMod(pl, 'raio') && Math.random() < (e.st.chill > 0 && hasSyn(pl, 'supercondutor') ? 0.3 : 0.13)) chainFrom(e, 2, 7);
  if (pl.overT > 0 && !e.dead && Math.random() < 0.45) chainFrom(e, 2, 8);
}
function fireBasic(o, dx, dz) {
  const a0 = Math.atan2(dx, dz), list = (o.fan ? [-0.14, 0, 0.14] : [0]).map(a => [a, 1]);
  if (hasMod(P, 'multi')) list.push([-0.3, 0.3], [0.3, 0.3]);
  const lats = o.twin ? [-0.32, 0.32] : [0];
  for (const [da, mul] of list) for (const lat of lats) {
    const a = a0 + da, ux = Math.sin(a), uz = Math.cos(a);
    shoot({ ...o, x: P.pos.x + ux * 0.8 + uz * lat, z: P.pos.z + uz * 0.8 - ux * lat, dx: ux, dz: uz, dmg: o.dmg * mul, pierce: (o.pierce || 0) + (hasMod(P, 'perfura') ? 1 : 0), bounce: (o.bounce || 0) + (hasMod(P, 'ricochete') ? 1 : 0), basic: true, pl: P, weaponCrit: weaponOf(P) });
  }
}
function meleeWeapon(range, arc, dmgFn, opts) {
  if (hasMod(P, 'alcance')) { range *= 1.25; arc *= 1.15; }
  const [dx, dz] = aimDir(), a0 = Math.atan2(dx, dz), hits = [];
  for (const en of enemies) {
    if (en.dead || en.spawnT > 0) continue;
    const ex = en.pos.x - P.pos.x, ez = en.pos.z - P.pos.z, d = Math.hypot(ex, ez);
    if (d > range + en.r) continue;
    let da = Math.abs(Math.atan2(ex, ez) - a0); if (da > Math.PI) da = TAU - da;
    if (da < arc || d < en.r + 0.4) hits.push(en);
  }
  for (const en of hits) hitWithWeapon(P, en, dmgFn(en), opts);
  if (hasMod(P, 'eco')) shoot({ x: P.pos.x + dx, z: P.pos.z + dz, dx, dz, speed: 16, dmg: Math.round(dmgFn() * 0.3), color: 0x7ff8ea, size: 0.3, life: 0.45, pierce: 4, knock: 0.4 });
  return [dx, dz, a0, hits, range];
}

/* ---------- jogador ---------- */
const DOWN_LINES = { kael: 'Kael: Ainda... não...', nyra: 'Nyra: Sistemas... falhando...', lira: 'Lira: A lua... se apaga...', toran: 'Toran: Meu martelo... ainda pesa...' };
function playerDie() {
  const pl = P;
  pl.hp = 0; pl.dead = true; pl.shielding = false; pl.revT = 0; pl.dash = pl.charge = pl.leap = null; pl.storm = 0;
  say(DOWN_LINES[pl.char], 2);
  if (players.every(p => p.dead)) S.loseT = 1.6;
  else hint('revive', 'Dica: fique perto do colega caído por alguns segundos para colocá-lo de pé.');
}
function hurtPlayer(dmg, src) {
  if (!P || S.mode !== 'play' || P.dead || P.invuln > 0 || P.leap || S.endT > 0) return false;
  dmg = Math.round(dmg * dmgMul());
  if (P.shielding) {
    P.energy = Math.max(0, P.energy - dmg * 0.7 * P.shieldCost);
    invokeRuneEvent(P,'block');
    emit(P.pos.x, 1, P.pos.z, P.color, 14, { speed: 4, up: 2, life: 0.4, size: 0.5, spread: 1.4 });
    if (weaponProfile(P) !== 'kael') return 'blocked';
    dmg = Math.max(1, Math.round(dmg * (hasMod(P,'fortaleza') ? 0.25 : 0.60)));
  }
  if (P.storm > 0 || P.avatarT > 0) dmg = Math.round(dmg * 0.5);
  if (P.barrier > 0) { const a = Math.min(P.barrier, dmg); P.barrier -= a; dmg -= a; emit(P.pos.x, 1, P.pos.z, 0x5ff2e0, 10, { speed: 3, up: 2, life: 0.35, size: 0.5, spread: 1.3 }); if (dmg <= 0) { P.invuln = 0.2; return 'absorbed'; } }
  P.hp -= dmg; P.invuln = 0.35; P.hurtV = 1; shake(0.28);
  if (S.protect && P.hp < 1) P.hp = 1;
  floatText(P.pos.x, 2.4, P.pos.z, '-' + dmg, '#ff6a5a');
  emit(P.pos.x, 1, P.pos.z, 0xff3a2a, 12, { speed: 3, up: 3, life: 0.4, size: 0.4 });
  if (P.hp <= 0) playerDie();
  else if(dmg>0) invokeRuneEvent(P,'wound');
  return true;
}
function aimDir() {
  const dx = P.aim.x - P.pos.x, dz = P.aim.z - P.pos.z, l = Math.hypot(dx, dz);
  return l < 0.01 ? [Math.sin(P.face), Math.cos(P.face)] : [dx / l, dz / l];
}
function clampAim(max) {
  const dx = P.aim.x - P.pos.x, dz = P.aim.z - P.pos.z, l = Math.hypot(dx, dz), k = l > max ? max / l : 1;
  const t = { x: P.pos.x + dx * k, z: P.pos.z + dz * k }; collide(t, 0.6); return t;
}
function aoe(x, z, r, dmg, o = {}) {
  for (const e of enemies) if (!e.dead && e.spawnT <= 0 && d2(e.pos, { x, z }) < (r + e.r) ** 2) hurtEnemy(e, dmg, { ...o, from: { x, z } });
}
function orbPos() {
  const o = P.mesh.userData.orb, v = new THREE.Vector3(); if (o) o.getWorldPosition(v); else v.set(P.pos.x, 1.4, P.pos.z); return v;
}
const CAST = {
  kael: {
    basic() {
      const W = wpn(P), [dx, dz] = aimDir(), t = P.tier - 1;
      fireBasic({ speed: 21, dmg: W.dmg, color: [0xff7a2a, 0xff9a3a, 0xffe08a][t], trail: [0xff9a3a, 0xb060ff, 0xff7a2a][t], size: 0.28 + 0.04 * P.tier, status: 'burn', dur: 3, life: 1.1, splash: W.splash || 0, twin: W.twin }, dx, dz);
      P.castT = 0.15;
    },
    q() {
      const [dx, dz] = aimDir(), a0 = Math.atan2(dx, dz);
      for (let i = -2; i <= 2; i++) { const a = a0 + i * 0.17; shoot({ x: P.pos.x + Math.sin(a) * 0.7, z: P.pos.z + Math.cos(a) * 0.7, dx: Math.sin(a), dz: Math.cos(a), speed: 22, dmg: 10, color: 0xbff0ff, trail: 0x6fc8ff, size: 0.22, status: 'chill', dur: 3.5, life: 0.75, pierce: 1 }); }
      emit(P.pos.x + dx, 1, P.pos.z + dz, 0x9fe3ff, 18, { speed: 3, up: 2, life: 0.4, size: 0.5 }); P.castT = 0.2;
    },
    e() {
      let best = null, bd = 1e9;
      for (const en of enemies) { if (en.dead || en.spawnT > 0 || d2(en.pos, P.pos) > 13 * 13) continue; const d = d2(en.pos, P.aim); if (d < bd) { bd = d; best = en; } }
      if (!best) { floatText(P.pos.x, 2.6, P.pos.z, 'Sem alvo', '#cccccc', 's'); return false; }
      const hit = [best]; let cur = best;
      for (let k = 0; k < 4; k++) { let nb = null, nd = 36; for (const en of enemies) { if (en.dead || en.spawnT > 0 || hit.includes(en)) continue; const d = d2(en.pos, cur.pos); if (d < nd) { nd = d; nb = en; } } if (!nb) break; hit.push(nb); cur = nb; }
      let prev = orbPos();
      for (const en of hit) { const to = new THREE.Vector3(en.pos.x, 1.1, en.pos.z); bolt(prev, to); prev = to; }
      flashAt(P.pos.x, P.pos.z, 0xffe96a, 40);
      for (const en of hit) hurtEnemy(en, 22, { status: 'shock', dur: 3.5, color: '#ffe96a' });
      P.castT = 0.25;
    },
    r() {
      const t = clampAim(14);
      const rock = new THREE.Mesh(G('rock', () => new THREE.DodecahedronGeometry(0.8)), std(0x4a2a1a, { emissive: 0xff5a10, emissiveIntensity: 1.2 }));
      rock.castShadow = true; scene.add(rock);
      telegraph(t.x, t.z, 3.9, 0.9, 0xff6a2a, () => {
        scene.remove(rock); rock.material.dispose();
        aoe(t.x, t.z, 3.9, 55, { status: 'burn', dur: 4, knock: 1.4, color: '#ffb04a' });
        boom(t.x, t.z, 0xff7a2a, 70, 1.4); ringFx(t.x, t.z, 0xff9a3a, 4.2); shake(0.55); flashAt(t.x, t.z, 0xff8a3a, 120);
      }, k => {
        rock.position.set(t.x - 7 * (1 - k), 0.6 + 17 * (1 - k), t.z - 5 * (1 - k)); rock.rotation.x += 0.2;
        emit(rock.position.x, rock.position.y, rock.position.z, 0xff7a2a, 2, { speed: 0.6, up: 0.5, life: 0.4, size: 1, grav: 0 });
      });
      P.castT = 0.3;
    }
  },
  nyra: {
    basic() {
      const W = wpn(P), fire = !!W.flame;
      P.combo = (P.combo + 1) % 3; const third = P.combo === 0, range = third ? 3.2 : 2.7;
      const [dx, dz, a0, hits, rng] = meleeWeapon(range, 0.85, () => third ? W.third : W.dmg, { knock: third ? 2.2 : 0.6, status: third ? 'stun' : (fire ? 'burn' : null), dur: third ? 0.9 : 2, color: fire ? '#ffb070' : '#ffe08a' });
      for (let i = 0; i < (third ? 22 : 12); i++) { const a = a0 + rand(-0.8, 0.8), r = rand(0.8, rng); emit(P.pos.x + Math.sin(a) * r, 1, P.pos.z + Math.cos(a) * r, fire ? (i % 2 ? 0xff8a2a : 0xffd060) : (i % 2 ? 0xffd86a : (P.tier === 2 ? 0xffe14a : 0x5ff2e0)), 1, { speed: 1, up: 1, life: 0.25, size: 0.5, grav: 0 }); }
      if (third) {
        shoot({ x: P.pos.x + dx, z: P.pos.z + dz, dx, dz, speed: 17, dmg: fire ? 18 : 12, color: fire ? 0xff7a2a : 0x7ff8ea, size: 0.42, life: 0.55, pierce: 4, knock: 1, status: fire ? 'burn' : null, dur: 3 });
        if (W.chain && hits.length) chainFrom(hits[0], 3, 12);
        shake(0.12);
      }
      P.kb.x += dx * 4; P.kb.z += dz * 4; P.punch = 0.12; P.punchSide = P.combo % 2;
    },
    q() {
      const t = clampAim(8);
      { const mine = turrets.filter(t => t.owner === P); if (mine.length >= 2) removeTurret(mine[0]); }
      const g = new THREE.Group();
      for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const l = part(g, G('tLeg', () => new THREE.CylinderGeometry(0.05, 0.05, 1, 6)), std(0x9aa8b8, { metalness: 0.7 }), Math.sin(a) * 0.3, 0.45, Math.cos(a) * 0.3); l.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); }
      part(g, G('tBody', () => new THREE.BoxGeometry(0.55, 0.35, 0.55)), std(0x55606a, { metalness: 0.6 }), 0, 1, 0);
      const head = part(g, G('tHeadT', () => new THREE.SphereGeometry(0.22, 12, 10)), BM(0xffe96a), 0, 1.38, 0);
      g.position.set(t.x, 0, t.z); scene.add(g);
      turrets.push({ g, head, owner: P, x: t.x, z: t.z, life: 10, cd: 0.3 });
      emit(t.x, 0.5, t.z, 0x5ff2e0, 24, { speed: 3, up: 3, life: 0.5, size: 0.5 }); ringFx(t.x, t.z, 0x5ff2e0, 1.6);
    },
    e() {
      const t = clampAim(9);
      P.leap = { sx: P.pos.x, sz: P.pos.z, tx: t.x, tz: t.z, t: 0, dur: 0.5 }; P.invuln = Math.max(P.invuln, 0.6);
      emit(P.pos.x, 0.3, P.pos.z, 0xc9a070, 16, { speed: 3, up: 2, life: 0.5, size: 0.7 });
    },
    r() {
      const t = clampAim(12), g = new THREE.Group();
      const t1 = new THREE.Mesh(G('vT', () => new THREE.TorusGeometry(1.4, 0.08, 8, 40)), BM(0xc37bff)); t1.rotation.x = Math.PI / 2;
      const t2 = new THREE.Mesh(G('vT2', () => new THREE.TorusGeometry(0.8, 0.06, 8, 30)), BM(0xe8b0ff)); t2.rotation.x = Math.PI / 2;
      const core = new THREE.Mesh(G('vC', () => new THREE.SphereGeometry(0.45, 16, 12)), BM(0x2a0a40));
      g.add(t1, t2, core); g.position.set(t.x, 1, t.z); scene.add(g);
      vortexes.push({ g, t1, t2, x: t.x, z: t.z, life: 3, tick: 0.2 });
    }
  },
  lira: {
    basic() {
      const W = wpn(P), [dx, dz] = aimDir(), t = P.tier - 1;
      fireBasic({ speed: 28 + P.tier * 2, dmg: W.dmg, color: [0xe0c8ff, 0xc8e0ff, 0xfff0b0][t], trail: [0xb070ff, 0x70a0ff, 0xffd27a][t], size: 0.17, status: hasMod(P, 'arcano') ? 'arcane' : null, dur: 2.5, life: 0.9, pierce: W.pierce, fan: W.spread }, dx, dz);
      P.castT = 0.12;
    },
    q() {
      const t = clampAim(12);
      zones.push({ x: t.x, z: t.z, r: 3, life: 1.3, tick: 0.15 });
      ringFx(t.x, t.z, 0xff7a2a, 3.2, 0.5); P.castT = 0.2;
    },
    e() {
      const t = clampAim(8);
      { const mine = traps.filter(t => t.owner === P); if (mine.length >= 2) removeTrap(mine[0]); }
      const g = new THREE.Group();
      const d = new THREE.Mesh(discGeo(), fadeMat(0x8fd8ff, 0.35)); d.scale.setScalar(1.2); g.add(d);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const s = new THREE.Mesh(G('trapS', () => new THREE.ConeGeometry(0.1, 0.45, 5)), BM(0xbff0ff)); s.position.set(Math.sin(a) * 0.8, 0.2, Math.cos(a) * 0.8); g.add(s); }
      g.position.set(t.x, 0.04, t.z); scene.add(g);
      traps.push({ g, disc: d, owner: P, x: t.x, z: t.z, life: 15, arm: 0.5 });
      emit(t.x, 0.3, t.z, 0x8fd8ff, 14, { speed: 2, up: 2, life: 0.4, size: 0.4 });
    },
    r() {
      const [dx, dz] = aimDir(), L = 24, sx = P.pos.x + dx * 0.6, sz = P.pos.z + dz * 0.6;
      const a = new THREE.Vector3(sx, 1.1, sz), b = new THREE.Vector3(sx + dx * L, 1.1, sz + dz * L);
      seg(a, b, 0xb070ff, 1.0, 0.45); seg(a, b, 0xffffff, 0.4, 0.45);
      for (let k = 0; k < L; k += 0.8) emit(sx + dx * k, 1.1, sz + dz * k, k % 1.6 < 0.8 ? 0xe0c8ff : 0xb070ff, 2, { speed: 1.5, up: 1.5, life: 0.5, size: 0.6, grav: 0 });
      for (const e of enemies) if (!e.dead && e.spawnT <= 0 && distToSeg(e.pos.x, e.pos.z, sx, sz, dx, dz, L) < 0.9 + e.r) hurtEnemy(e, 70, { status: 'arcane', dur: 3, knock: 1.5, color: '#e0c0ff', from: P.pos });
      shake(0.35); flashAt(sx + dx * 3, sz + dz * 3, 0xd8b0ff, 70); P.kb.x -= dx * 8; P.kb.z -= dz * 8; P.castT = 0.3;
    }
  },
  toran: {
    basic() {
      const W = wpn(P);
      P.combo = (P.combo + 1) % 3; const third = P.combo === 0;
      const [dx, dz, a0] = meleeWeapon(3.1, 1.0, () => third ? W.third : W.dmg, { knock: third ? 1.8 : 0.9, status: third ? 'chill' : null, dur: 3, color: third ? '#8fd8ff' : '#ffffff' });
      for (let i = 0; i < 14; i++) { const a = a0 + rand(-1, 1), r = rand(1, 3); emit(P.pos.x + Math.sin(a) * r, 0.9, P.pos.z + Math.cos(a) * r, i % 2 ? 0xdfe8f0 : (P.tier === 3 ? 0xffe14a : 0x8fd8ff), 1, { speed: 1, up: 1, life: 0.25, size: 0.5, grav: 0 }); }
      if (third) {
        const ix = P.pos.x + dx * 2, iz = P.pos.z + dz * 2;
        emit(ix, 0.4, iz, 0xbff0ff, 26, { speed: 5, up: 3, life: 0.5, size: 0.6 }); ringFx(ix, iz, 0x8fd8ff, W.bigFreeze ? 3.6 : 2.4); shake(0.18);
        if (W.bigFreeze) aoe(ix, iz, 3.4, 10, { status: 'chill', dur: 3, color: '#8fd8ff' });
        if (W.thunder) { bolt(new THREE.Vector3(ix + rand(-1, 1), 12, iz + rand(-1, 1)), new THREE.Vector3(ix, 0.5, iz), 0xbfe6ff); aoe(ix, iz, 2.6, 24, { status: 'shock', dur: 3, color: '#ffe96a' }); flashAt(ix, iz, 0xbfe6ff, 80); }
      }
      P.punch = 0.22;
    },
    q() {
      const [dx, dz] = aimDir();
      const m = new THREE.Group();
      part(m, G('tHamHead1', () => new THREE.BoxGeometry(0.45, 0.3, 0.3)), std(0x9aa8b8, { metalness: 0.6, roughness: 0.35 }), 0, 0, 0);
      part(m, G('tRune1', () => new THREE.BoxGeometry(0.47, 0.06, 0.32)), BM(0x5ff2ff), 0, 0, 0);
      part(m, G('tHandle', () => new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6)), std(0x7a4a22), 0, -0.5, 0);
      m.scale.setScalar(1.4); scene.add(m);
      hammers.push({ m, owner: P, x: P.pos.x + dx, z: P.pos.z + dz, dx, dz, out: true, dist: 0, hitO: new Set(), hitB: new Set() });
      if (P.mesh.userData.hammer) P.mesh.userData.hammer.visible = false;
    },
    e() {
      const [dx, dz] = aimDir();
      P.charge = { dx, dz, t: 0.32, hit: new Set() }; P.invuln = Math.max(P.invuln, 0.42);
    },
    r() {
      P.storm = 5; P.stormT = 0; flashAt(P.pos.x, P.pos.z, 0x8fd0ff, 60); ringFx(P.pos.x, P.pos.z, 0x8fd0ff, 4);
    }
  }
};
function removeTurret(t) { scene.remove(t.g); turrets.splice(turrets.indexOf(t), 1); emit(t.x, 0.8, t.z, 0x9aa8b8, 12, { speed: 2, up: 2, life: 0.4, size: 0.4 }); }
function removeTrap(t) { scene.remove(t.g); t.disc.material.dispose(); traps.splice(traps.indexOf(t), 1); }
function tryCast(slot) {
  if (S.mode !== 'play' || P.dead || P.cd[slot] > 0 || P.shielding || P.leap || P.dash || P.charge || S.endT > 0) return;
  if (slot !== 'basic' && !pwOf(P, slot)) {
    if (P.lockT <= 0) { P.lockT = 1.4; floatText(P.pos.x, 2.7, P.pos.z, slot === 'r' ? 'Especial vazio: ache um Grimório' : 'Slot vazio: ache um Grimório', '#c9b0ff', 's'); }
    return;
  }
  const ok = slot === 'basic' ? equippedBasic(P) : castPower(P, slot);
  if (ok !== false) {
    P.cd[slot] = slotCd(P, slot);
    if(slot!=='basic') invokeRuneEvent(P,slot);
  }
}
function tryDash() {
  if (S.mode !== 'play' || P.dead || P.cd.dash > 0 || P.leap || P.dash || P.charge) return;
  let dx = P.mx, dz = P.mz; if (!dx && !dz) [dx, dz] = aimDir();
  const l = Math.hypot(dx, dz) || 1; P.dash = { dx: dx / l, dz: dz / l, t: 0.18 }; P.invuln = Math.max(P.invuln, 0.32); P.cd.dash = P.dashCd; P.slowT = 0;
  invokeRuneEvent(P,'dash');
}

