const WEAPONS = {
  kael: { cat: 'Magia', kind: 'ranged', tiers: [
    { n: 'Cajado de Aprendiz', d: 'Bola de fogo que deixa o alvo queimando.', dmg: 11, cd: 0.3 },
    { n: 'Cajado Rúnico', d: 'Bola de fogo rúnica, maior, que explode em área.', dmg: 14, cd: 0.28, splash: 1.8 },
    { n: 'Cajado do Arquimago', d: 'Duas bolas de fogo gêmeas com explosão ainda maior.', dmg: 16, cd: 0.27, splash: 2.4, twin: true }] },
  nyra: { cat: 'Espada', kind: 'melee', tiers: [
    { n: 'Espada de Luz', d: 'Combo de três cortes; o último atordoa e solta uma lâmina de luz.', dmg: 12, third: 19, cd: 0.26 },
    { n: 'Espada Tesla', d: 'Cortes mais fortes; o último dispara raios em cadeia.', dmg: 14, third: 23, cd: 0.25, chain: true },
    { n: 'Espada da Tempestade', d: 'Cortes em cadeia de raios por até 5 inimigos.', dmg: 16, third: 27, cd: 0.24, chain: true, flame: true }] },
  lira: { cat: 'Arco', kind: 'ranged', tiers: [
    { n: 'Arco de Caça', d: 'Flecha de luz que atravessa um inimigo.', dmg: 14, cd: 0.4, pierce: 1 },
    { n: 'Arco Lunar', d: 'Flechas mais rápidas e fortes que atravessam dois inimigos.', dmg: 13, cd: 0.3, pierce: 2 },
    { n: 'Arco Estelar', d: 'Três flechas estelares em leque a cada disparo.', dmg: 14, cd: 0.29, pierce: 2, spread: true }] },
  toran: { cat: 'Martelo', kind: 'melee', tiers: [
    { n: 'Martelo de Ferro', d: 'Golpe largo; o terceiro congela em volta.', dmg: 20, third: 28, cd: 0.55 },
    { n: 'Martelo Rúnico', d: 'Golpes mais fortes; o terceiro congela uma área bem maior.', dmg: 25, third: 34, cd: 0.5, bigFreeze: true },
    { n: 'Martelo do Trovão', d: 'O terceiro golpe também chama um raio dos céus.', dmg: 30, third: 42, cd: 0.47, bigFreeze: true, thunder: true }] }
};
const MODS = {
  fortaleza: { n: 'Selo da Fortaleza', d: 'O escudo de Kael absorve 75% do dano em guarda, em vez de 40%.', icon: 'shield', hero: 'kael' },
  espelho: { n: 'Espelho do Véu', d: 'Uma defesa no instante do impacto devolve 125% do dano do projétil, em vez de 45%.', icon: 'moon', hero: 'kael' },
  prisma: { n: 'Prisma Partido', d: 'Ao refletir, dispara dois fragmentos laterais com 35% do dano devolvido cada. Combina com Espelho do Véu.', icon: 'multi', hero: 'kael' },
  vigilia: { n: 'Vigília Arcana', d: 'Amplia a janela para refletir projéteis de 0,3 para 0,6 segundo após erguer o escudo.', icon: 'star', hero: 'kael' },
  fogo: { n: 'Runa de Fogo', d: 'Seus ataques básicos deixam o alvo queimando.', icon: 'fire', no: 'kael' },
  gelo: { n: 'Runa de Gelo', d: 'Ataques básicos congelam e deixam os inimigos lentos.', icon: 'ice' },
  raio: { n: 'Runa do Trovão', d: '13% de chance de um raio saltar para 2 inimigos próximos.', icon: 'bolt' },
  arcano: { n: 'Runa Arcana', d: 'Ataques marcam com magia arcana. Com outro elemento, causa uma Ruptura (no máximo a cada 2,6 s por inimigo).', icon: 'moon', no: 'lira' },
  perfura: { n: 'Perfuração', d: 'Seus projéteis atravessam mais 1 inimigo.', icon: 'arrow', only: 'ranged' },
  ricochete: { n: 'Ricochete', d: 'Seus projéteis quicam para outro inimigo próximo.', icon: 'ricochet', only: 'ranged' },
  multi: { n: 'Disparo Múltiplo', d: 'Mais 2 projéteis em leque a cada ataque (30% do dano).', icon: 'multi', only: 'ranged' },
  alcance: { n: 'Golpe Amplo', d: 'Golpes corpo a corpo alcançam 25% mais longe e mais largo.', icon: 'wide', only: 'melee' },
  eco: { n: 'Onda de Choque', d: 'Todo golpe solta uma onda curta (30% do dano) que atravessa os inimigos.', icon: 'wave', only: 'melee' },
  furia: { n: 'Fúria', d: 'Seu ataque básico fica 10% mais rápido.', icon: 'dash' },
  vampiro: { n: 'Vampirismo', d: 'Cada acerto do ataque básico recupera 1 de vida (até 3 por segundo).', icon: 'heart' },
  critico: { n: 'Golpe Crítico', d: 'Soma 10 pontos percentuais à chance de crítico e garante multiplicador de pelo menos ×2.', icon: 'star' }
};
const runeTriggers = {
  dash:['da Travessia','Ao iniciar uma esquiva',5],
  block:['da Guarda','Ao bloquear um golpe',5],
  wound:['da Cicatriz','Ao perder vida por um golpe',6],
  q:['da Primeira Chave','Ao lançar o poder Q',5],
  e:['da Segunda Chave','Ao lançar o poder E',5],
  r:['do Zênite','Ao lançar o especial R',8],
  third:['do Compasso','A cada terceiro acerto básico',4],
  kill:['da Ceifa','Ao abater com o impacto de um ataque básico',5],
  opening:['da Emboscada','Ao acertar com o básico um alvo que estava com a vida cheia',5],
  finisher:['do Ocaso','Ao acertar com o básico um alvo que já estava abaixo de 35% da vida',5],
  lastStand:['da Última Luz','Ao acertar um básico enquanto estiver abaixo de 40% da vida',5],
  hunt:['da Caçada','Ao acertar um básico em um chefe ou elite',5]
};
const runeSeals = {
  ember:['Brasa','fire','queima os inimigos próximos por 3 s',0xff8848],
  frost:['Geada','ice','resfria os inimigos próximos por 2 s',0x8cdeff],
  spark:['Centelha','bolt','eletrifica os inimigos próximos por 2 s',0xffd365],
  void:['Sigilo','moon','aplica magia arcana nos inimigos próximos por 2 s',0xc797ff],
  bell:['Sino','hammer','atordoa os inimigos próximos por 0,55 s',0xefc97b],
  gust:['Rajada','wave','empurra inimigos próximos para longe do centro',0xa3e6d4],
  gravity:['Gravidade','vortex','puxa inimigos próximos para o centro',0xb69aff],
  spear:['Lança','arrow','causa 14 de dano ao inimigo próximo com mais vida atual',0xffd89b],
  brand:['Estigma','star','marca por 3 s o inimigo próximo com mais vida, ampliando o dano recebido',0xe5aaff],
  remedy:['Bálsamo','heart','recupera 4 de sua vida',0x9bedae],
  breath:['Fôlego','bolt','recupera 12 de energia',0x8ac9ff],
  aegis:['Égide','shield','concede 5 de barreira, até 15 acumulados por este efeito',0x9cbaff],
  stride:['Pluma','dash','aumenta sua velocidade em 18% por 2,2 s',0xb1f4df],
  hourglass:['Ampulheta','book','reduz em 0,8 s a maior recarga restante entre Q e E',0xe1bdff],
  step:['Espora','boots','reduz em 0,65 s a recarga atual da esquiva',0xf3cd96],
  beacon:['Farol','star','cura em 5 o herói com menor percentual de vida a até 7 unidades de você, incluindo você',0xffd989]
};
for (const [trigger,[suffix,event,cooldown]] of Object.entries(runeTriggers)) {
  for (const [seal,[name,icon,effect]] of Object.entries(runeSeals)) {
    const offensive=['ember','frost','spark','void','bell','gust','gravity','spear','brand'].includes(seal);
    const location=offensive ? (['third','kill','opening','finisher','lastStand','hunt'].includes(trigger) ? ' Raio de 3,5 em torno do alvo.' : ' Raio de 3,5 em torno do herói.') : '';
    MODS[seal+'_'+trigger]={n:name+' '+suffix,icon,trigger,seal,offensive,d:event+', '+effect+'.'+location+' Recarga: '+cooldown+' s.'};
  }
}
function invokeRuneEvent(pl,trigger,origin=pl.pos) {
  if(pl.dead || !pl.mods.length) return;
  if(pl.runeIndex?.list!==pl.mods || pl.runeIndex.count!==pl.mods.length){
    const byEvent={};
    for(const key of pl.mods){const event=MODS[key]?.trigger;if(event)(byEvent[event]??=[]).push(key);}
    pl.runeIndex={list:pl.mods,count:pl.mods.length,byEvent};
  }
  const active=pl.runeIndex.byEvent[trigger];
  if(!active) return;
  if(trigger==='third'){
    pl.runeBeat=((pl.runeBeat || 0)+1)%3;
    if(pl.runeBeat) return;
  }
  pl.runeTimers ??= {};
  if((pl.runeTimers[trigger] || 0)>S.clock) return;
  pl.runeTimers[trigger]=S.clock+runeTriggers[trigger][2];
  const nearby=active.some(key=>MODS[key].offensive) ? enemies.filter(e=>!e.dead && !(e.inv>0) && e.spawnT<=0 && d2(e.pos,origin)<=(3.5+e.r)**2) : [];
  const strongest=()=>nearby.reduce((best,e)=>!e.dead && (!best || e.hp>best.hp) ? e : best,null);
  const status={ember:'burn',frost:'chill',spark:'shock',void:'arcane',bell:'stun'};
  let areaColor=0, heroColor=0;
  for(const key of active){
    const {seal,offensive}=MODS[key];
    if(offensive) areaColor=runeSeals[seal][3]; else heroColor=runeSeals[seal][3];
    if(status[seal]){
      const duration=seal==='bell' ? .55 : seal==='ember' ? 3 : 2;
      for(const e of nearby) if(!e.dead) applyStatus(e,status[seal],duration);
      continue;
    }
    switch(seal){
      case 'gust': case 'gravity':
        for(const e of nearby){
          if(e.dead || isBoss(e)) continue;
          const dx=e.pos.x-origin.x,dz=e.pos.z-origin.z,len=Math.hypot(dx,dz);
          if(len>.01){const force=(seal==='gust' ? 7 : -6)/len;e.kb.x+=dx*force;e.kb.z+=dz*force;}
        }
        break;
      case 'spear': {const e=strongest();if(e) hurtEnemy(e,14,{color:'#ffdf93',from:origin});break;}
      case 'brand': {const e=strongest();if(e) markEnemy(e,3,pl);break;}
      case 'remedy': pl.hp=Math.min(pl.maxHp,pl.hp+4);break;
      case 'breath': pl.energy=Math.min(100,pl.energy+12);break;
      case 'aegis': pl.barrier=Math.max(pl.barrier||0,Math.min(15,(pl.barrier||0)+5));break;
      case 'stride': pl.runeHasteUntil=S.clock+2.2;break;
      case 'hourglass': {const slot=pl.cd.q>=pl.cd.e?'q':'e';pl.cd[slot]=Math.max(0,pl.cd[slot]-.8);break;}
      case 'step': pl.cd.dash=Math.max(0,pl.cd.dash-.65);break;
      case 'beacon': {
        let target=pl;
        for(const ally of players) if(!ally.dead && d2(pl.pos,ally.pos)<=49 && ally.hp/ally.maxHp<target.hp/target.maxHp) target=ally;
        target.hp=Math.min(target.maxHp,target.hp+5);break;
      }
    }
  }
  if(active.includes('ember_'+trigger) && active.includes('gust_'+trigger)){
    for(const e of nearby) if(!e.dead) hurtEnemy(e,8,{from:origin,color:'#ffab65'});
  }
  if(active.includes('frost_'+trigger) && active.includes('aegis_'+trigger) && nearby.length){
    pl.barrier=Math.max(pl.barrier||0,Math.min(19,(pl.barrier||0)+Math.min(2,nearby.length)*2));
  }
  if(active.includes('spark_'+trigger) && active.includes('gravity_'+trigger)){
    const first=strongest();if(first) chainFrom(first,2,6);
  }
  if(areaColor) ringFx(origin.x,origin.z,areaColor,3.5,.32);
  if(heroColor) ringFx(pl.pos.x,pl.pos.z,heroColor,.9,.28);
}
const BOONS = {
  cdq: { n: 'Domínio', slot: 'q', d: 'Recarga 25% menor.' },
  cde: { n: 'Domínio', slot: 'e', d: 'Recarga 25% menor.' },
  cdr: { n: 'Domínio', slot: 'r', d: 'Recarga 25% menor.' },
  vigor: { n: 'Vigor', d: '+30 de vida máxima e cura total.', icon: 'heart' },
  velo: { n: 'Passos Leves', d: 'Você anda 12% mais rápido.', icon: 'boots' },
  escudo: { n: 'Escudo Rúnico', d: 'O escudo gasta 35% menos energia.', icon: 'shield' },
  esquiva: { n: 'Reflexos', d: 'Recarga da esquiva 35% menor.', icon: 'dash' }
};
const CHEST_RARITIES = {
  common: {name:'Comum', limit:2, weight:80, weaponWeights:{common:52, uncommon:28, rare:13, epic:6, legendary:1}, trim:0x9c8875},
  rare: {name:'Raro', limit:3, weight:19, weaponWeights:{common:14, uncommon:28, rare:34, epic:18, legendary:6}, trim:0x78c3ff},
  legendary: {name:'Lendário', limit:4, weight:1, weaponWeights:{common:0, uncommon:5, rare:30, epic:40, legendary:25}, trim:0xffd16c}
};
function rollChestRarity() {
  let roll = Math.random() * 100;
  return Object.values(CHEST_RARITIES).find(rarity => (roll -= rarity.weight) < 0);
}
const REWARDS = {
  especial: {n:'Baú de Poder Especial', label:'ESPECIAL', icon:'star', col:0x659fff, css:'#8fb0ff'},
  arma: { n: 'Baú de Arma', label: 'ARMA', icon: 'sword', col: 0xffd27a, css: '#ffd27a', hint: 'Abra o baú: sua arma evolui.' },
  runa: { n: 'Baú de Runa', label: 'RUNA', icon: 'rune', col: 0xc37bff, css: '#d29bff', hint: 'Abra o baú e escolha uma runa para a sua arma.' },
  vida: { n: 'Coração Ancestral', label: 'VIDA', icon: 'heart', col: 0xff5a7a, css: '#ff7a90', hint: 'Abra o baú: mais vida máxima e cura total.' },
  poder: { n: 'Grimório', label: 'PODER', icon: 'book', col: 0x5a8aff, css: '#8fb0ff', hint: 'Abra o baú: escolha um poder novo para Q, E ou R.' },
  trancada: { n: 'Porta trancada', label: 'TRANCADA', icon: 'lock', col: 0xff9a4a, css: '#ffb060', hint: '' },
  chave: { n: 'Chave do chefão', label: 'CHAVE', icon: 'lock', col: 0xffd04a, css: '#ffd04a', hint: '' },
  mist: { n: 'Baú fechado', label: '?', icon: 'lock', col: 0xc8b898, css: '#d8c8a8', hint: 'Abra o baú para ver o que tem dentro.' },
  reliquia: { n: 'Relíquia do Chefão', label: 'RELÍQUIA', icon: 'gem', col: 0xffe14a, css: '#ffe14a', hint: 'Abra o baú do chefão e escolha uma relíquia.' }
};

