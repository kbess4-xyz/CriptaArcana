/* ---------- Santuário (progressão entre partidas) ---------- */
const UPGR = [
  { k: 'vida', n: 'Vigor ancestral', d: '+10 de vida máxima inicial por nível.', icon: 'heart', max: 3, cost: l => 8 + 8 * l },
  { k: 'ouro', n: 'Bolsa herdada', d: 'Cada jornada começa com +25 de ouro por nível.', icon: 'gem', max: 3, cost: l => 6 + 6 * l },
  { k: 'runa', n: 'Runa de família', d: 'Cada herói começa com uma runa aleatória.', icon: 'rune', max: 1, cost: () => 30 },
  { k: 'reroll', n: 'Amigo do mercador', d: 'Uma troca grátis de itens em cada loja.', icon: 'dash', max: 1, cost: () => 15 },
  { k: 'fonte', n: 'Água benta', d: 'Cada fonte cura o grupo duas vezes.', icon: 'wave', max: 1, cost: () => 20 },
  { k: 'cristal', n: 'Olho do garimpeiro', d: '+25% de Cristais de Alma por nível.', icon: 'star', max: 2, cost: l => 12 + 12 * l }
];
let SANCT = null;
function openSanct() { SANCT = { sel: 0 }; S.mode = 'sanct'; $('#menu').classList.add('hide'); $('#sanct').classList.remove('hide'); renderSanct(); }
function closeSanct() { SANCT = null; $('#sanct').classList.add('hide'); if (S.mode === 'sanct') { S.mode = 'menu'; $('#menu').classList.remove('hide'); } renderMenu(); }
function renderSanct() {
  $('#sanctC').innerHTML = `${svgI('gem')}<b>${META.crystals}</b> Cristais de Alma`;
  $('#sanctG').innerHTML = UPGR.map((u, i) => { const l = upL(u.k), max = l >= u.max, c = u.cost(l);
    return `<button class="sitem${max ? ' sold' : META.crystals < c ? ' poor' : ''}" data-i="${i}" aria-pressed="${SANCT.sel === i}">${svgI(u.icon)}<b>${u.n}</b><span>${u.d}</span><em>${'●'.repeat(l)}${'○'.repeat(u.max - l)} · ${max ? 'Completo' : c + ' cristais'}</em></button>`; }).join('')
    + `<button class="sitem util go" data-i="x" aria-pressed="${SANCT.sel === UPGR.length}">${svgI('arrow')}<b>Voltar</b><span>De volta ao menu.</span><em>Esc</em></button>`;
  $('#sanctN').textContent = 'O Pesadelo está liberado desde o início. Boa sorte.';
}
function sanctAct(i) {
  if (i === UPGR.length || i === 'x') return closeSanct();
  const u = UPGR[i]; if (!u) return; const l = upL(u.k), c = u.cost(l);
  if (l >= u.max || META.crystals < c) return;
  META.crystals -= c; META.up[u.k] = l + 1; saveMeta(); renderSanct();
}
$('#sanctG').addEventListener('click', ev => { const b = ev.target.closest('.sitem'); if (!b) return; sanctAct(b.dataset.i === 'x' ? 'x' : +b.dataset.i); });
function gainCrystals(n) {
  n = Math.max(1, Math.round(n * diffMul('cr') * (1 + 0.25 * upL('cristal'))));
  META.crystals += n; S.runCr = (S.runCr || 0) + n; saveMeta();
  return n;
}

