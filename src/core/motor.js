/* ---------- motor ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
$('#game').appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0710);
scene.fog = new THREE.Fog(0x0b0710, 34, 72);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 220);
const CAM_OFF = new THREE.Vector3(0, 26, 17);

const geoCache = {};
const G = (k, f) => geoCache[k] || (geoCache[k] = f());
const bMats = {};
const BM = c => bMats[c] || (bMats[c] = new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.05, ...o });
function part(g, geo, m, x = 0, y = 0, z = 0) { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; g.add(me); return me; }
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
const flatPlane = () => G('flat', () => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); return g; });
const ringGeo = () => G('ring', () => { const g = new THREE.RingGeometry(0.92, 1, 56); g.rotateX(-Math.PI / 2); return g; });
const discGeo = () => G('disc', () => { const g = new THREE.CircleGeometry(1, 48); g.rotateX(-Math.PI / 2); return g; });
const fadeMat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false });

/* ---------- luz fixa (o número de luzes nunca muda) ---------- */
const hemi = new THREE.HemisphereLight(0xffc89a, 0x2a1a30, 0.75); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffb070, 1.3);
sun.position.set(8, 22, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 22, bottom: -22, near: 1, far: 70 }); sun.shadow.bias = -0.0005; scene.add(sun); scene.add(sun.target);
const NT = 8;
const torches = Array.from({ length: NT }, () => { const l = new THREE.PointLight(0xff8a3d, 0, 16, 1.4); scene.add(l); return { l, spot: null, k: 0, ph: Math.random() * 10 }; });
const PCOL = [0x5aa0ff, 0xff5a6a, 0x6aff8a, 0xffd04a], PCSS = ['#5aa0ff', '#ff6a78', '#6aff8a', '#ffd04a'];
const pLights = PCOL.map(() => { const l = new THREE.PointLight(0xffffff, 0, 8, 1.5); scene.add(l); return l; });
const flashes = [0, 1].map(() => { const l = new THREE.PointLight(0xffffff, 0, 14, 1.5); scene.add(l); return l; });
let flashI = 0;
function flashAt(x, z, color, i = 60) { const l = flashes[flashI++ % 2]; l.position.set(x, 2, z); l.color.set(color); l.intensity = i; }
const tmpC = new THREE.Color();
let lightGoal = null;
function setLighting(p, instant) {
  lightGoal = p;
  if (instant) { hemi.color.set(p[0]); hemi.groundColor.set(p[1]); hemi.intensity = p[2]; sun.color.set(p[3]); sun.intensity = p[4]; scene.background.set(p[5]); scene.fog.color.set(p[5]); }
}
function updLighting(dt) {
  if (!lightGoal) return;
  const k = 1 - Math.exp(-1.6 * dt), p = lightGoal;
  hemi.color.lerp(tmpC.set(p[0]), k); hemi.groundColor.lerp(tmpC.set(p[1]), k); hemi.intensity += (p[2] - hemi.intensity) * k;
  sun.color.lerp(tmpC.set(p[3]), k); sun.intensity += (p[4] - sun.intensity) * k;
  scene.background.lerp(tmpC.set(p[5]), k); scene.fog.color.copy(scene.background);
}

/* ---------- partículas ---------- */
const PMAX = 5000, parts = [];
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(PMAX * 3), pCol = new Float32Array(PMAX * 3), pSz = new Float32Array(PMAX), pAl = new Float32Array(PMAX);
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('pcolor', new THREE.BufferAttribute(pCol, 3));
pGeo.setAttribute('psize', new THREE.BufferAttribute(pSz, 1));
pGeo.setAttribute('palpha', new THREE.BufferAttribute(pAl, 1));
const pts = new THREE.Points(pGeo, new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'attribute vec3 pcolor;attribute float psize;attribute float palpha;varying vec3 vC;varying float vA;void main(){vC=pcolor;vA=palpha;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=psize*(340.0/-mv.z);gl_Position=projectionMatrix*mv;}',
  fragmentShader: 'varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-0.5);float a=smoothstep(0.5,0.05,d)*vA;if(a<0.01)discard;gl_FragColor=vec4(vC,a);}'
}));
pts.frustumCulled = false; scene.add(pts);
const tc = new THREE.Color();
function emit(x, y, z, color, n, o = {}) {
  const sp = o.speed ?? 3, up = o.up ?? 1.5, life = o.life ?? 0.6, size = o.size ?? 0.5, grav = o.grav ?? -3, spread = o.spread ?? 0;
  tc.set(color).convertLinearToSRGB();
  for (let i = 0; i < n && parts.length < PMAX; i++) {
    const a = Math.random() * TAU, s = Math.random() * sp, l = life * (0.6 + Math.random() * 0.6);
    parts.push({ x: x + (Math.random() - 0.5) * spread, y, z: z + (Math.random() - 0.5) * spread, vx: Math.cos(a) * s, vy: (o.down ? -1 : 1) * (o.down ? up * (0.7 + Math.random() * 0.3) : Math.random() * up), vz: Math.sin(a) * s, life: l, max: l, r: tc.r, g: tc.g, b: tc.b, size: size * (0.6 + Math.random() * 0.7), grav });
  }
}
function updParticles(dt) {
  const drag = Math.exp(-2.2 * dt);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt;
    if (p.life <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
    p.vy += p.grav * dt; p.vx *= drag; p.vz *= drag;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.y < 0.03) { p.y = 0.03; p.vy *= -0.3; }
  }
  for (let j = 0; j < parts.length; j++) {
    const p = parts[j], a = p.life / p.max;
    pPos[j * 3] = p.x; pPos[j * 3 + 1] = p.y; pPos[j * 3 + 2] = p.z;
    pCol[j * 3] = p.r; pCol[j * 3 + 1] = p.g; pCol[j * 3 + 2] = p.b;
    pSz[j] = p.size * (0.35 + 0.65 * a); pAl[j] = Math.min(1, a * 1.4);
  }
  pGeo.setDrawRange(0, parts.length);
  for (const k of ['position', 'pcolor', 'psize', 'palpha']) pGeo.attributes[k].needsUpdate = true;
}
function boom(x, z, color, n = 40, r = 1) {
  emit(x, 0.8, z, color, n, { speed: 7 * r, up: 6, life: 0.7, size: 0.8, grav: -6 });
  emit(x, 0.5, z, 0xfff2c0, n / 3, { speed: 3 * r, up: 3, life: 0.4, size: 1.1, grav: 0 });
  flashAt(x, z, color);
}
