/* ---------- controles ---------- */
const padState = {};
const kbQueue = [];
const mouseAim = new THREE.Vector3(0, 1, 0);
function getPads() {
  try { return navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : []; }
  catch (err) { S.padBlocked = true; return []; }
}
const btnOn = (g, i) => { const b = g.buttons[i]; return !!b && (b.pressed || b.value > 0.4); };
function stick(x, y) {
  const m = Math.hypot(x, y); if (m < 0.22) return [0, 0, 0];
  const mag = Math.min(1, (m - 0.22) / 0.7); return [x / m * mag, y / m * mag, mag];
}
function pollPads() {
  const seen = new Set();
  for (const g of getPads()) {
    seen.add(g.index);
    const st = padState[g.index] || (padState[g.index] = { prev: [], flick: 0 });
    st.g = g; st.pressed = new Set();
    g.buttons.forEach((b, i) => { const on = b.pressed || b.value > 0.4; if (on && !st.prev[i]) st.pressed.add(i); st.prev[i] = on; });
    const ax = g.axes[0] || 0, f = ax > 0.6 ? 1 : ax < -0.6 ? -1 : 0;
    st.flickNew = f !== 0 && f !== st.flick ? f : 0; st.flick = f;
    const ay = g.axes[1] || 0, fy = ay > 0.6 ? 1 : ay < -0.6 ? -1 : 0;
    st.flickYNew = fy !== 0 && fy !== st.flickY ? fy : 0; st.flickY = fy;
  }
  for (const k in padState) if (!seen.has(+k)) delete padState[k];
}
const KB2 = { fire: ['Period', 'NumpadDecimal', 'Numpad0'], shield: ['Slash', 'IntlRo', 'NumpadEnter'], q: ['KeyK', 'Numpad4'], e: ['KeyL', 'Numpad5'], r: ['Semicolon', 'Numpad6'], dash: ['Comma', 'Numpad1'] };
function readInput(pl) {
  const I = { mx: 0, mz: 0, fire: false, shield: false, q: false, e: false, r: false, dash: false };
  if (window.__bot) { const B = window.__bot(pl, I); if (B) return B; } // só para testes automáticos
  if (pl.input === 'kb') {
    const arrows = !players.some(p => p.input === 'kb2');
    I.mx = (keys.KeyD || (arrows && keys.ArrowRight) ? 1 : 0) - (keys.KeyA || (arrows && keys.ArrowLeft) ? 1 : 0);
    I.mz = (keys.KeyS || (arrows && keys.ArrowDown) ? 1 : 0) - (keys.KeyW || (arrows && keys.ArrowUp) ? 1 : 0);
    const l = Math.hypot(I.mx, I.mz); if (l) { I.mx /= l; I.mz /= l; }
    I.fire = mouseL; I.shield = mouseR || keys.ShiftLeft || (arrows && keys.ShiftRight);
    pl.aim.copy(mouseAim);
    for (const c of kbQueue) {
      if (c === 'KeyQ' || c === 'Digit1') I.q = true;
      if (c === 'KeyE' || c === 'Digit2') I.e = true;
      if (c === 'KeyR' || c === 'Digit3') I.r = true;
      if (c === 'Space') I.dash = true;
    }
    return I;
  }
  if (pl.input === 'kb2') {
    I.mx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0); I.mz = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
    const l = Math.hypot(I.mx, I.mz); if (l) { I.mx /= l; I.mz /= l; }
    const any = list => list.some(k => keys[k]);
    I.fire = any(KB2.fire); I.shield = any(KB2.shield);
    for (const c of kbQueue) { if (KB2.q.includes(c)) I.q = true; if (KB2.e.includes(c)) I.e = true; if (KB2.r.includes(c)) I.r = true; if (KB2.dash.includes(c)) I.dash = true; }
    const tg = nearestEnemy(pl.pos.x, pl.pos.z, 15);
    if (tg) { const dx = tg.pos.x - pl.pos.x, dz = tg.pos.z - pl.pos.z, d = Math.hypot(dx, dz) || 1; pl.padDir = [dx / d, dz / d]; pl.aimDist = Math.max(2, d); }
    else if (I.mx || I.mz) { pl.padDir = [I.mx, I.mz]; pl.aimDist = 6; }
    pl.aim.set(pl.pos.x + pl.padDir[0] * pl.aimDist, 1, pl.pos.z + pl.padDir[1] * pl.aimDist);
    return I;
  }
  const st = padState[pl.input];
  if (st) {
    const ax = st.g.axes;
    const [lx, ly] = stick(ax[0] || 0, ax[1] || 0);
    const [rx, ry, rm] = stick(ax[2] || 0, ax[3] || 0);
    I.mx = lx; I.mz = ly;
    if (rm > 0) { const l = Math.hypot(rx, ry); pl.padDir = [rx / l, ry / l]; pl.aimDist = 3 + rm * 9; }
    else if (lx || ly) { const l = Math.hypot(lx, ly); pl.padDir = [lx / l, ly / l]; pl.aimDist = 6; }
    I.fire = btnOn(st.g, 7) || rm > 0.8;
    I.shield = btnOn(st.g, 6) || btnOn(st.g, 4);
    const pr = st.pressed;
    I.dash = pr.has(0); I.q = pr.has(2); I.e = pr.has(3); I.r = pr.has(1) || pr.has(5);
  }
  pl.aim.set(pl.pos.x + pl.padDir[0] * pl.aimDist, 1, pl.pos.z + pl.padDir[1] * pl.aimDist);
  return I;
}

