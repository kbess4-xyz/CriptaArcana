/* ---------- ouro ---------- */
const coins = [];
const coinM = std(0xffc83a, { metalness: 0.85, roughness: 0.25, emissive: 0x7a4a00, emissiveIntensity: 0.6 }); keepMats.add(coinM);
function dropGold(e) {
  let v = e.T.gold ?? (isBoss(e) ? 40 : e.T.ai === 'brute' ? 5 : e.T.ai === 'bomber' ? 0.5 : 1);
  if (e.elite) v *= 3;
  v = v * diffMul('gold') * (1 + 0.04 * lvlOf());
  v = Math.floor(v) + (Math.random() < v % 1 ? 1 : 0);
  if (v <= 0) return;
  const n = Math.min(isBoss(e) ? 14 : 6, v);
  for (let i = 0; i < n; i++) {
    const val = Math.floor(v / n) + (i < v % n ? 1 : 0);
    const m = new THREE.Mesh(G('coin', () => { const g = new THREE.CylinderGeometry(0.17, 0.17, 0.05, 14); g.rotateX(Math.PI / 2); return g; }), coinM);
    const a = Math.random() * TAU, s = rand(1.5, 4) * (isBoss(e) ? 1.6 : 1);
    m.position.set(e.pos.x, 1, e.pos.z); scene.add(m);
    coins.push({ m, x: e.pos.x, z: e.pos.z, y: 1, vx: Math.sin(a) * s, vz: Math.cos(a) * s, vy: rand(3, 6), v: val, t: 0, ph: Math.random() * 6 });
  }
}
function updCoins(dt) {
  const calm = S.state === 'explore' && !enemies.some(e => !e.dead);
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i]; c.t += dt;
    if (c.y > 0.35 || c.vy > 0) { c.vy -= 18 * dt; c.y = Math.max(0.35, c.y + c.vy * dt); c.x += c.vx * dt; c.z += c.vz * dt; c.vx *= Math.exp(-2 * dt); c.vz *= Math.exp(-2 * dt); const p = { x: c.x, z: c.z }; collide(p, 0.15); c.x = p.x; c.z = p.z; if (c.y <= 0.35) c.vy = 0; }
    let best = null, bd = calm && c.t > 0.6 ? 1e9 : 4.5 ** 2;
    for (const pl of players) { if (pl.dead) continue; const d = (pl.pos.x - c.x) ** 2 + (pl.pos.z - c.z) ** 2; if (d < bd) { bd = d; best = pl; } }
    if (best && c.t > 0.45) {
      const dx = best.pos.x - c.x, dz = best.pos.z - c.z, l = Math.hypot(dx, dz) || 1, sp = Math.min(22, 6 + c.t * 8);
      c.x += dx / l * sp * dt; c.z += dz / l * sp * dt;
      if (l < 0.8) {
        S.gold += c.v; scene.remove(c.m); coins.splice(i, 1);
        if (Math.random() < 0.35) emit(best.pos.x, 1.4, best.pos.z, 0xffd04a, 4, { speed: 1.5, up: 2, life: 0.4, size: 0.35 });
        goldPing(c.v);
        continue;
      }
    }
    c.m.position.set(c.x, c.y + Math.sin(S.clock * 5 + c.ph) * 0.05, c.z); c.m.rotation.y += dt * 5;
  }
}
let goldAcc = 0, goldAccT = 0;
function goldPing(v) { goldAcc += v; goldAccT = 0.35; }

