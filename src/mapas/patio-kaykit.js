const courtyardPack = __KAYKIT_COURTYARD__;
let courtyardLibrary;
function courtyardModels() {
  if (courtyardLibrary) return courtyardLibrary;
  const materials = new Map(), textures = new Map();
  function originalMaterial(doc, index) {
    const pbr = doc.materials[index].pbrMetallicRoughness;
    const image = doc.images[doc.textures[pbr.baseColorTexture.index].source].uri;
    const key = image + JSON.stringify(pbr);
    if (!materials.has(key)) {
      if (!textures.has(image)) {
        const texture = new THREE.TextureLoader().load(courtyardPack.textures[image]);
        texture.flipY = false;
        texture.colorSpace = THREE.SRGBColorSpace;
        textures.set(image,texture);
      }
      const material = new THREE.MeshStandardMaterial({map:textures.get(image),roughness:pbr.roughnessFactor ?? 1,metalness:pbr.metallicFactor ?? 1});
      keepMats.add(material);
      materials.set(key,material);
    }
    return materials.get(key);
  }
  const library = {};
  for (const [name,{doc,binary}] of Object.entries(courtyardPack.models)) {
    Object.defineProperty(library,name,{configurable:true,get(){
    const buffer = Uint8Array.from(atob(binary), c => c.charCodeAt(0)).buffer;
    function attribute(index) {
      const a = doc.accessors[index], v = doc.bufferViews[a.bufferView];
      const Type = {5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
      const size = {SCALAR:1,VEC2:2,VEC3:3}[a.type];
      const offset = (v.byteOffset || 0) + (a.byteOffset || 0);
      const stride = (v.byteStride || size*Type.BYTES_PER_ELEMENT)/Type.BYTES_PER_ELEMENT;
      if (stride !== size) return new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Type(buffer,offset,(a.count-1)*stride+size),stride),size,0);
      return new THREE.BufferAttribute(new Type(buffer,offset,a.count*size),size);
    }
    const parts = doc.nodes.map(node => {
      const primitive = doc.meshes[node.mesh].primitives[0];
      const geometry = G('kaykit_'+node.name, () => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position',attribute(primitive.attributes.POSITION));
        g.setAttribute('normal',attribute(primitive.attributes.NORMAL));
        g.setAttribute('uv',attribute(primitive.attributes.TEXCOORD_0));
        g.setIndex(attribute(primitive.indices));
        return g;
      });
      return {node,geometry,material:originalMaterial(doc,primitive.material)};
    });
    Object.defineProperty(library,name,{value:parts});
    return parts;
    }});
  }
  return courtyardLibrary = library;
}
function place(name,x,y,z,sx=1,sy=1,sz=1,angle=0) {
    const group = new THREE.Group();
    group.position.set(x,y,z); group.rotation.y=angle; group.scale.set(sx,sy,sz);
    for (const {node,geometry,material} of courtyardModels()[name]) {
      const mesh = new THREE.Mesh(geometry,material);
      if (node.translation) mesh.position.fromArray(node.translation);
      if (node.name === 'wall_doorway_door') mesh.rotation.y = Math.PI/2;
      mesh.receiveShadow=true; mesh.castShadow=name!=='floor_tile_large';
      group.add(mesh);
    }
    group.name='KayKit/'+name; roomGroup.add(group);
    return group;
  }
function buildKaykitCourtyard(M,r) {
  for(let x=r.x+2;x<r.x+r.w;x+=4) for(let z=r.z+2;z<r.z+r.h;z+=4) place('floor_tile_large',x,-0.005,z,1,0.2,1);
  for(let x=r.x+2;x<r.x+r.w;x+=4) place('wall',x,0,120.5,1,0.2);
  for(const x of [35.5,64.5]) for(let z=102;z<120;z+=4) place('wall',x,0,z,1,0.85,1,Math.PI/2);
  for(const x of [38,42,58,62]) place('wall',x,0,99.5,1,0.85);
  place('wall_doorway',50,0,99.5,3,1.1,1);
  for(const x of [43.7,56.3]) {
    place('pillar',x,0,99.5,0.84,1.1,0.84);
    place('torch_lit',x,2.7,100.17);
    M.spots.push({x,y:3.1,z:100.8,color:0xffac62,base:13,flame:false});
  }
  place('barrel_small',36,0,114); place('box_small',64,0,113);
}
