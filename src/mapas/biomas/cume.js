/* ---------- Cume da Montanha (cap. 4, final): eclipse, ventos e fendas do Sol Negro ---------- */
(() => {
  const SU_L = {
    base: [0xc8b0ec, 0x2a1c3a, 1.05, 0xffd6a0, 1.45, 0x160c24],
    runes: [0xb8a0f0, 0x281a40, 1.0, 0xdcb8ff, 1.3, 0x120a1e],
    obs: [0xd0c0f0, 0x2c2238, 1.1, 0xffe0b0, 1.5, 0x181028],
    calm: [0xe2d4f4, 0x342a40, 1.15, 0xffe6b8, 1.7, 0x1c1430],
    bridge: [0xb498e0, 0x241434, 1.0, 0xffbe80, 1.4, 0x120a1c],
    boss: [0xccacf0, 0x26143a, 1.05, 0xffc880, 1.45, 0x0e0618],
    boss2: [0xa478e8, 0x1a0a2a, 0.85, 0xc878ff, 1.15, 0x0a0412],
    dark: [0x3a2a58, 0x040208, 0.1, 0x5a3a8a, 0.06, 0x020104],
    dawn: [0xfff0dc, 0x6a5a6a, 1.25, 0xffd8a0, 2.3, 0x8a6e8e]
  };
  const SU_PURPLE = 0xb04aff, SU_GOLD = 0xffc84a;
  let suFx = [], suSky = null;
  const suColor = new THREE.Color();
  function suWindP(x, y, z, vx, vz, color, life, size) {
    if (parts.length >= PMAX - 50) return;
    suColor.set(color).convertLinearToSRGB();
    parts.push({ x, y, z, vx, vy: rand(-0.2, 0.4), vz, life, max: life, r: suColor.r, g: suColor.g, b: suColor.b, size, grav: 0 });
  }
  function summitUI() {
    if (!document.getElementById('suStyle')) {
      const st = document.createElement('style'); st.id = 'suStyle';
      st.textContent = '#suWarn{position:absolute;top:13%;left:0;right:0;text-align:center;font-family:Cinzel,serif;font-weight:800;font-size:clamp(22px,3.2vw,34px);color:#f2dcff;text-shadow:0 0 16px rgba(190,90,255,.95),0 3px 6px #000;opacity:0;pointer-events:none}'
        + '#suWarn small{display:block;font-family:Nunito,sans-serif;font-size:16px;color:#f4ecff}'
        + '#suWarn.go{animation:suWarnA 2.4s ease forwards}@keyframes suWarnA{0%{opacity:0;transform:translateY(-10px) scale(1.12)}12%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0}}'
        + '#suDark{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 30%,rgba(6,0,14,.8));opacity:0}'
        + '#suDark.on{animation:suDarkA 1s linear forwards}@keyframes suDarkA{0%{opacity:1}70%{opacity:1}100%{opacity:0}}'
        + '#suDawn{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 20%,rgba(255,250,230,1),rgba(255,200,120,.7) 45%,rgba(255,170,90,.25));opacity:0}'
        + '#suDawn.go{animation:suDawnA 3.2s ease-out forwards}@keyframes suDawnA{0%{opacity:0}8%{opacity:1}100%{opacity:0}}';
      document.head.appendChild(st);
    }
    const hud = $('#hud');
    let w = document.getElementById('suWarn'), d = document.getElementById('suDark'), dw = document.getElementById('suDawn');
    if (!d) { d = document.createElement('div'); d.id = 'suDark'; hud.insertBefore(d, hud.firstChild); }
    if (!dw) { dw = document.createElement('div'); dw.id = 'suDawn'; hud.insertBefore(dw, hud.firstChild); }
    if (!w) { w = document.createElement('div'); w.id = 'suWarn'; hud.appendChild(w); }
    w.classList.remove('go'); d.classList.remove('on'); dw.classList.remove('go');
    return { w, d, dw };
  }
  const suRestart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  function suBatch() {
    const B = {};
    return {
      put(key, geo, mat, o, cast = true) { (B[key] || (B[key] = { geo, mat, cast, list: [] })).list.push(o.matrixWorld.clone()); },
      flush() { const out = {}; for (const k in B) { const b = B[k]; const m = new THREE.InstancedMesh(b.geo, b.mat, b.list.length); b.list.forEach((mx, i) => m.setMatrixAt(i, mx)); m.castShadow = b.cast; m.receiveShadow = true; roomGroup.add(m); out[k] = m; } return out; }
    };
  }
  const suNode = (parent, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => { const o = new THREE.Object3D(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); if (parent) parent.add(o); return o; };
  const addM = mat => { keepMats.add(mat); return mat; };

  /* ---------- modelos ---------- */
  const suMats = {};
  const sm = (k, f) => suMats[k] || (suMats[k] = f());
  function summitKnight() {
    const g = new THREE.Group(), arm = std(0x2a2438, { metalness: 0.65, roughness: 0.35 }), gold = std(0xd8a84a, { metalness: 0.8, roughness: 0.3 }), cloth = std(0x5a1a7a, { roughness: 0.9 });
    for (const s of [-1, 1]) { part(g, gaitGeometry('leg','suKLeg', () => new THREE.BoxGeometry(0.26, 0.75, 0.3)), arm, s * 0.2, 0.38, 0); part(g, gaitGeometry('foot','suKBoot', () => new THREE.BoxGeometry(0.3, 0.18, 0.4)), gold, s * 0.2, 0.09, 0.04); }
    part(g, G('suKTorso', () => new THREE.BoxGeometry(0.78, 0.85, 0.5)), arm, 0, 1.2, 0);
    part(g, G('suKBelt', () => new THREE.BoxGeometry(0.82, 0.14, 0.54)), gold, 0, 0.8, 0);
    part(g, G('suKTabard', () => new THREE.BoxGeometry(0.44, 0.75, 0.05)), cloth, 0, 0.62, 0.28);
    part(g, G('suKEmb', () => new THREE.CircleGeometry(0.15, 16)), BM(0x07030c), 0, 1.25, 0.26);
    part(g, G('suKEmbR', () => new THREE.TorusGeometry(0.17, 0.035, 6, 20)), BM(SU_GOLD), 0, 1.25, 0.26);
    for (const s of [-1, 1]) { const p = part(g, G('suKPaul', () => new THREE.SphereGeometry(0.25, 10, 8, 0, TAU, 0, Math.PI / 2)), arm, s * 0.5, 1.55, 0); p.scale.set(1.1, 0.8, 1); part(g, G('suKPSpk', () => new THREE.ConeGeometry(0.06, 0.3, 5)), gold, s * 0.58, 1.75, 0).rotation.z = -s * 0.5; }
    part(g, G('suKHelm', () => new THREE.CylinderGeometry(0.24, 0.27, 0.48, 10)), arm, 0, 1.9, 0);
    part(g, G('suKVisor', () => new THREE.BoxGeometry(0.36, 0.06, 0.06)), BM(0xd070ff), 0, 1.92, 0.25);
    for (const s of [-1, 1]) { const h = part(g, G('suKHorn', () => new THREE.ConeGeometry(0.07, 0.5, 6)), gold, s * 0.24, 2.25, -0.02); h.rotation.z = -s * 0.55; }
    const cp = new THREE.Group(); cp.position.set(0, 1.6, -0.3); g.add(cp); const c = part(cp, G('suKCape', () => { const ge = new THREE.BoxGeometry(0.66, 1.3, 0.05); ge.translate(0, -0.65, 0); return ge; }), cloth, 0, 0, 0); cp.rotation.x = 0.15;
    const sw = part(g, G('suKSword', () => new THREE.BoxGeometry(0.09, 0.08, 1.35)), std(0xb8b0d0, { metalness: 0.9, roughness: 0.25, emissive: 0x6a1aaa, emissiveIntensity: 0.5 }), 0.45, 1.0, 0.5); sw.rotation.x = 0.2;
    part(g, G('suKGuard', () => new THREE.BoxGeometry(0.32, 0.06, 0.06)), gold, 0.45, 0.98, -0.12);
    const sh = part(g, G('suKShield', () => new THREE.CylinderGeometry(0.42, 0.42, 0.08, 14)), arm, -0.5, 1.1, 0.22); sh.rotation.set(Math.PI / 2, 0, 0.2);
    part(g, G('suKShE', () => new THREE.CircleGeometry(0.22, 16)), BM(SU_GOLD), -0.5, 1.1, 0.27);
    part(g, G('suKShE2', () => new THREE.CircleGeometry(0.17, 16)), BM(0x07030c), -0.5, 1.1, 0.28);
    g.scale.setScalar(1.1);
    return g;
  }
  function summitPriest() {
    const g = new THREE.Group(), robe = std(0x1e1030, { roughness: 0.85 }), gold = std(0xd8a84a, { metalness: 0.8, roughness: 0.3 });
    part(g, G('suPRobe', () => new THREE.ConeGeometry(0.55, 1.8, 12)), robe, 0, 0.9, 0);
    part(g, G('suPHem', () => new THREE.TorusGeometry(0.5, 0.04, 6, 20)), gold, 0, 0.1, 0).rotation.x = Math.PI / 2;
    part(g, G('suPStole', () => new THREE.BoxGeometry(0.16, 1.1, 0.04)), std(0x8a2ab0, { roughness: 0.9 }), 0, 1.05, 0.3);
    part(g, G('suPMantle', () => new THREE.TorusGeometry(0.28, 0.1, 8, 16)), gold, 0, 1.68, 0).rotation.x = Math.PI / 2;
    part(g, G('suPHood', () => new THREE.ConeGeometry(0.3, 0.6, 10)), robe, 0, 2.05, -0.02);
    part(g, G('suPFace', () => new THREE.SphereGeometry(0.17, 10, 8)), BM(0x06030a), 0, 1.86, 0.12);
    for (const s of [-1, 1]) part(g, G('suPEye', () => new THREE.SphereGeometry(0.04, 6, 6)), BM(0xffd060), s * 0.065, 1.88, 0.27);
    const halo = new THREE.Group(); halo.position.set(0, 2.0, -0.28); g.add(halo);
    part(halo, G('suPHalo', () => new THREE.TorusGeometry(0.42, 0.035, 6, 28)), BM(SU_GOLD), 0, 0, 0);
    part(halo, G('suPHaloD', () => new THREE.CircleGeometry(0.33, 20)), BM(0x06030a), 0, 0, -0.01);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; const r = part(halo, G('suPRay', () => new THREE.ConeGeometry(0.04, 0.26, 4)), BM(0xffe08a), Math.sin(a) * 0.55, Math.cos(a) * 0.55, 0); r.rotation.z = -a; }
    part(g, G('suPStaff', () => new THREE.CylinderGeometry(0.035, 0.04, 2.1, 6)), gold, 0.45, 1.05, 0.25);
    g.userData.orb = part(g, G('suPOrb', () => new THREE.SphereGeometry(0.14, 10, 8)), BM(0xc060ff), 0.45, 1.15, 0.25);
    return g;
  }
  function summitShade() {
    const g = new THREE.Group(), body = std(0x120a1c, { emissive: 0x5a1a8a, emissiveIntensity: 0.6, roughness: 0.5 });
    const b = part(g, G('suSBody', () => new THREE.SphereGeometry(0.36, 12, 10)), body, 0, 1.05, 0); b.scale.set(0.9, 1, 1.35);
    part(g, G('suSHead', () => new THREE.SphereGeometry(0.24, 12, 10)), body, 0, 1.28, 0.36);
    const t = part(g, G('suSTail', () => new THREE.ConeGeometry(0.2, 1.0, 8)), body, 0, 0.95, -0.7); t.rotation.x = -Math.PI / 2 - 0.3;
    for (const s of [-1, 1]) { part(g, G('suSEye', () => new THREE.SphereGeometry(0.055, 6, 6)), BM(0xf0c8ff), s * 0.1, 1.33, 0.56); const h = part(g, G('suSHorn', () => new THREE.ConeGeometry(0.05, 0.3, 5)), BM(0x9a3aff), s * 0.12, 1.5, 0.3); h.rotation.set(-0.6, 0, -s * 0.3); }
    const wm = sm('shWing', () => new THREE.MeshBasicMaterial({ color: 0x7a2ad0, transparent: true, opacity: 0.75, side: THREE.DoubleSide, toneMapped: false }));
    g.userData.wings = [-1, 1].map(s => {
      const pv = new THREE.Group(); pv.position.set(s * 0.25, 1.12, 0); g.add(pv);
      const m = new THREE.Mesh(G('suSWing', () => { const sh = new THREE.Shape(); sh.moveTo(0, 0.15); sh.lineTo(1.0, 0.4); sh.lineTo(0.8, 0.05); sh.lineTo(1.1, -0.2); sh.lineTo(0.55, -0.05); sh.lineTo(0.3, -0.3); sh.lineTo(0, -0.12); const ge = new THREE.ShapeGeometry(sh); ge.rotateX(-Math.PI / 2); return ge; }), wm);
      m.scale.x = s; pv.add(m); return pv;
    });
    return g;
  }
  function summitColossus() {
    const g = new THREE.Group(), st = std(0x2c2434, { roughness: 0.85, flatShading: true }), gold = std(0xd8a84a, { metalness: 0.8, roughness: 0.3 }), rune = BM(0xb050ff);
    for (const s of [-1, 1]) { part(g, gaitGeometry('leg','suCLeg', () => new THREE.BoxGeometry(0.42, 0.8, 0.45)), st, s * 0.38, 0.4, 0); part(g, gaitGeometry('knee','suCRuneL', () => new THREE.BoxGeometry(0.44, 0.06, 0.47)), rune, s * 0.38, 0.55, 0); }
    const t = part(g, G('suCTorso', () => new THREE.DodecahedronGeometry(0.82)), st, 0, 1.45, 0); t.scale.set(1.3, 1, 0.95);
    part(g, G('suCCoreR', () => new THREE.TorusGeometry(0.3, 0.06, 8, 24)), BM(SU_GOLD), 0, 1.5, 0.74);
    part(g, G('suCCore', () => new THREE.CircleGeometry(0.26, 20)), BM(0x050208), 0, 1.5, 0.75);
    part(g, G('suCHead', () => new THREE.BoxGeometry(0.5, 0.42, 0.45)), st, 0, 2.2, 0.2);
    for (const s of [-1, 1]) {
      part(g, G('suCEye', () => new THREE.SphereGeometry(0.055, 6, 6)), BM(0xf0b0ff), s * 0.12, 2.24, 0.43);
      const h = part(g, G('suCHorn', () => new THREE.ConeGeometry(0.09, 0.65, 6)), gold, s * 0.3, 2.55, 0.1); h.rotation.z = -s * 0.6;
      const a = part(g, G('suCArm', () => new THREE.CylinderGeometry(0.2, 0.26, 1.3, 7)), st, s * 1.05, 1.25, 0.1); a.rotation.z = s * 0.22;
      part(g, G('suCArmR', () => new THREE.TorusGeometry(0.25, 0.04, 6, 14)), rune, s * 1.1, 1.0, 0.1).rotation.x = Math.PI / 2;
      part(g, G('suCFist', () => new THREE.DodecahedronGeometry(0.36)), st, s * 1.22, 0.5, 0.2);
      part(g, G('suCSh', () => new THREE.DodecahedronGeometry(0.42)), st, s * 0.85, 2.05, 0);
    }
    g.scale.setScalar(1.4);
    return g;
  }
  function summitMorvath() {
    const g = new THREE.Group();
    const robe = std(0x120a1c, { roughness: 0.7, emissive: 0x2a0a40, emissiveIntensity: 0.5 }), arm = std(0x1e1628, { metalness: 0.7, roughness: 0.3 }), gold = std(0xe0b050, { metalness: 0.85, roughness: 0.25, emissive: 0x6a4010, emissiveIntensity: 0.4 });
    part(g, G('moRobe', () => new THREE.ConeGeometry(1.55, 3.6, 18, 1, true)), robe, 0, 1.9, 0);
    part(g, G('moHem', () => new THREE.TorusGeometry(1.45, 0.08, 8, 32)), BM(SU_PURPLE), 0, 0.25, 0).rotation.x = Math.PI / 2;
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; const t = part(g, G('moTatter', () => new THREE.ConeGeometry(0.28, 1.0, 4)), robe, Math.sin(a) * 1.3, 0.2, Math.cos(a) * 1.3); t.rotation.x = Math.PI; }
    const ch = part(g, G('moChest', () => new THREE.SphereGeometry(1.05, 16, 12)), arm, 0, 3.75, 0); ch.scale.set(1.15, 0.95, 0.8);
    part(g, G('moChestR', () => new THREE.TorusGeometry(0.38, 0.07, 8, 28)), BM(SU_GOLD), 0, 3.8, 0.82);
    part(g, G('moChestC', () => new THREE.CircleGeometry(0.33, 24)), BM(0x030106), 0, 3.8, 0.84);
    for (const s of [-1, 1]) {
      const p = part(g, G('moPaul', () => new THREE.SphereGeometry(0.62, 12, 10, 0, TAU, 0, Math.PI / 2)), arm, s * 1.25, 4.35, 0); p.scale.set(1.1, 0.8, 1);
      for (let k = 0; k < 3; k++) { const c = part(g, G('moPSp', () => new THREE.ConeGeometry(0.12, 0.85, 6)), gold, s * (1.05 + k * 0.28), 4.75 - k * 0.08, -0.15); c.rotation.z = -s * (0.35 + k * 0.25); }
    }
    part(g, G('moHead', () => new THREE.SphereGeometry(0.72, 18, 14)), BM(0x050208), 0, 5.25, 0.1);
    const corona = new THREE.Group(); corona.position.set(0, 5.25, -0.25); corona.rotation.x = -0.55; g.add(corona); g.userData.suCorona = corona;
    const crM = BM(SU_GOLD);
    part(corona, G('moCrR', () => new THREE.TorusGeometry(0.95, 0.07, 8, 40)), crM, 0, 0, 0);
    part(corona, G('moCrR2', () => new THREE.TorusGeometry(1.25, 0.035, 6, 40)), BM(SU_PURPLE), 0, 0, -0.05);
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, L = k % 2 ? 0.55 : 1.0; const c = part(corona, G('moRay' + (k % 2), () => new THREE.ConeGeometry(0.09, L, 5)), crM, Math.sin(a) * (1.0 + L / 2), Math.cos(a) * (1.0 + L / 2), 0); c.rotation.z = -a; }
    g.userData.eyes = [-1, 1].map(s => part(g, G('moEye', () => new THREE.SphereGeometry(0.13, 10, 8)), BM(0xf4d8ff), s * 0.27, 5.3, 0.72));
    g.userData.hands = [-1, 1].map(s => {
      const h = part(g, G('moHand', () => new THREE.SphereGeometry(0.5, 14, 10)), BM(0x070310), s * 2.25, 2.4, 0.7);
      const r = part(h, G('moHandR', () => new THREE.TorusGeometry(0.62, 0.05, 6, 28)), BM(SU_GOLD), 0, 0, 0); r.rotation.x = Math.PI / 2 - 0.5;
      part(h, G('moHandG', () => new THREE.SphereGeometry(0.72, 12, 10)), sm('handGlow', () => new THREE.MeshBasicMaterial({ color: SU_PURPLE, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })), 0, 0, 0);
      return h;
    });
    bossBase(g, SU_PURPLE);
    g.scale.setScalar(1.05);
    return g;
  }

  /* ---------- fx e ataques do chefe ---------- */
  function suClearFx() { for (const f of suFx) if (f.kill) f.kill(); suFx = []; }
  const suAdd = () => ({ blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
  function suRayLen(x, z, dx, dz, max) { let L = 1; while (L < max && isFloor(Math.floor(x + dx * L), Math.floor(z + dz * L))) L += 0.5; return L; }
  function suEclipseBeams(e, ph, c) {
    const n = ph, side = Math.random() < 0.5 ? 1 : -1, a0 = Math.atan2(c.ux, c.uz) + side * 0.75, spin = -side * (ph === 3 ? 0.95 : 0.75);
    const warnT = ph === 3 ? 1.0 : 1.2, dur = ph === 1 ? 2.8 : ph === 2 ? 3.2 : 3.6, inner = e.r + 0.9;
    const lock = { t: warnT + dur + 0.3, lock: true, fn(dt) { this.t -= dt; } };
    e.act = lock; e.slamT = 1.5;
    const outM = new THREE.MeshBasicMaterial({ color: SU_PURPLE, opacity: 0, ...suAdd() }), coreM = new THREE.MeshBasicMaterial({ color: 0xfff0c0, opacity: 0, ...suAdd() }), curM = new THREE.MeshBasicMaterial({ color: 0x9a3aff, opacity: 0, side: THREE.DoubleSide, ...suAdd() });
    const wallG = G('suBeamWall', () => { const ge = new THREE.PlaneGeometry(1, 1); ge.rotateY(Math.PI / 2); ge.translate(0, 0.5, 0); return ge; });
    const beams = [];
    for (let i = 0; i < n; i++) {
      const o = new THREE.Mesh(flatPlane(), outM), k = new THREE.Mesh(flatPlane(), coreM), w = new THREE.Mesh(wallG, curM);
      o.position.y = 0.07; k.position.y = 0.08; scene.add(o, k, w);
      beams.push({ a: a0 + i * TAU / n, o, k, w });
    }
    let t = 0;
    const hitT = new Map();
    const kill = () => { for (const b of beams) scene.remove(b.o, b.k, b.w); outM.dispose(); coreM.dispose(); curM.dispose(); };
    flashAt(e.pos.x, e.pos.z, SU_PURPLE, 60);
    suFx.push({
      kill,
      upd(dt) {
        if (e.dead || e.act !== lock || S.mode === 'end') { kill(); return false; }
        t += dt;
        const firing = t > warnT;
        if (firing) for (const b of beams) b.a += spin * dt;
        const pulse = 0.5 + 0.5 * Math.sin(t * 30);
        outM.color.set(firing ? SU_PURPLE : 0xff5ad8); outM.opacity = firing ? 0.75 : 0.22 + 0.45 * (t / warnT) * pulse;
        coreM.opacity = firing ? 0.95 : 0.25 + 0.3 * pulse;
        curM.opacity = firing ? 0.32 + 0.1 * pulse : 0;
        for (const b of beams) {
          const dx = Math.sin(b.a), dz = Math.cos(b.a), x0 = e.pos.x + dx * inner, z0 = e.pos.z + dz * inner, L = suRayLen(x0, z0, dx, dz, 30);
          const set = (m, w) => { m.position.x = x0 + dx * L / 2; m.position.z = z0 + dz * L / 2; m.rotation.y = b.a; m.scale.set(w, m === b.w ? 3.2 : 1, L); };
          set(b.o, firing ? 1.9 : 1.6); set(b.k, firing ? 0.55 : 0.14); set(b.w, 1);
          if (firing) {
            if (Math.random() < 0.9) { const d = rand(0, L); emit(x0 + dx * d, rand(0.2, 2.2), z0 + dz * d, Math.random() < 0.5 ? SU_GOLD : SU_PURPLE, 1, { speed: 1, up: 2, life: 0.4, size: 0.6, grav: 0 }); }
            if (S.mode === 'play') eachPlayer(pl => {
              if ((hitT.get(pl) || 0) > t) return;
              if (distToSeg(pl.pos.x, pl.pos.z, x0, z0, dx, dz, L) < 0.85 + pl.r * 0.5) { hitT.set(pl, t + 0.6); hurtPlayer(17, { x: e.pos.x, z: e.pos.z }); }
            });
          }
        }
        if (t >= warnT + dur) { kill(); return false; }
        return true;
      }
    });
  }
  function suSunRing(e, ph, c) {
    const r = S.cur && S.cur.t === 'boss' ? S.cur : roomAt(e.pos.x, e.pos.z);
    let cx = P.pos.x, cz = P.pos.z;
    if (r) { cx = clamp(cx, r.x + 5, r.x + r.w - 5); cz = clamp(cz, r.z + 5, r.z + r.h - 5); }
    const N = ph === 3 ? 18 : 14, gap = ph === 3 ? 2 : 3, R0 = ph === 3 ? 12 : 11, ga = rand(0, TAU), rot = (Math.random() < 0.5 ? 1 : -1) * (ph === 3 ? 0.35 : 0.25);
    const appear = 1.0, close = ph === 3 ? 2.9 : 3.3;
    const orbs = []; for (let i = 0; i < N + gap; i++) if (i >= gap) orbs.push(ga + i / (N + gap) * TAU);
    const coreM = sm('ringCore', () => addM(new THREE.MeshBasicMaterial({ color: 0x040108, toneMapped: false })));
    const haloM = new THREE.MeshBasicMaterial({ color: SU_PURPLE, opacity: 0.5, ...suAdd() }), rimM = new THREE.MeshBasicMaterial({ color: SU_GOLD, opacity: 0.8, ...suAdd() });
    const core = new THREE.InstancedMesh(G('suOrbC', () => new THREE.SphereGeometry(0.55, 14, 10)), coreM, orbs.length);
    const halo = new THREE.InstancedMesh(G('suOrbH', () => new THREE.SphereGeometry(1, 12, 8)), haloM, orbs.length);
    const rim = new THREE.InstancedMesh(G('suOrbR', () => { const ge = new THREE.TorusGeometry(0.66, 0.06, 6, 24); ge.rotateX(-0.9); return ge; }), rimM, orbs.length);
    scene.add(core, halo, rim);
    const dm = new THREE.Object3D();
    let t = 0, done = false;
    const hitT = new Map();
    const kill = () => { scene.remove(core, halo, rim); core.dispose(); halo.dispose(); rim.dispose(); haloM.dispose(); rimM.dispose(); };
    telegraph(cx, cz, 2.8, appear + close, 0x9a3aff, tt => {
      if (e.dead) return;
      boom(tt.x, tt.z, SU_PURPLE, 40); ringFx(tt.x, tt.z, SU_GOLD, 4, 0.5); shake(0.45); flashAt(tt.x, tt.z, SU_PURPLE, 90);
      if (S.mode === 'play') eachPlayer(pl => { if (Math.hypot(pl.pos.x - tt.x, pl.pos.z - tt.z) < 2.8 + pl.r * 0.5) hurtPlayer(26, { x: tt.x, z: tt.z }); });
    });
    suFx.push({
      kill,
      upd(dt) {
        if (e.dead || S.mode === 'end') { kill(); return false; }
        t += dt;
        const k = t < appear ? 0 : Math.min(1, (t - appear) / close), R = R0 - (R0 - 0.6) * (k * k * (3 - 2 * k)), s = t < appear ? t / appear : 1;
        orbs.forEach((a0, i) => {
          const a = a0 + rot * t, x = cx + Math.sin(a) * R, z = cz + Math.cos(a) * R, y = 0.9 + Math.sin(t * 4 + i) * 0.12;
          dm.position.set(x, y, z); dm.rotation.set(0, 0, 0); dm.scale.setScalar(s); dm.updateMatrix(); core.setMatrixAt(i, dm.matrix); rim.setMatrixAt(i, dm.matrix);
          dm.scale.setScalar(s * (0.95 + 0.12 * Math.sin(t * 10 + i))); dm.updateMatrix(); halo.setMatrixAt(i, dm.matrix);
          if (Math.random() < dt * 4) emit(x, y, z, Math.random() < 0.5 ? SU_PURPLE : SU_GOLD, 1, { speed: 0.6, up: 0.6, life: 0.4, size: 0.6, grav: 0 });
          if (t > appear && S.mode === 'play') eachPlayer(pl => { if ((hitT.get(pl) || 0) > t) return; if (Math.hypot(pl.pos.x - x, pl.pos.z - z) < 0.95 + pl.r * 0.5) { hitT.set(pl, t + 0.7); hurtPlayer(14, { x, z }); } });
        });
        core.instanceMatrix.needsUpdate = halo.instanceMatrix.needsUpdate = rim.instanceMatrix.needsUpdate = true;
        if (t >= appear + close && !done) { done = true; kill(); return false; }
        return true;
      }
    });
    e.slamT = 1.2; ringFx(e.pos.x, e.pos.z, SU_PURPLE, 4, 0.5);
  }

  /* ---------- tema ---------- */
  function summitTheme(M) {
    suClearFx();
    /* chão: lajes escuras com runas roxas que brilham */
    const runeGlyph = (g2, x, y, s) => {
      g2.beginPath(); g2.moveTo(x, y - s); g2.lineTo(x, y + s);
      const k = Math.floor(rand(0, 4));
      if (k === 0) { g2.moveTo(x, y - s * 0.5); g2.lineTo(x + s * 0.6, y - s); g2.moveTo(x, y); g2.lineTo(x - s * 0.6, y + s * 0.4); }
      else if (k === 1) { g2.moveTo(x - s * 0.6, y - s * 0.3); g2.lineTo(x + s * 0.6, y + s * 0.3); g2.moveTo(x + s * 0.5, y - s); g2.arc(x, y - s, s * 0.5, 0, Math.PI); }
      else if (k === 2) { g2.moveTo(x + s * 0.5, y); g2.arc(x, y, s * 0.5, 0, TAU); g2.moveTo(x - s * 0.6, y + s * 0.7); g2.lineTo(x + s * 0.6, y + s * 0.7); }
      else { g2.moveTo(x - s * 0.6, y - s); g2.lineTo(x, y - s * 0.3); g2.lineTo(x + s * 0.6, y - s); g2.moveTo(x - s * 0.6, y + s); g2.lineTo(x + s * 0.6, y + s * 0.5); }
      g2.stroke();
    };
    const slabs = [], N = 4, cs = 512 / N;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (sr(0, 1) < 0.35) { slabs.push([i * cs, j * cs, cs / 2, cs, sr(0, 1)]); slabs.push([i * cs + cs / 2, j * cs, cs / 2, cs, sr(0, 1)]); }
      else slabs.push([i * cs, j * cs, cs, cs, sr(0, 1)]);
    }
    const runes = slabs.filter(s => s[4] < 0.16).map(s => [s[0] + s[2] / 2, s[1] + s[3] / 2, Math.min(s[2], s[3]) * 0.22]);
    const cracks = []; for (let i = 0; i < 7; i++) { const pts = [[sr(0, 512), sr(0, 512)]]; for (let k = 0; k < 6; k++) pts.push([pts[k][0] + sr(-34, 34), pts[k][1] + sr(-34, 34)]); cracks.push(pts); }
    const ftex = canvasTex(512, 512, (g2, w, h) => {
      g2.fillStyle = '#0c0910'; g2.fillRect(0, 0, w, h);
      for (const [x, y, sw, sh] of slabs) {
        g2.fillStyle = `hsl(${rand(255, 285)},${rand(7, 15)}%,${rand(21, 31)}%)`; g2.fillRect(x + 3, y + 3, sw - 6, sh - 6);
        for (let k = 0; k < 50; k++) { g2.fillStyle = `rgba(0,0,0,${rand(0.05, 0.18)})`; g2.fillRect(x + rand(4, sw - 8), y + rand(4, sh - 8), rand(2, 7), rand(2, 7)); }
        g2.fillStyle = 'rgba(220,190,255,0.07)'; g2.fillRect(x + 3, y + 3, sw - 6, 3);
        g2.fillStyle = 'rgba(0,0,0,0.25)'; g2.fillRect(x + 3, y + sh - 6, sw - 6, 3);
      }
      g2.strokeStyle = 'rgba(40,10,60,.9)'; g2.lineWidth = 4; for (const [x, y, s] of runes) runeGlyph(g2, x, y, s);
      g2.strokeStyle = 'rgba(0,0,0,.7)'; g2.lineWidth = 3; for (const c of cracks) { g2.beginPath(); g2.moveTo(...c[0]); for (const p of c.slice(1)) g2.lineTo(...p); g2.stroke(); }
    });
    const etex = canvasTex(512, 512, (g2, w, h) => {
      g2.fillStyle = '#000'; g2.fillRect(0, 0, w, h);
      g2.lineCap = 'round'; g2.shadowColor = '#b050ff'; g2.shadowBlur = 10;
      g2.strokeStyle = '#c070ff'; g2.lineWidth = 2; for (const [x, y, s] of runes) runeGlyph(g2, x, y, s);
      g2.strokeStyle = '#7a2ad0'; g2.lineWidth = 1.4; for (const c of cracks.slice(0, 3)) { g2.beginPath(); g2.moveTo(...c[0]); for (const p of c.slice(1)) g2.lineTo(...p); g2.stroke(); }
    });
    const boss = M.rooms.find(r => r.t === 'boss');
    const floorM = new THREE.MeshStandardMaterial({ map: ftex, emissiveMap: etex, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.85, vertexColors: true });
    const fnz = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };
    buildFloor(floorM, 12, (x, z) => { const n = 0.88 + 0.22 * fnz(Math.floor(x / 3), Math.floor(z / 3)), b = (x > boss.x && x < boss.x + boss.w && z > boss.z && z < boss.z + boss.h); return b ? [0.95 * n, 0.9 * n, 1.08 * n] : [1.08 * n, 1.04 * n, 1.12 * n]; });
    /* paredes: rocha escura com veios roxos */
    const veins = []; for (let i = 0; i < 4; i++) { let x = rand(10, 118); const pts = [[x, 0]]; for (let y = 32; y <= 128; y += 32) { x += rand(-8, 8); pts.push([x, y]); } veins.push(pts); }
    const wT = canvasTex(128, 128, (g2, w, h) => {
      g2.fillStyle = '#16121c'; g2.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) { g2.fillStyle = `hsl(${rand(255, 285)},${rand(6, 14)}%,${rand(9, 20)}%)`; const x = rand(0, w), y = rand(0, h), r = rand(6, 18); g2.beginPath(); g2.moveTo(x + r, y); for (let a = 1; a < 6; a++) g2.lineTo(x + Math.cos(a / 6 * TAU) * r * rand(0.6, 1), y + Math.sin(a / 6 * TAU) * r * rand(0.6, 1)); g2.fill(); }
      g2.strokeStyle = '#3a1a50'; g2.lineWidth = 3; for (const v of veins) { g2.beginPath(); g2.moveTo(...v[0]); for (const p of v.slice(1)) g2.lineTo(...p); g2.stroke(); }
    });
    const wE = canvasTex(128, 128, (g2, w, h) => { g2.fillStyle = '#000'; g2.fillRect(0, 0, w, h); g2.strokeStyle = '#a040ff'; g2.lineWidth = 1.6; g2.shadowColor = '#c070ff'; g2.shadowBlur = 6; for (const v of veins.slice(0, 2)) { g2.beginPath(); g2.moveTo(...v[0]); for (const p of v.slice(1)) g2.lineTo(...p); g2.stroke(); } });
    const wcells = buildWalls(wT, 0x1a1422, 3.4, 0.8, { emissiveMap: wE, emissive: 0xffffff, emissiveIntensity: 0.5 });
    autoTorches({ color: 0xc070ff, y: 2.4, step: 9, flame: false, base: 16, stand: false });

    /* abismo: mar de nuvens lá embaixo e o sol negro no céu */
    const [bx0, bz0, bx1, bz1] = M.bounds;
    const cloudTex = canvasTex(512, 512, (g2, w, h) => {
      g2.clearRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { const x = rand(0, w), y = rand(0, h), r = rand(30, 90), gr = g2.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,255,255,${rand(0.25, 0.55)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { g2.save(); g2.translate(ox, oy); g2.beginPath(); g2.arc(x, y, r, 0, TAU); g2.fill(); g2.restore(); } }
    });
    const cW = bx1 - bx0 + 220, cH = bz1 - bz0 + 220;
    const cloudA = new THREE.MeshBasicMaterial({ map: cloudTex, color: 0x7a5a9a, transparent: true, opacity: 0.85, depthWrite: false, fog: false });
    const cloudB = new THREE.MeshBasicMaterial({ map: cloudTex.clone(), color: 0x4a3060, transparent: true, opacity: 0.9, depthWrite: false, fog: false });
    cloudA.map.repeat.set(cW / 60, cH / 60); cloudB.map.needsUpdate = true; cloudB.map.repeat.set(cW / 90, cH / 90);
    const cl1 = new THREE.Mesh(new THREE.PlaneGeometry(cW, cH), cloudA); cl1.rotation.x = -Math.PI / 2; cl1.position.set((bx0 + bx1) / 2, -9, (bz0 + bz1) / 2); roomGroup.add(cl1);
    const cl2 = new THREE.Mesh(new THREE.PlaneGeometry(cW, cH), cloudB); cl2.rotation.x = -Math.PI / 2; cl2.position.set((bx0 + bx1) / 2, -16, (bz0 + bz1) / 2); roomGroup.add(cl2);
    const deep = new THREE.Mesh(new THREE.PlaneGeometry(cW, cH), new THREE.MeshBasicMaterial({ color: 0x0a0414, fog: false })); deep.rotation.x = -Math.PI / 2; deep.position.set((bx0 + bx1) / 2, -40, (bz0 + bz1) / 2); roomGroup.add(deep);
    const coronaTex = canvasTex(512, 512, (g2, w, h) => {
      const c = w / 2;
      g2.globalCompositeOperation = 'lighter';
      let gr = g2.createRadialGradient(c, c, 60, c, c, 256); gr.addColorStop(0, 'rgba(255,230,160,1)'); gr.addColorStop(0.14, 'rgba(255,190,80,.85)'); gr.addColorStop(0.35, 'rgba(190,80,255,.45)'); gr.addColorStop(1, 'rgba(60,0,120,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { const a = rand(0, TAU), L = rand(110, 250), wd = rand(0.01, 0.04); g2.fillStyle = Math.random() < 0.5 ? 'rgba(255,210,120,.22)' : 'rgba(200,110,255,.2)'; g2.beginPath(); g2.moveTo(c, c); g2.lineTo(c + Math.cos(a - wd) * L, c + Math.sin(a - wd) * L); g2.lineTo(c + Math.cos(a + wd) * L, c + Math.sin(a + wd) * L); g2.fill(); }
    });
    const sky = new THREE.Group();
    const coronaM = new THREE.MeshBasicMaterial({ map: coronaTex, color: 0xffffff, ...suAdd(), fog: false });
    const corona = new THREE.Mesh(new THREE.PlaneGeometry(64, 64), coronaM); sky.add(corona);
    const sunM = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false, toneMapped: false });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(12, 48), sunM); disc.position.z = 0.1; sky.add(disc);
    const ringM = new THREE.MeshBasicMaterial({ color: 0xffd890, ...suAdd(), opacity: 0.7, fog: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(11.9, 12.8, 64), ringM); ring.position.z = 0.05; sky.add(ring);
    sky.rotation.x = -Math.PI / 2; roomGroup.add(sky);
    suSky = { sky, corona, coronaM, sunM, ringM, cloudA, cloudB };

    const Bt = suBatch();
    const rockM = std(0x2a2232, { roughness: 0.95, flatShading: true }), rockM2 = std(0x3a3044, { roughness: 0.95, flatShading: true });
    const stoneM = std(0x4a4256, { roughness: 0.9 }), goldM = std(0xd8a84a, { metalness: 0.8, roughness: 0.3 }), darkM = std(0x1a1422, { metalness: 0.5, roughness: 0.5 });
    const runeM = BM(0xb050ff);
    const dodec = G('rimRock', () => new THREE.DodecahedronGeometry(1)), box = G('suBox', () => new THREE.BoxGeometry(1, 1, 1)), cyl = G('suCyl', () => new THREE.CylinderGeometry(1, 1, 1, 10)), cone = G('suCone', () => new THREE.ConeGeometry(1, 1, 6));
    const rocks = [], spires = [], spires2 = [], monoliths = [], monoRunes = [], cols = [], colCaps = [], braziers = [], bFire = [], bFire2 = [];
    /* agulhas de rocha no abismo (fora das salas) */
    const g = M.g, wset = new Set(wcells.map(c => c[0] + ',' + c[1]));
    for (let b = 0; b < g.h; b++) for (let a = 0; a < g.w; a++) {
      const i = a + g.x0, j = b + g.z0;
      if (isFloor(i, j) || wset.has(i + ',' + j) || srand() > 0.09) continue;
      let near = 99; for (let dj = -5; dj <= 5; dj++) for (let di = -5; di <= 5; di++) if (isFloor(i + di, j + dj)) near = Math.min(near, Math.max(Math.abs(di), Math.abs(dj)));
      if (near < 2 || near > 5) continue;
      let front = false; for (let k = 1; k <= 8; k++) if (isFloor(i, j - k) || isFloor(i - 1, j - k) || isFloor(i + 1, j - k)) { front = true; break; }
      const x = i + sr(0.1, 0.9), z = j + sr(0.1, 0.9);
      if (front) { const s = sr(0.6, 1.2); rocks.push([x, -0.6, z, sr(0, 3), s * 1.4, s, s * 1.4]); continue; }
      const h = sr(4, 9), s = sr(0.9, 1.6); (srand() < 0.5 ? spires : spires2).push([x, h / 2 - 3, z, sr(0, 3), s, h + 6, s]);
      rocks.push([x, -0.4, z, sr(0, 3), s * 1.6, 1.2, s * 1.6]);
    }
    /* rocha sob as paredes: o cume flutua sobre as nuvens */
    wcells.forEach(([i, j], k) => { if (k % 3 === 0) rocks.push([i + 0.5, -1.5, j + 0.5, sr(0, 3), sr(1.2, 2), sr(2, 3.5), sr(1.2, 2)]); });
    const monolith = (x, z, s = 1, ry = 0) => {
      const h = 3.6 * s; monoliths.push([x, h / 2, z, ry, 0.9 * s, h, 0.5 * s]);
      for (let k = 0; k < 3; k++) monoRunes.push([x + Math.sin(ry) * 0.26 * s, h * (0.3 + k * 0.2), z + Math.cos(ry) * 0.26 * s, ry, 0.42 * s, 0.08, 0.02]);
      rocks.push([x, 0.1, z, sr(0, 3), 0.9 * s, 0.3, 0.7 * s]);
      addObs(x, z, 0.7 * s);
    };
    const column = (x, z, h, broken = false) => {
      cols.push([x, h / 2, z, 0, 0.55, h, 0.55]); colCaps.push([x, 0.15, z, 0, 0.8, 0.3, 0.8]);
      if (!broken) colCaps.push([x, h, z, 0, 0.75, 0.3, 0.75]);
      else for (let k = 0; k < 3; k++) rocks.push([x + sr(-1.4, 1.4), 0.15, z + sr(-1.4, 1.4), sr(0, 3), sr(0.25, 0.45), sr(0.2, 0.35), sr(0.25, 0.45)]);
      addObs(x, z, 0.65);
    };
    const brazier = (x, z) => {
      braziers.push([x, 0.55, z, 0, 0.12, 1.1, 0.12]); braziers.push([x, 1.15, z, 0, 0.45, 0.22, 0.45]);
      bFire.push([x, 1.45, z, 0, 0.32, 0.6, 0.32]); bFire2.push([x, 1.4, z, 0, 0.2, 0.75, 0.2]);
      MAP.spots.push({ x, y: 1.6, z, color: 0xc060ff, base: 14, flame: false });
      addObs(x, z, 0.5); flames.push([x, z]);
    };
    const flames = [];
    const flagTex = canvasTex(128, 256, (g2, w, h) => {
      g2.fillStyle = '#2a0e3e'; g2.fillRect(0, 0, w, h);
      g2.fillStyle = '#d8a84a'; g2.fillRect(0, 0, w, 10); g2.fillRect(0, 0, 7, h); g2.fillRect(w - 7, 0, 7, h);
      const cx = w / 2, cy = 100;
      g2.strokeStyle = '#ffd070'; g2.lineWidth = 3; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; g2.beginPath(); g2.moveTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30); g2.lineTo(cx + Math.cos(a) * (k % 2 ? 42 : 52), cy + Math.sin(a) * (k % 2 ? 42 : 52)); g2.stroke(); }
      g2.fillStyle = '#c070ff'; g2.beginPath(); g2.arc(cx, cy, 30, 0, TAU); g2.fill(); g2.fillStyle = '#050208'; g2.beginPath(); g2.arc(cx, cy, 26, 0, TAU); g2.fill();
      g2.globalCompositeOperation = 'destination-out'; g2.beginPath(); g2.moveTo(0, h); for (let x = 0; x <= w; x += 14) g2.lineTo(x, h - rand(10, 50)); g2.lineTo(w, h); g2.fill();
    });
    const flagM = new THREE.MeshStandardMaterial({ map: flagTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9, emissive: 0x2a0a40, emissiveIntensity: 0.4 });
    const flags = [], poles = [];
    const banner = (x, z, ry = 0) => { poles.push([x, 2.1, z, 0, 0.07, 4.2, 0.07]); poles.push([x, 4.1, z, ry, 1.2, 0.07, 0.07, 0, Math.PI / 2]); flags.push({ x, z, ry, ph: sr(0, 6) }); addObs(x, z, 0.25); };
    /* decalques no chão: sigilo do eclipse e mapa de estrelas */
    const sigilTex = canvasTex(512, 512, (g2, w, h) => {
      const c = w / 2; g2.clearRect(0, 0, w, h); g2.lineCap = 'round';
      g2.strokeStyle = '#ffffff'; g2.lineWidth = 6; g2.beginPath(); g2.arc(c, c, 240, 0, TAU); g2.stroke(); g2.lineWidth = 3; g2.beginPath(); g2.arc(c, c, 214, 0, TAU); g2.stroke();
      g2.font = 'bold 26px serif'; g2.fillStyle = '#ffffff'; for (let k = 0; k < 24; k++) { g2.save(); g2.translate(c, c); g2.rotate(k / 24 * TAU); g2.translate(0, -227); runeGlyph(g2, 0, 0, 8); g2.restore(); }
      g2.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g2.beginPath(); g2.moveTo(c + Math.cos(a) * 110, c + Math.sin(a) * 110); g2.lineTo(c + Math.cos(a) * 200, c + Math.sin(a) * 200); g2.stroke(); }
      g2.lineWidth = 5; g2.beginPath(); g2.arc(c, c, 100, 0, TAU); g2.stroke();
      g2.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * TAU * 2 - Math.PI / 2; const px = c + Math.cos(a) * 200, py = c + Math.sin(a) * 200; k ? g2.lineTo(px, py) : g2.moveTo(px, py); } g2.lineWidth = 2.5; g2.stroke();
    });
    const sigilM = new THREE.MeshBasicMaterial({ map: sigilTex, color: 0x9a3aff, opacity: 0.55, ...suAdd() });
    const starTex = canvasTex(512, 512, (g2, w, h) => {
      const c = w / 2; g2.clearRect(0, 0, w, h);
      g2.strokeStyle = '#ffffff'; g2.lineWidth = 4; g2.beginPath(); g2.arc(c, c, 244, 0, TAU); g2.stroke(); g2.lineWidth = 2; for (const r of [180, 120]) { g2.beginPath(); g2.arc(c, c, r, 0, TAU); g2.stroke(); }
      for (let k = 0; k < 36; k++) { const a = k / 36 * TAU; g2.beginPath(); g2.moveTo(c + Math.cos(a) * 232, c + Math.sin(a) * 232); g2.lineTo(c + Math.cos(a) * 244, c + Math.sin(a) * 244); g2.stroke(); }
      for (let n = 0; n < 7; n++) { const a = rand(0, TAU), d = rand(60, 210); let x = c + Math.cos(a) * d, y = c + Math.sin(a) * d; g2.lineWidth = 1.5; g2.beginPath(); g2.moveTo(x, y); const st = [[x, y]]; for (let k = 0; k < 4; k++) { x += rand(-30, 30); y += rand(-30, 30); g2.lineTo(x, y); st.push([x, y]); } g2.stroke(); for (const [sx, sy] of st) { g2.beginPath(); g2.arc(sx, sy, 4, 0, TAU); g2.fill(); } }
      for (let i = 0; i < 120; i++) { g2.fillStyle = 'rgba(255,255,255,.7)'; g2.fillRect(rand(30, w - 30), rand(30, h - 30), 2, 2); }
    });
    const starM = new THREE.MeshBasicMaterial({ map: starTex, color: SU_GOLD, opacity: 0.5, ...suAdd() });
    const decal = (x, z, s, m) => { const d = new THREE.Mesh(flatPlane(), m); d.scale.set(s, 1, s); d.position.set(x, 0.035, z); roomGroup.add(d); return d; };
    /* fendas do Sol Negro */
    const riftTex = canvasTex(64, 256, (g2, w, h) => {
      g2.clearRect(0, 0, w, h);
      const pts = []; let x = w / 2; for (let y = 0; y <= h; y += 16) { pts.push([x, y]); x = clamp(x + rand(-9, 9), 18, w - 18); }
      for (const [lw, col] of [[18, 'rgba(120,30,200,.35)'], [9, 'rgba(190,90,255,.8)'], [3, 'rgba(255,240,255,1)']]) { g2.strokeStyle = col; g2.lineWidth = lw; g2.lineCap = 'round'; g2.beginPath(); g2.moveTo(...pts[0]); for (const p of pts.slice(1)) g2.lineTo(...p); g2.stroke(); }
    });
    const riftM = new THREE.MeshBasicMaterial({ map: riftTex, ...suAdd(), opacity: 1 });
    const rifts = [];
    const rift = (r, fx, fz, ang, len) => { const x = r.x + r.w * fx, z = r.z + r.h * fz, dx = Math.sin(ang), dz = Math.cos(ang); rifts.push({ r, x0: x - dx * len / 2, z0: z - dz * len / 2, dx, dz, len, x, z, ang, t: sr(2, 6), st: 'idle', glow: 0.35 }); };
    /* observatório */
    const armillary = (x, z, s = 1) => {
      const root = suNode(null, x, 0, z, 0, sr(0, 3), 0, s);
      const pr = [['ped', cyl, stoneM, suNode(root, 0, 0.5, 0, 0, 0, 0, 0.9, 1, 0.9)], ['ped', cyl, stoneM, suNode(root, 0, 1.1, 0, 0, 0, 0, 0.5, 0.4, 0.5)],
        ['armR', G('suArmR', () => new THREE.TorusGeometry(1.6, 0.07, 6, 40)), goldM, suNode(root, 0, 3, 0, 0, 0, 0)], ['armR', G('suArmR', () => new THREE.TorusGeometry(1.6, 0.07, 6, 40)), goldM, suNode(root, 0, 3, 0, Math.PI / 2, 0, 0.4)],
        ['armR', G('suArmR', () => new THREE.TorusGeometry(1.6, 0.07, 6, 40)), goldM, suNode(root, 0, 3, 0, 0.6, Math.PI / 2, 0)], ['armR2', G('suArmR2', () => new THREE.TorusGeometry(1.25, 0.05, 6, 36)), goldM, suNode(root, 0, 3, 0, 1.2, 0.5, 0.9)],
        ['armAx', cyl, goldM, suNode(root, 0, 3, 0, 0, 0, 0.4, 0.04, 4, 0.04)], ['armC', G('suArmC', () => new THREE.SphereGeometry(0.38, 14, 10)), BM(0x050208), suNode(root, 0, 3, 0)], ['armCr', G('suArmCr', () => new THREE.TorusGeometry(0.42, 0.04, 6, 24)), BM(SU_GOLD), suNode(root, 0, 3, 0, -0.9, 0, 0)]];
      root.updateMatrixWorld(true); for (const [k, ge, m, o] of pr) Bt.put(k, ge, m, o);
      addObs(x, z, 1.1 * s);
    };
    const telescope = (x, z, ry) => {
      const root = suNode(null, x, 0, z, 0, ry, 0);
      const pr = [['tri', cyl, darkM, suNode(root, 0.45, 0.8, 0, 0, 0, -0.35, 0.06, 1.8, 0.06)], ['tri', cyl, darkM, suNode(root, -0.45, 0.8, 0.2, 0.15, 0, 0.35, 0.06, 1.8, 0.06)], ['tri', cyl, darkM, suNode(root, 0, 0.8, -0.45, -0.35, 0, 0, 0.06, 1.8, 0.06)],
        ['tube', cyl, goldM, suNode(root, 0, 2.0, 0.4, 0.9, 0, 0, 0.3, 3.2, 0.3)], ['tube', cyl, darkM, suNode(root, 0, 2.75, 1.5, 0.9, 0, 0, 0.36, 0.5, 0.36)], ['tube', cyl, darkM, suNode(root, 0, 1.25, -0.65, 0.9, 0, 0, 0.18, 0.6, 0.18)]];
      root.updateMatrixWorld(true); for (const [k, ge, m, o] of pr) Bt.put(k, ge, m, o);
      addObs(x, z, 0.9);
    };
    const domeArc = (x, z, ry, s = 1) => {
      const root = suNode(null, x, 0, z, 0, ry, 0, s);
      const o = suNode(root, 0, 0, 0, 0, 0, 0); root.updateMatrixWorld(true);
      Bt.put('dome', G('suDome', () => new THREE.TorusGeometry(3.2, 0.32, 6, 24, Math.PI * 0.62)), stoneM, o);
      Bt.put('domeR', G('suDomeR', () => new THREE.TorusGeometry(3.2, 0.12, 5, 24, Math.PI * 0.62)), runeM, suNode(root, 0, 0, 0.3)); root.updateMatrixWorld(true);
    };
    /* altar e a Chama Eterna acorrentada */
    let flame = null, pillar = null;
    const altarFlame = r => {
      const cx = r.x + r.w / 2, z = r.z + 3.2;
      for (const [w, h, d, y] of [[7, 0.4, 5, 0.2], [5.2, 0.4, 3.6, 0.6], [3.2, 0.6, 2.4, 1.1]]) { const b = new THREE.Mesh(box, stoneM); b.scale.set(w, h, d); b.position.set(cx, y, z); rAdd(b); }
      const trim = new THREE.Mesh(box, goldM); trim.scale.set(3.3, 0.1, 2.5); trim.position.set(cx, 1.42, z); rAdd(trim);
      addObs(cx, z, 2.4); addObs(cx - 2.2, z, 1.4); addObs(cx + 2.2, z, 1.4);
      const fg = new THREE.Group(); fg.position.set(cx, 1.5, z); roomGroup.add(fg);
      const fm = [new THREE.MeshBasicMaterial({ color: 0xff9a2a, opacity: 0.55, ...suAdd() }), new THREE.MeshBasicMaterial({ color: SU_GOLD, opacity: 0.75, ...suAdd() }), new THREE.MeshBasicMaterial({ color: 0xfff4d0, opacity: 0.95, ...suAdd() })];
      const cones = [[1.25, 4.2, fm[0]], [0.85, 3.3, fm[1]], [0.45, 2.3, fm[2]]].map(([rr, h, m]) => { const c = new THREE.Mesh(G('suFlame' + rr, () => { const ge = new THREE.ConeGeometry(rr, h, 14, 1, true); ge.translate(0, h / 2, 0); return ge; }), m); fg.add(c); return c; });
      const glow = new THREE.Mesh(G('suFGlow', () => new THREE.SphereGeometry(1.3, 16, 12)), new THREE.MeshBasicMaterial({ color: 0xffb040, opacity: 0.35, ...suAdd() })); glow.position.y = 0.9; fg.add(glow);
      const spot = { x: cx, y: 3, z: z + 1.2, color: 0xffc060, base: 34, flame: false }; MAP.spots.push(spot);
      /* correntes: quatro obeliscos prendem a chama */
      const linkG = G('suLink', () => new THREE.TorusGeometry(0.17, 0.05, 5, 10)), links = [];
      const posts = [[-4.2, -1.6], [4.2, -1.6], [-4.4, 2.6], [4.4, 2.6]];
      for (const [px, pz] of posts) {
        const ox = cx + px, oz = z + pz; monolith(ox, oz, 0.75, 0);
        const a = new THREE.Vector3(ox, 2.6, oz), b = new THREE.Vector3(cx + px * 0.16, 2.4, z + pz * 0.2), L = a.distanceTo(b), n = Math.floor(L / 0.26);
        for (let k = 0; k <= n; k++) {
          const t = k / n, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * 0.7;
          const o = new THREE.Object3D(); o.position.copy(p); o.lookAt(b.x, b.y - Math.cos(t * Math.PI) * 0.6, b.z); o.rotateZ(k % 2 ? Math.PI / 2 : 0); o.rotateY(Math.PI / 2); o.updateMatrixWorld();
          Bt.put('link', linkG, darkM, o); links.push(p);
        }
      }
      pillar = new THREE.Mesh(G('suPillar', () => { const ge = new THREE.CylinderGeometry(1.6, 2.4, 40, 24, 1, true); ge.translate(0, 20, 0); return ge; }), new THREE.MeshBasicMaterial({ color: 0xffe2a0, opacity: 0, side: THREE.DoubleSide, ...suAdd() }));
      pillar.position.set(cx, 0, z); pillar.visible = false; roomGroup.add(pillar);
      flame = { fg, cones, glow, fm, spot, links, cx, z, rise: 0 };
    };

    for (const r of M.rooms) {
      const X = f => r.x + r.w * f, Z = f => r.z + r.h * f;
      if (r.id === 's0') {
        column(X(0.25), r.z + 1.3, 4.2); column(X(0.75), r.z + 1.3, 4.2);
        brazier(X(0.15), Z(0.65)); brazier(X(0.85), Z(0.65));
        monolith(X(0.08), Z(0.25), 0.7, 0.3); monolith(X(0.92), Z(0.3), 0.8, -0.3);
        banner(X(0.38), r.z + 0.8); banner(X(0.62), r.z + 0.8);
        for (let k = 0; k < 6; k++) rocks.push([X(sr(0.1, 0.9)), 0.1, Z(sr(0.75, 0.95)), sr(0, 3), sr(0.2, 0.45), sr(0.15, 0.3), sr(0.2, 0.45)]);
      }
      if (r.id === 's1') {
        for (const [fx, fz, ry] of [[0.18, 0.28, 0.2], [0.82, 0.28, -0.2], [0.2, 0.74, -0.2], [0.8, 0.72, 0.25]]) monolith(X(fx), Z(fz), 1, ry);
        for (let k = 0; k < 3; k++) { const st = new THREE.Mesh(box, stoneM); st.scale.set(10 - k * 2.4, 0.22, 1.1); st.position.set(X(0.5), 0.11 + k * 0.04, r.z + 0.6 + k * 0.9); st.receiveShadow = true; roomGroup.add(st); }
        brazier(X(0.35), Z(0.12)); brazier(X(0.65), Z(0.12)); banner(X(0.05), Z(0.5)); banner(X(0.95), Z(0.5));
        rift(r, 0.4, 0.45, 0.9, 7); rift(r, 0.62, 0.66, -0.7, 6);
        decal(X(0.5), Z(0.55), 8, sigilM);
      }
      if (r.id === 's2') {
        armillary(X(0.22), Z(0.3), 1); telescope(X(0.8), Z(0.28), -0.6);
        domeArc(X(0.5), r.z + 0.6, 0, 1); column(X(0.12), Z(0.75), 2.2, true); column(X(0.88), Z(0.78), 3.4, true); column(X(0.65), Z(0.82), 1.4, true);
        decal(X(0.5), Z(0.55), 9, starM);
        rift(r, 0.35, 0.62, 0.3, 6); rift(r, 0.68, 0.5, -1.2, 7);
        brazier(X(0.06), Z(0.45));
      }
      if (r.id === 's3') {
        fountain(X(0.5), Z(0.52), 0xffd27a); lightShaft(X(0.5), Z(0.52), 3.4, 0xffe2a0, 0.1);
        decal(X(0.5), Z(0.52), 10, starM);
        for (const [fx, fz, h, b] of [[0.14, 0.22, 4.2, 0], [0.86, 0.22, 3.0, 1], [0.14, 0.82, 2.0, 1], [0.86, 0.82, 4.2, 0]]) column(X(fx), Z(fz), h, !!b);
        armillary(X(0.3), Z(0.2), 0.6); telescope(X(0.72), Z(0.2), 0.4);
        banner(X(0.38), Z(0.95)); banner(X(0.62), Z(0.95));
      }
      if (r.id === 's4') {
        for (const [fx, fz, ry] of [[0.12, 0.3, 0], [0.88, 0.3, 0], [0.12, 0.72, 0], [0.88, 0.72, 0]]) monolith(X(fx), Z(fz), 1.1, ry);
        for (const fx of [0.3, 0.7]) { column(X(fx), Z(0.2), 4.2); brazier(X(fx), Z(0.82)); }
        decal(X(0.5), Z(0.5), 14, sigilM);
        for (const fx of [0.22, 0.4, 0.6, 0.78]) banner(X(fx), r.z + 0.8);
        rift(r, 0.25, 0.5, 0, 9); rift(r, 0.75, 0.5, 0, 9); rift(r, 0.5, 0.28, Math.PI / 2, 10);
        for (const x of [r.x + 0.45, r.x + r.w - 0.45]) { for (let z = r.z + 1.5; z < r.z + r.h - 1; z += 2.2) { if (nearDoor(r, x, z, 2.5)) continue; cols.push([x, 0.55, z, 0, 0.18, 1.1, 0.18]); } monoRunes.push([x, 1.12, r.z + r.h / 2, 0, 0.12, 0.08, r.h - 2]); }
      }
      if (r.id === 's5') {
        altarFlame(r);
        for (const [fx, fz, h, b] of [[0.12, 0.25, 4.4, 0], [0.88, 0.25, 4.4, 0], [0.16, 0.8, 2.4, 1], [0.84, 0.8, 3.2, 1]]) column(X(fx), Z(fz), h, !!b);
        domeArc(X(0.18), r.z + 0.7, 0.15, 0.9); domeArc(X(0.82), r.z + 0.7, -0.15, 0.9);
        decal(X(0.5), Z(0.55), 22, sigilM);
        brazier(X(0.3), r.z + 1.5); brazier(X(0.7), r.z + 1.5);
        for (const fx of [0.06, 0.94]) banner(X(fx), Z(0.5));
        rift(r, 0.25, 0.5, 0.35, 8); rift(r, 0.75, 0.5, -0.35, 8); rift(r, 0.5, 0.86, Math.PI / 2, 10); rift(r, 0.35, 0.3, Math.PI / 2 + 0.4, 6);
      }
      wallScatter(r, r.t === 'start' ? 5 : 9, (x, z) => { const s = sr(0.25, 0.6); rocks.push([x, 0.08, z, sr(0, 3), s, s * 0.6, s]); if (srand() < 0.35) monoRunes.push([x, 0.06, z, sr(0, 3), 0.3, 0.03, 0.3]); });
    }
    inst(dodec, rockM, rocks); inst(cone, rockM, spires); inst(cone, rockM2, spires2);
    inst(box, darkM, monoliths); inst(box, runeM, monoRunes, false);
    inst(G('suCol', () => new THREE.CylinderGeometry(1, 1.1, 1, 10)), stoneM, cols); inst(box, stoneM, colCaps);
    inst(cyl, darkM, braziers);
    const bf1 = inst(cone, new THREE.MeshBasicMaterial({ color: 0x9a3aff, opacity: 0.8, ...suAdd() }), bFire, false), bf2 = inst(cone, new THREE.MeshBasicMaterial({ color: 0xf0c8ff, opacity: 0.9, ...suAdd() }), bFire2, false);
    inst(cyl, darkM, poles);
    const flagIM = inst(G('suFlag', () => { const ge = new THREE.PlaneGeometry(1.2, 2.3); ge.translate(0, -1.15, 0); return ge; }), flagM, flags.map(f => [f.x, 4.05, f.z, f.ry]), true);
    const riftIM = rifts.length ? new THREE.InstancedMesh(flatPlane(), riftM, rifts.length) : null;
    if (riftIM) {
      const dm = new THREE.Object3D();
      rifts.forEach((f, i) => { dm.position.set(f.x, 0.05, f.z); dm.rotation.set(0, f.ang, 0); dm.scale.set(1.3, 1, f.len); dm.updateMatrix(); riftIM.setMatrixAt(i, dm.matrix); riftIM.setColorAt(i, suColor.setScalar(0.35)); });
      roomGroup.add(riftIM);
    }
    const BI = Bt.flush();

    /* ---------- estado do mapa ---------- */
    const ui = summitUI();
    const gust = { st: 'idle', t: 9, dx: 1 };
    const bossRoom = boss, bossSpots = MAP.spots.filter(s => s.x > boss.x && s.x < boss.x + boss.w && s.z > boss.z && s.z < boss.z + boss.h);
    for (const s of bossSpots) s.base0 = s.base;
    let mode = 0, dawnT = -1, darkT = 0;
    for (const l of pLights) l.distance = 8;
    const dm = new THREE.Object3D();
    return dt => {
      const clk = S.clock;
      /* céu: o sol negro acompanha a câmera, lá no fundo do abismo */
      suSky.sky.position.set(camTarget.x + 16, -9.6, camTarget.z - 4);
      suSky.corona.rotation.z += dt * 0.02;
      cloudA.map.offset.x += dt * 0.004; cloudB.map.offset.x -= dt * 0.002; cloudB.map.offset.y += dt * 0.001;
      floorM.emissiveIntensity = (mode === 3 ? 1.2 : 0.65) + 0.18 * Math.sin(clk * 1.4);
      sigilM.opacity = (mode >= 2 ? 0.7 : 0.45) + 0.12 * Math.sin(clk * 2);
      if (bf1) { bf1.scale.y = 1; bf1.material.opacity = 0.7 + 0.15 * Math.sin(clk * 9); }
      if (Math.random() < dt * 10) { const f = flames[Math.floor(Math.random() * flames.length)]; if (f && Math.abs(f[0] - camTarget.x) < 26 && Math.abs(f[1] - camTarget.z) < 20) emit(f[0], 1.8, f[1], Math.random() < 0.6 ? 0xc070ff : 0xffe0ff, 1, { speed: 0.3, up: 2, life: 0.6, size: 0.5, grav: 0.8 }); }
      if (Math.random() < dt * 5) emit(camTarget.x + rand(-20, 20), rand(0.3, 3), camTarget.z + rand(-14, 12), Math.random() < 0.7 ? 0x9a6ac0 : SU_GOLD, 1, { speed: 0.2, up: 0.3, life: 2.4, size: 0.2, grav: 0 });
      /* bandeiras */
      if (flagIM) { flags.forEach((f, i) => { const bl = gust.st === 'blow' ? 1 : 0; dm.position.set(f.x, 4.05, f.z); dm.rotation.set(Math.sin(clk * 2 + f.ph) * 0.08 + bl * 0.1, f.ry + Math.sin(clk * (1.6 + bl * 6) + f.ph) * (0.2 + bl * 0.25) + bl * gust.dx * 0.6, 0); dm.scale.set(1, 1, 1); dm.updateMatrix(); flagIM.setMatrixAt(i, dm.matrix); }); flagIM.instanceMatrix.needsUpdate = true; }
      /* chama eterna */
      if (flame) {
        const k = 1 + 0.07 * Math.sin(clk * 11) + 0.05 * Math.sin(clk * 17);
        flame.cones.forEach((c, i) => { c.scale.set(k * (1 + i * 0.03), k * (1 + 0.06 * Math.sin(clk * 7 + i)), k); c.rotation.y += dt * (i % 2 ? 1.5 : -1.2); });
        if (Math.random() < dt * 14) emit(flame.cx + rand(-0.8, 0.8), flame.fg.position.y + rand(1, 3.5), flame.z + rand(-0.6, 0.6), Math.random() < 0.6 ? SU_GOLD : 0xfff0c0, 1, { speed: 0.4, up: 2.2, life: 0.9, size: 0.6, grav: 1 });
        if (S.boss && !S.boss.dead && S.boss.T.boss === 'morvath' && Math.random() < dt * 10) {
          const e = S.boss, sx = flame.cx + rand(-0.5, 0.5), sz = flame.z, dx = e.pos.x - sx, dz = e.pos.z - sz, l = Math.hypot(dx, dz) || 1;
          suWindP(sx, 3 + rand(0, 1.5), sz, dx / l * 9, dz / l * 9, Math.random() < 0.5 ? SU_GOLD : SU_PURPLE, Math.min(1.6, l / 9 * 0.95), 0.55);
        }
      }
      for (let i = suFx.length - 1; i >= 0; i--) if (!suFx[i].upd(dt)) suFx.splice(i, 1);
      /* fases do chefe: eclipse total, escuridão e o amanhecer */
      const B = S.boss && S.boss.T.boss === 'morvath' ? S.boss : null;
      const want = !B ? (dawnT >= 0 ? 4 : 0) : B.dead ? 4 : B.phase;
      if (want !== mode) {
        mode = want;
        if (mode === 2) { bossRoom.light = SU_L.boss2; suSky.ringM.color.set(0xd070ff); }
        if (mode === 3) {
          bossRoom.light = SU_L.dark; setLighting(SU_L.dark);
          for (const s of bossSpots) s.base = s === flame.spot ? 6 : 2;
          for (const pl of players) { pl.light.intensity = 30; pl.light.distance = 13; }
          suSky.ringM.color.set(0xff4a9a); lore('O Sol Negro engole o céu. Só a luz de vocês resta.');
        }
        if (mode === 4 && dawnT < 0) {
          dawnT = 0; bossRoom.light = SU_L.dawn; setLighting(SU_L.dawn, true); suRestart(ui.dw, 'go'); pillar.visible = true;
          for (const s of bossSpots) s.base = (s.base0 || 14) * 1.3;
          for (const pl of players) { pl.light.intensity = 10; pl.light.distance = 8; }
          if (BI.link) { BI.link.visible = false; for (const p of flame.links) if (Math.random() < 0.5) emit(p.x, p.y, p.z, 0x9a8aa8, 4, { speed: 3, up: 3, life: 0.8, size: 0.5, grav: -6 }); }
          flashAt(flame.cx, flame.z, SU_GOLD, 120); shake(0.6);
        }
      }
      if (mode === 3 && B) { cloudA.color.lerp(suColor.set(0x1c0c2c), dt); cloudB.color.lerp(suColor.set(0x0c0614), dt); darkT -= dt; if (darkT <= 0) { darkT = 0.4; suRestart(ui.d, 'on'); } for (const pl of players) { pl.light.intensity = 30; pl.light.distance = 13; } suSky.coronaM.opacity = 0.6 + 0.3 * Math.sin(clk * 5); }
      if (dawnT >= 0) {
        dawnT += dt; const k = Math.min(1, dawnT / 3);
        flame.fg.position.y = 1.5 + k * k * 6; flame.fg.scale.setScalar(1 + k * 1.6); pillar.material.opacity = 0.35 * Math.min(1, dawnT * 2) * (0.85 + 0.15 * Math.sin(clk * 6)); pillar.scale.x = pillar.scale.z = 1 + k * 1.5;
        floorM.emissiveIntensity = 0.12; sigilM.color.lerp(suColor.set(SU_GOLD), dt * 2); sigilM.opacity = 0.5;
        if (Math.random() < dt * 30) emit(camTarget.x + rand(-20, 20), rand(4, 9), camTarget.z + rand(-14, 12), Math.random() < 0.6 ? 0xffe8b0 : 0xffffff, 1, { speed: 0.3, up: 1.2, down: true, life: 3, size: 0.4, grav: 0 });
        suSky.sunM.color.setRGB(k * 1.0, k * 0.78, k * 0.42); suSky.ringM.color.set(0xfff0c0); suSky.coronaM.opacity = 1;
        cloudA.color.lerp(suColor.set(0xffc8a0), dt * 0.8); cloudB.color.lerp(suColor.set(0xb07a8a), dt * 0.8);
        if (Math.random() < dt * 40) emit(flame.cx + rand(-6, 6), rand(0, 2), flame.z + rand(-2, 12), Math.random() < 0.5 ? SU_GOLD : 0xfff4d0, 1, { speed: 0.5, up: 5, life: 1.6, size: 0.7, grav: 1.5 });
        flame.spot.base = 40 + k * 30;
      }
      /* fendas: só ferem na sala em luta (no chefe, a partir da fase 2) */
      if (riftIM) {
        let dirty = false;
        for (let i = 0; i < rifts.length; i++) {
          const f = rifts[i];
          const live = S.mode === 'play' && S.cur === f.r && S.state === 'fight' && S.endT <= 0 && (f.r.t !== 'boss' || mode === 2 || mode === 3);
          let gl = dawnT >= 0 ? 0.06 : 0.3 + 0.12 * Math.sin(clk * 2.2 + i);
          if (live) {
            f.t -= dt;
            if (f.st === 'idle' && f.t <= 0) { f.st = 'warn'; f.t = 1.25; teleLine(f.x0, f.z0, f.dx, f.dz, f.len, 2.2, 1.25, 0xd050ff, () => {}); }
            else if (f.st === 'warn') {
              gl = 0.5 + 0.5 * (1 - f.t / 1.25) * (0.7 + 0.3 * Math.sin(clk * 30));
              if (Math.random() < dt * 14) { const d = rand(0, f.len); emit(f.x0 + f.dx * d, 0.2, f.z0 + f.dz * d, SU_PURPLE, 1, { speed: 0.3, up: 1.5, life: 0.5, size: 0.5, grav: 0 }); }
              if (f.t <= 0) {
                f.st = 'idle'; f.t = rand(5.5, 8.5) * (mode === 3 ? 0.75 : 1); f.hot = 0.5;
                for (let d = 0; d < f.len; d += 0.7) { emit(f.x0 + f.dx * d, 0.3, f.z0 + f.dz * d, Math.random() < 0.3 ? 0xfff0ff : SU_PURPLE, 3, { speed: 1.2, up: 6, life: 0.6, size: 0.7, grav: -2 }); }
                flashAt(f.x, f.z, SU_PURPLE, 70); shake(0.2);
                eachPlayer(pl => { if (distToSeg(pl.pos.x, pl.pos.z, f.x0, f.z0, f.dx, f.dz, f.len) < 1.1 + pl.r * 0.5) hurtPlayer(18, { x: f.x, z: f.z }); });
                hint('su_rift', 'Dica: as fendas roxas pulsam antes de explodir. Saiam de cima quando brilharem.');
              }
            }
          } else if (f.st === 'warn') { f.st = 'idle'; f.t = rand(2, 4); }
          if (f.hot > 0) { f.hot -= dt; gl = 1.4; }
          if (Math.abs((f.glow || 0) - gl) > 0.02) { f.glow = gl; riftIM.setColorAt(i, suColor.setRGB(gl, gl * 0.9, gl)); dirty = true; }
        }
        if (dirty) riftIM.instanceColor.needsUpdate = true;
      }
      /* rajadas de vento laterais */
      if (S.mode !== 'play' || S.state === 'trans' || S.endT > 0) return;
      gust.t -= dt;
      if (gust.st === 'idle') {
        if (gust.t <= 0) {
          gust.dx = Math.random() < 0.5 ? 1 : -1; gust.st = 'warn'; gust.t = 2.0;
          ui.w.innerHTML = ''; ui.w.append(gust.dx > 0 ? '→ Rajada do oeste →' : '← Rajada do leste ←'); const smE = document.createElement('small'); smE.textContent = 'Firmem os pés na beira do abismo'; ui.w.appendChild(smE);
          suRestart(ui.w, 'go');
          hint('su_gust', 'Dica: as rajadas do cume empurram todos para o lado. Andem contra o vento.');
        }
      } else if (gust.st === 'warn') {
        if (Math.random() < dt * 26) suWindP(camTarget.x - gust.dx * 22 + rand(-4, 4), rand(0.3, 3.5), camTarget.z + rand(-14, 12), gust.dx * 10, 0, 0xc8b0e8, 2.2, 0.3);
        if (gust.t <= 0) { gust.st = 'blow'; gust.t = 3.4; shake(0.2); }
      } else {
        const PUSH = mode === 3 ? 3.2 : 4.2;
        for (const pl of players) { if (pl.dead || pl.leap) continue; pl.kb.x += gust.dx * PUSH * 9 * dt; }
        for (const e of enemies) { if (e.dead || e.spawnT > 0 || isBoss(e)) continue; e.kb.x += gust.dx * 2.2 * 7 * dt; }
        for (let k = 0; k < 6; k++) if (Math.random() < dt * 22) suWindP(camTarget.x - gust.dx * 22 + rand(-4, 12) * gust.dx, rand(0.2, 4), camTarget.z + rand(-15, 13), gust.dx * rand(18, 26), rand(-1, 1), Math.random() < 0.6 ? 0xd8c8f0 : 0x9a6ac0, rand(1.2, 2), rand(0.22, 0.45));
        if (gust.t <= 0) { gust.st = 'idle'; gust.t = rand(10, 14); }
      }
    };
  }

  registerBiome({
    key: 'summit',
    name: 'O Cume da Montanha', sub: 'Onde o sol se apaga',
    light: SU_L.base,
    spawnC: 0xb04aff, gateC: 0xd070ff,
    boss: 'morvath', bossReward: null,
    heroLines: {
      kael: 'Todo esse caminho para apagar um sol. Vamos acender o nosso.',
      nyra: 'Carga total. Hoje eu não economizo nada.',
      lira: 'Minha mãe dizia que a luz sempre volta. Hoje eu faço ela voltar.',
      toran: 'Fiquem atrás de mim. Esta é a última porta.'
    },
    story: {
      intro: [['Narrador', 'O Cume da Montanha. O sol virou um buraco negro com uma coroa de fogo.'], ['Sumo Sacerdote', 'Chegaram tarde. Quando a Chama apagar, Morvath será o único sol.']],
      boss: [['Morvath', 'Antes da luz, havia eu. Depois dela, haverá só eu.'], ['Morvath', 'Venham. O calor de vocês vai alimentar a minha fome.']],
      outro: 'As correntes se partem. A Chama Eterna sobe ao céu, o Sol Negro se desfaz em cinzas, e pela primeira vez em muito tempo, amanhece.'
    },
    rooms: [
      { id: 's0', n: 'Portão do Cume', t: 'start', x: 40, z: 114, w: 20, h: 12, lore: 'O vento uiva no portão do cume. Lá em cima, o céu tem um buraco negro no lugar do sol.' },
      { id: 's1', n: 'Escadaria das Runas', t: 'combat', x: 10, z: 80, w: 30, h: 22, reward: 'arma', light: SU_L.runes, waves: [{ su_cavaleiro: 3, cu: 3 }, { su_cavaleiro: 2, su_sacerdote: 3, su_sombra: 3 }], lore: 'Runas do Sol Negro pulsam nas pedras. Os cavaleiros do eclipse guardam a subida.' },
      { id: 's2', n: 'Observatório em Ruínas', t: 'combat', x: 60, z: 80, w: 30, h: 22, reward: 'runa', light: SU_L.obs, waves: [{ su_sombra: 5, su_sacerdote: 2 }, { su_colosso: 1, su_sombra: 3, su_sacerdote: 2 }], lore: 'Aqui os antigos estudavam o céu. A Ordem usou os mesmos instrumentos para chamar o eclipse.' },
      { id: 's3', n: 'Câmara das Estrelas', t: 'calm', x: 38, z: 50, w: 24, h: 18, light: SU_L.calm, lore: 'Um mapa de estrelas no chão e uma fonte dourada. É o último lugar calmo antes do fim.' },
      { id: 's4', n: 'Ponte do Eclipse', t: 'combat', x: 26, z: 14, w: 48, h: 26, reward: 'vida', light: SU_L.bridge, waves: [{ su_cavaleiro: 4, su_sacerdote: 3, su_sombra: 3 }, { su_colosso: 1, tr: 1, su_sombra: 4, su_sacerdote: 2 }, { su_colosso: 2, su_cavaleiro: 3, su_sacerdote: 3, su_sombra: 4 }], lore: 'A elite da Ordem bloqueia a última ponte. Atrás dela, a Chama Eterna grita presa em correntes.' },
      { id: 's5', n: 'Altar da Chama Eterna', t: 'boss', x: 28, z: -24, w: 44, h: 30, light: SU_L.boss, lore: 'A Chama Eterna arde presa no altar. Algo enorme bebe a luz dela.' }
    ],
    cors: [[48, 106, 4, 8], [24, 106, 52, 4], [24, 102, 4, 4], [72, 102, 4, 4], [24, 58, 4, 22], [28, 58, 10, 4], [72, 58, 4, 22], [62, 58, 10, 4], [48, 40, 4, 10], [48, 6, 4, 8]],
    theme: summitTheme,
    enemies: {
      su_cavaleiro: { name: 'Cavaleiro do Eclipse', ai: 'melee', hp: 78, speed: 3.7, r: 0.65, h: 2.6, dmg: 17, atkCd: 1.15, wind: 0.45, build: summitKnight, color: 0xc070ff },
      su_sacerdote: { name: 'Sacerdote do Eclipse', ai: 'su_sacerdote', hp: 44, speed: 3.0, r: 0.55, h: 2.4, dmg: 12, build: summitPriest, color: SU_GOLD },
      su_sombra: { name: 'Sombra do Eclipse', ai: 'melee', hp: 28, speed: 6.6, r: 0.5, h: 1.8, dmg: 10, atkCd: 0.75, wind: 0.22, fly: true, build: summitShade, color: 0x9a3aff },
      su_colosso: { name: 'Colosso do Eclipse', ai: 'brute', hp: 300, speed: 2.1, r: 1.2, h: 4, dmg: 28, build: summitColossus, color: 0xb04aff }
    },
    ai: {
      su_sacerdote(e, dt, c) {
        e.face = Math.atan2(c.ux, c.uz); e.atk -= dt * c.slow; e.t += dt;
        if (e.t > 2.3) { e.t = 0; e.strafe = -(e.strafe || 1); }
        if (e.wind > 0) {
          e.wind -= dt * c.slow; emit(e.pos.x, 2.6, e.pos.z, Math.random() < 0.5 ? SU_GOLD : SU_PURPLE, 1, { speed: 0.8, up: 0.5, life: 0.35, size: 0.5, grav: 0 });
          if (e.wind <= 0) {
            const a0 = Math.atan2(c.ux, c.uz);
            for (const da of [-0.22, 0, 0.22]) enemyShot(e, Math.sin(a0 + da), Math.cos(a0 + da), 10.5, e.T.dmg, da ? SU_PURPLE : SU_GOLD, da ? 0.28 : 0.36);
            e.atk = rand(2.4, 3.2);
          }
          return;
        }
        let mx = 0, mz = 0; const s = e.strafe || 1;
        if (c.dist > 11) { mx = c.ux; mz = c.uz; } else if (c.dist < 7) { mx = -c.ux; mz = -c.uz; } else { mx = -c.uz * s * 0.6; mz = c.ux * s * 0.6; }
        moveE(e, mx, mz, e.T.speed * c.slow, dt);
        if (e.atk <= 0 && c.dist < 15) e.wind = 0.6;
      }
    },
    bosses: {
      morvath: {
        type: { name: 'Morvath, o Sol Negro', hp: 3200, speed: 2.1, r: 2.0, h: 6.2, build: summitMorvath, color: SU_PURPLE },
        def: {
          pools: [['su_raio', 'volley', 'ring', 'su_raio'], ['su_aneis', 'summon', 'su_raio', 'spiral'], ['su_raio', 'su_aneis', 'slam', 'spiral', 'summon']],
          summon: ['su_sombra', 'su_sombra', 'su_cavaleiro'], c1: SU_GOLD, c2: 0xd070ff, c3: 0xff4a9a, keep: 6,
          intro: 'Morvath: Quatro faíscas contra a noite eterna. Que coragem. Que desperdício.',
          p2: 'Morvath: O eclipse está completo. Ajoelhem-se na minha sombra!',
          p3: 'Morvath: Então que seja noite. PARA SEMPRE!',
          death: 'Morvath: A luz... me queima... Não! O dia... voltou...',
          tip: 'Dica: os raios do eclipse giram. Esquivem através deles e fujam pelo vão no anel de sóis negros.'
        }
      }
    },
    bossPatterns: {
      su_raio(e, ph, c) { suEclipseBeams(e, ph, c); },
      su_aneis(e, ph, c) { suSunRing(e, ph, c); }
    }
  });
})();
