/* =====================================================================
   PODERES, RAMOS DE ARMA, RUNAS ACUMULÁVEIS, SINERGIAS E FICHA DO HERÓI
   Q e E = poderes normais; R = poder especial. Cada herói tem um catálogo.
   ===================================================================== */
Object.assign(ICONS, {
  flamewall: '<path d="M4 40h40" stroke="#ff5a1a" stroke-width="4"/><path d="M8 40q-2-12 4-18 0 8 4 10 0-12 6-20 2 10 6 12 2-8 6-10-2 12 2 16 3-4 4-8 4 10 0 18z" fill="#ff9a3a"/><path d="M14 40q0-8 4-12 1 6 4 6 0-6 4-10 2 8 4 9 1-4 3-5 0 8-3 12z" fill="#ffe08a"/>',
  nova: '<circle cx="24" cy="24" r="18" fill="none" stroke="#9fe3ff" stroke-width="3" stroke-dasharray="5 4"/><circle cx="24" cy="24" r="10" fill="#bff0ff" opacity=".35"/><path d="M24 8v8M24 32v8M8 24h8M32 24h8M13 13l5 5M30 30l5 5M35 13l-5 5M18 30l-5 5" stroke="#e8fbff" stroke-width="3" stroke-linecap="round"/>',
  orb: '<circle cx="24" cy="24" r="12" fill="#7a3ac8"/><circle cx="24" cy="24" r="6" fill="#e8c8ff"/><path d="M6 24a18 8 0 0 0 36 0" stroke="#c37bff" stroke-width="2.5" fill="none"/><path d="M42 24a18 8 0 0 0-36 0" stroke="#c37bff" stroke-width="2.5" fill="none" opacity=".5"/>',
  blizzard: '<ellipse cx="24" cy="12" rx="18" ry="8" fill="#8aa8c8"/><path d="M12 26l3 5M22 24l3 5M32 26l3 5M16 36l3 5M28 35l3 5" stroke="#e8fbff" stroke-width="3" stroke-linecap="round"/><path d="M38 30l6 2-6 2" stroke="#bff0ff" stroke-width="2" fill="none"/>',
  tempest: '<circle cx="24" cy="24" r="7" fill="#fff6d0"/><path d="M24 3l3 12M45 24l-12 3M24 45l-3-12M3 24l12-3" stroke="#ffe14a" stroke-width="3" stroke-linecap="round"/><path d="M9 9l9 7M39 9l-7 9M39 39l-9-7M9 39l7-9" stroke="#ff7a2a" stroke-width="3" stroke-linecap="round"/><circle cx="9" cy="9" r="3" fill="#8fd8ff"/><circle cx="39" cy="39" r="3" fill="#8fd8ff"/>',
  boltdash: '<path d="M4 30h14M2 22h12M6 38h10" stroke="#ffe14a" stroke-width="3" stroke-linecap="round"/><path d="M30 4L18 26h9l-4 18 17-24h-9z" fill="#ffe14a"/>',
  bubble: '<circle cx="24" cy="24" r="19" fill="#5ff2e0" opacity=".25" stroke="#5ff2e0" stroke-width="3"/><path d="M14 16a12 12 0 0 1 10-6" stroke="#e8fffb" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="24" cy="27" r="6" fill="#5ff2e0"/>',
  palm: '<path d="M12 40V20a3 3 0 0 1 6 0v-6a3 3 0 0 1 6 0v-2a3 3 0 0 1 6 0v4a3 3 0 0 1 6 0v18c0 4-4 8-10 8h-6c-5 0-8-3-8-6z" fill="#e8c8ff"/><path d="M40 10l6-4M42 18h6M40 26l6 3" stroke="#c37bff" stroke-width="3" stroke-linecap="round"/>',
  overdrive: '<circle cx="24" cy="24" r="17" fill="none" stroke="#ffe14a" stroke-width="3"/><path d="M26 8L14 27h9l-3 13 13-19h-9z" fill="#ffe14a"/><path d="M6 10l4 4M42 10l-4 4M6 38l4-4M42 38l-4-4" stroke="#5ff2e0" stroke-width="3" stroke-linecap="round"/>',
  dragon: '<path d="M6 30q10-18 30-16l8-6-2 10q4 6 0 12-8 6-20 4z" fill="#ff7a2a"/><path d="M10 30q8-6 18-4" stroke="#ffe08a" stroke-width="3" fill="none"/><circle cx="34" cy="20" r="2.5" fill="#2a0a00"/><path d="M4 40l10-6M10 44l8-8" stroke="#ff5a1a" stroke-width="3" stroke-linecap="round"/>',
  backshot: '<path d="M40 24H18" stroke="#d8b0ff" stroke-width="4" stroke-linecap="round"/><path d="M8 24l10-7v14z" fill="#d8b0ff"/><path d="M28 10l10 4M28 38l10-4M30 24h12" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
  mark: '<circle cx="24" cy="24" r="16" fill="none" stroke="#ff5a7a" stroke-width="3"/><circle cx="24" cy="24" r="7" fill="none" stroke="#ff5a7a" stroke-width="3"/><path d="M24 2v10M24 36v10M2 24h10M36 24h10" stroke="#ffd0dc" stroke-width="3" stroke-linecap="round"/>',
  glacial: '<path d="M6 42L34 14" stroke="#bff0ff" stroke-width="5" stroke-linecap="round"/><path d="M40 8L26 12 36 22Z" fill="#e8fbff"/><path d="M38 30l6 4M40 22l6-1M30 38l2 6" stroke="#7fd0ff" stroke-width="3" stroke-linecap="round"/>',
  starfall: '<path d="M14 4l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#fff0b0"/><path d="M34 14l2 5 6 1-4 3 1 6-5-3-5 3 1-6-4-3 6-1z" fill="#e0c8ff"/><path d="M20 30l10 14M34 32l6 10" stroke="#ffd27a" stroke-width="3" stroke-linecap="round"/>',
  owl: '<path d="M10 16q14-12 28 0v16q-14 14-28 0z" fill="#b8a0e8"/><circle cx="18" cy="22" r="5" fill="#fff6d0"/><circle cx="30" cy="22" r="5" fill="#fff6d0"/><circle cx="18" cy="22" r="2" fill="#3a1a5a"/><circle cx="30" cy="22" r="2" fill="#3a1a5a"/><path d="M22 28l2 4 2-4z" fill="#ffd27a"/><path d="M4 26l6-6M44 26l-6-6" stroke="#e0c8ff" stroke-width="3" stroke-linecap="round"/>',
  quake: '<path d="M4 40h40" stroke="#c9a070" stroke-width="3"/><path d="M8 40l4-14 4 14M20 40l4-22 4 22M32 40l4-14 4 14" fill="#8a6a3a" stroke="#ffd86a" stroke-width="2"/>',
  roar: '<path d="M8 18h8l10-10v32L16 30H8z" fill="#ffd86a"/><path d="M32 16a10 10 0 0 1 0 16M37 11a17 17 0 0 1 0 26" stroke="#ffe08a" stroke-width="3" fill="none" stroke-linecap="round"/>',
  pull: '<path d="M44 24H14" stroke="#8fd8ff" stroke-width="3" stroke-dasharray="5 3"/><path d="M4 24l12-8v16z" fill="#8fd8ff"/><circle cx="40" cy="14" r="4" fill="#cfd8e3"/><circle cx="42" cy="34" r="4" fill="#cfd8e3"/>',
  avatar: '<path d="M24 4l8 10-8 30-8-30z" fill="#bff0ff"/><path d="M10 14l6 6-4 14-6-12zM38 14l-6 6 4 14 6-12z" fill="#7fd0ff"/><circle cx="24" cy="16" r="3" fill="#fff"/>',
  judgment: '<rect x="14" y="4" width="20" height="13" rx="2" fill="#ffd86a"/><rect x="22" y="16" width="4" height="14" fill="#7a4a22"/><path d="M4 42a20 8 0 0 0 40 0" stroke="#ffe14a" stroke-width="3" fill="none"/><path d="M10 38a14 5 0 0 0 28 0" stroke="#5ff2ff" stroke-width="3" fill="none"/>',
  staff: '<path d="M10 44L32 14" stroke="#8a5a2a" stroke-width="4" stroke-linecap="round"/><circle cx="35" cy="11" r="8" fill="#ffb030"/><circle cx="35" cy="11" r="3.5" fill="#fff0b0"/>',
  bow: '<path d="M12 4q26 20 0 40" stroke="#c8a070" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M12 4v40" stroke="#e8e0d0" stroke-width="1.5"/><path d="M8 24h34" stroke="#d8b0ff" stroke-width="3" stroke-linecap="round"/><path d="M44 24l-8-5v10z" fill="#d8b0ff"/>',
  synergy: '<circle cx="17" cy="24" r="11" fill="none" stroke="#ff9a3a" stroke-width="3.5"/><circle cx="31" cy="24" r="11" fill="none" stroke="#8fd8ff" stroke-width="3.5"/><path d="M24 15v18" stroke="#fff" stroke-width="3"/>'
});

