/* ---------- mundo: mapa fixo em grade, explorado livremente ---------- */
const roomGroup = new THREE.Group(); scene.add(roomGroup);
let obstacles = [];
const hazards = [];
let MAP = null;
let ticks = [];
const gateAnims = [];
const dummy = new THREE.Object3D();
const keepMats = new Set();
function isFloor(i, j) {
  const g = MAP.g, a = i - g.x0, b = j - g.z0;
  if (a < 0 || b < 0 || a >= g.w || b >= g.h) return false;
  return g.c[b * g.w + a] === 1;
}
function setCell(i, j, v) { const g = MAP.g, a = i - g.x0, b = j - g.z0; if (a >= 0 && b >= 0 && a < g.w && b < g.h) g.c[b * g.w + a] = v; }
function collide(p, r) {
  if (!MAP) return;
  const ci = Math.floor(p.x), cj = Math.floor(p.z);
  if (!isFloor(ci, cj)) {
    let best = null, bd = 1e9;
    for (let rr = 1; rr <= 4 && !best; rr++) for (let j = cj - rr; j <= cj + rr; j++) for (let i = ci - rr; i <= ci + rr; i++) {
      if (!isFloor(i, j)) continue;
      const qx = clamp(p.x, i + 0.02, i + 0.98), qz = clamp(p.z, j + 0.02, j + 0.98), d = (qx - p.x) ** 2 + (qz - p.z) ** 2;
      if (d < bd) { bd = d; best = [qx, qz]; }
    }
    if (best) { p.x = best[0]; p.z = best[1]; }
  }
  for (let it = 0; it < 2; it++) {
    const x0 = Math.floor(p.x - r), x1 = Math.floor(p.x + r), z0 = Math.floor(p.z - r), z1 = Math.floor(p.z + r);
    for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) {
      if (isFloor(i, j)) continue;
      const cx = clamp(p.x, i, i + 1), cz = clamp(p.z, j, j + 1), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d < r && d > 1e-6) { p.x = cx + dx / d * r; p.z = cz + dz / d * r; }
    }
  }
  for (const o of obstacles) { const dx = p.x - o.x, dz = p.z - o.z; if (Math.abs(dx) > o.r + r || Math.abs(dz) > o.r + r) continue; const d = Math.hypot(dx, dz), m = o.r + r; if (d < m && d > 1e-4) { p.x = o.x + dx / d * m; p.z = o.z + dz / d * m; } }
}
function blocked(x, z, r) {
  if (!MAP) return false;
  if (r <= 0) { if (!isFloor(Math.floor(x), Math.floor(z))) return true; }
  else {
    const x0 = Math.floor(x - r), x1 = Math.floor(x + r), z0 = Math.floor(z - r), z1 = Math.floor(z + r);
    for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) {
      if (isFloor(i, j)) continue;
      if (Math.hypot(x - clamp(x, i, i + 1), z - clamp(z, j, j + 1)) < r) return true;
    }
  }
  for (const o of obstacles) if (Math.abs(x - o.x) < o.r + r && Math.abs(z - o.z) < o.r + r && Math.hypot(x - o.x, z - o.z) < o.r + r) return true;
  return false;
}
function roomAt(x, z, s = 0) { if (!MAP) return null; for (const r of MAP.rooms) if (x > r.x + s && x < r.x + r.w - s && z > r.z + s && z < r.z + r.h - s && moduleFloor(r,x,z)) return r; return null; }
const rAdd = (m, shadow = true) => { if (shadow) { m.castShadow = true; m.receiveShadow = true; } roomGroup.add(m); return m; };
function inst(geo, mat, list, cast = true) {
  if (!list.length) return null;
  const m = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((t, i) => { dummy.position.set(t[0], t[1], t[2]); dummy.rotation.set(t[7] || 0, t[3] || 0, t[8] || 0); const s = t[4] ?? 1; dummy.scale.set(s, t[5] ?? s, t[6] ?? s); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); });
  m.castShadow = cast; m.receiveShadow = true; roomGroup.add(m); return m;
}
const addObs = (x, z, r) => obstacles.push({ x, z, r });
function nearDoor(r, x, z, d = 3) { for (const [i, j] of r.doorCells) if (Math.hypot(i + 0.5 - x, j + 0.5 - z) < d) return true; return false; }
function wallScatter(r, n, fn, inset = 1.1) {
  let made = 0;
  for (let k = 0; k < n * 6 && made < n; k++) {
    const side = Math.floor(sr(0, 4)); let x, z;
    if (side === 0) { x = sr(r.x + 1, r.x + r.w - 1); z = r.z + sr(0.5, inset + 0.5); }
    else if (side === 1) { x = sr(r.x + 1, r.x + r.w - 1); z = r.z + r.h - sr(0.5, inset + 0.5); }
    else if (side === 2) { x = r.x + sr(0.5, inset + 0.5); z = sr(r.z + 1, r.z + r.h - 1); }
    else { x = r.x + r.w - sr(0.5, inset + 0.5); z = sr(r.z + 1, r.z + r.h - 1); }
    if (nearDoor(r, x, z, 3.2) || blocked(x, z, 0.6)) continue;
    fn(x, z, side); made++;
  }
}
function clearRoom() {
  for (let i = hazards.length - 1; i >= 0; i--) if (hazards[i].static) hazards.splice(i, 1);
  const keepG = new Set(Object.values(geoCache)), keepM = new Set([...Object.values(bMats), ...keepMats]);
  const disp = m => { if (keepM.has(m)) return; if (m.map && !m.map.userData.keep) m.map.dispose(); if (m.emissiveMap) m.emissiveMap.dispose(); m.dispose(); };
  roomGroup.traverse(o => {
    if (!o.isMesh) return;
    if (!keepG.has(o.geometry)) o.geometry.dispose();
    if (Array.isArray(o.material)) o.material.forEach(disp); else disp(o.material);
  });
  roomGroup.clear(); obstacles = []; ticks = []; gateAnims.length = 0;
}

