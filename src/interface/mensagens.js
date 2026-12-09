/* ---------- textos na tela ---------- */
const v3 = new THREE.Vector3();
function toScreen(x, y, z) { v3.set(x, y, z).project(camera); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight, v3.z < 1]; }
function floatText(x, y, z, text, color, cls = '') {
  const d = document.createElement('div'); d.className = 'ft ' + cls; d.textContent = text; d.style.color = color; fxL.appendChild(d);
  floats.push({ d, x, y, z, t: 0, life: cls === 'big' ? 1.3 : 0.85 });
}
function updFloats(dt) {
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i]; f.t += dt;
    if (f.t >= f.life) { f.d.remove(); floats.splice(i, 1); continue; }
    const [sx, sy] = toScreen(f.x, f.y + f.t * 1.4, f.z);
    f.d.style.transform = `translate(${sx}px,${sy}px) translate(-50%,-50%) scale(${f.t < 0.1 ? 1.3 : 1})`;
    f.d.style.opacity = String(1 - Math.max(0, (f.t - f.life * 0.6) / (f.life * 0.4)));
  }
}
const sayQ = []; let sayT = 0;
function say(text, dur = 3.6) { sayQ.push([text, dur]); }
function lore(text, dur = 4.6) { sayQ.push(['~' + text, dur]); }
function updSay(dt) {
  const el = $('#sub');
  if (sayT > 0) { sayT -= dt; if (sayT <= 0) el.classList.remove('on'); return; }
  if (sayQ.length) {
    const [t, d] = sayQ.shift(); const i = t.indexOf(':');
    el.innerHTML = '';
    if (t[0] === '~') { const em = document.createElement('em'); em.textContent = t.slice(1); el.append(em); }
    else if (i > 0 && i < 20) { const b = document.createElement('b'); b.textContent = t.slice(0, i + 1) + ' '; const speaker = Object.keys(PORTRAITS).find(key => CHARS[key].name === t.slice(0,i)); if (speaker) el.insertAdjacentHTML('beforeend', PORTRAITS[speaker]); el.append(b, t.slice(i + 1).trim()); } else el.textContent = t;
    el.classList.add('on'); sayT = d;
  }
}
function banner(title, small = '') {
  const b = $('#banner'); b.textContent = title;
  if (small) { const s = document.createElement('small'); s.textContent = small; b.appendChild(s); }
  b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
}
function hint(key, text) { if (S.hints[key]) return; S.hints[key] = true; say(text, 4.2); }
const shake = a => { S.shake = Math.max(S.shake, a); };

