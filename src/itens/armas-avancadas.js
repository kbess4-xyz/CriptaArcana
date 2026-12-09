/* =====================================================================
   RAMOS NOVOS DE ARMA (c e d): 2 por herói, cada um com 2 evoluções.
   Mecânicas que nenhuma outra arma tem: satélites, furacão, redemoinho, eco fantasma,
   espinhos que prendem, falcão companheiro, elos que dividem o dano e bastião.
   Nenhum deles aplica a magia arcana: a Ruptura vem só da runa arcana.
   ===================================================================== */
Object.assign(ICONS, {
  tornado: '<path d="M6 8h36l-6 7H12zM12 20h26l-5 6H17zM17 31h16l-4 5h-8zM21 40h8l-2 4h-4z" fill="#bfeaff"/><path d="M10 12h28M16 23h20M20 34h12" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
  orbit: '<circle cx="24" cy="24" r="6" fill="#ffd27a"/><ellipse cx="24" cy="24" rx="19" ry="8" fill="none" stroke="#c37bff" stroke-width="2.5"/><circle cx="43" cy="24" r="3.5" fill="#e0c8ff"/><circle cx="5" cy="24" r="3.5" fill="#e0c8ff"/><circle cx="24" cy="16" r="3" fill="#e0c8ff"/>',
  echo: '<path d="M6 30l8-14 6 6 8-12" stroke="#9ad0ff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/><path d="M14 38l8-14 6 6 8-12" stroke="#e8fbff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  thorn: '<path d="M4 42h40" stroke="#5a8a3a" stroke-width="3"/><path d="M8 42l4-18 4 18M18 42l5-30 5 30M30 42l4-22 4 22" fill="#7ad84a" stroke="#2a5a1a" stroke-width="1.5"/>',
  hawk: '<path d="M4 20c10-4 14 0 20 8 6-8 10-12 20-8-6 2-8 6-10 14l-10 6-10-6c-2-8-4-12-10-14z" fill="#c8a070"/><path d="M24 28l-3 10h6z" fill="#8a5a2a"/><circle cx="24" cy="22" r="3" fill="#fff6d0"/><path d="M24 24l2 3h-4z" fill="#ffd27a"/>',
  link: '<circle cx="14" cy="24" r="9" fill="none" stroke="#9ad0ff" stroke-width="5"/><circle cx="34" cy="24" r="9" fill="none" stroke="#e8fbff" stroke-width="5"/><path d="M20 24h8" stroke="#ff7a8a" stroke-width="4"/>'
});
const BRANCH_KEYS = ['a', 'b', 'c', 'd'];
Object.assign(WEAPON_TREE.kael.br, {
  c: { n: 'Ramo dos Satélites', icon: 'orbit', look: 'b', tint: 0xffd27a, d: 'Orbes giram em volta de você e cortam quem chegar perto.', tiers: [
    { n: 'Cajado Orbital', d: 'Dois orbes giram em volta de você e ferem quem tocar. O disparo é um projétil simples.', dmg: 9, cd: 0.4, nb: 'sat', sats: 2, satD: 9, satR: 2.4 },
    { n: 'Cajado da Constelação', d: 'Quatro orbes, em órbita mais larga e mais fortes. Bom para quem luta cercado.', dmg: 10, cd: 0.38, nb: 'sat', sats: 4, satD: 12, satR: 3.1 }] },
  d: { n: 'Ramo do Furacão', icon: 'tornado', look: 'a', tint: 0xbfeaff, d: 'Cria furacões lentos que puxam e cortam os monstros.', tiers: [
    { n: 'Cajado do Vendaval', d: 'Dispara uma lufada que vira um redemoinho. Ele anda devagar, puxa os monstros e os corta por 3 segundos.', dmg: 8, cd: 0.95, nb: 'twister', tr: 1.9, tT: 3, tD: 5 },
    { n: 'Cajado do Furacão', d: 'Furacões maiores, mais longos e que arremessam quem ficar no centro. Até 3 ao mesmo tempo.', dmg: 9, cd: 0.9, nb: 'twister', tr: 2.5, tT: 4, tD: 7, max: 3 }] }
});
Object.assign(WEAPON_TREE.nyra.br, {
  c: { n: 'Ramo do Redemoinho', icon: 'tempest', look: 'a', tint: 0xcff8ff, d: 'O terceiro golpe vira um giro cortante em volta dela.', tiers: [
    { n: 'Espada do Redemoinho', d: 'O terceiro golpe faz Nyra girar por 1 segundo, ferindo e empurrando todos em volta.', dmg: 11, third: 14, cd: 0.27, nb: 'spin', spinT: 1.0, spinD: 7 },
    { n: 'Espada do Furacão', d: 'Giro de 1,5 segundo, com raio maior e que puxa os monstros para perto.', dmg: 12, third: 15, cd: 0.26, nb: 'spin', spinT: 1.5, spinD: 9, spinR: 3.1, pull: true }] },
  d: { n: 'Ramo do Eco', icon: 'echo', look: 'b', tint: 0x9ad0ff, d: 'Cada golpe é repetido por um fantasma instantes depois.', tiers: [
    { n: 'Espada do Eco', d: 'Cada golpe é repetido por um eco fantasma 0,45 segundo depois, com 60% do dano.', dmg: 12, third: 19, cd: 0.3, nb: 'echo', echoes: [[0.45, 0.6]] },
    { n: 'Espada do Eco Triplo', d: 'Dois ecos seguem cada golpe, aos 0,4 e 0,8 segundo. O terceiro golpe ecoa atordoando.', dmg: 13, third: 21, cd: 0.3, nb: 'echo', echoes: [[0.4, 0.65], [0.8, 0.5]], echoStun: true }] }
});
Object.assign(WEAPON_TREE.lira.br, {
  c: { n: 'Ramo dos Espinhos', icon: 'thorn', look: 'b', tint: 0x7ad84a, d: 'Flechas que fincam espinhos no chão e prendem os monstros.', tiers: [
    { n: 'Arco Espinhoso', d: 'Onde a flecha cai, brotam espinhos por 3 segundos. Quem pisa fica bem mais lento e sangra.', dmg: 11, cd: 0.46, nb: 'thorn', pr: 1.5, pT: 3.2, pD: 4, speed: 30 },
    { n: 'Arco da Selva', d: 'Espinhos maiores, mais duradouros e mais fortes. Até 5 áreas ao mesmo tempo.', dmg: 12, cd: 0.44, nb: 'thorn', pr: 2.0, pT: 4.5, pD: 6, max: 5, speed: 32 }] },
  d: { n: 'Ramo do Falcão', icon: 'hawk', look: 'a', tint: 0xc8a070, d: 'Um falcão caça junto com você, mergulhando nos monstros.', tiers: [
    { n: 'Arco do Falcão', d: 'Um falcão mergulha no monstro mais próximo a cada 1,4 segundo. As suas flechas são mais fracas.', dmg: 8, cd: 0.38, nb: 'hawk', hawkD: 15, hawkCd: 1.4, speed: 30 },
    { n: 'Arco do Falcão Real', d: 'O falcão mergulha a cada 0,9 segundo e acerta mais forte, atordoando por um instante.', dmg: 9, cd: 0.36, nb: 'hawk', hawkD: 20, hawkCd: 0.9, stun: 0.4, speed: 32 }] }
});
Object.assign(WEAPON_TREE.toran.br, {
  c: { n: 'Ramo dos Elos', icon: 'link', look: 'b', tint: 0x9ad0ff, d: 'Prende os monstros uns aos outros e divide o dano entre eles.', tiers: [
    { n: 'Martelo dos Elos', d: 'Quem apanha fica ligado por 5 segundos. O dano que um sofre, 35% passa para os outros ligados.', dmg: 22, third: 30, cd: 0.52, nb: 'links', share: 0.35, maxL: 5 },
    { n: 'Martelo da Corrente', d: 'Divide 50% do dano entre até 7 monstros ligados. O terceiro golpe liga todos em volta.', dmg: 24, third: 34, cd: 0.5, nb: 'links', share: 0.5, maxL: 7, wide: true }] },
  d: { n: 'Ramo do Bastião', icon: 'shield', look: 'a', tint: 0xffd86a, d: 'Cada golpe que acerta vira uma barreira de proteção.', tiers: [
    { n: 'Martelo Guardião', d: 'Golpes que acertam dão barreira (até 30). A barreira absorve dano antes da vida.', dmg: 22, third: 31, cd: 0.53, nb: 'guard', gain: 3, cap: 30 },
    { n: 'Martelo do Bastião', d: 'Barreira até 50, e o terceiro golpe solta uma onda que empurra e dá barreira extra.', dmg: 25, third: 36, cd: 0.5, nb: 'guard', gain: 4, cap: 50, bulwark: true }] }
});