/* ---------- armas em árvore: nível 1 comum, depois 2 ramos ---------- */
const WEAPON_TREE = {
  kael: { icon: 'staff', base: { n: 'Cajado de Aprendiz', d: 'Bola de fogo que deixa o alvo queimando.', dmg: 11, cd: 0.3, col: 0xff7a2a, trail: 0xff9a3a },
    br: {
      a: { n: 'Ramo do Fogo', icon: 'fire', d: 'Explosões em área que queimam.', tiers: [
        { n: 'Cajado Ígneo', d: 'Bola de fogo maior que explode em área e queima.', dmg: 14, cd: 0.28, splash: 1.8, col: 0xff9a3a, trail: 0xff5a1a },
        { n: 'Cajado da Fênix', d: 'Duas bolas de fogo gêmeas com explosão ainda maior.', dmg: 16, cd: 0.27, splash: 2.4, twin: true, col: 0xffe08a, trail: 0xff7a2a }] },
      b: { n: 'Ramo do Gelo', icon: 'ice', d: 'Estilhaços rápidos que atravessam e congelam.', tiers: [
        { n: 'Cajado Glacial', d: 'Estilhaço de gelo rápido que atravessa um inimigo e congela.', dmg: 12, cd: 0.24, ice: true, pierce: 1 },
        { n: 'Cajado do Inverno Eterno', d: 'Três estilhaços em leque que atravessam e se partem em lascas.', dmg: 12, cd: 0.25, ice: true, pierce: 2, fan: true, shards: true }] } } },
  nyra: { icon: 'sword', base: { n: 'Espada de Luz', d: 'Corte rápido em arco; o terceiro golpe solta uma lâmina de luz que atordoa.', dmg: 12, third: 19, cd: 0.26 },
    br: {
      a: { n: 'Ramo Tesla', icon: 'bolt', d: 'Lâmina carregada de raios em cadeia.', tiers: [
        { n: 'Espada Tesla', d: 'O terceiro golpe descarrega um raio que salta em 3 inimigos.', dmg: 14, third: 23, cd: 0.25, chain: 3 },
        { n: 'Espada da Tempestade', d: 'Raio em cadeia por 5 inimigos, e todo corte pode eletrificar.', dmg: 16, third: 27, cd: 0.24, chain: 5, shockAll: true }] },
      b: { n: 'Ramo do Impacto', icon: 'fist', d: 'Cortes largos que empurram e atordoam.', tiers: [
        { n: 'Espada de Impacto', d: 'Corte mais largo e pesado; o terceiro solta uma onda que empurra longe.', dmg: 17, third: 29, cd: 0.31, wave: true },
        { n: 'Espada do Titã', d: 'O terceiro golpe também faz o chão tremer e atordoa em volta.', dmg: 20, third: 36, cd: 0.3, wave: true, quake: true }] } } },
  lira: { icon: 'bow', base: { n: 'Arco de Caça', d: 'Flecha fina e luminosa em linha reta, com rastro. Atravessa um inimigo.', dmg: 14, cd: 0.4, pierce: 1, speed: 34 },
    br: {
      a: { n: 'Ramo do Arco Longo', icon: 'arrow', d: 'Flechas pesadas que atravessam fileiras.', tiers: [
        { n: 'Arco Longo', d: 'Flechas pesadas e rápidas que atravessam três inimigos.', dmg: 24, cd: 0.45, pierce: 3, speed: 42 },
        { n: 'Arco do Caçador Celeste', d: 'Atravessa cinco inimigos e explode em luz arcana no fim.', dmg: 33, cd: 0.45, pierce: 5, speed: 46, burst: true }] },
      b: { n: 'Ramo do Arco Rápido', icon: 'multi', d: 'Muitas flechas leves, muito rápido.', tiers: [
        { n: 'Arco Rápido', d: 'Dispara quase duas vezes mais rápido.', dmg: 10, cd: 0.22, pierce: 0, speed: 32 },
        { n: 'Arco Estelar', d: 'Três flechas estelares em leque, bem rápido.', dmg: 10, cd: 0.25, pierce: 1, fan: true, speed: 32 }] } } },
  toran: { icon: 'hammer', base: { n: 'Martelo de Ferro', d: 'Golpe largo; o terceiro congela em volta.', dmg: 20, third: 28, cd: 0.55 },
    br: {
      a: { n: 'Ramo Sísmico', icon: 'quake', d: 'O chão racha à sua frente.', tiers: [
        { n: 'Martelo Sísmico', d: 'O terceiro golpe abre uma fenda de espinhos que atordoa.', dmg: 25, third: 36, cd: 0.52, quakeLine: true },
        { n: 'Martelo do Terremoto', d: 'Fenda maior, e todo golpe faz o chão tremer em volta.', dmg: 29, third: 44, cd: 0.5, quakeLine: true, stomp: true }] },
      b: { n: 'Ramo Rúnico', icon: 'ice', d: 'Gelo e trovão rúnicos.', tiers: [
        { n: 'Martelo Rúnico', d: 'O terceiro golpe congela uma área bem maior.', dmg: 24, third: 34, cd: 0.5, bigFreeze: true },
        { n: 'Martelo do Trovão', d: 'O terceiro golpe também chama um raio dos céus.', dmg: 28, third: 40, cd: 0.47, bigFreeze: true, thunder: true }] } } }
};
function weaponOf(pl) {
  const T = WEAPON_TREE[weaponProfile(pl)];
  if (pl.tier <= 1) return equippedType(pl).base;
  return T.br[pl.branch || 'a'].tiers[Math.min(pl.tier, 3) - 2];
}
const branchName = pl => pl.tier > 1 ? WEAPON_TREE[weaponProfile(pl)].br[pl.branch || 'a'].n : 'Arma inicial';

/* ---------- catálogo de poderes ---------- */
const PW = { walls: [], orbs: [], storms: [], stars: [], owls: [], marks: [], delays: [], map: null, trapSeen: new Map() };
const later = (t, fn) => PW.delays.push({ t, fn });
function pickTarget(range = 13) {
  let best = null, bd = 1e9;
  for (const en of enemies) { if (en.dead || en.spawnT > 0 || d2(en.pos, P.pos) > range * range) continue; const d = d2(en.pos, P.aim); if (d < bd) { bd = d; best = en; } }
  return best;
}
function noTarget() { floatText(P.pos.x, 2.6, P.pos.z, 'Sem alvo', '#cccccc', 's'); return false; }
function giveBarrier(pl, v, t) { pl.barrier = Math.min(120, (pl.barrier || 0) + v); pl.barrierT = Math.max(pl.barrierT || 0, t); }

