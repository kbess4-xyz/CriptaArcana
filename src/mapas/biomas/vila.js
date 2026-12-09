/* ---------- Vila Amaldiçoada (capítulo 4) ----------
   Noite de lua, casas de enxaimel, chamas roxas da Ordem.
   Mecânica: casas em chamas soltam brasas (áreas de fogo roxo que se espalham, sempre com aviso)
   e os sinos da abadia tocam de tempos em tempos: os inimigos ficam mais rápidos por alguns segundos. */
(() => {
  const VILLAGE_L = {
    night: [0x8090d0, 0x1c1630, 0.66, 0xa8b8ff, 1.0, 0x090b18],
    road: [0x8a92d8, 0x201830, 0.7, 0xb0bcff, 1.05, 0x0a0c1a],
    square: [0x98a4e0, 0x241c34, 0.78, 0xb8c4ff, 1.1, 0x0b0d1c],
    barn: [0xc898ff, 0x2a1238, 0.7, 0xd0a0ff, 0.95, 0x120a1c],
    grave: [0x7a98b8, 0x101822, 0.58, 0x9ab8d8, 0.85, 0x070b12],
    boss: [0xb898f0, 0x1c1030, 0.7, 0xc8a8ff, 1.05, 0x0c0816]
  };
  const PURPLE = 0xb050ff;
  // fontes de fogo, chamas ativas, sinos e revoadas (estado do mapa atual)
  let viFires = [], viFlames = [], viBells = [], viSweeps = [];
  const viState = { fireT: 3, bellT: 12, warn: false };

  /* ---------- utilidades ---------- */
  const viRot = (x, z, a, lx, lz) => [x + lx * Math.cos(a) + lz * Math.sin(a), z - lx * Math.sin(a) + lz * Math.cos(a)];
  function viBox(w, h, d, mat, tile = 1.5) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile); }
    return new THREE.Mesh(g, mat);
  }
  /* junta várias peças numa geometria só (cor por vértice): 1 draw call por tipo de objeto */
  function viKit(parts) {
    const pos = [], nor = [], col = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), nm = new THREE.Matrix3(), c = new THREE.Color();
    for (const [geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx] of parts) {
      const g = geo.index ? geo.toNonIndexed() : geo;
      m.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), sc.set(sx, sy, sz)); nm.getNormalMatrix(m); c.set(color);
      const Pa = g.attributes.position, Na = g.attributes.normal;
      for (let i = 0; i < Pa.count; i++) { v.fromBufferAttribute(Pa, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(Na, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
      if (g !== geo) g.dispose(); geo.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return out;
  }
  const VC = (o = {}) => std(0xffffff, { vertexColors: true, roughness: 0.85, ...o });
  /* camada de chão com borda suave (alfa por vértice), UV no espaço do mundo */
  function viOverlay(rects, mat, tile, y = 0.012) {
    const seen = new Set(), cells = [];
    for (const [x0, z0, x1, z1] of rects) for (let z = Math.floor(z0) - 1; z < Math.ceil(z1) + 1; z++) for (let x = Math.floor(x0) - 1; x < Math.ceil(x1) + 1; x++) {
      const k = x + ',' + z; if (seen.has(k) || !isFloor(x, z)) continue; seen.add(k); cells.push([x, z]);
    }
    const nz = (x, z) => Math.sin(x * 1.73 + z * 0.61) * 0.5 + Math.sin(x * 0.47 - z * 1.91) * 0.5;
    const alpha = (x, z) => { let a = 0; for (const [x0, z0, x1, z1] of rects) { const d = Math.min(x - x0, x1 - x, z - z0, z1 - z); a = Math.max(a, clamp((d + 0.7 + nz(x, z) * 0.75) / 1.3, 0, 1)); } return a; };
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
  function viDirtTex() {
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#4a3c2c'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { g.fillStyle = `hsla(${rand(20, 34)},${rand(18, 30)}%,${rand(22, 36)}%,${rand(0.3, 0.6)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(18, 60), rand(10, 34), rand(0, 3), 0, TAU); g.fill(); }
      for (const x of [150, 210, 330, 390]) { g.strokeStyle = 'rgba(20,14,10,.35)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y * 0.02 + x) * 8, y); g.stroke(); }
      for (let i = 0; i < 900; i++) { g.fillStyle = `hsl(${rand(20, 40)},${rand(5, 15)}%,${rand(30, 50)}%)`; g.fillRect(rand(0, w), rand(0, h), rand(1.5, 4), rand(1.5, 3)); }
      for (let i = 0; i < 260; i++) { const x = rand(0, w), y = rand(0, h); g.strokeStyle = `hsl(${rand(70, 100)},${rand(18, 32)}%,${rand(18, 30)}%)`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand(-3, 3), y - rand(4, 9)); g.stroke(); }
      for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(0,0,0,${rand(0.05, 0.2)})`; g.fillRect(rand(0, w), rand(0, h), 2, 2); }
    });
  }
  function viCobbleTex() {
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#17151c'; g.fillRect(0, 0, w, h);
      const rows = 14, rh = h / rows;
      for (let r = 0; r < rows; r++) {
        let x = -rand(0, 30);
        while (x < w) {
          const cw = rand(26, 44), cx = x + cw / 2, cy = r * rh + rh / 2;
          const l = rand(30, 44), hue = rand(215, 245);
          g.fillStyle = `hsl(${hue},${rand(6, 14)}%,${l}%)`;
          g.beginPath(); g.ellipse(cx, cy + rand(-2, 2), cw / 2 - 2.5, rh / 2 - 3, rand(-0.15, 0.15), 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(cx - 3, cy - 4, cw / 3, rh / 5, 0, 0, TAU); g.fill();
          g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(cx + 2, cy + 6, cw / 2.6, rh / 6, 0, 0, TAU); g.fill();
          if (Math.random() < 0.12) { g.fillStyle = 'rgba(70,110,50,.5)'; g.fillRect(x, r * rh + rh - 4, rand(6, 16), 4); }
          x += cw;
        }
      }
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(30,22,16,${rand(0.15, 0.35)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(10, 40), rand(6, 20), rand(0, 3), 0, TAU); g.fill(); }
    });
  }
  function viSlabTex() {
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#16141c'; g.fillRect(0, 0, w, h);
      const n = 4, s = w / n;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const off = (y % 2) * s / 2;
        g.fillStyle = `hsl(${rand(230, 260)},${rand(6, 12)}%,${rand(30, 40)}%)`; g.fillRect(x * s + off + 3, y * s + 3, s - 6, s - 6);
        if (off && x === n - 1) g.fillRect(off - s + 3, y * s + 3, s - 6, s - 6);
        for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(0,0,0,${rand(0.04, 0.14)})`; g.fillRect(x * s + off + rand(4, s - 10), y * s + rand(4, s - 10), rand(2, 8), rand(2, 6)); }
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.beginPath(); const cx = x * s + off + rand(20, s - 20); g.moveTo(cx, y * s + 4); g.lineTo(cx + rand(-20, 20), y * s + rand(30, s - 4)); g.stroke();
      }
      for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(60,90,50,.35)'; g.fillRect(rand(0, w), rand(0, h), rand(6, 20), 3); }
    });
  }
  // enxaimel: 1 m de largura por 1,2 m de altura por ladrilho
  function viTimberTex() {
    return canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#a89a80'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${rand(60, 120) | 0},${rand(50, 100) | 0},${rand(40, 80) | 0},${rand(0.05, 0.15)})`; g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(2, 9), 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(40,30,30,.18)'; g.fillRect(0, 90, w, 24);
      const beam = '#3a2618';
      g.fillStyle = beam; g.fillRect(0, 0, 13, h); g.fillRect(0, h - 15, w, 15);
      g.strokeStyle = beam; g.lineWidth = 11; g.beginPath(); g.moveTo(10, h - 12); g.lineTo(w, 22); g.stroke();
      g.fillStyle = 'rgba(255,230,200,.08)'; g.fillRect(0, h - 15, w, 3); g.fillRect(10, 0, 3, h);
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${rand(0.1, 0.25)})`; g.fillRect(rand(0, 13), rand(0, h), 2, rand(4, 10)); }
    });
  }
  function viStoneTex() {
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#1a1820'; g.fillRect(0, 0, w, h);
      const rows = 6, bh = h / rows;
      for (let r = 0; r < rows; r++) { let x = -(r % 2) * 30; while (x < w) { const bw = rand(40, 70); g.fillStyle = `hsl(${rand(220, 250)},${rand(5, 12)}%,${rand(28, 40)}%)`; g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 3, r * bh + 3, bw - 6, 3); x += bw; } }
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${rand(50, 80) | 0},${rand(90, 120) | 0},${rand(50, 70) | 0},.4)`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(6, 20), rand(3, 9), 0, 0, TAU); g.fill(); }
    });
  }
  function viGlassTex(rose) {
    return canvasTex(128, rose ? 128 : 256, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const cols = ['#8a3aff', '#c050ff', '#3a6aff', '#ff4a8a', '#ffc040', '#5a2ad0'];
      if (rose) {
        const cx = w / 2, cy = h / 2, R = w / 2 - 2;
        g.fillStyle = '#120a18'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
        for (let ring = 3; ring >= 1; ring--) for (let i = 0; i < 12; i++) { const a0 = i / 12 * TAU, a1 = (i + 1) / 12 * TAU; g.fillStyle = cols[(i + ring) % cols.length]; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R * ring / 3 - 3, a0 + 0.04, a1 - 0.04); g.closePath(); g.fill(); }
        g.fillStyle = '#ffe080'; g.beginPath(); g.arc(cx, cy, 10, 0, TAU); g.fill();
        g.strokeStyle = '#120a18'; g.lineWidth = 4; for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(cx, cy, R * k / 3 - 2, 0, TAU); g.stroke(); }
        return;
      }
      g.fillStyle = '#120a18'; g.beginPath(); g.moveTo(8, h); g.lineTo(8, 60); g.quadraticCurveTo(8, 8, w / 2, 4); g.quadraticCurveTo(w - 8, 8, w - 8, 60); g.lineTo(w - 8, h); g.closePath(); g.fill();
      g.save(); g.clip();
      for (let y = 0; y < h; y += 22) for (let x = 0; x < w; x += 30) { g.fillStyle = cols[Math.floor(rand(0, cols.length))]; g.fillRect(x + 14, y + 4, 26, 18); }
      g.fillStyle = 'rgba(255,240,180,.85)'; g.beginPath(); g.arc(w / 2, 70, 16, 0, TAU); g.fill();
      g.fillStyle = '#120a18'; g.beginPath(); g.arc(w / 2, 70, 11, 0, TAU); g.fill();
      g.restore();
      g.strokeStyle = '#120a18'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, 20); g.lineTo(w / 2, h); g.stroke(); g.beginPath(); g.moveTo(10, 150); g.lineTo(w - 10, 150); g.stroke();
    });
  }
  function viAwningTex() { return canvasTex(128, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#e8d8c0' : '#7a2a5a'; g.fillRect(i * 16, 0, 16, h); } g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, h - 10, w, 10); }); }

  /* ---------- modelos ---------- */
  function viVillager() {
    const g = new THREE.Group();
    const trou = std(0x4a3a2e), tunic = std(0x7a6a4c), skin = std(0xa8a090), straw = std(0xc8a858), wood = std(0x6a4a2a), iron = std(0x8a8a92, { metalness: 0.7, roughness: 0.35 });
    for (const s of [-1, 1]) { part(g, gaitGeometry('leg','viVLeg', () => new THREE.CylinderGeometry(0.1, 0.11, 0.8, 8)), trou, s * 0.15, 0.4, 0); part(g, gaitGeometry('foot','viVBoot', () => new THREE.BoxGeometry(0.18, 0.14, 0.3)), std(0x2a2018), s * 0.15, 0.07, 0.04); }
    part(g, G('viVTun', () => new THREE.CylinderGeometry(0.3, 0.44, 0.95, 10)), tunic, 0, 1.2, 0);
    part(g, G('viVBelt', () => new THREE.CylinderGeometry(0.4, 0.4, 0.1, 10)), std(0x3a2418), 0, 0.88, 0);
    part(g, G('viVApr', () => new THREE.BoxGeometry(0.4, 0.55, 0.05)), std(0x9a8a6a), 0, 1.0, 0.36).rotation.x = -0.18;
    for (const s of [-1, 1]) { const a = part(g, G('viVArm', () => new THREE.CylinderGeometry(0.08, 0.08, 0.62, 8)), tunic, s * 0.42, 1.3, 0.12); a.rotation.x = -0.9; part(g, G('viVHand', () => new THREE.SphereGeometry(0.09, 8, 6)), skin, s * 0.42, 1.12, 0.38); }
    part(g, G('viVHead', () => new THREE.SphereGeometry(0.25, 14, 10)), skin, 0, 1.86, 0.05);
    part(g, G('viVBrim', () => new THREE.CylinderGeometry(0.46, 0.46, 0.04, 16)), straw, 0, 2.06, 0.04).rotation.x = 0.12;
    part(g, G('viVCrown', () => new THREE.CylinderGeometry(0.2, 0.25, 0.24, 12)), straw, 0, 2.18, 0.03);
    for (const s of [-1, 1]) part(g, G('viVEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0xd080ff), s * 0.09, 1.9, 0.26);
    part(g, G('viVMouth', () => new THREE.BoxGeometry(0.13, 0.03, 0.04)), BM(0x2a0a2a), 0, 1.77, 0.28);
    const pf = new THREE.Group(); pf.position.set(0.42, 1.1, 0.35); pf.rotation.x = 1.15; g.add(pf);
    part(pf, G('viPfH', () => new THREE.CylinderGeometry(0.035, 0.035, 2.1, 6)), wood, 0, 0.4, 0);
    part(pf, G('viPfX', () => new THREE.BoxGeometry(0.38, 0.05, 0.05)), iron, 0, 1.45, 0);
    for (const x of [-0.17, 0, 0.17]) part(pf, G('viPfT', () => new THREE.ConeGeometry(0.025, 0.45, 5)), iron, x, 1.7, 0);
    return g;
  }
  function viCrow(s = 1) {
    const g = new THREE.Group(), fe = std(0x16141e, { roughness: 0.55, metalness: 0.2 }), wingM = std(0x1e1a2a, { side: THREE.DoubleSide, roughness: 0.6 });
    part(g, G('viCrB', () => new THREE.SphereGeometry(0.3, 12, 10)), fe, 0, 1.0, 0).scale.set(0.85, 0.8, 1.35);
    part(g, G('viCrH', () => new THREE.SphereGeometry(0.19, 10, 8)), fe, 0, 1.18, 0.38);
    part(g, G('viCrBk', () => new THREE.ConeGeometry(0.07, 0.32, 6)), std(0x3a3640), 0, 1.15, 0.64).rotation.x = Math.PI / 2;
    for (const k of [-1, 1]) part(g, G('viCrE', () => new THREE.SphereGeometry(0.045, 6, 6)), BM(0xd070ff), k * 0.1, 1.24, 0.5);
    part(g, G('viCrT', () => new THREE.BoxGeometry(0.32, 0.04, 0.45)), fe, 0, 1.0, -0.45).rotation.x = -0.25;
    g.userData.wings = [-1, 1].map(k => {
      const pv = new THREE.Group(); pv.position.set(k * 0.2, 1.08, 0); g.add(pv);
      const m = new THREE.Mesh(G('viCrW', () => { const sh = new THREE.Shape(); sh.moveTo(0, 0.2); sh.lineTo(0.5, 0.26); sh.lineTo(1.0, 0.1); sh.lineTo(0.92, -0.04); sh.lineTo(0.8, -0.02); sh.lineTo(0.72, -0.16); sh.lineTo(0.58, -0.08); sh.lineTo(0.46, -0.24); sh.lineTo(0.32, -0.12); sh.lineTo(0.18, -0.26); sh.lineTo(0, -0.14); const ge = new THREE.ShapeGeometry(sh); ge.rotateX(-Math.PI / 2); return ge; }), wingM);
      m.scale.x = k; m.castShadow = true; pv.add(m); return pv;
    });
    g.scale.setScalar(s);
    return g;
  }
  function viScarecrow() {
    const g = new THREE.Group(), wood = std(0x5a3e24), shirt = std(0x8a2a2a), straw = std(0xd8b860), sack = std(0xb09068), hat = std(0x2a2232);
    part(g, G('viScP', () => new THREE.CylinderGeometry(0.06, 0.08, 2.4, 6)), wood, 0, 1.2, 0);
    part(g, G('viScX', () => new THREE.CylinderGeometry(0.05, 0.05, 1.9, 6)), wood, 0, 1.9, 0).rotation.z = Math.PI / 2;
    part(g, G('viScT', () => new THREE.BoxGeometry(0.62, 0.8, 0.36)), shirt, 0, 1.62, 0);
    part(g, G('viScPa', () => new THREE.BoxGeometry(0.5, 0.36, 0.32)), std(0x2a3a5a), 0, 1.08, 0);
    for (const s of [-1, 1]) {
      part(g, G('viScS', () => new THREE.CylinderGeometry(0.13, 0.17, 0.62, 8)), shirt, s * 0.6, 1.9, 0).rotation.z = Math.PI / 2;
      part(g, G('viScW', () => new THREE.ConeGeometry(0.11, 0.3, 6)), straw, s * 1.0, 1.9, 0).rotation.z = -s * Math.PI / 2;
      part(g, G('viScL', () => new THREE.ConeGeometry(0.1, 0.4, 6)), straw, s * 0.14, 0.75, 0).rotation.x = Math.PI;
    }
    part(g, G('viScPatch', () => new THREE.BoxGeometry(0.18, 0.18, 0.02)), std(0x3a6a8a), 0.14, 1.7, 0.19);
    part(g, G('viScH', () => new THREE.SphereGeometry(0.31, 12, 10)), sack, 0, 2.38, 0);
    part(g, G('viScHb', () => new THREE.CylinderGeometry(0.52, 0.52, 0.04, 16)), hat, 0, 2.6, 0).rotation.z = 0.1;
    const c = part(g, G('viScHc', () => new THREE.ConeGeometry(0.28, 0.7, 10)), hat, 0.04, 2.95, -0.04); c.rotation.set(-0.25, 0, -0.2);
    for (const s of [-1, 1]) { const e = part(g, G('viScE', () => new THREE.ConeGeometry(0.07, 0.11, 3)), BM(0xff9a30), s * 0.11, 2.44, 0.28); e.rotation.x = Math.PI / 2; }
    part(g, G('viScM', () => new THREE.BoxGeometry(0.24, 0.05, 0.04)), BM(0xff9a30), 0, 2.27, 0.28);
    part(g, G('viScN', () => new THREE.ConeGeometry(0.2, 0.25, 8)), straw, 0, 2.08, 0).rotation.x = Math.PI;
    g.userData.orb = part(g, G('viScO', () => new THREE.SphereGeometry(0.17, 10, 8)), BM(0xffa040), 1.0, 1.15, 0.2);
    return g;
  }
  function viArsonist() {
    const g = new THREE.Group();
    part(g, G('viArR', () => new THREE.ConeGeometry(0.46, 1.4, 12)), std(0x6a1e14), 0, 0.7, 0);
    part(g, G('viArSash', () => new THREE.TorusGeometry(0.3, 0.05, 6, 14)), std(0x2a0a0a), 0, 0.95, 0).rotation.x = Math.PI / 2;
    part(g, G('viArH', () => new THREE.SphereGeometry(0.26, 12, 10)), std(0x3a0e0a), 0, 1.5, 0);
    part(g, G('viArF', () => new THREE.SphereGeometry(0.18, 10, 8)), BM(0x0a0406), 0, 1.47, 0.11);
    for (const s of [-1, 1]) part(g, G('viArE', () => new THREE.SphereGeometry(0.04, 6, 6)), BM(0xffb040), s * 0.07, 1.5, 0.27);
    part(g, G('viArBar', () => new THREE.CylinderGeometry(0.26, 0.26, 0.55, 10)), std(0x5a3a1e), 0, 1.05, -0.4);
    for (const y of [0.85, 1.25]) part(g, G('viArBand', () => new THREE.TorusGeometry(0.27, 0.03, 5, 14)), std(0x3a3a40, { metalness: 0.6 }), 0, y, -0.4).rotation.x = Math.PI / 2;
    part(g, G('viArFuse', () => new THREE.SphereGeometry(0.08, 6, 6)), BM(0xff70e0), 0, 1.38, -0.4);
    part(g, G('viArTorch', () => new THREE.CylinderGeometry(0.035, 0.04, 0.7, 6)), std(0x4a3020), 0.38, 1.05, 0.3).rotation.x = 0.5;
    g.userData.orb = part(g, G('viArFl', () => new THREE.SphereGeometry(0.15, 10, 8)), BM(0xc060ff), 0.38, 1.15, 0.48);
    return g;
  }
  function viAbbot() {
    const g = new THREE.Group(), robe = std(0x2c2040, { roughness: 0.8 }), trim = std(0x8a3ad0, { roughness: 0.5, emissive: 0x3a1060, emissiveIntensity: 0.6 }), gold = std(0xd8b04a, { metalness: 0.8, roughness: 0.3 }), bone = std(0xe8e0cc), fe = std(0x1c1828, { roughness: 0.45, metalness: 0.35 });
    part(g, G('viAbRobe', () => new THREE.ConeGeometry(1.35, 3.4, 18)), robe, 0, 1.7, 0);
    part(g, G('viAbHem', () => new THREE.TorusGeometry(1.28, 0.08, 6, 28)), trim, 0, 0.1, 0).rotation.x = Math.PI / 2;
    part(g, G('viAbScap', () => new THREE.BoxGeometry(0.75, 2.4, 0.08)), trim, 0, 1.75, 0.72).rotation.x = -0.36;
    part(g, G('viAbSun', () => new THREE.TorusGeometry(0.28, 0.06, 8, 24)), BM(0xc070ff), 0, 2.5, 0.68).rotation.x = -0.36;
    part(g, G('viAbSunD', () => new THREE.CircleGeometry(0.22, 20)), BM(0x050308), 0, 2.5, 0.7).rotation.x = -0.36;
    // manto de penas
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; const f = part(g, G('viAbFe', () => new THREE.ConeGeometry(0.22, 1.1, 5)), fe, Math.sin(a) * 0.82, 3.05, Math.cos(a) * 0.72 - 0.05); f.rotation.set(Math.cos(a) * 2.3, 0, -Math.sin(a) * 2.3); }
    for (const s of [-1, 1]) { const w = part(g, G('viAbWing', () => new THREE.ConeGeometry(0.55, 2.6, 4)), fe, s * 0.95, 3.2, -0.55); w.rotation.set(-0.3, 0, -s * 0.55); w.scale.set(1, 1, 0.3); }
    const hood = part(g, G('viAbHood', () => new THREE.SphereGeometry(0.66, 16, 12, 0, TAU, 0, 1.5)), robe, 0, 3.78, -0.3); hood.rotation.x = -0.5;
    part(g, G('viAbSkull', () => new THREE.SphereGeometry(0.44, 14, 10)), bone, 0, 3.62, 0.3);
    part(g, G('viAbBeak', () => new THREE.ConeGeometry(0.22, 1.25, 8)), bone, 0, 3.42, 1.05).rotation.x = Math.PI / 2 + 0.35;
    part(g, G('viAbBrow', () => new THREE.BoxGeometry(0.7, 0.09, 0.1)), std(0x2a1a3a), 0, 3.82, 0.66);
    g.userData.eyes = [-1, 1].map(s => part(g, G('viAbEye', () => new THREE.SphereGeometry(0.11, 8, 8)), BM(0xd070ff), s * 0.19, 3.7, 0.66));
    // báculo com chama roxa
    const st = new THREE.Group(); st.position.set(1.35, 0, 0.45); g.add(st);
    part(st, G('viAbStaff', () => new THREE.CylinderGeometry(0.06, 0.07, 5.2, 8)), gold, 0, 2.6, 0);
    part(st, G('viAbCrook', () => new THREE.TorusGeometry(0.35, 0.06, 8, 18, Math.PI * 1.3)), gold, -0.3, 5.3, 0);
    part(st, G('viAbFlame', () => new THREE.SphereGeometry(0.28, 12, 10)), BM(0xc070ff), -0.35, 5.25, 0);
    // fragmento do Sol Negro flutuando
    part(g, G('viAbFrag', () => new THREE.OctahedronGeometry(0.32)), std(0x08060c, { emissive: 0x7a2aff, emissiveIntensity: 0.9, metalness: 0.6, roughness: 0.2, flatShading: true }), -0.9, 4.7, 0.2).scale.set(0.8, 1.6, 0.8);
    g.userData.hands = [-1, 1].map(s => part(g, G('viAbHand', () => new THREE.DodecahedronGeometry(0.4)), fe, s * 1.75, 2.2, 0.6));
    bossBase(g, PURPLE);
    g.scale.setScalar(1.08);
    return g;
  }

  /* ---------- mecânicas ---------- */
  function viHaste(e, dur, k = 1.5) {
    if (!e.viT0) { e.viT0 = e.T; e.T = Object.assign({}, e.T, { speed: e.T.speed * k, atkCd: (e.T.atkCd ?? 1.1) * 0.7 }); }
    e.viHaste = Math.max(e.viHaste || 0, dur);
  }
  function viRing(boss) {
    for (const b of viBells) b.swing = 2.2;
    for (const e of enemies) if (!e.dead) { viHaste(e, isBoss(e) ? 4 : 5.5, isBoss(e) ? 1.25 : 1.5); emit(e.pos.x, 1.4, e.pos.z, PURPLE, 10, { speed: 2.5, up: 3, life: 0.6, size: 0.5 }); }
    floatText(camTarget.x, 4, camTarget.z - 3, 'DONG!', '#d8a0ff', 'big');
    ringFx(camTarget.x, camTarget.z, PURPLE, 16, 0.9); ringFx(camTarget.x, camTarget.z, 0xe0c0ff, 10, 0.6); shake(0.25);
    hint('vi_sino', 'Dica: quando o sino da abadia toca, os inimigos ficam mais rápidos por alguns segundos. Recuem e esperem passar.');
    if (boss) flashAt(boss.pos.x, boss.pos.z, PURPLE, 70);
  }
  function viFlame(x, z, r, life, gen, room) {
    addHazard(x, z, r, 'vi_chama', life);
    viFlames.push({ x, z, t: 0, gen, room, spread: gen > 0 });
  }
  function viEmber(src, room) {
    let tx, tz;
    const al = players.filter(p => !p.dead && roomAt(p.pos.x, p.pos.z) === room);
    if (al.length && Math.random() < 0.55) { const p = al[Math.floor(Math.random() * al.length)]; tx = p.pos.x + rand(-1.5, 1.5); tz = p.pos.z + rand(-1.5, 1.5); }
    else { tx = src.x + src.nx * rand(3, 9) + src.tx * rand(-3, 3); tz = src.z + src.nz * rand(3, 9) + src.tz * rand(-3, 3); }
    tx = clamp(tx, room.x + 1.6, room.x + room.w - 1.6); tz = clamp(tz, room.z + 1.6, room.z + room.h - 1.6);
    if (blocked(tx, tz, 0.4)) return;
    const sx = src.x, sz = src.z, sy = 3.8;
    telegraph(tx, tz, 1.8, 1.45, 0xd070ff, t => {
      boom(t.x, t.z, PURPLE, 18); shake(0.12);
      eachPlayer(pl => { if (Math.hypot(pl.pos.x - t.x, pl.pos.z - t.z) < 1.8 + pl.r * 0.4) hurtPlayer(10, { x: t.x, z: t.z }); });
      viFlame(t.x, t.z, 1.7, 6.5, 0, room);
    }, k => {
      if (Math.random() < 0.7) { const q = Math.min(1, k * 1.15), x = sx + (tx - sx) * q, z = sz + (tz - sz) * q, y = sy + Math.sin(q * Math.PI) * 3 - q * sy; emit(x, Math.max(0.3, y), z, Math.random() < 0.5 ? 0xd070ff : 0xffa040, 1, { speed: 0.2, up: 0.2, life: 0.35, size: 0.6, grav: 0 }); }
    });
  }
  function viSweep(x, z, dx, dz, len, w, B) {
    const n = 9, m = new THREE.InstancedMesh(G('viFlockG', () => { const ge = new THREE.OctahedronGeometry(0.5); ge.scale(1.4, 0.3, 0.7); return ge; }), std(0x120e18, { roughness: 0.5, metalness: 0.3 }), n);
    m.castShadow = true; scene.add(m);
    viSweeps.push({ x, z, dx, dz, len, w, t: 0, dur: len / 22, m, n, off: Array.from({ length: n }, () => [rand(-w / 2, w / 2), rand(0.6, 2.2), rand(-2.4, 0), rand(0, 10)]), hit: new Set() });
  }

  /* ---------- tema ---------- */
  function themeVillage(M) {
    viFires = []; viFlames = []; viBells = []; viSweeps = [];
    viState.fireT = 3; viState.bellT = 12; viState.warn = false;
    const R = {}; for (const r of M.rooms) R[r.id] = r;
    const dirtM = new THREE.MeshStandardMaterial({ map: viDirtTex(), roughness: 0.97, vertexColors: true });
    buildFloor(dirtM, 9, (x, z) => { const v = 0.9 + 0.1 * Math.sin(x * 0.31) * Math.sin(z * 0.27); return [v * 1.02, v, v * 0.98]; });
    const cobM = new THREE.MeshStandardMaterial({ map: viCobbleTex(), roughness: 0.85, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    viOverlay([
      [46, 110, 54, 122], [47, 96, 53, 112], [45, 72, 55, 98], [28, 82, 72, 88], [47, 60, 53, 74],
      [36, 42, 64, 62], [18, 49, 38, 55], [62, 49, 82, 55], [80, 49, 106, 55], [89, 30, 95, 64], [5, 13, 11, 38], [9, 13, 29, 19], [71, 13, 95, 19]
    ], cobM, 6);
    const slabM = new THREE.MeshStandardMaterial({ map: viSlabTex(), roughness: 0.8, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    viOverlay([[29, -6, 71, 22]], slabM, 8, 0.016);
    // paredes: fachadas de enxaimel; as baixas (lado sul) viram muro de pedra
    const stoneT = viStoneTex();
    const n0 = roomGroup.children.length;
    buildWalls(viTimberTex(), 0x2a1c16, 3.4, 0.8);
    for (const m of roomGroup.children.slice(n0)) if (m.isInstancedMesh && m.geometry.parameters && m.geometry.parameters.height < 1) {
      const old = m.material[0]; if (old.map) old.map.dispose(); old.dispose();
      const t = stoneT.clone(); t.needsUpdate = true; t.repeat.set(1, 0.8 / 1.5);
      const sm = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); m.material = [sm, sm, m.material[2], m.material[2], sm, sm];
    }
    // lampiões nas ruas
    autoTorches({ color: 0xffb060, y: 2.5, step: 10, flame: false, base: 17, stand: false });
    const posts = [], lamps = [], bellFr = [];
    for (const s of M.spots) {
      const x = s.x + (s.lx || 0) * 1.1, z = s.z + (s.lz || 0) * 1.1; s.x = x; s.z = z; s.lx = s.lz = 0; s.y = 2.55;
      posts.push([x, 0, z, 0]); lamps.push([x, 2.55, z]);
    }
    const ironM = std(0x2a2830, { metalness: 0.7, roughness: 0.4 });
    const stone = std(0x5a5866, { roughness: 0.92 }), wood = std(0x5a3c24, { roughness: 0.9 }), woodD = std(0x3a2618, { roughness: 0.9 });
    const stoneM = new THREE.MeshStandardMaterial({ map: stoneT, roughness: 0.92 });

    /* listas instanciadas */
    const roofs = [], roofC = [], chim = [], winW = [], winP = [], winD = [], frames = [], doors = [], shut = [];
    const barrels = [], crates = [], hay = [], pump = [], pumpG = [], stacks = [];
    const fposts = [], frails = [], tombs = [], crossV = [], trunks = [], ironP = [], scGlow = [];
    const cartB = [], cartW = [], perched = [], candles = [], cflames = [], benches = [];
    const ROOFCOL = [0x3a2a3a, 0x4a2a24, 0x2e2a3a, 0x52301e, 0x3a3030];

    /* casas ao longo de uma parede: side 'n' (norte), 'w' (oeste), 'e' (leste) */
    const houses = (r, side, burnIdx = [], opt = {}) => {
      const along = side === 'n' ? [r.x - 1, r.x + r.w + 1] : [r.z, r.z + r.h];
      let a = along[0]; const out = [];
      const open = c => side === 'n' ? isFloor(c, r.z - 1) : side === 'w' ? isFloor(r.x - 1, c) : isFloor(r.x + r.w, c);
      if (opt.segs) out.push(...opt.segs);
      else while (a < along[1] - 1.5) {
        let len = Math.min(sr(4.5, 7.5), along[1] - a), gap = false;
        for (let k = 0; k < len; k++) if (open(Math.floor(a + k))) { gap = true; len = Math.max(0, Math.floor(a + k) - a); break; }
        if (len >= 2.5) out.push([a, a + len]);
        a += len;
        if (gap) { while (a < along[1] && open(Math.floor(a))) a = Math.floor(a) + 1; a += 0.6; }
        else a += sr(0.05, 0.4);
      }
      out.forEach(([a0, a1], i) => {
        const len = a1 - a0, mid = (a0 + a1) / 2, burning = burnIdx.includes(i), rh = sr(1.6, 2.6) * (opt.big ? 1.3 : 1), dep = sr(4, 5.5), col = opt.roof ?? ROOFCOL[Math.floor(sr(0, ROOFCOL.length))];
        let fx, fz, nx, nz, tx, tz, ry;
        if (side === 'n') { fx = mid; fz = r.z; nx = 0; nz = 1; tx = 1; tz = 0; ry = 0; roofs.push([mid, 3.4, r.z - dep / 2 + 0.7, 0, len + 0.3, rh, dep]); }
        else if (side === 'w') { fx = r.x; fz = mid; nx = 1; nz = 0; tx = 0; tz = 1; ry = Math.PI / 2; roofs.push([r.x - dep / 2 + 0.7, 3.4, mid, Math.PI / 2, len + 0.3, rh, dep]); }
        else { fx = r.x + r.w; fz = mid; nx = -1; nz = 0; tx = 0; tz = 1; ry = -Math.PI / 2; roofs.push([r.x + r.w + dep / 2 - 0.7, 3.4, mid, -Math.PI / 2, len + 0.3, rh, dep]); }
        roofC.push(burning ? 0x2a1a24 : col);
        if (srand() < 0.6) { const o = sr(-len / 3, len / 3); chim.push([fx + tx * o - nx * 1.6, 3.4 + rh * 0.7, fz + tz * o - nz * 1.6, 0, 0.55, rh + 0.6, 0.55]); }
        const FP = (o, y, d = 0.03) => [fx + tx * o + nx * d, y, fz + tz * o + nz * d];
        // janelas e porta
        const nWin = len > 5.5 ? 2 : 1, doorAt = opt.noDoor ? null : (nWin === 2 ? 0 : sr(-len / 4, len / 4));
        if (doorAt !== null) { const p = FP(doorAt, 1.0, 0.05); doors.push([p[0], p[1], p[2], ry, 1.05, 2.0, 0.1]); }
        const wins = nWin === 2 ? [-len / 3.2, len / 3.2] : [doorAt > 0 ? doorAt - 1.6 : doorAt + 1.6];
        for (const o of wins) {
          const lit = burning ? 'p' : srand() < 0.55 ? 'w' : 'd';
          const p = FP(o, 2.35, 0.04); (lit === 'p' ? winP : lit === 'w' ? winW : winD).push([p[0], p[1], p[2], ry]);
          const f = FP(o, 2.35, 0.02); frames.push([f[0], f[1], f[2], ry, 1.0, 1.0, 0.06]);
          for (const s of [-1, 1]) { const q = FP(o + s * 0.62, 2.35, 0.06); shut.push([q[0], q[1], q[2], ry + s * 0.5, 0.36, 0.9, 0.05]); }
          if (lit === 'w' && srand() < 0.5) M.spots.push({ x: p[0] + nx * 0.8, y: 2.3, z: p[2] + nz * 0.8, color: 0xffa050, base: 8, flame: false });
        }
        if (burning) {
          const src = { x: fx, z: fz, nx, nz, tx, tz, room: r, len, top: [fx - nx * 1.2, 3.4 + rh * 0.4, fz - nz * 1.2] };
          viFires.push(src);
          M.spots.push({ x: fx + nx * 1.2, y: 3.0, z: fz + nz * 1.2, color: 0xb050ff, base: 30, flame: false });
        }
      });
    };

    const scares = [], scare = (x, z, a = 0) => {
      scares.push([x, 0, z, a]);
      const [ex, ez] = viRot(x, z, a, 0, 0.29); scGlow.push([ex, 2.4, ez, a]);
      addObs(x, z, 0.4);
    };
    const pumpkin = (x, z, s = 1, lit = true) => {
      pump.push([x, 0, z, sr(-0.4, 0.4), s, s, s]);
      if (lit) pumpG.push([x, 0.33 * s, z + 0.42 * s, 0, s, s, s]);
    };
    const cart = (x, z, a, broken = true) => {
      cartB.push([x, 0, z, a, 1, 1, 1, 0, broken ? 0.14 : 0]);
      const w2 = viRot(x, z, a, 0.95, 0.4);
      if (broken) { const w = viRot(x, z, a, 1.9, -1.0); cartW.push([w[0], 0.08, w[1], a + 0.6, 1, 1, 1, 0, 0]); }
      else cartW.push([w2[0], 0.6, w2[1], a, 1, 1, 1, 0, Math.PI / 2]);
      addObs(x, z, 1.25); const p2 = viRot(x, z, a, 0, 1.0); addObs(p2[0], p2[1], 0.9);
      const hp = viRot(x, z, a, 0.2, -0.3); hay.push([hp[0], 1.25, hp[1], a + 1.57, 0.8, 0.9, 0.8, 0, Math.PI / 2]);
    };
    const fenceLine = (x0, z0, x1, z1) => {
      const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 1.6)), a = Math.atan2(x1 - x0, z1 - z0);
      for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; fposts.push([x, 0.55, z, sr(-0.1, 0.1), 1, 1, 1, sr(-0.08, 0.08), sr(-0.08, 0.08)]); }
      for (const y of [0.45, 0.85]) frails.push([(x0 + x1) / 2, y, (z0 + z1) / 2, a, 1, 1, len]);
    };
    const ironFence = (x0, z0, x1, z1) => {
      const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / 0.45), a = Math.atan2(x1 - x0, z1 - z0);
      const ns = Math.max(1, Math.round(len / 2));
      for (let i = 0; i < ns; i++) { const t = (i + 0.5) / ns; ironP.push([x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t, a, 1, 1, len / ns / 2]); }
    };
    const tomb = (x, z) => {
      const a = sr(-0.25, 0.25), tilt = sr(-0.18, 0.18);
      (srand() < 0.7 ? tombs : crossV).push([x, 0, z, a, 1, 1, 1, 0, tilt]);
    };
    const deadTree = (x, z, s = 1) => {
      const ry = sr(0, TAU); trunks.push([x, 0, z, ry, s, s, s]);
      for (const [lx, h, lz] of [[0.95, 2.75, 0.05], [-0.8, 3.3, 0.35]]) { const p = viRot(x, z, ry, lx * s, lz * s); perched.push([p[0], h * s, p[1], sr(0, 3)]); }
      addObs(x, z, 0.5 * s);
    };
    const bellMat = std(0x9a7a3a, { metalness: 0.8, roughness: 0.35 });
    const bellGeo = () => G('viBellG', () => { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(0.18 + 0.5 * Math.pow(t, 2.2) + (t > 0.9 ? 0.06 : 0), -t * 1.0)); } const ge = new THREE.LatheGeometry(pts, 16); return ge; });
    const bellPost = (x, z, a = 0) => {
      bellFr.push([x, 0, z, a]);
      M.spots.push({ x, y: 2.6, z: z + 0.6, color: 0xffc070, base: 10, flame: false });
      const piv = new THREE.Group(); piv.position.set(x, 3.0, z); piv.rotation.y = a; roomGroup.add(piv);
      const b = new THREE.Mesh(bellGeo(), bellMat); b.castShadow = true; piv.add(b);
      viBells.push({ piv, swing: 0, x, z }); addObs(x, z, 1.1);
    };
    const well = (x, z) => {
      const ring = new THREE.Mesh(G('viWell', () => new THREE.CylinderGeometry(1.0, 1.1, 0.9, 16, 1, true)), new THREE.MeshStandardMaterial({ map: stoneT, roughness: 0.95, side: THREE.DoubleSide })); ring.position.set(x, 0.45, z); rAdd(ring);
      const rim = new THREE.Mesh(G('viWellR', () => new THREE.TorusGeometry(1.02, 0.12, 6, 20)), stone); rim.rotation.x = Math.PI / 2; rim.position.set(x, 0.9, z); rAdd(rim);
      const hole = new THREE.Mesh(discGeo(), BM(0x05060a)); hole.scale.setScalar(0.95); hole.position.set(x, 0.5, z); roomGroup.add(hole);
      for (const s of [-1, 1]) fposts.push([x + s * 1.0, 1.4, z, 0, 1.2, 2.6, 1.2]);
      frails.push([x, 2.2, z, Math.PI / 2, 1.2, 1.2, 2.3]);
      roofs.push([x, 2.55, z, 0, 2.8, 1.0, 2.2]); roofC.push(0x4a2a24);
      barrels.push([x + 0.3, 1.6, z, 0, 0.4, 0.5, 0.4]);
      addObs(x, z, 1.3);
    };
    const stall = (x, z, a = 0) => {
      const t = viRot(x, z, a, 0, 0); crates.push([t[0], 0.45, t[1], a, 2.4, 0.9, 1.0]);
      for (const sx of [-1.1, 1.1]) for (const sz of [-0.45, 0.45]) { const p = viRot(x, z, a, sx, sz); fposts.push([p[0], 1.1, p[1], a, 0.7, 2.2, 0.7]); }
      const aw = new THREE.Mesh(G('viAwn', () => new THREE.PlaneGeometry(2.8, 1.6)), awM); aw.position.set(x, 2.25, z); aw.rotation.set(-Math.PI / 2 + 0.35, a, 0, 'YXZ'); aw.castShadow = true; roomGroup.add(aw);
      for (let k = 0; k < 5; k++) { const p = viRot(x, z, a, -0.9 + k * 0.45, 0); pump.push([p[0], 0.88, p[1], 0, 0.42, 0.42, 0.42]); }
      addObs(x, z, 1.4);
    };
    const awM = new THREE.MeshStandardMaterial({ map: viAwningTex(), roughness: 0.9, side: THREE.DoubleSide });
    const grave = new THREE.MeshStandardMaterial({ map: stoneT, roughness: 0.95 });
    const clad = (x0, z0, x1, z1, h) => { const m = viBox(x1 - x0, h, z1 - z0, stoneM, 1.5); m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); rAdd(m); return m; };

    /* sala a sala */
    for (const r of M.rooms) {
      const X = f => r.x + r.w * f, Z = f => r.z + r.h * f;
      if (r.id === 'v0') {
        houses(r, 'n', [1]); houses(r, 'w');
        fenceLine(r.x + r.w + 0.4, r.z + 1, r.x + r.w + 0.4, r.z + r.h - 0.5);
        cart(X(0.2), Z(0.62), 0.5); scare(X(0.82), Z(0.7), -0.3);
        for (const [fx, fz] of [[0.12, 0.88], [0.25, 0.9], [0.7, 0.88], [0.9, 0.5], [0.88, 0.3]]) pumpkin(X(fx), Z(fz), sr(0.8, 1.2));
        fenceLine(X(0.62), Z(0.94), X(0.96), Z(0.94));
        const sp = new THREE.Mesh(G('viSignP', () => new THREE.BoxGeometry(0.16, 2.2, 0.16)), wood); sp.position.set(X(0.35), 1.1, Z(0.35)); rAdd(sp);
        const sb = new THREE.Mesh(G('viSignB', () => new THREE.BoxGeometry(1.4, 0.4, 0.08)), woodD); sb.position.set(X(0.35) + 0.4, 1.85, Z(0.35)); sb.rotation.z = -0.12; rAdd(sb);
        addObs(X(0.35), Z(0.35), 0.3);
      }
      if (r.id === 'v1') {
        houses(r, 'n', [1, 4]); houses(r, 'w', [1]); houses(r, 'e');
        cart(X(0.16), Z(0.7), 2.4); cart(X(0.85), Z(0.3), -0.7);
        bellPost(X(0.9), Z(0.78), Math.PI / 2);
        scare(X(0.12), Z(0.22), 0.4);
        for (const [fx, fz] of [[0.3, 0.12], [0.62, 0.1], [0.08, 0.5], [0.94, 0.55]]) for (let k = 0; k < 3; k++) pumpkin(X(fx) + sr(-0.8, 0.8), Z(fz) + sr(-0.6, 0.6), sr(0.7, 1.15), k > 0);
        fenceLine(X(0.62), Z(0.96), X(0.95), Z(0.96)); fenceLine(X(0.05), Z(0.96), X(0.38), Z(0.96));
      }
      if (r.id === 'v2') {
        houses(r, 'n', [], {}); houses(r, 'w'); houses(r, 'e');
        fountain(X(0.5), Z(0.5), 0x8ad0ff);
        well(X(0.14), Z(0.22));
        stall(X(0.82), Z(0.18), 0); stall(X(0.84), Z(0.8), Math.PI);
        for (const [fx, fz, a] of [[0.33, 0.3, 0.5], [0.67, 0.7, 0.5], [0.33, 0.72, -0.5], [0.67, 0.28, -0.5]]) { benches.push([X(fx), 0.42, Z(fz), a]); }
        for (const [fx, fz] of [[0.12, 0.85], [0.2, 0.9], [0.9, 0.45]]) pumpkin(X(fx), Z(fz), 1);
        const nb = new THREE.Mesh(G('viNB', () => new THREE.BoxGeometry(1.8, 1.2, 0.12)), woodD); nb.position.set(X(0.3), 1.7, r.z + 2.2); rAdd(nb);
        for (const s of [-1, 1]) fposts.push([X(0.3) + s * 0.8, 1.1, r.z + 2.15, 0, 1, 2, 1]);
        const pap = new THREE.Mesh(G('viNBp', () => new THREE.PlaneGeometry(1.5, 0.9)), std(0xd8c8a0)); pap.position.set(X(0.3), 1.7, r.z + 2.27); roomGroup.add(pap); addObs(X(0.3), r.z + 2.2, 0.8);
      }
      if (r.id === 'v3') {
        // o celeiro ocupa o meio da parede norte
        houses(r, 'n', [0], { segs: [[r.x - 0.8, 5.4]], big: true, roof: 0x5a1e1a, noDoor: true }); houses(r, 'n', [1], { segs: [[10.6, 15.2], [15.4, r.x + r.w + 0.8]] }); houses(r, 'w', [0, 2]);
        const bd = new THREE.Mesh(G('viBarnD', () => new THREE.BoxGeometry(4.2, 3.1, 0.12)), std(0x6a2018)); bd.position.set(r.x + 4.5, 1.55, r.z + 0.06); rAdd(bd);
        const bx = new THREE.Mesh(G('viBarnX', () => new THREE.BoxGeometry(4.4, 0.18, 0.06)), std(0xd8c8a8)); for (const rz of [0.62, -0.62]) { const c = bx.clone(); c.position.set(bd.position.x, 1.55, r.z + 0.14); c.rotation.z = rz; roomGroup.add(c); }
        for (const [fx, fz] of [[0.14, 0.24], [0.84, 0.82]]) { stacks.push([X(fx), 0, Z(fz), sr(0, 3), 1.9, 2.3, 1.9]); addObs(X(fx), Z(fz), 1.8); }
        for (let k = 0; k < 9; k++) { const x = X(sr(0.1, 0.9)), z = Z(sr(0.1, 0.9)); if (Math.hypot(x - X(0.5), z - Z(0.5)) < 6 || nearDoor(r, x, z, 3.5)) continue; hay.push([x, 0.45, z, sr(0, 3), 0.8, 0.9, 0.8, 0, Math.PI / 2]); addObs(x, z, 0.6); }
        fenceLine(X(0.05), Z(0.62), X(0.3), Z(0.62)); fenceLine(X(0.3), Z(0.62), X(0.3), Z(0.95));
        for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) pumpkin(X(0.08 + i * 0.055), Z(0.7 + j * 0.09), sr(0.8, 1.3), (i + j) % 2 === 0);
        scare(X(0.18), Z(0.82), 0.2);
        bellPost(X(0.85), Z(0.12), 0);
      }
      if (r.id === 'v4') {
        houses(r, 'e', [1]);
        // muro de pedra do cemitério sobre as fachadas
        clad(r.x - 1, r.z - 1.02, r.x + 10, r.z + 0.03, 3.5); clad(r.x + 14, r.z - 1.02, r.x + r.w + 1, r.z + 0.03, 3.5);
        clad(r.x - 1.03, r.z - 1, r.x + 0.02, r.z + 14, 3.5); clad(r.x - 1.03, r.z + 18, r.x + 0.02, r.z + r.h + 1, 3.5);
        const mz = Z(0.2), mx = X(0.82);
        const mau = viBox(4.2, 3.2, 3.6, stoneM, 1.5); mau.position.set(mx, 1.6, mz); rAdd(mau); roofs.push([mx, 3.2, mz, Math.PI / 2, 4.0, 1.5, 4.8]); roofC.push(0x2a2a34);
        const md = new THREE.Mesh(G('viMauD', () => new THREE.PlaneGeometry(1.3, 2.1)), BM(0x0c0812)); md.position.set(mx, 1.05, mz + 1.82); roomGroup.add(md);
        addObs(mx, mz, 2.4);
        for (const [x0, z0] of [[0.1, 0.12], [0.1, 0.7], [0.62, 0.7]]) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) tomb(X(x0 + i * 0.075), Z(z0 + j * 0.12));
        for (let i = 0; i < 3; i++) tomb(X(0.62 + i * 0.07), Z(0.1));
        ironFence(X(0.06), Z(0.64), X(0.4), Z(0.64)); ironFence(X(0.58), Z(0.64), X(0.95), Z(0.64));
        deadTree(X(0.18), Z(0.45), 1.1); deadTree(X(0.88), Z(0.55), 1.0);
        bellPost(X(0.07), Z(0.92), Math.PI / 2);
        for (let k = 0; k < 6; k++) perched.push([X(0.06 + k * 0.06), 1.35, Z(0.64), sr(0, 3)]);
        for (const [fx, fz] of [[0.35, 0.18], [0.5, 0.86]]) { const c = [X(fx), Z(fz)]; candles.push([c[0], 0.25, c[1], 0, 1, 0.5, 1], [c[0] + 0.3, 0.18, c[1] + 0.1, 0, 1, 0.36, 1]); cflames.push([c[0], 0.56, c[1]], [c[0] + 0.3, 0.42, c[1] + 0.1]); }
      }
      if (r.id === 'v5') {
        // abadia no fundo: fachada, torres, vitrais e rosácea
        const fac = viBox(30, 8, 8, stoneM, 1.6); fac.position.set(50, 4, -9.97); rAdd(fac);
        roofs.push([50, 8, -10, Math.PI / 2, 8.4, 6.5, 30]); roofC.push(0x24202e);
        for (const tx of [31.5, 68.5]) {
          const t = viBox(7, 12.5, 7, stoneM, 1.6); t.position.set(tx, 6.25, -9.47); rAdd(t);
          const cap = new THREE.Mesh(G('viTowC', () => new THREE.ConeGeometry(5.4, 6, 4)), std(0x24202e, { flatShading: true })); cap.position.set(tx, 15.5, -9.5); cap.rotation.y = Math.PI / 4; rAdd(cap);
          const piv = new THREE.Group(); piv.position.set(tx, 11.6, -5.4); roomGroup.add(piv); const b = new THREE.Mesh(bellGeo(), bellMat); b.scale.setScalar(1.8); piv.add(b); viBells.push({ piv, swing: 0, x: tx, z: -6 });
          const op = new THREE.Mesh(G('viBelO', () => new THREE.PlaneGeometry(3.4, 3.6)), BM(0x0a0710)); op.position.set(tx, 10.6, -5.93); roomGroup.add(op);
        }
        const lanc = [];
        for (const x of [37, 41.5, 46, 54, 58.5, 63]) lanc.push([x, 3.3, -5.93]);
        inst(G('viLanc', () => new THREE.PlaneGeometry(1.5, 3.4)), new THREE.MeshBasicMaterial({ map: viGlassTex(false), transparent: true, toneMapped: false }), lanc, false);
        const rose = new THREE.Mesh(G('viRose', () => new THREE.CircleGeometry(2.3, 32)), new THREE.MeshBasicMaterial({ map: viGlassTex(true), transparent: true, toneMapped: false })); rose.position.set(50, 5.6, -5.92); roomGroup.add(rose);
        const door = new THREE.Mesh(G('viAbD', () => new THREE.PlaneGeometry(2.6, 3.0)), BM(0x120a1a)); door.position.set(50, 1.5, -5.92); roomGroup.add(door);
        for (const s of [-1, 1]) { const c = new THREE.Mesh(G('viAbDc', () => new THREE.CylinderGeometry(0.22, 0.26, 3.3, 10)), stone); c.position.set(50 + s * 1.55, 1.65, -5.75); rAdd(c); }
        // muros do adro (cobrem o enxaimel)
        clad(r.x - 1.03, r.z - 1, r.x + 0.02, 14, 3.5); clad(r.x - 1.03, 18, r.x + 0.02, r.z + r.h + 1, 3.5);
        clad(r.x + r.w - 0.02, r.z - 1, r.x + r.w + 1.03, 14, 3.5); clad(r.x + r.w - 0.02, 18, r.x + r.w + 1.03, r.z + r.h + 1, 3.5);
        for (const s of [-1, 1]) lightShaft(50 + s * 9, 0.5, 2.4, 0xc080ff, 0.13);
        lightShaft(50, 2.2, 2.6, 0xff80d0, 0.09);
        // altar da Ordem e círculo ritual
        const al = new THREE.Mesh(G('viAlt', () => new THREE.BoxGeometry(4.2, 1.0, 1.4)), stone); al.position.set(50, 0.5, -3.9); rAdd(al);
        const cl = new THREE.Mesh(G('viAltC', () => new THREE.BoxGeometry(4.3, 0.06, 1.5)), std(0x5a1a8a)); cl.position.set(50, 1.03, -3.9); rAdd(cl);
        const frag = new THREE.Mesh(G('viFrag', () => new THREE.OctahedronGeometry(0.5)), std(0x08060c, { emissive: 0x8a3aff, emissiveIntensity: 1, metalness: 0.6, roughness: 0.2, flatShading: true })); frag.scale.set(0.8, 1.7, 0.8); frag.position.set(50, 2.1, -3.9); rAdd(frag);
        viBells.push({ frag });
        addObs(50, -3.9, 2.0);
        const rc = new THREE.Mesh(ringGeo(), fadeMat(PURPLE, 0.35)); rc.scale.setScalar(6); rc.position.set(50, 0.03, 8); roomGroup.add(rc);
        const rc2 = new THREE.Mesh(ringGeo(), fadeMat(0xff70d0, 0.2)); rc2.scale.setScalar(4.6); rc2.position.set(50, 0.031, 8); roomGroup.add(rc2);
        viBells.push({ ring: [rc, rc2] });
        const cols = [], embs = [];
        for (const [x, z] of [[37, 1], [63, 1], [37, 19], [63, 19]]) { cols.push([x, 0, z, 0]); embs.push([x, 3.3, z + 0.93]); addObs(x, z, 1.0); }
        inst(G('viColK', () => viKit([[new THREE.CylinderGeometry(0.7, 0.8, 5.0, 12), 0x6a6878, 0, 2.5, 0], [new THREE.BoxGeometry(2, 0.4, 2), 0x4a4858, 0, 0.2, 0], [new THREE.BoxGeometry(1.8, 0.35, 1.8), 0x4a4858, 0, 5.1, 0], [new THREE.BoxGeometry(1.1, 2.4, 0.04), 0x4a1a6a, 0, 3.0, 0.9], [new THREE.ConeGeometry(0.55, 0.4, 3), 0x4a1a6a, 0, 1.6, 0.9, 0, 0, Math.PI]])), VC({ roughness: 0.9 }), cols);
        inst(G('viBanE', () => new THREE.RingGeometry(0.22, 0.34, 20)), BM(0xc070ff), embs, false);
        // sino caído e candelabros
        for (const [dx, dz] of [[0, 0], [1.1, 0.3], [0.4, 1.1]]) crates.push([31.5 + dx, 0.45, 4 + dz, sr(0, 1), 0.9, 0.9, 0.9]);
        crates.push([31.9, 1.25, 4.3, 0.4, 0.7, 0.7, 0.7]); barrels.push([33.6, 0.5, 3.4, 0, 0.42, 0.5, 0.42], [33.4, 0.5, 5.3, 0, 0.42, 0.5, 0.42]); addObs(32.3, 4.4, 1.6);
        for (const [x, z] of [[44, -3.6], [56, -3.6], [40, 9], [60, 9], [40, -1], [60, -1]]) for (let k = 0; k < 3; k++) { const cx = x + sr(-0.5, 0.5), cz = z + sr(-0.4, 0.4), h = sr(0.3, 0.8); candles.push([cx, h / 2, cz, 0, 1, h, 1]); cflames.push([cx, h + 0.07, cz]); }
        for (const [fx, fz] of [[0.06, 0.92], [0.94, 0.92], [0.06, 0.05], [0.94, 0.05]]) for (let k = 0; k < 2; k++) pumpkin(X(fx) + sr(-0.8, 0.8), Z(fz) + sr(-0.5, 0.5), sr(0.8, 1.1));
      }
      // barris, caixotes e abóboras junto às paredes
      if (r.t !== 'boss') wallScatter(r, r.t === 'start' ? 5 : 9, (x, z) => {
        const k = srand();
        if (k < 0.35) { barrels.push([x, 0.5, z, sr(0, 3), 0.42, 0.5, 0.42]); if (srand() < 0.5) barrels.push([x + sr(-0.9, 0.9), 0.5, z + sr(-0.5, 0.5), sr(0, 3), 0.42, 0.5, 0.42]); addObs(x, z, 0.5); }
        else if (k < 0.65) { crates.push([x, 0.4, z, sr(0, 1), 0.8, 0.8, 0.8]); if (srand() < 0.5) crates.push([x + sr(-0.1, 0.1), 1.1, z, sr(0, 1), 0.6, 0.6, 0.6]); addObs(x, z, 0.55); }
        else if (k < 0.85) pumpkin(x, z, sr(0.8, 1.2));
        else hay.push([x, 0.45, z, sr(0, 3), 0.8, 0.9, 0.8, 0, Math.PI / 2]);
      });
    }

    /* instâncias */
    const roofG = G('viRoofG', () => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2); return g; });
    const rm = inst(roofG, std(0xffffff, { roughness: 0.9, flatShading: true }), roofs);
    if (rm) { roofC.forEach((c, i) => rm.setColorAt(i, tmpC.set(c).multiplyScalar(sr(0.85, 1.15)))); rm.instanceColor.needsUpdate = true; }
    inst(G('viChim', () => new THREE.BoxGeometry(1, 1, 1)), stone, chim);
    inst(G('viWin', () => new THREE.PlaneGeometry(0.85, 0.85)), BM(0xffb060), winW, false);
    inst(G('viWin', () => new THREE.PlaneGeometry(0.85, 0.85)), BM(0xc060ff), winP, false);
    inst(G('viWin', () => new THREE.PlaneGeometry(0.85, 0.85)), std(0x14161e, { roughness: 0.3, metalness: 0.5 }), winD, false);
    inst(G('viWinK', () => viKit([[new THREE.BoxGeometry(0.08, 1.0, 0.06), 0x3a2618], [new THREE.BoxGeometry(1.0, 0.08, 0.06), 0x3a2618], [new THREE.BoxGeometry(1.08, 0.1, 0.12), 0x3a2618, 0, -0.52, 0.03], [new THREE.BoxGeometry(0.2, 0.12, 0.22), 0x6a5a3a, 0, -0.6, 0.1]])), VC(), frames, false);
    inst(G('viDoor', () => new THREE.BoxGeometry(1, 1, 1)), woodD, doors, false);
    inst(G('viShut', () => new THREE.BoxGeometry(1, 1, 1)), std(0x3a4a3a), shut, false);
    inst(G('viLampK', () => viKit([[new THREE.CylinderGeometry(0.06, 0.09, 2.4, 6), 0x24222a, 0, 1.2, 0], [new THREE.CylinderGeometry(0.16, 0.12, 0.2, 8), 0x24222a, 0, 0.1, 0], [new THREE.ConeGeometry(0.3, 0.26, 4), 0x24222a, 0, 2.86, 0, 0, Math.PI / 4], [new THREE.BoxGeometry(0.34, 0.05, 0.34), 0x24222a, 0, 2.36, 0]])), VC({ metalness: 0.6, roughness: 0.45 }), posts, false);
    inst(G('viLamp', () => new THREE.BoxGeometry(0.26, 0.34, 0.26)), BM(0xffc070), lamps, false);
    inst(G('viBarrel', () => new THREE.CylinderGeometry(1, 0.9, 2, 12)), std(0x6a4426, { roughness: 0.85 }), barrels);
    inst(G('viCrate', () => new THREE.BoxGeometry(1, 1, 1)), std(0x7a5a34, { roughness: 0.9 }), crates);
    inst(G('viHay', () => new THREE.CylinderGeometry(0.55, 0.55, 1, 12)), new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#c8a458'; g.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { g.fillStyle = `hsl(${rand(38, 50)},${rand(45, 65)}%,${rand(35, 62)}%)`; g.fillRect(rand(0, w), rand(0, h), rand(1, 2), rand(5, 12)); } g.fillStyle = '#5a3a1e'; g.fillRect(0, 18, w, 3); g.fillRect(0, 44, w, 3); }), roughness: 1 }), hay);
    inst(G('viStack', () => new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2)), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#b89448'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.strokeStyle = `hsl(${rand(38, 50)},${rand(45, 65)}%,${rand(35, 62)}%)`; g.lineWidth = rand(1, 2.5); const x = rand(0, w), y = rand(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand(-4, 4), y + rand(8, 20)); g.stroke(); } }, 3, 2), roughness: 1 }), stacks.filter(s => s[4] > 1));
    inst(G('viPumpK', () => { const sph = () => new THREE.SphereGeometry(0.3, 10, 8); return viKit([[sph(), 0xd8641a, 0, 0.3, 0, 0, 0, 0, 1.6, 1.1, 1.5], [sph(), 0xc85a16, 0.14, 0.3, 0, 0, 0, 0, 1.0, 1.1, 1.45], [sph(), 0xc85a16, -0.14, 0.3, 0, 0, 0, 0, 1.0, 1.1, 1.45], [new THREE.CylinderGeometry(0.04, 0.06, 0.2, 5), 0x3a5a22, 0, 0.66, 0, 0.2, 0, 0.3]]); }), VC({ roughness: 0.7, emissive: 0x2a0800, emissiveIntensity: 0.6 }), pump);
    inst(G('viPumpG', () => new THREE.BoxGeometry(0.26, 0.09, 0.05)), BM(0xffc040), pumpG, false);
    inst(G('viFPost', () => new THREE.BoxGeometry(0.13, 1.1, 0.13)), wood, fposts);
    inst(G('viFRail', () => new THREE.BoxGeometry(0.07, 0.08, 1)), wood, frails, false);
    inst(G('viTombK', () => viKit([[new THREE.BoxGeometry(0.75, 1.0, 0.2), 0x6a6878, 0, 0.5, 0], [new THREE.CylinderGeometry(0.375, 0.375, 0.2, 12, 1, false, Math.PI / 2, Math.PI), 0x6a6878, 0, 1.0, 0, Math.PI / 2], [new THREE.BoxGeometry(0.5, 0.06, 0.03), 0x3a3844, 0, 0.75, 0.11], [new THREE.BoxGeometry(0.55, 0.12, 0.9), 0x2a2018, 0, 0.04, 0.6]])), VC({ roughness: 0.95 }), tombs);
    inst(G('viCrossK', () => viKit([[new THREE.BoxGeometry(0.16, 1.4, 0.16), 0x4a4652, 0, 0.7, 0], [new THREE.BoxGeometry(0.7, 0.14, 0.14), 0x4a4652, 0, 1.0, 0], [new THREE.BoxGeometry(0.55, 0.12, 0.9), 0x2a2018, 0, 0.04, 0.6]])), VC({ roughness: 0.95 }), crossV);
    inst(G('viTreeK', () => { const br = []; for (const [a, h, l, t] of [[0, 2.4, 1.7, 0.9], [2.1, 2.9, 1.5, 0.8], [3.9, 2.0, 1.3, 1.0], [5.0, 3.2, 1.1, 0.6]]) { const ge = new THREE.ConeGeometry(0.13, l, 5); ge.translate(0, l / 2, 0); br.push([ge, 0x2a2220, Math.sin(a) * 0.25, h, Math.cos(a) * 0.25, Math.cos(a) * t, 0, -Math.sin(a) * t]); } return viKit([[new THREE.CylinderGeometry(0.16, 0.45, 3.4, 7), 0x2a2220, 0, 1.7, 0], ...br]); }), VC({ flatShading: true, roughness: 0.95 }), trunks);
    inst(G('viIronK', () => { const ps = []; for (let i = 0; i < 5; i++) { const x = -0.8 + i * 0.4; ps.push([new THREE.CylinderGeometry(0.03, 0.03, 1.25, 5), 0x24222a, 0, 0.62, x], [new THREE.ConeGeometry(0.06, 0.18, 5), 0x24222a, 0, 1.3, x]); } ps.push([new THREE.BoxGeometry(0.04, 0.05, 2.0), 0x24222a, 0, 1.0, 0], [new THREE.BoxGeometry(0.04, 0.05, 2.0), 0x24222a, 0, 0.3, 0]); return viKit(ps); }), VC({ metalness: 0.6, roughness: 0.45 }), ironP, false);
    inst(G('viScareK', () => viKit([[new THREE.CylinderGeometry(0.06, 0.08, 2.4, 6), 0x5a3e24, 0, 1.2, 0], [new THREE.CylinderGeometry(0.05, 0.05, 1.9, 6), 0x5a3e24, 0, 1.9, 0, 0, 0, Math.PI / 2], [new THREE.BoxGeometry(0.62, 0.8, 0.36), 0x7a2a3a, 0, 1.62, 0], [new THREE.CylinderGeometry(0.13, 0.17, 1.2, 8), 0x7a2a3a, 0, 1.9, 0, 0, 0, Math.PI / 2], [new THREE.BoxGeometry(0.5, 0.36, 0.32), 0x2a3a5a, 0, 1.08, 0], [new THREE.ConeGeometry(0.11, 0.3, 6), 0xd8b860, 0.72, 1.9, 0, 0, 0, -Math.PI / 2], [new THREE.ConeGeometry(0.11, 0.3, 6), 0xd8b860, -0.72, 1.9, 0, 0, 0, Math.PI / 2], [new THREE.SphereGeometry(0.31, 12, 10), 0xb09068, 0, 2.38, 0], [new THREE.CylinderGeometry(0.52, 0.52, 0.04, 16), 0x2a2232, 0, 2.6, 0, 0, 0, 0.1], [new THREE.ConeGeometry(0.28, 0.7, 10), 0x2a2232, 0.04, 2.95, -0.04, -0.25, 0, -0.2], [new THREE.ConeGeometry(0.2, 0.25, 8), 0xd8b860, 0, 2.08, 0, Math.PI]])), VC(), scares);
    inst(G('viBellFr', () => viKit([[new THREE.BoxGeometry(0.16, 3.2, 0.16), 0x5a3c24, -0.9, 1.6, 0], [new THREE.BoxGeometry(0.16, 3.2, 0.16), 0x5a3c24, 0.9, 1.6, 0], [new THREE.BoxGeometry(2.2, 0.16, 0.16), 0x3a2618, 0, 3.1, 0], [new THREE.BoxGeometry(0.5, 0.5, 0.5), 0x5a5866, -0.9, 0.25, 0], [new THREE.BoxGeometry(0.5, 0.5, 0.5), 0x5a5866, 0.9, 0.25, 0], [new THREE.ConeGeometry(1.6, 0.9, 4), 0x3a2a2a, 0, 3.6, 0, 0, Math.PI / 4, 0, 1, 1, 0.6]])), VC({ flatShading: true }), bellFr);
    inst(G('viScGl', () => new THREE.BoxGeometry(0.3, 0.07, 0.04)), BM(0xffa040), scGlow, false);
    inst(G('viCartK', () => { const k = [[new THREE.BoxGeometry(1.7, 0.12, 2.7), 0x6a4a2a, 0, 0.62, 0]]; for (const s of [-1, 1]) k.push([new THREE.BoxGeometry(0.08, 0.45, 2.7), 0x5a3c22, s * 0.82, 0.9, 0], [new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), 0x5a3c22, s * 0.4, 0.42, 2.2, 1.35]); k.push([new THREE.BoxGeometry(1.7, 0.45, 0.08), 0x5a3c22, 0, 0.9, -1.32], [new THREE.CylinderGeometry(0.6, 0.6, 0.12, 14), 0x3a2618, -0.95, 0.6, 0.4, 0, 0, Math.PI / 2], [new THREE.CylinderGeometry(0.1, 0.1, 0.16, 8), 0x24222a, -1.0, 0.6, 0.4, 0, 0, Math.PI / 2], [new THREE.CylinderGeometry(0.06, 0.06, 1.7, 6), 0x3a2618, 0, 0.5, 0.4, 0, 0, Math.PI / 2]); return viKit(k); }), VC({ roughness: 0.9 }), cartB);
    inst(G('viCartW', () => new THREE.CylinderGeometry(0.6, 0.6, 0.12, 14)), woodD, cartW);
    inst(G('viPerch', () => new THREE.SphereGeometry(0.18, 8, 6)), std(0x121018, { roughness: 0.5 }), perched.map(p => [p[0], p[1], p[2], p[3], 0.9, 0.85, 1.4]), false);
    inst(G('viCandle', () => new THREE.CylinderGeometry(0.06, 0.06, 1, 6)), std(0xefe4cc), candles, false);
    inst(G('viCFlame', () => new THREE.SphereGeometry(0.07, 6, 5)), BM(0xd890ff), cflames, false);
    inst(G('viBench', () => new THREE.BoxGeometry(2.0, 0.14, 0.55)), wood, benches);
    for (const b of benches) addObs(b[0], b[2], 0.7);

    // estrelas e lua no vazio em volta da vila
    const [bx0, bz0, bx1, bz1] = M.bounds, stars = [];
    for (let i = 0; i < 260; i++) { const x = sr(bx0 - 40, bx1 + 40), z = sr(bz0 - 40, bz1 + 40); stars.push(x, -14, z); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(stars, 3));
    const st = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xc8d0ff, size: 0.35, fog: false, transparent: true, opacity: 0.8 })); roomGroup.add(st);
    const moon = new THREE.Mesh(G('viMoon', () => new THREE.CircleGeometry(1.9, 40)), new THREE.MeshBasicMaterial({ color: 0xe8ecff, fog: false, toneMapped: false })); moon.position.set(67, -6, 108); moon.lookAt(67, 26, 133); roomGroup.add(moon);
    const halo = new THREE.Mesh(G('viMoonH', () => new THREE.CircleGeometry(4.2, 40)), new THREE.MeshBasicMaterial({ color: 0x8090ff, fog: false, transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false })); halo.position.set(67.05, -6.05, 107.95); halo.quaternion.copy(moon.quaternion); roomGroup.add(halo);

    /* ---------- tick ---------- */
    return dt => {
      const r = S.cur, fight = r && S.state === 'fight' && S.mode === 'play';
      // chamas roxas nas casas que queimam
      for (const f of viFires) if (Math.abs(f.x - camTarget.x) < 30 && Math.abs(f.z - camTarget.z) < 22 && Math.random() < dt * 16) {
        const o = rand(-f.len / 2.4, f.len / 2.4);
        emit(f.top[0] + f.tx * o, f.top[1] + rand(-0.4, 0.8), f.top[2] + f.tz * o, Math.random() < 0.7 ? 0xb050ff : 0xff70e0, 1, { speed: 0.4, up: 3.2, life: 0.9, size: 1.1, grav: 1.2 });
        if (Math.random() < 0.3) emit(f.x + f.tx * o + f.nx * 0.2, 2.4, f.z + f.tz * o + f.nz * 0.2, 0xd070ff, 1, { speed: 0.3, up: 1.6, life: 0.5, size: 0.6, grav: 1 });
      }
      // brasas caem das casas e viram fogo
      if (fight && r.t === 'combat') {
        viState.fireT -= dt;
        if (viState.fireT <= 0) {
          const src = viFires.filter(f => f.room === r);
          if (src.length) { viEmber(src[Math.floor(Math.random() * src.length)], r); if (r.id === 'v3' && Math.random() < 0.5) viEmber(src[Math.floor(Math.random() * src.length)], r); }
          viState.fireT = (r.id === 'v3' ? 3.4 : 4.6) * rand(0.8, 1.2);
          hint('vi_fogo', 'Dica: as casas em chamas soltam brasas. O círculo roxo vira fogo e o fogo se espalha.');
        }
        viState.bellT -= dt * (r.id === 'v4' ? 1.3 : 1);
        if (viState.bellT < 1.8 && !viState.warn) { viState.warn = true; floatText(camTarget.x, 3.5, camTarget.z - 4, 'O sino vai tocar...', '#c8a0ff'); for (const b of viBells) if (b.piv) b.swing = 1.8; }
        if (viState.bellT <= 0) { viRing(null); viState.bellT = rand(14, 18); viState.warn = false; }
      } else if (!fight) { viState.fireT = 2.5; viState.bellT = 11; viState.warn = false; }
      // espalhamento do fogo
      const nFire = hazards.filter(h => h.kind === 'vi_chama').length;
      for (let i = viFlames.length - 1; i >= 0; i--) {
        const f = viFlames[i]; f.t += dt;
        if (!f.spread && f.t > 2.4) {
          f.spread = true;
          if (nFire < 9 && f.room && S.cur === f.room) {
            const a = rand(0, TAU), nx = f.x + Math.sin(a) * 2.9, nz = f.z + Math.cos(a) * 2.9;
            if (roomAt(nx, nz, 1.2) === f.room && !blocked(nx, nz, 0.3)) telegraph(nx, nz, 1.5, 1.2, 0xd070ff, t => { viFlame(t.x, t.z, 1.5, 5, 1, f.room); emit(t.x, 0.4, t.z, PURPLE, 12, { speed: 2, up: 3, life: 0.5, size: 0.7 }); });
          }
        }
        if (f.t > 9) viFlames.splice(i, 1);
      }
      for (const h of hazards) if (h.kind === 'vi_chama' && Math.abs(h.x - camTarget.x) < 26 && Math.random() < dt * 9)
        emit(h.x + rand(-h.r, h.r) * 0.6, 0.2, h.z + rand(-h.r, h.r) * 0.6, Math.random() < 0.6 ? 0xb050ff : 0xff80e0, 1, { speed: 0.3, up: 2.6, life: 0.7, size: 0.8, grav: 1 });
      // incendiários deixam fogo ao explodir
      for (const e of enemies) {
        if (e.type === 'vi_incendiario' && e.exploded && !e.viBurn) { e.viBurn = true; viFlame(e.pos.x, e.pos.z, 2.0, 4.5, 1, S.cur); }
        if (e.viT0) {
          e.viHaste -= dt;
          if (!e.dead && Math.random() < dt * 8) emit(e.pos.x, rand(0.4, e.T.h), e.pos.z, PURPLE, 1, { speed: 0.6, up: 1, life: 0.4, size: 0.5, grav: 0 });
          if (e.viHaste <= 0 || e.dead) { e.T = e.viT0; e.viT0 = null; }
        }
      }
      // sinos balançam
      for (const b of viBells) {
        if (b.piv) { if (b.swing > 0) b.swing -= dt; b.piv.rotation.z = Math.sin(S.clock * 7) * 0.45 * Math.max(0, Math.min(1, b.swing)); }
        if (b.frag) { b.frag.rotation.y += dt * 0.8; b.frag.position.y = 2.1 + Math.sin(S.clock * 1.6) * 0.15; }
        if (b.ring) { b.ring[0].rotation.y += dt * 0.2; b.ring[1].rotation.y -= dt * 0.3; }
      }
      // revoadas
      for (let i = viSweeps.length - 1; i >= 0; i--) {
        const w = viSweeps[i]; w.t += dt; const k = w.t / w.dur, head = k * w.len;
        for (let j = 0; j < w.n; j++) {
          const o = w.off[j], d = clamp(head + o[2], 0, w.len);
          dummy.position.set(w.x + w.dx * d - w.dz * o[0], o[1] + Math.sin(S.clock * 14 + o[3]) * 0.2, w.z + w.dz * d + w.dx * o[0]);
          dummy.rotation.set(0, Math.atan2(w.dx, w.dz), Math.sin(S.clock * 30 + o[3]) * 0.5); dummy.scale.setScalar(1); dummy.updateMatrix(); w.m.setMatrixAt(j, dummy.matrix);
        }
        w.m.instanceMatrix.needsUpdate = true;
        if (Math.random() < 0.8) emit(w.x + w.dx * head, 1.2, w.z + w.dz * head, Math.random() < 0.5 ? 0x2a2038 : PURPLE, 2, { speed: 1.5, up: 1.5, life: 0.5, size: 0.7, grav: 0 });
        eachPlayer(pl => { if (w.hit.has(pl)) return; if (distToSeg(pl.pos.x, pl.pos.z, w.x + w.dx * Math.max(0, head - 2.5), w.z + w.dz * Math.max(0, head - 2.5), w.dx, w.dz, 2.5) < w.w / 2 + pl.r) { w.hit.add(pl); if (hurtPlayer(16, { x: pl.pos.x - w.dx, z: pl.pos.z - w.dz }) === true) { pl.kb.x += w.dx * 9; pl.kb.z += w.dz * 9; } } });
        if (k >= 1.15) { scene.remove(w.m); w.m.material.dispose(); w.m.dispose(); viSweeps.splice(i, 1); }
      }
      // névoa baixa e cinzas no ar
      if (Math.random() < dt * 5) emit(camTarget.x + rand(-18, 18), rand(0.5, 3.5), camTarget.z + rand(-12, 12), Math.random() < 0.5 ? 0x9a8ab0 : 0xd070ff, 1, { speed: 0.2, up: 0.4, life: 2.6, size: 0.2, grav: -0.05 });
      const cr = roomAt(camTarget.x, camTarget.z);
      if (cr && cr.id === 'v4' && Math.random() < dt * 8) emit(camTarget.x + rand(-14, 14), 0.25, camTarget.z + rand(-10, 10), 0x8a9ab8, 1, { speed: 0.3, up: 0.1, life: 3, size: 2.2, grav: 0 });
    };
  }

  /* ---------- registro ---------- */
  registerBiome({
    key: 'village', name: 'Vila Amaldiçoada', sub: 'Os sinos tocam para ninguém',
    light: VILLAGE_L.night, spawnC: 0xb050ff, gateC: 0xc080ff, boss: 'abadecorvo', bossReward: 'reliquia',
    heroLines: {
      kael: 'Fogo roxo não queima madeira assim. Isso é magia da Ordem.',
      nyra: 'Sensores captando um sino. Ele toca e os batimentos deles disparam.',
      lira: 'Corvos em todos os telhados. Estão vigiando cada passo nosso.',
      toran: 'Gente simples, possuída. Bato com cuidado, mas bato.'
    },
    story: {
      intro: [['Narrador', 'Ao pé da montanha, uma vila arde em chamas roxas. Os sinos da abadia tocam sozinhos.'], ['Aldeã', 'Fujam! O Abade entregou a vila à Ordem. Quem ouve o sino perde a alma!']],
      boss: [['Abade Corvo', 'Meus sinos chamaram vocês até aqui. Que bom. Mais almas para o Sol Negro.'], ['Abade Corvo', 'Quando o último sino tocar, o dia não volta mais.']],
      outro: 'Os sinos se calam e o fogo roxo apaga. No mapa do Abade, uma trilha cruza o deserto até um templo do sol.'
    },
    rooms: [
      { id: 'v0', n: 'Estrada da Vila', t: 'start', x: 40, z: 110, w: 20, h: 12, light: VILLAGE_L.road, lore: 'A estrada entra na vila. Abóboras queimam nas cercas e ninguém responde.' },
      { id: 'v1', n: 'Rua dos Lampiões', t: 'combat', x: 28, z: 72, w: 44, h: 26, reward: 'runa', light: VILLAGE_L.night, waves: [{ vi_aldeao: 5, vi_corvo: 3 }, { vi_aldeao: 3, vi_espantalho: 2, vi_corvo: 3 }], lore: 'A rua principal. Os moradores andam em fila, com os olhos acesos de roxo.' },
      { id: 'v2', n: 'Praça do Poço', t: 'calm', x: 36, z: 42, w: 28, h: 20, light: VILLAGE_L.square, lore: 'A praça do poço. A água ainda é limpa. Dois caminhos levam à abadia: o celeiro e o cemitério.' },
      { id: 'v3', n: 'Celeiro em Chamas', t: 'combat', x: -6, z: 36, w: 26, h: 28, reward: 'vida', light: VILLAGE_L.barn, waves: [{ vi_incendiario: 3, vi_aldeao: 4 }, { vi_espantalho: 2, vi_incendiario: 3, vi_aldeao: 3 }, { br: 1, vi_aldeao: 3, vi_corvo: 4 }], lore: 'O celeiro arde em chamas roxas. Brasas caem do telhado o tempo todo.' },
      { id: 'v4', n: 'Cemitério da Abadia', t: 'combat', x: 80, z: 36, w: 26, h: 28, reward: 'arma', light: VILLAGE_L.grave, waves: [{ vi_corvo: 6, cu: 2 }, { sk: 4, vi_espantalho: 2, vi_corvo: 3 }, { vi_aldeao: 4, vi_incendiario: 2, vi_espantalho: 2 }], lore: 'O cemitério da abadia. Os túmulos estão abertos e o sino daqui toca mais vezes.' },
      { id: 'v5', n: 'Adro da Abadia', t: 'boss', x: 28, z: -6, w: 44, h: 28, light: VILLAGE_L.boss, lore: 'Vitrais roxos brilham na fachada da abadia. Lá dentro, alguém reza para o Sol Negro.' }
    ],
    cors: [[48, 98, 4, 12], [48, 62, 4, 10], [20, 50, 16, 4], [64, 50, 16, 4], [6, 14, 4, 22], [10, 14, 18, 4], [90, 14, 4, 22], [72, 14, 18, 4]],
    theme: themeVillage,
    enemies: {
      vi_aldeao: { name: 'Aldeão Possuído', ai: 'melee', hp: 52, speed: 3.6, r: 0.55, h: 2.2, dmg: 11, atkCd: 1.1, wind: 0.45, build: viVillager, color: 0xc8a060 },
      vi_corvo: { name: 'Corvo da Ordem', ai: 'vi_bando', hp: 20, speed: 6.2, r: 0.45, h: 1.6, dmg: 8, fly: true, build: () => viCrow(1.05), color: 0x9a6aff },
      vi_espantalho: { name: 'Espantalho Vivo', ai: 'vi_palha', hp: 64, speed: 2.6, r: 0.6, h: 3.0, dmg: 12, shot: { color: 0xffa040, speed: 9.5, size: 0.38 }, build: viScarecrow, color: 0xd8b860 },
      vi_incendiario: { name: 'Cultista Incendiário', ai: 'bomber', hp: 24, speed: 5.4, r: 0.48, h: 1.8, dmg: 16, build: viArsonist, color: 0xc060ff, fire: true }
    },
    bosses: {
      abadecorvo: {
        type: { name: 'O Abade Corvo', hp: 2300, speed: 2.0, r: 1.7, h: 5.6, build: viAbbot, color: 0xa050ff },
        def: {
          pools: [['vi_revoada', 'volley', 'vi_cruz'], ['vi_revoada', 'vi_cruz', 'summon', 'ring', 'vi_sino'], ['vi_revoada', 'vi_cruz', 'summon', 'spiral', 'vi_sino', 'slam']],
          summon: ['vi_corvo', 'vi_corvo', 'vi_aldeao'], c1: 0xb070ff, c2: 0xff70d0, c3: 0x8a2aff, keep: 5,
          intro: 'Abade Corvo: Ajoelhem-se. A missa do Sol Negro vai começar.',
          p2: 'Abade Corvo: Meus corvos! Bicam até os ossos!',
          p3: 'Abade Corvo: TOQUEM TODOS OS SINOS! QUE A NOITE NÃO ACABE!',
          death: 'Abade Corvo: Os sinos... se calam...',
          tip: 'Dica: faixas roxas viram revoadas de corvos. Círculos em cruz viram pilares de fogo.'
        }
      }
    },
    bossPatterns: {
      vi_revoada(e, ph, c, B) {
        const r = S.cur || roomAt(e.pos.x, e.pos.z); if (!r) return BOSS.volley(e, ph, c, B);
        const n = ph === 1 ? 3 : ph === 2 ? 4 : 5, horiz = Math.random() < 0.5, gap = ph === 3 ? 3.6 : 4.4;
        const base = horiz ? P.pos.z : P.pos.x, off = rand(-1.2, 1.2);
        for (let i = 0; i < n; i++) {
          const v = base + off + (i - (n - 1) / 2) * gap;
          if (horiz) { if (v < r.z + 1 || v > r.z + r.h - 1) continue; const fromW = (i % 2 === 0) === (Math.random() < 0.5); const x0 = fromW ? r.x + 0.3 : r.x + r.w - 0.3, dx = fromW ? 1 : -1;
            teleLine(x0, v, dx, 0, r.w - 0.6, 2.2, 1.15 + i * 0.12, 0xb050ff, () => viSweep(x0, v, dx, 0, r.w - 0.6, 2.2, B)); }
          else { if (v < r.x + 1 || v > r.x + r.w - 1) continue; const z0 = r.z + 0.3;
            teleLine(v, z0, 0, 1, r.h - 0.6, 2.2, 1.15 + i * 0.12, 0xb050ff, () => viSweep(v, z0, 0, 1, r.h - 0.6, 2.2, B)); }
        }
        e.slamT = 1; emit(e.pos.x, 4, e.pos.z, 0x2a2038, 20, { speed: 4, up: 3, life: 0.7, size: 0.9 });
      },
      vi_cruz(e, ph, c, B) {
        const targets = [[P.pos.x, P.pos.z, 0]];
        if (ph === 3) { const o = players.find(p => !p.dead && p !== P); targets.push(o ? [o.pos.x, o.pos.z, 1] : [P.pos.x + rand(-5, 5), P.pos.z + rand(-5, 5), 1]); }
        else if (ph === 2) targets[0][2] = Math.random() < 0.5 ? 1 : 0;
        const arm = ph === 1 ? 3 : 4, step = 2.3;
        for (const [cx, cz, diag] of targets) {
          const dirs = diag ? [[0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
          const pts = [[cx, cz, 0]];
          for (const [dx, dz] of dirs) for (let k = 1; k <= arm; k++) pts.push([cx + dx * k * step, cz + dz * k * step, k]);
          for (const [x, z, k] of pts) {
            if (blocked(x, z, 0.2)) continue;
            telegraph(x, z, 1.25, 0.95 + k * 0.2, 0xd070ff, t => {
              emit(t.x, 0.3, t.z, PURPLE, 14, { speed: 0.6, up: 9, life: 0.7, size: 1.1, grav: 2, spread: 0.8 });
              emit(t.x, 0.3, t.z, 0xff90e0, 6, { speed: 2, up: 4, life: 0.4, size: 0.8 });
              flashAt(t.x, t.z, PURPLE, 30);
              eachPlayer(pl => { if (Math.hypot(pl.pos.x - t.x, pl.pos.z - t.z) < 1.25 + pl.r * 0.5) hurtPlayer(20, { x: t.x, z: t.z }); });
              if (ph > 1 && Math.random() < 0.35) addHazard(t.x, t.z, 1.1, 'vi_chama', 2.5);
            });
          }
        }
        e.slamT = 1; shake(0.15);
      },
      vi_sino(e, ph, c, B) {
        viRing(e);
        const n = ph === 3 ? 4 : 3;
        for (let i = 0; i < n; i++) { const a = i / n * TAU + rand(0, 1), p = { x: e.pos.x + Math.sin(a) * 3.5, z: e.pos.z + Math.cos(a) * 3.5 }; collide(p, 0.5); if (enemies.filter(o => !o.dead).length < 12) spawnEnemy('vi_corvo', p.x, p.z); }
        e.slamT = 1;
      }
    },
    ai: {
      vi_bando(e, dt, c) {
        if (!e.vs) { e.vs = 'orb'; e.t = rand(1.0, 2.2); e.oa = Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z); e.od = Math.random() < 0.5 ? 1 : -1; }
        if (e.vs === 'orb') {
          e.oa += dt * 1.7 * e.od * c.slow;
          const tx = P.pos.x + Math.sin(e.oa) * 4.3, tz = P.pos.z + Math.cos(e.oa) * 4.3, dx = tx - e.pos.x, dz = tz - e.pos.z, l = Math.hypot(dx, dz) || 1;
          moveE(e, dx / l, dz / l, Math.min(e.T.speed, l * 4) * c.slow, dt); e.face = Math.atan2(dx, dz);
          e.t -= dt; if (e.t <= 0) { e.vs = 'aim'; e.wind = 0.4; }
        } else if (e.vs === 'aim') {
          e.face = Math.atan2(c.ux, c.uz); e.dx = c.ux; e.dz = c.uz; e.wind -= dt * c.slow;
          if (e.wind <= 0) { e.vs = 'dive'; e.t = 0.55; e.hit = false; }
        } else {
          moveE(e, e.dx, e.dz, e.T.speed * 2.1 * c.slow, dt); e.face = Math.atan2(e.dx, e.dz); e.t -= dt;
          if (!e.hit && c.dist < e.r + P.r + 0.5) { e.hit = true; hurtPlayer(e.T.dmg, e); }
          if (e.t <= 0) { e.vs = 'orb'; e.t = rand(1.4, 2.6); e.oa = Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z); }
        }
      },
      vi_palha(e, dt, c) {
        const sh = e.T.shot;
        e.face = Math.atan2(c.ux, c.uz); e.atk -= dt * c.slow; e.t += dt;
        if (e.t > 2.4) { e.t = 0; e.strafe = -(e.strafe || 1); }
        if (e.wind > 0) {
          e.wind -= dt * c.slow; emit(e.pos.x + c.ux * 0.8, 1.3, e.pos.z + c.uz * 0.8, sh.color, 1, { speed: 0.5, up: 1, life: 0.3, size: 0.6, grav: 0 });
          if (e.wind <= 0) {
            const life = clamp(c.dist / sh.speed + 0.1, 0.4, 2.2);
            enemyShot(e, c.ux, c.uz, sh.speed, e.T.dmg, sh.color, sh.size, { life, onEnd: p => { if (p.owner === 'e') { addHazard(p.x, p.z, 1.3, 'vi_chama', 3.2); emit(p.x, 0.5, p.z, 0xffa040, 10, { speed: 2, up: 3, life: 0.5, size: 0.6 }); } } });
            e.atk = rand(2.3, 3.1);
          }
          return;
        }
        let mx = 0, mz = 0; const s = e.strafe || 1;
        if (c.dist > 11) { mx = c.ux; mz = c.uz; } else if (c.dist < 6) { mx = -c.ux; mz = -c.uz; } else { mx = -c.uz * s * 0.6; mz = c.ux * s * 0.6; }
        moveE(e, mx, mz, e.T.speed * c.slow, dt);
        if (e.atk <= 0 && c.dist < 14) e.wind = 0.6;
      }
    },
    hazards: {
      vi_chama: { color: 0xb050ff, opacity: 0.42, dmg: 6, pl(pl) { if (pl.hzT > 0) return; pl.hzT = 0.5; hazardHurt(this.dmg); hint('vi_chama', 'Dica: o fogo roxo queima vocês e também os inimigos. Atraiam eles para as chamas.'); },
        en(e, h, dt) { if (e.T.fire) return; e.viFT = (e.viFT || 0) - dt; if (e.viFT <= 0) { e.viFT = 0.5; dealDamage(e, 4, '#d8a0ff', 's'); } } }
    }
  });
})();

