/* ---------- companheiros (personagens do roteiro: STORY.companheiros) ---------- */
const COMP_LOOK = {
  sela: { c1: 0x5a3446, c2: 0x2a1a24, skin: 0xe0b090, hood: true, scarf: 0x9a2a2a, wpn: 'daggers', role: 'melee', cd: 0.42, skill: 12 },
  caius: { c1: 0xe8dcb0, c2: 0x7a6a40, skin: 0xd8a880, robe: true, bald: true, wpn: 'staff', role: 'healer', cd: 1.0, skill: 20 },
  bram: { c1: 0x6a5038, c2: 0x3a2a1c, skin: 0xc89070, helmet: true, beard: 0x5a3a22, wpn: 'pick', role: 'brute', cd: 1.05, skill: 14, bulky: true },
  aelin: { c1: 0x3a6a4a, c2: 0x1e3a2a, skin: 0xf0d8c0, ears: true, hair: 0xe8e0b0, wpn: 'bow', role: 'ranged', cd: 1.0, skill: 10 },
  dorn: { c1: 0x6a6a72, c2: 0x2a2a30, skin: 0xb88060, pauldrons: true, beard: 0x3a3030, wpn: 'greatsword', role: 'melee', cd: 0.95, skill: 9, bulky: true },
  yssa: { c1: 0xe8f0f8, c2: 0x5a7a9a, skin: 0xe8c0a0, fur: true, hood: true, wpn: 'spear', role: 'ranged', cd: 0.9, skill: 16 }
};
const NPCS = {
  tobias: { n: 'Tobias', t: 'o Viajante', c1: 0x8a6a4a, c2: 0x3a2a1a, skin: 0xe8c0a0, beard: 0xd8d8d8, wpn: 'staff', role: 'healer', hp: 110, dmg: 6, cd: 1.1, speed: 4.2, skill: 0,
    barks: ['Minhas costas já não são as mesmas.', 'Obrigado de novo, jovens.'] }
};
const COMP_IDS = STY ? Object.keys(STY.companheiros) : [];
for (const id of COMP_IDS) {
  const C = STY.companheiros[id], L = COMP_LOOK[id] || COMP_LOOK.sela;
  NPCS[id] = { ...L, n: C.nome, t: C.titulo, hp: C.attr.hp, dmg: C.attr.dano, speed: C.attr.vel * 0.72, story: C, cor: (STY.falantes[id] || {}).cor };
}
const hexCss = c => '#' + c.toString(16).padStart(6, '0');
for (const id in NPCS) { const d = NPCS[id]; d.id = id; d.port = npcPortrait(hexCss(d.c1), hexCss(d.c2), hexCss(d.skin), d.beard && hexCss(d.beard)); }
function buildNPC(d, evil) {
  const g = new THREE.Group(), cl = std(d.c1, { roughness: 0.85 }), dk = std(d.c2, { roughness: 0.9 }), sk = std(d.skin, { roughness: 0.7 }), metal = std(0x9aa0a8, { metalness: 0.75, roughness: 0.35 });
  for (const s of [-1, 1]) part(g, gaitGeometry('leg','npLeg', () => new THREE.CylinderGeometry(0.1, 0.12, 0.8, 8)), dk, s * 0.16, 0.4, 0);
  if (d.robe) part(g, G('npRobe', () => new THREE.CylinderGeometry(0.3, 0.55, 1.5, 14)), cl, 0, 0.95, 0);
  else part(g, G('npBody', () => new THREE.CylinderGeometry(0.3, 0.42, 0.95, 12)), cl, 0, 1.2, 0);
  part(g, G('npBelt', () => new THREE.TorusGeometry(0.34, 0.05, 6, 16)), dk, 0, 0.95, 0).rotation.x = Math.PI / 2;
  part(g, G('npHead', () => new THREE.SphereGeometry(0.25, 14, 12)), sk, 0, 1.92, 0);
  const eyeM = BM(evil ? 0xff3030 : 0x1a1010);
  for (const s of [-1, 1]) part(g, G('npEye', () => new THREE.SphereGeometry(0.035, 6, 6)), eyeM, s * 0.09, 1.95, 0.22);
  if (d.hood) { const h = part(g, G('npHood', () => new THREE.ConeGeometry(0.33, 0.55, 12, 1, true)), cl, 0, 2.08, -0.04); h.material = std(d.fur ? 0xf4f6fa : d.c1, { side: THREE.DoubleSide, roughness: 0.95 }); }
  else if (d.helmet) { part(g, G('npHelm', () => new THREE.SphereGeometry(0.29, 14, 8, 0, TAU, 0, Math.PI / 2)), std(0xc8a040, { metalness: 0.6, roughness: 0.4 }), 0, 1.98, 0); part(g, G('npLamp', () => new THREE.CylinderGeometry(0.07, 0.08, 0.1, 10)), BM(0xffe8a0), 0, 2.12, 0.24).rotation.x = Math.PI / 2; }
  else if (!d.bald) part(g, G('npHair', () => new THREE.SphereGeometry(0.26, 12, 8, 0, TAU, 0, Math.PI / 2)), d.hair ? std(d.hair) : dk, 0, 1.95, -0.02);
  if (d.hair) part(g, G('npLongHair', () => new THREE.BoxGeometry(0.36, 0.7, 0.12)), std(d.hair), 0, 1.65, -0.2);
  if (d.ears) for (const s of [-1, 1]) { const e = part(g, G('npEar', () => new THREE.ConeGeometry(0.05, 0.28, 6)), sk, s * 0.26, 2.0, -0.02); e.rotation.z = -s * 1.1; }
  if (d.scarf) part(g, G('npScarf', () => new THREE.TorusGeometry(0.2, 0.08, 6, 14)), std(d.scarf), 0, 1.7, 0.02).rotation.x = Math.PI / 2;
  if (d.fur) part(g, G('npFur', () => new THREE.TorusGeometry(0.3, 0.12, 8, 16)), std(0xf4f6fa, { roughness: 1 }), 0, 1.66, 0).rotation.x = Math.PI / 2;
  if (d.pauldrons) for (const s of [-1, 1]) part(g, G('npPaul', () => new THREE.SphereGeometry(0.2, 10, 8, 0, TAU, 0, Math.PI / 2)), metal, s * 0.4, 1.64, 0);
  if (d.beard) part(g, G('npBeard', () => new THREE.ConeGeometry(0.2, 0.45, 8)), std(d.beard), 0, 1.68, 0.14).rotation.x = Math.PI;
  const arms = [-1, 1].map(s => { const pv = new THREE.Group(); pv.position.set(s * 0.38, 1.55, 0); g.add(pv); const a = part(pv, G('npArm', () => new THREE.CylinderGeometry(0.08, 0.07, 0.65, 8)), cl, 0, -0.3, 0); a.rotation.z = s * 0.15; return pv; });
  const hand = arms[1], blade = std(0xd8dde5, { metalness: 0.8, roughness: 0.3 });
  if (d.wpn === 'dagger' || d.wpn === 'daggers') for (const h of d.wpn === 'daggers' ? arms : [hand]) part(h, G('npDag', () => new THREE.BoxGeometry(0.06, 0.45, 0.1)), blade, 0.05, -0.75, 0.12);
  else if (d.wpn === 'pick') { part(hand, G('npPickH', () => new THREE.CylinderGeometry(0.04, 0.04, 1.0, 6)), std(0x6a4426), 0.05, -0.55, 0.2).rotation.x = 0.4; const hd = part(hand, G('npPickT', () => new THREE.BoxGeometry(0.7, 0.1, 0.1)), metal, 0.05, -0.15, 0.42); hd.rotation.x = 0.4; }
  else if (d.wpn === 'staff') { part(hand, G('npStaff', () => new THREE.CylinderGeometry(0.04, 0.05, 1.7, 6)), std(0x6a4a2a), 0.05, -0.4, 0.15); part(hand, G('npOrb', () => new THREE.SphereGeometry(0.14, 10, 8)), BM(evil ? 0x9a4aff : 0xfff0b0), 0.05, 0.48, 0.15); }
  else if (d.wpn === 'bow') { const b = part(hand, G('npBow', () => new THREE.TorusGeometry(0.55, 0.03, 6, 20, Math.PI)), std(0x5a3a1e), 0.05, -0.6, 0.18); b.rotation.set(0, Math.PI / 2, Math.PI / 2); }
  else if (d.wpn === 'greatsword') { part(hand, G('npGS', () => new THREE.BoxGeometry(0.12, 1.5, 0.05)), blade, 0.05, -1.05, 0.25); part(hand, G('npGSg', () => new THREE.BoxGeometry(0.4, 0.07, 0.1)), dk, 0.05, -0.3, 0.25); }
  else if (d.wpn === 'spear') { part(hand, G('npSpear', () => new THREE.CylinderGeometry(0.035, 0.035, 2.1, 6)), std(0x8a8a9a), 0.05, -0.3, 0.2); part(hand, G('npSpearT', () => new THREE.OctahedronGeometry(0.15)), BM(0x9ae8ff), 0.05, 0.82, 0.2).scale.set(0.6, 1.8, 0.6); }
  if (evil) { const a = new THREE.Mesh(ringGeo(), fadeMat(0xff3030, 0.6)); a.scale.setScalar(0.9); a.position.y = 0.05; g.add(a); }
  g.userData.arms = arms;
  if (d.bulky) g.scale.set(1.12, 1.04, 1.12);
  return g;
}
/* versão inimiga de cada companheiro (traição, confronto ou recusa) */
for (const id in NPCS) {
  const d = NPCS[id], ai = d.role === 'brute' ? 'brute' : d.role === 'melee' ? 'melee' : 'ranged';
  const T = { name: `${d.n}, ${d.t}`, ai, hp: d.hp * 2.6, speed: d.speed * 0.95, r: 0.6, h: 2.3, dmg: Math.round(d.dmg * 1.6), atkCd: d.cd, wind: 0.3, shot: { color: d.wpn === 'staff' ? 0x9a4aff : d.wpn === 'spear' ? 0x9ae8ff : 0xd8c8a0, speed: 13, size: 0.3 },
    build: () => { const g = buildNPC(d, true); g.scale.multiplyScalar(1.15); return g; }, color: d.c1, gold: 35, comp: id };
  ETYPES['npc_' + id] = T;
  ETYPES['npcf_' + id] = { ...T, name: `${d.n}, com a chama roubada`, ai: 'npcflee', hp: d.hp * 2.5, speed: d.speed * 0.8 };
}
AI.npcflee = (e, dt) => {
  const t = e.flee; if (!t) return;
  const dx = t.x - e.pos.x, dz = t.z - e.pos.z, l = Math.hypot(dx, dz) || 1;
  e.face = Math.atan2(dx, dz);
  if (l > 0.8) moveE(e, dx / l, dz / l, e.T.speed * (e.st.chill > 0 ? 0.5 : 1), dt);
  else e.flee.reached = true;
  if (Math.random() < dt * 8) emit(e.pos.x, 2.6, e.pos.z, STY ? parseInt(STY.chamas[t.flame].cor.slice(1), 16) : 0xffd27a, 1, { speed: 0.5, up: 1, life: 0.5, size: 0.6, grav: 0 });
};
const MIMIC_BUILD = () => {
  const g = new THREE.Group(), wood = std(0x6a4426), gold = std(0xd8a84a, { metalness: 0.7, roughness: 0.3 }), red = std(0x8a1a2a);
  part(g, G('miB', () => new THREE.BoxGeometry(1.3, 0.7, 0.85)), wood, 0, 0.45, 0);
  part(g, G('chBand', () => new THREE.BoxGeometry(1.34, 0.1, 0.89)), gold, 0, 0.28, 0);
  const lid = new THREE.Group(); lid.position.set(0, 0.8, -0.425); g.add(lid);
  part(lid, G('miL', () => new THREE.BoxGeometry(1.3, 0.3, 0.85)), wood, 0, 0.15, 0.425); lid.rotation.x = -0.75;
  for (let i = 0; i < 6; i++) { part(g, G('miT', () => new THREE.ConeGeometry(0.07, 0.22, 5)), std(0xf0ead8), -0.5 + i * 0.2, 0.9, 0.36); const t = part(lid, G('miT', () => new THREE.ConeGeometry(0.07, 0.22, 5)), std(0xf0ead8), -0.5 + i * 0.2 + 0.1, -0.02, 0.78); t.rotation.x = Math.PI; }
  part(g, G('miTo', () => new THREE.BoxGeometry(0.3, 0.06, 0.7)), red, 0, 0.82, 0.55).rotation.x = 0.4;
  for (const s of [-1, 1]) part(lid, G('miE', () => new THREE.SphereGeometry(0.08, 8, 6)), BM(0xffe14a), s * 0.3, 0.32, 0.6);
  g.userData.lid = lid;
  return g;
};
ETYPES.mimico = { name: 'Mímico', ai: 'melee', hp: 230, speed: 4.4, r: 0.75, h: 1.5, dmg: 16, atkCd: 0.8, wind: 0.3, build: MIMIC_BUILD, color: 0xd8a84a, gold: 45 };