/* ---------- zonas no chão: furacão e espinhos ---------- */
const WPOOLS = [];
function addPool(o) {
  const mine = WPOOLS.filter(p => p.owner === o.owner && p.kind === o.kind); if (mine.length >= (o.max || 3)) killPool(mine[0]);
  const col = o.kind === 'thorn' ? 0x6ad83a : 0xcff8ff;
  const m = new THREE.Group(), disc = new THREE.Mesh(discGeo(), fadeMat(col, 0.3)); disc.scale.setScalar(o.r); disc.position.y = 0.07; m.add(disc);
  if (o.kind === 'twister') { const cone = new THREE.Mesh(G('twCone', () => new THREE.ConeGeometry(1, 2.6, 14, 1, true)), fadeMat(0xe8fbff, 0.28)); cone.material.side = THREE.DoubleSide; cone.rotation.x = Math.PI; cone.scale.set(o.r * 0.9, 1, o.r * 0.9); cone.position.y = 1.3; m.add(cone); m.userData.cone = cone; }
  m.position.set(o.x, 0, o.z); scene.add(m);
  WPOOLS.push({ ...o, m, tick: 0 });
}
function killPool(p) { scene.remove(p.m); p.m.traverse(o => { if (o.material) o.material.dispose(); }); WPOOLS.splice(WPOOLS.indexOf(p), 1); }
function updPools(dt) {
  if (WPOOLS.map !== MAP) { while (WPOOLS.length) killPool(WPOOLS[0]); WPOOLS.map = MAP; }
  for (let i = WPOOLS.length - 1; i >= 0; i--) {
    const p = WPOOLS[i]; p.life -= dt; p.tick -= dt;
    if (p.kind === 'twister') {
      if (p.vx && !blocked(p.x + p.vx * dt, p.z + p.vz * dt, 0.4)) { p.x += p.vx * dt; p.z += p.vz * dt; } else { p.vx = p.vz = 0; }
      p.m.position.set(p.x, 0, p.z); p.m.userData.cone.rotation.y += dt * 9;
      const a = S.clock * 9; for (let k = 0; k < 2; k++) { const h = Math.random(), r = p.r * (0.3 + 0.7 * h); emit(p.x + Math.sin(a + k * 3 + h * 6) * r, 0.2 + h * 2.2, p.z + Math.cos(a + k * 3 + h * 6) * r, k ? 0xffffff : 0xbfeaff, 1, { speed: 0.3, up: 0.3, life: 0.35, size: 0.45, grav: 0 }); }
      for (const e of enemies) {
        if (e.dead || e.spawnT > 0 || isBoss(e)) continue;
        const dx = p.x - e.pos.x, dz = p.z - e.pos.z, l = Math.hypot(dx, dz);
        if (l < p.r * 1.7 && l > 0.4) { e.pos.x += dx / l * 3.8 * dt; e.pos.z += dz / l * 3.8 * dt; }
      }
    } else if (Math.random() < dt * 6) emit(p.x + rand(-p.r, p.r) * 0.7, 0.2, p.z + rand(-p.r, p.r) * 0.7, 0x8aff5a, 1, { speed: 0.3, up: 1.4, life: 0.5, size: 0.5, grav: 0 });
    p.m.children[0].material.opacity = 0.3 * Math.min(1, p.life / 0.5);
    if (p.kind === 'thorn') for (const e of enemies) if (!e.dead && e.spawnT <= 0 && d2(e.pos, p) < (p.r + e.r) ** 2) e.thornT = 0.3;
    if (p.tick <= 0) {
      p.tick = p.kind === 'twister' ? 0.3 : 0.5;
      for (const e of enemies) if (!e.dead && e.spawnT <= 0 && d2(e.pos, p) < (p.r + e.r) ** 2) hurtEnemy(e, p.dmg, { color: p.kind === 'twister' ? '#e8fbff' : '#9aff6a', knock: p.kind === 'twister' && p.toss && d2(e.pos, p) < 1.2 ** 2 ? 1.4 : 0, from: p });
    }
    if (p.life <= 0) killPool(p);
  }
  for (const e of enemies) if (e.thornT > 0) e.thornT -= dt;
  for (const pl of players) { P = pl; updWeaponExtras(pl, dt); }
}