const POWERS = {
  kael: {
    leque: { n: 'Leque de Gelo', icon: 'ice', cd: 4, d: 'Cinco estilhaços que congelam e deixam lentos.', cast: () => CAST.kael.q() },
    corrente: { n: 'Corrente de Raio', icon: 'bolt', cd: 6, d: 'Salta entre até cinco inimigos e eletrifica.', cast() {
      const best = pickTarget(); if (!best) return noTarget();
      const syn = hasSyn(P, 'estilhaco'), hit = [best]; let cur = best;
      for (let k = 0; k < (syn ? 6 : 4); k++) { let nb = null, nd = 36; for (const en of enemies) { if (en.dead || en.spawnT > 0 || hit.includes(en)) continue; const d = d2(en.pos, cur.pos); if (d < nd) { nd = d; nb = en; } } if (!nb) break; hit.push(nb); cur = nb; }
      let prev = orbPos();
      for (const en of hit) { const to = new THREE.Vector3(en.pos.x, 1.1, en.pos.z); bolt(prev, to, syn ? 0xbff0ff : 0xfff3a0); prev = to; }
      flashAt(P.pos.x, P.pos.z, 0xffe96a, 40);
      for (const en of hit) { hurtEnemy(en, 22, { status: 'shock', dur: 3.5, color: '#ffe96a' }); if (syn && !en.dead) applyStatus(en, 'chill', 2.5); }
      if (syn) synFx(P, 'estilhaco'); P.castT = 0.25;
    } },
    muralha: { n: 'Muralha de Chamas', icon: 'flamewall', cd: 7, d: 'Ergue uma parede de fogo na mira que queima quem atravessa.', cast() {
      const t = clampAim(11), [dx, dz] = aimDir(), ax = dz, az = -dx, len = 7.5;
      const m = new THREE.Mesh(flatPlane(), fadeMat(0xff6a1a, 0.5)); m.position.set(t.x, 0.05, t.z); m.rotation.y = Math.atan2(ax, az); m.scale.set(0.9, 1, len); scene.add(m);
      PW.walls.push({ x: t.x, z: t.z, ax, az, len, life: 4.5, tick: 0, m, owner: P });
      emit(t.x, 0.5, t.z, 0xff7a2a, 30, { speed: 3, up: 3, life: 0.5, size: 0.6, spread: 3 }); P.castT = 0.2;
    } },
    nova: { n: 'Nova Gélida', icon: 'nova', cd: 6, d: 'Explosão de gelo em volta de você: empurra e congela.', cast() {
      aoe(P.pos.x, P.pos.z, 4.6, 18, { status: 'chill', dur: 3.5, knock: 2.2, color: '#9fe3ff' });
      ringFx(P.pos.x, P.pos.z, 0xbff0ff, 4.8, 0.45); ringFx(P.pos.x, P.pos.z, 0x6fc8ff, 3, 0.35);
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; emit(P.pos.x + Math.sin(a) * 1.2, 0.8, P.pos.z + Math.cos(a) * 1.2, 0xbff0ff, 3, { speed: 7, up: 1, life: 0.45, size: 0.6, grav: 0 }); }
      flashAt(P.pos.x, P.pos.z, 0x8fd8ff, 50); shake(0.15); P.castT = 0.2;
    } },
    orbe: { n: 'Orbe Arcano', icon: 'orb', cd: 8, d: 'Uma esfera lenta atravessa tudo pulsando magia arcana e explode no fim.', cast() {
      const [dx, dz] = aimDir(), g = new THREE.Group();
      const core = new THREE.Mesh(G('pwOrb', () => new THREE.SphereGeometry(0.5, 16, 12)), BM(0xc37bff));
      const ring = new THREE.Mesh(G('pwOrbR', () => new THREE.TorusGeometry(0.85, 0.05, 6, 30)), BM(0xe8c8ff)); g.add(core, ring);
      g.position.set(P.pos.x + dx, 1.1, P.pos.z + dz); scene.add(g);
      PW.orbs.push({ g, core, ring, x: P.pos.x + dx, z: P.pos.z + dz, dx, dz, life: 3, tick: 0.3, owner: P, fire: false, crossed: new Set() }); P.castT = 0.25;
    } },
    meteoro: { n: 'Meteoro', icon: 'meteor', cd: 12, sp: true, d: 'Cai onde você mira: dano em área e queimadura.', cast() {
      const t = clampAim(14), pl = P, syn = hasSyn(P, 'cometa');
      const rock = new THREE.Mesh(G('rock', () => new THREE.DodecahedronGeometry(0.8)), std(syn ? 0x2a4a6a : 0x4a2a1a, { emissive: syn ? 0x4ab8ff : 0xff5a10, emissiveIntensity: 1.2 }));
      rock.castShadow = true; scene.add(rock);
      telegraph(t.x, t.z, 3.9, 0.9, 0xff6a2a, () => {
        scene.remove(rock); rock.material.dispose();
        aoe(t.x, t.z, 3.9, 55, { status: 'burn', dur: 4, knock: 1.4, color: '#ffb04a' });
        if (syn) { aoe(t.x, t.z, 3.9, 0, { status: 'chill', dur: 3 }); synFx(pl, 'cometa'); boom(t.x, t.z, 0x8fd8ff, 40); }
        boom(t.x, t.z, 0xff7a2a, 70, 1.4); ringFx(t.x, t.z, 0xff9a3a, 4.2); shake(0.55); flashAt(t.x, t.z, 0xff8a3a, 120);
      }, k => {
        rock.position.set(t.x - 7 * (1 - k), 0.6 + 17 * (1 - k), t.z - 5 * (1 - k)); rock.rotation.x += 0.2;
        emit(rock.position.x, rock.position.y, rock.position.z, syn ? 0x8fd8ff : 0xff7a2a, 2, { speed: 0.6, up: 0.5, life: 0.4, size: 1, grav: 0 });
      });
      P.castT = 0.3;
    } },
    nevasca: { n: 'Nevasca', icon: 'blizzard', cd: 15, sp: true, d: 'Uma tempestade de neve na mira por 5 s: congela, fere e no fim prende todos no gelo.', cast() {
      const t = clampAim(13), m = new THREE.Mesh(discGeo(), fadeMat(0x9fd8ff, 0.18)); m.scale.setScalar(5); m.position.set(t.x, 0.05, t.z); scene.add(m);
      PW.storms.push({ x: t.x, z: t.z, r: 5, life: 5, tick: 0, m, owner: P }); ringFx(t.x, t.z, 0xbff0ff, 5.2, 0.5); P.castT = 0.3;
    } },
    tempestade: { n: 'Tempestade Elemental', icon: 'tempest', cd: 16, sp: true, d: 'Por 6 s, raios de fogo, gelo e eletricidade saem do cajado sozinhos. Reações em série.', cast() {
      P.tempT = 6; P.tempK = 0; P.tempI = 0; flashAt(P.pos.x, P.pos.z, 0xfff0b0, 70); ringFx(P.pos.x, P.pos.z, 0xffe14a, 3.5); P.castT = 0.3;
    } }
  },
  nyra: {
    torreta: { n: 'Torreta Tesla', icon: 'turret', cd: 9, d: 'Torreta que dispara raios elétricos por 10 s.', cast: () => CAST.nyra.q() },
    salto: { n: 'Salto Sísmico', icon: 'leap', cd: 7, d: 'Salta até a mira, fica intocável no ar e atordoa ao cair.', cast() { CAST.nyra.e(); P.leapKind = 'salto'; } },
    rajada: { n: 'Rajada Tesla', icon: 'boltdash', cd: 6, d: 'Avança como um raio atravessando os inimigos e eletrificando todos no caminho.', cast() {
      const [dx, dz] = aimDir(); P.dash = { dx, dz, t: 0.24 }; P.invuln = Math.max(P.invuln, 0.4); P.boltDash = { t: 0.3, hit: new Set() };
      flashAt(P.pos.x, P.pos.z, 0xffe14a, 40);
    } },
    campo: { n: 'Campo de Força', icon: 'bubble', cd: 10, d: 'Uma bolha absorve 50 de dano por 5 s. O que sobrar explode em magia arcana.', cast() {
      giveBarrier(P, 50, 5); P.barrierPop = true; ringFx(P.pos.x, P.pos.z, 0x5ff2e0, 1.6);
    } },
    corte: { n: 'Corte em Cruz', icon: 'sword', cd: 5, d: 'Dois cortes de luz em X à sua frente: ferem e empurram tudo na área.', cast() {
      const [dx, dz] = aimDir(), a0 = Math.atan2(dx, dz);
      for (const s of [-1, 1]) {
        const a = a0 + s * 0.6, ux = Math.sin(a), uz = Math.cos(a);
        seg(new THREE.Vector3(P.pos.x - ux * 0.5, 1, P.pos.z - uz * 0.5), new THREE.Vector3(P.pos.x + ux * 5.5, 1, P.pos.z + uz * 5.5), 0xdfffff, 0.5, 0.25);
        for (const en of enemies) { if (en.dead || en.spawnT > 0) continue; if (distToSeg(en.pos.x, en.pos.z, P.pos.x, P.pos.z, ux, uz, 5.5) < 0.9 + en.r) hurtEnemy(en, 17, { knock: 2.6, color: '#e8ffff', from: P.pos }); }
      }
      for (let i = 0; i < 26; i++) { const a = a0 + rand(-0.8, 0.8), r = rand(0.8, 5), c = i % 2 ? 0x5ff2e0 : 0xffffff; emit(P.pos.x + Math.sin(a) * r, 1, P.pos.z + Math.cos(a) * r, c, 1, { speed: 3, up: 0.5, life: 0.35, size: 0.55, grav: 0 }); }
      P.kb.x += dx * 5; P.kb.z += dz * 5; P.punch = 0.14; shake(0.12);
    } },
    vortice: { n: 'Vórtice Arcano', icon: 'vortex', cd: 14, sp: true, d: 'Puxa os inimigos, marca com magia arcana e explode.', cast: () => CAST.nyra.r() },
    sobrecarga: { n: 'Sobrecarga Tesla', icon: 'overdrive', cd: 16, sp: true, d: 'Por 6 s, seus cortes ficam 40% mais rápidos e quase metade solta raios em cadeia.', cast() {
      P.overT = 6; flashAt(P.pos.x, P.pos.z, 0xffe14a, 80); ringFx(P.pos.x, P.pos.z, 0xffe14a, 3); shake(0.2);
    } },
    lamina: { n: 'Lâmina Giratória', icon: 'tempest', cd: 14, sp: true, d: 'Gira a espada por 2,5 s: corta tudo em volta várias vezes e você fica intocável.', cast() {
      P.spinT = 2.5; P.spinK = 0; P.spinSp = { d: 12, r: 3.3 }; P.invuln = Math.max(P.invuln, 2.5);
      flashAt(P.pos.x, P.pos.z, 0xdfffff, 70); ringFx(P.pos.x, P.pos.z, 0x5ff2e0, 3.3); shake(0.2);
    } }
  },
  lira: {
    chuva: { n: 'Chuva Incendiária', icon: 'rain', cd: 7, d: 'Flechas em chamas caem na área mirada.', cast: () => CAST.lira.q() },
    armadilha: { n: 'Armadilha de Gelo', icon: 'trap', cd: 6, d: 'Explode quando pisam: congela e prende no lugar.', cast: () => CAST.lira.e() },
    recuo: { n: 'Disparo Recuante', icon: 'backshot', cd: 5, d: 'Salta para trás e solta um leque de cinco flechas.', cast() {
      const [dx, dz] = aimDir(), a0 = Math.atan2(dx, dz);
      P.dash = { dx: -dx, dz: -dz, t: 0.15 }; P.invuln = Math.max(P.invuln, 0.3);
      for (let i = -2; i <= 2; i++) { const a = a0 + i * 0.16; shoot({ x: P.pos.x + Math.sin(a) * 0.7, z: P.pos.z + Math.cos(a) * 0.7, dx: Math.sin(a), dz: Math.cos(a), speed: 30, dmg: 13, color: 0xe0c8ff, trail: 0xb070ff, size: 0.18, status: 'arcane', dur: 2.5, life: 0.7, pierce: 1 }); }
      P.castT = 0.15;
    } },
    marca: { n: 'Marca do Caçador', icon: 'mark', cd: 8, d: 'Marca o inimigo mais perto da mira por 7 s: ele leva 40% a mais de dano de todos.', cast() {
      const best = pickTarget(15); if (!best) return noTarget();
      markEnemy(best, 7, P); floatText(best.pos.x, best.T.h + 0.6, best.pos.z, 'Marcado!', '#ff8aa0', 'big');
      seg(new THREE.Vector3(P.pos.x, 1.2, P.pos.z), new THREE.Vector3(best.pos.x, 1.2, best.pos.z), 0xff5a7a, 0.06, 0.3); P.castT = 0.15;
    } },
    glacial: { n: 'Flecha Glacial', icon: 'glacial', cd: 6, d: 'Uma flecha de gelo que atravessa tudo e no fim se parte em seis lascas.', cast() {
      const [dx, dz] = aimDir();
      shoot({ x: P.pos.x + dx * 0.8, z: P.pos.z + dz * 0.8, dx, dz, speed: 30, dmg: 26, color: 0xe8fbff, trail: 0x6fc8ff, size: 0.34, status: 'chill', dur: 4, life: 0.75, pierce: 99, knock: 0.6,
        onEnd: p => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; shoot({ x: p.x, z: p.z, dx: Math.sin(a), dz: Math.cos(a), speed: 18, dmg: 9, color: 0xbff0ff, size: 0.16, status: 'chill', dur: 2.5, life: 0.4 }); } emit(p.x, 1, p.z, 0xbff0ff, 20, { speed: 4, up: 2, life: 0.4, size: 0.5 }); } });
      P.castT = 0.2;
    } },
    lua: { n: 'Flecha da Lua', icon: 'moon', cd: 13, sp: true, d: 'Um raio de luz atravessa a sala inteira.', cast: () => CAST.lira.r() },
    estrelas: { n: 'Chuva de Estrelas', icon: 'starfall', cd: 15, sp: true, d: 'Por 4 s, estrelas caem sobre os inimigos perto da mira.', cast() {
      const t = clampAim(14); PW.stars.push({ x: t.x, z: t.z, life: 4, tick: 0, owner: P }); ringFx(t.x, t.z, 0xe0c8ff, 7, 0.5); P.castT = 0.3;
    } },
    coruja: { n: 'Coruja Lunar', icon: 'owl', cd: 18, sp: true, d: 'Uma coruja espectral voa em volta de você por 10 s, atirando flechas arcanas sozinha.', cast() {
      const g = new THREE.Group(), body = BM(0xc8b0ff), wingM = new THREE.MeshBasicMaterial({ color: 0xe0d0ff, transparent: true, opacity: 0.75, side: THREE.DoubleSide, toneMapped: false });
      part(g, G('owlB', () => new THREE.SphereGeometry(0.28, 12, 10)), body, 0, 0, 0).scale.set(1, 1.2, 1);
      for (const s of [-1, 1]) part(g, G('owlE', () => new THREE.SphereGeometry(0.07, 8, 6)), BM(0xfff6d0), s * 0.11, 0.1, 0.24);
      const wings = [-1, 1].map(s => { const w = new THREE.Mesh(G('owlW', () => { const ge = new THREE.PlaneGeometry(0.7, 0.3); ge.translate(0.35, 0, 0); return ge; }), wingM); w.position.set(s * 0.15, 0.05, 0); w.scale.x = s; g.add(w); return w; });
      scene.add(g); PW.owls.push({ g, wings, owner: P, life: 10, cd: 0.5, a: 0 }); emit(P.pos.x, 2, P.pos.z, 0xe0c8ff, 30, { speed: 2, up: 2, life: 0.6, size: 0.5 });
    } }
  },
  toran: {
    martelo: { n: 'Martelo Trovejante', icon: 'throw', cd: 6, d: 'Arremessa o martelo, que eletrifica na ida e na volta.', cast: () => CAST.toran.q() },
    investida: { n: 'Investida de Escudo', icon: 'charge', cd: 7, d: 'Avança atropelando e atordoando quem estiver no caminho.', cast: () => CAST.toran.e() },
    abalo: { n: 'Abalo Sísmico', icon: 'quake', cd: 7, d: 'Uma fenda de espinhos corre pelo chão à sua frente e atordoa.', cast() {
      const [dx, dz] = aimDir(); quakeLine(P.pos.x, P.pos.z, dx, dz, 9, 18, 0.9); P.punch = 0.22; shake(0.2);
    } },
    brado: { n: 'Brado Rúnico', icon: 'roar', cd: 12, d: 'Cura 15% do grupo por perto, dá um escudo de 25 a todos e empurra e congela os inimigos em volta.', cast() {
      for (const pl of players) if (!pl.dead && d2(pl.pos, P.pos) < 81) { const h = Math.round(pl.maxHp * 0.15); pl.hp = Math.min(pl.maxHp, pl.hp + h); giveBarrier(pl, 25, 6); floatText(pl.pos.x, 2.6, pl.pos.z, '+' + h, '#5aff8a'); }
      aoe(P.pos.x, P.pos.z, 6, 6, { status: 'chill', dur: 2.5, knock: 2.6, color: '#9fe3ff' });
      ringFx(P.pos.x, P.pos.z, 0xffd86a, 6.2, 0.5); ringFx(P.pos.x, P.pos.z, 0x5ff2ff, 9, 0.6); shake(0.25); flashAt(P.pos.x, P.pos.z, 0xffd86a, 60);
    } },
    puxao: { n: 'Corrente Rúnica', icon: 'pull', cd: 7, d: 'Correntes puxam os inimigos à sua frente para perto e congelam.', cast() {
      const [dx, dz] = aimDir(), a0 = Math.atan2(dx, dz); let n = 0;
      for (const en of enemies) {
        if (en.dead || en.spawnT > 0) continue;
        const ex = en.pos.x - P.pos.x, ez = en.pos.z - P.pos.z, d = Math.hypot(ex, ez); if (d > 10 || d < 1.4) continue;
        let da = Math.abs(Math.atan2(ex, ez) - a0); if (da > Math.PI) da = TAU - da; if (da > 0.7) continue;
        hurtEnemy(en, 10, { status: 'chill', dur: 2.5, color: '#9fe3ff' }); n++;
        if (!isBoss(en)) { const k = en.T.ai === 'brute' ? 5 : 13; en.kb.x -= ex / d * k; en.kb.z -= ez / d * k; }
        seg(new THREE.Vector3(P.pos.x, 1.1, P.pos.z), new THREE.Vector3(en.pos.x, 1.1, en.pos.z), 0x8fd8ff, 0.07, 0.35);
      }
      if (!n) emit(P.pos.x + dx * 3, 1, P.pos.z + dz * 3, 0x8fd8ff, 10, { speed: 3, up: 1, life: 0.3, size: 0.4 });
      P.punch = 0.2;
    } },
    tempestade: { n: 'Tempestade Rúnica', icon: 'storm', cd: 16, sp: true, d: 'Raios caem nos inimigos por 5 s e você leva metade do dano.', cast: () => CAST.toran.r() },
    avatar: { n: 'Avatar Glacial', icon: 'avatar', cd: 18, sp: true, d: 'Por 7 s você cresce, leva metade do dano e congela tudo em volta a cada meio segundo.', cast() {
      P.avatarT = 7; P.avatarK = 0; flashAt(P.pos.x, P.pos.z, 0x8fd8ff, 80); ringFx(P.pos.x, P.pos.z, 0xbff0ff, 3.5); shake(0.25);
    } },
    juizo: { n: 'Martelo do Juízo', icon: 'judgment', cd: 15, sp: true, d: 'Salta até a mira e cai com o martelo: três ondas de choque que atordoam.', cast() {
      const t = clampAim(10); P.leap = { sx: P.pos.x, sz: P.pos.z, tx: t.x, tz: t.z, t: 0, dur: 0.7 }; P.invuln = Math.max(P.invuln, 0.8); P.leapKind = 'juizo';
      emit(P.pos.x, 0.3, P.pos.z, 0xffd86a, 16, { speed: 3, up: 2, life: 0.5, size: 0.7 });
    } }
  }
};
const DEFAULT_PW = { kael: { q: 'leque', e: 'corrente', r: 'meteoro' }, nyra: { q: 'torreta', e: 'salto', r: 'vortice' }, lira: { q: 'chuva', e: 'armadilha', r: 'lua' }, toran: { q: 'martelo', e: 'investida', r: 'tempestade' } };
function pwOf(pl, slot) {
  if (!pl.pw) pl.pw = { q: null, e: null, r: null };
  if (!pl.pw[slot] && pl.unlocked && pl.unlocked[slot]) pl.pw[slot] = equippedType(pl).abilities[slot];
  return pl.pw[slot];
}
function equipPower(pl, slot, id) { pwOf(pl, slot); pl.pw[slot] = id; pl.unlocked[slot] = true; }
const pwDef = (pl, id) => POWERS[weaponProfile(pl)][id];
function pwCd(pl, k) { const id = pwOf(pl, k); return id ? pwDef(pl, id).cd * pl.cdMul[k] : 1; }
const castPower = (pl, slot) => pwDef(pl, pwOf(pl, slot)).cast();
const hasPw = (pl, id) => ['q', 'e', 'r'].some(s => pwOf(pl, s) === id);
function slotInfo(pl, k) {
  if (k === 'dash') return { ...DASH, on: true };
  if (k === 'shield') return { ...SHIELD, on: true };
  if (k === 'basic') { const W = weaponOf(pl); return { n: W.n, icon: equippedType(pl).icon, on: true }; }
  const id = pwOf(pl, k); return id ? { ...pwDef(pl, id), on: true } : { n: k === 'r' ? 'Especial vazio' : 'Poder vazio', icon: k === 'r' ? 'star' : 'book', on: false };
}

