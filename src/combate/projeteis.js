/* ---------- projéteis ---------- */
function shoot(o) {
  const size = o.size || 0.3;
  let m;
  if (o.arrow) { m = new THREE.Group(); const sh = new THREE.Mesh(G('arrowSh', () => { const ge = new THREE.CylinderGeometry(0.5, 0.5, 1, 6); ge.rotateX(Math.PI / 2); return ge; }), BM(0xffffff)); sh.scale.set(size * 0.45, size * 0.45, 2.2);
    const aura = new THREE.Mesh(sh.geometry, BM(o.trail ?? o.color)); aura.scale.set(size * 0.9, size * 0.9, 2.4); aura.material = aura.material.clone(); aura.material.transparent = true; aura.material.opacity = 0.45;
    const tip = new THREE.Mesh(G('arrowTip', () => { const ge = new THREE.ConeGeometry(0.5, 1, 6); ge.rotateX(Math.PI / 2); return ge; }), BM(0xffffff)); tip.scale.set(size * 0.9, size * 0.9, 0.5); tip.position.z = 1.35;
    m.add(sh, aura, tip); m.rotation.y = Math.atan2(o.dx, o.dz); }
  else { m = new THREE.Mesh(G('proj', () => new THREE.SphereGeometry(1, 12, 10)), BM(o.color)); m.scale.setScalar(size); }
  m.position.set(o.x, 1, o.z); scene.add(m);
  projs.push({ m, x: o.x, z: o.z, vx: o.dx * o.speed, vz: o.dz * o.speed, dmg: o.dmg, r: size + 0.18, life: o.life ?? 1.5, owner: o.owner || 'p', status: o.status, dur: o.dur || 0, trail: o.trail ?? o.color, pierce: o.pierce || 0, hit: o.hit || new Set(), color: o.color, knock: o.knock || 0, src: o.src, size, onEnd: o.onEnd, basic: !!o.basic, pl: o.pl, weaponCrit: o.weaponCrit, splash: o.splash || 0, bounce: o.bounce || 0, web: !!o.web, homing: o.homing || 0, child: !!o.child, grow: !!o.grow });
}
function nearestEnemy(x, z, range, skip) {
  let best = null, bd = range * range;
  for (const e of enemies) { if (e.dead || e.spawnT > 0 || (skip && skip.has(e))) continue; const d = (e.pos.x - x) ** 2 + (e.pos.z - z) ** 2; if (d < bd) { bd = d; best = e; } }
  return best;
}
function updProjs(dt) {
  for (let i = projs.length - 1; i >= 0; i--) {
    const p = projs[i];
    if (p.homing && p.owner === 'p') { const t = nearestEnemy(p.x, p.z, 11, p.hit); if (t) { const sp = Math.hypot(p.vx, p.vz), a = Math.atan2(p.vx, p.vz); let da = Math.atan2(t.pos.x - p.x, t.pos.z - p.z) - a; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; const na = a + clamp(da, -p.homing * dt, p.homing * dt); p.vx = Math.sin(na) * sp; p.vz = Math.cos(na) * sp; } }
    p.x += p.vx * dt; p.z += p.vz * dt; p.life -= dt; p.m.position.set(p.x, 1, p.z);
    emit(p.x, 1, p.z, p.trail, 1, { speed: 0.5, up: 0.3, life: 0.3, size: p.size * 2.6, grav: 0 });
    let dead = p.life <= 0 || blocked(p.x, p.z, 0.05);
    if (!dead && emberTrap && !emberTrap.armed && d2(p,emberTrap) < (.9+p.r)**2) triggerEmberTrap();
    if (!dead && p.owner === 'p') {
      for (const e of enemies) {
        if (e.dead || e.spawnT > 0 || p.hit.has(e)) continue;
        if (d2(e.pos, p) < (e.r + p.r) ** 2) {
          p.hit.add(e);
          const opts = { status: p.status, dur: p.dur, knock: p.knock, from: p, color: p.reflected ? '#8fd0ff' : undefined };
          if (p.basic && p.pl) hitWithWeapon(p.pl, e, p.dmg, opts); else hurtEnemy(e, p.dmg, opts);
          if (p.splash) {
            for (const o of enemies) if (o !== e && !o.dead && o.spawnT <= 0 && d2(o.pos, p) < (p.splash + o.r) ** 2) hurtEnemy(o, p.dmg * 0.5, { status: p.status, dur: p.dur, color: '#ffb04a', from: p });
            emit(p.x, 1, p.z, p.color, 18, { speed: 4, up: 3, life: 0.4, size: 0.6 }); ringFx(p.x, p.z, p.trail, p.splash, 0.3);
          }
          emit(p.x, 1, p.z, p.color, 8, { speed: 3, up: 2, life: 0.35, size: 0.4 });
          if (p.bounce > 0) {
            const nx = nearestEnemy(p.x, p.z, 9, p.hit);
            if (nx) { const dx = nx.pos.x - p.x, dz = nx.pos.z - p.z, l = Math.hypot(dx, dz) || 1, sp = Math.hypot(p.vx, p.vz); p.vx = dx / l * sp; p.vz = dz / l * sp; p.bounce--; if (p.grow) p.dmg = Math.round(p.dmg * 1.15); p.life = Math.max(p.life, 0.7); emit(p.x, 1, p.z, 0x9affd8, 8, { speed: 2, up: 2, life: 0.3, size: 0.4 }); break; }
          }
          if (p.pierce-- <= 0) { dead = true; break; }
        }
      }
    } else if (!dead) {
      for (const pl of players) {
        if (pl.leap || pl.dead || d2(pl.pos, p) >= (pl.r + p.r) ** 2) continue;
        P = pl;
        if (pl.shielding && (weaponProfile(pl) !== 'kael' || S.clock < pl.parryUntil)) {
          let dx = p.x - pl.pos.x, dz = p.z - pl.pos.z;
          if (p.src && !p.src.dead) { dx = p.src.pos.x - p.x; dz = p.src.pos.z - p.z; }
          const l = Math.hypot(dx, dz) || 1, sp = Math.max(10, Math.hypot(p.vx, p.vz) * 1.5);
          p.vx = dx / l * sp; p.vz = dz / l * sp; p.owner = 'p'; p.dmg = Math.max(1, Math.round(p.dmg * (weaponProfile(pl) !== 'kael' ? 1.8 : hasMod(pl,'espelho') ? 1.25 : 0.45))); p.life = 2; p.reflected = true; p.onEnd = null; p.web = false;
          if (weaponProfile(pl) === 'kael') {
            invokeRuneEvent(pl,'block');
            if (hasMod(pl,'prisma')) for (const angle of [-0.25,0.25]) {
              const dir = Math.atan2(p.vx,p.vz) + angle;
              shoot({x:p.x,z:p.z,dx:Math.sin(dir),dz:Math.cos(dir),speed:sp,dmg:Math.max(1,Math.round(p.dmg*0.35)),size:0.18,color:pl.color,life:1.4,pl});
            }
          }
          p.color = pl.color; p.trail = 0xffffff; p.m.material = BM(pl.color);
          pl.energy = Math.max(0, pl.energy - 5 * pl.shieldCost);
          emit(p.x, 1, p.z, pl.color, 12, { speed: 4, up: 2, life: 0.35, size: 0.5 });
          if (!S.hints.reflectFirst) { S.hints.reflectFirst = true; floatText(pl.pos.x, 2.6, pl.pos.z, 'Refletido!', '#8fd0ff', 'big'); }
        } else { const r = hurtPlayer(p.dmg, p); if (p.web && r === true) { pl.slowT = Math.max(pl.slowT, 1.6); hint('web', 'Dica: a teia deixa vocês lentos por um tempo. Use a esquiva para escapar.'); } dead = true; }
        break;
      }
    }
    if (dead) { emit(p.x, 1, p.z, p.color, 6, { speed: 2.5, up: 2, life: 0.3, size: 0.4 }); if (p.onEnd) p.onEnd(p); scene.remove(p.m); projs.splice(i, 1); }
  }
}