const allies = [], allyShots = [];
const CULTISH = e => e.type === 'cu' || e.type.startsWith('ve_') || /Sem-Rosto|Cultista|Mascarad/.test(e.T.name || '');
const REVIVE_S = STY ? STY.companheirosRegras.reviver.segundos : 15;
function addAlly(id, x, z, hpFrac = 1) {
  const d = NPCS[id], mesh = buildNPC(d); mesh.position.set(x, 0, z); scene.add(mesh);
  const ring = new THREE.Mesh(ringGeo(), fadeMat(0x5aff8a, 0.7)); ring.scale.setScalar(0.72); ring.position.y = 0.04; mesh.add(ring);
  const bar = document.createElement('div'); bar.className = 'ehp ally'; bar.innerHTML = `<i></i><b>${esc(d.n)}</b><em></em>`; fxL.appendChild(bar);
  const maxHp = Math.round(d.hp * (1 + 0.12 * lvlOf()));
  const a = { id, d, mesh, ring, pos: mesh.position, maxHp, hp: maxHp * hpFrac, r: 0.5, atk: 0.5, hurtT: 0, down: false, downT: 0, revT: 0, face: 0, walk: 0, rooms: 0, swing: 0, healT: 4, skillT: (d.skill || 10) * 0.5, barkT: rand(25, 45), bar, barI: bar.firstChild, barT: bar.lastChild, talk: 0 };
  allies.push(a); if (S.comp && S.comp[id] !== undefined) S.comp[id] = 'ally';
  return a;
}
function removeAlly(a) { scene.remove(a.mesh); a.bar.remove(); const i = allies.indexOf(a); if (i >= 0) allies.splice(i, 1); }
function allyDmgMul() { return (1 + 0.1 * lvlOf()) * (1 + 0.15 * (NP() - 1)); }
function allyDies(a) {
  const C = a.d.story;
  removeAlly(a); if (S.comp) S.comp[a.id] = 'dead';
  emit(a.pos.x, 1, a.pos.z, 0xd8d8d8, 30, { speed: 2, up: 3, life: 0.9, size: 0.5 });
  if (C && C.morte) queueDialog(storyLines(C.morte));
  banner(`${a.d.n} caiu`, 'Ninguém chegou a tempo');
}
function allySkill(a, tg) {
  const d = a.d, x = a.pos.x, z = a.pos.z, mul = allyDmgMul(), id = a.id;
  const near = R => enemies.filter(e => !e.dead && e.spawnT <= 0 && d2(e.pos, a.pos) < (R + e.r) ** 2);
  if (id === 'sela') { const l = near(3.6); if (!l.length) return false; for (const e of l) { applyStatus(e, 'stun', 1.6); hurtEnemy(e, 6 * mul, { ally: true, color: '#b8ffb0' }); } emit(x, 1, z, 0x8a8a8a, 40, { speed: 3, up: 1.5, life: 1.2, size: 1.4, grav: -0.5, spread: 2 }); say(`${d.n}: Fumaça!`, 1.4); return true; }
  if (id === 'caius') { if (!players.some(p => !p.dead && p.hp < p.maxHp * 0.92) && !allies.some(o => !o.down && o.hp < o.maxHp * 0.9)) return false; for (const p of players) if (!p.dead) { const h = Math.round(p.maxHp * 0.15); p.hp = Math.min(p.maxHp, p.hp + h); floatText(p.pos.x, 2.5, p.pos.z, '+' + h, '#9affb0'); ringFx(p.pos.x, p.pos.z, 0xfff0b0, 1.4); } for (const o of allies) if (!o.down) o.hp = Math.min(o.maxHp, o.hp + o.maxHp * 0.15); lightBurst(x, z, 0xfff0b0); say(`${d.n}: Que os Quatro nos guardem.`, 1.6); return true; }
  if (id === 'bram') { if (!tg || d2(tg.pos, a.pos) > 25) return false; const fx = Math.sin(a.face), fz = Math.cos(a.face); for (const e of near(5)) { const ex = e.pos.x - x, ez = e.pos.z - z; if (ex * fx + ez * fz > -0.5) { applyStatus(e, 'stun', 1.8); hurtEnemy(e, 14 * mul, { ally: true, knock: 1, from: a.pos, color: '#b8ffb0' }); } } shake(0.3); emit(x + fx * 2.5, 0.4, z + fz * 2.5, 0x9a8a70, 36, { speed: 5, up: 3, life: 0.7, size: 0.8 }); ringFx(x + fx * 2.5, z + fz * 2.5, 0xc0a070, 3); return true; }
  if (id === 'aelin') { const e = enemies.filter(e => !e.dead && e.spawnT <= 0 && d2(e.pos, a.pos) < 196).sort((p, q) => q.hp - p.hp)[0]; if (!e) return false; applyStatus(e, 'stun', 3); hurtEnemy(e, 12 * mul, { ally: true, color: '#b8ffb0' }); bolt(new THREE.Vector3(x, 1.6, z), new THREE.Vector3(e.pos.x, 1, e.pos.z), 0x8aff9a); emit(e.pos.x, 0.3, e.pos.z, 0x5a8a3a, 20, { speed: 1.5, up: 2, life: 0.8, size: 0.6 }); return true; }
  if (id === 'dorn') { const l = near(3.2); if (!l.length) return false; for (const e of l) hurtEnemy(e, 22 * mul, { ally: true, knock: 1.4, from: a.pos, color: '#b8ffb0' }); ringFx(x, z, 0xd8dde5, 3.2); a.mesh.rotation.y += Math.PI; return true; }
  if (id === 'yssa') { const l = near(6); if (!l.length) return false; for (const e of l) { applyStatus(e, 'chill', 3); hurtEnemy(e, 8 * mul, { ally: true, color: '#8fd8ff' }); } emit(x, 1.5, z, 0xeaf6ff, 50, { speed: 5, up: 1, life: 1, size: 0.6, spread: 3 }); ringFx(x, z, 0x9ae8ff, 6); return true; }
  return false;
}
function lightBurst(x, z, c) { ringFx(x, z, c, 3.5); emit(x, 1.5, z, c, 24, { speed: 2, up: 3, life: 0.7, size: 0.5 }); }
function updAllies(dt) {
  const al = players.filter(p => !p.dead), lead = centroid(al.length ? al : players);
  for (const a of [...allies]) {
    const d = a.d;
    if (a.down) {
      a.mesh.rotation.z = Math.min(Math.PI / 2, a.mesh.rotation.z + dt * 4);
      a.downT -= dt;
      const helper = players.some(p => !p.dead && d2(p.pos, a.pos) < 1.9 ** 2);
      a.revT = helper ? a.revT + dt : Math.max(0, a.revT - dt * 0.5);
      if (helper && Math.random() < dt * 14) emit(a.pos.x + rand(-0.8, 0.8), 0.3, a.pos.z + rand(-0.8, 0.8), 0x5aff8a, 1, { speed: 0.2, up: 1.5, life: 0.6, size: 0.4, grav: 0 });
      if (a.revT >= 2.5) { a.down = false; a.revT = 0; a.hp = a.maxHp * 0.4; a.mesh.rotation.z = 0; say(`${d.n}: Valeu. Fico devendo essa.`, 2); }
      else if (a.downT <= 0) { allyDies(a); continue; }
      allyBar(a); continue;
    }
    a.atk -= dt; a.hurtT -= dt; a.swing = Math.max(0, a.swing - dt * 4);
    if (S.cur && S.cur.state === 'active' && roomAt(a.pos.x, a.pos.z, 0.5) !== S.cur) { const p = { x: lead.x + rand(-1.5, 1.5), z: lead.z + rand(-1.5, 1.5) }; collide(p, a.r); a.pos.x = p.x; a.pos.z = p.z; emit(p.x, 1, p.z, d.c1, 16, { speed: 2, up: 3, life: 0.5, size: 0.5 }); }
    if (Math.hypot(a.pos.x - lead.x, a.pos.z - lead.z) > 26) { a.pos.x = lead.x + 1.5; a.pos.z = lead.z + 1.5; collide(a.pos, a.r); }
    let tg = null, td = (d.role === 'ranged' || d.role === 'healer' ? 15 : 12) ** 2;
    for (const e of enemies) { if (e.dead || e.spawnT > 0 || e.T.ai === 'dummy') continue; const q = (e.pos.x - a.pos.x) ** 2 + (e.pos.z - a.pos.z) ** 2; if (q < td) { td = q; tg = e; } }
    const traitor = S.traitor === a.id, cm = e => traitor && CULTISH(e) ? 0.5 : 1;
    let mx = 0, mz = 0, sp = d.speed;
    if (d.skill) { a.skillT -= dt; if (a.skillT <= 0 && S.state !== 'explore' || a.skillT <= 0 && a.id === 'caius') { a.skillT = allySkill(a, tg) ? d.skill : 1.5; } }
    if (tg) {
      const dx = tg.pos.x - a.pos.x, dz = tg.pos.z - a.pos.z, l = Math.hypot(dx, dz) || 1;
      a.face = Math.atan2(dx, dz);
      if (d.role === 'melee' || d.role === 'brute') {
        if (l > tg.r + a.r + 0.6) { mx = dx / l; mz = dz / l; }
        else if (a.atk <= 0) { a.atk = d.cd; a.swing = 1; hurtEnemy(tg, d.dmg * allyDmgMul() * cm(tg), { ally: true, color: '#b8ffb0', knock: d.role === 'brute' ? 1.2 : 0.4, from: a.pos, status: d.role === 'brute' && Math.random() < 0.3 ? 'stun' : undefined, dur: 0.8 }); emit(tg.pos.x, 1, tg.pos.z, 0xd8ffd0, 6, { speed: 2.5, life: 0.25, size: 0.35, grav: 0 }); if (d.role === 'brute') shake(0.08); }
      } else {
        if (l > 9) { mx = dx / l; mz = dz / l; } else if (l < 5) { mx = -dx / l; mz = -dz / l; sp *= 0.7; }
        if (a.atk <= 0 && l < 14) { a.atk = d.cd; a.swing = 1; allyShots.push(allyShot(a, dx / l, dz / l, cm(tg))); }
      }
    } else {
      const dx = lead.x - a.pos.x, dz = lead.z - a.pos.z, l = Math.hypot(dx, dz) || 1;
      if (l > 3.2) { mx = dx / l; mz = dz / l; sp *= l > 7 ? 1.25 : 1; a.face = Math.atan2(dx, dz); }
      if (S.state === 'explore' && S.mode === 'play' && d.barks) { a.barkT -= dt; if (a.barkT <= 0) { a.barkT = rand(40, 70); say(`${d.n}: ${d.barks[Math.floor(Math.random() * d.barks.length)]}`, 3); } }
    }
    if (d.role === 'healer' && !d.skill) {
      a.healT -= dt;
      if (a.healT <= 0) {
        const hurt = players.filter(p => !p.dead && p.hp < p.maxHp - 5).sort((p, q) => p.hp / p.maxHp - q.hp / q.maxHp)[0];
        if (hurt) { const h = Math.round(Math.min(hurt.maxHp - hurt.hp, 10 + 1.5 * lvlOf())); hurt.hp += h; floatText(hurt.pos.x, 2.5, hurt.pos.z, '+' + h, '#9affb0'); ringFx(hurt.pos.x, hurt.pos.z, 0xd8e8ff, 1.4); bolt(new THREE.Vector3(a.pos.x, 2.2, a.pos.z), new THREE.Vector3(hurt.pos.x, 1.2, hurt.pos.z), 0xd8f0ff); a.healT = 7; }
        else a.healT = 1;
      }
    }
    // pista: o traidor nunca pisa no círculo da fonte
    if (traitor) for (const f of MAP.fountains) { const fx = a.pos.x - f.x, fz = a.pos.z - f.z, l = Math.hypot(fx, fz); if (l < 3.1 && l > 1e-3) { mx = fx / l; mz = fz / l; } }
    if (mx || mz) { a.pos.x += mx * sp * dt; a.pos.z += mz * sp * dt; a.walk += sp * dt; }
    collide(a.pos, a.r);
    for (const pl of players) { const dx = a.pos.x - pl.pos.x, dz = a.pos.z - pl.pos.z, l = Math.hypot(dx, dz), m = a.r + pl.r; if (l < m && l > 1e-3) { a.pos.x += dx / l * (m - l); a.pos.z += dz / l * (m - l); } }
    if (a.hurtT <= 0) for (const e of enemies) {
      if (e.dead || e.spawnT > 0 || e.T.ai === 'dummy' || e.T.ai === 'npcflee') continue;
      const reach = e.r + a.r + (isBoss(e) ? 1.2 : 0.5);
      if ((e.pos.x - a.pos.x) ** 2 + (e.pos.z - a.pos.z) ** 2 < reach * reach) { a.hurtT = 0.9; if (traitor && Math.random() < 0.3) break; allyHurt(a, (isBoss(e) ? 14 : e.T.dmg || 10) * 0.6 * dmgMul()); break; }
    }
    for (const p of projs) if (p.owner === 'e' && p.life > 0 && (p.x - a.pos.x) ** 2 + (p.z - a.pos.z) ** 2 < (a.r + p.r) ** 2) { p.life = 0; if (traitor && Math.random() < 0.3) continue; allyHurt(a, p.dmg * 0.7 * dmgMul()); }
    const ud = a.mesh.userData;
    a.mesh.rotation.y += (((a.face - a.mesh.rotation.y + Math.PI * 3) % TAU) - Math.PI) * Math.min(1, dt * 10);
    a.mesh.position.y = walkModel(a.mesh,dt) ? 0 : (mx || mz) ? Math.abs(Math.sin(a.walk * 2.6)) * 0.07 : 0;
    if (ud.arms) { ud.arms[1].rotation.x = -a.swing * 1.6 + Math.sin(a.walk * 2.6) * 0.3; ud.arms[0].rotation.x = -Math.sin(a.walk * 2.6) * 0.3; }
    allyBar(a);
    if (traitor && !a.betrayed) checkBetrayal(a);
  }
  for (let i = allyShots.length - 1; i >= 0; i--) {
    const s = allyShots[i]; s.life -= dt; s.x += s.vx * dt; s.z += s.vz * dt; s.m.position.set(s.x, 1.2, s.z);
    if (Math.random() < 0.5) emit(s.x, 1.2, s.z, s.c, 1, { speed: 0.2, up: 0, life: 0.2, size: 0.4, grav: 0 });
    let hit = null; for (const e of enemies) if (!e.dead && e.spawnT <= 0 && e.T.ai !== 'dummy' && (e.pos.x - s.x) ** 2 + (e.pos.z - s.z) ** 2 < (e.r + 0.35) ** 2) { hit = e; break; }
    if (hit) hurtEnemy(hit, s.dmg * (s.tr && CULTISH(hit) ? 0.5 : 1), { ally: true, color: '#d8ffd0', from: { x: s.x, z: s.z }, status: s.chill ? 'chill' : undefined, dur: 1.5 });
    if (hit || s.life <= 0 || blocked(s.x, s.z, 0)) { scene.remove(s.m); allyShots.splice(i, 1); }
  }
}
function allyShot(a, ux, uz) {
  const c = a.d.wpn === 'staff' ? 0xfff0b0 : a.d.wpn === 'spear' ? 0x9ae8ff : 0xffe0a0;
  const m = new THREE.Mesh(G('proj', () => new THREE.SphereGeometry(1, 12, 10)), BM(c)); m.scale.setScalar(0.22); scene.add(m);
  return { m, x: a.pos.x + ux * 0.7, z: a.pos.z + uz * 0.7, vx: ux * 16, vz: uz * 16, life: 1.1, dmg: a.d.dmg * allyDmgMul(), c, chill: a.d.wpn === 'spear', tr: S.traitor === a.id };
}
function allyHurt(a, dmg) {
  if (S.mode !== 'play' || a.down) return;
  dmg = Math.round(dmg); a.hp -= dmg; floatText(a.pos.x, 2.4, a.pos.z, '-' + dmg, '#ffb0a0', 's');
  if (a.hp <= 0) { a.hp = 0; a.down = true; a.downT = REVIVE_S; a.revT = 0; say(`${a.d.n}: Me ajudem... rápido...`, 2.2); hint('allyDown', `Dica: fiquem perto de um companheiro caído para levantá-lo. Depois de ${REVIVE_S} segundos ele morre de vez.`); }
}
function allyBar(a) {
  const [sx, sy, vis] = toScreen(a.pos.x, 2.55, a.pos.z);
  a.bar.classList.toggle('hide', !vis || S.mode === 'menu');
  a.bar.style.transform = `translate(${sx - 22}px,${sy}px)`; a.barI.style.width = (a.hp / a.maxHp * 100) + '%';
  a.bar.classList.toggle('down', a.down);
  a.barT.textContent = a.down ? Math.ceil(Math.max(0, a.downT)) + ' s' : '';
}