/* ---------- sinergias ---------- */
const SYN = {
  estilhaco: { n: 'Estilhaço em Cadeia', d: 'A Corrente de Raio salta em mais 2 alvos e congela (reação Estilhaço).', req: pl => weaponProfile(pl) === 'kael' && hasPw(pl, 'corrente') && hasMod(pl, 'gelo') },
  cometa: { n: 'Cometa Gélido', d: 'O Meteoro também congela a área e gera Vapor.', req: pl => weaponProfile(pl) === 'kael' && hasPw(pl, 'meteoro') && hasPw(pl, 'nova') },
  fornalha: { n: 'Fornalha Arcana', d: 'O Orbe que atravessa sua Muralha de Chamas vira fogo: dobro de dano e queima.', req: pl => weaponProfile(pl) === 'kael' && hasPw(pl, 'orbe') && hasPw(pl, 'muralha') },
  redeTesla: { n: 'Rede Tesla', d: 'Suas torretas atiram duas vezes mais rápido.', req: pl => weaponProfile(pl) === 'nyra' && hasPw(pl, 'torreta') && hasMod(pl, 'raio') },
  impacto: { n: 'Impacto Sônico', d: 'Ao cair do Salto Sísmico, oito ondas de choque saem em todas as direções.', req: pl => weaponProfile(pl) === 'nyra' && hasPw(pl, 'salto') && hasMod(pl, 'eco') },
  vaporTrap: { n: 'Armadilha de Vapor', d: 'A Armadilha de Gelo também queima tudo em volta (reação Vapor).', req: pl => weaponProfile(pl) === 'lira' && hasPw(pl, 'armadilha') && hasMod(pl, 'fogo') },
  pontoFraco: { n: 'Ponto Fraco', d: 'Todo acerto do ataque básico no alvo marcado é crítico.', req: pl => weaponProfile(pl) === 'lira' && hasPw(pl, 'marca') && hasMod(pl, 'critico') },
  martGlacial: { n: 'Martelo Glacial', d: 'O Martelo Trovejante também congela (reação Estilhaço).', req: pl => weaponProfile(pl) === 'toran' && hasPw(pl, 'martelo') && hasMod(pl, 'gelo') },
  sanguinea: { n: 'Tempestade Sanguínea', d: 'Durante a Tempestade Rúnica você recupera 4 de vida por segundo.', req: pl => weaponProfile(pl) === 'toran' && hasPw(pl, 'tempestade') && hasMod(pl, 'vampiro') },
  estilhacoRunico: { n:'Fratura Glacial', d:'Gelo + Crítico: um crítico contra um alvo já resfriado espalha estilhaços em até 3 unidades de distância. Recarga de 2 s.', req:pl=>hasMod(pl,'gelo') && hasMod(pl,'critico') },
  pulsoVital: { n:'Pulso Vital', d:'Vampirismo + Fúria: a cada cinco acertos básicos, recupera 4 de vida e 8 de energia. Recarga de 2 s.', req:pl=>hasMod(pl,'vampiro') && hasMod(pl,'furia') },
  arcoVoltaico: { n:'Arco Voltaico', d:'Arcana + Trovão: a cada terceiro acerto básico, uma descarga salta para até dois outros inimigos. Recarga de 1,5 s.', req:pl=>hasMod(pl,'arcano') && hasMod(pl,'raio') },
  supercondutor: { n: 'Supercondutor', d: 'Runa de Gelo + Runa do Trovão: o raio da runa salta com muito mais frequência em alvos congelados.', req: pl => hasMod(pl, 'gelo') && hasMod(pl, 'raio') }
};
const hasSyn = (pl, id) => !!pl && SYN[id].req(pl);
const synList = pl => Object.keys(SYN).filter(k => SYN[k].req(pl));
function synFx(pl, id) {
  pl.synT = pl.synT || {}; if ((pl.synT[id] || 0) > S.clock) return; pl.synT[id] = S.clock + 4;
  floatText(pl.pos.x, 3.1, pl.pos.z, 'Sinergia: ' + SYN[id].n, '#ffd27a', 's');
}
function checkNewSyn(pl) {
  pl.synKnown = pl.synKnown || new Set();
  for (const k of synList(pl)) if (!pl.synKnown.has(k)) { pl.synKnown.add(k); floatText(pl.pos.x, 3.3, pl.pos.z, 'Nova sinergia: ' + SYN[k].n + '!', '#ffd27a', 'big'); }
}

