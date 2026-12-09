/* ---------- Ruínas Élficas (capítulo 3): a cidade natal de Lira, assombrada ---------- */
(() => {
  const ELVEN_LIGHT = [0xffe2b8, 0x5a4a58, 1.12, 0xffb866, 2.05, 0x2c2030];
  const ELVEN_GARDEN = [0xfff0c8, 0x4a5a48, 1.2, 0xffc878, 2.1, 0x283026];
  const ELVEN_LIB = [0xd8e8ff, 0x3a3a52, 1.0, 0xffc890, 1.7, 0x1c1a2a];
  const ELVEN_BOSS = [0xc0dcff, 0x2a2442, 0.95, 0xb8d4ff, 1.4, 0x121624];
  const TEAL = 0x7affd8, GOLD = 0xffd27a;

  /* ---------- modelos ---------- */
  const ghostMat = (c, e, op = 0.78) => std(c, { transparent: true, opacity: op, emissive: e, emissiveIntensity: 0.6, roughness: 0.4 });
  function elvenBuildSpecter() {
    const g = new THREE.Group(), m = ghostMat(0xc8fff4, 0x2ab8a0), hood = ghostMat(0x2a7a70, 0x0a3a34, 0.9);
    const robe = part(g, G('elSpRobe', () => new THREE.ConeGeometry(0.5, 1.5, 12)), m, 0, 1.05, 0); robe.rotation.x = Math.PI;
    for (let i = 0; i < 3; i++) { const t = part(g, G('elSpTail', () => new THREE.ConeGeometry(0.12, 0.6, 6)), m, (i - 1) * 0.18, 0.2, -0.1); t.rotation.x = Math.PI + 0.3; }
    const ch = part(g, G('elSpChest', () => new THREE.SphereGeometry(0.42, 12, 10)), m, 0, 1.7, 0); ch.scale.set(1, 0.7, 0.8);
    part(g, G('elSpHead', () => new THREE.SphereGeometry(0.25, 12, 10)), m, 0, 2.08, 0.04);
    part(g, G('elSpHood', () => new THREE.SphereGeometry(0.3, 12, 10, 0, TAU, 0, 1.8)), hood, 0, 2.12, -0.04);
    for (const s of [-1, 1]) {
      const ear = part(g, G('elEar', () => new THREE.ConeGeometry(0.05, 0.32, 5)), m, s * 0.27, 2.12, 0); ear.rotation.z = -s * 1.25;
      part(g, G('elSpEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0x5affd8), s * 0.09, 2.1, 0.25);
      const a = part(g, G('elSpArm', () => new THREE.CylinderGeometry(0.06, 0.1, 0.7, 6)), m, s * 0.45, 1.55, 0.15); a.rotation.x = -0.9;
    }
    part(g, G('elSpBlade', () => new THREE.BoxGeometry(0.06, 0.1, 1.1)), BM(0x9affe8), 0.45, 1.35, 0.7);
    part(g, G('elSpGuard', () => new THREE.BoxGeometry(0.3, 0.06, 0.06)), BM(GOLD), 0.45, 1.35, 0.17);
    return g;
  }
  function elvenBuildArcher() {
    const g = new THREE.Group(), m = ghostMat(0xd8dcff, 0x5a6ad8), cloak = ghostMat(0x3a3a7a, 0x10123a, 0.92);
    const robe = part(g, G('elArRobe', () => new THREE.ConeGeometry(0.48, 1.6, 12)), cloak, 0, 0.8, 0);
    robe.scale.set(1, 1, 0.9);
    part(g, G('elArBody', () => new THREE.CylinderGeometry(0.24, 0.32, 0.6, 10)), m, 0, 1.55, 0);
    part(g, G('elSpHead', () => new THREE.SphereGeometry(0.25, 12, 10)), m, 0, 2.0, 0.02);
    part(g, G('elSpHood', () => new THREE.SphereGeometry(0.3, 12, 10, 0, TAU, 0, 1.8)), cloak, 0, 2.04, -0.05);
    for (const s of [-1, 1]) {
      const ear = part(g, G('elEar', () => new THREE.ConeGeometry(0.05, 0.32, 5)), m, s * 0.27, 2.04, 0); ear.rotation.z = -s * 1.25;
      part(g, G('elSpEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0xc8d0ff), s * 0.09, 2.02, 0.24);
    }
    const bow = part(g, G('elArBow', () => new THREE.TorusGeometry(0.62, 0.04, 6, 20, Math.PI)), BM(0xb8c8ff), -0.4, 1.5, 0.35); bow.rotation.set(0, Math.PI / 2, Math.PI / 2);
    part(g, G('elArStr', () => new THREE.BoxGeometry(0.01, 1.24, 0.01)), BM(0xffffff), -0.4, 1.5, 0.35);
    part(g, G('elArArrow', () => new THREE.BoxGeometry(0.04, 0.04, 0.9)), BM(0xe8ecff), -0.32, 1.5, 0.55);
    const q = part(g, G('elArQuiv', () => new THREE.CylinderGeometry(0.1, 0.1, 0.6, 8)), cloak, 0.15, 1.6, -0.3); q.rotation.z = -0.4;
    return g;
  }
  function elvenBuildSentinel() {
    const g = new THREE.Group(), st = std(0xd6d0c0, { roughness: 0.9, flatShading: true }), moss = std(0x5a7a3a, { roughness: 1, flatShading: true }), rune = BM(0x5affd8);
    for (const s of [-1, 1]) part(g, gaitGeometry('leg','elSeLeg', () => new THREE.BoxGeometry(0.3, 0.75, 0.34)), st, s * 0.24, 0.38, 0);
    part(g, G('elSeSkirt', () => new THREE.CylinderGeometry(0.4, 0.55, 0.45, 8)), st, 0, 0.85, 0);
    part(g, G('elSeTorso', () => new THREE.CylinderGeometry(0.55, 0.4, 0.9, 8)), st, 0, 1.4, 0);
    part(g, G('elSeRune', () => new THREE.BoxGeometry(0.08, 0.5, 0.05)), rune, 0, 1.45, 0.44);
    part(g, G('elSeHead', () => new THREE.SphereGeometry(0.26, 10, 8)), st, 0, 2.08, 0.05);
    part(g, G('elSeHelm', () => new THREE.ConeGeometry(0.3, 0.55, 8)), st, 0, 2.42, 0.02);
    part(g, G('elSeCrest', () => new THREE.BoxGeometry(0.06, 0.4, 0.5)), moss, 0, 2.5, -0.05);
    for (const s of [-1, 1]) {
      part(g, G('elSeEye', () => new THREE.SphereGeometry(0.05, 6, 6)), rune, s * 0.09, 2.1, 0.27);
      part(g, G('elSePad', () => new THREE.SphereGeometry(0.24, 8, 6, 0, TAU, 0, Math.PI / 2)), st, s * 0.58, 1.78, 0);
      part(g, G('elSeMoss', () => new THREE.DodecahedronGeometry(0.16)), moss, s * 0.5, 1.92, -0.1);
    }
    const sh = part(g, G('elSeShield', () => new THREE.BoxGeometry(0.12, 1.2, 0.75)), st, -0.72, 1.3, 0.2); sh.rotation.y = 0.3;
    part(g, G('elSeShRune', () => new THREE.OctahedronGeometry(0.14)), rune, -0.8, 1.4, 0.32);
    const sw = part(g, G('elSeSword', () => new THREE.BoxGeometry(0.12, 1.7, 0.04)), std(0xe8e4dc, { metalness: 0.3, roughness: 0.5 }), 0.7, 1.4, 0.45); sw.rotation.x = 0.5;
    part(g, G('elSeHilt', () => new THREE.BoxGeometry(0.45, 0.08, 0.1)), std(0xc8a050, { metalness: 0.7, roughness: 0.3 }), 0.7, 0.72, 0.05);
    g.scale.setScalar(1.3);
    return g;
  }
  function elvenBuildWisp() {
    const g = new THREE.Group();
    const shell = part(g, G('elWiShell', () => new THREE.SphereGeometry(0.38, 14, 10)), std(0x9affe8, { transparent: true, opacity: 0.45, emissive: 0x3affc8, emissiveIntensity: 1.2 }), 0, 0.85, 0);
    shell.castShadow = false;
    part(g, G('elWiCore', () => new THREE.SphereGeometry(0.18, 10, 8)), BM(0xeafff8), 0, 0.85, 0);
    const spin = new THREE.Group(); spin.position.y = 0.85; g.add(spin); g.userData.spinG = spin;
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; const c = part(spin, G('elWiFl', () => new THREE.ConeGeometry(0.09, 0.5, 5)), BM(k % 2 ? 0xc89aff : 0x7affd8), Math.sin(a) * 0.38, 0.1, Math.cos(a) * 0.38); c.rotation.set(Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9); }
    return g;
  }
  function elvenBuildObelisk() {
    const g = new THREE.Group(), mar = std(0xe6e0d0, { roughness: 0.55, flatShading: true }), dark = std(0x5a5660, { roughness: 0.8 });
    part(g, G('elObBase', () => new THREE.CylinderGeometry(0.95, 1.05, 0.4, 8)), dark, 0, 0.2, 0);
    const sh = part(g, G('elObShaft', () => new THREE.CylinderGeometry(0.28, 0.5, 2.7, 4)), mar, 0, 1.75, 0); sh.rotation.y = Math.PI / 4;
    for (const y of [1.0, 1.7, 2.4]) { const b = part(g, G('elObBand' + y, () => new THREE.CylinderGeometry(0.5 - (y - 0.4) * 0.082, 0.5 - (y - 0.4) * 0.082, 0.09, 4)), BM(0x5affd8), 0, y, 0); b.rotation.y = Math.PI / 4; b.scale.setScalar(1.06); b.castShadow = false; }
    const cry = part(g, G('elObCry', () => new THREE.OctahedronGeometry(0.34)), std(0x9affe8, { emissive: 0x2affc0, emissiveIntensity: 1.4, flatShading: true, roughness: 0.2 }), 0, 3.5, 0); cry.scale.set(1, 1.7, 1);
    g.userData.cry = cry;
    return g;
  }
  function elvenBuildQueen(echo) {
    const g = new THREE.Group();
    const robeM = echo ? ghostMat(0xc8fff4, 0x3affd0, 0.5) : std(0xcfeee8, { emissive: 0x2a8a80, emissiveIntensity: 0.3, roughness: 0.5 });
    const skin = echo ? robeM : std(0xe4f2ee, { emissive: 0x3a8a80, emissiveIntensity: 0.35 });
    const gold = std(0xe8c060, { metalness: 0.8, roughness: 0.3 }), hair = echo ? robeM : std(0xe8eef8, { emissive: 0x6a8aa0, emissiveIntensity: 0.3 });
    const robe = part(g, G('elQRobe', () => new THREE.ConeGeometry(1.35, 3.3, 18)), robeM, 0, 1.65, 0);
    if (!echo) {
      part(g, G('elQHem', () => new THREE.TorusGeometry(1.25, 0.07, 6, 28)), BM(0x7affd8), 0, 0.2, 0).rotation.x = Math.PI / 2;
      const over = part(g, G('elQOver', () => new THREE.ConeGeometry(1.55, 2.4, 18, 1, true)), new THREE.MeshStandardMaterial({ color: 0x2a8a80, transparent: true, opacity: 0.55, emissive: 0x1a8a78, emissiveIntensity: 0.6, side: THREE.DoubleSide, depthWrite: false }), 0, 1.5, 0); over.castShadow = false;
      part(g, G('elQStripe', () => new THREE.BoxGeometry(0.22, 2.6, 0.06)), gold, 0, 1.75, 0.62).rotation.x = -0.37;
      for (const s of [-1, 1]) { const sl = part(g, G('elQSleeve', () => new THREE.ConeGeometry(0.32, 1.5, 10)), robeM, s * 1.0, 3.1, 0.25); sl.rotation.set(-0.4, 0, s * 0.75); }
    }
    part(g, G('elQTorso', () => new THREE.CylinderGeometry(0.42, 0.62, 1.1, 12)), robeM, 0, 3.6, 0);
    part(g, G('elQBelt', () => new THREE.TorusGeometry(0.62, 0.07, 6, 20)), gold, 0, 3.1, 0).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) part(g, G('elQPaul', () => new THREE.SphereGeometry(0.26, 10, 8, 0, TAU, 0, Math.PI / 2)), gold, s * 0.52, 4.05, 0);
    part(g, G('elQHead', () => new THREE.SphereGeometry(0.4, 16, 12)), skin, 0, 4.55, 0.02);
    part(g, G('elQHair', () => new THREE.BoxGeometry(0.78, 1.7, 0.3)), hair, 0, 3.95, -0.32);
    part(g, G('elQCrownR', () => new THREE.TorusGeometry(0.38, 0.06, 6, 20)), gold, 0, 4.85, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.45, x = Math.sin(a) * 0.38, z = Math.cos(a) * 0.38, h = i === 2 ? 0.65 : 0.42;
      part(g, G('elQSpk' + h, () => new THREE.ConeGeometry(0.06, h, 5)), gold, x, 4.85 + h / 2, z);
      part(g, G('elQGem', () => new THREE.OctahedronGeometry(0.06)), BM(i === 2 ? 0xc070ff : 0x7affd8), x, 4.88 + h, z);
    }
    for (const s of [-1, 1]) { const ear = part(g, G('elQEar', () => new THREE.ConeGeometry(0.07, 0.5, 5)), skin, s * 0.43, 4.6, -0.02); ear.rotation.z = -s * 1.2; }
    g.userData.eyes = [-1, 1].map(s => part(g, G('elQEye', () => new THREE.SphereGeometry(0.075, 8, 8)), BM(echo ? 0xeafff8 : 0x7affd8), s * 0.14, 4.58, 0.36));
    part(g, G('elQHalo', () => new THREE.TorusGeometry(0.95, 0.04, 6, 32)), BM(echo ? 0x7affd8 : 0xfff0b0), 0, 4.7, -0.55);
    if (!echo) {
      const frag = part(g, G('elQFrag', () => new THREE.OctahedronGeometry(0.26)), std(0x140a1c, { emissive: 0x8a2aff, emissiveIntensity: 1.1, flatShading: true, metalness: 0.4, roughness: 0.2 }), 0, 3.75, 0.5); frag.scale.set(1, 1.5, 0.7);
      const wingM = new THREE.MeshBasicMaterial({ color: 0x9affe8, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
      for (const s of [-1, 1]) {
        const w = new THREE.Mesh(G('elQWing', () => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(1.2, 1.6, 2.3, 1.9); sh.quadraticCurveTo(1.7, 0.6, 2.0, -0.6); sh.quadraticCurveTo(1.0, -0.2, 0, -0.4); return new THREE.ShapeGeometry(sh); }), wingM);
        w.position.set(s * 0.3, 3.7, -0.45); w.scale.x = s; w.rotation.y = s * -0.45; g.add(w);
      }
    }
    const hm = echo ? BM(0xc8fff4) : BM(0x9affe8);
    g.userData.hands = [-1, 1].map(s => part(g, G('elQHand', () => new THREE.SphereGeometry(0.3, 12, 10)), hm, s * 1.55, 2.2, 0.55));
    if (!echo) { bossBase(g, 0x9affe8); g.scale.setScalar(1.12); }
    return g;
  }

  /* ---------- texturas ---------- */
  function elvenFloorTex() {
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#5e5a4e'; g.fillRect(0, 0, w, h);
      const n = 4, s = w / n;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const L = rand(62, 74), x0 = x * s + 3, y0 = y * s + 3, ss = s - 6;
        if (Math.random() < 0.035) { g.fillStyle = `hsl(${rand(80, 110)},30%,${rand(22, 30)}%)`; g.fillRect(x0, y0, ss, ss); for (let i = 0; i < 160; i++) { g.strokeStyle = `hsl(${rand(80, 120)},${rand(30, 50)}%,${rand(25, 42)}%)`; g.lineWidth = 1.5; const px = x0 + rand(0, ss), py = y0 + rand(0, ss); g.beginPath(); g.moveTo(px, py); g.lineTo(px + rand(-2, 2), py - rand(3, 8)); g.stroke(); } continue; }
        const gr = g.createLinearGradient(x0, y0, x0 + ss, y0 + ss); gr.addColorStop(0, `hsl(${rand(36, 44)},${rand(12, 20)}%,${L + 3}%)`); gr.addColorStop(1, `hsl(${rand(30, 40)},${rand(10, 18)}%,${L - 6}%)`);
        g.fillStyle = gr; g.fillRect(x0, y0, ss, ss);
        for (let i = 0; i < 3; i++) { g.strokeStyle = `rgba(120,105,90,${rand(0.15, 0.3)})`; g.lineWidth = rand(0.8, 2); g.beginPath(); let px = x0 + rand(0, ss), py = y0; g.moveTo(px, py); for (let k = 0; k < 5; k++) { px += rand(-18, 18); py += ss / 5; g.lineTo(clamp(px, x0, x0 + ss), py); } g.stroke(); }
        for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${rand(0.02, 0.08)})`; g.fillRect(x0 + rand(0, ss - 6), y0 + rand(0, ss - 6), rand(2, 6), rand(2, 6)); }
        g.fillStyle = 'rgba(255,245,220,0.18)'; g.fillRect(x0, y0, ss, 3);
        g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(x0, y0 + ss - 3, ss, 3);
        if (Math.random() < 0.55) { g.strokeStyle = 'rgba(30,24,20,0.75)'; g.lineWidth = rand(1.2, 2.2); g.beginPath(); let px = x0 + rand(0, ss), py = y0 + rand(0, ss); g.moveTo(px, py); for (let k = 0; k < 6; k++) { px += rand(-22, 22); py += rand(-22, 22); g.lineTo(clamp(px, x0, x0 + ss), clamp(py, y0, y0 + ss)); } g.stroke(); }
      }
      for (let i = 0; i < 26; i++) { const vert = Math.random() < 0.5, k = Math.floor(rand(0, n + 1)) * s; g.strokeStyle = `hsla(${rand(80, 115)},45%,${rand(26, 38)}%,0.8)`; g.lineWidth = rand(3, 6); g.beginPath(); const a = rand(0, w), b = a + rand(30, 90); if (vert) { g.moveTo(k, a); g.lineTo(k + rand(-2, 2), b); } else { g.moveTo(a, k); g.lineTo(b, k + rand(-2, 2)); } g.stroke(); }
      for (let r = 0; r < 4; r++) {
        let px = rand(0, w), py = rand(0, h), a = rand(0, TAU), lw = rand(5, 9);
        for (let k = 0; k < 26; k++) { const nx = px + Math.cos(a) * 9, ny = py + Math.sin(a) * 9; g.strokeStyle = '#3a2818'; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); g.strokeStyle = 'rgba(160,120,80,0.35)'; g.lineWidth = lw * 0.3; g.beginPath(); g.moveTo(px, py - lw * 0.2); g.lineTo(nx, ny - lw * 0.2); g.stroke(); px = nx; py = ny; a += rand(-0.35, 0.35); lw = Math.max(1.5, lw * 0.96); if (Math.random() < 0.12) { g.strokeStyle = '#3a2818'; g.lineWidth = lw * 0.5; g.beginPath(); g.moveTo(px, py); g.lineTo(px + rand(-20, 20), py + rand(-20, 20)); g.stroke(); } }
      }
      for (let i = 0; i < 30; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,240,200,.9)' : 'rgba(150,255,220,.8)'; g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(1.2, 2.4), 0, TAU); g.fill(); }
    });
  }
  function elvenMosaicTex() {
    return canvasTex(256, 256, (g, w) => {
      const c = w / 2; g.clearRect(0, 0, w, w);
      g.fillStyle = 'rgba(30,60,60,0.55)'; g.beginPath(); g.arc(c, c, 124, 0, TAU); g.fill();
      g.lineWidth = 6; g.strokeStyle = 'rgba(232,196,96,0.95)'; g.beginPath(); g.arc(c, c, 118, 0, TAU); g.stroke();
      g.lineWidth = 3; g.beginPath(); g.arc(c, c, 92, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(120,255,220,0.75)';
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.beginPath(); g.moveTo(c + Math.cos(a) * 88, c + Math.sin(a) * 88); g.lineTo(c + Math.cos(a + 0.22) * 30, c + Math.sin(a + 0.22) * 30); g.lineTo(c, c); g.lineTo(c + Math.cos(a - 0.22) * 30, c + Math.sin(a - 0.22) * 30); g.fill(); }
      g.fillStyle = 'rgba(255,236,170,0.95)'; g.beginPath(); g.arc(c, c, 16, 0, TAU); g.fill();
      for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; g.fillStyle = k % 2 ? 'rgba(232,196,96,.9)' : 'rgba(120,255,220,.8)'; g.beginPath(); g.arc(c + Math.cos(a) * 105, c + Math.sin(a) * 105, 4, 0, TAU); g.fill(); }
      g.strokeStyle = 'rgba(20,14,10,0.7)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); let px = c + rand(-60, 60), py = c + rand(-60, 60); g.moveTo(px, py); for (let k = 0; k < 5; k++) { px += rand(-25, 25); py += rand(-25, 25); g.lineTo(px, py); } g.stroke(); }
    });
  }

  /* ---------- estado do mapa (raios, ecos) ---------- */
  const echoes = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  function elvenBeamEnd(x, z, dx, dz, max) { let L = 1; while (L < max && !blocked(x + dx * L, z + dz * L, 0)) L += 0.5; return L; }

  registerBiome({
    key: 'elven', name: 'Ruínas Élficas', sub: 'A cidade de Lira, agora assombrada',
    light: ELVEN_LIGHT, spawnC: 0x7affd8, gateC: 0x9affe8,
    boss: 'aelindra', bossReward: 'reliquia',
    heroLines: {
      kael: 'Magia élfica pura no ar. E algo podre embaixo dela.',
      nyra: 'Leituras arcanas no máximo. Esses obeliscos estão carregados.',
      lira: 'Casa... Eu jurei que voltaria um dia. Não desse jeito.',
      toran: 'Belas colunas. Pena que vou ter de quebrar algumas.'
    },
    story: {
      intro: [['Narrador', 'O entardecer doura as ruínas. Um dia, aqui se cantava.'], ['Lira', 'Esta é a minha cidade. Eu brincava nesta praça.'], ['Narrador', 'Agora os mortos vagam entre as colunas. E a rainha não descansa.']],
      boss: [['Aelindra', 'Lira, a pequena arqueira. Veio se curvar diante da sua rainha?'], ['Lira', 'Você não é mais a minha rainha. Solte esse cristal!']],
      outro: 'O fragmento se parte. Aelindra sorri em paz e vira luz. Ao sul, o cheiro de brejo anuncia o pântano.'
    },
    rooms: [
      { id: 'e0', n: 'Portão da Cidade', t: 'start', x: 40, z: 112, w: 20, h: 12, lore: 'Um portão élfico caído. Folhas douradas cobrem o mármore rachado.' },
      { id: 'e1', n: 'Praça das Estátuas', t: 'combat', x: 32, z: 78, w: 36, h: 22, reward: 'arma', elObel: { w: [1], p: [[0.2, 0.3], [0.8, 0.3]] },
        waves: [{ el_espectro: 5, el_arqueiro: 2 }, { el_espectro: 3, el_arqueiro: 2, el_fatuo: 3 }], lore: 'Estátuas de heróis élficos vigiam a praça. Os obeliscos ainda guardam a cidade, mas agora contra vocês.' },
      { id: 'e2', n: 'Fonte da Lua', t: 'calm', x: 38, z: 50, w: 24, h: 18, lore: 'A Fonte da Lua ainda corre. Dizem que a rainha bebia aqui antes de cada lua cheia.' },
      { id: 'e3', n: 'Biblioteca de Cristal', t: 'combat', x: -2, z: 44, w: 24, h: 28, reward: 'runa', light: ELVEN_LIB, elObel: { w: [1, 3], p: [[0.25, 0.25], [0.75, 0.75]] },
        waves: [{ el_arqueiro: 3, el_espectro: 3, el_fatuo: 2 }, { el_sentinela: 1, el_arqueiro: 3, el_espectro: 2 }, { el_sentinela: 1, el_fatuo: 3, el_espectro: 3 }], lore: 'Estantes tombadas e cristais que ainda lembram feitiços. As runas dormem entre os livros.' },
      { id: 'e4', n: 'Jardim Prateado', t: 'combat', x: 78, z: 44, w: 24, h: 28, reward: 'vida', light: ELVEN_GARDEN, elObel: { w: [2], p: [[0.25, 0.3], [0.75, 0.3], [0.5, 0.66]] },
        waves: [{ el_espectro: 5, el_fatuo: 3 }, { el_sentinela: 1, el_espectro: 3, el_arqueiro: 2 }, { el_sentinela: 2, el_fatuo: 3, el_arqueiro: 2 }], lore: 'Árvores de prata ainda florescem. No coração do jardim, uma semente ancestral pulsa.' },
      { id: 'e5', n: 'Trono da Rainha Espectral', t: 'boss', x: 28, z: 4, w: 44, h: 28, light: ELVEN_BOSS, lore: 'O salão do trono. Um cristal negro pulsa no peito da rainha.' }],
    cors: [[48, 100, 4, 12], [48, 68, 4, 10], [22, 57, 16, 4], [62, 57, 16, 4], [8, 18, 4, 26], [12, 18, 16, 4], [88, 18, 4, 26], [72, 18, 16, 4]],

    theme(M) {
      echoes.length = 0;
      const boss = M.rooms.find(r => r.t === 'boss');
      const inR = (r, x, z) => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.h;
      const fn = (x, z) => { const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return h - Math.floor(h); };
      buildFloor(new THREE.MeshStandardMaterial({ map: elvenFloorTex(), roughness: 0.7, vertexColors: true }), 10, (x, z) => { const v = 0.88 + 0.12 * fn(Math.floor(x / 2), Math.floor(z / 2)) + 0.05 * Math.sin(x * 0.21) * Math.cos(z * 0.17); return inR(boss, x, z) ? [0.74 * v, 0.8 * v, 0.98 * v] : [0.98 * v, 0.93 * v, 0.84 * v]; });
      const wtex = canvasTex(128, 128, (g, w, h) => {
        g.fillStyle = '#6a6458'; g.fillRect(0, 0, w, h);
        for (let r = 0; r < 3; r++) for (let i = -1; i < 3; i++) {
          const x = i * 64 + (r % 2) * 32 + 2, y = r * 43 + 2;
          g.fillStyle = `hsl(${rand(34, 44)},${rand(10, 18)}%,${rand(58, 70)}%)`; g.fillRect(x, y, 60, 39);
          g.fillStyle = 'rgba(255,245,220,.18)'; g.fillRect(x, y, 60, 3);
          if (Math.random() < 0.4) { g.fillStyle = `hsla(${rand(80, 110)},40%,30%,.55)`; g.beginPath(); g.ellipse(x + rand(0, 60), y + 39, rand(8, 20), rand(4, 9), 0, 0, TAU); g.fill(); }
        }
        g.strokeStyle = 'rgba(40,30,20,.5)'; g.lineWidth = 1.2; for (let i = 0; i < 4; i++) { g.beginPath(); let px = rand(0, w), py = 0; g.moveTo(px, py); for (let k = 0; k < 6; k++) { px += rand(-10, 10); py += 22; g.lineTo(px, py); } g.stroke(); }
      });
      const wcells = buildWalls(wtex, 0x5a7a40, 2.6, 0.8);
      const [bx0, bz0, bx1, bz1] = M.bounds;
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(bx1 - bx0 + 70, bz1 - bz0 + 70), std(0x3a4228, { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.set((bx0 + bx1) / 2, -0.03, (bz0 + bz1) / 2); ground.receiveShadow = true; roomGroup.add(ground);

      /* materiais */
      const marble = std(0xe2dccc, { roughness: 0.6 }), marbleD = std(0xb8b0a0, { roughness: 0.8, flatShading: true }), goldM = std(0xd8b050, { metalness: 0.75, roughness: 0.3 });
      const trunkM = std(0xc8ccc8, { roughness: 0.6 }), leafA = std(0xd8c486, { flatShading: true, roughness: 0.85 }), leafB = std(0xa8c8c0, { flatShading: true, roughness: 0.8, emissive: 0x1a4a40, emissiveIntensity: 0.25 });
      const cry = std(0x8affe0, { emissive: 0x1ac8a0, emissiveIntensity: 1.0, roughness: 0.15, flatShading: true });
      const cryV = std(0x3a1a4a, { emissive: 0x8a2aff, emissiveIntensity: 1.0, roughness: 0.2, flatShading: true });
      const L = { shaft: [], base: [], cap: [], stub: [], drum: [], archT: [], key: [], stPed: [], stRobe: [], stHead: [], stStaff: [], stOrb: [], trunk: [], canA: [], canB: [], bloom: [], cA: [], cB: [], rub: [], roots: [], grass: [], flw: [], banA: [], banT: [], rune: [], runeD: [], basin: [], basinB: [], shelf: [], book: [], bench: [], posts: [], bulbs: [] };

      /* árvores de prata fora dos muros */
      const wset = new Set(wcells.map(c => c[0] + ',' + c[1])), g = M.g;
      for (let b = 0; b < g.h; b++) for (let a = 0; a < g.w; a++) {
        const i = a + g.x0, j = b + g.z0;
        if (isFloor(i, j) || wset.has(i + ',' + j) || srand() > 0.3) continue;
        let near = 99; for (let dj = -6; dj <= 6; dj++) for (let di = -6; di <= 6; di++) if (isFloor(i + di, j + dj)) near = Math.min(near, Math.max(Math.abs(di), Math.abs(dj)));
        if (near < 2 || near > 6) continue;
        let front = false; for (let k = 1; k <= 7; k++) if (isFloor(i, j - k) || isFloor(i - 1, j - k) || isFloor(i + 1, j - k)) { front = true; break; }
        if (front) continue;
        const x = i + sr(0.1, 0.9), z = j + sr(0.1, 0.9), h = sr(4, 7);
        L.trunk.push([x, h / 2, z, 0, sr(0.7, 1.0), h, sr(0.7, 1.0)]);
        const ca = srand() < 0.6 ? L.canA : L.canB; ca.push([x, h + 0.2, z, sr(0, 3), sr(1.3, 1.8), sr(1.0, 1.4), sr(1.3, 1.8)]); ca.push([x + sr(-0.8, 0.8), h + 1.1, z + sr(-0.8, 0.8), sr(0, 3), sr(0.8, 1.1), sr(0.7, 1.0), sr(0.8, 1.1)]); if (srand() < 0.5) L.bloom.push([x + sr(-1, 1), h + sr(0, 1), z + sr(-1, 1)]);
        if (srand() < 0.3) { const s = sr(0.6, 1.2); L.shaft.push([x + 2, s * 1.2, z, 0, 1, s * 2.4, 1]); L.base.push([x + 2, 0.2, z, 0]); }
      }

      /* peças */
      const column = (x, z, h, broken = false, obs = true) => {
        L.shaft.push([x, h / 2 + 0.35, z, sr(0, 3), 1, h, 1]); L.base.push([x, 0.2, z, 0]);
        if (broken) { L.stub.push([x, h + 0.4, z, sr(0, 3), 0.55, 0.35, 0.55]); for (let k = 0; k < 2; k++) L.drum.push([x + sr(-2, 2), 0.5, z + sr(1, 2.4), sr(0, 3), 1, sr(0.6, 1.1), 1, 0, Math.PI / 2]); }
        else L.cap.push([x, h + 0.5, z, 0]);
        if (obs) addObs(x, z, 0.72);
      };
      const arch = (x, z, hw, rotY, h = 3.2) => {
        const cx = Math.cos(rotY), sx = -Math.sin(rotY);
        for (const s of [-1, 1]) { const px = x + cx * hw * s, pz = z + sx * hw * s; L.shaft.push([px, h / 2 + 0.35, pz, 0, 0.75, h, 0.75]); L.base.push([px, 0.2, pz, 0, 0.8, 1, 0.8]); L.cap.push([px, h + 0.5, pz, rotY, 0.8, 1, 0.8]); addObs(px, pz, 0.55); }
        L.archT.push([x, h + 0.6, z, rotY, hw, hw, 1.4]);
        L.key.push([x, h + 0.6 + hw, z, rotY]);
      };
      const statue = (x, z, ry, headless = false) => {
        L.stPed.push([x, 0.35, z, ry]); L.stRobe.push([x, 1.65, z, ry]);
        if (!headless) L.stHead.push([x, 2.85, z, ry]); else L.rub.push([x + sr(-1, 1), 0.2, z + sr(0.8, 1.4), sr(0, 3), 0.28, 0.24, 0.28]);
        const ox = Math.cos(ry) * 0.5, oz = -Math.sin(ry) * 0.5;
        L.stStaff.push([x + ox, 1.85, z + oz, 0]); L.key.push([x + ox, 3.0, z + oz, 0, 0.55, 0.55, 0.55]);
        addObs(x, z, 0.8);
      };
      const tree = (x, z, s = 1, obs = true) => {
        L.trunk.push([x, 1.7 * s, z, 0, 1.1 * s, 3.4 * s, 1.1 * s]);
        for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; L.roots.push([x + Math.sin(a) * 0.6 * s, 0.15, z + Math.cos(a) * 0.6 * s, 0, 0.22 * s, 1.2 * s, 0.22 * s, Math.cos(a) * 1.3, -Math.sin(a) * 1.3]); }
        for (let i = 0; i < 3; i++) (i === 1 ? L.canB : L.canA).push([x + sr(-0.7, 0.7) * s, (3.6 + i * 0.45) * s, z + sr(-0.7, 0.7) * s, sr(0, 3), sr(1.1, 1.5) * s, sr(0.8, 1.1) * s, sr(1.1, 1.5) * s]);
        for (let i = 0; i < 5; i++) L.bloom.push([x + sr(-1.3, 1.3) * s, sr(3.2, 4.6) * s, z + sr(-1.3, 1.3) * s]);
        if (obs) addObs(x, z, 0.65 * s);
      };
      const cluster = (x, z, s = 1, obs = true, corrupt = false) => {
        const n = 3 + Math.floor(sr(0, 3));
        for (let k = 0; k < n; k++) { const a = sr(0, TAU), d = k ? sr(0.25, 0.65) * s : 0, h = (k ? sr(0.7, 1.4) : sr(1.5, 2.2)) * s, rr = sr(0.18, 0.3) * s; (corrupt && k % 2 === 0 ? L.cB : L.cA).push([x + Math.sin(a) * d, h * 0.45, z + Math.cos(a) * d, sr(0, 3), rr, h * 0.55, rr, Math.cos(a) * 0.3, -Math.sin(a) * 0.3]); }
        L.rub.push([x, 0.08, z, sr(0, 3), 0.7 * s, 0.25 * s, 0.7 * s]);
        if (obs) addObs(x, z, 0.75 * s);
        MAP.spots.push({ x, y: 1.2, z, color: corrupt ? 0xa04aff : 0x6affd0, base: 9, flame: false });
      };
      const banner = (x, z) => { L.banA.push([x, 1.7, z + 0.06, 0]); L.banT.push([x, 2.55, z + 0.08, 0]); };
      const runeSpot = (x, z) => { L.rune.push([x, 0.04, z, 0, 1.5, 1, 1.5]); L.runeD.push([x, 0.035, z, 0, 1.15, 1, 1.15]); };
      const basin = (x, z) => { L.basin.push([x, 0.55, z, 0, 1, 1, 1, Math.PI / 2, 0]); L.basinB.push([x, 0.25, z, 0]); addObs(x, z, 1.3); for (let k = 0; k < 3; k++) L.rub.push([x + sr(-1.6, 1.6), 0.1, z + sr(1, 1.8), sr(0, 3), sr(0.15, 0.3), sr(0.1, 0.2), sr(0.15, 0.3)]); };
      const mosaicM = new THREE.MeshStandardMaterial({ map: elvenMosaicTex(), transparent: true, roughness: 0.4, depthWrite: false });
      const mos = [], mosaic = (x, z, s) => mos.push([x, 0.025, z, 0, s, 1, s]);

      /* arcos nas portas */
      for (const r of M.rooms) for (const d of r.doorGroups) {
        const ix = d.cx - d.ox * 0.9, iz = d.cz - d.oz * 0.9;
        if (d.side === 's') continue;
        arch(ix, iz, 2.75, d.side === 'n' || d.side === 's' ? 0 : Math.PI / 2, r.t === 'boss' ? 3.6 : 3.0);
      }

      for (const r of M.rooms) {
        const X = f => r.x + r.w * f, Z = f => r.z + r.h * f, cx = X(0.5), cz = Z(0.5);
        if (r.id === 'e0') {
          statue(X(0.12), Z(0.3), Math.PI / 2 + 0.3); statue(X(0.88), Z(0.3), -Math.PI / 2 - 0.3, true);
          tree(X(0.16), Z(0.78), 0.85); tree(X(0.84), Z(0.75), 0.9);
          column(X(0.3), Z(0.55), 2.2, true); column(X(0.7), Z(0.6), 1.4, true);
          lightShaft(X(0.5), Z(0.5), 3.0, 0xffd8a0, 0.09);
          mosaic(cx, Z(0.55), 5);
        }
        if (r.id === 'e1') {
          for (const [fx, fz, h, br] of [[0.33, 0.28, 3.4, false], [0.67, 0.28, 2.0, true], [0.33, 0.74, 1.6, true], [0.67, 0.74, 3.4, false]]) column(X(fx), Z(fz), h, br);
          for (const fx of [0.12, 0.88]) statue(X(fx), Z(0.55), fx < 0.5 ? Math.PI / 2 : -Math.PI / 2, fx > 0.5);
          statue(X(0.28), r.z + 1.3, 0); statue(X(0.72), r.z + 1.3, 0, true);
          mosaic(cx, cz, 9);
          tree(X(0.06), Z(0.12), 0.8); tree(X(0.94), Z(0.88), 0.8);
          for (const fx of [0.14, 0.86]) banner(X(fx), r.z);
          for (const [fx, fz] of r.elObel.p) runeSpot(X(fx), Z(fz));
          cluster(X(0.94), Z(0.14), 0.7); cluster(X(0.06), Z(0.86), 0.7);
        }
        if (r.id === 'e2') {
          fountain(cx, Z(0.55), 0x8affe0);
          lightShaft(cx, Z(0.55), 4.0, 0xffe0a8, 0.1);
          tree(X(0.12), Z(0.22)); tree(X(0.88), Z(0.22)); tree(X(0.12), Z(0.82), 0.85); tree(X(0.88), Z(0.82), 0.85);
          statue(X(0.5), r.z + 1.4, 0);
          for (const [fx, fz] of [[0.3, 0.35], [0.7, 0.35]]) { L.bench.push([X(fx), 0.4, Z(fz), 0]); addObs(X(fx), Z(fz), 0.6); }
          for (const fx of [0.32, 0.68]) banner(X(fx), r.z);
          for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; L.flw.push([cx + Math.sin(a) * 2.6, 0.1, Z(0.55) + Math.cos(a) * 2.6]); }
        }
        if (r.id === 'e3') {
          for (let k = 0; k < 6; k++) { const x = X(0.12 + k * 0.152); if (!nearDoor(r, x, r.z + 0.7, 3.6)) { L.shelf.push([x, 1.3, r.z + 0.7, 0]); addObs(x, r.z + 0.7, 0.8); for (let b = 0; b < 6; b++) L.book.push([x + sr(-0.7, 0.7), sr(0.5, 2.3), r.z + 0.95, sr(-0.2, 0.2), 1, sr(0.8, 1.2), 1]); } }
          for (const fz of [0.3, 0.55, 0.8]) for (const fx of [0.05, 0.95]) { const x = X(fx), z = Z(fz); if (nearDoor(r, x, z, 3.5)) continue; L.shelf.push([x, 1.3, z, Math.PI / 2]); addObs(x, z - 0.8, 0.6); addObs(x, z + 0.8, 0.6); }
          for (let k = 0; k < 4; k++) { const x = X(sr(0.25, 0.75)), z = Z(sr(0.4, 0.6)); L.shelf.push([x, 0.35, z, sr(0, 3), 1, 1, 1, Math.PI / 2, 0]); }
          for (let k = 0; k < 16; k++) L.book.push([X(sr(0.1, 0.9)), 0.06, Z(sr(0.15, 0.9)), sr(0, 3), 1.6, 0.5, 1.6, Math.PI / 2, sr(-0.3, 0.3)]);
          cluster(X(0.2), Z(0.55), 1.1); cluster(X(0.8), Z(0.45), 1.1); cluster(X(0.5), Z(0.88), 0.8);
          column(X(0.3), Z(0.15), 3.4); column(X(0.7), Z(0.15), 3.4);
          for (const [fx, fz] of r.elObel.p) runeSpot(X(fx), Z(fz));
          mosaic(cx, cz, 7);
        }
        if (r.id === 'e4') {
          for (const [fx, fz, s] of [[0.2, 0.55, 1], [0.8, 0.55, 1], [0.15, 0.12, 0.8], [0.85, 0.12, 0.85], [0.3, 0.9, 0.8], [0.7, 0.92, 0.8]]) tree(X(fx), Z(fz), s);
          basin(X(0.5), Z(0.88));
          column(X(0.4), Z(0.62), 1.2, true); statue(X(0.95), Z(0.82), -Math.PI / 2, true);
          lightShaft(X(0.35), Z(0.4), 2.6, 0xffe0a8, 0.08); lightShaft(X(0.68), Z(0.7), 2.4, 0xffe0a8, 0.08);
          for (const [fx, fz] of r.elObel.p) runeSpot(X(fx), Z(fz));
          for (let k = 0; k < 40; k++) { const x = X(sr(0.05, 0.95)), z = Z(sr(0.05, 0.95)); if (Math.hypot(x - cx, z - cz) < 4) continue; L.flw.push([x, 0.1, z]); L.grass.push([x + 0.2, 0.18, z, sr(0, 3), 0.14, sr(0.3, 0.5), 0.14]); }
        }
        if (r.id === 'e5') {
          const seat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 2.0), marble); seat.position.set(cx, 0.5, r.z + 1.6); rAdd(seat);
          const back = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.4, 0.5), marble); back.position.set(cx, 2.2, r.z + 0.5); rAdd(back);
          const tip = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.8, 4), marble); tip.rotation.y = Math.PI / 4; tip.scale.z = 0.25; tip.position.set(cx, 5.3, r.z + 0.5); rAdd(tip);
          const trim = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 0.6), goldM); trim.position.set(cx, 4.4, r.z + 0.55); rAdd(trim);
          const gem = new THREE.Mesh(G('elThGem', () => new THREE.OctahedronGeometry(0.4)), cryV); gem.position.set(cx, 3.3, r.z + 0.8); gem.scale.set(1, 1.5, 0.6); roomGroup.add(gem);
          addObs(cx, r.z + 1.3, 1.8);
          for (const s of [-1, 1]) { cluster(cx + s * 4.2, r.z + 1.6, 1.1, true, true); banner(cx + s * 7.5, r.z); banner(cx + s * 13, r.z); }
          for (const [fx, fz, h, br] of [[0.18, 0.3, 3.8, false], [0.82, 0.3, 3.8, false], [0.18, 0.72, 2.0, true], [0.82, 0.72, 3.8, false]]) column(X(fx), Z(fz), h, br);
          for (const [fx, fz] of [[0.06, 0.12], [0.94, 0.12], [0.06, 0.9], [0.94, 0.9]]) cluster(X(fx), Z(fz), 0.8, true, fx > 0.5);
          mosaic(cx, Z(0.55), 12);
          for (const fx of [0.3, 0.7]) statue(X(fx), r.z + 1.2, 0, fx > 0.5);
        }
        wallScatter(r, r.t === 'start' ? 6 : 12, (x, z) => {
          if (srand() < 0.5) L.rub.push([x, 0.12, z, sr(0, 3), sr(0.25, 0.55), sr(0.18, 0.35), sr(0.25, 0.55)]);
          else L.drum.push([x, 0.45, z, sr(0, 3), 0.85, sr(0.6, 1), 0.85, 0, Math.PI / 2]);
          for (let k = 0; k < 3; k++) L.grass.push([x + sr(-0.7, 0.7), 0.18, z + sr(-0.7, 0.7), sr(0, 3), sr(0.1, 0.16), sr(0.3, 0.55), sr(0.1, 0.16), sr(-0.3, 0.3), sr(-0.3, 0.3)]);
          if (srand() < 0.6) L.flw.push([x + sr(-0.6, 0.6), 0.1, z + sr(-0.6, 0.6)]);
          if (srand() < 0.35) L.roots.push([x, 0.08, z, sr(0, 3), 0.16, sr(1.5, 2.5), 0.16, Math.PI / 2, 0]);
        });
      }

      /* lampiões élficos nos muros */
      autoTorches({ color: 0xffd090, y: 2.1, step: 10, flame: false, base: 12, stand: false });
      for (const s of M.spots) if (s.lx !== undefined && s.base === 12) { const x = s.x + (s.lx || 0) * 0.7, z = s.z + (s.lz || 0) * 0.7; s.x = x; s.z = z; s.lx = s.lz = 0; s.y = 2.3; L.posts.push([x, 1.1, z, 0, 1, 2.2, 1]); L.bulbs.push([x, 2.4, z, 0, 1, 1.6, 1]); }

      inst(G('elShaft', () => new THREE.CylinderGeometry(0.5, 0.56, 1, 12)), marble, L.shaft);
      inst(G('elBase', () => new THREE.BoxGeometry(1.35, 0.4, 1.35)), marbleD, L.base);
      inst(G('elCap', () => new THREE.BoxGeometry(1.3, 0.3, 1.3)), marbleD, L.cap);
      inst(G('elStub', () => new THREE.DodecahedronGeometry(1)), marbleD, [...L.stub, ...L.rub], false);
      inst(G('elShaft', () => new THREE.CylinderGeometry(0.5, 0.56, 1, 12)), marbleD, L.drum, false);
      inst(G('elArchT', () => new THREE.TorusGeometry(1, 0.22, 6, 18, Math.PI)), marble, L.archT);
      inst(G('elKey', () => new THREE.OctahedronGeometry(0.3)), cry, L.key, false);
      inst(G('elStPed', () => new THREE.BoxGeometry(1.2, 0.7, 1.2)), marbleD, L.stPed);
      inst(G('elStRobe', () => new THREE.CylinderGeometry(0.28, 0.55, 1.9, 10)), marble, L.stRobe);
      inst(G('elStHead', () => new THREE.SphereGeometry(0.28, 12, 10)), marble, L.stHead);
      inst(G('elStStaff', () => new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6)), goldM, L.stStaff);
      inst(G('elTrunk', () => new THREE.CylinderGeometry(0.22, 0.4, 1, 8)), trunkM, L.trunk);
      inst(G('elCan', () => new THREE.IcosahedronGeometry(1, 0)), leafA, L.canA);
      inst(G('elCan', () => new THREE.IcosahedronGeometry(1, 0)), leafB, L.canB);
      inst(G('elCry', () => new THREE.OctahedronGeometry(1)), cry, L.cA);
      inst(G('elCry', () => new THREE.OctahedronGeometry(1)), cryV, L.cB);
      inst(G('elRoot', () => new THREE.ConeGeometry(1, 1, 6)), std(0x4a3420, { roughness: 1 }), L.roots);
      inst(G('elGrass', () => new THREE.ConeGeometry(1, 1, 4)), std(0x7a9a40, { roughness: 1 }), L.grass, false);
      inst(G('elFlw', () => new THREE.SphereGeometry(0.09, 6, 5)), BM(0xfff2c0), [...L.flw, ...L.bloom.map(b => [b[0], b[1], b[2], 0, 1.15])], false);
      inst(G('elBanA', () => new THREE.PlaneGeometry(1.2, 2.0)), std(0x1e6a62, { side: THREE.DoubleSide, roughness: 0.9 }), L.banA, false);
      inst(G('elBanT', () => new THREE.BoxGeometry(1.4, 0.12, 0.08)), goldM, L.banT, false);
      inst(G('elRune', () => { const ge = new THREE.RingGeometry(0.85, 1, 6); ge.rotateX(-Math.PI / 2); return ge; }), new THREE.MeshBasicMaterial({ color: 0x7affd8, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }), L.rune, false);
      inst(discGeo(), new THREE.MeshBasicMaterial({ color: 0x3affc0, transparent: true, opacity: 0.12, depthWrite: false, toneMapped: false }), L.runeD, false);
      inst(G('elBasin', () => new THREE.TorusGeometry(1.2, 0.25, 8, 20)), marbleD, L.basin);
      inst(G('elBasinB', () => new THREE.CylinderGeometry(1.25, 1.35, 0.5, 16)), marbleD, L.basinB);
      inst(G('elShelf', () => new THREE.BoxGeometry(1.8, 2.6, 0.5)), std(0x5a3a26, { roughness: 0.9 }), L.shelf);
      inst(G('elBook', () => new THREE.BoxGeometry(0.16, 0.36, 0.26)), std(0x8a2a3a, { roughness: 0.9 }), L.book.filter((_, i) => i % 2), false);
      inst(G('elBook', () => new THREE.BoxGeometry(0.16, 0.36, 0.26)), std(0x2a4a7a, { roughness: 0.9 }), L.book.filter((_, i) => !(i % 2)), false);
      inst(G('elBench', () => new THREE.BoxGeometry(2.2, 0.35, 0.7)), marble, L.bench, false);
      inst(G('elPost', () => new THREE.CylinderGeometry(0.06, 0.09, 1, 6)), goldM, L.posts, false);
      inst(G('elBulb', () => new THREE.OctahedronGeometry(0.18)), BM(0xfff0c0), L.bulbs, false);

      inst(flatPlane(), mosaicM, mos, false);
      let lastKey = '';
      return dt => {
        cry.emissiveIntensity = 0.85 + 0.25 * Math.sin(S.clock * 1.6);
        cryV.emissiveIntensity = 0.9 + 0.35 * Math.sin(S.clock * 2.3);
        /* obeliscos surgem nas runas no começo das ondas marcadas */
        const r = S.cur;
        if (r && r.elObel && S.state === 'fight') {
          const k = r.id + ':' + S.wave;
          if (k !== lastKey) {
            lastKey = k;
            if (r.elObel.w.includes(S.wave)) {
              for (const [fx, fz] of r.elObel.p) { const x = r.x + r.w * fx, z = r.z + r.h * fz; spawnEnemy('el_obelisco', x, z); ringFx(x, z, 0x7affd8, 2.5, 0.6); }
              hint('el_obel', 'Dica: os obeliscos disparam raios onde a faixa brilha. Destruam os obeliscos para pará-los.');
            }
          }
        }
        /* ecos da rainha */
        for (let i = echoes.length - 1; i >= 0; i--) {
          const o = echoes[i]; o.t += dt;
          const k = o.t < 0.3 ? o.t / 0.3 : o.t > o.end - 0.4 ? Math.max(0, (o.end - o.t) / 0.4) : 1;
          o.m.scale.setScalar(0.62 * Math.max(0.01, k)); o.m.position.y = 0.3 + Math.sin(S.clock * 3 + i) * 0.15;
          const tg = nearestPlayer(o.x, o.z);
          if (tg) o.m.rotation.y = Math.atan2(tg.pos.x - o.x, tg.pos.z - o.z);
          if (o.t < o.fireAt[0] && Math.random() < 0.5) emit(o.x, 2.2, o.z, 0x9affe8, 1, { speed: 1, up: 1, life: 0.4, size: 0.5, grav: 0 });
          while (o.fireAt.length && o.t >= o.fireAt[0]) {
            o.fireAt.shift();
            if (tg && !(S.boss && S.boss.dead)) {
              const dx = tg.pos.x - o.x, dz = tg.pos.z - o.z, l = Math.hypot(dx, dz) || 1, a0 = Math.atan2(dx / l, dz / l);
              for (let s = -1; s <= 1; s++) { const a = a0 + s * 0.16; enemyShot(o.src, Math.sin(a), Math.cos(a), 11, 11, 0x9affe8, 0.32); }
              emit(o.x, 1.6, o.z, 0x9affe8, 10, { speed: 3, up: 2, life: 0.4, size: 0.5 });
            }
          }
          if (o.t >= o.end || (S.boss && S.boss.dead) || !S.boss) { roomGroup.remove(o.m); echoes.splice(i, 1); }
        }
        if (Math.random() < dt * 9) emit(camTarget.x + rand(-18, 18), rand(0.4, 2.8), camTarget.z + rand(-12, 12), Math.random() < 0.6 ? 0xfff0a0 : 0xc8ff9a, 1, { speed: 0.35, up: 0.25, life: 2.6, size: 0.28, grav: 0 });
        if (Math.random() < dt * 3) emit(camTarget.x + rand(-18, 18), 6, camTarget.z + rand(-12, 12), 0xffc060, 1, { speed: 0.6, up: 0, down: true, life: 3.2, size: 0.32, grav: -0.5 });
        if (Math.random() < dt * 2.5) emit(camTarget.x + rand(-16, 16), 0.2, camTarget.z + rand(-10, 10), 0x7affd8, 1, { speed: 0.1, up: 0.9, life: 1.8, size: 0.25, grav: 0.1 });
      };
    },

    enemies: {
      el_espectro: { name: 'Espectro Élfico', ai: 'melee', hp: 36, speed: 5.2, r: 0.5, h: 2.3, dmg: 10, atkCd: 0.9, wind: 0.3, fly: true, build: elvenBuildSpecter, color: 0x9affe8 },
      el_arqueiro: { name: 'Arqueiro Fantasma', ai: 'ranged', hp: 30, speed: 3.4, r: 0.5, h: 2.3, dmg: 11, shot: { color: 0xc8d0ff, speed: 14, size: 0.26 }, build: elvenBuildArcher, color: 0xb8c0ff },
      el_sentinela: { name: 'Sentinela de Pedra', ai: 'brute', hp: 240, speed: 2.1, r: 1.05, h: 3.4, dmg: 23, build: elvenBuildSentinel, color: 0xe0dacc },
      el_fatuo: { name: 'Fogo-Fátuo', ai: 'bomber', hp: 18, speed: 6.0, r: 0.42, h: 1.5, dmg: 15, build: elvenBuildWisp, color: 0x7affd8 },
      el_obelisco: { name: 'Obelisco Arcano', ai: 'el_obelisco', hp: 110, speed: 0, r: 0.85, h: 3.9, dmg: 16, build: elvenBuildObelisk, color: 0x7affd8 }
    },
    ai: {
      el_obelisco(e, dt, c) {
        if (e.ax === undefined) { e.ax = e.pos.x; e.az = e.pos.z; e.atk = rand(1.4, 2.6); e.face = 0; }
        e.pos.x = e.ax; e.pos.z = e.az; e.kb.set(0, 0, 0);
        const cr = e.mesh.userData.cry;
        if (cr) { cr.rotation.y += dt * (e.wind > 0 ? 9 : 1.5); cr.position.y = 3.5 + Math.sin(S.clock * 2 + e.wob) * 0.12; }
        if (e.wind > 0) { e.wind -= dt; if (Math.random() < 0.6) emit(e.pos.x, 3.5, e.pos.z, 0x9affe8, 1, { speed: 1.2, up: 0.5, life: 0.3, size: 0.5, grav: 0 }); return; }
        e.atk -= dt * c.slow;
        if (e.atk > 0 || c.dist > 24) return;
        const dx = c.ux, dz = c.uz, sx = e.pos.x + dx * 1.0, sz = e.pos.z + dz * 1.0, Lb = elvenBeamEnd(sx, sz, dx, dz, 22), dur = 1.25;
        e.wind = dur; e.atk = rand(3.2, 4.2);
        teleLine(sx, sz, dx, dz, Lb, 1.4, dur, 0x7affd8, () => {
          if (e.dead) return;
          seg(V(e.pos.x, 3.4, e.pos.z), V(sx + dx * Lb, 0.8, sz + dz * Lb), 0x7affd8, 0.55, 0.35);
          seg(V(e.pos.x, 3.4, e.pos.z), V(sx + dx * Lb, 0.8, sz + dz * Lb), 0xffffff, 0.18, 0.35);
          for (let k = 1; k < Lb; k += 1.5) emit(sx + dx * k, 0.8, sz + dz * k, 0x9affe8, 2, { speed: 1.5, up: 1.5, life: 0.4, size: 0.5 });
          flashAt(e.pos.x, e.pos.z, 0x7affd8, 40);
          eachPlayer(pl => { if (distToSeg(pl.pos.x, pl.pos.z, sx, sz, dx, dz, Lb) < 0.7 + pl.r * 0.5) hurtPlayer(e.T.dmg, { x: e.pos.x, z: e.pos.z }); });
        });
      }
    },
    bosses: {
      aelindra: {
        type: { name: 'Aelindra, a Rainha Espectral', hp: 2000, speed: 2.1, r: 1.6, h: 5.2, build: () => elvenBuildQueen(false), color: 0x9affe8 },
        def: { pools: [['el_laminas', 'volley', 'ring'], ['el_laminas', 'el_ecos', 'summon', 'spiral', 'volley'], ['el_laminas', 'el_ecos', 'summon', 'ring', 'spiral']], summon: ['el_espectro', 'el_espectro', 'el_fatuo'],
          c1: 0x9affe8, c2: 0xfff0b0, c3: 0xc070ff, keep: 6,
          intro: 'Aelindra: Bem-vindos ao meu reino eterno. Fiquem. Para sempre.', p2: 'Aelindra: Meus reflexos verão vocês de todos os lados.', p3: 'Aelindra: A luz desta cidade agora obedece ao Sol Negro!',
          death: 'Aelindra: Lira... cuide... da nossa casa...', tip: 'Dica: as faixas douradas viram lâminas de luz. Fiquem nos espaços entre elas.' }
      }
    },
    bossPatterns: {
      el_laminas(e, ph, c, B) {
        const r = roomAt(e.pos.x, e.pos.z) || S.cur;
        if (!r) return BOSS.ring(e, ph, c, B);
        const sp = ph === 1 ? 5 : 4.5, tg = P;
        const blade = (horiz, v) => {
          if (horiz) teleLine(r.x, v, 1, 0, r.w, 1.5, dur, 0xfff0b0, () => hit(true, v));
          else teleLine(v, r.z, 0, 1, r.h, 1.5, dur, 0xfff0b0, () => hit(false, v));
        };
        let dur = 1.3;
        const hit = (horiz, v) => {
          const a = horiz ? V(r.x + 0.5, 0.7, v) : V(v, 0.7, r.z + 0.5), b = horiz ? V(r.x + r.w - 0.5, 0.7, v) : V(v, 0.7, r.z + r.h - 0.5);
          seg(a, b, 0xfff0b0, 0.4, 0.3); seg(a, b, 0xffffff, 0.14, 0.3);
          for (let k = 0; k < 6; k++) { const t = Math.random(); emit(a.x + (b.x - a.x) * t, 0.8, a.z + (b.z - a.z) * t, 0xfff0b0, 3, { speed: 2, up: 2, life: 0.35, size: 0.5 }); }
          eachPlayer(pl => { const d = horiz ? Math.abs(pl.pos.z - v) : Math.abs(pl.pos.x - v); if (d < 0.75 + pl.r * 0.4) hurtPlayer(20, { x: pl.pos.x, z: pl.pos.z }); });
          shake(0.12);
        };
        const lines = (horiz, anchor, off) => { const lo = horiz ? r.z : r.x, len = horiz ? r.h : r.w; let v = lo + ((anchor - lo + off) % sp + sp) % sp; for (; v < lo + len - 0.6; v += sp) if (v > lo + 0.6) blade(horiz, v); };
        const first = Math.random() < 0.5;
        dur = 1.3; lines(first, first ? tg.pos.z : tg.pos.x, 0);
        if (ph >= 2) { dur = 2.2; lines(!first, first ? tg.pos.x : tg.pos.z, 0); }
        if (ph === 3) { dur = 3.1; lines(first, first ? tg.pos.z : tg.pos.x, sp / 2); }
        e.slamT = 1; ringFx(e.pos.x, e.pos.z, 0xfff0b0, 4);
      },
      el_ecos(e, ph) {
        const n = ph === 1 ? 2 : ph === 2 ? 3 : 4, tg = P, a0 = rand(0, TAU);
        for (let i = 0; i < n; i++) {
          const a = a0 + i / n * TAU, p = { x: tg.pos.x + Math.sin(a) * 7, z: tg.pos.z + Math.cos(a) * 7 }; collide(p, 0.8);
          const m = elvenBuildQueen(true); m.position.set(p.x, 0.3, p.z); m.scale.setScalar(0.01); roomGroup.add(m);
          ringFx(p.x, p.z, 0x9affe8, 2.2, 0.5); emit(p.x, 1.5, p.z, 0x9affe8, 16, { speed: 2, up: 3, life: 0.6, size: 0.6 });
          echoes.push({ m, x: p.x, z: p.z, t: -i * 0.15, fireAt: ph >= 2 ? [1.0, 1.9] : [1.1], end: ph >= 2 ? 2.6 : 1.9, src: { pos: { x: p.x, z: p.z }, r: 0.7, dead: false } });
        }
        e.slamT = 0.8;
        if (!e.elSaid) { e.elSaid = true; say('Aelindra: Olhem ao redor. Somos muitas.', 2.2); }
      }
    }
  });
})();