/* placas de recompensa sobre as portas */
const signCache = {};
function signTex(kind) {
  if (signCache[kind]) return signCache[kind];
  const R = kind === 'boss' ? { label: 'CHEFÃO', icon: 'skull', css: '#ff7070' } : REWARDS[kind];
  const c = document.createElement('canvas'); c.width = 256; c.height = 300; const g = c.getContext('2d');
  const draw = img => {
    g.clearRect(0, 0, 256, 300);
    g.fillStyle = 'rgba(14,8,18,.9)'; g.beginPath(); g.arc(128, 112, 100, 0, TAU); g.fill();
    g.lineWidth = 10; g.strokeStyle = R.css; g.stroke();
    if (img) g.drawImage(img, 58, 42, 140, 140);
    g.font = '800 44px Nunito, sans-serif'; g.textAlign = 'center'; g.lineWidth = 9; g.strokeStyle = 'rgba(0,0,0,.9)'; g.strokeText(R.label, 128, 284); g.fillStyle = R.css; g.fillText(R.label, 128, 284);
  };
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.keep = true;
  draw(null);
  const img = new Image(); img.onload = () => { draw(img); t.needsUpdate = true; };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="140" height="140">${ICONS[R.icon]}</svg>`);
  return signCache[kind] = { t, m: new THREE.SpriteMaterial({ map: t, depthWrite: false, toneMapped: false }) };
}
function makeSign(kind, x, y, z, s = 1.9) { const sp = new THREE.Sprite(signTex(kind).m); sp.scale.set(s, s * 300 / 256, 1); sp.position.set(x, y, z); sp.userData.y = y; roomGroup.add(sp); return sp; }

/* chão: uma malha só, UV no espaço do mundo e sombra nos cantos */
function buildFloor(mat, tile, tint = () => [1, 1, 1], omit = null) {
  const g = MAP.g, cells = [];
  for (let b = 0; b < g.h; b++) for (let a = 0; a < g.w; a++) if (g.c[b * g.w + a] === 1 && !(omit && omit(a+g.x0,b+g.z0))) cells.push([a + g.x0, b + g.z0]);
  const n = cells.length, pos = new Float32Array(n * 12), uv = new Float32Array(n * 8), col = new Float32Array(n * 12), idx = new Uint32Array(n * 6);
  const vsh = (x, z) => { const f = (isFloor(x - 1, z - 1) + isFloor(x, z - 1) + isFloor(x - 1, z) + isFloor(x, z)) / 4; return 0.42 + 0.58 * f * f; };
  cells.forEach(([x, z], k) => {
    const cs = [[x, z], [x + 1, z], [x + 1, z + 1], [x, z + 1]];
    cs.forEach(([cx, cz], v) => {
      const o = k * 4 + v; pos[o * 3] = cx; pos[o * 3 + 1] = 0; pos[o * 3 + 2] = cz; uv[o * 2] = cx / tile; uv[o * 2 + 1] = -cz / tile;
      const s = vsh(cx, cz), t = tint(cx, cz); col[o * 3] = s * t[0]; col[o * 3 + 1] = s * t[1]; col[o * 3 + 2] = s * t[2];
    });
    const o = k * 4; idx.set([o, o + 3, o + 1, o + 1, o + 3, o + 2], k * 6);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; roomGroup.add(m); return m;
}
function wallCells() {
  const g = MAP.g, out = [];
  for (let b = 0; b < g.h; b++) for (let a = 0; a < g.w; a++) {
    if (g.c[b * g.w + a] === 1) continue;
    const i = a + g.x0, j = b + g.z0; let near = false;
    for (let dj = -1; dj <= 1 && !near; dj++) for (let di = -1; di <= 1; di++) if ((di || dj) && isFloor(i + di, j + dj)) { near = true; break; }
    if (!near) continue;
    const low = isFloor(i, j - 1) || ((isFloor(i - 1, j - 1) || isFloor(i + 1, j - 1)) && !isFloor(i - 1, j) && !isFloor(i + 1, j) && !isFloor(i, j + 1));
    out.push([i, j, low]);
  }
  return out;
}
function buildWalls(tex, topColor, tallH, lowH, extra = {}, omit = null) {
  const cells = wallCells(), topM = std(topColor, { roughness: 1 });
  for (const [low, h] of [[false, tallH], [true, lowH]]) {
    const list = cells.filter(c => c[2] === low); if (!list.length) continue;
    const t = tex.clone(); t.needsUpdate = true; t.repeat.set(1, h / 1.2);
    const ex = { ...extra }; if (ex.emissiveMap) { ex.emissiveMap = ex.emissiveMap.clone(); ex.emissiveMap.needsUpdate = true; ex.emissiveMap.repeat.copy(t.repeat); }
    const side = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, ...ex });
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, h, 1), [side, side, topM, topM, side, side], list.length);
    list.forEach(([i, j], k) => { dummy.position.set(i + 0.5, h / 2, j + 0.5); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(omit && omit(i,j) ? 0 : 1); dummy.updateMatrix(); m.setMatrixAt(k, dummy.matrix); m.setColorAt(k, tmpC.setScalar(sr(0.8, 1.06))); });
    m.castShadow = true; m.receiveShadow = true; roomGroup.add(m);
  }
  return cells;
}
function brickTex(base, hue, sat, lig, seam) {
  return canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = seam || base; g.fillRect(0, 0, w, h);
    const rows = 4, bh = h / rows, bw = w / 2;
    for (let r = 0; r < rows; r++) for (let i = -1; i < 3; i++) {
      g.fillStyle = `hsl(${rand(...hue)},${rand(...sat)}%,${rand(...lig)}%)`; g.fillRect(i * bw + (r % 2) * bw / 2 + 2, r * bh + 2, bw - 4, bh - 4);
      g.fillStyle = 'rgba(255,230,200,.06)'; g.fillRect(i * bw + (r % 2) * bw / 2 + 2, r * bh + 2, bw - 4, 2);
    }
  });
}
function rockTex(base, l0, l1, hue = [10, 30], sat = [6, 14]) {
  return canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.fillStyle = `hsl(${rand(...hue)},${rand(...sat)}%,${rand(l0, l1)}%)`; const x = rand(0, w), y = rand(0, h), r = rand(6, 20); g.beginPath(); g.moveTo(x + r, y); for (let a = 1; a < 7; a++) g.lineTo(x + Math.cos(a / 7 * TAU) * r * rand(0.6, 1), y + Math.sin(a / 7 * TAU) * r * rand(0.6, 1)); g.fill(); }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${rand(0.05, 0.2)})`; g.fillRect(rand(0, w), rand(0, h), 2, 2); }
  });
}
/* tochas: o mapa tem muitas, mas só as 8 mais próximas da câmera acendem uma luz de verdade */
function autoTorches(o) {
  const add = (x, y, z, lx, lz, rot) => MAP.spots.push({ x, y, z, lx, lz, color: o.color, base: o.base ?? 22, flame: o.flame ?? true, fc: o.fc, rot });
  for (const r of MAP.rooms) {
    for (let x = r.x + 3; x <= r.x + r.w - 3; x += o.step) if (!isFloor(Math.floor(x), r.z - 1) && !isFloor(Math.floor(x) + 1, r.z - 1) && !isFloor(Math.floor(x) - 1, r.z - 1)) add(x, o.y, r.z + 0.28, 0, 0.6, 0);
    if (r.h >= 18) for (const zf of [0.35, 0.7]) {
      const z = r.z + r.h * zf;
      if (!isFloor(r.x - 1, Math.floor(z)) && !isFloor(r.x - 1, Math.floor(z) + 1) && !isFloor(r.x - 1, Math.floor(z) - 1)) add(r.x + 0.28, o.y, z, 0.6, 0, 1);
      if (!isFloor(r.x + r.w, Math.floor(z)) && !isFloor(r.x + r.w, Math.floor(z) + 1) && !isFloor(r.x + r.w, Math.floor(z) - 1)) add(r.x + r.w - 0.28, o.y, z, -0.6, 0, -1);
    }
  }
  for (const c of MAP.cors) {
    if (c.h >= 9 && c.h > c.w) add(c.x + 0.28, o.y, c.z + c.h / 2, 0.6, 0, 1);
    else if (c.w >= 9) add(c.x + c.w / 2, o.y, c.z + 0.28, 0, 0.6, 0);
  }
  if (o.stand === false) return;
  const sticks = [], plates = [];
  for (const s of MAP.spots) {
    const ry = s.rot === 0 ? 0 : s.rot * Math.PI / 2;
    sticks.push([s.x + (s.lx || 0) * 0.25, s.y - 0.25, s.z + (s.lz || 0) * 0.25, 0, 1, 1, 1, s.rot === 0 ? 0.5 : 0, s.rot ? -s.rot * 0.5 : 0]);
    plates.push([s.x - (s.lx || 0) * 0.15, s.y - 0.45, s.z - (s.lz || 0) * 0.15, ry]);
  }
  inst(G('tStick', () => new THREE.CylinderGeometry(0.07, 0.045, 0.7, 6)), o.stickM || std(0x4a3020), sticks, false);
  inst(G('tPlate', () => new THREE.BoxGeometry(0.34, 0.5, 0.1)), std(0x2a2226, { metalness: 0.6, roughness: 0.4 }), plates, false);
}
function lavaPool(x, z, r, rimM, lavaM) {
  const m = new THREE.Mesh(discGeo(), lavaM); m.scale.setScalar(r); m.position.set(x, 0.03, z); roomGroup.add(m);
  const rim = [];
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + sr(-0.1, 0.1); rim.push([x + Math.sin(a) * r, 0.08, z + Math.cos(a) * r, sr(0, 3), sr(0.28, 0.48), sr(0.2, 0.3), sr(0.28, 0.48)]); }
  inst(G('rimRock', () => new THREE.DodecahedronGeometry(1)), rimM, rim);
  hazards.push({ x, z, r: r - 0.2, kind: 'lava', static: true, life: Infinity });
  MAP.spots.push({ x, y: 0.6, z, color: 0xff4a10, base: 18, flame: false });
}
function lavaRect(x0, z0, x1, z1, lavaM) {
  const m = new THREE.Mesh(flatPlane(), lavaM); m.scale.set(x1 - x0, 1, z1 - z0); m.position.set((x0 + x1) / 2, 0.03, (z0 + z1) / 2); roomGroup.add(m);
  hazards.push({ rect: [x0, z0, x1, z1], kind: 'lava', static: true, life: Infinity, x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: 0 });
}
function makeLavaTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#e8400c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = Math.random() < 0.55 ? 'rgba(255,190,60,.7)' : 'rgba(150,20,0,.6)'; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(8, 30), rand(5, 18), rand(0, 3), 0, TAU); g.fill(); }
  }, 1, 1);
}
function fountain(x, z, waterC) {
  const stone = std(0x6a6070, { roughness: 0.9 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 0.6, 20), stone); base.position.set(x, 0.3, z); rAdd(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.16, 8, 28), stone); rim.rotation.x = Math.PI / 2; rim.position.set(x, 0.62, z); rAdd(rim);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 1.5, 10), stone); col.position.set(x, 1.1, z); rAdd(col);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.3, 0.3, 14), stone); bowl.position.set(x, 1.85, z); rAdd(bowl);
  const water = new THREE.Mesh(discGeo(), new THREE.MeshBasicMaterial({ color: waterC, transparent: true, opacity: 0.85, toneMapped: false })); water.scale.setScalar(1.45); water.position.set(x, 0.58, z); roomGroup.add(water);
  addObs(x, z, 1.9);
  const f = { x, z, used: false, water, c: waterC }; MAP.fountains.push(f);
  MAP.spots.push({ x, y: 1.2, z, color: waterC, base: 16, flame: false });
  ticks.push(() => { if (!f.used && Math.random() < 0.3) emit(x + rand(-0.4, 0.4), 2.0, z + rand(-0.4, 0.4), waterC, 1, { speed: 0.6, up: 1.2, life: 0.8, size: 0.4, grav: -2 }); });
}
function lightShaft(x, z, r, color = 0xfff0c0, op = 0.11) {
  const m = new THREE.Mesh(G('shaft', () => new THREE.CylinderGeometry(0.55, 1, 1, 24, 1, true)), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }));
  m.scale.set(r, 12, r); m.position.set(x + 1.5, 6, z - 1); m.rotation.set(-0.12, 0, 0.12); roomGroup.add(m);
  const pool = new THREE.Mesh(discGeo(), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op * 1.6, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); pool.scale.setScalar(r * 1.05); pool.position.set(x, 0.04, z); roomGroup.add(pool);
  ticks.push(() => { if (Math.random() < 0.25) emit(x + rand(-r, r) * 0.7, rand(0.5, 5), z + rand(-r, r) * 0.7, 0xfff4d0, 1, { speed: 0.1, up: 0.2, life: 2.5, size: 0.22, grav: 0 }); });
}

