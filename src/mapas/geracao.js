function dungeonLayout(biome,seedValue) {
  if(biome.key!==DUNGEON.biome) return expandBiome(biome);
  for(let attempt=0;attempt<8;attempt++){
    const layout=generatePrison(biome,(seedValue+attempt)>>>0);
    if(connectedDungeon(layout)) return layout;
  }
  // Preserve campaign progression if future template changes invalidate the pool.
  return biome;
}
function generatePrison(biome,seedValue){
  const rng=mkRng(seedValue), pick=list=>list[Math.floor(rng()*list.length)];
  const shuffleLocal=list=>{
    const result=list.slice();
    for(let i=result.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
    return result;
  };
  const {step,passage}=DUNGEON, shift=step;
  const rooms=biome.rooms.map(r=>({...r,z:r.z-(r.id==='p0'||r.id==='p1'?0:shift)}));
  const cors=biome.cors.filter((_,i)=>i!==1).map(([x,z,w,h],i)=>[x,z-(i===0?0:shift),w,h]);
  const secretCount=DUNGEON.secrets;
  const roles=DUNGEON.roles.slice();
  const nodes=shuffleLocal(roles).map((category,i)=>{
    const [w,h]=pick(DUNGEON.templates),cx=50+(i-1)*step,cz=72-step/2;
    const fight=['arena','ambush'].includes(category);
    const roster=shuffleLocal(DUNGEON.enemies);
    const waves=fight?[{[roster[1]]:1,[roster[0]]:2}]:undefined;
    const obstacles=[[.24,.24],[.76,.24],[.24,.76],[.76,.76]].filter(()=>rng()<.65);
    const names={arena:'Arena das Correntes',ambush:'Galeria da Emboscada',exploration:'Ronda da Guarda'};
    return {id:'wing'+i,n:names[category]||DUNGEON.names[category],category,t:fight?'combat':'calm',
      shape:pick(DUNGEON.shapes),x:cx-w/2,z:cz-h/2,w,h,waves,obstacles,
      patrol:['elite','exploration'].includes(category)?roster:null,spawnSeed:Math.floor(rng()*4294967296)};
  });
  rooms.push(...nodes);
  function connect(a,b){
    const ax=a.x+a.w/2,az=a.z+a.h/2,bx=b.x+b.w/2,bz=b.z+b.h/2;
    if(ax===bx){
      const [top,bottom]=az<bz?[a,b]:[b,a];
      cors.push([ax-passage/2,top.z+top.h,passage,bottom.z-top.z-top.h]);
    }else{
      const [left,right]=ax<bx?[a,b]:[b,a];
      cors.push([left.x+left.w,az-passage/2,right.x-left.x-left.w,passage]);
    }
  }
  connect(nodes[0],nodes[1]);
  connect(nodes[1],nodes[2]);
  connect(rooms.find(r=>r.id==='p1'),nodes[1]);
  connect(nodes[nodes.length-2],rooms.find(r=>r.id==='p2'));
  for(const parent of shuffleLocal(nodes.filter((_,i)=>i%3!==1)).slice(0,secretCount)){
    const side=parent.x<32?-1:1;
    const secret={id:'cache'+parent.id,n:'Reserva Murada',category:'secret',t:'calm',w:12,h:12,
      x:parent.x+parent.w/2+side*step-6,z:parent.z+parent.h/2-6};
    rooms.push(secret);connect(parent,secret);cors[cors.length-1].push(secret.id);
  }
  const boss=rooms.find(r=>r.t==='boss');
  boss.exit={x:boss.x+boss.w/2,z:boss.z-5};
  cors.push([boss.exit.x-passage/2,boss.z-8,passage,8]);
  for(const r of rooms) if(!r.category) r.category=r.t;
  return {rooms,cors};
}

function expandBiome(biome) {
  const level = MAP_LVL[biome.key];
  if (!level) return biome;
  const rooms = biome.rooms.slice(), cors = biome.cors.slice();
  const target = 10 + Math.ceil(level / 2);
  const encounters = rooms.filter(r => r.t === 'combat' && r.waves?.length);
  if (!encounters.length) return biome;
  const occupied = rooms.concat(cors.map(([x,z,w,h]) => ({x,z,w,h})));
  const overlaps = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.z < b.z+b.h && a.z+a.h > b.z;
  const size = 16, gap = 6, door = 4;
  let added = 0;
  for (let i = 0; i < rooms.length && rooms.length < target; i++) {
    const parent = rooms[i];
    if (parent.t === 'start' || parent.t === 'boss') continue;
    const cx = Math.floor(parent.x + parent.w/2), cz = Math.floor(parent.z + parent.h/2);
    for (const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]]) {
      const x = dx < 0 ? parent.x-gap-size : dx > 0 ? parent.x+parent.w+gap : cx-size/2;
      const z = dz < 0 ? parent.z-gap-size : dz > 0 ? parent.z+parent.h+gap : cz-size/2;
      const corridor = dx
        ? {x: dx < 0 ? x+size : parent.x+parent.w, z:cz-door/2, w:gap, h:door}
        : {x:cx-door/2, z:dz < 0 ? z+size : parent.z+parent.h, w:door, h:gap};
      const room = {id:'annex'+added,n:'Galeria lateral '+(added+1),t:'combat',x,z,w:size,h:size};
      if (occupied.some(piece => overlaps(piece,room) || overlaps(piece,corridor))) continue;
      const roster = encounters[added % encounters.length].waves[0];
      room.waves = [{...roster}];
      rooms.push(room);
      cors.push([corridor.x,corridor.z,corridor.w,corridor.h]);
      occupied.push(room,corridor);
      added++;
      break;
    }
  }
  return {rooms,cors};
}
function moduleFloor(r,x,z){
  const dx=(x-r.x)/r.w-.5, dz=(z-r.z)/r.h-.5;
  switch(r.shape){
    case 'cross': return Math.abs(dx)<.28 || Math.abs(dz)<.28;
    case 'alcove': return dx>-.19 || dz>-.19;
    case 'octagon': return Math.abs(dx)+Math.abs(dz)<.78;
    default: return true;
  }
}
function connectedDungeon(layout){
  const pieces=layout.rooms.concat(layout.cors.map(([x,z,w,h])=>({x,z,w,h})));
  const left=Math.min(...pieces.map(p=>p.x))-1, top=Math.min(...pieces.map(p=>p.z))-1;
  const width=Math.max(...pieces.map(p=>p.x+p.w))-left+1;
  const height=Math.max(...pieces.map(p=>p.z+p.h))-top+1;
  const grid=new Uint8Array(width*height);
  const index=(x,z)=>(Math.floor(z)-top)*width+Math.floor(x)-left;
  for(const p of pieces){
    for(let z=p.z;z<p.z+p.h;z++) for(let x=p.x;x<p.x+p.w;x++)
      if(moduleFloor(p,x+.5,z+.5)) grid[index(x,z)]=1;
  }
  const start=layout.rooms[0],queue=new Int32Array(grid.length);
  queue[0]=index(start.x+start.w/2,start.z+start.h/2);
  grid[queue[0]]=2;
  const directions=[-1,1,-width,width];
  for(let head=0,tail=1;head<tail;head++){
    for(const d of directions){
      const next=queue[head]+d;
      if(grid[next]!==1) continue;
      grid[next]=2; queue[tail++]=next;
    }
  }
  return layout.rooms.every(r=>grid[index(r.x+r.w/2,r.z+r.h/2)]===2 &&
    (!r.exit || grid[index(r.exit.x,r.exit.z)]===2));
}
