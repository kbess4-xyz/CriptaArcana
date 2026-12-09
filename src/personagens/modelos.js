/* ---------- modelos: heróis ---------- */
function cape(g, color, y, h, w = 0.55, z = -0.3) {
  const pivot = new THREE.Group(); pivot.position.set(0, y, z); g.add(pivot);
  const c = new THREE.Mesh(G('cape' + w + h, () => { const ge = new THREE.BoxGeometry(w, h, 0.05); ge.translate(0, -h / 2, 0); return ge; }), std(color, { roughness: 0.9 }));
  c.castShadow = true; pivot.add(c); pivot.rotation.x = 0.12; g.userData.cape = pivot; return pivot;
}
function gaitGeometry(role, key, make) {
  const geo = G(key, make);
  geo.userData.gaitRole = role;
  return geo;
}

// Bind the visible pieces once. Boots and armour follow the same joints as the leg.
function makeGait(model) {
  const legs = [], trim = [];
  model.traverse(mesh => {
    const role = mesh.geometry?.userData.gaitRole;
    if (!role) return;
    if (role !== 'leg') { trim.push(mesh); return; }
    const geo = mesh.geometry;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const height = (geo.boundingBox.max.y - geo.boundingBox.min.y) * mesh.scale.y;
    const hip = mesh.position.clone();
    hip.y += height / 2;
    legs.push({upper:mesh, hip, height, geoHeight:height / mesh.scale.y, phase:hip.x < 0 ? 0 : .5,
      foot:new THREE.Vector3(hip.x,hip.y-height,hip.z), trim:[]});
  });
  if (!legs.length) return null;
  for (const leg of legs) {
    const shin = leg.upper.clone(false);
    leg.upper.parent.add(shin);
    leg.shin = shin;
    if (legs.length >= 4 && leg.hip.z < 0) leg.phase = (leg.phase+.5)%1;
    leg.contact = new THREE.Vector3();
    leg.start = new THREE.Vector3();
    leg.world = new THREE.Vector3();
  }
  for (const mesh of trim) {
    const leg = legs.filter(l=>l.upper.parent===mesh.parent)
      .sort((a,b)=>a.foot.distanceToSquared(mesh.position)-b.foot.distanceToSquared(mesh.position))[0];
    if (leg) leg.trim.push({mesh, rest:mesh.position.clone(), knee:mesh.geometry.userData.gaitRole==='knee'});
  }
  return {legs, length:legs.reduce((v,l)=>v+l.height,0)/legs.length, phase:.25, x:NaN, z:NaN};
}
const gaitUp = new THREE.Vector3(0,1,0), gaitAxis = new THREE.Vector3();
const gaitAnkle = new THREE.Vector3(), gaitKnee = new THREE.Vector3(), gaitBend = new THREE.Vector3();
function poseSegment(mesh, bottom, top, geoHeight) {
  gaitAxis.subVectors(top,bottom);
  mesh.scale.y = gaitAxis.length()/geoHeight;
  mesh.quaternion.setFromUnitVectors(gaitUp,gaitAxis.normalize());
  mesh.position.copy(top).add(bottom).multiplyScalar(.5);
}
function walkModel(model, dt, walking=true) {
  const data=model.userData;
  if (data.gait === undefined) data.gait=makeGait(model);
  const gait=data.gait;
  if (!gait) return false;
  const x=model.position.x, z=model.position.z, scale=model.scale.x || 1;
  const dx=x-gait.x, dz=z-gait.z, distance=Math.hypot(dx,dz);
  const reset=!Number.isFinite(distance) || distance>Math.max(1,dt*20) || !walking;
  gait.x=x; gait.z=z;
  const moving=!reset && distance>dt*.035;
  const stride=gait.length*scale*2.35;
  if (moving) gait.phase=(gait.phase+distance/stride)%1;
  const sin=Math.sin(model.rotation.y), cos=Math.cos(model.rotation.y);
  for (const leg of gait.legs) {
    const foot=leg.foot, hip=leg.hip;
    const rx=x+scale*(cos*foot.x+sin*foot.z), rz=z+scale*(cos*foot.z-sin*foot.x);
    const phase=(gait.phase+leg.phase)%1;
    let lift=0;
    if (reset || !leg.ready) {
      leg.world.set(rx,0,rz); leg.swing=false; leg.ready=true;
    } else if (!moving) {
      // Finish a lifted step and ease into a balanced standing pose.
      const blend=1-Math.exp(-14*dt);
      leg.world.x+=(rx-leg.world.x)*blend; leg.world.z+=(rz-leg.world.z)*blend;
      lift=leg.world.y*(1-blend); leg.swing=false;
    } else if (phase>=.5) {
      if (!leg.swing) { leg.start.copy(leg.world); leg.swing=true; }
      const t=2*phase-1, ease=t*t*(3-2*t);
      const lead=(.75-t*.5)*stride;
      leg.contact.set(rx+dx/distance*lead,0,rz+dz/distance*lead);
      leg.world.lerpVectors(leg.start,leg.contact,ease);
      lift=.23*leg.height*Math.sin(Math.PI*t)**2;
    } else {
      if (leg.swing) leg.world.copy(leg.contact);
      leg.swing=false;
    }
    leg.world.y=lift;
    const ox=(leg.world.x-x)/scale, oz=(leg.world.z-z)/scale;
    gaitAnkle.set(cos*ox-sin*oz,foot.y+lift,sin*ox+cos*oz);
    // Limit reach on a sudden reversal, then solve the knee between hip and ankle.
    gaitAxis.subVectors(gaitAnkle,hip);
    const reach=Math.min(gaitAxis.length(),leg.height*1.19);
    gaitAxis.normalize(); gaitAnkle.copy(hip).addScaledVector(gaitAxis,reach);
    gaitBend.set(0,0,1).addScaledVector(gaitAxis,-gaitAxis.z).normalize();
    const bend=Math.sqrt(Math.max(0,(leg.height*.505)**2-(reach*.5)**2));
    gaitKnee.copy(hip).lerp(gaitAnkle,.5).addScaledVector(gaitBend,bend);
    poseSegment(leg.upper,gaitKnee,hip,leg.geoHeight);
    poseSegment(leg.shin,gaitAnkle,gaitKnee,leg.geoHeight);
    for (const item of leg.trim) {
      item.mesh.position.copy(item.rest);
      if (item.knee) item.mesh.position.add(gaitKnee).sub(hip).y+=leg.height*.5;
      else item.mesh.position.add(gaitAnkle).sub(foot);
    }
  }
  return true;
}
function buildAdventurer() {
  const g=new THREE.Group(),cloth=std(0x546150), leather=std(0x50392d),skin=std(0xbd8769);
  for(const side of [-1,1]) {
    part(g,gaitGeometry('leg','travelerLeg',()=>new THREE.CylinderGeometry(.11,.12,.7,9)),leather,side*.16,.35,0);
    part(g,gaitGeometry('foot','travelerBoot',()=>new THREE.BoxGeometry(.23,.2,.34)),leather,side*.16,.1,.04);
    part(g,G('travelerSleeve',()=>new THREE.CylinderGeometry(.12,.09,.56,9)),cloth,side*.36,1.07,.09).rotation.x=-.38;
    part(g,G('travelerHand',()=>new THREE.SphereGeometry(.1,10,8)),skin,side*.37,.82,.19);
  }
  part(g,G('travelerTunic',()=>new THREE.CylinderGeometry(.31,.34,.77,12)),cloth,0,1.02,0);
  part(g,G('travelerBelt',()=>new THREE.CylinderGeometry(.34,.34,.09,12)),leather,0,.83,0);
  part(g,G('travelerHead',()=>new THREE.SphereGeometry(.26,16,12)),skin,0,1.59,0);
  part(g,G('travelerHair',()=>new THREE.SphereGeometry(.275,16,10,0,TAU,0,1.36)),leather,0,1.61,-.01);
  cape(g,0x3e4949,1.35,.69);
  return g;
}
function buildKael() {
  const hero = new THREE.Group();
  const navy = std(0x232430), blue = std(0x393449), velvet = std(0x644574);
  const leather = std(0x403039), skin = std(0xd9a47f), hair = std(0x41291e);
  const gold = std(0xe6b96e, { metalness: 0.54, roughness: 0.35 });
  const bronze = std(0x8a6942, { metalness: 0.5 }), crystal = BM(0x92edff);
  const sphere = G('kaelOval', () => new THREE.SphereGeometry(1, 16, 12));
  const jewel = G('kaelGem', () => new THREE.OctahedronGeometry(1));
  function oval(material, x, y, z, w, h, d, tilt = 0) {
    const m = part(hero, sphere, material, x, y, z);
    m.scale.set(w, h, d);
    m.rotation.z = tilt;
    return m;
  }
  function gem(material, x, y, z, w, h, d) {
    const m = part(hero, jewel, material, x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  // Tailored panels follow elliptical cross-sections. The last rows form the woven hem.
  function cloth(parent, key, rows, start, end, folds, notch, fabric, trim) {
    const geometry = G('kaelPanel' + key, () => {
      const vertices = [], indices = [], steps = 32;
      rows.forEach(([y, w, d], row) => {
        const v = row / (rows.length - 1);
        for (let i = 0; i <= steps; i++) {
          const u = i / steps, a = start + (end - start) * u;
          const pleat = 1 + v * 0.07 * Math.cos(folds * TAU * u);
          vertices.push(Math.sin(a) * w * pleat,
            y + notch * v * v * Math.pow(Math.cos(Math.PI * u), 4),
            Math.cos(a) * d * pleat);
          if (row && i) {
            const k = row * (steps + 1) + i;
            indices.push(k-steps-2, k-1, k, k-steps-2, k, k-steps-1);
          }
        }
      });
      const mesh = new THREE.BufferGeometry();
      mesh.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      mesh.setIndex(indices);
      const border = indices.length - steps * 6;
      mesh.addGroup(0, border, 0);
      mesh.addGroup(border, steps * 6, 1);
      mesh.computeVertexNormals();
      return mesh;
    });
    fabric.side = trim.side = THREE.DoubleSide;
    return part(parent, geometry, [fabric, trim]);
  }
  for (const s of [-1, 1]) {
    part(hero,gaitGeometry('leg','kaelTrouser',()=>new THREE.CylinderGeometry(.107,.098,.68,10)),navy,s*.145,.41,0);
    const boot=part(hero,gaitGeometry('foot','kaelBoot',()=>new THREE.SphereGeometry(1,12,9)),leather,s*.145,.095,.065);
    boot.scale.set(.124,.095,.196);
  }
  cloth(hero,'coat',[[1.33,.32,.21],[1.18,.31,.23],[.90,.24,.18],[.58,.32,.24],[.23,.42,.32],[.20,.42,.32]],.13,TAU-.13,8,.15,blue,gold);
  oval(navy,0,1.09,0,.273,.29,.225);
  cloth(hero,'belt',[[.96,.265,.215],[.90,.266,.214],[.888,.266,.215]],0,TAU,0,0,leather,bronze);
  gem(gold,0,.931,.219,.075,.065,.023);
  const capePivot = new THREE.Group();
  hero.add(capePivot);
  capePivot.position.set(0,1.36,-.08);
  hero.userData.cape = capePivot;
  cloth(capePivot,'mantle',[[0,.30,.18],[-.14,.36,.26],[-.49,.40,.30],[-.89,.476,.37],[-1.08,.52,.42],[-1.11,.52,.42]],1.03,TAU-1.03,7,.23,velvet,gold);
  for (const s of [-1,1]) {
    oval(blue,s*.335,1.14,0,.112,.206,.12,s*.24);
    oval(leather,s*.415,.994,.071,.093,.144,.105,s*.15).rotation.x=-.43;
    oval(bronze,s*.434,.99,.097,.094,.09,.106);
    oval(skin,s*.46,.905,.15,.076,.087,.075);
  }
  // Interlocking plates give the left shoulder a broad, stepped silhouette.
  for (let i=0; i<3; i++) {
    oval(i===2 ? gold : bronze,-.342+i*.018,1.218+i*.068,0,.204-i*.016,.086,.195-i*.009,-.22);
  }
  gem(crystal,-.36,1.407,.018,.071,.049,.098);
  oval(velvet,.29,1.29,0,.144,.104,.153);
  oval(velvet,0,1.356,0,.245,.12,.222);
  oval(gold,0,1.277,.218,.092,.099,.028);
  gem(crystal,0,1.277,.249,.056,.07,.024);
  oval(skin,0,1.593,.01,.225,.255,.197);
  oval(skin,0,1.578,.19,.044,.061,.043);
  oval(hair,0,1.57,-.10,.235,.29,.175);
  for (const s of [-1,1]) {
    oval(hair,s*.192,1.48,-.04,.075,.225,.10,s*.11);
    oval(hair,s*.09,1.65,.18,.057,.016,.018,s*.15);
    oval(leather,s*.09,1.618,.188,.034,.017,.012);
    oval(hair,s*.053,1.515,.196,.068,.023,.024,s*.21);
  }
  oval(hair,0,1.442,.115,.15,.088,.081);
  const hat = G('kaelFeltHat', () => {
    const profile = [[0,-.032],[.48,-.026],[.49,0],[.35,.035],[.224,.067],[.18,.21],[.14,.32],[.092,.42],[.046,.46],[.001,.42]];
    const geo = new THREE.LatheGeometry(profile.map(([r,y]) => new THREE.Vector2(r,y)),32);
    const pos = geo.attributes.position;
    for (let i=0;i<pos.count;i++) {
      const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
      const bend=Math.max(0,(y-.17)/.29);
      const tip=y>.39 && Math.hypot(x,z)<.01 ? .15 : 0;
      pos.setXYZ(i,x-.20*bend*bend-tip,y+.12*x-.07*z,z*.90);
    }
    geo.computeVertexNormals();
    return geo;
  });
  part(hero,hat,velvet,0,1.765,0);
  const ribbon = part(hero,G('kaelHatRibbon',()=>new THREE.CylinderGeometry(.203,.224,.055,32)),gold,0,1.87,0);
  ribbon.scale.z=.90;
  ribbon.rotation.z=.10;
  return hero;
}
function portraitOval(g,mat,x,y,z,w,h,d,tilt=0) {
  const m=part(g,G('portraitOval',()=>new THREE.SphereGeometry(1,14,10)),mat,x,y,z);
  m.scale.set(w,h,d); m.rotation.z=tilt; return m;
}
function buildNyra() {
  const g = new THREE.Group();
  const silk = std(0xd1c8c1), gold = std(0xaa814f, { metalness: 0.7, roughness: 0.3 }), dark = std(0x201a28), skin = std(0xc98d63);
  for (const s of [-1, 1]) { part(g, gaitGeometry('leg','nLeg', () => new THREE.CylinderGeometry(0.11, 0.13, 0.7, 8)), dark, s * 0.16, 0.35, 0); part(g, gaitGeometry('foot','nBoot', () => new THREE.BoxGeometry(0.2, 0.14, 0.3)), gold, s * 0.16, 0.07, 0.04); }
  part(g, G('nBody', () => new THREE.CylinderGeometry(0.3, 0.36, 0.75, 12)), silk, 0, 1.05, 0);
  part(g, G('nBelt', () => new THREE.CylinderGeometry(0.37, 0.37, 0.12, 12)), gold, 0, 0.72, 0);
  for (const s of [-1, 1]) {
    part(g, G('nArm', () => new THREE.CylinderGeometry(0.08, 0.08, 0.55, 8)), skin, s * 0.42, 1.1, 0.08).rotation.x = -0.6;
    part(g, G('nPad', () => new THREE.SphereGeometry(0.15, 10, 8, 0, TAU, 0, Math.PI / 2)), gold, s * 0.38, 1.38, 0);
  }
  part(g, G('head', () => new THREE.SphereGeometry(0.3, 16, 12)), skin, 0, 1.62, 0);
  part(g, G('nHair', () => new THREE.SphereGeometry(0.31, 16, 12, 0, TAU, 0, 1.5)), dark, 0, 1.66, -0.02);
  const hair=std(0x171523), sash=std(0x513049);
  for(let i=0;i<8;i++){
    const size=.112-i*.007;
    portraitOval(g,hair,-.08+Math.sin(i*1.5)*.035,1.78-i*.086,-.25-i*.009,size,size*1.24,size,-.22*Math.cos(i));
  }
  for(const s of [-1,1]){
    portraitOval(g,hair,s*.225,1.69,.13,.064,.234,.065,-s*.21);
    portraitOval(g,dark,s*.11,1.64,.266,.047,.019,.014,s*.12);
    portraitOval(g,gold,s*.277,1.54,.02,.024,.054,.023);
    for(let i=0;i<3;i++) portraitOval(g,i===1?sash:gold,s*.423,.99+i*.055,.14-i*.029,.099,.032,.104);
  }
  const wrap=part(g,G('nySash',()=>new THREE.CylinderGeometry(.35,.36,.13,20)),sash,0,.83,0);
  wrap.rotation.z=.09;
  portraitOval(g,gold,.08,.80,.337,.075,.055,.022);
  return g;
}
function buildLira() {
  const g = new THREE.Group();
  for (const side of [-1,1]) {
    part(g,gaitGeometry('leg','liraLeg',()=>new THREE.CylinderGeometry(.1,.095,.67,9)),std(0x33433a),side*.15,.385,0);
    part(g,gaitGeometry('foot','liraBoot',()=>new THREE.BoxGeometry(.2,.13,.3)),std(0x5a3a29),side*.15,.065,.04);
  }
  part(g, G('lCloak', () => new THREE.ConeGeometry(0.48, 1.07, 14)), std(0x333a37), 0, .87, 0);
  part(g, G('lBelt', () => new THREE.TorusGeometry(0.3, 0.05, 8, 16)), std(0x6a4a2a), 0, 0.95, 0).rotation.x = Math.PI / 2;
  part(g, G('head', () => new THREE.SphereGeometry(0.3, 16, 12)), std(0xe8b895), 0, 1.58, 0);
  const hair=std(0x30251f), steel=std(0x637073,{metalness:.64,roughness:.36}), leather=std(0x584033), brass=std(0xa18a58);
  portraitOval(g,hair,0,1.68,-.065,.31,.259,.25);
  portraitOval(g,steel,0,1.13,.03,.319,.32,.233);
  for(const s of [-1,1]){
    portraitOval(g,hair,s*.236,1.55,-.014,.09,.252,.155,s*.17);
    portraitOval(g,hair,s*.135,1.765,.117,.145,.085,.12,-s*.31);
    portraitOval(g,std(0x597940),s*.10,1.61,.27,.04,.022,.018);
    portraitOval(g,leather,s*.341,1.17,.04,.093,.206,.10,s*.25);
    portraitOval(g,steel,s*.32,1.326,.015,.162,.094,.163);
    portraitOval(g,steel,s*.397,1.03,.135,.093,.141,.095).rotation.x=-.46;
    portraitOval(g,std(0xd3a987),s*.415,.95,.21,.071,.077,.075);
  }
  portraitOval(g,brass,.075,1.384,.195,.058,.06,.028);
  portraitOval(g,leather,-.24,.818,.184,.118,.133,.078,-.14);
  const q = part(g, G('lQuiv', () => new THREE.CylinderGeometry(0.1, 0.1, 0.6, 8)), std(0x5a3a22), -0.15, 1.25, -0.32); q.rotation.z = 0.4;
  for (let i = 0; i < 3; i++) part(g, G('lFeat', () => new THREE.ConeGeometry(0.04, 0.16, 4)), std(0x84705b), -0.28 + i * 0.05, 1.58, -0.33);
  cape(g, 0x303e38, 1.38, 1.05, 0.5, -0.24);
  return g;
}
function buildToran() {
  const g = new THREE.Group(), metal = std(0x7a8a9a, { metalness: 0.6, roughness: 0.35 }), dark = std(0x4a5562, { metalness: 0.5 }), skin = std(0xd9a07a);
  for (const s of [-1, 1]) part(g, gaitGeometry('leg','tLegB', () => new THREE.BoxGeometry(0.24, 0.7, 0.26)), dark, s * 0.2, 0.35, 0);
  part(g, G('tTorso', () => new THREE.BoxGeometry(0.8, 0.8, 0.55)), metal, 0, 1.12, 0);
  part(g, G('tBelt', () => new THREE.BoxGeometry(0.84, 0.14, 0.58)), std(0xe0b84a, { metalness: 0.7, roughness: 0.3 }), 0, 0.75, 0);
  for (const s of [-1, 1]) part(g, G('tPaul', () => new THREE.SphereGeometry(0.24, 12, 8, 0, TAU, 0, Math.PI / 2)), metal, s * 0.48, 1.46, 0);
  part(g, G('tHead', () => new THREE.SphereGeometry(0.27, 14, 10)), skin, 0, 1.75, 0);
  part(g, G('tBeard', () => new THREE.BoxGeometry(0.34, 0.26, 0.15)), std(0xb0602a), 0, 1.6, 0.2);
  part(g, G('tHelm', () => new THREE.SphereGeometry(0.29, 14, 10, 0, TAU, 0, 1.3)), metal, 0, 1.8, 0);
  for (const s of [-1, 1]) { const h = part(g, G('tHorn', () => new THREE.ConeGeometry(0.07, 0.4, 6)), std(0xefe6d0), s * 0.3, 2.0, 0); h.rotation.z = -s * 0.8; }
  const sh = part(g, G('tShield', () => new THREE.CylinderGeometry(0.45, 0.45, 0.08, 16)), metal, -0.55, 1.1, 0.2); sh.rotation.z = Math.PI / 2; sh.rotation.y = 0.3;
  part(g, G('tEmb', () => new THREE.SphereGeometry(0.1, 8, 6)), BM(0x5ff2ff), -0.6, 1.1, 0.32);
  cape(g, 0x8a2020, 1.48, 1.1, 0.7, -0.3);
  g.scale.setScalar(1.08);
  return g;
}
/* armas: o modelo muda a cada nível */
function buildWeapon(char, t, b) {
  if (t >= 2 && b) return branchWeapon(char, t, b);
  const w = new THREE.Group(), u = {};
  if (char === 'kael') {
    const shaftM = [std(0x6b4a2a), std(0x3a2a4a), std(0xd8a84a, { metalness: 0.8, roughness: 0.3 })][t - 1], acc = t === 3 ? 0xffd27a : 0xb070ff;
    part(w, G('staff', () => new THREE.CylinderGeometry(0.04, 0.05, 1.9, 6)), shaftM, 0.48, 1.0, 0.15);
    const r = [0.14, 0.17, 0.2][t - 1];
    u.orb = part(w, G('kaelStaffGem' + t, () => new THREE.OctahedronGeometry(r)), BM([0x9de458, 0xc070ff, 0xfff0b0][t - 1]), 0.48, 2.0, 0.15);
    if (t >= 2) {
      const ring = part(w, G('kRing', () => new THREE.TorusGeometry(0.28, 0.022, 6, 28)), BM(acc), 0.48, 2.0, 0.15); u.spin = [ring];
      part(w, G('kBand', () => new THREE.CylinderGeometry(0.065, 0.065, 0.16, 8)), BM(acc), 0.48, 1.4, 0.15);
    }
    if (t === 3) {
      const cr = part(w, G('kCres', () => new THREE.TorusGeometry(0.26, 0.035, 6, 18, Math.PI)), shaftM, 0.48, 1.86, 0.15); cr.rotation.z = Math.PI;
      u.sats = [0, 1].map(() => part(w, G('kSat', () => new THREE.SphereGeometry(0.06, 8, 6)), BM(0xffe08a), 0.48, 2.0, 0.15));
      u.satC = [0.48, 2.0, 0.15];
    }
  } else if (char === 'nyra') {
    nyraSword(w, u, t, 'base');
  } else if (char === 'lira') {
    const bm = [std(0x7a4a22), std(0xc8d0e0, { metalness: 0.7, roughness: 0.3 }), std(0xfff0c0, { metalness: 0.5, roughness: 0.3, emissive: 0xffd27a, emissiveIntensity: 0.5 })][t - 1];
    const rad = [0.6, 0.62, 0.7][t - 1];
    const bow = part(w, G('lBow' + t, () => new THREE.TorusGeometry(rad, 0.035 + t * 0.006, 6, 24, Math.PI)), bm, 0.45, 1.15, 0.25); bow.rotation.set(0, Math.PI / 2, Math.PI / 2);
    part(w, G('lStr' + t, () => new THREE.BoxGeometry(0.01, rad * 2, 0.01)), BM([0xe8e0d0, 0xc8b0ff, 0xfff0a0][t - 1]), 0.45, 1.15, 0.25);
    u.orb = part(w, G('lGem' + t, () => new THREE.OctahedronGeometry(0.09 + t * 0.015)), BM([0xd8b0ff, 0xb0d8ff, 0xfff0a0][t - 1]), 0.45, 1.15, 0.6);
    if (t >= 2) for (const s of [-1, 1]) part(w, G('lTip', () => new THREE.ConeGeometry(0.05, 0.22, 5)), BM(t === 3 ? 0xffe08a : 0xc8b0ff), 0.45, 1.15 + s * rad, 0.25);
    if (t === 3) { u.spin = [part(w, G('lStar', () => new THREE.OctahedronGeometry(0.07)), BM(0xffffff), 0.45, 1.15, 0.78)]; }
  } else {
    const ham = new THREE.Group(); ham.position.set(0.55, 1.05, 0.15);
    const hm = [std(0x9aa8b8, { metalness: 0.6, roughness: 0.35 }), std(0x4a5a6a, { metalness: 0.8, roughness: 0.25 }), std(0xd8b04a, { metalness: 0.85, roughness: 0.25 })][t - 1];
    const rc = [0x5ff2ff, 0x4a9aff, 0xffe14a][t - 1], sz = [[0.45, 0.3, 0.3], [0.55, 0.36, 0.36], [0.62, 0.4, 0.4]][t - 1];
    part(ham, G('tHandle', () => new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6)), std(0x7a4a22), 0, 0, 0.15).rotation.x = 1.2;
    part(ham, G('tHamHead' + t, () => new THREE.BoxGeometry(...sz)), hm, 0, 0.22, 0.6);
    part(ham, G('tRune' + t, () => new THREE.BoxGeometry(sz[0] + 0.02, 0.06, sz[2] + 0.02)), BM(rc), 0, 0.22, 0.6);
    if (t >= 2) for (const s of [-1, 1]) { const sp = part(ham, G('tSpk', () => new THREE.ConeGeometry(0.07, 0.22, 6)), hm, s * (sz[0] / 2 + 0.08), 0.22, 0.6); sp.rotation.z = -s * Math.PI / 2; }
    if (t === 3) u.spin = [part(ham, G('tOrbT', () => new THREE.TorusGeometry(0.42, 0.02, 6, 24)), BM(0xffe14a), 0, 0.22, 0.6)];
    w.add(ham); u.hammer = ham;
  }
  return { g: w, u };
}

/* espada de luz da Nyra: v = 'base' | 'tes' | 'imp'; t = 1..3 */
function nyraSword(w, u, t, v) {
  const sw = new THREE.Group(); sw.position.set(0.5, 1.0, 0.3);
  const core = v === 'tes' ? 0xfff2a0 : v === 'imp' ? 0xffd0a0 : 0xe4c2ff, glow = v === 'tes' ? 0xffe14a : v === 'imp' ? 0xff8a3a : 0xac61ed;
  const len = [1.05, 1.2, 1.4][t - 1], wid = v === 'imp' ? [0.14, 0.17, 0.2][t - 1] : [0.08, 0.09, 0.1][t - 1];
  part(sw, G('nsHilt', () => new THREE.CylinderGeometry(0.035, 0.04, 0.3, 8)), std(0x2a2e3a, { metalness: 0.7, roughness: 0.4 }), 0, 0, 0);
  part(sw, G('nsPom', () => new THREE.SphereGeometry(0.06, 8, 6)), BM(glow), 0, -0.17, 0);
  part(sw, G('nsGuard' + v + t, () => new THREE.BoxGeometry(v === 'imp' ? 0.42 : 0.3, 0.05, 0.08)), std(0xc8d0e0, { metalness: 0.85, roughness: 0.25, emissive: glow, emissiveIntensity: 0.5 }), 0, 0.17, 0);
  part(sw, G('nsBl' + v + t, () => new THREE.BoxGeometry(wid, len, 0.025)), BM(core), 0, 0.17 + len / 2, 0);
  const aura = part(sw, G('nsAu' + v + t, () => new THREE.BoxGeometry(wid + 0.07, len + 0.06, 0.07)), BM(glow), 0, 0.17 + len / 2, 0); aura.material = aura.material.clone(); aura.material.transparent = true; aura.material.opacity = 0.32;
  part(sw, G('nsTip' + v + t, () => new THREE.ConeGeometry(wid / 2, 0.16, 4)), BM(core), 0, 0.17 + len + 0.08, 0).rotation.y = Math.PI / 4;
  if(v==='base'){
    const bronze=std(0xb49561,{metalness:.65,roughness:.38});
    const guard=part(sw,G('nyGuardRing',()=>new THREE.TorusGeometry(.128,.024,6,18)),bronze,0,.175,0);
    guard.rotation.x=Math.PI/2;
    for(let i=0;i<4;i++){
      const mark=part(sw,G('nyBladeMark',()=>new THREE.BoxGeometry(.012,.074,.012)),BM(0xffffff),0,.32+i*.16,.02);
      mark.rotation.z=i%2 ? -.48 : .48;
    }
  }
  if (v === 'tes') for (let k = 0; k < t + 1; k++) { const z = part(sw, G('nsZig', () => new THREE.ConeGeometry(0.03, 0.2, 4)), BM(0xffffff), (k % 2 ? 1 : -1) * 0.08, 0.35 + k * 0.28, 0); z.rotation.z = (k % 2 ? -1 : 1) * 1.1; }
  if (v === 'imp') for (const s of [-1, 1]) part(sw, G('nsFin', () => new THREE.ConeGeometry(0.05, 0.3, 4)), BM(0xffb070), s * 0.2, 0.2, 0).rotation.z = -s * 1.2;
  if (t === 3) u.spin = [part(sw, G('nsRing', () => new THREE.TorusGeometry(0.2, 0.018, 6, 20)), BM(glow), 0, 0.17 + len * 0.55, 0)];
  w.add(sw); u.sword = sw;
}
function setWeapon(pl) {
  const ud = pl.mesh.userData;
  if (ud.wpn) pl.mesh.remove(ud.wpn);
  const model=equippedType(pl).model;
  const g=new THREE.Group();
  for(const {geometry,material} of courtyardModels()[model] || []){
    const mesh=new THREE.Mesh(geometry,material); mesh.castShadow=true; g.add(mesh);
  }
  g.position.set(0.48,1.05,0.26);
  g.scale.setScalar(0.83); g.rotation.x=0.28;
  pl.mesh.add(g); ud.wpn=g; ud.sword=g;
}