/* ---------- biomas ---------- */
const LIGHTS = {
  crypt: [0xffc89a, 0x2a1a30, 0.75, 0xffb070, 1.3, 0x0b0710],
  cryptBoss: [0xd8a0ff, 0x2a1030, 0.7, 0xc890ff, 1.2, 0x0c0612],
  lava: [0xff9a6a, 0x1a0606, 0.62, 0xff7a4a, 1.15, 0x0e0504],
  auroraDark: [0x8aa8ff, 0x10141c, 0.55, 0x9ab8ff, 0.6, 0x05070c],
  auroraCrystal: [0x9ad8ff, 0x101820, 0.7, 0xb0e0ff, 0.85, 0x060a10],
  auroraNest: [0x8a9ac4, 0x10121a, 0.62, 0x9aaad0, 0.7, 0x06060c],
  auroraSun: [0xfff0d0, 0x3a4a30, 1.15, 0xffe0a0, 2.1, 0x161c16],
  auroraBright: [0xe8f4ff, 0x2a3a2a, 1.0, 0xfff0c0, 1.8, 0x121814],
  auroraMouth: [0xfff4dc, 0x3a4a34, 1.3, 0xffe8b0, 2.3, 0x1c2218],
  auroraBoss: [0xffe2c4, 0x2a3242, 1.05, 0xffd6a8, 1.7, 0x10141a],
  forest: [0xffe6c0, 0x3a5030, 1.35, 0xffd9a0, 2.1, 0x141e16],
  forestBoss: [0xd0a0ff, 0x2a1a30, 0.95, 0xd0b0ff, 1.35, 0x100a14]
};
const BIOMES = [
  { key: 'crypt', name: 'A Cripta', sub: 'Onde os mortos não descansam', theme: themeCrypt, light: LIGHTS.crypt, spawnC: 0x9a4aff, gateC: 0xb070ff, boss: 'vorhak', bossReward: 'poder',
    rooms: [
      { id: 'c0', n: 'Câmara do Despertar', t: 'start', x: 40, z: 110, w: 20, h: 14, lore: 'Vocês despertam entre sarcófagos abertos. O único caminho segue para o norte.' },
      { id: 'c1', n: 'Ossuário', t: 'combat', x: 36, z: 80, w: 28, h: 20, reward: 'poder', waves: [{ sk: 5 }, { sk: 4, cu: 2 }], lore: 'Ossos estalam no escuro. Algo acordou junto com vocês.' },
      { id: 'c2', n: 'Encruzilhada', t: 'calm', x: 40, z: 58, w: 20, h: 14, lore: 'Uma encruzilhada e uma fonte que ainda brilha. As placas mostram o que espera em cada caminho.' },
      { id: 'c3', n: 'Capela Profana', t: 'combat', x: 4, z: 52, w: 20, h: 22, reward: 'arma', waves: [{ sk: 4, cu: 3 }, { br: 1, sk: 3, fa: 2 }], lore: 'Uma capela profanada. Há um baú de armas atrás do altar.' },
      { id: 'c4', n: 'Galeria dos Cultistas', t: 'combat', x: 76, z: 52, w: 20, h: 22, reward: 'runa', waves: [{ cu: 4, fa: 2 }, { cu: 3, sk: 3, fa: 3 }], lore: 'Cânticos ecoam nas paredes. Os cultistas guardam suas runas aqui.' },
      { id: 'c5', n: 'Salão dos Reis', t: 'combat', x: 30, z: 20, w: 40, h: 20, reward: 'poder', waves: [{ sk: 5, cu: 3 }, { br: 1, fa: 3, sk: 2 }, { br: 1, sk: 4, cu: 3, fa: 2 }], lore: 'Estátuas de reis antigos observam em silêncio.' },
      { id: 'c6', n: 'Trono de Vorhak', t: 'boss', x: 30, z: -14, w: 40, h: 28, light: LIGHTS.cryptBoss, lore: 'Um trono de ossos. O ar fica pesado.' }],
    cors: [[48, 100, 4, 10], [48, 72, 4, 8], [24, 63, 16, 4], [60, 63, 16, 4], [12, 32, 4, 20], [16, 32, 14, 4], [84, 32, 4, 20], [70, 32, 14, 4], [48, 14, 4, 6]] },
  { key: 'lava', name: 'Cavernas de Lava', sub: 'O calor aqui derrete aço', theme: themeLava, light: LIGHTS.lava, spawnC: 0xff6a1a, gateC: 0xff7a2a, boss: 'ignar', bossReward: 'reliquia',
    rooms: [
      { id: 'l0', n: 'Descida Ardente', t: 'start', x: 40, z: 112, w: 20, h: 12, lore: 'O chão esquenta a cada passo. As paredes respiram fogo.' },
      { id: 'l1', n: 'Forja Abandonada', t: 'combat', x: 32, z: 76, w: 36, h: 24, reward: 'runa', waves: [{ sa: 5, fa: 2 }, { sa: 4, di: 3 }], lore: 'Uma forja abandonada. As bigornas ainda estão quentes.' },
      { id: 'l2', n: 'Ponte de Basalto', t: 'calm', x: 36, z: 46, w: 28, h: 20, lore: 'Um rio de magma corta o salão. Só a ponte de basalto atravessa. Há salas dos dois lados.' },
      { id: 'l3', n: 'Galeria de Obsidiana', t: 'combat', x: -6, z: 44, w: 24, h: 28, reward: 'arma', waves: [{ di: 4, sa: 3 }, { go: 1, di: 3, fa: 3 }], lore: 'Rochas negras refletem as chamas. Algo brilha lá dentro.' },
      { id: 'l4', n: 'Poço de Enxofre', t: 'combat', x: 82, z: 44, w: 22, h: 28, reward: 'vida', waves: [{ sa: 6, fa: 4 }, { di: 4, sa: 3, fa: 3 }], lore: 'O cheiro de enxofre sufoca. Um coração pulsa no fundo do poço.' },
      { id: 'l5', n: 'Salão do Magma', t: 'combat', x: 30, z: 12, w: 40, h: 24, reward: 'runa', waves: [{ sa: 5, di: 3 }, { go: 1, fa: 4, sa: 2 }, { go: 1, sa: 4, di: 3, fa: 3 }], lore: 'O coração da montanha. O teto pinga fogo.' },
      { id: 'l6', n: 'Forja de Ignar', t: 'boss', x: 30, z: -24, w: 40, h: 28, lore: 'O martelo de Ignar ecoa como um trovão.' }],
    cors: [[48, 100, 4, 12], [48, 66, 4, 10], [18, 61, 18, 4], [64, 61, 18, 4], [48, 36, 4, 10], [48, 4, 4, 8]] },
  { key: 'aurora', name: 'Passagem da Aurora', sub: 'Lá em cima, a luz do dia', theme: themeAurora, light: LIGHTS.auroraDark, spawnC: 0x7fe0ff, gateC: 0x9ae8ff, boss: 'ixara', bossReward: 'reliquia',
    rooms: [
      { id: 'a0', n: 'Fenda Fria', t: 'start', x: 40, z: 112, w: 20, h: 12, light: LIGHTS.auroraDark, lore: 'O calor ficou para trás. Um vento frio desce de algum lugar lá em cima.' },
      { id: 'a1', n: 'Galeria de Cristais', t: 'combat', x: 30, z: 72, w: 40, h: 24, reward: 'arma', light: LIGHTS.auroraCrystal, waves: [{ mo: 6 }, { mo: 4, ar: 3 }], lore: 'Cristais azuis iluminam a galeria. Algo bate asas entre eles.' },
      { id: 'a2', n: 'Ninho das Aranhas', t: 'combat', x: -8, z: 68, w: 22, h: 28, reward: 'runa', light: LIGHTS.auroraNest, waves: [{ ar: 3, sp: 5 }, { ar: 3, mo: 4, ci: 2 }], lore: 'Teias por todo lado. Melhor não ficar preso.' },
      { id: 'a3', n: 'Primeiro Raio de Sol', t: 'calm', x: 38, z: 44, w: 24, h: 16, light: LIGHTS.auroraSun, lore: 'Pela primeira vez, luz do sol. Ela entra por uma fenda no teto.' },
      { id: 'a4', n: 'Ponte dos Trolls', t: 'combat', x: 78, z: 30, w: 24, h: 30, reward: 'vida', light: LIGHTS.auroraBright, waves: [{ tr: 1, mo: 4 }, { ci: 4, ar: 3, mo: 2 }], lore: 'Pedras enormes bloqueiam a passagem. Elas têm olhos.' },
      { id: 'a5', n: 'Boca da Caverna', t: 'combat', x: 30, z: 6, w: 44, h: 24, reward: 'poder', light: LIGHTS.auroraMouth, waves: [{ mo: 5, ar: 3 }, { tr: 1, ci: 4, mo: 2 }, { tr: 1, ar: 3, mo: 4, ci: 2 }], lore: 'A boca da caverna. Lá fora, o céu clareia.' },
      { id: 'a6', n: 'Covil da Tecelã', t: 'boss', x: 30, z: -30, w: 44, h: 28, light: LIGHTS.auroraBoss, lore: 'Uma teia gigante cobre a saída. Ela pulsa.' }],
    cors: [[48, 96, 4, 16], [14, 82, 16, 4], [48, 60, 4, 12], [62, 50, 16, 4], [48, 30, 4, 14], [88, 16, 4, 14], [74, 16, 14, 4], [50, -2, 4, 8]] },
  { key: 'forest', name: 'Floresta Antiga', sub: 'Enfim, o céu aberto', theme: themeForest, light: LIGHTS.forest, spawnC: 0x6aff9a, gateC: 0x8aff9a, boss: 'sylvara', bossReward: null,
    rooms: [
      { id: 'f0', n: 'Saída da Caverna', t: 'start', x: 40, z: 112, w: 20, h: 12, lore: 'Ar fresco, folhas e pássaros. A saída da caverna dá numa floresta antiga.' },
      { id: 'f1', n: 'Bosque dos Lobos', t: 'combat', x: 30, z: 76, w: 40, h: 24, reward: 'runa', waves: [{ lo: 6 }, { lo: 4, co: 3 }], lore: 'Uivos entre as árvores. A matilha já sentiu o cheiro de vocês.' },
      { id: 'f2', n: 'Charco Venenoso', t: 'combat', x: 12, z: 40, w: 32, h: 24, reward: 'arma', waves: [{ co: 4, va: 3 }, { en: 1, co: 3, lo: 3 }], lore: 'Um charco venenoso. Os cogumelos cospem esporos.' },
      { id: 'f3', n: 'Santuário Musgoso', t: 'combat', x: 56, z: 40, w: 30, h: 24, reward: 'vida', waves: [{ lo: 5, va: 4 }, { en: 1, lo: 4, co: 2 }], lore: 'Pedras antigas cobertas de musgo. Um coração ancestral repousa no altar.' },
      { id: 'f6', n: 'Clareira do Druida', t: 'calm', x: 76, z: 78, w: 20, h: 16, lore: 'Uma clareira silenciosa. A água da fonte brilha verde.' },
      { id: 'f4', n: 'Altar das Raízes', t: 'combat', x: 20, z: 6, w: 60, h: 22, reward: 'poder', waves: [{ en: 1, lo: 5 }, { co: 4, va: 4, lo: 3 }, { en: 2, co: 3, va: 3, lo: 3 }], lore: 'As raízes se contorcem em volta de um altar antigo.' },
      { id: 'f5', n: 'Coração de Sylvara', t: 'boss', x: 28, z: -30, w: 44, h: 28, light: LIGHTS.forestBoss, lore: 'O coração da floresta apodreceu. Sylvara espera.' }],
    cors: [[48, 100, 4, 12], [36, 64, 4, 12], [60, 64, 4, 12], [44, 50, 12, 4], [26, 28, 4, 12], [70, 28, 4, 12], [48, -2, 4, 8], [70, 84, 6, 4]] }
];
/* ---------- salas misteriosas e recompensas raras ----------
   Nenhuma porta diz o que há dentro. Por mapa: 1 baú garantido (poder, runa ou vida),
   às vezes um 2º baú pequeno, e baú de arma só em alguns mapas. As demais salas pagam só ouro. */