/* ---------- efeitos por quadro ---------- */
function markEnemy(e, t, owner) {
  e.markT = Math.max(e.markT || 0, t); e.markBy = owner;
  if (!PW.marks.some(m => m.e === e)) { const m = new THREE.Mesh(ringGeo(), fadeMat(0xff5a7a, 0.9)); m.scale.setScalar(e.r + 0.5); scene.add(m); PW.marks.push({ e, m }); }
}
function quakeLine(x, z, dx, dz, n, dmg, stun) {
  for (let k = 1; k <= n; k++) later(k * 0.05, () => {
    const px = x + dx * k * 1.3, pz = z + dz * k * 1.3; if (blocked(px, pz, 0)) return;
    spike(px, pz); emit(px, 0.3, pz, 0xc9a070, 6, { speed: 3, up: 3, life: 0.4, size: 0.6 });
    for (const e of enemies) if (!e.dead && e.spawnT <= 0 && d2(e.pos, { x: px, z: pz }) < (1.5 + e.r) ** 2 && !(e._qk === S.clock)) { e._qk = S.clock; hurtEnemy(e, dmg, { knock: 0.5, color: '#ffd86a', from: { x: px, z: pz } }); if (!e.dead) applyStatus(e, 'stun', stun); }
  });
}
function clearPw() {
  for (const w of PW.walls) scene.remove(w.m); for (const o of PW.orbs) scene.remove(o.g); for (const s of PW.storms) scene.remove(s.m);
  for (const o of PW.owls) scene.remove(o.g); for (const m of PW.marks) scene.remove(m.m);
  PW.walls.length = PW.orbs.length = PW.storms.length = PW.stars.length = PW.owls.length = PW.marks.length = PW.delays.length = 0; PW.trapSeen.clear();
  for (const pl of players) { pl.barrier = 0; pl.tempT = pl.overT = pl.avatarT = 0; pl.boltDash = null; pl.leapKind = null; if (pl._bub) pl._bub.visible = false; }
}
function updPw(dt) {
  if (PW.map !== MAP) { clearPw(); PW.map = MAP; }
  if (typeof updPools === 'function') updPools(dt);
  for (let i = PW.delays.length - 1; i >= 0; i--) { const d = PW.delays[i]; d.t -= dt; if (d.t <= 0) { PW.delays.splice(i, 1); d.fn(); } }
  for (const e of enemies) if (e.markT > 0) e.markT -= dt;
  for (let i = PW.marks.length - 1; i >= 0; i--) { const m = PW.marks[i]; if (m.e.dead || !(m.e.markT > 0)) { scene.remove(m.m); PW.marks.splice(i, 1); continue; } m.m.position.set(m.e.pos.x, 0.08, m.e.pos.z); m.m.rotation.y += dt * 3; m.m.material.opacity = 0.6 + 0.3 * Math.sin(S.clock * 8); }
  for (let i = PW.walls.length - 1; i >= 0; i--) {
    const w = PW.walls[i]; w.life -= dt; w.tick -= dt; w.m.material.opacity = 0.5 * Math.min(1, w.life / 0.6);
    if (Math.random() < 0.8) { const k = rand(-w.len / 2, w.len / 2); emit(w.x + w.ax * k, 0.3, w.z + w.az * k, Math.random() < 0.5 ? 0xff7a2a : 0xffc860, 2, { speed: 0.6, up: 3.5, life: 0.5, size: 0.8, grav: -1 }); }
    if (w.tick <= 0) { w.tick = 0.3; for (const e of enemies) if (!e.dead && e.spawnT <= 0 && distToSeg(e.pos.x, e.pos.z, w.x - w.ax * w.len / 2, w.z - w.az * w.len / 2, w.ax, w.az, w.len) < 0.8 + e.r) hurtEnemy(e, 7, { status: 'burn', dur: 3, color: '#ffb04a' }); }
    if (w.life <= 0) { scene.remove(w.m); w.m.material.dispose(); PW.walls.splice(i, 1); }
  }
  for (let i = PW.orbs.length - 1; i >= 0; i--) {
    const o = PW.orbs[i]; o.life -= dt; o.tick -= dt; o.x += o.dx * 7 * dt; o.z += o.dz * 7 * dt;
    o.g.position.set(o.x, 1.1, o.z); o.ring.rotation.x += dt * 4; o.ring.rotation.y += dt * 6;
    if (!o.fire && hasSyn(o.owner, 'fornalha')) for (const w of PW.walls) if (w.owner === o.owner && distToSeg(o.x, o.z, w.x - w.ax * w.len / 2, w.z - w.az * w.len / 2, w.ax, w.az, w.len) < 1) { o.fire = true; o.core.material = BM(0xff7a2a); o.g.scale.setScalar(1.5); synFx(o.owner, 'fornalha'); }
    emit(o.x, 1.1, o.z, o.fire ? 0xff9a3a : 0xc37bff, 2, { speed: 0.6, up: 0.4, life: 0.4, size: 0.8, grav: 0 });
    if (o.tick <= 0) { o.tick = 0.3; aoe(o.x, o.z, 2.3, o.fire ? 15 : 8, { status: o.fire ? 'burn' : 'arcane', dur: 2.5, color: o.fire ? '#ffb04a' : '#d29bff' }); }
    if (o.life <= 0 || blocked(o.x, o.z, 0.2)) {
      aoe(o.x, o.z, 3.2, o.fire ? 55 : 30, { status: o.fire ? 'burn' : 'arcane', dur: 3, knock: 1.2, color: o.fire ? '#ffb04a' : '#d29bff' });
      boom(o.x, o.z, o.fire ? 0xff7a2a : 0xb060ff, 45); ringFx(o.x, o.z, o.fire ? 0xff9a3a : 0xc37bff, 3.4); shake(0.25);
      scene.remove(o.g); PW.orbs.splice(i, 1);
    }
  }
  for (let i = PW.storms.length - 1; i >= 0; i--) {
    const s = PW.storms[i]; s.life -= dt; s.tick -= dt; s.m.material.opacity = 0.18 + 0.06 * Math.sin(S.clock * 5);
    for (let k = 0; k < 4; k++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * s.r; emit(s.x + Math.sin(a) * r, rand(2, 5), s.z + Math.cos(a) * r, k % 2 ? 0xffffff : 0xbff0ff, 1, { speed: 1.5, up: -3, life: 0.6, size: 0.4, grav: 2 }); }
    if (s.tick <= 0) { s.tick = 0.3; aoe(s.x, s.z, s.r, 5, { status: 'chill', dur: 1.5, color: '#bff0ff' }); }
    if (s.life <= 0) {
      for (const e of enemies) if (!e.dead && e.spawnT <= 0 && d2(e.pos, s) < (s.r + e.r) ** 2) { hurtEnemy(e, 20, { color: '#bff0ff' }); if (!e.dead) applyStatus(e, 'stun', 1.2); }
      boom(s.x, s.z, 0xbff0ff, 50, 1.2); ringFx(s.x, s.z, 0xe8fbff, s.r + 0.3); shake(0.3);
      scene.remove(s.m); s.m.material.dispose(); PW.storms.splice(i, 1);
    }
  }
  for (let i = PW.stars.length - 1; i >= 0; i--) {
    const s = PW.stars[i]; s.life -= dt; s.tick -= dt;
    if (s.tick <= 0) {
      s.tick = 0.22;
      const near = enemies.filter(e => !e.dead && e.spawnT <= 0 && d2(e.pos, s) < 64), e = near.length ? near[Math.floor(Math.random() * near.length)] : null;
      const tx = e ? e.pos.x + rand(-0.5, 0.5) : s.x + rand(-5, 5), tz = e ? e.pos.z + rand(-0.5, 0.5) : s.z + rand(-5, 5);
      telegraph(tx, tz, 1.6, 0.4, 0xe0c8ff, t => { aoe(t.x, t.z, 1.7, 12, { status: 'arcane', dur: 2.5, color: '#f0e0ff' }); boom(t.x, t.z, 0xe0c8ff, 18); flashAt(t.x, t.z, 0xe0c8ff, 25); },
        k => { if (k > 0.2) emit(tx - (1 - k) * 4, 0.6 + (1 - k) * 12, tz - (1 - k) * 2, 0xfff0b0, 1, { speed: 0.2, up: 0, life: 0.25, size: 0.9, grav: 0 }); });
    }
    if (s.life <= 0) PW.stars.splice(i, 1);
  }
  for (let i = PW.owls.length - 1; i >= 0; i--) {
    const o = PW.owls[i], pl = o.owner; o.life -= dt; o.cd -= dt; o.a += dt * 2.2;
    o.g.position.set(pl.pos.x + Math.sin(o.a) * 1.8, 2.4 + Math.sin(o.a * 2) * 0.2, pl.pos.z + Math.cos(o.a) * 1.8); o.g.rotation.y = o.a + Math.PI / 2;
    const f = Math.sin(S.clock * 16) * 0.6; o.wings[0].rotation.z = f; o.wings[1].rotation.z = -f;
    if (o.cd <= 0) { const t = nearestEnemy(o.g.position.x, o.g.position.z, 12); o.cd = t ? 0.45 : 0.15; if (t) { const dx = t.pos.x - o.g.position.x, dz = t.pos.z - o.g.position.z, l = Math.hypot(dx, dz) || 1; shoot({ x: o.g.position.x, z: o.g.position.z, dx: dx / l, dz: dz / l, speed: 24, dmg: 11, color: 0xe0c8ff, trail: 0xb070ff, size: 0.16, status: 'arcane', dur: 2, life: 0.7 }); } }
    if (o.life <= 0 || pl.dead) { emit(o.g.position.x, 2.4, o.g.position.z, 0xe0c8ff, 20, { speed: 2, up: 1, life: 0.5, size: 0.5 }); scene.remove(o.g); PW.owls.splice(i, 1); }
  }
  for (const t of turrets) if (t.owner && hasSyn(t.owner, 'redeTesla')) t.cd -= dt;
  for (const h of hammers) if (hasSyn(h.owner, 'martGlacial')) { h._ch = h._ch || new Set(); for (const e of enemies) if (!e.dead && e.spawnT <= 0 && !h._ch.has(e) && d2(e.pos, h) < (e.r + 0.9) ** 2) { h._ch.add(e); applyStatus(e, 'chill', 2.5); synFx(h.owner, 'martGlacial'); } }
  const nowTraps = new Set(traps);
  for (const [t, o] of PW.trapSeen) if (!nowTraps.has(t)) { PW.trapSeen.delete(t); if (t.life > 0.05 && hasSyn(o, 'vaporTrap')) { aoe(t.x, t.z, 3, 10, { status: 'burn', dur: 3, color: '#ffb04a' }); boom(t.x, t.z, 0xff9a3a, 24); synFx(o, 'vaporTrap'); } }
  for (const t of traps) if (!PW.trapSeen.has(t)) PW.trapSeen.set(t, t.owner);
  const keep = P;
  for (const pl of players) {
    P = pl;
    if (pl.dead) { pl.tempT = pl.overT = pl.avatarT = 0; pl.barrier = 0; }
    if (!pl._bub) { pl._bub = new THREE.Mesh(G('pwBub', () => new THREE.SphereGeometry(1.25, 20, 14)), fadeMat(0x5ff2e0, 0.16)); pl._bub.visible = false; scene.add(pl._bub); }
    if (pl.barrierT > 0) { pl.barrierT -= dt; if (pl.barrierT <= 0 || pl.barrier <= 0) { if (pl.barrier > 0 && pl.barrierPop) { aoe(pl.pos.x, pl.pos.z, 3.5, pl.barrier, { status: 'arcane', dur: 2, knock: 1.5, color: '#d29bff' }); boom(pl.pos.x, pl.pos.z, 0x5ff2e0, 30); } pl.barrier = 0; pl.barrierT = 0; pl.barrierPop = false; } }
    pl._bub.visible = pl.barrier > 0; if (pl._bub.visible) { pl._bub.position.set(pl.pos.x, 1, pl.pos.z); pl._bub.material.opacity = 0.1 + 0.12 * Math.min(1, pl.barrier / 50) + 0.04 * Math.sin(S.clock * 9); }
    if (pl.boltDash) { const B = pl.boltDash; B.t -= dt; for (const e of enemies) if (!e.dead && e.spawnT <= 0 && !B.hit.has(e) && d2(e.pos, pl.pos) < (e.r + 1.2) ** 2) { B.hit.add(e); hurtEnemy(e, 20, { status: 'shock', dur: 3, knock: 0.8, color: '#ffe96a' }); bolt(new THREE.Vector3(pl.pos.x, 1.2, pl.pos.z), new THREE.Vector3(e.pos.x, 1.1, e.pos.z)); } emit(pl.pos.x, 1, pl.pos.z, 0xffe14a, 3, { speed: 1, up: 1, life: 0.3, size: 0.5, grav: 0 }); if (B.t <= 0) pl.boltDash = null; }
    if (pl.leapKind && !pl.leap) {
      if (pl.leapKind === 'salto' && hasSyn(pl, 'impacto')) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; shoot({ x: pl.pos.x, z: pl.pos.z, dx: Math.sin(a), dz: Math.cos(a), speed: 16, dmg: 12, color: 0x7ff8ea, size: 0.3, life: 0.5, pierce: 4, knock: 0.5 }); } synFx(pl, 'impacto'); }
      if (pl.leapKind === 'juizo') { const x = pl.pos.x, z = pl.pos.z; [[0, 3, 26], [0.22, 5, 18], [0.44, 7, 12]].forEach(([t, r, dm]) => later(t, () => { for (const e of enemies) if (!e.dead && e.spawnT <= 0 && d2(e.pos, { x, z }) < (r + e.r) ** 2) { hurtEnemy(e, dm, { status: 'shock', dur: 2.5, knock: 1, color: '#ffe96a', from: { x, z } }); if (!e.dead) applyStatus(e, 'stun', 0.7); } ringFx(x, z, t ? 0x5ff2ff : 0xffe14a, r, 0.4); shake(0.3); })); bolt(new THREE.Vector3(x, 14, z), new THREE.Vector3(x, 0.5, z), 0xffe14a); flashAt(x, z, 0xffe14a, 100); }
      pl.leapKind = null;
    }
    if (pl.tempT > 0) {
      pl.tempT -= dt; pl.tempK -= dt;
      const a = S.clock * 6; emit(pl.pos.x + Math.sin(a) * 1.1, 1.6, pl.pos.z + Math.cos(a) * 1.1, [0xff7a2a, 0x8fd8ff, 0xffe14a][Math.floor(S.clock * 6) % 3], 1, { speed: 0.3, up: 0.6, life: 0.4, size: 0.5, grav: 0 });
      if (pl.tempK <= 0) {
        pl.tempK = 0.3; const list = enemies.filter(e => !e.dead && e.spawnT <= 0 && d2(e.pos, pl.pos) < 121);
        if (list.length) { const e = list[Math.floor(Math.random() * list.length)], k = pl.tempI++ % 3, st = ['burn', 'chill', 'shock'][k], col = [0xff7a2a, 0x8fd8ff, 0xffe14a][k]; bolt(orbPos(), new THREE.Vector3(e.pos.x, 1.1, e.pos.z), col); hurtEnemy(e, 11, { status: st, dur: 3, color: ['#ffb04a', '#9fe3ff', '#ffe96a'][k] }); }
      }
    }
    if (pl.overT > 0) { pl.overT -= dt; if (Math.random() < dt * 14) emit(pl.pos.x + rand(-0.6, 0.6), rand(0.6, 1.8), pl.pos.z + rand(-0.6, 0.6), Math.random() < 0.5 ? 0xffe14a : 0x5ff2e0, 1, { speed: 1.5, up: 0.5, life: 0.25, size: 0.4, grav: 0 }); }
    if (pl.avatarT > 0) {
      pl.avatarT -= dt; pl.avatarK -= dt; pl.mesh.scale.setScalar(pl.avatarT > 0 ? 1.32 : 1);
      if (Math.random() < dt * 10) emit(pl.pos.x + rand(-1, 1), rand(0.5, 2.6), pl.pos.z + rand(-1, 1), 0xbff0ff, 1, { speed: 0.5, up: 0.5, life: 0.5, size: 0.5, grav: -1 });
      if (pl.avatarK <= 0) { pl.avatarK = 0.5; aoe(pl.pos.x, pl.pos.z, 3.2, 7, { status: 'chill', dur: 2, color: '#9fe3ff' }); ringFx(pl.pos.x, pl.pos.z, 0xbff0ff, 3.2, 0.3); }
    } else if (pl.mesh.scale.x !== 1) pl.mesh.scale.setScalar(1);
    if (pl.storm > 0 && hasSyn(pl, 'sanguinea') && !pl.dead) { pl.sangK = (pl.sangK || 0) + dt * 4; if (pl.sangK >= 1) { const h = Math.floor(pl.sangK); pl.sangK -= h; pl.hp = Math.min(pl.maxHp, pl.hp + h); } synFx(pl, 'sanguinea'); }
  }
  P = keep;
}

