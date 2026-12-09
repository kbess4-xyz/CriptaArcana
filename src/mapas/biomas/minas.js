/* ---------- Minas Abandonadas (capítulo 2) ----------
   Mecânica: carrinhos de mina descem os trilhos durante o combate. O trilho pisca em laranja antes.
   O carrinho atropela heróis e inimigos. */
(() => {
  const MI = { rails: [], carts: [], cartT: 3, rubble: [], moundM: null, rockM: null, dynM: null };
  const MI_LIGHT = [0xffd2a0, 0x1c1410, 0.62, 0xffbf80, 1.05, 0x0a0705];
  const MI_LIGHT_ORE = [0xffe0a0, 0x221a10, 0.66, 0xffd080, 1.1, 0x0c0905];
  const MI_LIGHT_BOSS = [0xe0b0ff, 0x1c1018, 0.6, 0xffa070, 1.0, 0x0c0610];
  const miShared = () => {
    if (MI.rockM) return;
    MI.rockM = std(0x6a5a4c, { roughness: 0.95, flatShading: true }); keepMats.add(MI.rockM);
    MI.moundM = std(0x4a3a2c, { roughness: 1, flatShading: true }); keepMats.add(MI.moundM);
    MI.dynM = std(0xc8282a, { roughness: 0.6 }); keepMats.add(MI.dynM);
  };

  /* ---------- modelos ---------- */
  function minesKobold(dyn) {
    const g = new THREE.Group(), sk = std(dyn ? 0xa8462a : 0xc86a30, { roughness: 0.7 }), belly = std(0xe6b884), dark = std(0x3a2a22), helm = std(0xd8b040, { metalness: 0.5, roughness: 0.4 });
    for (const s of [-1, 1]) {
      part(g, gaitGeometry('leg','miKLeg', () => new THREE.CylinderGeometry(0.08, 0.1, 0.5, 6)), sk, s * 0.15, 0.25, 0);
      part(g, gaitGeometry('foot','miKFoot', () => new THREE.BoxGeometry(0.16, 0.08, 0.26)), dark, s * 0.15, 0.04, 0.05);
      const a = part(g, G('miKArm', () => new THREE.CylinderGeometry(0.06, 0.07, 0.45, 6)), sk, s * 0.32, 0.85, 0.08); a.rotation.x = -0.5; a.rotation.z = s * 0.25;
      part(g, G('miKEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0xffe040), s * 0.1, 1.33, 0.2);
      const ear = part(g, G('miKEar', () => new THREE.ConeGeometry(0.06, 0.22, 4)), sk, s * 0.2, 1.3, -0.08); ear.rotation.z = -s * 1.1;
    }
    part(g, G('miKBody', () => new THREE.CapsuleGeometry(0.24, 0.36, 4, 10)), sk, 0, 0.82, 0);
    const bl = part(g, G('miKBelly', () => new THREE.SphereGeometry(0.2, 10, 8)), belly, 0, 0.8, 0.12); bl.scale.set(1, 1.3, 0.6);
    part(g, G('miKHead', () => new THREE.SphereGeometry(0.23, 12, 10)), sk, 0, 1.27, 0.03);
    part(g, G('miKSnout', () => new THREE.BoxGeometry(0.2, 0.13, 0.28)), sk, 0, 1.2, 0.27);
    const tail = part(g, G('miKTail', () => new THREE.ConeGeometry(0.1, 0.75, 6)), sk, 0, 0.45, -0.42); tail.rotation.x = -2.1;
    if (!dyn) {
      part(g, G('miKHelm', () => new THREE.SphereGeometry(0.26, 12, 8, 0, TAU, 0, Math.PI / 2)), helm, 0, 1.36, 0.02);
      const brim = part(g, G('miKBrim', () => new THREE.TorusGeometry(0.26, 0.035, 6, 16)), helm, 0, 1.37, 0.02); brim.rotation.x = Math.PI / 2;
      part(g, G('miKLamp', () => new THREE.SphereGeometry(0.07, 8, 6)), BM(0xfff0a0), 0, 1.5, 0.24);
      const pk = new THREE.Group(); pk.position.set(0.36, 0.75, 0.3); pk.rotation.x = -0.9; g.add(pk);
      part(pk, G('miPickH', () => new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5)), std(0x6a4426), 0, 0.3, 0);
      const ph = part(pk, G('miPickT', () => new THREE.BoxGeometry(0.62, 0.07, 0.07)), std(0x9aa0a8, { metalness: 0.8, roughness: 0.3 }), 0, 0.72, 0); ph.rotation.z = 0.12;
    } else {
      const band = part(g, G('miKBand', () => new THREE.TorusGeometry(0.22, 0.05, 6, 14)), std(0xd02a2a), 0, 1.36, 0.02); band.rotation.x = Math.PI / 2 - 0.25;
      for (let k = 0; k < 4; k++) { const st = part(g, G('miDynS', () => new THREE.CylinderGeometry(0.045, 0.045, 0.42, 6)), std(0xd03030), -0.12 + k * 0.08, 0.95, -0.27); st.rotation.z = 0.1 * (k - 1.5); }
      part(g, G('miKBag', () => new THREE.BoxGeometry(0.38, 0.12, 0.08)), dark, 0, 0.95, -0.22);
      const hs = part(g, G('miDynH', () => new THREE.CylinderGeometry(0.05, 0.05, 0.36, 6)), std(0xd03030), 0.36, 1.05, 0.3); hs.rotation.x = 0.4;
      g.userData.orb = part(g, G('miDynF', () => new THREE.SphereGeometry(0.07, 6, 6)), BM(0xffd060), 0.36, 1.25, 0.36);
    }
    return g;
  }
  function minesMole() {
    const g = new THREE.Group(), fur = std(0x5a4a58, { roughness: 0.95 }), claw = std(0xe8dcc8), nose = std(0xff8aa8, { emissive: 0x802040, emissiveIntensity: 0.3 });
    const b = part(g, G('miMBody', () => new THREE.SphereGeometry(0.62, 14, 10)), fur, 0, 0.62, -0.1); b.scale.set(1, 0.85, 1.3);
    part(g, G('miMHead', () => new THREE.SphereGeometry(0.36, 12, 10)), fur, 0, 0.62, 0.68);
    const sn = part(g, G('miMSnout', () => new THREE.ConeGeometry(0.2, 0.4, 10)), fur, 0, 0.58, 1.02); sn.rotation.x = Math.PI / 2;
    part(g, G('miMNose', () => new THREE.SphereGeometry(0.1, 8, 6)), nose, 0, 0.58, 1.22);
    for (const s of [-1, 1]) {
      part(g, G('miMEye', () => new THREE.SphereGeometry(0.04, 6, 6)), BM(0xff5060), s * 0.15, 0.76, 0.95);
      const arm = part(g, G('miMArm', () => new THREE.BoxGeometry(0.22, 0.2, 0.45)), fur, s * 0.55, 0.35, 0.55); arm.rotation.y = s * 0.4;
      for (let k = 0; k < 3; k++) { const c = part(g, G('miMClaw', () => new THREE.ConeGeometry(0.05, 0.3, 5)), claw, s * (0.55 + (k - 1) * 0.09) + s * 0.12, 0.25, 0.85); c.rotation.x = Math.PI / 2 + 0.3; }
      part(g, G('miMFoot', () => new THREE.BoxGeometry(0.2, 0.14, 0.3)), fur, s * 0.35, 0.08, -0.6);
    }
    return g;
  }
  function minesGolem() {
    const g = new THREE.Group(), rock = std(0x4e4844, { roughness: 0.95, flatShading: true }), ore = std(0xffc040, { emissive: 0xff9a10, emissiveIntensity: 1.1, roughness: 0.3, metalness: 0.4, flatShading: true });
    for (const s of [-1, 1]) {
      part(g, gaitGeometry('leg','miGLeg', () => new THREE.BoxGeometry(0.42, 0.7, 0.45)), rock, s * 0.36, 0.35, 0);
      const a = part(g, G('miGArm', () => new THREE.DodecahedronGeometry(0.36)), rock, s * 0.95, 1.25, 0.15); a.scale.set(1, 1.6, 1);
      part(g, G('miGFist', () => new THREE.DodecahedronGeometry(0.4)), rock, s * 1.05, 0.55, 0.3);
      part(g, G('miGEye', () => new THREE.SphereGeometry(0.06, 6, 6)), BM(0xffd040), s * 0.13, 1.92, 0.4);
      const o = part(g, G('miGOreS', () => new THREE.OctahedronGeometry(0.17)), ore, s * 1.1, 1.75, 0); o.scale.set(1, 2, 1); o.rotation.z = -s * 0.5;
    }
    const t = part(g, G('miGBody', () => new THREE.DodecahedronGeometry(0.78)), rock, 0, 1.3, -0.05); t.scale.set(1.15, 1, 0.9);
    part(g, G('miGHead', () => new THREE.DodecahedronGeometry(0.3)), rock, 0, 1.92, 0.25);
    for (let k = 0; k < 5; k++) { const a = (k / 5 - 0.4) * 2.4; const o = part(g, G('miGOre', () => new THREE.OctahedronGeometry(0.16)), ore, Math.sin(a) * 0.6, 1.8 + Math.cos(a) * 0.2, -0.45); o.scale.set(1, 2.4, 1); o.rotation.set(-0.5, 0, -a * 0.4); }
    part(g, G('miGCore', () => new THREE.OctahedronGeometry(0.2)), BM(0xc070ff), 0, 1.35, 0.68);
    g.scale.setScalar(1.3);
    return g;
  }
  function minesForeman() {
    const g = new THREE.Group(); g.userData.legs = [];
    const rust = std(0x8a4a2a, { metalness: 0.55, roughness: 0.55 }), iron = std(0x3c3a40, { metalness: 0.7, roughness: 0.4 }), brass = std(0xc89a4a, { metalness: 0.8, roughness: 0.3 }), tread = std(0x1e1c1e, { roughness: 0.9 });
    for (const s of [-1, 1]) {
      part(g, G('miFTread', () => new THREE.BoxGeometry(0.8, 1.0, 3.7)), tread, s * 1.4, 0.5, 0);
      for (const z of [-1.2, 0, 1.2]) { const w = part(g, G('miFWheel', () => new THREE.CylinderGeometry(0.42, 0.42, 0.86, 12)), brass, s * 1.4, 0.5, z); w.rotation.z = Math.PI / 2; }
      part(g, G('miFShoul', () => new THREE.SphereGeometry(0.5, 12, 8)), rust, s * 1.25, 2.4, 0.2);
    }
    part(g, G('miFHull', () => new THREE.BoxGeometry(2.3, 1.5, 3.1)), rust, 0, 1.7, -0.1);
    part(g, G('miFBoil', () => new THREE.CylinderGeometry(0.95, 0.95, 1.9, 16)), rust, 0, 3.3, -0.7);
    for (const y of [2.7, 3.9]) { const b = part(g, G('miFBand', () => new THREE.TorusGeometry(0.97, 0.07, 6, 24)), brass, 0, y, -0.7); b.rotation.x = Math.PI / 2; }
    part(g, G('miFChim', () => new THREE.CylinderGeometry(0.22, 0.3, 1.5, 8)), iron, -0.55, 4.8, -1.15);
    const frag = part(g, G('miFFrag', () => new THREE.OctahedronGeometry(0.42)), std(0xc070ff, { emissive: 0x8a2aff, emissiveIntensity: 1.8, flatShading: true }), 0.35, 4.75, -0.45); frag.scale.y = 1.6; g.userData.frag = frag;
    for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.4; part(g, G('miFBar', () => new THREE.CylinderGeometry(0.035, 0.035, 1.5, 4)), iron, 0.35 + Math.sin(a) * 0.5, 4.75, -0.45 + Math.cos(a) * 0.5); }
    part(g, G('miFCap', () => new THREE.CylinderGeometry(0.6, 0.6, 0.12, 10)), iron, 0.35, 5.5, -0.45);
    part(g, G('miFFace', () => new THREE.BoxGeometry(1.9, 1.2, 0.3)), iron, 0, 2.2, 1.5);
    for (let k = 0; k < 4; k++) part(g, G('miFGrill', () => new THREE.BoxGeometry(1.4, 0.06, 0.08)), brass, 0, 1.85 + k * 0.1, 1.67);
    g.userData.eyes = [-1, 1].map(s => { const m = part(g, G('miFEye', () => new THREE.CylinderGeometry(0.2, 0.2, 0.12, 12)), BM(0xffe08a), s * 0.55, 2.45, 1.68); m.rotation.x = Math.PI / 2; return m; });
    const dp = new THREE.Group(); dp.position.set(0, 1.25, 1.65); g.add(dp);
    part(dp, G('miFDrill', () => { const ge = new THREE.ConeGeometry(0.8, 2.6, 12); ge.rotateX(Math.PI / 2); ge.translate(0, 0, 1.3); return ge; }), std(0xc8ccd4, { metalness: 0.8, roughness: 0.25, flatShading: true, emissive: 0x302820, emissiveIntensity: 0.4 }), 0, 0, 0);
    for (let k = 0; k < 3; k++) part(dp, G('miFRidge' + k, () => new THREE.TorusGeometry(0.62 - k * 0.2, 0.07, 6, 16)), brass, 0, 0, 0.45 + k * 0.7).rotation.y = 0.3;
    g.userData.drill = dp;
    g.userData.hands = [-1, 1].map(s => {
      const h = part(g, G('miFHand', () => new THREE.BoxGeometry(0.55, 0.55, 0.9)), rust, s * 1.85, 2.2, 0.7);
      for (const o of [-1, 1]) { const c = part(h, G('miFClaw', () => new THREE.ConeGeometry(0.12, 0.6, 6)), brass, o * 0.15, 0, 0.65); c.rotation.x = Math.PI / 2; c.rotation.y = o * 0.3; }
      const p = part(h, G('miFPist', () => new THREE.CylinderGeometry(0.1, 0.1, 1.2, 6)), iron, -s * 0.15, 0.1, -0.7); p.rotation.x = Math.PI / 2;
      return h;
    });
    bossBase(g, 0xff8a30);
    return g;
  }
  function minesCartMesh() {
    const g = new THREE.Group(), wood = std(0x6a4426, { roughness: 0.85 }), iron = std(0x3a3a40, { metalness: 0.7, roughness: 0.4 });
    part(g, G('miCBody', () => new THREE.BoxGeometry(1.15, 0.75, 1.6)), wood, 0, 0.62, 0);
    for (const z of [-0.6, 0.6]) part(g, G('miCBand', () => new THREE.BoxGeometry(1.2, 0.8, 0.1)), iron, 0, 0.62, z);
    const wheels = [];
    for (const s of [-1, 1]) for (const z of [-0.5, 0.5]) { const w = part(g, G('miCWheel', () => { const ge = new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10); ge.rotateZ(Math.PI / 2); return ge; }), iron, s * 0.6, 0.22, z); wheels.push(w); }
    for (let k = 0; k < 5; k++) part(g, G('miCOre', () => new THREE.DodecahedronGeometry(0.22)), k % 2 ? MI.rockM : BM(0xffc040), (k % 3 - 1) * 0.3, 1.02, (k - 2) * 0.25);
    part(g, G('miCLamp', () => new THREE.SphereGeometry(0.1, 8, 6)), BM(0xffe0a0), 0, 0.85, 0.85);
    g.userData.wheels = wheels; g.visible = false;
    return g;
  }

  /* ---------- carrinhos ---------- */
  function launchCart(rail, warn = 1.5) {
    if (rail.busy) return false;
    const c = MI.carts.find(k => !k.on); if (!c) return false;
    rail.busy = true;
    const rev = rail.oneWay ? false : Math.random() < 0.5;
    const dx = rev ? -rail.dx : rail.dx, dz = rev ? -rail.dz : rail.dz;
    const sx = rev ? rail.x + rail.dx * rail.len : rail.x, sz = rev ? rail.z + rail.dz * rail.len : rail.z;
    c.on = true; c.wait = true; c.rail = rail;
    const st = c.strip; st.visible = true; st.position.set(sx + dx * rail.len / 2, 0.06, sz + dz * rail.len / 2); st.rotation.y = Math.atan2(dx, dz); st.scale.set(1.7, 1, rail.len);
    st.material.map.repeat.set(1, rail.len / 1.6); c.warnT = 0;
    teleLine(sx, sz, dx, dz, rail.len, 2.0, warn, 0xffa030, () => {
      if (!c.on) return;
      c.wait = false; c.strip.visible = false; c.x = sx; c.z = sz; c.dx = dx; c.dz = dz; c.d = 0; c.len = rail.len; c.hit = new Set();
      c.g.visible = true; c.g.position.set(sx, 0, sz); c.g.rotation.y = Math.atan2(dx, dz);
      shake(0.12);
    });
    for (let k = 0; k < 6; k++) emit(sx + dx * 1.2 + rand(-0.6, 0.6), rand(0.8, 2.6), sz + dz * 1.2 + rand(-0.6, 0.6), 0xb09070, 1, { speed: 0.6, up: 0.3, life: 1.2, size: 0.6, grav: 1 });
    hint('mi_cart', 'Dica: trilho piscando em laranja quer dizer carrinho vindo. Ele atropela os inimigos também!');
    return true;
  }
  function updCarts(dt) {
    for (const c of MI.carts) {
      if (c.on && c.wait) { c.warnT += dt; c.strip.material.opacity = 0.35 + 0.35 * Math.abs(Math.sin(c.warnT * 9)); c.strip.material.map.offset.y += dt * 2.5; if (Math.random() < dt * 14) emit(c.strip.position.x + rand(-0.5, 0.5) * (c.rail.dz ? 1 : c.rail.len), 0.2, c.strip.position.z + rand(-0.5, 0.5) * (c.rail.dx ? 1 : c.rail.len), 0xffb040, 1, { speed: 1, up: 1.5, life: 0.35, size: 0.3 }); }
      if (!c.on || c.wait) continue;
      const sp = 15; c.d += sp * dt; c.x += c.dx * sp * dt; c.z += c.dz * sp * dt;
      c.g.position.set(c.x, 0, c.z);
      for (const w of c.g.userData.wheels) w.rotation.x += dt * 30;
      if (Math.random() < dt * 30) emit(c.x - c.dx * 0.7 + rand(-0.5, 0.5), 0.15, c.z - c.dz * 0.7 + rand(-0.5, 0.5), Math.random() < 0.5 ? 0xffc060 : 0xffffff, 1, { speed: 2, up: 1.5, life: 0.3, size: 0.25, grav: -4 });
      eachPlayer(pl => {
        if (c.hit.has(pl) || Math.hypot(pl.pos.x - c.x, pl.pos.z - c.z) > 1.15 + pl.r) return;
        c.hit.add(pl);
        const px = -c.dz, pz = c.dx, side = Math.sign((pl.pos.x - c.x) * px + (pl.pos.z - c.z) * pz) || 1;
        if (hurtPlayer(22, { x: c.x, z: c.z }) === true) { pl.kb.x += (px * side * 13 + c.dx * 7); pl.kb.z += (pz * side * 13 + c.dz * 7); }
      });
      for (const e of enemies) {
        if (e.dead || e.spawnT > 0 || c.hit.has(e) || Math.hypot(e.pos.x - c.x, e.pos.z - c.z) > 1.0 + e.r) continue;
        c.hit.add(e); hurtEnemy(e, isBoss(e) ? 70 : 45, { knock: 3, from: { x: c.x - c.dx * 2, z: c.z - c.dz * 2 }, color: '#ffc060' });
        emit(e.pos.x, 1, e.pos.z, 0xffc060, 14, { speed: 4, up: 3, life: 0.4, size: 0.45 });
        if (isBoss(e)) { shake(0.4); floatText(e.pos.x, e.T.h + 0.8, e.pos.z, 'Atropelado!', '#ffc060', 'big'); }
      }
      if (c.d >= c.len) {
        if (c.rail.bumper) { boom(c.x, c.z, 0xb09070, 20); shake(0.2); }
        c.on = false; c.g.visible = false; c.rail.busy = false;
      }
    }
  }

  /* ---------- toupeira: corre por baixo da terra ---------- */
  function moleBurrow(e) {
    e.burrow = { t: 0, warn: false }; e.spawnT = 99; e.mesh.visible = false; e.wind = 0;
    emit(e.pos.x, 0.3, e.pos.z, 0x8a6a4a, 18, { speed: 3, up: 3, life: 0.6, size: 0.6 });
    const m = new THREE.Mesh(G('miMound', () => new THREE.DodecahedronGeometry(0.6)), MI.moundM); m.scale.set(1, 0.35, 1); m.position.set(e.pos.x, 0, e.pos.z); roomGroup.add(m); e.mound = m;
  }
  function moleEmerge(e) {
    if (e.mound) { roomGroup.remove(e.mound); e.mound = null; }
    if (e.dead) return;
    e.burrow = null; e.mesh.visible = true; e.spawnT = 0.25; e.upT = rand(3, 4.5); e.atk = 0.7;
    emit(e.pos.x, 0.4, e.pos.z, 0x8a6a4a, 30, { speed: 5, up: 6, life: 0.7, size: 0.7, grav: -6 }); ringFx(e.pos.x, e.pos.z, 0xc09060, 2.2); shake(0.15);
    eachPlayer(pl => { if (Math.hypot(pl.pos.x - e.pos.x, pl.pos.z - e.pos.z) < 1.9 + pl.r * 0.5 && hurtPlayer(e.T.dmg + 4, e) === true) { const dx = pl.pos.x - e.pos.x, dz = pl.pos.z - e.pos.z, l = Math.hypot(dx, dz) || 1; pl.kb.x += dx / l * 10; pl.kb.z += dz / l * 10; } });
  }
  function updMoles(dt) {
    for (const e of enemies) {
      if (!e.burrow) continue;
      if (e.dead) { if (e.mound) { roomGroup.remove(e.mound); e.mound = null; } continue; }
      e.spawnT = 99;
      const b = e.burrow; b.t += dt;
      if (!b.warn) {
        const tg = nearestPlayer(e.pos.x, e.pos.z);
        if (tg) { const dx = tg.pos.x - e.pos.x, dz = tg.pos.z - e.pos.z, l = Math.hypot(dx, dz) || 1; e.pos.x += dx / l * 6.5 * dt; e.pos.z += dz / l * 6.5 * dt; collide(e.pos, 0.5); if (l < 1.2 || b.t > 3.2) b.warn = true; }
        else if (b.t > 3.2) b.warn = true;
        if (Math.random() < dt * 22) emit(e.pos.x + rand(-0.4, 0.4), 0.2, e.pos.z + rand(-0.4, 0.4), 0x8a6a4a, 1, { speed: 1.5, up: 2.5, life: 0.5, size: 0.45, grav: -5 });
        if (b.warn) telegraph(e.pos.x, e.pos.z, 1.9, 0.7, 0xc08040, () => moleEmerge(e));
      }
      if (e.mound) { e.mound.position.set(e.pos.x, 0, e.pos.z); e.mound.rotation.y += dt * 3; }
    }
  }

  /* ---------- dinamite ---------- */
  function throwDynamite(e, tx, tz, dmg) {
    const sx = e.pos.x, sz = e.pos.z;
    const st = new THREE.Mesh(G('miDynT', () => new THREE.CylinderGeometry(0.07, 0.07, 0.45, 6)), MI.dynM); st.position.set(sx, 1.3, sz); roomGroup.add(st);
    telegraph(tx, tz, 2.3, 1.15, 0xff7a1a, t => {
      roomGroup.remove(st);
      boom(t.x, t.z, 0xff8a2a, 34); emit(t.x, 0.5, t.z, 0x6a5a4a, 16, { speed: 3, up: 3, life: 1, size: 0.9, grav: 0.5 }); shake(0.25);
      eachPlayer(pl => { if (Math.hypot(pl.pos.x - t.x, pl.pos.z - t.z) < 2.3 + pl.r * 0.5) hurtPlayer(dmg, { x: t.x, z: t.z }); });
      for (const o of enemies) if (!o.dead && o.spawnT <= 0 && !isBoss(o) && Math.hypot(o.pos.x - t.x, o.pos.z - t.z) < 2.3 + o.r) dealDamage(o, 12, '#ffb04a');
    }, k => {
      st.position.set(sx + (tx - sx) * k, 1.3 + Math.sin(Math.PI * k) * 4 - 1.1 * k, sz + (tz - sz) * k); st.rotation.x += 0.3; st.rotation.z += 0.2;
      if (Math.random() < 0.6) emit(st.position.x, st.position.y + 0.2, st.position.z, 0xffd060, 1, { speed: 0.5, up: 0.5, life: 0.25, size: 0.35, grav: 0 });
    });
    hint('mi_dyn', 'Dica: o kobold dinamiteiro avisa onde a dinamite vai cair. Saia do círculo!');
  }

  /* ---------- desabamento: pedras caem do teto e viram entulho ---------- */
  function caveIn(x, z, dur, dmg) {
    const t0 = { x, z }; collide(t0, 0.6);
    let rock = null;
    telegraph(t0.x, t0.z, 1.7, dur, 0xd0a070, t => {
      if (rock) roomGroup.remove(rock);
      emit(t.x, 0.4, t.z, 0x9a8a7a, 18, { speed: 3.5, up: 3, life: 0.8, size: 0.8, grav: -3 }); ringFx(t.x, t.z, 0xd0b090, 2); shake(0.18);
      eachPlayer(pl => { if (Math.hypot(pl.pos.x - t.x, pl.pos.z - t.z) < 1.7 + pl.r * 0.5) hurtPlayer(dmg, { x: t.x, z: t.z }); });
      for (const o of enemies) if (!o.dead && o.spawnT <= 0 && !isBoss(o) && Math.hypot(o.pos.x - t.x, o.pos.z - t.z) < 1.7 + o.r) dealDamage(o, 20, '#d0b090');
      const m = new THREE.Mesh(G('miRubble', () => new THREE.DodecahedronGeometry(0.85)), MI.rockM); m.position.set(t.x, 0.35, t.z); m.scale.set(1, 0.7, 1); m.rotation.y = rand(0, 3); m.castShadow = true; roomGroup.add(m);
      const ob = { x: t.x, z: t.z, r: 0.75 }; obstacles.push(ob);
      MI.rubble.push({ m, ob, t: 7 });
    }, k => {
      if (k < 0.35) { if (Math.random() < 0.3) emit(t0.x + rand(-0.8, 0.8), 6, t0.z + rand(-0.8, 0.8), 0x9a8a7a, 1, { speed: 0.2, up: 0, down: true, life: 0.8, size: 0.4, grav: -8 }); return; }
      if (!rock) { rock = new THREE.Mesh(G('miRubble', () => new THREE.DodecahedronGeometry(0.85)), MI.rockM); roomGroup.add(rock); }
      const f = (k - 0.35) / 0.65; rock.position.set(t0.x, 11 * (1 - f * f) + 0.4, t0.z); rock.rotation.x += 0.1;
    });
  }
  function updRubble(dt) {
    for (let i = MI.rubble.length - 1; i >= 0; i--) {
      const r = MI.rubble[i]; r.t -= dt;
      if (r.t < 0.6) r.m.scale.set(Math.max(0.01, r.t / 0.6), 0.7 * Math.max(0.01, r.t / 0.6), Math.max(0.01, r.t / 0.6));
      if (r.t <= 0) { roomGroup.remove(r.m); const k = obstacles.indexOf(r.ob); if (k >= 0) obstacles.splice(k, 1); MI.rubble.splice(i, 1); emit(r.m.position.x, 0.3, r.m.position.z, 0x9a8a7a, 8, { speed: 1.5, up: 1.5, life: 0.5, size: 0.6 }); }
    }
  }

  registerBiome({
    key: 'mines',
    name: 'Minas Abandonadas', sub: 'Os anões fugiram. Algo ainda cava.',
    light: MI_LIGHT,
    spawnC: 0xffb040, gateC: 0xffb84a,
    boss: 'ferrugem', bossReward: 'reliquia',
    heroLines: {
      kael: 'Minério que brilha sozinho? Isso não é ouro, é magia corrompida.',
      nyra: 'Trilhos, polias, engrenagens. Enfim um lugar que eu entendo.',
      lira: 'Nenhuma estrela aqui embaixo. E essas vigas rangem demais.',
      toran: 'Minas de anões! Meu avô cavou túneis assim. Fiquem longe dos trilhos.'
    },
    story: {
      intro: [['Narrador', 'Sob a cripta ficam as velhas minas dos anões. Eles fugiram faz tempo.'], ['Kobold', 'Cava, cava! O Capataz quer mais pedra preta!']],
      boss: [['Narrador', 'Uma perfuratriz gigante ronca no escuro. No peito dela, um fragmento roxo pulsa.'], ['Capataz Ferrugem', 'PRODUÇÃO ATRASADA. INTRUSOS DETECTADOS. PERFURAR.']],
      outro: 'O fragmento racha e a perfuratriz se cala. Os kobolds largam as picaretas e fogem. Lá embaixo, o calor sobe.'
    },
    rooms: [
      { id: 'm0', n: 'Elevador dos Anões', t: 'start', x: 40, z: 112, w: 20, h: 12, lore: 'O velho elevador dos anões desce até aqui e para. Lá embaixo, picaretas batem sem parar.' },
      { id: 'm1', n: 'Galeria Escorada', t: 'combat', x: 32, z: 76, w: 36, h: 24, reward: 'poder', waves: [{ mi_kobold: 5, mi_dinamite: 1 }, { mi_kobold: 3, mi_dinamite: 2, mi_toupeira: 2 }], lore: 'Vigas velhas seguram o teto. Os trilhos ainda tremem: alguém empurra carrinhos lá dentro.' },
      { id: 'm2', n: 'Salão dos Anões', t: 'calm', x: 38, z: 46, w: 24, h: 20, light: MI_LIGHT_ORE, lore: 'Mesas largadas e um poço de água limpa. Os anões saíram com pressa. Duas galerias seguem para os lados.' },
      { id: 'm3', n: 'Veio Dourado', t: 'combat', x: -4, z: 42, w: 26, h: 28, reward: 'arma', light: MI_LIGHT_ORE, waves: [{ mi_kobold: 4, mi_toupeira: 2, mi_dinamite: 1 }, { mi_golem: 1, mi_dinamite: 2, mi_kobold: 3 }], lore: 'As paredes brilham de minério. Os kobolds guardam aqui as ferramentas dos anões.' },
      { id: 'm4', n: 'Poço do Guindaste', t: 'combat', x: 78, z: 42, w: 26, h: 28, reward: 'vida', waves: [{ mi_dinamite: 3, mo: 4 }, { mi_golem: 1, mi_toupeira: 3, mi_kobold: 2 }], lore: 'Um guindaste range sobre um poço sem fundo. Morcegos dormem nas vigas.' },
      { id: 'm5', n: 'Câmara da Perfuratriz', t: 'boss', x: 28, z: 2, w: 44, h: 28, light: MI_LIGHT_BOSS, lore: 'Um túnel enorme foi aberto na rocha. Algo grande ronca lá dentro.' }
    ],
    cors: [[48, 100, 4, 12], [48, 66, 4, 10], [22, 56, 16, 4], [62, 56, 16, 4], [48, 30, 4, 16]],
    theme(M) {
      miShared();
      MI.rails = []; MI.carts = []; MI.rubble = []; MI.timers = []; MI.cartT = 3; MI.gear = MI.bucket = MI.crackM = null;
      const R = id => M.rooms.find(r => r.id === id), boss = R('m5');
      /* chão de terra batida com cascalho */
      const ftex = canvasTex(512, 512, (g, w, h) => {
        g.fillStyle = '#3b3129'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 70; i++) { g.fillStyle = `hsla(${rand(20, 36)},${rand(12, 24)}%,${rand(16, 30)}%,${rand(0.3, 0.6)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(20, 70), rand(12, 40), rand(0, 3), 0, TAU); g.fill(); }
        for (let i = 0; i < 1100; i++) {
          const x = rand(0, w), y = rand(0, h), r = rand(1.2, 4.6), l = rand(24, 44);
          g.fillStyle = `rgba(0,0,0,0.35)`; g.beginPath(); g.ellipse(x + 1, y + 1.2, r, r * 0.75, 0, 0, TAU); g.fill();
          g.fillStyle = `hsl(${rand(18, 40)},${rand(6, 18)}%,${l}%)`; g.beginPath(); g.ellipse(x, y, r, r * 0.75, rand(0, 3), 0, TAU); g.fill();
        }
        for (let i = 0; i < 40; i++) { g.fillStyle = Math.random() < 0.8 ? 'rgba(255,200,80,.75)' : 'rgba(190,110,255,.75)'; g.fillRect(rand(0, w), rand(0, h), 2, 2); }
        g.strokeStyle = 'rgba(10,6,4,.45)'; g.lineWidth = 1.5;
        for (let i = 0; i < 16; i++) { let x = rand(0, w), y = rand(0, h); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rand(-18, 18); y += rand(-18, 18); g.lineTo(x, y); } g.stroke(); }
      });
      buildFloor(new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.95, vertexColors: true }), 7, (x, z) => {
        const n = 0.9 + 0.1 * Math.sin(x * 0.31 + Math.sin(z * 0.23) * 2) * Math.cos(z * 0.27 + x * 0.05) + 0.06 * Math.sin(x * 1.3 + z * 0.9);
        return (x > boss.x && x < boss.x + boss.w && z > boss.z && z < boss.z + boss.h) ? [0.92 * n, 0.8 * n, 1.0 * n] : [1.06 * n, 1.0 * n, 0.94 * n];
      });
      /* parede: rocha em camadas com veios de ouro que brilham */
      const wce = document.createElement('canvas'); wce.width = wce.height = 128; const we = wce.getContext('2d'); we.fillStyle = '#000'; we.fillRect(0, 0, 128, 128);
      const wtex = canvasTex(128, 128, (g, w, h) => {
        g.fillStyle = '#2a221d'; g.fillRect(0, 0, w, h);
        for (let y = 0; y < h;) { const hh = rand(5, 13); g.fillStyle = `hsl(${rand(16, 32)},${rand(10, 22)}%,${rand(12, 22)}%)`; g.fillRect(0, y, w, hh); y += hh; }
        for (let i = 0; i < 45; i++) { g.fillStyle = `hsla(${rand(15, 35)},${rand(8, 16)}%,${rand(14, 28)}%,0.8)`; const x = rand(0, w), y = rand(0, h), r = rand(5, 14); g.beginPath(); g.moveTo(x + r, y); for (let a = 1; a < 7; a++) g.lineTo(x + Math.cos(a / 7 * TAU) * r * rand(0.6, 1), y + Math.sin(a / 7 * TAU) * r * rand(0.5, 0.8)); g.fill(); }
        { let x = rand(10, 40), y = rand(30, h - 30);
          for (let s = 0; s < 6; s++) { const nx = x + rand(5, 13), ny = y + rand(-7, 7), lw = rand(0.8, 1.8); for (const [c, col] of [[g, 'rgba(170,120,50,.8)'], [we, 'rgba(150,95,20,.9)']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); } x = nx; y = ny; } }
        for (let k = 0; k < 3; k++) { const x = rand(6, w - 6), y = rand(6, h - 6), r = rand(1.2, 2.4), v = k === 0 && Math.random() < 0.5; for (const [c, col] of [[g, v ? '#b070ff' : '#e8b848'], [we, v ? '#8a30ff' : '#e09a20']]) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }
        for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${rand(0.05, 0.22)})`; g.fillRect(rand(0, w), rand(0, h), 2, 2); }
      });
      const wem = new THREE.CanvasTexture(wce); wem.colorSpace = THREE.SRGBColorSpace; wem.wrapS = wem.wrapT = THREE.RepeatWrapping;
      buildWalls(wtex, 0x1a1410, 3.4, 0.8, { emissiveMap: wem, emissive: 0xffffff, emissiveIntensity: 0.7 });
      autoTorches({ color: 0xffb050, y: 2.55, step: 8, flame: false, stand: false, base: 22 });

      /* listas instanciadas */
      const woodL = [], ironL = [], glowL = [], rockL = [], goldL = [], vioL = [], barrelL = [], hoopL = [], mouthL = [], wheelL = [], ropeL = [];
      const WOOD = [0x8a6440, 0x6e4e30, 0x5a3e26, 0x7a5636], ROCKC = [0x6a5a4c, 0x5a4c40, 0x7a6a5a, 0x4e443c];
      const wood = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0, c) => woodL.push([x, y, z, ry, sx, sy, sz, rx, rz, c ?? WOOD[Math.floor(srand() * 4)]]);
      const iron = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => ironL.push([x, y, z, ry, sx, sy, sz, rx, rz]);
      const lantern = (x, y, z, light = true, col = 0xffb050) => {
        iron(x, y + 0.24, z, 0.34, 0.08, 0.34); iron(x, y - 0.22, z, 0.3, 0.06, 0.3); iron(x, y + 0.45, z, 0.03, 0.35, 0.03);
        glowL.push([x, y, z, 0, 1, 1, 1]);
        if (light) MAP.spots.push({ x, y: y - 0.3, z, color: col, base: 20, flame: false });
      };
      /* escora: dois postes e uma viga, encostada na parede */
      const frame = (x, z, axis, span = 3.4, h = 3.0) => {
        const ax = axis === 'x';
        for (const s of [-1, 1]) {
          const px = ax ? x + s * span / 2 : x, pz = ax ? z : z + s * span / 2;
          wood(px, h / 2, pz, 0.3, h, 0.3);
          wood(ax ? px - s * 0.35 : px, h - 0.32, ax ? pz : pz - s * 0.35, 0.16, 0.9, 0.16, 0, ax ? 0 : s * 0.75, ax ? s * 0.75 : 0);
        }
        wood(x, h + 0.12, z, ax ? span + 0.6 : 0.36, 0.34, ax ? 0.36 : span + 0.6);
      };
      /* lanternas penduradas nas escoras (onde o autoTorches marcou luz) */
      for (const s of M.spots.slice()) {
        if (s.z < boss.z + 1 && Math.abs(s.x - (boss.x + boss.w / 2)) < 5) { M.spots.splice(M.spots.indexOf(s), 1); continue; }
        const lx = s.lx || 0, lz = s.lz || 0, wx = s.x - lx * 0.4, wz = s.z - lz * 0.4;
        frame(wx + lx * 0.25, wz + lz * 0.25, lz ? 'x' : 'z', 3.2, 3.0);
        const x = s.x + lx * 0.5, z = s.z + lz * 0.5;
        iron(x - lx * 0.3, 2.95, z - lz * 0.3, lz ? 0.05 : 0.7, 0.05, lz ? 0.7 : 0.05);
        iron(x, 2.78, z, 0.02, 0.3, 0.02);
        glowL.push([x, 2.42, z, 0, 1, 1, 1]); iron(x, 2.66, z, 0.34, 0.08, 0.34); iron(x, 2.2, z, 0.3, 0.06, 0.3);
        s.x = x; s.z = z; s.y = 2.2; s.lx = s.lz = 0;
      }
      /* escora solta no meio da sala (obstáculo) */
      const prop = (x, z, lamp) => {
        wood(x, 1.8, z, 0.45, 3.6, 0.45); wood(x, 3.7, z, 2.6, 0.36, 0.42);
        for (const s of [-1, 1]) wood(x + s * 0.55, 3.2, z, 0.18, 1.1, 0.18, 0, 0, s * 0.8);
        wood(x, 0.12, z, 0.9, 0.24, 0.9);
        if (lamp) { iron(x + 1.05, 3.3, z, 0.02, 0.5, 0.02); lantern(x + 1.05, 2.85, z); }
        addObs(x, z, 0.5);
      };
      const pile = (x, z, s = 1, obs = true) => {
        rockL.push([x, 0.1 * s, z, sr(0, 3), 1.2 * s, 0.55 * s, 1.0 * s, 0, 0, ROCKC[Math.floor(srand() * 4)]]);
        for (let k = 0; k < 6; k++) { const a = sr(0, TAU), d = sr(0.6, 1.3) * s, q = sr(0.18, 0.4) * s; rockL.push([x + Math.sin(a) * d, q * 0.4, z + Math.cos(a) * d, sr(0, 3), q, q * 0.8, q, sr(0, 1), 0, ROCKC[Math.floor(srand() * 4)]]); }
        if (srand() < 0.6) goldL.push([x + sr(-0.4, 0.4), 0.55 * s, z + sr(-0.4, 0.4), sr(0, 3), 0.16, 0.3, 0.16, sr(-0.4, 0.4), sr(-0.4, 0.4)]);
        if (obs && s > 0.8) addObs(x, z, 1.0 * s);
      };
      const crate = (x, z, s = 0.85, stack = false) => { wood(x, s / 2, z, s, s, s, sr(-0.3, 0.3)); if (stack) wood(x + sr(-0.1, 0.1), s * 1.5, z + sr(-0.1, 0.1), s * 0.8, s * 0.8, s * 0.8, sr(0, 1)); addObs(x, z, s * 0.6); };
      const barrel = (x, z) => { barrelL.push([x, 0.5, z, sr(0, 3)]); hoopL.push([x, 0.25, z]); hoopL.push([x, 0.78, z]); addObs(x, z, 0.45); };
      const oreWall = (x, z, side, v = false, s = 1) => {
        const n = 3 + Math.floor(sr(0, 3)), ox = side === 2 ? -0.35 : side === 3 ? 0.35 : 0, oz = side === 0 ? -0.35 : side === 1 ? 0.35 : 0;
        for (let k = 0; k < n; k++) (v && k % 2 ? vioL : goldL).push([x + ox + sr(-0.4, 0.4), sr(0.3, 1.6) * s, z + oz + sr(-0.4, 0.4), sr(0, 3), 0.2 * s, sr(0.4, 0.7) * s, 0.2 * s, oz * 1.6 + sr(-0.3, 0.3), -ox * 1.6 + sr(-0.3, 0.3)]);
      };
      const oreBig = (x, z, s = 1, v = false) => {
        for (let k = 0; k < 6; k++) { const a = sr(0, TAU), d = k ? sr(0.3, 0.8) * s : 0, hh = (k ? sr(0.7, 1.4) : sr(1.6, 2.2)) * s; (v && k % 2 === 0 ? vioL : goldL).push([x + Math.sin(a) * d, hh * 0.45, z + Math.cos(a) * d, sr(0, 3), 0.32 * s, hh * 0.6, 0.32 * s, Math.cos(a) * 0.35, -Math.sin(a) * 0.35]); }
        rockL.push([x, 0.15, z, sr(0, 3), 1.1 * s, 0.5 * s, 1.1 * s, 0, 0, ROCKC[0]]);
        addObs(x, z, 1.0 * s);
        MAP.spots.push({ x, y: 1.2, z, color: v ? 0xb060ff : 0xffb030, base: 14, flame: false });
      };
      const parked = (x, z, ry = 0, full = true) => {
        const cs = Math.cos(ry), sn = Math.sin(ry), P2 = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
        wood(x, 0.62, z, 1.15, 0.75, 1.6, ry, 0, 0, 0x6a4426);
        for (const bz of [-0.6, 0.6]) { const [px, pz] = P2(0, bz); iron(px, 0.62, pz, 1.2, 0.8, 0.1, ry); }
        for (const s of [-1, 1]) for (const bz of [-0.5, 0.5]) { const [px, pz] = P2(s * 0.6, bz); wheelL.push([px, 0.22, pz, ry, 1, 1, 1]); }
        if (full) for (let k = 0; k < 4; k++) { const [px, pz] = P2(sr(-0.35, 0.35), sr(-0.5, 0.5)); (k % 2 ? goldL : rockL).push([px, 1.0, pz, sr(0, 3), 0.25, 0.22, 0.25, 0, 0, ROCKC[1]]); }
        addObs(x, z, 0.85);
      };
      /* trilhos */
      const railTrack = (x0, z0, axis, len) => {
        const ax = axis === 'x', ry = ax ? Math.PI / 2 : 0, cx = ax ? x0 + len / 2 : x0, cz = ax ? z0 : z0 + len / 2;
        for (const o of [-0.45, 0.45]) iron(ax ? cx : cx + o, 0.07, ax ? cz + o : cz, 0.09, 0.1, len, ry);
        for (let d = 0.4; d < len; d += 0.75) wood(ax ? x0 + d : x0, 0.035, ax ? z0 : z0 + d, 1.4, 0.07, 0.24, ry, 0, 0, 0x4a3420);
      };
      const mouth = (x, z, ry) => {
        mouthL.push([x, 1.15, z, ry, 2.1, 2.3, 1]);
        const fx = Math.sin(ry), fz = Math.cos(ry), px = Math.abs(fz) > 0.5, off = 0.18;
        for (const s of [-1, 1]) wood(x + (px ? s * 1.2 : fx * off), 1.25, z + (px ? fz * off : s * 1.2), 0.3, 2.5, 0.3);
        wood(x + fx * off, 2.55, z + fz * off, px ? 2.8 : 0.36, 0.36, px ? 0.36 : 2.8);
      };
      const addRail = (r, axis, v, oneWay = false) => {
        if (axis === 'x') {
          railTrack(r.x, v, 'x', r.w);
          mouth(r.x + 0.02, v, Math.PI / 2); mouth(r.x + r.w - 0.02, v, -Math.PI / 2);
          MI.rails.push({ room: r.id, x: r.x - 1.6, z: v, dx: 1, dz: 0, len: r.w + 3.2 });
        } else {
          railTrack(v, r.z, 'z', r.h);
          mouth(v, r.z + 0.02, 0);
          for (const s of [-1, 1]) wood(v + s * 0.5, 0.35, r.z + r.h - 0.45, 0.25, 0.7, 0.25);
          wood(v, 0.6, r.z + r.h - 0.45, 1.6, 0.3, 0.3); iron(v, 0.6, r.z + r.h - 0.28, 1.0, 0.18, 0.06);
          MI.rails.push({ room: r.id, x: v, z: r.z - 1.6, dx: 0, dz: 1, len: r.h + 1.6 - 0.9, oneWay: true, bumper: true });
        }
      };
      const spur = (x, z0, len, axis = 'z') => railTrack(x, z0, axis, len);

      for (const r of M.rooms) {
        const X = f => r.x + r.w * f, Z = f => r.z + r.h * f;
        if (r.id === 'm0') {
          // elevador: plataforma com gaiola e corda subindo
          const ex = X(0.2), ez = Z(0.38);
          wood(ex, 0.15, ez, 3.2, 0.3, 3.2, 0, 0, 0, 0x5a3e26);
          for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) iron(ex + sx * 1.5, 2.1, ez + sz * 1.5, 0.14, 4.2, 0.14);
          for (let k = -3; k <= 3; k++) { iron(ex + k * 0.45, 1.6, ez - 1.5, 0.05, 3, 0.05); iron(ex - 1.5, 1.6, ez + k * 0.45, 0.05, 3, 0.05); }
          iron(ex, 4.2, ez, 3.2, 0.14, 3.2);
          ropeL.push([ex - 0.3, 8.2, ez, 0, 1, 8, 1]); ropeL.push([ex + 0.3, 8.2, ez, 0, 1, 8, 1]);
          lantern(ex + 1.1, 3.4, ez + 1.1);
          addObs(ex - 0.8, ez - 0.8, 1.0); addObs(ex - 0.8, ez + 0.6, 0.8); addObs(ex + 0.6, ez - 0.8, 0.8);
          // manivela
          const wh = new THREE.Mesh(G('miWinch', () => new THREE.TorusGeometry(0.6, 0.08, 6, 16)), std(0x4a4a50, { metalness: 0.7, roughness: 0.4 })); wh.position.set(ex + 2.4, 1.0, ez - 1.4); wh.rotation.y = Math.PI / 2; rAdd(wh);
          wood(ex + 2.4, 0.5, ez - 1.4, 0.3, 1.0, 0.8);
          spur(X(0.86), r.z, 7.5); wood(X(0.86), 0.5, r.z + 7.3, 1.5, 0.3, 0.3); parked(X(0.86), r.z + 3.2);
          crate(X(0.7), Z(0.2), 0.9, true); crate(X(0.62), Z(0.15), 0.7); barrel(X(0.72), Z(0.42)); barrel(X(0.78), Z(0.85));
          pile(X(0.08), Z(0.82), 0.7); pile(X(0.93), Z(0.88), 0.6);
        }
        if (r.id === 'm1') {
          addRail(r, 'x', r.z + 4.5); addRail(r, 'x', r.z + 12.6);
          prop(X(0.22), r.z + 19, true); prop(X(0.78), r.z + 19, true); prop(X(0.5) - 6.5, r.z + 8.5); prop(X(0.5) + 6.5, r.z + 8.5);
          spur(r.x + r.w - 7, r.z + 21.5, 7, 'x'); parked(r.x + r.w - 4.2, r.z + 21.5, Math.PI / 2); wood(r.x + r.w - 0.6, 0.5, r.z + 21.5, 0.3, 0.3, 1.5);
          pile(X(0.92), Z(0.36), 1.0); pile(X(0.07), Z(0.36), 0.8); pile(X(0.4), Z(0.94), 0.6, false);
          crate(X(0.06), Z(0.9)); crate(X(0.1), Z(0.92), 0.7, true); barrel(X(0.85), Z(0.08)); barrel(X(0.88), Z(0.11)); barrel(X(0.06), Z(0.08));
        }
        if (r.id === 'm2') {
          fountain(X(0.5), Z(0.55), 0x7ae8ff);
          // mesas compridas dos anões
          for (const s of [-1, 1]) {
            const tx = X(0.5) + s * 7, tz = Z(0.55);
            wood(tx, 0.85, tz, 1.4, 0.14, 5.2, 0, 0, 0, 0x7a5636);
            for (const lz of [-2.2, 2.2]) for (const lx of [-0.5, 0.5]) wood(tx + lx, 0.4, tz + lz, 0.14, 0.8, 0.14);
            for (const bx of [-1.15, 1.15]) wood(tx + bx, 0.42, tz, 0.4, 0.1, 4.6, 0, 0, 0, 0x5a3e26);
            for (let k = 0; k < 4; k++) barrelL.push([tx + sr(-0.4, 0.4), 1.02, tz + sr(-2, 2), 0, 0.22, 0.25, 0.22]);
            addObs(tx, tz - 1.6, 1.0); addObs(tx, tz, 1.0); addObs(tx, tz + 1.6, 1.0);
            lantern(tx, 2.6, tz, true, 0xffc070); iron(tx, 3.7, tz, 0.02, 1.9, 0.02);
          }
          // estátuas de anões ao lado da porta norte
          const st = std(0x6a6270, { roughness: 0.9, flatShading: true });
          for (const s of [-1, 1]) {
            const sx = X(0.5) + s * 4.2, sz = r.z + 2.2;
            const b = new THREE.Mesh(G('miStB', () => new THREE.BoxGeometry(1.5, 0.7, 1.5)), st); b.position.set(sx, 0.35, sz); rAdd(b);
            const bd = new THREE.Mesh(G('miStBody', () => new THREE.CylinderGeometry(0.55, 0.85, 1.6, 8)), st); bd.position.set(sx, 1.5, sz); rAdd(bd);
            const hd = new THREE.Mesh(G('miStHead', () => new THREE.DodecahedronGeometry(0.45)), st); hd.position.set(sx, 2.6, sz); rAdd(hd);
            const br = new THREE.Mesh(G('miStBeard', () => new THREE.ConeGeometry(0.42, 1.1, 8)), st); br.position.set(sx, 1.95, sz + 0.35); br.rotation.x = Math.PI + 0.25; rAdd(br);
            const ax = new THREE.Mesh(G('miStAxe', () => new THREE.BoxGeometry(0.12, 2.4, 0.12)), st); ax.position.set(sx + s * 0.7, 1.6, sz + 0.3); rAdd(ax);
            addObs(sx, sz, 1.0);
          }
          spur(r.x + 1.6, Z(0.75), 4.5); parked(r.x + 1.6, Z(0.75) + 2.2);
          crate(X(0.9), Z(0.88), 0.8, true); barrel(X(0.94), Z(0.75)); crate(X(0.08), Z(0.15)); barrel(X(0.92), Z(0.16));
          pile(X(0.1), Z(0.92), 0.6, false);
        }
        if (r.id === 'm3') {
          addRail(r, 'z', r.x + 7); addRail(r, 'z', r.x + 15);
          oreBig(r.x + 2.2, Z(0.3), 1.1, true); oreBig(r.x + 11, Z(0.16), 1.0); oreBig(r.x + 2.6, Z(0.82), 0.9); oreBig(X(0.82), Z(0.18), 0.9, true);
          prop(r.x + 11, Z(0.66), true); prop(X(0.82), Z(0.74));
          pile(X(0.88), Z(0.9), 0.8); crate(X(0.92), Z(0.27)); crate(X(0.9), Z(0.33), 0.7);
          // ferramentas dos anões encostadas
          for (let k = 0; k < 4; k++) { const x = X(0.68) + k * 1.4, z = r.z + r.h - 0.7; wood(x, 0.7, z, 0.07, 1.4, 0.07, 0, -0.35, sr(-0.15, 0.15)); iron(x, 1.35, z - 0.25, 0.6, 0.08, 0.08, 0, -0.35); }
        }
        if (r.id === 'm4') {
          addRail(r, 'z', r.x + 15); addRail(r, 'x', r.z + 24.5);
          // poço com guindaste
          const px = X(0.8), pz = Z(0.22);
          const hole = new THREE.Mesh(discGeo(), BM(0x030202)); hole.scale.setScalar(2.1); hole.position.set(px, 0.03, pz); roomGroup.add(hole);
          const glow = new THREE.Mesh(discGeo(), fadeMat(0xffa040, 0.12)); glow.scale.setScalar(1.3); glow.position.set(px, 0.035, pz); roomGroup.add(glow);
          for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; rockL.push([px + Math.sin(a) * 2.2, 0.12, pz + Math.cos(a) * 2.2, sr(0, 3), sr(0.3, 0.45), 0.3, sr(0.3, 0.45), 0, 0, ROCKC[2]]); }
          for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; wood(px + Math.sin(a) * 2.7, 0.55, pz + Math.cos(a) * 2.7, 0.16, 1.1, 0.16); const b = (k + 0.5) / 10 * TAU; wood(px + Math.sin(b) * 2.6, 0.95, pz + Math.cos(b) * 2.6, 0.1, 0.1, 1.65, b); }
          addObs(px, pz, 2.6);
          const cx = px + 3.0, cz = pz + 3.6;
          wood(cx, 2.6, cz, 0.55, 5.2, 0.55); wood(cx, 0.2, cz, 1.6, 0.4, 1.6);
          const bl = Math.hypot(px - cx, pz - cz) + 1.2, ba = Math.atan2(px - cx, pz - cz);
          wood(cx + Math.sin(ba) * bl / 2, 5.2, cz + Math.cos(ba) * bl / 2, 0.36, 0.36, bl, ba);
          wood(cx + Math.sin(ba) * 1.0, 4.2, cz + Math.cos(ba) * 1.0, 0.2, 2.4, 0.2, ba, 0.8);
          ropeL.push([px, 3.6, pz, 0, 1, 3.2, 1]);
          const bk = new THREE.Mesh(G('miBucket', () => new THREE.CylinderGeometry(0.5, 0.38, 0.7, 10)), std(0x4a4a50, { metalness: 0.6, roughness: 0.5 })); bk.position.set(px, 1.9, pz); rAdd(bk); MI.bucket = bk;
          goldL.push([px, 2.3, pz, 0, 0.22, 0.3, 0.22]);
          const gear = new THREE.Mesh(G('miGear', () => new THREE.TorusGeometry(0.7, 0.12, 6, 12)), std(0x5a5a60, { metalness: 0.7, roughness: 0.4 })); gear.position.set(cx, 1.6, cz + 0.4); rAdd(gear); MI.gear = gear;
          addObs(cx, cz, 0.9);
          // plataforma de madeira no alto, com escada
          const dx0 = r.x + 1.5, dz0 = r.z + 1.6;
          wood(dx0 + 3, 1.7, dz0, 6.2, 0.25, 2.6, 0, 0, 0, 0x6e4e30);
          for (const ox of [0.1, 5.9]) for (const oz of [-1.1, 1.1]) wood(dx0 + ox, 0.85, dz0 + oz, 0.28, 1.7, 0.28);
          for (let k = 0; k < 5; k++) wood(dx0 + 6.4, 0.3 + k * 0.32, dz0 + 1.2 + k * 0.05, 0.9, 0.06, 0.2, 0, 0, 0, 0x5a3e26);
          crate(dx0 + 1.2, dz0, 0.8); crate(dx0 + 4.4, dz0 - 0.2, 0.75);
          for (const [ox, oz] of [[1.2, 0], [4.4, -0.2]]) wood(dx0 + ox, 2.25, dz0 + oz, 0.75, 0.75, 0.75);
          lantern(dx0 + 3, 2.8, dz0 + 0.8);
          addObs(dx0 + 1.5, dz0, 1.3); addObs(dx0 + 4.5, dz0, 1.3);
          prop(X(0.5) - 4, Z(0.55)); prop(X(0.82), Z(0.62), true);
          pile(X(0.1), Z(0.76), 0.9); pile(X(0.92), Z(0.76), 0.8); barrel(X(0.08), Z(0.5) - 4); barrel(X(0.1), Z(0.5) - 3);
        }
        if (r.id === 'm5') {
          addRail(r, 'x', r.z + 5); addRail(r, 'x', r.z + 14.6);
          // o túnel aberto pela perfuratriz na parede norte
          const tx = X(0.5);
          const hole = new THREE.Mesh(G('miBore', () => new THREE.CircleGeometry(2.6, 24)), BM(0x050304)); hole.position.set(tx, 1.9, r.z + 0.03); roomGroup.add(hole);
          const ring = new THREE.Mesh(G('miBoreR', () => new THREE.TorusGeometry(2.75, 0.4, 8, 24)), std(0x4a3a30, { roughness: 1, flatShading: true })); ring.position.set(tx, 1.9, r.z + 0.1); rAdd(ring);
          for (let k = 0; k < 10; k++) { const a = sr(-1.2, 1.2), d = sr(1.5, 4); rockL.push([tx + Math.sin(a) * d, 0.2, r.z + 0.8 + Math.cos(a) * d * 0.6, sr(0, 3), sr(0.4, 0.8), sr(0.3, 0.5), sr(0.4, 0.8), 0, 0, ROCKC[Math.floor(srand() * 4)]]); }
          MAP.spots.push({ x: tx, y: 1.5, z: r.z + 1.2, color: 0xb050ff, base: 26, flame: false });
          for (const [fx, fz, v] of [[0.08, 0.085, 1], [0.92, 0.085, 1], [0.06, 0.85, 0], [0.94, 0.85, 1]]) oreBig(X(fx), Z(fz), 1.0, !!v);
          for (const [fx, fz] of [[0.2, 0.62], [0.8, 0.62]]) prop(X(fx), Z(fz), true);
          pile(X(0.3), Z(0.3), 0.9); pile(X(0.7), Z(0.3), 0.9); pile(X(0.3), Z(0.92), 0.7);
          // rachaduras roxas no chão, rastro do fragmento
          const crk = canvasTex(256, 256, (g, w, h) => {
            g.clearRect(0, 0, w, h); g.lineCap = 'round';
            const br = (x, y, a, n, lw) => { for (let i = 0; i < n; i++) { const nx = x + Math.cos(a) * rand(8, 18), ny = y + Math.sin(a) * rand(8, 18); g.lineWidth = lw; g.strokeStyle = 'rgba(190,110,255,.9)'; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; a += rand(-0.6, 0.6); lw *= 0.9; if (Math.random() < 0.2 && lw > 1.5) br(x, y, a + rand(-1.4, 1.4), n - i - 1, lw * 0.6); } };
            for (let k = 0; k < 5; k++) br(128, 128, k / 5 * TAU + rand(-0.3, 0.3), 9, 6);
            const gr = g.createRadialGradient(128, 128, 0, 128, 128, 40); gr.addColorStop(0, 'rgba(200,120,255,.8)'); gr.addColorStop(1, 'rgba(120,40,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
          });
          MI.crackM = new THREE.MeshBasicMaterial({ map: crk, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0.8 });
          for (const [cx, cz, s, a] of [[X(0.5), Z(0.42), 9, 0.3], [X(0.24), Z(0.86), 5, 1.2], [X(0.8), Z(0.86), 6, 2.1], [X(0.5), Z(0.1), 6, 0.8]]) { const m = new THREE.Mesh(flatPlane(), MI.crackM); m.scale.set(s, 1, s); m.rotation.y = a; m.position.set(cx, 0.04, cz); roomGroup.add(m); }
          // marcas das esteiras da perfuratriz
          for (const s of [-1, 1]) for (let z = r.z + 2.5; z < Z(0.6); z += 0.55) woodL.push([X(0.5) + s * 1.4 + Math.sin(z * 0.2) * 0.6, 0.02, z, 0, 0.75, 0.02, 0.18, 0, 0, 0x1e1812]);
          // plataforma do capataz
          wood(X(0.14), 1.6, Z(0.33), 3.4, 0.25, 2.2, 0, 0, 0, 0x6e4e30);
          for (const ox of [-1.5, 1.5]) for (const oz of [-0.9, 0.9]) wood(X(0.14) + ox, 0.8, Z(0.33) + oz, 0.26, 1.6, 0.26);
          addObs(X(0.14) - 0.9, Z(0.33), 1.1); addObs(X(0.14) + 0.9, Z(0.33), 1.1);
          barrel(X(0.86), Z(0.36)); barrel(X(0.9), Z(0.32)); crate(X(0.88), Z(0.42), 0.8, true);
        }
        wallScatter(r, r.t === 'start' ? 3 : 6, (x, z, side) => {
          if (r.id === 'm3' || r.t === 'boss' || srand() < 0.5) oreWall(x, z, side, r.t === 'boss' || (r.id === 'm3' && srand() < 0.4));
          else rockL.push([x, 0.12, z, sr(0, 3), sr(0.35, 0.7), sr(0.25, 0.45), sr(0.35, 0.7), 0, 0, ROCKC[Math.floor(srand() * 4)]]);
        });
      }
      // escoras nos corredores
      for (const c of M.cors) {
        if (c.h > c.w) for (let z = c.z + 2.5; z < c.z + c.h - 1.5; z += 4.5) { for (const s of [0.25, c.w - 0.25]) wood(c.x + s, 1.5, z, 0.3, 3.0, 0.3); wood(c.x + c.w / 2, 3.1, z, c.w, 0.3, 0.32); }
        else for (let x = c.x + 2.5; x < c.x + c.w - 1.5; x += 4.5) { for (const s of [0.25, c.h - 0.25]) wood(x, 1.5, c.z + s, 0.3, 3.0, 0.3); wood(x, 3.1, c.z + c.h / 2, 0.32, 0.3, c.h); }
        if (c.h > c.w) railTrack(c.x + c.w / 2, c.z, 'z', c.h); else railTrack(c.x, c.z + c.h / 2, 'x', c.w);
      }
      const ub = G('miUnitBox', () => new THREE.BoxGeometry(1, 1, 1));
      const tint = (m, list, idx) => { if (!m) return; list.forEach((t, i) => m.setColorAt(i, tmpC.setHex(t[idx] ?? 0xffffff))); m.instanceColor.needsUpdate = true; };
      tint(inst(ub, std(0xffffff, { roughness: 0.85 }), woodL), woodL, 9);
      inst(ub, std(0x3e3c42, { metalness: 0.7, roughness: 0.4 }), ironL);
      inst(G('miLampC', () => new THREE.CylinderGeometry(0.11, 0.11, 0.36, 8)), BM(0xffc860), glowL, false);
      tint(inst(G('miRock', () => new THREE.DodecahedronGeometry(1)), std(0xffffff, { roughness: 0.95, flatShading: true }), rockL), rockL, 9);
      const goldM = std(0xffcc50, { emissive: 0xffa020, emissiveIntensity: 1.0, roughness: 0.3, metalness: 0.4, flatShading: true });
      const vioM = std(0xc890ff, { emissive: 0x8a2aff, emissiveIntensity: 1.1, roughness: 0.2, flatShading: true });
      inst(G('miOre', () => new THREE.OctahedronGeometry(1)), goldM, goldL);
      inst(G('miOre', () => new THREE.OctahedronGeometry(1)), vioM, vioL);
      inst(G('miBarrel', () => new THREE.CylinderGeometry(0.4, 0.4, 1, 12)), std(0x7a5232, { roughness: 0.85 }), barrelL);
      inst(G('miHoop', () => new THREE.CylinderGeometry(0.42, 0.42, 0.07, 12)), std(0x3a3a40, { metalness: 0.7, roughness: 0.4 }), hoopL, false);
      inst(G('miMouth', () => new THREE.PlaneGeometry(1, 1)), BM(0x060403), mouthL, false);
      inst(G('miWheelP', () => { const ge = new THREE.CylinderGeometry(0.22, 0.22, 0.12, 10); ge.rotateZ(Math.PI / 2); return ge; }), std(0x3a3a40, { metalness: 0.7, roughness: 0.4 }), wheelL, false);
      inst(G('miRope', () => new THREE.CylinderGeometry(0.03, 0.03, 1, 4)), std(0x8a7a5a), ropeL, false);
      const chev = canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#ffb040'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(10, 14); g.lineTo(32, 44); g.lineTo(54, 14); g.stroke(); });
      for (let k = 0; k < 3; k++) {
        const g = minesCartMesh(); roomGroup.add(g);
        const strip = new THREE.Mesh(flatPlane(), new THREE.MeshBasicMaterial({ map: k ? chev.clone() : chev, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
        strip.material.map.needsUpdate = true; strip.visible = false; roomGroup.add(strip);
        MI.carts.push({ g, strip, on: false });
      }

      return dt => {
        const t = S.clock;
        goldM.emissiveIntensity = 0.85 + 0.2 * Math.sin(t * 1.6); if (MI.crackM) MI.crackM.opacity = 0.55 + 0.3 * Math.sin(t * 2.2); vioM.emissiveIntensity = 0.9 + 0.35 * Math.sin(t * 2.3 + 1);
        if (MI.gear) MI.gear.rotation.z += dt * 0.6;
        if (MI.bucket) MI.bucket.position.y = 1.9 + Math.sin(t * 0.5) * 0.4;
        // poeira caindo do teto e brilho dourado no ar
        if (Math.random() < dt * 5) emit(camTarget.x + rand(-18, 18), 5, camTarget.z + rand(-12, 12), 0x9a8a78, 1, { speed: 0.1, up: 0.4, down: true, life: 2.4, size: 0.2, grav: -1 });
        if (Math.random() < dt * 4) emit(camTarget.x + rand(-18, 18), rand(0.4, 2.6), camTarget.z + rand(-12, 12), 0xffc860, 1, { speed: 0.12, up: 0.15, life: 2.2, size: 0.16, grav: 0 });
        if (S.mode !== 'play') return;
        updMoles(dt); updRubble(dt); updCarts(dt);
        for (let i = MI.timers.length - 1; i >= 0; i--) { const q = MI.timers[i]; q.t -= dt; if (q.t <= 0) { MI.timers.splice(i, 1); q.fn(); } }
        const r = S.cur, rails = r ? MI.rails.filter(q => q.room === r.id) : [];
        if (S.state === 'fight' && rails.length) {
          MI.cartT -= dt;
          if (MI.cartT <= 0) { MI.cartT = r.t === 'boss' ? rand(6.5, 8.5) : rand(4.2, 6.2); launchCart(rails[Math.floor(Math.random() * rails.length)]); }
        } else MI.cartT = 3;
        const B = S.boss;
        if (B && !B.dead && B.mesh.userData.drill) {
          const ud = B.mesh.userData; ud.drill.rotation.z += dt * (B.act && B.act.drill ? 28 : 5);
          ud.frag.rotation.y += dt * 1.5;
          if (Math.random() < dt * 8) { const v = new THREE.Vector3(-0.55, 5.6, -1.15); B.mesh.localToWorld(v); emit(v.x, v.y, v.z, Math.random() < 0.3 ? 0x8a6aa0 : 0x3a3434, 1, { speed: 0.4, up: 2, life: 1.6, size: 1.1, grav: 0.6 }); }
        }
      };
    },
    enemies: {
      mi_kobold: { name: 'Kobold Mineiro', ai: 'melee', hp: 30, speed: 4.6, r: 0.45, h: 1.6, dmg: 9, atkCd: 0.95, wind: 0.35, build: () => minesKobold(false), color: 0xd88040 },
      mi_dinamite: { name: 'Kobold Dinamiteiro', ai: 'mi_dinamite', hp: 26, speed: 3.6, r: 0.45, h: 1.6, dmg: 16, build: () => minesKobold(true), color: 0xff5a3a },
      mi_toupeira: { name: 'Toupeira Gigante', ai: 'mi_toupeira', hp: 46, speed: 4.0, r: 0.65, h: 1.3, dmg: 11, atkCd: 1.0, wind: 0.4, build: minesMole, color: 0xc0a0b0 },
      mi_golem: { name: 'Golem de Minério', ai: 'brute', hp: 240, speed: 2.1, r: 1.05, h: 3.3, dmg: 24, build: minesGolem, color: 0xffc040 }
    },
    bosses: {
      ferrugem: {
        type: { name: 'Capataz Ferrugem, a Perfuratriz', hp: 1600, speed: 2.0, r: 1.9, h: 5.2, build: minesForeman, color: 0xff8a30 },
        def: { pools: [['mi_perfurar', 'volley', 'slam'], ['mi_perfurar', 'mi_carrinhos', 'summon', 'slam', 'ring'], ['mi_perfurar', 'mi_carrinhos', 'spiral', 'summon', 'slam']], summon: ['mi_kobold', 'mi_kobold', 'mi_dinamite'], c1: 0xffa040, c2: 0xffd060, c3: 0xb04aff, keep: 5,
          intro: 'Capataz Ferrugem: TURNO DA NOITE INICIADO. ELIMINAR INTRUSOS.', p2: 'Capataz Ferrugem: KOBOLDS, AO TRABALHO! SOLTEM OS CARRINHOS!', p3: 'Capataz Ferrugem: SOBRECARGA. PERFURAR. PERFURAR. PERFURAR.', death: 'Capataz Ferrugem: Turno... encerrado...',
          tip: 'Dica: a faixa laranja mostra por onde a perfuratriz vai passar. Depois caem pedras do teto.' }
      }
    },
    bossPatterns: {
      mi_perfurar(e, ph, c) {
        e.cdx = c.ux; e.cdz = c.uz;
        e.line = new THREE.Mesh(flatPlane(), trailMaterial(0xff8a20, 0.35)); scene.add(e.line);
        const path = [];
        e.act = { t: 9, lock: true, drill: true, st: 'aim', k: ph === 3 ? 0.85 : 1.1, fn(dt) {
          if (this.st === 'aim') {
            this.k -= dt;
            const tg = nearestPlayer(e.pos.x, e.pos.z);
            if (this.k > 0.4 && tg) { const dx = tg.pos.x - e.pos.x, dz = tg.pos.z - e.pos.z, l = Math.hypot(dx, dz) || 1; e.cdx = dx / l; e.cdz = dz / l; }
            e.face = Math.atan2(e.cdx, e.cdz);
            const L = 20; e.line.position.set(e.pos.x + e.cdx * L / 2, 0.05, e.pos.z + e.cdz * L / 2); e.line.rotation.y = e.face; e.line.scale.set(3.4, 1, L);
            e.line.material.opacity = .38 + .12 * Math.abs(Math.sin(this.k * 18));
            if (Math.random() < 0.5) emit(e.pos.x + e.cdx * 3.2, 1.3, e.pos.z + e.cdz * 3.2, 0xffd060, 2, { speed: 3, up: 2, life: 0.3, size: 0.35 });
            if (this.k <= 0) { this.st = 'go'; this.k = 1.25; scene.remove(e.line); e.line.material.dispose(); e.line = null; this.dist = 0; }
            return;
          }
          this.k -= dt; const sp = ph === 3 ? 17 : 15, nx = e.pos.x + e.cdx * sp * dt, nz = e.pos.z + e.cdz * sp * dt;
          const wall = blocked(nx, nz, e.r);
          if (wall || this.k <= 0) {
            if (wall) { shake(0.6); boom(e.pos.x + e.cdx * 2, e.pos.z + e.cdz * 2, 0xb09070, 40); }
            const n = ph === 1 ? 5 : ph === 2 ? 7 : 9;
            for (let i = 0; i < n; i++) {
              const p = i < path.length && i % 2 === 0 ? path[Math.floor(Math.random() * path.length)] : { x: e.pos.x + rand(-5, 5), z: e.pos.z + rand(-5, 5) };
              caveIn(p.x + rand(-1.5, 1.5), p.z + rand(-1.5, 1.5), 1.0 + i * 0.12, 18);
            }
            if (ph === 3) eachPlayer(pl => caveIn(pl.pos.x, pl.pos.z, 1.3, 18));
            hint('mi_cave', 'Dica: as pedras que caem viram entulho por alguns segundos. Usem como escudo!');
            this.t = 0; return;
          }
          e.pos.x = nx; e.pos.z = nz; this.dist += sp * dt;
          if (this.dist > 2.2) { this.dist = 0; path.push({ x: e.pos.x, z: e.pos.z }); }
          emit(e.pos.x + e.cdx * 3, 0.5, e.pos.z + e.cdz * 3, Math.random() < 0.5 ? 0xffd060 : 0x9a8a7a, 3, { speed: 4, up: 3, life: 0.4, size: 0.5 });
          const hitS = this.hitS || (this.hitS = new Set());
          eachPlayer(pl => { if (!hitS.has(pl) && Math.hypot(pl.pos.x - e.pos.x, pl.pos.z - e.pos.z) < e.r + pl.r + 0.4) { hitS.add(pl); if (hurtPlayer(26, e) === true) { const s = Math.sign((pl.pos.x - e.pos.x) * -e.cdz + (pl.pos.z - e.pos.z) * e.cdx) || 1; pl.kb.x += -e.cdz * s * 15 + e.cdx * 5; pl.kb.z += e.cdx * s * 15 + e.cdz * 5; } } });
          for (const o of enemies) if (o !== e && !o.dead && o.spawnT <= 0 && !hitS.has(o) && Math.hypot(o.pos.x - e.pos.x, o.pos.z - e.pos.z) < e.r + o.r + 0.3) { hitS.add(o); dealDamage(o, 30, '#ffd060'); }
        } };
      },
      mi_carrinhos(e, ph) {
        const rails = MI.rails.filter(q => q.room === 'm5');
        e.slamT = 1;
        floatText(e.pos.x, e.T.h + 0.8, e.pos.z, 'Fiiiu!', '#ffc060', 'big');
        rails.forEach((r, i) => setTimeoutSafe(() => launchCart(r, 1.4), i * 0.35));
        if (ph === 3) setTimeoutSafe(() => { for (const r of rails) launchCart(r, 1.2); }, 3.6);
      }
    },
    ai: {
      mi_dinamite(e, dt, c) {
        e.face = Math.atan2(c.ux, c.uz); e.atk -= dt * c.slow; e.t += dt;
        if (e.t > 2.4) { e.t = 0; e.strafe = -(e.strafe || 1); }
        if (e.wind > 0) {
          e.wind -= dt * c.slow;
          if (Math.random() < 0.5) emit(e.pos.x + c.ux * 0.4, 1.4, e.pos.z + c.uz * 0.4, 0xffd060, 1, { speed: 1, up: 1, life: 0.25, size: 0.35 });
          if (e.wind <= 0) {
            const t = { x: P.pos.x + (P.mx || 0) * 1.2 + rand(-0.8, 0.8), z: P.pos.z + (P.mz || 0) * 1.2 + rand(-0.8, 0.8) }; collide(t, 0.5);
            throwDynamite(e, t.x, t.z, e.T.dmg); e.atk = rand(2.6, 3.4);
          }
          return;
        }
        let mx = 0, mz = 0; const s = e.strafe || 1;
        if (c.dist > 11) { mx = c.ux; mz = c.uz; } else if (c.dist < 6) { mx = -c.ux; mz = -c.uz; } else { mx = -c.uz * s * 0.7; mz = c.ux * s * 0.7; }
        moveE(e, mx, mz, e.T.speed * c.slow, dt);
        if (e.atk <= 0 && c.dist < 13) e.wind = 0.6;
      },
      mi_toupeira(e, dt, c) {
        if (e.upT === undefined) e.upT = rand(1.2, 2.4);
        if (e.wind <= 0) e.upT -= dt;
        if (e.upT <= 0 && e.wind <= 0) { moleBurrow(e); return; }
        AI.melee(e, dt, c);
      }
    }
  });

  /* temporizador que respeita a pausa (zerado a cada montagem do mapa) */
  function setTimeoutSafe(fn, sec) { MI.timers.push({ fn, t: sec }); }
})();

