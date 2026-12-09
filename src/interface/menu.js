/* ---------- menu e lobby ---------- */
function joinLobby(input) { if (lobby.length >= 4 || lobby.some(l => l.input === input)) return; lobby.push({ input, char:'kael' }); S.selSlot = lobby.length - 1; renderMenu(); }
function leaveLobby(i) { lobby.splice(i, 1); S.selSlot = Math.max(0, Math.min(S.selSlot, lobby.length - 1)); renderMenu(); }
const INPUT_N = i => i === 'kb' ? 'Teclado e mouse' : i === 'kb2' ? 'Teclado (setas)' : 'Controle';
function renderMenu() {
  const hasKb = lobby.some(l => l.input === 'kb'), hasKb2 = lobby.some(l => l.input === 'kb2');
  $('#lobby').innerHTML = [0, 1, 2, 3].map(i => {
    const L = lobby[i];
    if (!L) return `<div class="slotp" style="--pc:${PCSS[i]}"><span class="tag">J${i + 1}</span><span>Aperte A no controle${hasKb ? '' : ', Enter no teclado'}${hasKb2 ? '' : ' ou . (ponto) para um segundo jogador no mesmo teclado'}</span></div>`;
    const c = CHARS[L.char];
    return `<div class="slotp on${i === S.selSlot ? ' sel' : ''}" data-s="${i}" style="--pc:${PCSS[i]}"><span class="tag">J${i + 1} · ${INPUT_N(L.input)}</span><span class="hero">Aventureiro</span><div class="arrows"><button class="mini" data-a="out" data-s="${i}">Sair</button></div></div>`;
  }).join('');
  renderFlowMenu();
  updPadInfo();
}
let padInfoLast = '';
function updPadInfo() {
  const n = getPads().length, el = $('#padinfo');
  const txt = S.padBlocked ? 'O navegador bloqueou os controles nesta página. Abra o jogo pelo arquivo no seu computador para usar os controles.'
    : n ? `Controles conectados: ${n}. No controle, use B para sair e Start para começar.`
    : 'Nenhum controle detectado. Para jogar em dois sem controle, aperte . (ponto): o Jogador 2 usa as setas no mesmo teclado.';
  if (txt !== padInfoLast) { el.textContent = txt; el.classList.toggle('bad', S.padBlocked); padInfoLast = txt; }
}
let menuPage = 'home';
function showMenuPage(page) {
  menuPage = page;
  for (const section of document.querySelectorAll('#menu [data-screen]')) section.hidden = section.dataset.screen !== page;
  const panel = document.querySelector('#menu [data-screen="' + page + '"]');
  $('#menu').scrollTop = 0;
  panel.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
}
$('#menu').addEventListener('click', e => {
  const link = e.target.closest('[data-page]');
  if (link) showMenuPage(link.dataset.page);
});
$('#exitGame').onclick = () => { showMenuPage('closed'); window.close(); };
function moveMenuFocus(step) {
  const items = [...document.querySelectorAll('#menu section:not([hidden]) button:not(:disabled)')];
  if (!items.length) return;
  const i = items.indexOf(document.activeElement);
  items[(i < 0 ? 0 : (i + step + items.length) % items.length)].focus();
}
function menuPads() {
  for (const st of Object.values(padState)) {
    const step = st.pressed.has(12) || st.flickYNew === -1 ? -1 : st.pressed.has(13) || st.flickYNew === 1 ? 1 : 0;
    if (step) { moveMenuFocus(step); return; }
    if (menuPage !== 'setup') {
      if (st.pressed.has(1)) { showMenuPage('home'); return; }
      if (st.pressed.has(0) || st.pressed.has(9)) { (document.querySelector('#menu section:not([hidden]) button:focus') || document.querySelector('#menu section:not([hidden]) button')).click(); return; }
    }
  }
  if (menuPage !== 'setup') return;
  for (const k in padState) {
    const st = padState[k], idx = +k, li = lobby.findIndex(l => l.input === idx);
    if (li < 0) { if (st.pressed.has(0) || st.pressed.has(9)) joinLobby(idx); continue; }
    if (st.pressed.has(0)) { document.querySelector('#menu section:not([hidden]) button:focus')?.click(); return; }

    if (st.pressed.has(1)) { leaveLobby(li); return; }
    if (st.pressed.has(9)) { startGame(); return; }
  }
}
function anyPadPressed(b) { for (const k in padState) if (padState[k].pressed.has(b)) return true; return false; }

$('#lobby').addEventListener('click', ev => {
  const btn = ev.target.closest('.mini'), slot = ev.target.closest('.slotp.on');
  if (btn) { const i = +btn.dataset.s; if (btn.dataset.a === 'out') leaveLobby(i);  return; }
  if (slot) { S.selSlot = +slot.dataset.s; renderMenu(); }
});
$('#rooms').addEventListener('click', ev => { const b = ev.target.closest('.rbtn'); if (!b) return; S.startBiome = +b.dataset.r; buildBiome(S.startBiome); renderMenu(); });
$('#play').addEventListener('click', startGame);
$('#again').addEventListener('click', startGame);
$('#tomenu').addEventListener('click', toMenu);
$('#resume').addEventListener('click', () => setPause(false));
$('#quit').addEventListener('click', toMenu);
addEventListener('gamepadconnected', () => { S.padBlocked = false; if (S.mode === 'menu') updPadInfo(); });
addEventListener('gamepaddisconnected', () => { if (S.mode === 'menu') updPadInfo(); });

