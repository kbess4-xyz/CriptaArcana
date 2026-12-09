/* ---------- ícones e retratos ---------- */
const ICONS = {
  fire: '<circle cx="22" cy="28" r="11" fill="#ff8a2a"/><circle cx="22" cy="28" r="5" fill="#ffe08a"/><path d="M30 21L45 6 37 24Z" fill="#ff5a1a"/>',
  ice: '<path d="M24 3L29 24 24 45 19 24Z" fill="#bff0ff"/><path d="M6 13L24 22 13 31Z" fill="#7fd0ff"/><path d="M42 13L35 31 24 22Z" fill="#7fd0ff"/>',
  bolt: '<path d="M29 3L11 27H22L18 45 37 19H26Z" fill="#ffe14a"/>',
  meteor: '<path d="M4 4L28 22 22 28Z" fill="#ff9a3a" opacity=".75"/><circle cx="30" cy="30" r="11" fill="#5a3a2a"/><circle cx="30" cy="30" r="11" fill="none" stroke="#ff7a2a" stroke-width="3"/>',
  fist: '<path d="M24 5L28 18 41 13 32 24 43 32 28 30 24 43 20 30 5 32 16 24 7 13 20 18Z" fill="#ffd86a"/>',
  turret: '<path d="M24 26L12 43M24 26L36 43M24 26V43" stroke="#9aa8b8" stroke-width="3"/><rect x="15" y="17" width="18" height="11" rx="3" fill="#6a7a8a"/><circle cx="24" cy="11" r="6" fill="#ffe14a"/>',
  leap: '<path d="M7 34Q24 0 40 30" stroke="#ffd86a" stroke-width="4" fill="none"/><path d="M33 25L42 33 41 21Z" fill="#ffd86a"/><path d="M5 43H43" stroke="#c9a070" stroke-width="3"/>',
  vortex: '<path d="M24 24a2 2 0 1 1-2-2a6 6 0 0 1 8 6a10 10 0 0 1-14 4a14 14 0 0 1 2-20a18 18 0 0 1 22 8" stroke="#c37bff" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
  arrow: '<path d="M8 40L36 12" stroke="#d8b0ff" stroke-width="4" stroke-linecap="round"/><path d="M38 10L26 13 35 22Z" fill="#d8b0ff"/><path d="M8 40l2-9M8 40l9-2" stroke="#fff" stroke-width="3"/>',
  rain: '<path d="M12 5L8 30M24 3L20 30M36 5L32 30" stroke="#ff9a3a" stroke-width="3" stroke-linecap="round"/><ellipse cx="22" cy="40" rx="17" ry="5" fill="#ff5a1a" opacity=".85"/>',
  trap: '<path d="M24 4V44M6 14L42 34M42 14L6 34" stroke="#8fd8ff" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="24" r="6" fill="#dff6ff"/>',
  moon: '<path d="M30 5a19 19 0 1 0 13 31A15 15 0 1 1 30 5z" fill="#e0c8ff"/><path d="M4 44L44 4" stroke="#fff" stroke-width="2" opacity=".7"/>',
  hammer: '<rect x="10" y="7" width="27" height="15" rx="3" fill="#9aa8b8"/><rect x="21" y="20" width="5" height="25" rx="2" fill="#7a4a22"/><rect x="12" y="12" width="23" height="4" fill="#5ff2ff"/>',
  throw: '<g transform="rotate(-30 24 20)"><rect x="14" y="12" width="20" height="11" rx="2" fill="#9aa8b8"/></g><path d="M7 36a20 20 0 0 0 34 0" stroke="#ffe14a" stroke-width="3" fill="none" stroke-dasharray="4 4"/>',
  charge: '<path d="M20 6L34 11V22C34 31 28 36 20 40 12 36 6 31 6 22V11Z" fill="#7a8a9a" stroke="#cfd8e3" stroke-width="2"/><path d="M37 16h8M37 24h10M37 32h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  storm: '<ellipse cx="24" cy="14" rx="19" ry="9" fill="#5a6a80"/><path d="M26 18L16 32h7l-4 12 12-16h-7z" fill="#ffe14a"/>',
  dash: '<path d="M8 12L20 24 8 36M22 12L34 24 22 36" stroke="#e8f0ff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  shield: '<path d="M24 5L40 11V24C40 34 32 40 24 44 16 40 8 34 8 24V11Z" fill="#5aa0ff" stroke="#cfe3ff" stroke-width="2"/>',
  ricochet: '<path d="M5 40L18 14 30 32 43 8" stroke="#9affd8" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="43" cy="8" r="4" fill="#fff"/><circle cx="18" cy="14" r="3" fill="#9affd8"/><circle cx="30" cy="32" r="3" fill="#9affd8"/>',
  multi: '<path d="M8 40L40 8M8 40L44 26M8 40L22 4" stroke="#ffd0a0" stroke-width="3.5" stroke-linecap="round"/><circle cx="40" cy="8" r="3.5" fill="#fff"/><circle cx="44" cy="26" r="3.5" fill="#fff"/><circle cx="22" cy="4" r="3.5" fill="#fff"/>',
  wide: '<path d="M6 34A21 21 0 0 1 42 34" stroke="#ffe08a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M12 38A14 14 0 0 1 36 38" stroke="#fff" stroke-width="2.5" fill="none" opacity=".6"/><circle cx="24" cy="42" r="4" fill="#fff"/>',
  wave: '<path d="M4 20q5-10 10 0t10 0 10 0 10 0" stroke="#7ff8ea" stroke-width="4" fill="none"/><path d="M4 32q5-10 10 0t10 0 10 0 10 0" stroke="#7ff8ea" stroke-width="2.5" fill="none" opacity=".6"/>',
  heart: '<path d="M24 42C10 32 4 24 4 16a10 10 0 0 1 20-3 10 10 0 0 1 20 3c0 8-6 16-20 26z" fill="#ff4a6a"/><path d="M12 15a5 5 0 0 1 6-4" stroke="#ffc0cc" stroke-width="3" fill="none" stroke-linecap="round"/>',
  star: '<path d="M24 3l6 14 15 1-12 10 4 15-13-8-13 8 4-15L3 18l15-1z" fill="#ffd04a"/>',
  lock: '<rect x="11" y="21" width="26" height="20" rx="4" fill="#c9a24a"/><path d="M16 21v-6a8 8 0 0 1 16 0v6" stroke="#c9a24a" stroke-width="4.5" fill="none"/><circle cx="24" cy="30" r="3" fill="#3a2a10"/>',
  sword: '<path d="M38 4h6v6L22 32l-6-6z" fill="#e8eef5"/><path d="M38 4h6v6L30 24z" fill="#b8c4d0"/><path d="M11 25l12 12" stroke="#c9a24a" stroke-width="5" stroke-linecap="round"/><path d="M15 33l-9 9" stroke="#7a4a22" stroke-width="5" stroke-linecap="round"/>',
  rune: '<path d="M24 3L43 24 24 45 5 24Z" fill="#4a2a7a" stroke="#d29bff" stroke-width="2.5"/><path d="M24 12v24M17 19l14 10M31 19L17 29" stroke="#f0dcff" stroke-width="2.5" stroke-linecap="round"/>',
  book: '<path d="M5 8h16a4 4 0 0 1 4 4v30a4 4 0 0 0-4-4H5z" fill="#2f5ac8"/><path d="M43 8H29a4 4 0 0 0-4 4v30a4 4 0 0 1 4-4h14z" fill="#4a7aff"/><circle cx="35" cy="22" r="4.5" fill="#ffe14a"/><path d="M10 16h9M10 22h9M10 28h7" stroke="#bcd0ff" stroke-width="2"/>',
  skull: '<path d="M24 4C13 4 6 12 6 22c0 6 3 10 7 12v6h22v-6c4-2 7-6 7-12C42 12 35 4 24 4z" fill="#e6dcc0"/><circle cx="17" cy="22" r="5" fill="#2a0a10"/><circle cx="31" cy="22" r="5" fill="#2a0a10"/><path d="M20 40v-5M24 40v-5M28 40v-5" stroke="#2a0a10" stroke-width="2"/>',
  gem: '<path d="M10 16L18 6h12l8 10-14 26z" fill="#ffe14a"/><path d="M10 16h28L24 42z" fill="#ffb030"/><path d="M18 6l-2 10 8 26 8-26-2-10" stroke="#fff6c0" stroke-width="1.5" fill="none"/>',
  boots: '<path d="M14 6h12v20l14 6v8H10V26z" fill="#9a6a3a"/><path d="M6 20h10M4 28h8M6 36h6" stroke="#e8f0ff" stroke-width="3" stroke-linecap="round"/>'
};
const svgI = (k, cls = '') => `<svg viewBox="0 0 48 48" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${ICONS[k]}</svg>`;
const PORTRAITS = {
  kael: '<span class="kael-art" role="img" aria-label="Kael, o Elementalista"></span>',
  nyra: '<span class="hero-painting nyra-art" role="img" aria-label="Nyra"></span>',
  lira: '<span class="hero-painting lira-art" role="img" aria-label="Lira"></span>',
  toran: '<span class="hero-painting toran-art" role="img" aria-label="Toran"></span>'
};

