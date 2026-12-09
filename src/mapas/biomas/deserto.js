/* ---------- Templo no Deserto (capítulo 4) ----------
   Começa num vale de dunas ao sol forte e entra num templo solar de arenito.
   Mecânica: areia movediça (lenta e puxa para o centro) e armadilhas do templo:
   lanças que sobem do chão em padrões (placas brilham antes) e lâminas que varrem as fileiras (faixa de aviso). */
(() => {
  const DESERT_L = {
    sun: [0xfff2d8, 0x9a7a50, 1.2, 0xffe2a8, 2.3, 0xd8b884],
    dunes: [0xffeccc, 0x8a6a44, 1.15, 0xffd89a, 2.2, 0xd0ac78],
    portico: [0xffe4b8, 0x6a4a30, 1.0, 0xffd090, 1.8, 0x9a7a50],
    temple: [0xffc890, 0x2a1a10, 0.64, 0xffb070, 0.95, 0x140c06],
    tomb: [0xffb878, 0x24140c, 0.6, 0xffa060, 0.9, 0x100806],
    boss: [0xffe0a8, 0x3a2414, 0.82, 0xffd080, 1.35, 0x1a1008]
  };
  const GOLD = 0xffc040;
  let dePits = [], deGrids = [], deBlades = [], deBeams = [], deFx = {};
  const deState = { trapT: 3, bladeT: 3, storm: null };

  /* ---------- utilidades ---------- */
  const deRot = (x, z, a, lx, lz) => [x + lx * Math.cos(a) + lz * Math.sin(a), z - lx * Math.sin(a) + lz * Math.cos(a)];
  function deKit(parts) {
    const pos = [], nor = [], col = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), nm = new THREE.Matrix3(), c = new THREE.Color();
    for (const [geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, ord = 'XYZ'] of parts) {
      const g = geo.index ? geo.toNonIndexed() : geo;
      m.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, ord)), sc.set(sx, sy, sz)); nm.getNormalMatrix(m); c.set(color);
      const Pa = g.attributes.position, Na = g.attributes.normal;
      for (let i = 0; i < Pa.count; i++) { v.fromBufferAttribute(Pa, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(Na, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
      if (g !== geo) g.dispose(); geo.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return out;
  }
  const VC = (o = {}) => std(0xffffff, { vertexColors: true, roughness: 0.85, ...o });
  const Bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), Cy = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), Co = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), Sp = (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b);
  function deBox(w, h, d, mat, tile = 1.5) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile); }
    return new THREE.Mesh(g, mat);
  }
  function deOverlay(rects, mat, tile, y = 0.012) {
    const seen = new Set(), cells = [];
    for (const [x0, z0, x1, z1] of rects) for (let z = Math.floor(z0) - 1; z < Math.ceil(z1) + 1; z++) for (let x = Math.floor(x0) - 1; x < Math.ceil(x1) + 1; x++) {
      const k = x + ',' + z; if (seen.has(k) || !isFloor(x, z)) continue; seen.add(k); cells.push([x, z]);
    }
    const nz = (x, z) => Math.sin(x * 1.37 + z * 0.71) * 0.5 + Math.sin(x * 0.53 - z * 1.61) * 0.5;
    const alpha = (x, z) => { let a = 0; for (const [x0, z0, x1, z1] of rects) { const d = Math.min(x - x0, x1 - x, z - z0, z1 - z); a = Math.max(a, clamp((d + 0.6 + nz(x, z) * 0.9) / 1.6, 0, 1)); } return a; };
    const vsh = (x, z) => { const f = (isFloor(x - 1, z - 1) + isFloor(x, z - 1) + isFloor(x - 1, z) + isFloor(x, z)) / 4; return 0.42 + 0.58 * f * f; };
    const pos = [], uv = [], col = [], idx = [];
    for (const [x, z] of cells) {
      const cs = [[x, z], [x + 1, z], [x + 1, z + 1], [x, z + 1]], al = cs.map(([a, b]) => alpha(a, b));
      if (al.every(a => a <= 0)) continue;
      const o = pos.length / 3;
      cs.forEach(([a, b], v) => { pos.push(a, y, b); uv.push(a / tile, -b / tile); const s = vsh(a, b); col.push(s, s, s, al[v]); });
      idx.push(o, o + 3, o + 1, o + 1, o + 3, o + 2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; roomGroup.add(m); return m;
  }

  /* ---------- texturas ---------- */
  function deSandTex() {
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#c89a5c'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 50; i++) { g.fillStyle = `hsla(${rand(30, 40)},${rand(40, 55)}%,${rand(52, 66)}%,${rand(0.2, 0.45)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(30, 90), rand(14, 40), rand(-0.3, 0.3), 0, TAU); g.fill(); }
      for (let y = 0; y < h; y += rand(9, 15)) {
        g.strokeStyle = `rgba(${Math.random() < 0.5 ? '255,236,190' : '120,80,40'},${rand(0.12, 0.24)})`; g.lineWidth = rand(1.5, 3);
        g.beginPath(); const ph = rand(0, 6); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * 0.03 + ph) * 5 + Math.sin(x * 0.011) * 3); g.stroke();
      }
      for (let i = 0; i < 1400; i++) { g.fillStyle = `hsl(${rand(25, 40)},${rand(20, 45)}%,${rand(35, 72)}%)`; g.fillRect(rand(0, w), rand(0, h), rand(1, 2.5), rand(1, 2.5)); }
    });
  }
  const GLYPH = (g, x, y, s, col) => {
    g.fillStyle = col; g.strokeStyle = col; g.lineWidth = s * 0.12;
    const k = Math.floor(Math.random() * 7);
    if (k === 0) { g.beginPath(); g.ellipse(x, y, s * 0.4, s * 0.2, 0, 0, TAU); g.stroke(); g.beginPath(); g.arc(x, y, s * 0.1, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - s * 0.1, y + s * 0.2); g.lineTo(x - s * 0.2, y + s * 0.45); g.stroke(); }
    else if (k === 1) { g.beginPath(); g.ellipse(x, y - s * 0.25, s * 0.15, s * 0.18, 0, 0, TAU); g.stroke(); g.fillRect(x - s * 0.3, y - s * 0.05, s * 0.6, s * 0.1); g.fillRect(x - s * 0.05, y - s * 0.05, s * 0.1, s * 0.5); }
    else if (k === 2) { g.beginPath(); g.moveTo(x - s * 0.4, y); for (let i = 0; i < 5; i++) g.lineTo(x - s * 0.4 + (i + 0.5) * s * 0.16, y + (i % 2 ? -1 : 1) * s * 0.1); g.stroke(); }
    else if (k === 3) { g.beginPath(); g.arc(x - s * 0.1, y - s * 0.15, s * 0.12, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + s * 0.05, y + s * 0.1, s * 0.25, s * 0.15, 0.3, 0, TAU); g.fill(); g.fillRect(x - s * 0.05, y + s * 0.2, s * 0.06, s * 0.25); }
    else if (k === 4) { g.beginPath(); g.moveTo(x, y - s * 0.4); g.lineTo(x + s * 0.3, y + s * 0.3); g.lineTo(x - s * 0.3, y + s * 0.3); g.closePath(); g.fill(); }
    else if (k === 5) { g.beginPath(); g.arc(x, y, s * 0.25, 0, TAU); g.stroke(); g.beginPath(); g.arc(x, y, s * 0.08, 0, TAU); g.fill(); }
    else { g.fillRect(x - s * 0.05, y - s * 0.4, s * 0.1, s * 0.8); g.beginPath(); g.arc(x, y - s * 0.4, s * 0.15, Math.PI, 0); g.stroke(); }
  };
  function deTileTex() {
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#4a3420'; g.fillRect(0, 0, w, h);
      const n = 4, s = w / n;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        g.fillStyle = `hsl(${rand(30, 38)},${rand(35, 48)}%,${rand(44, 54)}%)`; g.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
        g.fillStyle = 'rgba(255,240,200,.1)'; g.fillRect(x * s + 3, y * s + 3, s - 6, 4);
        for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(80,50,20,${rand(0.05, 0.16)})`; g.fillRect(x * s + rand(4, s - 10), y * s + rand(4, s - 10), rand(2, 9), rand(2, 6)); }
        if ((x + y) % 2 === 0) { for (let k = 0; k < 4; k++) GLYPH(g, x * s + 20 + (k % 2) * 60, y * s + 26 + Math.floor(k / 2) * 64, 40, 'rgba(70,44,20,.55)'); }
        else { g.strokeStyle = 'rgba(70,44,20,.4)'; g.lineWidth = 3; g.strokeRect(x * s + 18, y * s + 18, s - 36, s - 36); g.beginPath(); g.arc(x * s + s / 2, y * s + s / 2, 20, 0, TAU); g.stroke(); }
        if (Math.random() < 0.4) { g.strokeStyle = 'rgba(40,24,10,.5)'; g.lineWidth = 1.5; g.beginPath(); let cx = x * s + rand(10, s - 10), cy = y * s + 4; g.moveTo(cx, cy); for (let k = 0; k < 5; k++) { cx += rand(-14, 14); cy += rand(10, 24); g.lineTo(cx, cy); } g.stroke(); }
      }
    });
  }
  function deWallTex() {
    return canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#5a3e24'; g.fillRect(0, 0, w, h);
      const rows = 2, bh = h / rows;
      for (let r = 0; r < rows; r++) for (let i = -1; i < 2; i++) {
        const x = i * 64 + (r % 2) * 32;
        g.fillStyle = `hsl(${rand(28, 36)},${rand(38, 50)}%,${rand(48, 58)}%)`; g.fillRect(x + 2, r * bh + 2, 60, bh - 4);
        for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(90,60,30,${rand(0.06, 0.16)})`; g.fillRect(x + rand(3, 58), r * bh + rand(3, bh - 6), rand(2, 6), rand(2, 5)); }
        g.fillStyle = 'rgba(255,240,200,.12)'; g.fillRect(x + 2, r * bh + 2, 60, 3);
      }
      for (let k = 0; k < 3; k++) GLYPH(g, 20 + k * 40, 34, 22, 'rgba(70,40,18,.5)');
      g.fillStyle = 'rgba(40,90,140,.35)'; g.fillRect(0, 60, w, 5); g.fillStyle = 'rgba(160,50,30,.3)'; g.fillRect(0, 67, w, 3);
    });
  }
  function deMuralTex() {
    return canvasTex(512, 128, (g, w, h) => {
      g.fillStyle = '#c89a5c'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#2a5a8a'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
      g.fillStyle = '#b8402a'; g.fillRect(0, 12, w, 4); g.fillRect(0, h - 16, w, 4);
      const cols = ['#2a4a7a', '#8a2a1a', '#1a1a1a', '#2a6a4a', '#c89020'];
      for (let x = 20; x < w - 10; x += 34) for (let y = 34; y < h - 20; y += 38) GLYPH(g, x, y, 26, cols[Math.floor(Math.random() * cols.length)]);
      for (let x = 0; x < w; x += 34) { g.fillStyle = 'rgba(60,30,10,.4)'; g.fillRect(x, 18, 2, h - 36); }
    });
  }
  function deBandTex(base = '#d8c8a0') {
    return canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let y = -20; y < h + 20; y += 9) { g.strokeStyle = `rgba(90,70,40,${rand(0.25, 0.5)})`; g.lineWidth = rand(1.5, 3); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + rand(-12, 12)); g.stroke(); }
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(110,90,50,${rand(0.1, 0.3)})`; g.fillRect(rand(0, w), rand(0, h), rand(4, 14), rand(2, 5)); }
    });
  }
  function deQuickTex() {
    return canvasTex(256, 256, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(70,44,20,1)'); gr.addColorStop(0.5, 'rgba(150,106,56,1)'); gr.addColorStop(0.92, 'rgba(196,150,90,0.9)'); gr.addColorStop(1, 'rgba(200,154,92,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(${k % 2 ? '60,36,16' : '235,200,140'},.45)`; g.lineWidth = 4; g.beginPath(); for (let t = 0; t < 1; t += 0.01) { const a = t * TAU * 1.6 + k / 6 * TAU, r = t * w * 0.46; g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } g.stroke(); }
    });
  }
  function dePlateTex() {
    return canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#6a5034'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#8a6a44'; g.fillRect(5, 5, w - 10, h - 10);
      g.strokeStyle = '#3a2814'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12);
      for (const [x, y] of [[32, 32], [96, 32], [64, 64], [32, 96], [96, 96]]) { g.fillStyle = '#1a1008'; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.strokeStyle = '#b89060'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 11, 0, TAU); g.stroke(); }
    });
  }
  function deFallTex() {
    return canvasTex(64, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { const x = rand(8, w - 8); g.fillStyle = `rgba(${rand(200, 240) | 0},${rand(160, 190) | 0},${rand(100, 130) | 0},${rand(0.3, 0.8)})`; g.fillRect(x, rand(0, h), rand(1.5, 4), rand(20, 70)); }
    }, 1, 2);
  }

  /* ---------- modelos ---------- */
  function deMummy() {
    const g = new THREE.Group(), band = new THREE.MeshStandardMaterial({ map: deBandTex(), roughness: 0.95 }), dark = std(0x4a3a28);
    for (const s of [-1, 1]) part(g, gaitGeometry('leg','deMuLeg', () => Cy(0.13, 0.15, 0.95, 8)), band, s * 0.17, 0.47, 0);
    part(g, G('deMuBody', () => Cy(0.34, 0.3, 1.0, 10)), band, 0, 1.38, 0).rotation.x = 0.18;
    part(g, G('deMuHip', () => Cy(0.32, 0.3, 0.2, 10)), dark, 0, 0.92, 0);
    for (const s of [-1, 1]) { const a = part(g, G('deMuArm', () => Cy(0.09, 0.1, 0.85, 8)), band, s * 0.4, 1.62, 0.32); a.rotation.x = -1.35; part(g, G('deMuHand', () => Sp(0.1, 8, 6)), dark, s * 0.4, 1.66, 0.75); }
    part(g, G('deMuHead', () => Sp(0.27, 12, 10)), band, 0, 2.08, 0.12);
    for (const s of [-1, 1]) part(g, G('deMuEye', () => Sp(0.055, 6, 6)), BM(0x5ff2e0), s * 0.1, 2.1, 0.36);
    part(g, G('deMuAm', () => new THREE.CircleGeometry(0.1, 12)), BM(0x3ad0c0), 0, 1.55, 0.36);
    for (let i = 0; i < 3; i++) { const s = part(g, G('deMuStrip', () => Bx(0.07, 0.55, 0.02)), band, (i - 1) * 0.22, 0.8, -0.3 + i * 0.05); s.rotation.set(0.3, 0, (i - 1) * 0.3); }
    return g;
  }
  function deBeetle() {
    const g = new THREE.Group(), shell = std(0x1a6a5a, { metalness: 0.75, roughness: 0.25 }), dark = std(0x10201c, { metalness: 0.4 }), gold = std(0xe0b040, { metalness: 0.8, roughness: 0.3 });
    const b = part(g, G('deBeShell', () => Sp(0.42, 14, 10, 0)), shell, 0, 0.45, -0.05); b.scale.set(0.95, 0.75, 1.2);
    part(g, G('deBeLine', () => Bx(0.03, 0.05, 0.95)), gold, 0, 0.75, -0.05);
    part(g, G('deBeHead', () => Sp(0.2, 10, 8)), dark, 0, 0.38, 0.48);
    const h = part(g, G('deBeHorn', () => Co(0.07, 0.4, 6)), gold, 0, 0.55, 0.62); h.rotation.x = 0.9;
    for (const s of [-1, 1]) part(g, G('deBeEye', () => Sp(0.045, 6, 6)), BM(0xffb030), s * 0.11, 0.46, 0.62);
    g.userData.legs = [];
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
      const pv = new THREE.Group(); pv.position.set(sd * 0.25, 0.35, 0.25 - k * 0.25); pv.rotation.y = sd * Math.PI / 2 + (k - 1) * 0.4 * sd; g.add(pv);
      const l = new THREE.Mesh(G('deBeLeg', () => { const ge = Cy(0.03, 0.02, 0.5, 5); ge.rotateX(Math.PI / 2); ge.translate(0, 0, 0.25); return ge; }), dark); l.rotation.x = 0.55; pv.add(l);
      pv.userData.base = pv.rotation.y; pv.userData.ph = k * 1.6 + (sd > 0 ? 0.8 : 0); g.userData.legs.push(pv);
    }
    return g;
  }
  function deScorpion() {
    const g = new THREE.Group(), chit = std(0x5a2418, { roughness: 0.45, metalness: 0.3 }), dark = std(0x2a120c, { roughness: 0.5 });
    const b = part(g, G('deScBody', () => Sp(0.5, 12, 10)), chit, 0, 0.55, -0.1); b.scale.set(1, 0.55, 1.35);
    part(g, G('deScHead', () => Sp(0.3, 10, 8)), chit, 0, 0.5, 0.6).scale.set(1.2, 0.6, 1);
    for (const s of [-1, 1]) {
      part(g, G('deScEye', () => Sp(0.05, 6, 6)), BM(0x9aff4a), s * 0.1, 0.66, 0.82);
      const arm = part(g, G('deScArm', () => Cy(0.07, 0.09, 0.7, 6)), chit, s * 0.45, 0.55, 0.85); arm.rotation.set(Math.PI / 2, 0, -s * 0.5);
      const cl = part(g, G('deScClaw', () => Sp(0.2, 8, 6)), chit, s * 0.62, 0.58, 1.25); cl.scale.set(0.8, 0.6, 1.4);
      const pin = part(g, G('deScPin', () => Co(0.07, 0.35, 5)), dark, s * 0.55, 0.58, 1.5); pin.rotation.x = Math.PI / 2;
    }
    // cauda em arco
    const segs = 6; let y = 0.65, z = -0.75, a = 0.5;
    for (let i = 0; i < segs; i++) { const sg = part(g, G('deScTail', () => Sp(0.17, 8, 6)), chit, 0, y, z); sg.scale.setScalar(1 - i * 0.07); a += 0.42; y += Math.sin(a) * 0.3; z += Math.cos(a) * -0.24 + 0.06; }
    const st = part(g, G('deScSting', () => Co(0.09, 0.4, 6)), std(0x9aff4a, { emissive: 0x5aff2a, emissiveIntensity: 0.8 }), 0, y + 0.05, z + 0.25); st.rotation.x = 2.4;
    g.userData.orb = null;
    g.userData.legs = [];
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) {
      const pv = new THREE.Group(); pv.position.set(sd * 0.3, 0.5, 0.35 - k * 0.25); pv.rotation.y = sd * Math.PI / 2 + (k - 1.5) * 0.35 * sd; g.add(pv);
      const up = new THREE.Mesh(G('deScLeg', () => { const ge = Cy(0.04, 0.03, 0.75, 5); ge.rotateX(Math.PI / 2); ge.translate(0, 0, 0.37); return ge; }), dark); up.rotation.x = 0.45; up.castShadow = true; pv.add(up);
      pv.userData.base = pv.rotation.y; pv.userData.ph = k * 1.3 + (sd > 0 ? 0.6 : 0); g.userData.legs.push(pv);
    }
    g.scale.setScalar(1.15);
    return g;
  }
  function dePriest() {
    const g = new THREE.Group(), skin = std(0x9a6a40), kilt = std(0xeae0c8), gold = std(0xe0b040, { metalness: 0.8, roughness: 0.3 }), jack = std(0x1a1820, { roughness: 0.5 });
    for (const s of [-1, 1]) part(g, gaitGeometry('leg','dePrLeg', () => Cy(0.09, 0.1, 0.85, 8)), skin, s * 0.15, 0.42, 0);
    part(g, G('dePrKilt', () => Cy(0.3, 0.42, 0.6, 12)), kilt, 0, 0.95, 0);
    part(g, G('dePrBelt', () => Cy(0.32, 0.32, 0.1, 12)), gold, 0, 1.24, 0);
    part(g, G('dePrTorso', () => Cy(0.3, 0.26, 0.65, 10)), skin, 0, 1.6, 0);
    part(g, G('dePrCollar', () => Cy(0.42, 0.34, 0.12, 14)), gold, 0, 1.9, 0);
    for (const s of [-1, 1]) { const a = part(g, G('dePrArm', () => Cy(0.07, 0.07, 0.7, 8)), skin, s * 0.38, 1.55, 0.05); a.rotation.z = s * 0.25; part(g, G('dePrCuff', () => Cy(0.09, 0.09, 0.12, 8)), gold, s * 0.45, 1.28, 0.05); }
    part(g, G('dePrHead', () => Bx(0.36, 0.36, 0.4)), jack, 0, 2.18, 0);
    part(g, G('dePrSnout', () => Bx(0.18, 0.16, 0.42)), jack, 0, 2.1, 0.36);
    part(g, G('dePrNose', () => Sp(0.05, 6, 6)), std(0x0a0a0a), 0, 2.13, 0.58);
    for (const s of [-1, 1]) { const e = part(g, G('dePrEar', () => Co(0.1, 0.5, 4)), jack, s * 0.12, 2.55, -0.05); e.rotation.z = -s * 0.15; part(g, G('dePrEye', () => Sp(0.045, 6, 6)), BM(0xffd040), s * 0.1, 2.24, 0.21); }
    for (const s of [-1, 1]) part(g, G('dePrLap', () => Bx(0.12, 0.45, 0.06)), std(0x2a4a8a), s * 0.2, 1.95, 0.18);
    part(g, G('dePrStaff', () => Cy(0.035, 0.035, 2.6, 6)), gold, 0.55, 1.3, 0.25);
    g.userData.orb = part(g, G('dePrSun', () => Sp(0.17, 12, 10)), BM(0xffd060), 0.55, 1.15, 0.25);
    part(g, G('dePrRing', () => new THREE.TorusGeometry(0.24, 0.03, 6, 18)), gold, 0.55, 2.65, 0.25);
    return g;
  }
  function deSekhet() {
    const g = new THREE.Group(), band = new THREE.MeshStandardMaterial({ map: deBandTex('#cdbb90'), roughness: 0.95 }), gold = std(0xf0c048, { metalness: 0.85, roughness: 0.25 }), blue = std(0x1e3a8a, { metalness: 0.4, roughness: 0.4 }), red = std(0xa02a1a);
    const nemes = new THREE.MeshStandardMaterial({ map: canvasTex(64, 128, (c, w, h) => { for (let y = 0; y < h; y += 16) { c.fillStyle = '#f0c048'; c.fillRect(0, y, w, 8); c.fillStyle = '#1e3a8a'; c.fillRect(0, y + 8, w, 8); } }), metalness: 0.6, roughness: 0.35 });
    for (const s of [-1, 1]) part(g, gaitGeometry('leg','deSkLeg', () => Cy(0.32, 0.36, 1.6, 10)), band, s * 0.42, 0.8, 0);
    part(g, G('deSkKilt', () => Cy(0.7, 1.05, 1.1, 14)), nemes, 0, 1.75, 0);
    part(g, G('deSkApron', () => Bx(0.5, 1.0, 0.08)), gold, 0, 1.55, 0.86).rotation.x = -0.35;
    part(g, G('deSkTorso', () => Cy(0.85, 0.7, 1.4, 12)), band, 0, 2.95, 0);
    part(g, G('deSkCollar', () => Cy(1.15, 0.95, 0.35, 18)), nemes, 0, 3.6, 0);
    part(g, G('deSkFrag', () => new THREE.OctahedronGeometry(0.3)), std(0x08060c, { emissive: 0x7a2aff, emissiveIntensity: 1, metalness: 0.6, roughness: 0.2, flatShading: true }), 0, 3.0, 0.82).scale.set(0.8, 1.4, 0.6);
    // cabeça: máscara dourada e nemes
    part(g, G('deSkNem', () => Co(0.85, 1.4, 4)), nemes, 0, 4.35, -0.1).rotation.y = Math.PI / 4;
    for (const s of [-1, 1]) part(g, G('deSkLappet', () => Bx(0.32, 1.0, 0.16)), nemes, s * 0.5, 3.75, 0.35);
    part(g, G('deSkFace', () => Bx(0.62, 0.72, 0.5)), gold, 0, 4.25, 0.32);
    part(g, G('deSkBeard', () => Bx(0.16, 0.45, 0.14)), gold, 0, 3.78, 0.55).rotation.x = 0.2;
    const ur = part(g, G('deSkUraeus', () => Co(0.09, 0.35, 6)), blue, 0, 4.72, 0.55); ur.rotation.x = 0.3;
    part(g, G('deSkUrH', () => Sp(0.1, 8, 6)), gold, 0, 4.9, 0.6);
    g.userData.eyes = [-1, 1].map(s => part(g, G('deSkEye', () => Bx(0.16, 0.07, 0.05)), BM(0xffe070), s * 0.16, 4.35, 0.58));
    for (const s of [-1, 1]) part(g, G('deSkLiner', () => Bx(0.22, 0.04, 0.05)), std(0x0a0a1a), s * 0.17, 4.28, 0.58);
    // disco solar atrás da cabeça
    const disc = part(g, G('deSkDisc', () => new THREE.TorusGeometry(1.25, 0.09, 8, 36)), BM(0xffc040), 0, 4.4, -0.6);
    part(g, G('deSkDiscIn', () => new THREE.CircleGeometry(1.18, 36)), new THREE.MeshBasicMaterial({ color: 0xff9a20, transparent: true, opacity: 0.35, side: THREE.DoubleSide, toneMapped: false, depthWrite: false }), 0, 4.4, -0.62);
    g.userData.spinDisc = disc;
    // cajado e mangual
    part(g, G('deSkCrook', () => Cy(0.06, 0.06, 2.4, 6)), gold, 1.3, 2.4, 0.6).rotation.z = 0.25;
    part(g, G('deSkCrookT', () => new THREE.TorusGeometry(0.25, 0.06, 6, 14, Math.PI * 1.2)), blue, 1.0, 3.65, 0.6);
    g.userData.hands = [-1, 1].map(s => part(g, G('deSkHand', () => Sp(0.38, 10, 8)), gold, s * 1.5, 2.2, 0.6));
    bossBase(g, GOLD);
    g.scale.setScalar(1.05);
    return g;
  }

  /* ---------- armadilhas ---------- */
  function deGrid(r, x0, z0, nx, nz, size = 2) {
    const plates = [], list = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + 0.5) * size, z = z0 + (j + 0.5) * size; plates.push({ x, z, i, j, st: 0, t: 0, h: 0 }); list.push([x, 0.03, z, 0]); }
    const pm = inst(G('dePlate', () => Bx(size - 0.12, 0.06, size - 0.12)), new THREE.MeshStandardMaterial({ map: dePlateTex(), metalness: 0.5, roughness: 0.5 }), list, false);
    const glow = new THREE.InstancedMesh(G('deGlowP', () => { const ge = new THREE.PlaneGeometry(size - 0.1, size - 0.1); ge.rotateX(-Math.PI / 2); return ge; }), new THREE.MeshBasicMaterial({ color: 0xff5a1a, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }), plates.length);
    const spears = new THREE.InstancedMesh(G('deSpear', () => { const ge = Co(0.09, 1.5, 6); ge.translate(0, 0.75, 0); return ge; }), std(0xc8ccd8, { metalness: 0.85, roughness: 0.25 }), plates.length * 5);
    spears.castShadow = true; roomGroup.add(glow, spears);
    const grid = { r, plates, glow, spears, size, dirty: true };
    deGrids.push(grid); deGridSync(grid);
    return grid;
  }
  function deGridSync(gr) {
    const off = [[-0.5, -0.5], [0.5, -0.5], [0, 0], [-0.5, 0.5], [0.5, 0.5]].map(([a, b]) => [a * gr.size / 2, b * gr.size / 2]);
    gr.plates.forEach((p, k) => {
      dummy.rotation.set(0, 0, 0);
      const w = p.st === 1 ? 0.75 + 0.25 * Math.sin(S.clock * 22) : 0;
      dummy.position.set(p.x, 0.07, p.z); dummy.scale.setScalar(w || 0.0001); dummy.updateMatrix(); gr.glow.setMatrixAt(k, dummy.matrix);
      off.forEach(([a, b], s) => { dummy.position.set(p.x + a, -1.5 + p.h * 1.55, p.z + b); dummy.scale.set(1, p.h > 0.01 ? 1 : 0.0001, 1); dummy.rotation.set(0, s, 0); dummy.updateMatrix(); gr.spears.setMatrixAt(k * 5 + s, dummy.matrix); });
    });
    gr.glow.instanceMatrix.needsUpdate = true; gr.spears.instanceMatrix.needsUpdate = true;
  }
  function deTrap(gr, pick, warn = 1.2) {
    let n = 0;
    for (const p of gr.plates) if (p.st === 0 && pick(p)) { p.st = 1; p.t = warn; n++; }
    if (n) { gr.dirty = true; hint('de_lancas', 'Dica: quando as placas do chão brilham, as lanças sobem. Saiam delas!'); }
  }
  const DE_PATTERNS = [
    (p, k) => p.j % 2 === k % 2, (p, k) => p.i % 2 === k % 2, (p, k) => (p.i + p.j) % 2 === k % 2,
    (p, k) => Math.floor(p.i / 2) % 2 === k % 2, (p, k) => Math.floor(p.j / 2) % 2 === k % 2,
    (p, k, gr) => { const ci = (Math.max(...gr.plates.map(q => q.i))) / 2, cj = (Math.max(...gr.plates.map(q => q.j))) / 2, d = Math.max(Math.abs(p.i - ci), Math.abs(p.j - cj)); return Math.floor(d) % 2 === k % 2; }
  ];
  function deTrapRandom(gr, warn) { const f = DE_PATTERNS[Math.floor(Math.random() * DE_PATTERNS.length)], k = Math.floor(Math.random() * 2); deTrap(gr, p => f(p, k, gr), warn); }
  function deTrapPlayers(gr, warn) {
    const al = players.filter(p => !p.dead);
    deTrap(gr, p => al.some(pl => Math.abs(pl.pos.x - p.x) < gr.size * 1.5 && Math.abs(pl.pos.z - p.z) < gr.size * 1.5), warn);
  }
  function deBlade(r, z, fromW) {
    const x0 = fromW ? r.x + 0.2 : r.x + r.w - 0.2, dx = fromW ? 1 : -1, len = r.w - 0.4;
    teleLine(x0, z, dx, 0, len, 1.9, 1.3, 0xff7a2a, () => {
      const m = new THREE.Mesh(G('deSaw', () => deKit((() => { const k = [[Cy(0.95, 0.95, 0.08, 24), 0xc8ccd8, 0, 0, 0, Math.PI / 2], [Cy(0.25, 0.25, 0.14, 12), 0xe0b040, 0, 0, 0, Math.PI / 2]]; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.push([Co(0.12, 0.3, 4), 0xdadde6, Math.sin(a) * 1.02, Math.cos(a) * 1.02, 0, 0, 0, -a]); } return k; })())), VC({ metalness: 0.85, roughness: 0.25 }));
      m.castShadow = true; m.position.set(x0, 0.75, z); scene.add(m);
      deBlades.push({ m, x: x0, z, dx, len, d: 0, hit: new Set() });
      shake(0.12);
    });
  }

  /* ---------- tema ---------- */
  function themeDesert(M) {
    dePits = []; deGrids = []; deBlades = []; deBeams = []; deState.trapT = 3; deState.bladeT = 3; deState.storm = null;
    const R = {}; for (const r of M.rooms) R[r.id] = r;
    const sandTex = deSandTex();
    buildFloor(new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1, vertexColors: true }), 10, (x, z) => { const v = 0.96 + 0.06 * Math.sin(x * 0.21 + z * 0.13); return [v * 1.03, v, v * 0.95]; });
    const tileM = new THREE.MeshStandardMaterial({ map: deTileTex(), roughness: 0.8, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    deOverlay([[34, 40, 66, 49], [35, 30, 41, 41], [59, 30, 65, 41], [14, 6, 44, 32], [56, 6, 86, 32], [35, -4, 41, 7], [59, -4, 65, 7], [28, -30, 72, -2]], tileM, 8);
    const wallT = deWallTex();
    buildWalls(wallT, 0x8a6a40, 3.4, 0.8);
    // tochas: só dentro do templo (no deserto aberto, nada)
    autoTorches({ color: 0xffa040, y: 2.5, step: 9, flame: true, base: 20, stand: false });
    const outdoor = r => r && (r.id === 'd0' || r.id === 'd1');
    for (let i = M.spots.length - 1; i >= 0; i--) { const s = M.spots[i], r = roomAt(s.x, s.z) || roomAt(s.x + (s.lx || 0) * 2, s.z + (s.lz || 0) * 2); if (!r && s.z > 40) M.spots.splice(i, 1); else if (outdoor(r) || (r && r.id === 'd2' && s.z > 41)) M.spots.splice(i, 1); }
    const sconce = [];
    for (const s of M.spots) sconce.push([s.x, s.y - 0.35, s.z, s.rot ? s.rot * Math.PI / 2 : 0]);

    const stoneM = new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.92 });
    const muralM = new THREE.MeshStandardMaterial({ map: deMuralTex(), roughness: 0.85 });
    const cols = [], jackals = [], braz = [], palms = [], dunes = [], duneC = [], rocks = [], sarc = [], coins = [], urns = [], chests = [], bones = [], colsB = [], obel = [], heads = [], falls = [], piles = [], grass = [], slits = [];

    const column = (x, z, broken = 0) => { (broken ? colsB : cols).push([x, 0, z, sr(0, 0.3), 1, broken || 1, 1, broken ? sr(-0.12, 0.12) : 0, broken ? sr(-0.12, 0.12) : 0]); addObs(x, z, 0.85); };
    const jackal = (x, z, a = 0) => { jackals.push([x, 0, z, a]); addObs(x, z, 0.8); };
    const brazier = (x, z) => { braz.push([x, 0, z, 0]); M.spots.push({ x, y: 1.35, z, color: 0xffa040, base: 20, flame: true }); addObs(x, z, 0.55); };
    const palm = (x, z, s = 1) => { palms.push([x, 0, z, sr(0, TAU), s, s, s]); addObs(x, z, 0.4 * s); };
    const sandfall = (x, z) => { falls.push([x, 0, z, sr(0, 3)]); piles.push([x, 0, z, sr(0, 3), 1.6, 0.6, 1.6]); hazArea('sand', { x, z, r: 1.4 }, null, { visible: false }); };
    const pit = (x, z, r) => { hazArea('sand', { x, z, r: r * 0.92 }, null, { visible: false }); dePits.push({ x, z, r, a: sr(0, TAU) }); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + sr(0, 0.5); rocks.push([x + Math.sin(a) * (r + 0.1), 0.06, z + Math.cos(a) * (r + 0.1), sr(0, 3), sr(0.2, 0.4), sr(0.12, 0.2), sr(0.2, 0.4)]); } };
    const skeleton = (x, z, a) => { bones.push([x, 0, z, a]); };
    const goldPile = (x, z, s = 1) => { coins.push([x, 0, z, sr(0, 3), s, s * sr(0.6, 1), s]); };
    const sarcoph = (x, z, a = 0) => { sarc.push([x, 0, z, a]); addObs(x, z, 0.65); };

    // dunas em volta das salas abertas
    const duneRing = (r, sides = 'nwe') => {
      const add = (x, z, s, ox, oz) => { const rx = s * sr(0.9, 1.2), rz = s * sr(0.8, 1.05), off = (ox ? rx : rz) * 0.82 + 0.3; dunes.push([x + ox * off, -0.4, z + oz * off, 0, rx, s * sr(0.5, 0.75), rz]); duneC.push(sr(0.85, 1.05)); };
      const free = (i, j, di, dj) => { for (let k = -3; k <= 3; k++) if (isFloor(i + di * k, j + dj * k)) return false; return true; };
      if (sides.includes('n')) for (let x = r.x - 2; x <= r.x + r.w + 2; x += sr(3.5, 5)) if (free(Math.floor(x), r.z - 1, 1, 0)) add(x, r.z - 1, sr(4, 6), 0, -1);
      if (sides.includes('w')) for (let z = r.z - 1; z <= r.z + r.h + 1; z += sr(3.5, 5)) if (free(r.x - 1, Math.floor(z), 0, 1)) add(r.x - 1, z, sr(3.5, 5), -1, 0);
      if (sides.includes('e')) for (let z = r.z - 1; z <= r.z + r.h + 1; z += sr(3.5, 5)) if (free(r.x + r.w, Math.floor(z), 0, 1)) add(r.x + r.w + 1, z, sr(3.5, 5), 1, 0);
    };

    for (const r of M.rooms) {
      const X = f => r.x + r.w * f, Z = f => r.z + r.h * f;
      if (r.id === 'd0') {
        duneRing(r);
        column(X(0.15), Z(0.3), 0.45); column(X(0.86), Z(0.62), 0.3);
        heads.push([X(0.84), 0, Z(0.22), -0.5]); addObs(X(0.84), Z(0.22), 1.4);
        skeleton(X(0.25), Z(0.75), 0.6);
        for (let k = 0; k < 4; k++) urns.push([X(sr(0.06, 0.2)), 0, Z(sr(0.6, 0.9)), sr(0, 3), sr(0.8, 1.1)]);
        chests.push([X(0.12), 0, Z(0.6), 0.3]);
        pit(X(0.7), Z(0.82), 1.4);
      }
      if (r.id === 'd1') {
        duneRing(r);
        pit(X(0.24), Z(0.32), 2.6); pit(X(0.74), Z(0.66), 2.9); pit(X(0.62), Z(0.22), 1.8); pit(X(0.3), Z(0.78), 1.9);
        column(X(0.08), Z(0.2), 0.55); column(X(0.1), Z(0.55), 0.35); column(X(0.92), Z(0.35), 0.6); column(X(0.9), Z(0.82), 0.25);
        obel.push([X(0.5), 0, Z(0.08), 0.1, 1, 1, 1, 0.08, 0.25]); addObs(X(0.5), Z(0.08), 0.9);
        skeleton(X(0.45), Z(0.88), -0.4); skeleton(X(0.86), Z(0.12), 1.2);
        heads.push([X(0.06), 0, Z(0.85), 0.7]); addObs(X(0.06), Z(0.85), 1.4);
        for (const [fx, fz] of [[0.4, 0.5], [0.58, 0.45], [0.18, 0.62], [0.83, 0.5]]) rocks.push([X(fx), 0.1, Z(fz), sr(0, 3), sr(0.4, 0.8), sr(0.3, 0.5), sr(0.4, 0.8)]);
      }
      if (r.id === 'd2') {
        duneRing({ ...r, z: r.z + 9, h: r.h - 9 }, 'we');
        fountain(X(0.5), Z(0.66), 0x4ad8e0);
        for (const [fx, fz, s] of [[0.33, 0.62, 1.1], [0.67, 0.7, 1.0], [0.4, 0.86, 0.9], [0.62, 0.48, 0.85], [0.1, 0.8, 1.1], [0.9, 0.86, 1.0]]) palm(X(fx), Z(fz), s);
        for (let k = 0; k < 40; k++) { const a = sr(0, TAU), d = sr(2.2, 5.5); const x = X(0.5) + Math.sin(a) * d, z = Z(0.66) + Math.cos(a) * d * 0.8; if (blocked(x, z, 0.2)) continue; grass.push([x, 0.25, z, sr(0, 3), sr(0.1, 0.16), sr(0.4, 0.8), sr(0.1, 0.16), sr(-0.3, 0.3), sr(-0.3, 0.3)]); }
        const pond = new THREE.Mesh(discGeo(), new THREE.MeshBasicMaterial({ color: 0x5a8a3a, transparent: true, opacity: 0.35, depthWrite: false })); pond.scale.set(6.5, 1, 5); pond.position.set(X(0.5), 0.02, Z(0.66)); roomGroup.add(pond);
        // fachada do templo: pilonos, mural, disco alado
        const body = deBox(10, 7, 10, stoneM, 1.5); body.position.set(50, 3.5, 34.97); rAdd(body);
        for (const px of [33, 43, 57, 67]) { const p = new THREE.Mesh(G('dePylon', () => { const ge = Cy(2.0, 2.9, 7.5, 4); ge.rotateY(Math.PI / 4); return ge; }), stoneM); p.scale.set(1, 1, 0.75); p.position.set(px, 3.75, 38.2); rAdd(p); }
        const mural = new THREE.Mesh(G('deMural', () => new THREE.PlaneGeometry(12, 3)), muralM); mural.position.set(50, 1.7, 40.03); roomGroup.add(mural);
        const sun = new THREE.Mesh(G('deSunD', () => new THREE.CircleGeometry(1.1, 28)), BM(0xffc040)); sun.position.set(50, 5.0, 40.0); roomGroup.add(sun);
        for (const s of [-1, 1]) { const wg = new THREE.Mesh(G('deWing', () => { const sh = new THREE.Shape(); sh.moveTo(0, 0.3); sh.quadraticCurveTo(2.5, 0.9, 4.2, 0.2); sh.lineTo(3.8, -0.2); sh.quadraticCurveTo(2, 0.1, 0, -0.4); return new THREE.ShapeGeometry(sh); }), std(0x2a5aa0, { emissive: 0x10245a, emissiveIntensity: 0.6, side: THREE.DoubleSide })); wg.scale.x = s; wg.position.set(50 + s * 0.9, 5.0, 40.0); roomGroup.add(wg); }
        jackal(35.0, 41.3, 0); jackal(41.0, 41.3, 0); jackal(59.0, 41.3, 0); jackal(65.0, 41.3, 0);
        brazier(X(0.3), Z(0.32)); brazier(X(0.7), Z(0.32));
        column(46, Z(0.14)); column(54, Z(0.14));
      }
      if (r.id === 'd3') {
        deGrid(r, r.x + 4, r.z + 3, 11, 10);
        for (const [x, z] of [[r.x + 2, r.z + 4], [r.x + 2, r.z + r.h - 4], [r.x + r.w - 2, r.z + 4], [r.x + r.w - 2, r.z + r.h - 4]]) column(x, z);
        brazier(r.x + 2, Z(0.5)); brazier(r.x + r.w - 2, Z(0.5));
        sandfall(r.x + 2, Z(0.3)); sandfall(r.x + r.w - 2, Z(0.72));
        const m = new THREE.Mesh(G('deMural3', () => new THREE.PlaneGeometry(14, 2.6)), muralM); m.position.set(X(0.36), 1.8, r.z + 0.02); roomGroup.add(m);
      }
      if (r.id === 'd4') {
        for (const x of [57.6, 67, 70.2, 73.4, 76.6, 79.8, 83]) sarcoph(x, r.z + 1.0, 0);
        for (const fz of [0.2, 0.4, 0.6, 0.8]) { slits.push([r.x + 0.02, 0.75, Z(fz), Math.PI / 2], [r.x + r.w - 0.02, 0.75, Z(fz), -Math.PI / 2]); }
        for (const [x, z] of [[r.x + 1.8, r.z + 3], [r.x + r.w - 1.8, r.z + 3], [r.x + 1.6, r.z + r.h - 2], [r.x + r.w - 1.6, r.z + r.h - 2]]) { goldPile(x, z, sr(1.1, 1.5)); for (let k = 0; k < 3; k++) urns.push([x + sr(-1.4, 1.4), 0, z + sr(-1, 1), sr(0, 3), sr(0.7, 1)]); addObs(x, z, 1.1); }
        chests.push([r.x + 3.4, 0, r.z + 2.4, 0.2], [r.x + r.w - 3.4, 0, r.z + r.h - 2.2, -0.3]);
        brazier(X(0.3), Z(0.5)); brazier(X(0.7), Z(0.5));
        sandfall(X(0.5), Z(0.3));
        deFx.bladeRoom = r;
      }
      if (r.id === 'd5') {
        deGrid(r, r.x + 4, r.z + 4, 18, 10);
        const disc = new THREE.Mesh(G('deBigSun', () => new THREE.CircleGeometry(2.6, 40)), BM(0xffc040)); disc.position.set(50, 4.6, r.z + 0.03); roomGroup.add(disc);
        const ring = new THREE.Mesh(G('deBigSunR', () => new THREE.RingGeometry(2.9, 3.3, 40)), BM(0xffe08a)); ring.position.set(50, 4.6, r.z + 0.04); roomGroup.add(ring);
        deFx.sunRing = ring;
        const rays = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; rays.push([50 + Math.sin(a) * 4.1, 4.6 + Math.cos(a) * 4.1, r.z + 0.04, 0, 1, 1, 1, 0, -a]); }
        inst(G('deRay', () => new THREE.PlaneGeometry(0.35, 1.3)), BM(0xffd060), rays.map(t => [t[0], t[1], t[2], 0, 1, 1, 1, 0, t[8]]), false);
        const back = deBox(46, 9, 6, stoneM, 1.5); back.position.set(50, 4.5, r.z - 3.97); rAdd(back);
        const th = new THREE.Mesh(G('deThrone', () => deKit([[Bx(3.4, 0.6, 2.2), 0xc89a5c, 0, 0.3, 0], [Bx(2.4, 0.8, 1.6), 0xe0b040, 0, 1.0, 0.1], [Bx(2.4, 3.0, 0.4), 0xe0b040, 0, 2.0, -0.7], [Bx(0.3, 1.3, 1.6), 0x1e3a8a, -1.25, 1.15, 0.1], [Bx(0.3, 1.3, 1.6), 0x1e3a8a, 1.25, 1.15, 0.1]])), VC({ metalness: 0.5, roughness: 0.4 })); th.position.set(50, 0, r.z + 1.6); rAdd(th); addObs(50, r.z + 1.6, 1.6);
        jackal(41, r.z + 1.6, 0); jackal(59, r.z + 1.6, 0); jackal(r.x + 2, Z(0.45), Math.PI / 2); jackal(r.x + r.w - 2, Z(0.45), -Math.PI / 2);
        brazier(r.x + 2, r.z + 2); brazier(r.x + r.w - 2, r.z + 2); brazier(r.x + 2, r.z + r.h - 2); brazier(r.x + r.w - 2, r.z + r.h - 2);
        lightShaft(50, Z(0.55), 3.2, 0xfff0c0, 0.13);
        sandfall(r.x + 2, Z(0.75)); sandfall(r.x + r.w - 2, Z(0.75));
        for (let k = 0; k < 4; k++) goldPile(sr(43, 57), r.z + sr(0.8, 1.6), sr(0.6, 1));
      }
      // detalhes junto às paredes
      const out = outdoor(r);
      wallScatter(r, out ? 8 : 7, (x, z) => {
        if (out) { rocks.push([x, 0.1, z, sr(0, 3), sr(0.4, 0.9), sr(0.3, 0.6), sr(0.4, 0.9)]); if (srand() < 0.3) bones.push([x, 0, z, sr(0, 3)]); }
        else if (srand() < 0.5) urns.push([x, 0, z, sr(0, 3), sr(0.7, 1.05)]);
        else { piles.push([x, 0, z, sr(0, 3), sr(0.9, 1.4), sr(0.3, 0.5), sr(0.9, 1.4)]); }
      });
    }
    for (const c of M.cors) if (c.z > 60) { for (let z = c.z + 1.5; z < c.z + c.h; z += 4) for (const sd of [-1, 1]) { const rx = sr(3, 4); dunes.push([c.x + c.w / 2 + sd * (c.w / 2 + 1 + rx * 0.82), -0.4, z, 0, rx, sr(1.8, 2.6), sr(2.6, 3.4)]); duneC.push(sr(0.85, 1.05)); } }

    /* instâncias */
    const sandM = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1 });
    const dm = inst(G('deDune', () => new THREE.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI / 2)), sandM, dunes);
    if (dm) { duneC.forEach((c, i) => dm.setColorAt(i, tmpC.setRGB(c * 1.05, c, c * 0.92))); dm.instanceColor.needsUpdate = true; }
    inst(G('deCol', () => deKit([[Cy(0.6, 0.7, 4.6, 12), 0xd8b078, 0, 2.3, 0], [Cy(0.62, 0.62, 0.25, 12), 0x2a5aa0, 0, 3.4, 0], [Cy(0.62, 0.62, 0.15, 12), 0xb8402a, 0, 3.7, 0], [Cy(0.95, 0.6, 0.7, 12), 0x3a8a6a, 0, 4.85, 0], [Bx(1.6, 0.3, 1.6), 0xc89a5c, 0, 5.35, 0], [Bx(1.6, 0.35, 1.6), 0xb08a52, 0, 0.17, 0]])), VC(), cols);
    inst(G('deColB', () => deKit([[Cy(0.6, 0.7, 4.6, 12), 0xd0a870, 0, 2.3, 0], [Cy(0.62, 0.62, 0.25, 12), 0x2a5aa0, 0, 1.4, 0], [Bx(1.6, 0.35, 1.6), 0xb08a52, 0, 0.17, 0]])), VC(), colsB);
    inst(G('deJackal', () => deKit([[Bx(1.3, 0.9, 2.0), 0xc89a5c, 0, 0.45, 0], [Bx(0.8, 0.7, 1.5), 0x1a1820, 0, 1.25, -0.15], [Bx(0.6, 1.0, 0.6), 0x1a1820, 0, 1.6, 0.35, -0.25], [Bx(0.12, 0.9, 0.14), 0x1a1820, -0.22, 1.25, 0.7], [Bx(0.12, 0.9, 0.14), 0x1a1820, 0.22, 1.25, 0.7], [Bx(0.42, 0.42, 0.5), 0x1a1820, 0, 2.3, 0.45], [Bx(0.2, 0.18, 0.45), 0x1a1820, 0, 2.2, 0.85], [Co(0.1, 0.5, 4), 0x1a1820, -0.13, 2.7, 0.38], [Co(0.1, 0.5, 4), 0x1a1820, 0.13, 2.7, 0.38], [Cy(0.32, 0.36, 0.1, 10), 0xe0b040, 0, 2.02, 0.42], [Bx(0.08, 0.04, 0.03), 0xffd040, -0.12, 2.36, 0.71], [Bx(0.08, 0.04, 0.03), 0xffd040, 0.12, 2.36, 0.71], [Cy(0.06, 0.1, 0.9, 6), 0x1a1820, 0.3, 0.95, -0.95, 0.4]])), VC({ roughness: 0.5, metalness: 0.2 }), jackals);
    inst(G('deBraz', () => deKit([[Cy(0.05, 0.05, 1.2, 5), 0x3a2a1a, -0.25, 0.6, 0, 0, 0, 0.2], [Cy(0.05, 0.05, 1.2, 5), 0x3a2a1a, 0.25, 0.6, 0, 0, 0, -0.2], [Cy(0.05, 0.05, 1.2, 5), 0x3a2a1a, 0, 0.6, 0.25, -0.2], [Cy(0.45, 0.25, 0.3, 12), 0xc89030, 0, 1.25, 0], [Cy(0.38, 0.38, 0.05, 12), 0xff8a2a, 0, 1.38, 0]])), VC({ metalness: 0.6, roughness: 0.4 }), braz);
    inst(G('deSconce', () => deKit([[Cy(0.28, 0.14, 0.24, 10), 0xc89030, 0, 0.2, 0], [Bx(0.12, 0.5, 0.2), 0x3a2a1a, 0, -0.1, -0.15], [Cy(0.22, 0.22, 0.04, 10), 0xff8a2a, 0, 0.32, 0]])), VC({ metalness: 0.6, roughness: 0.4 }), sconce, false);
    inst(G('dePalm', () => { const k = []; let x = 0, y = 0; for (let i = 0; i < 6; i++) { k.push([Cy(0.16 - i * 0.012, 0.2 - i * 0.012, 0.75, 7), i % 2 ? 0x7a5a34 : 0x6a4a2a, x, y + 0.37, 0, 0, 0, -0.08 * i]); x += Math.sin(0.08 * i) * 0.75; y += Math.cos(0.08 * i) * 0.72; } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.push([Bx(0.4, 0.05, 2.2), i % 2 ? 0x3a7a2a : 0x2e6a22, x + Math.sin(a) * 0.95, y - 0.3, Math.cos(a) * 0.95, 0.42, a, 0, 1, 1, 1, 'YXZ']); } k.push([Sp(0.18, 8, 6), 0x5a3a1a, x, y - 0.05, 0.15], [Sp(0.18, 8, 6), 0x5a3a1a, x + 0.15, y - 0.1, -0.1]); return deKit(k); }), VC({ roughness: 0.9 }), palms);
    inst(G('deRock', () => new THREE.DodecahedronGeometry(1)), std(0xa07a4a, { roughness: 1, flatShading: true }), rocks);
    inst(G('deSarc', () => deKit([[Bx(1.05, 2.4, 0.75), 0xd8a838, 0, 1.2, 0], [Bx(0.9, 0.3, 0.8), 0x1e3a8a, 0, 1.6, 0.02], [Bx(0.9, 0.12, 0.8), 0xb8402a, 0, 1.3, 0.02], [Bx(0.9, 0.3, 0.8), 0x1e3a8a, 0, 0.8, 0.02], [Bx(0.6, 0.6, 0.12), 0xf0c860, 0, 2.05, 0.4], [Bx(0.8, 0.5, 0.1), 0x1e3a8a, 0, 2.1, 0.36], [Bx(0.42, 0.06, 0.05), 0x101018, 0, 2.12, 0.47], [Bx(0.12, 0.25, 0.08), 0xf0c860, 0, 1.68, 0.44]])), VC({ metalness: 0.55, roughness: 0.35 }), sarc);
    inst(G('deCoins', () => new THREE.SphereGeometry(0.9, 12, 6, 0, TAU, 0, Math.PI / 2)), std(0xffc840, { metalness: 0.9, roughness: 0.25, emissive: 0x5a3a00, emissiveIntensity: 0.4 }), coins);
    inst(G('deUrn', () => { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(0.08 + Math.sin(t * Math.PI) * 0.28 + (t > 0.85 ? 0.08 : 0), t * 0.9)); } return deKit([[new THREE.LatheGeometry(pts, 12), 0xb8643a], [Cy(0.29, 0.29, 0.08, 12), 0x2a3a6a, 0, 0.5, 0]]); }), VC({ roughness: 0.6 }), urns);
    inst(G('deChest', () => deKit([[Bx(1.2, 0.7, 0.8), 0x7a4a22, 0, 0.35, 0], [Bx(1.24, 0.12, 0.84), 0xe0b040, 0, 0.72, 0], [Bx(0.2, 0.2, 0.05), 0xe0b040, 0, 0.5, 0.42], [Sp(0.22, 8, 6), 0xffd040, 0.2, 0.85, 0], [Sp(0.18, 8, 6), 0xffd040, -0.25, 0.82, 0.1]])), VC({ metalness: 0.5, roughness: 0.4 }), chests);
    for (const c of chests) addObs(c[0], c[2], 0.75);
    inst(G('deBones', () => { const k = [[Bx(0.14, 0.14, 2.4), 0xe8dcc0, 0, 0.18, 0]]; for (let i = 0; i < 6; i++) { const z = -0.9 + i * 0.36; for (const s of [-1, 1]) k.push([new THREE.TorusGeometry(0.5, 0.04, 4, 10, Math.PI * 0.55), 0xe8dcc0, 0, 0.2, z, 0, Math.PI / 2, s > 0 ? 0 : Math.PI, 1, 1 - i * 0.08, 1]); } k.push([Bx(0.35, 0.3, 0.7), 0xe8dcc0, 0.2, 0.18, 1.5, 0, 0.4], [Bx(0.2, 0.15, 0.4), 0xe8dcc0, 0.35, 0.12, 1.95, 0, 0.4]); return deKit(k); }), VC({ roughness: 0.8 }), bones);
    inst(G('deObel', () => deKit([[Bx(1.2, 6, 1.2), 0xc8a06a, 0, 3, 0], [Co(0.85, 0.9, 4), 0xffc040, 0, 6.45, 0, 0, Math.PI / 4], [Bx(0.5, 3.5, 0.02), 0x6a4a2a, 0, 3.2, 0.61]])), VC(), obel);
    inst(G('deHead', () => deKit([[Bx(1.6, 1.7, 1.4), 0xc8a06a, 0, 0.55, 0], [Co(1.5, 1.6, 4), 0xb89060, 0, 1.0, -0.2, 0, Math.PI / 4], [Bx(0.6, 0.9, 0.3), 0xb89060, -0.65, 0.1, 0.6], [Bx(0.6, 0.9, 0.3), 0xb89060, 0.65, 0.1, 0.6], [Bx(0.3, 0.08, 0.05), 0x2a1a10, -0.3, 0.85, 0.72], [Bx(0.3, 0.08, 0.05), 0x2a1a10, 0.3, 0.85, 0.72], [Bx(0.2, 0.35, 0.2), 0xb89060, 0, 0.55, 0.78], [Sp(1.6, 14, 6, 0), 0xc89a5c, 0, -0.3, 0, 0, 0, 0, 1.3, 0.35, 1.2]])), VC({ roughness: 0.95 }), heads);
    inst(G('dePile', () => new THREE.ConeGeometry(1, 1, 14)), sandM, piles, false);
    inst(G('deGrass', () => new THREE.ConeGeometry(1, 1, 4)), std(0x6a9a3a, { roughness: 1 }), grass, false);
    inst(G('deSlit', () => new THREE.PlaneGeometry(1.8, 0.5)), BM(0x120804), slits, false);
    const fallTex = deFallTex();
    deFx.fallTex = fallTex;
    inst(G('deFall', () => { const a = new THREE.PlaneGeometry(1.2, 6).toNonIndexed(); a.translate(0, 3, 0); const b = a.clone(); b.rotateY(Math.PI / 2); const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute([...a.attributes.position.array, ...b.attributes.position.array], 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute([...a.attributes.uv.array, ...b.attributes.uv.array], 2)); a.dispose(); b.dispose(); return m; }), new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.85 }), falls, false);
    // areia movediça: discos com espiral, girando
    const qm = new THREE.InstancedMesh(G('deQuick', () => { const ge = new THREE.CircleGeometry(1, 40); ge.rotateX(-Math.PI / 2); return ge; }), new THREE.MeshStandardMaterial({ map: deQuickTex(), transparent: true, depthWrite: false, roughness: 1 }), Math.max(1, dePits.length));
    qm.receiveShadow = true; qm.count = dePits.length; roomGroup.add(qm); deFx.quick = qm;
    // tempestade: faixas de areia e véu
    const streaks = new THREE.InstancedMesh(G('deStreak', () => Bx(0.05, 0.05, 2.2)), new THREE.MeshBasicMaterial({ color: 0xf0d8a8, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }), 90);
    streaks.frustumCulled = false; streaks.visible = false; roomGroup.add(streaks);
    const veil = new THREE.Mesh(G('deVeil', () => { const ge = new THREE.PlaneGeometry(90, 70); ge.rotateX(-Math.PI / 2); return ge; }), new THREE.MeshBasicMaterial({ color: 0xd8b078, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    veil.visible = false; veil.frustumCulled = false; roomGroup.add(veil);
    deFx.streaks = streaks; deFx.veil = veil; deFx.sd = Array.from({ length: 90 }, () => [rand(-24, 24), rand(0.3, 5), rand(-16, 16), rand(0.6, 1.4)]);

    /* ---------- tick ---------- */
    return dt => {
      const r = S.cur, fight = r && S.state === 'fight' && S.mode === 'play';
      fallTex.offset.y -= dt * 1.4;
      // areia movediça: gira e puxa para o centro
      dePits.forEach((p, k) => {
        p.a += dt * 0.5; dummy.position.set(p.x, 0.022, p.z); dummy.rotation.set(0, p.a, 0); dummy.scale.setScalar(p.r); dummy.updateMatrix(); qm.setMatrixAt(k, dummy.matrix);
        if (Math.abs(p.x - camTarget.x) > 30 || Math.abs(p.z - camTarget.z) > 24) return;
        if (Math.random() < dt * 4) { const a = rand(0, TAU), d = rand(0.3, p.r); emit(p.x + Math.sin(a) * d, 0.1, p.z + Math.cos(a) * d, 0xc89a5c, 1, { speed: 0.4, up: 0.6, life: 0.8, size: 0.5, grav: 1 }); }
        for (const pl of players) { if (pl.dead || pl.leap) continue; const dx = p.x - pl.pos.x, dz = p.z - pl.pos.z, d = Math.hypot(dx, dz); if (d < p.r && d > 0.2) { pl.pos.x += dx / d * 1.1 * dt; pl.pos.z += dz / d * 1.1 * dt; if (Math.random() < dt * 8) emit(pl.pos.x, 0.3, pl.pos.z, 0xd8b078, 1, { speed: 0.6, up: 1, life: 0.4, size: 0.5 }); hint('de_areia', 'Dica: a areia movediça deixa vocês lentos e puxa para o centro. Usem a esquiva para sair.'); } }
        for (const e of enemies) { if (e.dead || e.spawnT > 0 || e.T.fly || isBoss(e)) continue; const dx = p.x - e.pos.x, dz = p.z - e.pos.z, d = Math.hypot(dx, dz); if (d < p.r && d > 0.2) { e.pos.x += dx / d * 1.6 * dt; e.pos.z += dz / d * 1.6 * dt; } }
      });
      qm.instanceMatrix.needsUpdate = true;
      // lanças
      for (const gr of deGrids) {
        if (fight && r === gr.r && r.t === 'combat') { deState.trapT -= dt; if (deState.trapT <= 0) { deState.trapT = rand(3.6, 4.6); if (Math.random() < 0.3) deTrapPlayers(gr, 1.25); else deTrapRandom(gr, 1.25); } }
        let any = false;
        for (const p of gr.plates) {
          if (p.st === 1) { any = true; p.t -= dt; if (Math.random() < dt * 3) emit(p.x, 0.15, p.z, 0xffa040, 1, { speed: 0.5, up: 1, life: 0.3, size: 0.4 });
            if (p.t <= 0) { p.st = 2; p.t = 0.9; p.h = 0.2; emit(p.x, 0.2, p.z, 0xd8c8a8, 4, { speed: 2, up: 3, life: 0.4, size: 0.5 });
              const hs = gr.size / 2 + 0.1;
              eachPlayer(pl => { if (Math.abs(pl.pos.x - p.x) < hs && Math.abs(pl.pos.z - p.z) < hs) hurtPlayer(18, { x: p.x, z: p.z }); });
              for (const e of enemies) if (!e.dead && e.spawnT <= 0 && !isBoss(e) && !e.T.fly && Math.abs(e.pos.x - p.x) < hs && Math.abs(e.pos.z - p.z) < hs) dealDamage(e, 22, '#ffd0a0');
            } }
          else if (p.st === 2) { any = true; p.t -= dt; p.h = p.t > 0.7 ? Math.min(1, p.h + dt * 9) : p.t < 0.3 ? Math.max(0, p.t / 0.3) : 1; if (p.t <= 0) { p.st = 0; p.h = 0; } }
        }
        if (any || gr.dirty) { deGridSync(gr); gr.dirty = any; }
      }
      // lâminas que varrem as fileiras
      const br = deFx.bladeRoom;
      if (fight && r === br) {
        deState.bladeT -= dt;
        if (deState.bladeT <= 0) {
          const lanes = [0.2, 0.4, 0.6, 0.8].map(f => br.z + br.h * f), n = S.wave >= 3 ? 2 : 1, used = new Set();
          for (let k = 0; k < n; k++) { let l; do { l = Math.floor(Math.random() * 4); } while (used.has(l) && used.size < 4); used.add(l); deBlade(br, lanes[l], Math.random() < 0.5); }
          deState.bladeT = rand(3.4, 4.4);
          hint('de_lamina', 'Dica: a faixa laranja no chão avisa uma lâmina. Ela atravessa a sala inteira.');
        }
      }
      if (!fight) { deState.trapT = 2.2; deState.bladeT = 2.4; }
      for (let i = deBlades.length - 1; i >= 0; i--) {
        const b = deBlades[i]; b.d += dt * 12; const x = b.x + b.dx * b.d;
        b.m.position.set(x, 0.85, b.z); b.m.rotation.z -= dt * 18 * b.dx;
        if (Math.random() < 0.8) emit(x, 0.3, b.z, Math.random() < 0.5 ? 0xffe0a0 : 0xd8b078, 2, { speed: 2.5, up: 2, life: 0.35, size: 0.4 });
        eachPlayer(pl => { if (b.hit.has(pl)) return; if (Math.abs(pl.pos.x - x) < 1.0 + pl.r && Math.abs(pl.pos.z - b.z) < 0.85 + pl.r * 0.5) { b.hit.add(pl); if (hurtPlayer(20, { x, z: b.z }) === true) { const s = pl.pos.z >= b.z ? 1 : -1; pl.kb.z += s * 10; pl.kb.x += b.dx * 4; } } });
        for (const e of enemies) if (!e.dead && e.spawnT <= 0 && !isBoss(e) && !b.hit.has(e) && Math.abs(e.pos.x - x) < 1.0 + e.r && Math.abs(e.pos.z - b.z) < 0.85 + e.r * 0.5) { b.hit.add(e); dealDamage(e, 30, '#ffd0a0'); }
        if (b.d >= b.len) { scene.remove(b.m); deBlades.splice(i, 1); }
      }
      // raios de sol do faraó
      for (let i = deBeams.length - 1; i >= 0; i--) {
        const B = deBeams[i], e = B.e;
        if (e.dead || e.act !== B.act || B.act.t <= 0) { scene.remove(B.g); B.glowM.dispose(); deBeams.splice(i, 1); continue; }
        B.g.position.set(e.pos.x, 0, e.pos.z);
      }
      // tempestade de areia
      const st = deState.storm;
      if (st) {
        st.t += dt;
        const on = st.t > st.warn, k = on ? Math.min(1, (st.t - st.warn) * 2, (st.warn + st.dur - st.t) * 2) : (st.t / st.warn) * 0.3;
        veil.visible = streaks.visible = true; veil.material.opacity = 0.42 * Math.max(0, k); veil.position.set(camTarget.x, 5.5, camTarget.z);
        deFx.sd.forEach((s, j) => { s[0] += st.dx * dt * 26 * s[3]; s[2] += st.dz * dt * 26 * s[3]; if (s[0] > 26) s[0] -= 52; if (s[0] < -26) s[0] += 52; if (s[2] > 18) s[2] -= 36; if (s[2] < -18) s[2] += 36; dummy.position.set(camTarget.x + s[0], s[1], camTarget.z + s[2]); dummy.rotation.set(0, Math.atan2(st.dx, st.dz), 0); dummy.scale.set(1, 1, Math.max(0.01, k) * s[3]); dummy.updateMatrix(); streaks.setMatrixAt(j, dummy.matrix); });
        streaks.instanceMatrix.needsUpdate = true;
        if (on && S.mode === 'play') {
          eachPlayer(pl => { pl.kb.x += st.dx * dt * 9 * 3.4; pl.kb.z += st.dz * dt * 9 * 3.4; });
          st.shotT -= dt;
          if (st.shotT <= 0 && st.room) { st.shotT = 0.32; const rr = st.room, x = st.dx ? (st.dx > 0 ? rr.x + 0.6 : rr.x + rr.w - 0.6) : rand(rr.x + 1, rr.x + rr.w - 1), z = st.dz ? (st.dz > 0 ? rr.z + 0.6 : rr.z + rr.h - 0.6) : rand(rr.z + 1, rr.z + rr.h - 1); shoot({ x, z, dx: st.dx, dz: st.dz, speed: 13, dmg: 9, color: 0xe8c88a, owner: 'e', size: 0.34, life: 3.4 }); }
          if (Math.random() < dt * 30) emit(camTarget.x + rand(-18, 18), rand(0.3, 3), camTarget.z + rand(-12, 12), 0xe0c080, 1, { speed: 0.5, up: 0.3, life: 0.8, size: 0.9, grav: 0 });
        }
        if (st.t > st.warn + st.dur || !S.boss || S.boss.dead) { deState.storm = null; veil.visible = streaks.visible = false; }
      }
      if (deFx.sunRing) deFx.sunRing.rotation.z += dt * 0.3;
      // poeira no ar e calor nas dunas
      const cr = roomAt(camTarget.x, camTarget.z), out = outdoor(cr);
      if (Math.random() < dt * (out ? 10 : 4)) emit(camTarget.x + rand(-18, 18), rand(0.3, 3.5), camTarget.z + rand(-12, 12), out ? 0xf0dcb0 : 0xffd8a0, 1, { speed: out ? 1.4 : 0.15, up: 0.2, life: 2.2, size: out ? 0.3 : 0.2, grav: 0.05 });
      for (const e of enemies) if (e.T.boss === 'sekhet' && !e.dead && e.mesh.userData.spinDisc) e.mesh.userData.spinDisc.rotation.z += dt * 0.8;
    };
  }

  /* ---------- registro ---------- */
  registerBiome({
    key: 'desert', name: 'Templo no Deserto', sub: 'O sol aqui também tem dono',
    light: DESERT_L.sun, spawnC: 0xffc040, gateC: 0xffd070, boss: 'sekhet', bossReward: 'poder',
    heroLines: {
      kael: 'Calor demais. Meu gelo derrete antes de sair do cajado.',
      nyra: 'Areia nas engrenagens. Tudo bem, eu bato mais forte.',
      lira: 'Cuidado onde pisam. Essa areia se mexe sozinha.',
      toran: 'Templo antigo quer dizer armadilha. Eu vou na frente.'
    },
    story: {
      intro: [['Narrador', 'O vale de areia queima sob um sol branco. No fim das dunas, um templo do sol guarda a rota secreta para o cume.'], ['Nômade', 'Ninguém volta de lá. Dizem que o faraó acordou com fome de luz.']],
      boss: [['Sekhet', 'Servi ao sol por mil anos. Agora sirvo ao Sol Negro.'], ['Sekhet', 'Ajoelhem-se diante do faraó, ou virem areia.']],
      outro: 'O sol volta a brilhar no santuário. Atrás do trono, uma escada de pedra sobe até a neve da montanha.'
    },
    rooms: [
      { id: 'd0', n: 'Vale das Dunas', t: 'start', x: 40, z: 112, w: 20, h: 12, light: DESERT_L.sun, lore: 'Dunas até onde a vista alcança. O sol castiga e a areia esconde ossos.' },
      { id: 'd1', n: 'Mar de Dunas', t: 'combat', x: 26, z: 72, w: 48, h: 28, reward: 'poder', light: DESERT_L.dunes, waves: [{ de_escaravelho: 6, de_mumia: 3 }, { de_mumia: 3, de_escorpiao: 2, de_escaravelho: 4 }], lore: 'Um mar de dunas. Onde a areia gira, ela engole quem pisa.' },
      { id: 'd2', n: 'Pórtico do Sol', t: 'calm', x: 34, z: 40, w: 32, h: 22, light: DESERT_L.portico, lore: 'Um oásis na porta do templo. Duas entradas: a galeria das lanças e a câmara dos sarcófagos.' },
      { id: 'd3', n: 'Galeria das Lanças', t: 'combat', x: 14, z: 6, w: 30, h: 26, reward: 'runa', light: DESERT_L.temple, waves: [{ de_mumia: 4, de_escorpiao: 2 }, { de_sacerdote: 2, de_mumia: 3, de_escaravelho: 4 }, { de_escorpiao: 3, de_sacerdote: 1, de_mumia: 3 }], lore: 'Placas furadas cobrem o chão. Quando brilham, as lanças sobem.' },
      { id: 'd4', n: 'Câmara dos Sarcófagos', t: 'combat', x: 56, z: 6, w: 30, h: 26, reward: 'vida', light: DESERT_L.tomb, waves: [{ de_escaravelho: 8, de_mumia: 2 }, { de_sacerdote: 2, de_escorpiao: 2, de_escaravelho: 4 }, { de_mumia: 5, de_sacerdote: 2, de_escaravelho: 3 }], lore: 'Sarcófagos dourados e fendas nas paredes. Lâminas giram pelas fileiras.' },
      { id: 'd5', n: 'Santuário de Sekhet', t: 'boss', x: 28, z: -30, w: 44, h: 28, light: DESERT_L.boss, lore: 'O santuário do sol. Um raio de luz cai sobre o trono do faraó.' }
    ],
    cors: [[48, 100, 4, 12], [48, 62, 4, 10], [36, 32, 4, 8], [60, 32, 4, 8], [36, -2, 4, 8], [60, -2, 4, 8]],
    theme: themeDesert,
    enemies: {
      de_mumia: { name: 'Múmia', ai: 'melee', hp: 92, speed: 2.4, r: 0.6, h: 2.4, dmg: 15, atkCd: 1.4, wind: 0.6, build: deMummy, color: 0xd8c8a0 },
      de_escaravelho: { name: 'Escaravelho', ai: 'bomber', hp: 14, speed: 6.6, r: 0.42, h: 0.9, dmg: 12, build: deBeetle, color: 0x3ad0a0 },
      de_escorpiao: { name: 'Escorpião Gigante', ai: 'ranged', hp: 62, speed: 3.0, r: 0.85, h: 1.8, dmg: 11, shot: { color: 0x9aff4a, speed: 10, size: 0.34, poison: true }, build: deScorpion, color: 0x9aff4a },
      de_sacerdote: { name: 'Sacerdote-Chacal', ai: 'de_conjurar', hp: 52, speed: 3.0, r: 0.5, h: 2.8, dmg: 12, build: dePriest, color: 0xffd060 }
    },
    bosses: {
      sekhet: {
        type: { name: 'Sekhet, o Faraó Desperto', hp: 2400, speed: 1.9, r: 1.8, h: 5.6, build: deSekhet, color: GOLD },
        def: {
          pools: [['de_raio', 'volley', 'de_lancas'], ['de_raio', 'de_tempestade', 'summon', 'de_lancas', 'ring'], ['de_raio', 'de_tempestade', 'summon', 'spiral', 'de_lancas', 'charge']],
          summon: ['de_escaravelho', 'de_escaravelho', 'de_mumia'], c1: 0xffd060, c2: 0xffa030, c3: 0xff6a1a, keep: 5,
          intro: 'Sekhet: Quem acorda o faraó paga com a própria luz.',
          p2: 'Sekhet: Servos do deserto, ergam-se da areia!',
          p3: 'Sekhet: QUE O SOL QUEIME TUDO! QUE A AREIA ENGULA O RESTO!',
          death: 'Sekhet: O sol... volta... a nascer...',
          tip: 'Dica: fujam do raio de sol que gira. Na tempestade, o vento empurra vocês para as lanças.'
        }
      }
    },
    bossPatterns: {
      de_raio(e, ph, c) {
        const n = ph === 3 ? 2 : 1, dir = Math.random() < 0.5 ? 1 : -1, a0 = Math.atan2(c.ux, c.uz) - dir * 0.9, L = 26, w = ph === 1 ? 3.0 : 3.6;
        for (let k = 0; k < n; k++) { const a = a0 + k * Math.PI; teleLine(e.pos.x + Math.sin(a) * 1.5, e.pos.z + Math.cos(a) * 1.5, Math.sin(a), Math.cos(a), L, 1.6, 1.0, 0xffe070, () => {}); }
        const act = { t: 1.0 + w, lock: true, k: 0, fn(dt) {
          this.t -= dt; this.k += dt; e.face = this.ang ?? a0;
          if (this.k < 1.0) { if (Math.random() < 0.5) emit(e.pos.x, 4.4, e.pos.z, 0xffe070, 2, { speed: 1, up: 1, life: 0.4, size: 0.7, grav: 0 }); return; }
          if (!this.beam) {
            const g = new THREE.Group(), geo = G('deBeamC', () => { const ge = Bx(0.5, 0.5, 1); ge.translate(0, 0, 0.5); return ge; });
            const glowM = new THREE.MeshBasicMaterial({ color: 0xffd040, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
            this.arms = [];
            for (let j = 0; j < n; j++) { const arm = new THREE.Group(); const c1 = new THREE.Mesh(geo, BM(0xfff6d0)); c1.scale.set(1, 1, L); c1.position.y = 1.2; const c2 = new THREE.Mesh(geo, glowM); c2.scale.set(3.2, 2.4, L); c2.position.y = 1.2; arm.add(c1, c2); g.add(arm); this.arms.push(arm); }
            scene.add(g); this.beam = g; deBeams.push({ g, e, act: this, glowM }); shake(0.3); flashAt(e.pos.x, e.pos.z, 0xffd040, 80);
          }
          const sp = (ph === 3 ? 0.62 : 0.5) * dir; this.ang = (this.ang ?? a0) + sp * TAU / w * dt;
          this.arms.forEach((arm, j) => { arm.rotation.y = this.ang + j * Math.PI; });
          for (let j = 0; j < n; j++) {
            const a = this.ang + j * Math.PI, dx = Math.sin(a), dz = Math.cos(a);
            let len = L; for (let s = 2; s < L; s += 1) if (blocked(e.pos.x + dx * s, e.pos.z + dz * s, 0)) { len = s; break; }
            this.arms[j].children.forEach(m => { m.scale.z = len; });
            if (Math.random() < 0.9) { const s = rand(1, len); emit(e.pos.x + dx * s, 0.2, e.pos.z + dz * s, Math.random() < 0.5 ? 0xffe070 : 0xff9a30, 2, { speed: 1.2, up: 2.5, life: 0.4, size: 0.6 }); }
            eachPlayer(pl => { if ((pl.deBeamT || 0) > S.clock) return; if (distToSeg(pl.pos.x, pl.pos.z, e.pos.x, e.pos.z, dx, dz, len) < 0.75 + pl.r) { pl.deBeamT = S.clock + 0.5; hurtPlayer(15, e); } });
          }
        } };
        e.act = act; e.slamT = 1;
      },
      de_tempestade(e, ph) {
        const r = S.cur || roomAt(e.pos.x, e.pos.z), dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], [dx, dz] = dirs[Math.floor(Math.random() * 4)];
        deState.storm = { t: 0, warn: 1.4, dur: ph === 3 ? 5.5 : 4.5, dx, dz, room: r, shotT: 0.3 };
        floatText(camTarget.x, 3.5, camTarget.z - 3, 'Tempestade de areia!', '#ffe0a0', 'big');
        for (const o of [-6, 0, 6]) { const sx = camTarget.x + (dz ? o : -dx * 10), sz = camTarget.z + (dx ? o : -dz * 10); teleLine(sx, sz, dx, dz, 20, 1.0, 1.4, 0xe8c88a, () => {}); }
        e.slamT = 1; hint('de_tempestade', 'Dica: a tempestade empurra vocês na direção das faixas. Andem contra o vento.');
      },
      de_lancas(e, ph) {
        const gr = deGrids.find(g => g.r === (S.cur || roomAt(e.pos.x, e.pos.z)));
        if (!gr) return BOSS.slam(e, ph, { ux: 0, uz: 1 }, BOSSDEF.sekhet);
        const warn = ph === 1 ? 1.35 : ph === 2 ? 1.15 : 0.95;
        if (ph === 1) deTrapRandom(gr, warn); else if (ph === 2) { if (Math.random() < 0.5) deTrapPlayers(gr, warn); else deTrapRandom(gr, warn); } else { deTrapPlayers(gr, warn); deTrapRandom(gr, warn + 0.6); }
        e.slamT = 1;
      }
    },
    ai: {
      de_conjurar(e, dt, c) {
        e.face = Math.atan2(c.ux, c.uz); e.atk -= dt * c.slow; e.t += dt;
        if (e.t > 2.4) { e.t = 0; e.strafe = -(e.strafe || 1); }
        if (e.wind > 0) {
          e.wind -= dt * c.slow; emit(e.pos.x + 0.5, 2.7, e.pos.z, e.cast === 'heal' ? 0x9aff8a : 0xffd060, 1, { speed: 1, up: 1, life: 0.4, size: 0.6, grav: 0 });
          if (e.wind <= 0) {
            if (e.cast === 'heal') {
              for (const o of enemies) if (!o.dead && o !== e && !isBoss(o) && o.spawnT <= 0 && d2(o.pos, e.pos) < 64 && o.hp < o.maxHp) { const h = Math.round(Math.min(o.maxHp - o.hp, o.maxHp * 0.35)); o.hp += h; floatText(o.pos.x, o.T.h, o.pos.z, '+' + h, '#9aff8a'); emit(o.pos.x, 1, o.pos.z, 0x9aff8a, 10, { speed: 1.5, up: 3, life: 0.5, size: 0.5 }); }
              ringFx(e.pos.x, e.pos.z, 0x9aff8a, 8, 0.6);
              hint('de_cura', 'Dica: o sacerdote-chacal cura os aliados. Derrubem ele primeiro.');
            } else if (e.cast === 'summon') {
              for (let k = 0; k < 2; k++) { const a = rand(0, TAU), p = { x: e.pos.x + Math.sin(a) * 1.8, z: e.pos.z + Math.cos(a) * 1.8 }; collide(p, 0.4); spawnEnemy('de_escaravelho', p.x, p.z); }
              ringFx(e.pos.x, e.pos.z, 0xffd060, 3, 0.4);
            } else enemyShot(e, c.ux, c.uz, 11, e.T.dmg, 0xffd060, 0.36);
            e.atk = rand(2.6, 3.4);
          }
          return;
        }
        let mx = 0, mz = 0; const s = e.strafe || 1;
        if (c.dist > 11) { mx = c.ux; mz = c.uz; } else if (c.dist < 7) { mx = -c.ux; mz = -c.uz; } else { mx = -c.uz * s * 0.6; mz = c.ux * s * 0.6; }
        moveE(e, mx, mz, e.T.speed * c.slow, dt);
        if (e.atk <= 0 && c.dist < 15) {
          const hurt = enemies.some(o => !o.dead && o !== e && !isBoss(o) && d2(o.pos, e.pos) < 64 && o.hp < o.maxHp * 0.7);
          e.cast = hurt ? 'heal' : (enemies.filter(o => !o.dead).length < 11 && Math.random() < 0.35 ? 'summon' : 'bolt');
          e.wind = e.cast === 'bolt' ? 0.5 : 0.9;
        }
      }
    }
  });
})();
