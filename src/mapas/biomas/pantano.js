/* ---------- Pântano (capítulo 3): o brejo venenoso de Morga ---------- */
(() => {
  const SWAMP_LIGHT = [0xd0e0a8, 0x3a4228, 1.3, 0xf0e0b0, 1.95, 0x18221a];
  const SWAMP_CALM = [0xe8f0c0, 0x3a4228, 1.4, 0xfff0c0, 2.15, 0x1c2418];
  const SWAMP_NEST = [0xe0d098, 0x3a3018, 1.3, 0xf0d098, 1.95, 0x1c1a10];
  const SWAMP_BOSS = [0xd8c4ec, 0x3a3040, 1.35, 0xe0ccf4, 1.9, 0x180f1c];
  const GREEN = 0x9aff4a;

  /* ---------- modelos ---------- */
  function swampBuildFrog() {
    const g = new THREE.Group(), hop = new THREE.Group(); g.add(hop); g.userData.hop = hop;
    const skin = std(0x5a9a3a, { roughness: 0.5 }), belly = std(0xd8d890, { roughness: 0.6 }), dark = std(0x2a5a22, { roughness: 0.6 });
    const b = part(hop, G('swFrB', () => new THREE.SphereGeometry(0.7, 16, 12)), skin, 0, 0.62, -0.05); b.scale.set(1.1, 0.72, 1.15);
    const bl = part(hop, G('swFrBel', () => new THREE.SphereGeometry(0.55, 14, 10)), belly, 0, 0.45, 0.3); bl.scale.set(1.05, 0.6, 0.9);
    const hd = part(hop, G('swFrH', () => new THREE.SphereGeometry(0.5, 14, 10)), skin, 0, 0.82, 0.5); hd.scale.set(1.25, 0.6, 0.95);
    part(hop, G('swFrMouth', () => new THREE.BoxGeometry(0.9, 0.05, 0.05)), BM(0x2a0a10), 0, 0.68, 0.93);
    for (const s of [-1, 1]) {
      part(hop, G('swFrEyeB', () => new THREE.SphereGeometry(0.17, 10, 8)), skin, s * 0.3, 1.08, 0.55);
      part(hop, G('swFrEye', () => new THREE.SphereGeometry(0.11, 8, 8)), BM(0xffe040), s * 0.32, 1.12, 0.66);
      part(hop, G('swFrPup', () => new THREE.BoxGeometry(0.03, 0.12, 0.03)), BM(0x100808), s * 0.32, 1.12, 0.77);
      const bk = part(hop, gaitGeometry('leg','swFrLegB', () => new THREE.SphereGeometry(0.32, 10, 8)), skin, s * 0.62, 0.35, -0.35); bk.scale.set(0.7, 0.8, 1.4);
      const ft = part(hop, gaitGeometry('foot','swFrFoot', () => new THREE.BoxGeometry(0.3, 0.06, 0.5)), dark, s * 0.72, 0.04, 0.05); ft.rotation.y = s * 0.3;
      const fl = part(hop, gaitGeometry('leg','swFrLegF', () => new THREE.CylinderGeometry(0.08, 0.1, 0.5, 6)), skin, s * 0.48, 0.25, 0.62); fl.rotation.z = s * 0.3;
    }
    for (let k = 0; k < 6; k++) part(hop, G('swFrSpot', () => new THREE.SphereGeometry(0.1, 6, 5)), dark, Math.sin(k * 2.1) * 0.45, 0.98 - (k % 2) * 0.08, -0.4 + k * 0.1);
    g.scale.setScalar(1.15);
    return g;
  }
  function swampBuildCroc() {
    const g = new THREE.Group(), skin = std(0x41602e, { roughness: 0.7, flatShading: true }), belly = std(0x9a9a6a, { roughness: 0.8 }), tooth = std(0xf0ead0);
    part(g, G('swCrBody', () => new THREE.BoxGeometry(1.0, 0.55, 2.0)), skin, 0, 0.5, -0.1);
    part(g, G('swCrBelly', () => new THREE.BoxGeometry(0.9, 0.12, 1.8)), belly, 0, 0.24, -0.1);
    part(g, G('swCrHead', () => new THREE.BoxGeometry(0.8, 0.42, 0.7)), skin, 0, 0.58, 1.15);
    part(g, G('swCrSnout', () => new THREE.BoxGeometry(0.56, 0.24, 1.0)), skin, 0, 0.56, 1.9);
    const jaw = part(g, G('swCrJaw', () => new THREE.BoxGeometry(0.52, 0.14, 1.0)), belly, 0, 0.34, 1.82); jaw.rotation.x = 0.18;
    for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { const t = part(g, G('swCrTooth', () => new THREE.ConeGeometry(0.035, 0.14, 4)), tooth, s * 0.25, 0.42, 1.5 + k * 0.17); t.rotation.x = Math.PI; }
    for (const s of [-1, 1]) {
      part(g, G('swCrEyeB', () => new THREE.SphereGeometry(0.12, 8, 6)), skin, s * 0.25, 0.85, 1.05);
      part(g, G('swCrEye', () => new THREE.SphereGeometry(0.07, 6, 6)), BM(0xffd030), s * 0.27, 0.9, 1.13);
      for (const z of [-0.7, 0.6]) { const l = part(g, gaitGeometry('leg','swCrLeg', () => new THREE.BoxGeometry(0.22, 0.4, 0.3)), skin, s * 0.6, 0.2, z); l.rotation.z = s * 0.4; }
    }
    for (let k = 0; k < 7; k++) part(g, G('swCrRidge', () => new THREE.ConeGeometry(0.09, 0.22, 4)), skin, (k % 2 ? 0.2 : -0.2), 0.85, 0.7 - k * 0.27);
    const tail = part(g, G('swCrTail', () => new THREE.ConeGeometry(0.4, 2.0, 6)), skin, 0, 0.42, -2.0); tail.rotation.x = -Math.PI / 2; tail.scale.set(1, 1, 0.6);
    g.scale.setScalar(1.25);
    return g;
  }
  function swampBuildMosquito() {
    const g = new THREE.Group(), dark = std(0x2e2620, { roughness: 0.6 }), blood = std(0xa01818, { emissive: 0x801010, emissiveIntensity: 0.8, transparent: true, opacity: 0.85 });
    part(g, G('swMqTh', () => new THREE.SphereGeometry(0.2, 10, 8)), dark, 0, 1.1, 0.1);
    const ab = part(g, G('swMqAb', () => new THREE.SphereGeometry(0.22, 12, 8)), blood, 0, 1.05, -0.35); ab.scale.set(1, 0.9, 1.9);
    for (let k = 0; k < 3; k++) { const st = part(g, G('swMqStr', () => new THREE.TorusGeometry(0.2, 0.025, 4, 14)), dark, 0, 1.05, -0.2 - k * 0.16); st.scale.set(1, 0.9, 1); }
    part(g, G('swMqHead', () => new THREE.SphereGeometry(0.13, 8, 6)), dark, 0, 1.15, 0.36);
    for (const s of [-1, 1]) part(g, G('swMqEye', () => new THREE.SphereGeometry(0.07, 6, 6)), BM(0xff3020), s * 0.08, 1.19, 0.42);
    const pr = part(g, G('swMqProb', () => new THREE.CylinderGeometry(0.012, 0.02, 0.6, 4)), dark, 0, 1.08, 0.72); pr.rotation.x = Math.PI / 2 + 0.25;
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const l = part(g, G('swMqLeg', () => new THREE.CylinderGeometry(0.012, 0.012, 0.9, 4)), dark, s * 0.25, 0.75, 0.25 - k * 0.2); l.rotation.set((k - 1) * 0.3, 0, s * 0.6); }
    const wm = new THREE.MeshBasicMaterial({ color: 0xd8e8d0, transparent: true, opacity: 0.45, toneMapped: false, side: THREE.DoubleSide, depthWrite: false });
    g.userData.wings = [-1, 1].map(s => {
      const pv = new THREE.Group(); pv.position.set(s * 0.12, 1.25, 0.05); g.add(pv);
      const w = new THREE.Mesh(G('swMqWing', () => { const ge = new THREE.PlaneGeometry(0.75, 0.22); ge.rotateX(-Math.PI / 2); ge.translate(0.38, 0, -0.08); return ge; }), wm); w.scale.x = s; pv.add(w); return pv;
    });
    g.scale.setScalar(1.15);
    return g;
  }
  function swampBuildCultist() {
    const g = new THREE.Group(), robe = std(0x3e4a2a, { roughness: 1 }), rag = std(0x2a3220, { roughness: 1 }), bone = std(0xe0d8bc);
    const rb = part(g, G('swBxRobe', () => new THREE.ConeGeometry(0.55, 1.6, 9)), robe, 0, 0.8, 0); rb.rotation.x = 0.12;
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; const r = part(g, G('swBxRag', () => new THREE.ConeGeometry(0.1, 0.5, 4)), rag, Math.sin(a) * 0.48, 0.18, Math.cos(a) * 0.48); r.rotation.x = Math.PI; }
    part(g, G('swBxHood', () => new THREE.SphereGeometry(0.32, 10, 8)), rag, 0, 1.62, 0.05);
    const mask = part(g, G('swBxMask', () => new THREE.SphereGeometry(0.22, 10, 8)), bone, 0, 1.58, 0.22); mask.scale.set(0.9, 1.1, 0.7);
    for (const s of [-1, 1]) {
      part(g, G('swBxEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0xb8ff40), s * 0.08, 1.63, 0.37);
      const h = part(g, G('swBxHorn', () => new THREE.ConeGeometry(0.05, 0.5, 5)), bone, s * 0.24, 1.95, 0); h.rotation.z = -s * 0.6;
      const h2 = part(g, G('swBxHorn2', () => new THREE.ConeGeometry(0.03, 0.25, 4)), bone, s * 0.36, 2.05, 0.05); h2.rotation.z = -s * 1.2;
    }
    const st = part(g, G('swBxStaff', () => new THREE.CylinderGeometry(0.04, 0.05, 2.0, 5)), std(0x4a3220), 0.45, 1.0, 0.3); st.rotation.z = -0.1;
    g.userData.orb = part(g, G('swBxOrb', () => new THREE.SphereGeometry(0.14, 10, 8)), BM(0xb8ff40), 0.5, 1.15, 0.34);
    part(g, G('swBxCage', () => new THREE.TorusGeometry(0.16, 0.02, 4, 10)), std(0x2a2a20, { metalness: 0.6 }), 0.5, 2.0, 0.3);
    return g;
  }
  function swampBuildWitch() {
    const g = new THREE.Group();
    const robe = std(0x6a3a7a, { roughness: 0.9, emissive: 0x2a0a3a, emissiveIntensity: 0.4 }), robe2 = std(0x4a6a32, { roughness: 1 }), skin = std(0x8aa060, { roughness: 0.7 }), hair = std(0x9a9a8a, { roughness: 1 }), hat = std(0x3a2448, { roughness: 0.85 });
    part(g, G('swMgRobe', () => new THREE.ConeGeometry(1.5, 3.0, 14)), robe, 0, 1.5, 0);
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; const r = part(g, G('swMgRag', () => new THREE.ConeGeometry(0.22, 0.8, 4)), robe2, Math.sin(a) * 1.35, 0.3, Math.cos(a) * 1.35); r.rotation.x = Math.PI; }
    for (const [x, y, z, c] of [[0.5, 1.4, 1.05, 0x5a4a2a], [-0.6, 0.9, 1.15, 0x4a5a3a], [0.2, 2.2, 0.75, 0x5a3a2a]]) { const p = part(g, G('swMgPatch', () => new THREE.BoxGeometry(0.45, 0.4, 0.06)), std(c, { roughness: 1 }), x, y, z); p.rotation.set(-0.45, x * 0.4, 0.2); }
    const hunch = part(g, G('swMgHunch', () => new THREE.SphereGeometry(0.85, 14, 10)), robe, 0, 3.05, -0.35); hunch.scale.set(1.1, 0.8, 1);
    part(g, G('swMgShawl', () => new THREE.TorusGeometry(0.7, 0.22, 8, 18)), robe2, 0, 3.15, 0.05).rotation.x = Math.PI / 2 - 0.3;
    part(g, G('swMgHead', () => new THREE.SphereGeometry(0.5, 14, 12)), skin, 0, 3.55, 0.75);
    const nose = part(g, G('swMgNose', () => new THREE.ConeGeometry(0.11, 0.6, 6)), skin, 0, 3.45, 1.3); nose.rotation.x = Math.PI / 2 + 0.35;
    const chin = part(g, G('swMgChin', () => new THREE.ConeGeometry(0.12, 0.35, 6)), skin, 0, 3.08, 1.02); chin.rotation.x = Math.PI - 0.6;
    part(g, G('swMgMouth', () => new THREE.BoxGeometry(0.34, 0.05, 0.05)), BM(0x1a0a10), 0, 3.28, 1.2);
    part(g, G('swMgTooth', () => new THREE.BoxGeometry(0.06, 0.09, 0.03)), std(0xe8e0b0), 0.08, 3.25, 1.22);
    for (const [x, y, z] of [[0.25, 3.7, 1.15], [-0.3, 3.4, 1.15], [0.06, 3.57, 1.45]]) part(g, G('swMgWart', () => new THREE.SphereGeometry(0.05, 6, 5)), std(0x5a7a3a), x, y, z);
    g.userData.eyes = [-1, 1].map(s => part(g, G('swMgEye', () => new THREE.SphereGeometry(0.09, 8, 8)), BM(0xd8ff40), s * 0.19, 3.67, 1.18));
    for (let k = 0; k < 12; k++) { const a = (k / 11 - 0.5) * 3.6; const h = part(g, G('swMgHair', () => new THREE.ConeGeometry(0.1, 1.1, 4)), hair, Math.sin(a) * 0.5, 3.3, 0.7 + Math.cos(a) * 0.45 - 0.35); h.rotation.set(Math.PI + Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3); }
    const brim = part(g, G('swMgBrim', () => new THREE.CylinderGeometry(0.85, 0.9, 0.08, 18)), hat, 0, 4.15, 0.2); brim.rotation.x = -0.35;
    const c1 = part(g, G('swMgHat1', () => new THREE.ConeGeometry(0.5, 1.3, 12)), hat, 0, 4.75, 0.05); c1.rotation.x = -0.4;
    const c2 = part(g, G('swMgHat2', () => new THREE.ConeGeometry(0.26, 0.9, 10)), hat, 0, 5.3, -0.35); c2.rotation.x = -1.1;
    part(g, G('swMgBand', () => new THREE.CylinderGeometry(0.5, 0.53, 0.14, 12)), std(0x9aff4a, { emissive: 0x3a8a10, emissiveIntensity: 0.6 }), 0, 4.25, 0.18).rotation.x = -0.4;
    const frag = part(g, G('swMgFrag', () => new THREE.OctahedronGeometry(0.2)), std(0x140a1c, { emissive: 0x8a2aff, emissiveIntensity: 1.2, flatShading: true }), 0, 4.45, 0.62); frag.scale.set(1, 1.5, 0.6);
    const st = part(g, G('swMgStaff', () => new THREE.CylinderGeometry(0.07, 0.09, 4.2, 6)), std(0x4a3220), 2.0, 2.1, 0.6); st.rotation.z = -0.08;
    part(g, G('swMgSkull', () => new THREE.SphereGeometry(0.26, 10, 8)), std(0xe0d8bc), 2.15, 4.3, 0.6);
    part(g, G('swMgSkEye', () => new THREE.SphereGeometry(0.06, 6, 6)), BM(GREEN), 2.15, 4.33, 0.84);
    for (let k = 0; k < 3; k++) { const b = part(g, G('swMgBottle', () => new THREE.SphereGeometry(0.16, 8, 6)), BM([0x8aff3a, 0xc060ff, 0xb08a4a][k]), -0.7 + k * 0.35, 1.9, 1.05); b.scale.y = 1.3; }
    g.userData.hands = [-1, 1].map(s => part(g, G('swMgHand', () => new THREE.DodecahedronGeometry(0.32)), skin, s * 1.6, 2.2, 0.6));
    bossBase(g, GREEN);
    g.scale.setScalar(1.05);
    return g;
  }
  function swampHandMesh(mat) {
    const g = new THREE.Group();
    const palm = new THREE.Mesh(G('swHandP', () => new THREE.SphereGeometry(0.35, 8, 6)), mat); palm.scale.set(1, 1.2, 0.6); palm.position.y = 0.5; g.add(palm);
    for (let k = 0; k < 5; k++) { const a = (k / 4 - 0.5) * 1.6; const f = new THREE.Mesh(G('swHandF', () => new THREE.ConeGeometry(0.08, 0.75, 5)), mat); f.position.set(Math.sin(a) * 0.3, 1.05, 0); f.rotation.z = -a * 0.6; g.add(f); }
    const arm = new THREE.Mesh(G('swHandA', () => new THREE.CylinderGeometry(0.2, 0.28, 0.8, 6)), mat); arm.position.y = 0; g.add(arm);
    return g;
  }

  /* ---------- texturas ---------- */
  function swampFloorTex() {
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#423e26'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { g.fillStyle = Math.random() < 0.5 ? `rgba(${rand(50, 70) | 0},${rand(62, 84) | 0},${rand(26, 40) | 0},${rand(0.2, 0.4)})` : `rgba(${rand(30, 42) | 0},${rand(26, 34) | 0},${rand(14, 22) | 0},${rand(0.15, 0.3)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(14, 50), rand(8, 30), rand(0, 3), 0, TAU); g.fill(); }
      for (let i = 0; i < 1800; i++) { const x = rand(0, w), y = rand(0, h); g.strokeStyle = `hsl(${rand(60, 100)},${rand(25, 45)}%,${rand(16, 30)}%)`; g.lineWidth = rand(1, 2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand(-3, 3), y - rand(3, 8)); g.stroke(); }
      for (let i = 0; i < 7; i++) { const x = rand(0, w), y = rand(0, h), r = rand(8, 18); g.fillStyle = 'rgba(14,20,12,0.6)'; g.beginPath(); g.ellipse(x, y, r, r * 0.6, rand(0, 3), 0, TAU); g.fill(); g.fillStyle = 'rgba(160,190,140,0.14)'; g.beginPath(); g.ellipse(x - r * 0.2, y - r * 0.15, r * 0.5, r * 0.2, 0, 0, TAU); g.fill(); }
      for (let i = 0; i < 90; i++) { g.fillStyle = `hsl(${rand(20, 40)},${rand(10, 25)}%,${rand(22, 36)}%)`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(2, 5), rand(1.5, 3.5), rand(0, 3), 0, TAU); g.fill(); }
      for (let i = 0; i < 40; i++) { g.fillStyle = `hsla(${rand(30, 50)},45%,${rand(28, 38)}%,0.45)`; g.save(); g.translate(rand(0, w), rand(0, h)); g.rotate(rand(0, TAU)); g.beginPath(); g.ellipse(0, 0, 5, 2.2, 0, 0, TAU); g.fill(); g.restore(); }
      for (let i = 0; i < 4; i++) { let px = rand(0, w), py = rand(0, h), a = rand(0, TAU); g.strokeStyle = '#1e160c'; g.lineCap = 'round'; for (let k = 0; k < 18; k++) { const nx = px + Math.cos(a) * 9, ny = py + Math.sin(a) * 9; g.lineWidth = 5 - k * 0.2; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny; a += rand(-0.4, 0.4); } }
    });
  }
  const swampMudTex = () => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#4e3a22'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${rand(30, 50) | 0},${rand(22, 34) | 0},${rand(12, 20) | 0},${rand(0.12, 0.25)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(30, 70), rand(20, 40), rand(0, 3), 0, TAU); g.fill(); }
    for (let i = 0; i < 50; i++) { g.strokeStyle = `rgba(220,200,160,${rand(0.06, 0.16)})`; g.lineWidth = rand(1, 2.5); g.beginPath(); const x = rand(0, w), y = rand(0, h); g.ellipse(x, y, rand(6, 18), rand(2, 6), rand(-0.3, 0.3), 0, rand(1, 3)); g.stroke(); }
    for (let i = 0; i < 30; i++) { const x = rand(0, w), y = rand(0, h), r = rand(2, 5); g.fillStyle = 'rgba(30,20,10,.5)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(230,210,170,.25)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, TAU); g.fill(); }
  });
  const swampWaterTex = () => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#1c3622'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(${rand(40, 80) | 0},${rand(90, 130) | 0},${rand(30, 50) | 0},${rand(0.25, 0.5)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(10, 34), rand(6, 20), rand(0, 3), 0, TAU); g.fill(); }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${rand(120, 170) | 0},${rand(190, 230) | 0},${rand(60, 90) | 0},${rand(0.3, 0.7)})`; g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(0.8, 2.2), 0, TAU); g.fill(); }
    for (let i = 0; i < 20; i++) { g.strokeStyle = 'rgba(200,230,180,.12)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(rand(0, w), rand(0, h)); g.lineTo(rand(0, w), rand(0, h)); g.stroke(); }
  });
  const swampFogTex = () => canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  function swampQuads(rects, y, tile, pad = 0) {
    const n = rects.length, pos = new Float32Array(n * 12), uv = new Float32Array(n * 8), nor = new Float32Array(n * 12), idx = [];
    rects.forEach(([x0, z0, x1, z1], k) => {
      [[x0 - pad, z0 - pad], [x1 + pad, z0 - pad], [x1 + pad, z1 + pad], [x0 - pad, z1 + pad]].forEach(([x, z], v) => { const o = k * 4 + v; pos.set([x, y, z], o * 3); uv.set([x / tile, -z / tile], o * 2); nor.set([0, 1, 0], o * 3); });
      const o = k * 4; idx.push(o, o + 3, o + 1, o + 1, o + 3, o + 2);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex(idx);
    return geo;
  }

  /* ---------- estado do mapa ---------- */
  const pots = [], hands = [];
  let gasT = 3, handMat = null;
  const POT = { veneno: { c: 0x8aff3a, r: 2.2 }, lama: { c: 0x9a7a4a, r: 2.6 }, explosiva: { c: 0xc060ff, r: 2.6 } };
  function swampGas(x, z, r = 2.0, dmg = 14) {
    telegraph(x, z, r, 1.6, 0x9aff4a, () => {
      boom(x, z, 0x8aff3a, 26); ringFx(x, z, 0x9aff4a, r + 0.6);
      emit(x, 0.6, z, 0x6acc3a, 18, { speed: 1.6, up: 1.2, life: 1.4, size: 1.3, grav: 0.2, spread: r });
      addHazard(x, z, r, 'poison', 4);
      eachPlayer(pl => { if (Math.hypot(pl.pos.x - x, pl.pos.z - z) < r + pl.r * 0.5) hurtPlayer(dmg, { x, z }); });
      for (const o of enemies) if (!o.dead && o.spawnT <= 0 && !isBoss(o) && d2(o.pos, { x, z }) < (r + o.r) ** 2) dealDamage(o, 12, '#9aff4a');
    }, k => { if (Math.random() < 0.5 + k) emit(x + rand(-r, r) * 0.7, 0.08, z + rand(-r, r) * 0.7, 0xb8ff6a, 1, { speed: 0.15, up: 1.2 + k * 2, life: 0.45, size: 0.35 + k * 0.4, grav: 0 }); });
  }

  registerBiome({
    key: 'swamp', name: 'O Pântano', sub: 'Onde a lama tem fome',
    light: SWAMP_LIGHT, spawnC: 0x9aff4a, gateC: 0xb8ff5a,
    boss: 'morga', bossReward: 'poder',
    heroLines: {
      kael: 'Fogo e lama não combinam. Vou tentar mesmo assim.',
      nyra: 'Umidade em cem por cento. Meu traje vai enferrujar.',
      lira: 'Até as árvores daqui parecem doentes. Fiquem nas passarelas.',
      toran: 'Lama na barba de novo. Alguém vai pagar por isso.'
    },
    story: {
      intro: [['Narrador', 'Lama até o joelho, água verde e um silêncio que zumbe.'], ['Toran', 'Que cheiro é esse? Parece meia de anão depois da guerra.'], ['Narrador', 'No meio do brejo, a Bruxa Morga cozinha venenos para a Ordem do Eclipse.']],
      boss: [['Morga', 'Ingredientes frescos! E vieram andando sozinhos.'], ['Morga', 'A Ordem paga bem. Mas o Sol Negro paga melhor!']],
      outro: 'O caldeirão tomba e o fragmento racha. Além da névoa, uma vila no pé da Montanha queima em chamas roxas.'
    },
    rooms: [
      { id: 's0', n: 'Margem do Brejo', t: 'start', x: 40, z: 114, w: 20, h: 12, lore: 'A trilha some na lama. Duas passarelas seguem pelo brejo, uma para cada lado.' },
      { id: 's1', n: 'Lagoa das Rãs', t: 'combat', x: 0, z: 98, w: 24, h: 26, reward: 'poder', waves: [{ sw_sapo: 3, sw_mosquito: 4 }, { sw_sapo: 2, sw_bruxo: 3, sw_mosquito: 3 }], lore: 'Uma lagoa parada e um coaxar grave demais para um sapo comum.' },
      { id: 's2', n: 'Ninho do Crocodilo', t: 'combat', x: 76, z: 98, w: 24, h: 26, reward: 'vida', light: SWAMP_NEST, waves: [{ sw_mosquito: 5, sw_bruxo: 2 }, { sw_croco: 1, sw_mosquito: 3, sw_sapo: 2 }], lore: 'Ovos enormes na lama e ossos por todo lado. A mãe não deve estar longe.' },
      { id: 's3', n: 'Ilha dos Juncos', t: 'calm', x: 38, z: 62, w: 24, h: 18, light: SWAMP_CALM, lore: 'Uma ilha firme no meio do brejo. A nascente aqui ainda é limpa.' },
      { id: 's4', n: 'Palafitas Podres', t: 'combat', x: 30, z: 26, w: 40, h: 26, reward: 'arma', waves: [{ sw_bruxo: 3, sw_sapo: 3, sw_mosquito: 2 }, { sw_croco: 1, sw_mosquito: 4, sw_bruxo: 2 }, { sw_croco: 1, sw_sapo: 3, sw_bruxo: 3, sw_mosquito: 3 }], lore: 'Casas sobre estacas, abandonadas às pressas. Os cultistas do brejo fizeram ninho aqui.' },
      { id: 's5', n: 'Covil de Morga', t: 'boss', x: 28, z: -10, w: 44, h: 28, light: SWAMP_BOSS, lore: 'Uma cabana torta sobre palafitas. O caldeirão borbulha e algo canta lá dentro.' }],
    cors: [[24, 114, 16, 4], [60, 114, 16, 4], [10, 70, 4, 28], [14, 70, 24, 4], [86, 70, 4, 28], [62, 70, 24, 4], [48, 52, 4, 10], [48, 18, 4, 8]],

    theme(M) {
      pots.length = 0; hands.length = 0; gasT = 3; handMat = std(0x56663a, { roughness: 0.9 });
      const boss = M.rooms.find(r => r.t === 'boss');
      const inR = (r, x, z) => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.h;
      const fn = (x, z) => { const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return h - Math.floor(h); };
      buildFloor(new THREE.MeshStandardMaterial({ map: swampFloorTex(), roughness: 0.95, vertexColors: true }), 9, (x, z) => { const v = 0.85 + 0.2 * fn(Math.floor(x / 3), Math.floor(z / 3)); return inR(boss, x, z) ? [0.95 * v, 0.85 * v, 1.0 * v] : [v, v * 1.02, v * 0.9]; });
      const hedge = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#121a0c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 240; i++) { g.fillStyle = `hsl(${rand(55, 100)},${rand(20, 40)}%,${rand(8, 22)}%)`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(3, 9), rand(2, 6), rand(0, 3), 0, TAU); g.fill(); } for (let i = 0; i < 30; i++) { g.strokeStyle = 'rgba(140,150,110,.35)'; g.lineWidth = 1; const x = rand(0, w); g.beginPath(); g.moveTo(x, rand(0, h / 2)); g.lineTo(x + rand(-3, 3), rand(h / 2, h)); g.stroke(); } });
      const wcells = buildWalls(hedge, 0x2a3a1c, 2.3, 0.85);
      const [bx0, bz0, bx1, bz1] = M.bounds;
      const outTex = swampWaterTex(); outTex.repeat.set(16, 16);
      const outer = new THREE.Mesh(new THREE.PlaneGeometry(bx1 - bx0 + 80, bz1 - bz0 + 80), std(0x5a7a5a, { map: outTex, roughness: 0.15, metalness: 0.2 })); outer.rotation.x = -Math.PI / 2; outer.position.set((bx0 + bx1) / 2, -0.06, (bz0 + bz1) / 2); outer.receiveShadow = true; roomGroup.add(outer);

      const wood = std(0x4a3424, { roughness: 0.95 }), woodL = std(0x6a5034, { roughness: 0.9 }), thatch = std(0x5a5232, { roughness: 1, flatShading: true }), bone = std(0xe0d8bc, { roughness: 0.8 });
      const trunkM = std(0x3a2e22, { roughness: 1, flatShading: true }), leafA = std(0x34421e, { flatShading: true, roughness: 1 }), leafB = std(0x46522a, { flatShading: true, roughness: 1 }), mossM = std(0x8a9a72, { roughness: 1 });
      const L = { trunk: [], canA: [], canB: [], moss: [], reed: [], cat: [], pad: [], lotus: [], skull: [], horn: [], bones: [], log: [], mushC: [], plank: [], post: [], hutP: [], hutW: [], hutR: [], hutWin: [], lanP: [], fog: [], totem: [], rock: [] };
      const mud = [], water = [];

      /* árvores tortas fora dos muros */
      const wset = new Set(wcells.map(c => c[0] + ',' + c[1])), g = M.g;
      const tree = (x, z, h, s = 1, obs = false, bare = false) => {
        const lean = sr(-0.18, 0.18), lean2 = sr(-0.18, 0.18);
        L.trunk.push([x, h / 2, z, sr(0, 3), s, h, s, lean, lean2]);
        const tx = x - lean2 * h * 0.5 * -1, tz = z + lean * h * 0.5;
        for (let k = 0; k < 2; k++) { const a = sr(0, TAU); L.trunk.push([tx + Math.sin(a) * 0.6, h * 0.8, tz + Math.cos(a) * 0.6, 0, 0.3 * s, 1.8 * s, 0.3 * s, Math.cos(a) * 0.9, -Math.sin(a) * 0.9]); }
        const nc = bare ? 0 : obs ? 1 : 3; if (obs) for (let k = 0; k < 2; k++) { const a = sr(0, TAU), bl = sr(1.2, 2); L.trunk.push([tx + Math.sin(a) * 0.5, h * sr(0.6, 0.85), tz + Math.cos(a) * 0.5, 0, 0.3 * s, bl, 0.3 * s, Math.cos(a) * 1.1, -Math.sin(a) * 1.1]); for (let m = 0; m < 2; m++) L.moss.push([tx + Math.sin(a) * (0.9 + m * 0.4), h * 0.7 - 0.6, tz + Math.cos(a) * (0.9 + m * 0.4), 0, 0.08, sr(0.8, 1.4), 0.08, Math.PI, 0]); }
        for (let k = 0; k < nc; k++) { const cx = tx + sr(-1.1, 1.1) * s, cz = tz + sr(-1.1, 1.1) * s, cy = h + sr(-0.2, 0.6), cs = sr(1.0, 1.5) * s; (k % 2 ? L.canB : L.canA).push([cx, cy, cz, sr(0, 3), cs * 1.3, cs * 0.55, cs * 1.3]);
          for (let m = 0; m < 3; m++) { const ml = sr(0.8, 1.9) * s; L.moss.push([cx + sr(-cs, cs), cy - 0.3 - ml / 2, cz + sr(-cs, cs) * 0.8, 0, 0.09, ml, 0.09, Math.PI, 0]); } }
        if (obs) addObs(x, z, 0.6 * s);
      };
      for (let b = 0; b < g.h; b++) for (let a = 0; a < g.w; a++) {
        const i = a + g.x0, j = b + g.z0;
        if (isFloor(i, j) || wset.has(i + ',' + j) || srand() > 0.17) continue;
        let near = 99; for (let dj = -6; dj <= 6; dj++) for (let di = -6; di <= 6; di++) if (isFloor(i + di, j + dj)) near = Math.min(near, Math.max(Math.abs(di), Math.abs(dj)));
        if (near < 2 || near > 6) continue;
        let front = false; for (let k = 1; k <= 7; k++) if (isFloor(i, j - k) || isFloor(i - 1, j - k) || isFloor(i + 1, j - k)) { front = true; break; }
        if (front) { if (srand() < 0.25) for (let k = 0; k < 4; k++) { const x = i + sr(0, 1), z = j + sr(0, 1), hh = sr(0.6, 1.3); L.reed.push([x, hh / 2, z, 0, 1, hh, 1, sr(-0.2, 0.2), sr(-0.2, 0.2)]); } continue; }
        tree(i + sr(0.1, 0.9), j + sr(0.1, 0.9), sr(3.5, 6), sr(0.8, 1.1));
      }

      /* peças */
      const reeds = (x, z, n = 6, sp = 0.8) => { for (let k = 0; k < n; k++) { const px = x + sr(-sp, sp), pz = z + sr(-sp, sp), h = sr(0.9, 1.8); L.reed.push([px, h / 2, pz, 0, 1, h, 1, sr(-0.15, 0.15), sr(-0.15, 0.15)]); if (srand() < 0.5) L.cat.push([px, h + 0.05, pz, 0]); } };
      const pond = (rect, lilies = 4) => {
        water.push(rect); hazArea('water', { rect }, null, { visible: false });
        const [x0, z0, x1, z1] = rect;
        for (let k = 0; k < lilies; k++) { const x = sr(x0 + 0.6, x1 - 0.6), z = sr(z0 + 0.6, z1 - 0.6), s = sr(0.3, 0.6); L.pad.push([x, 0.06, z, sr(0, 3), s, 1, s]); if (srand() < 0.35) L.lotus.push([x + 0.1, 0.14, z]); }
        for (let k = 0; k < Math.round((x1 - x0 + z1 - z0) / 3); k++) { const t = srand(), side = Math.floor(sr(0, 4)); const x = side < 2 ? x0 + (x1 - x0) * t : side === 2 ? x0 : x1, z = side >= 2 ? z0 + (z1 - z0) * t : side === 0 ? z0 : z1; reeds(x, z, 3, 0.4); }
      };
      const bog = rect => { mud.push(rect); hazArea('mud', { rect }, null, { visible: false }); const [x0, z0, x1, z1] = rect; for (let k = 0; k < 2; k++) L.rock.push([sr(x0, x1), 0.06, sr(z0, z1), sr(0, 3), sr(0.15, 0.3), 0.12, sr(0.15, 0.3)]); };
      const walk = (x0, z0, x1, z1) => {
        const alongZ = z1 - z0 > x1 - x0;
        if (alongZ) { for (let z = z0 + 0.25; z < z1; z += 0.55) L.plank.push([(x0 + x1) / 2 + sr(-0.05, 0.05), 0.1, z, sr(-0.05, 0.05), x1 - x0, 1, 1]); for (let z = z0 + 0.5; z < z1; z += 2.2) for (const x of [x0 + 0.1, x1 - 0.1]) L.post.push([x, 0.35, z, 0, 1, 0.7, 1]); }
        else { for (let x = x0 + 0.25; x < x1; x += 0.55) L.plank.push([x, 0.1, (z0 + z1) / 2 + sr(-0.05, 0.05), Math.PI / 2 + sr(-0.05, 0.05), z1 - z0, 1, 1]); for (let x = x0 + 0.5; x < x1; x += 2.2) for (const z of [z0 + 0.1, z1 - 0.1]) L.post.push([x, 0.35, z, 0, 1, 0.7, 1]); }
      };
      const hut = (x, z, s = 1, win = 0xd8ff70) => {
        for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) L.post.push([x + dx * 1.2 * s, 0.8 * s, z + dz * 1.0 * s, 0, 1.4 * s, 1.6 * s, 1.4 * s]);
        L.hutP.push([x, 1.2 * s, z, 0, 3.0 * s, 1, 2.6 * s]);
        L.hutW.push([x, 2.25 * s, z, sr(-0.06, 0.06), 2.3 * s, 1.9 * s, 2.0 * s, 0, sr(-0.05, 0.05)]);
        L.hutR.push([x, 3.75 * s, z, Math.PI / 4 + sr(-0.1, 0.1), 2.3 * s, 1.3 * s, 2.3 * s, 0, sr(-0.08, 0.08)]);
        L.hutWin.push([x - 0.5 * s, 2.4 * s, z + 1.0 * s, 0, 0.45 * s, 0.4 * s, 0.06]); L.hutWin.push([x + 0.55 * s, 2.3 * s, z + 1.0 * s, 0, 0.36 * s, 0.32 * s, 0.06]);
        addObs(x, z, 1.55 * s);
        MAP.spots.push({ x, y: 2.4 * s, z: z + 1.6 * s, color: win, base: 10, flame: false });
      };
      const skull = (x, z, ry) => { L.skull.push([x, 0.2, z, ry, 1, 0.8, 1.5]); for (const s of [-1, 1]) L.horn.push([x + Math.cos(ry) * s * 0.25, 0.42, z - Math.sin(ry) * s * 0.25, ry, 1, 1, 1, 0, -s * 0.9]); };
      const totem = (x, z) => { L.totem.push([x, 1.1, z, 0, 1, 2.2, 1]); skull(x, z, 0); L.skull[L.skull.length - 1][1] = 2.3; L.horn[L.horn.length - 1][1] = 2.5; L.horn[L.horn.length - 2][1] = 2.5; addObs(x, z, 0.3); MAP.spots.push({ x, y: 2.4, z, color: GREEN, base: 6, flame: false }); };
      const mush = (x, z) => { for (let k = 0; k < 3; k++) { const s = sr(0.5, 1.1), px = x + sr(-0.4, 0.4), pz = z + sr(-0.4, 0.4); L.mushC.push([px, 0.05, pz, 0, s, s * 1.4, s]); } };
      const fogAt = (x, z, s) => L.fog.push([x, sr(0.35, 0.9), z, sr(0, 3), s, 1, s * sr(0.6, 1)]);

      for (const r of M.rooms) {
        const X = f => r.x + r.w * f, Z = f => r.z + r.h * f, cx = X(0.5), cz = Z(0.5);
        if (r.id === 's0') {
          pond([42, 120, 48, 125], 4); pond([53, 120, 58, 125], 3);
          bog([48.5, 121.5, 52.5, 125]);
          tree(X(0.22), Z(0.15), 4.2, 0.9, true); tree(X(0.8), Z(0.15), 4.6, 0.9, true);
          skull(X(0.6), Z(0.25), 0.4); mush(X(0.3), Z(0.85));
        }
        if (r.id === 's1') {
          pond([r.x + 5, r.z + 6, r.x + 19, r.z + 11.5], 6); pond([r.x + 5, r.z + 13.5, r.x + 19, r.z + 19], 6);
          walk(r.x + 4, r.z + 11.5, r.x + 20, r.z + 13.5);
          bog([r.x + 1, r.z + 21, r.x + 9, r.z + 25]); bog([r.x + 15, r.z + 1, r.x + 23, r.z + 4.5]);
          tree(X(0.1), Z(0.12), 4.8, 1, true); tree(X(0.9), Z(0.88), 4.4, 1, true); tree(X(0.88), Z(0.3), 4, 0.8, true);
          for (const [fx, fz] of [[0.08, 0.5], [0.92, 0.55], [0.5, 0.96]]) reeds(X(fx), Z(fz), 8, 0.9);
          skull(X(0.3), Z(0.92), 1.2); mush(X(0.06), Z(0.75)); mush(X(0.94), Z(0.08));
        }
        if (r.id === 's2') {
          bog([r.x + 3, r.z + 3, r.x + 12, r.z + 12]); bog([r.x + 14, r.z + 14, r.x + 22, r.z + 23]); pond([r.x + 14, r.z + 2, r.x + 22, r.z + 10], 3); pond([r.x + 2, r.z + 16, r.x + 9, r.z + 23], 3);
          for (const [fx, fz] of [[0.3, 0.35], [0.68, 0.62]]) { for (let k = 0; k < 4; k++) L.skull.push([X(fx) + sr(-0.8, 0.8), 0.36, Z(fz) + sr(-0.8, 0.8), sr(0, 3), 1.4, 1.75, 1.4]); for (let k = 0; k < 6; k++) L.bones.push([X(fx) + sr(-1.6, 1.6), 0.06, Z(fz) + sr(-1.6, 1.6), sr(0, 3), 1, 1, 1, Math.PI / 2, 0]); }
          skull(X(0.5), Z(0.12), 0); skull(X(0.15), Z(0.55), 2); skull(X(0.85), Z(0.45), -1.5);
          tree(X(0.08), Z(0.08), 4.4, 0.9, true); tree(X(0.92), Z(0.9), 4.8, 1, true);
          L.log.push([X(0.75), 0.3, Z(0.2), 0.5, 1, 4, 1, 0, Math.PI / 2]); addObs(X(0.75), Z(0.2), 0.6);
        }
        if (r.id === 's3') {
          fountain(cx, Z(0.55), 0x9affc0);
          pond([r.x + 1, r.z + 1, r.x + 8, r.z + 6], 4); pond([r.x + r.w - 8, r.z + 12, r.x + r.w - 1, r.z + r.h - 1], 4);
          hut(X(0.8), Z(0.22), 0.9, 0xffd870);
          tree(X(0.12), Z(0.8), 4.4, 1, true);
          L.log.push([X(0.3), 0.3, Z(0.35), 0, 1.4, 0.6, 1.4]); addObs(X(0.3), Z(0.35), 0.5); L.log.push([X(0.3), 0.25, Z(0.75), 1.2, 0.8, 2.5, 0.8, 0, Math.PI / 2]);
          for (const [fx, fz] of [[0.22, 0.12], [0.6, 0.12], [0.08, 0.5]]) reeds(X(fx), Z(fz), 6, 0.7);
          mush(X(0.65), Z(0.85)); mush(X(0.38), Z(0.2));
          lightShaft(cx, Z(0.55), 3.6, 0xf0f0c0, 0.08);
        }
        if (r.id === 's4') {
          walk(48, 26, 52, 52); walk(30, 37.5, 70, 39.5);
          pond([31, 27, 47, 37.5], 7); pond([53, 39.5, 69, 51], 7);
          bog([31, 39.5, 47, 51]); bog([53, 27, 69, 37.5]);
          hut(X(0.12), Z(0.17), 1); hut(X(0.88), Z(0.82), 1); hut(X(0.9), Z(0.15), 0.85);
          tree(X(0.08), Z(0.85), 4.6, 1, true);
          for (const [fx, fz] of [[0.3, 0.08], [0.7, 0.92], [0.04, 0.5], [0.96, 0.55]]) reeds(X(fx), Z(fz), 8, 1);
          totem(X(0.4), Z(0.6)); totem(X(0.6), Z(0.42));
          skull(X(0.25), Z(0.7), 0.5); mush(X(0.2), Z(0.92));
        }
        if (r.id === 's5') {
          hut(cx, r.z + 2.6, 1.45, 0xc070ff); MAP.spots[MAP.spots.length - 1].base = 20;
          for (const s of [-1, 1]) { totem(cx + s * 4.5, r.z + 5); totem(cx + s * 12, r.z + 3); }
          bog([r.x + 1, r.z + 18, r.x + 10, r.z + 27]); bog([r.x + r.w - 10, r.z + 18, r.x + r.w - 1, r.z + 27]);
          pond([r.x + 1, r.z + 1, r.x + 9, r.z + 9], 4); pond([r.x + r.w - 9, r.z + 1, r.x + r.w - 1, r.z + 9], 4);
          for (const [fx, fz] of [[0.25, 0.4], [0.75, 0.4], [0.3, 0.8], [0.7, 0.8]]) tree(X(fx), Z(fz), 4.2, 1, true, true);
          for (let k = 0; k < 7; k++) L.bones.push([cx + sr(-6, 6), 0.06, r.z + sr(5, 8), sr(0, 3), 1, 1, 1, Math.PI / 2, 0]);
          skull(cx - 2.6, r.z + 6.5, 0.4); skull(cx + 2.8, r.z + 6.2, -0.5);
        }
        wallScatter(r, r.t === 'start' ? 6 : 12, (x, z) => {
          const k = srand();
          if (k < 0.45) reeds(x, z, 4, 0.5); else if (k < 0.65) mush(x, z); else if (k < 0.8) { const ss = sr(1, 1.5); L.log.push([x, 0.3, z, sr(0, 3), ss, sr(0.4, 0.7), ss]); }
          else L.rock.push([x, 0.1, z, sr(0, 3), sr(0.3, 0.6), sr(0.2, 0.35), sr(0.3, 0.6)]);
          if (srand() < 0.3) L.bones.push([x + sr(-0.5, 0.5), 0.06, z + sr(-0.5, 0.5), sr(0, 3), 1, 1, 1, Math.PI / 2, 0]);
        });
        for (let k = 0; k < Math.round(r.w * r.h / 90); k++) fogAt(X(sr(0, 1)), Z(sr(0, 1)), sr(8, 13));
      }
      for (const c of M.cors) for (let k = 0; k < Math.max(1, Math.round(c.w * c.h / 40)); k++) fogAt(c.x + sr(0, c.w), c.z + sr(0, c.h), sr(4, 7));

      /* lampiões do brejo */
      autoTorches({ color: 0xc8ff70, y: 2.0, step: 10, flame: false, base: 13, stand: false });
      for (const s of M.spots) if (s.lx !== undefined && s.base === 13) { const x = s.x + (s.lx || 0) * 0.7, z = s.z + (s.lz || 0) * 0.7; s.x = x; s.z = z; s.lx = s.lz = 0; s.y = 1.9; L.lanP.push([x, 1.0, z, 0, 1, 2.0, 1]); L.hutWin.push([x, 1.85, z, sr(0, 1), 0.22, 0.3, 0.22]); }

      /* lama e água */
      const mudTex = swampMudTex(), watTex = swampWaterTex();
      const mudM = new THREE.MeshStandardMaterial({ map: mudTex, roughness: 0.3, metalness: 0.1, color: 0xffffff });
      const watM = new THREE.MeshStandardMaterial({ map: watTex, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.93 });
      const rimM = new THREE.MeshBasicMaterial({ color: 0x0a0c06, transparent: true, opacity: 0.45, depthWrite: false });
      if (mud.length) { const m = new THREE.Mesh(swampQuads(mud, 0.03, 4), mudM); m.receiveShadow = true; roomGroup.add(m); }
      if (water.length) { const m = new THREE.Mesh(swampQuads(water, 0.04, 5), watM); m.receiveShadow = true; roomGroup.add(m); }
      const rim = new THREE.Mesh(swampQuads([...mud, ...water], 0.022, 4, 0.45), rimM); roomGroup.add(rim);

      inst(G('swTrunk', () => new THREE.CylinderGeometry(0.28, 0.5, 1, 7)), trunkM, L.trunk);
      inst(G('swCan', () => new THREE.DodecahedronGeometry(1)), leafA, L.canA);
      inst(G('swCan', () => new THREE.DodecahedronGeometry(1)), leafB, L.canB);
      inst(G('swMoss', () => new THREE.ConeGeometry(1, 1, 4)), mossM, L.moss, false);
      inst(G('swReed', () => new THREE.CylinderGeometry(0.025, 0.035, 1, 4)), std(0x7a8a42, { roughness: 1 }), L.reed, false);
      inst(G('swCat', () => new THREE.CapsuleGeometry(0.06, 0.22, 2, 6)), std(0x5a3a1e, { roughness: 1 }), L.cat, false);
      inst(G('swPad', () => new THREE.CylinderGeometry(1, 1, 0.02, 10, 1, false, 0.3, TAU - 0.3)), std(0x3e7a2a, { roughness: 0.6 }), L.pad, false);
      inst(G('swLotus', () => new THREE.SphereGeometry(0.1, 6, 5)), BM(0xffa0d0), L.lotus, false);
      inst(G('swSkull', () => new THREE.SphereGeometry(0.22, 10, 8)), bone, L.skull, false);
      inst(G('swHorn', () => new THREE.ConeGeometry(0.05, 0.45, 5)), bone, L.horn, false);
      inst(G('swBone', () => new THREE.CylinderGeometry(0.04, 0.04, 0.5, 5)), bone, L.bones, false);
      inst(G('swLog', () => new THREE.CylinderGeometry(0.3, 0.32, 1, 8)), trunkM, L.log);
      inst(G('swMushC', () => new THREE.SphereGeometry(0.15, 8, 6, 0, TAU, 0, Math.PI / 2)), std(0xc8ff60, { emissive: 0x9aff30, emissiveIntensity: 0.9 }), L.mushC, false);
      inst(G('swPlank', () => new THREE.BoxGeometry(1, 0.1, 0.45)), woodL, L.plank);
      inst(G('swPost', () => new THREE.CylinderGeometry(0.09, 0.11, 1, 6)), wood, L.post, false);
      inst(G('swHutP', () => new THREE.BoxGeometry(1, 0.2, 1)), woodL, L.hutP);
      inst(G('swHutW', () => new THREE.BoxGeometry(1, 1, 1)), wood, L.hutW);
      inst(G('swHutR', () => new THREE.ConeGeometry(1, 1, 4)), thatch, L.hutR);
      inst(G('swHutWin', () => new THREE.BoxGeometry(1, 1, 1)), BM(0xe0ff90), L.hutWin, false);
      inst(G('swTotem', () => new THREE.CylinderGeometry(0.08, 0.1, 1, 5)), wood, L.totem, false);
      inst(G('swRock', () => new THREE.DodecahedronGeometry(1)), std(0x4a4a3a, { roughness: 1, flatShading: true }), L.rock, false);
      inst(G('swLanP', () => new THREE.CylinderGeometry(0.05, 0.07, 1, 5)), wood, L.lanP, false);
      const fogM = new THREE.MeshBasicMaterial({ map: swampFogTex(), color: 0xb8c8a8, transparent: true, opacity: 0.11, depthWrite: false, toneMapped: false });
      const fogMesh = inst(flatPlane(), fogM, L.fog, false);
      if (fogMesh) fogMesh.receiveShadow = false;
      /* caldeirão de Morga */
      const caul = new THREE.Group(); caul.position.set(boss.x + boss.w / 2 - 6.5, 0, boss.z + 6);
      const pot = new THREE.Mesh(G('swCaul', () => new THREE.SphereGeometry(1.1, 16, 10, 0, TAU, Math.PI * 0.25, Math.PI * 0.75)), std(0x1e1a1e, { metalness: 0.6, roughness: 0.5 })); pot.position.y = 0.9; pot.castShadow = true; caul.add(pot);
      const brew = new THREE.Mesh(discGeo(), BM(0x7aff3a)); brew.scale.setScalar(0.78); brew.position.y = 1.68; caul.add(brew);
      roomGroup.add(caul); addObs(caul.position.x, caul.position.z, 1.2);
      MAP.spots.push({ x: caul.position.x, y: 2, z: caul.position.z, color: 0x7aff3a, base: 14, flame: false });

      return dt => {
        watTex.offset.x += dt * 0.012; watTex.offset.y += dt * 0.008; outTex.offset.x += dt * 0.004;
        if (fogMesh) { fogMesh.position.x = Math.sin(S.clock * 0.15) * 1.6; fogMesh.position.z = Math.cos(S.clock * 0.11) * 1.2; }
        if (Math.random() < dt * 8) emit(caul.position.x + rand(-0.6, 0.6), 1.7, caul.position.z + rand(-0.6, 0.6), 0x9aff4a, 1, { speed: 0.2, up: 1.5, life: 0.8, size: 0.5, grav: 0.3 });
        /* bolhas de gás venenoso durante as lutas */
        if (S.mode === 'play' && S.state === 'fight' && S.cur) {
          gasT -= dt;
          if (gasT <= 0) {
            const r = S.cur, bossR = r.t === 'boss'; gasT = bossR ? rand(4.5, 6) : rand(2.4, 3.6);
            const al = players.filter(p => !p.dead);
            if (al.length) {
              const tg = al[Math.floor(Math.random() * al.length)];
              for (let t = 0; t < 8; t++) {
                const a = rand(0, TAU), d = rand(0.5, 3.5), x = clamp(tg.pos.x + Math.sin(a) * d, r.x + 1.5, r.x + r.w - 1.5), z = clamp(tg.pos.z + Math.cos(a) * d, r.z + 1.5, r.z + r.h - 1.5);
                if (blocked(x, z, 0.8)) continue;
                swampGas(x, z); hint('sw_gas', 'Dica: bolhas verdes no chão anunciam gás venenoso. Saiam de cima antes que estourem.');
                break;
              }
            }
          }
        } else gasT = Math.min(gasT, 2);
        /* bolhas comuns na lama e na água */
        for (const h of hazards) if (h.static && h.rect && (h.kind === 'mud' || h.kind === 'water') && Math.abs(h.x - camTarget.x) < 24 && Math.abs(h.z - camTarget.z) < 16 && Math.random() < dt * 1.5)
          emit(rand(h.rect[0] + 0.3, h.rect[2] - 0.3), 0.08, rand(h.rect[1] + 0.3, h.rect[3] - 0.3), h.kind === 'mud' ? 0x8a7a5a : 0x9ac87a, 2, { speed: 0.3, up: 0.8, life: 0.4, size: 0.3, grav: 1 });
        /* poções voando */
        for (let i = pots.length - 1; i >= 0; i--) {
          const o = pots[i]; o.t += dt; const k = Math.min(1, o.t / o.dur);
          o.m.position.set(o.x0 + (o.x1 - o.x0) * k, 3.5 + Math.sin(k * Math.PI) * 5 - 3.3 * k, o.z0 + (o.z1 - o.z0) * k); o.m.rotation.x += dt * 8;
          if (Math.random() < 0.5) emit(o.m.position.x, o.m.position.y, o.m.position.z, o.c, 1, { speed: 0.2, up: 0, life: 0.3, size: 0.4, grav: 0 });
          if (k >= 1) { roomGroup.remove(o.m); pots.splice(i, 1); }
        }
        /* mãos da lama */
        for (let i = hands.length - 1; i >= 0; i--) {
          const o = hands[i]; o.t += dt;
          const y = o.t < 0.25 ? -1.4 + (o.t / 0.25) * 1.4 : o.t > 1.2 ? -1.4 * Math.min(1, (o.t - 1.2) / 0.4) : 0;
          o.m.position.y = y; o.m.rotation.y += dt * 0.6;
          if (o.t > 1.6) { roomGroup.remove(o.m); hands.splice(i, 1); }
        }
        if (Math.random() < dt * 10) emit(camTarget.x + rand(-18, 18), rand(0.4, 2.6), camTarget.z + rand(-12, 12), Math.random() < 0.7 ? 0xd8ff6a : 0xfff0a0, 1, { speed: 0.4, up: 0.3, life: 2.2, size: 0.3, grav: 0 });
      };
    },

    enemies: {
      sw_sapo: { name: 'Sapo Gigante', ai: 'sw_sapo', hp: 60, speed: 2.6, r: 0.75, h: 1.6, dmg: 17, build: swampBuildFrog, color: 0x7ac84a },
      sw_croco: { name: 'Crocodilo do Brejo', ai: 'brute', hp: 260, speed: 2.2, r: 1.1, h: 1.7, dmg: 24, build: swampBuildCroc, color: 0x6a9a4a },
      sw_mosquito: { name: 'Mosquito Sanguessuga', ai: 'melee', hp: 16, speed: 6.8, r: 0.4, h: 1.6, dmg: 7, atkCd: 0.7, wind: 0.22, fly: true, build: swampBuildMosquito, color: 0xc04040 },
      sw_bruxo: { name: 'Cultista do Brejo', ai: 'ranged', hp: 34, speed: 3.0, r: 0.5, h: 2.2, dmg: 11, shot: { color: 0x9aff4a, speed: 9, size: 0.36, poison: true }, build: swampBuildCultist, color: 0x9aff4a }
    },
    ai: {
      sw_sapo(e, dt, c) {
        const hop = e.mesh.userData.hop;
        if (e.jmp) {
          const j = e.jmp; j.t += dt; const k = Math.min(1, j.t / j.dur);
          e.pos.x = j.x0 + (j.x1 - j.x0) * k; e.pos.z = j.z0 + (j.z1 - j.z0) * k; e.kb.set(0, 0, 0);
          hop.position.y = Math.sin(k * Math.PI) * 3.2; hop.scale.set(1, 1.15, 1);
          if (k >= 1) {
            e.jmp = null; hop.position.y = 0; hop.scale.set(1.15, 0.8, 1.15); e.squash = 0.2;
            emit(e.pos.x, 0.3, e.pos.z, 0x6a5a3a, 18, { speed: 4, up: 2.5, life: 0.5, size: 0.6 }); ringFx(e.pos.x, e.pos.z, 0x8ab84a, 2.4); shake(0.22);
            eachPlayer(pl => { const dx = pl.pos.x - e.pos.x, dz = pl.pos.z - e.pos.z, d = Math.hypot(dx, dz); if (d < 2.2 + pl.r * 0.5) { const r = hurtPlayer(e.T.dmg, e); if (r === true) { pl.kb.x += dx / (d || 1) * 9; pl.kb.z += dz / (d || 1) * 9; } } });
            e.atk = rand(1.8, 2.8);
          }
          return;
        }
        if (e.squash > 0) { e.squash -= dt; if (e.squash <= 0) hop.scale.set(1, 1, 1); }
        e.face = Math.atan2(c.ux, c.uz);
        if (e.wind > 0) {
          e.wind -= dt * c.slow; hop.scale.set(1.12, 0.75, 1.12);
          if (e.wind <= 0) { hop.scale.set(1, 1, 1); e.jmp = { t: 0, dur: 0.55, x0: e.pos.x, z0: e.pos.z, x1: e.tx, z1: e.tz }; }
          return;
        }
        e.atk -= dt * c.slow;
        if (e.atk <= 0 && c.dist < 11) {
          const t = { x: P.pos.x, z: P.pos.z }; collide(t, e.r); e.tx = t.x; e.tz = t.z; e.wind = 0.7;
          telegraph(t.x, t.z, 2.2, 0.7 + 0.55 / c.slow, 0xffa030, () => {});
          hint('sw_sapo', 'Dica: o sapo gigante salta onde o círculo laranja aparece. Saia de baixo!');
          return;
        }
        if (c.dist > 2.5) { moveE(e, c.ux, c.uz, e.T.speed * c.slow, dt); hop.position.y = Math.abs(Math.sin(e.walk * 3)) * 0.35; }
      }
    },
    bosses: {
      morga: {
        type: { name: 'Morga, a Bruxa do Brejo', hp: 2100, speed: 1.8, r: 1.7, h: 5.4, build: swampBuildWitch, color: GREEN },
        def: { pools: [['sw_pocoes', 'volley', 'spores'], ['sw_pocoes', 'sw_maos', 'summon', 'ring', 'volley'], ['sw_pocoes', 'sw_maos', 'summon', 'spiral', 'spores']], summon: ['sw_mosquito', 'sw_mosquito', 'sw_sapo'],
          c1: GREEN, c2: 0xc060ff, c3: 0xb040ff, keep: 6,
          intro: 'Morga: Hi hi hi! Entrem, entrem. A sopa já está fervendo.', p2: 'Morga: Bichinhos do brejo, venham jantar!', p3: 'Morga: Vou cozinhar todos vocês no meu caldeirão!',
          death: 'Morga: Meu caldeirão... meu brejo... a Ordem prometeu...', tip: 'Dica: cada poção faz uma coisa. A roxa explode, a marrom vira lama e a verde envenena.' }
      }
    },
    bossPatterns: {
      sw_pocoes(e, ph) {
        const n = ph === 1 ? 3 : ph === 2 ? 4 : 6, kinds = ph === 1 ? ['veneno', 'lama'] : ['veneno', 'lama', 'explosiva'];
        for (let i = 0; i < n; i++) {
          const tg = i === 0 ? P : (players.filter(p => !p.dead)[i % Math.max(1, players.filter(p => !p.dead).length)] || P);
          const a = rand(0, TAU), d = i === 0 ? 0 : rand(1.5, 5), t = { x: tg.pos.x + Math.sin(a) * d, z: tg.pos.z + Math.cos(a) * d }; collide(t, 0.5);
          const kind = i === 0 ? kinds[Math.floor(Math.random() * kinds.length)] : kinds[i % kinds.length], K = POT[kind], dur = 1.1 + i * 0.14;
          const m = new THREE.Group();
          const b = new THREE.Mesh(G('swPotB', () => new THREE.SphereGeometry(0.28, 10, 8)), BM(K.c)); m.add(b);
          const nk = new THREE.Mesh(G('swPotN', () => new THREE.CylinderGeometry(0.08, 0.1, 0.25, 6)), BM(0xe8e0c8)); nk.position.y = 0.3; m.add(nk);
          m.position.set(e.pos.x, 3.5, e.pos.z); roomGroup.add(m);
          pots.push({ m, t: 0, dur, x0: e.pos.x, z0: e.pos.z, x1: t.x, z1: t.z, c: K.c });
          telegraph(t.x, t.z, K.r, dur, K.c, tt => {
            const x = tt.x, z = tt.z;
            emit(x, 0.5, z, 0xe8f0ff, 10, { speed: 3, up: 2, life: 0.3, size: 0.3 });
            if (kind === 'veneno') { boom(x, z, 0x8aff3a, 24); addHazard(x, z, K.r, 'poison', 5); eachPlayer(pl => { if (Math.hypot(pl.pos.x - x, pl.pos.z - z) < K.r + pl.r * 0.5) hurtPlayer(12, { x, z }); }); }
            else if (kind === 'lama') { emit(x, 0.4, z, 0x6a4a2a, 30, { speed: 4, up: 3, life: 0.6, size: 0.7 }); addHazard(x, z, K.r, 'mud', 6); eachPlayer(pl => { if (Math.hypot(pl.pos.x - x, pl.pos.z - z) < K.r + pl.r * 0.5) { if (hurtPlayer(10, { x, z }) === true) pl.slowT = Math.max(pl.slowT, 1.5); } }); }
            else { boom(x, z, 0xc060ff, 40, 1.3); ringFx(x, z, 0xc060ff, K.r + 0.8); shake(0.35); eachPlayer(pl => { if (Math.hypot(pl.pos.x - x, pl.pos.z - z) < K.r + pl.r * 0.5) hurtPlayer(22, { x, z }); }); }
          });
        }
        e.slamT = 1;
      },
      sw_maos(e, ph) {
        const n = ph === 2 ? 4 : 6, al = players.filter(p => !p.dead), spots = [];
        for (const p of al) spots.push([p.pos.x, p.pos.z]);
        while (spots.length < n) { const p = al[Math.floor(Math.random() * al.length)] || P, a = rand(0, TAU), d = rand(2, 5.5); spots.push([p.pos.x + Math.sin(a) * d, p.pos.z + Math.cos(a) * d]); }
        for (const [sx, sz] of spots.slice(0, n)) {
          const t = { x: sx, z: sz }; collide(t, 0.5);
          telegraph(t.x, t.z, 1.7, 1.15, 0x8a6a3a, tt => {
            const x = tt.x, z = tt.z;
            addHazard(x, z, 2.1, 'mud', 5);
            emit(x, 0.3, z, 0x5a4a2a, 22, { speed: 3, up: 3.5, life: 0.6, size: 0.6 });
            const m = swampHandMesh(handMat); m.position.set(x, -1.4, z); m.rotation.y = rand(0, TAU); roomGroup.add(m); hands.push({ m, t: 0 });
            eachPlayer(pl => {
              if (Math.hypot(pl.pos.x - x, pl.pos.z - z) < 1.7 + pl.r * 0.5 && hurtPlayer(16, { x, z }) === true) {
                pl.slowT = Math.max(pl.slowT, 1.4); pl.slowK = 0.12; floatText(pl.pos.x, 2.9, pl.pos.z, 'Agarrado!', '#c8a060');
              }
            });
          });
        }
        e.slamT = 1.2; shake(0.15);
        hint('sw_maos', 'Dica: mãos saem da lama e prendem quem pisar no círculo. A esquiva solta vocês.');
      }
    }
  });
})();
