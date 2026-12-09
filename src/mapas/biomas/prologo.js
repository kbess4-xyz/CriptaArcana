/* ---------- Prólogo: O Templo do Véu (noite da vigília, no alto da colina) ---------- */
(() => {
  const TEMPLE_LIGHT = [0x9ab4f0, 0x2c2640, 0.82, 0xb8c8ff, 1.15, 0x0a1026];
  const TEMPLE_HALL = [0x7c82c8, 0x1c1228, 0.58, 0xb0a4ff, 0.72, 0x080a1a];
  const TEMPLE_FLAMES = [
    { k: 'arcana', n: 'Arcana', c: 0x5aa0ff, css: '#5aa0ff' },
    { k: 'furia', n: 'Fúria', c: 0xff6a3a, css: '#ff6a3a' },
    { k: 'vento', n: 'Vento', c: 0xd8b0ff, css: '#d8b0ff' },
    { k: 'terra', n: 'Terra', c: 0x8fd0ff, css: '#8fd0ff' }
  ];
  const VEIL = 0xb070ff, GOLD = 0xe0b84a, MASK = 0xf2eee6;

  /* posições do prólogo (células do mapa) */
  const TEMPLE_PRO = {
    circle: [50, 107.5],
    dummies: [[57.2, 105.2], [58.6, 108.6], [57.2, 112]],
    masterStart: [44.2, 108.4],
    arenaCenter: [50, 72],
    spawns: [[27.8, 64.8], [27.8, 72.2], [27.8, 79.6], [72.2, 64.8], [72.2, 72.2], [72.2, 79.6], [29.4, 57.2], [70.6, 57.2], [32, 86.2], [68, 86.2]],
    arautoSpawn: [50, 60.5]
  };

  /* ================= modelos ================= */
  const gold = () => std(GOLD, { metalness: 0.3, roughness: 0.4, emissive: 0x3a2808, emissiveIntensity: 0.45 });
  const maskMat = () => std(MASK, { roughness: 0.3, metalness: 0.05, emissive: 0x8a8498, emissiveIntensity: 0.55 });
  const HOOD = (r) => new THREE.SphereGeometry(r, 14, 10, Math.PI / 2 + 0.95, TAU - 1.9, 0, 1.95);
  function templeMask(g, x, y, z, s = 1, crack = false) {
    const m = part(g, G('veMask', () => new THREE.SphereGeometry(0.2, 16, 12)), maskMat(), x, y, z);
    m.scale.set(0.86 * s, 1.12 * s, 0.6 * s);
    if (crack) {
      const cm = BM(VEIL);
      const a = part(g, G('veCrA', () => new THREE.BoxGeometry(0.018, 0.16, 0.02)), cm, x + 0.03 * s, y + 0.07 * s, z + 0.115 * s); a.rotation.z = 0.5;
      const b = part(g, G('veCrB', () => new THREE.BoxGeometry(0.018, 0.14, 0.02)), cm, x - 0.01 * s, y - 0.06 * s, z + 0.118 * s); b.rotation.z = -0.4;
      a.castShadow = b.castShadow = false;
    }
    return m;
  }
  function templeBuildMascara() {
    const g = new THREE.Group(), robe = std(0x342048, { roughness: 0.85, emissive: 0x1a0a2a, emissiveIntensity: 0.5 }), dark = std(0x1a1026, { roughness: 0.95, side: THREE.DoubleSide });
    part(g, G('veMRobe', () => new THREE.ConeGeometry(0.52, 1.55, 12)), robe, 0, 0.78, 0);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const t = part(g, G('veMRag', () => new THREE.ConeGeometry(0.09, 0.35, 4)), dark, Math.sin(a) * 0.46, 0.12, Math.cos(a) * 0.46); t.rotation.x = Math.PI; }
    part(g, G('veMBody', () => new THREE.CylinderGeometry(0.26, 0.34, 0.55, 10)), robe, 0, 1.38, 0);
    part(g, G('veMSash', () => new THREE.TorusGeometry(0.31, 0.04, 6, 16)), BM(0x8a3ad8), 0, 1.15, 0).rotation.x = Math.PI / 2;
    part(g, G('veMHood', () => HOOD(0.3)), dark, 0, 1.72, -0.04);
    part(g, G('veMHoodT', () => new THREE.ConeGeometry(0.18, 0.4, 8)), dark, 0, 2.0, -0.12).rotation.x = -0.5;
    templeMask(g, 0, 1.68, 0.17);
    for (const s of [-1, 1]) { const a = part(g, G('veMArm', () => new THREE.CylinderGeometry(0.07, 0.11, 0.62, 6)), robe, s * 0.36, 1.3, 0.14); a.rotation.x = -0.8; a.rotation.z = s * 0.2; part(g, G('veMHand', () => new THREE.SphereGeometry(0.07, 8, 6)), maskMat(), s * 0.4, 1.12, 0.38); }
    const bl = part(g, G('veMBlade', () => new THREE.ConeGeometry(0.06, 0.7, 4)), std(0xd8d0e8, { metalness: 0.8, roughness: 0.25, emissive: 0x4a1a7a, emissiveIntensity: 0.5 }), 0.42, 1.12, 0.72); bl.rotation.x = Math.PI / 2; bl.scale.set(1, 1, 0.35);
    return g;
  }
  function templeBuildLamina() {
    const g = new THREE.Group(), leather = std(0x2c2238, { roughness: 0.8, emissive: 0x140820, emissiveIntensity: 0.5 }), cloth = std(0x4a2468, { roughness: 0.9, side: THREE.DoubleSide, emissive: 0x1a0830, emissiveIntensity: 0.5 });
    for (const s of [-1, 1]) {
      const l = part(g, gaitGeometry('leg','veLLeg', () => new THREE.CylinderGeometry(0.08, 0.1, 0.75, 6)), leather, s * 0.17, 0.4, 0); l.rotation.z = s * 0.12;
      part(g, gaitGeometry('foot','veLBoot', () => new THREE.BoxGeometry(0.16, 0.12, 0.3)), std(0x120a18), s * 0.2, 0.06, 0.05);
    }
    const t = part(g, G('veLTorso', () => new THREE.CylinderGeometry(0.22, 0.17, 0.62, 8)), leather, 0, 1.08, 0.06); t.rotation.x = 0.35;
    part(g, G('veLBelt', () => new THREE.TorusGeometry(0.19, 0.035, 6, 14)), BM(0x8a3ad8), 0, 0.8, 0).rotation.x = Math.PI / 2;
    part(g, G('veLHood', () => HOOD(0.22)), cloth, 0, 1.52, 0.1);
    templeMask(g, 0, 1.48, 0.26, 0.85);
    const sc = part(g, G('veLScarf', () => new THREE.BoxGeometry(0.16, 0.04, 0.8)), cloth, 0.06, 1.36, -0.38); sc.rotation.x = -0.35; sc.rotation.y = 0.25;
    const bm = std(0xe0d0ff, { metalness: 0.7, roughness: 0.2, emissive: 0x7a3ae0, emissiveIntensity: 0.9 });
    for (const s of [-1, 1]) {
      const a = part(g, G('veLArm', () => new THREE.CylinderGeometry(0.06, 0.07, 0.6, 6)), leather, s * 0.3, 1.12, 0.2); a.rotation.x = -1.0; a.rotation.z = s * 0.35;
      const b = part(g, G('veLBl', () => new THREE.BoxGeometry(0.04, 0.06, 0.85)), bm, s * 0.45, 0.95, 0.62); b.rotation.y = s * 0.35; b.rotation.x = 0.25;
    }
    return g;
  }
  function templeBuildVidente() {
    const g = new THREE.Group(), robe = std(0x2c1a46, { roughness: 0.85 }), trim = std(0xc8c0d8, { metalness: 0.5, roughness: 0.35 });
    part(g, G('veVRobe', () => new THREE.ConeGeometry(0.55, 1.75, 14)), robe, 0, 0.88, 0);
    part(g, G('veVHem', () => new THREE.TorusGeometry(0.5, 0.03, 6, 20)), trim, 0, 0.1, 0).rotation.x = Math.PI / 2;
    part(g, G('veVStripe', () => new THREE.BoxGeometry(0.12, 1.5, 0.04)), trim, 0, 0.9, 0.3).rotation.x = -0.3;
    part(g, G('veVBody', () => new THREE.CylinderGeometry(0.24, 0.32, 0.55, 10)), robe, 0, 1.55, 0);
    part(g, G('veVHood', () => new THREE.ConeGeometry(0.3, 0.95, 10)), std(0x1a0e2a, { roughness: 0.9 }), 0, 2.2, -0.06);
    templeMask(g, 0, 1.9, 0.12, 1.05, true);
    const eye = part(g, G('veVEye', () => new THREE.OctahedronGeometry(0.04)), BM(0xe0b0ff), 0, 2.02, 0.25); eye.scale.set(0.6, 1.6, 0.6);
    for (const s of [-1, 1]) { const a = part(g, G('veVArm', () => new THREE.CylinderGeometry(0.07, 0.12, 0.6, 6)), robe, s * 0.3, 1.38, 0.2); a.rotation.x = -1.0; a.rotation.z = -s * 0.35; }
    const orb = part(g, G('veVOrb', () => new THREE.SphereGeometry(0.15, 12, 10)), BM(0xc070ff), 0, 1.15, 0.5);
    const ring = part(orb, G('veVRing', () => new THREE.TorusGeometry(0.26, 0.02, 6, 24)), BM(0xe8c8ff), 0, 0, 0); ring.rotation.x = 1.2; ring.castShadow = false;
    g.userData.orb = orb;
    return g;
  }
  function templeBuildMaster() {
    const g = new THREE.Group(), white = std(0xf0ece2, { roughness: 0.75 }), cream = std(0xdcd4c0, { roughness: 0.8 }), gd = gold();
    const skin = std(0xeec4a0, { roughness: 0.7, emissive: 0x3a2010, emissiveIntensity: 0.35 }), hair = std(0xf4f2ee, { roughness: 0.6, emissive: 0x302c28, emissiveIntensity: 0.3 });
    for (const side of [-1,1]) {
      part(g,gaitGeometry('leg','masterLeg',()=>new THREE.CylinderGeometry(.10,.11,.70,9)),cream,side*.17,.4,0);
      part(g,gaitGeometry('foot','masterBoot',()=>new THREE.BoxGeometry(.22,.14,.32)),std(0x65503a),side*.17,.07,.04);
    }
    part(g, G('teMRobe', () => new THREE.ConeGeometry(0.6, 1.22, 18)), white, 0, .90, 0);
    part(g, G('teMHem', () => new THREE.TorusGeometry(0.56, 0.035, 6, 24)), gd, 0, .31, 0).rotation.x = Math.PI / 2;
    part(g, G('teMHem2', () => new THREE.TorusGeometry(0.47, 0.025, 6, 24)), gd, 0, .53, 0).rotation.x = Math.PI / 2;
    const tab = part(g, G('teMTab', () => new THREE.BoxGeometry(0.3, 1.25, 0.04)), gd, 0, 0.82, 0.33); tab.rotation.x = -0.36;
    part(g, G('teMTabIn', () => new THREE.BoxGeometry(0.2, 1.1, 0.045)), std(0xf8f4ea), 0, 0.84, 0.335).rotation.x = -0.36;
    part(g, G('teMTorso', () => new THREE.CylinderGeometry(0.3, 0.42, 0.72, 14)), white, 0, 1.55, 0);
    part(g, G('teMSash', () => new THREE.TorusGeometry(0.37, 0.06, 8, 18)), gd, 0, 1.24, 0).rotation.x = Math.PI / 2;
    const stole = part(g, G('teMStole', () => new THREE.TorusGeometry(0.3, 0.06, 8, 18)), gd, 0, 1.8, -0.02); stole.rotation.x = Math.PI / 2 + 0.35;
    for (const s of [-1, 1]) {
      const sl = part(g, G('teMSleeve', () => new THREE.ConeGeometry(0.2, 0.75, 10)), cream, s * 0.43, 1.42, 0.12); sl.rotation.set(-0.55, 0, s * 0.35);
      part(g, G('teMCuff', () => new THREE.TorusGeometry(0.15, 0.03, 6, 14)), gd, s * 0.5, 1.12, 0.3).rotation.x = 1.0;
      part(g, G('teMHand', () => new THREE.SphereGeometry(0.08, 8, 6)), skin, s * 0.5, 1.08, 0.36);
    }
    part(g, G('teMHead', () => new THREE.SphereGeometry(0.22, 16, 12)), skin, 0, 2.06, 0.02);
    part(g, G('teMHairB', () => new THREE.SphereGeometry(0.228, 14, 10, Math.PI, Math.PI, 0.75, 1.6)), hair, 0, 2.06, 0.0);
    part(g, G('teMHairL', () => new THREE.BoxGeometry(0.34, 0.5, 0.12)), hair, 0, 1.78, -0.16);
    const beard = part(g, G('teMBeard', () => new THREE.ConeGeometry(0.17, 0.8, 10)), hair, 0, 1.6, 0.31); beard.rotation.x = Math.PI - 0.18;
    part(g, G('teMChin', () => new THREE.SphereGeometry(0.15, 10, 8)), hair, 0, 1.95, 0.15).scale.set(1, 0.8, 0.9);
    for (const s of [-1, 1]) {
      const mu = part(g, G('teMMust', () => new THREE.ConeGeometry(0.035, 0.22, 6)), hair, s * 0.08, 1.99, 0.25); mu.rotation.z = s * 2.1;
      const br = part(g, G('teMBrow', () => new THREE.BoxGeometry(0.1, 0.03, 0.04)), hair, s * 0.08, 2.12, 0.2); br.rotation.z = -s * 0.25;
      part(g, G('teMEye', () => new THREE.SphereGeometry(0.022, 6, 6)), BM(0x2a2018), s * 0.075, 2.08, 0.21);
    }
    part(g, G('teMMark', () => new THREE.OctahedronGeometry(0.03)), BM(0xffe6a0), 0, 2.17, 0.22);
    // cajado com chama branca
    const wood = std(0x6a4a30, { roughness: 0.7 });
    part(g, G('teMStaff', () => new THREE.CylinderGeometry(0.035, 0.045, 2.45, 8)), wood, 0.52, 1.2, 0.38);
    part(g, G('teMStaffR', () => new THREE.TorusGeometry(0.12, 0.025, 6, 16)), gd, 0.52, 2.5, 0.38);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const p = part(g, G('teMProng', () => new THREE.ConeGeometry(0.025, 0.24, 5)), gd, 0.52 + Math.sin(a) * 0.11, 2.6, 0.38 + Math.cos(a) * 0.11); p.rotation.set(Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4); }
    const top = part(g, G('teMFlame', () => new THREE.SphereGeometry(0.1, 12, 10)), BM(0xffffff), 0.52, 2.64, 0.38); top.castShadow = false;
    const f1 = part(top, G('teMFl1', () => new THREE.ConeGeometry(0.09, 0.32, 8)), BM(0xfff2d0), 0, 0.14, 0); f1.castShadow = false;
    const f2 = part(top, G('teMFl2', () => new THREE.SphereGeometry(0.17, 10, 8)), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.28, depthWrite: false, toneMapped: false }), 0, 0.05, 0); f2.castShadow = false;
    g.userData.staff = top;
    return g;
  }
  function templeBuildArauto() {
    const g = new THREE.Group();
    const robe = std(0x22142e, { roughness: 0.9, emissive: 0x0e0618, emissiveIntensity: 0.5 }), robe2 = std(0x341a52, { roughness: 0.85, emissive: 0x2a0c50, emissiveIntensity: 0.55 });
    const dark = std(0x120a1a, { roughness: 0.95, side: THREE.DoubleSide }), edge = BM(0x9a50ff);
    part(g, G('veARobe', () => new THREE.ConeGeometry(0.95, 2.3, 18)), robe, 0, 1.15, 0);
    part(g, G('veARobe2', () => new THREE.ConeGeometry(0.75, 1.9, 16, 1, true)), robe2, 0, 1.25, 0.08);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, len = 0.4 + (i % 3) * 0.18;
      const t = part(g, G('veARag' + (i % 3), () => new THREE.ConeGeometry(0.15, len, 4)), i % 2 ? robe : robe2, Math.sin(a) * 0.86, len / 2 - 0.08, Math.cos(a) * 0.86); t.rotation.set(Math.PI + Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25);
    }
    part(g, G('veAHem', () => new THREE.TorusGeometry(0.88, 0.025, 6, 30)), edge, 0, 0.2, 0).rotation.x = Math.PI / 2;
    part(g, G('veATorso', () => new THREE.CylinderGeometry(0.42, 0.6, 0.95, 14)), robe, 0, 2.35, 0);
    part(g, G('veABelt', () => new THREE.TorusGeometry(0.58, 0.05, 6, 20)), std(0x3a2a50, { metalness: 0.6, roughness: 0.3 }), 0, 1.9, 0).rotation.x = Math.PI / 2;
    part(g, G('veAGem', () => new THREE.OctahedronGeometry(0.1)), edge, 0, 1.9, 0.6);
    for (const s of [-1, 1]) {
      part(g, G('veAPaul', () => new THREE.SphereGeometry(0.3, 10, 8, 0, TAU, 0, Math.PI / 2)), dark, s * 0.5, 2.72, 0);
      for (let k = 0; k < 3; k++) { const sp = part(g, G('veAPSp', () => new THREE.ConeGeometry(0.05, 0.32, 5)), edge, s * (0.42 + k * 0.1), 2.95 - k * 0.04, -0.05 + k * 0.05); sp.rotation.z = -s * (0.5 + k * 0.25); sp.castShadow = false; }
      const arm = part(g, G('veAArm', () => new THREE.CylinderGeometry(0.11, 0.17, 1.0, 8)), robe2, s * 0.72, 2.2, 0.15); arm.rotation.set(-0.5, 0, s * 0.35);
    }
    part(g, G('veAHood', () => HOOD(0.42)), dark, 0, 2.98, -0.06);
    const hp = part(g, G('veAHoodP', () => new THREE.ConeGeometry(0.28, 0.6, 10)), dark, 0, 3.28, -0.22); hp.rotation.x = -0.7;
    const mask = templeMask(g, 0, 2.95, 0.24, 1.55);
    mask.scale.set(1.3, 1.75, 0.85);
    // rachaduras da máscara: linhas finas, algumas brilham
    const crk = std(0x0a0610), crkG = BM(0xc080ff);
    for (const [x, y, rz, l, glow] of [[0.07, 3.1, 0.5, 0.2, true], [0.11, 2.96, -0.3, 0.16, false], [0.05, 2.82, 0.7, 0.14, true], [-0.08, 3.05, -0.6, 0.12, false]]) {
      const c = part(g, G('veACr' + l, () => new THREE.BoxGeometry(0.018, l, 0.02)), glow ? crkG : crk, x, y, 0.37 - Math.abs(x) * 0.4); c.rotation.z = rz; c.castShadow = false;
    }
    // coroa de espinhos
    part(g, G('veACrown', () => new THREE.TorusGeometry(0.3, 0.04, 6, 20)), dark, 0, 3.24, 0.02).rotation.x = Math.PI / 2 - 0.15;
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU, h = i % 2 ? 0.26 : 0.4;
      const t = part(g, G('veAThorn' + h, () => new THREE.ConeGeometry(0.035, h, 5)), BM(i % 2 ? 0x9a50ff : 0xd8a8ff), Math.sin(a) * 0.3, 3.26 + h / 2, Math.cos(a) * 0.3 + 0.02);
      t.rotation.set(Math.cos(a) * 0.45, 0, -Math.sin(a) * 0.45); t.castShadow = false;
    }
    // foice de sombra
    const shaft = part(g, G('veAShaft', () => new THREE.CylinderGeometry(0.045, 0.05, 3.2, 8)), std(0x1a1222, { metalness: 0.5, roughness: 0.4 }), 1.05, 1.75, 0.45); shaft.rotation.z = -0.08;
    const blade = new THREE.Mesh(G('veABlade', () => {
      const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.9, 0.55, 1.75, -0.35); s.quadraticCurveTo(1.0, 0.12, 0, -0.28); s.lineTo(0, 0);
      return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
    }), std(0x1a0a2a, { emissive: 0x6a20d0, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.25, side: THREE.DoubleSide }));
    blade.position.set(1.12, 3.28, 0.45); blade.rotation.y = -Math.PI / 2 + 0.25; blade.castShadow = true; g.add(blade);
    const bEdge = new THREE.Mesh(G('veABEdge', () => { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.9, 0.55, 0), new THREE.Vector3(1.75, -0.35, 0)); return new THREE.TubeGeometry(c, 16, 0.025, 5, false); }), BM(0xd8a8ff));
    bEdge.position.copy(blade.position); bEdge.rotation.copy(blade.rotation); g.add(bEdge);
    const handM = std(0xe8e4ee, { roughness: 0.4, emissive: 0x3a2a50, emissiveIntensity: 0.3 });
    g.userData.hands = [-1, 1].map(s => part(g, G('veAHand', () => new THREE.SphereGeometry(0.16, 10, 8)), handM, s * 1.0, 1.75, 0.5));
    g.userData.eyes = [];
    bossBase(g, VEIL);
    return g;
  }
  function templeBuildDummy() {
    const g = new THREE.Group(), wood = std(0x6a4a2e, { roughness: 0.85 }), straw = std(0xd8b464, { roughness: 1, flatShading: true }), rope = std(0x8a6a3a);
    part(g, G('teDBase', () => new THREE.CylinderGeometry(0.32, 0.4, 0.16, 8)), std(0x5a5450), 0, 0.08, 0);
    part(g, G('teDPost', () => new THREE.CylinderGeometry(0.06, 0.07, 1.9, 6)), wood, 0, 0.95, 0);
    part(g, G('teDBody', () => new THREE.CylinderGeometry(0.26, 0.3, 0.8, 9)), straw, 0, 1.15, 0);
    part(g, G('teDArms', () => new THREE.CylinderGeometry(0.07, 0.07, 1.25, 6)), straw, 0, 1.42, 0).rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) { const t = part(g, G('teDTuft', () => new THREE.ConeGeometry(0.1, 0.24, 6)), straw, s * 0.68, 1.42, 0); t.rotation.z = s * Math.PI / 2; }
    for (const y of [0.88, 1.32]) part(g, G('teDRope', () => new THREE.TorusGeometry(0.28, 0.025, 5, 14)), rope, 0, y, 0).rotation.x = Math.PI / 2;
    part(g, G('teDHead', () => new THREE.SphereGeometry(0.21, 10, 8)), straw, 0, 1.78, 0);
    part(g, G('teDTop', () => new THREE.ConeGeometry(0.12, 0.2, 6)), straw, 0, 2.0, 0);
    part(g, G('teDTarget', () => new THREE.CircleGeometry(0.15, 16)), std(0xb02a20, { roughness: 0.9 }), 0, 1.2, 0.29);
    part(g, G('teDTarget2', () => new THREE.CircleGeometry(0.06, 12)), std(0xf0e6c8), 0, 1.2, 0.295);
    return g;
  }

  /* ================= texturas ================= */
  function templeFloorTex() {
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#58544e'; g.fillRect(0, 0, w, h);
      const rows = 4, rh = h / rows;
      for (let r = 0; r < rows; r++) {
        let x = rand(-60, 0);
        const y0 = r * rh;
        while (x < w) {
          const sw = rand(100, 190), L = rand(64, 76), hu = rand(30, 44), sa = rand(6, 13);
          for (const ox of [0, -w]) {
            const x0 = x + ox + 3, ww = sw - 6, yy = y0 + 3, hh = rh - 6;
            if (x0 + ww < 0 || x0 > w) continue;
            const gr = g.createLinearGradient(x0, yy, x0 + ww, yy + hh); gr.addColorStop(0, `hsl(${hu},${sa}%,${L + 3}%)`); gr.addColorStop(1, `hsl(${hu - 4},${sa}%,${L - 5}%)`);
            g.fillStyle = gr; g.fillRect(x0, yy, ww, hh);
            for (let i = 0; i < 55; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,250,240'},${rand(0.02, 0.07)})`; g.fillRect(x0 + rand(0, ww - 5), yy + rand(0, hh - 5), rand(2, 7), rand(2, 7)); }
            g.fillStyle = 'rgba(255,250,235,0.22)'; g.fillRect(x0, yy, ww, 3); g.fillRect(x0, yy, 3, hh);
            g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x0, yy + hh - 3, ww, 3); g.fillRect(x0 + ww - 3, yy, 3, hh);
            if (Math.random() < 0.35) { g.strokeStyle = 'rgba(40,34,30,0.55)'; g.lineWidth = rand(0.8, 1.6); g.beginPath(); let px = x0 + rand(10, ww - 10), py = yy + 2; g.moveTo(px, py); for (let k = 0; k < 5; k++) { px += rand(-14, 14); py += hh / 5; g.lineTo(clamp(px, x0, x0 + ww), py); } g.stroke(); }
          }
          x += sw;
        }
      }
      for (let i = 0; i < 40; i++) { g.fillStyle = `hsla(${rand(90, 130)},30%,${rand(24, 34)}%,0.5)`; const r = Math.floor(rand(0, 5)); g.beginPath(); g.ellipse(rand(0, w), r * rh + rand(-2, 2), rand(6, 22), rand(2, 4), 0, 0, TAU); g.fill(); }
    });
  }
  function templeWallTex() {
    return canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#4a4650'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 3; r++) for (let i = -1; i < 3; i++) {
        const x = i * 64 + (r % 2) * 32 + 2, y = r * 43 + 2;
        g.fillStyle = `hsl(${rand(30, 44)},${rand(6, 12)}%,${rand(60, 72)}%)`; g.fillRect(x, y, 60, 39);
        g.fillStyle = 'rgba(255,250,240,.2)'; g.fillRect(x, y, 60, 3);
        g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x, y + 35, 60, 4);
        for (let k = 0; k < 20; k++) { g.fillStyle = `rgba(0,0,0,${rand(0.03, 0.09)})`; g.fillRect(x + rand(0, 56), y + rand(0, 35), 3, 3); }
      }
    });
  }
  function templeRuneTex() {
    return canvasTex(512, 512, (g, w) => {
      const c = w / 2; g.clearRect(0, 0, w, w);
      g.shadowColor = 'rgba(255,220,150,0.9)'; g.shadowBlur = 10;
      g.strokeStyle = 'rgba(255,230,170,0.95)';
      for (const [r, lw] of [[244, 5], [226, 2.5], [176, 3], [100, 2.5]]) { g.lineWidth = lw; g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke(); }
      g.lineWidth = 3;
      for (let k = 0; k < 32; k++) {
        const a = k / 32 * TAU; g.save(); g.translate(c + Math.cos(a) * 201, c + Math.sin(a) * 201); g.rotate(a + Math.PI / 2);
        g.beginPath(); const n = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) { const x0 = rand(-8, 8), y0 = rand(-9, 9); g.moveTo(x0, y0); g.lineTo(x0 + rand(-9, 9), y0 + rand(-9, 9)); }
        if (Math.random() < 0.4) { g.moveTo(5, 0); g.arc(0, 0, 5, 0, TAU); }
        g.stroke(); g.restore();
      }
      // estrela do selo
      g.lineWidth = 2.5; g.beginPath();
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU - Math.PI / 2, r = k % 2 ? 70 : 172; const x = c + Math.cos(a) * r, y = c + Math.sin(a) * r; if (k) g.lineTo(x, y); else g.moveTo(x, y); }
      g.closePath(); g.stroke();
      // quatro chamas nos pontos cardeais
      TEMPLE_FLAMES.forEach((f, i) => {
        const a = i / 4 * TAU - Math.PI / 2, x = c + Math.cos(a) * 138, y = c + Math.sin(a) * 138;
        g.shadowColor = f.css; g.shadowBlur = 16; g.fillStyle = f.css;
        g.beginPath(); g.moveTo(x, y - 20); g.quadraticCurveTo(x + 14, y - 2, x + 9, y + 10); g.quadraticCurveTo(x, y + 18, x - 9, y + 10); g.quadraticCurveTo(x - 14, y - 2, x, y - 20); g.fill();
        g.strokeStyle = f.css; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 27, 0, TAU); g.stroke();
      });
      g.shadowColor = 'rgba(255,240,200,1)'; g.fillStyle = 'rgba(255,244,214,0.95)'; g.beginPath(); g.arc(c, c, 14, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,230,170,0.9)'; g.lineWidth = 2; g.beginPath(); g.arc(c, c, 34, 0, TAU); g.stroke();
    });
  }
  function templeSealTex() {
    const draw = glow => (g, w) => {
      const c = w / 2;
      g.fillStyle = glow ? '#000' : '#5a5462'; g.fillRect(0, 0, w, w);
      if (!glow) {
        g.fillStyle = '#1a1c2e'; g.beginPath(); g.arc(c, c, 250, 0, TAU); g.fill();
        for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${rand(0.02, 0.06)})`; g.fillRect(rand(0, w), rand(0, w), rand(2, 6), rand(2, 6)); }
      }
      const goldC = glow ? 'rgba(120,90,30,1)' : '#d8b058';
      g.strokeStyle = goldC; g.lineWidth = 7; g.beginPath(); g.arc(c, c, 244, 0, TAU); g.stroke();
      g.lineWidth = 3; g.beginPath(); g.arc(c, c, 222, 0, TAU); g.stroke(); g.beginPath(); g.arc(c, c, 120, 0, TAU); g.stroke();
      for (let k = 0; k < 48; k++) { const a = k / 48 * TAU; g.fillStyle = goldC; g.beginPath(); g.arc(c + Math.cos(a) * 233, c + Math.sin(a) * 233, 3.2, 0, TAU); g.fill(); }
      TEMPLE_FLAMES.forEach((f, i) => {
        const a0 = i / 4 * TAU - Math.PI / 2 - Math.PI / 4;
        if (!glow) { g.fillStyle = f.css + '33'; g.beginPath(); g.moveTo(c, c); g.arc(c, c, 215, a0 + 0.05, a0 + Math.PI / 2 - 0.05); g.closePath(); g.fill(); }
        const a = a0 + Math.PI / 4, x = c + Math.cos(a) * 170, y = c + Math.sin(a) * 170;
        g.fillStyle = f.css; g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x + 22, y - 4, x + 14, y + 16); g.quadraticCurveTo(x, y + 28, x - 14, y + 16); g.quadraticCurveTo(x - 22, y - 4, x, y - 30); g.fill();
        g.fillStyle = glow ? '#fff' : '#fff8e8'; g.beginPath(); g.ellipse(x, y + 6, 5, 9, 0, 0, TAU); g.fill();
      });
      g.strokeStyle = goldC; g.lineWidth = 4; g.beginPath();
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU - Math.PI / 2 - Math.PI / 4, r = k % 2 ? 46 : 214; const x = c + Math.cos(a) * r, y = c + Math.sin(a) * r; if (k) g.lineTo(x, y); else g.moveTo(x, y); }
      g.closePath(); g.stroke();
      // o Véu: um olho fechado no centro
      g.fillStyle = glow ? 'rgba(150,90,255,1)' : '#e8e0f4'; g.beginPath(); g.ellipse(c, c, 46, 26, 0, 0, TAU); g.fill();
      g.strokeStyle = glow ? '#000' : '#2a1a3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(c - 34, c); g.quadraticCurveTo(c, c + 16, c + 34, c); g.stroke();
      for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(c + k * 12, c + 9 - Math.abs(k) * 2); g.lineTo(c + k * 14, c + 18 - Math.abs(k) * 2); g.stroke(); }
    };
    return { map: canvasTex(512, 512, draw(false)), emap: canvasTex(512, 512, draw(true)) };
  }
  function templeTapTex(f) {
    return canvasTex(128, 256, (g, w, h) => {
      g.fillStyle = '#1e1a3a'; g.fillRect(0, 0, w, h - 16);
      for (let y = 0; y < h - 16; y += 4) { g.fillStyle = `rgba(255,255,255,${rand(0.01, 0.04)})`; g.fillRect(0, y, w, 2); }
      g.strokeStyle = '#d8b058'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 28);
      g.lineWidth = 2; g.strokeRect(14, 14, w - 28, h - 44);
      const x = w / 2, y = 112;
      g.fillStyle = f.css; g.shadowColor = f.css; g.shadowBlur = 14;
      g.beginPath(); g.moveTo(x, y - 48); g.quadraticCurveTo(x + 34, y - 6, x + 22, y + 28); g.quadraticCurveTo(x, y + 46, x - 22, y + 28); g.quadraticCurveTo(x - 34, y - 6, x, y - 48); g.fill();
      g.shadowBlur = 0; g.fillStyle = '#fff8e8'; g.beginPath(); g.ellipse(x, y + 14, 8, 15, 0, 0, TAU); g.fill();
      g.strokeStyle = '#d8b058'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 52, 0, TAU); g.stroke();
      for (let k = 0; k < 4; k++) { g.fillStyle = '#d8b058'; g.fillRect(x - 30 + k * 18, 196, 6, 6); }
      for (let i = 0; i < 9; i++) { g.fillStyle = '#d8b058'; g.beginPath(); g.moveTo(8 + i * 14, h - 18); g.lineTo(15 + i * 14, h - 1); g.lineTo(22 + i * 14, h - 18); g.fill(); }
    });
  }
  function templeVeilTex() {
    return canvasTex(256, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(240,230,255,0.85)'); gr.addColorStop(0.7, 'rgba(200,170,255,0.55)'); gr.addColorStop(1, 'rgba(160,110,255,0.15)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 8) { g.fillStyle = `rgba(${x % 16 ? '255,255,255' : '60,30,110'},${rand(0.05, 0.16)})`; g.fillRect(x, 0, rand(2, 5), h); }
      g.strokeStyle = 'rgba(255,230,160,0.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 6); g.lineTo(w, 6); g.stroke();
      g.strokeStyle = 'rgba(255,240,200,0.55)'; g.lineWidth = 2; g.beginPath(); g.ellipse(w / 2, h * 0.42, 34, 18, 0, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(w / 2 - 30, h * 0.42); g.quadraticCurveTo(w / 2, h * 0.42 + 12, w / 2 + 30, h * 0.42); g.stroke();
    });
  }
  function templeCarpetTex() {
    return canvasTex(64, 256, (g, w, h) => {
      g.fillStyle = '#6a1420'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(0,0,0,${rand(0.02, 0.08)})`; g.fillRect(0, y, w, 1); }
      g.fillStyle = '#c89a40'; g.fillRect(4, 0, 4, h); g.fillRect(w - 8, 0, 4, h);
      g.fillStyle = '#2a0a10'; g.fillRect(0, 0, 4, h); g.fillRect(w - 4, 0, 4, h);
      for (let y = 16; y < h; y += 32) { g.fillStyle = '#c89a40'; g.beginPath(); g.moveTo(w / 2, y - 8); g.lineTo(w / 2 + 8, y); g.lineTo(w / 2, y + 8); g.lineTo(w / 2 - 8, y); g.fill(); g.fillStyle = '#8a2a30'; g.beginPath(); g.arc(w / 2, y, 3, 0, TAU); g.fill(); }
    }, 1, 6);
  }
  function templeGrassTex() {
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#26362e'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1600; i++) { g.strokeStyle = `hsl(${rand(120, 170)},${rand(18, 32)}%,${rand(14, 30)}%)`; g.lineWidth = 1.2; const x = rand(0, w), y = rand(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand(-2, 2), y - rand(3, 8)); g.stroke(); }
      for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(0,0,0,${rand(0.05, 0.12)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(10, 30), rand(6, 18), 0, 0, TAU); g.fill(); }
      for (let i = 0; i < 30; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,190,220,.8)' : 'rgba(230,230,255,.7)'; g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(0.8, 1.6), 0, TAU); g.fill(); }
    });
  }
  function templeCloudTex() {
    return canvasTex(512, 512, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) {
        const x = rand(0, w), y = rand(0, h), r = rand(30, 90);
        for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
          const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, `rgba(200,210,255,${rand(0.08, 0.2)})`); gr.addColorStop(1, 'rgba(200,210,255,0)');
          g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
        }
      }
    });
  }
  function templeCrackTex() {
    return canvasTex(128, 128, (g, w) => {
      g.clearRect(0, 0, w, w); const c = w / 2;
      const gr = g.createRadialGradient(c, c, 0, c, c, 60); gr.addColorStop(0, 'rgba(150,70,255,0.55)'); gr.addColorStop(1, 'rgba(150,70,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
      g.strokeStyle = 'rgba(225,180,255,1)'; g.shadowColor = '#a050ff'; g.shadowBlur = 8; g.lineCap = 'round';
      for (let b = 0; b < 6; b++) { let x = c, y = c, a = b / 6 * TAU + rand(-0.3, 0.3); g.lineWidth = 3.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += Math.cos(a) * 9; y += Math.sin(a) * 9; a += rand(-0.6, 0.6); g.lineTo(x, y); } g.stroke(); }
    });
  }
  function templeGlassTex() {
    return canvasTex(64, 128, (g, w, h) => {
      g.fillStyle = 'rgba(30,10,50,1)'; g.fillRect(0, 0, w, h);
      const gr = g.createRadialGradient(w / 2, h * 0.55, 4, w / 2, h * 0.55, 60); gr.addColorStop(0, 'rgba(210,150,255,1)'); gr.addColorStop(1, 'rgba(90,30,170,1)'); g.fillStyle = gr; g.fillRect(4, 4, w - 8, h - 8);
      g.fillStyle = 'rgba(120,150,200,0.85)';
      for (let i = 0; i < 7; i++) { g.beginPath(); const x = rand(0, w), y = rand(0, h); g.moveTo(x, y); g.lineTo(x + rand(-16, 16), y + rand(10, 30)); g.lineTo(x + rand(-10, 10), y + rand(-10, 10)); g.fill(); }
      g.strokeStyle = 'rgba(20,10,30,1)'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    });
  }

  /* ================= chamas instanciadas (cor por instância, tremulam) ================= */
  let templeHaloT = null;
  function templeFlames(list) {
    const n = list.length;
    const outer = new THREE.InstancedMesh(G('teFlO', () => new THREE.ConeGeometry(0.3, 1, 9)), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, toneMapped: false }), n);
    const inner = new THREE.InstancedMesh(G('teFlI', () => new THREE.ConeGeometry(0.15, 1, 7)), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), n);
    const c = new THREE.Color();
    list.forEach((f, i) => { outer.setColorAt(i, c.set(f.c)); inner.setColorAt(i, c.set(f.c).lerp(new THREE.Color(0xffffff), 0.65)); });
    outer.castShadow = inner.castShadow = false; roomGroup.add(outer); roomGroup.add(inner);
    const haloT = templeHaloT || (templeHaloT = canvasTex(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }));
    haloT.userData.keep = true;
    const halos = list.map(f => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, color: f.c, transparent: true, opacity: f.big ? 0.75 : 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); sp.position.set(f.x, f.y + f.s * 0.45, f.z); roomGroup.add(sp); return sp; });
    const upd = t => {
      list.forEach((f, i) => {
        const k = 1 + 0.16 * Math.sin(t * 9 + i * 1.7) + 0.08 * Math.sin(t * 23 + i * 3.1);
        dummy.position.set(f.x, f.y + f.s * 0.5 * k, f.z); dummy.rotation.set(0, t * 0.8 + i, 0.04 * Math.sin(t * 5 + i)); dummy.scale.set(f.s, f.s * k * 1.05, f.s); dummy.updateMatrix(); outer.setMatrixAt(i, dummy.matrix);
        dummy.position.y = f.y + f.s * 0.32 * k; dummy.scale.set(f.s, f.s * 0.62 * k, f.s); dummy.updateMatrix(); inner.setMatrixAt(i, dummy.matrix);
      });
      outer.instanceMatrix.needsUpdate = true; inner.instanceMatrix.needsUpdate = true;
      halos.forEach((h, i) => { const f = list[i]; h.scale.setScalar(f.s * (f.big ? 3.4 : 2.6) * (1 + 0.08 * Math.sin(t * 7 + i * 2.3))); });
    };
    upd(0);
    return upd;
  }

  /* ================= registro ================= */
  const def = {
    key: 'temple', name: 'O Templo do Véu', sub: 'Esta noite, as quatro chamas se reúnem',
    boss: null, bossReward: null,
    light: TEMPLE_LIGHT, spawnC: VEIL, gateC: 0xffd27a,
    heroLines: {
      kael: 'O templo nunca brilhou assim. Algo grande vai acontecer.',
      nyra: 'Quatro chamas num lugar só. Dá para sentir no ar.',
      lira: 'As cerejeiras floresceram cedo. Dizem que é presságio.',
      toran: 'Bonecos de palha de novo? Eu queria algo que revidasse.'
    },
    rooms: [
      { id: 't0', n: 'Pátio de Treino', t: 'calm', x: 36, z: 100, w: 28, h: 20, lore: 'Pedra clara, palha e brasas. Aqui os herdeiros aprendem a lutar.' },
      { id: 't1', n: 'Salão do Véu', t: 'prologue', x: 26, z: 54, w: 48, h: 34, light: TEMPLE_HALL, lore: 'Quatro chamas diante do Véu. Há mil anos elas guardam o selo.' }
    ],
    cors: [[47, 88, 6, 12]],
    prologue: TEMPLE_PRO,
    assets: { buildMaster: templeBuildMaster, buildArauto: templeBuildArauto, buildDummy: templeBuildDummy },
    enemies: {
      ve_mascara: { name: 'Cultista Sem-Rosto', ai: 'melee', hp: 40, speed: 3.8, r: 0.5, h: 2.1, dmg: 10, atkCd: 1.1, wind: 0.4, build: templeBuildMascara, color: VEIL },
      ve_lamina: { name: 'Lâmina Sem-Rosto', ai: 'melee', hp: 28, speed: 5.8, r: 0.45, h: 1.8, dmg: 9, atkCd: 0.75, wind: 0.22, build: templeBuildLamina, color: 0xd0a8ff },
      ve_vidente: { name: 'Vidente Sem-Rosto', ai: 'ranged', hp: 30, speed: 3.0, r: 0.5, h: 2.4, dmg: 11, shot: { color: 0xb070ff, speed: 10, size: 0.34 }, build: templeBuildVidente, color: 0xc070ff }
    },

    theme(M) {
      const hall = M.rooms.find(r => r.id === 't1'), yard = M.rooms.find(r => r.id === 't0');
      const inR = (r, x, z, m = 0) => x >= r.x - m && x <= r.x + r.w + m && z >= r.z - m && z <= r.z + r.h + m;
      const fn = (x, z) => { const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return h - Math.floor(h); };
      buildFloor(new THREE.MeshStandardMaterial({ map: templeFloorTex(), roughness: 0.62, vertexColors: true }), 8, (x, z) => {
        const v = 0.9 + 0.1 * fn(Math.floor(x / 2), Math.floor(z / 2));
        if (inR(hall, x, z)) { const d = Math.hypot(x - 50, (z - 70) * 1.3) / 30; const k = v * (0.86 - 0.2 * Math.min(1, d)); return [0.8 * k, 0.78 * k, 0.94 * k]; }
        return [1.0 * v, 0.97 * v, 0.92 * v];
      }, (x,z) => inR(yard,x+0.5,z+0.5));
      const wcells = buildWalls(templeWallTex(), 0x6c6e80, 3.4, 0.8, {}, (x,z) => inR(yard,x+0.5,z+0.5,1));
      autoTorches({ color: 0xffa860, y: 2.5, step: 10, flame: false, stand: false, base: 12 });
      // só ficam as lanternas que não brigam com a decoração
      const keepSpot = s => !inR(hall, s.x, s.z, 1) && !(s.z < 101 && Math.abs(s.x - 50) > 5);
      for (let i = M.spots.length - 1; i >= 0; i--) if (!keepSpot(M.spots[i])) M.spots.splice(i, 1);
      const wallLanterns = M.spots.map(s => [s.x + (s.lx || 0) * 0.5, s.y, s.z + (s.lz || 0) * 0.5, s]);

      /* materiais */
      const stone = std(0xc8c2b6, { roughness: 0.75 }), stoneD = std(0x8a8690, { roughness: 0.85 }), statM = std(0xbab4aa, { roughness: 0.7, flatShading: true });
      const lacq = std(0xa82a22, { roughness: 0.45 }), lacqD = std(0x1e1a1e, { roughness: 0.5 }), gd = gold(), wood = std(0x5a3e2a, { roughness: 0.8 });
      const bronze = std(0x9a7a48, { metalness: 0.35, roughness: 0.45 }), roofM = std(0x2a2c38, { roughness: 0.7 });
      const L = { trunk: [], branch: [], blossomA: [], blossomB: [], petal: [], pineT: [], pine1: [], pine2: [], rock: [], cliffRock: [],
        col: [], colBase: [], colRing: [], colCap: [], post: [], beam: [], beamB: [], lantern: [], lanternR: [], lCap: [], string: [],
        toro: [], toroCap: [], toroLight: [], cushion: [], candle: [], candleF: [], rack: [], spear: [], pedestal: [], bowl: [], tripod: [], coal: [],
        stPed: [], stSh: [], stArm: [], stRobe: [], stTorso: [], stHead: [], stHood: [], rubble: [], shard: [], crack: [], glass: [], frame: [] };
      const flames = [];

      /* ---------- a colina: chão de grama, borda de penhasco e mar de nuvens ---------- */
      const HC = [50, 87], HR = [33, 37];
      const hillR = a => 1 + 0.05 * Math.sin(a * 3 + 1) + 0.035 * Math.sin(a * 7 + 2) + 0.02 * Math.sin(a * 13);
      const NP = 96, rim = [];
      for (let i = 0; i < NP; i++) { const a = i / NP * TAU, k = hillR(a); rim.push([HC[0] + Math.cos(a) * HR[0] * k, HC[1] + Math.sin(a) * HR[1] * k, a]); }
      const sh = new THREE.Shape(); rim.forEach(([x, z], i) => i ? sh.lineTo(x, -z) : sh.moveTo(x, -z));
      const hg = new THREE.ShapeGeometry(sh, 1); hg.rotateX(-Math.PI / 2);
      const gt = templeGrassTex(); gt.repeat.set(1 / 6, 1 / 6);
      const ground = new THREE.Mesh(hg, std(0x8a98a8, { map: gt, roughness: 1 })); ground.position.y = -0.03; ground.receiveShadow = true; roomGroup.add(ground);
      {
        const pos = [], idx = [];
        rim.forEach(([x, z, a], i) => {
          const ox = Math.cos(a), oz = Math.sin(a), dn = 3 + fn(i, 3) * 2;
          pos.push(x, -0.03, z, x + ox * 1.2, -dn, z + oz * 1.2, x + ox * (2 + fn(i, 7) * 2), -18, z + oz * (2 + fn(i, 7) * 2));
          const j = (i + 1) % NP;
          for (const [a0, a1] of [[0, 1], [1, 2]]) idx.push(i * 3 + a0, j * 3 + a0, i * 3 + a1, j * 3 + a0, j * 3 + a1, i * 3 + a1);
        });
        const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.setIndex(idx); cg.computeVertexNormals();
        const rt = rockTex('#2a2c36', 16, 30, [210, 240], [6, 14]);
        const cuv = []; rim.forEach((_, i) => cuv.push(i / 3, 0, i / 3, 1.2, i / 3, 4)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(cuv, 2));
        const cliff = new THREE.Mesh(cg, std(0x6a6a7a, { map: rt, roughness: 1, flatShading: true, side: THREE.DoubleSide })); roomGroup.add(cliff);
        for (let i = 0; i < NP; i += 1) { const [x, z, a] = rim[i]; if (srand() < 0.55) L.cliffRock.push([x + Math.cos(a) * sr(-0.4, 0.6), sr(-0.3, 0.1), z + Math.sin(a) * sr(-0.4, 0.6), sr(0, 3), sr(0.5, 1.2), sr(0.4, 0.8), sr(0.5, 1.2)]); }
      }
      const ct = templeCloudTex(); ct.repeat.set(3, 3);
      const clouds = new THREE.Mesh(flatPlane(), new THREE.MeshBasicMaterial({ map: ct, transparent: true, opacity: 0.85, depthWrite: false, color: 0x8a9ad8 }));
      clouds.scale.set(320, 1, 320); clouds.position.set(50, -14, 87); roomGroup.add(clouds);
      const clouds2 = new THREE.Mesh(flatPlane(), new THREE.MeshBasicMaterial({ map: ct.clone(), transparent: true, opacity: 0.5, depthWrite: false, color: 0xb0b8e8 }));
      clouds2.material.map.repeat.set(2, 2); clouds2.material.map.needsUpdate = true;
      clouds2.scale.set(320, 1, 320); clouds2.position.set(50, -9, 87); roomGroup.add(clouds2);
      // luzes da aldeia lá embaixo, entre as nuvens
      { const vil = []; for (let i = 0; i < 70; i++) { const a = sr(0, TAU), d = sr(48, 90); vil.push([50 + Math.cos(a) * d, -16, 87 + Math.sin(a) * d, 0, sr(0.15, 0.35)]); } inst(G('teVil', () => new THREE.SphereGeometry(1, 6, 4)), BM(0xffb860), vil, false); }

      /* árvores fora dos muros: pinheiros escuros e cerejeiras */
      const wset = new Set(wcells.map(c => c[0] + ',' + c[1])), g = M.g;
      const inHill = (x, z, m) => { const a = Math.atan2(z - HC[1], x - HC[0]), k = hillR(a); return ((x - HC[0]) / (HR[0] * k - m)) ** 2 + ((z - HC[1]) / (HR[1] * k - m)) ** 2 < 1; };
      const cherry = (x, z, s = 1, obs = true) => {
        const lean = sr(-0.25, 0.25);
        L.trunk.push([x, 1.2 * s, z, 0, 1.0 * s, 2.4 * s, 1.0 * s, 0, lean]);
        for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + sr(0, 1); L.branch.push([x + Math.sin(a) * 0.5 * s - lean, 2.6 * s, z + Math.cos(a) * 0.5 * s, 0, 0.6 * s, 1.6 * s, 0.6 * s, Math.cos(a) * 0.9, -Math.sin(a) * 0.9]); }
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + sr(0, 1), d = i ? sr(0.8, 1.4) * s : 0; (i % 3 ? L.blossomA : L.blossomB).push([x + Math.sin(a) * d - lean * 2, (3.3 + sr(-0.2, 0.6)) * s, z + Math.cos(a) * d, sr(0, 3), sr(0.9, 1.3) * s, sr(0.7, 0.9) * s, sr(0.9, 1.3) * s]); }
        for (let i = 0; i < 14; i++) { const a = sr(0, TAU), d = sr(0.3, 2.6) * s; L.petal.push([x + Math.sin(a) * d, 0.02, z + Math.cos(a) * d, sr(0, 3), sr(0.6, 1.2)]); }
        if (obs) addObs(x, z, 0.45 * s);
      };
      const pine = (x, z, s = 1) => {
        L.pineT.push([x, 0.8 * s, z, 0, s, 1.6 * s, s]);
        L.pine1.push([x, 2.2 * s, z, sr(0, 3), 1.5 * s, 2.4 * s, 1.5 * s]);
        L.pine2.push([x, 3.6 * s, z, sr(0, 3), 1.1 * s, 2.2 * s, 1.1 * s]);
        L.pine1.push([x, 4.8 * s, z, sr(0, 3), 0.65 * s, 1.6 * s, 0.65 * s]);
      };
      for (let b = 0; b < g.h; b++) for (let a = 0; a < g.w; a++) {
        const i = a + g.x0, j = b + g.z0;
        if (isFloor(i, j) || wset.has(i + ',' + j) || srand() > 0.2) continue;
        let near = 99; for (let dj = -5; dj <= 5; dj++) for (let di = -5; di <= 5; di++) if (isFloor(i + di, j + dj)) near = Math.min(near, Math.max(Math.abs(di), Math.abs(dj)));
        if (near < 2) continue;
        let front = false; for (let k = 1; k <= 7; k++) if (isFloor(i, j - k) || isFloor(i - 1, j - k) || isFloor(i + 1, j - k)) { front = true; break; }
        if (front) continue;
        const x = i + sr(0.1, 0.9), z = j + sr(0.1, 0.9);
        if (!inHill(x, z, 2.5)) continue;
        if (srand() < 0.62) pine(x, z, sr(0.8, 1.25)); else cherry(x, z, sr(0.8, 1.1), false);
      }
      // mais árvores espalhadas pela colina (fora da grade)
      for (let k = 0; k < 160; k++) {
        const x = sr(HC[0] - HR[0], HC[0] + HR[0]), z = sr(HC[1] - HR[1], HC[1] + HR[1]);
        if (!inHill(x, z, 2) || (x > g.x0 && x < g.x0 + g.w && z > g.z0 && z < g.z0 + g.h)) continue;
        if (srand() < 0.7) pine(x, z, sr(0.9, 1.4)); else cherry(x, z, sr(0.9, 1.2), false);
        if (srand() < 0.3) L.rock.push([x + sr(-2, 2), 0.1, z + sr(-2, 2), sr(0, 3), sr(0.4, 0.9), sr(0.3, 0.6), sr(0.4, 0.9)]);
      }
      // telhado do salão, visto por cima da parede norte
      {
        const rf = new THREE.Mesh(G('teRoof', () => new THREE.BoxGeometry(54, 0.35, 5)), roofM); rf.position.set(50, 4.3, 51.2); rf.rotation.x = 0.42; rAdd(rf);
        const rg = new THREE.Mesh(G('teRidge', () => new THREE.BoxGeometry(54.4, 0.3, 0.3)), gd); rg.position.set(50, 5.2, 49.2); rAdd(rg);
        const ed = new THREE.Mesh(G('teEave', () => new THREE.BoxGeometry(54.6, 0.16, 0.22)), lacq); ed.position.set(50, 3.45, 53.5); rAdd(ed);
        for (const s of [-1, 1]) { const t = new THREE.Mesh(G('teEaveT', () => new THREE.ConeGeometry(0.22, 1.2, 6)), roofM); t.position.set(50 + s * 27.6, 3.9, 53.4); t.rotation.z = -s * 1.0; rAdd(t); }
      }

      /* ---------- pátio de treino ---------- */
      const [CX, CZ] = TEMPLE_PRO.circle;
      // disco de pedra do círculo e runas que brilham
      const inlay = new THREE.Mesh(discGeo(), std(0x7a7480, { roughness: 0.45, metalness: 0.15 })); inlay.scale.setScalar(3.7); inlay.position.set(CX, 0.012, CZ); inlay.receiveShadow = true; roomGroup.add(inlay);
      const runeT = templeRuneTex();
      const runeM = new THREE.MeshBasicMaterial({ map: runeT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: 0xffe2b0, opacity: 0.85 });
      const runes = new THREE.Mesh(flatPlane(), runeM); runes.scale.set(7.2, 1, 7.2); runes.position.set(CX, 0.03, CZ); roomGroup.add(runes);
      const runeRing = new THREE.Mesh(ringGeo(), fadeMat(0xffd890, 0.35)); runeRing.scale.setScalar(3.85); runeRing.position.set(CX, 0.025, CZ); roomGroup.add(runeRing);
      // estátuas dos Quatro heróis antigos, com as chamas aos pés (parede norte, ladeando o portão)
      const statueX = [40.6, 44.6, 55.4, 59.4];
      TEMPLE_FLAMES.forEach((f, i) => {
        const x = statueX[i], z = 101.5;
        L.stPed.push([x, 0.45, z, 0]); L.stRobe.push([x, 1.95, z, 0]); L.stTorso.push([x, 3.1, z, 0]); L.stHead.push([x, 3.72, z + 0.04, 0]); L.stHood.push([x, 3.78, z - 0.04, 0]);
        for (const s of [-1, 1]) { L.stSh.push([x + s * 0.5, 3.42, z, 0]); L.stArm.push([x + s * 0.62, 2.95, z + 0.12, 0, 1, 1, 1, -0.35, s * 0.18]); }
        addObs(x, z, 0.95);
        // braseiro de pedra com a chama da herança
        const bz = z + 1.75;
        L.pedestal.push([x, 0.35, bz, 0, 0.55, 0.7, 0.55]); L.bowl.push([x, 0.78, bz, 0, 0.6, 1, 0.6]);
        flames.push({ x, y: 0.82, z: bz, s: 0.95, c: f.c, emit: true, big: true });
        M.spots.push({ x, y: 1.6, z: bz, color: f.c, base: 14, flame: false });
        addObs(x, bz, 0.45);
      });
      // atributos de cada herói antigo
      place('staff_A',41.22,2.30,101.94,1.58,1.58,1.58);
      place('sword_A',44.94,2.75,101.90,1.25,1.25,1.25).rotation.z=-0.25;
      place('bow_A_withString',54.78,2.50,101.90).rotation.set(Math.PI/2,Math.PI/2,0);
      place('hammer_A',58.80,1.70,102.30,1.55,1.55,1.55).rotation.z=Math.PI;
      buildKaykitCourtyard(M,yard);
      // braseiros grandes ao lado do ponto de partida
      for (const [x, z] of [[45, 115.6], [55, 115.6]]) {
        for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; L.tripod.push([x + Math.sin(a) * 0.32, 0.55, z + Math.cos(a) * 0.32, 0, 1, 1, 1, Math.cos(a) * 0.3, -Math.sin(a) * 0.3]); }
        L.bowl.push([x, 1.1, z, 0, 0.85, 1.2, 0.85]); L.coal.push([x, 1.2, z, 0, 0.5, 0.25, 0.5]);
        flames.push({ x, y: 1.18, z, s: 0.95, c: 0xff8a30, emit: true, ember: true });
        M.spots.push({ x, y: 2.0, z, color: 0xff9a4a, base: 16, flame: false });
        addObs(x, z, 0.55);
      }
      // campanário (o sino que para de tocar)
      {
        const bx = 39.8, bz = 116.6;
        for (const [ox, oz] of [[-1.1, -0.9], [1.1, -0.9], [-1.1, 0.9], [1.1, 0.9]]) L.post.push([bx + ox, 1.7, bz + oz, 0, 1, 3.4, 1]);
        L.beam.push([bx, 3.35, bz, 0, 2.6, 1, 1]);
        const r = new THREE.Mesh(G('teBellRoof', () => new THREE.ConeGeometry(2.3, 1.1, 4)), std(0x7a7e92, { roughness: 0.6, flatShading: true })); r.position.set(bx, 4.0, bz); r.rotation.y = Math.PI / 4; r.scale.set(1.15, 1, 1); rAdd(r);
        const re = new THREE.Mesh(G('teBellEave', () => new THREE.BoxGeometry(3.3, 0.14, 2.9)), lacq); re.position.set(bx, 3.48, bz); rAdd(re);
        const rk = new THREE.Mesh(G('teBellKnob', () => new THREE.SphereGeometry(0.16, 8, 6)), gd); rk.position.set(bx, 4.6, bz); rAdd(rk);
        const bell = new THREE.Mesh(G('teBell', () => new THREE.CylinderGeometry(0.42, 0.55, 1.1, 14)), bronze); bell.position.set(bx, 2.35, bz); rAdd(bell);
        const bt = new THREE.Mesh(G('teBellT', () => new THREE.SphereGeometry(0.42, 14, 8, 0, TAU, 0, Math.PI / 2)), bronze); bt.position.set(bx, 2.9, bz); rAdd(bt);
        const lip = new THREE.Mesh(G('teBellL', () => new THREE.TorusGeometry(0.55, 0.05, 6, 18)), gd); lip.position.set(bx, 1.82, bz); lip.rotation.x = Math.PI / 2; rAdd(lip);
        const log = new THREE.Mesh(G('teBellLog', () => new THREE.CylinderGeometry(0.1, 0.1, 1.4, 8)), wood); log.position.set(bx + 1.0, 2.4, bz); log.rotation.z = Math.PI / 2; rAdd(log);
        addObs(bx, bz, 1.5);
      }
      // cerejeiras nos cantos do pátio
      cherry(37.7, 101.9, 1.05); cherry(62.3, 101.9, 1.05); cherry(61.8, 117.6, 0.95);
      for (let k = 0; k < 4; k++) { const [x,y,z,angle,size] = [60 + sr(-1.5, 1), 0.12, 118.6 + sr(-0.6, 0.6), sr(0, 3), sr(0.3, 0.6), sr(0.25, 0.45), sr(0.3, 0.6)]; place('rubble_half',x,0,z,size,size,size,angle); }
      // armeiros na parede oeste
      for (const z of [105.5, 110.8]) {
        place('shelf_small',36.05,0.58,z+0.90,1.95,1.95,1.95,Math.PI/2);
        for(let k=0;k<4;k++) place('spear_A',36.80,0.85,z+0.20+k*0.47,0.74,0.74,0.74).rotation.z=-0.18;
        addObs(36.7, z + 0.9, 0.7);
      }
      // postes de lanternas de papel nas paredes leste e oeste do pátio
      for (const z of [104.5,116.5]) place('torch_mounted',64,2.35,z,1.35,1.35,1.35,-Math.PI/2);
      for (const [x,y,z] of wallLanterns) {
        if (!inR(yard,x,z,0.6)) continue;
        const angle = x < yard.x+2 ? Math.PI/2 : x > yard.x+yard.w-2 ? -Math.PI/2 : 0;
        place('torch_mounted',x,y,z,1,1,1,angle);
      }
      // pétalas no chão do pátio
      for (let k = 0; k < 110; k++) { const x = sr(36.5, 63.5), z = sr(100.5, 119.5); if (Math.hypot(x - CX, z - CZ) < 3.8) continue; L.petal.push([x, 0.02, z, sr(0, 3), sr(0.6, 1.1)]); }

      /* ---------- corredor das lanternas ---------- */
      // torii vermelho no meio do corredor
      {
        const tz = 93.8;
        for (const s of [-1, 1]) { L.col.push([50 + s * 2.45, 2.3, tz, 0, 0.42, 0.92, 0.42]); L.colBase.push([50 + s * 2.45, 0.2, tz, 0, 0.5, 1, 0.5]); addObs(50 + s * 2.45, tz, 0.3); }
        const k1 = new THREE.Mesh(G('teToriiK', () => new THREE.BoxGeometry(8.2, 0.34, 0.6)), lacqD); k1.position.set(50, 4.75, tz); rAdd(k1);
        const k2 = new THREE.Mesh(G('teToriiK2', () => new THREE.BoxGeometry(7.6, 0.3, 0.5)), lacq); k2.position.set(50, 4.45, tz); rAdd(k2);
        const k3 = new THREE.Mesh(G('teToriiN', () => new THREE.BoxGeometry(6.2, 0.22, 0.32)), lacq); k3.position.set(50, 3.75, tz); rAdd(k3);
      }
      // lanternas de pedra (tōrō) nas laterais do corredor
      for (const z of [90.2, 97.6]) for (const s of [-1, 1]) {
        const x = 50 + s * 2.55;
        L.toro.push([x, 0.55, z, 0, 1, 1, 1]); L.toroCap.push([x, 1.25, z, Math.PI / 4]); L.toroLight.push([x, 0.98, z]);
        addObs(x, z, 0.35);
      }
      M.spots.push({ x: 50, y: 2.2, z: 90.2, color: 0xffb070, base: 11, flame: false });
      // cordões de lanternas cruzando o corredor
      for (const z of [89.2, 91.8, 96.2, 98.6]) {
        L.string.push([50, 3.9, z, 0, 1, 1, 1, 0, Math.PI / 2]);
        for (const dx of [-1.8, 0, 1.8]) { const y = 3.55 - (dx === 0 ? 0.25 : 0); (dx === 0 ? L.lanternR : L.lantern).push([50 + dx, y, z, 0, 0.75, 0.9, 0.75]); L.lCap.push([50 + dx, y + 0.31, z, 0, 0.8, 1, 0.8]); }
      }

      /* ---------- Salão do Véu ---------- */
      const H = hall, hx = H.x, hz = H.z;
      // colunas vermelhas nas laterais
      for (const z of [60.6, 68.5, 76, 83.6]) for (const x of [29.2, 70.8]) {
        L.col.push([x, 2.5, z, 0, 1, 1, 1]); L.colBase.push([x, 0.2, z, 0, 1, 1, 1]); L.colRing.push([x, 0.75, z, 0, 1, 1, 1]); L.colRing.push([x, 4.25, z, 0, 1, 1, 1]); L.colCap.push([x, 5.05, z, 0]);
        addObs(x, z, 0.75);
      }
      // estandartes nas colunas
      const banners = [];
      for (const z of [60.6, 68.5, 76, 83.6]) for (const x of [29.2, 70.8]) banners.push([x + (x < 50 ? 0.62 : -0.62), 3.0, z, Math.PI / 2 * (x < 50 ? 1 : -1)]);
      inst(G('teBanner', () => new THREE.PlaneGeometry(0.75, 2.0)), std(0x3a2258, { side: THREE.DoubleSide, roughness: 0.9, emissive: 0x1a0a30, emissiveIntensity: 0.3 }), banners, false);
      inst(G('teBannerT', () => new THREE.BoxGeometry(0.06, 0.08, 0.9)), gd, banners.map(b => [b[0], 4.02, b[2], 0]), false);
      // o altar do Véu (norte, centro)
      {
        const ax = 50, az = 56.3;
        const s1 = new THREE.Mesh(G('teDais1', () => new THREE.BoxGeometry(11, 0.24, 4.4)), stone); s1.position.set(ax, 0.12, az - 0.1); rAdd(s1);
        const s2 = new THREE.Mesh(G('teDais2', () => new THREE.BoxGeometry(8.4, 0.24, 3.2)), stone); s2.position.set(ax, 0.36, az - 0.5); rAdd(s2);
        const tr = new THREE.Mesh(G('teDaisT', () => new THREE.BoxGeometry(11.1, 0.06, 0.1)), gd); tr.position.set(ax, 0.22, az + 2.12); rAdd(tr);
        const al = new THREE.Mesh(G('teAltar', () => new THREE.BoxGeometry(3, 1.0, 1.3)), std(0xe8e2d8, { roughness: 0.35 })); al.position.set(ax, 0.98, az - 0.6); rAdd(al);
        const at = new THREE.Mesh(G('teAltarT', () => new THREE.BoxGeometry(3.3, 0.14, 1.55)), gd); at.position.set(ax, 1.52, az - 0.6); rAdd(at);
        const cl = new THREE.Mesh(G('teAltarC', () => new THREE.PlaneGeometry(1.1, 1.0)), std(0x6a1a2a, { roughness: 0.9 })); cl.position.set(ax, 1.0, az + 0.06); rAdd(cl);
        for (const s of [-1, 1]) { L.candle.push([ax + s * 1.2, 1.75, az - 0.6, 0, 1, 0.4, 1]); L.candleF.push([ax + s * 1.2, 1.99, az - 0.6]); L.candle.push([ax + s * 0.85, 1.7, az - 0.35, 0, 1, 0.3, 1]); L.candleF.push([ax + s * 0.85, 1.89, az - 0.35]); }
        for (const x of [ax - 3.6, ax, ax + 3.6]) addObs(x, az - 0.4, 1.6);
        // moldura do Véu: portal de laca vermelha
        for (const s of [-1, 1]) { L.col.push([ax + s * 5.3, 3.1, 54.75, 0, 0.75, 1.24, 0.75]); L.colBase.push([ax + s * 5.3, 0.2, 54.75, 0, 0.85, 1, 0.85]); L.colRing.push([ax + s * 5.3, 5.4, 54.75, 0, 0.8, 1, 0.8]); }
        const lt = new THREE.Mesh(G('teVLint', () => new THREE.BoxGeometry(13.4, 0.42, 0.7)), lacqD); lt.position.set(ax, 6.55, 54.7); rAdd(lt);
        const lt2 = new THREE.Mesh(G('teVLint2', () => new THREE.BoxGeometry(12.2, 0.3, 0.55)), lacq); lt2.position.set(ax, 6.15, 54.7); rAdd(lt2);
        for (const s of [-1, 1]) { const t = new THREE.Mesh(G('teVTip', () => new THREE.ConeGeometry(0.22, 1.0, 6)), lacqD); t.position.set(ax + s * 6.9, 6.8, 54.7); t.rotation.z = -s * 1.15; rAdd(t); }
        // o Véu: cortina translúcida que ondula
        const veil = new THREE.Mesh(G('teVeil', () => new THREE.PlaneGeometry(9.4, 5.8, 12, 1)), new THREE.MeshBasicMaterial({ map: templeVeilTex(), transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, opacity: 0.85 }));
        veil.position.set(ax, 3.1, 54.5); roomGroup.add(veil);
        const vb = veil.geometry.attributes.position.array.slice();
        // cristal da chama branca
        const cry = new THREE.Mesh(G('teCry', () => new THREE.OctahedronGeometry(0.42)), std(0xf4eeff, { emissive: 0xc8a8ff, emissiveIntensity: 1.3, flatShading: true, roughness: 0.15 })); cry.scale.set(1, 1.7, 1); cry.position.set(ax, 2.7, az - 0.6); roomGroup.add(cry);
        const cr1 = new THREE.Mesh(G('teCryR', () => new THREE.TorusGeometry(0.85, 0.03, 6, 40)), BM(0xffe6a8)); cr1.position.copy(cry.position); roomGroup.add(cr1);
        const cr2 = new THREE.Mesh(G('teCryR2', () => new THREE.TorusGeometry(1.1, 0.02, 6, 40)), BM(0xc8a8ff)); cr2.position.copy(cry.position); roomGroup.add(cr2);
        M.spots.push({ x: ax, y: 3.0, z: az + 0.4, color: 0xe6d8ff, base: 30, flame: false });
        M.templeVeil = { veil, vb, cry, cr1, cr2 };
      }
      // quatro altares das chamas, com tapeçarias atrás
      const altarX = [35.6, 41.2, 58.8, 64.4];
      TEMPLE_FLAMES.forEach((f, i) => {
        const x = altarX[i], z = 57.1;
        L.pedestal.push([x, 0.5, z, 0, 0.75, 1.0, 0.75]); L.bowl.push([x, 1.1, z, 0, 0.85, 1.1, 0.85]);
        flames.push({ x, y: 1.16, z, s: 1.45, c: f.c, emit: true, big: true });
        M.spots.push({ x, y: 2.2, z: z + 0.4, color: f.c, base: 24, flame: false });
        addObs(x, z, 0.8);
        const tap = new THREE.Mesh(G('teTap', () => new THREE.PlaneGeometry(1.7, 3.0)), std(0xffffff, { map: templeTapTex(f), roughness: 0.9, emissive: f.c, emissiveIntensity: 0.06 }));
        tap.position.set(x, 1.9, 54.04); rAdd(tap, false); tap.receiveShadow = true;
        L.beamB.push([x, 3.42, 54.12, 0, 2.0, 1, 1]);
        const glow = new THREE.Mesh(discGeo(), new THREE.MeshBasicMaterial({ color: f.c, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
        glow.scale.setScalar(2.0); glow.position.set(x, 0.04, z + 0.2); roomGroup.add(glow);
      });
      // selo no centro da arena e tapete do portão ao altar
      {
        const { map, emap } = templeSealTex();
        const seal = new THREE.Mesh(discGeo(), new THREE.MeshStandardMaterial({ map, emissiveMap: emap, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.2 }));
        const [ax, az] = TEMPLE_PRO.arenaCenter; seal.scale.setScalar(6.4); seal.position.set(ax, 0.015, az); seal.receiveShadow = true; roomGroup.add(seal);
        // UV do disco: centraliza a textura
        const rim2 = new THREE.Mesh(G('teSealRim', () => { const r = new THREE.RingGeometry(6.4, 6.75, 64); r.rotateX(-Math.PI / 2); return r; }), gd); rim2.position.set(ax, 0.016, az); rim2.receiveShadow = true; roomGroup.add(rim2);
        const cm = new THREE.MeshStandardMaterial({ map: templeCarpetTex(), roughness: 0.95 });
        const c1 = new THREE.Mesh(flatPlane(), cm); c1.scale.set(3, 1, 9.3); c1.position.set(50, 0.02, 83.3); c1.receiveShadow = true; roomGroup.add(c1);
        const cm2 = cm.clone(); cm2.map = cm.map.clone(); cm2.map.repeat.set(1, 4); cm2.map.needsUpdate = true;
        const c2 = new THREE.Mesh(flatPlane(), cm2); c2.scale.set(3, 1, 6.6); c2.position.set(50, 0.02, 61.9); c2.receiveShadow = true; roomGroup.add(c2);
      }
      // almofadas de meditação em fileiras (o rito ia começar)
      for (const sx of [-1, 1]) for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
        const x = 50 + sx * (11.5 + c * 2.2), z = 64 + r * 3.2;
        L.cushion.push([x, 0.09, z, sr(-0.15, 0.15), 1, 1, 1]);
      }
      // velas no chão perto dos altares
      for (let k = 0; k < 26; k++) { const x = sr(32, 68), z = sr(58.4, 59.6); if (Math.abs(x - 50) < 5.8) continue; const h = sr(0.2, 0.45); L.candle.push([x, h / 2, z, 0, 1, h, 1]); L.candleF.push([x, h + 0.06, z]); }
      // braseiros altos nos cantos sul e ao lado da entrada
      for (const [x, z] of [[28.6, 86.4], [71.4, 86.4], [44.6, 86.2], [55.4, 86.2]]) {
        for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; L.tripod.push([x + Math.sin(a) * 0.32, 0.55, z + Math.cos(a) * 0.32, 0, 1, 1, 1, Math.cos(a) * 0.3, -Math.sin(a) * 0.3]); }
        L.bowl.push([x, 1.1, z, 0, 0.85, 1.2, 0.85]); L.coal.push([x, 1.2, z, 0, 0.5, 0.25, 0.5]);
        flames.push({ x, y: 1.18, z, s: 0.9, c: 0xff8a30, emit: true, ember: true });
        M.spots.push({ x, y: 2.0, z, color: 0xff9a4a, base: 14, flame: false });
        addObs(x, z, 0.55);
      }
      // entradas dos Sem-Rosto: janelas quebradas (oeste/leste) e fendas no chão
      const crackPts = [];
      for (const [sx, sz] of TEMPLE_PRO.spawns) {
        if (sx < 28.5 || sx > 71.5) {
          const w = sx < 50 ? hx + 0.03 : hx + H.w - 0.03, ry = sx < 50 ? Math.PI / 2 : -Math.PI / 2;
          L.glass.push([w, 2.1, sz, ry]);
          for (const dz of [-0.75, 0.75]) L.frame.push([w + (sx < 50 ? 0.05 : -0.05), 2.1, sz + dz, 0, 0.14, 2.2, 0.14]);
          L.frame.push([w + (sx < 50 ? 0.05 : -0.05), 3.22, sz, 0, 0.16, 0.16, 1.7]); L.frame.push([w + (sx < 50 ? 0.05 : -0.05), 0.98, sz, 0, 0.16, 0.16, 1.7]);
          for (let k = 0; k < 6; k++) L.shard.push([sx + sr(-0.9, 0.9), 0.04, sz + sr(-1, 1), sr(0, 3), sr(0.6, 1.3), 1, sr(0.6, 1.3), sr(-0.3, 0.3), sr(-0.3, 0.3)]);
          crackPts.push([sx + (sx < 50 ? -0.6 : 0.6), sz, 1.4]);
        } else {
          L.crack.push([sx, 0.03, sz, sr(0, 3), 2.4, 1, 2.4]); crackPts.push([sx, sz, 1]);
          for (let k = 0; k < 5; k++) L.rubble.push([sx + sr(-1.3, 1.3), 0.1, sz + sr(-1.3, 1.3), sr(0, 3), sr(0.15, 0.3), sr(0.12, 0.22), sr(0.15, 0.3)]);
        }
      }
      // luar entrando pelas janelas do salão
      lightShaft(32.5, 68.4, 1.5, 0x9ab8ff, 0.07);
      lightShaft(66.5, 76.2, 1.5, 0x9ab8ff, 0.06);
      // pétalas que entraram pelas janelas e pela porta
      for (let k = 0; k < 40; k++) L.petal.push([sr(44, 56), 0.02, sr(84, 99.5), sr(0, 3), sr(0.6, 1.1)]);
      for (let k = 0; k < 30; k++) { const s = TEMPLE_PRO.spawns[k % 6]; L.petal.push([s[0] + (s[0] < 50 ? sr(0.5, 3) : -sr(0.5, 3)), 0.02, s[1] + sr(-1.5, 1.5), sr(0, 3), sr(0.6, 1.1)]); }

      /* bonecos de treino (o prólogo pode derrubá-los) */
      M.dummyMeshes = TEMPLE_PRO.dummies.map(([x, z]) => {
        const d = templeBuildDummy(); d.position.set(x, 0, z); d.rotation.y = Math.atan2(CX - x, CZ - z);
        d.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); roomGroup.add(d); return d;
      });

      /* ---------- instâncias ---------- */
      const blossomA = std(0xf6b0cc, { flatShading: true, roughness: 0.8, emissive: 0x6a2040, emissiveIntensity: 0.35 });
      const blossomB = std(0xffd8e6, { flatShading: true, roughness: 0.8, emissive: 0x6a3a50, emissiveIntensity: 0.3 });
      inst(G('teTrunk', () => new THREE.CylinderGeometry(0.14, 0.24, 1, 7)), std(0x3a2620, { roughness: 0.9 }), L.trunk);
      inst(G('teBranch', () => new THREE.CylinderGeometry(0.05, 0.12, 1, 5)), std(0x3a2620, { roughness: 0.9 }), L.branch);
      inst(G('teBlossom', () => new THREE.DodecahedronGeometry(1, 1)), blossomA, L.blossomA);
      inst(G('teBlossom', () => new THREE.DodecahedronGeometry(1, 1)), blossomB, L.blossomB);
      inst(G('tePetal', () => { const p = new THREE.CircleGeometry(0.09, 5); p.rotateX(-Math.PI / 2); return p; }), std(0xf8b8d0, { roughness: 0.9, emissive: 0x4a1830, emissiveIntensity: 0.4 }), L.petal, false);
      inst(G('tePineT', () => new THREE.CylinderGeometry(0.12, 0.18, 1, 6)), std(0x2e2018), L.pineT);
      inst(G('tePineC', () => new THREE.ConeGeometry(1, 1, 8)), std(0x1c3832, { flatShading: true, roughness: 0.9 }), L.pine1);
      inst(G('tePineC', () => new THREE.ConeGeometry(1, 1, 8)), std(0x234238, { flatShading: true, roughness: 0.9 }), L.pine2);
      const rockM = std(0x5a5c6a, { flatShading: true, roughness: 0.95 });
      inst(G('teRock', () => new THREE.DodecahedronGeometry(1)), rockM, [...L.rock, ...L.cliffRock, ...L.rubble]);
      inst(G('teCol', () => new THREE.CylinderGeometry(0.55, 0.58, 5, 16)), lacq, L.col);
      inst(G('teColB', () => new THREE.BoxGeometry(1.5, 0.4, 1.5)), stoneD, L.colBase);
      inst(G('teColR', () => { const t = new THREE.TorusGeometry(0.6, 0.07, 6, 20); t.rotateX(Math.PI / 2); return t; }), gd, L.colRing, false);
      inst(G('teColC', () => new THREE.BoxGeometry(1.35, 0.3, 1.35)), std(0x5a2420, { roughness: 0.5 }), L.colCap);
      inst(G('tePost', () => new THREE.CylinderGeometry(0.12, 0.12, 1, 6)), wood, L.post);
      inst(G('teBeam', () => new THREE.BoxGeometry(1, 0.2, 0.2)), wood, [...L.beam, ...L.beamB]);
      const lanternBody = G('teLant', () => new THREE.SphereGeometry(0.32, 12, 10));
      inst(lanternBody, new THREE.MeshBasicMaterial({ color: 0xffb468, toneMapped: false }), L.lantern, false);
      inst(lanternBody, new THREE.MeshBasicMaterial({ color: 0xff5a3a, toneMapped: false }), L.lanternR, false);
      inst(G('teLCap', () => new THREE.CylinderGeometry(0.16, 0.16, 0.08, 10)), lacqD, L.lCap, false);
      inst(G('teString', () => new THREE.CylinderGeometry(0.015, 0.015, 7.2, 4)), std(0x2a2020), L.string, false);
      inst(G('teToro', () => new THREE.CylinderGeometry(0.16, 0.28, 1.1, 6)), stone, L.toro);
      inst(G('teToroC', () => new THREE.ConeGeometry(0.55, 0.42, 4)), stoneD, L.toroCap);
      inst(G('teToroL', () => new THREE.BoxGeometry(0.34, 0.28, 0.34)), BM(0xffc878), L.toroLight, false);
      inst(G('teCush', () => new THREE.CylinderGeometry(0.42, 0.45, 0.18, 12)), std(0x7a2230, { roughness: 0.95 }), L.cushion, false);
      inst(G('teCandle', () => new THREE.CylinderGeometry(0.05, 0.05, 1, 6)), std(0xf2ead8), L.candle, false);
      inst(G('teCandleF', () => new THREE.SphereGeometry(0.05, 6, 5)), BM(0xffd070), L.candleF, false);
      inst(G('teRack', () => new THREE.BoxGeometry(1, 1, 1)), wood, L.rack);
      inst(G('teSpear', () => new THREE.CylinderGeometry(0.03, 0.03, 2.3, 5)), std(0x8a6a48), L.spear);
      inst(G('tePed', () => new THREE.CylinderGeometry(0.6, 0.75, 1, 8)), stone, L.pedestal);
      inst(G('teBowl', () => new THREE.CylinderGeometry(0.7, 0.4, 0.32, 14)), bronze, L.bowl);
      inst(G('teTripod', () => new THREE.CylinderGeometry(0.04, 0.05, 1.15, 5)), std(0x2a2226, { metalness: 0.6, roughness: 0.4 }), L.tripod);
      inst(G('teCoal', () => new THREE.DodecahedronGeometry(0.6)), BM(0xff5a1a), L.coal, false);
      inst(G('teStPed', () => new THREE.BoxGeometry(1.6, 0.9, 1.5)), stoneD, L.stPed);
      inst(G('teStRobe', () => new THREE.CylinderGeometry(0.42, 0.72, 2.1, 10)), statM, L.stRobe);
      inst(G('teStTorso', () => new THREE.CylinderGeometry(0.5, 0.42, 0.9, 10)), statM, L.stTorso);
      inst(G('teStHead', () => new THREE.SphereGeometry(0.3, 12, 10)), statM, L.stHead);
      inst(G('teStSh', () => new THREE.SphereGeometry(0.28, 10, 8)), statM, L.stSh);
      inst(G('teStArm', () => new THREE.CylinderGeometry(0.13, 0.17, 0.9, 8)), statM, L.stArm);
      inst(G('teStHood', () => new THREE.SphereGeometry(0.36, 12, 10, 0, TAU, 0, 1.7)), statM, L.stHood);
      inst(G('teCrack', () => { const p = new THREE.PlaneGeometry(1, 1); p.rotateX(-Math.PI / 2); return p; }), new THREE.MeshBasicMaterial({ map: templeCrackTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), L.crack, false);
      inst(G('teGlass', () => new THREE.PlaneGeometry(1.5, 2.2)), new THREE.MeshBasicMaterial({ map: templeGlassTex(), toneMapped: false }), L.glass, false);
      inst(G('teFrame', () => new THREE.BoxGeometry(1, 1, 1)), lacqD, L.frame, false);
      inst(G('teShard', () => new THREE.TetrahedronGeometry(0.08)), BM(0xc8a0ff), L.shard, false);
      const flameUpd = templeFlames(flames);

      /* ---------- vida da cena ---------- */
      const V = M.templeVeil;
      let t = 0;
      return dt => {
        t += dt;
        flameUpd(t);
        runes.rotation.y += dt * 0.05; runeRing.rotation.y -= dt * 0.12;
        runeM.opacity = 0.7 + 0.2 * Math.sin(t * 1.6);
        ct.offset.x += dt * 0.004; ct.offset.y += dt * 0.002; clouds2.material.map.offset.x -= dt * 0.003;
        if (V) {
          V.cry.rotation.y += dt * 0.8; V.cry.position.y = 2.7 + Math.sin(t * 1.3) * 0.12;
          V.cr1.rotation.set(1.2 + Math.sin(t * 0.7) * 0.2, t * 0.6, 0); V.cr2.rotation.set(1.6, -t * 0.4, Math.sin(t * 0.5) * 0.3);
          V.cr1.position.y = V.cr2.position.y = V.cry.position.y;
          const p = V.veil.geometry.attributes.position, a = p.array;
          for (let i = 0; i < a.length; i += 3) { const x = V.vb[i], y = V.vb[i + 1], k = (2.9 - y) / 5.8; a[i + 2] = Math.sin(t * 1.4 + x * 0.9) * 0.18 * k; }
          p.needsUpdate = true;
        }
        const cx = camTarget.x, cz = camTarget.z;
        // pétalas caindo perto da câmera
        if (Math.random() < dt * 7) emit(cx + rand(-20, 20), rand(4, 7), cz + rand(-14, 8), Math.random() < 0.6 ? 0xffb8d4 : 0xffe0ec, 1, { speed: 0.8, up: 0, life: 4.5, size: 0.22, grav: -0.6 });
        // brasas e faíscas coloridas
        for (const f of flames) {
          if (Math.abs(f.x - cx) > 24 || Math.abs(f.z - cz) > 18) continue;
          if (Math.random() < dt * (f.big ? 5 : 2.5)) emit(f.x + rand(-0.2, 0.2), f.y + f.s * 0.8, f.z + rand(-0.2, 0.2), f.ember ? (Math.random() < 0.5 ? 0xffa040 : 0xffd070) : f.c, 1, { speed: 0.3, up: 2.2, life: 1.1, size: 0.3, grav: 0.6 });
        }
        if (Math.random() < dt * 3 && Math.abs(cx - 50) < 30) emit(50 + rand(-0.4, 0.4), 3.0, 55.8 + rand(-0.3, 0.3), 0xe6d0ff, 1, { speed: 0.2, up: 0.8, life: 2, size: 0.3, grav: 0.2 });
        // névoa roxa nas entradas dos Sem-Rosto (só no salão)
        if (cz < 92) for (const [x, z, k] of crackPts) if (Math.random() < dt * 0.9 * k) emit(x + rand(-0.6, 0.6), 0.2, z + rand(-0.6, 0.6), 0x9a50ff, 1, { speed: 0.15, up: 0.7, life: 1.6, size: 0.4, grav: 0.1 });
      };
    }
  };
  registerBiome(def);
  GAME_EXPORTS.spawnEnemy = spawnEnemy;
  GAME_EXPORTS.templeDef = def;
})();
