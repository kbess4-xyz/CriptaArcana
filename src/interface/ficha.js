/* ---------- ficha do herói ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function sheetHTML(pl, compact) {
  const c = ADVENTURER, W = weaponOf(pl), T = WEAPON_TREE[weaponProfile(pl)], wi = equippedType(pl).tree && pl.tier > 1 ? T.br[pl.branch || 'a'].icon : equippedType(pl).icon;
  const pct = v => Math.round(v * 100) + '%';
  const runes = pl.mods.map(k=>`<div class="srune" title="${esc(MODS[k].d)}">${svgI(MODS[k].icon)}<span>${MODS[k].n} · ${runeRank(pl,k)}</span></div>`).join('') || '<small>Nenhuma runa equipada</small>';
  const pws = ['q', 'e', 'r'].map(s => { const id = pwOf(pl, s), a = id && pwDef(pl, id); return `<div class="spw${s === 'r' ? ' sp' : ''}${a ? '' : ' empty'}"><kbd>${keyLabel(pl, s)}</kbd>${a ? svgI(a.icon) : svgI('lock')}<div><b>${a ? a.n : 'Vazio'}</b> <em>${s === 'r' ? 'especial' : 'normal'}</em>${!compact && a ? `<small>${a.d} Recarga ${(a.cd * pl.cdMul[s]).toFixed(1)} s.</small>` : ''}</div></div>`; }).join('');
  const syn = synList(pl), boons = (pl.boons || []).map(k => BOONS[k].slot ? `${BOONS[k].n} ${KEYN[BOONS[k].slot]}` : BOONS[k].n);
  return `<div class="sheet" style="--pc:${pl.css}">
    ${compact ? '' : `<div class="shead"><div class="portrait">${svgI('sword')}</div><div><b>${c.name}</b> <span>${c.title}</span><br><small>J${pl.slot + 1}</small></div></div>`}
    <div class="sblk"><h4>Arma</h4><div class="swpn">${svgI(wi)}<div><b>${W.n}</b> <span class="pips">${'◆'.repeat(pl.tier)}${'◇'.repeat(3 - pl.tier)}</span><br><small>${branchName(pl)}${compact ? '' : ' · ' + W.d}</small><small>${WEAPON_RARITIES[pl.weapon.rarity].name} · ${weaponStatLine(W)}</small></div></div></div>
    ${compact || pl.weapons.length < 2 ? '' : `<div class="sblk"><h4>Armas coletadas</h4>${pl.weapons.map((item, index) => {
      if (item === pl.weapon) return '';
      const stats = weaponStats(pl, item);
      return `<button type="button" class="copt" data-equip-player="${pl.slot}" data-weapon="${index}"><span class="txt"><b>Equipar ${stats.n} · ${WEAPON_RARITIES[item.rarity].name}</b><small>${weaponStatLine(stats)}</small></span></button>`;
    }).join('')}</div>`}
    <div class="sblk"><h4>Runas · ${runeTotal(pl)}${pl.extraRunes ? ` · +${Math.round(resonance(pl.extraRunes)*100)}% no básico` : ''}</h4><div class="srunes">${runes}</div></div>
    <div class="sblk"><h4>Poderes</h4>${pws}</div>
    ${syn.length ? `<div class="sblk"><h4>Sinergias ativas</h4>${syn.map(k => `<div class="ssyn">${svgI('synergy')}<div><b>${SYN[k].n}</b>${compact ? '' : `<small>${SYN[k].d}</small>`}</div></div>`).join('')}</div>` : ''}
    ${flameSheet(pl, compact)}
    ${compact ? '' : `<div class="sblk"><h4>Atributos</h4><div class="sattr"><span>Vida <b>${Math.ceil(Math.max(0, pl.hp))}/${pl.maxHp}</b></span><span>Velocidade <b>${pct(pl.speed / ADVENTURER.speed)}</b></span><span>Esquiva <b>${pl.dashCd.toFixed(2)} s</b></span><span>Custo do escudo <b>${pct(pl.shieldCost)}</b></span><span>Recarga Q/E/R <b>${pct(pl.cdMul.q)} · ${pct(pl.cdMul.e)} · ${pct(pl.cdMul.r)}</b></span></div>${boons.length ? `<small class="sboons">Bênçãos: ${boons.join(', ')}</small>` : ''}</div>`}
  </div>`;
}
(() => {
  const st = document.createElement('style');
  st.textContent = `
#choice .mbox{width:min(1250px,100%)}
.cpanel{width:min(610px,100%);flex-direction:row;align-items:flex-start}
.cpanel .ccol{flex:1 1 0;display:flex;flex-direction:column;gap:10px;min-width:0}
.cpanel .csheet{flex:0 0 212px;border-left:1px solid #3a2c40;padding-left:12px}
@media(max-width:900px){.cpanel{flex-direction:column}.cpanel .csheet{flex:none;border-left:0;padding-left:0;border-top:1px solid #3a2c40;padding-top:8px;width:100%}}
.cstage{font-size:14px;background:rgba(143,176,255,.1);border:1px solid rgba(143,176,255,.35);border-radius:10px;padding:8px 10px}
.cstage b{color:#ffe2a0}
.copt.spx{border-color:#6a5420;background:linear-gradient(#21180c,#1a1220)}
.copt.spx.sel{border-color:#ffd27a;box-shadow:0 0 0 1px #ffd27a,0 0 18px rgba(255,210,122,.15)}
.copt.out svg{opacity:.75}
.sheet{display:flex;flex-direction:column;gap:9px;font-size:13px;text-align:left}
.sheet h4{margin:0 0 4px;font:800 11px Nunito,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--pc)}
.sheet svg{width:30px;height:30px;flex:none;background:#140c1a;border-radius:7px;border:1px solid #4a3a2e;padding:3px}
.sheet b{color:#ffe2a0}.sheet small{display:block;opacity:.82;line-height:1.35}.sheet em{font-style:normal;font-size:11px;opacity:.7}
.shead{display:flex;gap:10px;align-items:center}.shead .portrait{width:52px;height:52px;border-color:var(--pc)}.shead b{font-family:Cinzel,serif;font-size:19px}
.swpn,.spw,.ssyn{display:flex;gap:8px;align-items:center}
.spw{padding:4px 6px;border-radius:9px;background:#1a1220;margin-bottom:4px;border:1px solid #33283a}
.spw.sp{border-color:#6a5420;background:linear-gradient(90deg,#251a0c,#1a1220)}.spw.sp em{color:#ffd27a;opacity:1}
.spw.empty{opacity:.55}.spw kbd{min-width:28px;text-align:center}
.srunes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
.srune{display:flex;gap:6px;align-items:center;font-size:12px;background:#1a1220;border-radius:8px;padding:3px 5px}
.srune svg{width:24px;height:24px}.srune.empty{opacity:.5}.srune.empty i{width:24px;height:24px;border:1.5px dashed #6a5a70;border-radius:6px;flex:none}
.sattr{display:grid;grid-template-columns:minmax(0,1fr);gap:2px}.sboons{margin-top:4px}
.pips{color:#ffd27a;letter-spacing:1px}
#sheetScr .sgrid{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}
#sheetScr .sheet{background:var(--panel);border:2px solid var(--pc);border-radius:16px;padding:14px;width:min(380px,100%)}
#psheet{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:16px 0 4px}
#psheet .sheet{background:var(--panel);border:2px solid var(--pc);border-radius:14px;padding:12px;width:min(330px,100%)}
.slot.sp{border-color:#d8a84a;box-shadow:0 0 8px rgba(216,168,74,.35)}
`;
  document.head.appendChild(st);
  const d = document.createElement('div'); d.id = 'sheetScr'; d.className = 'scr hide';
  d.innerHTML = '<div class="mbox"><h1 style="font-size:clamp(30px,4.5vw,48px)">Ficha dos heróis</h1><p class="lead">O jogo está pausado. Esc ou Select fecham.</p><div class="sgrid" id="sheetG"></div></div>';
  document.body.appendChild(d);
})();
function openSheet() { if (S.mode !== 'play' || !players.length) return; S.mode = 'sheet'; S.sheetSeen = true; mouseL = mouseR = false; for (const k in keys) keys[k] = false; $('#sheetG').innerHTML = players.map(pl => sheetHTML(pl, false)).join(''); $('#sheetScr').classList.remove('hide'); }
function closeSheet() { if (S.mode !== 'sheet') return; S.mode = 'play'; $('#sheetScr').classList.add('hide'); }
addEventListener('keydown', e => {
  if (e.code === 'Tab' && S.mode === 'play') { e.preventDefault(); openSheet(); return; }
  if (S.mode === 'sheet' && (e.code === 'Escape' || e.code === 'KeyP')) { e.preventDefault(); closeSheet(); }
});
$('#sheetG').addEventListener('click', e => {
  const button = e.target.closest('[data-equip-player]');
  if (!button || S.mode !== 'sheet') return;
  const pl = players.find(player => player.slot === Number(button.dataset.equipPlayer));
  const item = pl?.weapons[Number(button.dataset.weapon)];
  if (!item) return;
  equipWeapon(pl, item);
  $('#sheetG').innerHTML = players.map(player => sheetHTML(player, false)).join('');
});
let pauseSheetOn = false;
(function sheetLoop() {
  requestAnimationFrame(sheetLoop);
  if (S.mode === 'play') { for (const k in padState) if (padState[k].pressed && padState[k].pressed.has(8)) { openSheet(); break; } }
  else if (S.mode === 'sheet') { for (const k in padState) if (padState[k].pressed && (padState[k].pressed.has(8) || padState[k].pressed.has(1) || padState[k].pressed.has(9))) { closeSheet(); break; } }
  const wantP = S.mode === 'pause' && players.length > 0;
  if (wantP && !pauseSheetOn) {
    let ps = $('#psheet'); if (!ps) { ps = document.createElement('div'); ps.id = 'psheet'; const box = $('#pause .mbox'), row = box && box.querySelector('.row'); if (box) box.insertBefore(ps, row); }
    ps.innerHTML = players.map(pl => sheetHTML(pl, true)).join(''); pauseSheetOn = true;
  } else if (!wantP && pauseSheetOn) pauseSheetOn = false;
  if (S.mode === 'menu' && PW.map) { clearPw(); PW.map = null; }
})();
setTimeout(() => Object.assign(window.__game || (window.__game = {}), { POWERS, WEAPON_TREE, SYN, equipPower, grantPower, grantStartGear, openSheet, closeSheet, startChoice, sheetHTML, synList, weaponOf,
  castFor(pl, id) { const sp = !!POWERS[weaponProfile(pl)][id].sp, slot = sp ? 'r' : 'q'; equipPower(pl, slot, id); const keep = P; P = pl; pl.cd[slot] = 0; tryCast(slot); P = keep; },
  powerFor(pl, slot, id) { const keep = P; P = pl; equipPower(pl, slot, id); pl.cd[slot] = 0; pl.energy = 100; const r = castPower(pl, slot); P = keep; return r; },
  basicFor(pl, force = true) { const keep = P; P = pl; if (force) pl.cd.basic = 0; tryCast('basic'); P = keep; },
  spawnEnemy, setWeapon, hurtAs(pl, d) { const keep = P; P = pl; const r = hurtPlayer(d, { x: pl.pos.x, z: pl.pos.z }); P = keep; return r; } }), 0);
