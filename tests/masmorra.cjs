const fs=require('fs'),http=require('http'),cp=require('child_process'),path=require('path');
const os=require('os');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'cripta-browser-'));
let html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').replace(/<link [^>]*https:\/\/fonts[^>]+>/g,'').replace('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js','/three.mjs');
html=html.replace('<body>', '<body><img hidden src="/testing">');
const end=html.lastIndexOf('requestAnimationFrame(frame);');
html=html.slice(0,end)+`
try{
function ok(value,msg){if(!value)throw Error(msg);}
ok(menuPage==='home','home');document.querySelector('[data-page="controls"]').click();ok(menuPage==='controls','controls');showMenuPage('home');
document.querySelector('[data-page="exit"]').click();ok(menuPage==='exit','exit');showMenuPage('home');
document.querySelector('[data-page="setup"]').click();ok(!document.querySelector('#cards') && !$('#diffs').closest('section').hidden,'setup');
$('#play').click();const pl=players[0];P=pl;S.mode='play';S.protect=false;S.endT=-1;pl.invuln=0;pl.shielding=true;pl.hp=pl.maxHp;

for (const [type,[model,right,left]] of Object.entries(mobVisuals)) {
 const enemy=spawnEnemy(type,pl.pos.x+4,pl.pos.z+2);
 await enemy.visualReady;
 const skin=enemy.mesh.getObjectByName(model);
 ok(skin && enemy.updateImportedMob, 'imported '+model);
 if(right) ok(skin.getObjectByName('handslotr')?.children.length>0,model+' weapon');
 if(left) ok(skin.getObjectByName('handslotl')?.children.length>0,model+' shield');
 enemy.pos.x+=.1;
 enemy.updateImportedMob(.05);
 ok(enemy.mats.length && enemy.mats.every(({m})=>m.isMaterial),'materials '+model);
 scene.remove(enemy.mesh);enemy.bar.remove();enemies.splice(enemies.indexOf(enemy),1);
}
for (const [key, rarity] of Object.entries(CHEST_RARITIES)) {
 const legendary = {common:1, rare:6, legendary:25}[key];
 const rolls = Array.from({length:100}, (_, i) => createWeapon('sword','chest',()=>(i+0.5)/100,rarity.weaponWeights));
 ok(rolls.filter(item=>item.rarity==='legendary').length===legendary,'legendary odds '+key);
 for (const [kind,types] of [['runa',['mod']],['arma',['weapon','branch','tier']],['especial',['pw']]]) {
   const choices=makeOptions(pl,kind,'chest',rarity);
   ok(choices.length>0 && choices.length<=rarity.limit,'chest count '+kind+' '+rarity.name);
   ok(choices.every(o=>types.includes(o.type) && (kind!=='especial' || o.sp)),'chest category '+kind);
 }
}
const starter=pl.weapon;
const types=['sword','dagger','hammer','bow'];
for(const type of types) {
 const model=ARSENAL[type].model;
 ok(courtyardModels()[model]?.length,'model '+model);
 const weaker=createWeapon(type,'chest',()=>0);
 const stronger=createWeapon(type,'merchant',()=>.999);
 ok(weaker.rarity==='common' && stronger.rarity==='legendary','rarity boundaries');
 ok(new Set(stronger.affixes).size===4,'distinct legendary affixes');
 ok(weaponStats(pl,stronger).dmg>weaponStats(pl,weaker).dmg,'rarity damage');
}
const rollA=createWeapon('dagger','chest',()=>.1),rollB=createWeapon('dagger','chest',()=>.2);
ok(rollA.modifiers.damage!==rollB.modifiers.damage && rollA.rarity===rollB.rarity,'unique rolls in same rarity');
const stock=makeOptions(pl,'arma','merchant');
ok(stock.filter(o=>o.item?.dropSource==='merchant').length===2,'shop stock');
const found=makeOptions(pl,'arma','monster');
ok(found.length===1 && found[0].item.dropSource==='monster','monster drops');
startChoice('arma');
const card=CHO.list[0], bow=weaponOffer(pl,'bow','chest');
card.opts=[bow];
choose(card,0);
ok(pl.weapon===bow.item && pl.weapons.includes(starter),'collect and equip');
ok(pl.mesh.userData.wpn.children[0].geometry===courtyardModels().bow_A_withString[0].geometry,'switch model');
pl.shielding=false;
pl.cd.basic=0;
pl.aim.set(pl.pos.x+10,1,pl.pos.z);
const shots=projs.length;
tryCast('basic');
ok(projs.length===shots+1 && projs.at(-1).weaponCrit.crit===weaponOf(pl).crit,'bow shoots with rolled crit');
ok(pl.cd.basic===basicCd(pl),'attack cooldown follows weapon');
openSheet();
ok($('#sheetG').textContent.includes('Arco de caça') && $('#sheetG').textContent.includes('Espada de viagem'),'inventory comparison');
$('#sheetG [data-weapon="0"]').click();
ok(pl.weapon===starter && pl.weapons.includes(bow.item),'swap back through inventory');
closeSheet();
pl.shielding=true;
for (const route of ['A','B']) {
 let previous=10;
 for (const index of playSeq(route).slice(2)) {
   const biome=BIOMES[index], layout=dungeonLayout(biome,123);
   ok(layout.rooms.length>=previous,'room progression '+biome.key+' '+layout.rooms.length+' after '+previous);
   ok(layout.rooms.length>=10+Math.ceil(lvlOf(index)/2),'room budget '+biome.key);
   ok(connectedDungeon(layout),'connected expansion '+biome.key);
   previous=layout.rooms.length;
 }
}
const B=BIOMES[biomeIdx('prison')];
for(let seed=0;seed<1024;seed++){
 const layout=dungeonLayout(B,seed),rooms=layout.rooms;
 ok(JSON.stringify(layout)===JSON.stringify(dungeonLayout(B,seed)),'repeatability '+seed);
 for(let i=0;i<rooms.length;i++)for(const b of rooms.slice(i+1)){
 const a=rooms[i];ok(a.x+a.w<=b.x || b.x+b.w<=a.x || a.z+a.h<=b.z || b.z+b.h<=a.z,'overlap '+seed);}
}
for(const seed of [0,1,2345,987654321,4294967295,...Array.from({length:27},(_,i)=>i*343+42)]){
 S.runSeed=seed;loadBiome(biomeIdx('prison')); S.mode='play';S.state='explore';
 const boss=MAP.rooms.find(r=>r.t==='boss');
 function flood(){
 const seen=new Set(),q=[],start=MAP.start;function push(x,z){const key=x+','+z;if(seen.has(key)||blocked(x+.5,z+.5,.55))return;seen.add(key);q.push([x,z]);}
 push(Math.floor(start.x+start.w/2),Math.floor(start.z+start.h*.62));for(let i=0;i<q.length;i++){const [x,z]=q[i];push(x+1,z);push(x-1,z);push(x,z+1);push(x,z-1);}
 return (r)=>q.some(([x,z])=>x>r.x+1&&x<r.x+r.w-2&&z>r.z+1&&z<r.z+r.h-2);
 }
 const before=flood();ok(before(MAP.rooms.find(r=>r.id==='p1'))&&!before(boss),'key route '+seed);
 const keyRoom=MAP.rooms.find(r=>r.id==='p1');
 ok(!keyObjs.length,'key waits for first combat');
 pl.pos.set(keyRoom.x+keyRoom.w/2,0,keyRoom.z+keyRoom.h/2);updRooms(.016);
 ok(S.cur===keyRoom,'first combat triggered');startWave(1);
 while(S.queue.length){updRooms(1);for(const e of enemies)if(e.encounter===keyRoom)e.dead=true;}
 updRooms(.1);
 const key=keyObjs[0];
 ok(keyRoom.state==='cleared' && keyObjs.length===1 && !blocked(key.x,key.z,.55),'first combat drops accessible key');
 pl.pos.set(key.x,0,key.z);updKeys(.1);ok(S.hasKey && !boss.locked,'key pickup');
 const free=MAP.rooms.find(r=>r.patrol);pl.pos.set(free.x+free.w/2,0,free.z+free.h/2);updRooms(.016);ok(free.state==='active' && !free.gates.length,'free encounter');
 const arena=MAP.rooms.find(r=>r.category==='arena');pl.pos.set(arena.x+arena.w/2,0,arena.z+arena.h/2);updRooms(.016);ok(arena.gates.length>0,'closed arena');
 for(let wave=1;wave<=arena.waves.length;wave++){startWave(wave);while(S.queue.length){updRooms(1);for(const e of enemies)if(e.encounter===arena)e.dead=true;}updRooms(.1);}
 ok(arena.state==='cleared' && !arena.gates.length && enemies.some(e=>e.freeRoom===free && !e.dead),'arena released with patrol alive');
 const hidden=MAP.rooms.filter(r=>r.category==='secret');
 ok(hidden.length===1 && MAP.rooms.length===10,'generation bounds');
 const after=flood();ok(MAP.rooms.filter(r=>r.category!=='secret').every(after),'walkable rooms '+seed);
 for(const r of hidden){ok(!after(r),'sealed cache');const door=r.doorGroups[0],lever=inter.find(o=>o.x===door.cx+door.ox*1.5 && o.z===door.cz+door.oz*1.5);lever.use(lever);}
 ok(MAP.rooms.every(flood()),'return path after opening cache');
 pl.pos.set(boss.x+boss.w/2,0,boss.z+boss.h/2);updRooms(.016);ok(S.cur===boss && boss.gates.length,'boss encounter');
 startWave((boss.waves||[]).length+1);killEnemy(S.boss);updRooms(3);ok(boss.state==='cleared' && !boss.gates.length,'boss release');pl.pos.set(boss.exit.x,0,boss.exit.z);ok(!blocked(pl.pos.x,pl.pos.z,.55),'exit collision');updRooms(.016);ok(S.state==='trans','physical exit');updRooms(.7);ok(BIOMES[S.biome].key==='sewers','next chapter');}
for (const index of new Set([...playSeq('A'), ...playSeq('B')])) {
 if (lvlOf(index) === 0) continue;
 loadBiome(index); S.mode='play'; S.state='explore';
 const boss=MAP.rooms.find(r=>r.t==='boss');
 ok(boss.locked && !S.hasKey && !keyObjs.length,'fresh lock '+MAP.B.key);
 const start=MAP.start;
 pl.pos.set(start.x+start.w/2,0,start.z+start.h*.62);
 const queue=[], seen=new Set();
 const add=(x,z)=>{
   const id=x+','+z;
   if(seen.has(id) || blocked(x+.5,z+.5,.55)) return;
   seen.add(id); queue.push([x,z]);
 };
 add(Math.floor(pl.pos.x),Math.floor(pl.pos.z));
 let room;
 for(let i=0;i<queue.length && !room;i++){
   const [x,z]=queue[i], found=roomAt(x+.5,z+.5,1.6);
   if(found?.t==='combat' && !inLava(x+.5,z+.5)){
     room=found;pl.pos.set(x+.5,0,z+.5);
   }
   add(x+1,z);add(x-1,z);add(x,z+1);add(x,z-1);
 }
 ok(room,'reachable combat before boss '+MAP.B.key);
 activateRoom(room,pl);
 startWave(1);
 while(S.queue.length){updRooms(1);for(const enemy of enemies)enemy.dead=true;}
 updRooms(.1);
 const key=keyObjs[0];
 ok(key && !blocked(key.x,key.z,.55) && !inLava(key.x,key.z),'safe drop '+MAP.B.key);
 pl.pos.set(key.x,0,key.z);
 updKeys(.1);
 ok(S.hasKey && !boss.locked && !keyObjs.length,'unlocked '+MAP.B.key);
}
document.body.textContent='GAME_TEST_PASS';
}catch(e){document.body.textContent='GAME_TEST_FAIL '+e.stack;}
await fetch('/finished');
`+html.slice(end+'requestAnimationFrame(frame);'.length);
let loading;
const srv=http.createServer((q,r)=>{if(q.url==='/testing'){loading=r;return;}if(q.url==='/finished'){loading?.end();r.end();return;}if(q.url==='/three.mjs'){r.setHeader('content-type','text/javascript');if(process.env.THREE_MODULE) fs.createReadStream(process.env.THREE_MODULE).pipe(r); else {r.writeHead(302,{Location:'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js'});r.end();}}else r.end(html)});
srv.listen(0,'127.0.0.1',()=>cp.execFile(process.env.CHROME_BIN || 'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--no-first-run','--use-angle=swiftshader','--enable-unsafe-swiftshader','--user-data-dir='+profile,'--dump-dom','http://127.0.0.1:'+srv.address().port],{windowsHide:true,timeout:110000,maxBuffer:64000000},(e,out,err)=>{srv.close();const result=out.match(/<body>GAME_TEST[^<]*/)?.[0];console.log(result||String(e||err).slice(-1200));process.exitCode=result?.includes('PASS')?0:1;}));