const ARMA_MAPS = ['prison', 'sewers', 'lava', 'forest', 'village', 'glacier'];
const LOOT_RX = /\b(baús?|grimórios?|tesouros?|relíquias?|armas?)\b|runas dormem|guardam suas runas|coraç(ão|ões) (ancestral|antigo)|um coração pulsa|semente ancestral|algo brilha/i;
function hideLoot(t) { if (!t) return t; const k = t.split(/(?<=[.!?])\s+/).filter(x => !LOOT_RX.test(x)); return k.length ? k.join(' ') : null; }
function rollRewards(B, rooms) {
  const cr = shuffle(rooms.filter(r => r.t === 'combat'));
  for (const r of rooms) { r.reward = null; r.lore = hideLoot(r.lore); }
  if (!cr.length) return;
  const pick = w => { let t = Math.random() * w.reduce((a, x) => a + x[1], 0); for (const [k, p] of w) if ((t -= p) <= 0) return k; return w[0][0]; };
  const extra = typeof diffMul === 'function' && S.diff === 'facil' ? 0.5 : S.diff === 'normal' ? 0.35 : 0.25;
  let i = 0;
  if (ARMA_MAPS.includes(B.key)) cr[i++].reward = 'arma';
  if (cr[i]) cr[i++].reward = B.key === 'prison' ? 'poder' : pick([['poder', 4], ['runa', 4], ['vida', 2]]);
  if (B.key === 'prison' && cr[i]) cr[i++].reward = 'runa'; // o primeiro mapa sempre dá poder e runa: o primeiro chefe precisa ser vencível
  if (cr[i] && Math.random() < extra) cr[i++].reward = pick([['runa', 3], ['vida', 3], ['poder', 2]]);
}
/* a porta do chefão começa trancada; a chave fica numa sala de combate sorteada a cada partida */
function lockBoss(rooms) {
  S.hasKey = false; S.keyMsgT = -99;
  const cs = shuffle(rooms.filter(r => r.t === 'combat')), bosses = rooms.filter(r => r.t === 'boss');
  for (const r of rooms) r.keyRoom = false;
  if (!cs.length || !bosses.length) { S.hasKey = true; return; }
  const index = MAP.B.key===DUNGEON.biome ? Math.floor(mkRng(S.runSeed)()*cs.length) : 0;
  if(MAP.B.key===DUNGEON.biome) cs.sort((a,b)=>a.id.localeCompare(b.id));
  cs[index].keyRoom = true;
  for (const r of bosses) { r.locked = true; closeGates(r); for (const d of r.doorGroups) r.signs.push(makeSign('trancada', d.cx + d.ox * 1.8, 3.4, d.cz + d.oz * 1.8)); }
}
function buildBiome(b) {
  clearRoom();
  const B = BIOMES[b]; seed(1234 + b * 7919);
  const layout = dungeonLayout(B,S.runSeed ?? 0);
  const rooms = layout.rooms.map(r => ({ ...r, state: (r.t === 'combat' || r.t === 'boss') ? 'idle' : 'calm', seen: false, visited: false, doorCells: [], doorGroups: [], gates: [], signs: [] }));
  for(const r of rooms) if(r.shape && r.shape!=='hall'){
    r.floorRows=[];
    for(let z=r.z;z<r.z+r.h;z++){
      let left=r.x,right=r.x+r.w-1;
      while(left<=right && !moduleFloor(r,left+.5,z+.5)) left++;
      while(right>=left && !moduleFloor(r,right+.5,z+.5)) right--;
      if(right>=left) r.floorRows.push([left,z,right-left+1]);
    }
  }
  const cors = layout.cors.map(c => ({ x: c[0], z: c[1], w: c[2], h: c[3], secretId:c[4], seen: false }));
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (const r of [...rooms, ...cors]) { x0 = Math.min(x0, r.x); z0 = Math.min(z0, r.z); x1 = Math.max(x1, r.x + r.w); z1 = Math.max(z1, r.z + r.h); }
  const pad = 9, g = { x0: x0 - pad, z0: z0 - pad, w: x1 - x0 + pad * 2, h: z1 - z0 + pad * 2 };
  g.c = new Uint8Array(g.w * g.h);
  MAP = { b, B, rooms, cors, g, spots: [], fountains: [], start: rooms[0], bounds: [x0, z0, x1, z1] };
  for (const r of [...rooms, ...cors]) for (let j = r.z; j < r.z + r.h; j++) for (let i = r.x; i < r.x + r.w; i++) if(moduleFloor(r,i+.5,j+.5)) setCell(i, j, 1);
  for (const r of rooms) {
    for (let i = r.x; i < r.x + r.w; i++) { if (isFloor(i, r.z - 1)) r.doorCells.push([i, r.z - 1, 'n']); if (isFloor(i, r.z + r.h)) r.doorCells.push([i, r.z + r.h, 's']); }
    for (let j = r.z; j < r.z + r.h; j++) { if (isFloor(r.x - 1, j)) r.doorCells.push([r.x - 1, j, 'w']); if (isFloor(r.x + r.w, j)) r.doorCells.push([r.x + r.w, j, 'e']); }
    const used = new Set();
    for (const c of r.doorCells) {
      const key = c.join(); if (used.has(key)) continue;
      const grp = r.doorCells.filter(d => d[2] === c[2] && (c[2] === 'n' || c[2] === 's' ? d[1] === c[1] : d[0] === c[0]));
      const run = [c]; used.add(key);
      let grew = true;
      while (grew) { grew = false; for (const d of grp) { const k = d.join(); if (used.has(k)) continue; if (run.some(q => Math.abs(q[0] - d[0]) + Math.abs(q[1] - d[1]) === 1)) { run.push(d); used.add(k); grew = true; } } }
      const cx = run.reduce((s, q) => s + q[0] + 0.5, 0) / run.length, cz = run.reduce((s, q) => s + q[1] + 0.5, 0) / run.length;
      const out = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[c[2]];
      r.doorGroups.push({ side: c[2], cells: run, cx, cz, ox: out[0], oz: out[1] });
    }
  }
  setLighting(B.light, true);
  const tick = B.theme(MAP);
  if (tick) ticks.push(tick);
  rollRewards(B, rooms); // salas misteriosas: sem placas nas portas; o conteúdo é sorteado a cada partida
  lockBoss(rooms);
  ticks.push(() => { for (const r of rooms) for (const s of r.signs) s.position.y = s.userData.y + Math.sin(S.clock * 2 + s.position.x) * 0.12; });
}

