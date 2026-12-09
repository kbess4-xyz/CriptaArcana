import {readFileSync} from 'node:fs';

export function packCourtyard() {
  const models = {}, textures = {};
  const kits = [
    ['DUNGEONS','KayKit_Dungeon_Pack_1.1_FREE',['floor_tile_large','wall','wall_doorway','pillar','torch_lit','torch_mounted','shelf_small','rubble_half','barrel_small','box_small']],
    ['WEAPONS','KayKit_FantasyWeaponsBits_1.0_FREE',['staff_A','sword_A','bow_A_withString','hammer_A','spear_A','halberd','axe_B','dagger_B']]
  ];
  for (const [dir,kit,names] of kits) {
    const folder = new URL(`./${dir}/${kit}/${kit}/Assets/gltf/`,import.meta.url);
    for (const name of names) {
      const doc = JSON.parse(readFileSync(new URL(name+'.gltf',folder),'utf8'));
      const data = readFileSync(new URL(doc.buffers[0].uri,folder));
      const image = doc.images[0].uri;
      textures[image] ??= 'data:image/png;base64,'+readFileSync(new URL(image,folder)).toString('base64');
      models[name] = {doc, binary:data.toString('base64')};
    }
  }
  return JSON.stringify({models,textures});
}
