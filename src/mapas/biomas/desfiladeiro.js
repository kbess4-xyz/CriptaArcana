/* ---------- Desfiladeiro das Tempestades (cap. 4, rota B): trilha entre abismos, raios, para-raios e pontes ao vento ---------- */
(() => {
  const CA_L = {
    base: [0xa0a2bc, 0x1e1c24, 0.85, 0xdcdcf0, 1.25, 0x161824],
    start: [0xa8a8c0, 0x241f26, 0.9, 0xe8e0e8, 1.3, 0x1a1c2a],
    calm: [0xb4bcdc, 0x2c2832, 1.0, 0xffe0b8, 1.45, 0x1c2032],
    nest: [0x9ca0b8, 0x201c22, 0.85, 0xe0dcd8, 1.25, 0x151824],
    camp: [0xa08aa8, 0x22161c, 0.85, 0xffc8b0, 1.15, 0x1a1420],
    boss: [0x9a98c0, 0x1c1824, 0.95, 0xd4d4f4, 1.3, 0x0e1020]
  };
  const CA_CYAN = 0x7ad8ff, CA_GOLD = 0xffd24a, CA_BLUE = 0x5ab4ff;
  const caTmp = new THREE.Color(), caV = new THREE.Vector3(), caW = new THREE.Vector3();
  let caFx = [], caSt = null;

  /* ---------- efeitos ---------- */
  function caClearFx() { for (const f of caFx) if (f.kill) f.kill(); caFx = []; }
  /* raio desenhado com segmentos (some sozinho) */
  function caBolt(x0, y0, z0, x1, y1, z1, color = 0xbfe8ff, w = 0.3, branches = 2) {
    const n = 9, a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), L = a.distanceTo(b), jit = Math.min(1.1, L / 14);
    let prev = a.clone(); const pts = [a.clone()];
    for (let i = 1; i <= n; i++) {
      const p = a.clone().lerp(b, i / n);
      if (i < n) { p.x += rand(-jit, jit); p.y += rand(-jit, jit) * 0.4; p.z += rand(-jit, jit); }
      seg(prev, p, color, w, 0.3); seg(prev, p, 0xffffff, w * 0.35, 0.3); prev = p; pts.push(p);
    }
    for (let k = 0; k < branches; k++) {
      let q = pts[1 + Math.floor(rand(0, n - 2))].clone();
      for (let s = 0; s < 3; s++) { const q2 = q.clone(); q2.x += rand(-1.4, 1.4) * jit; q2.y -= rand(0.4, 1.6) * jit; q2.z += rand(-1.4, 1.4) * jit; seg(q, q2, color, w * 0.5, 0.22); q = q2; }
    }
  }
  /* clarão de tempestade: a luz do mapa sobe e volta sozinha (updLighting) */
  function caThunder(k = 1) {
    hemi.intensity += 1.3 * k; hemi.color.lerp(caTmp.set(0xe4ecff), 0.6 * k); sun.intensity += 1.1 * k;
    scene.background.lerp(caTmp.set(0x46527a), 0.45 * k); scene.fog.color.copy(scene.background);
    if (caSt) caSt.flash = Math.max(caSt.flash, k);
  }
  function caUI() {
    if (!document.getElementById('caStyle')) {
      const st = document.createElement('style'); st.id = 'caStyle';
      st.textContent = '#caFlash{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 30%,rgba(220,235,255,.55),rgba(150,190,255,.12) 60%,transparent);opacity:0}'
        + '#caFlash.go{animation:caFlashA .45s ease-out forwards}@keyframes caFlashA{0%{opacity:1}25%{opacity:.25}40%{opacity:.8}100%{opacity:0}}';
      document.head.appendChild(st);
    }
    const hud = $('#hud'); let f = document.getElementById('caFlash');
    if (!f) { f = document.createElement('div'); f.id = 'caFlash'; hud.insertBefore(f, hud.firstChild); }
    f.classList.remove('go'); return f;
  }
  /* raio no chão com aviso. o = { r, dur, dmg, en (fere inimigos), rod } */
  function caStrike(x, z, o = {}) {
    const r = o.r ?? 1.9, dur = o.dur ?? 1.35, dmg = o.dmg ?? 20, color = o.color ?? CA_BLUE;
    telegraph(x, z, r, dur, color, () => {
      if (!MAP || S.mode === 'title') return;
      caBolt(x + rand(-3, 3), 28, z - rand(4, 9), x, 0.1, z, 0xcfeaff, 0.34, 3);
      flashAt(x, z, 0xbfe0ff, 110); caThunder(0.8); shake(0.28); ringFx(x, z, 0xdff2ff, r + 0.6, 0.35);
      emit(x, 0.4, z, 0xcfeaff, 26, { speed: 6, up: 5, life: 0.5, size: 0.55, grav: -6 });
      emit(x, 0.2, z, 0x5ab4ff, 12, { speed: 2, up: 1, life: 0.9, size: 1.0, grav: 0 });
      caScorch(x, z, r * 0.9);
      if (S.mode === 'play') eachPlayer(pl => { if (Math.hypot(pl.pos.x - x, pl.pos.z - z) < r + pl.r * 0.5) { const res = hurtPlayer(dmg, { x, z }); if (res === true) { pl.slowT = Math.max(pl.slowT, 0.5); pl.slowK = Math.min(pl.slowK, 0.7); } } });
      if (o.en !== false) for (const e of enemies) if (!e.dead && e.spawnT <= 0 && !isBoss(e) && d2(e.pos, { x, z }) < (r + e.r) ** 2) { dealDamage(e, 24, '#bfe8ff'); applyStatus(e, 'shock', 3); }
      hint('ca_raio', 'Dica: círculos azuis no chão viram raios. Saiam de dentro antes que caiam.');
    }, k => { if (k > 0.55 && Math.random() < 0.5) emit(x + rand(-r, r) * 0.6, 0.15, z + rand(-r, r) * 0.6, 0xbfe8ff, 1, { speed: 0.5, up: 3, life: 0.35, size: 0.35, grav: 0 }); });
  }
  /* raio que cai num para-raios: quem está perto fica carregado */
  function caRodStrike(rod) {
    if (rod.busy) return; rod.busy = true;
    const R = 2.7;
    telegraph(rod.x, rod.z, R, 1.7, CA_GOLD, () => {
      rod.busy = false; rod.hot = 1;
      if (!MAP) return;
      caBolt(rod.x + rand(-2, 2), 28, rod.z - rand(3, 7), rod.x, rod.top, rod.z, 0xfff2b0, 0.38, 3);
      flashAt(rod.x, rod.z, 0xffe8a0, 130); caThunder(0.9); shake(0.22); ringFx(rod.x, rod.z, CA_GOLD, R + 0.4, 0.45);
      emit(rod.x, rod.top, rod.z, 0xfff2b0, 30, { speed: 5, up: 3, life: 0.5, size: 0.5, grav: -5 });
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; emit(rod.x + Math.sin(a) * 0.8, 0.3, rod.z + Math.cos(a) * 0.8, CA_GOLD, 1, { speed: 3, up: 1.5, life: 0.5, size: 0.5, grav: 0 }); }
      if (S.mode === 'play') eachPlayer(pl => {
        if (Math.hypot(pl.pos.x - rod.x, pl.pos.z - rod.z) > R + pl.r * 0.5) return;
        pl.overT = Math.max(pl.overT || 0, 5.5);
        floatText(pl.pos.x, 2.8, pl.pos.z, 'Carregado!', '#ffe14a', 'big');
        caBolt(rod.x, rod.top - 0.3, rod.z, pl.pos.x, 1.2, pl.pos.z, 0xfff2b0, 0.12, 0);
        emit(pl.pos.x, 1.2, pl.pos.z, 0xffe14a, 20, { speed: 3, up: 3, life: 0.5, size: 0.45 });
        hint('ca_rod', 'Dica: o para-raios que brilha em dourado carrega quem está perto. Ataques mais rápidos e raios em cadeia por alguns segundos.');
      });
      for (const e of enemies) if (!e.dead && e.spawnT <= 0 && !isBoss(e) && d2(e.pos, rod) < (R + e.r) ** 2) { dealDamage(e, 30, '#ffe14a'); applyStatus(e, 'shock', 3); }
    });
  }
  /* marca queimada no chão (pool de malhas) */
  function caScorch(x, z, r) {
    if (!caSt || !caSt.scorch.length) return;
    const s = caSt.scorch[caSt.scorchI++ % caSt.scorch.length];
    s.m.position.set(x, 0.045, z); s.m.scale.setScalar(r); s.m.rotation.y = rand(0, TAU); s.m.visible = true; s.t = 7; s.m.material.opacity = 0.9;
  }

  /* ---------- modelos ---------- */
  function canyonHarpy() {
    const g = new THREE.Group(), skin = std(0x6a7898, { roughness: 0.7 }), feath = std(0x8e9cba, { roughness: 0.9, flatShading: true }), dark = std(0x2a2e3e);
    const tip = std(0xbfe8ff, { emissive: 0x3aa8ff, emissiveIntensity: 1.0, flatShading: true });
    const t = part(g, G('caHBody', () => new THREE.ConeGeometry(0.32, 1.0, 7)), feath, 0, 1.15, 0); t.rotation.x = Math.PI;
    part(g, G('caHChest', () => new THREE.SphereGeometry(0.26, 10, 8)), skin, 0, 1.5, 0.05).scale.set(1, 1.1, 0.8);
    part(g, G('caHHead', () => new THREE.SphereGeometry(0.21, 12, 10)), skin, 0, 1.88, 0.06);
    for (let k = 0; k < 5; k++) { const c = part(g, G('caHHair', () => new THREE.ConeGeometry(0.07, 0.55, 5)), std(0xe8eeff, { roughness: 1 }), (k - 2) * 0.07, 2.0, -0.12); c.rotation.x = -1.9 + Math.abs(k - 2) * 0.1; c.rotation.z = (k - 2) * 0.25; }
    part(g, G('caHBeak', () => new THREE.ConeGeometry(0.05, 0.16, 4)), std(0xd8b04a), 0, 1.83, 0.28).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) part(g, G('caHEye', () => new THREE.SphereGeometry(0.045, 6, 6)), BM(0xffe14a), s * 0.08, 1.92, 0.22);
    const wings = [-1, 1].map(s => {
      const p = new THREE.Group(); p.position.set(s * 0.22, 1.62, -0.05); g.add(p);
      for (let k = 0; k < 4; k++) {
        const f = part(p, G('caHFeather', () => new THREE.BoxGeometry(1, 0.05, 0.26)), feath, s * (0.45 + k * 0.08), -k * 0.1, -k * 0.13); f.scale.x = 1 - k * 0.12; f.rotation.z = s * (-0.15 - k * 0.12); f.rotation.y = s * k * 0.12;
        const tp = part(p, G('caHTip', () => new THREE.BoxGeometry(0.34, 0.06, 0.2)), tip, s * (1.0 + k * 0.02), -k * 0.18 - 0.08, -k * 0.13); tp.rotation.z = s * (-0.3 - k * 0.12);
      }
      return p;
    });
    g.userData.wings = wings;
    for (const s of [-1, 1]) {
      part(g, gaitGeometry('leg','caHLeg', () => new THREE.CylinderGeometry(0.04, 0.05, 0.6, 5)), dark, s * 0.12, 0.45, 0.02);
      for (let k = -1; k <= 1; k++) { const c = part(g, G('caHClaw', () => new THREE.ConeGeometry(0.03, 0.18, 4)), std(0xd8b04a), s * 0.12 + k * 0.05, 0.12, 0.08); c.rotation.x = 1.9; }
    }
    return g;
  }
  function canyonElemental() {
    const g = new THREE.Group(), m = std(0xfff0a0, { emissive: 0xffc81a, emissiveIntensity: 1.3, flatShading: true, roughness: 0.2 });
    const core = new THREE.Group(); core.position.y = 0.8; g.add(core); g.userData.spinG = core;
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; const c = part(core, G('caEC', () => new THREE.OctahedronGeometry(0.16)), m, Math.sin(a) * 0.3, (k % 2 ? 0.2 : -0.16), Math.cos(a) * 0.3); c.scale.set(0.6, 2.6, 0.6); c.rotation.set(Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9); }
    part(core, G('caECore', () => new THREE.SphereGeometry(0.2, 12, 10)), BM(0xffffff), 0, 0, 0);
    const ring = part(core, G('caERing', () => new THREE.TorusGeometry(0.46, 0.035, 6, 24)), BM(CA_CYAN), 0, 0, 0); ring.rotation.x = 1.2;
    for (const s of [-1, 1]) part(g, G('caEEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0x1a1400), s * 0.09, 0.9, 0.2);
    return g;
  }
  function canyonMasked(g, y, s = 1) {
    const mask = std(0xf4f2ec, { roughness: 0.22, metalness: 0.05 });
    part(g, G('caMHood', () => new THREE.SphereGeometry(0.3, 12, 10)), std(0x1a161e, { roughness: 1 }), 0, y, -0.04).scale.set(s, s * 1.12, s);
    part(g, G('caMMask', () => new THREE.SphereGeometry(0.22, 16, 12)), mask, 0, y - 0.02, 0.13 * s).scale.set(0.95 * s, 1.18 * s, 0.6 * s);
  }
  function canyonLancer() {
    const g = new THREE.Group(), steel = std(0x3a3e4a, { metalness: 0.6, roughness: 0.4 }), cloth = std(0x6a1a22, { roughness: 1 }), dark = std(0x1e1a22);
    for (const side of [-1,1]) {
      part(g,gaitGeometry('leg','caLLeg',()=>new THREE.CylinderGeometry(.1,.09,.85,6)),dark,side*.17,.43,0);
      part(g,gaitGeometry('foot','caLBoot',()=>new THREE.BoxGeometry(.18,.14,.3)),steel,side*.17,.07,.05);
    }
    part(g, G('caLTorso', () => new THREE.BoxGeometry(0.62, 0.75, 0.38)), steel, 0, 1.3, 0);
    part(g, G('caLTabard', () => new THREE.BoxGeometry(0.42, 0.95, 0.05)), cloth, 0, 1.08, 0.21);
    part(g, G('caLSash', () => new THREE.BoxGeometry(0.66, 0.12, 0.42)), dark, 0, 0.95, 0);
    for (const s of [-1, 1]) { part(g, G('caLPaul', () => new THREE.SphereGeometry(0.2, 8, 6)), steel, s * 0.38, 1.66, 0).scale.set(1, 0.7, 1); part(g, G('caLArm', () => new THREE.CylinderGeometry(0.08, 0.07, 0.6, 6)), dark, s * 0.4, 1.3, 0.08); }
    canyonMasked(g, 1.98);
    const sp = new THREE.Group(); sp.position.set(0.42, 1.15, 0.15); sp.rotation.x = 1.25; g.add(sp);
    part(sp, G('caLShaft', () => new THREE.CylinderGeometry(0.035, 0.035, 2.4, 6)), std(0x4a3424), 0, 0.5, 0);
    part(sp, G('caLTip', () => new THREE.ConeGeometry(0.09, 0.42, 4)), std(0xd0e8ff, { emissive: 0x3a9aff, emissiveIntensity: 0.9, metalness: 0.6 }), 0, 1.9, 0);
    part(sp, G('caLRag', () => new THREE.BoxGeometry(0.02, 0.3, 0.14)), cloth, 0.05, 1.5, 0);
    const sh = part(g, G('caLShield', () => new THREE.CylinderGeometry(0.34, 0.34, 0.06, 10)), steel, -0.45, 1.3, 0.22); sh.rotation.x = Math.PI / 2; sh.rotation.z = 0.2;
    part(g, G('caLShieldM', () => new THREE.SphereGeometry(0.12, 8, 6)), std(0xf4f2ec, { roughness: 0.3 }), -0.47, 1.3, 0.27).scale.set(0.8, 1, 0.4);
    return g;
  }
  function canyonShaman() {
    const g = new THREE.Group(), robe = std(0x2a2450, { roughness: 1 }), fur = std(0x6a6070, { roughness: 1, flatShading: true });
    part(g, G('caSRobe', () => new THREE.ConeGeometry(0.55, 1.7, 10)), robe, 0, 0.85, 0);
    part(g, G('caSFur', () => new THREE.TorusGeometry(0.3, 0.13, 6, 12)), fur, 0, 1.62, 0).rotation.x = Math.PI / 2;
    canyonMasked(g, 1.95, 1.05);
    part(g, G('caSPaint', () => new THREE.BoxGeometry(0.03, 0.26, 0.02)), BM(CA_CYAN), 0.05, 1.95, 0.3).rotation.z = 0.35;
    for (let k = 0; k < 3; k++) { const f = part(g, G('caSFeat', () => new THREE.ConeGeometry(0.04, 0.4, 4)), std(0xe8eeff), -0.14 + k * 0.14, 2.3, -0.1); f.rotation.x = -0.4; f.rotation.z = (k - 1) * 0.4; }
    part(g, G('caSArm', () => new THREE.CylinderGeometry(0.08, 0.07, 0.6, 6)), robe, 0.36, 1.3, 0.12).rotation.z = 0.5;
    part(g, G('caSStaff', () => new THREE.CylinderGeometry(0.035, 0.045, 2.5, 6)), std(0x3a2a1e), 0.5, 1.25, 0.18);
    part(g, G('caSCrook', () => new THREE.TorusGeometry(0.14, 0.03, 5, 10, Math.PI * 1.3)), std(0xb87333, { metalness: 0.7, roughness: 0.35 }), 0.5, 2.55, 0.18);
    part(g, G('caSOrb', () => new THREE.IcosahedronGeometry(0.13, 0)), BM(0xdff4ff), 0.5, 2.5, 0.18);
    for (const s of [-1, 1]) { const b = part(g, G('caSBolt', () => new THREE.OctahedronGeometry(0.06)), BM(CA_CYAN), 0.5 + s * 0.2, 2.5, 0.18); b.scale.set(0.5, 2.2, 0.5); b.rotation.z = s * 0.6; }
    return g;
  }
  function canyonKesh() {
    const g = new THREE.Group();
    const steel = std(0x4a5064, { metalness: 0.7, roughness: 0.35 }), steel2 = std(0x6e7890, { metalness: 0.75, roughness: 0.3 }), cloth = std(0x4a141c, { roughness: 1, side: THREE.DoubleSide });
    const copper = std(0xb87333, { metalness: 0.8, roughness: 0.3 }), mask = std(0xf6f4ee, { roughness: 0.18, metalness: 0.05 }), glowM = std(0xbff0ff, { emissive: 0x3ab8ff, emissiveIntensity: 1.6, flatShading: true });
    for (const s of [-1, 1]) {
      part(g, gaitGeometry('leg','ksLeg', () => new THREE.CylinderGeometry(0.34, 0.4, 1.7, 8)), steel, s * 0.5, 0.85, 0);
      part(g, gaitGeometry('knee','ksKnee', () => new THREE.SphereGeometry(0.3, 8, 6)), steel2, s * 0.5, 1.0, 0.22).scale.set(1, 0.8, 0.8);
      part(g, gaitGeometry('foot','ksBoot', () => new THREE.BoxGeometry(0.55, 0.32, 0.85)), steel2, s * 0.5, 0.16, 0.12);
    }
    part(g, G('ksSkirt', () => new THREE.CylinderGeometry(0.95, 1.35, 1.15, 10, 1, true)), cloth, 0, 1.95, 0);
    for (let k = 0; k < 6; k++) { const a = (k / 5 - 0.5) * 2.2; const p = part(g, G('ksTasset', () => new THREE.BoxGeometry(0.42, 0.75, 0.06)), steel2, Math.sin(a) * 1.08, 1.95, Math.cos(a) * 1.08); p.rotation.y = a; p.rotation.x = 0.18; }
    const t = part(g, G('ksTorso', () => new THREE.DodecahedronGeometry(1.0)), steel, 0, 3.05, 0); t.scale.set(1.15, 1.05, 0.78);
    for (const s of [-1, 1]) { const r = part(g, G('ksRune', () => new THREE.BoxGeometry(0.06, 0.9, 0.05)), glowM, s * 0.42, 3.0, 0.74); r.rotation.z = s * 0.45; }
    const core = part(g, G('ksCore', () => new THREE.OctahedronGeometry(0.3)), BM(0xdff6ff), 0, 3.15, 0.8); core.scale.set(1, 1.4, 0.6);
    for (const s of [-1, 1]) {
      const pa = part(g, G('ksPaul', () => new THREE.DodecahedronGeometry(0.6)), steel2, s * 1.3, 3.78, 0); pa.scale.set(1.1, 0.7, 1);
      for (let k = 0; k < 3; k++) { const c = part(g, G('ksPSpike', () => new THREE.ConeGeometry(0.09, 0.75, 5)), copper, s * (1.15 + k * 0.22), 4.25, -0.2 + k * 0.16); c.rotation.z = -s * (0.35 + k * 0.15); }
      part(g, G('ksArm', () => new THREE.CylinderGeometry(0.26, 0.22, 1.25, 8)), steel, s * 1.55, 3.0, 0.15).rotation.z = s * 0.2;
    }
    part(g, G('ksHood', () => new THREE.SphereGeometry(0.66, 14, 12)), std(0x16121a, { roughness: 1 }), 0, 4.55, -0.05).scale.set(1, 1.12, 1);
    part(g, G('ksMask', () => new THREE.SphereGeometry(0.5, 20, 16)), mask, 0, 4.48, 0.4).scale.set(1.0, 1.3, 0.6);
    for (const s of [-1, 1]) { const h = part(g, G('ksHorn', () => new THREE.ConeGeometry(0.09, 1.2, 5)), copper, s * 0.42, 5.15, -0.25); h.rotation.z = -s * 0.5; h.rotation.x = -0.5; }
    for (let k = 0; k < 5; k++) { const a = (k / 4 - 0.5) * 1.6; const c = part(g, G('ksCrown', () => new THREE.OctahedronGeometry(0.1)), glowM, Math.sin(a) * 0.5, 5.15 + Math.cos(a) * 0.12, -0.05 + Math.cos(a) * 0.2); c.scale.set(0.6, 2.6, 0.6); c.rotation.z = -a * 0.35; }
    const gem = part(g, G('ksGem', () => new THREE.OctahedronGeometry(0.1)), BM(0xdff6ff), 0, 5.02, 0.48); gem.scale.set(1, 1.5, 0.6);
    g.userData.eyes = [core, gem];
    const capeT = canvasTex(128, 256, (c, w, h) => {
      c.fillStyle = '#4a141c'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(0,0,0,${rand(0.1, 0.25)})`; c.fillRect(rand(0, w), 0, rand(4, 14), h); }
      c.fillStyle = '#f2f0ea'; c.beginPath(); c.ellipse(w / 2, 80, 26, 34, 0, 0, TAU); c.fill();
      c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 10) c.lineTo(x, h - rand(10, 60)); c.lineTo(w, h); c.fill();
      for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(rand(14, w - 14), rand(130, 200), rand(4, 9), rand(6, 12), 0, 0, TAU); c.fill(); }
    });
    const cape = part(g, G('ksCape', () => new THREE.PlaneGeometry(2.3, 3.4)), new THREE.MeshStandardMaterial({ map: capeT, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 }), 0, 2.4, -0.75); cape.rotation.x = 0.12;
    g.userData.hands = [-1, 1].map(s => {
      const h = part(g, G('ksHand', () => new THREE.DodecahedronGeometry(0.42)), steel2, s * 1.75, 2.2, 0.5);
      if (s > 0) {
        const sp = part(h, G('ksShaft', () => new THREE.CylinderGeometry(0.07, 0.07, 5.2, 6)), std(0x2a2430, { metalness: 0.5 }), 0, 1.0, 0); sp.rotation.x = 0.15;
        part(h, G('ksTip', () => new THREE.OctahedronGeometry(0.28)), glowM, 0, 3.85, 0.55).scale.set(0.7, 2.6, 0.7);
        for (const q of [-1, 1]) { const pr = part(h, G('ksProng', () => new THREE.ConeGeometry(0.06, 0.6, 4)), copper, q * 0.22, 3.3, 0.45); pr.rotation.z = -q * 0.6; }
        part(h, G('ksBand', () => new THREE.TorusGeometry(0.13, 0.04, 5, 10)), copper, 0, 3.0, 0.42).rotation.x = Math.PI / 2 + 0.15;
      } else part(h, G('ksOrb', () => new THREE.IcosahedronGeometry(0.26, 0)), BM(0xbfeaff), 0, 0.1, 0.35);
      return h;
    });
    g.scale.setScalar(1.1);
    bossBase(g, CA_CYAN);
    return g;
  }

  /* ---------- tema ---------- */
  function canyonTheme(M) {
    caClearFx();
    const inRoom = (i, j) => !!roomAt(i + 0.5, j + 0.5);
    const isBridge = (i, j) => isFloor(i, j) && !inRoom(i, j);
    /* chão: lajes de rocha escura com veios carregados */
    const veins = []; for (let i = 0; i < 4; i++) { let x = rand(0, 512), y = rand(0, 512); const p = [[x, y]]; for (let k = 0; k < 7; k++) { x += rand(-40, 40); y += rand(-40, 40); p.push([x, y]); } veins.push(p); }
    const ftex = canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#2a2826'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 120; i++) {
        g.fillStyle = `hsl(${rand(20, 45)},${rand(4, 10)}%,${rand(20, 33)}%)`; const x = rand(-20, w), y = rand(-20, h), r = rand(22, 60);
        g.beginPath(); g.moveTo(x + r, y); for (let a = 1; a < 7; a++) g.lineTo(x + Math.cos(a / 7 * TAU) * r * rand(0.55, 1), y + Math.sin(a / 7 * TAU) * r * rand(0.55, 1)); g.fill();
      }
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(200,210,235,${rand(0.03, 0.08)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(20, 60), rand(6, 18), rand(0, 3), 0, TAU); g.fill(); }
      g.strokeStyle = 'rgba(8,8,12,.85)'; g.lineCap = 'round';
      for (let i = 0; i < 26; i++) { let x = rand(0, w), y = rand(0, h); g.lineWidth = rand(1.5, 3.5); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rand(-34, 34); y += rand(-34, 34); g.lineTo(x, y); } g.stroke(); }
      g.strokeStyle = 'rgba(70,110,150,.3)'; g.lineWidth = 1.5; for (const v of veins) { g.beginPath(); g.moveTo(...v[0]); for (const p of v.slice(1)) g.lineTo(...p); g.stroke(); }
      for (let i = 0; i < 1400; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,.25)' : 'rgba(190,200,220,.12)'; g.fillRect(rand(0, w), rand(0, h), 2, 2); }
    });
    const etex = canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; g.shadowColor = '#7ad8ff'; g.shadowBlur = 8;
      g.strokeStyle = '#6ac8ff'; g.lineWidth = 1.3; for (const v of veins.slice(0, 2)) { g.beginPath(); g.moveTo(...v[0]); for (const p of v.slice(1)) g.lineTo(...p); g.stroke(); }
      for (let i = 0; i < 18; i++) { g.fillStyle = '#bfeaff'; g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(0.8, 1.8), 0, TAU); g.fill(); }
    });
    const floorM = new THREE.MeshStandardMaterial({ map: ftex, emissiveMap: etex, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.88, vertexColors: true });
    const edge = (x, z) => { let n = 0; for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) if (!isFloor(x + di - 1, z + dj - 1) || !isFloor(x + di, z + dj)) n++; return n / 25; };
    const boss = M.rooms.find(r => r.t === 'boss');
    buildFloor(floorM, 13, (x, z) => {
      let rm = false, br = false; for (const [i, j] of [[x - 1, z - 1], [x, z - 1], [x - 1, z], [x, z]]) { if (!isFloor(i, j)) continue; if (inRoom(i, j)) rm = true; else br = true; }
      if (br && !rm) return [0.05, 0.05, 0.07];
      const e = edge(x, z), b = 1;
      return [(1.08 - 0.3 * e) * b, (1.08 - 0.3 * e) * b, (1.14 - 0.26 * e) * b];
    });
    /* paredes: bordas de basalto; nas pontes elas somem (só corda e abismo) */
    const wallT = canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#1c1e25'; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += rand(10, 22)) { const cw = rand(8, 20); g.fillStyle = `hsl(${rand(220, 235)},${rand(6, 12)}%,${rand(14, 26)}%)`; g.fillRect(x, 0, cw - 2, h); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x, 0, 2, h); for (let y = rand(0, 30); y < h; y += rand(20, 50)) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x, y, cw - 2, 2); } }
      for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(0,0,0,${rand(0.1, 0.3)})`; g.fillRect(rand(0, w), rand(0, h), 2, 2); }
    });
    const wallE = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4ab0ff'; g.shadowColor = '#7ad8ff'; g.shadowBlur = 6; g.lineWidth = 1.4; for (let i = 0; i < 2; i++) { let x = rand(10, 118); g.beginPath(); g.moveTo(x, 0); for (let y = 16; y <= h; y += 16) { x += rand(-8, 8); g.lineTo(x, y); } g.stroke(); } });
    const n0 = roomGroup.children.length;
    const wcells = buildWalls(wallT, 0x2a2c36, 2.4, 0.7, { emissiveMap: wallE, emissive: 0xffffff, emissiveIntensity: 0.18 });
    const wms = roomGroup.children.slice(n0);
    const hideW = ([i, j]) => { let room = false, br = false; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!isFloor(i + di, j + dj)) continue; if (inRoom(i + di, j + dj)) room = true; else br = true; } return br && !room; };
    { const dm = new THREE.Object3D(); let mi = 0;
      for (const low of [false, true]) { const list = wcells.filter(c => c[2] === low); if (!list.length) continue; const m = wms[mi++]; if (!m || !m.isInstancedMesh) continue;
        list.forEach((c, k) => { if (!hideW(c)) return; dm.position.set(c[0] + 0.5, -60, c[1] + 0.5); dm.scale.setScalar(0.001); dm.updateMatrix(); m.setMatrixAt(k, dm.matrix); });
        m.instanceMatrix.needsUpdate = true; } }
    const keptW = wcells.filter(c => !hideW(c));
    autoTorches({ color: 0x8ac8ff, y: 2.0, step: 11, flame: false, base: 13, stand: false });

    /* abismo: nuvens de tempestade lá embaixo */
    const [bx0, bz0, bx1, bz1] = M.bounds;
    const cloudTex = canvasTex(512, 512, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) { const x = rand(0, w), y = rand(0, h), r = rand(30, 95), gr = g.createRadialGradient(x, y, 0, x, y, r); const v = rand(0.25, 0.6); gr.addColorStop(0, `rgba(255,255,255,${v})`); gr.addColorStop(0.6, `rgba(200,210,230,${v * 0.4})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { g.save(); g.translate(ox, oy); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); } }
      for (let i = 0; i < 30; i++) { const x = rand(0, w), y = rand(0, h), r = rand(20, 60), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,10,.5)'); gr.addColorStop(1, 'rgba(0,0,10,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    });
    const cW = bx1 - bx0 + 240, cH = bz1 - bz0 + 240, ccx = (bx0 + bx1) / 2, ccz = (bz0 + bz1) / 2;
    const cloudA = new THREE.MeshBasicMaterial({ map: cloudTex, color: 0x4a5476, transparent: true, opacity: 0.9, depthWrite: false, fog: false });
    const cloudB = new THREE.MeshBasicMaterial({ map: cloudTex.clone(), color: 0x2a3048, transparent: true, opacity: 0.95, depthWrite: false, fog: false });
    cloudA.map.repeat.set(cW / 55, cH / 55); cloudB.map.needsUpdate = true; cloudB.map.repeat.set(cW / 85, cH / 85);
    const baseA = cloudA.color.clone(), baseB = cloudB.color.clone();
    for (const [mt, y] of [[cloudA, -11], [cloudB, -19]]) { const cl = new THREE.Mesh(new THREE.PlaneGeometry(cW, cH), mt); cl.rotation.x = -Math.PI / 2; cl.position.set(ccx, y, ccz); roomGroup.add(cl); }
    const deep = new THREE.Mesh(new THREE.PlaneGeometry(cW, cH), new THREE.MeshBasicMaterial({ color: 0x07080e, fog: false })); deep.rotation.x = -Math.PI / 2; deep.position.set(ccx, -40, ccz); roomGroup.add(deep);

    const box = G('caBox', () => new THREE.BoxGeometry(1, 1, 1)), cyl = G('caCyl', () => new THREE.CylinderGeometry(1, 1, 1, 8)), hex = G('caHex', () => new THREE.CylinderGeometry(1, 1, 1, 6));
    const dodec = G('rimRock', () => new THREE.DodecahedronGeometry(1)), octa = G('cryO', () => new THREE.OctahedronGeometry(1)), cone = G('caCone', () => new THREE.ConeGeometry(1, 1, 6));
    const rockM = std(0x2e2c30, { roughness: 0.95, flatShading: true }), rockM2 = std(0x3a3c46, { roughness: 0.95, flatShading: true }), cliffM = std(0x1a1b22, { roughness: 1, flatShading: true });
    const basaltM = std(0x2c2f3a, { roughness: 0.85, flatShading: true }), basaltTop = std(0x4a4e5c, { roughness: 0.9, flatShading: true });
    const woodM = std(0x5a4030, { roughness: 0.95 }), woodM2 = std(0x6e5038, { roughness: 0.95 }), ropeM = std(0x8a7656, { roughness: 1 });
    const copperM = std(0xb87333, { metalness: 0.75, roughness: 0.35 }), patinaM = std(0x4a9a84, { metalness: 0.3, roughness: 0.6 }), stoneM = std(0x4a4c56, { roughness: 0.9 });
    const cryM = std(0xc8f0ff, { emissive: 0x3ab0ff, emissiveIntensity: 0.9, roughness: 0.1, metalness: 0.1, flatShading: true });
    const cryM2 = std(0xd8c8ff, { emissive: 0x7a5aff, emissiveIntensity: 0.8, roughness: 0.1, flatShading: true });
    const boneM = std(0xd8ccb0, { roughness: 0.8 }), twigM = std(0x4a3a2a, { roughness: 1 });
    let caSigil = null;
    const rocks = [], rocks2 = [], cliffs = [], cols = [], colTops = [], crysA = [], crysB = [], planks = [], planks2 = [], beams = [], posts = [], ropes = [], spearsL = [], bones = [], nests = [], plinths = [], crates = [];

    /* penhasco sob cada sala e rocha escarpada nas bordas */
    for (const r of M.rooms) cliffs.push([r.x + r.w / 2, -7.05, r.z + r.h / 2, 0, r.w + 0.4, 14, r.h + 0.4]);
    keptW.forEach(([i, j], k) => {
      if (k % 2 === 0) rocks.push([i + 0.5 + sr(-0.2, 0.2), sr(-2.5, -1), j + 0.5 + sr(-0.2, 0.2), sr(0, 3), sr(0.9, 1.4), sr(1.6, 3), sr(0.9, 1.4)]);
      if (k % 3 === 0) rocks2.push([i + 0.5, sr(-6, -4), j + 0.5, sr(0, 3), sr(1.1, 1.7), sr(2, 4), sr(1.1, 1.7)]);
      if (k % 4 === 1) rocks.push([i + 0.5, (wallCellsLow(i, j) ? 0.7 : 2.4) + sr(-0.1, 0.15), j + 0.5, sr(0, 3), sr(0.45, 0.75), sr(0.3, 0.6), sr(0.45, 0.75)]);
    });
    function wallCellsLow(i, j) { return isFloor(i, j - 1); }
    /* agulhas de basalto no abismo */
    const g = M.g, wset = new Set(wcells.map(c => c[0] + ',' + c[1])), spireTops = [];
    for (let b = 0; b < g.h; b++) for (let a = 0; a < g.w; a++) {
      const i = a + g.x0, j = b + g.z0;
      if (isFloor(i, j) || wset.has(i + ',' + j) || srand() > 0.04) continue;
      let near = 99; for (let dj = -6; dj <= 6; dj++) for (let di = -6; di <= 6; di++) if (isFloor(i + di, j + dj)) near = Math.min(near, Math.max(Math.abs(di), Math.abs(dj)));
      if (near < 3 || near > 7) continue;
      let front = false; for (let k = 1; k <= 9; k++) if (isFloor(i, j - k) || isFloor(i - 1, j - k) || isFloor(i + 1, j - k)) { front = true; break; }
      const x = i + sr(0.1, 0.9), z = j + sr(0.1, 0.9);
      const top = front ? sr(-11, -7) : (srand() < 0.3 ? sr(0, 4) : sr(-8, -2)), s = sr(0.9, 1.8);
      cols.push([x, (top - 24) / 2, z, sr(0, 3), s, top + 24, s]); colTops.push([x, top, z, sr(0, 3), s * 1.02, 0.25, s * 1.02]);
      if (!front) spireTops.push([x, top, z]);
    }
    /* pontes de tábuas e corda */
    const bridges = [];
    for (const c of M.cors) {
      const vert = c.h > c.w, len = vert ? c.h : c.w;
      for (let d = 0.25; d < len - 0.1; d += 0.42) {
        if (srand() < 0.05) continue;
        const L = (vert ? c.w : c.h) - 0.3 + sr(-0.25, 0.05), off = sr(-0.1, 0.1), jr = sr(-0.07, 0.07);
        (srand() < 0.5 ? planks : planks2).push(vert ? [c.x + c.w / 2 + off, 0.05, c.z + d, jr, L, 0.08, 0.34] : [c.x + d, 0.05, c.z + c.h / 2 + off, Math.PI / 2 + jr, L, 0.08, 0.34]);
      }
      for (const s of [0, 1]) {
        if (vert) { const x = s ? c.x + c.w - 0.18 : c.x + 0.18; beams.push([x, -0.05, c.z + c.h / 2, 0, 0.2, 0.22, c.h]); }
        else { const z = s ? c.z + c.h - 0.18 : c.z + 0.18; beams.push([c.x + c.w / 2, -0.05, z, 0, c.w, 0.22, 0.2]); }
        const np = Math.max(2, Math.round(len / 2.2)), step = len / np;
        for (let k = 0; k <= np; k++) {
          const d = k * step, px = vert ? (s ? c.x + c.w - 0.15 : c.x + 0.15) : c.x + d, pz = vert ? c.z + d : (s ? c.z + c.h - 0.15 : c.z + 0.15);
          if (!roomAt(px, pz) && isBridge(Math.floor(px), Math.floor(pz))) posts.push([px, 0.55, pz, 0, 0.08, 1.3, 0.08]);
          if (k < np) for (const [y, sag] of [[1.12, 0.12], [0.62, 0.08]]) {
            const h = step / 2;
            for (const half of [0, 1]) {
              const y0 = half ? y - sag : y, y1 = half ? y : y - sag, mid = d + h * (half + 0.5), ang = Math.atan2(y1 - y0, h);
              if (vert) ropes.push([px, (y0 + y1) / 2, c.z + mid, 0, 0.025, Math.hypot(h, y1 - y0), 0.025, Math.PI / 2 + ang, 0]);
              else ropes.push([c.x + mid, (y0 + y1) / 2, pz, 0, 0.025, Math.hypot(h, y1 - y0), 0.025, 0, -Math.PI / 2 - ang]);
            }
          }
        }
      }
      /* faixa de vento: aparece antes da rajada */
      const wt = canyonWindTex();
      const wm = new THREE.MeshBasicMaterial({ map: wt, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: 0xdfeeff });
      const mesh = new THREE.Mesh(flatPlane(), wm); mesh.position.set(c.x + c.w / 2, 0.14, c.z + c.h / 2);
      if (vert) mesh.scale.set(c.w, 1, c.h); else { mesh.rotation.y = Math.PI / 2; mesh.scale.set(c.h, 1, c.w); }
      wt.repeat.set(vert ? 1 : 1, vert ? c.h / 4 : c.w / 4);
      mesh.visible = false; roomGroup.add(mesh);
      const hz = hazArea('wind', { rect: [c.x, c.z, c.x + c.w, c.z + c.h] }, mesh, { push: [0, 0] });
      bridges.push({ c, vert, len, hz, mesh, wm, wt, st: 'idle', t: sr(2, 6), dir: 1 });
    }
    function canyonWindTex() {
      return canvasTex(256, 128, (g2, w, h) => {
        g2.clearRect(0, 0, w, h); g2.lineCap = 'round';
        for (let i = 0; i < 26; i++) { const y = rand(4, h - 4), x = rand(-60, w), L = rand(40, 140); const gr = g2.createLinearGradient(x, 0, x + L, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, `rgba(255,255,255,${rand(0.35, 0.8)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.strokeStyle = gr; g2.lineWidth = rand(1.5, 4); g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x + L, y + rand(-3, 3)); g2.stroke(); }
      }, 1, 1);
    }

    /* para-raios de cobre */
    const rods = [], rodRings = [], rodSpikes = [], rodBars = [], rodPoles = [], rodOrbs = [], rodHalos = [];
    const rod = (x, z, s = 1) => {
      const top = 4.7 * s;
      plinths.push([x, 0.25, z, sr(0, 1), 0.95, 0.5, 0.95]); plinths.push([x, 0.6, z, sr(0, 1), 0.6, 0.25, 0.6]);
      rodPoles.push([x, 0.7 + (top - 0.7) / 2, z, 0, 0.09, top - 0.7, 0.09]);
      for (const y of [1.4, 2.4, 3.4]) rodRings.push([x, y * s, z, 0, 0.2, 0.2, 0.2, Math.PI / 2, 0]);
      rodBars.push([x, top - 0.55, z, sr(0, 3), 1.0, 0.06, 0.06]);
      rodSpikes.push([x, top + 0.3, z, 0, 0.08, 0.7, 0.08]);
      const ry = sr(0, 3); for (const q of [-1, 1]) rodSpikes.push([x + Math.cos(ry) * q * 0.48, top - 0.35, z - Math.sin(ry) * q * 0.48, 0, 0.05, 0.45, 0.05]);
      rodOrbs.push([x, top - 0.1, z, 0, 0.2]);
      rodHalos.push([x, 0.05, z, 0, 2.7, 1, 2.7]);
      rods.push({ x, z, top, glow: 0, hot: 0, busy: false, i: rods.length });
      addObs(x, z, 0.55);
    };
    /* cristais carregados */
    const crystal = (x, z, s = 1, obs = true, purple = false) => {
      const n = 3 + Math.floor(sr(0, 3));
      for (let k = 0; k < n; k++) { const a = sr(0, TAU), d = k ? sr(0.25, 0.6) * s : 0, h = (k ? sr(0.8, 1.4) : sr(1.6, 2.3)) * s, rr = sr(0.18, 0.3) * s; ((k % 2 === 0) !== purple ? crysA : crysB).push([x + Math.sin(a) * d, h * 0.42, z + Math.cos(a) * d, sr(0, 3), rr, h * 0.55, rr, Math.cos(a) * 0.32, -Math.sin(a) * 0.32]); }
      rocks2.push([x, 0.05, z, sr(0, 3), 0.7 * s, 0.25 * s, 0.7 * s]);
      if (obs) addObs(x, z, 0.75 * s);
    };
    for (const s of M.spots) crystal(s.x, s.z, 0.45, false, srand() < 0.3);
    /* colunas de basalto */
    const pillar = (x, z, h, s = 1, obs = true) => {
      const n = 2 + Math.floor(sr(0, 3));
      for (let k = 0; k < n; k++) { const a = k / n * TAU + sr(0, 1), d = k ? 0.55 * s : 0, hh = h * (k ? sr(0.45, 0.85) : 1), rr = sr(0.38, 0.5) * s; cols.push([x + Math.sin(a) * d, hh / 2, z + Math.cos(a) * d, sr(0, 1), rr, hh, rr]); colTops.push([x + Math.sin(a) * d, hh, z + Math.cos(a) * d, sr(0, 1), rr * 1.01, 0.08, rr * 1.01]); }
      rocks.push([x + sr(-0.8, 0.8), 0.1, z + sr(-0.8, 0.8), sr(0, 3), 0.35, 0.25, 0.35]);
      if (obs) addObs(x, z, 0.95 * s);
    };
    /* estandartes rasgados dos Sem-Rosto */
    const flagTex = canvasTex(128, 256, (g2, w, h) => {
      g2.fillStyle = '#1a1418'; g2.fillRect(0, 0, w, h);
      g2.fillStyle = '#7a1a24'; g2.fillRect(0, 0, w, 12); g2.fillRect(0, 0, 8, h); g2.fillRect(w - 8, 0, 8, h);
      for (let i = 0; i < 6; i++) { g2.fillStyle = `rgba(255,255,255,${rand(0.02, 0.05)})`; g2.fillRect(rand(0, w), 0, rand(4, 12), h); }
      const cx = w / 2, cy = 96; g2.fillStyle = '#f2f0ea'; g2.beginPath(); g2.ellipse(cx, cy, 30, 40, 0, 0, TAU); g2.fill();
      g2.fillStyle = 'rgba(0,0,0,.12)'; g2.beginPath(); g2.ellipse(cx + 8, cy + 6, 22, 32, 0, 0, TAU); g2.fill();
      g2.strokeStyle = '#7a1a24'; g2.lineWidth = 3; g2.beginPath(); g2.ellipse(cx, cy, 38, 48, 0, 0, TAU); g2.stroke();
      g2.globalCompositeOperation = 'destination-out';
      g2.beginPath(); g2.moveTo(0, h); for (let x = 0; x <= w; x += 10) g2.lineTo(x, h - rand(20, 85)); g2.lineTo(w, h); g2.fill();
      for (let i = 0; i < 5; i++) { g2.beginPath(); g2.ellipse(rand(14, w - 14), rand(150, 200), rand(4, 10), rand(6, 14), rand(0, 3), 0, TAU); g2.fill(); }
      g2.beginPath(); g2.moveTo(w, 130); g2.lineTo(w - 34, 160); g2.lineTo(w, 180); g2.fill();
      g2.beginPath(); g2.moveTo(0, 40); g2.lineTo(22, 60); g2.lineTo(0, 74); g2.fill();
    });
    const flagM = new THREE.MeshStandardMaterial({ map: flagTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
    const flags = [], fpoles = [];
    const banner = (x, z, tilt = 0, ry = 0) => { fpoles.push([x, 2.0, z, 0, 0.07, 4.0, 0.07, 0, tilt]); fpoles.push([x - Math.sin(tilt) * 1.85, 3.85, z, ry, 1.25, 0.06, 0.06]); flags.push({ x: x - Math.sin(tilt) * 1.85, z, ry, ph: sr(0, 6) }); rocks.push([x, 0.05, z, sr(0, 3), 0.4, 0.22, 0.4]); addObs(x, z, 0.3); };
    /* lanças quebradas, ossos, ninhos, caixas */
    const spears = (r, n) => { for (let k = 0; k < n; k++) { const x = r.x + sr(2, r.w - 2), z = r.z + sr(2, r.h - 2); if (nearDoor(r, x, z, 3.5) || blocked(x, z, 0.4)) continue; const L = sr(1.2, 2.2); spearsL.push([x, L * 0.4, z, sr(0, 3), 0.035, L, 0.035, sr(-0.5, 0.5), sr(-0.5, 0.5)]); } };
    const boneField = (r, n) => { for (let k = 0; k < n; k++) { const x = r.x + sr(1.5, r.w - 1.5), z = r.z + sr(1.5, r.h - 1.5); if (nearDoor(r, x, z, 3.5) || blocked(x, z, 0.3)) continue; bones.push([x, 0.05, z, sr(0, 3), 0.06, sr(0.35, 0.8), 0.06, Math.PI / 2, 0]); } };
    const nest = (x, z, y = 0.1, s = 1) => { for (let k = 0; k < 3; k++) nests.push([x, y + k * 0.1, z, 0, (0.8 - k * 0.1) * s, (0.8 - k * 0.1) * s, 0.5 * s, Math.PI / 2, sr(0, 3)]); for (let k = 0; k < 3; k++) bones.push([x + sr(-0.4, 0.4), y + 0.2, z + sr(-0.4, 0.4), sr(0, 3), 0.05, 0.4, 0.05, Math.PI / 2, 0]); };
    const crate = (x, z, s = 1) => { crates.push([x, 0.35 * s, z, sr(0, 3), 0.7 * s, 0.7 * s, 0.7 * s]); addObs(x, z, 0.5 * s); };
    const tents = [];
    const tent = (x, z, ry, s = 1) => { tents.push([x, 1.0 * s, z, ry + Math.PI / 4, 1.6 * s, 2.0 * s, 1.6 * s]); fpoles.push([x, 1.25 * s, z, 0, 0.05, 2.5 * s, 0.05]); addObs(x, z, 1.2 * s); };

    for (const r of M.rooms) {
      const X = f => r.x + r.w * f, Z = f => r.z + r.h * f;
      if (r.id === 'c0') {
        pillar(X(0.08), Z(0.3), 3.6, 1); pillar(X(0.92), Z(0.25), 4.2, 1.1); pillar(X(0.9), Z(0.8), 2.6, 0.8);
        rod(X(0.24), Z(0.62)); banner(X(0.7), Z(0.2), 0.15); banner(X(0.32), Z(0.18), -0.25);
        crystal(X(0.82), Z(0.55), 0.8); crate(X(0.1), Z(0.82)); crate(X(0.15), Z(0.7), 0.8);
        spears(r, 5); boneField(r, 6);
      }
      if (r.id === 'c1') {
        rod(X(0.2), Z(0.3)); rod(X(0.8), Z(0.3)); rod(X(0.5), Z(0.8));
        pillar(X(0.06), Z(0.6), 4.6, 1.1); pillar(X(0.94), Z(0.65), 3.8, 1); pillar(X(0.08), Z(0.12), 3, 0.9); pillar(X(0.92), Z(0.12), 4, 1);
        crystal(X(0.3), Z(0.9), 0.9, true, true); crystal(X(0.72), Z(0.92), 0.8);
        banner(X(0.36), Z(0.08), 0.2); banner(X(0.64), Z(0.08), -0.3);
        spears(r, 12); boneField(r, 10);
      }
      if (r.id === 'c2') {
        fountain(X(0.5), Z(0.5), CA_CYAN); lightShaft(X(0.5), Z(0.5), 3.0, 0xdfeaff, 0.05);
        /* laje que protege o abrigo dos raios */
        cols.push([X(0.17), 1.6, Z(0.2), 0.3, 0.55, 3.2, 0.55]); cols.push([X(0.33), 1.6, Z(0.18), 0.1, 0.55, 3.2, 0.55]);
        const slab = new THREE.Mesh(dodec, rockM2); slab.position.set(X(0.25), 3.4, Z(0.19)); slab.scale.set(3.4, 0.55, 1.5); slab.rotation.set(0.04, 0.05, -0.05); rAdd(slab);
        addObs(X(0.17), Z(0.2), 0.6); addObs(X(0.33), Z(0.18), 0.6);
        cols.push([X(0.67), 1.6, Z(0.18), 0.2, 0.55, 3.2, 0.55]); cols.push([X(0.83), 1.4, Z(0.22), 0.6, 0.5, 2.8, 0.5]); addObs(X(0.67), Z(0.18), 0.6); addObs(X(0.83), Z(0.22), 0.6);
        rocks2.push([X(0.75), 3.0, Z(0.2), 0.4, 2.6, 0.5, 1.4]);
        crystal(X(0.1), Z(0.75), 0.9); crystal(X(0.9), Z(0.75), 0.9, true, true);
        for (const [fx, fz] of [[0.25, 0.85], [0.75, 0.86]]) { for (let k = 0; k < 4; k++) rocks2.push([X(fx), 0.2 + k * 0.32, Z(fz), sr(0, 3), 0.42 - k * 0.07, 0.2, 0.42 - k * 0.07]); addObs(X(fx), Z(fz), 0.5); }
        crate(X(0.88), Z(0.42), 0.8); crate(X(0.12), Z(0.44), 0.75);
      }
      if (r.id === 'c3') {
        for (const [fx, fz, h] of [[0.15, 0.22, 4.2], [0.82, 0.2, 5], [0.12, 0.78, 3.6], [0.86, 0.8, 4.4]]) { pillar(X(fx), Z(fz), h, 1.1); nest(X(fx), Z(fz), h + 0.05, 1.2); }
        nest(X(0.35), Z(0.12)); nest(X(0.62), Z(0.9), 0.1, 1.2);
        rod(X(0.3), Z(0.55)); rod(X(0.72), Z(0.45));
        crystal(X(0.5), Z(0.1), 0.9, true, true); crystal(X(0.06), Z(0.5), 0.8);
        boneField(r, 34); spears(r, 4);
        banner(X(0.94), Z(0.5), 0.5);
      }
      if (r.id === 'c4') {
        tent(X(0.14), Z(0.2), 0.3); tent(X(0.86), Z(0.2), -0.2, 1.05); tent(X(0.85), Z(0.82), 0.5, 0.9);
        for (const fx of [0.3, 0.45, 0.6, 0.72]) banner(X(fx), Z(0.07), sr(-0.3, 0.3));
        banner(X(0.08), Z(0.6), 0.2); banner(X(0.94), Z(0.55), -0.2);
        rod(X(0.3), Z(0.5)); rod(X(0.7), Z(0.5));
        crate(X(0.1), Z(0.85)); crate(X(0.18), Z(0.9), 0.8); crate(X(0.62), Z(0.92), 0.9);
        for (let k = 0; k < 6; k++) spearsL.push([X(0.42) + k * 0.25, 1.0, Z(0.9), 0, 0.035, 2.2, 0.035, 0, -0.3]);
        fpoles.push([X(0.48), 1.6, Z(0.9) - 0.1, 0, 0.9, 0.06, 0.06]); addObs(X(0.48), Z(0.9), 0.8);
        spears(r, 6);
      }
      if (r.id === 'c5') {
        /* máscara vazia esculpida na rocha */
        const maskM = std(0xe8e6e0, { roughness: 0.55 });
        const mk = new THREE.Mesh(G('caBigMask', () => new THREE.SphereGeometry(1, 28, 20)), maskM); mk.position.set(X(0.5), 4.2, r.z - 0.2); mk.scale.set(4.2, 5.4, 1.6); rAdd(mk);
        const crack = new THREE.Mesh(box, BM(CA_CYAN)); crack.position.set(X(0.5) + 0.8, 4.6, r.z + 1.32); crack.scale.set(0.12, 2.4, 0.05); crack.rotation.z = 0.35; roomGroup.add(crack);
        for (const s of [-1, 1]) { pillar(X(0.5) + s * 7, r.z + 1.6, 6.5, 1.3); crystal(X(0.5) + s * 4.6, r.z + 1.6, 1.1, true, s > 0); }
        rod(X(0.14), Z(0.22)); rod(X(0.86), Z(0.22)); rod(X(0.14), Z(0.8)); rod(X(0.86), Z(0.8));
        for (const fx of [0.3, 0.7]) banner(X(fx), r.z + 1.3, fx < 0.5 ? 0.2 : -0.2);
        pillar(X(0.04), Z(0.5), 4.2, 1); pillar(X(0.96), Z(0.42), 4.8, 1.1);
        spears(r, 14); boneField(r, 12);
        MAP.spots.push({ x: X(0.5), y: 3, z: r.z + 2.4, color: 0x7ac8ff, base: 26, flame: false });
        /* selo dos Sem-Rosto pintado no chão */
        const sigT = canvasTex(512, 512, (g2, w, h) => {
          const c = w / 2; g2.clearRect(0, 0, w, h); g2.strokeStyle = '#fff'; g2.fillStyle = '#fff'; g2.lineCap = 'round';
          g2.lineWidth = 7; g2.beginPath(); g2.arc(c, c, 236, 0, TAU); g2.stroke(); g2.lineWidth = 3; g2.beginPath(); g2.arc(c, c, 206, 0, TAU); g2.stroke();
          for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g2.save(); g2.translate(c + Math.cos(a) * 221, c + Math.sin(a) * 221); g2.rotate(a); g2.beginPath(); g2.moveTo(-10, -8); g2.lineTo(4, -2); g2.lineTo(-4, 2); g2.lineTo(10, 8); g2.lineWidth = 3; g2.stroke(); g2.restore(); }
          for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + 0.2; let x = c + Math.cos(a) * 80, y = c + Math.sin(a) * 80; g2.lineWidth = 4; g2.beginPath(); g2.moveTo(x, y); for (let s2 = 0; s2 < 4; s2++) { x += Math.cos(a) * 30 + Math.cos(a + Math.PI / 2) * (s2 % 2 ? -14 : 14); y += Math.sin(a) * 30 + Math.sin(a + Math.PI / 2) * (s2 % 2 ? -14 : 14); g2.lineTo(x, y); } g2.stroke(); }
          g2.lineWidth = 6; g2.beginPath(); g2.ellipse(c, c, 52, 68, 0, 0, TAU); g2.stroke(); g2.globalAlpha = 0.35; g2.beginPath(); g2.ellipse(c, c, 46, 62, 0, 0, TAU); g2.fill();
        });
        const sig = new THREE.Mesh(flatPlane(), new THREE.MeshBasicMaterial({ map: sigT, color: 0x6ab8ff, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
        sig.scale.set(17, 1, 17); sig.position.set(X(0.5), 0.035, Z(0.56)); roomGroup.add(sig); caSigil = sig;
        for (let k = 0; k < 18; k++) { const x = X(sr(0.06, 0.94)), z = Z(sr(0.1, 0.94)); if (nearDoor(r, x, z, 3.5) || blocked(x, z, 0.5)) continue; const s2 = sr(0.3, 0.7); rocks.push([x, 0.08, z, sr(0, 3), s2, s2 * 0.55, s2]); }
      }
      wallScatter(r, r.t === 'start' ? 6 : 12, (x, z) => {
        if (srand() < 0.35) { pillar(x, z, sr(1.4, 3.2), sr(0.6, 0.9), false); return; }
        const s = sr(0.25, 0.6); rocks.push([x, 0.06, z, sr(0, 3), s, s * 0.6, s]);
        if (srand() < 0.3) rocks2.push([x + sr(-0.6, 0.6), 0.04, z + sr(-0.6, 0.6), sr(0, 3), s * 0.5, s * 0.35, s * 0.5]);
      });
    }
    inst(box, cliffM, cliffs, false); inst(dodec, rockM, rocks); inst(dodec, rockM2, rocks2);
    inst(hex, basaltM, cols); inst(hex, basaltTop, colTops, false);
    inst(octa, cryM, crysA); inst(octa, cryM2, crysB);
    inst(box, woodM, planks); inst(box, woodM2, planks2); inst(box, std(0x3a2a20), beams, false); inst(cyl, woodM, posts); inst(cyl, ropeM, ropes, false);
    inst(cyl, std(0x6a6a72, { metalness: 0.5, roughness: 0.5 }), spearsL, false); inst(cyl, boneM, bones, false);
    inst(G('caNest', () => new THREE.TorusGeometry(1, 0.28, 5, 12)), twigM, nests, false);
    inst(box, std(0x4a3626, { roughness: 0.9 }), crates);
    inst(G('caTent', () => new THREE.ConeGeometry(1, 1, 4, 1, true)), std(0x2a1a20, { roughness: 1, side: THREE.DoubleSide }), tents);
    inst(cyl, std(0x2a2226, { metalness: 0.3 }), fpoles);
    inst(box, stoneM, plinths); inst(cyl, copperM, rodPoles); inst(G('caRodRing', () => new THREE.TorusGeometry(1, 0.35, 6, 14)), patinaM, rodRings, false);
    inst(box, copperM, rodBars, false); inst(G('caSpike', () => new THREE.ConeGeometry(1, 1, 5)), copperM, rodSpikes, false);
    const orbIM = inst(G('caOrb', () => new THREE.IcosahedronGeometry(1, 1)), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), rodOrbs, false);
    const haloIM = inst(ringGeo(), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false }), rodHalos, false);
    const setRodC = (i, k) => { const c = caTmp.setRGB(0.35 + 0.65 * k, 0.55 + 0.45 * k, 0.75 + 0.1 * k); if (orbIM) orbIM.setColorAt(i, c); if (haloIM) haloIM.setColorAt(i, caTmp.setRGB(0.05 + 0.95 * k * k, 0.04 + 0.76 * k * k, 0.01 + 0.15 * k * k)); };
    rods.forEach((r, i) => setRodC(i, 0)); if (orbIM) orbIM.instanceColor.needsUpdate = true; if (haloIM) haloIM.instanceColor.needsUpdate = true;
    const flagIM = inst(G('caFlag', () => { const ge = new THREE.PlaneGeometry(1.2, 2.2); ge.translate(0.6, -1.1, 0); return ge; }), flagM, flags.map(f => [f.x, 3.85, f.z, f.ry]), true);

    /* marcas queimadas */
    const scTex = canvasTex(128, 128, (g2, w, h) => {
      const c = w / 2, gr = g2.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(0.55, 'rgba(10,12,20,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, w, h);
      g2.strokeStyle = 'rgba(120,200,255,.9)'; g2.lineWidth = 2; for (let k = 0; k < 7; k++) { const a = rand(0, TAU); let x = c, y = c; g2.beginPath(); g2.moveTo(x, y); for (let s = 0; s < 4; s++) { x += Math.cos(a + rand(-0.6, 0.6)) * 14; y += Math.sin(a + rand(-0.6, 0.6)) * 14; g2.lineTo(x, y); } g2.stroke(); }
    });
    const scorch = [];
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(discGeo(), new THREE.MeshBasicMaterial({ map: scTex, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; roomGroup.add(m); scorch.push({ m, t: 0 }); }

    /* ---------- tick: tempestade, raios, para-raios e rajadas ---------- */
    const flashEl = caUI();
    caSt = { t: 5, sky: 2, flash: 0, scorch, scorchI: 0, rods, bridges };
    const dmy = new THREE.Object3D();
    let rodDirty = false;
    const pickPlayer = () => { const al = players.filter(p => !p.dead); return al.length ? al[Math.floor(Math.random() * al.length)] : null; };
    return dt => {
      const st = caSt, clk = S.clock;
      /* nuvens e clarão */
      cloudA.map.offset.x += dt * 0.006; cloudA.map.offset.y += dt * 0.002; cloudB.map.offset.x -= dt * 0.003;
      st.flash = Math.max(0, st.flash - dt * 2.2);
      cloudA.color.copy(baseA).lerp(caTmp.set(0xc8d8ff), st.flash * 0.8); cloudB.color.copy(baseB).lerp(caTmp.set(0x8a9ad0), st.flash * 0.7);
      floorM.emissiveIntensity = 0.3 + 0.08 * Math.sin(clk * 2.1) + st.flash * 1.6;
      if (caSigil) caSigil.material.opacity = 0.3 + 0.08 * Math.sin(clk * 1.6) + st.flash * 0.6;
      cryM.emissiveIntensity = 0.8 + 0.25 * Math.sin(clk * 3.3) + st.flash; cryM2.emissiveIntensity = 0.7 + 0.2 * Math.sin(clk * 2.7 + 1) + st.flash;
      if (Math.random() < dt * 3) for (const s of M.spots) if (Math.abs(s.x - camTarget.x) < 18 && Math.abs(s.z - camTarget.z) < 14 && Math.random() < 0.3) { emit(s.x + rand(-0.4, 0.4), rand(0.6, 1.4), s.z + rand(-0.4, 0.4), 0xbfeaff, 2, { speed: 2.5, up: 1.5, life: 0.18, size: 0.3, grav: 0 }); break; }
      /* poeira levada pelo vento */
      if (Math.random() < dt * 10) emit(camTarget.x + rand(-20, 20), rand(0.5, 5), camTarget.z + rand(-14, 10), 0x9aa8c8, 1, { speed: 1.2, up: 0.3, life: 2.5, size: 0.2, grav: 0 });
      /* estandartes */
      if (flagIM) {
        flags.forEach((f, i) => { if (Math.abs(f.x - camTarget.x) > 30 || Math.abs(f.z - camTarget.z) > 24) return; dmy.position.set(f.x, 3.85, f.z); dmy.rotation.set(0, f.ry + Math.sin(clk * 2.6 + f.ph) * 0.35 + Math.sin(clk * 7.1 + f.ph) * 0.06, 0); dmy.scale.set(1, 1, 1); dmy.updateMatrix(); flagIM.setMatrixAt(i, dmy.matrix); });
        flagIM.instanceMatrix.needsUpdate = true;
      }
      /* para-raios: brilho pulsando, dourado quando vai cair */
      for (const r of rods) {
        let k = 0.12 + 0.1 * Math.sin(clk * 2 + r.i);
        if (r.busy) k = 0.5 + 0.5 * Math.abs(Math.sin(clk * 14));
        if (r.hot > 0) { r.hot -= dt; k = 1; }
        if (Math.abs(k - r.glow) > 0.03) { r.glow = k; setRodC(r.i, k); rodDirty = true; }
        if ((r.busy || r.hot > 0) && Math.random() < dt * 12) emit(r.x + rand(-0.3, 0.3), r.top + rand(-0.6, 0.3), r.z + rand(-0.3, 0.3), CA_GOLD, 1, { speed: 2, up: 1, life: 0.25, size: 0.3, grav: 0 });
      }
      if (rodDirty) { if (orbIM) orbIM.instanceColor.needsUpdate = true; if (haloIM) haloIM.instanceColor.needsUpdate = true; rodDirty = false; }
      /* marcas de queimado somem */
      for (const s of scorch) if (s.m.visible) { s.t -= dt; s.m.material.opacity = Math.min(0.9, s.t / 3); if (s.t <= 0) s.m.visible = false; }
      for (let i = caFx.length - 1; i >= 0; i--) if (!caFx[i].upd(dt)) caFx.splice(i, 1);
      /* raios no horizonte (só visual) */
      st.sky -= dt;
      if (st.sky <= 0) {
        st.sky = rand(2.2, 5.5);
        for (let tr = 0; tr < 6; tr++) {
          let x, z, top = -12;
          if (spireTops.length && Math.random() < 0.3) { const s = spireTops[Math.floor(Math.random() * spireTops.length)]; if (Math.abs(s[0] - camTarget.x) > 26 || Math.abs(s[2] - camTarget.z) > 22) continue; [x, top, z] = s; }
          else { x = camTarget.x + rand(-26, 26); z = camTarget.z + rand(-20, 2); let ok = true; for (let dj = -2; dj <= 2 && ok; dj++) for (let di = -2; di <= 2; di++) if (isFloor(Math.floor(x) + di, Math.floor(z) + dj)) { ok = false; break; } if (!ok) continue; }
          caBolt(x + rand(-4, 4), 30, z - rand(2, 8), x, top, z, Math.random() < 0.5 ? 0xbfd8ff : 0xd8c8ff, 0.4, 3);
          caThunder(0.35); flashEl.classList.remove('go'); void flashEl.offsetWidth; flashEl.classList.add('go');
          break;
        }
      }
      if (S.mode !== 'play' || S.state === 'trans' || S.endT > 0) { for (const b of bridges) if (b.st !== 'idle') { b.st = 'idle'; b.t = rand(2, 4); b.hz.push = [0, 0]; b.mesh.visible = false; } return; }
      /* raios que caem nos pontos marcados */
      const fight = S.state === 'fight' && S.cur;
      st.t -= dt;
      if (st.t <= 0) {
        const bossE = fight && S.cur.t === 'boss' ? enemies.find(e => isBoss(e) && !e.dead) : null;
        const ph = bossE ? bossE.phase : 1;
        st.t = fight ? rand(2.6, 3.8) * (ph === 3 ? 0.7 : 1) : rand(7, 11);
        const n = fight ? ((S.cur.waves && S.cur.waves.length >= 3) || ph >= 2 ? 2 : 1) : 1;
        for (let k = 0; k < n; k++) {
          const pl = pickPlayer(); if (!pl) break;
          const rm = roomAt(pl.pos.x, pl.pos.z);
          if (rm && rm.t === 'calm') continue;
          const near = rods.filter(r => !r.busy && Math.hypot(r.x - pl.pos.x, r.z - pl.pos.z) < 11 && roomAt(r.x, r.z) === rm);
          if (near.length && Math.random() < (fight ? 0.38 : 0.5) && k === 0) { caRodStrike(near[Math.floor(Math.random() * near.length)]); continue; }
          const a = rand(0, TAU), d = k === 0 ? rand(0, 1.6) : rand(2.5, 5), p = { x: pl.pos.x + Math.sin(a) * d + (pl.vel ? pl.vel.x * 0.5 : 0), z: pl.pos.z + Math.cos(a) * d + (pl.vel ? pl.vel.z * 0.5 : 0) };
          collide(p, 0.5);
          if (!isFloor(Math.floor(p.x), Math.floor(p.z))) continue;
          caStrike(p.x, p.z, { r: fight ? 1.9 : 2.1, dur: fight ? 1.3 : 1.7, dmg: fight ? 16 : 11 });
        }
      }
      /* rajadas laterais nas pontes */
      for (const b of bridges) {
        const c = b.c, on = players.some(p => !p.dead && p.pos.x > c.x - 1 && p.pos.x < c.x + c.w + 1 && p.pos.z > c.z - 1 && p.pos.z < c.z + c.h + 1);
        if (!on) { if (b.st !== 'idle') { b.st = 'idle'; b.hz.push = [0, 0]; b.mesh.visible = false; } b.t = Math.min(b.t, 2.5); continue; }
        b.t -= dt;
        const sx = b.vert ? b.dir : 0, sz = b.vert ? 0 : b.dir;
        if (b.st === 'idle') {
          if (b.t <= 0) {
            b.st = 'warn'; b.t = 1.2; b.dir = Math.random() < 0.5 ? 1 : -1; b.mesh.visible = true;
            const pl = players.find(p => !p.dead && p.pos.x > c.x - 1 && p.pos.x < c.x + c.w + 1 && p.pos.z > c.z - 1 && p.pos.z < c.z + c.h + 1);
            if (pl) floatText(pl.pos.x, 2.6, pl.pos.z, b.dir > 0 ? (b.vert ? 'Rajada →' : 'Rajada ↓') : (b.vert ? '← Rajada' : 'Rajada ↑'), '#dfeeff');
            hint('ca_vento', 'Dica: rajadas varrem as pontes de lado. Quando as faixas brancas aparecerem, andem contra o vento.');
          }
        } else if (b.st === 'warn') {
          b.wm.opacity = 0.12 + 0.25 * (1 - b.t / 1.2);
          if (Math.random() < dt * 16) { const d = rand(0, b.len); emit(b.vert ? c.x + (b.dir > 0 ? -1.5 : c.w + 1.5) : c.x + d, rand(0.3, 2), b.vert ? c.z + d : c.z + (b.dir > 0 ? -1.5 : c.h + 1.5), 0xdfeeff, 1, { speed: 0.5, up: 0.2, life: 0.6, size: 0.3, grav: 0 }); }
          if (b.t <= 0) { b.st = 'blow'; b.t = 1.9; b.hz.push = [sx * 4.6, sz * 4.6]; shake(0.08); }
        } else {
          b.wm.opacity = 0.42 + 0.1 * Math.sin(clk * 20);
          if (Math.random() < dt * 30) { const d = rand(0, b.len), y = rand(0.3, 2.5); caW.set(b.vert ? c.x + (b.dir > 0 ? 0 : c.w) : c.x + d, y, b.vert ? c.z + d : c.z + (b.dir > 0 ? 0 : c.h)); emit(caW.x, y, caW.z, 0xffffff, 1, { speed: 0, up: 0, life: 0.5, size: 0.35, grav: 0 }); const pp = parts[parts.length - 1]; if (pp) { pp.vx = sx * rand(10, 16); pp.vz = sz * rand(10, 16); pp.vy = 0; } }
          if (b.t <= 0) { b.st = 'idle'; b.t = rand(3.5, 6.5); b.hz.push = [0, 0]; b.mesh.visible = false; }
        }
        if (b.st !== 'idle') { if (b.vert) b.wt.offset.x -= b.dir * dt * (b.st === 'blow' ? 2.4 : 0.8); else b.wt.offset.x -= b.dir * dt * (b.st === 'blow' ? 2.4 : 0.8); }
      }
    };
  }

  /* ---------- ataques do chefe ---------- */
  function caChain(e, ph, c) {
    const r = S.cur && S.cur.t === 'boss' ? S.cur : roomAt(e.pos.x, e.pos.z);
    if (!r) return BOSS.slam(e, ph, c, BOSSDEF.kesh);
    const n = ph === 1 ? 4 : ph === 2 ? 5 : 7, pts = [{ x: e.pos.x, z: e.pos.z }];
    const pool = [{ x: P.pos.x, z: P.pos.z }];
    if (caSt) for (const rd of caSt.rods) if (roomAt(rd.x, rd.z) === r) pool.push({ x: rd.x, z: rd.z, rod: true });
    for (let k = 0; k < n + 2; k++) pool.push({ x: rand(r.x + 3, r.x + r.w - 3), z: rand(r.z + 4, r.z + r.h - 3) });
    for (const pl of players) if (!pl.dead && pl !== P) pool.push({ x: pl.pos.x, z: pl.pos.z });
    let cur = pts[0];
    const used = new Set();
    for (let k = 0; k < n; k++) {
      let best = -1, bd = 1e9;
      pool.forEach((p, i) => { if (used.has(i)) return; const d = Math.hypot(p.x - cur.x, p.z - cur.z); const score = (k === 0 && i === 0) ? -1 : Math.abs(d - 8) + rand(0, 3); if (d > 2.5 && score < bd) { bd = score; best = i; } });
      if (best < 0) break; used.add(best); cur = pool[best]; pts.push(cur);
    }
    const base = ph === 3 ? 1.0 : 1.25, step = 0.22;
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, dur = base + (k - 1) * step;
      teleLine(a.x, a.z, ux, uz, L, 1.2, dur, 0x4aa8ff, () => {});
      telegraph(b.x, b.z, 1.7, dur, 0x7ad8ff, () => {
        caBolt(a.x, b.rod || k === 1 ? 2.2 : 1.2, a.z, b.x, 1.2, b.z, 0xbfeaff, 0.22, 1);
        if (b.rod) caBolt(b.x, 4.6, b.z, b.x, 0.2, b.z, 0xfff2b0, 0.18, 0);
        flashAt(b.x, b.z, 0x9ad8ff, 90); ringFx(b.x, b.z, 0xbfeaff, 2.2, 0.3); shake(0.15);
        emit(b.x, 0.5, b.z, 0xcfeaff, 16, { speed: 5, up: 4, life: 0.45, size: 0.5, grav: -5 });
        if (S.mode === 'play') eachPlayer(pl => {
          if (Math.hypot(pl.pos.x - b.x, pl.pos.z - b.z) < 1.7 + pl.r * 0.5 || distToSeg(pl.pos.x, pl.pos.z, a.x, a.z, ux, uz, L) < 0.55 + pl.r * 0.5) hurtPlayer(19, { x: b.x, z: b.z });
        });
        if (k === pts.length - 1) caThunder(0.6);
      });
    }
    e.slamT = 1.1; flashAt(e.pos.x, e.pos.z, CA_CYAN, 80);
    emit(e.pos.x, 4, e.pos.z, 0xbfeaff, 20, { speed: 3, up: 3, life: 0.6, size: 0.5 });
  }
  function caDash(e, ph, c) {
    let count = ph === 3 ? 2 : 1;
    const trailM = new THREE.MeshBasicMaterial({ color: 0x7ad8ff, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const trail = [], hitT = new Map(); let life = 0;
    const fx = { kill() { for (const t of trail) scene.remove(t.m); trailM.dispose(); }, upd(dt) {
      life += dt; let alive = false;
      for (const t of trail) {
        t.t -= dt; if (t.t <= 0) { if (t.m.parent) scene.remove(t.m); continue; }
        alive = true; t.m.scale.setScalar(0.85 + 0.15 * Math.sin(life * 30 + t.ph));
        if (Math.random() < dt * 3 && Math.abs(t.x - camTarget.x) < 24) emit(t.x + rand(-0.4, 0.4), 0.2, t.z + rand(-0.4, 0.4), Math.random() < 0.5 ? 0xffffff : CA_CYAN, 1, { speed: 2, up: 2, life: 0.2, size: 0.35, grav: 0 });
      }
      trailM.opacity = 0.4 + 0.2 * Math.sin(life * 25);
      if (S.mode === 'play') eachPlayer(pl => {
        if ((hitT.get(pl) || 0) > life) return;
        for (const t of trail) if (t.t > 0 && Math.hypot(pl.pos.x - t.x, pl.pos.z - t.z) < 0.85 + pl.r * 0.4) { hitT.set(pl, life + 0.6); const res = hurtPlayer(11, { x: t.x, z: t.z }); if (res === true) { pl.slowT = Math.max(pl.slowT, 0.6); pl.slowK = Math.min(pl.slowK, 0.65); hint('ca_trail', 'Dica: o rastro elétrico de Kesh dá choque e deixa lento. Não fiquem em cima dele.'); } break; }
      });
      if ((!alive && trail.length) || life > 14) { this.kill(); return false; }
      return true;
    } };
    caFx.push(fx);
    const aim = dur => {
      const tg = nearestPlayer(e.pos.x, e.pos.z); if (tg) { const dx = tg.pos.x - e.pos.x, dz = tg.pos.z - e.pos.z, l = Math.hypot(dx, dz) || 1; e.cdx = dx / l; e.cdz = dz / l; } else { e.cdx = c.ux; e.cdz = c.uz; }
      if (e.line) { scene.remove(e.line); e.line.material.dispose(); }
      e.line = new THREE.Mesh(flatPlane(), trailMaterial(0x4ab8ff, 0.35)); scene.add(e.line);
      return { st: 'aim', k: dur };
    };
    let s = aim(ph === 3 ? 0.75 : 0.9), last = null;
    e.act = { t: 9, lock: true, fn(dt) {
      if (s.st === 'aim') {
        s.k -= dt;
        const tg = nearestPlayer(e.pos.x, e.pos.z);
        if (s.k > 0.3 && tg) { const dx = tg.pos.x - e.pos.x, dz = tg.pos.z - e.pos.z, l = Math.hypot(dx, dz) || 1; e.cdx = dx / l; e.cdz = dz / l; }
        e.face = Math.atan2(e.cdx, e.cdz);
        const L = 20; if (e.line) { e.line.position.set(e.pos.x + e.cdx * L / 2, 0.05, e.pos.z + e.cdz * L / 2); e.line.rotation.y = e.face; e.line.scale.set(2.8, 1, L); e.line.material.opacity = .38 + .12 * Math.abs(Math.sin(s.k * 18)); }
        if (Math.random() < dt * 20) emit(e.pos.x + rand(-1, 1), rand(1, 4), e.pos.z + rand(-1, 1), 0xbfeaff, 1, { speed: 2, up: 1, life: 0.2, size: 0.4, grav: 0 });
        if (s.k <= 0) { s = { st: 'go', k: 0.85, hit: new Set() }; if (e.line) { scene.remove(e.line); e.line.material.dispose(); e.line = null; } flashAt(e.pos.x, e.pos.z, CA_CYAN, 90); last = { x: e.pos.x, z: e.pos.z }; }
        return;
      }
      s.k -= dt; const sp = 23, nx = e.pos.x + e.cdx * sp * dt, nz = e.pos.z + e.cdz * sp * dt;
      const end = blocked(nx, nz, e.r) || s.k <= 0;
      if (!end) { e.pos.x = nx; e.pos.z = nz; }
      if (Math.hypot(e.pos.x - last.x, e.pos.z - last.z) > 0.7 || end) {
        last = { x: e.pos.x, z: e.pos.z };
        const m = new THREE.Mesh(discGeo(), trailM); m.position.set(e.pos.x, 0.06, e.pos.z); m.scale.setScalar(0.9); scene.add(m);
        trail.push({ x: e.pos.x, z: e.pos.z, t: ph === 3 ? 4.2 : 3.4, m, ph: rand(0, 6) });
      }
      emit(e.pos.x, rand(0.5, 3), e.pos.z, Math.random() < 0.5 ? 0xffffff : CA_CYAN, 3, { speed: 2, up: 1.5, life: 0.3, size: 0.6, grav: 0 });
      eachPlayer(pl => { if (!s.hit.has(pl) && Math.hypot(pl.pos.x - e.pos.x, pl.pos.z - e.pos.z) < e.r + pl.r + 0.4) { s.hit.add(pl); const r = hurtPlayer(26, e); if (r === true) { pl.kb.x += e.cdx * 15; pl.kb.z += e.cdz * 15; } } });
      if (end) {
        shake(0.35); boom(e.pos.x, e.pos.z, CA_CYAN, 30); caThunder(0.4);
        if (--count > 0) { s = aim(0.55); return; }
        this.t = 0;
      }
    } };
    e.slamT = 0.6;
  }

  registerBiome({
    key: 'canyon',
    name: 'O Desfiladeiro das Tempestades', sub: 'A trilha que ninguém volta',
    light: CA_L.base,
    spawnC: 0x9ad8ff, gateC: 0x8ac8ff,
    boss: 'kesh', bossReward: 'reliquia',
    heroLines: {
      kael: 'Raios caindo do céu? Hoje a minha magia não é a coisa mais perigosa daqui.',
      nyra: 'Tanta eletricidade no ar. Meus circuitos estão cantando.',
      lira: 'O vento quer nos jogar no abismo. Pisem onde eu piso.',
      toran: 'Ponte de corda e um martelo pesado. Que combinação maravilhosa.'
    },
    story: {
      intro: [['Narrador', 'Uma trilha estreita entre dois abismos. Raios caem a cada poucos segundos.'], ['Narrador', 'É o caminho mais curto para o Cume. É por aqui que o último general vai passar.'], ['Sentinela Sem-Rosto', 'A trilha é do general. Quem pisa nela vira cinza.']],
      boss: [['Kesh', 'Ninguém segue a trilha das tempestades. Ou você é muito corajoso ou muito tolo.'], ['Kesh', 'Aqui em cima não tem ninguém para te ouvir gritar.']],
      outro: 'A máscara racha e a tempestade se cala. O Cume está logo ali, acima das nuvens.'
    },
    rooms: [
      { id: 'c0', n: 'Beira do Abismo', t: 'start', x: 40, z: 112, w: 20, h: 12, light: CA_L.start, lore: 'A trilha começa numa laje de rocha suspensa. Lá embaixo, só nuvens e trovões.' },
      { id: 'c1', n: 'Passo dos Para-raios', t: 'combat', x: 36, z: 74, w: 28, h: 22, reward: 'poder', waves: [{ ca_harpia: 4, ca_lanceiro: 3 }, { ca_lanceiro: 3, ca_elemental: 3, ca_xama: 2 }], lore: 'Para-raios de cobre, mais velhos que a Ordem. Quem fica perto deles quando o raio cai sai carregado.' },
      { id: 'c2', n: 'Abrigo do Eremita', t: 'calm', x: 38, z: 44, w: 24, h: 16, light: CA_L.calm, lore: 'Lajes de pedra seguram os raios longe da fonte. Daqui a trilha se divide entre o ninho e o acampamento.' },
      { id: 'c3', n: 'Ninho das Harpias', t: 'combat', x: 2, z: 36, w: 26, h: 24, reward: 'arma', light: CA_L.nest, waves: [{ ca_harpia: 6, ca_elemental: 2 }, { ca_lanceiro: 3, ca_xama: 2, ca_harpia: 3 }, { ca_harpia: 5, ca_xama: 3, ca_elemental: 3 }], lore: 'Ninhos de galhos e ossos no alto dos pilares. As harpias guardam o que roubaram dos viajantes.' },
      { id: 'c4', n: 'Acampamento dos Sem-Rosto', t: 'combat', x: 72, z: 36, w: 26, h: 24, reward: 'runa', light: CA_L.camp, waves: [{ ca_lanceiro: 5, ca_xama: 2 }, { ca_lanceiro: 3, ca_elemental: 4, ca_xama: 2 }, { ca_lanceiro: 4, ca_xama: 3, ca_harpia: 3, tr: 1 }], lore: 'Estandartes brancos sem rosto. A guarda pessoal do general espera aqui.' },
      { id: 'c5', n: 'Pico da Máscara Vazia', t: 'boss', x: 28, z: -2, w: 44, h: 28, light: CA_L.boss, lore: 'Uma máscara gigante esculpida na rocha olha para o abismo. Kesh espera embaixo dela.' }
    ],
    cors: [[48, 96, 4, 16], [48, 60, 4, 14], [28, 50, 10, 4], [62, 50, 10, 4], [12, 14, 4, 22], [16, 14, 12, 4], [84, 14, 4, 22], [72, 14, 12, 4]],
    theme: canyonTheme,
    enemies: {
      ca_harpia: { name: 'Harpia da Tempestade', ai: 'melee', hp: 34, speed: 7.0, r: 0.5, h: 2.1, dmg: 11, atkCd: 0.7, wind: 0.22, fly: true, build: canyonHarpy, color: 0x9ad8ff },
      ca_elemental: { name: 'Elemental de Raio', ai: 'bomber', hp: 30, speed: 6.0, r: 0.45, h: 1.6, dmg: 19, build: canyonElemental, color: 0xffe14a },
      ca_lanceiro: { name: 'Lanceiro Sem-Rosto', ai: 'ca_lanceiro', hp: 72, speed: 3.9, r: 0.6, h: 2.4, dmg: 15, atkCd: 1.0, wind: 0.38, build: canyonLancer, color: 0xe8e4dc },
      ca_xama: { name: 'Xamã da Tempestade', ai: 'ca_xama', hp: 50, speed: 3.0, r: 0.55, h: 2.6, dmg: 17, build: canyonShaman, color: CA_CYAN }
    },
    ai: {
      ca_lanceiro(e, dt, c) {
        e.atk -= dt * c.slow; e.chg = (e.chg ?? rand(1.5, 3)) - dt * c.slow;
        if (e.state === 'aim') {
          e.t -= dt; if (e.t > 0.22) { e.cdx = c.ux; e.cdz = c.uz; }
          e.face = Math.atan2(e.cdx, e.cdz);
          const L = 6.5; if (e.line) { e.line.position.set(e.pos.x + e.cdx * L / 2, 0.05, e.pos.z + e.cdz * L / 2); e.line.rotation.y = e.face; e.line.scale.set(1.1, 1, L); e.line.material.opacity = .38 + .12 * Math.abs(Math.sin(e.t * 20)); }
          if (e.t <= 0) { e.state = 'dash'; e.t = 0.34; e.hitP = false; if (e.line) { scene.remove(e.line); e.line.material.dispose(); e.line = null; } }
          return;
        }
        if (e.state === 'dash') {
          e.t -= dt; const nx = e.pos.x + e.cdx * 18 * dt, nz = e.pos.z + e.cdz * 18 * dt;
          if (blocked(nx, nz, e.r)) { e.state = 'walk'; e.chg = rand(3, 4.5); return; }
          e.pos.x = nx; e.pos.z = nz; e.walk += 18 * dt;
          emit(e.pos.x, 0.3, e.pos.z, 0xbfe8ff, 2, { speed: 1, up: 1, life: 0.3, size: 0.45, grav: 0 });
          if (!e.hitP && c.dist < e.r + P.r + 0.6) { e.hitP = true; const r = hurtPlayer(Math.round(e.T.dmg * 1.3), e); if (r === true) { P.kb.x += e.cdx * 10; P.kb.z += e.cdz * 10; } else if (r === 'blocked') { e.state = 'walk'; e.st.stun = 0.9; e.chg = 4; return; } }
          if (e.t <= 0) { e.state = 'walk'; e.chg = rand(3, 4.5); e.atk = 0.5; }
          return;
        }
        e.face = Math.atan2(c.ux, c.uz);
        if (e.wind > 0) { e.wind -= dt * c.slow; if (e.wind <= 0) { meleeStrike(e, e.T.dmg, 1.2, c); e.atk = e.T.atkCd; emit(e.pos.x + c.ux * 1.4, 1.2, e.pos.z + c.uz * 1.4, 0xd0e8ff, 6, { speed: 2, life: 0.25, size: 0.3, grav: 0 }); } return; }
        if (e.chg <= 0 && c.dist > 3 && c.dist < 7.5) { e.state = 'aim'; e.t = 0.55; e.cdx = c.ux; e.cdz = c.uz; e.line = new THREE.Mesh(flatPlane(), trailMaterial(0xff3030, 0.3)); scene.add(e.line); return; }
        if (c.dist > e.r + P.r + 0.9) moveE(e, c.ux, c.uz, e.T.speed * c.slow, dt);
        else if (e.atk <= 0) e.wind = e.T.wind;
      },
      ca_xama(e, dt, c) {
        e.face = Math.atan2(c.ux, c.uz); e.atk -= dt * c.slow; e.t += dt;
        if (e.t > 2.5) { e.t = 0; e.strafe = -(e.strafe || 1); }
        if (e.wind > 0) {
          e.wind -= dt * c.slow; emit(e.pos.x + c.ux * 0.4 + 0.3, 2.6, e.pos.z + c.uz * 0.4, Math.random() < 0.5 ? 0xffffff : CA_CYAN, 1, { speed: 1.5, up: 1, life: 0.25, size: 0.4, grav: 0 });
          if (e.wind <= 0) {
            caBolt(e.pos.x, 2.6, e.pos.z, e.pos.x + rand(-1, 1), 12, e.pos.z - 2, 0xbfeaff, 0.12, 0);
            if (e.mode2) { const a0 = Math.atan2(c.ux, c.uz); for (const da of [-0.18, 0, 0.18]) enemyShot(e, Math.sin(a0 + da), Math.cos(a0 + da), 11, Math.round(e.T.dmg * 0.7), CA_CYAN, 0.3); }
            else { const t = { x: P.pos.x, z: P.pos.z }; collide(t, 0.5); caStrike(t.x, t.z, { r: 1.7, dur: 1.1, dmg: e.T.dmg, en: false, color: 0x8a9aff }); hint('ca_xama', 'Dica: o xamã chama raios em cima de vocês. Fiquem se movendo.'); }
            e.mode2 = !e.mode2; e.atk = rand(2.6, 3.4);
          }
          return;
        }
        let mx = 0, mz = 0; const s = e.strafe || 1;
        if (c.dist > 12) { mx = c.ux; mz = c.uz; } else if (c.dist < 7) { mx = -c.ux; mz = -c.uz; } else { mx = -c.uz * s * 0.6; mz = c.ux * s * 0.6; }
        moveE(e, mx, mz, e.T.speed * c.slow, dt);
        if (e.atk <= 0 && c.dist < 16) e.wind = 0.7;
      }
    },
    bosses: {
      kesh: {
        type: { name: 'Kesh, a Máscara Vazia', hp: 2700, speed: 2.3, r: 1.6, h: 5.3, build: canyonKesh, color: CA_CYAN },
        def: {
          pools: [['ca_cadeia', 'volley', 'ca_investida'], ['ca_investida', 'ca_cadeia', 'summon', 'ring'], ['ca_cadeia', 'ca_investida', 'slam', 'summon', 'ring']],
          summon: ['ca_lanceiro', 'ca_harpia', 'ca_harpia'], c1: 0x9ad8ff, c2: 0xdff4ff, c3: 0x4ab8ff, keep: 5,
          intro: 'Kesh: Eu não tenho rosto. Não tenho nome. Só tenho a tempestade.',
          p2: 'Kesh: Céu, me empreste as suas lanças!',
          p3: 'Kesh: A máscara não sangra. A tempestade não para!',
          death: 'Kesh: A máscara... rachou... e embaixo dela... nada...',
          tip: 'Dica: pontos azuis ligados por linhas viram uma cadeia de raios. O rastro da investida dá choque por alguns segundos.'
        }
      }
    },
    bossPatterns: {
      ca_cadeia(e, ph, c) { caChain(e, ph, c); },
      ca_investida(e, ph, c) { caDash(e, ph, c); }
    }
  });
})();
