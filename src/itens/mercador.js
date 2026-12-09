/* ---------- mercador ---------- */
const SHOP_ITEMS = {
  cura: { n: 'Poção grande', d: 'Cura total do grupo e levanta quem caiu.', icon: 'heart', base: 18, fn() { for (const p of players) { if (p.dead) revive(p, 1); p.hp = p.maxHp; } } },
  vida: { n: 'Coração de troll', d: '+15 de vida máxima para cada herói.', icon: 'heart', base: 38, fn() { for (const p of players) { p.maxHp += 15; p.hp += 15; } } },
  runa: { n: 'Runa à escolha', d: 'Cada herói escolhe uma runa para a arma.', icon: 'rune', base: 45, choice: 'runa' },
  poder: { n: 'Grimório', d: 'Cada herói ganha ou troca um poder.', icon: 'book', base: 60, choice: 'poder' },
  arma: { n: 'Armas e forja', d: 'Escolha uma nova arma ou aprimore seu equipamento.', icon: 'sword', base: 70, choice: 'arma' },
  reliq: { n: 'Relíquia rara', d: 'Cada herói escolhe uma relíquia.', icon: 'gem', base: 85, choice: 'reliquia' }
};
const MERCHANT = '<span class="merchant-art" role="img" aria-label="Mercador Zéfiro"></span>';
SPEAKERS['Mercador Zéfiro'] = MERCHANT;
let SHOP = null;
const shopPrice = k => 2 * Math.max(5, Math.round(SHOP_ITEMS[k].base * (1 + 0.1 * lvlOf()) * (1 + 0.5 * (NP() - 1)) * (SHOP && SHOP.disc ? 1 - SHOP.disc : 1) * (SHOP && SHOP.mark || 1) / 5) * 5);
function rollShop() {
  const pool = shuffle(['vida', 'runa', 'poder', 'arma', 'reliq', 'runa']).filter((k, i, a) => a.indexOf(k) === i).slice(0, 4);
  return ['cura', ...pool].map(k => ({ k, sold: false }));
}
function openShop(then, o = {}) {
  SHOP = { items: o.items || rollShop(), sel: 0, then, free: o.free ?? (upL('reroll') > 0 ? 1 : 0), rerolls: 0, disc: o.disc || 0, mark: o.mark || 1, next: o.next, lead: o.lead, src: o };
  showShop();
  if (!S.metShop) { S.metShop = true; }
}
function showShop() { $('#hud').classList.add('cover'); S.mode = 'shop'; mouseL = mouseR = false; for (const k in keys) keys[k] = false; $('#shop').classList.remove('hide'); renderShop(); }
const rerollPrice = () => SHOP.free > 0 ? 0 : 2 * Math.round(10 * (1 + 0.1 * lvlOf()) * (1 + 0.5 * SHOP.rerolls));
function renderShop() {
  const nb = SHOP.next ?? nextBiome(S.biome), nx = typeof nb === 'number' ? BIOMES[nb] : null;
  $('#shopHead').innerHTML = `<div class="dport">${MERCHANT}</div><div><h1>Mercador Zéfiro</h1><p class="lead">${SHOP.lead ? esc(SHOP.lead) + ' ' : ''}Tudo tem preço, amigos. Cada compra vale para o grupo inteiro.${SHOP.disc ? ` <b style="color:#9aff9a">Desconto de ${Math.round(SHOP.disc * 100)}% para quem veio pela Trilha das Cinzas.</b>` : ''}</p></div><div class="purse">${COIN}<b>${S.gold}</b><span>ouro</span></div>`;
  const opts = [...SHOP.items.map((it, i) => { const I = SHOP_ITEMS[it.k], pr = shopPrice(it.k), can = !it.sold && S.gold >= pr;
    return `<button class="sitem${it.sold ? ' sold' : ''}${can ? '' : ' poor'}" data-i="${i}" aria-pressed="${SHOP.sel === i}">${svgI(I.icon)}<b>${I.n}</b><span>${I.d}</span><em>${it.sold ? 'Vendido' : pr + ' de ouro'}</em></button>`; }),
    `<button class="sitem util" data-i="r" aria-pressed="${SHOP.sel === SHOP.items.length}">${svgI('dash')}<b>Trocar itens</b><span>O mercador mostra outros produtos.</span><em>${rerollPrice() ? rerollPrice() + ' de ouro' : 'Grátis'}</em></button>`,
    `<button class="sitem util go" data-i="x" aria-pressed="${SHOP.sel === SHOP.items.length + 1}">${svgI('arrow')}<b>Seguir viagem</b><span>Fechar a loja e continuar a jornada.</span><em>Esc</em></button>`];
  $('#shopG').innerHTML = opts.join('');
}
function shopAct(i) {
  if (!SHOP) return;
  const n = SHOP.items.length;
  if (i === n || i === 'r') { const pr = rerollPrice(); if (S.gold < pr) return shopNo(); S.gold -= pr; if (SHOP.free > 0) SHOP.free--; else SHOP.rerolls++; SHOP.items = rollShop(); renderShop(); return; }
  if (i === n + 1 || i === 'x') return closeShop();
  const it = SHOP.items[i]; if (!it || it.sold) return;
  const I = SHOP_ITEMS[it.k], pr = shopPrice(it.k);
  if (S.gold < pr) return shopNo();
  S.gold -= pr; it.sold = true;
  if (I.choice) { $('#shop').classList.add('hide'); S.mode = 'play'; S.shopReturn = true; startChoice(I.choice, undefined, 'merchant'); }
  else { I.fn(); renderShop(); }
}
function shopNo() { const el = $('#shop .purse'); if (el) { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); } }
function closeShop() {
  if (!SHOP) return;
  if (SHOP.src) { SHOP.src.items = SHOP.items; SHOP.src.free = SHOP.free; }
  const then = SHOP.then; SHOP = null; S.shopReturn = false; $('#shop').classList.add('hide'); $('#hud').classList.remove('cover');
  if (S.mode === 'shop') S.mode = 'play';
  if (then) then();
}
GAME_EXPORTS.closeShop = closeShop;
$('#shopG').addEventListener('click', ev => { const b = ev.target.closest('.sitem'); if (!b) return; const v = b.dataset.i; shopAct(v === 'r' || v === 'x' ? v : +v); });

