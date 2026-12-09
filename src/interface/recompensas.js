/* ---------- escolhas de recompensa (com troca de poder e de runa) ---------- */
let CHO = null;
// One key per distinct effect; duplicate stones are counted without growing the HUD or hit loop.
function runeRank(pl,key) { return hasMod(pl,key) ? 1+(pl.runeCopies?.[key] || 0) : 0; }
function runeTotal(pl) { return pl.mods.length+(pl.extraRunes || 0); }
function takeRune(pl,key) {
  if (!hasMod(pl,key)) { pl.mods.push(key); return; }
  pl.runeCopies ??= {};
  pl.runeCopies[key]=(pl.runeCopies[key] || 0)+1;
  pl.extraRunes=(pl.extraRunes || 0)+1;
}
function resonance(extra) { return .085*Math.log2(1+extra); }
const fusionPairs = {
  estilhacoRunico:['gelo','critico'], pulsoVital:['vampiro','furia'], arcoVoltaico:['arcano','raio']
};
for(const [trigger,[suffix]] of Object.entries(runeTriggers)){
  for(const [first,second,name,desc] of [
    ['ember','gust','Vendaval de Cinzas','O empurrão também causa 8 de dano em área.'],
    ['frost','aegis','Couraça de Inverno','Para cada inimigo alcançado, ganha 2 de barreira extra, até 4 por ativação.'],
    ['spark','gravity','Polo Magnético','Do alvo com mais vida, um raio salta para até dois outros inimigos e causa 6 de dano por salto.']
  ]){
    const pair=[first+'_'+trigger,second+'_'+trigger],id='fusion_'+first+'_'+trigger;
    fusionPairs[id]=pair;
    SYN[id]={n:name+' '+suffix,d:MODS[pair[0]].n+' + '+MODS[pair[1]].n+'. '+desc,req:pl=>pair.every(k=>hasMod(pl,k))};
  }
}
function runeOffer(pl,key) {
  const rank=runeRank(pl,key);
  const combos=Object.entries(fusionPairs).filter(([,pair])=>pair.includes(key) && pair.every(k=>k===key || hasMod(pl,k))).map(([id])=>SYN[id].n);
  if(key==='gelo' && hasMod(pl,'raio') || key==='raio' && hasMod(pl,'gelo')) combos.push(SYN.supercondutor.n);
  const gain=resonance((pl.extraRunes || 0)+1)-resonance(pl.extraRunes || 0);
  return {type:'mod',key,title:MODS[key].n,icon:MODS[key].icon,
    tag:rank ? 'Reforçar · grau '+(rank+1) : 'Nova runa',
    desc:rank ? 'Ressonância: +'+(gain*100).toFixed(1)+' pontos percentuais de dano básico.' : MODS[key].d+(combos.length ? ' Ativa: '+combos.join(' e ')+'.' : '')};
}
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function modPool(pl) { const kind = equippedType(pl).kind; return Object.keys(MODS).filter(k => (!MODS[k].hero || MODS[k].hero === weaponProfile(pl)) && (!MODS[k].only || MODS[k].only === kind) && MODS[k].no !== weaponProfile(pl)); }
function boonPool(pl) { return Object.keys(BOONS).filter(k => { const s = BOONS[k].slot; return !s || (pwOf(pl, s) && pl.cdMul[s] > 0.55); }); }
const KEYN = { q: 'Q', e: 'E', r: 'R' };
const keyLabel = (pl, s) => (pl.input === 'kb' ? KEY_KB : pl.input === 'kb2' ? KEY_KB2 : KEY_PAD)[s];
function opt(pl, type, key) {
  if (type === 'branch') { const B = WEAPON_TREE[weaponProfile(pl)].br[key], t = B.tiers[0]; return { type, key, title: `${t.n}`, desc: `${B.n}: ${t.d}`, icon: B.icon, tag: `${WEAPONS[weaponProfile(pl)].cat} · nível 2 · escolha o ramo` }; }
  if (type === 'tier') { const t = WEAPON_TREE[weaponProfile(pl)].br[pl.branch || 'a'].tiers[pl.tier - 1]; return { type, title: `Nova arma: ${t.n}`, desc: t.d, icon: WEAPON_TREE[weaponProfile(pl)].br[pl.branch || 'a'].icon, tag: `${WEAPONS[weaponProfile(pl)].cat} · nível ${pl.tier + 1}` }; }
  if (type === 'mod') return runeOffer(pl,key);
  if (type === 'pw') { const a = pwDef(pl, key); return { type, key, title: a.n, desc: a.d, icon: a.icon, tag: a.sp ? 'Poder especial · slot R' : 'Poder normal · slot Q ou E', sp: !!a.sp }; }
  if (type === 'vida') return { type, title: 'Coração Ancestral', desc: '+25 de vida máxima e cura total.', icon: 'heart', tag: 'Vida' };
  const b = BOONS[key];
  if (b.slot) { const a = pwDef(pl, pwOf(pl, b.slot)); return { type, key, title: `${b.n}: ${a.n}`, desc: `Recarga do slot ${KEYN[b.slot]} 20% menor.`, icon: a.icon, tag: 'Bênção de poder' }; }
  return { type, key, title: b.n, desc: b.d, icon: b.icon, tag: 'Bênção' };
}
function skipOpt(pl) { const k = pl.input === 'kb' ? 'Esc' : pl.input === 'kb2' ? 'Backspace' : 'B'; return { type: 'skip', title: S.shopReturn ? 'Não pegar nada' : 'Deixar no baú', desc: `Não pegar nada agora. Tecla ${k}.`, icon: 'arrow', tag: 'Recusar', out: true }; }
function refuse(c) { const i = c.opts.findIndex(o => o.type === 'skip' || o.type === 'keep'); if (i >= 0) choose(c, i); }
function weaponOpts(pl) { if (pl.tier === 1) return BRANCH_KEYS.map(k => opt(pl, 'branch', k)); if (pl.tier < 3) return [opt(pl, 'tier')]; return []; }
function weaponOffer(pl, type, source, chestRarity) {
  const item = createWeapon(type, source, Math.random, chestRarity?.weaponWeights);
  const stats = weaponStats(pl, item);
  const affixes = item.affixes.map(key => WEAPON_AFFIXES[key].name);
  return {type:'weapon', item, title:stats.n, icon:ARSENAL[type].icon, tag:WEAPON_RARITIES[item.rarity].name,
    desc:weaponStatLine(stats) + ' · ' + stats.d + (affixes.length ? ' · ' + affixes.join(', ') : '')};
}
function makeOptions(pl, kind, source = 'chest', rarity) {
  const mods = n => {
    const pool=shuffle(modPool(pl));
    const picks=new Set();
    const classic=pool.find(k=>!MODS[k].trigger);
    if(classic) picks.add(classic);
    const available=k=>!['q','e','r'].includes(MODS[k].trigger) || pwOf(pl,MODS[k].trigger);
    const companions=new Set(Object.values(fusionPairs).filter(pair=>pair.some(k=>hasMod(pl,k))).flat());
    const linked=pool.find(k=>MODS[k].trigger && available(k) && companions.has(k) && !hasMod(pl,k));
    const fresh=pool.find(k=>MODS[k].trigger && available(k) && !hasMod(pl,k));
    if(linked || fresh) picks.add(linked || fresh);
    for(const k of pool.filter(available)){if(picks.size>=n)break;picks.add(k);}
    return [...picks].slice(0,n).map(k=>opt(pl,'mod',k));
  }, boons = n => shuffle(boonPool(pl)).slice(0, n).map(k => opt(pl, 'boon', k));
  if (rarity) {
    const {limit} = rarity;
    if (kind === 'especial') return shuffle(freePowers(pl, true)).slice(0,limit).map(id => opt(pl,'pw',id));
    if (kind === 'runa' || kind === 'reliquia') return mods(limit);
    if (kind === 'arma') {
      const upgrade = source === 'monster' ? [] : shuffle(weaponOpts(pl)).slice(0,1);
      const count = source === 'monster' ? 1 : limit - upgrade.length;
      return [...shuffle(Object.keys(ARSENAL)).slice(0,count).map(type => weaponOffer(pl,type,source,rarity)), ...upgrade];
    }
    if (kind === 'vida') return [opt(pl,'vida')];
  }
  let o = [];
  if (kind === 'arma') {
    const count = source === 'monster' ? 1 : 2;
    o = shuffle(Object.keys(ARSENAL)).slice(0, count).map(type => weaponOffer(pl, type, source));
    if (source !== 'monster') o.push(...weaponOpts(pl));
  }
  else if (kind === 'runa') o = mods(3);
  else if (kind === 'vida') o = [opt(pl, 'vida')];
  else if (kind === 'poder') {
    const nrm = shuffle(freePowers(pl, false)), spc = shuffle(freePowers(pl, true)), emptyR = !pwOf(pl, 'r'), emptyN = !pwOf(pl, 'q') || !pwOf(pl, 'e');
    const pick = emptyR && !emptyN ? [spc[0], nrm[0], spc[1] || nrm[1]] : [nrm[0], spc[0], nrm[1] || spc[1]];
    o = pick.filter(Boolean).slice(0, 3).map(k => opt(pl, 'pw', k));
  } else { o.push(...mods(2)); } // relíquia: runas e bênçãos, nunca arma (arma só no baú de arma)
  if (source !== 'monster' && o.length < (kind === 'arma' || kind === 'runa' || kind === 'reliquia' ? 3 : 1)) o.push(...boons(3 - o.length).filter(b => !o.some(x => x.key === b.key)));
  return o.length ? o : [opt(pl, 'vida')];
}
function startChoice(kind, only, source = 'chest', rarity) {
  const R = REWARDS[kind];
  CHO = { kind, list: only ? only.map(o => ({ pl: o.pl, opts: o.opts, sel: 0, done: false })) : players.map(pl => ({ pl, opts: makeOptions(pl, kind, source, rarity), sel: 0, done: false })) };
  /* a primeira opção é sempre não pegar nada; o cursor começa na primeira recompensa */
  for (const c of CHO.list) { c.opts = [skipOpt(c.pl), ...c.opts.filter(o => o.type !== 'skip')]; c.sel = c.opts.length > 1 ? 1 : 0; }
  S.mode = 'choice'; mouseL = mouseR = false; for (const k in keys) keys[k] = false;
  $('#chT').textContent = rarity ? R.n + ' · ' + rarity.name : R.n;
  $('#chP').textContent = CHO.list.every(c => c.opts.length === 1) ? 'Você já tem os poderes disponíveis neste baú.' : 'Cada herói escolhe a sua recompensa. A ficha ao lado mostra o que você já tem.';
  const tips = [];
  if (players.some(p => p.input === 'kb')) tips.push('J1: clique, números, ou W S e Enter · Esc deixa no baú');
  if (players.some(p => p.input === 'kb2')) tips.push('J2: setas e . · Backspace deixa no baú');
  if (players.some(p => typeof p.input === 'number')) tips.push('Controle: direcional e A · B deixa no baú');
  $('#chH').textContent = tips.join(' · ');
  renderChoice();
  $('#choice').classList.remove('hide');
}
function renderChoice() {
  $('#chG').innerHTML = CHO.list.map((c, pi) => `<div class="cpanel${c.done ? ' done' : ''}" style="--pc:${c.pl.css}">
    <div class="ccol">
      <div class="chead"><div class="portrait">${svgI('sword')}</div><div><b>${ADVENTURER.name}</b><br><span>${weaponOf(c.pl).n} · ${'◆'.repeat(c.pl.tier)}${'◇'.repeat(3 - c.pl.tier)}</span></div></div>
      ${c.stage ? `<div class="cstage">${c.stage}</div>` : ''}
      <div class="copts">${c.opts.map((o, i) => `<button class="copt${i === c.sel ? ' sel' : ''}${o.sp ? ' spx' : ''}${o.out ? ' out' : ''}" data-p="${pi}" data-i="${i}"${o.type === 'skip' ? ' style="order:1"' : ''}>${svgI(o.icon)}<span class="txt"><span class="tg">${o.tag}</span><b>${o.title}</b><small>${o.desc}</small></span></button>`).join('')}</div>
      <div class="cdone">Escolhido! Esperando os outros...</div>
    </div>
    <div class="csheet">${sheetHTML(c.pl, true)}</div></div>`).join('');
}
function applyOpt(pl, o) {
  pl.boons = pl.boons || [];
  if (o.type === 'weapon') {
    pl.weapons.push(o.item);
    equipWeapon(pl, o.item);
  }
  else if (o.type === 'branch') { pl.branch = o.key; pl.tier = 2; armaBoost(pl); setWeapon(pl); floatText(pl.pos.x, 2.8, pl.pos.z, weaponOf(pl).n + '!', '#ffd27a', 'big'); }
  else if (o.type === 'tier') { pl.tier++; armaBoost(pl); setWeapon(pl); floatText(pl.pos.x, 2.8, pl.pos.z, weaponOf(pl).n + '!', '#ffd27a', 'big'); }
  else if (o.type === 'mod') takeRune(pl,o.key);
  else if (o.type === 'pw') {
    const a = pwDef(pl, o.key), slots = a.sp ? ['r'] : ['q', 'e'], empty = slots.find(s => !pwOf(pl, s));
    if (empty) { equipPower(pl, empty, o.key); floatText(pl.pos.x, 2.8, pl.pos.z, `${keyLabel(pl, empty)}: ${a.n}!`, '#8fb0ff', 'big'); }
    else return { stage: `${a.sp ? 'Seu slot especial (R) está ocupado' : 'Seus slots normais (Q e E) estão ocupados'}. Qual poder sai para entrar <b>${a.n}</b>?`,
      opts: [...slots.map(s => { const cur = pwDef(pl, pwOf(pl, s)); return { type: 'swap', slot: s, key: o.key, title: `Trocar ${keyLabel(pl, s)}: ${cur.n}`, desc: `Sai ${cur.n}. Entra ${a.n}. A bênção de recarga do slot continua.`, icon: cur.icon, tag: `Slot ${KEYN[s]} · ${s === 'r' ? 'especial' : 'normal'}`, out: true, sp: s === 'r' }; }),
        { type: 'keep', title: 'Manter os poderes atuais', desc: 'O poder novo fica no baú. Você recebe um pouco de ouro.', icon: 'gem', tag: 'Recusar' }] };
  }
  else if (o.type === 'swap') { equipPower(pl, o.slot, o.key); pl.cd[o.slot] = 0; floatText(pl.pos.x, 2.8, pl.pos.z, `${keyLabel(pl, o.slot)}: ${pwDef(pl, o.key).n}!`, '#8fb0ff', 'big'); }
  else if (o.type === 'keep' || o.type === 'skip') { const g = 5 + lvlOf(); S.gold += g; floatText(pl.pos.x, 2.8, pl.pos.z, `+${g} ouro`, '#ffd04a'); return null; }
  else if (o.type === 'vida') { pl.maxHp += 25; pl.hp = pl.maxHp; }
  else if (o.type === 'boon') {
    const b = BOONS[o.key]; pl.boons.push(o.key);
    if (b.slot) pl.cdMul[b.slot] *= 0.8;
    else if (o.key === 'vigor') { pl.maxHp += 30; pl.hp = pl.maxHp; }
    else if (o.key === 'velo') pl.speed *= 1.1;
    else if (o.key === 'escudo') pl.shieldCost *= 0.7;
    else if (o.key === 'esquiva') pl.dashCd *= 0.7;
  }
  emit(pl.pos.x, 1, pl.pos.z, REWARDS[CHO.kind].col, 30, { speed: 3, up: 4, life: 0.8, size: 0.6 });
  checkNewSyn(pl);
  return null;
}
function choose(c, i) {
  if (!CHO || c.done || !c.opts[i]) return;
  c.sel = i; const r = applyOpt(c.pl, c.opts[i]);
  if (r) { c.stage = r.stage; c.opts = r.opts; c.sel = 0; renderChoice(); return; }
  c.done = true; c.stage = null;
  if (CHO.list.every(x => x.done)) { CHO = null; $('#choice').classList.add('hide'); S.mode = 'play'; buildHUD(); }
  else renderChoice();
}
function choiceKey(e) {
  if (!CHO) return;
  const k2 = CHO.list.some(c => c.pl.input === 'kb2'), a = CHO.list.find(c => c.pl.input === 'kb' && !c.done), b = CHO.list.find(c => c.pl.input === 'kb2' && !c.done);
  const mv = (c, d) => { c.sel = (c.sel + d + c.opts.length) % c.opts.length; renderChoice(); };
  if (a && e.code === 'Escape') return refuse(a);
  if (b && e.code === 'Backspace') return refuse(b);
  if (a) {
    if (/^Digit[1-6]$/.test(e.code)) return choose(a, +e.code.slice(-1) - 1);
    if (e.code === 'KeyW' || (!k2 && e.code === 'ArrowUp')) return mv(a, -1);
    if (e.code === 'KeyS' || (!k2 && e.code === 'ArrowDown')) return mv(a, 1);
    if (e.code === 'Enter' || e.code === 'Space') return choose(a, a.sel);
  }
  if (b) {
    if (e.code === 'ArrowUp') return mv(b, -1);
    if (e.code === 'ArrowDown') return mv(b, 1);
    if (e.code === 'Period' || e.code === 'NumpadEnter' || e.code === 'NumpadDecimal') return choose(b, b.sel);
  }
}
function choicePads() {
  if (!CHO) return;
  for (const c of CHO.list) {
    if (c.done || typeof c.pl.input !== 'number') continue;
    const st = padState[c.pl.input]; if (!st) continue;
    const n = c.opts.length;
    if (st.pressed.has(12) || st.pressed.has(14) || st.flickYNew === -1) { c.sel = (c.sel + n - 1) % n; renderChoice(); }
    else if (st.pressed.has(13) || st.pressed.has(15) || st.flickYNew === 1) { c.sel = (c.sel + 1) % n; renderChoice(); }
    if (st.pressed.has(1)) { refuse(c); if (!CHO) return; continue; }
    if (st.pressed.has(0)) { choose(c, c.sel); if (!CHO) return; }
  }
}
$('#chG').addEventListener('click', ev => { const b = ev.target.closest('.copt'); if (!b || !CHO) return; const c = CHO.list[+b.dataset.p]; if (c) choose(c, +b.dataset.i); });

