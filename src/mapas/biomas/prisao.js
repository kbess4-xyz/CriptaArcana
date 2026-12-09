/* ---------- A Prisão de Pedra Negra (key 'prison') ----------
   Primeiro mapa do jogo. Mecânica própria: sinos de alarme. Durante a luta, um guarda que vive demais
   corre até um sino; se ficar tocando por alguns segundos, chama reforços. Derrubá-lo antes evita o alarme. */
(() => {
  const PRISON_LIGHT = [0xb8c4e0, 0x241c20, 0.82, 0xffb070, 1.1, 0x08080c];
  const PRISON_YARD = [0xa8c0ff, 0x18202c, 0.86, 0xb8d0ff, 1.35, 0x0a0e16];
  const PRISON_TORTURE = [0xffa888, 0x2a1010, 0.72, 0xff8a58, 1.1, 0x0c0606];
  const PRISON_KENNEL = [0xffc890, 0x261c14, 0.78, 0xffb070, 1.15, 0x0c0906];
  const PRISON_BOSS = [0xffb880, 0x24161a, 0.86, 0xffa060, 1.2, 0x0c0806];
  const PRISON_ACCENT = 0xffa040;

  /* ---------- modelos ---------- */
  const prisonMats = {};
  const prisonM = (k, f) => prisonMats[k] || (prisonMats[k] = f());
  function prisonBuildGuard() {
    const g = new THREE.Group();
    const steel = std(0xc0c8d4, { metalness: 0.55, roughness: 0.35 }), mail = std(0x7a808c, { metalness: 0.5, roughness: 0.5 });
    const tabard = std(0xc02a32, { roughness: 0.85 }), dark = std(0x34303a), skin = std(0xd8a07a), wood = std(0x8a5a32);
    for (const s of [-1, 1]) {
      part(g, gaitGeometry('leg','prgLeg', () => new THREE.CylinderGeometry(0.11, 0.13, 0.72, 8)), dark, s * 0.17, 0.36, 0);
      part(g, gaitGeometry('foot','prgBoot', () => new THREE.BoxGeometry(0.22, 0.16, 0.34)), std(0x2a1c14), s * 0.17, 0.08, 0.05);
    }
    part(g, G('prgBody', () => new THREE.CylinderGeometry(0.32, 0.38, 0.8, 12)), mail, 0, 1.08, 0);
    part(g, G('prgTab', () => new THREE.BoxGeometry(0.46, 0.95, 0.06)), tabard, 0, 0.98, 0.33);
    part(g, G('prgEmb', () => new THREE.CircleGeometry(0.1, 14)), BM(0x2a0a3a), 0, 1.2, 0.365);
    part(g, G('prgEmbR', () => new THREE.TorusGeometry(0.11, 0.025, 6, 16)), BM(0xb070ff), 0, 1.2, 0.37);
    part(g, G('prgBelt', () => new THREE.CylinderGeometry(0.4, 0.4, 0.1, 12)), std(0x3a2416), 0, 0.74, 0);
    for (const s of [-1, 1]) {
      part(g, G('prgPaul', () => new THREE.SphereGeometry(0.17, 10, 8, 0, TAU, 0, Math.PI / 2)), steel, s * 0.38, 1.42, 0);
      part(g, G('prgArm', () => new THREE.CylinderGeometry(0.08, 0.08, 0.55, 8)), mail, s * 0.44, 1.12, 0.06).rotation.x = -0.5;
    }
    part(g, G('prgHead', () => new THREE.SphereGeometry(0.26, 14, 10)), skin, 0, 1.66, 0);
    part(g, G('prgHelm', () => new THREE.SphereGeometry(0.29, 14, 10, 0, TAU, 0, 1.45)), steel, 0, 1.7, 0);
    part(g, G('prgBrim', () => new THREE.CylinderGeometry(0.44, 0.44, 0.04, 16)), steel, 0, 1.72, 0);
    part(g, G('prgVisor', () => new THREE.BoxGeometry(0.34, 0.06, 0.05)), dark, 0, 1.64, 0.25);
    for (const s of [-1, 1]) part(g, G('prgEye', () => new THREE.SphereGeometry(0.04, 6, 6)), BM(0xff6a3a), s * 0.09, 1.6, 0.25);
    const sh = new THREE.Group(); sh.position.set(-0.46, 1.02, 0.34); g.add(sh);
    part(sh, G('prgShield', () => new THREE.BoxGeometry(0.62, 0.92, 0.08)), wood, 0, 0, 0);
    part(sh, G('prgShRim', () => new THREE.BoxGeometry(0.68, 0.98, 0.05)), std(0x3a3a42, { metalness: 0.7, roughness: 0.4 }), 0, 0, -0.02);
    part(sh, G('prgShSun', () => new THREE.CircleGeometry(0.16, 16)), BM(0x1a0a24), 0, 0.08, 0.05);
    part(sh, G('prgShRing', () => new THREE.TorusGeometry(0.18, 0.03, 6, 18)), BM(0xffa040), 0, 0.08, 0.055);
    sh.rotation.y = 0.25; g.userData.prShield = sh;
    const mace = new THREE.Group(); mace.position.set(0.44, 0.95, 0.32); g.add(mace);
    part(mace, G('prgHandle', () => new THREE.CylinderGeometry(0.035, 0.035, 0.7, 6)), wood, 0, 0, 0).rotation.x = 1.1;
    part(mace, G('prgMace', () => new THREE.DodecahedronGeometry(0.15)), steel, 0, 0.16, 0.32);
    return g;
  }
  function prisonBuildCrossbow() {
    const g = new THREE.Group();
    const leather = std(0x9a6a3a, { roughness: 0.9 }), hood = std(0x52643e, { roughness: 0.95 }), dark = std(0x221e1a), wood = std(0x7a5230), steel = std(0x9aa4b2, { metalness: 0.7, roughness: 0.35 });
    for (const s of [-1, 1]) part(g, gaitGeometry('leg','prbLeg', () => new THREE.CylinderGeometry(0.1, 0.12, 0.72, 8)), dark, s * 0.16, 0.36, 0);
    part(g, G('prbBody', () => new THREE.CylinderGeometry(0.28, 0.36, 0.8, 10)), leather, 0, 1.08, 0);
    part(g, G('prbCape', () => new THREE.ConeGeometry(0.46, 0.7, 10)), hood, 0, 1.25, -0.05);
    part(g, G('prbHood', () => new THREE.SphereGeometry(0.29, 12, 10)), hood, 0, 1.68, -0.02);
    part(g, G('prbFace', () => new THREE.SphereGeometry(0.2, 10, 8)), BM(0x120e0c), 0, 1.64, 0.12);
    for (const s of [-1, 1]) part(g, G('prbEye', () => new THREE.SphereGeometry(0.04, 6, 6)), BM(0xffc050), s * 0.07, 1.67, 0.3);
    const cb = new THREE.Group(); cb.position.set(0.12, 1.15, 0.45); g.add(cb);
    part(cb, G('prbStock', () => new THREE.BoxGeometry(0.09, 0.09, 0.75)), wood, 0, 0, 0);
    const bow = part(cb, G('prbBow', () => new THREE.TorusGeometry(0.36, 0.03, 6, 16, Math.PI)), steel, 0, 0, 0.28); bow.rotation.x = -Math.PI / 2;
    part(cb, G('prbStr', () => new THREE.BoxGeometry(0.72, 0.01, 0.01)), BM(0xe8dcc0), 0, 0, 0.28);
    part(cb, G('prbBolt', () => new THREE.BoxGeometry(0.03, 0.03, 0.5)), BM(0xffb060), 0, 0.06, 0.18);
    const q = part(g, G('prbQuiv', () => new THREE.CylinderGeometry(0.1, 0.1, 0.55, 8)), std(0x4a2e1c), 0.2, 1.2, -0.32); q.rotation.z = -0.35;
    return g;
  }
  function prisonBuildDog() {
    const g = new THREE.Group(), fur = std(0x9a6034, { roughness: 0.9 }), dark = std(0x3a2418), steel = std(0xb0b8c4, { metalness: 0.8, roughness: 0.3 });
    part(g, G('prdBody', () => new THREE.BoxGeometry(0.58, 0.56, 1.15)), fur, 0, 0.78, -0.05);
    part(g, G('prdChest', () => new THREE.BoxGeometry(0.66, 0.62, 0.45)), fur, 0, 0.84, 0.38);
    part(g, G('prdHead', () => new THREE.BoxGeometry(0.46, 0.42, 0.44)), fur, 0, 1.02, 0.72);
    part(g, G('prdSnout', () => new THREE.BoxGeometry(0.3, 0.22, 0.3)), dark, 0, 0.92, 1.02);
    part(g, G('prdJaw', () => new THREE.BoxGeometry(0.26, 0.08, 0.26)), BM(0x8a1a1a), 0, 0.8, 1.0);
    const col = part(g, G('prdCollar', () => new THREE.TorusGeometry(0.3, 0.06, 6, 16)), std(0x5a1a14), 0, 0.98, 0.5); col.rotation.x = 1.2;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const sp = part(g, G('prdSpk', () => new THREE.ConeGeometry(0.04, 0.14, 5)), steel, Math.sin(a) * 0.34, 0.98 + Math.cos(a) * 0.12, 0.5 + Math.cos(a) * 0.3); sp.rotation.set(Math.cos(a) * 1.2, 0, -Math.sin(a) * 1.5); }
    for (const s of [-1, 1]) {
      part(g, G('prdEar', () => new THREE.BoxGeometry(0.1, 0.16, 0.08)), dark, s * 0.18, 1.24, 0.66).rotation.z = s * 0.4;
      part(g, G('prdEye', () => new THREE.SphereGeometry(0.05, 6, 6)), BM(0xffa030), s * 0.13, 1.08, 0.94);
      for (const z of [-0.45, 0.4]) part(g, gaitGeometry('leg','prdLeg', () => new THREE.CylinderGeometry(0.08, 0.07, 0.55, 6)), dark, s * 0.2, 0.28, z);
    }
    part(g, G('prdTail', () => new THREE.ConeGeometry(0.07, 0.45, 6)), fur, 0, 1.0, -0.75).rotation.x = -2.2;
    g.scale.setScalar(1.05);
    return g;
  }
  function prisonBuildGrom() {
    const g = new THREE.Group();
    const skin = std(0xc98f6a), shirt = std(0x6e6252, { roughness: 0.95 }), apron = std(0x4a2e1c, { roughness: 0.9 }), leather = std(0x2e2018);
    const iron = std(0x45454e, { metalness: 0.75, roughness: 0.4 }), brass = std(0xd8a040, { metalness: 0.8, roughness: 0.3 });
    for (const s of [-1, 1]) {
      part(g, gaitGeometry('leg','grLeg', () => new THREE.CylinderGeometry(0.38, 0.42, 1.3, 10)), leather, s * 0.62, 0.65, 0);
      part(g, gaitGeometry('foot','grBoot', () => new THREE.BoxGeometry(0.75, 0.4, 0.95)), std(0x1a1410), s * 0.62, 0.2, 0.12);
    }
    part(g, G('grBelly', () => new THREE.SphereGeometry(1.25, 20, 16)), shirt, 0, 2.15, 0.05).scale.set(1.12, 1, 1);
    part(g, G('grApron', () => new THREE.BoxGeometry(1.5, 1.6, 0.12)), apron, 0, 1.75, 1.2).rotation.x = -0.18;
    part(g, G('grChest', () => new THREE.SphereGeometry(0.95, 16, 12)), shirt, 0, 3.05, -0.05).scale.set(1.35, 0.85, 0.95);
    for (const s of [-1, 1]) {
      part(g, G('grPaul', () => new THREE.SphereGeometry(0.5, 12, 8, 0, TAU, 0, Math.PI / 2)), iron, s * 1.15, 3.2, 0);
      part(g, G('grArm', () => new THREE.CylinderGeometry(0.3, 0.34, 1.3, 10)), skin, s * 1.45, 2.65, 0.2).rotation.z = s * 0.25;
    }
    part(g, G('grBelt', () => new THREE.TorusGeometry(1.22, 0.13, 8, 28)), leather, 0, 1.55, 0.05).rotation.x = Math.PI / 2;
    part(g, G('grBuckle', () => new THREE.BoxGeometry(0.42, 0.34, 0.12)), brass, 0, 1.55, 1.3);
    const frag = part(g, G('grFrag', () => new THREE.OctahedronGeometry(0.2)), std(0x150a22, { emissive: 0x8a2aff, emissiveIntensity: 1.3, flatShading: true }), 0, 1.58, 1.42); frag.scale.set(1, 1.5, 1);
    const ring = part(g, G('grKeyR', () => new THREE.TorusGeometry(0.3, 0.04, 6, 20)), brass, -1.12, 1.3, 0.72); ring.rotation.y = 0.9;
    for (let i = 0; i < 6; i++) {
      const a = (i / 5 - 0.5) * 2.2, k = part(g, G('grKey', () => new THREE.BoxGeometry(0.06, 0.4, 0.03)), brass, -1.12 + Math.sin(a) * 0.2, 1.0 + Math.cos(a) * 0.06, 0.72 + Math.sin(a) * 0.16);
      k.rotation.z = a * 0.4;
    }
    part(g, G('grHead', () => new THREE.SphereGeometry(0.55, 16, 12)), skin, 0, 3.78, 0.25);
    part(g, G('grJowl', () => new THREE.SphereGeometry(0.42, 12, 10)), skin, 0, 3.5, 0.45).scale.set(1.25, 0.8, 0.9);
    part(g, G('grNose', () => new THREE.SphereGeometry(0.13, 8, 6)), std(0xd88a6a), 0, 3.74, 0.8);
    part(g, G('grHelm', () => new THREE.SphereGeometry(0.58, 16, 10, 0, TAU, 0, 1.25)), iron, 0, 3.9, 0.2);
    for (const s of [-1, 1]) part(g, G('grBrow', () => new THREE.BoxGeometry(0.26, 0.07, 0.08)), std(0x2a1a12), s * 0.2, 3.98, 0.72).rotation.z = s * -0.3;
    g.userData.eyes = [-1, 1].map(s => part(g, G('grEye', () => new THREE.SphereGeometry(0.08, 8, 8)), BM(0xffa040), s * 0.2, 3.86, 0.72));
    for (let i = 0; i < 14; i++) {
      const t = i / 13, l = part(g, G('grLink', () => new THREE.TorusGeometry(0.13, 0.04, 6, 12)), iron, -1.05 + 2.15 * t, 3.3 - 1.5 * t, 1.0 + Math.sin(t * Math.PI) * 0.35);
      l.rotation.set(i % 2 ? 0 : Math.PI / 2, 0.4, 0.6);
    }
    const hands = [-1, 1].map(s => part(g, G('grFist', () => new THREE.DodecahedronGeometry(0.46)), skin, s * 1.8, 2.2, 0.6));
    for (let i = 0; i < 8; i++) { const l = part(hands[1], G('grLink', () => new THREE.TorusGeometry(0.13, 0.04, 6, 12)), iron, 0, -0.42 - i * 0.2, 0); l.rotation.y = i % 2 ? Math.PI / 2 : 0; }
    part(hands[1], G('grBall', () => new THREE.SphereGeometry(0.38, 14, 10)), iron, 0, -2.0, 0);
    const key = part(hands[0], G('grBigKey', () => new THREE.CylinderGeometry(0.07, 0.07, 1.5, 8)), brass, 0, 0.1, 0.45); key.rotation.x = 1.3;
    part(hands[0], G('grBigBow', () => new THREE.TorusGeometry(0.22, 0.06, 6, 16)), brass, 0, -0.05, -0.25).rotation.y = Math.PI / 2;
    part(hands[0], G('grBigBit', () => new THREE.BoxGeometry(0.08, 0.3, 0.2)), brass, 0, 0.35, 1.05);
    g.userData.hands = hands;
    bossBase(g, PRISON_ACCENT);
    g.scale.setScalar(1.05);
    return g;
  }

  /* ---------- sinos de alarme ---------- */
  const prisonBells = [];
  const prisonSeen = {};
  function prisonRunToBell(e, dt, c) {
    const b = e.prBell, dx = b.sx - e.pos.x, dz = b.sz - e.pos.z, d = Math.hypot(dx, dz) || 1;
    e.wind = 0;
    if (d > 0.6) { moveE(e, dx / d, dz / d, e.T.speed * 1.15 * c.slow, dt); e.face = Math.atan2(dx, dz); }
    else e.face = Math.atan2(b.x - e.pos.x, b.z - e.pos.z);
    e.prBang = (e.prBang || 0) - dt;
    if (e.prBang <= 0) { e.prBang = 0.7; floatText(e.pos.x, e.T.h + 0.6, e.pos.z, '!', '#ffc040', 'big'); }
  }

  /* ---------- ataques novos de Grom ---------- */
  function prisonChainFx(sx, sz, dx, dz, len) {
    for (let k = 0.5; k < len; k += 0.55) emit(sx + dx * k, 1.1, sz + dz * k, k % 1.1 < 0.55 ? 0x8a8a96 : PRISON_ACCENT, 2, { speed: 0.8, up: 1, life: 0.35, size: 0.45, grav: 2 });
  }

  registerBiome({
    key: 'prison',
    name: 'A Prisão de Pedra Negra', sub: 'Acordem. A fuga começa agora',
    light: PRISON_LIGHT, spawnC: 0xffa040, gateC: 0xffb060,
    boss: 'carcereiro', bossReward: 'poder',
    heroLines: {
      kael: 'Levaram meu grimório. Mas uma faísca eu ainda acendo.',
      nyra: 'Celas da Ordem? Já fugi de lugares piores. Tá, quase piores.',
      lira: 'Sinto cheiro de ar livre lá em cima. Vamos sair daqui.',
      toran: 'Levaram meu martelo bom. Este de treino vai ter que servir.'
    },
    story: {
      intro: [['Narrador', 'Pedra fria, palha podre e o tilintar de chaves. A Ordem do Eclipse levou a Chama Eterna e jogou vocês aqui.'],
        ['Guarda', 'Acordaram? Ótimo. O Carcereiro adora quando eles tentam fugir.'],
        ['Narrador', 'Só sobraram as armas de treino. O resto do equipamento está trancado lá dentro.']],
      boss: [['Grom', 'Fugindo da minha prisão? Ninguém foge da minha prisão!'], ['Grom', 'Tenho uma chave para cada cela. E uma corrente para cada pescoço.']],
      outro: 'O fragmento negro no peito de Grom racha. Atrás do trono, a grade do esgoto range. É por ali que se foge.'
    },
    rooms: [
      { id: 'p0', n: 'Celas do Despertar', t: 'start', x: 40, z: 110, w: 20, h: 14, lore: 'Vocês acordam atrás das grades. Alguém deixou as celas abertas. Erro de quem?' },
      { id: 'p1', n: 'Bloco de Celas', t: 'combat', x: 32, z: 76, w: 36, h: 24, reward: 'poder', waves: [{ pr_guarda: 3, pr_cao: 1 }, { pr_guarda: 2, pr_cao: 2, pr_besteiro: 1 }], lore: 'Fileiras de celas e guardas jogando cartas. Os sinos nas paredes servem para dar o alarme.' },
      { id: 'p2', n: 'Pátio dos Prisioneiros', t: 'calm', x: 36, z: 50, w: 28, h: 18, light: PRISON_YARD, lore: 'Ar da noite e luz da lua. A fonte do pátio ainda corre. Dois caminhos levam ao Carcereiro.' },
      { id: 'p3', n: 'Câmara de Tortura', t: 'combat', x: 2, z: 46, w: 22, h: 24, reward: 'arma', light: PRISON_TORTURE, waves: [{ pr_guarda: 3, pr_cao: 2 }, { pr_besteiro: 2, pr_guarda: 2, pr_cao: 2 }], lore: 'Ferros em brasa e correntes. As armas confiscadas estão guardadas aqui.' },
      { id: 'p4', n: 'Canil da Guarda', t: 'combat', x: 76, z: 46, w: 22, h: 24, reward: 'vida', light: PRISON_KENNEL, waves: [{ pr_cao: 4, pr_guarda: 1 }, { pr_cao: 3, pr_besteiro: 2, pr_guarda: 1 }], lore: 'Latidos e cheiro de palha molhada. Os cães de guerra da Ordem dormem aqui.' },
      { id: 'p5', n: 'Fosso do Carcereiro', t: 'boss', x: 28, z: 2, w: 44, h: 28, light: PRISON_BOSS, lore: 'Correntes pendem do teto. Um molho de chaves tilinta no escuro.' }
    ],
    cors: [[48, 100, 4, 10], [48, 68, 4, 8], [24, 57, 12, 4], [64, 57, 12, 4], [11, 24, 4, 22], [15, 24, 13, 4], [85, 24, 4, 22], [72, 24, 13, 4]],

    theme(M) {
      prisonBells.length = 0;
      for (const k in prisonSeen) delete prisonSeen[k];
      const R = id => M.rooms.find(r => r.id === id);
      /* chão: lajes escuras irregulares, com rachaduras, musgo nas juntas e palha */
      const ftex = canvasTex(512, 512, (g, w, h) => {
        g.fillStyle = '#0c0c10'; g.fillRect(0, 0, w, h);
        let y = 0;
        while (y < h) {
          const rh = y + 96 > h ? h - y : rand(58, 92);
          let x = rand(-60, 0);
          while (x < w) {
            const rw = rand(64, 132), l = rand(15, 24);
            for (const ox of [0, -w, w]) {
              const X = x + ox; if (X > w || X + rw < 0) continue;
              g.fillStyle = `hsl(${rand(205, 235)},${rand(4, 10)}%,${l}%)`; g.fillRect(X + 3, y + 3, rw - 6, rh - 6);
              g.fillStyle = 'rgba(200,210,255,0.05)'; g.fillRect(X + 3, y + 3, rw - 6, 3);
              g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(X + 3, y + rh - 7, rw - 6, 4);
            }
            for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${rand(0.04, 0.16)})`; g.fillRect(x + rand(4, rw - 8), y + rand(4, rh - 8), rand(2, 6), rand(2, 6)); }
            if (Math.random() < 0.35) { g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 1.5; g.beginPath(); let cx = x + rand(10, rw - 10), cy = y + 4; g.moveTo(cx, cy); for (let k = 0; k < 5; k++) { cx += rand(-12, 12); cy += rh / 5; g.lineTo(cx, cy); } g.stroke(); }
            x += rw;
          }
          y += rh;
        }
        for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${rand(40, 70) | 0},${rand(70, 95) | 0},${rand(30, 50) | 0},${rand(0.25, 0.5)})`; g.fillRect(rand(0, w), rand(0, h), rand(2, 5), rand(2, 5)); }
        for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(10,6,6,${rand(0.15, 0.3)})`; g.beginPath(); g.ellipse(rand(0, w), rand(0, h), rand(10, 34), rand(6, 20), rand(0, 3), 0, TAU); g.fill(); }
        for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${rand(170, 210) | 0},${rand(140, 170) | 0},${rand(60, 90) | 0},${rand(0.25, 0.55)})`; g.lineWidth = 1.2; const x = rand(0, w), y2 = rand(0, h), a = rand(0, 3); g.beginPath(); g.moveTo(x, y2); g.lineTo(x + Math.cos(a) * rand(6, 14), y2 + Math.sin(a) * rand(6, 14)); g.stroke(); }
      });
      const inR = (r, x, z) => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.h;
      const yard = R('p2'), tort = R('p3'), boss = R('p5');
      buildFloor(new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.9, vertexColors: true }), 7,
        (x, z) => inR(yard, x, z) ? [0.92, 1.0, 1.1] : inR(tort, x, z) ? [1.08, 0.9, 0.86] : inR(boss, x, z) ? [1.05, 0.94, 0.86] : [1, 1, 1]);
      const prisonBrick=brickTex('#08080b', [215, 235], [4, 10], [13, 21]);
      M.secretWallMaterial=new THREE.MeshStandardMaterial({map:prisonBrick,roughness:1});
      buildWalls(prisonBrick, 0x121218, 3.4, 0.8);
      autoTorches({ color: 0xff9a40, y: 2.5, step: 8, stand: false });

      /* materiais e listas de instâncias */
      const iron = std(0x4a4a56, { metalness: 0.6, roughness: 0.35 }), ironL = std(0x6a6a76, { metalness: 0.6, roughness: 0.35 });
      const divT = brickTex('#08080b', [215, 235], [4, 10], [16, 24]); divT.repeat.set(1, 2);
      const stoneM = new THREE.MeshStandardMaterial({ map: divT, roughness: 0.95 }), stoneP = std(0x3a3a44, { roughness: 0.9 });
      const wood = std(0x5a3a22, { roughness: 0.9 }), woodD = std(0x3a2616, { roughness: 0.9 }), straw = std(0xb89448, { roughness: 1, flatShading: true });
      const L = { hay: [], sig: [], bars: [], rails: [], divs: [], pills: [], lint: [], straw: [], buck: [], links: [], cuffs: [], bones: [], skulls: [], tops: [], legs: [], mugs: [], barrels: [], hoops: [], crates: [], spears: [], tips: [], grass: [], stains: [], coals: [], grates: [], banners: [], sticks: [], plates: [] };
      const closed = [];
      const barLine = (x0, z0, x1, z1, h, gA = -1, gB = -1) => {
        const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(len / 0.28)), dx = (x1 - x0) / len, dz = (z1 - z0) / len, ry = -Math.atan2(dz, dx);
        for (let i = 0; i <= n; i++) { const t = i / n * len; if (t > gA && t < gB) continue; L.bars.push([x0 + dx * t, h / 2, z0 + dz * t, 0, 1, h, 1]); }
        L.rails.push([(x0 + x1) / 2, h - 0.08, (z0 + z1) / 2, ry, len, 1, 1]);
        if (gA < 0) L.rails.push([(x0 + x1) / 2, 0.95, (z0 + z1) / 2, ry, len, 1, 1]);
        else { if (gA > 0.1) L.rails.push([x0 + dx * gA / 2, 0.95, z0 + dz * gA / 2, ry, gA, 1, 1]); if (len - gB > 0.1) L.rails.push([x0 + dx * (gB + len) / 2, 0.95, z0 + dz * (gB + len) / 2, ry, len - gB, 1, 1]); }
      };
      const chain = (x, z, y0, y1, rx = 0) => { for (let y = y0; y > y1; y -= 0.17) L.links.push([x, y, z, (Math.round(y / 0.17) % 2) * Math.PI / 2, 1, 1, 1, rx]); L.cuffs.push([x, y1 - 0.05, z, 0, 1, 1, 1, Math.PI / 2]); };
      const bonePile = (x, z, n = 3, skull = true) => { for (let k = 0; k < n; k++) L.bones.push([x + sr(-0.4, 0.4), 0.06, z + sr(-0.4, 0.4), sr(0, 3), 1, 1, 1, Math.PI / 2]); if (skull) L.skulls.push([x + sr(-0.2, 0.2), 0.15, z + sr(-0.2, 0.2), sr(0, 3)]); };
      /* celas ao longo da parede norte: fechadas para colisão (viram parede), abertas na aparência */
      const cellsN = (r, xA, xB, n, depth, fill) => {
        const cw = (xB - xA) / n, zf = r.z + depth;
        closed.push([Math.floor(xA), r.z, Math.ceil(xB), zf]);
        for (let k = 0; k <= n; k++) {
          const x = xA + k * cw;
          if (!((k === 0 && xA <= r.x) || (k === n && xB >= r.x + r.w))) L.divs.push([x, 1.4, r.z + depth / 2, 0, 0.3, 2.8, depth]);
          L.pills.push([x, 1.5, zf, 0, 0.42, 3.0, 0.42]);
          if (k % 2 === 1 || (n === 2 && k === 1)) MAP.spots.push({ x, y: 2.35, z: zf + 0.22, lx: 0, lz: 0.6, color: 0xff9a40, base: 20, flame: true, rot: 0 });
        }
        L.lint.push([(xA + xB) / 2, 2.92, zf, 0, xB - xA, 0.24, 0.4]);
        for (let c = 0; c < n; c++) {
          const x0 = xA + c * cw + 0.22, x1 = x0 + cw - 0.44, f = fill(c) || {}, gA = (x1 - x0) * 0.5 - 0.55, gB = gA + 1.1;
          if (f.open) {
            barLine(x0, zf, x1, zf, 2.7, gA, gB);
            const hx = x0 + gA, a = f.ang ?? 1.9;
            const dx = Math.cos(a), dz = Math.sin(a);
            for (let i = 0; i <= 4; i++) { const t = i / 4 * 1.05; L.bars.push([hx + dx * t, 1.3, zf + dz * t, 0, 1, 2.5, 1]); }
            for (const yy of [0.25, 2.45]) L.rails.push([hx + dx * 0.52, yy, zf + dz * 0.52, -Math.atan2(dz, dx), 1.08, 1, 1]);
          } else barLine(x0, zf, x1, zf, 2.7);
          const cx = (x0 + x1) / 2;
          L.straw.push([cx + sr(-0.6, 0.6), 0.1, r.z + sr(0.8, depth - 0.8), sr(0, 3), sr(0.8, 1.1), 0.22, sr(0.5, 0.7)]);
          if (srand() < 0.6) L.buck.push([x1 - 0.4, 0.2, r.z + depth - 0.5, 0]);
          chain(x0 + 0.5, r.z + 0.18, 2.3, 1.1); chain(x1 - 0.5, r.z + 0.18, 2.3, 1.2);
          if (f.bones) bonePile(cx, r.z + depth / 2 + 0.2, 4, true);
        }
      };
      /* mesa da guarda com banquinhos, canecas e cartas */
      const cards = [];
      const table = (x, z, rot = 0) => {
        L.tops.push([x, 0.86, z, rot, 2.0, 0.12, 1.1]);
        for (const [a, b] of [[-0.85, -0.42], [0.85, -0.42], [-0.85, 0.42], [0.85, 0.42]]) { const c = Math.cos(rot), s = Math.sin(rot); L.legs.push([x + a * c + b * s, 0.4, z - a * s + b * c, rot, 0.12, 0.8, 0.12]); }
        for (const [a, b] of [[-1.4, 0], [1.4, 0], [0, 0.95]]) { const c = Math.cos(rot), s = Math.sin(rot); L.tops.push([x + a * c + b * s, 0.48, z - a * s + b * c, rot, 0.5, 0.08, 0.5]); L.legs.push([x + a * c + b * s, 0.22, z - a * s + b * c, 0, 0.1, 0.44, 0.1]); }
        for (let k = 0; k < 3; k++) L.mugs.push([x + sr(-0.8, 0.8), 1.02, z + sr(-0.4, 0.4), 0]);
        for (let k = 0; k < 5; k++) cards.push([x + sr(-0.6, 0.6), 0.925, z + sr(-0.3, 0.3), sr(0, 3)]);
        addObs(x, z, 1.15);
      };
      const barrel = (x, z) => { L.barrels.push([x, 0.55, z, sr(0, 3)]); L.hoops.push([x, 0.3, z, 0, 1, 1, 1, Math.PI / 2]); L.hoops.push([x, 0.8, z, 0, 1, 1, 1, Math.PI / 2]); addObs(x, z, 0.5); };
      const crate = (x, z, s = 1) => { L.crates.push([x, 0.45 * s, z, sr(-0.3, 0.3), 0.9 * s, 0.9 * s, 0.9 * s]); addObs(x, z, 0.6 * s); };
      const rack = (x, z, along) => {
        for (let k = -1; k <= 1; k += 2) L.legs.push([x + (along === 'x' ? k * 0.8 : 0), 0.7, z + (along === 'z' ? k * 0.8 : 0), 0, 0.12, 1.4, 0.12]);
        L.tops.push([x, 1.2, z, along === 'z' ? Math.PI / 2 : 0, 1.8, 0.1, 0.14]);
        for (let k = 0; k < 5; k++) { const o = -0.6 + k * 0.3, sx = x + (along === 'x' ? o : 0), sz = z + (along === 'z' ? o : 0); L.spears.push([sx, 1.0, sz, 0, 1, 1, 1, 0.08]); L.tips.push([sx + 0.08, 2.05, sz, 0]); }
        addObs(x, z, 0.9);
      };
      const stain = (x, z, s) => L.stains.push([x, 0.034, z, sr(0, 3), s, 1, s * sr(0.6, 1)]);
      /* sinos de alarme */
      const bellM = std(0xc89040, { metalness: 0.8, roughness: 0.3, emissive: 0x3a1a00, emissiveIntensity: 0.3 });
      const bell = (r, x, z, side) => {
        const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = side === 'w' ? Math.PI / 2 : side === 'e' ? -Math.PI / 2 : 0; roomGroup.add(g);
        for (const s of [-1, 1]) { const p = new THREE.Mesh(G('prBellPost', () => new THREE.BoxGeometry(0.18, 2.9, 0.18)), woodD); p.position.set(s * 0.65, 1.45, 0); p.castShadow = true; g.add(p); }
        const beam = new THREE.Mesh(G('prBellBeam', () => new THREE.BoxGeometry(1.6, 0.2, 0.24)), woodD); beam.position.y = 2.85; g.add(beam);
        const pv = new THREE.Group(); pv.position.y = 2.72; g.add(pv);
        const b = new THREE.Mesh(G('prBell', () => { const ge = new THREE.CylinderGeometry(0.2, 0.42, 0.55, 14); ge.translate(0, -0.3, 0); return ge; }), bellM); b.castShadow = true; pv.add(b);
        const lip = new THREE.Mesh(G('prBellLip', () => new THREE.TorusGeometry(0.42, 0.05, 6, 18)), bellM); lip.rotation.x = Math.PI / 2; lip.position.y = -0.57; pv.add(lip);
        const rope = new THREE.Mesh(G('prBellRope', () => new THREE.CylinderGeometry(0.025, 0.025, 1.7, 5)), std(0xb09060)); rope.position.y = -1.4; pv.add(rope);
        const mark = new THREE.Mesh(ringGeo(), fadeMat(0xff4030, 0)); mark.scale.setScalar(1.3); mark.position.set(0, 0.05, 0.9); g.add(mark);
        const lx = side === 'w' ? 1 : side === 'e' ? -1 : 0, lz = side === 'n' ? 1 : 0;
        addObs(x, z, 0.75);
        prisonBells.push({ r, x, z, sx: x + lx * 1.3, sz: z + lz * 1.3, pv, mark, used: false, runner: null, prog: 0, sw: 0 });
      };

      /* ---- salas ---- */
      for (const r of M.rooms) {
        const X = f => r.x + r.w * f, Z = f => r.z + r.h * f, cx = X(0.5);
        for(const [fx,fz] of r.obstacles || []) if(moduleFloor(r,X(fx),Z(fz))) (fx<.5?crate:barrel)(X(fx),Z(fz));
        if (r.id === 'p0') {
          cellsN(r, r.x, 47, 2, 3, c => ({ open: true, ang: c ? 1.75 : 2.2, bones: c === 0 }));
          cellsN(r, 53, r.x + r.w, 2, 3, c => ({ open: true, ang: c ? 1.9 : 2.3 }));
          table(r.x + 3.2, Z(0.72), Math.PI / 2); barrel(r.x + r.w - 1.2, r.z + r.h - 1.3); barrel(r.x + r.w - 2.3, r.z + r.h - 1.1); crate(r.x + r.w - 1.3, Z(0.55));
          chain(r.x + 0.2, Z(0.45), 2.4, 1.0, 0); chain(r.x + r.w - 0.2, Z(0.4), 2.4, 1.1, 0);
          stain(cx - 4, Z(0.75), 1.1);
          for (const [sx, rot] of [[r.x + 0.28, 1], [r.x + r.w - 0.28, -1]]) MAP.spots.push({ x: sx, y: 2.5, z: Z(0.55), lx: rot * 0.6, lz: 0, color: 0xff9a40, base: 20, flame: true, rot });
          const lan = new THREE.Mesh(G('prLantern', () => new THREE.CylinderGeometry(0.12, 0.15, 0.3, 8)), BM(0xffc060)); lan.position.set(r.x + 3.2, 1.08, Z(0.72) - 0.5); roomGroup.add(lan);
          MAP.spots.push({ x: r.x + 3.2, y: 1.4, z: Z(0.72) - 0.5, color: 0xffb050, base: 12, flame: false });
        }
        if (r.id === 'p1') {
          cellsN(r, r.x, 48, 4, 3, c => ({ open: c === 1, bones: c === 2 || c === 0, ang: 2.1 }));
          cellsN(r, 52, r.x + r.w, 4, 3, c => ({ open: c === 2, bones: c === 3, ang: 1.8 }));
          table(r.x + 4.5, Z(0.8)); table(r.x + r.w - 4.5, Z(0.8));
          rack(r.x + 0.9, Z(0.6), 'z'); rack(r.x + r.w - 0.9, Z(0.42), 'z');
          barrel(r.x + 1.1, r.z + r.h - 1.2); barrel(r.x + 2.2, r.z + r.h - 1); crate(r.x + r.w - 1.2, r.z + r.h - 1.3); crate(r.x + r.w - 2.4, r.z + r.h - 1.2, 0.8);
          bell(r, r.x + 0.8, Z(0.4), 'w'); bell(r, r.x + r.w - 0.8, Z(0.66), 'e');
          L.grates.push([cx, 0.035, Z(0.55), 0, 1.6, 1, 1.6]);
          stain(X(0.3), Z(0.5), 1.2); stain(X(0.68), Z(0.62), 0.9);
        }
        if (r.id === 'p2') {
          fountain(cx, Z(0.48), 0x8ad0ff);
          lightShaft(cx, Z(0.48), 4.4, 0xb0c8ff, 0.09);
          for (const [x, z, s] of [[r.x + 2.2, r.z + 2.2, 1.2], [r.x + 4.0, r.z + 1.7, 0.9], [r.x + r.w - 2.2, r.z + r.h - 4.5, 1.1]]) { L.hay.push([x, 0, z, sr(0, 3), s * 1.2, s * 0.8, s]); for (let k = 0; k < 6; k++) L.straw.push([x + sr(-1.5, 1.5) * s, 0.04, z + sr(-1.5, 1.5) * s, sr(0, 3), sr(0.3, 0.6), 0.05, sr(0.2, 0.4)]); addObs(x, z, 1.0 * s); }
          // pelourinho
          const px = r.x + r.w - 4, pz = r.z + 2.4;
          L.legs.push([px, 0.9, pz, 0, 0.22, 1.8, 0.22]); L.tops.push([px, 1.55, pz, 0, 1.5, 0.3, 0.22]); addObs(px, pz, 0.6);
          // carroça quebrada
          const kx = r.x + 3.5, kz = r.z + r.h - 3;
          L.tops.push([kx, 0.75, kz, 0.3, 2.6, 0.12, 1.4]); L.crates.push([kx + 0.4, 1.2, kz, 0.4, 0.8, 0.8, 0.8]);
          for (const s of [-1, 1]) L.hoops.push([kx + s * 0.9 * Math.cos(0.3), 0.55, kz - s * 0.9 * Math.sin(0.3) + 0.75, 0.3 + Math.PI / 2, 1.4, 1.4, 1.4]);
          addObs(kx, kz, 1.3);
          crate(r.x + r.w - 1.5, r.z + r.h - 1.5); barrel(r.x + r.w - 2.8, r.z + r.h - 1.2);
          for (let k = 0; k < 90; k++) { const x = X(sr(0.03, 0.97)), z = Z(sr(0.05, 0.95)); if (Math.hypot(x - cx, z - Z(0.48)) < 2.4) continue; L.grass.push([x, 0.12, z, sr(0, 3), sr(0.1, 0.18), sr(0.22, 0.42), sr(0.1, 0.18), sr(-0.3, 0.3), sr(-0.3, 0.3)]); }
        }
        if (r.id === 'p3') {
          // cavalete de tortura
          const rx = r.x + 5.5, rz = r.z + 2.2;
          L.tops.push([rx, 0.85, rz, 0, 3.2, 0.14, 1.1]); for (const s of [-1, 1]) { L.legs.push([rx + s * 1.4, 0.42, rz - 0.45, 0, 0.14, 0.84, 0.14]); L.legs.push([rx + s * 1.4, 0.42, rz + 0.45, 0, 0.14, 0.84, 0.14]); L.hoops.push([rx + s * 1.7, 1.0, rz, Math.PI / 2, 0.8, 0.8, 0.8]); }
          addObs(rx - 0.8, rz, 0.9); addObs(rx + 0.8, rz, 0.9);
          // dama de ferro
          const mx = r.x + r.w - 2.6, mz = r.z + 1.6;
          const maid = new THREE.Mesh(G('prMaid', () => new THREE.CylinderGeometry(0.55, 0.65, 2.4, 8)), ironL); maid.position.set(mx, 1.2, mz); maid.scale.z = 0.7; rAdd(maid);
          const head = new THREE.Mesh(G('prMaidH', () => new THREE.SphereGeometry(0.42, 10, 8)), ironL); head.position.set(mx, 2.6, mz); rAdd(head);
          const door = new THREE.Mesh(G('prMaidD', () => new THREE.BoxGeometry(1.0, 2.2, 0.08)), iron); door.position.set(mx + 0.9, 1.15, mz + 0.55); door.rotation.y = -1.2; rAdd(door);
          for (let k = 0; k < 8; k++) L.tips.push([mx + sr(-0.3, 0.3), sr(0.6, 2.0), mz + 0.3, 0, 1, 1, 1, Math.PI / 2]);
          addObs(mx, mz, 0.9);
          // gaiola pendurada
          const gx = r.x + 3.5, gz = r.z + r.h - 4;
          for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; L.bars.push([gx + Math.sin(a) * 0.8, 1.6, gz + Math.cos(a) * 0.8, 0, 1, 2.2, 1]); }
          L.hoops.push([gx, 2.7, gz, 0, 1.6, 1.6, 1.6, Math.PI / 2]); L.hoops.push([gx, 0.5, gz, 0, 1.6, 1.6, 1.6, Math.PI / 2]);
          chain(gx, gz, 3.4, 2.75); bonePile(gx, gz, 3, true); addObs(gx, gz, 1.0);
          // braseiros
          for (const [bx, bz] of [[r.x + 1.6, r.z + 5.5], [r.x + r.w - 1.6, r.z + 5.5]]) {
            const br = new THREE.Mesh(G('prBraz', () => new THREE.CylinderGeometry(0.55, 0.3, 0.9, 10)), iron); br.position.set(bx, 0.45, bz); rAdd(br);
            for (let k = 0; k < 6; k++) L.coals.push([bx + sr(-0.3, 0.3), 0.92, bz + sr(-0.3, 0.3), sr(0, 3)]);
            MAP.spots.push({ x: bx, y: 1.3, z: bz, color: 0xff5a20, base: 20, flame: true });
            addObs(bx, bz, 0.6);
          }
          bell(r, r.x + 0.8, Z(0.6), 'w'); bell(r, r.x + r.w - 0.8, Z(0.84), 'e');
          for (let k = 0; k < 6; k++) stain(X(sr(0.2, 0.8)), Z(sr(0.2, 0.85)), sr(0.6, 1.4));
          barrel(r.x + r.w - 1.2, r.z + r.h - 1.2); crate(r.x + r.w - 2.4, r.z + r.h - 1.2, 0.8);
        }
        if (r.id === 'p4') {
          // jaulas de cães na parede leste
          for (const zz of [r.z + 3, r.z + 7.5]) {
            const x0 = r.x + r.w - 2.6, x1 = r.x + r.w - 0.2;
            barLine(x0, zz - 1.4, x0, zz + 1.4, 1.5); barLine(x0, zz - 1.4, x1, zz - 1.4, 1.5); barLine(x0, zz + 1.4, x1, zz + 1.4, 1.5);
            for (let t = -1.2; t <= 1.21; t += 0.4) L.rails.push([(x0 + x1) / 2, 1.5, zz + t, 0, x1 - x0, 1, 1]);
            L.straw.push([(x0 + x1) / 2, 0.08, zz, sr(0, 3), 0.8, 0.18, 0.9]);
            addObs(x0 + 0.6, zz - 0.8, 0.8); addObs(x0 + 0.6, zz + 0.8, 0.8); addObs(x1 - 0.6, zz, 0.9);
          }
          // beliches dos guardas na parede norte
          for (const bx of [r.x + 3, r.x + 7.5]) {
            for (const yy of [0.5, 1.55]) { L.tops.push([bx, yy, r.z + 1.0, 0, 2.6, 0.12, 1.2]); L.straw.push([bx, yy + 0.12, r.z + 1.0, 0, 1.0, 0.1, 0.45]); }
            for (const s of [-1, 1]) for (const t of [-1, 1]) L.legs.push([bx + s * 1.2, 1.0, r.z + 1.0 + t * 0.5, 0, 0.1, 2.0, 0.1]);
            addObs(bx - 0.6, r.z + 1.0, 0.75); addObs(bx + 0.6, r.z + 1.0, 0.75);
          }
          for (let k = 0; k < 4; k++) L.mugs.push([r.x + r.w - 3.4, 0.08, r.z + 5.2 + k * 0.8, 0, 2.2, 0.5, 2.2]);
          for (let k = 0; k < 6; k++) bonePile(X(sr(0.2, 0.8)), Z(sr(0.25, 0.85)), 2, false);
          rack(r.x + 0.9, Z(0.78), 'z');
          barrel(r.x + 1.2, r.z + r.h - 1.2); crate(r.x + 2.4, r.z + r.h - 1.2, 0.85); crate(r.x + r.w - 1.3, r.z + r.h - 1.3);
          bell(r, r.x + r.w - 0.8, Z(0.66), 'e'); bell(r, r.x + 0.8, Z(0.36), 'w');
          for (let k = 0; k < 10; k++) L.straw.push([X(sr(0.15, 0.85)), 0.04, Z(sr(0.2, 0.9)), sr(0, 3), sr(0.4, 0.9), 0.06, sr(0.3, 0.6)]);
        }
        if (r.id === 'p5') {
          cellsN(r, r.x, 41, 3, 3, c => ({ open: c === 1, bones: c !== 1, ang: 2.0 }));
          cellsN(r, 59, r.x + r.w, 3, 3, c => ({ open: c === 1, bones: c !== 1, ang: 1.9 }));
          // pilares com prisioneiros acorrentados
          const pT = brickTex('#08080b', [215, 235], [4, 10], [18, 27]); pT.repeat.set(3, 3.5);
          const pm = new THREE.MeshStandardMaterial({ map: pT, roughness: 0.95 });
          for (const [fx, fz] of [[0.25, 0.36], [0.75, 0.36], [0.25, 0.74], [0.75, 0.74]]) {
            const x = X(fx), z = Z(fz);
            const c = new THREE.Mesh(G('prPill', () => new THREE.CylinderGeometry(0.95, 1.05, 4.4, 14)), pm); c.position.set(x, 2.2, z); rAdd(c);
            const b = new THREE.Mesh(G('prPillB', () => new THREE.BoxGeometry(2.3, 0.4, 2.3)), stoneP); b.position.set(x, 0.2, z); rAdd(b);
            chain(x - 0.45, z + 1.0, 2.2, 0.9); chain(x + 0.45, z + 1.0, 2.2, 1.0);
            MAP.spots.push({ x, y: 2.6, z: z + 1.02, lx: 0, lz: 0.6, color: 0xff9a40, base: 18, flame: true, rot: 0 });
            bonePile(x + 0.3, z + 1.4, 3, true);
            addObs(x, z, 1.1);
          }
          L.sig.push([cx, 0.036, Z(0.55), 0, 9, 1, 9]);
          // correntes que pendem do teto
          for (const [fx, fz] of [[0.4, 0.55], [0.6, 0.55], [0.5, 0.82], [0.12, 0.55], [0.88, 0.55]]) chain(X(fx), Z(fz), 5.2, 3.6);
          // painel de chaves do carcereiro na parede norte (entre as celas)
          const kb = new THREE.Mesh(G('prKeyB', () => new THREE.BoxGeometry(3.6, 1.6, 0.12)), wood); kb.position.set(cx-5, 2.3, r.z + 0.1); rAdd(kb);
          for (let k = 0; k < 9; k++) L.mugs.push([cx - 6.4 + k * 0.35, 2.3 + (k % 2 ? -0.2 : 0.25), r.z + 0.2, 0, 0.5, 1.6, 0.5]);
          for (const [bx, bz] of [[cx - 7, r.z + 4.5], [cx + 7, r.z + 4.5]]) {
            const br = new THREE.Mesh(G('prBraz', () => new THREE.CylinderGeometry(0.55, 0.3, 0.9, 10)), iron); br.position.set(bx, 0.45, bz); rAdd(br);
            for (let k = 0; k < 6; k++) L.coals.push([bx + sr(-0.3, 0.3), 0.92, bz + sr(-0.3, 0.3), sr(0, 3)]);
            MAP.spots.push({ x: bx, y: 1.3, z: bz, color: 0xff6a20, base: 24, flame: true });
            addObs(bx, bz, 0.6);
          }
                    for (let k = 0; k < 7; k++) stain(X(sr(0.15, 0.85)), Z(sr(0.3, 0.9)), sr(0.7, 1.6));
          barrel(r.x + 1.2, r.z + r.h - 1.2); barrel(r.x + r.w - 1.2, r.z + r.h - 1.2); crate(r.x + 2.4, r.z + r.h - 1.2, 0.8);
        }
        /* estandartes da Ordem nas salas de luta */
        if ((r.t === 'combat' || r.t === 'boss') && r.id !== 'p1' && r.id !== 'p5') for (const fx of [0.32, 0.68]) L.banners.push([X(fx), 2.0, r.z + 0.04, 0]);
        if (r.id === 'p5') for (const fz of [0.4, 0.8]) { L.banners.push([r.x + 0.04, 2.0, Z(fz), Math.PI / 2]); L.banners.push([r.x + r.w - 0.04, 2.0, Z(fz), -Math.PI / 2]); }
        if (r.id === 'p1') for (const fz of [0.3]) { L.banners.push([r.x + 0.04, 2.0, Z(fz), Math.PI / 2]); L.banners.push([r.x + r.w - 0.04, 2.0, Z(fz), -Math.PI / 2]); }
        wallScatter(r, r.t === 'calm' ? 4 : 6, (x, z) => { if (srand() < 0.5) bonePile(x, z, 2, srand() < 0.4); else L.straw.push([x, 0.05, z, sr(0, 3), sr(0.4, 0.8), 0.08, sr(0.3, 0.6)]); });
      }
      /* tira as tochas automáticas que caíram dentro das celas e monta os suportes */
      for (let i = MAP.spots.length - 1; i >= 0; i--) { const s = MAP.spots[i]; if (s.flame && closed.some(c => s.x > c[0] && s.x < c[2] && s.z > c[1] && s.z < c[3])) MAP.spots.splice(i, 1); }
      for (const s of MAP.spots) {
        if (!s.flame || s.rot === undefined) continue;
        const ry = s.rot === 0 ? 0 : s.rot * Math.PI / 2;
        L.sticks.push([s.x + (s.lx || 0) * 0.25, s.y - 0.25, s.z + (s.lz || 0) * 0.25, 0, 1, 1, 1, s.rot === 0 ? 0.5 : 0, s.rot ? -s.rot * 0.5 : 0]);
        L.plates.push([s.x - (s.lx || 0) * 0.15, s.y - 0.45, s.z - (s.lz || 0) * 0.15, ry]);
      }
      /* celas viram parede para colisão e para o surgimento de inimigos (o chão continua desenhado) */
      for (const [x0, z0, x1, z1] of closed) for (let j = z0; j < z1; j++) for (let i = x0; i < x1; i++) setCell(i, j, 0);

      const bannerTex = canvasTex(128, 256, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = '#3a0c14'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w / 2, h - 34); g.lineTo(0, h); g.closePath(); g.fill();
        g.fillStyle = '#d8a040'; g.fillRect(0, 0, w, 10); g.fillRect(8, 10, 5, h - 30); g.fillRect(w - 13, 10, 5, h - 30);
        g.fillStyle = '#b070ff'; g.beginPath(); g.arc(w / 2, 100, 40, 0, TAU); g.fill();
        g.fillStyle = '#0a0410'; g.beginPath(); g.arc(w / 2 + 6, 96, 36, 0, TAU); g.fill();
        g.strokeStyle = '#d8a040'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 46, 100 + Math.sin(a) * 46); g.lineTo(w / 2 + Math.cos(a) * 58, 100 + Math.sin(a) * 58); g.stroke(); }
      });
      const grateTex = canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#1a1a20'; g.fillRect(0, 0, w, h); g.fillStyle = '#000'; for (let i = 0; i < 6; i++) g.fillRect(6 + i * 9.5, 6, 5, h - 12); });

      const sigTex = canvasTex(256, 256, (g, w, h) => {
        g.clearRect(0, 0, w, h); const c = w / 2;
        g.strokeStyle = 'rgba(176,112,255,0.85)'; g.lineWidth = 7; g.beginPath(); g.arc(c, c, 120, 0, TAU); g.stroke();
        g.lineWidth = 3; g.beginPath(); g.arc(c, c, 104, 0, TAU); g.stroke();
        g.fillStyle = 'rgba(176,112,255,0.55)'; g.beginPath(); g.arc(c, c, 58, 0, TAU); g.fill();
        g.fillStyle = 'rgba(6,2,10,0.95)'; g.beginPath(); g.arc(c + 9, c - 6, 52, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(216,160,64,0.8)'; g.lineWidth = 5; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.beginPath(); g.moveTo(c + Math.cos(a) * 66, c + Math.sin(a) * 66); g.lineTo(c + Math.cos(a) * (i % 2 ? 84 : 98), c + Math.sin(a) * (i % 2 ? 84 : 98)); g.stroke(); }
      });
      inst(G('prSig', () => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); return g; }), new THREE.MeshBasicMaterial({ map: sigTex, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }), L.sig, false);
      inst(G('prHay', () => new THREE.SphereGeometry(1, 12, 8, 0, TAU, 0, Math.PI / 2)), straw, L.hay);
      inst(G('prBar', () => new THREE.CylinderGeometry(0.035, 0.035, 1, 5)), iron, L.bars);
      inst(G('prRail', () => new THREE.BoxGeometry(1, 0.08, 0.08)), iron, L.rails, false);
      inst(G('prDiv', () => new THREE.BoxGeometry(1, 1, 1)), stoneM, L.divs);
      inst(G('prDiv', () => new THREE.BoxGeometry(1, 1, 1)), stoneP, [...L.pills, ...L.lint]);
      inst(G('prStraw', () => new THREE.DodecahedronGeometry(0.5)), straw, L.straw, false);
      inst(G('prBucket', () => new THREE.CylinderGeometry(0.2, 0.16, 0.38, 10)), wood, L.buck, false);
      inst(G('prLink', () => new THREE.TorusGeometry(0.07, 0.022, 5, 10)), ironL, L.links, false);
      inst(G('prCuff', () => new THREE.TorusGeometry(0.11, 0.03, 5, 12)), ironL, L.cuffs, false);
      inst(G('prBone', () => new THREE.CylinderGeometry(0.05, 0.05, 0.55, 5)), std(0xd8cdb0), L.bones, false);
      inst(G('prSkull', () => new THREE.SphereGeometry(0.17, 10, 8)), std(0xe6dcc0), L.skulls, false);
      inst(G('prBox', () => new THREE.BoxGeometry(1, 1, 1)), wood, [...L.tops, ...L.legs]);
      inst(G('prMug', () => new THREE.CylinderGeometry(0.07, 0.06, 0.16, 8)), std(0x8a8a90, { metalness: 0.6, roughness: 0.4 }), L.mugs, false);
      inst(G('prCard', () => new THREE.BoxGeometry(0.12, 0.01, 0.18)), std(0xe8dcc0), cards, false);
      inst(G('prBarrel', () => new THREE.CylinderGeometry(0.42, 0.42, 1.1, 12)), std(0x6a4426, { roughness: 0.9 }), L.barrels);
      inst(G('prHoop', () => new THREE.TorusGeometry(0.44, 0.035, 5, 16)), iron, L.hoops, false);
      inst(G('prCrate', () => new THREE.BoxGeometry(1, 1, 1)), std(0x7a5634, { roughness: 0.9 }), L.crates);
      inst(G('prSpear', () => new THREE.CylinderGeometry(0.03, 0.03, 2, 5)), wood, L.spears, false);
      inst(G('prTip', () => new THREE.ConeGeometry(0.06, 0.24, 5)), ironL, L.tips, false);
      inst(G('prGrass', () => new THREE.ConeGeometry(1, 1, 4)), std(0x3a5a2a, { roughness: 1 }), L.grass, false);
      inst(G('prDisc', () => { const g = new THREE.CircleGeometry(1, 16); g.rotateX(-Math.PI / 2); return g; }), new THREE.MeshBasicMaterial({ color: 0x1a0404, transparent: true, opacity: 0.5, depthWrite: false }), L.stains, false);
      inst(G('prCoal', () => new THREE.DodecahedronGeometry(0.13)), BM(0xff6a1a), L.coals, false);
      inst(G('prGrate', () => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); return g; }), new THREE.MeshStandardMaterial({ map: grateTex, metalness: 0.6, roughness: 0.5 }), L.grates, false);
      inst(G('prBanner', () => new THREE.PlaneGeometry(1.3, 2.6)), new THREE.MeshStandardMaterial({ map: bannerTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }), L.banners, false);
      inst(G('prStick', () => new THREE.CylinderGeometry(0.07, 0.045, 0.7, 6)), std(0x4a3020), L.sticks, false);
      inst(G('prPlate', () => new THREE.BoxGeometry(0.34, 0.5, 0.1)), std(0x2a2226, { metalness: 0.6, roughness: 0.4 }), L.plates, false);

      /* ---- lógica do mapa: alarme, dicas e limpeza dos ataques do chefe ---- */
      return dt => {
        const clk = S.clock;
        for (const b of prisonBells) {
          b.sw = Math.max(0, b.sw - dt * 0.4);
          b.pv.rotation.x = Math.sin(clk * 9) * 0.5 * b.sw;
          const want = b.runner ? 0.35 + 0.35 * Math.abs(Math.sin(clk * 8)) : 0;
          b.mark.material.opacity += (want - b.mark.material.opacity) * Math.min(1, dt * 8);
        }
        if (Math.random() < dt * 2.5) emit(camTarget.x + rand(-18, 18), rand(0.4, 2.6), camTarget.z + rand(-12, 12), 0xb8b0a0, 1, { speed: 0.1, up: 0.1, life: 2.8, size: 0.16, grav: 0 });
        if (S.mode !== 'play') return;
        for (const e of enemies) {
          if (e.dead || e.spawnT > 0) continue;
          e.prAge = (e.prAge || 0) + dt;
          if (!prisonSeen[e.type]) {
            prisonSeen[e.type] = true;
            if (e.type === 'pr_guarda') hint('pr_guarda', 'Dica: o guarda ergue o escudo e fica imune por um instante. Espere ele baixar a guarda.');
            if (e.type === 'pr_besteiro') hint('pr_besteiro', 'Dica: o besteiro mira antes de atirar. Saia da linha laranja.');
            if (e.type === 'pr_cao') hint('pr_cao', 'Dica: os cães de guerra são rápidos e fracos. Acertem antes que cerquem vocês.');
          }
        }
        const r = S.cur;
        if (r && S.state === 'fight' && r.t === 'combat') {
          const bells = prisonBells.filter(b => b.r.id === r.id);
          r.prAlarmT = (r.prAlarmT ?? 7) - dt;
          if (r.prAlarmT <= 0 && bells.length && !bells.some(b => b.runner)) {
            r.prAlarmT = 12;
            let best = null, bd = 1e9;
            for (const b of bells) if (!b.used) for (const e of enemies) {
              if (e.dead || e.spawnT > 0 || e.prBell || (e.type !== 'pr_guarda' && e.type !== 'pr_besteiro') || e.prAge < 5) continue;
              const d = d2(e.pos, { x: b.sx, z: b.sz }); if (d < bd) { bd = d; best = [b, e]; }
            }
            if (best) {
              const [b, e] = best; b.runner = e; b.prog = 0; e.prBell = b;
              floatText(e.pos.x, e.T.h + 0.8, e.pos.z, 'Alarme!', '#ffc040', 'big');
              hint('pr_alarme', 'Dica: um guarda correu para o sino! Derrubem ele antes que chame reforços.');
            }
          }
        }
        for (const b of prisonBells) {
          const e = b.runner; if (!e) continue;
          if (e.dead || !S.cur || S.cur !== b.r) {
            if (e.dead && S.cur === b.r) { floatText(b.x, 3.2, b.z, 'Alarme evitado!', '#ffd27a', 'big'); emit(b.x, 2.4, b.z, 0xffd27a, 14, { speed: 2, up: 2, life: 0.6, size: 0.5 }); }
            if (!e.dead) e.prBell = null;
            b.runner = null; b.prog = 0; continue;
          }
          if (Math.hypot(e.pos.x - b.sx, e.pos.z - b.sz) < 1.0 && e.st.stun <= 0) {
            b.prog += dt; b.sw = Math.min(1, b.sw + dt * 1.5);
            if (Math.random() < dt * 4) floatText(b.x, 3.3, b.z, 'blém', '#ffc040', 's');
            if (b.prog >= 2.4) {
              b.used = true; b.runner = null; e.prBell = null; b.sw = 1;
              shake(0.3); flashAt(b.x, b.z, PRISON_ACCENT, 90); ringFx(b.x, b.z, PRISON_ACCENT, 6, 0.7);
              say('Guarda: Alarme! Reforços no bloco!', 2.2);
              const n = 2 + (NP() > 1 ? 1 : 0), types = ['pr_guarda', 'pr_cao', 'pr_cao'];
              for (let i = 0; i < n; i++) { const p = { x: b.sx + rand(-1.5, 1.5) + (b.sx - b.x) * 1.2, z: b.sz + rand(-1.5, 1.5) + (b.sz - b.z) * 1.2 }; collide(p, 0.6); spawnEnemy(types[i], p.x, p.z); }
            }
          }
        }
        /* corrente giratória do chefe: some se o ataque for interrompido */
        for (const e of enemies) if (e.prSweep && (e.dead || !e.act || e.act !== e.prSweep.act)) { roomGroup.remove(e.prSweep.g); e.prSweep = null; }
      };
    },

    enemies: {
      pr_guarda: { name: 'Guarda da Ordem', ai: 'pr_guarda', hp: 44, speed: 3.3, r: 0.55, h: 2.1, dmg: 9, atkCd: 1.2, wind: 0.45, build: prisonBuildGuard, color: 0xc04a3a },
      pr_besteiro: { name: 'Besteiro', ai: 'pr_besteiro', hp: 28, speed: 3.0, r: 0.5, h: 2.1, dmg: 10, build: prisonBuildCrossbow, color: 0xffb060 },
      pr_cao: { name: 'Cão de Guerra', ai: 'melee', hp: 22, speed: 5.4, r: 0.5, h: 1.5, dmg: 7, atkCd: 0.85, wind: 0.3, build: prisonBuildDog, color: 0xc08050 }
    },
    ai: {
      pr_guarda(e, dt, c) {
        const sh = e.mesh.userData.prShield;
        if (e.prBell) { if (sh) sh.position.set(-0.46, 1.02, 0.34); return prisonRunToBell(e, dt, c); }
        e.prSh = (e.prSh ?? rand(1.5, 3.5)) - dt;
        if (e.prSh <= 0 && e.wind <= 0 && c.dist < 6.5) { e.prSh = rand(4.5, 6.5); e.prShT = 1.0; e.inv = 1.0; emit(e.pos.x + c.ux * 0.6, 1.2, e.pos.z + c.uz * 0.6, 0xffd27a, 8, { speed: 2, up: 1.5, life: 0.35, size: 0.35 }); }
        if (e.prShT > 0) {
          e.prShT -= dt; e.face = Math.atan2(c.ux, c.uz);
          if (sh) sh.position.set(-0.1, 1.15, 0.6);
          if (c.dist > e.r + P.r + 0.5) moveE(e, c.ux, c.uz, e.T.speed * 0.35 * c.slow, dt);
          return;
        }
        if (sh) sh.position.set(-0.46, 1.02, 0.34);
        AI.melee(e, dt, c);
      },
      pr_besteiro(e, dt, c) {
        if (e.prBell) return prisonRunToBell(e, dt, c);
        e.atk -= dt * c.slow; e.t += dt;
        if (e.wind > 0) {
          e.wind -= dt * c.slow; e.face = Math.atan2(e.prAx, e.prAz);
          if (e.wind <= 0) {
            for (const angle of e.prVolley) enemyShot(e,Math.sin(angle),Math.cos(angle),16,e.T.dmg,0xffb060,.26,{life:1.3});
            e.atk = e.prVolley.length > 1 ? 3.1 : rand(2.3,3.1);
          }
          return;
        }
        e.face = Math.atan2(c.ux, c.uz);
        if (e.t > 2.2) { e.t = 0; e.strafe = -(e.strafe || 1); }
        let mx = 0, mz = 0; const s = e.strafe || 1;
        if (c.dist > 11) { mx = c.ux; mz = c.uz; } else if (c.dist < 6.5) { mx = -c.ux; mz = -c.uz; } else { mx = -c.uz * s * 0.6; mz = c.ux * s * 0.6; }
        moveE(e, mx, mz, e.T.speed * c.slow, dt);
        if (e.atk <= 0 && c.dist < 15) {
          e.wind = 0.8; e.prAx = c.ux; e.prAz = c.uz;
          const angle = Math.atan2(c.ux,c.uz);
          e.prFork = !e.prFork;
          e.prVolley = e.prFork ? [angle] : [angle-.20,angle+.20];
          for (const a of e.prVolley) {
            const dx = Math.sin(a), dz = Math.cos(a);
            teleLine(e.pos.x+dx*.7,e.pos.z+dz*.7,dx,dz,15,.35,.8/c.slow,0xffa040,()=>{});
          }
        }
      }
    },
    bosses: {
      carcereiro: {
        type: { name: 'Grom, o Carcereiro', hp: 1100, speed: 1.9, r: 1.7, h: 4.8, build: prisonBuildGrom, color: PRISON_ACCENT },
        def: {
          pools: [['pr_corrente', 'slam', 'volley'], ['pr_corrente', 'pr_varrida', 'summon', 'slam'], ['pr_corrente', 'pr_varrida', 'summon', 'slam', 'ring']],
          summon: ['pr_guarda', 'pr_cao', 'pr_cao'], c1: 0xffa040, c2: 0xffd27a, c3: 0xff5a2a, keep: 4.5,
          intro: 'Grom: Fugindo da MINHA prisão? Vou trancar vocês de novo. Em pedacinhos.',
          p2: 'Grom: Guardas! Soltem os cães!',
          p3: 'Grom: CHEGA! Ninguém sai daqui com vida!',
          death: 'Grom: Minhas... chaves...',
          tip: 'Dica: a faixa laranja é a corrente de Grom. Quem for pego é puxado até ele. Saia da linha!'
        }
      }
    },
    bossPatterns: {
      /* corrente com gancho: avisa com uma faixa, puxa quem for pego e emenda uma pancada no chão */
      pr_corrente(e, ph, c) {
        const dx = c.ux, dz = c.uz, len = clamp(c.dist + 4, 8, 17), sx = e.pos.x + dx * 1.4, sz = e.pos.z + dz * 1.4;
        e.slamT = 0.8;
        teleLine(sx, sz, dx, dz, len, 1.7, ph === 3 ? 0.75 : 1.0, PRISON_ACCENT, () => {
          if (e.dead) return;
          prisonChainFx(sx, sz, dx, dz, len); shake(0.15);
          let pulled = false;
          eachPlayer(pl => {
            if (distToSeg(pl.pos.x, pl.pos.z, sx, sz, dx, dz, len) > 0.85 + pl.r) return;
            const r = hurtPlayer(10, e);
            if (r === true) {
              const ox = e.pos.x - pl.pos.x, oz = e.pos.z - pl.pos.z, d = Math.hypot(ox, oz) || 1, k = clamp((d - 3.2) * 9, 0, 120);
              pl.kb.x += ox / d * k; pl.kb.z += oz / d * k; pulled = true;
              floatText(pl.pos.x, 2.8, pl.pos.z, 'Puxado!', '#ffc040', 'big');
            }
          });
          if (pulled) telegraph(e.pos.x, e.pos.z, 3.6, ph === 3 ? 0.55 : 0.7, 0xff3040, t => {
            if (e.dead) return;
            boom(e.pos.x, e.pos.z, 0xffa040, 30); ringFx(e.pos.x, e.pos.z, 0xffa040, 3.8); shake(0.4); e.slamT = 1;
            eachPlayer(pl => { if (Math.hypot(pl.pos.x - e.pos.x, pl.pos.z - e.pos.z) < 3.6 + pl.r * 0.5) hurtPlayer(18, e); });
          });
        });
      },
      /* varredura: gira a corrente com a bola de ferro num círculo enorme. Aviso em círculo, depois uma volta completa */
      pr_varrida(e, ph) {
        const R = ph === 3 ? 8 : 7, warn = ph === 3 ? 0.8 : 1.05, spin = 0.9, dir = Math.random() < 0.5 ? 1 : -1;
        const g = new THREE.Group(); g.position.set(e.pos.x, 0, e.pos.z); roomGroup.add(g);
        const ironM = prisonM('sweep', () => std(0x55555f, { metalness: 0.75, roughness: 0.35, emissive: 0x401800, emissiveIntensity: 0.6 }));
        for (let k = 1.6; k < R; k += 0.34) { const l = new THREE.Mesh(G('prSwLink', () => new THREE.TorusGeometry(0.14, 0.045, 5, 10)), ironM); l.position.set(0, 1.1, k); l.rotation.z = (k * 3) % 2 > 1 ? Math.PI / 2 : 0; g.add(l); }
        const ball = new THREE.Mesh(G('prSwBall', () => new THREE.SphereGeometry(0.55, 14, 10)), ironM); ball.position.set(0, 1.1, R); ball.castShadow = true; g.add(ball);
        g.visible = false;
        telegraph(e.pos.x, e.pos.z, R, warn, PRISON_ACCENT, () => {});
        e.slamT = 1;
        const a0 = Math.atan2(Math.random() - 0.5, Math.random() - 0.5), hit = new Set();
        const act = { t: 9, lock: true, k: 0, fn(dt) {
          this.k += dt; g.position.set(e.pos.x, 0, e.pos.z);
          if (this.k < warn) { e.slamT = 1; return; }
          g.visible = true;
          const p = clamp((this.k - warn) / spin, 0, 1), ang = a0 + dir * p * TAU; g.rotation.y = ang; e.face = ang;
          if (Math.random() < 0.6) emit(e.pos.x + Math.sin(ang) * R, 0.4, e.pos.z + Math.cos(ang) * R, 0xc8b8a0, 2, { speed: 1.5, up: 1.5, life: 0.4, size: 0.6 });
          eachPlayer(pl => {
            if (hit.has(pl)) return;
            const ox = pl.pos.x - e.pos.x, oz = pl.pos.z - e.pos.z, d = Math.hypot(ox, oz);
            if (d > R + pl.r + 0.3 || d < 1.2) return;
            let da = Math.atan2(ox, oz) - ang; da = Math.atan2(Math.sin(da), Math.cos(da));
            if (Math.abs(da) < 0.3 + 0.5 / Math.max(1, d)) { hit.add(pl); const r = hurtPlayer(16, e); if (r === true) { pl.kb.x += ox / (d || 1) * 16; pl.kb.z += oz / (d || 1) * 16; } }
          });
          if (p >= 1) { shake(0.25); this.t = 0; roomGroup.remove(g); e.prSweep = null; }
        } };
        e.act = act; e.prSweep = { g, act };
      }
    }
  });
})();

