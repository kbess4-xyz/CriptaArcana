/* ---------- Os Esgotos (key 'sewers') ----------
   Mecânica própria: canais de água verde que deixam lento (hazArea 'water') e bueiros nas paredes.
   Durante a luta, um bueiro treme e solta ratos. O chefe, o Lodo-Rei, solta gosmas ao ser ferido e pula sobre os heróis. */
(() => {
  const SEWERS_LIGHT = [0x9ac8a4, 0x16241a, 0.8, 0xb8e0a8, 0.95, 0x060a08];
  const SEWERS_CISTERN = [0xb8e8d0, 0x1a2a24, 0.95, 0xd0f0d8, 1.25, 0x08100e];
  const SEWERS_NEST = [0xc8c098, 0x201a12, 0.78, 0xd8c890, 1.0, 0x0a0806];
  const SEWERS_CHAPEL = [0xc8a0d8, 0x1a1020, 0.78, 0xd8b0ff, 0.95, 0x0a060c];
  const SEWERS_BOSS = [0xb8e090, 0x18240e, 0.85, 0xc8f0a0, 1.1, 0x080c04];
  const SEWERS_ACCENT = 0xb8ff3a;

  /* ---------- modelos ---------- */
  function sewersBuildRat() {
    const g = new THREE.Group(), fur = std(0x8a7a70, { roughness: 0.95 }), pink = std(0xd88a8a, { roughness: 0.8 }), dark = std(0x4a3e38);
    const b = part(g, G('seRatB', () => new THREE.SphereGeometry(0.32, 12, 10)), fur, 0, 0.36, -0.05); b.scale.set(1, 0.85, 1.45);
    const h = part(g, G('seRatH', () => new THREE.ConeGeometry(0.2, 0.46, 10)), fur, 0, 0.4, 0.5); h.rotation.x = Math.PI / 2;
    part(g, G('seRatN', () => new THREE.SphereGeometry(0.05, 6, 6)), pink, 0, 0.4, 0.74);
    for (const s of [-1, 1]) {
      part(g, G('seRatEar', () => new THREE.CircleGeometry(0.1, 10)), pink, s * 0.13, 0.6, 0.38).rotation.y = s * 0.4;
      part(g, G('seRatEye', () => new THREE.SphereGeometry(0.04, 6, 6)), BM(0xff3030), s * 0.09, 0.48, 0.55);
      for (const z of [-0.25, 0.2]) part(g, gaitGeometry('leg','seRatLeg', () => new THREE.CylinderGeometry(0.04, 0.035, 0.2, 5)), dark, s * 0.17, 0.1, z);
    }
    const t = part(g, G('seRatT', () => new THREE.ConeGeometry(0.05, 0.9, 6)), pink, 0, 0.3, -0.85); t.rotation.x = -Math.PI / 2 - 0.25;
    for (const s of [-1, 1]) part(g, G('seRatTooth', () => new THREE.BoxGeometry(0.03, 0.07, 0.02)), std(0xf0e8c0), s * 0.02, 0.32, 0.7);
    g.scale.setScalar(1.15);
    return g;
  }
  function sewersBuildSlime(s = 1) {
    const g = new THREE.Group();
    const body = new THREE.Group(); g.add(body); g.userData.seBody = body;
    const m = std(0x8ad840, { transparent: true, opacity: 0.85, emissive: 0x3a8a10, emissiveIntensity: 0.55, roughness: 0.15, metalness: 0.1 });
    const b = part(body, G('seSlB', () => new THREE.SphereGeometry(0.62, 18, 14)), m, 0, 0.5 * s, 0); b.scale.set(s, 0.78 * s, s);
    part(body, G('seSlCore', () => new THREE.SphereGeometry(0.2, 10, 8)), BM(0xe8ff6a), 0.1 * s, 0.45 * s, -0.1 * s);
    for (const x of [-1, 1]) {
      part(body, G('seSlEye', () => new THREE.SphereGeometry(0.13, 10, 8)), BM(0xffffff), x * 0.2 * s, 0.68 * s, 0.42 * s);
      part(body, G('seSlPup', () => new THREE.SphereGeometry(0.065, 8, 6)), BM(0x101808), x * 0.2 * s, 0.68 * s, 0.53 * s);
    }
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; part(body, G('seSlDrip', () => new THREE.SphereGeometry(0.12, 8, 6)), m, Math.sin(a) * 0.55 * s, 0.1 * s, Math.cos(a) * 0.55 * s); }
    return g;
  }
  function sewersBuildToad() {
    const g = new THREE.Group(), skin = std(0xa8823a, { roughness: 0.6 }), belly = std(0xf0e0a0, { roughness: 0.8 }), wart = std(0x6a4a22);
    const body = new THREE.Group(); g.add(body); g.userData.seBody = body;
    const b = part(body, G('seTdB', () => new THREE.SphereGeometry(0.6, 16, 12)), skin, 0, 0.55, -0.05); b.scale.set(1.15, 0.75, 1.0);
    const bl = part(body, G('seTdBl', () => new THREE.SphereGeometry(0.5, 14, 10)), belly, 0, 0.42, 0.18); bl.scale.set(1.05, 0.6, 0.9);
    const h = part(body, G('seTdH', () => new THREE.SphereGeometry(0.42, 14, 10)), skin, 0, 0.78, 0.45); h.scale.set(1.3, 0.75, 1.0);
    part(body, G('seTdM', () => new THREE.BoxGeometry(0.7, 0.04, 0.1)), BM(0x2a1010), 0, 0.68, 0.84);
    for (const s of [-1, 1]) {
      part(body, G('seTdEyeB', () => new THREE.SphereGeometry(0.16, 10, 8)), skin, s * 0.3, 1.02, 0.5);
      part(body, G('seTdEye', () => new THREE.SphereGeometry(0.11, 10, 8)), BM(0xffd030), s * 0.3, 1.06, 0.6);
      part(body, G('seTdPup', () => new THREE.BoxGeometry(0.12, 0.035, 0.02)), BM(0x100804), s * 0.3, 1.06, 0.71);
      const fl = part(body, gaitGeometry('leg','seTdFL', () => new THREE.CylinderGeometry(0.07, 0.08, 0.45, 6)), skin, s * 0.42, 0.22, 0.45); fl.rotation.z = s * 0.3;
      const hl = part(body, gaitGeometry('leg','seTdHL', () => new THREE.SphereGeometry(0.28, 10, 8)), skin, s * 0.55, 0.28, -0.3); hl.scale.set(0.7, 0.6, 1.3);
    }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; part(body, G('seTdWart', () => new THREE.SphereGeometry(0.07, 6, 5)), wart, Math.sin(a) * 0.45, 0.85, Math.cos(a) * 0.35 - 0.1); }
    g.userData.orb = null;
    return g;
  }
  function sewersBuildKing() {
    const g = new THREE.Group();
    const body = new THREE.Group(); g.add(body); g.userData.seBody = body;
    const slime = std(0x7ac83a, { transparent: true, opacity: 0.8, emissive: 0x2a7010, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.1 });
    const b = part(body, G('seKgB', () => new THREE.SphereGeometry(2.2, 28, 20)), slime, 0, 1.9, 0); b.scale.set(1.15, 0.86, 1.08);
    const top = part(body, G('seKgTop', () => new THREE.SphereGeometry(1.3, 20, 14)), slime, 0, 3.4, -0.2); top.scale.set(1, 0.8, 1);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; part(body, G('seKgDrip', () => new THREE.SphereGeometry(0.45, 10, 8)), slime, Math.sin(a) * 2.3, 0.3, Math.cos(a) * 2.15); }
    const bone = std(0xe0d6b8), rust = std(0x8a5a2a, { metalness: 0.5, roughness: 0.6 });
    for (const [x, y, z] of [[-0.9, 1.6, -0.6], [1.0, 1.2, -0.3], [0.4, 2.4, -1.0]]) part(body, G('seKgSkull', () => new THREE.SphereGeometry(0.28, 10, 8)), bone, x, y, z);
    for (const [x, y, z, r] of [[-0.3, 1.0, 0.2, 0.8], [0.9, 2.0, -0.6, -0.5], [-1.2, 2.3, -0.2, 1.4]]) { const s = part(body, G('seKgSword', () => new THREE.BoxGeometry(0.08, 1.2, 0.18)), rust, x, y, z); s.rotation.set(r * 0.5, r, r); }
    const frag = part(body, G('seKgFrag', () => new THREE.OctahedronGeometry(0.42)), std(0x3a1a5a, { emissive: 0xa040ff, emissiveIntensity: 2.2, flatShading: true }), 0, 1.9, 0.5); frag.scale.set(1.3, 1.9, 1.3);
    g.userData.seFrag = frag;
    const crown = new THREE.Group(); crown.position.set(0.2, 4.25, -0.1); crown.rotation.set(0.15, 0, -0.18); crown.scale.setScalar(1.45); body.add(crown);
    const gold = std(0xe8c050, { metalness: 0.5, roughness: 0.35, emissive: 0x5a4000, emissiveIntensity: 0.6 });
    part(crown, G('seKgCrR', () => new THREE.CylinderGeometry(0.62, 0.7, 0.36, 16, 1, true)), gold, 0, 0, 0).material.side = THREE.DoubleSide;
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; part(crown, G('seKgCrS', () => new THREE.ConeGeometry(0.12, 0.42, 5)), gold, Math.sin(a) * 0.64, 0.36, Math.cos(a) * 0.64); }
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; part(crown, G('seKgCrG', () => new THREE.OctahedronGeometry(0.1)), BM(0x8a2aff), Math.sin(a) * 0.68, 0.05, Math.cos(a) * 0.68); }
    g.userData.eyes = [-1, 1].map(s => part(body, G('seKgEye', () => new THREE.SphereGeometry(0.34, 14, 10)), BM(0xfff07a), s * 0.7, 2.7, 1.62));
    for (const s of [-1, 1]) part(body, G('seKgPup', () => new THREE.SphereGeometry(0.15, 10, 8)), BM(0x0a1004), s * 0.7, 2.72, 1.92);
    const mouth = part(body, G('seKgMouth', () => new THREE.SphereGeometry(0.6, 14, 8, 0, TAU, Math.PI / 2, Math.PI / 2)), BM(0x0a1a04), 0, 2.05, 1.75); mouth.scale.set(1.6, 0.7, 0.5); mouth.rotation.x = Math.PI;
    for (let i = 0; i < 5; i++) part(body, G('seKgTooth', () => new THREE.ConeGeometry(0.08, 0.24, 5)), bone, -0.6 + i * 0.3, 2.06, 1.98).rotation.x = Math.PI;
    g.userData.hands = [-1, 1].map(s => { const h = part(body, G('seKgHand', () => new THREE.SphereGeometry(0.7, 14, 10)), slime, s * 2.55, 2.2, 0.8); h.scale.set(0.9, 1.2, 0.9); return h; });
    bossBase(g, SEWERS_ACCENT);
    return g;
  }

  /* ---------- estado do mapa ---------- */
  const sewersDrains = [];
  const sewersSeen = {};
  const sewersPuddle = (x, z, r, life) => addHazard(x, z, r, 'se_lodo', life);
  function sewersOpenDrain(d, n) {
    d.warn = 1.3; d.n = n;
  }

  registerBiome({
    key: 'sewers',
    name: 'Os Esgotos', sub: 'Siga a correnteza',
    light: SEWERS_LIGHT, spawnC: 0x9aff4a, gateC: 0xb8ff6a,
    boss: 'lodorei', bossReward: 'arma',
    heroLines: {
      kael: 'Água parada e cheiro de enxofre. Meu fogo vai secar este lugar.',
      nyra: 'Umidade e circuitos. Combinação perfeita. Só que não.',
      lira: 'Os ratos estão fugindo de alguma coisa. E é para lá que vamos.',
      toran: 'Já andei por esgoto de anão. Este é pior. Bem pior.'
    },
    story: {
      intro: [['Narrador', 'Debaixo da prisão corre o esgoto da cidade. Água verde, ratos gordos e um cheiro que dá para morder.'],
        ['Nyra', 'Se a gente seguir a correnteza, sai em algum lugar. Tomara que longe daqui.']],
      boss: [['Lodo-Rei', 'Blurp... Visitas no meu reino? Meus súditos estão com fome.'], ['Lira', 'Tem um fragmento negro dentro dele. Igual ao do Carcereiro.']],
      outro: 'O Lodo-Rei se desmancha e o fragmento afunda na água. No fim do túnel, degraus antigos descem para uma cripta.'
    },
    rooms: [
      { id: 's0', n: 'Boca do Ralo', t: 'start', x: 40, z: 110, w: 20, h: 12, lore: 'Vocês caem pelo ralo da prisão e mergulham no lodo. Pelo menos ninguém está atirando.' },
      { id: 's1', n: 'Galeria do Canal', t: 'combat', x: 30, z: 72, w: 40, h: 26, reward: 'runa', waves: [{ se_rato: 5, se_gosma: 1 }, { se_rato: 3, se_gosma: 2, se_sapo: 1 }], lore: 'Um canal corta a galeria. A água deixa os passos lentos. Algo arranha atrás das grades dos bueiros.' },
      { id: 's2', n: 'Cisterna Antiga', t: 'calm', x: 36, z: 44, w: 28, h: 18, light: SEWERS_CISTERN, lore: 'Uma cisterna antiga, com água limpa que brota da pedra. Luz da rua desce por uma grade.' },
      { id: 's3', n: 'Ninho dos Ratos', t: 'combat', x: 0, z: 38, w: 24, h: 26, reward: 'vida', light: SEWERS_NEST, waves: [{ se_rato: 7 }, { se_rato: 5, se_gosma: 2 }], lore: 'Montanhas de lixo e ossos roídos. Os ratos guardaram algo que ainda bate no fundo do ninho.' },
      { id: 's4', n: 'Capela do Lodo', t: 'combat', x: 76, z: 38, w: 24, h: 26, reward: 'poder', light: SEWERS_CHAPEL, waves: [{ cu: 2, se_sapo: 2, se_rato: 2 }, { se_gosma: 2, cu: 2, se_sapo: 2 }], lore: 'Cultistas da Ordem rezam para uma estátua de lodo. Um grimório repousa no altar.' },
      { id: 's5', n: 'Trono do Lodo-Rei', t: 'boss', x: 28, z: -2, w: 44, h: 28, light: SEWERS_BOSS, lore: 'Todos os canos desaguam aqui. No meio do lodo, algo enorme borbulha e usa uma coroa.' }
    ],
    cors: [[48, 98, 4, 12], [48, 62, 4, 10], [24, 51, 12, 4], [64, 51, 12, 4], [10, 20, 4, 18], [14, 20, 14, 4], [86, 20, 4, 18], [72, 20, 14, 4]],

    theme(M) {
      sewersDrains.length = 0;
      for (const k in sewersSeen) delete sewersSeen[k];
      /* chão de tijolo molhado, com musgo e poças */
      const ftex = canvasTex(512, 512, (g, w, h) => {
        g.fillStyle = '#0c0e0a'; g.fillRect(0, 0, w, h);
        const bh = 32, bw = 64;
        for (let r = 0; r < h / bh; r++) for (let i = -1; i < w / bw + 1; i++) {
          const x = i * bw + (r % 2) * bw / 2, y = r * bh, l = rand(14, 22);
          g.fillStyle = `hsl(${rand(18, 42)},${rand(14, 26)}%,${l}%)`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
          g.fillStyle = 'rgba(220,255,200,0.05)'; g.fillRect(x + 2, y + 2, bw - 4, 2);
          for (let k = 0; k < 10; k++) { g.fillStyle = `rgba(0,0,0,${rand(0.05, 0.18)})`; g.fillRect(x + rand(3, bw - 6), y + rand(3, bh - 6), rand(2, 5), rand(2, 4)); }
        }
        for (let i = 0; i < 26; i++) { const x = rand(0, w), y = rand(0, h), rx = rand(16, 50), ry = rand(10, 30); const gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, `rgba(${rand(50, 80) | 0},${rand(100, 140) | 0},${rand(30, 50) | 0},0.5)`); gr.addColorStop(1, 'rgba(40,80,20,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, rand(0, 3), 0, TAU); g.fill(); }
        for (let i = 0; i < 14; i++) { const x = rand(0, w), y = rand(0, h); g.fillStyle = 'rgba(20,40,30,0.55)'; g.beginPath(); g.ellipse(x, y, rand(14, 34), rand(8, 18), rand(0, 3), 0, TAU); g.fill(); g.fillStyle = 'rgba(180,230,200,0.12)'; g.beginPath(); g.ellipse(x - 4, y - 3, rand(5, 10), rand(2, 4), 0.3, 0, TAU); g.fill(); }
        for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${rand(60, 110) | 0},${rand(120, 170) | 0},${rand(40, 70) | 0},${rand(0.2, 0.5)})`; g.fillRect(rand(0, w), rand(0, h), rand(1, 3), rand(1, 3)); }
      });
      const boss = M.rooms.find(r => r.t === 'boss'), chapel = M.rooms.find(r => r.id === 's4'), cis = M.rooms.find(r => r.id === 's2');
      const inR = (r, x, z) => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.h;
      buildFloor(new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.55, metalness: 0.1, vertexColors: true }), 6,
        (x, z) => inR(boss, x, z) ? [0.95, 1.08, 0.86] : inR(chapel, x, z) ? [1.0, 0.92, 1.05] : inR(cis, x, z) ? [1.02, 1.08, 1.08] : [1, 1.04, 0.96]);
      const wtex = canvasTex(128, 128, (g, w, h) => {
        g.fillStyle = '#080a08'; g.fillRect(0, 0, w, h);
        const rows = 6, bh = h / rows, bw = w / 3;
        for (let r = 0; r < rows; r++) for (let i = -1; i < 4; i++) { g.fillStyle = `hsl(${rand(15, 40)},${rand(14, 24)}%,${rand(12, 20)}%)`; g.fillRect(i * bw + (r % 2) * bw / 2 + 1.5, r * bh + 1.5, bw - 3, bh - 3); }
        for (let i = 0; i < 12; i++) { const x = rand(0, w), l = rand(20, 90); const gr = g.createLinearGradient(0, 0, 0, l); gr.addColorStop(0, 'rgba(10,20,10,0.6)'); gr.addColorStop(1, 'rgba(10,20,10,0)'); g.fillStyle = gr; g.fillRect(x, 0, rand(2, 6), l); }
        const gm = g.createLinearGradient(0, h * 0.55, 0, h); gm.addColorStop(0, 'rgba(60,110,30,0)'); gm.addColorStop(1, 'rgba(70,130,30,0.55)'); g.fillStyle = gm; g.fillRect(0, h * 0.55, w, h * 0.45);
      });
      buildWalls(wtex, 0x101a10, 3.4, 0.8);
      autoTorches({ color: 0xb8ff90, y: 2.3, step: 9, flame: false, base: 14, stand: false });

      const L = { slick: [], curb: [], planks: [], pipes: [], pipeV: [], rings: [], stems: [], caps: [], capsB: [], moss: [], junk: [], junk2: [], bones: [], skulls: [], barrels: [], crates: [], candles: [], flames: [], pews: [], drips: [], rags: [] };
      /* água: textura animada e meio transparente */
      const wtx = canvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#16301a'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${rand(90, 150) | 0},${rand(170, 220) | 0},${rand(80, 120) | 0},${rand(0.12, 0.3)})`; g.lineWidth = rand(1, 3); g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(8, 30), rand(3, 8), rand(-0.3, 0.3), 0, TAU); g.stroke(); }
        for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(200,240,150,${rand(0.1, 0.3)})`; g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(1, 3), 0, TAU); g.fill(); }
      }, 1, 1);
      const waterM = new THREE.MeshStandardMaterial({ map: wtx, transparent: true, opacity: 0.92, roughness: 0.1, metalness: 0.35, emissive: 0x0e3410, emissiveIntensity: 0.45, depthWrite: false });
      const stoneM = std(0x4a4a3e, { roughness: 0.9 }), woodM = std(0x5a4028, { roughness: 0.9 }), rustM = std(0x6a4a2e, { metalness: 0.55, roughness: 0.55 });
      const channel = (x0, z0, x1, z1, gaps = []) => {
        const m = new THREE.Mesh(flatPlane(), waterM); m.scale.set(x1 - x0, 1, z1 - z0); m.position.set((x0 + x1) / 2, 0.03, (z0 + z1) / 2); roomGroup.add(m);
        m.material.map.repeat.set(1, 1);
        const horiz = x1 - x0 > z1 - z0;
        // a água só deixa lento fora das passarelas
        if (horiz) {
          let cur = x0; for (const [a, b] of [...gaps, [x1, x1]]) { if (a - cur > 0.2) hazArea('water', { rect: [cur, z0, a, z1] }, m); cur = b; }
          for (let x = x0 + 0.3; x < x1; x += 0.62) if (!gaps.some(([a, b]) => x > a - 0.3 && x < b + 0.3)) { L.curb.push([x, 0.08, z0 + 0.1, 0, 0.6, 0.16, 0.24]); L.curb.push([x, 0.08, z1 - 0.1, 0, 0.6, 0.16, 0.24]); }
          for (const [a, b] of gaps) { L.planks.push([(a + b) / 2, 0.12, (z0 + z1) / 2, 0, b - a, 0.1, z1 - z0 + 0.6]); for (const x of [a + 0.1, b - 0.1]) L.curb.push([x, 0.3, (z0 + z1) / 2, 0, 0.12, 0.5, z1 - z0 + 0.4]); }
        } else {
          let cur = z0; for (const [a, b] of [...gaps, [z1, z1]]) { if (a - cur > 0.2) hazArea('water', { rect: [x0, cur, x1, a] }, m); cur = b; }
          for (let z = z0 + 0.3; z < z1; z += 0.62) if (!gaps.some(([a, b]) => z > a - 0.3 && z < b + 0.3)) { L.curb.push([x0 + 0.1, 0.08, z, 0, 0.24, 0.16, 0.6]); L.curb.push([x1 - 0.1, 0.08, z, 0, 0.24, 0.16, 0.6]); }
          for (const [a, b] of gaps) L.planks.push([(x0 + x1) / 2, 0.12, (a + b) / 2, 0, x1 - x0 + 0.6, 0.1, b - a]);
        }
        for (let k = 0; k < Math.max(2, (x1 - x0) * (z1 - z0) / 18); k++) L.junk2.push([sr(x0 + 0.4, x1 - 0.4), 0.04, sr(z0 + 0.4, z1 - 0.4), sr(0, 3), sr(0.15, 0.3), 0.08, sr(0.15, 0.3)]);
        M.seWater = M.seWater || []; M.seWater.push([x0, z0, x1, z1]);
      };
      /* cano que despeja lodo na parede norte */
      const fallTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#5a9a2a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${rand(150, 220) | 0},255,${rand(60, 120) | 0},${rand(0.2, 0.5)})`; g.fillRect(rand(0, w), rand(0, h), rand(3, 9), rand(20, 60)); } }, 1, 2);
      const fallM = new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: 0.85, toneMapped: false });
      const outflow = (x, zWall, toZ) => {
        const p = new THREE.Mesh(G('sePipeOut', () => new THREE.CylinderGeometry(0.5, 0.5, 1.2, 14)), rustM); p.rotation.x = Math.PI / 2; p.position.set(x, 2.3, zWall + 0.5); rAdd(p);
        const lip = new THREE.Mesh(G('sePipeLip', () => new THREE.TorusGeometry(0.5, 0.1, 6, 16)), rustM); lip.position.set(x, 2.3, zWall + 1.1); roomGroup.add(lip);
        const f = new THREE.Mesh(G('seFall', () => new THREE.PlaneGeometry(0.75, 2.3)), fallM); f.position.set(x, 1.15, zWall + 1.12); roomGroup.add(f);
        MAP.spots.push({ x, y: 1, z: zWall + 1.6, color: 0x9aff4a, base: 12, flame: false });
        M.seFalls = M.seFalls || []; M.seFalls.push([x, zWall + 1.2, toZ]);
      };
      /* bueiro: buraco escuro com grade na base da parede */
      const drainT = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#020402'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h, 4, w / 2, h, 60); gr.addColorStop(0, 'rgba(120,200,60,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#6a6a5a'; for (let i = 0; i < 6; i++) g.fillRect(8 + i * 21, 0, 6, h); g.fillRect(0, 26, w, 5); });
      const drainM = new THREE.MeshStandardMaterial({ map: drainT, roughness: 0.6, metalness: 0.4, emissive: 0x0a1a06, emissiveIntensity: 1 });
      const drain = (r, x, z, side) => {
        const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = side === 'w' ? Math.PI / 2 : side === 'e' ? -Math.PI / 2 : side === 's' ? Math.PI : 0; roomGroup.add(g);
        const gr = new THREE.Mesh(G('seHole', () => new THREE.CircleGeometry(0.75, 20, 0, Math.PI)), drainM); gr.position.set(0, 0.02, 0.03); g.add(gr);
        const arch = new THREE.Mesh(G('seArch', () => new THREE.TorusGeometry(0.8, 0.12, 6, 20, Math.PI)), stoneM); arch.position.set(0, 0.02, 0.05); g.add(arch);
        const sl = new THREE.Mesh(discGeo(), fadeMat(0x7ac83a, 0.35)); sl.scale.set(1.0, 1, 0.7); sl.position.set(0, 0.03, 0.55); g.add(sl);
        const warn = new THREE.Mesh(ringGeo(), fadeMat(0xff5040, 0)); warn.scale.setScalar(1.2); warn.position.set(0, 0.05, 1.0); g.add(warn);
        const ox = side === 'w' ? 1 : side === 'e' ? -1 : 0, oz = side === 'n' ? 1 : side === 's' ? -1 : 0;
        sewersDrains.push({ r, x, z, sx: x + ox * 1.3, sz: z + oz * 1.3, gr, ringM: warn, warn: 0, wm: 0, n: 0, side });
      };
      const mush = (x, z, n = 4, big = 1) => {
        for (let k = 0; k < n; k++) { const s = sr(0.5, 1.2) * big, xx = x + sr(-0.5, 0.5), zz = z + sr(-0.5, 0.5); L.stems.push([xx, 0.2 * s, zz, 0, s]); (srand() < 0.7 ? L.caps : L.capsB).push([xx, 0.4 * s, zz, 0, s]); }
      };
      const pipeRun = (x0, x1, z, y = 2.7) => { L.pipes.push([(x0 + x1) / 2, y, z, 0, 1, x1 - x0, 1, 0, Math.PI / 2]); for (let x = x0 + 1; x < x1; x += 3) L.rings.push([x, y, z, Math.PI / 2, 1, 1, 1]); };
      const pipeRunZ = (z0, z1, x, y = 2.7) => { L.pipes.push([x, y, (z0 + z1) / 2, 0, 1, z1 - z0, 1, Math.PI / 2, 0]); for (let z = z0 + 1; z < z1; z += 3) L.rings.push([x, y, z, 0, 1, 1, 1]); };
      const junkPile = (x, z, s = 1) => {
        for (let k = 0; k < 7; k++) (k % 2 ? L.junk : L.junk2).push([x + sr(-1, 1) * s, sr(0.1, 0.4) * s, z + sr(-1, 1) * s, sr(0, 3), sr(0.3, 0.7) * s, sr(0.25, 0.5) * s, sr(0.3, 0.7) * s]);
        for (let k = 0; k < 3; k++) L.bones.push([x + sr(-1.2, 1.2) * s, 0.06, z + sr(-1.2, 1.2) * s, sr(0, 3), 1, 1, 1, Math.PI / 2]);
        if (srand() < 0.6) L.skulls.push([x + sr(-0.6, 0.6), 0.5 * s, z + sr(-0.6, 0.6), sr(0, 3)]);
        addObs(x, z, 1.0 * s);
      };
      const barrel = (x, z, tip = false) => { L.barrels.push(tip ? [x, 0.42, z, sr(0, 3), 1, 1, 1, Math.PI / 2] : [x, 0.55, z, sr(0, 3)]); addObs(x, z, 0.5); };
      const crate = (x, z, s = 1) => { L.crates.push([x, 0.45 * s, z, sr(-0.4, 0.4), 0.9 * s, 0.9 * s, 0.9 * s]); addObs(x, z, 0.6 * s); };

      for (const r of M.rooms) {
        const X = f => r.x + r.w * f, Z = f => r.z + r.h * f, cx = X(0.5);
        if (r.id === 's0') {
          channel(r.x + r.w - 5, r.z, r.x + r.w - 1, r.z + r.h);
          outflow(r.x + r.w - 3, r.z, r.z + 2);
          // jato de água que caiu do ralo da prisão
          const sx = r.x + 5, sz = r.z + 4;
          const col = new THREE.Mesh(G('seJet', () => new THREE.CylinderGeometry(0.45, 0.6, 6, 12, 1, true)), new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: 0.55, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })); col.position.set(sx, 3, sz); roomGroup.add(col);
          const pud = new THREE.Mesh(discGeo(), fadeMat(0x6ab83a, 0.45)); pud.scale.setScalar(1.8); pud.position.set(sx, 0.03, sz); roomGroup.add(pud);
          M.seJet = [sx, sz];
          MAP.spots.push({ x: sx, y: 1.5, z: sz, color: 0xa8ff8a, base: 14, flame: false });
          junkPile(r.x + 2, r.z + r.h - 2, 0.8); barrel(r.x + 1.3, r.z + 6.5); crate(r.x + 2.6, r.z + 7.6, 0.8);
          pipeRun(r.x + 0.5, r.x + r.w - 6, r.z + 0.4);
          mush(r.x + 1, r.z + 1, 5);
        }
        if (r.id === 's1') {
          channel(r.x, r.z + 11, r.x + r.w, r.z + 15, [[cx - 2.5, cx + 2.5], [r.x + 7, r.x + 9]]);
          outflow(X(0.28), r.z, r.z + 11); outflow(X(0.72), r.z, r.z + 11);
          pipeRun(r.x + 0.5, X(0.42), r.z + 0.4); pipeRun(X(0.58), r.x + r.w - 0.5, r.z + 0.4);
          pipeRunZ(r.z + 0.5, r.z + r.h - 0.5, r.x + 0.4); pipeRunZ(r.z + 0.5, r.z + r.h - 0.5, r.x + r.w - 0.4, 2.9);
          drain(r, r.x + 0.02, Z(0.8), 'w'); drain(r, r.x + r.w - 0.02, Z(0.8), 'e'); drain(r, X(0.12), r.z + 0.02, 'n'); drain(r, X(0.88), r.z + 0.02, 'n');
          junkPile(r.x + 2.2, r.z + r.h - 2.2); crate(r.x + r.w - 1.5, r.z + r.h - 1.5); barrel(r.x + r.w - 2.8, r.z + r.h - 1.2); barrel(r.x + r.w - 1.3, r.z + r.h - 2.8, true);
          barrel(r.x + 1.3, r.z + 2.5); crate(r.x + 2.6, r.z + 1.6, 0.8);
          for (const [fx, fz] of [[0.05, 0.3], [0.95, 0.3], [0.3, 0.95], [0.68, 0.95]]) mush(X(fx), Z(fz), 4);
        }
        if (r.id === 's2') {
          fountain(cx, Z(0.5), 0x9affd0);
          lightShaft(cx, Z(0.5), 3.6, 0xd8ffe8, 0.1);
          const grate = new THREE.Mesh(G('seSkyG', () => new THREE.PlaneGeometry(3, 3)), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#d8ffe8'; g.fillRect(0, 0, w, h); g.fillStyle = '#101810'; for (let i = 0; i < 5; i++) { g.fillRect(i * 13, 0, 4, h); g.fillRect(0, i * 13, w, 4); } }), transparent: true, opacity: 0.25, toneMapped: false, depthWrite: false }));
          grate.rotation.x = -Math.PI / 2; grate.position.set(cx + 1.5, 0.045, Z(0.5) - 1); roomGroup.add(grate);
          const pT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#1a1c16'; g.fillRect(0, 0, w, h); for (let r2 = 0; r2 < 8; r2++) for (let i = -1; i < 3; i++) { g.fillStyle = `hsl(${rand(20, 40)},${rand(10, 20)}%,${rand(18, 28)}%)`; g.fillRect(i * 64 + (r2 % 2) * 32 + 2, r2 * 16 + 2, 60, 12); } const gm = g.createLinearGradient(0, h * 0.6, 0, h); gm.addColorStop(0, 'rgba(70,130,30,0)'); gm.addColorStop(1, 'rgba(70,130,30,0.6)'); g.fillStyle = gm; g.fillRect(0, h * 0.6, w, h * 0.4); }); pT.repeat.set(3, 2);
          const pm = new THREE.MeshStandardMaterial({ map: pT, roughness: 0.9 });
          for (const [fx, fz] of [[0.18, 0.28], [0.82, 0.28], [0.18, 0.75], [0.82, 0.75]]) {
            const x = X(fx), z = Z(fz);
            const c = new THREE.Mesh(G('seCol', () => new THREE.CylinderGeometry(0.75, 0.85, 4.4, 12)), pm); c.position.set(x, 2.2, z); rAdd(c);
            const w = new THREE.Mesh(discGeo(), fadeMat(0x5aa87a, 0.35)); w.scale.setScalar(1.5); w.position.set(x, 0.03, z); roomGroup.add(w);
            mush(x + 0.9, z + 0.6, 4, 1.2); addObs(x, z, 0.9);
          }
          // altarzinho velho com velas
          const ax = r.x + 2.2, az = r.z + 2.2;
          const alt = new THREE.Mesh(G('seAlt', () => new THREE.BoxGeometry(1.6, 0.9, 1.0)), stoneM); alt.position.set(ax, 0.45, az); rAdd(alt); addObs(ax, az, 0.9);
          for (let k = 0; k < 4; k++) { const x = ax + sr(-0.6, 0.6), z = az + sr(-0.3, 0.3), h = sr(0.2, 0.4); L.candles.push([x, 0.9 + h / 2, z, 0, 1, h, 1]); L.flames.push([x, 0.95 + h, z]); }
          MAP.spots.push({ x: ax, y: 1.6, z: az + 0.6, color: 0xffc070, base: 10, flame: false });
          junkPile(r.x + r.w - 2, r.z + r.h - 2, 0.7);
          for (let k = 0; k < 8; k++) mush(X(sr(0.05, 0.95)), Z(sr(0.05, 0.95)), 2, 0.8);
        }
        if (r.id === 's3') {
          channel(r.x + 1, r.z, r.x + 4, r.z + r.h, [[Z(0.45) - 1.2, Z(0.45) + 1.2]]);
          outflow(r.x + 2.5, r.z, r.z + 3);
          // o grande ninho: anel de trapos e palha
          const nx = X(0.62), nz = r.z + 4.2;
          for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; L.rags.push([nx + Math.sin(a) * 2.2, 0.3, nz + Math.cos(a) * 1.6, a, sr(0.5, 0.8), sr(0.35, 0.55), sr(0.5, 0.8)]); }
          for (let k = 0; k < 8; k++) L.bones.push([nx + sr(-1.2, 1.2), 0.08, nz + sr(-0.8, 0.8), sr(0, 3), 1, 1, 1, Math.PI / 2]);
          L.skulls.push([nx - 0.5, 0.16, nz + 0.2, 0], [nx + 0.6, 0.16, nz - 0.3, 1]);
          addObs(nx - 1.6, nz, 0.9); addObs(nx + 1.6, nz, 0.9); addObs(nx, nz - 1.2, 0.9);
          junkPile(r.x + r.w - 2.2, Z(0.5), 1.1); junkPile(r.x + 7, r.z + r.h - 2.4, 1.0); junkPile(r.x + r.w - 2.5, r.z + r.h - 2.5, 0.9);
          barrel(r.x + r.w - 1.4, r.z + 9, true); crate(r.x + r.w - 1.5, r.z + 10.5, 0.8);
          drain(r, r.x + r.w - 0.02, Z(0.3), 'e'); drain(r, X(0.86), r.z + 0.02, 'n'); drain(r, r.x + r.w - 0.02, Z(0.78), 'e');
          pipeRunZ(r.z + 0.5, r.z + r.h - 0.5, r.x + r.w - 0.4);
          for (let k = 0; k < 10; k++) L.bones.push([X(sr(0.2, 0.9)), 0.06, Z(sr(0.2, 0.9)), sr(0, 3), 1, 1, 1, Math.PI / 2]);
          for (const [fx, fz] of [[0.25, 0.95], [0.95, 0.1], [0.25, 0.05]]) mush(X(fx), Z(fz), 4);
        }
        if (r.id === 's4') {
          // altar com estátua de lodo na parede leste
          const ax = r.x + r.w - 1.8, az = Z(0.5) - 2;
          const alt = new THREE.Mesh(G('seAltB', () => new THREE.BoxGeometry(1.4, 1.0, 3.0)), stoneM); alt.position.set(ax, 0.5, az); rAdd(alt);
          const idol = sewersBuildSlime(1.6); idol.position.set(ax + 0.2, 1.0, az); idol.rotation.y = -Math.PI / 2; roomGroup.add(idol);
          for (let k = 0; k < 8; k++) { const x = ax + sr(-0.5, 0.5), z = az + sr(-1.3, 1.3), h = sr(0.2, 0.5); L.candles.push([x, 1.0 + h / 2, z, 0, 1, h, 1]); L.flames.push([x, 1.05 + h, z]); }
          MAP.spots.push({ x: ax - 1, y: 1.8, z: az, color: 0xc070ff, base: 18, flame: false });
          addObs(ax, az - 0.8, 0.9); addObs(ax, az + 0.8, 0.9);
          hazArea('se_lodo', { x: ax - 3.2, z: az, r: 1.6 });
          // bancos
          for (const zz of [Z(0.66), Z(0.8)]) for (const xx of [X(0.3), X(0.68)]) { L.pews.push([xx, 0.4, zz, 0, 3.2, 0.14, 0.7]); L.pews.push([xx, 0.75, zz + 0.32, 0, 3.2, 0.6, 0.1]); for (const s of [-1.3, 1.3]) L.pews.push([xx + s, 0.2, zz, 0, 0.12, 0.4, 0.6]); addObs(xx - 0.9, zz, 0.6); addObs(xx + 0.9, zz, 0.6); }
          // tochas roxas da Ordem
          for (const [x, z] of [[ax - 0.5, az - 2.4], [ax - 0.5, az + 2.4]]) { L.candles.push([x, 0.9, z, 0, 2.2, 1.8, 2.2]); L.flames.push([x, 1.9, z]); MAP.spots.push({ x, y: 2, z, color: 0xb070ff, base: 14, flame: false }); addObs(x, z, 0.4); }
          drain(r, X(0.2), r.z + 0.02, 'n'); drain(r, r.x + 0.02, Z(0.85), 'w');
          pipeRun(X(0.6), r.x + r.w - 0.5, r.z + 0.4);
          junkPile(r.x + 2, r.z + 2, 0.8); crate(r.x + 1.4, r.z + r.h - 1.4); barrel(r.x + 2.6, r.z + r.h - 1.2);
          for (const [fx, fz] of [[0.95, 0.95], [0.45, 0.05], [0.05, 0.5]]) mush(X(fx), Z(fz), 4);
        }
        if (r.id === 's5') {
          channel(r.x + 3, r.z, r.x + 7, r.z + 17, [[r.z + 8, r.z + 10]]);
          channel(r.x + r.w - 7, r.z, r.x + r.w - 3, r.z + 17, [[r.z + 8, r.z + 10]]);
          outflow(r.x + 5, r.z, r.z + 2); outflow(r.x + r.w - 5, r.z, r.z + 2);
          // poças de lodo junto aos canos do trono
          for (const fx of [0.32, 0.68]) { const x = X(fx); outflow(x, r.z, r.z + 2); hazArea('se_lodo', { x, z: r.z + 2.6, r: 1.9 }); }
          for (const [fx, fz] of [[0.2, 0.86], [0.8, 0.86]]) junkPile(X(fx), Z(fz), 1.2);
          for (const [fx, fz] of [[0.04, 0.55], [0.96, 0.55]]) junkPile(X(fx), Z(fz), 0.8);
          drain(r, r.x + 0.02, Z(0.86), 'w'); drain(r, r.x + r.w - 0.02, Z(0.86), 'e'); drain(r, X(0.2), r.z + 0.02, 'n'); drain(r, X(0.8), r.z + 0.02, 'n');
          pipeRun(r.x + 8, X(0.28), r.z + 0.4); pipeRun(X(0.72), r.x + r.w - 8, r.z + 0.4); pipeRun(X(0.36), X(0.64), r.z + 0.4, 3.0);
          for (let k = 0; k < 14; k++) L.bones.push([X(sr(0.15, 0.85)), 0.06, Z(sr(0.3, 0.9)), sr(0, 3), 1, 1, 1, Math.PI / 2]);
          for (let k = 0; k < 8; k++) L.slick.push([X(sr(0.2, 0.8)), 0.031, Z(sr(0.3, 0.9)), sr(0, 3), sr(1.2, 2.6), 1, sr(0.8, 1.8)]);
          for (const [fx, fz] of [[0.12, 0.95], [0.88, 0.95], [0.12, 0.04], [0.88, 0.04]]) mush(X(fx), Z(fz), 5, 1.2);
        }
        if (r.t === 'combat' || r.t === 'calm') wallScatter(r, 6, (x, z) => { if (srand() < 0.6) mush(x, z, 3); else L.junk2.push([x, 0.15, z, sr(0, 3), sr(0.3, 0.5), sr(0.2, 0.3), sr(0.3, 0.5)]); });
      }
      /* luzes esverdeadas viram tufos de cogumelos luminosos */
      for (const s of MAP.spots) if (s.rot !== undefined) { const x = s.x + (s.lx || 0) * 0.5, z = s.z + (s.lz || 0) * 0.5; mush(x, z, 3, 1.1); L.moss.push([s.x, s.y - 0.4, s.z, (s.rot || 0) * Math.PI / 2, 0.9, 0.5, 0.25]); s.y = 0.9; }
      /* corredores com canos */
      for (const c of MAP.cors) { if (c.h > c.w) pipeRunZ(c.z + 0.3, c.z + c.h - 0.3, c.x + 0.4, 2.4); else pipeRun(c.x + 0.3, c.x + c.w - 0.3, c.z + 0.4, 2.4); }

      inst(G('seCurb', () => new THREE.BoxGeometry(1, 1, 1)), stoneM, [...L.curb]);
      inst(discGeo(), fadeMat(0x7ac83a, 0.16), L.slick, false);
      inst(G('seCurb', () => new THREE.BoxGeometry(1, 1, 1)), woodM, [...L.planks, ...L.pews]);
      inst(G('sePipe', () => new THREE.CylinderGeometry(0.22, 0.22, 1, 10)), rustM, L.pipes);
      inst(G('sePipeR', () => new THREE.TorusGeometry(0.26, 0.06, 6, 14)), rustM, L.rings, false);
      inst(G('seStem', () => new THREE.CylinderGeometry(0.05, 0.08, 0.4, 6)), std(0xe0e8d8), L.stems, false);
      inst(G('seCap', () => new THREE.SphereGeometry(0.2, 10, 6, 0, TAU, 0, Math.PI / 2)), std(0xe8fff0, { emissive: 0xb0ffd0, emissiveIntensity: 0.65 }), L.caps, false);
      inst(G('seCap', () => new THREE.SphereGeometry(0.2, 10, 6, 0, TAU, 0, Math.PI / 2)), std(0xd8ff8a, { emissive: 0xa8ff4a, emissiveIntensity: 0.8 }), L.capsB, false);
      inst(G('seMoss', () => new THREE.SphereGeometry(1, 8, 6)), std(0x3a6a22, { roughness: 1 }), L.moss, false);
      inst(G('seJunk', () => new THREE.DodecahedronGeometry(1)), std(0x4a4232, { roughness: 1, flatShading: true }), L.junk);
      inst(G('seJunk', () => new THREE.DodecahedronGeometry(1)), std(0x3a4a2a, { roughness: 1, flatShading: true }), L.junk2);
      inst(G('seRag', () => new THREE.DodecahedronGeometry(1)), std(0x7a6a48, { roughness: 1, flatShading: true }), L.rags);
      inst(G('seBone', () => new THREE.CylinderGeometry(0.05, 0.05, 0.55, 5)), std(0xd8cdb0), L.bones, false);
      inst(G('seSkull', () => new THREE.SphereGeometry(0.17, 10, 8)), std(0xe6dcc0), L.skulls, false);
      inst(G('seBarrel', () => new THREE.CylinderGeometry(0.42, 0.42, 1.1, 12)), std(0x4a5a2e, { roughness: 0.8, metalness: 0.3 }), L.barrels);
      inst(G('seCrate', () => new THREE.BoxGeometry(1, 1, 1)), std(0x5a4a30, { roughness: 0.95 }), L.crates);
      inst(G('seCandle', () => new THREE.CylinderGeometry(0.06, 0.06, 1, 6)), std(0xe0d8b0), L.candles, false);
      inst(G('seFlame', () => new THREE.SphereGeometry(0.07, 6, 5)), BM(0xd8a0ff), L.flames, false);

      const jet = M.seJet, falls = M.seFalls || [], water = M.seWater || [];
      return dt => {
        wtx.offset.x += dt * 0.025; wtx.offset.y += dt * 0.012; fallTex.offset.y -= dt * 0.5;
        const nearCam = (x, z, d = 26) => Math.abs(x - camTarget.x) < d && Math.abs(z - camTarget.z) < d * 0.8;
        if (jet && nearCam(jet[0], jet[1]) && Math.random() < dt * 14) emit(jet[0] + rand(-0.5, 0.5), 0.2, jet[1] + rand(-0.5, 0.5), 0xa8ff8a, 1, { speed: 1.5, up: 2, life: 0.5, size: 0.4 });
        for (const [x, z] of falls) if (nearCam(x, z) && Math.random() < dt * 8) emit(x + rand(-0.3, 0.3), 0.15, z + 0.2, 0xb8ff6a, 1, { speed: 1.2, up: 1.6, life: 0.5, size: 0.45 });
        if (Math.random() < dt * 5) { const [x0, z0, x1, z1] = water[Math.floor(Math.random() * water.length)] || [0, 0, 0, 0]; const x = rand(x0, x1), z = rand(z0, z1); if (nearCam(x, z)) emit(x, 0.06, z, 0xc8ff9a, 1, { speed: 0.05, up: 0.3, life: 1.0, size: 0.3, grav: 0 }); }
        if (Math.random() < dt * 6) emit(camTarget.x + rand(-18, 18), 3.4, camTarget.z + rand(-12, 12), 0x9ad8a0, 1, { speed: 0, up: 0, down: true, life: 0.8, size: 0.18, grav: 6 });
        for (const d of sewersDrains) {
          const on = d.warn > 0;
          d.gr.position.x = on ? Math.sin(S.clock * 50) * 0.05 : 0;
          d.wm += ((on ? 0.6 + 0.3 * Math.sin(S.clock * 14) : 0) - d.wm) * Math.min(1, dt * 10);
          d.ringM.material.opacity = d.wm;
        }
        if (S.mode !== 'play') return;
        /* dicas na primeira vez */
        for (const e of enemies) {
          if (e.dead || e.spawnT > 0 || sewersSeen[e.type]) continue;
          sewersSeen[e.type] = true;
          if (e.type === 'se_gosma') hint('se_gosma', 'Dica: a gosma deixa um rastro que deixa vocês lentos, e uma poça venenosa quando morre.');
          if (e.type === 'se_sapo') hint('se_sapo', 'Dica: o sapo cospe lodo onde o círculo verde aparece. Saia de cima.');
        }
        if (!sewersSeen.water) for (const pl of players) if (!pl.dead && water.some(w => pl.pos.x > w[0] && pl.pos.x < w[2] && pl.pos.z > w[1] && pl.pos.z < w[3])) { sewersSeen.water = true; hint('se_agua', 'Dica: a água do canal deixa vocês lentos. Usem as passarelas de madeira.'); break; }
        /* gosmas mortas deixam poça venenosa */
        for (const e of enemies) if (e.type === 'se_gosma' && e.dead && !e.sePud) { e.sePud = true; addHazard(e.pos.x, e.pos.z, 1.5, 'poison', 3.5); }
        /* bueiros soltam ratos durante a luta */
        const r = S.cur;
        if (r && S.state === 'fight') {
          const ds = sewersDrains.filter(d => d.r.id === r.id);
          const key = r.id + ':' + S.wave;
          if (r.seKey !== key) { r.seKey = key; r.seLeft = r.t === 'boss' ? 0 : 2 + NP(); r.seT = 4.5; }
          r.seT -= dt;
          const alive = enemies.filter(e => !e.dead).length;
          if (r.seT <= 0 && r.seLeft > 0 && ds.length && alive < 11) {
            r.seT = rand(5, 7);
            const ok = ds.filter(d => d.warn <= 0 && players.every(p => p.dead || Math.hypot(p.pos.x - d.sx, p.pos.z - d.sz) > 3.5));
            const d = ok[Math.floor(Math.random() * ok.length)];
            if (d) { const n = Math.min(2, r.seLeft); r.seLeft -= n; sewersOpenDrain(d, n); hint('se_bueiro', 'Dica: quando a grade de um bueiro treme, ratos vão sair dali.'); }
          }
        }
        for (const d of sewersDrains) {
          if (d.warn <= 0) continue;
          d.warn -= dt;
          if (Math.random() < dt * 12) emit(d.sx, 0.3, d.sz, 0x9aff4a, 1, { speed: 1.2, up: 1.2, life: 0.4, size: 0.4 });
          if (d.warn <= 0) {
            if (!S.cur || S.state !== 'fight') continue;
            emit(d.sx, 0.5, d.sz, 0x7ac83a, 18, { speed: 3, up: 3, life: 0.5, size: 0.5 });
            for (let i = 0; i < d.n; i++) { const p = { x: d.sx + rand(-0.6, 0.6), z: d.sz + rand(-0.6, 0.6) }; collide(p, 0.4); spawnEnemy('se_rato', p.x, p.z); }
          }
        }
        /* Lodo-Rei: encolhe com a vida e solta gosmas quando é ferido */
        const B = S.boss;
        if (B && B.type === 'lodorei') {
          const ud = B.mesh.userData, f = clamp(B.hp / B.maxHp, 0, 1);
          if (B.seNext === undefined) B.seNext = 0.86;
          if (!B.dead && f < B.seNext && B.spawnT <= 0) {
            B.seNext -= 0.14;
            const n = f < 0.25 ? 3 : 2, alive = enemies.filter(e => !e.dead).length;
            for (let i = 0; i < n && alive + i < 12; i++) {
              const a = Math.random() * TAU, dd = rand(3.5, 6.5), t = { x: B.pos.x + Math.sin(a) * dd, z: B.pos.z + Math.cos(a) * dd }; collide(t, 0.7);
              telegraph(t.x, t.z, 0.9, 0.7, SEWERS_ACCENT, tt => { if (!S.boss) return; spawnEnemy('se_gosma', tt.x, tt.z); emit(tt.x, 0.5, tt.z, SEWERS_ACCENT, 14, { speed: 2.5, up: 3, life: 0.5, size: 0.5 }); }, k => { emit(B.pos.x + (t.x - B.pos.x) * k, 1 + Math.sin(k * Math.PI) * 4, B.pos.z + (t.z - B.pos.z) * k, 0x9aff4a, 1, { speed: 0, up: 0, life: 0.2, size: 0.9, grav: 0 }); });
            }
            floatText(B.pos.x, 5.2, B.pos.z, 'Blurp!', '#c8ff6a', 'big');
            emit(B.pos.x, 2.5, B.pos.z, SEWERS_ACCENT, 30, { speed: 5, up: 5, life: 0.6, size: 0.7 });
            hint('se_divide', 'Dica: o Lodo-Rei solta gosmas quando é ferido. Limpem as pequenas antes que cerquem vocês.');
          }
          const body = ud.seBody;
          if (body && !B.dead) {
            const sc = 0.78 + 0.22 * f; body.scale.x = body.scale.z = sc * (1 + 0.04 * Math.sin(S.clock * 3));
            if (!B.act || !B.act.seJump) { body.scale.y = sc * (1 - 0.04 * Math.sin(S.clock * 3)); body.position.y += (0 - body.position.y) * Math.min(1, dt * 8); }
          }
          if (!B.dead && Math.random() < dt * 4) sewersPuddle(B.pos.x + rand(-1.5, 1.5), B.pos.z + rand(-1.5, 1.5), 0.9, 2.5);
        }
      };
    },

    hazards: {
      se_lodo: { color: 0x8ac83a, opacity: 0.5, pl(pl) { pl.slowT = Math.max(pl.slowT, 0.2); pl.slowK = Math.min(pl.slowK, 0.6); } }
    },
    enemies: {
      se_rato: { name: 'Rato Gigante', ai: 'melee', hp: 13, speed: 6.0, r: 0.38, h: 0.9, dmg: 5, atkCd: 0.75, wind: 0.22, build: sewersBuildRat, color: 0xb0a090 },
      se_gosma: { name: 'Gosma do Esgoto', ai: 'se_gosma', hp: 46, speed: 2.7, r: 0.62, h: 1.3, dmg: 10, atkCd: 1.2, wind: 0.5, build: () => sewersBuildSlime(1), color: 0x9aff4a },
      se_sapo: { name: 'Sapo Cuspidor', ai: 'se_sapo', hp: 36, speed: 3.2, r: 0.6, h: 1.3, dmg: 9, build: sewersBuildToad, color: 0x8ac84a }
    },
    ai: {
      se_gosma(e, dt, c) {
        AI.melee(e, dt, c);
        const b = e.mesh.userData.seBody;
        if (b) { const s = Math.sin(e.walk * 3 + e.wob); b.scale.set(1 + 0.1 * s, 1 - 0.12 * s, 1 + 0.1 * s); }
        e.seTrail = (e.seTrail ?? 1) - dt;
        if (e.seTrail <= 0) { e.seTrail = 1.2; sewersPuddle(e.pos.x, e.pos.z, 0.85, 3.2); }
      },
      se_sapo(e, dt, c) {
        const b = e.mesh.userData.seBody;
        e.atk -= dt * c.slow;
        if (e.hop > 0) {
          e.hop -= dt; const k = 1 - e.hop / 0.45;
          moveE(e, e.hx, e.hz, 7.5 * c.slow, dt); e.face = Math.atan2(e.hx, e.hz);
          if (b) b.position.y = Math.sin(k * Math.PI) * 0.9;
          if (e.hop <= 0 && b) { b.position.y = 0; emit(e.pos.x, 0.2, e.pos.z, 0x7ac83a, 6, { speed: 1.5, up: 1, life: 0.3, size: 0.4 }); }
          return;
        }
        if (b) { b.position.y = 0; b.scale.y = 1 - (e.wind > 0 ? 0.15 * Math.sin(S.clock * 30) : 0); }
        e.face = Math.atan2(c.ux, c.uz);
        if (e.wind > 0) {
          e.wind -= dt * c.slow;
          if (e.wind <= 0) {
            const tx = e.seTx, tz = e.seTz, dx = tx - e.pos.x, dz = tz - e.pos.z, d = Math.hypot(dx, dz) || 1;
            enemyShot(e, dx / d, dz / d, 9, e.T.dmg, 0x9aff4a, 0.42, { life: Math.max(0.2, (d - e.r - 0.4) / 9), onEnd: p => { if (p.owner === 'e') sewersPuddle(p.x, p.z, 1.5, 5); } });
            e.atk = rand(2.6, 3.4);
          }
          return;
        }
        e.hopT = (e.hopT ?? rand(0.8, 1.6)) - dt;
        if (e.hopT <= 0) {
          e.hopT = rand(1.1, 1.8); e.hop = 0.45;
          let mx, mz; if (c.dist > 10) { mx = c.ux; mz = c.uz; } else if (c.dist < 5.5) { mx = -c.ux; mz = -c.uz; } else { const s = Math.random() < 0.5 ? 1 : -1; mx = -c.uz * s; mz = c.ux * s; }
          e.hx = mx; e.hz = mz; return;
        }
        if (e.atk <= 0 && c.dist < 13) {
          e.wind = 0.75; e.seTx = P.pos.x; e.seTz = P.pos.z;
          telegraph(e.seTx, e.seTz, 1.5, 0.75 + clamp(c.dist / 9, 0.2, 1.4), 0x9aff4a, () => {});
        }
      }
    },
    bosses: {
      lodorei: {
        type: { name: 'Lodo-Rei, Senhor do Esgoto', hp: 1300, speed: 1.7, r: 2.1, h: 5, build: sewersBuildKing, color: SEWERS_ACCENT },
        def: {
          pools: [['se_salto', 'volley', 'spores'], ['se_salto', 'se_bueiros', 'spores', 'ring'], ['se_salto', 'se_bueiros', 'spores', 'ring', 'spiral']],
          summon: ['se_rato', 'se_rato', 'se_gosma'], c1: 0x9aff4a, c2: 0xd8ff6a, c3: 0x7ac83a, keep: 5,
          intro: 'Lodo-Rei: Blurp! Mais comida para o meu reino!',
          p2: 'Lodo-Rei: Ratinhos! Saiam dos bueiros!',
          p3: 'Lodo-Rei: Vou engolir vocês inteiros! BLURP!',
          death: 'Lodo-Rei: Meu reino... escorre... pelo ralo...',
          tip: 'Dica: quando aparecer um círculo verde embaixo de vocês, corram. O Lodo-Rei vai cair ali.'
        }
      }
    },
    bossPatterns: {
      /* salto esmagador: marca o chão, pula, cai, espalha lodo e (a partir da fase 2) solta gosmas */
      se_salto(e, ph, c) {
        const t = { x: P.pos.x, z: P.pos.z }; collide(t, e.r);
        const R = ph === 3 ? 4.2 : 3.8, warn = ph === 3 ? 0.85 : 1.1, sx = e.pos.x, sz = e.pos.z;
        telegraph(t.x, t.z, R, warn, SEWERS_ACCENT, () => {});
        e.slamT = 1;
        e.act = { t: 9, lock: true, k: 0, seJump: true, fn(dt) {
          this.k += dt; const body = e.mesh.userData.seBody;
          if (this.k < 0.35) { if (body) body.scale.y = 0.65 + 0.35 * (1 - this.k / 0.35) * 0.3; return; }
          const p = clamp((this.k - 0.35) / (warn - 0.35), 0, 1);
          e.pos.x = sx + (t.x - sx) * p; e.pos.z = sz + (t.z - sz) * p;
          if (body) { body.position.y = Math.sin(p * Math.PI) * 6; body.scale.y = 1.1; }
          if (p >= 1) {
            if (body) { body.position.y = 0; body.scale.y = 0.7; }
            boom(t.x, t.z, SEWERS_ACCENT, 40); ringFx(t.x, t.z, SEWERS_ACCENT, R + 0.5); shake(0.5);
            eachPlayer(pl => { if (Math.hypot(pl.pos.x - t.x, pl.pos.z - t.z) < R + pl.r * 0.5) { const r = hurtPlayer(22, t); if (r === true) { const dx = pl.pos.x - t.x, dz = pl.pos.z - t.z, l = Math.hypot(dx, dz) || 1; pl.kb.x += dx / l * 14; pl.kb.z += dz / l * 14; } } });
            for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.random() * 0.5; sewersPuddle(t.x + Math.sin(a) * R * 0.85, t.z + Math.cos(a) * R * 0.85, 1.1, 5); }
            if (ph >= 2 && enemies.filter(o => !o.dead).length < 10) for (const s of [-1, 1]) { const q = { x: t.x + s * (R + 0.8), z: t.z }; collide(q, 0.7); spawnEnemy('se_gosma', q.x, q.z); }
            this.t = 0;
          }
        } };
      },
      /* bueiros: todos os bueiros da sala tremem e soltam ratos */
      se_bueiros(e, ph) {
        const r = S.cur; if (!r) return;
        const ds = sewersDrains.filter(d => d.r.id === r.id && d.warn <= 0);
        const alive = enemies.filter(o => !o.dead).length;
        let budget = Math.max(0, 11 - alive);
        for (const d of ds) { if (budget <= 0) break; const n = Math.min(ph === 3 ? 2 : 1, budget); budget -= n; sewersOpenDrain(d, n); }
        e.slamT = 0.6;
      }
    }
  });
})();