/* ---------- ataques básicos por ramo ---------- */
CAST.kael.basic = function () {
  const W = weaponOf(P), [dx, dz] = aimDir();
  if (W.ice) fireBasic({ speed: 27, dmg: W.dmg, color: 0xe8fbff, trail: 0x6fc8ff, size: 0.24, status: 'chill', dur: 2.5, life: 0.85, pierce: W.pierce || 0, fan: W.fan,
    onEnd: W.shards ? p => { if (!p.hit.size) return; for (let i = 0; i < 3; i++) { const a = Math.atan2(p.vx, p.vz) + (i - 1) * 0.9; shoot({ x: p.x, z: p.z, dx: Math.sin(a), dz: Math.cos(a), speed: 16, dmg: 4, color: 0xbff0ff, size: 0.12, status: 'chill', dur: 1.5, life: 0.3 }); } } : undefined }, dx, dz);
  else fireBasic({ speed: 21, dmg: W.dmg, color: W.col, trail: W.trail, size: 0.28 + 0.04 * P.tier, status: 'burn', dur: 3, life: 1.1, splash: W.splash || 0, twin: W.twin }, dx, dz);
  P.castT = 0.15;
};
CAST.nyra.basic = function () {
  const W = weaponOf(P), imp = !!W.wave, tes = !!W.chain;
  P.combo = (P.combo + 1) % 3; const third = P.combo === 0, range = imp ? 3.3 : 3.0;
  const [dx, dz, a0, hits] = meleeWeapon(range, imp ? 1.25 : 1.0, () => third ? W.third : W.dmg, { knock: third ? (imp ? 3.2 : 1.8) : (imp ? 1.3 : 0.5), status: third ? 'stun' : null, dur: third ? (imp ? 1.2 : 0.8) : 2, color: tes ? '#fff0a0' : imp ? '#ffd0a0' : '#e8ffff' });
  if (W.shockAll) for (const h of hits) if (!h.dead && Math.random() < 0.35) applyStatus(h, 'shock', 2.5);
  const c1 = tes ? 0xffe14a : imp ? 0xffb070 : 0x5ff2e0, side = P.combo % 2 ? 1 : -1, sw = imp ? 1.3 : 1.0;
  for (let i = 0; i < (third ? 26 : 16); i++) { const f = i / (third ? 25 : 15), a = a0 + side * (-0.9 + f * 1.8) * sw, r = range * 0.85; emit(P.pos.x + Math.sin(a) * r, 1.1, P.pos.z + Math.cos(a) * r, i % 3 ? 0xffffff : c1, 1, { speed: 0.6, up: 0.3, life: 0.2, size: 0.45, grav: 0 }); }
  if (third) {
    shoot({ x: P.pos.x + dx, z: P.pos.z + dz, dx, dz, speed: 19, dmg: imp ? 15 : 10, color: imp ? 0xffd0a0 : 0xe8ffff, trail: c1, size: imp ? 0.55 : 0.4, life: imp ? 0.55 : 0.5, pierce: imp ? 6 : 4, knock: imp ? 2 : 1 });
    if (tes && hits.length) chainFrom(hits[0], W.chain, W.shockAll ? 14 : 12);
    if (W.quake) { aoe(P.pos.x + dx * 1.5, P.pos.z + dz * 1.5, 3.2, 18, { knock: 1, color: '#ffd0a0' }); for (const e of enemies) if (!e.dead && e.spawnT <= 0 && d2(e.pos, { x: P.pos.x + dx * 1.5, z: P.pos.z + dz * 1.5 }) < 3.4 ** 2) applyStatus(e, 'stun', 0.9); ringFx(P.pos.x + dx * 1.5, P.pos.z + dz * 1.5, 0xffb070, 3.3); }
    shake(imp ? 0.2 : 0.1);
  }
  P.kb.x += dx * 3; P.kb.z += dz * 3; P.punch = 0.14; P.punchSide = P.combo % 2;
};
CAST.lira.basic = function () {
  const W = weaponOf(P), [dx, dz] = aimDir(), long = P.tier > 1 && P.branch !== 'b', rapid = P.tier > 1 && P.branch === 'b';
  fireBasic({ speed: W.speed || 30, dmg: W.dmg, color: long ? (P.tier === 3 ? 0xfff0b0 : 0xd8e8ff) : rapid ? 0xb0fff0 : 0xe0c8ff, trail: long ? 0xffd27a : rapid ? 0x5ff2e0 : 0xb070ff, size: long ? 0.2 : 0.14, arrow: true, status: hasMod(P, 'arcano') ? 'arcane' : null, dur: 2.5, life: 0.9, pierce: W.pierce, fan: W.fan,
    onEnd: W.burst ? p => { if (p.life > 0.02 || p.hit.size) { aoe(p.x, p.z, 1.6, 8, { color: '#f0e0ff' }); emit(p.x, 1, p.z, 0xfff0b0, 10, { speed: 3, up: 2, life: 0.3, size: 0.5 }); } } : undefined }, dx, dz);
  P.castT = 0.12;
};
CAST.toran.basic = function () {
  const W = weaponOf(P);
  P.combo = (P.combo + 1) % 3; const third = P.combo === 0, sei = !!W.quakeLine;
  const [dx, dz, a0] = meleeWeapon(3.1, 1.0, () => third ? W.third : W.dmg, { knock: third ? 1.8 : 0.9, status: third && !sei ? 'chill' : null, dur: 3, color: third ? (sei ? '#ffd86a' : '#8fd8ff') : '#ffffff' });
  for (let i = 0; i < 14; i++) { const a = a0 + rand(-1, 1), r = rand(1, 3); emit(P.pos.x + Math.sin(a) * r, 0.9, P.pos.z + Math.cos(a) * r, i % 2 ? 0xdfe8f0 : sei ? 0xc9a070 : (W.thunder ? 0xffe14a : 0x8fd8ff), 1, { speed: 1, up: 1, life: 0.25, size: 0.5, grav: 0 }); }
  if (W.stomp) { aoe(P.pos.x + dx * 1.6, P.pos.z + dz * 1.6, 1.8, 7, { knock: 0.4, color: '#ffd86a' }); emit(P.pos.x + dx * 1.6, 0.3, P.pos.z + dz * 1.6, 0xc9a070, 6, { speed: 2.5, up: 2, life: 0.4, size: 0.6 }); }
  if (third) {
    const ix = P.pos.x + dx * 2, iz = P.pos.z + dz * 2;
    if (sei) { quakeLine(P.pos.x, P.pos.z, dx, dz, W.stomp ? 7 : 5, 14, 0.7); shake(0.2); }
    else {
      emit(ix, 0.4, iz, 0xbff0ff, 26, { speed: 5, up: 3, life: 0.5, size: 0.6 }); ringFx(ix, iz, 0x8fd8ff, W.bigFreeze ? 3.6 : 2.4); shake(0.18);
      if (W.bigFreeze) aoe(ix, iz, 3.4, 10, { status: 'chill', dur: 3, color: '#8fd8ff' });
      if (W.thunder) { bolt(new THREE.Vector3(ix + rand(-1, 1), 12, iz + rand(-1, 1)), new THREE.Vector3(ix, 0.5, iz), 0xbfe6ff); aoe(ix, iz, 2.6, 24, { status: 'shock', dur: 3, color: '#ffe96a' }); flashAt(ix, iz, 0xbfe6ff, 80); }
    }
  }
  P.punch = 0.22;
};

