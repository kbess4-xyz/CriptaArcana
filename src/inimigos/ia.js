/* ---------- inimigos ---------- */
function spawnEnemy(type, x, z) {
  const T = ETYPES[type], mesh = T.build();
  mesh.position.set(x, 0, z); scene.add(mesh);
  const mats = [];
  mesh.traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial && !mats.includes(o.material)) mats.push(o.material); });
  const bar = document.createElement('div'); bar.className = 'ehp hide'; bar.innerHTML = '<i></i>'; if (T.ai !== 'boss') fxL.appendChild(bar);
  const hp = Math.round(T.hp * enemyHpMul(T));
  const e = { type, T, mesh, pos: mesh.position, hp, maxHp: hp, r: T.r, st: { burn: 0, chill: 0, shock: 0, arcane: 0, stun: 0 }, kb: new THREE.Vector3(),
    atk: rand(0.6, 1.6), wind: 0, flash: 0, reactCd: 0, state: 'walk', t: 0, spawnT: 0.6, dead: false, dotT: 0.5, pt: 0, walk: Math.random() * 10, face: 0,
    baseScale: mesh.scale.x, mats: mats.map(m => ({ m, e: m.emissive.getHex(), i: m.emissiveIntensity })), bar, barI: bar.firstChild, phase: 1, touch: 0, wob: Math.random() * 10 };
  mesh.scale.setScalar(0.01);
  emit(x, 0.3, z, BIOMES[S.biome].spawnC, 26, { speed: 2, up: 4, life: 0.8, size: 0.6, grav: 1, spread: 1.2 });
  if(MAP.B.key===DUNGEON.biome && S.cur?.state==='active') e.encounter=S.cur;
  if (mobVisuals[type]) e.visualReady = installMobVisual(e,mobVisuals[type]).catch(error => console.error('Modelo 3D',type,error));
  enemies.push(e); return e;
}
function dealDamage(e, a, color = '#ffffff', cls = '') {
  if (e.dead || e.inv > 0) return;
  a = Math.round(a); if (a <= 0) return;
  e.hp -= a; e.flash = 0.09;
  floatText(e.pos.x + rand(-0.35, 0.35), e.T.h, e.pos.z, String(a), color, cls);
  if (e.hp <= 0) killEnemy(e);
}
function hurtEnemy(e, dmg, o = {}) {
  if (e.dead || e.spawnT > 0) return;
  let m = 1, color = o.color || '#ffffff';
  if (e.st.stun > 0) { m *= 1.5; color = '#ffe14a'; }
  if (e.st.shock > 0) m *= 1.15;
  if (e.markT > 0) m *= 1.4;
  if (S.bless && S.bless.pw && !S.inBasic && !o.ally) m *= 1 + S.bless.pw;
  dealDamage(e, dmg * m, color, o.cls);
  if (e.dead) return;
  if (o.status) applyStatus(e, o.status, o.dur);
  if (o.knock && !isBoss(e)) {
    const f = o.from || P.pos, dx = e.pos.x - f.x, dz = e.pos.z - f.z, l = Math.hypot(dx, dz) || 1, k = o.knock * (e.T.ai === 'brute' ? 0.35 : 1) * 5;
    e.kb.x += dx / l * k; e.kb.z += dz / l * k;
  }
}
const REACT = {
  vapor: { n: 'Vapor!', c: '#e6f2ff', col: 0xdfeaf5 },
  estilhaco: { n: 'Estilhaço!', c: '#8fd8ff', col: 0x8fd8ff },
  sobrecarga: { n: 'Sobrecarga!', c: '#ffc23d', col: 0xffb030 },
  ruptura: { n: 'Ruptura Arcana!', c: '#d29bff', col: 0xb060ff }
};
function applyStatus(e, k, dur) {
  if (e.dead) return;
  const st = e.st; let react = null;
  if (k === 'stun' && isBoss(e)) dur *= 0.25;
  if (e.reactCd <= 0) {
    if ((k === 'burn' && st.chill > 0) || (k === 'chill' && st.burn > 0)) react = 'vapor';
    else if ((k === 'shock' && st.chill > 0) || (k === 'chill' && st.shock > 0)) react = 'estilhaco';
    else if ((k === 'shock' && st.burn > 0) || (k === 'burn' && st.shock > 0)) react = 'sobrecarga';
    else if ((k === 'arcane' && (st.burn > 0 || st.chill > 0 || st.shock > 0)) || ((k === 'burn' || k === 'chill' || k === 'shock') && st.arcane > 0)) react = 'ruptura';
  }
  st[k] = Math.max(st[k], dur);
  if (react) doReaction(e, react);
}
function doReaction(e, r) {
  const R = REACT[r], x = e.pos.x, z = e.pos.z;
  e.reactCd = isBoss(e) ? 4 : 2.6; S.reacts++; // reações são fortes: no máximo uma a cada 2,6 s por inimigo
  floatText(x, e.T.h + 0.7, z, R.n, R.c, 'big');
  emit(x, 1, z, R.col, 34, { speed: 6, up: 5, life: 0.7, size: 0.7, grav: -4 });
  ringFx(x, z, R.col, r === 'sobrecarga' ? 3.2 : 2);
  hint('react', 'Dica: cada reação causa dano extra. Misture os efeitos dos seus poderes e runas!');
  if (r === 'vapor') { e.st.burn = 0; e.st.chill = 0; dealDamage(e, 18, R.c); }
  else if (r === 'estilhaco') { e.st.chill = 0; e.st.stun = Math.max(e.st.stun, 0.5); dealDamage(e, 26, R.c); }
  else if (r === 'sobrecarga') {
    e.st.shock = 0; flashAt(x, z, 0xffb030, 80); shake(0.3);
    for (const o of enemies) if (!o.dead && o.spawnT <= 0 && d2(o.pos, e.pos) < (3.2 + o.r) ** 2) dealDamage(o, 14, R.c);
  } else { e.st.arcane = 0; dealDamage(e, 16, R.c); }
}
function killEnemy(e) {
  if (e.dead) return;
  clearTechnique(e);
  e.dead = true; e.dying = 0.35; S.kills++;
  e.bar.remove(); if (e.line) { scene.remove(e.line); e.line = null; }
  emit(e.pos.x, 1, e.pos.z, e.T.color, 26, { speed: 4, up: 4, life: 0.7, size: 0.5, grav: -6 });
  if (e.T.ai === 'bomber' && !e.exploded) {
    e.exploded = true; boom(e.pos.x, e.pos.z, e.T.color, 26);
    for (const o of enemies) if (!o.dead && o.spawnT <= 0 && d2(o.pos, e.pos) < 2.6 ** 2) dealDamage(o, 15, '#ffb04a');
  }
  if (!isBoss(e) && e.T.ai !== 'bomber' && Math.random() < (diffMul('orb') ?? 0.05) * (e.T.ai === 'brute' || e.elite ? 6 : 1)) dropOrb(e.pos.x, e.pos.z);
  dropGold(e);
  if (!PRO && !isBoss(e) && !e.T.comp && S.endT < 0 && Math.random() < (e.elite ? 0.05 : 0.012)) {
    spawnChest(e.pos.x, e.pos.z, 'arma', 'monster');
  }
  if (isBoss(e)) {
    e.dying = 2.2; for (const pl of players) pl.invuln = Math.max(pl.invuln, 2.6);
    say(BOSSDEF[e.T.boss].death, 3);
    for (const o of enemies) if (!o.dead && (MAP.B.key!==DUNGEON.biome || o.encounter===e.encounter)) killEnemy(o);
    if (isFinalBiome(S.biome)) { S.endT = 3; for (const pl of players) pl.invuln = 99; } else { S.state = 'cleared'; S.clearT = 2.4; }
  }
}
function enemyShot(e, ux, uz, speed, dmg, color, size = 0.32, extra = {}) {
  const off = e.r + 0.4;
  if (extra.life === undefined) speed *= 1 + ((tempoNow()) - 1) * 0.7; // projéteis mais rápidos nas dificuldades altas
  shoot({ x: e.pos.x + ux * off, z: e.pos.z + uz * off, dx: ux, dz: uz, speed, dmg, color, owner: 'e', size, life: 3.2, src: e, ...extra });
}
const poisonEnd = p => { if (p.owner === 'e') addHazard(p.x, p.z, 1.7, 'poison', 4.5); };
const webEnd = p => { if (p.owner === 'e') addHazard(p.x, p.z, 1.9, 'web', 7); };
function moveE(e, ux, uz, sp, dt) { e.pos.x += ux * sp * dt; e.pos.z += uz * sp * dt; e.walk += sp * dt; }
function meleeStrike(e, dmg, reach, c) {
  if (c.dist < e.r + P.r + reach) {
    const r = hurtPlayer(dmg, e);
    if (r === 'blocked') { e.kb.x -= c.ux * 7; e.kb.z -= c.uz * 7; }
  }
}
const AI = {
  melee(e, dt, c) {
    // Every second swing commits to a spot. Stepping behind the attacker avoids it.
    if (e.heavySwing) {
      const swing = e.heavySwing;
      e.face = swing.face;
      e.wind -= dt*c.slow;
      if (e.wind <= 0) {
        ringFx(swing.x,swing.z,0xffaa55,1.15,.24);
        eachPlayer(pl => {
          if (d2(pl.pos,swing) < (1.15+pl.r)**2) hurtPlayer(Math.round(e.T.dmg*1.25),e);
        });
        e.heavySwing = null;
        e.atk = (e.T.atkCd ?? 1.1) + .45;
      }
      return;
    }
    e.face = Math.atan2(c.ux, c.uz); e.atk -= dt * c.slow;
    if (e.wind > 0) { e.wind -= dt * c.slow; if (e.wind <= 0) { meleeStrike(e, e.T.dmg, 0.9, c); e.atk = e.T.atkCd ?? 1.1; emit(e.pos.x + c.ux, 1, e.pos.z + c.uz, 0xd0d0d0, 6, { speed: 2, life: 0.25, size: 0.3, grav: 0 }); } return; }
    if (c.dist > e.r + P.r + 0.5) {
      if (e.T.fly) { const w = Math.sin(S.clock * 3 + e.wob) * 0.8; moveE(e, c.ux - c.uz * w, c.uz + c.ux * w, e.T.speed * c.slow, dt); }
      else moveE(e, c.ux, c.uz, e.T.speed * c.slow, dt);
    }
    else if (e.atk <= 0) {
      e.swingCount = (e.swingCount || 0) + 1;
      e.wind = e.T.wind ?? .4;
      if (e.swingCount % 2 === 0) {
        const reach = e.r+.65;
        const x = e.pos.x+c.ux*reach, z = e.pos.z+c.uz*reach;
        e.heavySwing = {x,z,face:e.face};
        e.wind = .85;
        telegraph(x,z,1.15,e.wind/c.slow,0xff9944,()=>{});
      }
    }
  },
  ranged(e, dt, c) {
    const sh = e.T.shot;
    e.face = Math.atan2(c.ux, c.uz); e.atk -= dt * c.slow; e.t += dt;
    if (e.t > 2.2) { e.t = 0; e.strafe = -(e.strafe || 1); }
    if (e.wind > 0) {
      e.wind -= dt * c.slow; emit(e.pos.x + c.ux * 0.5, 1.2, e.pos.z + c.uz * 0.5, sh.color, 1, { speed: 0.5, up: 0.5, life: 0.3, size: 0.5, grav: 0 });
      if (e.wind <= 0) {
        const life = clamp(c.dist / sh.speed + 0.15, 0.5, 2.4);
        enemyShot(e, c.ux, c.uz, sh.speed, e.T.dmg, sh.color, sh.size, sh.poison ? { onEnd: poisonEnd, life } : sh.web ? { web: true } : {});
        e.atk = rand(2, 2.8);
      }
      return;
    }
    let mx = 0, mz = 0; const s = e.strafe || 1;
    if (c.dist > 10.5) { mx = c.ux; mz = c.uz; } else if (c.dist < 6.5) { mx = -c.ux; mz = -c.uz; } else { mx = -c.uz * s * 0.6; mz = c.ux * s * 0.6; }
    moveE(e, mx, mz, e.T.speed * c.slow, dt);
    if (e.atk <= 0 && c.dist < 15) e.wind = 0.5;
  },
  brute(e, dt, c) {
    e.atk -= dt * c.slow; e.chg = (e.chg ?? 2.5) - dt * c.slow;
    if (e.state === 'aim') {
      e.t -= dt; if (e.t > 0.3) { e.cdx = c.ux; e.cdz = c.uz; }
      e.face = Math.atan2(e.cdx, e.cdz);
      const L = 9; e.line.position.set(e.pos.x + e.cdx * L / 2, 0.05, e.pos.z + e.cdz * L / 2); e.line.rotation.y = e.face; e.line.scale.set(1.8, 1, L);
      e.line.material.opacity = .38 + .12 * Math.abs(Math.sin(e.t * 18));
      if (e.t <= 0) { e.state = 'charge'; e.t = 0.7; e.hitP = false; scene.remove(e.line); e.line.material.dispose(); e.line = null; }
      return;
    }
    if (e.state === 'charge') {
      e.t -= dt; const sp = 15, nx = e.pos.x + e.cdx * sp * dt, nz = e.pos.z + e.cdz * sp * dt;
      if (blocked(nx, nz, e.r)) { e.state = 'walk'; e.st.stun = 1.3; shake(0.35); emit(e.pos.x, 0.5, e.pos.z, 0xb09070, 24, { speed: 4, up: 3, life: 0.6, size: 0.7 }); e.chg = 4; return; }
      e.pos.x = nx; e.pos.z = nz;
      emit(e.pos.x, 0.2, e.pos.z, 0xb09070, 2, { speed: 1.5, up: 1.5, life: 0.5, size: 0.7, grav: 0 });
      if (!e.hitP && c.dist < e.r + P.r + 0.3) {
        e.hitP = true; const r = hurtPlayer(e.T.dmg, e);
        if (r === true) { P.kb.x += e.cdx * 14; P.kb.z += e.cdz * 14; }
        else if (r === 'blocked') { e.state = 'walk'; e.st.stun = 1.1; e.chg = 4; shake(0.3); return; }
      }
      if (e.t <= 0) { e.state = 'walk'; e.chg = rand(3.5, 5); }
      return;
    }
    e.face = Math.atan2(c.ux, c.uz);
    if (e.wind > 0) { e.wind -= dt * c.slow; if (e.wind <= 0) { meleeStrike(e, Math.round(e.T.dmg * 0.7), 1.1, c); e.atk = 1.6; shake(0.15); } return; }
    if (c.dist < e.r + P.r + 0.7) { if (e.atk <= 0) e.wind = 0.55; }
    else moveE(e, c.ux, c.uz, e.T.speed * c.slow, dt);
    if (e.chg <= 0 && c.dist < 10 && c.dist > 3) {
      e.state = 'aim'; e.t = 0.9; e.cdx = c.ux; e.cdz = c.uz;
      e.line = new THREE.Mesh(flatPlane(), trailMaterial(0xff3030, 0.35)); scene.add(e.line);
    }
  },
  bomber(e, dt, c) {
    e.face = Math.atan2(c.ux, c.uz);
    if (e.fuse !== undefined) {
      e.fuse -= dt; e.mesh.scale.setScalar(e.baseScale * (1 + 0.3 * Math.abs(Math.sin(e.fuse * 26))));
      if (e.fuse <= 0) {
        e.exploded = true; boom(e.pos.x, e.pos.z, e.T.color, 40); shake(0.25);
        eachPlayer(pl => { if (Math.hypot(pl.pos.x - e.pos.x, pl.pos.z - e.pos.z) < 2.8) { const r = hurtPlayer(e.T.dmg, e); if (r === true && e.T.chill) pl.slowT = Math.max(pl.slowT, 2); } });
        for (const o of enemies) if (o !== e && !o.dead && o.spawnT <= 0 && d2(o.pos, e.pos) < 2.6 ** 2) dealDamage(o, 15, '#ffb04a');
        e.hp = 0; killEnemy(e);
      }
      return;
    }
    moveE(e, c.ux, c.uz, e.T.speed * c.slow, dt);
    if (c.dist < 1.7) e.fuse = 0.55;
  },
  boss(e, dt, c) {
    const B = BOSSDEF[e.T.boss], f = e.hp / e.maxHp, ph = f > 0.6 ? 1 : f > 0.25 ? 2 : 3;
    if (ph > e.phase) {
      e.phase = ph; e.act = null; e.atk = 1.6; e.inv = 1.2; ringFx(e.pos.x, e.pos.z, B.c3, 6, 0.6); shake(0.5);
      if (e.line) { scene.remove(e.line); e.line.material.dispose(); e.line = null; }
      for (const pl of players) { const dx = pl.pos.x - e.pos.x, dz = pl.pos.z - e.pos.z, l = Math.hypot(dx, dz) || 1; pl.kb.x += dx / l * 18; pl.kb.z += dz / l * 18; }
      if (ph === 2) say(B.p2);
      else { say(B.p3); e.mesh.userData.eyes.forEach(m => { m.material = BM(0xff3040); }); e.mesh.userData.aura.material.color.set(0xff3040); }
    }
    if (e.act && e.act.lock) { e.act.fn(dt); if (e.act && e.act.t <= 0) e.act = null; return; }
    e.face = Math.atan2(c.ux, c.uz);
    e.touch -= dt;
    if (c.dist < e.r + P.r + 0.2 && e.touch <= 0) { e.touch = 1; hurtPlayer(14, e); }
    let spd = e.T.speed * (ph === 3 ? 1.45 : 1) * c.slow;
    /* quem foge pelas beiradas é alcançado: o chefe nunca é mais lento que uma fração da velocidade do herói (dt já vem acelerado pelo ritmo) */
    if (c.dist > 4.5) spd = Math.max(spd, P.speed * (diffMul('chase') ?? 0.7) * c.slow / (tempoNow()));
    e.farT = c.dist > 9 ? (e.farT || 0) + dt / (tempoNow()) : Math.max(0, (e.farT || 0) - dt * 2);
    if (c.dist > B.keep) moveE(e, c.ux, c.uz, spd, dt);
    if (!e.act && e.farT > (diffMul('lunge') ?? 99) && e.atk < 1.2) { e.farT = 0; e.last = 'charge'; e.atk = 1.4; BOSS.charge(e, ph, c, B); return; } // punição por ficar longe: investida
    if (e.act) { e.act.t -= dt; e.act.fn(dt); if (e.act && e.act.t <= 0) e.act = null; return; }
    e.atk -= dt * c.slow; if (e.atk > 0) return;
    const pool = bossPool(B, ph);
    let a = pool[Math.floor(Math.random() * pool.length)];
    if (a === e.last) a = pool[(pool.indexOf(a) + 1) % pool.length];
    if (a === 'summon' && enemies.filter(o => !o.dead).length > 9) a = pool[0];
    e.last = a; e.atk = ph === 3 ? 1.25 : ph === 2 ? 1.8 : 2.3;
    BOSS[a](e, ph, c, B);
  }
};
const BOSS = {
  ring(e, ph, c, B) {
    const fire = off => { const n = ph === 1 ? 16 : 20; for (let i = 0; i < n; i++) { const a = i / n * TAU + off; enemyShot(e, Math.sin(a), Math.cos(a), 7.5, 12, B.c1, 0.4); } };
    fire(0); if (ph === 3) e.act = { t: 0.45, fn() { if (this.t <= 0.05 && !this.done) { this.done = true; fire(TAU / 40); } } };
  },
  volley(e, ph, c, B) {
    const n = ph === 1 ? 5 : 7, a0 = Math.atan2(c.ux, c.uz);
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.13; enemyShot(e, Math.sin(a), Math.cos(a), 12, 12, B.c2, 0.34, e.T.boss === 'ixara' ? { web: true } : {}); }
  },
  spores(e, ph, c) {
    const n = ph === 1 ? 4 : 6, a0 = Math.atan2(c.ux, c.uz);
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.28, dist = clamp(c.dist + rand(-2, 2), 3, 14); enemyShot(e, Math.sin(a), Math.cos(a), 7, 10, 0x9aff4a, 0.42, { onEnd: poisonEnd, life: dist / 7 }); }
  },
  webs(e, ph, c) {
    const n = ph === 1 ? 3 : 5, a0 = Math.atan2(c.ux, c.uz);
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.35, dist = clamp(c.dist + rand(-3, 3), 3, 14); enemyShot(e, Math.sin(a), Math.cos(a), 8, 8, 0xeaf6ff, 0.45, { onEnd: webEnd, life: dist / 8, web: true }); }
  },
  slam(e, ph, c, B) {
    const spots = [[P.pos.x, P.pos.z]];
    if (ph > 1) for (let i = 0; i < 2; i++) { const a = Math.random() * TAU; spots.push([P.pos.x + Math.sin(a) * 4, P.pos.z + Math.cos(a) * 4]); }
    for (const [x, z] of spots) telegraph(x, z, 3.2, ph === 3 ? 0.8 : 1.05, 0xff3040, t => {
      boom(t.x, t.z, B.c3, 30); ringFx(t.x, t.z, B.c3, 3.4); shake(0.35);
      eachPlayer(pl => { if (Math.hypot(pl.pos.x - t.x, pl.pos.z - t.z) < 3.2 + pl.r * 0.5) hurtPlayer(26, { x: t.x, z: t.z }); });
    });
    e.slamT = 1;
  },
  summon(e, ph, c, B) {
    for (const t of B.summon) { const a = Math.random() * TAU, p = { x: e.pos.x + Math.sin(a) * 3.2, z: e.pos.z + Math.cos(a) * 3.2 }; collide(p, 0.5); spawnEnemy(t, p.x, p.z); }
  },
  spiral(e, ph, c, B) {
    e.act = { t: 2.4, k: 0, fn(dt) { this.k += dt; while (this.k > 0.09) { this.k -= 0.09; e.spa = (e.spa || 0) + 0.42; for (const off of [0, Math.PI]) enemyShot(e, Math.sin(e.spa + off), Math.cos(e.spa + off), 8, 10, B.c3, 0.3); } } };
  },
  roots(e, ph, c) {
    const n = ph === 1 ? 1 : 3, a0 = Math.atan2(c.ux, c.uz);
    for (let i = 0; i < n; i++) {
      const a = a0 + (i - (n - 1) / 2) * 0.5, dx = Math.sin(a), dz = Math.cos(a), sx = e.pos.x + dx * 1.5, sz = e.pos.z + dz * 1.5;
      teleLine(sx, sz, dx, dz, 16, 1.8, ph === 3 ? 0.75 : 1.0, 0x7aff4a, () => {
        for (let k = 0.6; k < 16; k += 1.1) { const x = sx + dx * k, z = sz + dz * k; if (blocked(x, z, 0)) break; spike(x, z); }
        eachPlayer(pl => { if (distToSeg(pl.pos.x, pl.pos.z, sx, sz, dx, dz, 16) < 0.9 + pl.r) hurtPlayer(22, e); });
        shake(0.2);
      });
    }
    e.slamT = 0.8;
  },
  meteors(e, ph) {
    const n = ph === 1 ? 4 : ph === 2 ? 6 : 8;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, r = i === 0 ? 0 : rand(1.5, 6.5), t = { x: P.pos.x + Math.sin(a) * r, z: P.pos.z + Math.cos(a) * r }; collide(t, 0.5);
      telegraph(t.x, t.z, 2.1, 1.0 + i * 0.16, 0xff5a1a, tt => {
        boom(tt.x, tt.z, 0xff7a2a, 30); shake(0.25);
        eachPlayer(pl => { if (Math.hypot(pl.pos.x - tt.x, pl.pos.z - tt.z) < 2.1 + pl.r * 0.5) hurtPlayer(20, { x: tt.x, z: tt.z }); });
        addHazard(tt.x, tt.z, 1.5, 'lava', 3.5);
      }, k => { if (k > 0.35) emit(t.x + (1 - k) * 3, 0.5 + (1 - k) * 14, t.z - (1 - k) * 2, 0xff7a2a, 2, { speed: 0.3, up: 0, life: 0.25, size: 1.3, grav: 0 }); });
    }
    e.slamT = 1;
  },
  charge(e, ph, c) {
    e.cdx = c.ux; e.cdz = c.uz;
    e.line = new THREE.Mesh(flatPlane(), trailMaterial(0xff3030, 0.35)); scene.add(e.line);
    e.act = { t: 9, lock: true, st: 'aim', k: 0.95, hit: false, fn(dt) {
      if (this.st === 'aim') {
        this.k -= dt;
        const tg = nearestPlayer(e.pos.x, e.pos.z);
        if (this.k > 0.35 && tg) { const dx = tg.pos.x - e.pos.x, dz = tg.pos.z - e.pos.z, l = Math.hypot(dx, dz) || 1; e.cdx = dx / l; e.cdz = dz / l; }
        e.face = Math.atan2(e.cdx, e.cdz);
        const L = 16; e.line.position.set(e.pos.x + e.cdx * L / 2, 0.05, e.pos.z + e.cdz * L / 2); e.line.rotation.y = e.face; e.line.scale.set(3.2, 1, L);
        e.line.material.opacity = .38 + .12 * Math.abs(Math.sin(this.k * 18));
        if (this.k <= 0) { this.st = 'go'; this.k = 0.85; scene.remove(e.line); e.line.material.dispose(); e.line = null; }
        return;
      }
      this.k -= dt; const nx = e.pos.x + e.cdx * 17 * dt, nz = e.pos.z + e.cdz * 17 * dt;
      if (blocked(nx, nz, e.r) || this.k <= 0) { if (this.k > 0) { shake(0.5); boom(e.pos.x, e.pos.z, e.T.color, 40); } this.t = 0; return; }
      e.pos.x = nx; e.pos.z = nz;
      emit(e.pos.x, 0.4, e.pos.z, e.T.color, 3, { speed: 1.5, up: 2, life: 0.5, size: 0.8 });
      const hitS = this.hitS || (this.hitS = new Set());
      eachPlayer(pl => { if (!hitS.has(pl) && Math.hypot(pl.pos.x - e.pos.x, pl.pos.z - e.pos.z) < e.r + pl.r + 0.3) { hitS.add(pl); const r = hurtPlayer(28, e); if (r === true) { pl.kb.x += e.cdx * 16; pl.kb.z += e.cdz * 16; } } });
    } };
  }
};
const STATUS_FX = { burn: 0xff7a2a, chill: 0x8fd8ff, shock: 0xffe96a, arcane: 0xc37bff };
/* Ataques em sequência. O aviso, o impacto e o teste de acerto usam a mesma área. */
function attackSector(inner, outer, angle, width) {
  return {inner, outer, angle, width};
}
const techniques = {
  blade: {reach:3.6, cooldown:5.2, color:0xffa85c, recovery:1.05,
    stages(face) {
      return [
        {warn:.72, power:.82, areas:[attackSector(0,3.6,face+.42,2.2)]},
        {warn:.87, power:1.15, areas:[attackSector(0,4.0,face-.7,2.45)]}
      ];
    }},
  quake: {reach:7, cooldown:7.2, color:0xffb963, recovery:1.25,
    stages() {
      return [[0,2.45,.95],[2.45,4.65,.65],[4.65,7,.65]].map(([a,b,w])=>({
        warn:w,power:.84,areas:[attackSector(a,b,0,TAU)]
      }));
    }},
  runes: {reach:13, cooldown:7, color:0xd99bff, recovery:1.1, atTarget:true,
    stages(face) {
      return [0,Math.PI/3].map((offset,i)=>({
        warn:i ? .88 : 1.15,power:.95,
        areas:[0,1,2].map(n=>attackSector(.85,4.8,face+offset+n*TAU/3,Math.PI/3))
      }));
    }},
  snare: {reach:14, cooldown:6.5, color:0xff875c, recovery:.95, atTarget:true,
    stages(face) {
      // First the flanks are struck, then the previously safe lane closes.
      return [
        {warn:1.05,power:.9,areas:[-1.5,1.5].map(side=>({lane:true,side,width:1.5,length:8,angle:face}))},
        {warn:.8,power:1.1,areas:[{lane:true,side:0,width:1.5,length:8,angle:face}]}
      ];
    }}
};
const enemyTechnique = {
  runeShade:'blade', pr_guarda:'blade', ve_lamina:'blade', ve_mascara:'blade', sk:'blade', su_cavaleiro:'blade', mi_kobold:'blade',
  pr_besteiro:'snare', el_arqueiro:'snare', ar:'snare',
  ve_vidente:'runes', cu:'runes', sw_bruxo:'runes', di:'runes',
  se_sapo:'quake', se_gosma:'quake'
};
function techniqueContains(area,dx,dz) {
  if (area.lane) {
    const c=Math.cos(area.angle), s=Math.sin(area.angle);
    return Math.abs(dx*c-dz*s-area.side)<=area.width/2 && Math.abs(dx*s+dz*c)<=area.length/2;
  }
  const r=Math.hypot(dx,dz);
  if (r<area.inner || r>area.outer) return false;
  const diff=Math.atan2(dx,dz)-area.angle;
  return area.width>=TAU || Math.abs(Math.atan2(Math.sin(diff),Math.cos(diff)))<=area.width/2;
}
function techniqueVisible(x,z,tx,tz) {
  const steps=Math.ceil(Math.hypot(tx-x,tz-z)/.45);
  for(let i=1;i<steps;i++) if (blocked(x+(tx-x)*i/steps,z+(tz-z)*i/steps,.02)) return false;
  return true;
}
function techniqueMarker(area,mat) {
  if (area.lane) {
    const m=new THREE.Mesh(flatPlane(),mat);
    m.scale.set(area.width,1,area.length);
    m.rotation.y=area.angle;
    m.position.set(Math.cos(area.angle)*area.side,0,-Math.sin(area.angle)*area.side);
    return m;
  }
  const key='tacticArc'+[area.inner,area.outer,area.width].join('/');
  const geo=G(key,()=>{
    const g=new THREE.RingGeometry(area.inner,area.outer,64,1,-Math.PI/2-area.width/2,area.width);
    g.rotateX(-Math.PI/2);
    return g;
  });
  const m=new THREE.Mesh(geo,mat);
  m.rotation.y=area.angle;
  return m;
}
function showTechniqueStage(t) {
  const stage=t.stages[t.index];
  t.group.clear();
  for(const area of stage.areas) t.group.add(techniqueMarker(area,t.mat));
  t.elapsed=0; t.struck=false;
  const a=stage.areas[0];
  t.mat.map=a.lane ? warningMap('trail') : warningMap('radial',a.inner/a.outer,a.width);
  t.mat.needsUpdate=true;
  t.mat.color.setHex(t.spec.color); t.mat.opacity=.40;
}
// Raised effects distinguish the release from the flat warning.
function releaseTechnique(t, stage) {
  t.effects=[];
  for (const a of stage.areas) {
    const pivot=new THREE.Group();
    t.group.add(pivot);
    const light=BM(t.spec.color);
    if (t.spec===techniques.blade) {
      const edge=new THREE.Mesh(G('techBladeEdge',()=>new THREE.OctahedronGeometry(1)),light);
      edge.scale.set(.09,.17,a.outer*.5); edge.position.set(0,.73,a.outer*.5); pivot.add(edge);
    } else if (t.spec===techniques.quake) {
      const crest=new THREE.Mesh(G('techFault',()=>{const g=new THREE.TorusGeometry(1,.035,5,64); g.rotateX(-Math.PI/2); return g;}),light);
      crest.position.y=.11; pivot.add(crest);
    } else {
      for(let i=0;i<7;i++){
        const spike=new THREE.Mesh(G('techSpike',()=>new THREE.ConeGeometry(.13,1,5)),light);
        const f=(i+.5)/7, angle=a.lane ? a.angle : a.angle+(f-.5)*a.width;
        const r=a.lane ? (f-.5)*a.length : (a.inner+a.outer)*.5, side=a.lane ? a.side : 0;
        spike.position.set(Math.sin(angle)*r+Math.cos(angle)*side,.5,Math.cos(angle)*r-Math.sin(angle)*side);
        pivot.add(spike);
      }
    }
    t.effects.push(pivot);
  }
}
function clearTechnique(e) {
  const t=e.technique;
  if (!t) return;
  scene.remove(t.group); t.mat.dispose(); e.technique=null;
}
function updateTechnique(e,dt,c) {
  const spec=techniques[enemyTechnique[e.type] || (e.T.ai==='brute' ? 'quake' : '')];
  if (!spec) return false;
  let t=e.technique;
  if (!t) {
    e.techniqueDelay=(e.techniqueDelay ?? rand(1.2,3.2))-dt;
    if (e.techniqueDelay>0 || c.dist>spec.reach || e.wind>0 || e.act || e.prBell || e.prShT>0 ||
        e.hop>0 || e.state!=='walk' || e.st.stun>0 || e.inv>0 || e.heavySwing || e.kb.lengthSq()>4) return false;
    if (enemies.some(other=>other!==e && other.technique && !other.technique.recover)) return false;
    if (!techniqueVisible(e.pos.x,e.pos.z,P.pos.x,P.pos.z)) return false;
    const face=Math.atan2(c.ux,c.uz), origin=spec.atTarget ? P.pos : e.pos;
    t={spec,face,stages:spec.stages(face),index:0,group:new THREE.Group(),mat:fadeMat(spec.color,.26)};
    t.group.position.set(origin.x,.075,origin.z);
    e.technique=t; e.techniqueDelay=spec.cooldown+rand(0,1.5);
    scene.add(t.group); showTechniqueStage(t);
  }
  if (e.st.stun>0 || e.dead || e.prBell) {clearTechnique(e); return false;}
  e.face=t.face;
  if (t.recover) {
    t.recover-=dt;
    if(t.recover<=0) {clearTechnique(e); e.atk=Math.max(e.atk,.4);}
    return true;
  }
  const stage=t.stages[t.index], origin=t.group.position;
  t.elapsed+=dt*c.slow;
  if (!t.struck && t.elapsed>=stage.warn) {
    releaseTechnique(t,stage);
    t.struck=true; t.mat.color.lerp(new THREE.Color(0xffffff),.45); t.mat.opacity=.65;
    eachPlayer(pl=>{
      if (stage.areas.some(a=>techniqueContains(a,pl.pos.x-origin.x,pl.pos.z-origin.z)) &&
          techniqueVisible(e.pos.x,e.pos.z,pl.pos.x,pl.pos.z)) hurtPlayer(Math.round(e.T.dmg*stage.power),e);
    });
    for (const a of stage.areas) for(let i=0;i<9;i++){
      const f=(i+.5)/9, angle=a.lane ? a.angle : a.angle+(f-.5)*a.width;
      const along=a.lane ? (f-.5)*a.length : (a.outer+a.inner)*.5, side=a.lane ? a.side : 0;
      emit(origin.x+Math.sin(angle)*along+Math.cos(angle)*side,.18,origin.z+Math.cos(angle)*along-Math.sin(angle)*side,
        t.spec.color,2,{speed:1.3,up:3,life:.32,size:.48});
    }
    if (t.spec===techniques.quake) shake(.16);
  } else if (!t.struck) t.mat.opacity=.40+.18*(t.elapsed/stage.warn)**2;
  if(t.struck){
    const k=Math.min(1,(t.elapsed-stage.warn)/.24);
    for(let i=0;i<t.effects.length;i++){
      const fx=t.effects[i], a=stage.areas[i];
      if(t.spec===techniques.blade) fx.rotation.y=a.angle+((t.index%2 ? 1-k : k)-.5)*a.width;
      else if(t.spec===techniques.quake) fx.scale.setScalar(Math.max(.12,a.inner+(a.outer-a.inner)*k));
      else fx.scale.y=.1+Math.sin(k*Math.PI)*1.3;
    }
  }
  if(t.elapsed>=stage.warn+.24){
    if (++t.index<t.stages.length) showTechniqueStage(t);
    else {t.group.clear();t.recover=spec.recovery;}
  }
  return true;
}
function updEnemies(dt) {
  for (const e of enemies) {
    if (e.dead) { e.dying -= dt; const k = Math.max(0, e.dying / (isBoss(e) ? 2.2 : 0.35)); e.mesh.scale.setScalar(e.baseScale * k); if (isBoss(e)) e.mesh.rotation.y += dt * 4; continue; }
    if(e.freeRoom && !players.some(pl=>!pl.dead && roomAt(pl.pos.x,pl.pos.z)===e.freeRoom)) continue;
    if(e.encounter && MAP.B.key===DUNGEON.biome && roomAt(e.pos.x,e.pos.z)!==e.encounter){
      const p=spawnPoint(e.encounter,e.r); e.pos.x=p.x; e.pos.z=p.z;
    }
    if (e.spawnT > 0) { e.spawnT -= dt; e.mesh.scale.setScalar(e.baseScale * (1 - Math.max(0, e.spawnT) / 0.6)); continue; }
    for (const k in e.st) if (e.st[k] > 0) e.st[k] -= dt;
    e.reactCd -= dt; if (e.inv > 0) e.inv -= dt;
    e.dotT -= dt;
    if (e.dotT <= 0) { e.dotT = 0.5; const d = (e.st.burn > 0 ? 2.5 : 0) + (e.st.shock > 0 ? 1.5 : 0); if (d > 0) dealDamage(e, d, '#ffae6a', 's'); if (e.dead) continue; }
    e.pt -= dt;
    if (e.pt <= 0) {
      e.pt = 0.1;
      for (const k in STATUS_FX) if (e.st[k] > 0) emit(e.pos.x, rand(0.4, e.T.h - 0.4), e.pos.z, STATUS_FX[k], 1, { speed: 0.8, up: k === 'burn' ? 2.5 : 1, life: 0.5, size: 0.45, grav: k === 'chill' ? -2 : 1, spread: e.r * 1.4 });
      if (e.st.stun > 0) { const a = S.clock * 8; emit(e.pos.x + Math.sin(a) * 0.5, e.T.h - 0.2, e.pos.z + Math.cos(a) * 0.5, 0xffe14a, 1, { speed: 0, up: 0, life: 0.3, size: 0.4, grav: 0 }); }
    }
    e.kb.multiplyScalar(Math.exp(-7 * dt)); e.pos.x += e.kb.x * dt; e.pos.z += e.kb.z * dt;
    P = nearestPlayer(e.pos.x, e.pos.z);
    if (P) {
      const dx = P.pos.x - e.pos.x, dz = P.pos.z - e.pos.z, dist = Math.hypot(dx, dz) || 0.001;
      const c = { dist, ux: dx / dist, uz: dz / dist, slow: (e.st.chill > 0 ? 0.5 : 1) * (e.thornT > 0 ? 0.4 : 1) };
      const actionDt=dt*tempoNow();
      if (!updateTechnique(e,actionDt,c) && e.st.stun <= 0) AI[e.T.ai](e,actionDt,c); // o ritmo da dificuldade vale para tudo: andar, esperar e golpear
    }
    collide(e.pos, e.r);
    e.updateImportedMob?.(dt);
    e.mesh.rotation.y += (((e.face - e.mesh.rotation.y + Math.PI * 3) % TAU) - Math.PI) * Math.min(1, dt * 10);
    const ai = e.T.ai, ud = e.mesh.userData;
    e.pos.y = e.T.fly ? 0.5 + Math.sin(S.clock * 5 + e.wob) * 0.2 : ai === 'bomber' && !ud.spinG ? 0.15 + Math.abs(Math.sin(e.walk * 2.5)) * 0.25 : ud.spinG ? 0.25 + Math.sin(S.clock * 4 + e.wob) * 0.15 : ai === 'boss' ? (ud.legs ? 0 : 0.2 + Math.sin(S.clock * 2) * 0.12) : e.type === 'di' ? 0.4 + Math.sin(S.clock * 3 + e.walk) * 0.15 : ud.legs ? 0 : Math.abs(Math.sin(e.walk * 2.6)) * 0.07;
    if (!e.T.fly && walkModel(e.mesh,dt,e.st.stun<=0 && e.kb.lengthSq()<4)) e.pos.y=0;
    if (ud.wings) { const f = Math.sin(S.clock * 22 + e.wob) * 0.7; ud.wings[0].rotation.z = f; ud.wings[1].rotation.z = -f; }
    if (ud.legs?.length) {
      const distance=Math.hypot(e.pos.x-(e.lastLegX ?? e.pos.x),e.pos.z-(e.lastLegZ ?? e.pos.z));
      e.lastLegX=e.pos.x; e.lastLegZ=e.pos.z;
      const stepping=distance>dt*.035 && distance<dt*20;
      if (stepping) e.legPhase=(e.legPhase || 0)+distance*4/e.baseScale;
      const blend=1-Math.exp(-16*dt);
      for (const leg of ud.legs) {
        const phase=(e.legPhase || 0)+leg.userData.ph;
        leg.rotation.y+=(leg.userData.base+(stepping ? Math.sin(phase)*.27 : 0)-leg.rotation.y)*blend;
        leg.userData.restY ??= leg.position.y;
        leg.position.y+=(leg.userData.restY+(stepping ? .09*Math.max(0,Math.cos(phase)) : 0)-leg.position.y)*blend;
      }
    }
    if (ud.spinG) ud.spinG.rotation.y += dt * 3;
    if (ai === 'boss') {
      const h = ud.hands; e.slamT = Math.max(0, (e.slamT || 0) - dt);
      h.forEach((m, i) => { m.position.y = 2.2 + Math.sin(S.clock * 2.4 + i * 2) * 0.3 + e.slamT * 1.5; });
      ud.aura.rotation.y += dt;
    }
    if (ud.orb) ud.orb.position.y = (e.type === 'di' ? 1.0 : 1.15) + Math.sin(S.clock * 4 + e.walk) * 0.08;
    const warn = (e.technique && !e.technique.recover) || e.wind > 0 || e.state === 'aim' || e.fuse !== undefined || (e.act && e.act.st === 'aim');
    if (ud.veil) {
      const opacity=warn || e.st.stun>0 || e.flash>0 ? .92 : .21+.09*(.5+.5*Math.sin(S.clock*2.2+e.wob));
      ud.veil.opacity=opacity;
    }
    for (const o of e.mats) {
      if (e.flash > 0) { o.m.emissive.setHex(0xffffff); o.m.emissiveIntensity = 0.9; }
      else if (warn) { o.m.emissive.setHex(0xff2010); o.m.emissiveIntensity = 0.7; }
      else if (e.st.chill > 0) { o.m.emissive.setHex(0x2a7cff); o.m.emissiveIntensity = 0.5; }
      else if (e.inv > 0) { o.m.emissive.setHex(0x9a4aff); o.m.emissiveIntensity = 0.8; }
      else { o.m.emissive.setHex(o.e); o.m.emissiveIntensity = o.i; }
    }
    e.flash -= dt;
  }
  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i]; if (a.dead || a.spawnT > 0) continue;
    for (let j = i + 1; j < enemies.length; j++) {
      const b = enemies[j]; if (b.dead || b.spawnT > 0) continue;
      const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), m = a.r + b.r;
      if (d < m && d > 1e-3) { const p = (m - d) / 2, ux = dx / d, uz = dz / d, wa = isBoss(a) ? 0.1 : 1, wb = isBoss(b) ? 0.1 : 1; a.pos.x -= ux * p * wa; a.pos.z -= uz * p * wa; b.pos.x += ux * p * wb; b.pos.z += uz * p * wb; }
    }
    for (const pl of players) {
      if (pl.leap) continue;
      const dx = pl.pos.x - a.pos.x, dz = pl.pos.z - a.pos.z, d = Math.hypot(dx, dz), m = a.r + pl.r;
      if (d < m && d > 1e-3) { const p = m - d; const wp = isBoss(a) ? 1 : 0.3; pl.pos.x += dx / d * p * wp; pl.pos.z += dz / d * p * wp; a.pos.x -= dx / d * p * (1 - wp); a.pos.z -= dz / d * p * (1 - wp); }
    }
  }
  for (let i = enemies.length - 1; i >= 0; i--) { const e = enemies[i]; if (e.dead && e.dying <= 0) { scene.remove(e.mesh); enemies.splice(i, 1); } }
}

