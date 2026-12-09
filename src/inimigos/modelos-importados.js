const mobAssets = __MOB_ASSETS__;
const mobVisuals = {
  sk: ['Skeleton_Minion','Skeleton_Axe'],
  pr_guarda: ['Skeleton_Warrior','Skeleton_Blade','Skeleton_Shield_Large_A'],
  pr_besteiro: ['Skeleton_Rogue','Skeleton_Crossbow'],
  cu: ['Skeleton_Mage','Skeleton_Staff'],
  ve_vidente: ['Skeleton_Mage','Skeleton_Staff'],
  ve_lamina: ['Skeleton_Rogue','Skeleton_Blade'],
  di: ['Imp'],
  mi_kobold: ['Puglin']
};
const mobLoader = new MobLoader();
const mobCache = new Map();
function loadMobAsset(name) {
  if (!mobCache.has(name)) {
    const bytes = Uint8Array.from(atob(mobAssets[name]), c => c.charCodeAt(0));
    mobCache.set(name, mobLoader.parseAsync(bytes.buffer, ''));
  }
  return mobCache.get(name);
}
async function installMobVisual(e, specification) {
  const [name, right, left] = specification;
  const skeletal = name.startsWith('Skeleton_');
  const resources = [name,right,left,skeletal && 'Rig_Medium_General',skeletal && 'Rig_Medium_MovementBasic'];
  const [asset,weapon,shield,idleRig,walkRig] = await Promise.all(resources.map(key => key ? loadMobAsset(key) : null));
  if (!e.mesh.parent || e.dead) return;
  const figure = cloneMob(asset.scene);
  const group = new THREE.Group();
  group.add(figure);
  const bounds = new THREE.Box3().setFromObject(figure,true);
  const scale = e.T.h / Math.max(0.01,bounds.max.y - bounds.min.y);
  figure.position.y -= bounds.min.y;
  group.scale.setScalar(scale / e.baseScale);
  const attach = (equipment, joint) => {
    const bone = figure.getObjectByName(joint);
    if (equipment && bone) bone.add(equipment.scene.clone(true));
  };
  attach(weapon,'handslotr');
  attach(shield,'handslotl');
  const materials = new Map(), skeletons = new Set();
  group.traverse(part => {
    if (!part.isMesh) return;
    if (part.skeleton) skeletons.add(part.skeleton);
    const original = part.material;
    if (!materials.has(original)) materials.set(original,original.clone());
    part.material = materials.get(original);
    part.castShadow = true;
  });
  for (const child of e.mesh.children) child.visible = false;
  e.mesh.add(group);
  e.mats = [...materials.values()].filter(m => m.emissive).map(m => ({m,e:m.emissive.getHex(),i:m.emissiveIntensity}));
  const mixer = new THREE.AnimationMixer(figure);
  const action = (rig,clip) => {
    const animation = rig?.animations.find(a => a.name === clip);
    return animation && mixer.clipAction(animation).play();
  };
  const idle = action(idleRig,'Idle_A'), walk = action(walkRig,'Walking_A');
  const limbs = ['thigh_l','thigh_r','upperarm_l','upperarm_r'].map(key => figure.getObjectByName(key));
  const rest = limbs.map(bone => bone?.rotation.x || 0);
  const attackArm = figure.getObjectByName(skeletal ? 'upperarmr' : 'upperarm_r');
  const shieldArm = shield && figure.getObjectByName('upperarml');
  const attackPose = new THREE.Quaternion(), shieldPose = new THREE.Quaternion();
  let posed = false;
  let phase = 0, x = e.pos.x, z = e.pos.z;
  e.updateImportedMob = dt => {
    const distance = Math.hypot(e.pos.x-x,e.pos.z-z);
    x=e.pos.x; z=e.pos.z;
    const pace = Math.min(1,distance / Math.max(0.001,dt*1.4));
    if (posed && attackArm) attackArm.quaternion.copy(attackPose);
    if (posed && shieldArm) shieldArm.quaternion.copy(shieldPose);
    if (walk && idle) {
      walk.setEffectiveWeight(pace); idle.setEffectiveWeight(1-pace);
      mixer.update(dt);
    } else {
      phase += distance * 3;
      limbs.forEach((bone,i) => {
        if (bone) bone.rotation.x = rest[i] + Math.sin(phase) * pace * [0.36,-0.36,-0.22,0.22][i];
      });
    }
    if (attackArm) {
      attackPose.copy(attackArm.quaternion);
      if (e.wind > 0 || e.technique && !e.technique.recover) attackArm.rotateX(-0.52);
    }
    if (shieldArm) {
      shieldPose.copy(shieldArm.quaternion);
      if (e.prShT > 0) shieldArm.rotateX(-0.85);
    }
    posed = true;
  };
  e.mesh.addEventListener('removed', () => {
    mixer.stopAllAction(); mixer.uncacheRoot(figure);
    for (const material of materials.values()) material.dispose();
    for (const skeleton of skeletons) skeleton.dispose();
  });
  group.name = name;
}
