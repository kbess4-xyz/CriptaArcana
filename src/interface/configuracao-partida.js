/* ---------- menu ---------- */
const advancedMode = () => S.diff === 'pesadelo' || S.diff === 'infernal';
const chapOpen = c => c.ch <= Math.max(1, advancedMode() ? META.modeChapters[S.diff] || 1 : META.chap);
function renderFlowMenu() {
  S.restoreSnap = null;
  if (!S.menuInit) { S.menuInit = true; const c1 = CAMPAIGN.find(c => c.ch === 1); if (META.proDone && c1 && c1.first >= 0 && S.startBiome === CAMPAIGN[0].first) S.startBiome = c1.first; }
  if (!CAMPAIGN.some(c => c.first === S.startBiome && chapOpen(c))) S.startBiome = Math.max(0, CAMPAIGN[0].first);
  $('#rooms').innerHTML = CAMPAIGN.filter(c => c.first >= 0).map(c => { const open = chapOpen(c);
    return `<button class="rbtn" data-r="${c.first}" aria-pressed="${open && c.first === S.startBiome}"${open ? '' : ' disabled'}>${open ? '' : svgI('lock')}${c.ch === 0 ? 'Prólogo' : 'Cap. ' + c.ch} · ${esc(c.name)}</button>`; }).join('')
    + `<div class="rnote">${META.proDone ? 'Prólogo concluído: a jornada já começa no Capítulo 1. Escolha Prólogo para rever o Templo.' : 'Primeira vez? Comece pelo Prólogo: o Mestre Eldrin ensina os comandos.'}${META.route && STY ? ` Última rota no Capítulo 4: ${esc(STY.rotas[META.route].nome)}.` : ''}${META.endings ? ` Finais vistos: ${Object.keys(META.endings).length} de 2.` : ''}</div>`;
  $('#diffs').innerHTML = Object.entries(DIFFS).map(([k, d]) => { const lock = modeRequirement(k);
    return `<button class="rbtn" data-d="${k}" aria-pressed="${S.diff === k}"${lock ? ` disabled title="${lock}"` : ` title="${d.d}"`}>${lock ? svgI('lock') : ''}${d.n}${lock ? ' · ' + lock : ''}</button>`; }).join('');
  $('#diffD').textContent = DIFF().d;
  $('#sanctB').innerHTML = `${svgI('gem')} Santuário · ${META.crystals} cristais`;
  const ch = CAMPAIGN.find(c => c.first === S.startBiome);
  $('#play').textContent = !ch || ch.ch === 0 ? 'Começar pelo prólogo' : ch.ch === 1 ? 'Começar a jornada' : `Começar no capítulo ${ch.ch}`;
}
$('#diffs').addEventListener('click', ev => { const b = ev.target.closest('.rbtn'); if (!b || b.disabled) return; S.diff = b.dataset.d; META.diff = S.diff; saveMeta(); renderFlowMenu(); });
$('#sanctB').addEventListener('click', () => { if (S.mode === 'menu') openSanct(); });

