const ADVENTURER = {name:'Aventureiro',title:'Viajante da cripta',hp:120,speed:7};
const SHARED_POWERS = {q:'corte', e:'salto', r:'lamina'};
const ARSENAL = {
  sword: {
    model:'sword_A', icon:'sword', kind:'melee', profile:'nyra', abilities:SHARED_POWERS, tree:true,
    base:{n:'Espada de viagem',d:'Corte frontal equilibrado.',dmg:12,cd:0.36,reach:2.8,crit:0.05,critMult:1.65},
    basic(pl) {
      if (pl.tier > 1) return CAST.nyra.basic();
      swingWeapon(pl, 0.95, 0.6);
    }
  },
  dagger: {
    model:'dagger_B', icon:'sword', kind:'melee', profile:'nyra', abilities:SHARED_POWERS,
    base:{n:'Adaga do batedor',d:'Golpes rápidos. O terceiro corte causa 50% mais dano.',dmg:8,cd:0.24,reach:1.75,crit:0.13,critMult:1.8},
    basic(pl) {
      pl.combo = (pl.combo + 1) % 3;
      swingWeapon(pl, 0.72, 0.18, pl.combo === 0 ? 1.5 : 1);
    }
  },
  hammer: {
    model:'hammer_A', icon:'hammer', kind:'melee', profile:'nyra', abilities:SHARED_POWERS,
    base:{n:'Martelo do guardião',d:'Golpe lento e amplo que empurra inimigos. O terceiro golpe amplia o arco.',dmg:25,cd:0.73,reach:3.3,crit:0.04,critMult:2.1},
    basic(pl) {
      pl.combo = (pl.combo + 1) % 3;
      swingWeapon(pl, pl.combo === 0 ? 1.85 : 1.2, pl.combo === 0 ? 2.8 : 1.55);
    }
  },
  bow: {
    model:'bow_A_withString', icon:'bow', kind:'ranged', profile:'nyra', abilities:SHARED_POWERS,
    base:{n:'Arco de caça',d:'Dispara à distância. A terceira flecha atravessa um inimigo.',dmg:13,cd:0.51,reach:17,crit:0.08,critMult:1.75},
    basic(pl) {
      const W = weaponOf(pl), [dx, dz] = aimDir(), speed = 28;
      pl.combo = (pl.combo + 1) % 3;
      fireBasic({speed, dmg:W.dmg, life:(W.reach - 0.8) / speed, arrow:true, size:0.14,
        color:0xffdf9a, pierce:pl.combo === 0 ? 1 : 0}, dx, dz);
      pl.castT = 0.12;
    }
  }
};
const WEAPON_RARITIES = {
  common:    {name:'Comum',    weight:52, affixes:0, bonus:0},
  uncommon:  {name:'Incomum',  weight:28, affixes:1, bonus:0.04},
  rare:      {name:'Rara',     weight:13, affixes:2, bonus:0.08},
  epic:      {name:'Épica',    weight:6,  affixes:3, bonus:0.13},
  legendary: {name:'Lendária', weight:1,  affixes:4, bonus:0.18}
};
const WEAPON_AFFIXES = {
  damage: {name:'Potência', value:0.10},
  speed: {name:'Agilidade', value:0.09},
  reach: {name:'Alcance', value:0.10},
  crit: {name:'Precisão', value:0.045},
  critMult: {name:'Impacto crítico', value:0.18}
};
function createWeapon(type = 'sword', source = null, rng = Math.random, rarityWeights) {
  if (!Object.hasOwn(ARSENAL, type)) throw Error('Tipo de arma desconhecido: ' + type);
  if (!source) return {type, rarity:'common', modifiers:{}, dropSource:null};
  const rarities = Object.entries(WEAPON_RARITIES);
  const weighted = rarities.map(([key, entry]) => [key, rarityWeights?.[key] ?? entry.weight]);
  let step = rng() * weighted.reduce((sum, [, weight]) => sum + weight, 0);
  const [rarity] = weighted.find(([, weight]) => (step -= weight) < 0) || weighted.at(-1);
  const config = WEAPON_RARITIES[rarity];
  const pool = Object.keys(WEAPON_AFFIXES);
  const modifiers = {damage:(rng() - 0.5) * 0.14 + config.bonus, speed:(rng() - 0.5) * 0.10};
  const affixes = [];
  for (let i = 0; i < config.affixes; i++) {
    const [key] = pool.splice(Math.floor(rng() * pool.length), 1);
    modifiers[key] = (modifiers[key] || 0) + WEAPON_AFFIXES[key].value * (0.8 + rng() * 0.4);
    affixes.push(key);
  }
  return {type, rarity, modifiers, affixes, dropSource:source};
}
const equippedType = pl => ARSENAL[pl.weapon.type];
const weaponProfile = pl => equippedType(pl).profile;
function weaponStats(pl, item = pl.weapon) {
  const type = ARSENAL[item.type], base = type.base;
  const tier = type.tree && pl.tier > 1 ? WEAPON_TREE[type.profile].br[pl.branch || 'a'].tiers[Math.min(pl.tier, 3) - 2] : base;
  const mods = item.modifiers || {};
  const upgrade = type.tree ? 1 : 1 + (pl.tier - 1) * 0.16;
  const damageScale = upgrade * (1 + (mods.damage || 0));
  return {...tier,
    dmg:Math.round(tier.dmg * damageScale * 10) / 10,
    third:tier.third == null ? undefined : Math.round(tier.third * damageScale * 10) / 10,
    cd:tier.cd / (1 + (mods.speed || 0)),
    reach:(tier.reach ?? (tier.wave ? 3.3 : tier === base ? base.reach : 3.0)) * (1 + (mods.reach || 0)),
    crit:base.crit + (mods.crit || 0),
    critMult:base.critMult + (mods.critMult || 0)
  };
}
function swingWeapon(pl, arc, knock, damageScale = 1) {
  const W = weaponOf(pl);
  meleeWeapon(W.reach, arc, () => W.dmg * damageScale, {knock});
  pl.punch = 0.14;
  pl.punchSide = 1 - pl.punchSide;
}
function equipWeapon(pl, item) {
  if (!pl.weapons.includes(item)) return;
  pl.weapon = item;
  pl.combo = 0;
  setWeapon(pl);
  buildHUD();
}
function equippedBasic(pl) {
  return equippedType(pl).basic(pl);
}
function weaponStatLine(stats) {
  return `${stats.dmg} dano · ${(1 / stats.cd).toFixed(2)} atq/s · ${stats.reach.toFixed(1)} alcance · ${(stats.crit * 100).toFixed(1)}% crítico ×${stats.critMult.toFixed(2)}`;
}