/* --- textura de basalto: placas irregulares; só algumas emendas brilham com lava --- */
function hsl2rgb(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0) * 255, f(8) * 255, f(4) * 255]; }
function basaltTex() {
  const Sz = 512, N = 7, cs = Sz / N, pts = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) pts.push([(i + sr(0.18, 0.82)) * cs, (j + sr(0.18, 0.82)) * cs]);
  const col = pts.map(() => hsl2rgb(sr(8, 24), sr(6, 13), sr(10, 16)));
  const hot = new Map(), isHot = (a, b) => { const k = a < b ? a * 997 + b : b * 997 + a; if (!hot.has(k)) hot.set(k, srand() < 0.16); return hot.get(k); };
  const NG = 12, ng = Array.from({ length: NG * NG }, () => srand());
  const vn = (x, y) => { const fx = x / Sz * NG, fy = y / Sz * NG, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, at = (a, b) => ng[((b % NG + NG) % NG) * NG + ((a % NG + NG) % NG)];
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty); return (at(ix, iy) * (1 - sx) + at(ix + 1, iy) * sx) * (1 - sy) + (at(ix, iy + 1) * (1 - sx) + at(ix + 1, iy + 1) * sx) * sy; };
  const cm = document.createElement('canvas'), ce = document.createElement('canvas'); cm.width = cm.height = ce.width = ce.height = Sz;
  const gm = cm.getContext('2d'), ge = ce.getContext('2d'), im = gm.createImageData(Sz, Sz), ie = ge.createImageData(Sz, Sz);
  for (let y = 0; y < Sz; y++) for (let x = 0; x < Sz; x++) {
    const cx = Math.floor(x / cs), cy = Math.floor(y / cs);
    let d1 = 1e9, d2v = 1e9, i1 = 0, i2 = 0;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const u = cx + ox, v = cy + oy, gi = ((u % N) + N) % N, gj = ((v % N) + N) % N, k = gj * N + gi;
      const px = pts[k][0] + (u - gi) * cs, py = pts[k][1] + (v - gj) * cs, d = Math.hypot(px - x, py - y);
      if (d < d1) { d2v = d1; i2 = i1; d1 = d; i1 = k; } else if (d < d2v) { d2v = d; i2 = k; }
    }
    const e = (d2v - d1) / 2, c = col[i1], o = (y * Sz + x) * 4, nz = 0.9 + Math.random() * 0.2;
    let f = (0.8 + 0.2 * Math.min(1, e / 26)) * nz;
    if (e < 1.6) f *= 0.28; else if (e < 4) f *= 1.18;
    im.data[o] = c[0] * f; im.data[o + 1] = c[1] * f; im.data[o + 2] = c[2] * f; im.data[o + 3] = 255;
    let gr = 0, gg = 0, gb = 0;
    if (e < 14 && isHot(i1, i2)) {
      const m = clamp((vn(x, y) - 0.38) * 2.6, 0, 1), core = m * Math.exp(-e / (0.8 + 0.9 * m)), halo = m * 0.28 * Math.exp(-e / 5);
      gr = 255 * Math.min(1, core + halo * 1.2); gg = 175 * core + 60 * halo; gb = 55 * core;
    }
    ie.data[o] = gr; ie.data[o + 1] = gg; ie.data[o + 2] = gb; ie.data[o + 3] = 255;
  }
  gm.putImageData(im, 0, 0); ge.putImageData(ie, 0, 0);
  const mk = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  return { map: mk(cm), emap: mk(ce) };
}

