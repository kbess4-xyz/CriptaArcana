/* ---------- diálogos ---------- */
const DQ = []; let DLG = null, dlgGuard = 0;
const NARR = '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="#2a1c30"/><path d="M40 12l7 20 21 1-17 12 6 21-17-12-17 12 6-21-17-12 21-1z" fill="#c9a24a" opacity=".85"/></svg>';
function npcPortrait(c1, c2, skin = '#e0b090', beard) {
  return `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="40" fill="${c2}"/><path d="M12 80c2-16 13-24 28-24s26 8 28 24z" fill="${c1}"/><circle cx="40" cy="38" r="14" fill="${skin}"/><path d="M22 40c0-17 8-26 18-26s18 9 18 26l-5-9c-5-5-21-5-26 0z" fill="${c1}"/><circle cx="34" cy="39" r="2" fill="#1a1010"/><circle cx="46" cy="39" r="2" fill="#1a1010"/>${beard ? `<path d="M28 44c2 14 22 14 24 0l-3 14c-6 5-12 5-18 0z" fill="${beard}"/>` : ''}</svg>`;
}
const SPEAKERS = {};
function portraitOf(who) {
  for (const k of CHAR_KEYS) if (CHARS[k].name === who) return PORTRAITS[k];
  if (SPEAKERS[who]) return SPEAKERS[who];
  for (const id in NPCS) if (NPCS[id].n === who) return NPCS[id].port;
  return NARR;
}
const lineEntry = l => Array.isArray(l) ? { who: l[0], text: l[1] } : typeof l === 'string' ? { who: 'Narrador', text: l } : l;
function queueDialog(list) { for (const l of list) DQ.push(lineEntry(l)); }
function openNextDialog() {
  DLG = DQ.shift(); DLG.sel = DLG.dflt || 0;
  S.mode = 'dialog'; mouseL = mouseR = false; for (const k in keys) keys[k] = false;
  dlgGuard = performance.now() + 220;
  renderDialog();
}
function renderDialog() {
  const el = $('#dlg'), d = DLG;
  $('#hud').classList.add('cover');
  el.style.paddingBottom = d.title || $('#hud').classList.contains('hide') ? '' : ($('#pls').offsetHeight + 34) + 'px';
  el.classList.remove('hide'); el.classList.toggle('title', !!d.title);
  if (d.title) { $('#dlgBox').innerHTML = `<div class="dtk">${esc(d.who)}</div><div class="dtt">${esc(d.text)}</div>${d.sub ? `<div class="dts">${esc(d.sub)}</div>` : ''}<div class="dhint">Enter, clique ou A para continuar</div>`; return; }
  const narr = d.who === 'Narrador';
  $('#dlgBox').innerHTML = `<div class="dport">${portraitOf(d.who)}</div><div class="dcol">${narr ? '' : `<div class="dwho"${d.color ? ` style="color:${d.color}"` : ''}>${esc(d.who)}</div>`}<div class="dtxt${narr ? ' narr' : ''}">${esc(d.text)}</div>
    ${d.choices ? `<div class="dch">${d.choices.map((c, i) => `<button class="dopt" data-i="${i}" aria-pressed="${i === d.sel}"><kbd>${i + 1}</kbd>${esc(c.t)}${c.sub ? `<span>${esc(c.sub)}</span>` : ''}</button>`).join('')}</div>` : ''}
    <div class="dhint">${d.choices ? 'Setas e Enter, número, clique ou controle' : 'Enter, clique ou A para continuar'}</div></div>`;
}
const COIN = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="18" fill="#c9902e"/><circle cx="24" cy="24" r="14" fill="#ffd04a"/><path d="M24 14v20M19 19h8a4 4 0 0 1 0 8h-6" stroke="#a06a10" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>';
function advanceDialog(i) {
  if (!DLG || performance.now() < dlgGuard) return;
  const d = DLG; let fn = d.fn;
  if (d.choices) { const c = d.choices[i ?? d.sel]; if (!c || c.off) return; fn = c.fn; }
  DLG = null; $('#dlg').classList.add('hide'); $('#hud').classList.remove('cover');
  if (S.mode === 'dialog') S.mode = 'play';
  if (fn) fn();
  if (!DLG && DQ.length && S.mode === 'play') openNextDialog();
}
function skipDialog() {
  let guard = 0;
  while ((DLG || DQ.length) && guard++ < 50) {
    if (!DLG) { if (S.mode !== 'play') break; openNextDialog(); }
    dlgGuard = 0; advanceDialog(DLG.dflt || 0);
  }
  if (S.mode === 'sanct') closeSanct();
  if (S.mode === 'route') autoRoute();
}
GAME_EXPORTS.skipDialog = skipDialog;
$('#dlg').addEventListener('click', ev => { const b = ev.target.closest('.dopt'); if (b) advanceDialog(+b.dataset.i); else if (DLG && !DLG.choices) advanceDialog(); });

