/* ---------- Lago Subterrâneo (capítulo 2) ----------
   Caverna enorme alagada. As ilhas são as salas, as pontes são os corredores.
   Mecânica: criaturas sobem da água com ondulação de aviso, e tentáculos golpeiam as bordas das ilhas e das pontes. */
(() => {
  const LA = { shores: {}, tents: [], tentT: 3, bridgeT: 3, rises: [], poolGlow: null };
  const LA_LIGHT = [0x8ab8e0, 0x0e1c26, 0.8, 0xa8d0f0, 0.95, 0x03080e];
  const LA_LIGHT_GLOW = [0x9ae0d8, 0x0e1e20, 0.85, 0xb0f0e8, 1.0, 0x040a0c];
  const LA_LIGHT_BOSS = [0xa8a8f0, 0x16122e, 0.8, 0xc0b8ff, 0.95, 0x060512];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- modelos ---------- */
  function lakeFishman() {
    const g = new THREE.Group(), sk = std(0x3a8a78, { roughness: 0.45, metalness: 0.15 }), belly = std(0xc8e8c0, { roughness: 0.6 }), fin = std(0xff7a5a, { roughness: 0.5, side: THREE.DoubleSide }), dark = std(0x1e4a40);
    for (const s of [-1, 1]) {
      const l = part(g, gaitGeometry('leg','laFLeg', () => new THREE.CylinderGeometry(0.1, 0.13, 0.75, 7)), sk, s * 0.18, 0.37, 0); l.rotation.z = s * 0.08;
      part(g, gaitGeometry('foot','laFFoot', () => new THREE.BoxGeometry(0.24, 0.07, 0.42)), fin, s * 0.2, 0.04, 0.12);
      const a = part(g, G('laFArm', () => new THREE.CylinderGeometry(0.07, 0.09, 0.62, 7)), sk, s * 0.43, 1.12, 0.08); a.rotation.z = s * 0.35; a.rotation.x = -0.4;
      part(g, G('laFEye', () => new THREE.SphereGeometry(0.11, 8, 8)), BM(0xffe85a), s * 0.24, 1.78, 0.2);
      part(g, G('laFPupil', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0x101010), s * 0.27, 1.79, 0.29);
      const gill = part(g, G('laFGill', () => new THREE.ConeGeometry(0.16, 0.4, 3)), fin, s * 0.33, 1.55, -0.05); gill.rotation.z = -s * 1.3; gill.scale.z = 0.3;
    }
    const b = part(g, G('laFBody', () => new THREE.SphereGeometry(0.4, 12, 10)), sk, 0, 1.08, 0); b.scale.set(1, 1.25, 0.85);
    const bl = part(g, G('laFBelly', () => new THREE.SphereGeometry(0.3, 10, 8)), belly, 0, 1.0, 0.16); bl.scale.set(1, 1.3, 0.6);
    const h = part(g, G('laFHead', () => new THREE.SphereGeometry(0.33, 12, 10)), sk, 0, 1.68, 0.05); h.scale.set(1, 0.9, 1.2);
    part(g, G('laFMouth', () => new THREE.BoxGeometry(0.34, 0.07, 0.1)), dark, 0, 1.55, 0.42);
    for (let k = 0; k < 4; k++) { const c = part(g, G('laFCrest', () => new THREE.ConeGeometry(0.08, 0.38, 4)), fin, 0, 1.92 - k * 0.22, -0.18 - k * 0.1); c.rotation.x = -0.6; c.scale.z = 0.4; }
    const tr = new THREE.Group(); tr.position.set(0.52, 0.95, 0.35); tr.rotation.x = -0.25; g.add(tr);
    const tm = std(0xb8c0c8, { metalness: 0.7, roughness: 0.35 });
    part(tr, G('laTriH', () => new THREE.CylinderGeometry(0.03, 0.03, 2.0, 5)), std(0x5a4030), 0, 0.3, 0);
    for (const o of [-0.13, 0, 0.13]) part(tr, G('laTriP', () => new THREE.ConeGeometry(0.04, 0.3, 4)), tm, o, 1.42, 0);
    part(tr, G('laTriB', () => new THREE.BoxGeometry(0.34, 0.05, 0.05)), tm, 0, 1.27, 0);
    return g;
  }
  function lakeInker() {
    const g = new THREE.Group(), sk = std(0x8a3aa8, { roughness: 0.4, emissive: 0x2a0a3a, emissiveIntensity: 0.4 }), spot = BM(0x5affd8);
    const m = part(g, G('laIMantle', () => new THREE.SphereGeometry(0.45, 14, 10)), sk, 0, 1.25, -0.1); m.scale.set(0.9, 1.35, 0.9);
    part(g, G('laIHead', () => new THREE.SphereGeometry(0.36, 12, 10)), sk, 0, 0.78, 0.05);
    for (const s of [-1, 1]) { part(g, G('laIEye', () => new THREE.SphereGeometry(0.11, 8, 8)), BM(0xfff2c0), s * 0.2, 0.85, 0.3); part(g, G('laIPup', () => new THREE.BoxGeometry(0.12, 0.04, 0.04)), BM(0x100810), s * 0.21, 0.85, 0.4); }
    const fun = part(g, G('laIFunnel', () => new THREE.CylinderGeometry(0.06, 0.12, 0.3, 8)), sk, 0, 0.72, 0.38); fun.rotation.x = Math.PI / 2;
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; const t = part(g, G('laITen', () => new THREE.ConeGeometry(0.09, 0.75, 6)), sk, Math.sin(a) * 0.25, 0.36, Math.cos(a) * 0.25); t.rotation.set(Math.PI + Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4); }
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; part(g, G('laISpot', () => new THREE.SphereGeometry(0.05, 6, 5)), spot, Math.sin(a) * 0.36, 1.35 + (k % 2) * 0.25, Math.cos(a) * 0.36 - 0.1); }
    g.userData.orb = part(g, G('laISac', () => new THREE.SphereGeometry(0.13, 8, 6)), BM(0xb070ff), 0, 1.15, 0.3);
    return g;
  }
  function lakeEel() {
    const g = new THREE.Group(), sk = std(0x1e3a5a, { roughness: 0.35, metalness: 0.2 }), glow = BM(0xffe85a);
    const segs = [];
    for (let k = 0; k < 6; k++) {
      const r = 0.24 - k * 0.025, s = part(g, G('laESeg' + k, () => new THREE.SphereGeometry(r, 10, 8)), sk, 0, 0.35, 0.3 - k * 0.34); s.scale.set(1, 0.9, 1.5);
      part(s, G('laEStripe', () => new THREE.BoxGeometry(0.06, 0.06, 0.3)), glow, 0, r * 0.9, 0);
      segs.push(s);
    }
    const h = part(g, G('laEHead', () => new THREE.SphereGeometry(0.26, 12, 10)), sk, 0, 0.4, 0.62); h.scale.set(0.9, 0.8, 1.3);
    for (const s of [-1, 1]) part(g, G('laEEye', () => new THREE.SphereGeometry(0.06, 6, 6)), BM(0x9affff), s * 0.14, 0.52, 0.8);
    const fin = part(g, G('laEFin', () => new THREE.ConeGeometry(0.12, 1.8, 4)), std(0x3a7aaa, { side: THREE.DoubleSide }), 0, 0.62, -0.5); fin.rotation.x = -Math.PI / 2; fin.scale.x = 0.15;
    g.userData.segs = segs;
    g.scale.setScalar(1.25);
    return g;
  }
  function lakeCrab() {
    const g = new THREE.Group(), shell = std(0x5a6a70, { roughness: 0.95, flatShading: true }), sk = std(0xc85a3a, { roughness: 0.6 }), cry = std(0x7affe0, { emissive: 0x2aaa9a, emissiveIntensity: 1.1, flatShading: true });
    const b = part(g, G('laCShell', () => new THREE.DodecahedronGeometry(0.9)), shell, 0, 0.95, -0.05); b.scale.set(1.35, 0.6, 1.05);
    part(g, G('laCBody', () => new THREE.SphereGeometry(0.7, 12, 8)), sk, 0, 0.7, 0.05).scale.set(1.2, 0.5, 0.9);
    for (let k = 0; k < 5; k++) { const c = part(g, G('laCCry', () => new THREE.OctahedronGeometry(0.16)), cry, sr(-0.6, 0.6), 1.35, sr(-0.5, 0.3)); c.scale.set(1, 2.2, 1); c.rotation.set(sr(-0.4, 0.4), 0, sr(-0.4, 0.4)); }
    for (let k = 0; k < 6; k++) part(g, G('laCBarn', () => new THREE.ConeGeometry(0.1, 0.16, 6)), std(0xd8d0b8), sr(-0.9, 0.9), 1.2, sr(-0.7, 0.5));
    for (const s of [-1, 1]) {
      part(g, G('laCStalk', () => new THREE.CylinderGeometry(0.04, 0.04, 0.4, 5)), sk, s * 0.25, 1.05, 0.7);
      part(g, G('laCEye', () => new THREE.SphereGeometry(0.08, 6, 6)), BM(0x5affe0), s * 0.25, 1.28, 0.72);
      const arm = part(g, G('laCArm', () => new THREE.CylinderGeometry(0.12, 0.15, 0.8, 7)), sk, s * 0.95, 0.75, 0.6); arm.rotation.set(-0.9, 0, -s * 0.7);
      const claw = part(g, G('laCClaw', () => new THREE.SphereGeometry(0.38, 10, 8)), sk, s * 1.2, 0.75, 1.05); claw.scale.set(0.8, 0.65, 1.2);
      const pin = part(g, G('laCPin', () => new THREE.ConeGeometry(0.13, 0.55, 6)), sk, s * 1.12, 0.92, 1.45); pin.rotation.x = Math.PI / 2 + 0.4;
    }
    g.userData.legs = [];
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
      const pv = new THREE.Group(); pv.position.set(sd * 0.7, 0.7, 0.25 - k * 0.35); pv.rotation.y = sd * Math.PI / 2 + (k - 1) * 0.35 * sd; g.add(pv);
      const lg = new THREE.Mesh(G('laCLeg', () => { const ge = new THREE.CylinderGeometry(0.06, 0.03, 1.0, 5); ge.rotateX(Math.PI / 2); ge.translate(0, 0, 0.5); return ge; }), sk); lg.rotation.x = 0.6; lg.castShadow = true; pv.add(lg);
      pv.userData.base = pv.rotation.y; pv.userData.ph = k * 1.4 + (sd > 0 ? 0.7 : 0); g.userData.legs.push(pv);
    }
    g.scale.setScalar(1.15);
    return g;
  }
  // instancia local (presa ao rig, acompanha a animação do chefe)
  function laLocalInst(parent, geo, mat, list, cast = true) {
    const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D();
    list.forEach((t, i) => { o.position.set(t[0], t[1], t[2]); o.rotation.set(t[7] || 0, t[3] || 0, t[8] || 0); o.scale.set(t[4], t[5], t[6]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
  }
  function lakeSerpent() {
    const g = new THREE.Group(), rig = new THREE.Group(); g.add(rig);
    g.userData.rig = rig; g.userData.legs = [];
    const skin = std(0x1e5a6a, { roughness: 0.4, metalness: 0.25 }), belly = std(0x9ad8c0, { roughness: 0.6 }), fin = std(0x7a4ab0, { roughness: 0.5, emissive: 0x4a1a8a, emissiveIntensity: 0.7, side: THREE.DoubleSide });
    const pool = new THREE.Mesh(discGeo(), fadeMat(0x0a3a4a, 0.75)); pool.scale.setScalar(2.9); pool.position.y = 0.035; g.add(pool);
    const rip = new THREE.Mesh(ringGeo(), fadeMat(0x7affe0, 0.5)); rip.scale.setScalar(3.0); rip.position.y = 0.04; g.add(rip); g.userData.rip = rip;
    const coil = part(rig, G('laSCoil', () => new THREE.TorusGeometry(1.45, 0.48, 10, 26, Math.PI * 1.5)), skin, 0, 0.22, -0.35); coil.rotation.x = Math.PI / 2; coil.rotation.z = 0.8;
    const tail = part(rig, G('laSTail', () => new THREE.ConeGeometry(0.42, 1.8, 10)), skin, 1.3, 0.2, -1.5); tail.rotation.set(Math.PI / 2, 0, 0.9);
    const pts = [[0, 0.3, 0.75, 0.62], [0, 1.1, 1.0, 0.6], [0, 1.9, 0.85, 0.56], [0, 2.7, 0.45, 0.52], [0, 3.45, 0.25, 0.48], [0, 4.15, 0.45, 0.45], [0, 4.7, 0.9, 0.42]];
    const segL = [], belL = [], dorL = [];
    for (const [x, y, z, r] of pts) {
      segL.push([x, y, z, 0, r, r, r]);
      belL.push([x, y, z + r * 0.4, 0, r * 0.75 * 0.9, r * 0.75, r * 0.75 * 0.7]);
      dorL.push([x, y + 0.1, z - r * 0.95, 0, 0.25, 1, 1, -1.2, 0]);
    }
    laLocalInst(rig, G('laSSegU', () => new THREE.SphereGeometry(1, 14, 10)), skin, segL);
    laLocalInst(rig, G('laSBelU', () => new THREE.SphereGeometry(1, 10, 8)), belly, belL);
    laLocalInst(rig, G('laSDors', () => new THREE.ConeGeometry(0.22, 0.75, 4)), fin, dorL);
    const head = new THREE.Group(); head.position.set(0, 5.0, 1.35); rig.add(head); g.userData.head = head;
    part(head, G('laSHead', () => new THREE.SphereGeometry(0.62, 16, 12)), skin, 0, 0, 0).scale.set(1, 0.72, 1.45);
    part(head, G('laSSnout', () => new THREE.BoxGeometry(0.66, 0.32, 0.8)), skin, 0, -0.04, 0.85);
    const jaw = part(head, G('laSJaw', () => new THREE.BoxGeometry(0.6, 0.16, 0.95)), belly, 0, -0.36, 0.72); jaw.rotation.x = 0.28; g.userData.jaw = jaw;
    const fangL = []; for (const s of [-1, 1]) for (const z of [0.95, 1.18]) fangL.push([s * 0.24, -0.27, z, 0, 1, 1, 1, Math.PI, 0]);
    laLocalInst(head, G('laSFang', () => new THREE.ConeGeometry(0.05, 0.26, 5)), std(0xf0f0e0), fangL);
    g.userData.eyes = [-1, 1].map(s => part(head, G('laSEye', () => new THREE.SphereGeometry(0.12, 8, 8)), BM(0xc8ff5a), s * 0.38, 0.17, 0.52));
    const frag = part(head, G('laSFrag', () => new THREE.OctahedronGeometry(0.2)), std(0xc070ff, { emissive: 0x8a2aff, emissiveIntensity: 1.8, flatShading: true }), 0, 0.46, 0.3); frag.scale.y = 1.7; g.userData.frag = frag;
    const frL = [], tipL = [];
    for (let k = 0; k < 7; k++) {
      const a = (k / 6 - 0.5) * 2.4;
      frL.push([Math.sin(a) * 0.55, 0.25 + Math.cos(a) * 0.35, -0.45, 0, 1, 1, 0.3, -0.7, -a * 0.9]);
      tipL.push([Math.sin(a) * 1.0, 0.25 + Math.cos(a) * 0.8, -0.75, 0, 1, 1, 1]);
    }
    laLocalInst(head, G('laSFrill', () => new THREE.ConeGeometry(0.16, 1.1, 4)), fin, frL);
    laLocalInst(head, G('laSTip', () => new THREE.SphereGeometry(0.06, 6, 5)), BM(0x7affe0), tipL, false);
    g.userData.hands = [-1, 1].map(s => { const h = part(rig, G('laSFin', () => new THREE.ConeGeometry(0.55, 1.7, 4)), fin, s * 1.75, 2.2, 0.6); h.rotation.z = -s * 1.15; h.scale.set(1, 1, 0.28); return h; });
    bossBase(g, 0x4affe0);
    return g;
  }
  function lakeTentacle() {
    const g = new THREE.Group(), piv = new THREE.Group(); g.add(piv);
    const skin = std(0x4a2a6a, { roughness: 0.45, emissive: 0x1a0a2a, emissiveIntensity: 0.5 }), suck = BM(0x7affe0);
    let y = 0;
    for (let k = 0; k < 7; k++) {
      const r0 = 0.42 - k * 0.05, h = 0.82;
      part(piv, G('laTSeg' + k, () => new THREE.CylinderGeometry(r0 - 0.05, r0, h, 9)), skin, 0, y + h / 2, 0);
      if (k < 6) for (const o of [-0.12, 0.12]) part(piv, G('laTSuck', () => new THREE.SphereGeometry(0.07, 6, 5)), suck, o, y + h / 2, -(r0 - 0.06));
      y += h * 0.96;
    }
    part(piv, G('laTTip', () => new THREE.ConeGeometry(0.1, 0.6, 7)), skin, 0, y + 0.25, 0);
    const pud = new THREE.Mesh(discGeo(), fadeMat(0x0a2a3a, 0.75)); pud.scale.setScalar(0.95); pud.position.y = 0.035; g.add(pud);
    g.userData.piv = piv; g.visible = false;
    return g;
  }

  /* ---------- ondulação, tentáculos e criaturas que sobem ---------- */
  function ripple(x, z, c = 0x7affe0, r = 1.7) { ringFx(x, z, c, r, 0.7); if (Math.random() < 0.6) emit(x + rand(-0.4, 0.4), 0.05, z + rand(-0.4, 0.4), 0xbff8ff, 3, { speed: 1, up: 1.5, life: 0.4, size: 0.3 }); }
  function tentacle(wx, wz, dx, dz, len, warn, dmg) {
    const t = LA.tents.find(q => !q.on); if (!t) return false;
    Object.assign(t, { on: true, st: 'rise', t: 0, warn, wx, wz, dx, dz, len, dmg, rip: 0 });
    t.g.position.set(wx, 0, wz); t.g.rotation.y = Math.atan2(dx, dz); t.g.scale.setScalar(Math.max(0.8, len / 5.6)); t.g.visible = true;
    const piv = t.g.userData.piv; piv.position.y = -6; piv.rotation.x = -0.3;
    teleLine(wx, wz, dx, dz, len, 1.8, warn, 0xff4a7a, () => { if (t.on && t.st === 'rise') { t.st = 'slam'; t.t = 0; } });
    hint('la_tent', 'Dica: água borbulhando na beira quer dizer tentáculo. Saiam da faixa!');
    return true;
  }
  function updTentacles(dt) {
    for (const t of LA.tents) {
      if (!t.on) continue;
      const piv = t.g.userData.piv; t.t += dt;
      if (t.st === 'rise') {
        const k = Math.min(1, t.t / (t.warn * 0.8)); piv.position.y = -6 * (1 - k) * (1 - k); piv.rotation.z = Math.sin(t.t * 5) * 0.15;
        t.rip -= dt; if (t.rip <= 0) { t.rip = 0.28; ripple(t.wx, t.wz, 0xff7aa8, 1.8); }
        if (t.t > t.warn + 0.3) { t.st = 'slam'; t.t = 0; }
      } else if (t.st === 'slam') {
        const k = Math.min(1, t.t / 0.14); piv.rotation.x = -0.3 + (Math.PI / 2 + 0.25) * k * k; piv.rotation.z *= 0.8;
        if (k >= 1 && !t.hit) {
          t.hit = true; shake(0.25);
          for (let d = 0.8; d < t.len; d += 0.7) emit(t.wx + t.dx * d, 0.2, t.wz + t.dz * d, Math.random() < 0.5 ? 0x7affe0 : 0xd8f8ff, 2, { speed: 2.5, up: 3, life: 0.5, size: 0.45 });
          const px = -t.dz, pz = t.dx;
          eachPlayer(pl => {
            if (distToSeg(pl.pos.x, pl.pos.z, t.wx, t.wz, t.dx, t.dz, t.len) > 0.85 + pl.r) return;
            const s = Math.sign((pl.pos.x - t.wx) * px + (pl.pos.z - t.wz) * pz) || 1;
            if (hurtPlayer(t.dmg, { x: t.wx, z: t.wz }) === true) { pl.kb.x += px * s * 11; pl.kb.z += pz * s * 11; }
          });
          for (const e of enemies) if (!e.dead && e.spawnT <= 0 && !isBoss(e) && distToSeg(e.pos.x, e.pos.z, t.wx, t.wz, t.dx, t.dz, t.len) < 0.85 + e.r) hurtEnemy(e, 30, { knock: 2, from: { x: t.wx, z: t.wz }, color: '#ff8ab8' });
        }
        if (t.t > 0.6) { t.st = 'sink'; t.t = 0; }
      } else {
        const k = Math.min(1, t.t / 0.6); piv.rotation.x = (Math.PI / 2 - 0.05) * (1 - k) - 0.3 * k; piv.position.y = -6 * k * k;
        if (k >= 1) { t.on = false; t.hit = false; t.g.visible = false; ripple(t.wx, t.wz); }
      }
    }
  }
  /* inimigos do lago surgem da água mais próxima, com ondulação antes de agir */
  function emergeFromWater(e) {
    e.laSeen = true;
    const r = S.cur, list = r && LA.shores[r.id]; if (!list || !list.length) return;
    let best = null, bd = 1e9;
    for (const s of list) {
      if (players.some(p => !p.dead && Math.hypot(p.pos.x - s.x, p.pos.z - s.z) < 4.5)) continue;
      const d = (s.x - e.pos.x) ** 2 + (s.z - e.pos.z) ** 2 + Math.random() * 30; if (d < bd) { bd = d; best = s; }
    }
    if (!best) return;
    const wx = best.x + best.nx * 1.3, wz = best.z + best.nz * 1.3;
    LA.rises.push({ e, t: 0, dur: 1.25, wx, wz, sx: best.x - best.nx * 0.4, sz: best.z - best.nz * 0.4, rip: 0 });
    e.pos.set(wx, -1.2, wz); e.spawnT = 0.6;
  }
  function updRises(dt) {
    for (let i = LA.rises.length - 1; i >= 0; i--) {
      const q = LA.rises[i], e = q.e; q.t += dt;
      if (e.dead) { LA.rises.splice(i, 1); continue; }
      const p = Math.min(1, q.t / q.dur), m = Math.max(0, (p - 0.45) / 0.55);
      q.rip -= dt; if (q.rip <= 0 && p < 0.8) { q.rip = 0.25; ripple(q.wx, q.wz); }
      e.spawnT = 0.6 * (1 - Math.max(0.05, m)) + dt;
      e.pos.x = q.wx + (q.sx - q.wx) * m; e.pos.z = q.wz + (q.sz - q.wz) * m; e.pos.y = -1.2 * (1 - m);
      if (p >= 1) { e.pos.y = 0; e.spawnT = 0.05; LA.rises.splice(i, 1); emit(e.pos.x, 0.5, e.pos.z, 0xbff8ff, 14, { speed: 2.5, up: 3.5, life: 0.5, size: 0.4 }); }
    }
  }

  registerBiome({
    key: 'lake',
    name: 'Lago Subterrâneo', sub: 'A água negra não faz barulho',
    light: LA_LIGHT,
    spawnC: 0x5affd8, gateC: 0x6affe0,
    boss: 'abissal', bossReward: 'reliquia',
    heroLines: {
      kael: 'Água parada e escura. Meu gelo vai adorar isso aqui.',
      nyra: 'Água e eletricidade. Fiquem longe de mim quando eu atacar.',
      lira: 'Algas que brilham como estrelas. Quase bonito. Quase.',
      toran: 'Pontes podres sobre água funda. Eu e minha armadura vamos devagar.'
    },
    story: {
      intro: [['Narrador', 'Depois do fogo, o silêncio. Um lago negro enche a caverna inteira.'], ['Narrador', 'Pontes velhas de pescadores ligam as ilhas. Algo enorme se mexe lá embaixo.']],
      boss: [['Narrador', 'A água ferve. Uma serpente sobe do fundo com um fragmento roxo na testa.'], ['Abissal', 'Ninguém atravessa o meu lago. Ninguém volta à tona.']],
      outro: 'O fragmento se parte e a serpente afunda em paz. Do outro lado do lago, um vento frio desce de cima.'
    },
    rooms: [
      { id: 'la0', n: 'Margem Silenciosa', t: 'start', x: 40, z: 112, w: 20, h: 12, lore: 'Um cais podre e um barco virado. A água é tão negra que parece um buraco.' },
      { id: 'la1', n: 'Vila dos Pescadores', t: 'combat', x: 30, z: 72, w: 40, h: 24, reward: 'runa', waves: [{ la_peixe: 5, la_tinta: 2 }, { la_peixe: 3, la_enguia: 3, la_tinta: 2 }], lore: 'Cabanas vazias e redes rasgadas. Os pescadores sumiram. Algo sobe da água.' },
      { id: 'la2', n: 'Ilha dos Cogumelos', t: 'calm', x: 38, z: 44, w: 24, h: 18, light: LA_LIGHT_GLOW, lore: 'Cogumelos gigantes brilham em volta de uma fonte. Uma estátua de serpente vigia as duas pontes.' },
      { id: 'la3', n: 'Gruta das Algas', t: 'combat', x: -6, z: 40, w: 24, h: 26, reward: 'arma', light: LA_LIGHT_GLOW, waves: [{ la_peixe: 4, la_enguia: 3 }, { la_caranguejo: 1, la_tinta: 3, la_peixe: 2 }], lore: 'A água rasa cobre a gruta e as algas brilham. Uma arma de pescador repousa no fundo.' },
      { id: 'la4', n: 'Cemitério de Barcos', t: 'combat', x: 82, z: 40, w: 24, h: 26, reward: 'vida', waves: [{ la_tinta: 3, la_peixe: 4 }, { la_caranguejo: 1, la_enguia: 4, la_peixe: 2 }], lore: 'Barcos partidos encalhados na ilha. Um coração antigo bate dentro de um casco.' },
      { id: 'la5', n: 'Covil de Abissal', t: 'boss', x: 28, z: 2, w: 44, h: 28, light: LA_LIGHT_BOSS, lore: 'Um poço fundo no meio da ilha. A água ali brilha roxa.' }
    ],
    cors: [[48, 96, 4, 16], [48, 62, 4, 10], [18, 50, 20, 4], [62, 50, 20, 4], [48, 30, 4, 14]],
    theme(M) {
      LA.shores = {}; LA.tents = []; LA.rises = []; LA.tentT = 3; LA.bridgeT = 3; LA.poolGlow = null;
      const R = id => M.rooms.find(r => r.id === id), boss = R('la5');
      const inRoom = (i, j) => M.rooms.some(r => i >= r.x && i < r.x + r.w && j >= r.z && j < r.z + r.h);
      /* 1. recorta as ilhas: cantos arredondados, enseadas e o poço do chefe viram água funda */
      const carve = (r, i, j) => { if (i < r.x || i >= r.x + r.w || j < r.z || j >= r.z + r.h) return; if (nearDoor(r, i + 0.5, j + 0.5, 4.5)) return; setCell(i, j, 0); };
      const chamfer = (r, c) => {
        for (const [cx, cz, sx, sz] of [[r.x, r.z, 1, 1], [r.x + r.w - 1, r.z, -1, 1], [r.x, r.z + r.h - 1, 1, -1], [r.x + r.w - 1, r.z + r.h - 1, -1, -1]]) {
          const cc = c + Math.floor(sr(0, 2));
          for (let a = 0; a < cc; a++) for (let b = 0; b < cc; b++) if (a * a + b * b < cc * cc * 0.55 + sr(-1, 1) || a + b < cc - 1) carve(r, cx + sx * a, cz + sz * b);
        }
      };
      const bay = (r, cx, cz, rx, rz) => { for (let j = Math.floor(cz - rz); j <= cz + rz; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) if (((i + 0.5 - cx) / rx) ** 2 + ((j + 0.5 - cz) / rz) ** 2 < 1 + sr(-0.15, 0.15)) carve(r, i, j); };
      for (const r of M.rooms) chamfer(r, r.t === 'start' ? 3 : r.t === 'calm' ? 3 : 4);
      { const r = R('la1'); bay(r, r.x, r.z + 12, 3.2, 3.5); bay(r, r.x + r.w, r.z + 9, 3, 3); bay(r, r.x + 9, r.z + r.h, 3, 2.2); }
      { const r = R('la3'); bay(r, r.x, r.z + 14, 3, 4); bay(r, r.x + 12, r.z, 4, 2.2); }
      { const r = R('la4'); bay(r, r.x + r.w, r.z + 11, 3.2, 4); bay(r, r.x + 14, r.z + r.h, 3.5, 2.4); }
      { const r = boss; bay(r, r.x + r.w / 2, r.z + 2.5, 4.2, 3.2); bay(r, r.x, r.z + 16, 2.6, 3); bay(r, r.x + r.w, r.z + 12, 2.6, 3); }
      { const r = R('la0'); bay(r, r.x + r.w, r.z + 7, 2.2, 2); }
      /* 2. chão: pedra molhada, musgo e pontinhos que brilham */
      const ftex = canvasTex(512, 512, (g, w, h) => {
        g.fillStyle = '#24303a'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 150; i++) { g.fillStyle = `hsl(${rand(192, 215)},${rand(8, 18)}%,${rand(17, 30)}%)`; const x = rand(0, w), y = rand(0, h), r = rand(16, 42); g.beginPath(); g.moveTo(x + r, y); for (let a = 1; a < 7; a++) g.lineTo(x + Math.cos(a / 7 * TAU) * r * rand(0.6, 1), y + Math.sin(a / 7 * TAU) * r * rand(0.6, 1)); g.fill(); }
        for (let i = 0; i < 34; i++) { g.fillStyle = `rgba(${rand(20, 40) | 0},${rand(80, 110) | 0},${rand(70, 90) | 0},${rand(0.2, 0.4)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(14, 44), rand(8, 26), rand(0, 3), 0, TAU); g.fill(); }
        for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${rand(0.06, 0.22)})`; g.fillRect(rand(0, w), rand(0, h), rand(2, 4), rand(2, 4)); }
        for (let i = 0; i < 90; i++) { g.fillStyle = Math.random() < 0.8 ? 'rgba(90,255,216,.75)' : 'rgba(200,140,255,.75)'; g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(0.8, 1.8), 0, TAU); g.fill(); }
        g.strokeStyle = 'rgba(160,210,230,.07)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = rand(0, w), y = rand(0, h); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rand(-20, 20), y + rand(-20, 20), x + rand(-40, 40), y + rand(-40, 40)); g.stroke(); }
      });
      const wet = (x, z) => { let n = 0; for (let dj = -2; dj <= 1; dj++) for (let di = -2; di <= 1; di++) if (!isFloor(x + di, z + dj)) n++; return n; };
      buildFloor(new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.55, metalness: 0.1, vertexColors: true }), 9, (x, z) => {
        const w = Math.min(1, wet(x, z) / 6), b = (x > boss.x && x < boss.x + boss.w && z > boss.z && z < boss.z + boss.h);
        const n = 0.92 + 0.08 * Math.sin(x * 0.37 + Math.sin(z * 0.21) * 2) * Math.cos(z * 0.29);
        return b ? [(0.98 - 0.25 * w) * n, (0.9 - 0.15 * w) * n, (1.12 - 0.05 * w) * n] : [(1.0 - 0.3 * w) * n, (1.04 - 0.18 * w) * n, (1.06 - 0.08 * w) * n];
      });
      /* 3. margens: pedras baixas e irregulares; nas pontes elas somem e viram corrimão */
      const before = roomGroup.children.length;
      const rimTex = rockTex('#1a2328', 11, 22, [190, 215], [8, 18]);
      const cells = buildWalls(rimTex, 0x1e3a36, 0.55, 0.42);
      const wallMs = roomGroup.children.slice(before).filter(o => o.isInstancedMesh);
      const corFloor = (i, j) => isFloor(i, j) && !inRoom(i, j);
      const roomFloor = (i, j) => isFloor(i, j) && inRoom(i, j);
      const rimCells = [];
      for (const [low, h, m] of [[false, 0.55, wallMs[0]], [true, 0.42, wallMs[1]]]) {
        if (!m) continue;
        cells.filter(c => c[2] === low).forEach(([i, j], k) => {
          let nc = false, nr = false;
          for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (corFloor(i + di, j + dj)) nc = true; if (roomFloor(i + di, j + dj)) nr = true; }
          if (nc && !nr) { dummy.position.set(i + 0.5, -5, j + 0.5); dummy.scale.set(0.001, 0.001, 0.001); }
          else { const s = sr(0.6, 1.7); dummy.position.set(i + 0.5 + sr(-0.08, 0.08), h * s / 2 - 0.05, j + 0.5 + sr(-0.08, 0.08)); dummy.scale.set(sr(1.0, 1.18), s, sr(1.0, 1.18)); rimCells.push([i, j]); }
          dummy.rotation.set(0, sr(-0.2, 0.2), 0); dummy.updateMatrix(); m.setMatrixAt(k, dummy.matrix);
        });
        m.instanceMatrix.needsUpdate = true;
      }
      /* 4. a água funda: um plano escuro com reflexos que se movem */
      const caus = canvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
        g.filter = 'blur(2px)'; g.lineCap = 'round';
        for (let k = 0; k < 12; k++) { g.strokeStyle = `rgba(${rand(50, 90) | 0},${rand(180, 230) | 0},${rand(200, 240) | 0},${rand(0.18, 0.35)})`; g.lineWidth = rand(2, 4); g.beginPath(); let x = rand(0, w), y = rand(0, h); g.moveTo(x, y); for (let s = 0; s < 3; s++) { const x2 = x + rand(-60, 60), y2 = y + rand(-25, 25); g.quadraticCurveTo((x + x2) / 2 + rand(-20, 20), (y + y2) / 2 + rand(-20, 20), x2, y2); x = x2; y = y2; } g.stroke(); }
        g.filter = 'none';
        for (let k = 0; k < 30; k++) { g.fillStyle = 'rgba(120,255,230,.45)'; g.fillRect(rand(0, w), rand(0, h), 1.5, 1.5); }
      });
      const [bx0, bz0, bx1, bz1] = M.bounds, PADW = 40;
      caus.repeat.set((bx1 - bx0 + PADW * 2) / 11, (bz1 - bz0 + PADW * 2) / 11);
      const waterM = new THREE.MeshStandardMaterial({ color: 0x0a2230, roughness: 0.1, metalness: 0.55, emissive: 0xffffff, emissiveMap: caus, emissiveIntensity: 0.4 });
      const water = new THREE.Mesh(new THREE.PlaneGeometry(bx1 - bx0 + PADW * 2, bz1 - bz0 + PADW * 2), waterM); water.rotation.x = -Math.PI / 2; water.position.set((bx0 + bx1) / 2, -0.07, (bz0 + bz1) / 2); water.receiveShadow = true; roomGroup.add(water);
      const caus2 = caus.clone(); caus2.needsUpdate = true; caus2.repeat.set(caus.repeat.x * 0.7, caus.repeat.y * 0.7);
      const water2 = new THREE.Mesh(water.geometry, new THREE.MeshBasicMaterial({ map: caus2, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); water2.rotation.x = -Math.PI / 2; water2.position.set(water.position.x, -0.05, water.position.z); roomGroup.add(water2);
      /* 5. listas instanciadas */
      const stalA = [], stalB = [], rockL = [], stemL = [], capA = [], capB = [], algaL = [], dotL = [], woodL = [], ropeL = [], boatL = [], mistL = [], boneL = [], padL = [], netL = [], lampL = [], ribL = [];
      const WOOD = [0x6a5038, 0x5a4230, 0x4a3828, 0x7a5a3a];
      const wood = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0, c) => woodL.push([x, y, z, ry, sx, sy, sz, rx, rz, c ?? WOOD[Math.floor(srand() * 4)]]);
      const stal = (x, z, s = 1, obs = true) => {
        const h = sr(2.4, 3.6) * s; stalA.push([x, h / 2 - 0.1, z, sr(0, 3), 0.75 * s, h, 0.75 * s]);
        for (let k = 0; k < 3; k++) { const a = sr(0, TAU), d = sr(0.5, 0.9) * s, hh = sr(0.8, 1.8) * s, rr = sr(0.28, 0.45) * s; stalB.push([x + Math.sin(a) * d, hh / 2 - 0.1, z + Math.cos(a) * d, sr(0, 3), rr, hh, rr, Math.cos(a) * 0.2, -Math.sin(a) * 0.2]); }
        rockL.push([x, 0.05, z, sr(0, 3), 1.1 * s, 0.4 * s, 1.1 * s]);
        if (obs) addObs(x, z, 0.9 * s);
      };
      const shroom = (x, z, s, c, obs = true, light = true) => {
        stemL.push([x, s * 1.1, z, 0, s, s * 2.2, s]);
        (c ? capB : capA).push([x, s * 2.2, z, sr(0, 3), s * 1.25, s * 0.9, s * 1.25]);
        for (let k = 0; k < 3; k++) { const a = sr(0, TAU), d = sr(0.6, 1.2) * s, q = sr(0.25, 0.45) * s; stemL.push([x + Math.sin(a) * d, q * 0.5, z + Math.cos(a) * d, 0, q, q, q]); (srand() < 0.5 ? capA : capB).push([x + Math.sin(a) * d, q, z + Math.cos(a) * d, 0, q * 1.2, q * 0.8, q * 1.2]); }
        if (obs) addObs(x, z, 0.45 * s + 0.2);
        if (light) MAP.spots.push({ x, y: s * 2.4, z, color: c ? 0xd070ff : 0x4affd0, base: 18, flame: false });
      };
      const tiny = (x, z) => { const q = sr(0.18, 0.4); stemL.push([x, q * 0.5, z, 0, q, q, q]); (srand() < 0.6 ? capA : capB).push([x, q, z, 0, q * 1.2, q * 0.8, q * 1.2]); };
      const boat = (x, z, ry, tilt = 0) => {
        boatL.push([x, 0.05, z, ry, 1.05, 0.6, 2.4, 0, tilt]);
        const c = Math.cos(ry), s = Math.sin(ry);
        if (Math.abs(tilt) > 0.6) return;
        for (const o of [-0.6, 0.2]) wood(x + s * o, 0.3, z + c * o, 1.3, 0.08, 0.28, ry, 0, tilt);
        wood(x + c * 0.9 + s * 0.3, 0.25, z - s * 0.9 + c * 0.3, 0.08, 0.06, 2.0, ry + 0.3, 0, 0.1);
      };
      const dock = (x0, z0, dx, dz, len) => {
        const ry = Math.atan2(dx, dz);
        for (let d = 0.5; d < len; d += 0.55) wood(x0 + dx * d, 0.12, z0 + dz * d, 1.8, 0.08, 0.48, ry, 0, 0, WOOD[Math.floor(srand() * 4)]);
        for (let d = 1; d < len; d += 1.8) for (const o of [-0.85, 0.85]) wood(x0 + dx * d - dz * o, -0.2, z0 + dz * d + dx * o, 0.18, 1.0, 0.18);
        const ex = x0 + dx * (len - 0.4) - dz * 0.85, ez = z0 + dz * (len - 0.4) + dx * 0.85;
        wood(ex, 0.75, ez, 0.14, 1.5, 0.14); lampL.push([ex, 1.6, ez, 0, 2.2, 2.2, 2.2]);
        MAP.spots.push({ x: ex, y: 1.4, z: ez, color: 0xffc070, base: 16, flame: false });
      };
      const shallow = (x0, z0, x1, z1) => {
        const m = new THREE.Mesh(flatPlane(), shallowM); m.scale.set(x1 - x0, 1, z1 - z0); m.position.set((x0 + x1) / 2, 0.03, (z0 + z1) / 2); roomGroup.add(m);
        m.scale.set((x1 - x0) * 1.12, 1, (z1 - z0) * 1.12); hazArea('water', { rect: [x0, z0, x1, z1] }, m);
        
        for (let k = 0; k < (x1 - x0) * (z1 - z0) / 6; k++) { const x = sr(x0 + 0.3, x1 - 0.3), z = sr(z0 + 0.3, z1 - 0.3); if (!isFloor(Math.floor(x), Math.floor(z))) continue; if (srand() < 0.5) algaL.push([x, 0.3, z, sr(0, 3), 1, sr(0.5, 1.1), 1, sr(-0.3, 0.3), sr(-0.3, 0.3)]); else padL.push([x, 0.045, z, sr(0, 3), sr(0.18, 0.32), 1, sr(0.18, 0.32)]); }
      };
      const ribs = (x, z, ry, s = 1) => {
        const c = Math.cos(ry), sn = Math.sin(ry);
        for (let k = 0; k < 6; k++) { const o = (k - 2.5) * 0.9 * s, q = s * (1.35 - Math.abs(k - 2.5) * 0.13); ribL.push([x + sn * o, 0, z + c * o, ry, q, q * 1.3, q]); }
        boneL.push([x, 0.2, z, ry + Math.PI / 2, 0.2 * s, 6 * s, 0.2 * s, 0, Math.PI / 2]);
        addObs(x, z, 1.2 * s);
      };
      const caus3 = caus.clone(); caus3.needsUpdate = true; caus3.repeat.set(1.5, 1.5);
      const softA = canvasTex(128, 128, (g2, w, h) => { g2.fillStyle = '#000'; g2.fillRect(0, 0, w, h); g2.filter = 'blur(9px)'; g2.fillStyle = '#fff'; g2.beginPath(); g2.ellipse(64, 64, 50, 48, 0, 0, TAU); g2.fill(); g2.fillRect(22, 22, 84, 84); g2.filter = 'none'; });
      softA.colorSpace = THREE.NoColorSpace;
      const shallowM = new THREE.MeshStandardMaterial({ alphaMap: softA, color: 0x3aa0b4, transparent: true, opacity: 0.85, roughness: 0.08, metalness: 0.3, emissive: 0xffffff, emissiveMap: caus3, emissiveIntensity: 0.45, depthWrite: false });
      const netTex = canvasTex(64, 64, (g2, w, h) => { g2.clearRect(0, 0, w, h); g2.strokeStyle = 'rgba(200,190,150,.9)'; g2.lineWidth = 1.5; for (let k = 0; k <= 8; k++) { g2.beginPath(); g2.moveTo(k * 8, 0); g2.lineTo(k * 8 + 4, h); g2.stroke(); g2.beginPath(); g2.moveTo(0, k * 8); g2.lineTo(w, k * 8 + 3); g2.stroke(); } }, 3, 2);
      /* margem: pedras soltas, algas e plâncton brilhando na água logo depois da borda */
      for (const [i, j] of rimCells) {
        const x = i + 0.5, z = j + 0.5;
        if (srand() < 0.14) rockL.push([x + sr(-0.3, 0.3), 0.1, z + sr(-0.3, 0.3), sr(0, 3), sr(0.45, 0.8), sr(0.35, 0.6), sr(0.45, 0.8)]);
        let ox = 0, oz = 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (isFloor(i + di, j + dj)) { ox -= di; oz -= dj; }
        if (srand() < 0.22) for (let k = 0; k < 3; k++) algaL.push([x + ox * sr(0.7, 1.6) + sr(-0.4, 0.4), 0.15, z + oz * sr(0.7, 1.6) + sr(-0.4, 0.4), sr(0, 3), 1, sr(0.5, 1.2), 1, sr(-0.4, 0.4), sr(-0.4, 0.4)]);
        if (srand() < 0.3) dotL.push([x + ox * sr(1, 3) + sr(-0.5, 0.5), -0.02, z + oz * sr(1, 3) + sr(-0.5, 0.5), 0, 1, 1, 1]);
        if (srand() < 0.08) padL.push([x + ox * sr(1, 2.5), -0.03, z + oz * sr(1, 2.5), sr(0, 3), sr(0.22, 0.4), 1, sr(0.22, 0.4)]);
      }
      /* colunas de pedra que saem da água, longe da frente das salas */
      const g = M.g;
      for (let b = 0; b < g.h; b += 2) for (let a = 0; a < g.w; a += 2) {
        const i = a + g.x0, j = b + g.z0; if (isFloor(i, j) || srand() > 0.2) continue;
        let near = 99; for (let dj = -7; dj <= 7; dj++) for (let di = -7; di <= 7; di++) if (isFloor(i + di, j + dj)) near = Math.min(near, Math.max(Math.abs(di), Math.abs(dj)));
        if (near < 3 || near > 7) continue;
        let front = false; for (let k = 1; k <= 9; k++) for (let di = -2; di <= 2; di++) if (isFloor(i + di, j - k)) front = true;
        const x = i + sr(0.2, 0.8), z = j + sr(0.2, 0.8);
        if (front) { rockL.push([x, 0, z, sr(0, 3), sr(0.5, 1.2), sr(0.3, 0.7), sr(0.5, 1.2)]); continue; }
        const s = sr(1.2, 2.4), h = sr(5, 11);
        stalA.push([x, h / 2 - 0.2, z, sr(0, 3), 0.9 * s, h, 0.9 * s]);
        stalB.push([x + sr(-0.6, 0.6), 1.2, z + sr(-0.6, 0.6), sr(0, 3), 0.7 * s, 2.6, 0.7 * s]);
        rockL.push([x, 0, z, sr(0, 3), 1.3 * s, 0.4 * s, 1.3 * s]);
      }
      /* névoa rasteira sobre a água */
      const mistTex = canvasTex(128, 128, (g2, w, h) => { const gr = g2.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(190,240,255,.55)'); gr.addColorStop(1, 'rgba(190,240,255,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, w, h); });
      for (let k = 0; k < 70; k++) { const x = sr(bx0 - 6, bx1 + 6), z = sr(bz0 - 6, bz1 + 6); if (isFloor(Math.floor(x), Math.floor(z))) continue; mistL.push([x, sr(0.2, 0.9), z, sr(0, 3), sr(4, 8), 1, sr(3, 6)]); }
      /* pontes: tábuas, postes, corda e pilares na água */
      const plankTex = canvasTex(128, 128, (g2, w, h) => { for (let k = 0; k < 8; k++) { g2.fillStyle = `hsl(${rand(22, 32)},${rand(25, 38)}%,${rand(17, 27)}%)`; g2.fillRect(0, k * 16, w, 15); g2.fillStyle = 'rgba(0,0,0,.5)'; g2.fillRect(0, k * 16 + 15, w, 1); for (let n = 0; n < 6; n++) { g2.fillStyle = 'rgba(0,0,0,.18)'; g2.fillRect(rand(0, w), k * 16 + rand(2, 12), rand(10, 40), 1); } g2.fillStyle = '#1a120c'; g2.fillRect(rand(4, 20), k * 16 + 6, 3, 3); g2.fillRect(w - rand(8, 24), k * 16 + 6, 3, 3); } });
      for (const c of M.cors) {
        const vert = c.h > c.w, L = vert ? c.h : c.w;
        const t = plankTex.clone(); t.needsUpdate = true; t.repeat.set(1, L / 2.2);
        const deck = new THREE.Mesh(flatPlane(), std(0xffffff, { map: t, roughness: 0.85 })); deck.scale.set(vert ? c.w - 0.2 : L + 0.6, 1, vert ? L + 0.6 : c.h - 0.2); deck.position.set(c.x + c.w / 2, 0.025, c.z + c.h / 2); if (!vert) { deck.rotation.y = Math.PI / 2; deck.scale.set(c.h - 0.2, 1, L + 0.6); } deck.receiveShadow = true; roomGroup.add(deck);
        for (let d = 0.3; d <= L - 0.3; d += 2.1) for (const o of [-0.2, (vert ? c.w : c.h) + 0.2]) {
          const x = vert ? c.x + o : c.x + d, z = vert ? c.z + d : c.z + o;
          wood(x, 0.45, z, 0.2, 1.3, 0.2); wood(x, -0.4, z, 0.26, 1.0, 0.26, 0, 0, 0, 0x2a2018);
        }
        for (const o of [-0.2, (vert ? c.w : c.h) + 0.2]) for (const y of [0.95, 0.55]) ropeL.push([vert ? c.x + o : c.x + L / 2, y, vert ? c.z + L / 2 : c.z + o, vert ? 0 : Math.PI / 2, 1, 1, L, Math.PI / 2 * 0, 0]);
      }
      /* luzes das paredes: viram tufos de cogumelos brilhando na margem */
      autoTorches({ color: 0x4affd0, y: 1.6, step: 9, flame: false, stand: false, base: 18 });
      let alt = 0;
      for (const s of M.spots.slice()) {
        if (s.lx === undefined) continue;
        let x = s.x, z = s.z;
        for (let k = 0; k < 6 && !isFloor(Math.floor(x), Math.floor(z)); k++) { x += (s.lx || 0) * 1.6; z += (s.lz || 0) * 1.6; }
        const inCor = !inRoom(Math.floor(x), Math.floor(z));
        if (inCor) { s.color = 0xffc070; wood(s.x - (s.lx || 0) * 0.6, 0.9, s.z - (s.lz || 0) * 0.6, 0.16, 1.8, 0.16); lampL.push([s.x - (s.lx || 0) * 0.6, 1.9, s.z - (s.lz || 0) * 0.6, 0, 2.4, 2.4, 2.4]); s.x -= (s.lx || 0) * 0.6; s.z -= (s.lz || 0) * 0.6; s.y = 1.6; s.lx = s.lz = 0; continue; }
        x += (s.lx || 0) * 0.6; z += (s.lz || 0) * 0.6;
        s.x = x; s.z = z; s.lx = s.lz = 0; s.color = (alt++ % 3 === 2) ? 0xd070ff : 0x4affd0;
        shroom(x, z, sr(0.55, 0.8), s.color === 0xd070ff ? 1 : 0, true, false); s.y = 1.8;
      }
      for (const r of M.rooms) {
        const X = f => r.x + r.w * f, Z = f => r.z + r.h * f;
        if (r.id === 'la0') {
          dock(r.x + r.w + 0.2, Z(0.3), 1, 0, 5); boat(r.x + r.w + 3.4, Z(0.3) + 2.0, Math.PI / 2 + 0.2);
          boat(X(0.2), Z(0.8), 0.6, Math.PI * 0.92); addObs(X(0.2), Z(0.8), 1.1);
          for (const [fx, fz] of [[0.12, 0.3], [0.88, 0.75]]) stal(X(fx), Z(fz), 0.7);
          for (let k = 0; k < 3; k++) wood(X(0.72) + k * 0.6, 0.35, Z(0.25), 0.5, 0.7, 0.5); addObs(X(0.72) + 0.6, Z(0.25), 1.0);
          shroom(X(0.3), Z(0.25), 0.6, 1);
        }
        if (r.id === 'la1') {
          // cabanas de pescador: postes, teto inclinado e redes
          const hut = (x, z, ry) => {
            for (const [ox, oz] of [[-1.4, -1.1], [1.4, -1.1], [-1.4, 1.1], [1.4, 1.1]]) wood(x + ox, 1.2, z + oz, 0.22, 2.4, 0.22);
            wood(x, 2.55, z - 0.55, 3.4, 0.12, 1.5, ry, 0.35, 0, 0x8a7448); wood(x, 2.55, z + 0.55, 3.4, 0.12, 1.5, ry, -0.35, 0, 0x9a8250);
            wood(x, 0.35, z - 1.0, 2.6, 0.7, 0.12, 0, 0, 0, 0x4a3828); wood(x - 1.3, 0.35, z, 0.12, 0.7, 2.0, 0, 0, 0, 0x4a3828);
            addObs(x - 0.7, z, 1.1); addObs(x + 0.7, z, 1.1);
          };
          hut(X(0.15), Z(0.2)); hut(X(0.85), Z(0.8));
          for (const [fx, fz] of [[0.3, 0.3], [0.7, 0.28], [0.3, 0.72], [0.68, 0.7]]) stal(X(fx), Z(fz), 0.85);
          // varais de rede
          for (const [x, z] of [[X(0.86), Z(0.18)], [X(0.14), Z(0.82)]]) { wood(x - 1.4, 1.0, z, 0.14, 2.0, 0.14); wood(x + 1.4, 1.0, z, 0.14, 2.0, 0.14); ropeL.push([x, 1.9, z, Math.PI / 2, 1, 1, 2.8]); netL.push([x, 1.25, z, 0, 2.6, 1.3, 1]); addObs(x, z, 1.0); }
          shallow(X(0.42), Z(0.42), X(0.58), Z(0.62));
          dock(r.x + 3.0, r.z + 12, -1, 0, 6); boat(r.x - 1.5, r.z + 9.6, Math.PI / 2 - 0.3);
          dock(X(0.75), r.z - 0.2, 0, -1, 4); boat(X(0.75) + 2.2, r.z - 3.2, 0.2);
          for (const [x, z] of [[X(0.2), Z(0.5)], [X(0.8), Z(0.5)]]) { wood(x, 0.45, z, 0.7, 0.9, 0.7, 0.3); wood(x + 0.7, 0.35, z + 0.3, 0.55, 0.7, 0.55, -0.2); addObs(x + 0.3, z, 0.9); }
        }
        if (r.id === 'la2') {
          fountain(X(0.5), Z(0.55), 0x4affe0);
          for (const [fx, fz, s, c] of [[0.18, 0.3, 1.3, 0], [0.82, 0.32, 1.2, 1], [0.2, 0.82, 1.1, 1], [0.8, 0.82, 1.35, 0], [0.5, 0.88, 0.8, 0]]) shroom(X(fx), Z(fz), s, c);
          // estátua da serpente que os pescadores adoravam
          const st = std(0x5a6a72, { roughness: 0.9, flatShading: true }), sx = X(0.5), sz = r.z + 2.6;
          const base = new THREE.Mesh(G('laStB', () => new THREE.CylinderGeometry(1.1, 1.3, 0.6, 8)), st); base.position.set(sx, 0.3, sz); rAdd(base);
          const sgL = [];
          for (let k = 0; k < 5; k++) { const sc = 1 - k * 0.1; sgL.push([sx + Math.sin(k * 0.9) * 0.4, 0.8 + k * 0.55, sz + Math.cos(k * 0.9) * 0.2 - 0.2, 0, sc, sc, sc]); }
          sgL.push([sx, 3.4, sz + 0.5, 0, 0.9, 0.63, 1.35]);
          inst(G('laStS', () => new THREE.SphereGeometry(0.5, 10, 8)), st, sgL);
          inst(G('laStE', () => new THREE.SphereGeometry(0.08, 6, 6)), BM(0x7affe0), [[sx - 0.27, 3.5, sz + 0.8, 0, 1, 1, 1], [sx + 0.27, 3.5, sz + 0.8, 0, 1, 1, 1]], false);
          addObs(sx, sz, 1.3);
          for (let k = 0; k < 14; k++) tiny(X(sr(0.08, 0.92)), Z(sr(0.08, 0.92)));
        }
        if (r.id === 'la3') {
          shallow(r.x + 2, Z(0.6), r.x + r.w - 1.5, r.z + r.h - 1.2);
          for (const [fx, fz, s] of [[0.25, 0.25, 1], [0.72, 0.3, 0.9], [0.3, 0.75, 0.8], [0.75, 0.78, 1.0]]) stal(X(fx), Z(fz), s);
          shroom(X(0.5), Z(0.2), 1.0, 1); shroom(X(0.13), Z(0.26), 0.8, 0);
          for (let k = 0; k < 30; k++) { const x = X(sr(0.05, 0.95)), z = Z(sr(0.62, 0.95)); if (isFloor(Math.floor(x), Math.floor(z)) && !blocked(x, z, 0.3)) algaL.push([x, 0.35, z, sr(0, 3), 1.2, sr(0.8, 1.6), 1.2, sr(-0.3, 0.3), sr(-0.3, 0.3)]); }
          ribs(X(0.5), Z(0.82), 0.2, 0.8);
        }
        if (r.id === 'la4') {
          boat(X(0.25), Z(0.28), 0.5, 0.5); addObs(X(0.25), Z(0.28), 1.2);
          boat(X(0.78), Z(0.24), -0.9, -0.4); addObs(X(0.78), Z(0.24), 1.2);
          boat(X(0.3), Z(0.78), 2.2, Math.PI * 0.9); addObs(X(0.3), Z(0.78), 1.2);
          boat(X(0.72), Z(0.74), 1.4, 0.3); addObs(X(0.72), Z(0.74), 1.2);
          for (let k = 0; k < 10; k++) { const x = X(sr(0.1, 0.9)), z = Z(sr(0.1, 0.9)); if (Math.hypot(x - X(0.5), z - Z(0.5)) < 4 || blocked(x, z, 0.4)) continue; wood(x, 0.05, z, 0.12, 0.06, sr(1.2, 2.2), sr(0, 3), 0, 0, 0x3a2e22); }
          stal(X(0.52), Z(0.14), 0.8); stal(X(0.1), Z(0.75), 0.7);
          shallow(X(0.4), Z(0.58), X(0.62), Z(0.8));
          dock(r.x + r.w + 0.2, Z(0.2), 1, 0, 4); boat(r.x + r.w + 2.8, Z(0.2) + 1.8, Math.PI / 2);
        }
        if (r.id === 'la5') {
          // o poço da serpente, com brilho roxo no fundo
          const pg = new THREE.Mesh(discGeo(), new THREE.MeshBasicMaterial({ color: 0x9a4aff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); pg.scale.set(3.6, 1, 2.6); pg.position.set(X(0.5), -0.04, r.z + 2.6); roomGroup.add(pg); LA.poolGlow = pg;
          MAP.spots.push({ x: X(0.5), y: 0.6, z: r.z + 3, color: 0xa050ff, base: 30, flame: false });
          for (const [fx, fz] of [[0.25, 0.3], [0.75, 0.3], [0.22, 0.72], [0.78, 0.72]]) stal(X(fx), Z(fz), 1.05);
          shallow(r.x + 2, Z(0.42), r.x + 8, Z(0.75)); shallow(r.x + r.w - 8, Z(0.25), r.x + r.w - 2, Z(0.55));
          ribs(X(0.12), Z(0.2), 1.2, 1.0); ribs(X(0.88), Z(0.85), -0.4, 0.9);
          shroom(X(0.38), Z(0.9), 0.9, 1); shroom(X(0.62), Z(0.9), 0.9, 1);
          for (let k = 0; k < 16; k++) { const a = sr(0, TAU); boneL.push([X(0.5) + Math.sin(a) * sr(5, 8), 0.06, r.z + 6 + Math.abs(Math.cos(a)) * sr(1, 3), sr(0, 3), 0.07, sr(0.4, 0.9), 0.07, 0, Math.PI / 2]); }
        }
        wallScatter(r, r.t === 'start' ? 5 : 10, (x, z) => { if (srand() < 0.6) tiny(x, z); else rockL.push([x, 0.08, z, sr(0, 3), sr(0.3, 0.6), sr(0.2, 0.4), sr(0.3, 0.6)]); });
      }
      /* 6. bordas de cada ilha, para as criaturas e os tentáculos */
      for (const r of M.rooms) {
        const list = [];
        for (let j = r.z; j < r.z + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) {
          if (!isFloor(i, j) || nearDoor(r, i + 0.5, j + 0.5, 3.5)) continue;
          for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!isFloor(i + di, j + dj) && !isFloor(i + di * 2, j + dj * 2)) { list.push({ x: i + 0.5, z: j + 0.5, nx: di, nz: dj }); break; }
        }
        LA.shores[r.id] = list;
      }
      const algaM = std(0x2aff9a, { emissive: 0x1acc7a, emissiveIntensity: 0.9, roughness: 0.5 });
      const capAM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), capBM = { emissiveIntensity: 1 };
      const stAll = [...stalA.map(q => [...q, 0, 0, 0x2e3a44].slice(0, 10)), ...stalB.map(q => { const o = q.slice(0, 9); while (o.length < 9) o.push(0); o.push(0x3e4c56); return o; })];
      stAll.forEach(q => { while (q.length < 9) q.splice(q.length, 0, 0); });
      const stM = inst(G('laStal', () => new THREE.ConeGeometry(1, 1, 7)), std(0xffffff, { roughness: 0.9, flatShading: true }), stAll);
      if (stM) { stAll.forEach((q, i) => stM.setColorAt(i, tmpC.setHex(q[9] ?? 0x2e3a44))); stM.instanceColor.needsUpdate = true; }
      inst(G('laRock', () => new THREE.DodecahedronGeometry(1)), std(0x2e3a40, { roughness: 0.8, flatShading: true }), rockL);
      inst(G('laStem', () => new THREE.CylinderGeometry(0.16, 0.22, 1, 8)), std(0xd8e8e0, { roughness: 0.7, emissive: 0x1a4a40, emissiveIntensity: 0.5 }), stemL, false);
      const caps = [...capA, ...capB], capM = inst(G('laCap', () => new THREE.SphereGeometry(0.5, 14, 8, 0, TAU, 0, Math.PI / 2)), capAM, caps);
      if (capM) { caps.forEach((q, i) => capM.setColorAt(i, tmpC.setHex(i < capA.length ? 0x5affd8 : 0xe890ff))); capM.instanceColor.needsUpdate = true; }
      inst(G('laAlga', () => { const ge = new THREE.ConeGeometry(0.05, 1, 4); ge.translate(0, 0.5, 0); return ge; }), algaM, algaL, false);
      const dots = [...dotL, ...lampL], dotM = inst(G('laDot', () => new THREE.SphereGeometry(0.06, 6, 5)), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), dots, false);
      if (dotM) { dots.forEach((q, i) => dotM.setColorAt(i, tmpC.setHex(i < dotL.length ? 0x8affe8 : 0xffc070))); dotM.instanceColor.needsUpdate = true; }
      const wm = inst(G('laUB', () => new THREE.BoxGeometry(1, 1, 1)), std(0xffffff, { roughness: 0.85 }), woodL);
      if (wm) { woodL.forEach((t, i) => wm.setColorAt(i, tmpC.setHex(t[9]))); wm.instanceColor.needsUpdate = true; }
      inst(G('laRope', () => { const ge = new THREE.CylinderGeometry(0.025, 0.025, 1, 4); ge.rotateX(Math.PI / 2); return ge; }), std(0x8a7a5a), ropeL, false);
      inst(G('laBoat', () => new THREE.SphereGeometry(1, 14, 8, 0, TAU, Math.PI / 2, Math.PI / 2)), std(0x7a5438, { roughness: 0.85, side: THREE.DoubleSide }), boatL);
      inst(G('laMist', () => { const ge = new THREE.PlaneGeometry(1, 1); ge.rotateX(-Math.PI / 2); return ge; }), new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false }), mistL, false);
      inst(G('laBone', () => new THREE.CylinderGeometry(1, 0.7, 1, 6)), std(0xd8d0b8, { roughness: 0.8 }), boneL);
      inst(G('laPad', () => new THREE.CircleGeometry(1, 10).rotateX(-Math.PI / 2)), std(0x2a7a4a, { emissive: 0x0a3a20, emissiveIntensity: 0.4, roughness: 0.6 }), padL, false);
      inst(G('laRib', () => new THREE.TorusGeometry(1, 0.07, 5, 14, Math.PI)), std(0xd8d0b8, { roughness: 0.8 }), ribL);
      inst(G('laNet', () => new THREE.PlaneGeometry(1, 1)), new THREE.MeshStandardMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide, alphaTest: 0.3 }), netL, false);
      for (let k = 0; k < 6; k++) { const tg = lakeTentacle(); roomGroup.add(tg); LA.tents.push({ g: tg, on: false }); }

      return dt => {
        const t = S.clock;
        caus.offset.x += dt * 0.012; caus.offset.y += dt * 0.008; caus2.offset.x -= dt * 0.018; caus2.offset.y += dt * 0.006;
        waterM.emissiveIntensity = 0.36 + 0.08 * Math.sin(t * 0.9);
        capAM.color.setScalar(0.82 + 0.18 * Math.sin(t * 1.4)); algaM.emissiveIntensity = 0.7 + 0.3 * Math.sin(t * 2.1);
        if (LA.poolGlow) LA.poolGlow.material.opacity = 0.28 + 0.12 * Math.sin(t * 1.7);
        if (Math.random() < dt * 7) emit(camTarget.x + rand(-20, 20), rand(0.2, 1.2), camTarget.z + rand(-14, 14), 0xbfe8ff, 1, { speed: 0.15, up: 0.05, life: 3.2, size: 1.4, grav: 0 });
        if (Math.random() < dt * 8) emit(camTarget.x + rand(-18, 18), rand(0.3, 3), camTarget.z + rand(-12, 12), Math.random() < 0.7 ? 0x5affd8 : 0xd070ff, 1, { speed: 0.2, up: 0.2, life: 2.6, size: 0.18, grav: -0.05 });
        for (const h of hazards) if (h.kind === 'water' && h.rect && Math.abs(h.x - camTarget.x) < 24 && Math.random() < dt * 1.5) ringFx(rand(h.rect[0] + 0.5, h.rect[2] - 0.5), rand(h.rect[1] + 0.5, h.rect[3] - 0.5), 0x9af0ff, rand(0.6, 1.2), 1.2);
        for (const h of hazards) if (h.kind === 'la_tinta' && Math.random() < dt * 6) emit(h.x + rand(-h.r, h.r) * 0.6, 0.1, h.z + rand(-h.r, h.r) * 0.6, 0x8a4aff, 1, { speed: 0.2, up: 0.8, life: 0.7, size: 0.4, grav: 0.2 });
        for (const e of enemies) {
          if (e.dead) continue;
          const ud = e.mesh.userData;
          if (ud.segs) ud.segs.forEach((s, k) => { s.position.x = Math.sin(S.clock * 9 + e.wob - k * 0.8) * 0.12 * k; });
          if (ud.rig) {
            const head = ud.head; head.rotation.y = Math.sin(t * 0.8) * 0.2; head.rotation.x = Math.sin(t * 1.3) * 0.08;
            ud.jaw.rotation.x = 0.28 + Math.max(0, Math.sin(t * 2.2)) * 0.25; ud.rip.scale.setScalar(3.0 + Math.sin(t * 3) * 0.2); ud.frag.rotation.y += dt * 1.5;
            if (!(e.act && e.act.dive)) { ud.rig.visible = true; ud.rig.position.y += ((Math.sin(t * 1.6) * 0.12) - ud.rig.position.y) * Math.min(1, dt * 4); ud.aura.visible = true; }
          }
        }
        if (S.mode !== 'play') return;
        for (const e of enemies) if (!e.laSeen && !e.dead && e.type.startsWith('la_') && e.spawnT > 0.5) emergeFromWater(e); else if (!e.laSeen) e.laSeen = true;
        updRises(dt); updTentacles(dt);
        const r = S.cur, sh = r && LA.shores[r.id];
        if (S.state === 'fight' && sh && sh.length) {
          LA.tentT -= dt;
          if (LA.tentT <= 0) {
            LA.tentT = r.t === 'boss' ? rand(5, 7) : rand(3.6, 5.6);
            const al = players.filter(p => !p.dead), pl = al[Math.floor(Math.random() * al.length)];
            if (pl) {
              let near = sh.filter(s => Math.hypot(s.x - pl.pos.x, s.z - pl.pos.z) < 6.5);
              if (!near.length) near = sh.filter(s => Math.hypot(s.x - pl.pos.x, s.z - pl.pos.z) < 11);
              if (!near.length) near = sh;
              const s = near[Math.floor(Math.random() * near.length)];
              if (s) tentacle(s.x + s.nx * 1.3, s.z + s.nz * 1.3, -s.nx, -s.nz, 6.2, 1.3, 18);
            }
          }
        } else LA.tentT = 2.5;
        if (S.state === 'explore') {
          const onB = players.filter(p => !p.dead && !roomAt(p.pos.x, p.pos.z) && isFloor(Math.floor(p.pos.x), Math.floor(p.pos.z)));
          if (onB.length) {
            LA.bridgeT -= dt;
            if (LA.bridgeT <= 0) {
              LA.bridgeT = rand(2.6, 4.2);
              const pl = onB[Math.floor(Math.random() * onB.length)], c = M.cors.find(q => pl.pos.x >= q.x && pl.pos.x <= q.x + q.w && pl.pos.z >= q.z && pl.pos.z <= q.z + q.h);
              if (c) {
                const vert = c.h > c.w, s = Math.random() < 0.5 ? -1 : 1, ahead = rand(1, 3) * (pl.mz || pl.mx ? 1 : 0);
                if (vert) { const z = clamp(pl.pos.z + (pl.mz || 0) * ahead, c.z + 1, c.z + c.h - 1), x = s < 0 ? c.x - 1.4 : c.x + c.w + 1.4; tentacle(x, z, -s, 0, c.w + 2.8, 1.25, 12); }
                else { const x = clamp(pl.pos.x + (pl.mx || 0) * ahead, c.x + 1, c.x + c.w - 1), z = s < 0 ? c.z - 1.4 : c.z + c.h + 1.4; tentacle(x, z, 0, -s, c.h + 2.8, 1.25, 12); }
              }
            }
          } else LA.bridgeT = 1.5;
        }
      };
    },
    enemies: {
      la_peixe: { name: 'Homem-Peixe', ai: 'melee', hp: 40, speed: 4.3, r: 0.5, h: 2.0, dmg: 11, atkCd: 1.0, wind: 0.38, build: lakeFishman, color: 0x5ac8a8 },
      la_tinta: { name: 'Cospe-Tinta', ai: 'la_tinta', hp: 32, speed: 3.0, r: 0.5, h: 1.7, dmg: 10, shot: { color: 0xb070ff, speed: 9, size: 0.36 }, build: lakeInker, color: 0xb070ff },
      la_enguia: { name: 'Enguia Elétrica', ai: 'la_enguia', hp: 22, speed: 6.0, r: 0.42, h: 1.0, dmg: 15, chill: true, build: lakeEel, color: 0xffe85a },
      la_caranguejo: { name: 'Caranguejo de Pedra', ai: 'brute', hp: 250, speed: 2.2, r: 1.1, h: 2.0, dmg: 23, build: lakeCrab, color: 0x7affe0 }
    },
    bosses: {
      abissal: {
        type: { name: 'Abissal, a Serpente do Lago', hp: 1800, speed: 2.2, r: 1.9, h: 5.6, build: lakeSerpent, color: 0x4affe0 },
        def: { pools: [['la_mergulho', 'volley', 'la_tentaculos'], ['la_mergulho', 'la_tentaculos', 'summon', 'ring'], ['la_mergulho', 'la_tentaculos', 'spiral', 'summon', 'ring']], summon: ['la_peixe', 'la_peixe', 'la_enguia'], c1: 0x4affe0, c2: 0x7ab8ff, c3: 0xb04aff, keep: 5,
          intro: 'Abissal: Vocês fazem barulho demais na minha água.', p2: 'Abissal: Filhos do lago, subam! Arrastem todos para o fundo!', p3: 'Abissal: O SOL NEGRO ME CHAMA! AFUNDEM COMIGO!', death: 'Abissal: A luz... chega... até o fundo...',
          tip: 'Dica: quando a serpente mergulha, o círculo mostra onde ela vai subir. Saiam dele!' }
      }
    },
    bossPatterns: {
      la_mergulho(e, ph) {
        const ud = e.mesh.userData, room = S.cur;
        let left = ph === 3 ? 2 : 1;
        const act = { t: 99, lock: true, dive: true, st: 'down', k: 0, fn(dt) {
          this.k += dt;
          if (this.st === 'down') {
            ud.rig.position.y = -7 * Math.min(1, (this.k / 0.6) ** 2); e.inv = 0.3;
            if (Math.random() < 0.6) emit(e.pos.x + rand(-1.5, 1.5), 0.2, e.pos.z + rand(-1.5, 1.5), 0xbff8ff, 3, { speed: 2, up: 4, life: 0.6, size: 0.5 });
            if (this.k >= 0.6) {
              this.st = 'under'; this.k = 0; ud.rig.visible = false; ud.aura.visible = false; ringFx(e.pos.x, e.pos.z, 0x7affe0, 3.4);
              const tg = nearestPlayer(e.pos.x, e.pos.z); let p = null;
              for (let k = 0; k < 20 && !p; k++) {
                const a = Math.random() * TAU, d = k < 10 ? rand(0, 2.2) : rand(2, 6), q = { x: (tg ? tg.pos.x : e.pos.x) + Math.sin(a) * d, z: (tg ? tg.pos.z : e.pos.z) + Math.cos(a) * d };
                if (!blocked(q.x, q.z, e.r + 0.2) && (!room || (q.x > room.x + 2 && q.x < room.x + room.w - 2 && q.z > room.z + 2 && q.z < room.z + room.h - 2))) p = q;
              }
              p = p || { x: e.pos.x, z: e.pos.z };
              e.pos.x = p.x; e.pos.z = p.z; ud.rig.position.y = -7;
              const me = this, R2 = 3.6;
              telegraph(p.x, p.z, R2, ph === 3 ? 0.9 : 1.15, 0x4affe0, () => {
                if (e.act !== me || e.dead) return;
                me.st = 'up'; me.k = 0; ud.rig.visible = true; ud.aura.visible = true;
                boom(p.x, p.z, 0x7affe0, 40, 1.3); emit(p.x, 0.5, p.z, 0xdff8ff, 40, { speed: 6, up: 9, life: 0.9, size: 0.7, grav: -8 }); ringFx(p.x, p.z, 0x7affe0, R2 + 1, 0.6); shake(0.55);
                eachPlayer(pl => { const dx = pl.pos.x - p.x, dz = pl.pos.z - p.z, l = Math.hypot(dx, dz) || 1; if (l < R2 + pl.r * 0.5 && hurtPlayer(28, { x: p.x, z: p.z }) === true) { pl.kb.x += dx / l * 16; pl.kb.z += dz / l * 16; } });
                if (ph > 1) { const n = ph === 2 ? 12 : 16; for (let i = 0; i < n; i++) { const a = i / n * TAU; enemyShot(e, Math.sin(a), Math.cos(a), 8, 12, 0x7ab8ff, 0.38); } }
              }, k => { if (Math.random() < 0.35) ripple(p.x + rand(-R2, R2) * 0.6, p.z + rand(-R2, R2) * 0.6, 0x7affe0, 1.4); });
            }
          } else if (this.st === 'under') { e.inv = 0.3; if (this.k > 3) { this.st = 'up'; this.k = 0; ud.rig.visible = true; ud.aura.visible = true; } }
          else {
            ud.rig.position.y = -7 * Math.max(0, 1 - this.k / 0.4) ** 2;
            if (this.k >= 0.5) { ud.rig.position.y = 0; if (--left > 0) { this.st = 'down'; this.k = 0; } else this.t = 0; }
          }
        } };
        e.act = act; e.slamT = 1;
      },
      la_tentaculos(e, ph) {
        const n = ph === 1 ? 3 : ph === 2 ? 4 : 6;
        const al = players.filter(p => !p.dead);
        for (let i = 0; i < n; i++) {
          const pl = al[i % Math.max(1, al.length)]; if (!pl) break;
          const a = Math.random() * TAU, d = rand(3, 4.2), wx = pl.pos.x + Math.sin(a) * d, wz = pl.pos.z + Math.cos(a) * d;
          if (blocked(wx, wz, 0)) { const s = { x: wx, z: wz }; collide(s, 0.3); tentacle(s.x, s.z, -Math.sin(a), -Math.cos(a), 7, 1.0 + i * 0.15, 20); }
          else tentacle(wx, wz, -Math.sin(a), -Math.cos(a), 7, 1.0 + i * 0.15, 20);
        }
        e.slamT = 1;
      }
    },
    ai: {
      la_tinta(e, dt, c) {
        const sh = e.T.shot;
        e.face = Math.atan2(c.ux, c.uz); e.atk -= dt * c.slow; e.t += dt;
        if (e.t > 2.2) { e.t = 0; e.strafe = -(e.strafe || 1); }
        if (e.wind > 0) {
          e.wind -= dt * c.slow; emit(e.pos.x + c.ux * 0.5, 0.9, e.pos.z + c.uz * 0.5, sh.color, 1, { speed: 0.5, up: 0.5, life: 0.3, size: 0.5, grav: 0 });
          if (e.wind <= 0) {
            const life = clamp(c.dist / sh.speed + 0.1, 0.5, 2.2);
            enemyShot(e, c.ux, c.uz, sh.speed, e.T.dmg, sh.color, sh.size, { life, onEnd: p => { if (p.owner === 'e') addHazard(p.x, p.z, 1.8, 'la_tinta', 5); } });
            e.atk = rand(2.2, 3); hint('la_ink', 'Dica: a tinta do Cospe-Tinta deixa uma poça que prende os pés. Saiam dela.');
          }
          return;
        }
        let mx = 0, mz = 0; const s = e.strafe || 1;
        if (c.dist > 10) { mx = c.ux; mz = c.uz; } else if (c.dist < 6) { mx = -c.ux; mz = -c.uz; } else { mx = -c.uz * s * 0.6; mz = c.ux * s * 0.6; }
        moveE(e, mx, mz, e.T.speed * c.slow, dt);
        if (e.atk <= 0 && c.dist < 14) e.wind = 0.55;
      },
      la_enguia(e, dt, c) {
        if (e.fuse === undefined) {
          e.t += dt;
          const w = Math.sin(e.t * 6 + e.wob) * 0.85, mx = c.ux - c.uz * w, mz = c.uz + c.ux * w, l = Math.hypot(mx, mz) || 1;
          moveE(e, mx / l, mz / l, e.T.speed * c.slow, dt); e.face = Math.atan2(mx, mz);
          if (Math.random() < dt * 10) emit(e.pos.x + rand(-0.4, 0.4), 0.6, e.pos.z + rand(-0.4, 0.4), Math.random() < 0.5 ? 0xffe85a : 0x9affff, 1, { speed: 1.5, up: 1, life: 0.2, size: 0.3 });
          if (c.dist < 1.9) { e.fuse = 0.6; hint('la_eel', 'Dica: a enguia brilha antes do choque. Quem leva o choque fica lento.'); }
          return;
        }
        if (Math.random() < 0.5) emit(e.pos.x, 0.6, e.pos.z, 0x9affff, 2, { speed: 3, up: 2, life: 0.2, size: 0.35 });
        if (e.fuse - dt <= 0) eachPlayer(pl => { if (Math.hypot(pl.pos.x - e.pos.x, pl.pos.z - e.pos.z) < 3.2) bolt(V(e.pos.x, 0.6, e.pos.z), V(pl.pos.x, 1, pl.pos.z), 0x9affff); });
        AI.bomber(e, dt, c);
      }
    },
    hazards: {
      la_tinta: { color: 0x1a0a28, opacity: 0.82, pl(pl) { pl.slowT = Math.max(pl.slowT, 0.25); pl.slowK = Math.min(pl.slowK, 0.5); } }
    }
  });
})();