/* --- cripta --- */
function themeCrypt(M) {
  const ftex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#1e1410'; g.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      g.fillStyle = `hsl(${rand(18, 30)},${rand(20, 30)}%,${rand(27, 36)}%)`; g.fillRect(x * s + 4, y * s + 4, s - 8, s - 8);
      for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(0,0,0,${rand(0.03, 0.14)})`; g.fillRect(x * s + rand(4, s - 10), y * s + rand(4, s - 10), rand(2, 7), rand(2, 7)); }
      g.fillStyle = 'rgba(255,220,180,0.09)'; g.fillRect(x * s + 4, y * s + 4, s - 8, 4);
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x * s + 4, y * s + s - 8, s - 8, 4);
    }
  });
  buildFloor(new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.92, vertexColors: true }), 8);
  const bt = brickTex('#140c0a', [12, 24], [22, 32], [20, 30]);
  buildWalls(bt, 0x120a0a, 3.4, 0.8);
  autoTorches({ color: 0xff8a3d, y: 2.6, step: 8 });
  const pt = brickTex('#140c0a', [12, 24], [22, 32], [22, 32]); pt.repeat.set(3, 3.5);
  const pm = new THREE.MeshStandardMaterial({ map: pt, roughness: 0.95 }), baseM = std(0x3a2a24), stone = std(0x4a4048, { roughness: 0.9 });
  const pillar = (x, z) => {
    const c = new THREE.Mesh(G('pillarC', () => new THREE.CylinderGeometry(0.95, 1.05, 4.4, 14)), pm); c.position.set(x, 2.2, z); rAdd(c);
    const b = new THREE.Mesh(G('pillarB', () => new THREE.BoxGeometry(2.3, 0.4, 2.3)), baseM); b.position.set(x, 0.2, z); rAdd(b);
    addObs(x, z, 1.05);
  };
  const bones = [], skulls = [], candles = [], flames = [], rings = [];
  for (const r of M.rooms) {
    const cx = r.x + r.w / 2, cz = r.z + r.h / 2;
    if (r.t === 'combat' || r.t === 'boss') {
      if (r.w >= 24) for (const [fx, fz] of [[0.25, 0.3], [0.75, 0.3], [0.25, 0.72], [0.75, 0.72]]) pillar(r.x + r.w * fx, r.z + r.h * fz);
      else for (const [fx, fz] of [[0.3, 0.35], [0.7, 0.65]]) pillar(r.x + r.w * fx, r.z + r.h * fz);
      const r1 = new THREE.Mesh(ringGeo(), fadeMat(0x9a4aff, 0.35)); r1.scale.setScalar(3.4); r1.position.set(cx, 0.02, cz); roomGroup.add(r1);
      const r2 = new THREE.Mesh(ringGeo(), fadeMat(0x5ff2e0, 0.22)); r2.scale.setScalar(2.4); r2.position.set(cx, 0.021, cz); roomGroup.add(r2);
      rings.push([r1, r2, cx, cz]);
      for (const fx of [0.3, 0.7]) {
        const x = r.x + r.w * fx;
        const b = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.2), std(r.t === 'boss' ? 0x4a1a5a : 0x7a1a22, { side: THREE.DoubleSide })); b.position.set(x, 2.0, r.z + 0.03); roomGroup.add(b);
        const t = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.18), std(0xc9a24a, { metalness: 0.6, roughness: 0.4 })); t.position.set(x, 3.12, r.z + 0.04); roomGroup.add(t);
        const em = new THREE.Mesh(G('embC', () => new THREE.CircleGeometry(0.3, 20)), BM(0xe0b84a)); em.position.set(x, 2.2, r.z + 0.05); roomGroup.add(em);
      }
    }
    wallScatter(r, r.t === 'start' ? 4 : 7, (x, z) => {
      for (let k = 0; k < 3; k++) bones.push([x + sr(-0.4, 0.4), 0.06, z + sr(-0.4, 0.4), sr(0, 3), 1, 1, 1, Math.PI / 2, 0]);
      if (srand() < 0.6) skulls.push([x + sr(-0.3, 0.3), 0.16, z + sr(-0.3, 0.3), sr(0, 3)]);
    });
    if (r.t === 'start') {
      for (const [sx, sz] of [[r.x + 3, r.z + 4], [r.x + 3, r.z + 9.5], [r.x + r.w - 3, r.z + 4], [r.x + r.w - 3, r.z + 9.5]]) {
        const box = new THREE.Mesh(G('sarc', () => new THREE.BoxGeometry(1.2, 0.85, 2.3)), stone); box.position.set(sx, 0.42, sz); rAdd(box);
        const lid = new THREE.Mesh(G('sarcL', () => new THREE.BoxGeometry(1.3, 0.18, 2.4)), stone); lid.position.set(sx + (sx < cx ? 0.7 : -0.7), 0.3, sz + 0.4); lid.rotation.set(0.1, 0.35, sx < cx ? -0.45 : 0.45); rAdd(lid);
        addObs(sx, sz - 0.6, 0.75); addObs(sx, sz + 0.6, 0.75);
        for (let k = 0; k < 3; k++) { const x = sx + (sx < cx ? 1 : -1) * sr(0.9, 1.3), z = sz + sr(-1, 1), h = sr(0.25, 0.5); candles.push([x, h / 2, z, 0, 1, h, 1]); flames.push([x, h + 0.06, z]); }
      }
    }
    if (r.id === 'c2') {
      fountain(cx, cz, 0x5ff2e0);
      for (const sx of [r.x + 3, r.x + r.w - 3]) {
        const p = new THREE.Mesh(G('statP', () => new THREE.BoxGeometry(1.3, 0.8, 1.3)), stone); p.position.set(sx, 0.4, r.z + 3); rAdd(p);
        const body = new THREE.Mesh(G('statB', () => new THREE.CylinderGeometry(0.35, 0.55, 2.1, 10)), stone); body.position.set(sx, 1.85, r.z + 3); rAdd(body);
        const head = new THREE.Mesh(G('statH', () => new THREE.SphereGeometry(0.33, 12, 10)), stone); head.position.set(sx, 3.1, r.z + 3); rAdd(head);
        addObs(sx, r.z + 3, 0.9);
      }
    }
    if (r.t === 'boss') {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 1.8), stone); seat.position.set(cx, 0.55, r.z + 1.6); rAdd(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.8, 0.5), stone); back.position.set(cx, 1.9, r.z + 0.6); rAdd(back);
      for (const sx of [-1, 1]) { const sp = new THREE.Mesh(G('thrS', () => new THREE.ConeGeometry(0.22, 1.2, 6)), std(0xe6dcc0)); sp.position.set(cx + sx * 1.15, 4.3, r.z + 0.6); rAdd(sp); }
      addObs(cx, r.z + 1.3, 1.6);
      for (let k = 0; k < 14; k++) skulls.push([cx + sr(-3.5, 3.5), 0.16, r.z + sr(2.6, 3.6), sr(0, 3)]);
    }
  }
  inst(G('bone', () => new THREE.CylinderGeometry(0.05, 0.05, 0.55, 5)), std(0xd8cdb0), bones, false);
  inst(G('skullS', () => new THREE.SphereGeometry(0.17, 10, 8)), std(0xe6dcc0), skulls, false);
  inst(G('candle', () => new THREE.CylinderGeometry(0.06, 0.06, 1, 6)), std(0xefe4cc), candles, false);
  inst(G('cflame', () => new THREE.SphereGeometry(0.06, 6, 5)), BM(0xffc860), flames, false);
  return dt => {
    for (const [a, b, x, z] of rings) { a.rotation.y += dt * 0.15; b.rotation.y -= dt * 0.25; if (Math.random() < dt * 3 && Math.abs(x - camTarget.x) < 30) emit(x + rand(-3, 3), 0.1, z + rand(-3, 3), 0x9a4aff, 1, { speed: 0.1, up: 0.8, life: 1.4, size: 0.35, grav: 0.2 }); }
    if (Math.random() < dt * 3) emit(camTarget.x + rand(-18, 18), rand(0.5, 2.5), camTarget.z + rand(-12, 12), 0xb8a8d0, 1, { speed: 0.1, up: 0.1, life: 2.6, size: 0.18, grav: 0 });
  };
}

/* --- cavernas de lava (o vulcão refeito) --- */
function themeLava(M) {
  const { map, emap } = basaltTex();
  const fm = new THREE.MeshStandardMaterial({ map, emissiveMap: emap, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.88, vertexColors: true });
  buildFloor(fm, 14);
  buildWalls(rockTex('#171010', 7, 15, [5, 25], [8, 16]), 0x0e0808, 3.4, 0.8);
  autoTorches({ color: 0xff6a2a, y: 2.6, step: 9 });
  const lavaTex = makeLavaTex(); lavaTex.repeat.set(2, 2);
  const lavaM = new THREE.MeshBasicMaterial({ map: lavaTex, toneMapped: false });
  const rock = std(0x35282a, { roughness: 0.95, flatShading: true }), rock2 = std(0x4a3a34, { roughness: 0.95, flatShading: true });
  const cones = [], cones2 = [], bould = [];
  const stal = (x, z, s = 1) => {
    const h = sr(2.6, 3.8) * s; cones.push([x, h / 2, z, sr(0, 3), 0.8 * s, h, 0.8 * s]);
    const n = 2 + Math.floor(sr(0, 3));
    for (let k = 0; k < n; k++) { const a = sr(0, TAU), d = sr(0.55, 0.95) * s, hh = sr(0.9, 2) * s, rr = sr(0.32, 0.5) * s; (k % 2 ? cones : cones2).push([x + Math.sin(a) * d, hh / 2 - 0.05, z + Math.cos(a) * d, sr(0, 3), rr, hh, rr, Math.cos(a) * 0.22, -Math.sin(a) * 0.22]); }
    bould.push([x, 0.1, z, sr(0, 3), 1.15 * s, 0.45 * s, 1.15 * s]);
    addObs(x, z, 0.95 * s);
  };
  const fallTex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffb030'); gr.addColorStop(0.5, '#ff4a10'); gr.addColorStop(1, '#ffb030'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(120,10,0,.5)'; g.fillRect(rand(0, w), rand(0, h), rand(3, 10), rand(20, 60)); } }, 1, 2);
  const fallM = new THREE.MeshBasicMaterial({ map: fallTex, toneMapped: false });
  const fall = (x, r) => {
    const f = new THREE.Mesh(G('fallP', () => new THREE.PlaneGeometry(1.8, 3.4)), fallM); f.position.set(x, 1.7, r.z + 0.03); roomGroup.add(f);
    const p = new THREE.Mesh(flatPlane(), lavaM); p.scale.set(2.6, 1, 0.9); p.position.set(x, 0.04, r.z + 0.45); roomGroup.add(p);
    MAP.spots.push({ x, y: 1, z: r.z + 0.8, color: 0xff5a10, base: 20, flame: false });
  };
  const anvM = std(0x2a2a30, { metalness: 0.7, roughness: 0.4 }), glowM = BM(0xff7a1a);
  const forge = (x, z) => {
    const fz = new THREE.Mesh(G('furn', () => new THREE.BoxGeometry(2.4, 1.8, 1.4)), rock2); fz.position.set(x, 0.9, z); rAdd(fz);
    const mouth = new THREE.Mesh(G('furnM', () => new THREE.PlaneGeometry(1.2, 0.8)), glowM); mouth.position.set(x, 0.8, z + 0.72); roomGroup.add(mouth);
    const ch = new THREE.Mesh(G('chim', () => new THREE.CylinderGeometry(0.35, 0.45, 3, 8)), rock2); ch.position.set(x, 3.2, z - 0.3); rAdd(ch);
    addObs(x, z, 1.3);
    MAP.spots.push({ x, y: 0.9, z: z + 1.1, color: 0xff6a1a, base: 18, flame: false });
  };
  const anvil = (x, z) => { const an = new THREE.Mesh(G('anv', () => new THREE.BoxGeometry(1.1, 0.5, 0.5)), anvM); an.position.set(x, 0.75, z); rAdd(an); const ab = new THREE.Mesh(G('anvB', () => new THREE.BoxGeometry(0.5, 0.5, 0.4)), anvM); ab.position.set(x, 0.25, z); rAdd(ab); addObs(x, z, 0.6); };
  for (const r of M.rooms) {
    const X = f => r.x + r.w * f, Z = f => r.z + r.h * f;
    if (r.id === 'l0') { stal(X(0.15), Z(0.3), 0.8); stal(X(0.85), Z(0.35), 0.9); lavaPool(X(0.82), Z(0.78), 1.3, rock, lavaM); }
    if (r.id === 'l1') { forge(X(0.12), r.z + 1.2); forge(X(0.88), r.z + 1.2); anvil(X(0.2), r.z + 3.4); anvil(X(0.8), r.z + 3.4); fall(X(0.33), r); fall(X(0.67), r); stal(X(0.28), Z(0.62)); stal(X(0.72), Z(0.62)); }
    if (r.id === 'l2') {
      lavaRect(36, 51, 47, 58, lavaM); lavaRect(53, 51, 64, 58, lavaM);
      const br = new THREE.Mesh(flatPlane(), rock2); br.scale.set(6, 1, 7.8); br.position.set(50, 0.035, 54.5); br.receiveShadow = true; roomGroup.add(br);
      for (let z = 50.8; z < 58.4; z += 0.9) for (const x of [47.1, 52.9]) bould.push([x, 0.12, z, sr(0, 3), 0.28, 0.24, 0.28]);
      for (const x of [40, 58]) MAP.spots.push({ x, y: 0.8, z: 54.5, color: 0xff4a10, base: 26, flame: false });
      stal(X(0.12), Z(0.18), 0.8); stal(X(0.88), Z(0.82), 0.8);
    }
    if (r.id === 'l3') { stal(X(0.3), Z(0.3)); stal(X(0.7), Z(0.62)); lavaPool(X(0.72), Z(0.25), 1.6, rock, lavaM); lavaPool(X(0.28), Z(0.78), 1.6, rock, lavaM); }
    if (r.id === 'l4') { lavaPool(X(0.5), Z(0.5), 2.2, rock, lavaM); lavaPool(X(0.22), Z(0.2), 1.3, rock, lavaM); lavaPool(X(0.8), Z(0.8), 1.3, rock, lavaM); stal(X(0.78), Z(0.22), 0.9); stal(X(0.2), Z(0.8), 0.9); }
    if (r.id === 'l5') { for (const [fx, fz] of [[0.25, 0.3], [0.75, 0.3], [0.25, 0.72], [0.75, 0.72]]) stal(X(fx), Z(fz)); lavaPool(X(0.1), Z(0.5), 1.7, rock, lavaM); lavaPool(X(0.9), Z(0.5), 1.7, rock, lavaM); fall(X(0.38), r); fall(X(0.62), r); }
    if (r.id === 'l6') { for (const [fx, fz] of [[0.27, 0.32], [0.73, 0.32], [0.27, 0.68], [0.73, 0.68]]) stal(X(fx), Z(fz)); lavaPool(X(0.17), Z(0.8), 2.3, rock, lavaM); lavaPool(X(0.83), Z(0.8), 2.3, rock, lavaM); fall(X(0.3), r); fall(X(0.7), r); forge(X(0.1), r.z + 1.2); forge(X(0.9), r.z + 1.2); anvil(X(0.18), r.z + 3.2); anvil(X(0.82), r.z + 3.2); }
    wallScatter(r, r.t === 'start' ? 4 : 6, (x, z) => bould.push([x, 0.1, z, sr(0, 3), sr(0.35, 0.7), sr(0.25, 0.45), sr(0.35, 0.7)]));
  }
  inst(G('stalC', () => new THREE.ConeGeometry(1, 1, 7)), rock, cones);
  inst(G('stalC', () => new THREE.ConeGeometry(1, 1, 7)), rock2, cones2);
  inst(G('rimRock', () => new THREE.DodecahedronGeometry(1)), rock, bould);
  return dt => {
    lavaTex.offset.x += dt * 0.03; lavaTex.offset.y += dt * 0.02; fallTex.offset.y -= dt * 0.4;
    fm.emissiveIntensity = 0.68 + 0.12 * Math.sin(S.clock * 1.3);
    if (Math.random() < dt * 20) emit(camTarget.x + rand(-20, 20), 0.1, camTarget.z + rand(-14, 14), Math.random() < 0.5 ? 0xff6a1a : 0xffb030, 1, { speed: 0.3, up: 2.2, life: 1.6, size: 0.3, grav: 0.6 });
    for (const h of hazards) if (h.static && h.kind === 'lava' && Math.abs(h.x - camTarget.x) < 26 && Math.random() < dt * 5) {
      const x = h.rect ? rand(h.rect[0], h.rect[2]) : h.x + rand(-h.r, h.r) * 0.7, z = h.rect ? rand(h.rect[1], h.rect[3]) : h.z + rand(-h.r, h.r) * 0.7;
      emit(x, 0.15, z, 0xffb030, 3, { speed: 1.2, up: 3, life: 0.5, size: 0.4 });
    }
  };
}

/* --- passagem da aurora: da caverna fria até a luz do dia --- */
function themeAurora(M) {
  const ftex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#2c2f38'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) { g.fillStyle = `hsl(${rand(205, 230)},${rand(6, 14)}%,${rand(19, 29)}%)`; const x = rand(0, w), y = rand(0, h), r = rand(18, 46); g.beginPath(); g.moveTo(x + r, y); for (let a = 1; a < 7; a++) g.lineTo(x + Math.cos(a / 7 * TAU) * r * rand(0.6, 1), y + Math.sin(a / 7 * TAU) * r * rand(0.6, 1)); g.fill(); }
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${rand(50, 80) | 0},${rand(90, 120) | 0},${rand(40, 60) | 0},${rand(0.25, 0.45)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(14, 40), rand(8, 24), rand(0, 3), 0, TAU); g.fill(); }
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${rand(0.05, 0.2)})`; g.fillRect(rand(0, w), rand(0, h), rand(2, 4), rand(2, 4)); }
  });
  const [, z0, , z1] = M.bounds;
  buildFloor(new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.9, vertexColors: true }), 10, (x, z) => { const t = clamp((z1 - z) / (z1 - z0), 0, 1); return [0.7 + 0.38 * t, 0.76 + 0.32 * t, 0.92 - 0.02 * t]; });
  buildWalls(rockTex('#20232c', 13, 24, [205, 235], [6, 14]), 0x2e4a26, 3.4, 0.8);
  autoTorches({ color: 0x7fe0ff, y: 2.2, step: 10, flame: false, base: 14, stand: false });
  const cry = std(0x8fe6ff, { emissive: 0x2a9aff, emissiveIntensity: 0.9, roughness: 0.15, metalness: 0.1, flatShading: true });
  const cryV = std(0xd0a8ff, { emissive: 0x8a4aff, emissiveIntensity: 0.9, roughness: 0.15, metalness: 0.1, flatShading: true });
  const rock = std(0x4a4e58, { roughness: 0.95, flatShading: true }), moss = std(0x3e6a2e, { roughness: 1, flatShading: true });
  const cA = [], cB = [], rocks = [], grass = [], flowers = [], webs = [];
  const cluster = (x, z, s = 1, obs = true, v = false) => {
    const n = 3 + Math.floor(sr(0, 3));
    for (let k = 0; k < n; k++) { const a = sr(0, TAU), d = k ? sr(0.25, 0.7) * s : 0, h = (k ? sr(0.8, 1.6) : sr(1.6, 2.4)) * s, rr = sr(0.2, 0.34) * s; ((v ? k % 2 === 0 : k % 3 === 2) ? cB : cA).push([x + Math.sin(a) * d, h * 0.45, z + Math.cos(a) * d, sr(0, 3), rr, h * 0.55, rr, Math.cos(a) * 0.3, -Math.sin(a) * 0.3]); }
    rocks.push([x, 0.1, z, sr(0, 3), 0.8 * s, 0.35 * s, 0.8 * s]);
    if (obs) addObs(x, z, 0.85 * s);
  };
  for (const s of M.spots) cluster(s.x, s.z, 0.45, false);
  const column = (x, z) => {
    const c = new THREE.Mesh(G('auCol', () => new THREE.CylinderGeometry(0.85, 1.15, 4.2, 8)), rock); c.position.set(x, 2.1, z); rAdd(c);
    const m = new THREE.Mesh(G('auMoss', () => new THREE.CylinderGeometry(0.95, 0.9, 0.35, 8)), moss); m.position.set(x, 4.3, z); rAdd(m);
    addObs(x, z, 1.1);
  };
  const web = (x, z, s) => {
    const d = new THREE.Mesh(discGeo(), fadeMat(0xe8f4ff, 0.14)); d.scale.setScalar(s); d.position.set(x, 0.03, z); roomGroup.add(d);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; webs.push([x + Math.sin(a) * s / 2, 0.04, z + Math.cos(a) * s / 2, a, 1, 1, s]); }
  };
  for (const r of M.rooms) {
    const X = f => r.x + r.w * f, Z = f => r.z + r.h * f;
    if (r.id === 'a0') { cluster(X(0.15), Z(0.3)); cluster(X(0.85), Z(0.4), 0.8); }
    if (r.id === 'a1') { for (const [fx, fz, v] of [[0.22, 0.3, 0], [0.78, 0.3, 1], [0.3, 0.72, 1], [0.7, 0.72, 0], [0.5, 0.18, 0]]) cluster(X(fx), Z(fz), 1.1, true, !!v); }
    if (r.id === 'a2') { cluster(X(0.25), Z(0.3), 0.9, true, true); cluster(X(0.75), Z(0.7), 0.9, true, true); for (const [fx, fz] of [[0.5, 0.5], [0.2, 0.75], [0.8, 0.22], [0.5, 0.12]]) web(X(fx), Z(fz), sr(2.4, 3.4)); }
    if (r.id === 'a3') { fountain(X(0.5), Z(0.55), 0xfff0b0); lightShaft(X(0.5), Z(0.55), 4.2); cluster(X(0.1), Z(0.25), 0.8); cluster(X(0.9), Z(0.75), 0.8); }
    if (r.id === 'a4') { column(X(0.3), Z(0.3)); column(X(0.7), Z(0.5)); column(X(0.3), Z(0.72)); lightShaft(X(0.55), Z(0.22), 2.6); lightShaft(X(0.45), Z(0.78), 2.4); }
    if (r.id === 'a5') { for (const [fx, fz] of [[0.2, 0.32], [0.8, 0.32], [0.35, 0.72], [0.65, 0.72]]) column(X(fx), Z(fz)); lightShaft(X(0.5), Z(0.3), 3.6); lightShaft(X(0.2), Z(0.7), 2.6); lightShaft(X(0.82), Z(0.66), 2.6); }
    if (r.id === 'a6') { for (const [fx, fz] of [[0.25, 0.32], [0.75, 0.32], [0.25, 0.7], [0.75, 0.7]]) cluster(X(fx), Z(fz), 1.1, true, true); for (const [fx, fz] of [[0.5, 0.12], [0.12, 0.5], [0.88, 0.5], [0.5, 0.86]]) web(X(fx), Z(fz), sr(3, 4)); lightShaft(X(0.5), Z(0.45), 3, 0xd8ecff, 0.08); }
    const green = r.light && (r.light === LIGHTS.auroraSun || r.light === LIGHTS.auroraBright || r.light === LIGHTS.auroraMouth);
    wallScatter(r, green ? 18 : 6, (x, z) => {
      if (green) { for (let k = 0; k < 4; k++) grass.push([x + sr(-0.6, 0.6), 0.2, z + sr(-0.6, 0.6), sr(0, 3), sr(0.12, 0.2), sr(0.35, 0.6), sr(0.12, 0.2), sr(-0.3, 0.3), sr(-0.3, 0.3)]); if (srand() < 0.5) flowers.push([x + sr(-0.5, 0.5), 0.12, z + sr(-0.5, 0.5)]); }
      else rocks.push([x, 0.1, z, sr(0, 3), sr(0.3, 0.6), sr(0.2, 0.4), sr(0.3, 0.6)]);
    });
  }
  inst(G('cryO', () => new THREE.OctahedronGeometry(1)), cry, cA);
  inst(G('cryO', () => new THREE.OctahedronGeometry(1)), cryV, cB);
  inst(G('rimRock', () => new THREE.DodecahedronGeometry(1)), rock, rocks);
  inst(G('grassC', () => new THREE.ConeGeometry(1, 1, 4)), std(0x5a9a3a, { roughness: 1 }), grass, false);
  inst(G('flowerS', () => new THREE.SphereGeometry(0.09, 6, 5)), BM(0xfff2a0), flowers, false);
  inst(G('webStr', () => new THREE.BoxGeometry(0.03, 0.02, 1)), new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.45, toneMapped: false }), webs, false);
  return dt => {
    cry.emissiveIntensity = cryV.emissiveIntensity = 0.75 + 0.2 * Math.sin(S.clock * 1.7);
    if (Math.random() < dt * 6) emit(camTarget.x + rand(-18, 18), rand(0.3, 3), camTarget.z + rand(-12, 12), Math.random() < 0.6 ? 0x9ae8ff : 0xfff0c0, 1, { speed: 0.15, up: 0.2, life: 2.4, size: 0.22, grav: 0.05 });
  };
}

