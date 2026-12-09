/* ---------- teclado e mouse ---------- */
const keys = {}; let mouseL = false, mouseR = false;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), aimPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1), hitV = new THREE.Vector3();
addEventListener('pointermove', e => { ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); });
let cameraDistanceOffset = 0;
renderer.domElement.addEventListener('wheel', e => {
  if (S.mode !== 'play' || e.ctrlKey || !e.deltaY) return;
  e.preventDefault();
  const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
  const step = clamp(e.deltaY * unit * 0.0005, -0.05, 0.05);
  cameraDistanceOffset = clamp(cameraDistanceOffset + step, -0.15, 0.15);
}, { passive: false });
renderer.domElement.addEventListener('pointerdown', e => { if (S.mode !== 'play') return; if (e.button === 0) mouseL = true; if (e.button === 2) mouseR = true; });
addEventListener('pointerup', e => { if (e.button === 0) mouseL = false; if (e.button === 2) mouseR = false; });
addEventListener('contextmenu', e => e.preventDefault());
const PLAY_KEYS = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Slash', 'Quote', 'Period', 'Comma', 'Semicolon', 'IntlRo'];
addEventListener('keydown', e => {
  if (S.mode === 'menu') {
    if (e.code === 'Escape') { showMenuPage(menuPage === 'home' ? 'exit' : 'home'); return; }
    if (['ArrowUp','ArrowDown'].includes(e.code)) { e.preventDefault(); moveMenuFocus(e.code === 'ArrowUp' ? -1 : 1); return; }
    if (menuPage !== 'setup') {
      if (e.code === 'Enter' && !e.target.closest('button')) { e.preventDefault(); document.querySelector('#menu section:not([hidden]) button').click(); }
      return;
    }
  }
  if (flowKey(e)) return;
  if (S.mode === 'choice') { e.preventDefault(); choiceKey(e); return; }
  if (PLAY_KEYS.includes(e.code) && S.mode === 'play') e.preventDefault();
  if (e.code === 'Escape' || (e.code === 'KeyP' && S.mode !== 'menu')) { setPause(S.mode === 'play'); return; }
  if (S.mode === 'menu') {
    if (e.target.closest && e.target.closest('button') && (e.code === 'Enter' || e.code === 'Space')) return;
    if (e.code === 'Enter') { if (!lobby.some(l => l.input === 'kb') && lobby.length < 4) joinLobby('kb', S.defChar); else startGame(); return; }
    if (e.code === 'Period' || e.code === 'NumpadDecimal' || e.code === 'Comma') {
      const i = lobby.findIndex(l => l.input === 'kb2');
      if (i < 0) { if (!lobby.some(l => l.input === 'kb')) joinLobby('kb', S.defChar); joinLobby('kb2'); }
    }
    return;
  }
  if (S.mode !== 'play') return;
  keys[e.code] = true;
  if (!e.repeat) kbQueue.push(e.code);
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { if (!players.some(p => typeof p.input === 'number')) setPause(true); });
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

