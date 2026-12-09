/* ---------- salas que trancam, portões e ondas ---------- */
const gateIronM = std(0x2a2430, { metalness: 0.7, roughness: 0.4 }); keepMats.add(gateIronM);
function closeGates(r) {
  const gc = BIOMES[S.biome].gateC, glow = BM(gc);
  for (const [i, j, side] of r.doorCells) {
    setCell(i, j, 2);
    const g = new THREE.Group(), hor = side === 'n' || side === 's';
    for (const k of [0.18, 0.5, 0.82]) { const b = new THREE.Mesh(G('gateBar', () => new THREE.BoxGeometry(0.13, 3, 0.13)), gateIronM); b.position.set(hor ? i + k : i + 0.5, 1.5, hor ? j + 0.5 : j + k); b.castShadow = true; g.add(b); }
    for (const y of [0.9, 2.7]) { const beam = new THREE.Mesh(G(hor ? 'gateBH' : 'gateBV', () => new THREE.BoxGeometry(hor ? 1 : 0.16, 0.16, hor ? 0.16 : 1)), glow); beam.position.set(i + 0.5, y, j + 0.5); g.add(beam); }
    g.position.y = -3.2; roomGroup.add(g); r.gates.push(g);
    gateAnims.push({ g, from: -3.2, to: 0, t: 0, dur: 0.35 });
    emit(i + 0.5, 0.3, j + 0.5, gc, 4, { speed: 2, up: 3, life: 0.4, size: 0.5 });
  }
  shake(0.2);
}
function openGates(r) {
  for (const [i, j] of r.doorCells) setCell(i, j, 1);
  for (const g of r.gates) gateAnims.push({ g, from: g.position.y, to: -3.3, t: 0, dur: 0.6, remove: true });
  r.gates = [];
}
function updGates(dt) {
  for (let i = gateAnims.length - 1; i >= 0; i--) {
    const a = gateAnims[i]; a.t += dt; const k = Math.min(1, a.t / a.dur);
    a.g.position.y = a.from + (a.to - a.from) * (1 - (1 - k) ** 3);
    if (k >= 1) { if (a.remove) roomGroup.remove(a.g); gateAnims.splice(i, 1); }
  }
}
function activateRoom(r, who) {
  r.state = 'active'; S.cur = r; S.wave = 0; S.state = 'break'; S.breakT = r.t === 'boss' ? 2.2 : 1.6; S.queue = [];
  for (const pl of players) {
    if (roomAt(pl.pos.x, pl.pos.z, 0.6) === r) continue;
    emit(pl.pos.x, 1, pl.pos.z, pl.color, 20, { speed: 2, up: 3, life: 0.5, size: 0.5 });
    const p = { x: who.pos.x + rand(-1, 1), z: who.pos.z + rand(-1, 1) }; collide(p, pl.r);
    pl.pos.x = p.x; pl.pos.z = p.z; pl.kb.set(0, 0, 0); pl.leap = null; pl.dash = null; pl.charge = null;
    emit(pl.pos.x, 1, pl.pos.z, pl.color, 20, { speed: 2, up: 3, life: 0.5, size: 0.5 });
  }
  closeGates(r);
  for (const s of r.signs) s.visible = false;
  banner(r.n, r.t === 'boss' ? 'As portas se fecham atrás de vocês' : 'As portas se fecham! Derrotem os inimigos');
  hint('lock', 'Dica: as portas só abrem quando os inimigos forem derrotados.');
}
function spawnPoint(r, rad, random=Math.random) {
  const al = players.filter(p => !p.dead), c = centroid(al.length ? al : players);
  let best = null, bd = -1;
  for (let k = 0; k < 30; k++) {
    const x=r.x+1.5+random()*(r.w-3), z=r.z+1.5+random()*(r.h-3);
    if (blocked(x, z, rad + 0.3) || inLava(x, z)) continue;
    if (players.some(p => !p.dead && Math.hypot(p.pos.x - x, p.pos.z - z) < 6.5)) continue;
    const d = (x - c.x) ** 2 + (z - c.z) ** 2 + random()*60;
    if (d > bd) { bd = d; best = { x, z }; }
    if (k > 5 && best) break;
  }
  if(!best) for(let x=r.x+2;x<r.x+r.w-2;x++) for(let z=r.z+2;z<r.z+r.h-2;z++){
    if(!blocked(x,z,rad+.3) && !inLava(x,z)) return {x,z};
  }
  return best || { x: r.x + r.w / 2, z: r.z + 2 };
}
const WAVE_HINTS = {
  cu: ['shield', 'Dica: segure LT no controle (ou o botão direito do mouse) para usar o escudo e devolver os projéteis.'],
  fa: ['spark', 'Dica: as Fagulhas explodem quando chegam perto. Mantenha distância ou use a esquiva.'],
  lo: ['wolves', 'Dica: os lobos são rápidos. Usem as árvores a seu favor.'],
  co: ['poison', 'Dica: os cogumelos cospem esporos que viram nuvens de veneno no chão.'],
  mo: ['bats', 'Dica: os morcegos voam em zigue-zague. Ataques em área resolvem.'],
  ar: ['spiders', 'Dica: as aranhas cospem teia. Quem é atingido fica lento.'],
  tr: ['troll', 'Dica: o troll avisa com uma faixa vermelha antes de investir. Saia da frente.'],
  ci: ['wisp', 'Dica: os cristais instáveis explodem e congelam quem estiver perto.']
};
// A hanging ember is linked to its floor seal. Both survive until this fight ends.
let emberTrap = null;
function clearEmberTrap() {
  if (!emberTrap) return;
  roomGroup.remove(emberTrap.group);
  emberTrap = null;
}
function placeEmberTrap(room) {
  clearEmberTrap();
  const sites = [[.35,.44],[.65,.56],[.5,.38],[.5,.62],[.5,.5]];
  for (const [u,v] of sites) {
    const x = room.x + room.w*u, z = room.z + room.h*v;
    if (blocked(x,z,1.1) || players.some(p => !p.dead && Math.hypot(p.pos.x-x,p.pos.z-z)<3.5)) continue;
    const group = new THREE.Group();
    group.position.set(x,0,z);
    const seal = part(group,ringGeo(),BM(0xffa449),0,.06,0);
    seal.scale.setScalar(.95);
    const stone = part(group,G('emberKeystone',()=>new THREE.OctahedronGeometry(.64)),BM(0xf47138),0,3.3,0);
    stone.scale.set(.84,1.28,.84);
    const band = part(stone,G('emberBand',()=>new THREE.TorusGeometry(.49,.055,6,12)),BM(0xffdf8b));
    band.rotation.x = Math.PI/2;
    roomGroup.add(group);
    emberTrap = {room,x,z,group,stone,seal,armed:false};
    hint('emberSeal','Selo âmbar: pise nele ou acerte-o com um projétil para derrubar o cristal. Saia do círculo!');
    break;
  }
}
function triggerEmberTrap() {
  const trap = emberTrap;
  if (!trap || trap.armed) return;
  trap.armed = true;
  telegraph(trap.x,trap.z,2.8,1.25,0xff9c36,() => {
    if (emberTrap !== trap) return;
    clearEmberTrap();
    ringFx(trap.x,trap.z,0xffa035,2.8,.45);
    emit(trap.x,.55,trap.z,0xff9442,36,{speed:5,up:4,life:.65,size:.65});
    shake(.28);
    for (const e of enemies) if (!e.dead && d2(e.pos,trap) < (2.8+e.r)**2)
      hurtEnemy(e,36,{knock:1.3,from:trap,color:'#ffbb66'});
    eachPlayer(pl => { if (d2(pl.pos,trap) < (2.8+pl.r)**2) hurtPlayer(10,trap); });
  }, k => {
    trap.stone.position.y = 3.3 - 2.95*k*k*k;
    trap.stone.rotation.y = k*5;
  });
}
function updateEmberTrap(dt) {
  const trap = emberTrap;
  if (!trap) return;
  if (S.cur !== trap.room || S.state !== 'fight') { clearEmberTrap(); return; }
  if (trap.armed) return;
  trap.stone.rotation.y += dt;
  trap.seal.scale.setScalar(.95+.07*Math.sin(S.clock*4));
  if (players.some(pl => !pl.dead && d2(pl.pos,trap)<1)) triggerEmberTrap();
}
function startWave(n) {
  const r = S.cur;
  if (n === 1 && r.waves?.length > 1) {
    const group = {};
    for (const roster of r.waves) {
      for (const [enemy, count] of Object.entries(roster)) {
        group[enemy] = Math.max(group[enemy] || 0, count);
      }
    }
    r.waves = [group];
  }
  const waves = r.waves || [];
  S.wave = n; S.queue = []; S.state = 'fight';
  if (n > waves.length) {
    const key = BIOMES[S.biome].boss, T = ETYPES[key], B = BOSSDEF[key];
    banner('O chefão desperta', `Derrote ${T.name.split(',')[0]}`);
    S.boss = spawnEnemy(key, r.x + r.w / 2, r.z + 8.5); S.boss.spawnT = 1.5;
    $('#bossname').textContent = T.name; $('#bossbox').classList.remove('hide');
    say(B.intro, 3.6); say(B.tip, 4.2); onBossStart(r);
    return;
  }
  if (n === 1) placeEmberTrap(r);
  const w = waves[n - 1], mult = waveMul();
  for (const k in w) for (let i = 0; i < (k.startsWith('npc') ? w[k] : Math.round(w[k] * mult)); i++) S.queue.push(k);
  for (let i = S.queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [S.queue[i], S.queue[j]] = [S.queue[j], S.queue[i]]; }
  if(n%2===0 && lvlOf()>=2) {
    const index=S.queue.findIndex(k=>ETYPES[k]?.ai==='melee');
    if(index>=0){S.queue[index]='runeShade';hint('runeShade','Sentinela do Véu: procure os olhos. O corpo reaparece antes do golpe.');}
  }
  S.spawnT = 0.8;
  for (const k in w) if (WAVE_HINTS[k]) hint(...WAVE_HINTS[k]);
}
function roomCleared(r) {
  clearEmberTrap();
  r.state = 'cleared'; S.rooms++; openGates(r); S.state = 'explore'; S.cur = null;
  r.keyRoom = !S.hasKey && !keyObjs.length;
  if (r.keyRoom) spawnKey(r);
  if (r.reward) spawnChest(r.x + r.w / 2, r.z + r.h / 2, r.reward);
  else { const g = Math.round((8 + 2 * lvlOf()) * diffMul('gold') * (1 + 0.5 * (NP() - 1))); S.gold += g; floatText(r.x + r.w / 2, 2.6, r.z + r.h / 2, `+${g} ouro`, '#ffd04a', 'big'); }
  onRoomCleared(r);
  banner('Sala limpa!', r.keyRoom ? 'A chave do chefão caiu nesta sala.' : r.reward ? 'Um baú apareceu. Abram para ver o que tem dentro.' : 'Nenhum baú aqui. Só umas moedas no chão.');
}
function bossRoomCleared() {
  const r = S.cur; r.state = 'cleared'; S.rooms++; openGates(r); S.state = 'explore'; S.cur = null; S.boss = null;
  $('#bossbox').classList.add('hide');
  for (const pl of players) if (pl.dead) revive(pl, 0.5);
  const rew0 = BIOMES[S.biome].bossReward, rew = rew0 === 'arma' ? 'reliquia' : rew0, cx = r.x + r.w / 2;
  if (rew) spawnChest(cx, r.z + r.h * 0.55, rew);
  if(r.exit){
    onBossCleared();
    banner('Chefão derrotado!', 'A passagem ao norte leva aos esgotos.');
    return;
  }
  openPortal(cx, r.z + 3.4); onBossCleared();
  banner('Chefão derrotado!', rew ? 'Abram o baú e entrem no portal para seguir viagem' : 'Entrem no portal para seguir viagem');
}
function createPortalFrame(color) {
  const g = new THREE.Group();
  const arch = new THREE.Group();
  g.add(arch);
  arch.position.y = 1.86;
  arch.rotation.x = -0.24;
  arch.scale.y = 1.22;

  const grain = canvasTex(128, 128, (ctx, w, h) => {
    const pixels = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const vein = Math.sin(x * 0.10 + y * 0.21 + 2 * Math.sin(x * 0.08));
      const v = 130 + 66 * Math.random() + 18 * vein - (vein > 0.97 ? 45 : 0);
      pixels.data.set([v, v, v + 6, 255], 4 * (y * w + x));
    }
    ctx.putImageData(pixels, 0, 0);
  });
  const stone = new THREE.MeshStandardMaterial({color: 0x858298, map: grain, bumpMap: grain, bumpScale: 0.055, roughness: 0.87});
  const bronze = new THREE.MeshStandardMaterial({color: 0xb59867, metalness: 0.48, roughness: 0.47});
  const glow = BM(color);
  const wedge = G('gateVoussoir', () => {
    const shape = new THREE.Shape();
    const a = Math.PI / 16 - 0.024;
    shape.absarc(0, 0, 1.56, -a, a, false);
    shape.absarc(0, 0, 1.31, a, -a, true);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {depth: 0.29, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 1, curveSegments: 40});
  });
  const glyph = G('gateInscription', () => new THREE.ShapeGeometry((() => {
    const s = new THREE.Shape();
    s.moveTo(1.36, 0); s.lineTo(1.44, 0.084); s.lineTo(1.42, 0.008);
    s.lineTo(1.51, 0); s.lineTo(1.43, -0.06); s.lineTo(1.45, -0.012); s.closePath();
    return s;
  })()));
  for (let i = 0; i < 16; i++) {
    const block = new THREE.Mesh(wedge, i % 4 === 0 ? bronze : stone);
    block.rotation.z = i * Math.PI / 8;
    block.position.z = -0.13;
    const mark = new THREE.Mesh(glyph, glow);
    mark.position.z = 0.322;
    block.add(mark);
    arch.add(block);
  }
  const trim = new THREE.Mesh(G('gateLip', () => new THREE.TorusGeometry(1.30, 0.045, 8, 80)), bronze);
  trim.position.z = 0.10;
  arch.add(trim);
  for (const side of [-1, 1]) {
    const foot = new THREE.Mesh(G('gateFoot', () => new THREE.BoxGeometry(0.55, 0.32, 0.74)), stone);
    foot.position.set(side * 0.92, 0.16, 0.20);
    g.add(foot);
    const cap = new THREE.Mesh(G('gateFootCap', () => new THREE.BoxGeometry(0.59, 0.07, 0.78)), bronze);
    cap.position.y = 0.14;
    foot.add(cap);
  }
  const veil = new THREE.ShaderMaterial({
    uniforms: {time: {value: 0}, tint: {value: new THREE.Color(color)}},
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv;
      void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `varying vec2 vUv;
      uniform float time;
      uniform vec3 tint;
      void main(){
        vec2 p = vUv*2.0-1.0;
        float r = length(p);
        float a = atan(p.y,p.x+0.00001);
        float bend = 0.65*sin(3.0*a+7.0*r-time*0.8)+0.24*sin(5.0*a-12.0*r+time);
        float spiral = 3.0*a+16.0*sqrt(r)+bend-time*1.6;
        float silk = 0.5+0.5*cos(spiral);
        float thread = pow(0.5+0.5*cos(3.0*spiral+1.2*sin(2.0*a+time)),12.0);
        float rim = smoothstep(0.86,1.0,r);
        vec3 depth = vec3(0.009,0.007,0.027);
        vec3 light = mix(tint,vec3(0.85,0.94,1.0),0.22);
        vec3 col = depth + smoothstep(0.05,0.80,r)*(tint*(0.10+0.63*silk*silk)+light*0.47*thread);
        gl_FragColor = vec4(mix(col,light,rim*rim),1.0);
        #include <colorspace_fragment>
      }`
  });
  arch.add(new THREE.Mesh(G('gateAperture', () => new THREE.CircleGeometry(1.31, 80)), veil));
  return {g, veil, grain, stone, bronze, sparks: 0};
}
function openPortal(x, z) {
  /* nunca dentro de um obstáculo do cenário e sempre dentro da sala do chefão: procura o ponto livre mais próximo */
  const br = S.cur || MAP.rooms.find(q => q.t === 'boss');
  if (blocked(x, z, 1.4) || (br && !(x > br.x + 1.5 && x < br.x + br.w - 1.5 && z > br.z + 1.5 && z < br.z + br.h - 1.5))) {
    let best = null, bd = 1e9;
    if (br) for (let gx = br.x + 2; gx < br.x + br.w - 2; gx += 1) for (let gz = br.z + 2; gz < br.z + br.h - 2; gz += 1) { if (blocked(gx, gz, 1.4) || inLava(gx, gz, 1)) continue; const d = (gx - x) ** 2 + (gz - z) ** 2; if (d < bd) { bd = d; best = [gx, gz]; } }
    if (best) { x = best[0]; z = best[1]; } else for (let k = 0; k < 20 && blocked(x, z, 1.1); k++) z += 0.5;
  }
  const nb = nextBiome(S.biome), c = typeof nb === 'number' && BIOMES[nb] ? BIOMES[nb].gateC : 0xc37bff;
  const portal = createPortalFrame(c);
  portal.g.position.set(x, 0, z);
  scene.add(portal.g);
  S.portal = Object.assign(portal, {x, z, c});
  ringFx(x, z, c, 3);
}
function removePortal() {
  const pt = S.portal;
  if (!pt) return;
  scene.remove(pt.g);
  for (const resource of [pt.veil, pt.stone, pt.bronze, pt.grain]) resource.dispose();
  S.portal = null;
}
let revealT = 0;
function updRooms(dt) {
  if (S.loseT > 0) { S.loseT -= dt; if (S.loseT <= 0) endGame(false); return; }
  if (S.endT > 0) {
    S.endT -= dt;
    if (S.boss && Math.random() < dt * 9) { boom(S.boss.pos.x + rand(-2, 2), S.boss.pos.z + rand(-2, 2), Math.random() < 0.5 ? S.boss.T.color : 0xffe2a0, 30); shake(0.3); }
    if (S.endT <= 0 && !startFinale()) endGame(true);
    return;
  }
  for (const pl of players) {
    if (pl.dead) continue;
    const r = roomAt(pl.pos.x, pl.pos.z, 0.4);
    if (r && !r.visited) { r.visited = true; if(r.patrol){
      const random=mkRng(r.spawnSeed);
      for(const type of r.patrol){
        const point=spawnPoint(r,ETYPES[type].r,random),enemy=spawnEnemy(type,point.x,point.z);
        enemy.freeRoom=r;
        if(r.category==='elite' && type===r.patrol[0]) makeElite(enemy);
      }
      r.state='active';
    }
    if(['secret','treasure'].includes(r.category)) spawnChest(r.x+r.w/2,r.z+r.h/2,'runa'); if (r.lore) lore(r.lore); }
  }
  for(const r of MAP.rooms) if(r.patrol && r.state==='active' && !enemies.some(e=>!e.dead && e.freeRoom===r)){
    r.state='cleared';
    if(r.category==='elite') spawnChest(r.x+r.w/2,r.z+r.h/2,'runa');
  }
  revealT -= dt;
  if (revealT <= 0) {
    revealT = 0.25;
    for (const r of [...MAP.rooms, ...MAP.cors]) if (!r.seen && (r.category!=='secret'||r.revealed) && (!r.secretId || MAP.rooms.find(q=>q.id===r.secretId)?.revealed) && players.some(p => !p.dead && p.pos.x > r.x - 7 && p.pos.x < r.x + r.w + 7 && p.pos.z > r.z - 7 && p.pos.z < r.z + r.h + 7)) r.seen = true;
    const al = players.filter(p => !p.dead), c = centroid(al.length ? al : players), cr = roomAt(c.x, c.z);
    if (cr) setLighting(cr.light || BIOMES[S.biome].light);
  }
  updChests(dt); updKeys(dt); updFountains(dt);
  if (S.state === 'explore') {
    const exit=MAP.rooms.find(r=>r.exit && r.state==='cleared')?.exit;
    if(exit && players.some(pl=>!pl.dead && d2(pl.pos,exit)<4)){
      S.state='trans'; S.transT=.5; S.transDone=false; $('#fade').classList.add('on'); return;
    }
    if (S.portal) {
      const pt = S.portal;
      pt.veil.uniforms.time.value += dt;
      pt.sparks += dt;
      if (pt.sparks >= 0.07) {
        pt.sparks %= 0.07;
        const a = S.clock * 2.1;
        emit(pt.x + 1.23 * Math.cos(a), 1.86 + 1.46 * Math.sin(a), pt.z + 0.15 - 0.35 * Math.sin(a), pt.c, 1, { speed: 0.22, up: 0.32, life: 0.7, size: 0.42, grav: 0 });
      }
      if (!chests.some(c => !c.given) && players.some(pl => !pl.dead && !pl.leap && d2(pl.pos, pt) < 1.9 ** 2)) { S.state = 'trans'; S.transT = 0.5; S.transDone = false; $('#fade').classList.add('on'); }
    }
    for (const r of MAP.rooms) if ((r.t === 'combat' || r.t === 'boss') && r.state === 'idle') {
      const who = players.find(p => !p.dead && !p.leap && roomAt(p.pos.x, p.pos.z, 1.6) === r);
      if (who) {
        if (r.t === 'boss' && r.locked) continue; // por segurança: trancado não ativa
        activateRoom(r, who); break;
      }
    }
    return;
  }
  if (S.state === 'trans') { S.transT -= dt; if (S.transT <= 0 && !S.transDone) { S.transDone = true; afterPortal(); } return; }
  if (S.state === 'cleared') {
    S.clearT -= dt;
    if (S.boss && S.clearT > 0.4 && Math.random() < dt * 7) boom(S.boss.pos.x + rand(-2, 2), S.boss.pos.z + rand(-2, 2), S.boss.T.color, 24);
    if (S.clearT <= 0) bossRoomCleared();
    return;
  }
  const r = S.cur; if (!r) { S.state = 'explore'; return; }
  const alive = enemies.filter(e => !e.dead && !e.freeRoom && (MAP.B.key!==DUNGEON.biome || e.encounter===r)).length, waves = r.waves || [];
  if (S.state === 'break') { S.breakT -= dt; if (S.breakT <= 0) startWave(S.wave + 1); return; }
  if (S.state !== 'fight') return;
  S.spawnT -= dt;
  if (S.queue.length && S.spawnT <= 0 && alive < 11 + 3 * (NP() - 1)) {
    const k = S.queue.shift(), p = spawnPoint(r, ETYPES[k].r);
    const enemy=spawnEnemy(k,p.x,p.z); waveSpawned(enemy); S.spawnT = 0.65 / Math.sqrt(NP());
    return;
  }
  if (!S.queue.length && alive === 0 && S.wave <= waves.length) {
    /* sem cura automática entre ondas: só no fim da sala (e só no Fácil); quem caiu levanta com pouca vida no fim da sala */
    const last = S.wave >= waves.length;
    let healed = 0;
    if (last && r.t !== 'boss') for (const pl of players) {
      if (pl.dead) { revive(pl, 0.25); continue; }
      const h = Math.round(Math.min(pl.maxHp * diffMul('heal'), pl.maxHp - pl.hp)); pl.hp += h; healed = Math.max(healed, h);
      if (h > 0) floatText(pl.pos.x, 2.5, pl.pos.z, '+' + h, '#5aff8a');
    }
    if (r.t === 'boss') { S.state = 'break'; S.breakT = 2.5; banner('O círculo treme', 'O chefão vem aí'); }
    else roomCleared(r);
  }
}

