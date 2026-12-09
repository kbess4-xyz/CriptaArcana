const ADVENTURER = {name:'Aventureiro',title:'Viajante da cripta',hp:120,speed:7};
const ARSENAL = {
  sword: {
    name:'Espada de viagem', model:'sword_A', icon:'sword', kind:'melee',
    base:{n:'Espada de viagem',d:'Corte frontal de curto alcance.',dmg:12,cd:0.36},
    reach:2.8, arc:0.95, profile:'nyra',
    abilities:{q:'corte',e:'salto',r:'lamina'},
    basic(pl,type) {
      if(pl.tier>1) return CAST[type.profile].basic();
      meleeWeapon(type.reach,type.arc,()=>weaponOf(pl).dmg,{knock:0.6});
      pl.punch=0.14; pl.punchSide=1-pl.punchSide;
    }
  }
};
function createWeapon(type='sword') {
  if (!Object.hasOwn(ARSENAL,type)) throw Error('Tipo de arma desconhecido: '+type);
  return {type,rarity:'common',modifiers:[],effects:[],dropSource:null};
}
const equippedType = pl => ARSENAL[pl.weapon.type];
const weaponProfile = pl => equippedType(pl).profile;
function equippedBasic(pl) {
  const type=equippedType(pl);
  return type.basic(pl,type);
}