/* ---------- modelos das armas por ramo ---------- */
function branchWeapon(char, t, b) {
  const w = new THREE.Group(), u = {}, T3 = t === 3;
  if (char === 'kael') {
    const fire = b !== 'b';
    const shaftM = fire ? (T3 ? std(0xd8a84a, { metalness: 0.8, roughness: 0.3 }) : std(0x5a2416)) : (T3 ? std(0xe8f4ff, { metalness: 0.6, roughness: 0.2 }) : std(0x8aa8c8, { metalness: 0.4, roughness: 0.4 }));
    part(w, G('staff', () => new THREE.CylinderGeometry(0.04, 0.05, 1.9, 6)), shaftM, 0.48, 1.0, 0.15);
    if (fire) {
      u.orb = part(w, G('kfOrb' + t, () => new THREE.SphereGeometry(T3 ? 0.2 : 0.17, 14, 12)), BM(T3 ? 0xffe08a : 0xff7a2a), 0.48, 2.0, 0.15);
      const fl = new THREE.Group(); fl.position.set(0.48, 2.0, 0.15); w.add(fl);
      for (let k = 0; k < (T3 ? 5 : 3); k++) { const a = k / (T3 ? 5 : 3) * TAU; const c = part(fl, G('kfFl', () => new THREE.ConeGeometry(0.06, 0.32, 6)), BM(k % 2 ? 0xffb030 : 0xff5a1a), Math.sin(a) * 0.26, 0.05, Math.cos(a) * 0.26); c.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); }
      u.spin = [fl];
      part(w, G('kBand', () => new THREE.CylinderGeometry(0.065, 0.065, 0.16, 8)), BM(0xff7a2a), 0.48, 1.4, 0.15);
      if (T3) { for (const s of [-1, 1]) { const wg = part(w, G('kfWing', () => new THREE.ConeGeometry(0.08, 0.6, 5)), BM(0xffb030), 0.48 + s * 0.22, 1.78, 0.15); wg.rotation.z = s * 1.1; } u.sats = [0, 1].map(() => part(w, G('kSat', () => new THREE.SphereGeometry(0.06, 8, 6)), BM(0xffe08a), 0.48, 2.0, 0.15)); u.satC = [0.48, 2.0, 0.15]; }
    } else {
      u.orb = part(w, G('kiCry' + t, () => new THREE.OctahedronGeometry(T3 ? 0.24 : 0.19)), BM(0xbff0ff), 0.48, 2.02, 0.15); u.orb.scale.y = 1.5;
      const ic = new THREE.Group(); ic.position.set(0.48, 1.86, 0.15); w.add(ic);
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; const c = part(ic, G('kiSp', () => new THREE.ConeGeometry(0.04, 0.34, 5)), BM(0x7fd0ff), Math.sin(a) * 0.14, 0.12, Math.cos(a) * 0.14); c.rotation.set(Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6); }
      u.spin = [part(w, G('kiRing', () => new THREE.TorusGeometry(0.3, 0.018, 6, 28)), BM(0xe8fbff), 0.48, 2.02, 0.15)];
      if (T3) { u.sats = [0, 1].map(() => part(w, G('kiSat', () => new THREE.OctahedronGeometry(0.07)), BM(0xe8fbff), 0.48, 2.02, 0.15)); u.satC = [0.48, 2.02, 0.15]; }
    }
  } else if (char === 'nyra') {
    nyraSword(w, u, t, b === 'b' ? 'imp' : 'tes');
  } else if (char === 'lira') {
    const long = b !== 'b', bm = long ? (T3 ? std(0xfff0c0, { metalness: 0.5, roughness: 0.3, emissive: 0xffd27a, emissiveIntensity: 0.5 }) : std(0x5a3a1e)) : (T3 ? std(0xd0fff4, { metalness: 0.5, roughness: 0.3, emissive: 0x5ff2e0, emissiveIntensity: 0.4 }) : std(0x2a6a6a, { metalness: 0.3 }));
    const rad = long ? (T3 ? 0.85 : 0.8) : 0.48;
    const bow = part(w, G('lbB' + b + t, () => new THREE.TorusGeometry(rad, long ? 0.045 : 0.035, 6, 24, Math.PI)), bm, 0.45, 1.15, 0.25); bow.rotation.set(0, Math.PI / 2, Math.PI / 2);
    if (!long) for (const s of [-1, 1]) { const tip = part(w, G('lbCurl', () => new THREE.TorusGeometry(0.1, 0.03, 5, 10, Math.PI)), bm, 0.45, 1.15 + s * 0.5, 0.15); tip.rotation.set(0, Math.PI / 2, s > 0 ? 0 : Math.PI); }
    part(w, G('lbS' + b + t, () => new THREE.BoxGeometry(0.01, rad * 2, 0.01)), BM(long ? 0xfff0a0 : 0xa0fff0), 0.45, 1.15, 0.25);
    u.orb = part(w, G('lbG' + b + t, () => new THREE.OctahedronGeometry(T3 ? 0.13 : 0.11)), BM(long ? 0xfff0a0 : 0x7ff8ea), 0.45, 1.15, 0.6);
    for (const s of [-1, 1]) part(w, G('lTip', () => new THREE.ConeGeometry(0.05, 0.22, 5)), BM(long ? 0xffe08a : 0x5ff2e0), 0.45, 1.15 + s * rad, 0.25);
    if (T3) u.spin = [part(w, G('lStar', () => new THREE.OctahedronGeometry(0.07)), BM(0xffffff), 0.45, 1.15, 0.8)];
  } else {
    if (b === 'b') return buildWeapon(char, t);
    const ham = new THREE.Group(); ham.position.set(0.55, 1.05, 0.15);
    const rock = std(0x6a5038, { roughness: 0.95, flatShading: true, emissive: 0xff7a1a, emissiveIntensity: T3 ? 0.25 : 0 }), sz = T3 ? 0.42 : 0.34;
    part(ham, G('tHandle', () => new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6)), std(0x4a2a14), 0, 0, 0.15).rotation.x = 1.2;
    const hd = part(ham, G('tsHead' + t, () => new THREE.DodecahedronGeometry(sz)), rock, 0, 0.22, 0.6); hd.scale.set(1.5, 1, 1);
    part(ham, G('tsBand', () => new THREE.TorusGeometry(0.2, 0.04, 6, 14)), std(0x3a3a40, { metalness: 0.8 }), 0, 0.22, 0.6).rotation.y = Math.PI / 2;
    if (T3) { for (const s of [-1, 1]) { const c = part(ham, G('tsCry', () => new THREE.OctahedronGeometry(0.1)), BM(0xffb030), s * 0.5, 0.22, 0.6); c.scale.set(1.6, 1, 1); } u.spin = [part(ham, G('tsOrb', () => new THREE.TorusGeometry(0.5, 0.018, 6, 24)), BM(0xffb030), 0, 0.22, 0.6)]; }
    w.add(ham); u.hammer = ham;
  }
  return { g: w, u };
}