/* ---------- partes que rodam o tempo todo: satélites, giro, falcão, elos ---------- */
function updWeaponExtras(pl, dt) {
  const W = pl.dead ? null : weaponOf(pl);
  /* satélites */
  const want = W && W.nb === 'sat' ? W.sats : 0;
  if (pl._sat && pl._sat.n !== want) { scene.remove(pl._sat.g); pl._sat = null; }
  if (want && !pl._sat) { const g = new THREE.Group(); for (let k = 0; k < want; k++) g.add(new THREE.Mesh(G('satO', () => new THREE.SphereGeometry(0.26, 12, 10)), BM(k % 2 ? 0xffd27a : 0xe0c8ff))); scene.add(g); pl._sat = { g, n: want, a: 0 }; }
  if (pl._sat) {
    const s = pl._sat; s.a += dt * 2.7; const R = W.satR;
    s.g.children.forEach((o, k) => { const a = s.a + k / want * TAU; o.position.set(pl.pos.x + Math.sin(a) * R, 1.05 + Math.sin(a * 2) * 0.15, pl.pos.z + Math.cos(a) * R); if (Math.random() < dt * 8) emit(o.position.x, o.position.y, o.position.z, 0xffd27a, 1, { speed: 0.3, up: 0.2, life: 0.3, size: 0.4, grav: 0 }); });
    for (const e of enemies) {
      if (e.dead || e.spawnT > 0) continue; e.satT = (e.satT || 0) - dt; if (e.satT > 0) continue;
      for (const o of s.g.children) if (Math.hypot(o.position.x - e.pos.x, o.position.z - e.pos.z) < e.r + 0.55) { e.satT = 0.55; hurtEnemy(e, W.satD, { knock: 0.5, from: pl.pos, color: '#ffd27a' }); break; }
    }
  }
  /* giro da Nyra */
  if (pl.spinT > 0) {
    pl.spinT -= dt; pl.spinK -= dt; if (pl.spinT <= 0) pl.spinSp = null; pl.spinA = (pl.spinA || 0) + dt * 18;
    const R = pl.spinSp ? pl.spinSp.r : (W && W.spinR || 2.5);
    if (pl.spinK <= 0) {
      pl.spinK = 0.16;
      aoe(pl.pos.x, pl.pos.z, R, pl.spinSp ? pl.spinSp.d : (W ? W.spinD : 7), { knock: 0.9, from: pl.pos, color: '#e8fbff' }); ringFx(pl.pos.x, pl.pos.z, 0xcff8ff, R, 0.2);
      if (W && W.pull) for (const e of enemies) if (!e.dead && e.spawnT <= 0 && !isBoss(e)) { const dx = pl.pos.x - e.pos.x, dz = pl.pos.z - e.pos.z, l = Math.hypot(dx, dz); if (l < R * 1.8 && l > 1) { e.pos.x += dx / l * 0.6; e.pos.z += dz / l * 0.6; } }
    }
    for (let k = 0; k < 3; k++) { const a = pl.spinA + k * 2.1; emit(pl.pos.x + Math.sin(a) * R * 0.8, 0.9, pl.pos.z + Math.cos(a) * R * 0.8, 0xe8fbff, 1, { speed: 0.2, up: 0.2, life: 0.25, size: 0.55, grav: 0 }); }
  }
  /* falcão da Lira */
  const hawk = W && W.nb === 'hawk';
  if (!hawk && pl._hawk) { scene.remove(pl._hawk.g); pl._hawk = null; }
  if (hawk && !pl._hawk) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(G('hkB', () => new THREE.SphereGeometry(0.22, 10, 8)), BM(0xc8a070)); body.scale.set(1, 0.8, 1.6); g.add(body);
    const wings = [-1, 1].map(s => { const w = new THREE.Mesh(G('hkW', () => new THREE.BoxGeometry(0.7, 0.04, 0.3)), BM(0x8a5a2a)); w.position.x = s * 0.4; g.add(w); return w; });
    scene.add(g); pl._hawk = { g, wings, st: 'idle', cd: 1, a: 0, x: pl.pos.x, z: pl.pos.z, y: 2.4, tgt: null };
  }
  if (pl._hawk) {
    const h = pl._hawk; h.a += dt; h.cd -= dt;
    const flap = Math.sin(S.clock * 22) * 0.6; h.wings[0].rotation.z = flap; h.wings[1].rotation.z = -flap;
    let tx, tz, ty, sp = 13;
    if (h.st === 'idle') {
      tx = pl.pos.x + Math.sin(h.a * 2.2) * 2.2; tz = pl.pos.z + Math.cos(h.a * 2.2) * 2.2; ty = 2.4;
      if (h.cd <= 0) { const t = nearestEnemy(pl.pos.x, pl.pos.z, 14); if (t) { h.tgt = t; h.st = 'dive'; } }
    } else if (h.st === 'dive') {
      const t = h.tgt; if (!t || t.dead) { h.st = 'idle'; h.cd = 0.3; tx = pl.pos.x; tz = pl.pos.z; ty = 2.4; }
      else { tx = t.pos.x; tz = t.pos.z; ty = 1.0; sp = 26; if (Math.hypot(h.x - tx, h.z - tz) < t.r + 0.6) { hurtEnemy(t, W.hawkD, { knock: 0.8, from: h, color: '#ffd27a' }); if (W.stun) applyStatus(t, 'stun', W.stun); emit(t.pos.x, 1, t.pos.z, 0xffd27a, 12, { speed: 3, up: 2, life: 0.3, size: 0.5 }); h.st = 'idle'; h.cd = W.hawkCd; } }
    }
    if (tx !== undefined) { const dx = tx - h.x, dz = tz - h.z, l = Math.hypot(dx, dz) || 1, st = Math.min(l, sp * dt); h.x += dx / l * st; h.z += dz / l * st; h.y += (ty - h.y) * Math.min(1, dt * 8); g_face(h, dx, dz); }
    h.g.position.set(h.x, h.y, h.z);
  }
  /* elos do Toran */
  for (const e of enemies) if (e.linkT > 0) { e.linkT -= dt; if (e.dead) e.linkT = 0; else if (Math.random() < dt * 5) emit(e.pos.x, 0.4 + Math.random(), e.pos.z, 0x9ad0ff, 1, { speed: 0.3, up: 0.6, life: 0.4, size: 0.35, grav: 0 }); }
}
function g_face(h, dx, dz) { if (Math.abs(dx) + Math.abs(dz) > 0.01) h.g.rotation.y = Math.atan2(dx, dz); }