/* --- floresta antiga --- */
function themeForest(M) {
  const ftex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#2c4222'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${rand(50, 80) | 0},${rand(40, 60) | 0},${rand(20, 35) | 0},${rand(0.2, 0.4)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(10, 40), rand(6, 24), rand(0, 3), 0, TAU); g.fill(); }
    for (let i = 0; i < 2600; i++) { const x = rand(0, w), y = rand(0, h); g.strokeStyle = `hsl(${rand(85, 130)},${rand(30, 55)}%,${rand(24, 44)}%)`; g.lineWidth = rand(1, 2.2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand(-3, 3), y - rand(4, 10)); g.stroke(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = Math.random() < 0.5 ? '#c8a0ff' : '#fff2a0'; g.fillRect(rand(0, w), rand(0, h), 3, 3); }
  });
  const boss = M.rooms.find(r => r.t === 'boss');
  buildFloor(new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.95, vertexColors: true }), 8, (x, z) => (x > boss.x && x < boss.x + boss.w && z > boss.z && z < boss.z + boss.h) ? [0.75, 0.62, 0.85] : [1.02, 1.02, 0.95]);
  const hedge = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#10200e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `hsl(${rand(90, 135)},${rand(30, 50)}%,${rand(10, 26)}%)`; g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(3, 9), 0, TAU); g.fill(); } });
  const wcells = buildWalls(hedge, 0x1e3a18, 2.2, 0.9);
  const [bx0, bz0, bx1, bz1] = M.bounds;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(bx1 - bx0 + 60, bz1 - bz0 + 60), std(0x1a2a16, { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.set((bx0 + bx1) / 2, -0.03, (bz0 + bz1) / 2); ground.receiveShadow = true; roomGroup.add(ground);
  const wset = new Set(wcells.map(c => c[0] + ',' + c[1]));
  const trunks = [], canA = [], canB = [];
  const g = M.g;
  for (let b = 0; b < g.h; b++) for (let a = 0; a < g.w; a++) {
    const i = a + g.x0, j = b + g.z0;
    if (isFloor(i, j) || wset.has(i + ',' + j) || srand() > 0.32) continue;
    let near = 99; for (let dj = -6; dj <= 6; dj++) for (let di = -6; di <= 6; di++) if (isFloor(i + di, j + dj)) near = Math.min(near, Math.max(Math.abs(di), Math.abs(dj)));
    if (near < 2 || near > 6) continue;
    let front = false; for (let k = 1; k <= 7; k++) if (isFloor(i, j - k) || isFloor(i - 1, j - k) || isFloor(i + 1, j - k)) { front = true; break; }
    if (front) continue;
    const x = i + sr(0.1, 0.9), z = j + sr(0.1, 0.9), h = sr(4, 7.5);
    trunks.push([x, h / 2, z, 0, sr(0.8, 1.2), h, sr(0.8, 1.2)]);
    (srand() < 0.5 ? canA : canB).push([x, h + 0.2, z, sr(0, 3), sr(1.7, 2.7)]);
  }
  const trunkM = std(0x3a2618), leafA = std(0x22401c, { flatShading: true }), leafB = std(0x2e5a26, { flatShading: true });
  inst(G('ftrunk', () => new THREE.CylinderGeometry(0.32, 0.5, 1, 7)), trunkM, trunks);
  inst(G('fcan', () => new THREE.DodecahedronGeometry(1)), leafA, canA);
  inst(G('fcan', () => new THREE.DodecahedronGeometry(1)), leafB, canB);
  autoTorches({ color: 0xffd08a, y: 2.0, step: 11, flame: false, base: 16, stand: false });
  const posts = [], bulbs = [];
  for (const s of M.spots) { const x = s.x + (s.lx || 0) * 0.6, z = s.z + (s.lz || 0) * 0.6; s.x = x; s.z = z; s.lx = s.lz = 0; s.y = 2.1; posts.push([x, 1, z, 0, 1, 2, 1]); bulbs.push([x, 2.15, z]); }
  inst(G('lpost', () => new THREE.CylinderGeometry(0.07, 0.09, 1, 6)), std(0x3a2618), posts, false);
  inst(G('lbulb', () => new THREE.SphereGeometry(0.2, 10, 8)), BM(0xffe0a0), bulbs, false);
  const fruitM = BM(0xff8ad8), mushA = [], mushB = [], stems = [], flw = [], fruits = [], roots = [], cans = [];
  const tree = (x, z, s = 1) => {
    const t = new THREE.Mesh(G('treeT', () => new THREE.CylinderGeometry(0.6, 0.85, 3.2, 10)), trunkM); t.position.set(x, 1.6 * s, z); t.scale.setScalar(s); rAdd(t);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; roots.push([x + Math.sin(a) * 0.8 * s, 0.2, z + Math.cos(a) * 0.8 * s, 0, 0.28 * s, 1.3 * s, 0.28 * s, Math.cos(a) * 1.3, -Math.sin(a) * 1.3]); }
    for (let i = 0; i < 3; i++) cans.push([x + sr(-0.6, 0.6), (3.5 + i * 0.4) * s, z + sr(-0.6, 0.6), sr(0, 3), sr(1.2, 1.5) * s]);
    for (let i = 0; i < 3; i++) fruits.push([x + sr(-1.2, 1.2), sr(3, 4.2) * s, z + sr(-1.2, 1.2)]);
    addObs(x, z, 0.85 * s);
  };
  const ruinM = std(0x8a8a78, { roughness: 0.95 }), mossM = std(0x4a7a34, { roughness: 1 });
  const ruin = (x, z, h) => { const c = new THREE.Mesh(G('ruinC', () => new THREE.CylinderGeometry(0.6, 0.7, 1, 10)), ruinM); c.scale.y = h; c.position.set(x, h / 2, z); rAdd(c); const m = new THREE.Mesh(G('ruinM', () => new THREE.CylinderGeometry(0.65, 0.65, 0.2, 10)), mossM); m.position.set(x, h + 0.05, z); rAdd(m); addObs(x, z, 0.75); };
  for (const r of M.rooms) {
    const X = f => r.x + r.w * f, Z = f => r.z + r.h * f;
    if (r.id === 'f0') { tree(X(0.15), Z(0.35), 0.9); tree(X(0.85), Z(0.4), 0.9); }
    if (r.id === 'f1') for (const [fx, fz] of [[0.25, 0.3], [0.75, 0.3], [0.22, 0.72], [0.78, 0.7]]) tree(X(fx), Z(fz));
    if (r.id === 'f2') { tree(X(0.3), Z(0.35)); tree(X(0.72), Z(0.65)); for (let k = 0; k < 6; k++) { const d = new THREE.Mesh(discGeo(), fadeMat(0x6aff4a, 0.16)); d.scale.setScalar(sr(1.2, 2.2)); d.position.set(X(sr(0.15, 0.85)), 0.03, Z(sr(0.15, 0.85))); roomGroup.add(d); } }
    if (r.id === 'f3') { for (const [fx, fz, h] of [[0.25, 0.3, 3.4], [0.75, 0.3, 1.6], [0.25, 0.72, 2.2], [0.75, 0.72, 3.6], [0.5, 0.2, 1.1]]) ruin(X(fx), Z(fz), h); }
    if (r.id === 'f4') { for (const [fx, fz] of [[0.18, 0.32], [0.82, 0.32], [0.35, 0.7], [0.65, 0.7]]) tree(X(fx), Z(fz)); ruin(X(0.5), Z(0.25), 1.2); }
    if (r.id === 'f6') { fountain(X(0.5), Z(0.45), 0x7aff9a); tree(X(0.14), Z(0.3), 0.8); tree(X(0.86), Z(0.78), 0.8); }
    if (r.id === 'f5') { for (const [fx, fz] of [[0.25, 0.3], [0.75, 0.3], [0.25, 0.72], [0.75, 0.72]]) tree(X(fx), Z(fz)); }
    const corrupt = r.t === 'boss';
    wallScatter(r, 12, (x, z) => {
      const s = sr(0.6, 1.3);
      stems.push([x, 0.2 * s, z, 0, s]);
      (corrupt || srand() < 0.5 ? mushB : mushA).push([x, 0.4 * s, z, 0, s]);
      for (let k = 0; k < 3; k++) flw.push([x + sr(-0.8, 0.8), 0.1, z + sr(-0.8, 0.8)]);
    });
  }
  inst(G('roots', () => new THREE.ConeGeometry(1, 1, 6)), trunkM, roots);
  inst(G('fcan', () => new THREE.DodecahedronGeometry(1)), leafB, cans);
  inst(G('fruit', () => new THREE.SphereGeometry(0.12, 8, 6)), fruitM, fruits, false);
  inst(G('mStem', () => new THREE.CylinderGeometry(0.06, 0.08, 0.4, 6)), std(0xe8dcc0), stems, false);
  inst(G('mCap', () => new THREE.SphereGeometry(0.2, 10, 8, 0, TAU, 0, Math.PI / 2)), std(0x5ff2e0, { emissive: 0x5ff2e0, emissiveIntensity: 1 }), mushA, false);
  inst(G('mCap', () => new THREE.SphereGeometry(0.2, 10, 8, 0, TAU, 0, Math.PI / 2)), std(0xff6ad8, { emissive: 0xff6ad8, emissiveIntensity: 1 }), mushB, false);
  inst(G('flowerS', () => new THREE.SphereGeometry(0.09, 6, 5)), BM(0xfff2a0), flw, false);
  return dt => {
    if (Math.random() < dt * 14) emit(camTarget.x + rand(-18, 18), rand(0.5, 3), camTarget.z + rand(-12, 12), 0xd8ff6a, 1, { speed: 0.4, up: 0.3, life: 2.2, size: 0.35, grav: 0 });
    if (Math.random() < dt * 3) emit(camTarget.x + rand(-18, 18), 6, camTarget.z + rand(-12, 12), 0x8ab84a, 1, { speed: 0.6, up: 0, down: true, life: 3, size: 0.3, grav: -0.6 });
  };
}