/* ---------- concessões (usadas pelo fluxo: loja, eventos, capítulos) ---------- */
function freePowers(pl, sp) { return Object.keys(POWERS[weaponProfile(pl)]).filter(id => !hasPw(pl, id) && (sp === undefined || !!POWERS[weaponProfile(pl)][id].sp === sp)); }
function grantPower(pl) {
  const slot = ['q', 'e', 'r'].find(s => !pwOf(pl, s)); if (!slot) return false;
  const list = freePowers(pl, slot === 'r'); if (!list.length) return false;
  equipPower(pl, slot, list[Math.floor(Math.random() * list.length)]); return true;
}
function grantStartGear(pl, lvl) {
  lvl = clamp(lvl | 0, 0, 13);
  pl.tier = lvl >= 5 ? 3 : lvl >= 2 ? 2 : 1; pl.branch = BRANCH_KEYS[Math.floor(Math.random() * BRANCH_KEYS.length)]; setWeapon(pl);
  for (const [need, s] of [[1, 'q'], [3, 'e'], [4, 'r']]) if (lvl >= need && !pwOf(pl, s)) { const l = freePowers(pl, s === 'r'); equipPower(pl, s, l[Math.floor(Math.random() * l.length)]); }
  const n = Math.floor(lvl / 3); while (pl.mods.length < n) { const l = modPool(pl).filter(k=>!hasMod(pl,k)); if (!l.length) break; pl.mods.push(l[Math.floor(Math.random() * l.length)]); }
  pl.maxHp += 6 * lvl; pl.hp = pl.maxHp;
}

