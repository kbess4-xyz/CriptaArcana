/* ---------- HUD e minimapa ---------- */
const SLOTS = ['basic', 'q', 'e', 'r', 'dash', 'shield'];
const KEY_KB = { basic: 'Clique', q: 'Q', e: 'E', r: 'R', dash: 'Espaço', shield: 'Dir' };
const KEY_KB2 = { basic: '.', q: 'K', e: 'L', r: 'Ç', dash: ',', shield: ';' };
const KEY_PAD = { basic: 'RT', q: 'X', e: 'Y', r: 'B', dash: 'A', shield: 'LT' };
function buildHUD() {
  const solo = players.length === 1;
  $('#pls').innerHTML = players.map((pl, i) => {
    const c = ADVENTURER, keysOf = pl.input === 'kb' ? KEY_KB : pl.input === 'kb2' ? KEY_KB2 : KEY_PAD, W = wpn(pl);
    return `<div class="pl${solo ? ' solo' : ''}" id="pl-${i}" style="--pc:${pl.css}"><div class="portrait">${svgI('sword')}</div><div class="col">
      <div class="nm"><i>J${pl.slot + 1}</i><b>${c.name}</b> <span>${solo ? c.title : ''}</span></div>
      <div class="wpn"><b>${W.n}</b><span class="pips">${'◆'.repeat(pl.tier)}${'◇'.repeat(3 - pl.tier)}</span><span class="mods">${pl.mods.slice(-3).map(m => `<span title="${MODS[m].n} · ${runeRank(pl,m)}">${svgI(MODS[m].icon)}</span>`).join('')}${runeTotal(pl) ? `<small title="Total de runas · detalhes na ficha">×${runeTotal(pl)}</small>` : ''}</span></div>
      <div class="bar hp"><i></i><span></span></div><div class="bar en"><i></i></div>
      <div class="slots">${SLOTS.map(k => { const a = slotInfo(pl, k); const lock = !a.on; return `<div class="slot${lock ? ' lock' : ''}${k === 'r' ? ' sp' : ''}" data-k="${k}" title="${lock ? (k === 'r' ? 'Especial vazio: ache um Grimório' : 'Vazio: ache um Grimório') : a.n}">${svgI(a.icon)}<div class="cd"></div><span class="t"></span><span class="lk">${svgI('lock')}</span><span class="k">${keysOf[k]}</span></div>`; }).join('')}</div>
    </div></div>`;
  }).join('');
  requestAnimationFrame(() => { $('#sub').style.bottom = ($('#pls').offsetHeight + 28) + 'px'; });
  players.forEach((pl, i) => {
    const el = $('#pl-' + i), bars = el.querySelectorAll('.bar');
    pl.hud = { el, hp: bars[0].querySelector('i'), hpT: bars[0].querySelector('span'), en: bars[1].querySelector('i'), slots: {} };
    el.querySelectorAll('.slot').forEach(s => { pl.hud.slots[s.dataset.k] = { el: s, cd: s.querySelector('.cd'), t: s.querySelector('.t') }; });
  });
}
function updHUD() {
  for (const pl of players) {
    const h = pl.hud; if (!h) continue;
    h.el.classList.toggle('down', pl.dead);
    h.hp.style.width = (Math.max(0, pl.hp) / pl.maxHp * 100) + '%';
    h.hpT.textContent = pl.dead ? 'Caído: fique perto para reviver' : `${Math.max(0, Math.ceil(pl.hp))} / ${pl.maxHp}`;
    h.en.style.width = pl.energy + '%';
    for (const k of SLOTS) {
      const s = h.slots[k];
      if (k === 'shield') { s.cd.style.setProperty('--p', (100 - pl.energy) + '%'); s.el.classList.toggle('on', pl.shielding); continue; }
      const max = slotCd(pl, k), v = Math.max(0, pl.cd[k]);
      s.cd.style.setProperty('--p', (v / max * 100) + '%');
      s.t.textContent = v > 0.05 && max >= 1 ? String(Math.ceil(v)) : '';
      if (k === 'r' && weaponProfile(pl) === 'toran') s.el.classList.toggle('on', pl.storm > 0);
    }
  }
  const al = players.filter(p => !p.dead), c = centroid(al.length ? al : players), r = roomAt(c.x, c.z);
  $('#wave').textContent = `${BIOMES[S.biome].name} · ${r ? r.n : 'Corredor'}`;
  const left = enemies.filter(e => !e.dead).length + S.queue.length;
  $('#left').textContent = S.leftTxt ? S.leftTxt : S.state === 'explore' ? (S.portal ? 'Entrem no portal' : 'Explorando') : S.state === 'trans' || S.state === 'cleared' ? 'Concluída' : !S.cur ? '' : S.wave === 0 ? 'Prepare-se' : S.wave > (S.cur.waves || []).length ? `Chefão · ${left} inimigos` : `Onda ${S.wave} de ${S.cur.waves.length} · ${left} inimigos`;
  $('#kills').textContent = `Abates: ${S.kills}`;
  if (S.boss) $('#bosshp').style.width = Math.max(0, S.boss.hp / S.boss.maxHp * 100) + '%';
  const hv = Math.max(0, ...players.map(p => p.hurtV));
  const low = players.some(p => !p.dead && p.hp / p.maxHp < 0.3);
  $('#hurt').style.opacity = String(Math.max(hv * 0.8, low ? 0.25 + Math.sin(S.clock * 5) * 0.1 : 0));
  for (const e of enemies) {
    if (isBoss(e) || e.dead) continue;
    if (e.hp < e.maxHp && e.spawnT <= 0) {
      const [sx, sy, vis] = toScreen(e.pos.x, e.T.h - 0.1, e.pos.z);
      e.bar.classList.toggle('hide', !vis);
      e.bar.style.transform = `translate(${sx - 22}px,${sy}px)`; e.barI.style.width = (e.hp / e.maxHp * 100) + '%';
    }
  }
}
const mini = $('#mini'), mctx = mini.getContext('2d');
const MINI_L = { arma: 'A', runa: 'R', vida: 'V', poder: 'P', reliquia: '★', boss: '☠' };
function drawMini() {
  if (!MAP) return;
  const W = mini.width, H = mini.height, [x0, z0, x1, z1] = MAP.bounds, pad = 16;
  const sc = Math.min((W - pad * 2) / (x1 - x0), (H - pad * 2) / (z1 - z0)), ox = (W - (x1 - x0) * sc) / 2 - x0 * sc, oz = (H - (z1 - z0) * sc) / 2 - z0 * sc;
  const X = x => ox + x * sc, Z = z => oz + z * sc;
  mctx.clearRect(0, 0, W, H);
  for (const c of MAP.cors) if (c.seen) { mctx.fillStyle = '#5a4a3e'; mctx.fillRect(X(c.x), Z(c.z), c.w * sc, c.h * sc); }
  for (const r of MAP.rooms) {
    if (!r.seen) continue;
    mctx.fillStyle = r.state === 'cleared' ? '#35603e' : r.state === 'active' ? (Math.floor(S.clock * 4) % 2 ? '#c0392b' : '#8a2a20') : r.t === 'boss' || r.t === 'combat' ? '#6a3a30' : '#6a5a48';
    if(r.shape && r.shape!=='hall'){
      for(const [x,z,width] of r.floorRows) mctx.fillRect(X(x),Z(z),width*sc,sc+.2);
    }else{
    mctx.fillRect(X(r.x), Z(r.z), r.w * sc, r.h * sc);
    mctx.strokeStyle = r.visited ? 'rgba(255,226,160,.55)' : 'rgba(255,226,160,.2)'; mctx.lineWidth = 2; mctx.strokeRect(X(r.x) + 1, Z(r.z) + 1, r.w * sc - 2, r.h * sc - 2);
    }
    if(r.visited && r.category){
      const symbol={elite:'!',treasure:'◆',secret:'◆',merchant:'$',event:'?',arena:'⚔',ambush:'⚔',boss:'♛'}[r.category];
      if(symbol){mctx.fillStyle='#ffe1a1';mctx.font='bold 12px sans-serif';mctx.textAlign='center';mctx.fillText(symbol,X(r.x+r.w/2),Z(r.z+r.h/2)+4);}
    }
    const kind = null; // salas misteriosas: o mapa não mostra o conteúdo
    if (kind && r.state === 'idle') {
      const cx = X(r.x + r.w / 2), cz = Z(r.z + r.h / 2);
      mctx.fillStyle = 'rgba(10,6,14,.85)'; mctx.beginPath(); mctx.arc(cx, cz, 15, 0, TAU); mctx.fill();
      mctx.strokeStyle = kind === 'boss' ? '#ff7070' : REWARDS[kind].css; mctx.lineWidth = 3; mctx.stroke();
      mctx.fillStyle = mctx.strokeStyle; mctx.font = '800 17px Nunito, sans-serif'; mctx.textAlign = 'center'; mctx.textBaseline = 'middle'; mctx.fillText(MINI_L[kind], cx, cz + 1);
    }
  }
  for (const r of MAP.rooms) if (r.mark && r.state !== 'cleared') { mctx.strokeStyle = '#ffd27a'; mctx.lineWidth = 3; mctx.beginPath(); mctx.arc(X(r.x + r.w / 2), Z(r.z + r.h / 2), 20 + Math.sin(S.clock * 4) * 3, 0, TAU); mctx.stroke(); }
  for (const f of MAP.fountains) if (!f.used && roomAt(f.x, f.z)?.seen) { mctx.fillStyle = '#7ff0ff'; mctx.beginPath(); mctx.arc(X(f.x), Z(f.z), 6, 0, TAU); mctx.fill(); }
  for (const c of chests) if (!c.open && roomAt(c.x,c.z)?.seen) { mctx.fillStyle = REWARDS.mist.css; mctx.fillRect(X(c.x) - 6, Z(c.z) - 5, 12, 10); }
  if (S.portal) { mctx.strokeStyle = '#d29bff'; mctx.lineWidth = 3; mctx.beginPath(); mctx.arc(X(S.portal.x), Z(S.portal.z), 8 + Math.sin(S.clock * 5) * 2, 0, TAU); mctx.stroke(); }
  for (const pl of players) { mctx.fillStyle = pl.dead ? '#777' : pl.css; mctx.beginPath(); mctx.arc(X(pl.pos.x), Z(pl.pos.z), 7, 0, TAU); mctx.fill(); mctx.strokeStyle = '#000'; mctx.lineWidth = 2; mctx.stroke(); }
}

