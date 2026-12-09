/* ---------- Geleira (cap. 4): subida congelada, gelo escorregadio e nevasca ---------- */
(() => {
  const GLACIER_L = {
    base: [0xd4e4ff, 0x46566e, 0.85, 0xfff0de, 1.45, 0x8597b0],
    calm: [0xeaf2ff, 0x5a6478, 1.0, 0xffe2bc, 1.65, 0x8e9cb2],
    lake: [0xc4ddff, 0x34486a, 0.85, 0xe0f0ff, 1.35, 0x7a90ac],
    boss: [0x9ab6ee, 0x1c2a48, 0.72, 0xc4dcff, 1.05, 0x3c4c6e]
  };
  const ICE_C = 0x7fe0ff;
  /* estado da nevasca e efeitos temporários (recriados a cada build) */
  let glStorm = null, glFx = [];
  const glColor = new THREE.Color();

  /* partícula com direção própria (para a neve soprada pelo vento) */
  function glacierWindP(x, y, z, vx, vz, color, life, size) {
    if (parts.length >= PMAX - 50) return;
    glColor.set(color).convertLinearToSRGB();
    parts.push({ x, y, z, vx, vy: -0.4 - Math.random() * 0.6, vz, life, max: life, r: glColor.r, g: glColor.g, b: glColor.b, size, grav: 0 });
  }
  /* aviso na tela (texto + moldura de gelo); animação CSS some sozinha */
  function glacierUI() {
    if (!document.getElementById('glStyle')) {
      const st = document.createElement('style'); st.id = 'glStyle';
      st.textContent = '#glWarn{position:absolute;top:13%;left:0;right:0;text-align:center;font-family:Cinzel,serif;font-weight:800;font-size:clamp(22px,3.2vw,34px);color:#d8f2ff;text-shadow:0 0 16px rgba(120,200,255,.95),0 3px 6px #000;opacity:0;pointer-events:none}'
        + '#glWarn small{display:block;font-family:Nunito,sans-serif;font-size:16px;color:#eef8ff}'
        + '#glWarn.go{animation:glWarnA 2.6s ease forwards}@keyframes glWarnA{0%{opacity:0;transform:translateY(-10px) scale(1.12)}12%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0}}'
        + '#glFrost{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 42%,rgba(225,242,255,.62));opacity:0}'
        + '#glFrost.go{animation:glFrostA var(--d,5s) ease forwards}@keyframes glFrostA{0%{opacity:0}15%{opacity:1}85%{opacity:1}100%{opacity:0}}';
      document.head.appendChild(st);
    }
    const hud = $('#hud');
    let w = document.getElementById('glWarn'), f = document.getElementById('glFrost');
    if (!f) { f = document.createElement('div'); f.id = 'glFrost'; hud.insertBefore(f, hud.firstChild); }
    if (!w) { w = document.createElement('div'); w.id = 'glWarn'; hud.appendChild(w); }
    w.classList.remove('go'); f.classList.remove('go');
    return { w, f };
  }
  const glRestart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  /* instâncias a partir de Object3D (para peças com rotação composta) */
  function glBatch() {
    const B = {};
    return {
      put(key, geo, mat, o, cast = true) { (B[key] || (B[key] = { geo, mat, cast, list: [] })).list.push(o.matrixWorld.clone()); },
      flush() {
        for (const k in B) {
          const b = B[k]; if (!b.list.length) continue;
          const m = new THREE.InstancedMesh(b.geo, b.mat, b.list.length);
          b.list.forEach((mx, i) => m.setMatrixAt(i, mx));
          m.castShadow = b.cast; m.receiveShadow = true; roomGroup.add(m);
        }
      }
    };
  }
  const glNode = (parent, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => {
    const o = new THREE.Object3D(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); if (parent) parent.add(o); return o;
  };

  /* ---------- modelos ---------- */
  function glacierWolf() {
    const g = new THREE.Group(), fur = std(0x4e5f7c, { roughness: 0.85 }), dark = std(0x26304a), mane = std(0xe8f0fa, { roughness: 1 });
    const ice = std(0x9ae8ff, { emissive: 0x2a9aff, emissiveIntensity: 0.9, roughness: 0.15, flatShading: true });
    part(g, G('glWBody', () => new THREE.BoxGeometry(0.52, 0.5, 1.15)), fur, 0, 0.75, -0.05);
    part(g, G('glWMane', () => new THREE.DodecahedronGeometry(0.38)), mane, 0, 0.92, 0.35).scale.set(1.15, 1, 1);
    part(g, G('glWHead', () => new THREE.BoxGeometry(0.4, 0.38, 0.45)), fur, 0, 1.0, 0.68);
    part(g, G('glWSnout', () => new THREE.BoxGeometry(0.22, 0.18, 0.32)), dark, 0, 0.9, 0.98);
    for (const s of [-1, 1]) {
      part(g, G('glWEar', () => new THREE.ConeGeometry(0.08, 0.24, 4)), dark, s * 0.13, 1.26, 0.62);
      part(g, G('glWEye', () => new THREE.SphereGeometry(0.055, 6, 6)), BM(0x8af4ff), s * 0.12, 1.05, 0.91);
      for (const z of [-0.45, 0.35]) part(g, gaitGeometry('leg','glWLeg', () => new THREE.CylinderGeometry(0.075, 0.06, 0.55, 6)), dark, s * 0.18, 0.28, z);
    }
    for (let i = 0; i < 4; i++) { const c = part(g, G('glWIce', () => new THREE.ConeGeometry(0.07, 0.34, 5)), ice, 0, 1.08, 0.2 - i * 0.24); c.rotation.x = -0.35; }
    part(g, G('glWTail', () => new THREE.ConeGeometry(0.11, 0.62, 6)), mane, 0, 0.92, -0.82).rotation.x = -2;
    return g;
  }
  function glacierYeti() {
    const g = new THREE.Group(), fur = std(0xb7c4d8, { roughness: 1, flatShading: true }), skin = std(0x34405a), horn = std(0x6a5a4a);
    for (const s of [-1, 1]) part(g, gaitGeometry('leg','glYLeg', () => new THREE.CylinderGeometry(0.22, 0.26, 0.75, 7)), fur, s * 0.32, 0.38, 0);
    const b = part(g, G('glYBody', () => new THREE.DodecahedronGeometry(0.78)), fur, 0, 1.35, 0); b.scale.set(1.15, 1.05, 0.9);
    part(g, G('glYChest', () => new THREE.BoxGeometry(0.7, 0.6, 0.12)), skin, 0, 1.35, 0.62);
    part(g, G('glYHead', () => new THREE.DodecahedronGeometry(0.36)), fur, 0, 2.15, 0.2);
    part(g, G('glYFace', () => new THREE.BoxGeometry(0.42, 0.34, 0.12)), skin, 0, 2.1, 0.5);
    part(g, G('glYMouth', () => new THREE.BoxGeometry(0.26, 0.06, 0.05)), BM(0x0a0a14), 0, 2.0, 0.57);
    for (const s of [-1, 1]) {
      part(g, G('glYEye', () => new THREE.SphereGeometry(0.06, 6, 6)), BM(0x7fe8ff), s * 0.11, 2.16, 0.57);
      const h = part(g, G('glYHorn', () => new THREE.ConeGeometry(0.08, 0.45, 6)), horn, s * 0.3, 2.42, 0.1); h.rotation.z = -s * 0.9;
      const a = part(g, G('glYArm', () => new THREE.CylinderGeometry(0.2, 0.26, 1.35, 7)), fur, s * 0.95, 1.2, 0.15); a.rotation.z = s * 0.18;
      part(g, G('glYFist', () => new THREE.DodecahedronGeometry(0.3)), skin, s * 1.08, 0.48, 0.22);
    }
    g.scale.setScalar(1.3);
    return g;
  }
  function glacierSpirit() {
    const g = new THREE.Group();
    const body = new THREE.MeshStandardMaterial({ color: 0xbfeeff, emissive: 0x3aa8ff, emissiveIntensity: 0.9, transparent: true, opacity: 0.82, roughness: 0.2 });
    const b = part(g, G('glSBody', () => new THREE.ConeGeometry(0.48, 1.5, 12, 1, true)), body, 0, 1.0, 0); b.rotation.x = Math.PI;
    part(g, G('glSHead', () => new THREE.SphereGeometry(0.34, 14, 10)), body, 0, 1.85, 0);
    part(g, G('glSFace', () => new THREE.SphereGeometry(0.24, 10, 8)), BM(0x0c2238), 0, 1.84, 0.14);
    for (const s of [-1, 1]) part(g, G('glSEye', () => new THREE.SphereGeometry(0.06, 6, 6)), BM(0xffffff), s * 0.09, 1.88, 0.35);
    const sp = new THREE.Group(); sp.position.y = 1.3; g.add(sp); g.userData.spinG = sp;
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; const f = part(sp, G('glSFlake', () => new THREE.OctahedronGeometry(0.11)), BM(0xe8f8ff), Math.sin(a) * 0.75, (k % 2 ? 0.15 : -0.15), Math.cos(a) * 0.75); f.scale.set(1, 1.8, 1); }
    g.userData.orb = part(g, G('glSOrb', () => new THREE.IcosahedronGeometry(0.16, 0)), BM(0x9af0ff), 0.45, 1.15, 0.35);
    return g;
  }
  function glacierElemental() {
    const g = new THREE.Group(), m = std(0xd4f4ff, { emissive: 0x4ac0ff, emissiveIntensity: 1.1, flatShading: true, roughness: 0.15 });
    const core = new THREE.Group(); core.position.y = 0.75; g.add(core); g.userData.spinG = core;
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; const c = part(core, G('glEC', () => new THREE.OctahedronGeometry(0.2)), m, Math.sin(a) * 0.26, (k % 2 ? 0.14 : -0.12), Math.cos(a) * 0.26); c.scale.set(0.9, 2.2, 0.9); c.rotation.set(Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7); }
    part(core, G('glECore', () => new THREE.SphereGeometry(0.17, 10, 8)), BM(0xffffff), 0, 0, 0);
    for (const s of [-1, 1]) part(g, G('glEEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0x0a3a6a), s * 0.1, 0.85, 0.3);
    return g;
  }
  function glacierHrimgar() {
    const g = new THREE.Group();
    const skin = std(0x7c9cc8, { roughness: 0.55, flatShading: true }), fur = std(0x6a5440, { roughness: 1, flatShading: true }), furW = std(0xe6eef8, { roughness: 1, flatShading: true });
    const ice = std(0xbff0ff, { emissive: 0x3aa8ff, emissiveIntensity: 0.8, roughness: 0.1, metalness: 0.1, flatShading: true });
    for (const s of [-1, 1]) {
      part(g, gaitGeometry('leg','hrLeg', () => new THREE.CylinderGeometry(0.42, 0.5, 1.6, 8)), skin, s * 0.62, 0.8, 0);
      part(g, gaitGeometry('foot','hrBoot', () => new THREE.DodecahedronGeometry(0.55)), furW, s * 0.62, 0.3, 0.1).scale.set(1, 0.6, 1.2);
    }
    part(g, G('hrKilt', () => new THREE.CylinderGeometry(1.0, 1.25, 0.9, 10)), fur, 0, 1.75, 0);
    const t = part(g, G('hrTorso', () => new THREE.DodecahedronGeometry(1.15)), skin, 0, 2.9, 0); t.scale.set(1.25, 1.05, 0.85);
    part(g, G('hrMantle', () => new THREE.TorusGeometry(1.0, 0.42, 8, 16)), furW, 0, 3.75, -0.05).rotation.x = Math.PI / 2;
    part(g, G('hrShard', () => new THREE.OctahedronGeometry(0.32)), std(0x1a0a28, { emissive: 0x9a3aff, emissiveIntensity: 1.4, flatShading: true }), 0, 3.0, 0.95).scale.set(1, 1.5, 0.6);
    part(g, G('hrHead', () => new THREE.DodecahedronGeometry(0.62)), skin, 0, 4.4, 0.15);
    for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 1.6; const c = part(g, G('hrBeard', () => new THREE.ConeGeometry(0.12, 0.85, 5)), ice, Math.sin(a) * 0.42, 3.85, 0.48 + Math.cos(a) * 0.12); c.rotation.x = Math.PI; c.rotation.z = a * 0.2; }
    for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.4; const c = part(g, G('hrCrown', () => new THREE.ConeGeometry(0.12, 0.9, 5)), ice, Math.sin(a) * 0.48, 5.05, Math.cos(a) * 0.3 - 0.05); c.rotation.z = -a * 0.35; }
    g.userData.eyes = [-1, 1].map(s => part(g, G('hrEye', () => new THREE.SphereGeometry(0.11, 8, 8)), BM(0x8af4ff), s * 0.24, 4.5, 0.72));
    for (const s of [-1, 1]) { const sh = part(g, G('hrPaul', () => new THREE.DodecahedronGeometry(0.6)), furW, s * 1.45, 3.65, 0); sh.scale.set(1, 0.75, 1); for (let k = 0; k < 3; k++) { const c = part(g, G('hrPSp', () => new THREE.ConeGeometry(0.11, 0.6, 5)), ice, s * (1.3 + k * 0.18), 4.1, -0.2 + k * 0.18); c.rotation.z = -s * 0.5; } }
    g.userData.hands = [-1, 1].map(s => {
      const h = part(g, G('hrHand', () => new THREE.DodecahedronGeometry(0.62)), skin, s * 2.05, 2.2, 0.5);
      if (s > 0) { const club = part(h, G('hrClub', () => new THREE.CylinderGeometry(0.32, 0.18, 2.6, 7)), ice, 0.1, 1.2, 0.2); club.rotation.x = 0.3; }
      return h;
    });
    bossBase(g, ICE_C);
    return g;
  }

  /* ---------- fx do chefe: pedras da avalanche e anéis de espinhos ---------- */
  function glClearFx() { for (const f of glFx) if (f.kill) f.kill(); glFx = []; }
  function glacierFrostEnd(p) {
    if (p.owner !== 'e') return;
    addHazard(p.x, p.z, 1.4, 'ice', 3.5); ringFx(p.x, p.z, 0xbff0ff, 1.7, 0.35);
    emit(p.x, 0.8, p.z, 0xdff6ff, 14, { speed: 3, up: 2, life: 0.5, size: 0.45 });
    for (const pl of players) if (!pl.dead && Math.hypot(pl.pos.x - p.x, pl.pos.z - p.z) < 1.6) {
      pl.slowT = Math.max(pl.slowT, 1.8); pl.slowK = Math.min(pl.slowK, 0.6);
      hint('gl_frost', 'Dica: o sopro do espírito da nevasca deixa vocês lentos e congela o chão.');
    }
  }
  function glBoulder(r, zc, dir, ph) {
    const m = new THREE.Mesh(G('glBoulder', () => new THREE.IcosahedronGeometry(1.35, 1)), glBoulder.mat || (glBoulder.mat = std(0xf0f6ff, { roughness: 0.9, flatShading: true })));
    keepMats.add(glBoulder.mat);
    const x0 = dir > 0 ? r.x - 1 : r.x + r.w + 1;
    m.position.set(x0, 1.3, zc); m.castShadow = true; scene.add(m);
    const hit = new Set(), sp = ph === 3 ? 30 : 25;
    glFx.push({
      kill() { scene.remove(m); },
      upd(dt) {
        m.position.x += dir * sp * dt; m.rotation.z -= dir * sp * dt / 1.35;
        const x = m.position.x;
        if (Math.random() < 0.7) emit(x - dir * 0.8, 0.4, zc + rand(-1.2, 1.2), 0xf2f8ff, 2, { speed: 2, up: 2.5, life: 0.6, size: 0.7, grav: -3 });
        if (S.mode === 'play') eachPlayer(pl => {
          if (hit.has(pl) || Math.abs(pl.pos.z - zc) > 1.55 + pl.r * 0.4 || Math.abs(pl.pos.x - x) > 1.5) return;
          hit.add(pl); const res = hurtPlayer(22, { x, z: zc }); if (res === true) { pl.kb.x += dir * 14; pl.kb.z += (pl.pos.z > zc ? 1 : -1) * 6; }
        });
        if ((dir > 0 && x > r.x + r.w + 1.5) || (dir < 0 && x < r.x - 1.5)) { scene.remove(m); boom(dir > 0 ? r.x + r.w - 0.5 : r.x + 0.5, zc, 0xe8f4ff, 20); return false; }
        return true;
      }
    });
  }
  function glRumble(r, zc, dir, dur) {
    const x = dir > 0 ? r.x + 0.6 : r.x + r.w - 0.6; let t = 0;
    glFx.push({ upd(dt) { t += dt; if (Math.random() < 0.8) emit(x + dir * rand(0, 1.5), rand(0.3, 2.5), zc + rand(-1.4, 1.4), 0xf4f8ff, 2, { speed: 1.5, up: 1.5, life: 0.7, size: 0.8, grav: -2 }); if (Math.random() < dt * 6) shake(0.08); return t < dur; } });
  }
  function glSpikeRing(cx, cz, R, delay, dmg) {
    const ann = new THREE.Mesh(G('glAnn' + R, () => { const ge = new THREE.RingGeometry(Math.max(0.2, R - 1.05), R + 1.05, 72); ge.rotateX(-Math.PI / 2); return ge; }), fadeMat(0x2a7aff, 0.2));
    ann.position.set(cx, 0.05, cz); scene.add(ann);
    const n = Math.max(8, Math.round(R * TAU / 0.95));
    const im = new THREE.InstancedMesh(G('glSpikeC', () => { const ge = new THREE.ConeGeometry(0.32, 1.7, 5); ge.translate(0, 0.85, 0); return ge; }), glSpikeRing.mat || (glSpikeRing.mat = std(0xd8f6ff, { emissive: 0x3aa8ff, emissiveIntensity: 0.6, roughness: 0.1, flatShading: true })), n);
    keepMats.add(glSpikeRing.mat);
    const rot = [], dmy = new THREE.Object3D();
    for (let i = 0; i < n; i++) rot.push([rand(-0.35, 0.35), rand(-0.35, 0.35), rand(0.7, 1.25), (i / n) * TAU + rand(-0.06, 0.06), R + rand(-0.5, 0.5)]);
    const place = k => { for (let i = 0; i < n; i++) { const [rx, rz, s, a, rr] = rot[i]; dmy.position.set(cx + Math.sin(a) * rr, 0, cz + Math.cos(a) * rr); dmy.rotation.set(rx, 0, rz); dmy.scale.set(s, Math.max(0.01, k * s), s); dmy.updateMatrix(); im.setMatrixAt(i, dmy.matrix); } im.instanceMatrix.needsUpdate = true; };
    place(0); im.castShadow = true; im.visible = false; scene.add(im);
    let t = 0, erupted = false;
    glFx.push({
      kill() { scene.remove(ann); ann.material.dispose(); scene.remove(im); im.dispose(); },
      upd(dt) {
        t += dt;
        if (!erupted) {
          ann.material.opacity = 0.14 + 0.4 * Math.min(1, t / delay) * (0.6 + 0.4 * Math.sin(t * 26));
          if (t >= delay) {
            erupted = true; im.visible = true; ann.material.opacity = 0.35; shake(0.3);
            for (let k = 0; k < 10; k++) { const a = rand(0, TAU); emit(cx + Math.sin(a) * R, 0.5, cz + Math.cos(a) * R, 0xdff6ff, 3, { speed: 2.5, up: 4, life: 0.6, size: 0.6 }); }
            if (S.mode === 'play') eachPlayer(pl => {
              const d = Math.hypot(pl.pos.x - cx, pl.pos.z - cz);
              if (Math.abs(d - R) < 1.05 + pl.r * 0.4) { const r = hurtPlayer(dmg, { x: cx, z: cz }); if (r === true) { pl.slowT = Math.max(pl.slowT, 1.2); pl.slowK = Math.min(pl.slowK, 0.6); } }
            });
          }
          return true;
        }
        const k = t - delay;
        place(k < 0.12 ? k / 0.12 : k < 0.75 ? 1 : Math.max(0, 1 - (k - 0.75) / 0.35));
        ann.material.opacity = Math.max(0, 0.35 - k * 0.3);
        if (k > 1.1) { this.kill(); return false; }
        return true;
      }
    });
  }

  /* ---------- tema ---------- */
  function glacierTheme(M) {
    glClearFx();
    const snowTex = canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#c9d5e3'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) { const v = rand(-1, 1); g.fillStyle = v > 0 ? `rgba(255,255,255,${rand(0.08, 0.22)})` : `rgba(90,120,170,${rand(0.05, 0.13)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(20, 70), rand(10, 34), rand(0, 3), 0, TAU); g.fill(); }
      g.lineCap = 'round';
      for (let i = 0; i < 70; i++) { const y = rand(0, h), x = rand(-40, w), L = rand(60, 180), a = rand(6, 14); g.strokeStyle = `rgba(110,140,190,${rand(0.08, 0.16)})`; g.lineWidth = rand(2, 4); g.beginPath(); g.moveTo(x, y); for (let k = 1; k <= 12; k++) g.lineTo(x + L * k / 12, y + Math.sin(k * 0.9 + x) * a * 0.3); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 2); for (let k = 1; k <= 12; k++) g.lineTo(x + L * k / 12, y - 2 + Math.sin(k * 0.9 + x) * a * 0.3); g.stroke(); }
      for (let i = 0; i < 26; i++) { let x = rand(0, w), y = rand(0, h); const a = rand(0, TAU); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(80,100,140,.14)'; g.beginPath(); g.ellipse(x + (k % 2 ? 5 : -5) * Math.cos(a), y + (k % 2 ? 5 : -5) * Math.sin(a), 4, 6, a, 0, TAU); g.fill(); x += Math.sin(a) * 16; y -= Math.cos(a) * 16; } }
      for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < 0.6 ? 'rgba(255,255,255,.55)' : 'rgba(150,190,255,.4)'; g.fillRect(rand(0, w), rand(0, h), 1.5, 1.5); }
    });
    const boss = M.rooms.find(r => r.t === 'boss');
    const edge = (x, z) => { let n = 0; for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) if (!isFloor(x + di - 1, z + dj - 1) || !isFloor(x + di, z + dj)) n++; return n / 25; };
    buildFloor(new THREE.MeshStandardMaterial({ map: snowTex, roughness: 0.92, vertexColors: true }), 9, (x, z) => {
      const e = edge(x, z), b = (x > boss.x && x < boss.x + boss.w && z > boss.z && z < boss.z + boss.h) ? 0.84 : 1;
      return [(0.84 + 0.26 * e) * b, (0.88 + 0.24 * e) * b, (0.96 + 0.16 * e) * (b < 1 ? 1.06 : 1)];
    });
    const wallT = canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#2c3648'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { g.fillStyle = `hsl(${rand(205, 225)},${rand(12, 24)}%,${rand(20, 36)}%)`; const x = rand(0, w), y = rand(0, h), r = rand(6, 18); g.beginPath(); g.moveTo(x + r, y); for (let a = 1; a < 6; a++) g.lineTo(x + Math.cos(a / 6 * TAU) * r * rand(0.6, 1), y + Math.sin(a / 6 * TAU) * r * rand(0.6, 1)); g.fill(); }
      for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(160,225,255,${rand(0.35, 0.6)})`; g.lineWidth = rand(2, 5); g.beginPath(); let x = rand(0, w); g.moveTo(x, 0); for (let y = 0; y <= h; y += 16) { x += rand(-6, 6); g.lineTo(x, y); } g.stroke(); }
      for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(240,248,255,.55)'; g.fillRect(rand(0, w), rand(0, h * 0.25), rand(4, 14), rand(2, 4)); }
    });
    const wcells = buildWalls(wallT, 0xf2f7ff, 3.2, 0.8);
    const [bx0, bz0, bx1, bz1] = M.bounds;
    const gtex = snowTex.clone(); gtex.needsUpdate = true; gtex.repeat.set((bx1 - bx0 + 70) / 12, (bz1 - bz0 + 70) / 12);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(bx1 - bx0 + 70, bz1 - bz0 + 70), new THREE.MeshStandardMaterial({ map: gtex, color: 0xf6f9ff, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set((bx0 + bx1) / 2, -0.04, (bz0 + bz1) / 2); ground.receiveShadow = true; roomGroup.add(ground);
    autoTorches({ color: 0xa8dcff, y: 2.3, step: 10, flame: false, base: 13, stand: false });

    const Bt = glBatch();
    const snowM = std(0xf4f8ff, { roughness: 1 }), rockM = std(0x4a5468, { roughness: 0.95, flatShading: true }), rockM2 = std(0x5e6a80, { roughness: 0.95, flatShading: true });
    const iceM = std(0xbfeeff, { emissive: 0x2a8aff, emissiveIntensity: 0.55, roughness: 0.08, metalness: 0.1, flatShading: true, transparent: true, opacity: 0.88 });
    const iceM2 = std(0xe6fbff, { emissive: 0x4ab8ff, emissiveIntensity: 0.4, roughness: 0.1, flatShading: true });
    const boneM = std(0xe8dcc0, { roughness: 0.8 }), trunkM = std(0x3a2a22), pineM = std(0x24402e, { flatShading: true, roughness: 0.95 }), pineM2 = std(0x2e5038, { flatShading: true, roughness: 0.95 });
    const robeM = std(0x3b1f5a), hoodM = std(0x24123a);
    const sphere = G('glSph', () => new THREE.SphereGeometry(1, 10, 6)), dodec = G('rimRock', () => new THREE.DodecahedronGeometry(1)), octa = G('cryO', () => new THREE.OctahedronGeometry(1));
    const cone6 = G('glCone6', () => new THREE.ConeGeometry(1, 1, 7)), cyl = G('glCyl', () => new THREE.CylinderGeometry(1, 1, 1, 7));
    const looseBones = [], drifts = [], rocks = [], rockCaps = [], icicles = [], crysA = [], crysB = [], trunks = [], pinesA = [], pinesB = [], pineSnow = [];

    /* neve funda contra as paredes */
    wcells.forEach(([i, j], k) => {
      if (k % 2) return;
      const fl = [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([a, b]) => isFloor(i + a, j + b));
      if (!fl) return;
      const s = sr(0.9, 1.7); drifts.push([i + 0.5 + sr(-0.3, 0.3), 0, j + 0.5 + sr(-0.3, 0.3), sr(0, 3), s, sr(0.35, 0.7), s * sr(0.8, 1.2)]);
    });
    /* estalactites de gelo nas paredes do norte (viradas para a câmera) */
    for (const r of [...M.rooms, ...M.cors]) for (let x = r.x + 0.3; x < r.x + r.w - 0.2; x += sr(0.35, 0.7)) {
      if (isFloor(Math.floor(x), r.z - 1)) continue;
      const L = sr(0.35, 1.3); icicles.push([x, 3.2 - L / 2, r.z + 0.06, 0, sr(0.07, 0.14), L, sr(0.07, 0.14), Math.PI, 0]);
    }
    /* pinheiros nevados e rochas fora das salas */
    const g = M.g, wset = new Set(wcells.map(c => c[0] + ',' + c[1]));
    const pine = (x, z, s, obs) => {
      const h = 0.9 * s; trunks.push([x, h / 2, z, 0, 0.18 * s, h, 0.18 * s]);
      for (let k = 0; k < 3; k++) { const y = h + k * 0.95 * s, rr = (1.35 - k * 0.33) * s, hh = 1.6 * s; (k % 2 ? pinesB : pinesA).push([x, y + hh / 2, z, sr(0, 3), rr, hh, rr]); pineSnow.push([x, y + hh * 0.72, z, sr(0, 3), rr * 0.55, hh * 0.42, rr * 0.55]); }
      if (obs) addObs(x, z, 0.55 * s);
    };
    for (let b = 0; b < g.h; b++) for (let a = 0; a < g.w; a++) {
      const i = a + g.x0, j = b + g.z0;
      if (isFloor(i, j) || wset.has(i + ',' + j) || srand() > 0.3) continue;
      let near = 99; for (let dj = -6; dj <= 6; dj++) for (let di = -6; di <= 6; di++) if (isFloor(i + di, j + dj)) near = Math.min(near, Math.max(Math.abs(di), Math.abs(dj)));
      if (near < 2 || near > 6) continue;
      let front = false; for (let k = 1; k <= 7; k++) if (isFloor(i, j - k) || isFloor(i - 1, j - k) || isFloor(i + 1, j - k)) { front = true; break; }
      const x = i + sr(0.1, 0.9), z = j + sr(0.1, 0.9);
      if (front) { if (srand() < 0.25) { const s = sr(0.5, 1); rocks.push([x, 0.1, z, sr(0, 3), s, s * 0.55, s]); rockCaps.push([x, 0.1 + s * 0.42, z, sr(0, 3), s * 0.85, s * 0.3, s * 0.85]); } continue; }
      if (srand() < 0.8) pine(x, z, sr(0.9, 1.5), false);
      else { const s = sr(0.8, 1.6); rocks.push([x, 0.2, z, sr(0, 3), s, s * 0.75, s]); rockCaps.push([x, 0.2 + s * 0.6, z, sr(0, 3), s * 0.85, s * 0.32, s * 0.85]); }
    }
    /* cristais de gelo que brilham (as luzes do mapa) */
    const crystal = (x, z, s = 1, obs = true) => {
      const n = 3 + Math.floor(sr(0, 3));
      for (let k = 0; k < n; k++) { const a = sr(0, TAU), d = k ? sr(0.25, 0.65) * s : 0, h = (k ? sr(0.8, 1.5) : sr(1.6, 2.4)) * s, rr = sr(0.2, 0.32) * s; (k % 2 ? crysB : crysA).push([x + Math.sin(a) * d, h * 0.45, z + Math.cos(a) * d, sr(0, 3), rr, h * 0.55, rr, Math.cos(a) * 0.3, -Math.sin(a) * 0.3]); }
      drifts.push([x, 0, z, 0, 0.9 * s, 0.3 * s, 0.9 * s]);
      if (obs) addObs(x, z, 0.8 * s);
    };
    for (const s of M.spots) crystal(s.x, s.z, 0.5, false);
    const boulder = (x, z, s) => { rocks.push([x, 0.25 * s, z, sr(0, 3), s, s * 0.8, s]); rockCaps.push([x, 0.25 * s + s * 0.62, z, sr(0, 3), s * 0.82, s * 0.3, s * 0.82]); addObs(x, z, 0.9 * s); };

    /* placas de gelo azul translúcido no chão (escorregam) */
    const iceTex = canvasTex(256, 256, (g2, w, h) => {
      const gr = g2.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#6ec4f0'); gr.addColorStop(0.5, '#9adcff'); gr.addColorStop(1, '#5ab0e8'); g2.fillStyle = gr; g2.fillRect(0, 0, w, h);
      for (let i = 0; i < 30; i++) { g2.fillStyle = `rgba(255,255,255,${rand(0.05, 0.16)})`; g2.beginPath(); g2.ellipse(rand(0, w), rand(0, h), rand(10, 40), rand(4, 12), rand(0, 3), 0, TAU); g2.fill(); }
      g2.lineCap = 'round';
      for (let i = 0; i < 14; i++) { let x = rand(0, w), y = rand(0, h); g2.strokeStyle = `rgba(240,252,255,${rand(0.4, 0.8)})`; g2.lineWidth = rand(0.8, 2); g2.beginPath(); g2.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rand(-26, 26); y += rand(-26, 26); g2.lineTo(x, y); } g2.stroke(); }
      for (let i = 0; i < 160; i++) { g2.fillStyle = 'rgba(255,255,255,.8)'; g2.fillRect(rand(0, w), rand(0, h), 1.2, 1.2); }
    });
    const icePlateM = new THREE.MeshStandardMaterial({ map: iceTex, color: 0xcfefff, emissive: 0x1a6ab0, emissiveIntensity: 0.35, roughness: 0.05, metalness: 0.25, transparent: true, opacity: 0.86, depthWrite: false });
    const sheens = [];
    const icePlate = (x0, z0, x1, z1) => {
      const sh = new THREE.Shape(), pts = [], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rx = (x1 - x0) / 2, rz = (z1 - z0) / 2;
      for (let k = 0; k < 22; k++) { const a = k / 22 * TAU, c = Math.cos(a), s = Math.sin(a), p = 4, f = 1 / Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), 1 / p), j = sr(0.9, 1.08); pts.push([c * f * rx * j, s * f * rz * j]); }
      sh.moveTo(pts[0][0], -pts[0][1]); for (const [a, b] of pts.slice(1)) sh.lineTo(a, -b);
      const ge = new THREE.ShapeGeometry(sh); ge.rotateX(-Math.PI / 2);
      const uv = ge.attributes.uv, ps = ge.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, (ps.getX(k) + cx) / 6, (ps.getZ(k) + cz) / 6);
      const m = new THREE.Mesh(ge, icePlateM); m.position.set(cx, 0.03, cz); m.receiveShadow = true; roomGroup.add(m);
      hazArea('ice', { rect: [x0 + 0.5, z0 + 0.5, x1 - 0.5, z1 - 0.5] }, m);
      sheens.push([x0, z0, x1, z1]);
    };

    /* tendas, fogueiras e bandeiras da Ordem */
    const clothTex = canvasTex(128, 128, (g2, w, h) => {
      g2.fillStyle = '#7a6448'; g2.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) { g2.fillStyle = `hsl(${rand(25, 40)},${rand(20, 35)}%,${rand(28, 44)}%)`; g2.fillRect(rand(0, w), rand(0, h), rand(20, 50), rand(20, 50)); }
      g2.strokeStyle = 'rgba(40,28,18,.6)'; g2.lineWidth = 2; for (let i = 0; i < 6; i++) { g2.beginPath(); const y = rand(0, h); g2.moveTo(0, y); g2.lineTo(w, y + rand(-10, 10)); g2.stroke(); }
      g2.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 5; i++) { g2.beginPath(); g2.ellipse(rand(10, w - 10), rand(30, h - 10), rand(5, 14), rand(4, 10), rand(0, 3), 0, TAU); g2.fill(); }
    });
    const clothM = new THREE.MeshStandardMaterial({ map: clothTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 });
    const tentGeo = G('glTent', () => new THREE.ConeGeometry(1.7, 2.1, 4, 1, true));
    const tent = (x, z, ry, s = 1, fallen = false) => {
      const root = glNode(null, x, 0, z, 0, ry, 0, s); root.updateMatrixWorld();
      if (fallen) { const o = glNode(root, 0, 0.45, 0, 0.15, Math.PI / 4, 0.1, 1, 0.42, 1); root.updateMatrixWorld(true); Bt.put('tent', tentGeo, clothM, o); }
      else {
        const o = glNode(root, 0, 1.05, 0, 0, Math.PI / 4, 0); root.updateMatrixWorld(true); Bt.put('tent', tentGeo, clothM, o);
        const p = glNode(root, 0, 1.3, 0, 0, 0, 0, 0.05, 2.6, 0.05); root.updateMatrixWorld(true); Bt.put('pole', cyl, trunkM, p);
        const sn = glNode(root, 0, 1.75, 0, 0, Math.PI / 4, 0, 0.75, 0.7, 0.75); root.updateMatrixWorld(true); Bt.put('tentSnow', G('glTentS', () => new THREE.ConeGeometry(1, 1, 4)), snowM, sn);
      }
      drifts.push([x + sr(-1, 1) * s, 0, z + 1.2 * s, 0, 1.2 * s, 0.35, 0.8 * s]);
      addObs(x, z, 1.25 * s);
    };
    const crates = [], stones = [], logs = [];
    const camp = (x, z) => {
      for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; stones.push([x + Math.sin(a) * 0.75, 0.1, z + Math.cos(a) * 0.75, sr(0, 3), 0.22, 0.16, 0.22]); }
      for (let k = 0; k < 3; k++) logs.push([x, 0.12, z, k * 1.1, 0.09, 1.1, 0.09, Math.PI / 2, 0]);
      drifts.push([x, 0, z, 0, 0.5, 0.12, 0.5]);
      addObs(x, z, 0.85);
    };
    const crate = (x, z, s = 1) => { crates.push([x, 0.35 * s, z, sr(0, 3), 0.7 * s, 0.7 * s, 0.7 * s]); drifts.push([x, 0.62 * s, z, 0, 0.42 * s, 0.12, 0.42 * s]); addObs(x, z, 0.5 * s); };
    const flagTex = canvasTex(128, 256, (g2, w, h) => {
      g2.fillStyle = '#3e1a5a'; g2.fillRect(0, 0, w, h);
      g2.fillStyle = '#c9a24a'; g2.fillRect(0, 0, w, 10); g2.fillRect(0, 0, 8, h); g2.fillRect(w - 8, 0, 8, h);
      const cx = w / 2, cy = 96;
      g2.strokeStyle = '#e0b84a'; g2.lineWidth = 3; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; g2.beginPath(); g2.moveTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30); g2.lineTo(cx + Math.cos(a) * (k % 2 ? 40 : 48), cy + Math.sin(a) * (k % 2 ? 40 : 48)); g2.stroke(); }
      g2.fillStyle = '#c070ff'; g2.beginPath(); g2.arc(cx, cy, 30, 0, TAU); g2.fill(); g2.fillStyle = '#08040c'; g2.beginPath(); g2.arc(cx, cy, 26, 0, TAU); g2.fill();
      g2.globalCompositeOperation = 'destination-out';
      g2.beginPath(); g2.moveTo(0, h); for (let x = 0; x <= w; x += 12) g2.lineTo(x, h - rand(18, 70)); g2.lineTo(w, h); g2.fill();
      for (let i = 0; i < 4; i++) { g2.beginPath(); g2.ellipse(rand(16, w - 16), rand(140, 200), rand(4, 10), rand(6, 14), rand(0, 3), 0, TAU); g2.fill(); }
      g2.beginPath(); g2.moveTo(w, 120); g2.lineTo(w - 30, 150); g2.lineTo(w, 175); g2.fill();
    });
    const flagM = new THREE.MeshStandardMaterial({ map: flagTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
    const flags = [], poles = [], poleTops = [];
    const flag = (x, z, tilt = 0) => { poles.push([x, 1.75, z, 0, 0.06, 3.5, 0.06, 0, tilt]); poleTops.push([x - Math.sin(tilt) * 1.75, 3.5, z, 0, 0.11]); flags.push({ x: x - Math.sin(tilt) * 1.7, z, ph: sr(0, 6), base: sr(-0.4, 0.4) }); drifts.push([x, 0, z, 0, 0.55, 0.25, 0.55]); addObs(x, z, 0.25); };
    /* ossos de mamute */
    const tuskG = G('glTusk', () => new THREE.TorusGeometry(1.25, 0.13, 6, 14, Math.PI * 0.85)), ribG = G('glRib', () => new THREE.TorusGeometry(1.1, 0.08, 5, 12, Math.PI * 0.95));
    const mammoth = (x, z, ry, s = 1) => {
      const root = glNode(null, x, 0, z, 0, ry, 0, s);
      const parts2 = [];
      parts2.push(['bone', sphere, boneM, glNode(root, 0, 0.75, 2.4, 0.2, 0, 0, 0.8, 0.7, 0.95)]);
      for (const sd of [-1, 1]) parts2.push(['tusk', tuskG, boneM, glNode(root, sd * 0.5, 1.2, 2.9, 0, -Math.PI / 2 + sd * 0.25, -Math.PI / 2, 0.8, 0.8, 0.8)]);
      parts2.push(['spine', cyl, boneM, glNode(root, 0, 0.3, 0.2, Math.PI / 2, 0, 0, 0.16, 4.2, 0.16)]);
      for (let k = 0; k < 7; k++) parts2.push(['rib', ribG, boneM, glNode(root, 0, -0.15, 1.5 - k * 0.5, 0, 0, Math.PI * 0.025, 1 - Math.abs(k - 3) * 0.08)]);
      for (let k = 0; k < 4; k++) parts2.push(['bone', sphere, boneM, glNode(root, sr(-1.4, 1.4), 0.08, sr(-2.4, 0.6), 0, sr(0, 3), 0, 0.12, 0.1, 0.5)]);
      root.updateMatrixWorld(true);
      for (const [k, ge, m, o] of parts2) Bt.put(k === 'bone' || k === 'spine' ? 'bone' + k : k, ge, m, o);
      drifts.push([x, 0, z, ry, 2.2 * s, 0.25, 3 * s]);
      const ca = Math.cos(ry), sa = Math.sin(ry);
      addObs(x + sa * 2.4 * s, z + ca * 2.4 * s, 0.9 * s); addObs(x, z, 1.1 * s); addObs(x - sa * 1.2 * s, z - ca * 1.2 * s, 1.0 * s);
    };

    for (const r of M.rooms) {
      const X = f => r.x + r.w * f, Z = f => r.z + r.h * f;
      if (r.id === 'g0') {
        tent(X(0.14), Z(0.32), 0.3); tent(X(0.86), Z(0.36), -0.2, 1.05); tent(X(0.82), Z(0.82), 0.6, 0.8, true);
        camp(X(0.3), Z(0.7)); crate(X(0.12), Z(0.75)); crate(X(0.17), Z(0.85), 0.8); crate(X(0.65), Z(0.88), 0.9);
        flag(X(0.24), Z(0.22), 0.2); flag(X(0.76), Z(0.2), -0.35);
      }
      if (r.id === 'g1') {
        for (const [fx, fz, s] of [[0.2, 0.3, 1.2], [0.8, 0.28, 1.3], [0.32, 0.74, 1.0], [0.7, 0.76, 1.1]]) pine(X(fx), Z(fz), s, true);
        boulder(X(0.08), Z(0.55), 1.1); boulder(X(0.92), Z(0.6), 1.2);
        icePlate(X(0.38), Z(0.28), X(0.62), Z(0.55)); icePlate(X(0.06), Z(0.78), X(0.24), Z(0.95));
        tent(X(0.9), Z(0.88), 0.4, 0.8, true); flag(X(0.75), Z(0.88), 0.5); mammoth(X(0.14), Z(0.1) + 1.2, Math.PI / 2, 0.6);
      }
      if (r.id === 'g2') {
        fountain(X(0.5), Z(0.52), 0x9ae8ff); lightShaft(X(0.5), Z(0.52), 3.6, 0xeaf6ff, 0.1);
        tent(X(0.13), Z(0.2), 0.5, 0.9); tent(X(0.87), Z(0.2), -0.5, 0.9);
        camp(X(0.2), Z(0.78)); crate(X(0.82), Z(0.8)); crate(X(0.88), Z(0.72), 0.75);
        crystal(X(0.3), Z(0.2), 0.9); crystal(X(0.7), Z(0.2), 0.9);
        flag(X(0.25), Z(0.9), -0.2);
      }
      if (r.id === 'g3') {
        mammoth(X(0.28), Z(0.32), 0.7, 1); mammoth(X(0.72), Z(0.7), -2.3, 1.1);
        icePlate(X(0.55), Z(0.18), X(0.88), Z(0.42)); icePlate(X(0.1), Z(0.6), X(0.42), Z(0.86));
        crystal(X(0.85), Z(0.12), 1); boulder(X(0.12), Z(0.12), 1); boulder(X(0.9), Z(0.9), 1.1);
        flag(X(0.48), Z(0.92), 0.6);
        for (let k = 0; k < 26; k++) { const x = X(sr(0.08, 0.92)), z = Z(sr(0.08, 0.92)); if (nearDoor(r, x, z, 3.5) || blocked(x, z, 0.3)) continue; looseBones.push([x, 0.06, z, sr(0, 3), 0.07, sr(0.4, 0.9), 0.07, Math.PI / 2, 0]); }
      }
      if (r.id === 'g4') {
        icePlate(X(0.12), Z(0.16), X(0.88), Z(0.84));
        for (const [fx, fz, s] of [[0.25, 0.3, 1.1], [0.72, 0.28, 0.9], [0.3, 0.72, 0.9], [0.75, 0.7, 1.2]]) crystal(X(fx), Z(fz), s);
        boulder(X(0.07), Z(0.15), 1); boulder(X(0.94), Z(0.85), 0.9);
        const holes = [[0.5, 0.46], [0.4, 0.56], [0.6, 0.6]];
        for (const [fx, fz] of holes) { const d = new THREE.Mesh(discGeo(), BM(0x0a2a4a)); d.scale.setScalar(0.55); d.position.set(X(fx), 0.04, Z(fz)); roomGroup.add(d); }
        tent(X(0.92), Z(0.9), 0.2, 0.7, true); crate(X(0.08), Z(0.9));
      }
      if (r.id === 'g5') {
        /* coroa de Hrimgar: paredão de gelo, trono e cultistas congelados */
        for (let k = 0; k < 16; k++) { const x = X(0.08 + k * 0.84 / 15), h = sr(2.5, 4.8); crysA.push([x, h * 0.45, r.z + sr(0.3, 0.9), sr(0, 3), sr(0.5, 0.85), h * 0.6, sr(0.5, 0.85), sr(-0.2, 0.2), sr(-0.25, 0.25)]); }
        const th = new THREE.Mesh(G('glThrone', () => new THREE.BoxGeometry(4.2, 1.4, 2.2)), iceM); th.position.set(X(0.5), 0.7, r.z + 1.8); rAdd(th);
        const tb = new THREE.Mesh(G('glThroneB', () => new THREE.BoxGeometry(4.2, 5, 0.9)), iceM); tb.position.set(X(0.5), 2.5, r.z + 0.6); rAdd(tb);
        for (const s of [-1, 1]) { const sp = new THREE.Mesh(G('glThrS', () => new THREE.ConeGeometry(0.5, 2.6, 6)), iceM2); sp.position.set(X(0.5) + s * 1.8, 5.6, r.z + 0.6); rAdd(sp); }
        addObs(X(0.5), r.z + 1.6, 2.1);
        for (const [fx, fz, ry] of [[0.1, 0.22, 0.6], [0.9, 0.24, -0.5], [0.12, 0.84, 2.6]]) {
          const root = glNode(null, X(fx), 0.05, Z(fz), 0.1, ry, -0.08);
          const pr = [['fcRobe', G('cRobe', () => new THREE.ConeGeometry(0.5, 1.6, 12)), robeM, glNode(root, 0, 0.8, 0)], ['fcHood', G('cHood', () => new THREE.SphereGeometry(0.29, 12, 10)), hoodM, glNode(root, 0, 1.66, 0)],
            ['fcArm', cyl, robeM, glNode(root, 0.38, 1.35, 0.18, -0.4, 0, -0.9, 0.08, 0.7, 0.08)], ['fcEye', G('cEye', () => new THREE.SphereGeometry(0.045, 6, 6)), BM(0x7a3aa0), glNode(root, -0.07, 1.66, 0.27)], ['fcEye', G('cEye', () => new THREE.SphereGeometry(0.045, 6, 6)), BM(0x7a3aa0), glNode(root, 0.07, 1.66, 0.27)]];
          root.updateMatrixWorld(true); for (const [k, ge, m, o] of pr) Bt.put(k, ge, m, o);
          const blk = new THREE.Mesh(G('glBlock', () => new THREE.BoxGeometry(1.35, 2.4, 1.35)), iceM); blk.position.set(X(fx), 1.2, Z(fz)); blk.rotation.y = ry + 0.3; rAdd(blk); addObs(X(fx), Z(fz), 1.0);
        }
        mammoth(X(0.82), Z(0.8), 2.6, 0.9);
        for (const [fx, fz] of [[0.25, 0.4], [0.75, 0.42], [0.3, 0.72]]) boulder(X(fx), Z(fz), 0.9);
        icePlate(X(0.38), Z(0.55), X(0.62), Z(0.9)); icePlate(X(0.04), Z(0.42), X(0.18), Z(0.66)); icePlate(X(0.82), Z(0.4), X(0.96), Z(0.64));
        flag(X(0.3), r.z + 1.2, 0.15); flag(X(0.7), r.z + 1.2, -0.25);
        MAP.spots.push({ x: X(0.5), y: 3, z: r.z + 2.6, color: 0x7fd0ff, base: 26, flame: false });
      }
      wallScatter(r, r.t === 'start' ? 6 : 12, (x, z) => {
        const s = sr(0.25, 0.6); rocks.push([x, 0.06, z, sr(0, 3), s, s * 0.6, s]); rockCaps.push([x, 0.06 + s * 0.45, z, sr(0, 3), s * 0.85, s * 0.28, s * 0.85]);
        if (srand() < 0.5) drifts.push([x + sr(-0.5, 0.5), 0, z + sr(-0.5, 0.5), sr(0, 3), sr(0.6, 1.1), sr(0.2, 0.4), sr(0.6, 1.1)]);
        if (srand() < 0.2) icicles.push([x, 0.3, z, sr(0, 3), 0.12, 0.7, 0.12]);
      });
    }
    inst(sphere, snowM, drifts, false); inst(cyl, boneM, looseBones, false);
    inst(dodec, rockM, rocks); inst(dodec, snowM, rockCaps, false);
    inst(G('glIcicle', () => new THREE.ConeGeometry(1, 1, 5)), iceM2, icicles, false);
    inst(octa, iceM, crysA); inst(octa, iceM2, crysB);
    inst(cyl, trunkM, trunks); inst(cone6, pineM, pinesA); inst(cone6, pineM2, pinesB); inst(cone6, snowM, pineSnow, false);
    inst(G('glCrate', () => new THREE.BoxGeometry(1, 1, 1)), std(0x6a4a30, { roughness: 0.9 }), crates);
    inst(dodec, rockM2, stones, false); inst(cyl, std(0x1e1612), logs, false);
    inst(cyl, std(0x2a2220, { metalness: 0.3 }), poles); inst(sphere, std(0xc9a24a, { metalness: 0.7, roughness: 0.3 }), poleTops, false);
    const flagIM = inst(G('glFlag', () => { const ge = new THREE.PlaneGeometry(1.1, 1.9); ge.translate(0.55, -0.95, 0); return ge; }), flagM, flags.map(f => [f.x, 3.4, f.z, f.base]), true);
    Bt.flush();

    /* ---------- nevasca ---------- */
    const ui = glacierUI();
    glStorm = { st: 'idle', t: 10, dx: 1, dz: 0 };
    const dmy = new THREE.Object3D();
    return dt => {
      icePlateM.emissiveIntensity = 0.3 + 0.08 * Math.sin(S.clock * 1.3);
      iceM.emissiveIntensity = 0.5 + 0.12 * Math.sin(S.clock * 1.7);
      /* bandeiras balançando (mais forte na nevasca) */
      if (flagIM) {
        const blow = glStorm.st === 'blow' ? 1 : glStorm.st === 'warn' ? 0.4 : 0, wa = Math.atan2(glStorm.dx, glStorm.dz) - Math.PI / 2;
        flags.forEach((f, i) => { if (Math.abs(f.x - camTarget.x) > 30 || Math.abs(f.z - camTarget.z) > 24) return; dmy.position.set(f.x, 3.4, f.z); dmy.rotation.set(0, f.base * (1 - blow) + wa * blow + Math.sin(S.clock * (2.2 + blow * 5) + f.ph) * (0.25 + blow * 0.15), 0); dmy.scale.set(1, 1, 1); dmy.updateMatrix(); flagIM.setMatrixAt(i, dmy.matrix); });
        flagIM.instanceMatrix.needsUpdate = true;
      }
      /* neve caindo e brilho no gelo */
      if (Math.random() < dt * 22) emit(camTarget.x + rand(-20, 20), rand(6, 10), camTarget.z + rand(-16, 10), 0xffffff, 1, { speed: 0.35, up: 1.6, down: true, life: 4.5, size: 0.28, grav: 0 });
      if (Math.random() < dt * 4) for (const [x0, z0, x1, z1] of sheens) if (Math.abs((x0 + x1) / 2 - camTarget.x) < 24 && Math.abs((z0 + z1) / 2 - camTarget.z) < 18) { emit(rand(x0 + 1, x1 - 1), 0.1, rand(z0 + 1, z1 - 1), 0xeaffff, 1, { speed: 0, up: 0.3, life: 0.5, size: 0.35, grav: 0 }); break; }
      for (let i = glFx.length - 1; i >= 0; i--) if (!glFx[i].upd(dt)) glFx.splice(i, 1);
      if (S.mode !== 'play' || S.state === 'trans' || S.endT > 0) return;
      const st = glStorm; st.t -= dt;
      if (st.st === 'idle') {
        if (st.t <= 0) {
          const opts = [[1, 0], [-1, 0], [0.92, 0.38], [-0.92, 0.38], [0.92, -0.38], [-0.92, -0.38]], o = opts[Math.floor(Math.random() * opts.length)];
          st.dx = o[0]; st.dz = o[1]; st.st = 'warn'; st.t = 2.4;
          const from = st.dx > 0 ? 'do oeste' : 'do leste', arrow = st.dx > 0 ? '→' : '←';
          ui.w.innerHTML = ''; ui.w.append(`${arrow} Nevasca ${from} ${arrow}`); const sm = document.createElement('small'); sm.textContent = 'O vento vai empurrar todo mundo'; ui.w.appendChild(sm);
          glRestart(ui.w, 'go');
          hint('gl_storm', 'Dica: a nevasca empurra todos na direção do vento. Cuidado com o gelo e com os inimigos atrás de vocês.');
        }
      } else if (st.st === 'warn') {
        if (Math.random() < dt * 30) glacierWindP(camTarget.x - st.dx * 22 + rand(-4, 4), rand(0.5, 4), camTarget.z + rand(-14, 12) - st.dz * 10, st.dx * 9, st.dz * 9, 0xeaf6ff, 2.2, 0.35);
        if (st.t <= 0) { st.st = 'blow'; st.t = 5.5; ui.f.style.setProperty('--d', '5.5s'); glRestart(ui.f, 'go'); shake(0.15); }
      } else {
        const PUSH = 3.3;
        for (const pl of players) { if (pl.dead || pl.leap) continue; pl.kb.x += st.dx * PUSH * 9 * dt; pl.kb.z += st.dz * PUSH * 9 * dt; }
        for (const e of enemies) { if (e.dead || e.spawnT > 0 || isBoss(e)) continue; e.kb.x += st.dx * 2 * 7 * dt; e.kb.z += st.dz * 2 * 7 * dt; }
        for (let k = 0; k < 7; k++) if (Math.random() < dt * 22) glacierWindP(camTarget.x - st.dx * 22 + rand(-6, 10) * st.dx, rand(0.3, 5), camTarget.z + rand(-15, 13) - st.dz * 12, st.dx * rand(16, 24), st.dz * rand(16, 24), Math.random() < 0.7 ? 0xffffff : 0xbfe6ff, rand(1.4, 2.2), rand(0.25, 0.5));
        if (st.t <= 0) { st.st = 'idle'; st.t = rand(12, 17); }
      }
    };
  }

  registerBiome({
    key: 'glacier',
    name: 'A Geleira', sub: 'O vento aqui corta como faca',
    light: GLACIER_L.base,
    spawnC: 0x9ae8ff, gateC: 0x8ad8ff,
    boss: 'hrimgar', bossReward: 'reliquia',
    heroLines: {
      kael: 'Gelo? Finalmente algo que eu posso derreter sem culpa.',
      nyra: 'Meus circuitos odeiam frio. Vamos subir rápido.',
      lira: 'O vento fala de tempestade. Fiquem perto de mim.',
      toran: 'Neve até o joelho. Ótimo dia para uma escalada.'
    },
    story: {
      intro: [['Narrador', 'A rota secreta do templo termina numa geleira. Lá no alto, o céu começa a escurecer.'], ['Batedor da Ordem', 'Deixem que subam. O gigante está com fome, e a nevasca não perdoa ninguém.']],
      boss: [['Hrimgar', 'Eu guardava esta montanha antes da Ordem nascer. Agora guardo o caminho do Sol Negro.']],
      outro: 'O gelo racha e o fragmento vira pó. Acima das nuvens, o Cume espera sob um sol negro.'
    },
    rooms: [
      { id: 'g0', n: 'Acampamento Abandonado', t: 'start', x: 40, z: 112, w: 20, h: 12, light: GLACIER_L.calm, lore: 'Tendas vazias e fogueiras apagadas. A Ordem acampou aqui e partiu com pressa.' },
      { id: 'g1', n: 'Encosta dos Lobos', t: 'combat', x: 30, z: 78, w: 40, h: 22, reward: 'poder', waves: [{ gl_lobo: 6 }, { gl_lobo: 4, gl_espirito: 2, gl_elemental: 2 }], lore: 'Uivos descem a encosta. Olhos azuis brilham entre os pinheiros.' },
      { id: 'g2', n: 'Refúgio dos Peregrinos', t: 'calm', x: 38, z: 50, w: 24, h: 16, light: GLACIER_L.calm, lore: 'Uma fonte que o gelo não alcança. As pegadas da Ordem se dividem em dois caminhos.' },
      { id: 'g3', n: 'Cemitério dos Mamutes', t: 'combat', x: 2, z: 44, w: 26, h: 26, reward: 'arma', waves: [{ gl_lobo: 4, gl_elemental: 3 }, { gl_yeti: 1, gl_lobo: 3, gl_espirito: 2 }], lore: 'Ossos gigantes saem da neve. Uma arma da Ordem ficou presa no gelo.' },
      { id: 'g4', n: 'Lago Congelado', t: 'combat', x: 72, z: 44, w: 26, h: 26, reward: 'runa', light: GLACIER_L.lake, waves: [{ gl_espirito: 3, gl_elemental: 3 }, { gl_yeti: 1, gl_espirito: 2, gl_elemental: 3 }], lore: 'Um lago inteiro virou espelho. Cada passo escorrega.' },
      { id: 'g5', n: 'Coroa de Hrimgar', t: 'boss', x: 28, z: 8, w: 44, h: 28, light: GLACIER_L.boss, lore: 'Um trono de gelo no topo da geleira. Cultistas congelados montam guarda para sempre.' }
    ],
    cors: [[48, 100, 4, 12], [48, 66, 4, 12], [28, 56, 10, 4], [62, 56, 10, 4], [12, 26, 4, 18], [16, 26, 12, 4], [84, 26, 4, 18], [72, 26, 12, 4]],
    theme: glacierTheme,
    enemies: {
      gl_lobo: { name: 'Lobo do Gelo', ai: 'melee', hp: 40, speed: 5.6, r: 0.55, h: 1.7, dmg: 11, atkCd: 0.85, wind: 0.28, build: glacierWolf, color: 0x8ad8ff },
      gl_yeti: { name: 'Yeti', ai: 'brute', hp: 300, speed: 2.3, r: 1.15, h: 3.6, dmg: 27, build: glacierYeti, color: 0xc8d8f0 },
      gl_espirito: { name: 'Espírito da Nevasca', ai: 'gl_espirito', hp: 44, speed: 3.3, r: 0.5, h: 2.2, dmg: 12, build: glacierSpirit, color: 0x9af0ff },
      gl_elemental: { name: 'Elemental de Gelo', ai: 'bomber', hp: 26, speed: 5.4, r: 0.45, h: 1.6, dmg: 17, chill: true, build: glacierElemental, color: 0xbff0ff }
    },
    ai: {
      gl_espirito(e, dt, c) {
        e.face = Math.atan2(c.ux, c.uz); e.atk -= dt * c.slow; e.t += dt;
        if (e.t > 2.4) { e.t = 0; e.strafe = -(e.strafe || 1); }
        if (e.wind > 0) {
          e.wind -= dt * c.slow; emit(e.pos.x + c.ux * 0.5, 1.3, e.pos.z + c.uz * 0.5, 0xdff6ff, 1, { speed: 0.6, up: 0.4, life: 0.35, size: 0.5, grav: 0 });
          if (e.wind <= 0) { const life = clamp(c.dist / 9 + 0.2, 0.5, 2.4); enemyShot(e, c.ux, c.uz, 9, e.T.dmg, 0xcff4ff, 0.4, { life, onEnd: glacierFrostEnd }); e.atk = rand(2.2, 3); }
          return;
        }
        let mx = 0, mz = 0; const s = e.strafe || 1;
        if (c.dist > 11) { mx = c.ux; mz = c.uz; } else if (c.dist < 6.5) { mx = -c.ux; mz = -c.uz; } else { mx = -c.uz * s * 0.7; mz = c.ux * s * 0.7; }
        moveE(e, mx, mz, e.T.speed * c.slow, dt);
        if (e.atk <= 0 && c.dist < 15) e.wind = 0.6;
      }
    },
    bosses: {
      hrimgar: {
        type: { name: 'Hrimgar, o Gigante de Gelo', hp: 2500, speed: 1.9, r: 1.9, h: 5.6, build: glacierHrimgar, color: ICE_C },
        def: {
          pools: [['gl_avalanche', 'slam', 'volley'], ['gl_avalanche', 'gl_espinhos', 'summon', 'ring'], ['gl_espinhos', 'gl_avalanche', 'charge', 'summon', 'ring']],
          summon: ['gl_lobo', 'gl_lobo', 'gl_elemental'], c1: 0x9ae8ff, c2: 0xe8f8ff, c3: 0x4ab8ff, keep: 5,
          intro: 'Hrimgar: Pequenos e quentes. Vou guardar vocês no gelo junto com os outros.',
          p2: 'Hrimgar: Montanha, desça sobre eles!',
          p3: 'Hrimgar: O fragmento canta no meu peito. EU SOU O INVERNO!',
          death: 'Hrimgar: O fragmento... quebrou... a neve... enfim... quieta...',
          tip: 'Dica: faixas azuis viram avalanche. Nos anéis de gelo, fiquem no espaço entre eles.'
        }
      }
    },
    bossPatterns: {
      gl_avalanche(e, ph, c) {
        const r = S.cur && S.cur.t === 'boss' ? S.cur : roomAt(e.pos.x, e.pos.z); if (!r) return BOSS.slam(e, ph, c, BOSSDEF.hrimgar);
        const lanes = []; for (let z = r.z + 2.2; z < r.z + r.h - 1.5; z += 3.4) lanes.push(z);
        const pz = P.pos.z, mine = lanes.reduce((b, z) => Math.abs(z - pz) < Math.abs(b - pz) ? z : b, lanes[0]);
        const pick = [mine], n = ph === 1 ? 2 : ph === 2 ? 3 : 4;
        for (const z of shuffle(lanes)) { if (pick.length >= n) break; if (!pick.includes(z)) pick.push(z); }
        const rounds = ph === 3 ? 2 : 1;
        pick.forEach((z, i) => {
          const dir = Math.random() < 0.5 ? 1 : -1, delay = 1.25 + (i % 2) * 0.35;
          glRumble(r, z, dir, delay); teleLine(r.x, z, 1, 0, r.w, 3.0, delay, 0x2a6aff, () => glBoulder(r, z, dir, ph));
        });
        if (rounds > 1) {
          const extra = shuffle(lanes.filter(z => !pick.includes(z))).slice(0, 2);
          extra.forEach(z => { const dir = Math.random() < 0.5 ? 1 : -1; glRumble(r, z, dir, 2.3); teleLine(r.x, z, 1, 0, r.w, 3.0, 2.3, 0x2a6aff, () => glBoulder(r, z, dir, ph)); });
        }
        e.slamT = 1; shake(0.25); emit(e.pos.x, 4, e.pos.z, 0xeaf6ff, 20, { speed: 4, up: 3, life: 0.8, size: 0.7 });
      },
      gl_espinhos(e, ph) {
        const cx = e.pos.x, cz = e.pos.z, radii = ph === 3 ? [3.6, 7.6, 11.6, 15.6] : [3.6, 7.6, 11.6];
        radii.forEach((R, k) => glSpikeRing(cx, cz, R, 0.95 + k * 0.42, 22));
        e.slamT = 1.2; shake(0.45); ringFx(cx, cz, 0x9ae8ff, 3, 0.4);
        emit(cx, 0.3, cz, 0xeaf6ff, 30, { speed: 6, up: 2, life: 0.6, size: 0.8 });
      }
    }
  });
})();
