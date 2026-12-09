/* ---------- modelos: monstros ---------- */
function buildSkeleton() {
  const g = new THREE.Group(), bone = std(0xe6dcc0);
  for (const s of [-1, 1]) part(g, gaitGeometry('leg','sLeg', () => new THREE.CylinderGeometry(0.06, 0.06, 0.7, 6)), bone, s * 0.14, 0.35, 0);
  part(g, G('sPel', () => new THREE.BoxGeometry(0.4, 0.15, 0.22)), bone, 0, 0.72, 0);
  part(g, G('sRib', () => new THREE.CylinderGeometry(0.26, 0.17, 0.55, 8)), bone, 0, 1.05, 0);
  part(g, G('sSkull', () => new THREE.SphereGeometry(0.25, 12, 10)), bone, 0, 1.5, 0);
  for (const s of [-1, 1]) part(g, G('sEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0xff3a2a), s * 0.09, 1.52, 0.21);
  part(g, G('sSword', () => new THREE.BoxGeometry(0.06, 0.08, 0.9)), std(0x9aa0a8, { metalness: 0.8, roughness: 0.3 }), 0.32, 0.95, 0.35);
  part(g, G('sShield', () => new THREE.CylinderGeometry(0.25, 0.25, 0.06, 12)), std(0x5a3a22), -0.34, 1.0, 0.15).rotation.z = Math.PI / 2;
  return g;
}
function buildCultist() {
  const g = new THREE.Group();
  part(g, G('cRobe', () => new THREE.ConeGeometry(0.5, 1.6, 12)), std(0x3b1f5a), 0, 0.8, 0);
  part(g, G('cHood', () => new THREE.SphereGeometry(0.29, 12, 10)), std(0x24123a), 0, 1.66, 0);
  part(g, G('cFace', () => new THREE.SphereGeometry(0.2, 10, 8)), BM(0x0a0610), 0, 1.62, 0.12);
  for (const s of [-1, 1]) part(g, G('cEye', () => new THREE.SphereGeometry(0.045, 6, 6)), BM(0xff4af0), s * 0.07, 1.66, 0.3);
  g.userData.orb = part(g, G('cOrb', () => new THREE.SphereGeometry(0.13, 10, 8)), BM(0xc34aff), 0.42, 1.15, 0.35);
  return g;
}
function buildBrute() {
  const g = new THREE.Group(), skin = std(0x7d8f52), leather = std(0x4a3020);
  for (const s of [-1, 1]) part(g, gaitGeometry('leg','bLeg', () => new THREE.BoxGeometry(0.3, 0.7, 0.3)), leather, s * 0.3, 0.35, 0);
  part(g, G('bTorso', () => new THREE.BoxGeometry(1.1, 0.9, 0.7)), skin, 0, 1.15, 0);
  part(g, G('bBelt', () => new THREE.BoxGeometry(1.15, 0.22, 0.75)), leather, 0, 0.78, 0);
  part(g, G('bHead', () => new THREE.BoxGeometry(0.5, 0.45, 0.45)), skin, 0, 1.8, 0.1);
  for (const s of [-1, 1]) {
    part(g, G('bHorn', () => new THREE.ConeGeometry(0.08, 0.35, 6)), std(0xe8dcc0), s * 0.22, 2.15, 0.05).rotation.z = -s * 0.5;
    part(g, G('bEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0xffcc33), s * 0.12, 1.85, 0.33);
    part(g, G('bArm', () => new THREE.BoxGeometry(0.28, 0.85, 0.28)), skin, s * 0.75, 1.05, 0);
  }
  part(g, G('bClub', () => new THREE.CylinderGeometry(0.1, 0.22, 1.3, 8)), std(0x5a3a22), 0.8, 0.85, 0.5).rotation.x = 1.2;
  g.scale.setScalar(1.35);
  return g;
}
function buildSpark() {
  const g = new THREE.Group();
  part(g, G('fBody', () => new THREE.SphereGeometry(0.42, 14, 10)), std(0xff7a2a, { emissive: 0xff5a10, emissiveIntensity: 1.4 }), 0, 0.6, 0);
  for (const s of [-1, 1]) part(g, G('fEye', () => new THREE.SphereGeometry(0.07, 6, 6)), BM(0x120604), s * 0.14, 0.7, 0.36);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; const c = part(g, G('fSp', () => new THREE.ConeGeometry(0.08, 0.3, 5)), BM(0xffd060), Math.sin(a) * 0.25, 0.98, Math.cos(a) * 0.25); c.rotation.set(Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6); }
  return g;
}
function buildWolf() {
  const g = new THREE.Group(), fur = std(0x3a3448), dark = std(0x24202e);
  part(g, G('wBody', () => new THREE.BoxGeometry(0.5, 0.5, 1.1)), fur, 0, 0.75, -0.05);
  part(g, G('wHead', () => new THREE.BoxGeometry(0.4, 0.38, 0.45)), fur, 0, 0.95, 0.65);
  part(g, G('wSnout', () => new THREE.BoxGeometry(0.22, 0.18, 0.3)), dark, 0, 0.86, 0.95);
  for (const s of [-1, 1]) {
    part(g, G('wEar', () => new THREE.ConeGeometry(0.08, 0.22, 4)), dark, s * 0.13, 1.2, 0.6);
    part(g, G('wEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0x5ff2ff), s * 0.12, 1.0, 0.88);
    for (const z of [-0.45, 0.35]) part(g, gaitGeometry('leg','wLeg', () => new THREE.CylinderGeometry(0.07, 0.06, 0.55, 6)), dark, s * 0.18, 0.28, z);
  }
  part(g, G('wTail', () => new THREE.ConeGeometry(0.1, 0.6, 6)), fur, 0, 0.9, -0.8).rotation.x = -2;
  return g;
}
function buildMushroom() {
  const g = new THREE.Group();
  part(g, G('muStem', () => new THREE.CylinderGeometry(0.22, 0.3, 0.9, 10)), std(0xe8dcc0), 0, 0.45, 0);
  part(g, G('muCap', () => new THREE.SphereGeometry(0.62, 16, 10, 0, TAU, 0, Math.PI / 2)), std(0x7a2a8a), 0, 0.85, 0);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; part(g, G('muSpot', () => new THREE.SphereGeometry(0.08, 6, 6)), BM(0x9aff4a), Math.sin(a) * 0.42, 1.12, Math.cos(a) * 0.42); }
  for (const s of [-1, 1]) part(g, G('muEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0xffe04a), s * 0.1, 0.62, 0.24);
  return g;
}
function buildEnt() {
  const g = new THREE.Group(), bark = std(0x5a3a22), leaf = std(0x3a6a2a);
  part(g, G('eTrunk', () => new THREE.CylinderGeometry(0.5, 0.7, 2.2, 10)), bark, 0, 1.1, 0);
  for (const s of [-1, 1]) {
    const a = part(g, G('eArm', () => new THREE.CylinderGeometry(0.12, 0.18, 1.3, 7)), bark, s * 0.75, 1.4, 0.1); a.rotation.z = s * 0.6;
    part(g, G('eEye', () => new THREE.SphereGeometry(0.07, 6, 6)), BM(0xffd04a), s * 0.18, 1.75, 0.48);
  }
  part(g, G('eCanopy', () => new THREE.DodecahedronGeometry(0.95)), leaf, 0, 2.6, 0);
  part(g, G('eCanopy2', () => new THREE.DodecahedronGeometry(0.6)), leaf, 0.5, 2.9, -0.2);
  g.scale.setScalar(1.25);
  return g;
}
function buildFirefly() {
  const g = new THREE.Group();
  part(g, G('ffBody', () => new THREE.SphereGeometry(0.3, 12, 10)), std(0xd8ff4a, { emissive: 0xc8ff2a, emissiveIntensity: 1.5 }), 0, 0.7, 0);
  part(g, G('ffHead', () => new THREE.SphereGeometry(0.17, 10, 8)), std(0x2a2a1a), 0, 0.8, 0.3);
  const wm = new THREE.MeshBasicMaterial({ color: 0xeaffd0, transparent: true, opacity: 0.5, toneMapped: false, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const w = part(g, G('ffWing', () => new THREE.PlaneGeometry(0.5, 0.25)), wm, s * 0.32, 0.95, 0); w.rotation.set(-Math.PI / 2, 0, s * 0.3); }
  return g;
}
function buildSalamander() {
  const g = new THREE.Group(), skin = std(0xc8401a, { emissive: 0xff4a10, emissiveIntensity: 0.4 });
  const b = part(g, G('saBody', () => new THREE.CapsuleGeometry(0.3, 0.9, 4, 10)), skin, 0, 0.4, 0); b.rotation.x = Math.PI / 2;
  part(g, G('saHead', () => new THREE.SphereGeometry(0.3, 12, 10)), skin, 0, 0.5, 0.75);
  part(g, G('saTail', () => new THREE.ConeGeometry(0.2, 0.9, 8)), skin, 0, 0.35, -0.95).rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) {
    part(g, G('saEye', () => new THREE.SphereGeometry(0.06, 6, 6)), BM(0xffe060), s * 0.15, 0.62, 0.96);
    for (const z of [-0.3, 0.35]) part(g, gaitGeometry('leg','saLeg', () => new THREE.BoxGeometry(0.12, 0.3, 0.12)), skin, s * 0.32, 0.15, z);
  }
  for (let i = 0; i < 4; i++) part(g, G('saSpine', () => new THREE.ConeGeometry(0.06, 0.22, 5)), BM(0xffd060), 0, 0.75, 0.4 - i * 0.3);
  return g;
}
function buildImp() {
  const g = new THREE.Group(), skin = std(0x5a1a10);
  part(g, G('iBody', () => new THREE.SphereGeometry(0.33, 12, 10)), skin, 0, 0.95, 0);
  part(g, G('iHead', () => new THREE.SphereGeometry(0.25, 12, 10)), skin, 0, 1.4, 0.05);
  for (const s of [-1, 1]) {
    part(g, G('iHorn', () => new THREE.ConeGeometry(0.06, 0.25, 5)), std(0x1a0a08), s * 0.13, 1.65, 0).rotation.z = -s * 0.4;
    part(g, G('iEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0xffe060), s * 0.09, 1.43, 0.25);
    const w = part(g, G('iWing', () => new THREE.ConeGeometry(0.3, 0.6, 3)), std(0x2a0a08), s * 0.4, 1.1, -0.2); w.rotation.z = s * 1.2;
  }
  g.userData.orb = part(g, G('iFire', () => new THREE.SphereGeometry(0.15, 10, 8)), BM(0xff8a2a), 0.38, 1.0, 0.3);
  return g;
}
function buildGolem() {
  const g = new THREE.Group(), obs = std(0x2a1c24, { metalness: 0.4, roughness: 0.3, emissive: 0x6a1a0a, emissiveIntensity: 0.45 });
  for (const s of [-1, 1]) { part(g, gaitGeometry('leg','gLeg', () => new THREE.BoxGeometry(0.35, 0.7, 0.35)), obs, s * 0.3, 0.35, 0); part(g, G('gArm', () => new THREE.BoxGeometry(0.35, 1.0, 0.35)), obs, s * 0.8, 1.05, 0); part(g, G('gEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0xffb030), s * 0.12, 1.85, 0.3); }
  part(g, G('gTorso', () => new THREE.DodecahedronGeometry(0.7)), obs, 0, 1.2, 0);
  part(g, G('gHead', () => new THREE.BoxGeometry(0.5, 0.4, 0.45)), obs, 0, 1.85, 0.05);
  part(g, G('gCore', () => new THREE.SphereGeometry(0.18, 10, 8)), BM(0xff6a1a), 0, 1.25, 0.55);
  g.scale.setScalar(1.35);
  return g;
}
function buildBat() {
  const g = new THREE.Group(), fur = std(0x2e2436), wingM = std(0x4a3456, { side: THREE.DoubleSide, roughness: 0.8 });
  part(g, G('batB', () => new THREE.SphereGeometry(0.3, 12, 10)), fur, 0, 1.0, 0);
  part(g, G('batH', () => new THREE.SphereGeometry(0.2, 10, 8)), fur, 0, 1.18, 0.24);
  for (const s of [-1, 1]) {
    part(g, G('batEar', () => new THREE.ConeGeometry(0.07, 0.22, 4)), fur, s * 0.1, 1.38, 0.2);
    part(g, G('batEye', () => new THREE.SphereGeometry(0.045, 6, 6)), BM(0xff4040), s * 0.08, 1.2, 0.42);
  }
  g.userData.wings = [-1, 1].map(s => {
    const pv = new THREE.Group(); pv.position.set(s * 0.22, 1.05, 0); g.add(pv);
    const m = new THREE.Mesh(G('batW', () => { const sh = new THREE.Shape(); sh.moveTo(0, 0.12); sh.lineTo(0.95, 0.3); sh.lineTo(0.85, -0.1); sh.lineTo(0.6, 0.02); sh.lineTo(0.42, -0.22); sh.lineTo(0.2, -0.04); sh.lineTo(0, -0.12); const ge = new THREE.ShapeGeometry(sh); ge.rotateX(-Math.PI / 2); return ge; }), wingM);
    m.scale.x = s; m.castShadow = true; pv.add(m); return pv;
  });
  return g;
}
function buildSpider(s = 1, crystals = true, color = 0x2a2a3a) {
  const g = new THREE.Group(), body = std(color, { roughness: 0.6 }), leg = std(0x1e1e28, { roughness: 0.6 });
  const ab = part(g, G('spAb', () => new THREE.SphereGeometry(0.5, 14, 10)), body, 0, 0.62 * s, -0.45 * s); ab.scale.set(0.9 * s, 0.75 * s, 1.1 * s);
  const th = part(g, G('spTh', () => new THREE.SphereGeometry(0.3, 12, 10)), body, 0, 0.55 * s, 0.2 * s); th.scale.setScalar(s);
  for (let i = 0; i < 4; i++) part(g, G('spEye', () => new THREE.SphereGeometry(0.04, 6, 6)), BM(0xff3a3a), (i % 2 ? 1 : -1) * (0.06 + (i > 1 ? 0.06 : 0)) * s, 0.62 * s, 0.46 * s);
  g.userData.legs = [];
  for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) {
    const pv = new THREE.Group(); pv.position.set(sd * 0.18 * s, 0.55 * s, (0.3 - k * 0.2) * s); pv.rotation.y = sd * (Math.PI / 2) + (k - 1.5) * 0.35 * sd; g.add(pv);
    const up = new THREE.Mesh(G('spLegU', () => { const ge = new THREE.CylinderGeometry(0.035, 0.045, 0.7, 5); ge.rotateX(Math.PI / 2); ge.translate(0, 0, 0.35); return ge; }), leg); up.rotation.x = -0.7; up.scale.setScalar(s); up.castShadow = true; pv.add(up);
    const lo = new THREE.Mesh(G('spLegL', () => { const ge = new THREE.CylinderGeometry(0.03, 0.015, 0.85, 5); ge.rotateX(Math.PI / 2); ge.translate(0, 0, 0.42); return ge; }), leg); lo.position.set(0, 0.45 * s, 0.53 * s); lo.rotation.x = 1.0; lo.scale.setScalar(s); pv.add(lo);
    pv.userData.base = pv.rotation.y; pv.userData.ph = k * 1.3 + (sd > 0 ? 0.6 : 0); g.userData.legs.push(pv);
  }
  if (crystals) for (let k = 0; k < 3; k++) { const c = part(g, G('spCry', () => new THREE.OctahedronGeometry(0.12)), std(0x8fe6ff, { emissive: 0x2a9aff, emissiveIntensity: 1, flatShading: true }), (k - 1) * 0.15 * s, 1.0 * s, -0.45 * s); c.scale.set(1, 2.2, 1); }
  return g;
}
function buildTroll() {
  const g = new THREE.Group(), stone = std(0x6a6a70, { roughness: 0.95, flatShading: true }), moss = std(0x4a7a34, { roughness: 1, flatShading: true });
  for (const s of [-1, 1]) part(g, gaitGeometry('leg','trLeg', () => new THREE.BoxGeometry(0.4, 0.6, 0.45)), stone, s * 0.35, 0.3, 0);
  const t = part(g, G('trBody', () => new THREE.DodecahedronGeometry(0.8)), stone, 0, 1.3, -0.1); t.scale.set(1.2, 0.95, 0.9);
  part(g, G('trHead', () => new THREE.BoxGeometry(0.45, 0.4, 0.45)), stone, 0, 1.75, 0.45);
  for (const s of [-1, 1]) {
    part(g, G('trEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0x9affe0), s * 0.11, 1.8, 0.68);
    const a = part(g, G('trArm', () => new THREE.CylinderGeometry(0.16, 0.22, 1.2, 7)), stone, s * 0.95, 1.1, 0.2); a.rotation.z = s * 0.25;
    part(g, G('trFist', () => new THREE.DodecahedronGeometry(0.32)), stone, s * 1.1, 0.45, 0.3);
    part(g, G('trMoss', () => new THREE.DodecahedronGeometry(0.28)), moss, s * 0.55, 1.95, -0.1);
  }
  for (let k = 0; k < 3; k++) { const c = part(g, G('spCry', () => new THREE.OctahedronGeometry(0.12)), std(0x8fe6ff, { emissive: 0x2a9aff, emissiveIntensity: 1, flatShading: true }), (k - 1) * 0.3, 2.0, -0.45); c.scale.set(1.5, 3, 1.5); }
  g.scale.setScalar(1.3);
  return g;
}
function buildWisp() {
  const g = new THREE.Group(), m = std(0xbff0ff, { emissive: 0x4ab8ff, emissiveIntensity: 1.3, flatShading: true, roughness: 0.2 });
  const core = new THREE.Group(); core.position.y = 0.8; g.add(core); g.userData.spinG = core;
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; const c = part(core, G('wiC', () => new THREE.OctahedronGeometry(0.22)), m, Math.sin(a) * 0.22, (k % 2 ? 0.1 : -0.1), Math.cos(a) * 0.22); c.scale.set(1, 1.8, 1); c.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); }
  part(core, G('wiCore', () => new THREE.SphereGeometry(0.14, 10, 8)), BM(0xffffff), 0, 0, 0);
  return g;
}
function bossBase(g, color) {
  const aura = new THREE.Mesh(ringGeo(), fadeMat(color, 0.5)); aura.scale.setScalar(2.4); aura.position.y = 0.05; g.add(aura); g.userData.aura = aura;
}
function buildBoss() {
  const g = new THREE.Group(), bone = std(0xe6dcc0);
  part(g, G('BRobe', () => new THREE.ConeGeometry(1.3, 3.2, 16)), std(0x2a2030), 0, 1.6, 0);
  part(g, G('BMantle', () => new THREE.TorusGeometry(0.8, 0.25, 8, 20)), std(0x5a1a2a), 0, 2.9, 0).rotation.x = Math.PI / 2;
  part(g, G('BSkull', () => new THREE.SphereGeometry(0.7, 18, 14)), bone, 0, 3.6, 0);
  part(g, G('BJaw', () => new THREE.BoxGeometry(0.7, 0.25, 0.5)), bone, 0, 3.1, 0.2);
  g.userData.eyes = [-1, 1].map(s => part(g, G('BEye', () => new THREE.SphereGeometry(0.13, 8, 8)), BM(0x5ff2ff), s * 0.25, 3.65, 0.58));
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; part(g, G('BCrown', () => new THREE.ConeGeometry(0.12, 0.45, 6)), std(0xe0b84a, { metalness: 0.8, roughness: 0.3 }), Math.sin(a) * 0.5, 4.25, Math.cos(a) * 0.5); }
  g.userData.hands = [-1, 1].map(s => part(g, G('BHand', () => new THREE.SphereGeometry(0.45, 12, 10)), bone, s * 1.8, 2.2, 0.6));
  bossBase(g, 0x9a4aff);
  return g;
}
function buildSylvara() {
  const g = new THREE.Group(), bark = std(0x4a2e1c), leaf = std(0x2a4a22), leaf2 = std(0x355a28);
  part(g, G('SyTrunk', () => new THREE.CylinderGeometry(1.0, 1.5, 4, 12)), bark, 0, 2, 0);
  g.userData.eyes = [-1, 1].map(s => part(g, G('SyEye', () => new THREE.SphereGeometry(0.16, 8, 8)), BM(0xff4ab0), s * 0.35, 3.3, 0.92));
  part(g, G('SyMouth', () => new THREE.BoxGeometry(0.6, 0.12, 0.2)), BM(0x2a0a1a), 0, 2.8, 1.02);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; part(g, i % 2 ? G('SyC1', () => new THREE.DodecahedronGeometry(1.4)) : G('SyC2', () => new THREE.DodecahedronGeometry(1.1)), i % 2 ? leaf : leaf2, Math.sin(a) * 1.1, 4.6 + (i % 2) * 0.5, Math.cos(a) * 1.1 - 0.3); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; part(g, G('SyFl', () => new THREE.SphereGeometry(0.16, 8, 6)), BM(0xff8ad8), Math.sin(a) * 1.9, 4.4 + Math.random() * 0.8, Math.cos(a) * 1.9 - 0.3); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const r = part(g, G('SyRoot', () => new THREE.ConeGeometry(0.35, 2, 6)), bark, Math.sin(a) * 1.5, 0.3, Math.cos(a) * 1.5); r.rotation.set(Math.cos(a) * 1.4, 0, -Math.sin(a) * 1.4); }
  g.userData.hands = [-1, 1].map(s => part(g, G('SyHand', () => new THREE.DodecahedronGeometry(0.5)), bark, s * 2.0, 2.2, 0.7));
  bossBase(g, 0x7aff4a);
  return g;
}
function buildIgnar() {
  const g = new THREE.Group(), rock = std(0x2a1a18, { emissive: 0xff4a10, emissiveIntensity: 0.3, roughness: 0.6 });
  for (const s of [-1, 1]) part(g, gaitGeometry('leg','IgLeg', () => new THREE.BoxGeometry(0.6, 1.4, 0.6)), rock, s * 0.55, 0.7, 0);
  part(g, G('IgTorso', () => new THREE.BoxGeometry(1.9, 1.6, 1.2)), rock, 0, 2.3, 0);
  part(g, G('IgCore', () => new THREE.SphereGeometry(0.35, 12, 10)), BM(0xffb030), 0, 2.4, 0.62);
  part(g, G('IgHead', () => new THREE.BoxGeometry(0.9, 0.75, 0.8)), rock, 0, 3.5, 0.1);
  g.userData.eyes = [-1, 1].map(s => part(g, G('IgEye', () => new THREE.SphereGeometry(0.11, 8, 8)), BM(0xffe060), s * 0.22, 3.55, 0.52));
  for (const s of [-1, 1]) part(g, G('IgSh', () => new THREE.DodecahedronGeometry(0.55)), rock, s * 1.2, 3.1, 0);
  g.userData.hands = [-1, 1].map(s => part(g, G('IgHand', () => new THREE.BoxGeometry(0.75, 0.75, 0.75)), rock, s * 1.6, 2.0, 0.4));
  bossBase(g, 0xff6a1a);
  return g;
}
function buildIxara() {
  const g = buildSpider(2.4, false, 0x2c2c44);
  const cry = std(0x8fe6ff, { emissive: 0x2a9aff, emissiveIntensity: 1.1, flatShading: true, roughness: 0.2 });
  for (let k = 0; k < 7; k++) { const a = (k / 7 - 0.5) * 2.4; const c = part(g, G('ixCry', () => new THREE.OctahedronGeometry(0.22)), cry, Math.sin(a) * 0.75, 2.2 + Math.cos(a) * 0.25, -1.1 + Math.cos(a) * 0.2); c.scale.set(1, 3, 1); c.rotation.z = -a * 0.4; }
  g.userData.eyes = [-1, 1].map(s => part(g, G('ixEye', () => new THREE.SphereGeometry(0.11, 8, 8)), BM(0xff3a5a), s * 0.2, 1.55, 1.15));
  for (const s of [-1, 1]) { const f = part(g, G('ixFang', () => new THREE.ConeGeometry(0.08, 0.4, 6)), std(0xf0f0ff), s * 0.14, 1.05, 1.18); f.rotation.x = Math.PI; }
  part(g, G('ixCrown', () => new THREE.TorusGeometry(0.42, 0.06, 6, 20)), BM(0xb070ff), 0, 1.85, 0.6).rotation.x = Math.PI / 2;
  g.userData.hands = [-1, 1].map(s => part(g, G('ixClaw', () => new THREE.ConeGeometry(0.22, 0.9, 6)), cry, s * 1.2, 2.2, 1.5));
  bossBase(g, 0x7fe0ff);
  return g;
}

function buildRuneShade() {
  const mesh=buildSkeleton(), veil=std(0x8075a9,{emissive:0x584c80,emissiveIntensity:.48,transparent:true,opacity:.25,depthWrite:false});
  mesh.traverse(o=>{if(o.isMesh && o.material.isMeshStandardMaterial){o.material=veil;o.castShadow=false;}});
  mesh.userData.veil=veil;
  return mesh;
}
const ETYPES = {
  runeShade:{name:'Sentinela do Véu',ai:'melee',hp:58,speed:3.9,r:.50,h:2.1,dmg:11,wind:.8,atkCd:1.5,build:buildRuneShade,color:0xa7a0ff},
  sk: { name: 'Esqueleto', ai: 'melee', hp: 42, speed: 3.7, r: 0.5, h: 2.1, dmg: 10, build: buildSkeleton, color: 0xe6dcc0 },
  cu: { name: 'Cultista', ai: 'ranged', hp: 32, speed: 3.1, r: 0.5, h: 2.2, dmg: 11, shot: { color: 0xc34aff, speed: 10.5, size: 0.32 }, build: buildCultist, color: 0xc34aff },
  br: { name: 'Ogro', ai: 'brute', hp: 190, speed: 2.3, r: 1.0, h: 3.3, dmg: 22, build: buildBrute, color: 0x9abf5a },
  fa: { name: 'Fagulha', ai: 'bomber', hp: 20, speed: 5.6, r: 0.45, h: 1.4, dmg: 16, build: buildSpark, color: 0xff7a2a, fire: true },
  lo: { name: 'Lobo Sombrio', ai: 'melee', hp: 34, speed: 5.3, r: 0.55, h: 1.7, dmg: 9, atkCd: 0.9, wind: 0.3, build: buildWolf, color: 0x8a7aaa },
  co: { name: 'Cogumelo Venenoso', ai: 'ranged', hp: 38, speed: 2.4, r: 0.55, h: 1.8, dmg: 9, shot: { color: 0x9aff4a, speed: 8, size: 0.36, poison: true }, build: buildMushroom, color: 0x9aff4a },
  en: { name: 'Ent Ancião', ai: 'brute', hp: 240, speed: 2.0, r: 1.1, h: 3.8, dmg: 24, build: buildEnt, color: 0x6a8a3a },
  va: { name: 'Vagalume Explosivo', ai: 'bomber', hp: 18, speed: 6.2, r: 0.4, h: 1.4, dmg: 15, build: buildFirefly, color: 0xd8ff4a },
  sa: { name: 'Salamandra', ai: 'melee', hp: 46, speed: 4.7, r: 0.55, h: 1.4, dmg: 12, atkCd: 1, build: buildSalamander, color: 0xff6a1a, fire: true },
  di: { name: 'Diabrete de Magma', ai: 'ranged', hp: 34, speed: 3.5, r: 0.45, h: 2, dmg: 12, shot: { color: 0xff6a1a, speed: 12, size: 0.3 }, build: buildImp, color: 0xff6a1a, fire: true },
  go: { name: 'Golem de Magma', ai: 'brute', hp: 290, speed: 2.0, r: 1.1, h: 3.6, dmg: 26, build: buildGolem, color: 0xff7a3a, fire: true },
  mo: { name: 'Morcego das Fendas', ai: 'melee', hp: 24, speed: 6.0, r: 0.45, h: 1.8, dmg: 8, atkCd: 0.8, wind: 0.25, fly: true, build: buildBat, color: 0x8a6aaa },
  ar: { name: 'Aranha de Cristal', ai: 'ranged', hp: 38, speed: 3.4, r: 0.6, h: 1.5, dmg: 10, shot: { color: 0xe8f4ff, speed: 11, size: 0.3, web: true }, build: () => buildSpider(1, true), color: 0x8fe6ff },
  sp: { name: 'Aranhiço', ai: 'melee', hp: 16, speed: 6.2, r: 0.4, h: 1, dmg: 6, atkCd: 0.7, wind: 0.25, build: () => buildSpider(0.55, false, 0x3a3a50), color: 0xb0b0d0 },
  tr: { name: 'Troll de Pedra', ai: 'brute', hp: 270, speed: 2.1, r: 1.1, h: 3.4, dmg: 24, build: buildTroll, color: 0x9a9aa0 },
  ci: { name: 'Cristal Instável', ai: 'bomber', hp: 20, speed: 5.8, r: 0.42, h: 1.6, dmg: 15, chill: true, build: buildWisp, color: 0x9ae8ff },
  vorhak: { name: 'Vorhak, o Guardião da Cripta', ai: 'boss', hp: 1300, speed: 1.9, r: 1.6, h: 5, build: buildBoss, color: 0x9a4aff, boss: 'vorhak' },
  ignar: { name: 'Ignar, o Titã da Forja', ai: 'boss', hp: 1750, speed: 2.0, r: 1.8, h: 5, build: buildIgnar, color: 0xff6a1a, boss: 'ignar', fire: true },
  ixara: { name: 'Ixara, a Rainha Tecelã', ai: 'boss', hp: 1850, speed: 2.3, r: 1.9, h: 4.2, build: buildIxara, color: 0x7fe0ff, boss: 'ixara' },
  sylvara: { name: 'Sylvara, a Árvore Corrompida', ai: 'boss', hp: 2100, speed: 1.0, r: 1.8, h: 6, build: buildSylvara, color: 0x7aff4a, boss: 'sylvara' }
};
const BOSSDEF = {
  vorhak: { pools: [['ring', 'slam', 'volley'], ['ring', 'slam', 'volley', 'summon', 'spiral'], ['ring', 'slam', 'volley', 'summon', 'spiral']], summon: ['sk', 'sk', 'fa'], c1: 0x5ff2ff, c2: 0xff5ac8, c3: 0xc34aff, keep: 4.5,
    intro: 'Vorhak: Quem ousa perturbar o sono do Guardião da Cripta?', p2: 'Vorhak: Ergam-se, meus servos! Defendam o seu rei!', p3: 'Vorhak: CHEGA! Esta cripta será o seu túmulo!', death: 'Vorhak: Impossível... a cripta... ruirá...', tip: 'Dica: fuja dos círculos vermelhos e use o escudo nos projéteis.' },
  ignar: { pools: [['meteors', 'ring', 'volley'], ['meteors', 'charge', 'ring', 'summon'], ['meteors', 'charge', 'spiral', 'summon', 'ring']], summon: ['sa', 'di', 'fa'], c1: 0xff7a2a, c2: 0xffb030, c3: 0xff4a10, keep: 4.5,
    intro: 'Ignar: Mais metal para a minha forja!', p2: 'Ignar: Criaturas do magma, ao trabalho!', p3: 'Ignar: VOU DERRETER ESTA SALA INTEIRA!', death: 'Ignar: O fogo... se apaga...', tip: 'Dica: os meteoros deixam lava no chão, e o titã avisa antes de investir.' },
  ixara: { pools: [['volley', 'webs', 'ring'], ['webs', 'slam', 'summon', 'volley'], ['spiral', 'webs', 'summon', 'charge', 'ring']], summon: ['sp', 'sp', 'sp', 'ci'], c1: 0x7fe0ff, c2: 0xe8f4ff, c3: 0xb070ff, keep: 5,
    intro: 'Ixara: Moscas na minha teia... e tão quentinhas.', p2: 'Ixara: Filhotes! O jantar chegou!', p3: 'Ixara: Vou tecer seus casulos com a luz do sol!', death: 'Ixara: Minha teia... rasgou...', tip: 'Dica: a teia no chão deixa vocês lentos. Os tiros brancos também.' },
  sylvara: { pools: [['ring', 'roots', 'spores'], ['ring', 'roots', 'spores', 'summon'], ['roots', 'spores', 'summon', 'ring', 'spiral']], summon: ['lo', 'lo', 'va'], c1: 0x9aff4a, c2: 0x9aff4a, c3: 0xff4ab0, keep: 8,
    intro: 'Sylvara: Esta floresta é minha. Suas cinzas vão alimentar minhas raízes.', p2: 'Sylvara: Matilha! Cacem os intrusos!', p3: 'Sylvara: Eu sou a floresta. E a floresta não morre!', death: 'Sylvara: As raízes... secam... a floresta... respira...', tip: 'Dica: as faixas verdes viram raízes. Saia delas e fuja das nuvens de veneno.' }
};
const isBoss = e => e.T.ai === 'boss';