/* dano compartilhado entre monstros ligados (Martelo dos Elos) */
const _hurtEnemy = hurtEnemy;
hurtEnemy = function (e, dmg, o = {}) {
  _hurtEnemy(e, dmg, o);
  if (!(e.linkT > 0) || o.link || !e.linkOwner || dmg < 3) return;
  const W = e.linkOwner.dead ? null : weaponOf(e.linkOwner); if (!W || W.nb !== 'links') return;
  for (const q of enemies) if (q !== e && !q.dead && q.spawnT <= 0 && q.linkT > 0 && q.linkOwner === e.linkOwner) _hurtEnemy(q, dmg * W.share, { link: true, color: '#9ad0ff' });
};
function linkEnemies(pl, list, W) {
  for (const h of list) if (!h.dead && !isBoss(h)) { h.linkT = 5; h.linkOwner = pl; }
  const act = enemies.filter(q => !q.dead && q.linkT > 0 && q.linkOwner === pl);
  while (act.length > W.maxL) { const q = act.shift(); q.linkT = 0; }
}

/* ---------- ataques básicos ---------- */
const NB = {
  sat(W) { const [dx, dz] = aimDir(); fireBasic({ speed: 22, dmg: W.dmg, color: 0xffe0a0, trail: 0xffb030, size: 0.22, life: 0.8 }, dx, dz); P.castT = 0.15; },
  twister(W) {
    const [dx, dz] = aimDir(), pl = P;
    fireBasic({ speed: 15, dmg: W.dmg, color: 0xe8fbff, trail: 0x9fe3ff, size: 0.26, life: 0.6,
      onEnd: p => { if (p.child) return; const a = Math.atan2(p.vx, p.vz); addPool({ owner: pl, kind: 'twister', x: p.x, z: p.z, vx: Math.sin(a) * 2.2, vz: Math.cos(a) * 2.2, r: W.tr, life: W.tT, dmg: W.tD, max: W.max || 2, toss: !!W.max }); } }, dx, dz);
    P.castT = 0.2;
  },
  spin(W) {
    P.combo = (P.combo + 1) % 3; const third = P.combo === 0;
    const [dx, dz, a0] = meleeWeapon(third ? 3.0 : 2.6, 0.85, () => third ? W.third : W.dmg, { knock: third ? 1.6 : 0.6, color: '#e8fbff' });
    for (let i = 0; i < (third ? 16 : 9); i++) { const a = a0 + rand(-0.8, 0.8), r = rand(0.8, 2.6); emit(P.pos.x + Math.sin(a) * r, 1, P.pos.z + Math.cos(a) * r, i % 2 ? 0xffffff : 0x9fe3ff, 1, { speed: 1, up: 1, life: 0.25, size: 0.5, grav: 0 }); }
    if (third) { P.spinT = W.spinT; P.spinK = 0; P.spinSp = null; shake(0.12); }
    P.kb.x += dx * 3; P.kb.z += dz * 3; P.punch = 0.12; P.punchSide = P.combo % 2;
  },
  echo(W) {
    P.combo = (P.combo + 1) % 3; const third = P.combo === 0;
    const [dx, dz, a0] = meleeWeapon(third ? 3.0 : 2.7, 0.85, () => third ? W.third : W.dmg, { knock: third ? 1.8 : 0.6, status: third ? 'stun' : null, dur: 0.8, color: '#e8fbff' });
    const base = third ? W.third : W.dmg, px = P.pos.x, pz = P.pos.z, pl = P;
    for (const [t, k] of W.echoes) later(t, () => {
      if (pl.dead) return; const ex = px + dx * 1.2, ez = pz + dz * 1.2;
      aoe(ex, ez, 2.0, Math.round(base * k), { knock: 0.5, from: { x: px, z: pz }, color: '#9ad0ff' }); if (third && W.echoStun) for (const e of enemies) if (!e.dead && e.spawnT <= 0 && d2(e.pos, { x: ex, z: ez }) < (2 + e.r) ** 2) applyStatus(e, 'stun', 0.6);
      ringFx(ex, ez, 0x9ad0ff, 2.0, 0.25); emit(ex, 1, ez, 0xbfe6ff, 14, { speed: 2.5, up: 2, life: 0.3, size: 0.55 });
    });
    for (let i = 0; i < 10; i++) { const a = a0 + rand(-0.8, 0.8), r = rand(0.8, 2.6); emit(P.pos.x + Math.sin(a) * r, 1, P.pos.z + Math.cos(a) * r, 0x9ad0ff, 1, { speed: 1, up: 1, life: 0.25, size: 0.5, grav: 0 }); }
    P.kb.x += dx * 4; P.kb.z += dz * 4; P.punch = 0.12; P.punchSide = P.combo % 2;
  },
  thorn(W) {
    const [dx, dz] = aimDir(), pl = P;
    fireBasic({ speed: W.speed, dmg: W.dmg, color: 0xc8ff9a, trail: 0x4a9a2a, size: 0.16, arrow: true, life: 0.75,
      onEnd: p => { if (p.child) return; addPool({ owner: pl, kind: 'thorn', x: p.x, z: p.z, r: W.pr, life: W.pT, dmg: W.pD, max: W.max || 4 }); } }, dx, dz);
    P.castT = 0.12;
  },
  hawk(W) { const [dx, dz] = aimDir(); fireBasic({ speed: W.speed, dmg: W.dmg, color: 0xffe0b0, trail: 0xc8a070, size: 0.15, arrow: true, life: 0.85, pierce: 0 }, dx, dz); P.castT = 0.12; },
  links(W) {
    P.combo = (P.combo + 1) % 3; const third = P.combo === 0;
    const [dx, dz, a0, hits] = meleeWeapon(3.1, 1.0, () => third ? W.third : W.dmg, { knock: third ? 1.6 : 0.8, color: '#bfe0ff' });
    let list = hits; if (third && W.wide) list = enemies.filter(e => !e.dead && e.spawnT <= 0 && d2(e.pos, P.pos) < 4.2 ** 2);
    linkEnemies(P, list, W);
    for (let i = 0; i < 12; i++) { const a = a0 + rand(-1, 1), r = rand(1, 3); emit(P.pos.x + Math.sin(a) * r, 0.9, P.pos.z + Math.cos(a) * r, i % 2 ? 0xdfe8f0 : 0x9ad0ff, 1, { speed: 1, up: 1, life: 0.25, size: 0.5, grav: 0 }); }
    if (third && W.wide) ringFx(P.pos.x, P.pos.z, 0x9ad0ff, 4.2, 0.3);
    P.punch = 0.22;
  },
  guard(W) {
    P.combo = (P.combo + 1) % 3; const third = P.combo === 0, pl = P;
    const [dx, dz, a0, hits] = meleeWeapon(3.1, 1.0, () => third ? W.third : W.dmg, { knock: third ? 1.8 : 0.9, color: '#ffe08a' });
    if (hits.length) { pl.barrier = Math.min(W.cap, (pl.barrier || 0) + W.gain * Math.min(3, hits.length)); pl.barrierT = Math.max(pl.barrierT || 0, 6); }
    if (third && W.bulwark) { aoe(pl.pos.x, pl.pos.z, 3, 14, { knock: 2.4, color: '#ffe08a' }); ringFx(pl.pos.x, pl.pos.z, 0xffd86a, 3); pl.barrier = Math.min(W.cap, (pl.barrier || 0) + 8); pl.barrierT = Math.max(pl.barrierT || 0, 6); shake(0.15); }
    for (let i = 0; i < 12; i++) { const a = a0 + rand(-1, 1), r = rand(1, 3); emit(pl.pos.x + Math.sin(a) * r, 0.9, pl.pos.z + Math.cos(a) * r, i % 2 ? 0xfff0b0 : 0xffd86a, 1, { speed: 1, up: 1, life: 0.25, size: 0.5, grav: 0 }); }
    P.punch = 0.22;
  }
};
for (const ch of ['kael', 'nyra', 'lira', 'toran']) {
  const old = CAST[ch].basic;
  CAST[ch].basic = function () { const W = weaponOf(P); if (W.nb && NB[W.nb]) return NB[W.nb](W); return old.call(this); };
}

/* modelo das armas novas: o modelo de um ramo antigo, tingido com a cor do ramo novo */
const _branchWeapon = branchWeapon;
branchWeapon = function (char, t, b) {
  const B = WEAPON_TREE[char].br[b];
  if (!B || !B.look) return _branchWeapon(char, t, b);
  const res = _branchWeapon(char, t, B.look), tint = new THREE.Color(B.tint);
  res.g.traverse(o => {
    if (!o.isMesh || !o.material) return;
    const m = o.material.clone();
    if (m.isMeshBasicMaterial) m.color.copy(tint).lerp(new THREE.Color(0xffffff), 0.25);
    else { m.color.lerp(tint, 0.6); if (m.emissive) { m.emissive.copy(tint); m.emissiveIntensity = Math.max(m.emissiveIntensity || 0, 0.25); } }
    o.material = m;
  });
  return res;
};
