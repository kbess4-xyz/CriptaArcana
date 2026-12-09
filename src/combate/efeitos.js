/* ---------- efeitos ---------- */
const rootMat = std(0x5a3a1e); keepMats.add(rootMat);
function seg(a, b, color, w, life) {
  const m = new THREE.Mesh(G('ubox', () => new THREE.BoxGeometry(1, 1, 1)), BM(color));
  m.scale.set(w, w, a.distanceTo(b)); m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); scene.add(m);
  fxs.push({ o: m, life, max: life, w, kind: 'seg' });
}
function bolt(a, b, color = 0xfff3a0) {
  const n = 6; let prev = a.clone();
  for (let i = 1; i <= n; i++) {
    const p = a.clone().lerp(b, i / n);
    if (i < n) { p.x += rand(-0.35, 0.35); p.y += rand(-0.25, 0.25); p.z += rand(-0.35, 0.35); }
    seg(prev, p, color, 0.11, 0.22); seg(prev, p, 0xffffff, 0.04, 0.22); prev = p;
  }
  emit(b.x, b.y, b.z, 0xffe96a, 10, { speed: 4, up: 3, life: 0.35, size: 0.4 });
}
function ringFx(x, z, color, r, life = 0.4) {
  const m = new THREE.Mesh(ringGeo(), fadeMat(color, 0.9)); m.position.set(x, 0.06, z); m.scale.setScalar(0.3); scene.add(m);
  fxs.push({ o: m, life, max: life, r, kind: 'ring' });
}
function spike(x, z) {
  const m = new THREE.Mesh(G('spikeC', () => new THREE.ConeGeometry(0.35, 1.6, 6)), rootMat); m.position.set(x, 0, z); m.rotation.set(rand(-0.3, 0.3), 0, rand(-0.3, 0.3)); m.scale.set(1, 0.01, 1); scene.add(m);
  fxs.push({ o: m, life: 0.7, max: 0.7, kind: 'pop' });
  emit(x, 0.3, z, 0x8a6a3a, 3, { speed: 1.5, up: 2.5, life: 0.4, size: 0.5 });
}
function updFx(dt) {
  for (let i = fxs.length - 1; i >= 0; i--) {
    const f = fxs[i]; f.life -= dt; const k = Math.max(0, f.life / f.max);
    if (f.kind === 'seg') { f.o.scale.x = f.o.scale.y = f.w * k; }
    else if (f.kind === 'ring') { f.o.scale.setScalar(0.3 + (f.r - 0.3) * (1 - k * k)); f.o.material.opacity = 0.9 * k; }
    else if (f.kind === 'pop') { const p = 1 - k; f.o.scale.y = Math.max(0.01, p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85); f.o.position.y = 0.8 * f.o.scale.y; }
    if (f.life <= 0) { scene.remove(f.o); if (f.kind === 'ring') f.o.material.dispose(); fxs.splice(i, 1); }
  }
}
const warningMaps = new Map();
function warningMap(kind, inner = 0, sweep = TAU) {
  const key = [kind, inner, sweep].join('/');
  if (warningMaps.has(key)) return warningMaps.get(key);
  const line = kind === 'trail', w = 256, h = line ? 512 : 256;
  const tex = canvasTex(w,h,ctx => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (line) {
      // The point faces local +Z, the bottom of the canvas on the ground plane.
      const wash = ctx.createLinearGradient(0,0,w,0);
      for (const [at,alpha] of [[0,0],[.1,.11],[.38,.23],[.5,.37],[.62,.23],[.9,.11],[1,0]])
        wash.addColorStop(at,'rgba(255,255,255,'+alpha+')');
      ctx.fillStyle=wash; ctx.fillRect(0,0,w,h);
      ctx.strokeStyle='rgba(255,255,255,.86)'; ctx.lineWidth=5;
      for (const y of [102,230,358,458]) {
        ctx.beginPath(); ctx.moveTo(83,y-13); ctx.quadraticCurveTo(111,y-8,128,y+11);
        ctx.quadraticCurveTo(145,y-8,173,y-13); ctx.stroke();
      }
      ctx.strokeStyle='rgba(255,255,255,.42)'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.moveTo(128,42); ctx.lineTo(128,445); ctx.stroke();
      const taper=ctx.createLinearGradient(0,0,0,h);
      taper.addColorStop(0,'transparent'); taper.addColorStop(.075,'white');
      taper.addColorStop(.91,'white'); taper.addColorStop(1,'transparent');
      ctx.globalCompositeOperation='destination-in'; ctx.fillStyle=taper;ctx.fillRect(0,0,w,h);
      return;
    }
    const r=126, innerR=inner*r;
    ctx.translate(128,128);
    const start=Math.PI/2-sweep/2, end=start+sweep;
    const wash=ctx.createRadialGradient(0,0,innerR,0,0,r);
    wash.addColorStop(0,inner ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.18)');
    wash.addColorStop(.8,'rgba(255,255,255,.2)'); wash.addColorStop(.96,'rgba(255,255,255,.4)'); wash.addColorStop(1,'transparent');
    ctx.beginPath();ctx.arc(0,0,r,start,end);
    if(innerR)ctx.arc(0,0,innerR,end,start,true);else ctx.lineTo(0,0);
    ctx.closePath();ctx.fillStyle=wash;ctx.fill();
    const count=Math.max(2,Math.round(10*sweep/TAU)), span=sweep/count;
    ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2.6;
    for(let i=0;i<count;i++){
      const a=start+(i+.5)*span;
      ctx.beginPath();ctx.arc(0,0,r-4,a-.38*span,a+.38*span);ctx.stroke();
      ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(r-7,0);ctx.lineTo(r-13,2.8);
      ctx.lineTo(r-18,0);ctx.lineTo(r-13,-2.8);ctx.closePath();ctx.stroke();ctx.restore();
    }
    if(innerR>3){ctx.strokeStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.arc(0,0,innerR+1,start,end);ctx.stroke();}
  });
  tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
  warningMaps.set(key,tex);
  return tex;
}
function trailMaterial(color,opacity) {
  const mat=fadeMat(color,opacity);
  mat.map=warningMap('trail');
  return mat;
}
function telegraph(x, z, r, dur, color, onDone, onTick) {
  dur = Math.max(0.42, dur / (tempoNow()));
  const g = new THREE.Group();
  const ring = new THREE.Mesh(discGeo(), fadeMat(color, .49)); ring.material.map=warningMap('radial'); ring.scale.setScalar(r);
  const fill = new THREE.Mesh(ringGeo(), fadeMat(color, .12)); fill.scale.setScalar(0.01);
  g.add(ring, fill); g.position.set(x, 0.04, z); scene.add(g);
  teles.push({ g, ring, fill, x, z, r, t: 0, dur, onDone, onTick });
}
function teleLine(x, z, dx, dz, len, w, dur, color, onDone) {
  dur = Math.max(0.42, dur / (tempoNow()));
  const m = new THREE.Mesh(flatPlane(), trailMaterial(color, .38)); m.position.set(x + dx * len / 2, 0.045, z + dz * len / 2); m.rotation.y = Math.atan2(dx, dz); m.scale.set(w, 1, len); scene.add(m);
  teles.push({ g: m, line: true, t: 0, dur, onDone, x, z });
}
function updTeles(dt) {
  for (let i = teles.length - 1; i >= 0; i--) {
    const t = teles[i]; t.t += dt; const k = Math.min(1, t.t / t.dur);
    if (t.line) t.g.material.opacity = .33 + .23 * k;
    else t.fill.scale.setScalar(Math.max(0.01, t.r * k));
    if (t.onTick) t.onTick(k);
    if (k >= 1) {
      scene.remove(t.g);
      if (t.line) t.g.material.dispose(); else { t.ring.material.dispose(); t.fill.material.dispose(); }
      teles.splice(i, 1); t.onDone(t);
    }
  }
}
const HZC = { poison: [0x7aff4a, 0.3], lava: [0xff4a10, 0.75], web: [0xeaf6ff, 0.22], water: [0x3a7aa0, 0.35], mud: [0x5a4a2a, 0.45], ice: [0xbfe8ff, 0.3], wind: [0xdfefff, 0.12], spikes: [0xb0b0b8, 0.25], sand: [0xd8b070, 0.35], fire: [0xff7a2a, 0.45] };
/* comportamento de cada tipo de área no chão. Módulos de bioma podem adicionar novos tipos em HZK. */
const HZK = {
  water: { pl(pl) { pl.slowT = Math.max(pl.slowT, 0.2); pl.slowK = Math.min(pl.slowK, 0.7); } },
  mud: { pl(pl) { pl.slowT = Math.max(pl.slowT, 0.2); pl.slowK = Math.min(pl.slowK, 0.55); } },
  sand: { pl(pl) { pl.slowT = Math.max(pl.slowT, 0.2); pl.slowK = Math.min(pl.slowK, 0.65); } },
  ice: { pl(pl) { pl.iceT = Math.max(pl.iceT, 0.25); } },
  wind: { pl(pl, h, dt) { pl.kb.x += (h.push ? h.push[0] : 0) * dt * 9; pl.kb.z += (h.push ? h.push[1] : 0) * dt * 9; } },
  spikes: { dmg: 8, pl(pl) { if (pl.hzT > 0) return; pl.hzT = 0.6; hazardHurt(this.dmg); } },
  fire: { dmg: 6, pl(pl) { if (pl.hzT > 0) return; pl.hzT = 0.5; hazardHurt(this.dmg); } }
};
/* área fixa no chão (fica até o mapa mudar). shape: {x,z,r} ou {rect:[x0,z0,x1,z1]}; mesh opcional já criado pelo módulo */
function hazArea(kind, shape, mesh, extra = {}) {
  const h = { kind, static: true, life: Infinity, x: shape.x ?? (shape.rect[0] + shape.rect[2]) / 2, z: shape.z ?? (shape.rect[1] + shape.rect[3]) / 2, r: shape.r || 0, rect: shape.rect, mesh, ...extra };
  if (!mesh && HZC[kind] !== undefined && extra.visible !== false) {
    const [c, op] = HZC[kind];
    const m = shape.rect ? new THREE.Mesh(flatPlane(), fadeMat(c, op)) : new THREE.Mesh(discGeo(), fadeMat(c, op));
    if (shape.rect) m.scale.set(shape.rect[2] - shape.rect[0], 1, shape.rect[3] - shape.rect[1]); else m.scale.setScalar(shape.r);
    m.position.set(h.x, 0.032, h.z); roomGroup.add(m); h.mesh = m;
  }
  hazards.push(h); return h;
}
function addHazard(x, z, r, kind, life) {
  const [c, op] = HZC[kind];
  const m = new THREE.Mesh(discGeo(), fadeMat(c, op)); m.scale.setScalar(r); m.position.set(x, 0.035, z); scene.add(m);
  hazards.push({ x, z, r, kind, life, op, mesh: m, static: false });
}
const inHz = (h, p, pad = 0) => h.rect ? (p.x > h.rect[0] - pad && p.x < h.rect[2] + pad && p.z > h.rect[1] - pad && p.z < h.rect[3] + pad) : d2(p, h) < (h.r + pad) ** 2;
const inLava = (x, z, pad = 0.6) => hazards.some(h => h.kind === 'lava' && inHz(h, { x, z }, pad));
function hazardHurt(dmg) {
  if (S.mode !== 'play' || P.dead || S.endT > 0 || P.leap) return;
  dmg = Math.round(dmg * (P.storm > 0 ? 0.5 : 1) * (S.dmgTaken || 1)); P.hp -= dmg; P.hurtV = Math.max(P.hurtV, 0.5); if (S.protect && P.hp < 1) P.hp = 1;
  floatText(P.pos.x, 2.3, P.pos.z, '-' + dmg, '#ff9a5a', 's');
  if (P.hp <= 0) playerDie();
}
function updHazards(dt) {
  for (const pl of players) pl.hzT -= dt;
  for (let i = hazards.length - 1; i >= 0; i--) {
    const h = hazards[i];
    if (!h.static) {
      h.life -= dt; h.mesh.material.opacity = h.op * Math.min(1, h.life / 0.6);
      if (h.life <= 0) { scene.remove(h.mesh); h.mesh.material.dispose(); hazards.splice(i, 1); continue; }
      if (h.kind === 'poison' && Math.random() < dt * 10) emit(h.x + rand(-h.r, h.r) * 0.7, 0.2, h.z + rand(-h.r, h.r) * 0.7, 0x9aff4a, 1, { speed: 0.2, up: 1, life: 0.8, size: 0.6, grav: 0.3 });
      if (h.kind === 'lava' && Math.random() < dt * 8) emit(h.x + rand(-h.r, h.r) * 0.7, 0.2, h.z + rand(-h.r, h.r) * 0.7, 0xffb030, 1, { speed: 0.5, up: 2, life: 0.5, size: 0.4 });
    } else if (Math.abs(h.x - camTarget.x) > 40 || Math.abs(h.z - camTarget.z) > 40) continue;
    eachPlayer(pl => {
      if (pl.leap || !inHz(h, pl.pos, h.rect ? -0.1 : pl.r * 0.3)) return;
      if (h.kind === 'web') { pl.slowT = Math.max(pl.slowT, 0.25); return; }
      if (HZK[h.kind]) { P = pl; HZK[h.kind].pl(pl, h, dt); return; }
      if (pl.hzT > 0) return;
      pl.hzT = 0.5; hazardHurt(h.kind === 'lava' ? 7 : 5);
      if (h.kind === 'lava') hint('lava', 'Dica: a lava queima vocês, mas também queima os inimigos que não são de fogo.');
    });
    if (HZK[h.kind] && HZK[h.kind].en) for (const e of enemies) { if (!e.dead && e.spawnT <= 0 && !isBoss(e) && inHz(h, e.pos)) HZK[h.kind].en(e, h, dt); }
    if (h.kind === 'lava') for (const e of enemies) {
      if (e.dead || e.spawnT > 0 || e.T.fire || e.T.fly || isBoss(e)) continue;
      if (inHz(h, e.pos)) { e.lavaT = (e.lavaT || 0) - dt; if (e.lavaT <= 0) { e.lavaT = 0.5; applyStatus(e, 'burn', 2); dealDamage(e, 4, '#ffae6a', 's'); } }
    }
  }
}

