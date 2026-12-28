{
'use strict';
/* ==========================================================
   Quartier Diakhaby — portfolio en 3D façon simulation de vie
   ========================================================== */
const T = window.THREE;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const pick = a => a[Math.floor(Math.random() * a.length)];
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = mulberry(20261219);
const rr = (a, b) => a + R() * (b - a);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 700;
const FILM = { on: /[?&]film=1/.test(location.search) && !!window.FILM_VO, hour: 12 }; // FILM
const S = 2, N = 48, CTR = 24;
const wx = x => (x - CTR) * S, wz = y => (y - CTR) * S;
const tx = X => X / S + CTR, tz = Z => Z / S + CTR;
const C = hex => new T.Color(hex).convertSRGBToLinear();

/* ---------------- avatars : palettes ---------------- */
const SKIN = ['#f3d2b3', '#e0ad84', '#c68a5c', '#9a643c', '#6e4527', '#4a2e1a'];
const HAIRC = ['#1b1310', '#4a2c1a', '#8a5a2b', '#d9b45a', '#b33a2a', '#e8e2d8', '#3a5bd9', '#d94fa3'];
const TOPS = ['#1c6fd6', '#e5484d', '#4fbf3a', '#ffcf3f', '#8a4fff', '#ff8a3d', '#f4f1ea', '#20242c', '#17a2a2', '#c0367a'];
const BOTS = ['#20242c', '#3a4f7a', '#6b4a2f', '#9aa5b1', '#e8e2d8', '#7a1f2b'];
const HAIRS = ['Courte', 'Afro', 'Tresses', 'Chignon', 'Dégradé', 'Casquette', 'Locks', 'Queue', 'Voile', 'Casquette plate'];
const OUTS = ['T-shirt et jean', 'Boubou', 'Gilet et chemise', 'Robe', 'Sweat', 'Sport', 'Veste en jean'];
const LIM = [6, 10, 8, 10, 6, 7, 2];
const randLook = () => { const g = R2(2), h = g ? pick([0, 1, 2, 3, 6, 7, 8, 8]) : pick([0, 1, 4, 4, 5, 6, 9]), o = Math.random() < .22 ? 1 : g ? pick([0, 2, 3, 3, 4, 5, 6]) : pick([0, 2, 4, 5, 6, 6]); return { s: R2(6), h, hc: R2(8), t: R2(10), b: R2(6), o, g }; };
function R2(n) { return Math.floor(Math.random() * n); }
function okLook(k) {
  if (!Array.isArray(k) || k.length < 5 || k.length > 7) return null;
  const v = LIM.map((l, i) => Number.isInteger(k[i]) && k[i] >= 0 && k[i] < l ? k[i] : 0);
  return { s: v[0], h: v[1], hc: v[2], t: v[3], b: v[4], o: v[5], g: v[6] };
}
const packLook = L => [L.s, L.h, L.hc, L.t, L.b, L.o, L.g || 0];
const cleanName = s => String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g, '').trim().slice(0, 18);

/* ---------------- plan du quartier (en cases) ---------------- */
const LOTS = [
  { id: 'maison', name: 'Maison Diakhaby', sub: 'À propos · contact', x: 14, y: 14, w: 5, d: 5, fl: 2, wall: '#f3dcb5', roof: '#b8432f', rt: 'hip', door: { x: 16.5, y: 22.3 }, face: 'y', sign: 'MAISON DIAKHABY', porch: true, moor: .9, zel: 'green' },
  { id: 'studio', name: 'Studio de jeux vidéo', sub: 'Runaway · Momo · L’Ordre de l’Aube', x: 3, y: 13, w: 7, d: 6, fl: 2, wall: '#262a40', roof: '#30364f', rt: 'flat', door: { x: 6.5, y: 22.3 }, face: 'y', sign: 'GAME STUDIO', neon: '#4ff0ff', mural: { f: 1, k: 'game' } },
  { id: 'bureau', name: "Tour d'affaires", sub: 'Carrière', x: 29, y: 13, w: 6, d: 6, fl: 10, wall: '#7fb2de', roof: '#34495e', rt: 'flat', door: { x: 32.5, y: 22.3 }, face: 'y', sign: 'CARRIÈRE', glass: true },
  { id: 'biblio', name: 'Bibliothèque', sub: 'Les Cinq Royaumes', x: 39, y: 13, w: 5, d: 6, fl: 2, wall: '#e6d3b0', roof: '#5b3a8a', rt: 'hip', door: { x: 41.5, y: 22.3 }, face: 'y', sign: 'BIBLIOTHÈQUE', cols: true, moor: 1, zel: 'blue' },
  { id: 'ecole', name: 'Université', sub: 'Formations', x: 13, y: 2, w: 6, d: 6, fl: 3, wall: '#eadbbd', roof: '#2a64c4', rt: 'hip', door: { x: 22.3, y: 5.5 }, face: 'x', sign: 'UNIVERSITÉ', cols: true, flag: true, moor: 1, zel: 'blue' },
  { id: 'trophees', name: 'Salle des trophées', sub: 'Distinctions · engagement', x: 3, y: 2, w: 5, d: 5, fl: 2, wall: '#fbf0d4', roof: '#d9a521', rt: 'hip', door: { x: 5.5, y: 10.5 }, face: 'y', sign: 'TROPHÉES', cols: true, statue: true, moor: 1, zel: 'ochre' },
  { id: 'galerie', name: 'Galerie photo', sub: 'Sur le terrain', x: 14, y: 29, w: 6, d: 6, fl: 2, wall: '#f7f7f2', roof: '#e5484d', rt: 'flat', door: { x: 22.3, y: 32.5 }, face: 'x', sign: 'GALERIE', mural: { f: 0, k: 'fes' } },
  { id: 'cinema', name: 'Cinéma', sub: 'Bandes-annonces · vidéos', x: 28, y: 42, w: 9, d: 5, fl: 2, wall: '#3b2140', roof: '#2a1630', rt: 'flat', door: { x: 32.5, y: 41.2 }, face: 'n', sign: 'CINÉMA', neon: '#ffcf4a', screen: true },
  { id: 'competences', name: 'Centre des compétences', sub: 'Savoir-faire', x: 14, y: 39, w: 6, d: 5, fl: 2, wall: '#ffe19a', roof: '#e8742a', rt: 'hip', door: { x: 22.3, y: 41.5 }, face: 'x', sign: 'COMPÉTENCES' },
];
const SPOTS = {
  terrain: { name: 'Terrain de basket', sub: 'Basket-ball', x: 36.5, y: 30, area: [34, 28, 39, 32.2] },
  scene: { name: 'Scène DJ', sub: 'Musique · danse', x: 41, y: 36.4, area: [39, 35, 46, 38] },
  gym: { name: 'Salle de sport en plein air', sub: 'Gym', x: 42.5, y: 10.5, area: [39, 3, 46, 9.6], zone: true },
  atelier: { name: 'Atelier créatif', sub: 'Infographie · animation', x: 32.5, y: 10.5, area: [29, 3, 36, 9.6], zone: true },
  arcade: { name: "Salle d'arcade", sub: 'Jeux vidéo', x: 6.5, y: 25.7, area: [3, 27.6, 10, 34.5], zone: true },
  manga: { name: 'Coin manga Artnime', sub: 'Manga · animé', x: 6.5, y: 36.5, area: [3, 37.6, 10, 45], zone: true },
  cuisine: { name: 'Cuisine en plein air', sub: 'Cuisine', x: 43, y: 41.2, area: [40, 41.8, 46, 46.5], zone: true },
};
const ZONES = Object.values(SPOTS).filter(z => z.zone).map(z => ({ r: z.area, e: { x: z.x, y: z.y } }));
const inZone = p => ZONES.find(z => p.x >= z.r[0] && p.x <= z.r[2] && p.y >= z.r[1] && p.y <= z.r[3]);
const HOUSES = []
  .map(([x, y, w, d, c], i) => ({ x, y, w, d, fl: 1 + (i % 2), wall: c, roof: ['#8e3b2f', '#3b5f8e', '#4f7a3a', '#7a4f8e', '#8e5f3b', '#3b7a74'][i], rt: 'hip', deco: true }));
const STAGE = { x: 43, y: 35, w: 3, d: 3 };
const FOUNT = { x: 30.5, y: 30.5, r: 1.5 };
const PLAY = { x: 28.8, y: 35.8 };
const COURT = { x0: 34, y0: 28, x1: 39, y1: 32, cx: 36.5, cy: 30 };

/* ---------------- réseau de trottoirs ---------------- */
const LV = { V1: ['x', 22.3], V2: ['x', 25.7], H1: ['y', 22.3], H2: ['y', 25.7], H0: ['y', 10.5], H3: ['y', 36.5, 22.3] };
const CORNERS = [{ x: 22.3, y: 10.5, l: ['V1', 'H0'] }, { x: 25.7, y: 10.5, l: ['V2', 'H0'] }, { x: 22.3, y: 22.3, l: ['V1', 'H1'] }, { x: 25.7, y: 22.3, l: ['V2', 'H1'] }, { x: 22.3, y: 25.7, l: ['V1', 'H2'] }, { x: 25.7, y: 25.7, l: ['V2', 'H2'] }, { x: 22.3, y: 36.5, l: ['V1', 'H3'] }];
const inPark = p => p.x > 25.75 && p.y > 25.75;
function parkOK(x, y) {
  if (x < 26.3 || x > 47.3 || y < 26.3 || y > 41.3) return false;
  if (x > STAGE.x - .3 && y > STAGE.y - .3 && y < STAGE.y + STAGE.d + .3) return false;
  if (Math.hypot(x - FOUNT.x, y - FOUNT.y) < FOUNT.r + .6) return false;
  if (x > PLAY.x - 1.2 && x < PLAY.x + 3.6 && y > PLAY.y - 1.4 && y < PLAY.y + 4.4) return false;
  if (x > 44.8 && y > 27.4 && y < 32.6) return false;
  return true;
}
function snapLine(p) {
  let best = null, bd = 1e9;
  for (const k in LV) { const [ax, v, mx] = LV[k]; let d = Math.abs((ax === 'x' ? p.x : p.y) - v); if (mx && p.x > mx) d += p.x - mx; if (d < bd) { bd = d; best = k; } }
  const [ax, v, mx] = LV[best];
  return { p: ax === 'x' ? { x: v, y: clamp(p.y, .8, 47.2) } : { x: clamp(p.x, .8, mx || 47.2), y: v }, l: best };
}
function netRoute(a, la, b, lb) {
  const nodes = [a, b, ...CORNERS], n = nodes.length, E = Array.from({ length: n }, () => []);
  const lines = [[la], [lb], ...CORNERS.map(c => c.l)];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (lines[i].some(l => lines[j].includes(l))) { const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y); E[i].push([j, d]); E[j].push([i, d]); }
  const dist = Array(n).fill(1e9), prev = Array(n).fill(-1), done = Array(n).fill(false); dist[0] = 0;
  for (;;) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i; if (u < 0 || dist[u] >= 1e9) break; done[u] = true; for (const [v, d] of E[u]) if (dist[u] + d < dist[v]) { dist[v] = dist[u] + d; prev[v] = u; } }
  const out = []; let c = 1; while (c > 0) { out.unshift({ x: nodes[c].x, y: nodes[c].y }); c = prev[c]; if (c === -1) break; }
  return out;
}
function route(from, to) {
  const zf = inZone(from), zt = inZone(to);
  if (zf && zt && zf === zt) return [{ x: to.x, y: to.y }];
  if (zf) return [{ ...zf.e }, ...route(zf.e, to)];
  if (zt) return [...route(from, zt.e), { x: to.x, y: to.y }];
  const fp = inPark(from), tp = inPark(to);
  if (fp && tp) return [{ x: to.x, y: to.y }];
  const path = []; let a, la, b, lb;
  if (fp) { a = { x: clamp(from.x, 25.7, 47.2), y: 25.7 }; la = 'H2'; path.push(a); } else { const s = snapLine(from); a = s.p; la = s.l; }
  if (tp) { b = { x: clamp(to.x, 25.7, 47.2), y: 25.7 }; lb = 'H2'; } else { const s = snapLine(to); b = s.p; lb = s.l; }
  path.push(...netRoute(a, la, b, lb));
  if (tp) path.push({ x: to.x, y: to.y });
  return path;
}
function randomNetPoint() { const k = pick(Object.keys(LV)), [ax, v, mx] = LV[k], c = 1 + Math.random() * ((mx || 47) - 1); return ax === 'x' ? { x: v, y: c } : { x: c, y: v }; }

/* ---------------- moteur ---------------- */
const cv = $('game');
const renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new T.Scene();
scene.fog = new T.Fog(0xbfd9ff, 80, 330);
const camera = new T.PerspectiveCamera(40, 1, .4, 1200);
const U = { uTime: { value: 0 } };
const ANISO = renderer.capabilities.getMaxAnisotropy();
let composer = null, bloomPass = null;
function makeComposer() { // halo lumineux de nuit (qualité haute)
  if (composer || !T.EffectComposer || !T.UnrealBloomPass || !T.GammaCorrectionShader) return;
  try {
    const pr = renderer.getPixelRatio(), w = innerWidth, h = innerHeight;
    const rt = new T.WebGLRenderTarget(w * pr, h * pr, { type: renderer.capabilities.isWebGL2 ? T.HalfFloatType : T.UnsignedByteType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat });
    composer = new T.EffectComposer(renderer, rt); composer.setPixelRatio(pr); composer.setSize(w, h);
    composer.addPass(new T.RenderPass(scene, camera));
    bloomPass = new T.UnrealBloomPass(new T.Vector2(w / 2, h / 2), .8, .5, .72); composer.addPass(bloomPass);
    composer.addPass(new T.ShaderPass(T.GammaCorrectionShader));
  } catch (e) { composer = null; console.warn('bloom off', e); }
}
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  // en portrait (téléphone, tablette), on garde le même champ horizontal qu'à l'écran large pour voir autant de la ville
  const a = w / h; camera.fov = a >= 1.45 ? 40 : Math.min(66, 2 * Math.atan(Math.tan(20 * Math.PI / 180) * 1.45 / a) * 180 / Math.PI); camera.updateProjectionMatrix(); if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); } }
addEventListener('resize', resize); resize();

/* ---------------- textures dessinées ---------------- */
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = ANISO;
  if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
const grassTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#5d9e3f'; g.fillRect(0, 0, w, h);
  const r = mulberry(3);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `hsla(${95 + r() * 30},${40 + r() * 25}%,${28 + r() * 22}%,.55)`; g.fillRect(r() * w, r() * h, 2, 2 + r() * 3); }
}, [140, 140]);
const glowTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const cloudTex = canvasTex(256, 128, (g) => { const r = mulberry(9); for (let i = 0; i < 26; i++) { const x = 40 + r() * 176, y = 50 + r() * 40, rad = 18 + r() * 34; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); } });
const roadTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#3e434d'; g.fillRect(0, 0, w, h); const r = mulberry(5); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${r() * .06})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); } g.fillStyle = '#f2e6b0'; g.fillRect(w / 2 - 1.5, 0, 3, h * .45); g.fillStyle = '#d9d3c4'; g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h); }, [1, 60]);

/* sol du quartier, peint case par case */
function tileType(i, j) {
  if (i < 0 || j < 0 || i >= N || j >= N) return 'grass';
  if (i === 23 || i === 24 || j === 23 || j === 24) return 'road';
  if (i === 22 || i === 25 || j === 22 || j === 25) return 'walk';
  if (j === 10) return 'walk';
  if (j === 36 && i < 22) return 'walk';
  for (const z of Object.values(SPOTS)) if (z.zone) {
    const [x0, y0, x1, y1] = z.area;
    if (i >= x0 && i < x1 && j >= Math.floor(y0) && j < y1) return 'zone_' + Object.keys(SPOTS).find(k => SPOTS[k] === z);
    if (i === Math.floor(z.x) && ((j >= Math.min(z.y, y0) && j < Math.max(z.y, y0)) || (j >= y1 && j < z.y))) return 'path';
  }
  if (i >= 26 && j >= 26) {
    if (Math.hypot(i + .5 - FOUNT.x, j + .5 - FOUNT.y) < 2.6) return 'stone';
    if (i >= COURT.x0 && i < COURT.x1 && j >= COURT.y0 && j < COURT.y1) return 'court';
    if (i >= 27 && i < 33 && j >= 34 && j < 40) return 'sand';
    if (i >= 44 && j >= 27 && j < 33) return 'stone';
  }
  for (const b of LOTS) {
    if (i >= b.x && i < b.x + b.w && j >= b.y && j < b.y + b.d) return 'found';
    if (b.face === 'y' && i === Math.floor(b.door.x) && j >= b.y + b.d && j < Math.floor(b.door.y)) return 'path';
    if (b.face === 'x' && j === Math.floor(b.door.y) && i >= b.x + b.w && i < Math.floor(b.door.x)) return 'path';
    if (b.face === 'n' && i === Math.floor(b.door.x) && j >= Math.floor(b.door.y) && j < b.y) return 'path';
    if (i >= b.x - 1 && i < b.x + b.w + 1 && j >= b.y - 1 && j < b.y + b.d + 1) return 'lawn';
  }
  for (const b of HOUSES) if (i >= b.x - 1 && i < b.x + b.w + 1 && j >= b.y - 1 && j < b.y + b.d + 1) return 'lawn';
  if (i >= 26 && j >= 26) return 'park';
  return 'grass';
}
const townTex = canvasTex(2048, 2048, (g, W) => {
  const P = W / N, r = mulberry(11);
  const base = { zone_gym: [200, 18, 30], zone_atelier: [30, 40, 52], zone_arcade: [262, 30, 30], zone_manga: [28, 38, 58], zone_cuisine: [24, 22, 70], grass: [96, 48, 36], lawn: [100, 52, 42], park: [98, 50, 40], road: [220, 8, 27], walk: [40, 12, 80], stone: [38, 18, 76], court: [18, 58, 50], sand: [40, 45, 74], found: [35, 10, 70], path: [38, 30, 82] };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const t = tileType(i, j), [h, s, l] = base[t];
    g.fillStyle = `hsl(${h},${s}%,${l + (r() - .5) * 3}%)`; g.fillRect(i * P, j * P, P + 1, P + 1);
    const n = t === 'road' ? 40 : 70;
    for (let k = 0; k < n; k++) {
      const gl = ['grass', 'lawn', 'park'].includes(t);
      g.fillStyle = gl ? `hsla(${h - 10 + r() * 25},${s}%,${l - 12 + r() * 22}%,.6)` : `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${.05 + r() * .06})`;
      g.fillRect(i * P + r() * P, j * P + r() * P, gl ? 2 : 2.5, gl ? 3 + r() * 4 : 2.5);
    }
    if (t === 'walk' || t === 'stone') { g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1.5; for (let q = 0; q < 2; q++) for (let p = 0; p < 2; p++) g.strokeRect(i * P + p * P / 2, j * P + q * P / 2, P / 2, P / 2); }
    if (t === 'lawn' && r() < .1) for (let k = 0; k < 8; k++) { g.fillStyle = pick(['#ff6fa8', '#ffd23f', '#ffffff', '#b38cff', '#ff8a3d']); g.beginPath(); g.arc(i * P + r() * P, j * P + r() * P, 3, 0, 7); g.fill(); }
  }
  // nuances d'herbe à grande échelle + sentiers de latérite (terre rouge de Guinée)
  g.save(); g.beginPath();
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (['grass', 'park'].includes(tileType(i, j))) g.rect(i * P, j * P, P + .5, P + .5);
  g.clip();
  for (let k = 0; k < 70; k++) { const x = r() * W, y = r() * W, rad = P * (2 + r() * 5), gr = g.createRadialGradient(x, y, 0, x, y, rad), dry = r() < .45;
    gr.addColorStop(0, dry ? 'rgba(196,186,92,.32)' : 'rgba(30,80,30,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  g.lineCap = 'round';
  for (let k = 0; k < 9; k++) { let x = r() * W, y = r() * W, an = r() * 6; g.beginPath(); g.moveTo(x, y);
    for (let q = 0; q < 14; q++) { an += (r() - .5) * .7; x += Math.cos(an) * P * .9; y += Math.sin(an) * P * .9; g.lineTo(x, y); }
    g.strokeStyle = 'rgba(176,92,52,.55)'; g.lineWidth = P * .32; g.stroke(); g.strokeStyle = 'rgba(205,120,72,.35)'; g.lineWidth = P * .16; g.stroke(); }
  for (let k = 0; k < 600; k++) { g.fillStyle = `rgba(${r() < .5 ? '150,80,45' : '210,190,120'},.25)`; g.fillRect(r() * W, r() * W, 3, 3); }
  g.restore();
  // marquage
  g.setLineDash([P * .45, P * .45]); g.strokeStyle = '#f2e6b0'; g.lineWidth = 4;
  for (const [a, b, c, d] of [[24, 0, 24, 22], [24, 26, 24, 48], [0, 24, 22, 24], [26, 24, 48, 24]]) { g.beginPath(); g.moveTo(a * P, b * P); g.lineTo(c * P, d * P); g.stroke(); }
  g.setLineDash([]); g.fillStyle = 'rgba(255,255,255,.9)';
  for (let s = 0; s < 7; s++) { const o = (23.1 + s * .27) * P; g.fillRect(o, 22.1 * P, P * .14, P * .8); g.fillRect(o, 25.1 * P, P * .14, P * .8); g.fillRect(22.1 * P, o, P * .8, P * .14); g.fillRect(25.1 * P, o, P * .8, P * .14); g.fillRect(o, 10.1 * P, P * .14, P * .8); }
  // terrain de basket
  g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect((COURT.x0 + .2) * P, (COURT.y0 + .2) * P, (COURT.x1 - COURT.x0 - .4) * P, (COURT.y1 - COURT.y0 - .4) * P);
  g.beginPath(); g.moveTo(COURT.cx * P, (COURT.y0 + .2) * P); g.lineTo(COURT.cx * P, (COURT.y1 - .2) * P); g.stroke();
  g.beginPath(); g.arc(COURT.cx * P, COURT.cy * P, .8 * P, 0, 7); g.stroke();
  for (const [cx0, dir] of [[COURT.x0 + .2, 1], [COURT.x1 - .2, -1]]) { g.beginPath(); g.arc(cx0 * P, COURT.cy * P, 1.4 * P, -Math.PI / 2, Math.PI / 2, dir < 0); g.stroke(); }
  for (const [cx0, sg] of [[COURT.x1 - .3 - .19, -1], [COURT.x0 + .3 + .19, 1]]) { const a = Math.asin((COURT.cy - COURT.y0 - .2) / 1.85), e = sg < 0 ? COURT.x1 - .2 : COURT.x0 + .2, yy = COURT.cy - COURT.y0 - .35, b = Math.asin(yy / 1.85); g.beginPath(); g.moveTo(e * P, (COURT.cy - yy) * P); g.lineTo((cx0 + sg * Math.cos(b) * 1.85) * P, (COURT.cy - yy) * P); if (sg < 0) g.arc(cx0 * P, COURT.cy * P, 1.85 * P, Math.PI + b, Math.PI - b, true); else g.arc(cx0 * P, COURT.cy * P, 1.85 * P, -b, b); g.lineTo(e * P, (COURT.cy + yy) * P); g.stroke(); }
  // limites de terrains (pointillés)
  g.setLineDash([10, 9]); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3;
  for (const b of LOTS) g.strokeRect((b.x - 1) * P + 3, (b.y - 1) * P + 3, (b.w + 2) * P - 6, (b.d + 2) * P - 6);
  for (const z of Object.values(SPOTS)) if (z.zone) { const [x0, y0, x1, y1] = z.area; g.strokeRect(x0 * P + 3, y0 * P + 3, (x1 - x0) * P - 6, (y1 - y0) * P - 6); }
  g.setLineDash([]);
});
townTex.anisotropy = ANISO;

/* ---------------- géométrie ---------------- */
function part(geo, color, o = {}) {
  const m = new T.Matrix4(), q = new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0));
  m.compose(new T.Vector3(o.x || 0, o.y || 0, o.z || 0), q, new T.Vector3(o.sx || 1, o.sy || 1, o.sz || 1));
  const g = geo.clone(); g.applyMatrix4(m); return { geo: g, color };
}
function merge(parts) {
  let n = 0; const gs = parts.map(p => { const g = p.geo.index ? p.geo.toNonIndexed() : p.geo; n += g.attributes.position.count; return [g, p]; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const [g, p] of gs) {
    const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3);
    if (!g.attributes.normal) g.computeVertexNormals(); nor.set(g.attributes.normal.array, o * 3);
    if (p.colors) col.set(p.colors, o * 3); else { const cc = C(p.color); for (let i = 0; i < c; i++) { col[(o + i) * 3] = cc.r; col[(o + i) * 3 + 1] = cc.g; col[(o + i) * 3 + 2] = cc.b; } }
    o += c;
  }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); out.setAttribute('color', new T.BufferAttribute(col, 3));
  out.computeBoundingSphere(); return out;
}
const BOX = new T.BoxGeometry(1, 1, 1);
const CYL = n => new T.CylinderGeometry(1, 1, 1, n || 10);
const box = (w, h, d, x, y, z, c, o = {}) => part(BOX, c, { x, y, z, sx: w, sy: h, sz: d, ...o });
function hipRoof(w, d, h) {
  const al = w >= d, half = Math.abs(w - d) / 2;
  const A = [-w / 2, 0, -d / 2], B = [w / 2, 0, -d / 2], Cc = [w / 2, 0, d / 2], D = [-w / 2, 0, d / 2];
  const R1 = al ? [-half, h, 0] : [0, h, -half], R2 = al ? [half, h, 0] : [0, h, half];
  const tris = al ? [[A, B, R2], [A, R2, R1], [Cc, D, R1], [Cc, R1, R2], [D, A, R1], [B, Cc, R2], [A, D, Cc], [A, Cc, B]] : [[A, B, R1], [B, Cc, R2], [B, R2, R1], [Cc, D, R2], [D, A, R1], [D, R1, R2], [A, D, Cc], [A, Cc, B]];
  const arr = [];
  for (const t of tris) {
    const [p, q, r] = t, cx = (p[0] + q[0] + r[0]) / 3, cy = (p[1] + q[1] + r[1]) / 3, cz = (p[2] + q[2] + r[2]) / 3;
    const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const out = nx * cx + ny * (cy - (cy > .001 ? 0 : -1)) + nz * cz;
    if (out < 0) arr.push(...p, ...r, ...q); else arr.push(...p, ...q, ...r);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); g.computeVertexNormals(); return g;
}
const stdMat = (o = {}) => new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0, ...o });
/* saisons : teinte du feuillage et neige, partagées par les matériaux */
const SU = { uSnow: { value: 0 }, uSTint: { value: new T.Vector3(1, 1, 1) }, uSTintAmt: { value: 0 } };
const SNIP = {
  leaf: `float gr = clamp((diffuseColor.g - max(diffuseColor.r, diffuseColor.b)) * 5.0, 0.0, 1.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb * uSTint, vec3(1.0)), gr * uSTintAmt);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.92, .95, 1.0), uSnow * .85 * smoothstep(.35, .85, vSN.y));`,
  ground: `float gr = clamp((diffuseColor.g - max(diffuseColor.r, diffuseColor.b)) * 5.0, 0.0, 1.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb * uSTint, vec3(1.0)), gr * uSTintAmt * .8);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .95, 1.0), uSnow * mix(.35, .92, gr));`,
  roof: `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95, .97, 1.0), uSnow * .9 * smoothstep(.5, .8, vSN.y) * step(1.2, vSWy));`,
};
function seasonize(m, kind) {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(m, sh, r);
    Object.assign(sh.uniforms, SU);
    sh.vertexShader = 'varying vec3 vSN; varying float vSWy;\n' + sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n  vSN = normalize(mat3(modelMatrix) * objectNormal);').replace('#include <project_vertex>', '#include <project_vertex>\n  vSWy = (modelMatrix * vec4(transformed, 1.0)).y;');
    sh.fragmentShader = 'uniform float uSnow, uSTintAmt; uniform vec3 uSTint; varying vec3 vSN; varying float vSWy;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n    ' + SNIP[kind]);
  };
  m.customProgramCacheKey = () => 'season-' + kind + (prev ? prev.toString().length : 0);
  return m;
}
function swayMat(minH, amp, extra = {}) {
  const m = stdMat({ roughness: .8, ...extra });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.uTime;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float hh = max(position.y - ${minH.toFixed(2)}, 0.0);
      #ifdef USE_INSTANCING
        vec3 ip = instanceMatrix[3].xyz;
      #else
        vec3 ip = vec3(0.0);
      #endif
      transformed.x += sin(uTime * 1.4 + ip.x * .23 + ip.z * .17) * hh * ${amp.toFixed(3)};
      transformed.z += cos(uTime * 1.1 + ip.z * .29) * hh * ${(amp * .8).toFixed(3)};`);
  };
  return seasonize(m, 'leaf');
}
function mesh(geo, mat, shadow = true) { const m = new T.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; return m; }

/* ---------------- ciel, lumière, brouillard ---------------- */
const skyU = { top: { value: new T.Color('#2f7fe0') }, hor: { value: new T.Color('#bfe2ff') }, bot: { value: new T.Color('#9ab0c8') }, sunDir: { value: new T.Vector3(0, 1, 0) }, sunCol: { value: new T.Color('#fff1c4') }, sunVis: { value: 1 }, uLin: { value: 0 } };
const sky = new T.Mesh(new T.SphereGeometry(900, 32, 16), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform vec3 top,hor,bot,sunCol,sunDir; uniform float sunVis, uLin; varying vec3 vD;
    void main(){ vec3 d = normalize(vD); float h = d.y;
      vec3 c = h > 0.0 ? mix(hor, top, pow(clamp(h,0.0,1.0), .5)) : mix(hor, bot, pow(clamp(-h,0.0,1.0), .35));
      float s = max(dot(d, normalize(sunDir)), 0.0);
      c += sunCol * (pow(s, 900.0) * 3.0 + pow(s, 14.0) * .35) * sunVis;
      gl_FragColor = vec4(uLin > .5 ? pow(c, vec3(2.2)) : c, 1.0); }`
}));
sky.renderOrder = -10; scene.add(sky);
const starsGeo = new T.BufferGeometry(); { const a = []; const r = mulberry(21); for (let i = 0; i < 1100; i++) { const th = r() * Math.PI * 2, ph = Math.acos(r() * .95); a.push(Math.sin(ph) * Math.cos(th) * 850, Math.cos(ph) * 850, Math.sin(ph) * Math.sin(th) * 850); } starsGeo.setAttribute('position', new T.Float32BufferAttribute(a, 3)); }
const stars = new T.Points(starsGeo, new T.PointsMaterial({ color: 0xffffff, size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
scene.add(stars);
const moon = new T.Mesh(new T.SphereGeometry(14, 20, 14), new T.MeshBasicMaterial({ color: 0xf4f1e0, fog: false, transparent: true }));
scene.add(moon);
const hemi = new T.HemisphereLight(0xcfe6ff, 0x4a5a2a, .6); scene.add(hemi);
const sunL = new T.DirectionalLight(0xfff1d6, 2); sunL.castShadow = true;
sunL.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
Object.assign(sunL.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 260 });
sunL.shadow.bias = -.0004; sunL.shadow.normalBias = .03;
scene.add(sunL, sunL.target);
const moonL = new T.DirectionalLight(0x8fb0ff, 0); scene.add(moonL, moonL.target);
const clouds = [];
for (let i = 0; i < 16; i++) {
  const sp = new T.Sprite(new T.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false, opacity: .8 }));
  const a = R() * Math.PI * 2, d = 120 + R() * 380; sp.position.set(Math.cos(a) * d, 90 + R() * 60, Math.sin(a) * d);
  const s = 90 + R() * 110; sp.scale.set(s, s * .45, 1); sp.userData.v = .8 + R() * 1.5; clouds.push(sp); scene.add(sp);
}

/* ---------------- sol, routes, montagnes ---------------- */
{
  const outer = mesh(new T.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), seasonize(new T.MeshStandardMaterial({ map: grassTex, roughness: 1, color: C('#d9e8c8') }), 'ground'), false);
  outer.position.y = -.04; scene.add(outer);
  const town = mesh(new T.PlaneGeometry(N * S, N * S).rotateX(-Math.PI / 2), seasonize(new T.MeshStandardMaterial({ map: townTex, roughness: .95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 'ground'), false);
  scene.add(town);
  const rm = new T.MeshStandardMaterial({ map: roadTex, roughness: .9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const r1 = mesh(new T.PlaneGeometry(4, 700).rotateX(-Math.PI / 2), rm, false); r1.position.set(0, -.02, 0); scene.add(r1);
  const rm2 = rm.clone(); rm2.map = roadTex.clone(); rm2.map.needsUpdate = true; rm2.map.repeat.set(1, 60); rm2.map.wrapS = rm2.map.wrapT = T.RepeatWrapping;
  const r2 = mesh(new T.PlaneGeometry(4, 700).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), rm2, false); r2.position.set(0, -.02, 0); scene.add(r2);
  // bordures de trottoir
  const curbs = [];
  for (const s of [-1, 1]) for (const [a, b] of [[-48, -4], [4, 48]]) {
    curbs.push(box(b - a, .14, .16, (a + b) / 2, .07, s * 2.08, '#cfc8b8'), box(.16, .14, b - a, s * 2.08, .07, (a + b) / 2, '#cfc8b8'));
  }
  scene.add(mesh(merge(curbs), stdMat(), false));
  // montagnes
  const mparts = [];
  const noise = (x, y, z) => Math.sin(x * 2.1 + y) * .12 + Math.sin(z * 3.3 + x * 1.7) * .09 + Math.sin(y * 5.1 + z * 2.3) * .05;
  for (let i = 0; i < 18; i++) {
    const g = new T.IcosahedronGeometry(1, 3), p = g.attributes.position, cols = [];
    for (let k = 0; k < p.count; k++) { let x = p.getX(k), y = p.getY(k), z = p.getZ(k); const f = 1 + noise(x + i, y, z); p.setXYZ(k, x * f, Math.max(y, -.2) * f, z * f); }
    g.computeVertexNormals();
    const ang = i / 18 * Math.PI * 2 + R() * .2, d = 300 + R() * 140, sx = 70 + R() * 70, sy = 55 + R() * 70;
    const gp = part(g, '#3f6a3a', { x: Math.cos(ang) * d, y: -8, z: Math.sin(ang) * d, sx, sy, sz: sx * (.8 + R() * .4), ry: R() * 6 });
    const pp = gp.geo.index ? gp.geo.toNonIndexed() : gp.geo, pa = pp.attributes.position, colsA = new Float32Array(pa.count * 3);
    for (let k = 0; k < pa.count; k++) { const hh = clamp(pa.getY(k) / 110, 0, 1), c = C('#2f5a30').lerp(C('#6f8f6a'), hh); colsA[k * 3] = c.r; colsA[k * 3 + 1] = c.g; colsA[k * 3 + 2] = c.b; }
    mparts.push({ geo: pp, colors: colsA });
  }
  const mm = new T.Mesh(merge(mparts), stdMat({ roughness: 1 })); scene.add(mm);
}

/* ---------------- végétation ---------------- */
var grassIM = null;
function palmGeo() {
  const ps = []; let x = 0, y = 0;
  for (let i = 0; i < 8; i++) { const r0 = .2 - i * .012; ps.push(part(CYL(8), i % 2 ? '#80623d' : '#8f7148', { x, y: y + .45, sx: r0, sy: .92, sz: r0, rz: -.05 - i * .012 })); x += .06 + i * .03; y += .9; }
  const top = [x, y];
  for (let k = 0; k < 9; k++) {
    const g = new T.PlaneGeometry(1, 1, 2, 8), p = g.attributes.position, cols = new Float32Array(p.count * 3);
    for (let v = 0; v < p.count; v++) {
      const t = p.getY(v) + .5, wdt = .55 * Math.sin(Math.PI * Math.min(1, t * 1.15 + .08)) * (1 - t * .45);
      p.setXYZ(v, p.getX(v) * wdt * 2, .5 * t - 1.9 * t * t, t * 3.6);
      const c = C('#2f7f2f').lerp(C('#6fbf3a'), t * .8 + (k % 3) * .06); cols[v * 3] = c.r; cols[v * 3 + 1] = c.g; cols[v * 3 + 2] = c.b;
    }
    const gn = g.toNonIndexed(), cn = new Float32Array(gn.attributes.position.count * 3), idx = g.index.array;
    for (let q = 0; q < idx.length; q++) { const v = idx[q]; cn.set([cols[v * 3], cols[v * 3 + 1], cols[v * 3 + 2]], q * 3); }
    const pa = gn.attributes.position.array, rev = new Float32Array(pa.length), crev = new Float32Array(cn.length);
    for (let q = 0; q < pa.length; q += 9) { rev.set(pa.subarray(q, q + 3), q); rev.set(pa.subarray(q + 6, q + 9), q + 3); rev.set(pa.subarray(q + 3, q + 6), q + 6); crev.set(cn.subarray(q, q + 3), q); crev.set(cn.subarray(q + 6, q + 9), q + 3); crev.set(cn.subarray(q + 3, q + 6), q + 6); }
    for (const [arr, carr] of [[pa, cn], [rev, crev]]) {
      const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(new Float32Array(arr), 3));
      const nn = new Float32Array(arr.length); for (let q = 0; q < nn.length; q += 3) { nn[q + 1] = 1; } gg.setAttribute('normal', new T.BufferAttribute(nn, 3));
      const pp = part(gg, null, { x: top[0], y: top[1], ry: k / 9 * Math.PI * 2 + (k % 2) * .2, rx: -.1 - (k % 3) * .12 }); pp.colors = carr; ps.push(pp);
    }
  }
  for (let k = 0; k < 4; k++) ps.push(part(new T.SphereGeometry(.16, 8, 6), '#5a3d1e', { x: top[0] + Math.cos(k * 1.6) * .22, y: top[1] - .2, z: Math.sin(k * 1.6) * .22 }));
  return merge(ps);
}
function roundGeo() {
  const ps = [part(CYL(8), '#6e4e2e', { y: 1.4, sx: .22, sy: 2.8, sz: .22 })];
  const greens = ['#3e8a36', '#4c9c3e', '#357a33', '#5aa845'];
  for (let k = 0; k < 6; k++) { const a = k * 1.15, r0 = k ? .9 : 0; ps.push(part(new T.IcosahedronGeometry(1, 1), greens[k % 4], { x: Math.cos(a) * r0, y: 3.4 + (k ? R() * .9 : 1.1), z: Math.sin(a) * r0, sx: 1.4 + R() * .4, sy: 1.25 + R() * .3, sz: 1.4 + R() * .4 })); }
  return merge(ps);
}
function bushGeo() { const ps = []; for (let k = 0; k < 4; k++) ps.push(part(new T.IcosahedronGeometry(1, 1), ['#3f8f3a', '#4f9f45', '#2f7a35', '#5eab4e'][k], { x: Math.cos(k * 1.7) * .45, y: .5 + (k ? 0 : .2), z: Math.sin(k * 1.7) * .45, sx: .7, sy: .6, sz: .7 })); return merge(ps); }
function grassGeo() {
  const arr = [], col = [];
  for (let k = 0; k < 5; k++) { const a = k * 1.25, h = .35 + R() * .25, x = Math.cos(a) * .06, z = Math.sin(a) * .06, dx = Math.cos(a + 1.57) * .035, dz = Math.sin(a + 1.57) * .035, lx = Math.cos(a) * .12, lz = Math.sin(a) * .12;
    arr.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + lx, h, z + lz);
    const c0 = C('#3c7a2c'), c1 = C('#8cc85a'); col.push(c0.r, c0.g, c0.b, c0.r, c0.g, c0.b, c1.r, c1.g, c1.b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}

function flameGeo() { // flamboyant : grand parasol de fleurs rouges, l'arbre de Conakry
  const ps = [part(CYL(8), '#6b4a30', { y: 1.5, sx: .26, sy: 3, sz: .26 })];
  for (let k = 0; k < 3; k++) { const a = k * 2.1; ps.push(part(CYL(6), '#6b4a30', { x: Math.cos(a) * .7, y: 3.3, z: Math.sin(a) * .7, sx: .12, sy: 1.6, sz: .12, rz: Math.cos(a) * .7, rx: -Math.sin(a) * .7 })); }
  const cols = ['#e8452c', '#f05a28', '#2f7a33', '#d93a2a', '#3f8a3a', '#ff6b35', '#e8452c'];
  for (let k = 0; k < 9; k++) { const a = k * .7, r0 = k ? 1.1 + (k % 3) * .5 : 0; ps.push(part(new T.IcosahedronGeometry(1, 1), cols[k % cols.length], { x: Math.cos(a) * r0, y: 4.1 + (k % 2) * .3, z: Math.sin(a) * r0, sx: 1.5, sy: .55, sz: 1.5 })); }
  return merge(ps);
}
function mangoGeo() { // manguier : couronne dense et sombre
  const ps = [part(CYL(8), '#5a3d24', { y: 1, sx: .3, sy: 2, sz: .3 })];
  for (let k = 0; k < 7; k++) { const a = k * .9, r0 = k ? .95 : 0; ps.push(part(new T.IcosahedronGeometry(1, 1), ['#2d6a2a', '#357a30', '#28602a'][k % 3], { x: Math.cos(a) * r0, y: 3 + (k ? (k % 3) * .35 : .8), z: Math.sin(a) * r0, sx: 1.55, sy: 1.35, sz: 1.55 })); }
  for (let k = 0; k < 6; k++) ps.push(part(new T.SphereGeometry(.12, 6, 5), '#f0a020', { x: Math.cos(k * 1.1) * 1.6, y: 2.4 + (k % 2) * .4, z: Math.sin(k * 1.1) * 1.6 }));
  return merge(ps);
}
function cypressGeo() { // cyprès des jardins marocains
  const ps = [part(CYL(6), '#5a3d24', { y: .4, sx: .12, sy: .8, sz: .12 })];
  for (let k = 0; k < 4; k++) ps.push(part(new T.ConeGeometry(.75 - k * .12, 2.2, 8), ['#2c5a32', '#336a38', '#2a5530'][k % 3], { y: 1.6 + k * 1.15 }));
  return merge(ps);
}
function oliveGeo() { // olivier : feuillage gris-vert irrégulier
  const ps = [part(CYL(6), '#7a6a55', { y: .8, sx: .2, sy: 1.6, sz: .2, rz: .2 }), part(CYL(6), '#7a6a55', { x: .3, y: 1.7, sx: .1, sy: 1, sz: .1, rz: -.5 })];
  for (let k = 0; k < 6; k++) { const a = k * 1.05; ps.push(part(new T.IcosahedronGeometry(.8, 1), ['#8fa46a', '#7d9460', '#9cb078'][k % 3], { x: Math.cos(a) * .8, y: 2.2 + (k % 2) * .4, z: Math.sin(a) * .8, sx: 1.1, sy: .7, sz: 1.1 })); }
  return merge(ps);
}
function bougaGeo() { // bougainvillier grimpant
  const ps = [], r = mulberry(5); for (let k = 0; k < 22; k++) { const y = .3 + r() * 3.2, sp = .25 + (y / 3.4) * .7; ps.push(part(new T.IcosahedronGeometry(.2 + r() * .12, 0), ['#d81b78', '#e83e8c', '#c2185b', '#2f7a35', '#f06aa8', '#3f8a3a'][k % 6], { x: (r() - .5) * 2 * sp, y, z: (r() - .5) * .35 })); }
  ps.push(part(CYL(5), '#6b4a30', { y: 1.4, sx: .05, sy: 2.8, sz: .05 }));
  return merge(ps);
}
const freeTile = (x, y) => {
  if (x > 21.4 && x < 26.6) return false; if (y > 21.4 && y < 26.6) return false;
  if (y > 9.4 && y < 11.6) return false; if (x < 22.6 && y > 35.4 && y < 37.6) return false;
  for (const b of [...LOTS, ...HOUSES]) if (x > b.x - 1.2 && x < b.x + b.w + 1.2 && y > b.y - 1.2 && y < b.y + b.d + 1.2) return false;
  for (const z of Object.values(SPOTS)) if (z.zone) { const [x0, y0, x1, y1] = z.area; if (x > x0 - 1 && x < x1 + 1 && y > y0 - 1.4 && y < y1 + 1) return false; }
  if (x > 25.6 && y > 25.6) return false;
  for (const b of LOTS) { if (b.face === 'n') continue; if (b.face === 'y' ? (Math.abs(x - b.door.x) < 2.6 && y > b.y + b.d - .5 && y < b.door.y + .5) : (Math.abs(y - b.door.y) < 2.6 && x > b.x + b.w - .5 && x < b.door.x + .5)) return false; }
  return true;
};
function instanced(geo, mat, list, shadow = true) {
  const im = new T.InstancedMesh(geo, mat, list.length); const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  list.forEach((it, i) => { e.set(it.rx || 0, it.ry || 0, it.rz || 0); q.setFromEuler(e); m.compose(new T.Vector3(it.x, it.y || 0, it.z), q, new T.Vector3(it.s, it.sy || it.s, it.s)); im.setMatrixAt(i, m); if (it.c) im.setColorAt(i, C(it.c)); });
  im.castShadow = shadow; im.receiveShadow = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; scene.add(im); return im;
}
{
  const palms = [], rounds = [], bushes = [], grass = [], flowers = [], flames = [], mangos = [], cyps = [], olives = [], bougas = [];
  const pickTree = () => { const r = R(); return r < .3 ? palms : r < .52 ? flames : r < .72 ? mangos : r < .86 ? olives : rounds; };
  const tint = () => pick(['#ffffff', '#f0ffe8', '#e8f5d8', '#fff8e8']);
  for (let i = 0; i < 1200 && palms.length + rounds.length + flames.length + mangos.length + olives.length < 95; i++) {
    const x = .6 + R() * 46.8, y = .6 + R() * 46.8;
    if (!freeTile(x, y) || [...palms, ...rounds, ...flames, ...mangos, ...olives].some(t => Math.hypot(t.tx - x, t.ty - y) < 2.2)) continue;
    const o = { tx: x, ty: y, x: wx(x), z: wz(y), s: .8 + R() * .45, ry: R() * 6, c: tint() };
    pickTree().push(o);
  }
  for (const [x, y] of [[26.8, 26.8], [47.2, 26.8], [47.2, 34], [26.8, 33.4], [33.6, 40.6], [38.4, 41], [26.8, 41.2], [47.4, 40], [33.4, 26.8]]) palms.push({ x: wx(x), z: wz(y), s: 1, ry: R() * 6, c: '#ffffff' });
  for (let c = 0; c < 70; c++) { // forêt en bosquets d'une même essence
    const a = R() * Math.PI * 2, d = 60 + Math.pow(R(), .7) * 180, cx = Math.cos(a) * d, cz = Math.sin(a) * d, list = R() < .35 ? palms : pickTree(), n = 6 + Math.floor(R() * 12), sp = 6 + R() * 10;
    for (let k = 0; k < n; k++) { const X = cx + (R() - .5) * sp * 2, Z = cz + (R() - .5) * sp * 2; if (Math.abs(X) < 6 || Math.abs(Z) < 6 || (Math.abs(X) < 51 && Math.abs(Z) < 51)) continue; list.push({ x: X, z: Z, s: .9 + R() * .8, ry: R() * 6, c: tint() }); }
  }
  for (let i = 0; i < 260; i++) { const a = R() * Math.PI * 2, d = 56 + R() * 200, X = Math.cos(a) * d, Z = Math.sin(a) * d; if (Math.abs(X) < 6 || Math.abs(Z) < 6 || (Math.abs(X) < 51 && Math.abs(Z) < 51)) continue; pickTree().push({ x: X, z: Z, s: .9 + R() * .7, ry: R() * 6, c: tint() }); }
  // cyprès en allée devant les bâtiments mauresques, bougainvilliers sur les façades
  for (const b of LOTS) if (b.moor) {
    const X0 = wx(b.x), Z0 = wz(b.y), W = b.w * S, D = b.d * S;
    const corners = [[X0 - .3, Z0 - .3], [X0 + W + .3, Z0 - .3], [X0 - .3, Z0 + D + .3], [X0 + W + .3, Z0 + D + .3]];
    corners.forEach(([x, z], k) => { if (k % 3 === 0 || R() < .5) bougas.push({ x, z, s: 1 + R() * .3, ry: R() * 6 }); });
    if (b.face === 'y') for (const dx of [-2.6, 2.6]) cyps.push({ x: wx(b.door.x) + dx, z: Z0 + D + 3.6, s: .9 + R() * .2, ry: R() * 6 });
    else for (const dz of [-2.6, 2.6]) cyps.push({ x: X0 + W + 3.6, z: wz(b.door.y) + dz, s: .9 + R() * .2, ry: R() * 6 });
  }
  for (const h of HOUSES) bougas.push({ x: wx(h.x) - .3, z: wz(h.y + h.d) + .3, s: 1.1, ry: 0 }, { x: wx(h.x + h.w) + .3, z: wz(h.y) - .3, s: 1, ry: 2 });
  for (let i = 0; i < 360; i++) { const x = rr(0, 48), y = rr(0, 48); if (freeTile(x, y) || (inPark({ x, y }) && parkOK(x, y) && (y > 39.5 || x > 46.6))) bushes.push({ x: wx(x), z: wz(y), s: .7 + R() * .7, ry: R() * 6, c: tint() }); }
  for (const b of [...LOTS, ...HOUSES]) for (let k = 0; k < 6; k++) { const side = k % 2, t = R(); bushes.push({ x: wx(side ? b.x - .5 : b.x + t * b.w), z: wz(side ? b.y + t * b.d : b.y - .5), s: .6 + R() * .4, ry: R() * 6, c: tint() }); }
  const gN = small ? 4500 : 9000;
  for (let i = 0; i < gN * 3 && grass.length < gN; i++) {
    const x = rr(-6, 54), y = rr(-6, 54), t = tileType(Math.floor(x), Math.floor(y));
    if (!['grass', 'lawn', 'park'].includes(t)) continue;
    if (x > 21 && x < 27 || y > 21 && y < 27) continue;
    grass.push({ x: wx(x), z: wz(y), s: .8 + R() * .9, ry: R() * 6, c: pick(['#ffffff', '#e6f2c8', '#f4ffe0', '#d8ecb0']) });
  }
  for (let i = 0; i < 1400 && flowers.length < 560; i++) {
    const x = rr(0, 48), y = rr(0, 48), t = tileType(Math.floor(x), Math.floor(y));
    if (t !== 'lawn' && !(t === 'park' && R() < .4)) continue;
    flowers.push({ x: wx(x), y: .22 + R() * .15, z: wz(y), s: .7 + R() * .6, c: pick(['#ff5c8a', '#ffd23f', '#ffffff', '#b38cff', '#ff8a3d', '#ff3d3d']) });
  }
  instanced(palmGeo(), swayMat(3, .018), palms).receiveShadow = false;
  instanced(roundGeo(), swayMat(2.5, .02), rounds);
  instanced(flameGeo(), swayMat(3, .015), flames);
  instanced(mangoGeo(), swayMat(2, .012), mangos);
  instanced(oliveGeo(), swayMat(1.5, .02), olives);
  instanced(cypressGeo(), swayMat(1, .012), cyps);
  instanced(bougaGeo(), swayMat(.5, .02), bougas, false);
  instanced(bushGeo(), swayMat(.3, .03), bushes);
  grassIM = instanced(grassGeo(), swayMat(0, .12, { side: T.DoubleSide }), grass, false);
  instanced(merge([part(new T.IcosahedronGeometry(.09, 0), '#ffffff'), part(new T.IcosahedronGeometry(.07, 0), '#ffffff', { x: .1, y: -.04 }), part(new T.IcosahedronGeometry(.07, 0), '#ffffff', { x: -.06, z: .08, y: -.03 })]), stdMat({ roughness: .6 }), flowers, false);
}

/* ---------------- bâtiments ---------------- */
const glassMat = new T.MeshStandardMaterial({ color: C('#28456b'), roughness: .12, metalness: .55 });
const litMat = new T.MeshStandardMaterial({ color: C('#ffe2a0'), emissive: C('#ffb54d'), emissiveIntensity: 0, roughness: .3 });
const neonMats = [];
const chimneys = [], hitBoxes = [], lotOutlines = {};
function signTex(text, fg, bg, neon) {
  return canvasTex(1024, 192, (g, w, h) => {
    if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(8, 8, w - 16, h - 16, 40) : g.rect(8, 8, w - 16, h - 16); g.fill(); }
    g.font = '700 110px Fredoka, Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = 110; while (g.measureText(text).width > w - 90 && fs > 40) { fs -= 6; g.font = `700 ${fs}px Fredoka, Nunito, sans-serif`; }
    if (neon) { g.shadowColor = fg; g.shadowBlur = 30; }
    g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 6);
  });
}
/* ---------------- identité Fès – Conakry ---------------- */
// crépi, tuiles, salissures : bruit procédural dans le matériau des bâtiments
const plasterMat = stdMat();
plasterMat.onBeforeCompile = sh => {
  sh.vertexShader = 'varying vec3 vWP; varying vec3 vWN;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
  sh.fragmentShader = `varying vec3 vWP; varying vec3 vWN;
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  float sl = abs(vWN.y), n1 = vn(vWP * 2.7) * .6 + vn(vWP * 13.0) * .4, k = .9 + .15 * n1;
  if (sl < .3) { k *= mix(.8, 1.0, smoothstep(.2, 1.3, vWP.y)); k *= 1.0 - .08 * smoothstep(.55, 1.0, vn(vec3(vWP.x * .6, vWP.y * .12, vWP.z * .6))); }
  else if (sl < .97) { k *= .82 + .18 * smoothstep(.0, .2, fract(vWP.y * 2.6)); k *= .94 + .06 * step(.5, fract((vWP.x + vWP.z) * 1.7 + floor(vWP.y * 2.6) * .5)); }
  diffuseColor.rgb *= k;`);
};
seasonize(plasterMat, 'roof');
// zellige : étoiles à 8 branches
function zelligeTex(pal, rep) {
  return canvasTex(256, 256, (g, w) => {
    const [bg, a, b, c, line] = pal; g.fillStyle = bg; g.fillRect(0, 0, w, w);
    const star = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 16; i++) { const rr = i % 2 ? r * .62 : r, an = i * Math.PI / 8 - Math.PI / 2; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.closePath(); g.fill(); g.strokeStyle = line; g.lineWidth = 3; g.stroke(); };
    const cross = (x, y, r, col) => { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = col; g.fillRect(-r, -r * .32, 2 * r, r * .64); g.fillRect(-r * .32, -r, r * .64, 2 * r); g.strokeStyle = line; g.lineWidth = 2.5; g.strokeRect(-r, -r * .32, 2 * r, r * .64); g.restore(); };
    for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256], [128, 128]]) { star(x, y, 58, a); star(x, y, 30, c); }
    for (const [x, y] of [[128, 0], [0, 128], [256, 128], [128, 256]]) cross(x, y, 40, b);
    g.strokeStyle = line; g.lineWidth = 2; g.globalAlpha = .35; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } g.globalAlpha = 1;
  }, rep);
}
const ZEL = { blue: ['#f4ecd8', '#1f5fa8', '#2f8f6b', '#e9b949', '#20324f'], green: ['#f1e6cf', '#24795a', '#c0533a', '#2f64a8', '#1d2a33'], ochre: ['#f6ead2', '#c0533a', '#1f5fa8', '#e2b23f', '#3a2418'] };
// tissu wax
function waxTex(seed, pal) {
  return canvasTex(256, 256, (g, w) => {
    const r = mulberry(seed); g.fillStyle = pal[0]; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 9; i++) { const x = r() * w, y = r() * w, R0 = 22 + r() * 30; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x, y, R0 * (1 - k * .24), 0, 7); g.fillStyle = pal[1 + (k + i) % (pal.length - 1)]; g.fill(); } }
    for (let i = 0; i < 14; i++) { const x = r() * w, y = r() * w, an = r() * 6; g.save(); g.translate(x, y); g.rotate(an); g.fillStyle = pal[1 + i % (pal.length - 1)]; g.beginPath(); g.ellipse(0, 0, 22, 8, 0, 0, 7); g.fill(); g.restore(); }
    g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 160; i++) { g.beginPath(); g.arc(r() * w, r() * w, 1.6, 0, 7); g.fill(); }
  });
}
const WAX = [waxTex(7, ['#e8622c', '#1d4e9e', '#f6c234', '#1f8a5b', '#5a1f6e']), waxTex(13, ['#1d4e9e', '#f6c234', '#e8622c', '#ffffff', '#1f8a5b']), waxTex(29, ['#1f8a5b', '#f6c234', '#c2185b', '#1d4e9e', '#ffffff']), waxTex(41, ['#c2185b', '#f6c234', '#1d4e9e', '#ffffff', '#e8622c'])];
// arc outrepassé (porte mauresque) dessiné sur une toile transparente
function horseshoe(path, cx, ys, hw, r, flipY) { // path: Shape (y vers le haut) ou contexte 2D (y vers le bas, flipY = hauteur)
  const yc = ys + Math.sqrt(Math.max(r * r - hw * hw, 0)), phi = Math.asin((yc - ys) / r), Y = v => flipY ? flipY - v : v;
  path.moveTo(cx - hw, Y(0)); path.lineTo(cx - hw, Y(ys));
  if (flipY) path.arc(cx, Y(yc), r, Math.PI - phi, phi, false); else path.absarc(cx, yc, r, Math.PI + phi, -phi, true);
  path.lineTo(cx + hw, Y(0));
}
const archTex = (() => {
  const K = 200; // pixels par mètre ; plan de 2.6 m × 3.6 m
  return canvasTex(520, 720, (g) => {
    const H = 720, cx = 260;
    // cadre en stuc + bande de zellige
    g.beginPath(); horseshoe(g, cx, 2.4 * K, 1.05 * K, 1.18 * K, H); g.closePath();
    g.save(); g.clip(); g.fillStyle = '#f7efe0'; g.fillRect(0, 0, 520, H);
    const zt = zelligeTex(ZEL.blue).image; g.globalAlpha = .95; for (let y = 0; y < H; y += 128) for (let x = 0; x < 520; x += 128) g.drawImage(zt, x, y, 128, 128); g.globalAlpha = 1;
    g.restore();
    g.beginPath(); horseshoe(g, cx, 2.4 * K, .92 * K, 1.03 * K, H); g.closePath(); g.fillStyle = '#efe1c6'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#b8743f'; g.stroke();
    // ouverture : tympan en bois sculpté au-dessus de la porte, transparent en dessous
    g.save(); g.beginPath(); horseshoe(g, cx, 2.4 * K, .76 * K, .86 * K, H); g.closePath(); g.clip();
    g.clearRect(0, 0, 520, H);
    const top = H - 2.42 * K; g.fillStyle = '#6b3f22'; g.fillRect(0, 0, 520, top);
    g.strokeStyle = '#e9b949'; g.lineWidth = 4; for (let i = 0; i < 11; i++) { const an = Math.PI + i * Math.PI / 10; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx + Math.cos(an) * 220, top + Math.sin(an) * 220); g.stroke(); }
    for (const [rr, col] of [[150, '#1f5fa8'], [105, '#c0533a'], [60, '#2f8f6b']]) { g.beginPath(); g.arc(cx, top, rr, Math.PI, 0); g.lineWidth = 10; g.strokeStyle = col; g.stroke(); }
    g.restore();
    g.beginPath(); horseshoe(g, cx, 2.4 * K, 1.05 * K, 1.18 * K, H); g.lineWidth = 8; g.strokeStyle = '#8a5a34'; g.stroke();
  });
})();
const archMat = new T.MeshStandardMaterial({ map: archTex, transparent: true, alphaTest: .4, roughness: .7, side: T.DoubleSide });
const zelMats = {}; const zelMat = (k, rx) => { const key = k + rx; if (!zelMats[key]) { const t = zelligeTex(ZEL[k], [rx, 1]); zelMats[key] = new T.MeshStandardMaterial({ map: t, roughness: .35, metalness: .05 }); } return zelMats[key]; };
// fresques murales
const muralTex = {
  fes: () => canvasTex(1024, 512, (g, w, h) => {
    const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#2a3f8f'); sk.addColorStop(.55, '#f08a4b'); sk.addColorStop(1, '#ffd27a'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(w * .5, h * .58, 90, 0, 7); g.fill();
    g.fillStyle = '#7a3b2e'; g.beginPath(); g.moveTo(0, h * .7); for (let x = 0; x <= w; x += 32) g.lineTo(x, h * .62 + Math.sin(x * .013) * 30 + Math.sin(x * .041) * 12); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    // remparts de Fès (gauche) et palmiers / cases de Conakry (droite)
    g.fillStyle = '#c9864f'; for (let x = 20; x < 420; x += 70) { g.fillRect(x, h * .55, 60, h * .3); for (let k = 0; k < 3; k++) g.fillRect(x + k * 22, h * .52, 14, 18); }
    g.fillStyle = '#5b2a1d'; g.beginPath(); horseshoe(g, 210, 70, 38, 44, h * .85); g.fill();
    g.fillStyle = '#2e5e2e'; for (const x of [640, 760, 900]) { g.fillRect(x, h * .42, 10, h * .4); for (let k = 0; k < 7; k++) { g.save(); g.translate(x + 5, h * .42); g.rotate(-1.3 + k * .43); g.beginPath(); g.ellipse(44, 0, 48, 9, 0, 0, 7); g.fill(); g.restore(); } }
    g.fillStyle = '#a9744a'; g.fillRect(700, h * .66, 90, 70); g.fillStyle = '#6e4a2a'; g.beginPath(); g.moveTo(690, h * .66); g.lineTo(745, h * .54); g.lineTo(800, h * .66); g.fill();
    // bandes aux couleurs de la Guinée et du Maroc
    for (const [i, c] of ['#ce1126', '#fcd116', '#009460', '#c1272d', '#006233'].entries()) { g.fillStyle = c; g.fillRect(0, h - 26 + i * 0, w, 0); g.fillRect(i * (w / 5), h - 22, w / 5, 22); }
    g.font = '700 64px Fredoka, Nunito, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff8e6'; g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 8; g.fillText('FÈS  ✦  CONAKRY', w / 2, 92);
  }),
  game: () => canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#141833'; g.fillRect(0, 0, w, h); const r = mulberry(4);
    for (let i = 0; i < 80; i++) { g.fillStyle = `hsla(${180 + r() * 140},90%,65%,${.3 + r() * .5})`; g.fillRect(r() * w, r() * h * .6, 4, 4); }
    const P = 16; const spr = (x, y, rows, pal) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') { g.fillStyle = pal[ch]; g.fillRect(x + i * P, y + j * P, P, P); } }));
    spr(120, 190, ['..aaaa..', '.aaaaaa.', '.abbbba.', '.bcbbcb.', '.bbbbbb.', '..dddd..', '.dddddd.', '.b.dd.b.', '..e..e..', '.ee..ee.'], { a: '#3a2418', b: '#c68642', c: '#141833', d: '#4ff0ff', e: '#ff4fa3' });
    spr(780, 160, ['...ff...', '..ffff..', '.fgffgf.', '.ffffff.', '..ffff..', '.f.ff.f.', 'f..ff..f'], { f: '#ff4fa3', g: '#ffffff' });
    g.fillStyle = '#2b8a3e'; for (let x = 0; x < w; x += P) g.fillRect(x, h - 90, P - 1, P - 1); g.fillStyle = '#6b4a2a'; g.fillRect(0, h - 74, w, 74);
    g.font = '700 70px "Courier New", monospace'; g.textAlign = 'center'; g.fillStyle = '#4ff0ff'; g.shadowColor = '#4ff0ff'; g.shadowBlur = 18; g.fillText('RUNAWAY', w / 2, 120);
    g.fillStyle = '#ffd23f'; g.shadowColor = '#ffd23f'; g.font = '700 46px "Courier New", monospace'; g.fillText('THE LEGEND OF MOMO', w / 2, 190);
    g.fillStyle = '#ffe2a0'; g.shadowColor = '#ffb020'; g.font = '700 44px Georgia, serif'; g.fillText('L’ORDRE DE L’AUBE', w / 2, 262);
  }),
};
// plan collé sur une face du bâtiment (même repère que "along")
function facePlane(faces, fi, u, y, out, w, h, mat) {
  const [fx, fz, nz, nx] = faces[fi], m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
  if (nz) { m.position.set(fx + u, y, fz + nz * out); m.rotation.y = nz > 0 ? 0 : Math.PI; }
  else { m.position.set(fx + nx * out, y, fz - nx * u); m.rotation.y = nx > 0 ? Math.PI / 2 : -Math.PI / 2; }
  m.receiveShadow = true; return m;
}

function buildBuilding(b) {
  const G = new T.Group(), W = b.w * S, D = b.d * S, fh = b.glass ? 3.1 : 3.4, H = b.fl * fh + .4;
  G.position.set(wx(b.x) + W / 2, 0, wz(b.y) + D / 2);
  const parts = [], wparts = [], glass = [], lit = [], seed = mulberry(Math.round(b.x * 31 + b.y * 7));
  // socle + murs
  parts.push(box(W + .3, .4, D + .3, 0, .2, 0, '#b9b2a3'));
  parts.push(box(W, H, D, 0, H / 2 + .2, 0, b.glass ? '#5f86ad' : b.wall));
  for (let f = 1; f < b.fl; f++) parts.push(box(W + .12, .16, D + .12, 0, .2 + f * fh, 0, b.glass ? '#c9d9ea' : new T.Color(b.wall).offsetHSL(0, 0, -.08).getStyle()));
  parts.push(box(W + .2, .25, D + .2, 0, H + .2, 0, b.glass ? '#d7e3ef' : '#ffffff'));
  // portes et fenêtres sur les 4 faces
  const faces = [[0, D / 2, 1, 0, W], [0, -D / 2, -1, 0, W], [W / 2, 0, 0, 1, D], [-W / 2, 0, 0, -1, D]];
  const doorFace = b.deco ? 0 : b.face === 'y' ? 0 : b.face === 'n' ? 1 : 2;
  const doorU = b.deco ? 0 : b.face !== 'x' ? (b.door.x - b.x) * S - W / 2 : (b.door.y - b.y) * S - D / 2;
  faces.forEach(([fx, fz, nz, nx, len], fi) => {
    const along = (u, v, out, w, h, dp, c) => {
      const o = nz ? { x: fx + u, z: fz + nz * out, sx: w, sz: dp } : { x: fx + nx * out, z: fz - nx * u, sx: dp, sz: w };
      return part(BOX, c, { ...o, y: v, sy: h });
    };
    const ww = b.glass ? 1.3 : 1.05, step = b.glass ? 1.6 : 2.1;
    const n = Math.max(1, Math.floor((len - .8) / step));
    for (let f = 0; f < b.fl; f++) for (let k = 0; k < n; k++) {
      const u = -((n - 1) * step) / 2 + k * step, v = .2 + f * fh + fh * .55;
      if (fi === doorFace && f === 0 && Math.abs(u - doorU) < 1.6) continue;
      if (b.mural && fi === b.mural.f) continue;
      if (b.screen && fi === doorFace && f > 0) continue;
      if (!b.glass) { wparts.push(along(u, v, .03, ww + .22, 1.55, .08, '#ffffff')); wparts.push(along(u, v - .86, .12, ww + .35, .1, .2, '#e8e2d6')); }
      (seed() < .42 ? lit : glass).push(along(u, v, .08, ww, b.glass ? 2.2 : 1.3, .06, '#ffffff'));
      if (!b.glass && fi < 3 && seed() < .35) { // volets
        wparts.push(along(u - ww / 2 - .28, v, .07, .3, 1.4, .06, new T.Color(b.roof).getStyle()), along(u + ww / 2 + .28, v, .07, .3, 1.4, .06, new T.Color(b.roof).getStyle()));
      }
    }
    if (b.glass) for (let k = 0; k <= Math.round(len / 1.6); k++) wparts.push(along(-len / 2 + k * len / Math.round(len / 1.6), H / 2 + .2, .1, .12, H, .12, '#d7e3ef'));
    if (fi === doorFace) {
      const u = doorU;
      wparts.push(along(u, 1.45, .05, 1.9, 2.7, .12, '#ffffff'));
      wparts.push(along(u, 1.35, .1, 1.5, 2.4, .08, b.glass ? '#1d3e66' : '#6b3f22'));
      wparts.push(along(u + .5, 1.3, .18, .08, .08, .08, '#d9b45a'));
      if (!b.deco) {
        parts.push(along(u, .12, 1.0, 2.6, .24, 1.6, '#d6cfbf'));
        if (b.moor) { const sc = b.moor, ty = .15 + 3.6 * sc + .12; parts.push(along(u, ty, .55, 3.3 * sc, .14, 1.1, '#2e7d5b'), along(u, ty + .14, .4, 3.0 * sc, .12, .8, '#3f9a70'), along(u, ty - .14, .5, 3.1 * sc, .1, .9, '#7a4a2a'), along(u - 1.4 * sc, ty - .45, .35, .12, .6, .12, '#7a4a2a'), along(u + 1.4 * sc, ty - .45, .35, .12, .6, .12, '#7a4a2a')); }
        else for (let s = 0; s < 5; s++) parts.push(along(u - 1.2 + s * .6, 3.1 - .0, .55 + .0, .6, .1, 1.3, s % 2 ? '#ffffff' : (b.neon || b.roof)));
      }
    }
  });
  // colonnes, porche
  if (b.cols || b.porch) {
    const nC = b.porch ? 2 : 4, faceX = b.face === 'x';
    for (let k = 0; k < nC; k++) {
      const u = (k - (nC - 1) / 2) * (b.porch ? 3.4 : 2.2) + (b.porch ? doorU : 0);
      const pos = faceX ? { x: W / 2 + 1.1, z: u } : { x: u, z: D / 2 + 1.1 };
      parts.push(part(CYL(12), '#fbf7ee', { ...pos, y: (b.porch ? 3.2 : H) / 2 + .2, sx: .22, sy: b.porch ? 3.2 : H, sz: .22 }));
    }
    const len = b.porch ? 5.2 : (faceX ? D : W) * .85;
    parts.push(faceX ? box(2.6, .3, len, W / 2 + 1, (b.porch ? 3.4 : H) + .3, b.porch ? doorU : 0, '#f4efe2') : box(len, .3, 2.6, b.porch ? doorU : 0, (b.porch ? 3.4 : H) + .3, D / 2 + 1, '#f4efe2'));
    if (b.cols && !b.porch) parts.push(faceX ? box(2.6, .3, len, W / 2 + 1, .15, 0, '#d6cfbf') : box(len, .3, 2.6, 0, .15, D / 2 + 1, '#d6cfbf'));
  }
  // toit
  if (b.rt === 'hip') {
    const rh = 1.6 + Math.min(W, D) * .28, rg = hipRoof(W + 1.1, D + 1.1, rh), cols = new Float32Array(rg.attributes.position.count * 3), rc = C(b.roof);
    for (let k = 0; k < rg.attributes.position.count; k++) { const sh = .85 + (k % 6 < 3 ? .1 : 0); cols[k * 3] = rc.r * sh; cols[k * 3 + 1] = rc.g * sh; cols[k * 3 + 2] = rc.b * sh; }
    parts.push({ ...part(rg, null, { y: H + .32 }), colors: cols });
    if (b.deco || b.id === 'maison') { const cx0 = W * .22, cz0 = -D * .18; parts.push(box(.7, rh + .6, .7, cx0, H + rh * .6, cz0, '#8a5a44')); chimneys.push(new T.Vector3(G.position.x + cx0, H + rh + 1.2, G.position.z + cz0)); }
  } else {
    parts.push(box(W + .3, .6, .3, 0, H + .6, D / 2, '#ffffff'), box(W + .3, .6, .3, 0, H + .6, -D / 2, '#ffffff'), box(.3, .6, D, W / 2, H + .6, 0, '#ffffff'), box(.3, .6, D, -W / 2, H + .6, 0, '#ffffff'));
    parts.push(box(1.6, .9, 1.2, -W * .2, H + .75, -D * .15, '#b9c2cc'), box(1, .5, 1, W * .2, H + .55, D * .1, '#9aa5b1'));
    if (b.glass) { parts.push(part(CYL(6), '#4a5560', { x: 0, y: H + 4, sx: .1, sy: 7.5, sz: .1 })); }
    if (b.id === 'galerie') for (let k = 0; k < 3; k++) parts.push(box(1.4, .7, 1.4, -W * .25 + k * W * .25, H + .7, D * .2, pick(['#e5484d', '#ffcf3f', '#1c6fd6'])));
  }
  const m1 = mesh(merge(parts), plasterMat); G.add(m1);
  const fp = [], mW = wparts.length ? mesh(merge(wparts), plasterMat) : null; if (mW) G.add(mW);
  if (b.moor) { // porte en arc outrepassé + soubassement en zellige
    const sc = b.moor; const ap = facePlane(faces, doorFace, doorU, .15 + 1.8 * sc, .17, 2.6 * sc, 3.6 * sc, archMat); G.add(ap); fp.push(ap);
    faces.forEach((f, fi) => { const len = f[4], zp = facePlane(faces, fi, 0, .7, .025, len + .02, 1.0, zelMat(b.zel || 'blue', Math.max(1, Math.round(len / 1.1)))); G.add(zp); fp.push(zp); });
  }
  if (b.screen) { // écran géant : bande-annonce de The Legend of Momo
    const vid = document.createElement('video'); vid.src = 'vid/parcours.mp4'; vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = 'none'; vid.setAttribute('playsinline', '');
    const poster = new T.TextureLoader().load('img/film-poster.jpg'); poster.encoding = T.sRGBEncoding;
    const vt = new T.VideoTexture(vid); vt.encoding = T.sRGBEncoding;
    const sm2 = new T.MeshBasicMaterial({ map: poster, toneMapped: false }); const sw2 = Math.min(W * .45, 7.2), sh2 = sw2 * 9 / 16, scy = 3.15 + sh2 / 2;
    const scr = facePlane(faces, doorFace, 0, scy, .12, sw2, sh2, sm2); G.add(scr);
    G.add(facePlane(faces, doorFace, 0, scy, .08, sw2 + .5, sh2 + .5, new T.MeshStandardMaterial({ color: C('#111015'), roughness: .5 })));
    CINE = { vid, vt, poster, mat: sm2, pos: new T.Vector3(G.position.x, H / 2, G.position.z - D / 2), playing: false };
  }
  if (b.mural) { const f = faces[b.mural.f], len = f[4], mw = len * .86, mh = Math.min(H - 1, mw * .5), mt = new T.MeshStandardMaterial({ map: muralTex[b.mural.k](), roughness: .85 }); G.add(facePlane(faces, b.mural.f, 0, .2 + .6 + mh / 2, .03, mw, mh, mt)); }
  const mG = glass.length ? mesh(merge(glass), glassMat, false) : null, mL = lit.length ? mesh(merge(lit), litMat, false) : null; if (mG) G.add(mG); if (mL) G.add(mL);
  // enseigne
  if (b.sign) {
    const tex = signTex(b.sign, b.neon || '#ffffff', b.neon ? 'rgba(10,12,30,.9)' : b.glass ? 'rgba(20,40,70,.9)' : new T.Color(b.roof).getStyle(), !!b.neon);
    const mt = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new T.Color(0xffffff), emissiveIntensity: b.neon ? 1.2 : 0, transparent: true, roughness: .6 });
    if (b.neon) neonMats.push(mt); else signMats.push(mt);
    const sw = Math.min(b.face === 'x' ? D : W, 9) * .78, sm = new T.Mesh(new T.PlaneGeometry(sw, sw * .1875), mt);
    const sy = b.glass ? 4.2 : Math.min(H - .6, 4.4);
    if (b.face === 'x') { sm.position.set(W / 2 + .14, sy, b.porch ? 0 : 0); sm.rotation.y = Math.PI / 2; } else if (b.face === 'n') { sm.position.set(0, b.screen ? H + 1.15 : sy, -D / 2 - .14); sm.rotation.y = Math.PI; } else { sm.position.set(0, sy, D / 2 + .14); }
    if (b.cols && !b.glass) { if (b.face === 'x') sm.position.x += 2.25; else sm.position.z += 2.25; sm.position.y = H + .3 + .9; }
    G.add(sm); b._sign = sm;
  }
  if (b.neon) { // néons sur les arêtes
    const np = []; for (const [x, z] of [[W / 2, D / 2], [-W / 2, D / 2], [W / 2, -D / 2]]) np.push(box(.12, H, .12, x, H / 2 + .2, z, '#ffffff'));
    np.push(box(W, .12, .12, 0, H + .4, D / 2 + .1, '#ffffff'), box(.12, .12, D, W / 2 + .1, H + .4, 0, '#ffffff'));
    const nm = new T.MeshStandardMaterial({ color: C(b.neon), emissive: C(b.neon), emissiveIntensity: 1.4 }); neonMats.push(nm);
    b._neon = new T.Mesh(merge(np), nm); G.add(b._neon);
  }
  if (b.flag) G.add(makeFlag(W / 2 + 3.4, D / 2 - 1.5));
  if (b.statue) G.add(makeTrophy(0, D / 2 + 3.4));
  if (b.glass) { const bl = new T.Mesh(new T.SphereGeometry(.28, 10, 8), new T.MeshBasicMaterial({ color: 0xff3030 })); bl.position.set(0, H + 7.8, 0); G.add(bl); blinkers.push(bl); }
  scene.add(G);
  if (!b.deco) {
    const hb = new T.Mesh(new T.BoxGeometry(W + 1, H + 4, D + 1), new T.MeshBasicMaterial({ visible: false })); hb.position.copy(G.position); hb.position.y = (H + 4) / 2; hb.userData.lot = b; scene.add(hb); hitBoxes.push(hb);
    const ol = new T.LineLoop(new T.BufferGeometry().setFromPoints([new T.Vector3(-W / 2 - 2, .08, -D / 2 - 2), new T.Vector3(W / 2 + 2, .08, -D / 2 - 2), new T.Vector3(W / 2 + 2, .08, D / 2 + 2), new T.Vector3(-W / 2 - 2, .08, D / 2 + 2)]), new T.LineBasicMaterial({ color: 0x8cff6a }));
    ol.position.copy(G.position); ol.position.y = 0; ol.visible = false; scene.add(ol); lotOutlines[b.id] = ol;
  }
  const cb = new T.Mesh(new T.BoxGeometry(W + 1.2, H + (b.rt === 'hip' ? 3.5 : 1), D + 1.2), new T.MeshBasicMaterial({ visible: false })); cb.position.set(G.position.x, (H + (b.rt === 'hip' ? 3.5 : 1)) / 2, G.position.z); cb.updateMatrixWorld(); camBlock.push(cb);
  Object.assign(b, { H, G, W, D, fh, faces, doorFace, doorU, _w: mW, _gl: mG, _lt: mL, _fp: fp }); return G;
}
var camBlock = [], CINE = null;
const signMats = [], blinkers = [], flags = [];
function makeFlag(x, z) {
  const g = new T.Group();
  g.add(mesh(new T.CylinderGeometry(.07, .09, 9, 8), new T.MeshStandardMaterial({ color: C('#dcdcdc'), metalness: .6, roughness: .3 })));
  g.children[0].position.y = 4.5;
  const tex = canvasTex(96, 64, (c) => { c.fillStyle = '#ce1126'; c.fillRect(0, 0, 32, 64); c.fillStyle = '#fcd116'; c.fillRect(32, 0, 32, 64); c.fillStyle = '#009460'; c.fillRect(64, 0, 32, 64); });
  const fg = new T.PlaneGeometry(2.4, 1.6, 12, 4); fg.translate(1.2, 0, 0);
  const f = new T.Mesh(fg, new T.MeshStandardMaterial({ map: tex, side: T.DoubleSide, roughness: .8 })); f.position.y = 8.1; f.castShadow = true; g.add(f);
  fg.userData.base = fg.attributes.position.array.slice(); flags.push(fg);
  g.position.set(x, 0, z); return g;
}
function makeTrophy(x, z) {
  const g = new T.Group(), gold = new T.MeshStandardMaterial({ color: C('#ffcf4a'), metalness: .85, roughness: .25 });
  const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; const r = t < .15 ? .9 - t * 2 : t < .35 ? .25 : t < .45 ? .4 + (t - .35) * 4 : .8 + Math.sin((t - .45) / .55 * 1.4) * .5; pts.push(new T.Vector2(r, t * 3.4)); }
  const cup = mesh(new T.LatheGeometry(pts, 24), gold); cup.position.y = 1.4; g.add(cup);
  const ped = mesh(new T.BoxGeometry(2.2, 1.4, 2.2), new T.MeshStandardMaterial({ color: C('#efe8d8'), roughness: .7 })); ped.position.y = .7; g.add(ped);
  for (const s of [-1, 1]) { const h = mesh(new T.TorusGeometry(.45, .09, 8, 16, Math.PI), gold); h.position.set(s * 1.1, 3.6, 0); h.rotation.z = s * -Math.PI / 2; g.add(h); }
  g.position.set(x, 0, z); return g;
}
[...LOTS, ...HOUSES].forEach(buildBuilding);
// clôtures et haies des maisons
{
  const fp = [];
  for (const h of HOUSES) {
    const x0 = wx(h.x) - 1.3, z0 = wz(h.y) - 1.3, x1 = wx(h.x + h.w) + 1.3, z1 = wz(h.y + h.d) + 1.3, cxm = (x0 + x1) / 2;
    for (let x = x0; x <= x1; x += .8) if (Math.abs(x - cxm) > 1.1) fp.push(box(.12, .9, .12, x, .45, z1, '#f6f2ea'));
    fp.push(box(cxm - 1.1 - x0, .08, .06, (x0 + cxm - 1.1) / 2, .7, z1, '#f6f2ea'), box(x1 - cxm - 1.1, .08, .06, (x1 + cxm + 1.1) / 2, .7, z1, '#f6f2ea'));
    fp.push(box(.5, 1.1, .5, cxm + 1.7, .55, z1 + .5, '#2b4a6a'), box(.5, .3, .6, cxm + 1.7, 1.2, z1 + .5, '#e5484d'));
    fp.push(box(1.0, .9, 3.2, x1 - .6, .45, (z0 + z1) / 2, '#3f8a3a'));
  }
  scene.add(mesh(merge(fp), stdMat()));
}

/* ---------------- mobilier urbain ---------------- */
const LAMPS = [];
for (const c of [3, 7.5, 14.5, 18.5, 29.5, 33.5, 37.5, 41.5, 45.5]) LAMPS.push({ x: 21.9, y: c }, { x: 26.1, y: c }, { x: c, y: 21.9 }, { x: c, y: 26.1 });
for (const c of [2, 8, 12.5, 18, 29, 35, 40, 46]) LAMPS.push({ x: c, y: 10.1 });
for (const c of [3, 11, 17]) LAMPS.push({ x: c, y: 36.1 });
LAMPS.push({ x: 33.6, y: 27.4 }, { x: 39.6, y: 27.4 }, { x: 27.3, y: 33.4 }, { x: 36.2, y: 34 }, { x: 45, y: 40.6 });
const BENCHES = [{ x: 28.0, y: 30.5, r: Math.PI / 2 }, { x: 30.5, y: 33.3, r: 0 }, { x: 33.4, y: 33.6, r: 0 }, { x: 46.7, y: 34.4, r: -Math.PI / 2 }, { x: 4.6, y: 41.6, r: 0 }, { x: 8.4, y: 41.6, r: 0 }];
const lampHeads = [];
{
  const lp = [], hp = [];
  for (const l of LAMPS) {
    const X = wx(l.x), Z = wz(l.y);
    lp.push(part(CYL(8), '#2d3440', { x: X, y: 2.3, z: Z, sx: .08, sy: 4.6, sz: .08 }), part(CYL(8), '#2d3440', { x: X, y: .15, z: Z, sx: .2, sy: .3, sz: .2 }), box(.5, .14, .5, X, 4.72, Z, '#2d3440'));
    hp.push(box(.36, .34, .36, X, 4.45, Z, '#ffffff')); lampHeads.push(new T.Vector3(X, 4.45, Z));
  }
  for (const b of BENCHES) {
    const X = wx(b.x), Z = wz(b.y), cs = Math.cos(b.r), sn = Math.sin(b.r);
    const rot = (dx, dz) => [X + dx * cs + dz * sn, Z - dx * sn + dz * cs];
    for (let s = 0; s < 3; s++) { const [a, c] = rot(0, -.2 + s * .2); lp.push(box(1.9, .07, .16, a, .5, c, '#a3693c', { ry: b.r })); }
    for (let s = 0; s < 2; s++) { const [a, c] = rot(0, .32); lp.push(box(1.9, .14, .06, a, .75 + s * .22, c, '#a3693c', { ry: b.r })); }
    for (const dx of [-.8, .8]) { const [a, c] = rot(dx, 0); lp.push(box(.08, .5, .6, a, .25, c, '#2d3440', { ry: b.r })); }
  }
  // poubelles et arrêt de bus
  for (const [x, y] of [[21.9, 16], [26.1, 40], [16, 26.1], [36, 21.9]]) lp.push(part(CYL(10), '#2f6f4a', { x: wx(x), y: .45, z: wz(y), sx: .28, sy: .9, sz: .28 }));
  { const bx = wx(26.2), bz = wz(17); lp.push(box(1.2, .1, 3, bx, 2.5, bz, '#5c6b85'), box(.08, 2.5, .08, bx + .5, 1.25, bz - 1.4, '#5c6b85'), box(.08, 2.5, .08, bx + .5, 1.25, bz + 1.4, '#5c6b85'), box(.05, 1.6, 2.8, bx + .55, 1.4, bz, '#a9d2f0'), box(.4, .1, 2.4, bx + .3, .5, bz, '#a3693c')); }
  scene.add(mesh(merge(lp), stdMat({ roughness: .6 })));
  const headMat = new T.MeshStandardMaterial({ vertexColors: true, color: C('#fff3cf'), emissive: C('#ffcc70'), emissiveIntensity: 0 });
  scene.add(new T.Mesh(merge(hp), headMat)); lampHeadMat = headMat;
}
var lampHeadMat;
const glowPts = new T.Points(new T.BufferGeometry().setFromPoints(lampHeads), new T.PointsMaterial({ map: glowTex, color: C('#ffcf80'), size: 5, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }));
scene.add(glowPts);
const pools = instanced(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glowTex, color: C('#ffc46b'), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4 }), LAMPS.map(l => ({ x: wx(l.x), y: .06, z: wz(l.y), s: 9 })), false);


/* portes Bab aux sorties du quartier (remparts de Fès) */
{
  const sh = new T.Shape(); sh.moveTo(-6.2, 0); sh.lineTo(6.2, 0); sh.lineTo(6.2, 10.6); sh.lineTo(-6.2, 10.6); sh.lineTo(-6.2, 0);
  const hole = new T.Path(); horseshoe(hole, 0, 3.6, 3.9, 4.3); hole.lineTo(-3.9, 0); sh.holes.push(hole);
  const geo = new T.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false, curveSegments: 24 }); geo.translate(0, 0, -.8);
  const zt = zelligeTex(ZEL.blue); zt.repeat.set(.42, .42);
  const face = new T.MeshStandardMaterial({ map: zt, roughness: .4 }), side = new T.MeshStandardMaterial({ color: C('#d29a62'), roughness: .9 });
  const crenel = []; for (let k = -6; k <= 6; k += 1.5) crenel.push(box(.8, .8, 1.6, k, 11.1, 0, '#d29a62'));
  crenel.push(box(13.4, .5, 2.1, 0, 10.65, 0, '#2e7d5b'));
  for (const sx of [-1, 1]) crenel.push(box(2.2, 12, 2.2, sx * 7.1, 6, 0, '#c98c55'), box(2.6, .4, 2.6, sx * 7.1, 12.2, 0, '#2e7d5b'));
  const cg = merge(crenel);
  const signM = new T.MeshStandardMaterial({ map: signTex('BAB DIAKHABY', '#fff3d6', '#1f5fa8'), transparent: true, roughness: .6 });
  for (const [x, z, ry] of [[0, -47, 0], [0, 47, Math.PI], [-47, 0, Math.PI / 2], [47, 0, -Math.PI / 2]]) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
    const m = new T.Mesh(geo, [face, side]); m.castShadow = m.receiveShadow = true; g.add(m);
    g.add(mesh(cg, plasterMat));
    for (const sz of [1, -1]) { const sg = new T.Mesh(new T.PlaneGeometry(5.2, .98), signM); sg.position.set(0, 9.95, sz * .82); if (sz < 0) sg.rotation.y = Math.PI; g.add(sg); }
    scene.add(g);
  }
}

/* fontaine */
const fountainJets = [];
{
  const X = wx(FOUNT.x), Z = wz(FOUNT.y), stone = new T.MeshStandardMaterial({ color: C('#d8cdb7'), roughness: .8 });
  const ring = new T.Mesh(new T.CylinderGeometry(FOUNT.r * S + .45, FOUNT.r * S + .55, .7, 8, 1, true), zelMat('blue', 8)); ring.position.set(X, .35, Z); ring.rotation.y = Math.PI / 8; ring.castShadow = ring.receiveShadow = true; scene.add(ring);
  const lip = mesh(new T.RingGeometry(FOUNT.r * S + .2, FOUNT.r * S + .68, 8, 1).rotateX(-Math.PI / 2), stone); lip.position.set(X, .71, Z); lip.rotation.y = Math.PI / 8; scene.add(lip);
  const inner = mesh(new T.CylinderGeometry(FOUNT.r * S + .3, FOUNT.r * S + .3, .7, 8, 1, true), new T.MeshStandardMaterial({ color: C('#1f5fa8'), side: T.BackSide, roughness: .4 })); inner.position.set(X, .35, Z); inner.rotation.y = Math.PI / 8; scene.add(inner);
  const water = new T.Mesh(new T.CircleGeometry(FOUNT.r * S, 40).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: C('#3f8fd0'), roughness: .05, metalness: .3, transparent: true, opacity: .88 }));
  water.position.set(X, .62, Z); scene.add(water); fountainWater = water;
  const col = mesh(new T.CylinderGeometry(.35, .5, 2.2, 16), stone); col.position.set(X, 1.1, Z); scene.add(col);
  const bowl = mesh(new T.CylinderGeometry(1.3, .5, .5, 24), stone); bowl.position.set(X, 2.3, Z); scene.add(bowl);
  const N2 = 360, pg = new T.BufferGeometry(), arr = new Float32Array(N2 * 3);
  for (let i = 0; i < N2; i++) fountainJets.push({ a: Math.random() * 6.28, t: Math.random(), v: .8 + Math.random() * .5 });
  pg.setAttribute('position', new T.BufferAttribute(arr, 3));
  jetPts = new T.Points(pg, new T.PointsMaterial({ color: C('#bfe6ff'), size: .11, transparent: true, opacity: .7, depthWrite: false })); jetPts.userData.c = [X, Z]; scene.add(jetPts);
}
var fountainWater, jetPts;

/* basket */
let hoopW = null; // panier ouest, masqué pendant le duel (il est devant la caméra)
const balls = [];
{
  for (const [x, dir] of [[COURT.x0 + .3, 1], [COURT.x1 - .3, -1]]) {
    const X = wx(x), Z = wz(COURT.cy), hp = [];
    hp.push(part(CYL(8), '#3a3f48', { x: X - dir * .4, y: 1.8, z: Z, sx: .1, sy: 3.6, sz: .1 }), box(.12, 1.1, 1.8, X, 3.5, Z, '#ffffff'), box(.14, .5, .6, X + dir * .02, 3.4, Z, '#e5484d'));
    hp.push(part(new T.TorusGeometry(.3, .035, 6, 16), '#ff7a1a', { x: X + dir * .38, y: 3.05, z: Z, rx: Math.PI / 2 }));
    const hm = mesh(merge(hp), stdMat({ roughness: .5 })); scene.add(hm); if (dir > 0) hoopW = hm;
  }
}
/* scène DJ et piste */
const danceTiles = [], spots = [];
{
  const X = wx(STAGE.x), Z = wz(STAGE.y), Wd = STAGE.w * S;
  const sp = [box(Wd, 1, Wd, X + Wd / 2, .5, Z + Wd / 2, '#3a2d5c'), box(Wd, .12, Wd, X + Wd / 2, 1.06, Z + Wd / 2, '#22183a')];
  for (const [dx, dz] of [[.3, .3], [.3, Wd - .3], [Wd - .3, .3]]) sp.push(box(.18, 5.5, .18, X + dx, 3.75, Z + dz, '#9aa5b1'));
  sp.push(box(.18, .18, Wd - .4, X + .3, 6.5, Z + Wd / 2, '#9aa5b1'), box(Wd - .4, .18, .18, X + Wd / 2, 6.5, Z + .3, '#9aa5b1'));
  sp.push(box(.9, 1.6, .9, X + .7, 1.9, Z + Wd - .7, '#151515'), box(.9, 1.6, .9, X + Wd - .7, 1.9, Z + .7, '#151515'));
  sp.push(box(1.6, 1, .8, X + 2.6, 1.6, Z + 2.6, '#1d1830', { ry: -Math.PI / 4 }));
  scene.add(mesh(merge(sp), stdMat({ roughness: .5 })));
  for (let i = 39; i < 43; i++) for (let j = 35; j < 38; j++) {
    const m = new T.MeshStandardMaterial({ color: C('#2c2344'), emissive: new T.Color(0), roughness: .3 });
    const t = new T.Mesh(new T.BoxGeometry(S - .06, .1, S - .06), m); t.position.set(wx(i) + 1, .05, wz(j) + 1); t.receiveShadow = true; scene.add(t); danceTiles.push({ m, i, j });
  }
  for (let k = 0; k < 4; k++) {
    const cg = new T.CylinderGeometry(.12, 2.4, 8, 20, 1, true); cg.translate(0, -4, 0);
    const cone = new T.Mesh(cg, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    cone.position.set(X + .4 + (k % 2) * (Wd - .8) * 0 + .3, 6.4, Z + .5 + k * (Wd - 1) / 3); scene.add(cone); spots.push(cone);
  }
}
/* aire de jeux (comme dans un vrai parc) */
const PLAYPATH = [];
{
  const X = wx(PLAY.x), Z = wz(PLAY.y), wood = '#b87a45', pp = [];
  for (const [dx, dz] of [[0, 0], [2, 0], [0, 2], [2, 2]]) pp.push(box(.2, 3.6, .2, X + dx, 1.8, Z + dz, wood));
  pp.push(box(2.3, .2, 2.3, X + 1, 1.6, Z + 1, '#c98d55'));
  for (const s of [0, 2]) pp.push(box(2.2, .5, .08, X + 1, 2, Z + s, wood));
  const roof = hipRoof(2.8, 2.8, 1.2); pp.push(part(roof, '#3f8a5a', { x: X + 1, y: 3.6, z: Z + 1 }));
  // échelle
  for (const s of [-.35, .35]) pp.push(box(.08, 2.1, .08, X - .55, 1, Z + 1 + s, wood, { rz: -.35 }));
  for (let r0 = 0; r0 < 5; r0++) pp.push(box(.08, .06, .7, X - .2 - r0 * .17, .25 + r0 * .33, Z + 1, wood));
  // toboggan
  pp.push(box(3.6, .1, .9, X + 3.6, .95, Z + 1, '#35b34a', { rz: -.42 }), box(3.6, .3, .08, X + 3.6, 1.1, Z + 1.45, '#35b34a', { rz: -.42 }), box(3.6, .3, .08, X + 3.6, 1.1, Z + .55, '#35b34a', { rz: -.42 }));
  // tunnel
  pp.push(part(new T.CylinderGeometry(.6, .6, 2.6, 18, 1, true), '#2f9a8a', { x: X + 1, y: 2.2, z: Z - 1.4, rx: Math.PI / 2 }));
  // balançoire
  pp.push(box(.12, 2.6, .12, X - 1.6, 1.3, Z + 3.8, wood), box(.12, 2.6, .12, X + 1.6, 1.3, Z + 3.8, wood), box(3.3, .14, .14, X, 2.6, Z + 3.8, wood));
  scene.add(mesh(merge(pp), stdMat({ roughness: .7 })));
  swing = new T.Group(); swing.position.set(X, 2.6, Z + 3.8);
  swing.add(mesh(merge([box(.03, 1.9, .03, -.3, -.95, 0, '#888'), box(.03, 1.9, .03, .3, -.95, 0, '#888'), box(.8, .08, .35, 0, -1.9, 0, '#e5484d')]), stdMat()));
  scene.add(swing);
  // trajet des enfants : sol → échelle → plateforme → toboggan → retour
  PLAYPATH.push([X - 1.3, 0, Z + 1], [X - .5, 1.7, Z + 1], [X + 1, 1.7, Z + 1], [X + 2, 1.7, Z + 1], [X + 5.2, .25, Z + 1], [X + 5.6, 0, Z + 2.6], [X + 1, 0, Z + 3], [X - 1.3, 0, Z + 2.4]);
}
var swing;

var SOLIDX = [];
/* ---------------- espaces des centres d'intérêt ---------------- */
const zoneScreens = [], zoneLanterns = [], zoneNeon = [];
function zoneSign(text, x, y, ry, col, neon) {
  const g = new T.Group(), wood = new T.MeshStandardMaterial({ color: C('#6b4a2a'), roughness: .8 });
  for (const s of [-1.3, 1.3]) { const p = mesh(new T.BoxGeometry(.12, 3.2, .12), wood); p.position.set(s, 1.6, 0); g.add(p); }
  const tex = signTex(text, neon ? col : '#ffffff', neon ? 'rgba(12,14,30,.95)' : col, !!neon);
  const mt = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new T.Color(0xffffff), emissiveIntensity: neon ? 1.2 : 0, transparent: true, side: T.DoubleSide });
  if (neon) neonMats.push(mt); else signMats.push(mt);
  const b = new T.Mesh(new T.PlaneGeometry(3, .56), mt); b.position.y = 2.9; g.add(b);
  g.position.set(wx(x), 0, wz(y)); g.rotation.y = ry; scene.add(g);
}
{ // gym
  const P0 = [], A = SPOTS.gym.area, metal = '#2d3440';
  const X = v => wx(v), Z = v => wz(v);
  for (const [x, y] of [[39.8, 4], [42.2, 4]]) P0.push(part(CYL(8), metal, { x: X(x), y: 1.3, z: Z(y), sx: .07, sy: 2.6, sz: .07 }));
  P0.push(part(CYL(8), '#c9ced6', { x: X(41), y: 2.55, z: Z(4), sx: .04, sy: 4.8, sz: .04, rz: Math.PI / 2 }));
  P0.push(box(.6, .42, 1.8, X(43.6), .42, Z(4.6), '#20242c'), box(.08, 1.3, .08, X(43.4), .65, Z(3.6), metal), box(.08, 1.3, .08, X(43.8), .65, Z(3.6), metal));
  P0.push(part(CYL(8), '#c9ced6', { x: X(43.6), y: 1.25, z: Z(3.6), sx: .03, sy: 2.2, sz: .03, rz: Math.PI / 2 }));
  for (const s of [-1, 1]) P0.push(part(CYL(18), '#151515', { x: X(43.6) + s * .85, y: 1.25, z: Z(3.6), sx: .32, sy: .07, sz: .32, rz: Math.PI / 2 }));
  P0.push(box(1.8, .9, .5, X(45.3), .45, Z(6.6), metal));
  for (let k = 0; k < 4; k++) { const dx = -.6 + k * .4; P0.push(part(CYL(8), '#9aa5b1', { x: X(45.3) + dx, y: .97, z: Z(6.6), sx: .025, sy: .32, sz: .025, rz: Math.PI / 2 }), part(new T.SphereGeometry(.07, 8, 6), '#20242c', { x: X(45.3) + dx - .15, y: .97, z: Z(6.6) }), part(new T.SphereGeometry(.07, 8, 6), '#20242c', { x: X(45.3) + dx + .15, y: .97, z: Z(6.6) })); }
  P0.push(part(CYL(8), metal, { x: X(40.2), y: 1.5, z: Z(7.6), sx: .07, sy: 3, sz: .07 }), box(1.3, .08, .08, X(40.2) + .6, 2.95, Z(7.6), metal));
  P0.push(part(CYL(14), '#b3261e', { x: X(40.2) + 1.1, y: 1.6, z: Z(7.6), sx: .22, sy: 1.1, sz: .22 }), part(CYL(6), '#888', { x: X(40.2) + 1.1, y: 2.5, z: Z(7.6), sx: .01, sy: .8, sz: .01 }));
  P0.push(box(1.1, .1, .6, X(42.8), .05, Z(7.8), '#1f6f8b'), box(1.1, .1, .6, X(44.2), .05, Z(7.8), '#7a2f6f'));
  scene.add(mesh(merge(P0), stdMat({ roughness: .5, metalness: .2 })));
  zoneSign('GYM', 41, 9.4, 0, '#1f9e88');
  SOLIDX.push([43.2, 3.2, 44.1, 5.6], [44.3, 6.2, 46.3, 7], [39.6, 3.8, 42.4, 4.2]);
}
{ // atelier créatif
  const P0 = [], X = v => wx(v), Z = v => wz(v), wood = '#b07a45';
  for (const ex of [30.6, 32.6, 34.6]) {
    const x = X(ex), z = Z(5.5);
    P0.push(box(.06, 1.9, .06, x - .35, .95, z, wood, { rx: -.12 }), box(.06, 1.9, .06, x + .35, .95, z, wood, { rx: -.12 }), box(.06, 1.9, .06, x, .95, z - .35, wood, { rx: .25 }), box(.9, .05, .06, x, .85, z + .08, wood));
    const tex = canvasTex(128, 160, (c, w, h) => { c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h); const r = mulberry(Math.round(ex * 13)); for (let k = 0; k < 9; k++) { c.fillStyle = `hsla(${r() * 360},75%,58%,.85)`; c.beginPath(); c.arc(r() * w, r() * h, 12 + r() * 34, 0, 7); c.fill(); } for (let k = 0; k < 5; k++) { c.strokeStyle = `hsl(${r() * 360},70%,35%)`; c.lineWidth = 4; c.beginPath(); c.moveTo(r() * w, r() * h); c.bezierCurveTo(r() * w, r() * h, r() * w, r() * h, r() * w, r() * h); c.stroke(); } });
    const cv0 = new T.Mesh(new T.PlaneGeometry(.8, 1), new T.MeshStandardMaterial({ map: tex, roughness: .8 })); cv0.position.set(x, 1.45, z + .12); cv0.rotation.x = -.12; cv0.castShadow = true; scene.add(cv0);
  }
  P0.push(box(1.8, .08, .8, X(34.4), .78, Z(8.4), '#5a3d22'), box(.08, .78, .7, X(34.4) - .8, .39, Z(8.4), '#5a3d22'), box(.08, .78, .7, X(34.4) + .8, .39, Z(8.4), '#5a3d22'), box(.9, .6, .06, X(34.4), 1.18, Z(8.7), '#20242c'), box(.5, .03, .35, X(34.1), .83, Z(8.25), '#20242c'));
  for (let k = 0; k < 9; k++) P0.push(part(CYL(6), '#2d3440', { x: X(29.6 + k * .8), y: 2.9 - Math.sin(k / 8 * Math.PI) * .4, z: Z(3.4), sx: .008, sy: .1, sz: .008 }));
  for (const x of [29.3, 36.2]) P0.push(part(CYL(8), '#2d3440', { x: X(x), y: 1.5, z: Z(3.4), sx: .05, sy: 3, sz: .05 }));
  scene.add(mesh(merge(P0), stdMat({ roughness: .7 })));
  const scr = new T.Mesh(new T.PlaneGeometry(.8, .5), new T.MeshStandardMaterial({ color: 0x111111, emissive: new T.Color(0x4fd1ff), emissiveIntensity: 1 })); scr.position.set(X(34.4), 1.18, Z(8.7) - .04); scr.rotation.y = Math.PI; scene.add(scr); zoneScreens.push(scr.material);
  for (let k = 0; k < 9; k++) { const b = new T.Mesh(new T.SphereGeometry(.09, 8, 6), new T.MeshStandardMaterial({ color: C('#fff2c0'), emissive: C(['#ffcf4a', '#ff6ad5', '#4fd1ff'][k % 3]), emissiveIntensity: .4 })); b.position.set(X(29.6 + k * .8), 2.8 - Math.sin(k / 8 * Math.PI) * .4, Z(3.4)); scene.add(b); zoneLanterns.push(b.material); }
  zoneSign('ATELIER', 32.6, 9.4, 0, '#d9488a');
  SOLIDX.push([33.4, 8, 35.4, 9]);
}
{ // arcade
  const P0 = [], X = v => wx(v), Z = v => wz(v), A = SPOTS.arcade.area;
  for (const [x, y] of [[A[0] + .3, A[1] + .3], [A[2] - .3, A[1] + .3], [A[0] + .3, A[3] - .3], [A[2] - .3, A[3] - .3]]) P0.push(part(CYL(8), '#2d3440', { x: X(x), y: 1.7, z: Z(y), sx: .1, sy: 3.4, sz: .1 }));
  for (let k = 0; k <= 9; k++) P0.push(box((A[2] - A[0]) * S, .12, .14, X((A[0] + A[2]) / 2), 3.45, Z(A[1] + .3 + k * (A[3] - A[1] - .6) / 9), '#3a2d5c'));
  for (const x of [A[0] + .3, A[2] - .3]) P0.push(box(.16, .2, (A[3] - A[1]) * S, X(x), 3.35, Z((A[1] + A[3]) / 2), '#3a2d5c'));
  const cols = ['#e5484d', '#1c6fd6', '#ffcf3f'];
  [4.6, 6.6, 8.6].forEach((cx0, k) => {
    const x = X(cx0), z = Z(30);
    P0.push(box(.95, 1.9, .8, x, .95, z, cols[k]), box(.95, .25, .55, x, 1.05, z + .5, '#20242c', { rx: -.3 }), box(1, .3, .85, x, 2, z, '#151515'));
    const sm = new T.MeshStandardMaterial({ color: 0x050505, emissive: new T.Color().setHSL(k / 3, .8, .5), emissiveIntensity: 1.2 });
    const s0 = new T.Mesh(new T.PlaneGeometry(.75, .55), sm); s0.position.set(x, 1.55, z + .41); s0.rotation.x = -.15; scene.add(s0); zoneScreens.push(sm);
  });
  for (const [x, y, c] of [[4.4, 33.4, '#8a4fff'], [6.6, 33.6, '#17a2a2'], [8.8, 33.3, '#ff8a3d']]) P0.push(part(new T.SphereGeometry(.5, 14, 10), c, { x: X(x), y: .3, z: Z(y), sy: .6 }));
  scene.add(mesh(merge(P0), stdMat({ roughness: .55 })));
  const nm = new T.MeshStandardMaterial({ color: C('#ff4fd8'), emissive: C('#ff4fd8'), emissiveIntensity: 1.4 }); zoneNeon.push(nm);
  const nG = merge([box((A[2] - A[0]) * S, .08, .08, X((A[0] + A[2]) / 2), 3.3, Z(A[3]), '#ffffff'), box((A[2] - A[0]) * S, .08, .08, X((A[0] + A[2]) / 2), 3.3, Z(A[1]), '#ffffff')]);
  scene.add(new T.Mesh(nG, nm)); neonMats.push(nm);
  zoneSign('ARCADE', 4.4, 27.3, Math.PI, '#ff4fd8', true);
  SOLIDX.push([4, 29.6, 9.2, 30.4]);
}
{ // coin manga Artnime
  const P0 = [], X = v => wx(v), Z = v => wz(v);
  P0.push(box(12, 2.6, .7, X(6.5), 1.3, Z(38.8), '#7a4a2a'), box(12.6, .15, 1.3, X(6.5), 2.7, Z(38.9), '#b3261e'));
  const rr0 = mulberry(77);
  for (let row = 0; row < 3; row++) { let x = -5.6; while (x < 5.6) { const w = .1 + rr0() * .08, h = .45 + rr0() * .2; P0.push(box(w, h, .25, X(6.5) + x, .35 + row * .8 + h / 2, Z(38.8) + .28, `hsl(${Math.floor(rr0() * 360)},65%,${Math.round(45 + rr0() * 20)}%)`)); x += w + .015; } }
  for (const [x, y] of [[3.6, 44.2], [9.4, 44.2]]) {
    P0.push(part(CYL(8), '#6b4a3a', { x: X(x), y: 1.2, z: Z(y), sx: .18, sy: 2.4, sz: .18 }));
    for (let k = 0; k < 6; k++) { const a = k * 1.1; P0.push(part(new T.IcosahedronGeometry(1, 1), ['#ffb7d5', '#ff9cc7', '#ffd1e6'][k % 3], { x: X(x) + Math.cos(a) * .8, y: 3 + (k % 2) * .5, z: Z(y) + Math.sin(a) * .8, sx: 1.1, sy: .9, sz: 1.1 })); }
  }
  scene.add(mesh(merge(P0), stdMat({ roughness: .7 })));
  const ptex = canvasTex(256, 360, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff7aa8'); gr.addColorStop(1, '#5b3a8a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h * .42, 70, 0, 7); c.fill(); c.fillStyle = '#e5484d'; c.beginPath(); c.arc(w / 2, h * .42, 46, 0, 7); c.fill(); c.font = '700 40px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('ARTNIME', w / 2, h * .82); });
  for (const x of [3.6, 9.4]) { const p = new T.Mesh(new T.PlaneGeometry(1, 1.4), new T.MeshStandardMaterial({ map: ptex })); p.position.set(X(x), 1.6, Z(38.8) + .36); scene.add(p); }
  for (let k = 0; k < 6; k++) { const l = new T.Mesh(new T.SphereGeometry(.18, 12, 10), new T.MeshStandardMaterial({ color: C('#e5302d'), emissive: C('#ff5a2a'), emissiveIntensity: .3 })); l.scale.y = 1.25; l.position.set(X(1.6 + k * 1.7) + .2, 2.35, Z(38.8) + .75); scene.add(l); zoneLanterns.push(l.material); }
  zoneSign('ARTNIME', 8.6, 37.4, Math.PI, '#d9488a');
  SOLIDX.push([.8, 38.4, 12.2, 39.3]);
}
{ // cuisine en plein air
  const P0 = [], X = v => wx(v), Z = v => wz(v);
  P0.push(box(1.6, .9, .9, X(42.2), .45, Z(43.4), '#2d3440'), box(1.7, .06, 1, X(42.2), .93, Z(43.4), '#5c6b85'));
  for (let k = 0; k < 6; k++) P0.push(box(1.5, .03, .03, X(42.2), .98, Z(43.4) - .4 + k * .16, '#9aa5b1'));
  for (let k = 0; k < 5; k++) P0.push(part(new T.SphereGeometry(.09, 8, 6), ['#b3261e', '#e8701a', '#6b3f22'][k % 3], { x: X(42.2) - .55 + k * .27, y: 1.02, z: Z(43.4), sy: .5 }));
  P0.push(box(2.8, .9, .72, X(44.6), .45, Z(43.2), '#c98d55'), box(2.95, .06, .82, X(44.6), .92, Z(43.2), '#efe8d8'));
  for (const [x, y] of [[41.6, 45.4], [44.8, 45.4]]) {
    P0.push(part(CYL(18), '#f4efe2', { x: X(x), y: .75, z: Z(y), sx: .7, sy: .06, sz: .7 }), part(CYL(8), '#6b4a2a', { x: X(x), y: .38, z: Z(y), sx: .06, sy: .75, sz: .06 }));
    P0.push(part(CYL(6), '#6b4a2a', { x: X(x), y: 1.3, z: Z(y), sx: .03, sy: 2.6, sz: .03 }), ); { const um = mesh(new T.ConeGeometry(1.4, .6, 12), new T.MeshStandardMaterial({ map: WAX[x < 43 ? 0 : 2], roughness: .9 })); um.position.set(X(x), 2.6, Z(y)); scene.add(um); }
    for (let k = 0; k < 3; k++) { const a = k * 2.1; P0.push(part(CYL(10), '#8a5a2b', { x: X(x) + Math.cos(a) * 1, y: .25, z: Z(y) + Math.sin(a) * 1, sx: .2, sy: .5, sz: .2 })); }
  }
  scene.add(mesh(merge(P0), stdMat({ roughness: .6 })));
  chimneys.push(new T.Vector3(X(42.2), 1.1, Z(43.4)));
  zoneSign('CUISINE', 41, 42, Math.PI, '#e8742a');
  SOLIDX.push([41.4, 42.9, 45.8, 43.9]);
}
const ACTS = [
  { act: 'gym', face: Math.PI, spots: [{ x: 41.4, y: 6.2 }, { x: 42.8, y: 6.2 }, { x: 44.2, y: 5.2 }, { x: 41, y: 4.6 }] },
  { act: 'paint', face: Math.PI, spots: [{ x: 30.6, y: 6.5 }, { x: 32.6, y: 6.5 }, { x: 34.6, y: 6.5 }] },
  { act: 'play', face: Math.PI, spots: [{ x: 4.6, y: 31.1 }, { x: 6.6, y: 31.1 }, { x: 8.6, y: 31.1 }] },
  { act: 'read', face: Math.PI, spots: [{ x: 4.4, y: 40.1 }, { x: 6.6, y: 40.1 }, { x: 8.8, y: 40.1 }] },
  { act: 'chat', face: 0, spots: [{ x: 41.6, y: 44.6 }, { x: 44.8, y: 44.6 }, { x: 40.8, y: 45.6 }] },
];

/* ---------------- avatars 3D ---------------- */
const G = {
  thigh: new T.CylinderGeometry(.08, .066, .47, 12).translate(0, -.235, 0),
  shin: new T.CylinderGeometry(.064, .056, .45, 12).translate(0, -.225, 0),
  flare: new T.CylinderGeometry(.06, .085, .45, 12, 1, true).translate(0, -.225, 0),
  knee: new T.SphereGeometry(.066, 10, 8),
  shoe: new T.SphereGeometry(.062, 14, 10),
  sole: new T.BoxGeometry(.112, .035, .27),
  torsoA: null, torsoB: null, hipsA: null, hipsB: null,
  upper: new T.CylinderGeometry(.045, .038, .31, 10).translate(0, -.155, 0),
  fore: new T.CylinderGeometry(.037, .031, .29, 10).translate(0, -.145, 0),
  elbow: new T.SphereGeometry(.04, 8, 6),
  slU: new T.CylinderGeometry(.06, .054, .31, 12).translate(0, -.155, 0),
  slUs: new T.CylinderGeometry(.06, .056, .16, 12).translate(0, -.07, 0),
  slF: new T.CylinderGeometry(.053, .047, .27, 12).translate(0, -.13, 0),
  slB: new T.CylinderGeometry(.07, .12, .3, 12, 1, true).translate(0, -.15, 0),
  hand: new T.SphereGeometry(.043, 10, 8),
  thumb: new T.CylinderGeometry(.013, .011, .05, 6),
  neck: new T.CylinderGeometry(.046, .054, .13, 12),
  head: new T.SphereGeometry(.112, 28, 22),
  jaw: new T.SphereGeometry(.086, 20, 14),
  eyeW: new T.SphereGeometry(.0185, 12, 10),
  iris: new T.SphereGeometry(.011, 10, 8),
  glint: new T.SphereGeometry(.0035, 6, 4),
  lid: new T.SphereGeometry(.0195, 12, 8, 0, Math.PI * 2, 0, Math.PI * .45),
  brow: new T.CylinderGeometry(.0055, .004, .042, 6),
  nose: new T.SphereGeometry(.018, 10, 8),
  nostril: new T.SphereGeometry(.011, 8, 6),
  lipU: new T.SphereGeometry(.024, 12, 8), lipD: new T.SphereGeometry(.022, 12, 8),
  ear: new T.SphereGeometry(.026, 10, 8),
  cap: new T.SphereGeometry(.12, 24, 12, 0, Math.PI * 2, 0, Math.PI * .52),
  back: new T.SphereGeometry(.12, 24, 12, Math.PI * .85, Math.PI * 1.3, Math.PI * .25, Math.PI * .5),
  long: new T.CylinderGeometry(.118, .15, .3, 18, 1, true, Math.PI * .22, Math.PI * 1.56).translate(0, -.15, 0),
  afro: new T.IcosahedronGeometry(.17, 3),
  bun: new T.SphereGeometry(.055, 14, 10),
  braid: new T.CylinderGeometry(.013, .009, .36, 6).translate(0, -.18, 0),
  loc: new T.CylinderGeometry(.019, .015, .3, 7).translate(0, -.15, 0),
  tail: new T.CylinderGeometry(.04, .012, .3, 10).translate(0, -.15, 0),
  tie: new T.TorusGeometry(.028, .01, 6, 12),
  brim: new T.CylinderGeometry(.1, .1, .012, 20),
  flat: new T.SphereGeometry(.12, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2),
  flatB: new T.CylinderGeometry(.1, .1, .014, 20, 1, false, -Math.PI / 2, Math.PI),
  veilTop: new T.SphereGeometry(.128, 24, 12, 0, Math.PI * 2, 0, Math.PI * .34),
  veilSide: new T.SphereGeometry(.13, 24, 14, Math.PI * .82, Math.PI * 1.36, Math.PI * .3, Math.PI * .55),
  veilDrape: new T.CylinderGeometry(.1, .25, .24, 22, 1, true),
  glassR: new T.TorusGeometry(.024, .0045, 6, 16),
  glassB: new T.CylinderGeometry(.003, .003, .03, 4),
  beard: new T.SphereGeometry(.088, 18, 12, 0, Math.PI * 2, Math.PI * .5, Math.PI * .42),
  robe: new T.CylinderGeometry(.18, .3, 1.18, 24, 1, true),
  skirt: new T.CylinderGeometry(.15, .31, .48, 22, 1, true),
  collar: new T.TorusGeometry(.07, .013, 6, 20),
  hem: new T.CylinderGeometry(.305, .31, .06, 24, 1, true),
  strip: new T.BoxGeometry(.07, .4, .015),
  vest: null,
  hood: new T.TorusGeometry(.1, .035, 8, 18, Math.PI * 1.2),
  belt: new T.TorusGeometry(.142, .012, 6, 24),
  ball: new T.SphereGeometry(.12, 16, 12),
  stick: new T.CylinderGeometry(.01, .01, 1, 6).translate(0, .5, 0),
  umb: new T.SphereGeometry(.6, 18, 6, 0, Math.PI * 2, 0, Math.PI * .4),
  phones: new T.TorusGeometry(.13, .018, 6, 16, Math.PI),
  hit: new T.CylinderGeometry(.35, .35, 1.9, 8).translate(0, .95, 0),
  ring: new T.TorusGeometry(.17, .03, 8, 24),
  orb: new T.OctahedronGeometry(.09, 1),
};
function lathe(pts, z = .64) { const g = new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), 28); g.scale(1, 1, z); g.computeVertexNormals(); return g; }
G.torsoA = lathe([[.12, 0], [.145, .03], [.15, .1], [.152, .2], [.168, .32], [.18, .4], [.188, .45], [.17, .5], [.12, .535], [.05, .55]]);
G.torsoB = lathe([[.125, 0], [.136, .04], [.128, .13], [.124, .2], [.148, .3], [.152, .36], [.15, .42], [.152, .46], [.13, .51], [.09, .535], [.045, .55]]);
G.hipsA = lathe([[.05, -.07], [.13, -.06], [.155, -.01], [.152, .04], [.14, .08]], .7);
G.hipsB = lathe([[.05, -.07], [.14, -.06], [.172, -.01], [.165, .04], [.142, .08]], .72);
G.vest = lathe([[.155, .05], [.16, .2], [.175, .32], [.185, .42], [.17, .48]], .68);
const MC = new Map();
function M(hex, o) { const k = hex + (o ? JSON.stringify(o) : ''); if (!MC.has(k)) MC.set(k, new T.MeshStandardMaterial({ color: C(hex), roughness: .62, ...o })); return MC.get(k); }
const hitMat = new T.MeshBasicMaterial({ visible: false });
const VEIL = ['#20242c', '#6b2e4a', '#2a5a8a', '#c9a04a', '#9b2f2a', '#efe9df', '#3a7a6a', '#c0367a'];
/* ---------------- personnages animés Quaternius (CC0) ---------------- */
// Universal Base Characters + Universal Animation Library : chargés en arrière-plan, puis
// ils remplacent les personnages dessinés en code. Les vêtements sont peints par un shader
// à partir de la pose de repos (positions du maillage avant animation).
const Q = { ready: false, base: {}, skins: {}, hair: {}, clips: {}, all: [] };
const ALLSIMS = [];
const QAVG = [C('#a5765a'), C('#a97654')]; // couleur moyenne des textures de peau (homme, femme) : on teinte vers la palette SKIN
const QHEAD = [new T.Vector3(0, 1.70, .02), new T.Vector3(0, 1.655, .02)];
const QDIM = [{ elbow: .463, wrist: .706, neck: 1.535, waist: 1.0, sh: .19 }, { elbow: .392, wrist: .641, neck: 1.49, waist: .98, sh: .17 }];
const QHAIR = { // style 0..9 -> maillage + accessoire dessiné en code
  0: ['Hair_SimpleParted', 'Hair_BuzzedFemale'], 1: ['Hair_Buzzed', 'Hair_Buzzed', 'afro'], 2: ['Hair_Long', 'Hair_Long'], 3: ['Hair_Buns', 'Hair_Buns'], 4: ['Hair_Buzzed', 'Hair_BuzzedFemale'],
  5: ['Hair_Buzzed', 'Hair_BuzzedFemale', 'cap'], 6: ['Hair_Long', 'Hair_Long'], 7: ['Hair_Long', 'Hair_Long'], 8: [null, null, 'veil'], 9: ['Hair_Buzzed', 'Hair_BuzzedFemale', 'flat'],
};
const QFEMHAIR = ['Hair_Long', 'Hair_Buns', 'Hair_BuzzedFemale'];
const ACT_CLIP = { idle: 'Idle_Loop', chat: 'Idle_Talking_Loop', talk: 'Idle_Talking_Loop', sell: 'Idle_Talking_Loop', hold: 'Idle_Loop', dance: 'Dance_Loop', sit: 'Sitting_Talking_Loop', read: 'Sitting_Idle_Loop',
  wave: 'Interact', ball: 'Spell_Simple_Shoot', shoot: 'Spell_Simple_Shoot', gym: 'Push_Loop', paint: 'Interact', play: 'Driving_Loop', cook: 'PickUp_Table', in: 'Idle_Loop' };
function clothMat(src) {
  const m = src.clone(); m.skinning = true;
  m.userData.u = { uTop: { value: new T.Color() }, uBot: { value: new T.Color() }, uShoe: { value: new T.Color() }, uO: { value: 0 }, uEl: { value: .46 }, uWr: { value: .7 }, uNeck: { value: 1.47 }, uWaist: { value: 1 }, uSh: { value: .19 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, m.userData.u);
    sh.vertexShader = 'varying vec3 vBP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vBP = position;');
    sh.fragmentShader = `varying vec3 vBP; uniform vec3 uTop, uBot, uShoe; uniform float uO, uEl, uWr, uNeck, uWaist, uSh;
float qh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  {
    vec3 p = vBP; float ax = abs(p.x);
    float arm = step(uSh, ax) * step(1.2, p.y);
    float shoe = step(p.y, .115);
    float legs = step(p.y, uWaist) * (1. - shoe);
    float torso = step(uWaist, p.y) * step(p.y, uNeck - .07 * smoothstep(.075, .0, ax) * step(0., p.z)) * (1. - arm);
    float up = arm * step(ax, uEl), fore = arm * step(uEl, ax) * step(ax, uWr - .015);
    float shortSl = arm * step(ax, uSh + (uEl - uSh) * .5);
    vec3 top = uTop, bot = uBot; float cTop = 0., cBot = 0., cShoe = shoe;
    int o = int(uO + .5);
    if (o == 0) { cTop = max(torso, shortSl); cBot = legs; }
    else if (o == 1) { cTop = max(max(torso, up), fore * step(ax, uEl + (uWr - uEl) * .55)); cTop = max(cTop, legs * step(.16, p.y)); cBot = legs * (1. - step(.16, p.y)); bot = uTop * .8; }
    else if (o == 2) { cTop = max(torso, max(up, fore)); cBot = legs; top = mix(vec3(.93, .92, .89), uTop, .25); if (torso > .5 && ax > .035) top = uBot * .75; }
    else if (o == 3) { cTop = max(torso, shortSl); cTop = max(cTop, legs * step(.47, p.y)); }
    else if (o == 4) { cTop = max(torso, max(up, fore)); cBot = legs; }
    else if (o == 5) { cTop = torso * step(ax, .16); cBot = legs * step(.6, p.y); }
    else { cTop = max(torso, max(up, fore)); cBot = legs; top = vec3(.25, .36, .52); if (fore > .5) top = vec3(.05, .055, .065); if (torso > .5 && ax < .05 && p.z > 0.) top = uTop; }
    float n = .9 + .1 * qh(floor(p.xy * 180.));
    float belt = cBot * step(uWaist - .035, p.y) * step(o == 1 ? 9. : 0., 1.);
    vec3 cloth = (cTop > .5 ? top : cBot > .5 ? bot : uShoe) * n;
    if (belt > .5) cloth = vec3(.08);
    if (cShoe > .5 && p.y < .025) cloth = vec3(.92);
    float c = max(max(cTop, cBot), cShoe);
    diffuseColor.rgb = mix(diffuseColor.rgb, cloth, c);
  }`);
  };
  m.customProgramCacheKey = () => 'qcloth';
  return m;
}
const qTmp = { v: new T.Vector3(), w: new T.Vector3(), q: new T.Quaternion(), q2: new T.Quaternion(), d: new T.Vector3() };
function aimBone(bone, child, dir) { // tourne l'os pour que bone→child pointe dans la direction monde « dir »
  bone.updateMatrixWorld(true);
  const a = bone.getWorldPosition(qTmp.v), b = child.getWorldPosition(qTmp.w), cur = qTmp.d.subVectors(b, a).normalize();
  const delta = qTmp.q.setFromUnitVectors(cur, dir.clone().normalize());
  const wq = bone.getWorldQuaternion(qTmp.q2).premultiply(delta);
  const pq = bone.parent.getWorldQuaternion(new T.Quaternion()).invert();
  bone.quaternion.copy(pq.multiply(wq));
  bone.updateMatrixWorld(true);
}
function headAttach(av, obj) { // objet dessiné dans le repère de repos du maillage -> enfant de l'os de la tête
  const hb = av.bones.Head; if (!hb) return;
  obj.applyMatrix4(av.restHeadInv); hb.add(obj);
}
function makeQAvatar(look, scale = 1) {
  const fem = look.g === 1 ? 1 : 0, src = Q.base[fem];
  const g = new T.Group(); g.scale.setScalar(scale);
  const inner = T.SkeletonUtils.clone(src.scene); g.add(inner);
  const bones = {}; let body = null;
  inner.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; if (/Superhero/.test(o.material.name)) { body = o; o.material = clothMat(o.material); } else o.material = o.material.clone(); } });
  inner.updateMatrixWorld(true);
  const restHeadInv = new T.Matrix4().copy(bones.Head.matrixWorld).invert().multiply(inner.matrixWorld);
  const mixer = new T.AnimationMixer(inner), acts = {};
  for (const [n, c] of Object.entries(Q.clips)) { const a = mixer.clipAction(c); acts[n] = a; }
  const P = {}, hit = new T.Mesh(G.hit, hitMat); g.add(hit); P.hit = hit;
  const av = { q: true, g, inner, bones, body, mixer, acts, cur: null, fem, P, restHeadInv, acc: [], extra: {}, lastT: 0 };
  // accessoires fixés à la tête
  const H0 = QHEAD[fem];
  P.phones = new T.Mesh(G.phones, M('#ff4fd8')); P.phones.position.set(H0.x, H0.y + .03, H0.z - .01); P.phones.scale.setScalar(.72); P.phones.visible = false; headAttach(av, P.phones);
  P.umb = new T.Group(); P.umb.position.set(.2, .98, .34); g.add(P.umb); P.umb.add(new T.Mesh(G.stick, M('#333'))); P.umbTop = new T.Mesh(G.umb, M('#e5484d')); P.umbTop.position.y = 1; P.umb.add(P.umbTop); P.umb.visible = false;
  av.setLook = L => qDress(av, L);
  av.setLook(look);
  qPlay(av, 'Idle_Loop', 0); mixer.update(.01);
  return av;
}
function qClear(av) { for (const o of av.acc) { o.parent && o.parent.remove(o); } av.acc = []; }
function qDress(av, L) {
  const fem = L.g === 1 ? 1 : 0;
  if (fem !== av.fem) { // changer de corps (homme / femme) : on reconstruit dans le même groupe
    const n = makeQAvatar(L, 1), hit = av.P.hit;
    av.g.remove(av.inner, av.P.umb); av.g.add(n.inner, n.P.umb);
    Object.assign(av, { inner: n.inner, bones: n.bones, body: n.body, mixer: n.mixer, acts: n.acts, cur: null, fem: n.fem, restHeadInv: n.restHeadInv, acc: n.acc });
    av.P = { ...n.P, hit }; n.g.remove(n.P.hit); return qDress(av, L);
  }
  av.look = L; qClear(av);
  const sk = Q.skins[(av.fem ? 'female_' : 'male_') + 'light'], avg = av.fem ? QAVG[1] : QAVG[0];
  const want = C(SKIN[L.s] || SKIN[3]), bm = av.body.material; bm.map = sk;
  const kk = .82 + .05 * Math.min(L.s, 5); bm.color.setRGB(want.r / avg.r * kk, want.g / avg.g * kk, want.b / avg.b * kk); bm.needsUpdate = true;
  const u = bm.userData.u, D = QDIM[av.fem];
  u.uTop.value.set(C(TOPS[L.t] || TOPS[0])); u.uBot.value.set(C(L.o === 6 ? '#1b1d22' : (BOTS[L.b] || BOTS[0])));
  u.uShoe.value.set(C(L.o === 6 ? '#c62828' : L.o === 1 ? '#8a5a2b' : ['#f4f4f4', '#20242c', '#f4f4f4', '#c9b08a', '#e5484d'][(L.s + L.t) % 5]));
  u.uO.value = L.o || 0; u.uEl.value = D.elbow; u.uWr.value = D.wrist; u.uNeck.value = D.neck; u.uWaist.value = D.waist; u.uSh.value = D.sh;
  // sourcils et cheveux : couleur unie (les textures du kit tirent sur le vert)
  const hc = C(HAIRC[L.hc] || HAIRC[0]);
  const hairMat = () => { const m = new T.MeshStandardMaterial({ color: hc, roughness: .96, metalness: 0, side: T.DoubleSide, envMapIntensity: .2 }); m.skinning = false; return m; };
  av.inner.traverse(o => { if (o.isMesh && o !== av.body && /Hair/.test(o.material.name)) { o.material = hairMat(); o.material.skinning = true; } });
  const H0 = QHEAD[av.fem], spec = QHAIR[L.h] || QHAIR[0];
  const hn = spec[av.fem];
  if (hn && Q.hair[hn]) {
    const h = Q.hair[hn].clone(true); h.traverse(o => { if (o.isMesh) { o.material = hairMat(); o.castShadow = true; } });
    // les coupes Long, Buns et BuzzedFemale sont faites pour la tête féminine : on les remonte et agrandit un peu sur l'homme
    if (!av.fem && QFEMHAIR.includes(hn)) { const w = new T.Group(); w.add(h); w.position.set(0, 1.81 - 1.767 * 1.04, 0); w.scale.setScalar(1.04); headAttach(av, w); av.acc.push(w); }
    else { headAttach(av, h); av.acc.push(h); }
  }
  const X = av.extra || {};
  if ((X.beard || L.beard) && !av.fem && Q.hair.Hair_Beard) { const b = Q.hair.Hair_Beard.clone(true); b.traverse(o => { if (o.isMesh) o.material = hairMat(); }); headAttach(av, b); av.acc.push(b); }
  const acc = spec[2], hm = M(HAIRC[L.hc] || HAIRC[0], { roughness: .9 });
  const put = (geo, mat, pos, sc, rot) => { const m = new T.Mesh(geo, mat); m.position.set(H0.x + pos[0], H0.y + pos[1], H0.z + pos[2]); if (sc) m.scale.set(...sc); if (rot) m.rotation.set(...rot); m.castShadow = true; headAttach(av, m); av.acc.push(m); return m; };
  const top = av.fem ? 1.767 : 1.81, hy = top - H0.y; // dessus du crâne par rapport au repère QHEAD
  if (acc === 'afro') put(new T.IcosahedronGeometry(.1, 3), hm, [0, hy - .04, -.03], [1.1, .82, 1.08]);
  if (acc === 'cap') { const cm = M(TOPS[(L.t + 3) % TOPS.length], { roughness: .7 }); put(new T.SphereGeometry(.098, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), cm, [0, hy - .05, -.008], [1.02, .8, 1.12]); put(new T.CylinderGeometry(.08, .08, .01, 20, 1, false, -Math.PI / 2, Math.PI), cm, [0, hy - .05, .075], [1, 1, 1.05], [.1, 0, 0]); }
  if (acc === 'flat') { const fm = M('#6b5d40', { roughness: .95 }); put(new T.SphereGeometry(.102, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), fm, [0, hy - .048, .006], [1.08, .52, 1.16]); put(new T.CylinderGeometry(.07, .07, .012, 20, 1, false, -Math.PI / 2, Math.PI), M('#5a4d34', { roughness: .95 }), [0, hy - .044, .082], [1.02, 1, .9], [.14, 0, 0]); }
  if (acc === 'veil') { const vm = M(TOPS[L.t] || TOPS[0], { roughness: .85, side: T.DoubleSide }), vp = [0, hy - .095, -.01], vs = [1.06, 1.18, 1.1];
    put(new T.SphereGeometry(.112, 24, 8, 0, Math.PI * 2, 0, Math.PI * .3), vm, vp, vs);
    put(new T.SphereGeometry(.112, 24, 12, Math.PI / 2 + .72, Math.PI * 2 - 1.44, Math.PI * .3, Math.PI * .48), vm, vp, vs);
    put(new T.CylinderGeometry(.085, .125, .13, 22, 1, true), vm, [0, hy - .24, -.012], [1, 1, 1.05]); }
  if (X.glasses) { const gm = M('#c9a24a', { metalness: .7, roughness: .3 }); for (const s of [-1, 1]) put(new T.TorusGeometry(.024, .004, 6, 16), gm, [s * .032, .0, .085]); put(new T.BoxGeometry(.02, .004, .004), gm, [0, .003, .088]); }
}
function qPlay(av, name, fade = .25, ts = 1) {
  const a = av.acts[name] || av.acts.Idle_Loop; if (!a) return;
  a.timeScale = ts;
  if (av.cur === a) return;
  a.reset().setEffectiveWeight(1).fadeIn(fade).play(); if (av.cur) av.cur.fadeOut(fade); av.cur = a;
}
const _dir = (x, y, z) => new T.Vector3(x, y, z);
function animateQ(av, s, dt, t) {
  if (s.hp && HP.on) return animateHoop(av, s, dt);
  if (s.ck && CK.on) return animateCook(av, s, dt);
  // les personnages lointains sont animés moins souvent
  const far = camera.position.distanceToSquared(av.g.position) > 3600;
  av.skip = (av.skip || 0) + 1; if (far && av.skip % 3) { av.acc_dt = (av.acc_dt || 0) + dt; return; }
  const ddt = dt + (av.acc_dt || 0); av.acc_dt = 0;
  av.inner.rotation.set(0, 0, 0); av.inner.position.set(0, 0, 0);
  if (s.moving) { const sp = (s.speed || 1.6) * S / (s.scale || 1); qPlay(av, sp > 6.5 ? 'Sprint_Loop' : sp > 4.6 ? 'Jog_Fwd_Loop' : 'Walk_Loop', .2, Math.min(1.7, sp > 6.5 ? sp / 7 : sp > 4.6 ? sp / 4.2 : sp / 2.4)); }
  else if (s.act === 'dance' && s.hit && t < s.hit.until) qPlay(av, ['Punch_Jab', 'Crouch_Idle_Loop', 'Jump_Start', 'Punch_Cross'][s.hit.l] || 'Dance_Loop', .08, 1.4);
  else if (s.act === 'squat') qPlay(av, (t - (s.repT || -9)) < .7 ? 'Crouch_Idle_Loop' : 'Idle_Loop', .18);
  else if (s.act === 'bench' || s.act === 'pushup') qPlay(av, 'Idle_Loop', .1);
  else qPlay(av, ACT_CLIP[s.act] || 'Idle_Loop', .3);
  av.mixer.update(ddt);
  if (s.act === 'bench' || s.act === 'pushup') {
    const p = clamp((t - (s.repT || -9)) / .7, 0, 1), dep = p < 1 ? Math.sin(p * Math.PI) : 0, B = av.bones;
    if (s.act === 'bench') { av.inner.rotation.x = -Math.PI / 2; av.inner.position.y = .72; }
    else { av.inner.rotation.x = Math.PI / 2 - (.34 - .17 * dep); }
    av.inner.updateMatrixWorld(true);
    const up = s.act === 'bench' ? 1 : -1, rotY = av.g.rotation.y, R = (x, y, z) => _dir(x, y, z).applyAxisAngle(_dir(0, 1, 0), rotY);
    for (const [sd, ua, la, hd] of [[1, 'upperarm_l', 'lowerarm_l', 'hand_l'], [-1, 'upperarm_r', 'lowerarm_r', 'hand_r']]) {
      if (!B[ua] || !B[la] || !B[hd]) continue;
      const bend = s.act === 'bench' ? 1 - dep : dep;
      aimBone(B[ua], B[la], R(sd * (.25 + .7 * bend), up * (.95 - .6 * bend), 0));
      aimBone(B[la], B[hd], R(sd * .08, up, 0));
    }
  }
}
// chargement en arrière-plan
if (T.GLTFLoader && T.SkeletonUtils && !FILM.on) {
  const L = new T.GLTFLoader(), tl = new T.TextureLoader(), get = u => new Promise((ok, ko) => L.load(u, ok, undefined, ko));
  const tex = u => new Promise(ok => tl.load(u, x => { x.flipY = false; x.encoding = T.sRGBEncoding; ok(x); }, undefined, () => ok(null)));
  Promise.all([get('models/male.glb'), get('models/female.glb'), get('models/hair.glb'), get('models/anims.glb'), tex('models/male_light.jpg'), tex('models/male_dark.jpg'), tex('models/female_light.jpg'), tex('models/female_dark.jpg')]).then(([m, f, h, a, ml, md, fl, fd]) => {
    Q.base = [m, f]; Q.skins = { male_light: ml, male_dark: md, female_light: fl, female_dark: fd };
    h.scene.children.forEach(n => { Q.hair[n.name] = n; });
    for (const c of a.animations) { c.tracks = c.tracks.filter(tr => !/(index|middle|pinky|ring|thumb)_0/.test(tr.name) && (/\.quaternion$/.test(tr.name) || /^(root|pelvis)\.position$/.test(tr.name))); Q.clips[c.name] = c; }
    Q.ready = true; qUpgradeAll();
  }).catch(e => console.warn('personnages Quaternius indisponibles', e));
}
function qSwap(obj) { // remplace l'avatar dessiné en code par le personnage animé
  const old = obj.av; if (!old || old.q || obj.noQ) return;
  const n = makeQAvatar(obj.look || randLook(), old.g.scale.x);
  n.extra = old.extra || {}; if (n.extra.glasses || n.extra.beard) n.setLook(obj.look);
  const par = old.g.parent; n.g.position.copy(old.g.position); n.g.rotation.copy(old.g.rotation); n.g.visible = old.g.visible; n.g.userData = old.g.userData;
  n.P.hit.userData = old.P.hit.userData; if (old.P.phones && old.P.phones.visible) { n.P.phones.visible = true; n.P.phones.material = old.P.phones.material; }
  if (old.P.umbTop && old.P.umb && old.P.umb.visible) { n.P.umb.visible = true; n.P.umbTop.material = old.P.umbTop.material; }
  if (par) { par.remove(old.g); par.add(n.g); }
  obj.av = n;
}
function qUpgradeAll() {
  for (const s of ALLSIMS) qSwap(s);
  if (typeof casAv !== 'undefined' && casAv && !casAv.q) { const n = makeQAvatar(look, 1); n.g.rotation.copy(casAv.g.rotation); casS.remove(casAv.g); casS.add(n.g); casAv = n; casDirty = true; setTimeout(onLook, 50); }
}

function makeAvatar(look, scale = 1) {
  if (Q.ready && !makeAvatar.legacy) return makeQAvatar(look, scale);
  const g = new T.Group(), body = new T.Group(); g.add(body); g.scale.setScalar(scale);
  const add = (par, geo, pos, sc, rot) => { const m = new T.Mesh(geo, M('#ffffff')); m.castShadow = true; m.receiveShadow = true; if (pos) m.position.set(...pos); if (sc) m.scale.set(...sc); if (rot) m.rotation.set(...rot); par.add(m); return m; };
  const P = {};
  for (const s of ['L', 'R']) {
    const x = s === 'L' ? -.088 : .088;
    const hip = new T.Group(); hip.position.set(x, .95, 0); body.add(hip); P['hip' + s] = hip;
    P['th' + s] = add(hip, G.thigh);
    const knee = new T.Group(); knee.position.y = -.47; hip.add(knee); P['knee' + s] = knee;
    P['kn' + s] = add(knee, G.knee, null, [1, .8, 1]);
    P['sh' + s] = add(knee, G.shin); P['fl' + s] = add(knee, G.flare);
    P['shoe' + s] = add(knee, G.shoe, [0, -.44, .05], [1.08, .78, 2.05]);
    P['sole' + s] = add(knee, G.sole, [0, -.475, .05]);
    const sx = s === 'L' ? -.2 : .2;
    const sho = new T.Group(); sho.position.set(sx, 1.39, 0); body.add(sho); P['arm' + s] = sho;
    P['up' + s] = add(sho, G.upper); P['slU' + s] = add(sho, G.slU); P['slUs' + s] = add(sho, G.slUs); P['slB' + s] = add(sho, G.slB);
    const el = new T.Group(); el.position.y = -.31; sho.add(el); P['el' + s] = el;
    add(el, G.elbow).userData.skinOrSleeve = true; P['elb' + s] = el.children[0];
    P['fo' + s] = add(el, G.fore); P['slF' + s] = add(el, G.slF);
    P['hand' + s] = add(el, G.hand, [0, -.31, .005], [.85, 1.25, .62]);
    P['thumb' + s] = add(el, G.thumb, [s === 'L' ? .03 : -.03, -.29, .025], null, [.4, 0, s === 'L' ? -.5 : .5]);
  }
  P.hipsA = add(body, G.hipsA, [0, .95, 0]); P.hipsB = add(body, G.hipsB, [0, .95, 0]);
  P.torsoA = add(body, G.torsoA, [0, .93, 0]); P.torsoB = add(body, G.torsoB, [0, .93, 0]);
  P.belt = add(body, G.belt, [0, .99, 0], [1.02, 1, .7], [Math.PI / 2, 0, 0]);
  P.vest = add(body, G.vest, [0, .93, .004]);
  P.robe = add(body, G.robe, [0, .82, 0], [1, 1, .78]); P.hem = add(body, G.hem, [0, .24, 0], [1, 1, .78]);
  P.skirt = add(body, G.skirt, [0, .76, 0], [1, 1, .82]);
  P.collar = add(body, G.collar, [0, 1.45, .015], [1, 1, .78], [Math.PI / 2, 0, 0]);
  P.strip = add(body, G.strip, [0, 1.25, .108]);
  P.hood = add(body, G.hood, [0, 1.44, -.06], [1, 1, .8], [Math.PI / 2 - .3, 0, Math.PI * .9]);
  P.neck = add(body, G.neck, [0, 1.5, 0]);
  P.head = new T.Group(); P.head.position.set(0, 1.635, 0); body.add(P.head);
  const H = P.head;
  P.skull = add(H, G.head, [0, .015, -.006], [.9, 1.08, 1]);
  P.jaw = add(H, G.jaw, [0, -.045, .022], [.92, .92, .95]);
  P.earL = add(H, G.ear, [-.101, .005, -.01], [.45, 1, .8]); P.earR = add(H, G.ear, [.101, .005, -.01], [.45, 1, .8]);
  for (const s of ['L', 'R']) {
    const x = s === 'L' ? -.037 : .037;
    P['eye' + s] = add(H, G.eyeW, [x, .017, .088], [1.25, .82, .55]);
    P['iris' + s] = add(H, G.iris, [x, .016, .097], [1, 1, .5]);
    P['gl' + s] = add(H, G.glint, [x + .004, .021, .1035]);
    P['lid' + s] = add(H, G.lid, [x, .019, .089], [1.3, .9, .6], [-.25, 0, 0]);
    P['br' + s] = add(H, G.brow, [x * 1.08, .047, .097], null, [0, 0, Math.PI / 2 + (s === 'L' ? .15 : -.15)]);
  }
  P.nose = add(H, G.nose, [0, -.008, .106], [.85, 1.1, 1]);
  P.nsL = add(H, G.nostril, [-.012, -.02, .1], [1, .8, 1]); P.nsR = add(H, G.nostril, [.012, -.02, .1], [1, .8, 1]);
  P.lipU = add(H, G.lipU, [0, -.045, .093], [1.15, .32, .45]); P.lipD = add(H, G.lipD, [0, -.056, .09], [1.05, .36, .45]);
  P.cap = add(H, G.cap, [0, .03, -.012], [.97, 1.05, 1.05], [-.42, 0, 0]);
  P.back = add(H, G.back, [0, .012, -.008], [.98, 1.15, 1.07]);
  P.long = add(H, G.long, [0, .02, -.01], [.95, 1, .95], [0, Math.PI, 0]);
  P.afro = add(H, G.afro, [0, .055, -.02], [.95, .9, .95]);
  P.bun = add(H, G.bun, [0, .13, -.06]);
  P.braids = []; for (let k = 0; k < 11; k++) { const a = Math.PI * .28 + k / 10 * Math.PI * 1.44; P.braids.push(add(H, G.braid, [Math.sin(a) * .1, .01, -Math.cos(a) * .09 - .01], null, [Math.cos(a) * -.1, 0, Math.sin(a) * .1])); }
  P.locs = []; for (let k = 0; k < 16; k++) { const a = Math.PI * .22 + k / 15 * Math.PI * 1.56, r0 = .095 + (k % 2) * .012; P.locs.push(add(H, G.loc, [Math.sin(a) * r0, .05 - (k % 3) * .01, -Math.cos(a) * r0 - .01], null, [Math.cos(a) * -.18, 0, Math.sin(a) * .18])); }
  P.tail = add(H, G.tail, [0, .05, -.12], null, [-.5, 0, 0]); P.tie = add(H, G.tie, [0, .05, -.118], [1, 1, 1], [-.5, 0, 0]);
  P.brim = add(H, G.brim, [0, .06, .08], [1, 1, 1.35], [.12, 0, 0]);
  P.flat = add(H, G.flat, [0, .07, -.008], [1.13, .62, 1.2], [-.14, 0, 0]); P.flatB = add(H, G.flatB, [0, .082, .07], [1.18, 1, 1.05], [.22, 0, 0]);
  P.veilTop = add(H, G.veilTop, [0, .02, -.004], [.94, 1.06, 1.04]);
  P.veilSide = add(H, G.veilSide, [0, .02, -.006], [.96, 1.16, 1.06]);
  P.veilDrape = add(body, G.veilDrape, [0, 1.47, -.005], [1, 1, .78]);
  P.glL = add(H, G.glassR, [-.037, .017, .104]); P.glR = add(H, G.glassR, [.037, .017, .104]); P.glB = add(H, G.glassB, [0, .02, .106], null, [0, 0, Math.PI / 2]);
  P.beard = add(H, G.beard, [0, -.028, .018], [.97, 1.05, 1.04]);
  P.ball = add(g, G.ball, [.25, .2, .35]); P.ball.visible = false;
  P.umb = new T.Group(); P.umb.position.set(.2, .98, .34); g.add(P.umb); add(P.umb, G.stick); P.umbTop = add(P.umb, G.umb, [0, 1, 0]); P.umb.visible = false;
  P.phones = add(H, G.phones, [0, .02, 0]); P.phones.visible = false;
  const hit = new T.Mesh(G.hit, hitMat); g.add(hit); P.hit = hit;
  const v = 1 + ((look.s * 7 + look.t * 3) % 9 - 4) * .012; body.scale.set(1, v, 1);
  const av = { g, body, P, look: null, scale, extra: {}, setLook(L) { this.look = { ...L }; dress(this, L); } };
  av.setLook(look); return av;
}
function dress(av, L) {
  const P = av.P, o = L.o || 0, fem = L.g === 1, X = av.extra || {};
  const sk = M(SKIN[L.s], { roughness: .5 }), skD = M(new T.Color(SKIN[L.s]).multiplyScalar(.78).getStyle(), { roughness: .5 });
  const hr = M(HAIRC[L.hc], { roughness: .82 }), tp = M(TOPS[L.t], { roughness: .78 }), bt = M(BOTS[L.b], { roughness: .72 });
  const light = M(new T.Color(TOPS[L.t]).lerp(new T.Color('#ffffff'), .35).getStyle(), { roughness: .8 });
  const shirt = M('#f3f1ec', { roughness: .7 }), gold = M('#e9b949', { metalness: .6, roughness: .35 });
  const shoe = M(['#f4f4f4', '#20242c', '#f4f4f4', '#c9b08a', '#e5484d'][(L.s + L.t) % 5], { roughness: .5 }), sole = M('#ffffff', { roughness: .6 });
  const set = (keys, m) => keys.forEach(k => { if (P[k]) P[k].material = m; });
  const vis = (keys, v) => keys.forEach(k => { if (P[k]) P[k].visible = v; });
  set(['skull', 'jaw', 'earL', 'earR', 'neck', 'handL', 'handR', 'thumbL', 'thumbR', 'upL', 'upR', 'foL', 'foR', 'nose'], sk);
  set(['nsL', 'nsR', 'lidL', 'lidR'], skD);
  set(['eyeL', 'eyeR', 'glL', 'glR'], M('#fbfbf7', { roughness: .2 })); set(['irisL', 'irisR'], M('#3a2416', { roughness: .15 }));
  P.glL.material = P.glR.material = M('#ffffff', { roughness: .1 });
  set(['brL', 'brR'], hr); set(['lipU', 'lipD'], M(new T.Color(SKIN[L.s]).lerp(new T.Color('#9a3a3a'), .45).getStyle(), { roughness: .4 }));
  // corps
  vis(['torsoA', 'hipsA'], !fem); vis(['torsoB', 'hipsB'], fem);
  const legsSkin = o === 3 || o === 5;
  set(['thL', 'thR', 'hipsA', 'hipsB'], o === 3 ? tp : bt);
  set(['knL', 'knR'], legsSkin ? sk : bt);
  set(['shL', 'shR', 'flL', 'flR'], legsSkin ? sk : bt);
  vis(['flL', 'flR'], o === 0 || o === 2 || o === 4); vis(['shL', 'shR'], !(o === 0 || o === 2 || o === 4));
  if (o === 5) set(['thL', 'thR', 'hipsA', 'hipsB'], bt);
  set(['shoeL', 'shoeR'], o === 1 ? M('#8a5a2b', { roughness: .6 }) : shoe); set(['soleL', 'soleR'], sole);
  set(['torsoA', 'torsoB'], o === 2 ? shirt : tp);
  set(['robe', 'skirt', 'vest', 'hood'], tp);
  for (const s of ['L', 'R']) {
    set(['slU' + s, 'slUs' + s, 'slF' + s, 'slB' + s], o === 2 ? shirt : tp);
    vis(['slU' + s, 'slF' + s], o === 2 || o === 4); vis(['slUs' + s], o === 0 || o === 3); vis(['slB' + s], o === 1);
    if (o === 1) vis(['slF' + s], true);
    P['elb' + s].material = (o === 1 || o === 2 || o === 4) ? (o === 2 ? shirt : tp) : sk;
  }
  vis(['robe', 'hem', 'collar'], o === 1); P.hem.material = P.collar.material = gold;
  vis(['skirt'], o === 3); vis(['vest'], o === 2); vis(['strip'], false); P.strip.scale.set(1, 1, 1); vis(['hood'], o === 4);
  vis(['belt'], o === 0 || o === 2 || o === 5); P.belt.material = M('#2a1d14', { roughness: .4 });
  if (o === 6) { // veste en jean, capuche grise, manches en jersey, baskets rouges
    const denim = M('#56789f', { roughness: .85 }), jersey = M('#3a3f47', { roughness: .9 }), grey = M('#8d939b', { roughness: .9 });
    vis(['vest', 'hood'], true); P.vest.material = denim; P.hood.material = grey; vis(['strip'], true); P.strip.material = tp; P.strip.scale.set(1.5, 1, 1);
    for (const s of ['L', 'R']) { vis(['slU' + s, 'slF' + s], true); vis(['slUs' + s, 'slB' + s], false); set(['slU' + s], denim); set(['slF' + s], jersey); P['elb' + s].material = jersey; }
    set(['shoeL', 'shoeR'], M('#c62828', { roughness: .45 }));
  }
  // cheveux
  const h = L.h, veil = h === 8, vm = M(VEIL[L.hc], { roughness: .9 });
  vis(['cap'], h !== 1 && h !== 9 && !veil); P.cap.material = h === 4 ? M(new T.Color(HAIRC[L.hc]).lerp(new T.Color(SKIN[L.s]), .6).getStyle(), { roughness: .9 }) : h === 5 ? M(TOPS[(L.t + 3) % 10]) : hr;
  vis(['back'], h === 0 || h === 3 || h === 7 || h === 9); P.back.material = hr;
  vis(['flat', 'flatB'], h === 9); if (h === 9) { const tw = M('#6f6243', { roughness: .95 }); P.flat.material = tw; P.flatB.material = M('#5b4f36', { roughness: .95 }); }
  vis(['long'], h === 2); P.long.material = hr;
  vis(['afro'], h === 1); P.afro.material = hr;
  vis(['bun'], h === 3); P.bun.material = hr;
  P.braids.forEach(b => { b.visible = h === 2; b.material = hr; });
  P.locs.forEach(b => { b.visible = h === 6; b.material = hr; });
  vis(['tail', 'tie'], h === 7); P.tail.material = hr; P.tie.material = M(TOPS[L.t]);
  vis(['brim'], h === 5); P.brim.material = P.cap.material;
  vis(['veilTop', 'veilSide', 'veilDrape'], veil); set(['veilTop', 'veilSide', 'veilDrape'], vm);
  vis(['earL', 'earR'], !veil);
  // accessoires
  vis(['glL', 'glR', 'glB'], !!X.glasses); P.glL.material = P.glR.material = P.glB.material = M('#c9a24a', { metalness: .7, roughness: .3 });
  vis(['beard'], !!X.beard); P.beard.material = hr;
}
function animate(av, s, dt, t) {
  if (av.q) return animateQ(av, s, dt, t);
  const P = av.P, k = t * 8 + s.seed;
  let bob = 0; const st = { hl: 0, hr: 0, kl: 0, kr: 0, al: .04, ar: .04, alz: -.08, arz: .08, el: -.12, er: -.12, by: 0, brz: 0, bry: 0, hx: 0, hy: 0, lean: 0 };
  if (s.moving) {
    const ph = s.phase, sn = Math.sin(ph);
    st.hl = sn * .55; st.hr = -st.hl; st.kl = Math.max(0, -Math.sin(ph - .6)) * .95 + .06; st.kr = Math.max(0, Math.sin(ph - .6)) * .95 + .06;
    st.al = -sn * .45; st.ar = sn * .45; st.el = -.25 - Math.max(0, sn) * .25; st.er = -.25 - Math.max(0, -sn) * .25;
    bob = Math.abs(Math.cos(ph)) * .035; st.bry = sn * .08; st.lean = .05;
  } else if (s.act === 'dance') {
    const q = Math.sin(k);
    bob = Math.abs(q) * .1 - .05; st.kl = st.kr = .25 + Math.abs(q) * .35; st.hl = st.hr = -.12 - Math.abs(q) * .15;
    st.alz = -2.1 - q * .5; st.arz = 2.1 - q * .5; st.el = -.6 + q * .3; st.er = -.6 - q * .3; st.brz = Math.sin(k * .5) * .12; st.hy = Math.sin(k * .5) * .3; st.bry = Math.sin(k * .25) * .4;
    if (s.hit && t < s.hit.until) { const L = s.hit.l, e = 1 - (s.hit.until - t) / .42, pw = Math.sin(Math.min(1, e * 1.6) * Math.PI);
      if (L === 0) { st.alz = -2.8; st.el = -.1; st.arz = .5; st.brz = .32 * pw; st.hl = -.5 * pw; st.bry = -.5; }
      else if (L === 3) { st.arz = 2.8; st.er = -.1; st.alz = -.5; st.brz = -.32 * pw; st.hr = -.5 * pw; st.bry = .5; }
      else if (L === 1) { st.kl = st.kr = 1.3; st.hl = st.hr = -.95; st.by = -.3 * pw; st.al = st.ar = -1.3; st.alz = -.3; st.arz = .3; st.el = st.er = -.4; st.lean = .3; }
      else { bob = .38 * pw; st.alz = -2.95; st.arz = 2.95; st.el = st.er = -.05; st.kl = st.kr = .5 * pw; st.hl = st.hr = -.3 * pw; } }
  } else if (s.act === 'bench' || s.act === 'pushup' || s.act === 'squat') {
    const p = clamp((t - (s.repT || -9)) / .7, 0, 1), dep = p < 1 ? Math.sin(p * Math.PI) : 0, fail = Math.max(0, 1 - (t - (s.gyF || -9)) / .45) * Math.sin(t * 40) * .06;
    if (s.act === 'bench') { st.lean = -Math.PI / 2; st.by = .71; st.al = st.ar = -1.57 + .25 * (1 - dep); st.el = st.er = -1.5 + 1.45 * dep + fail; st.alz = -.35; st.arz = .35; st.hx = -.2; }
    else if (s.act === 'pushup') { st.lean = Math.PI / 2 - .36 + .22 * (1 - dep) * 0 + .2 * (p < 1 ? 1 - dep : 0) * 0 + (p < 1 ? .2 * Math.sin(p * Math.PI) : 0); st.al = st.ar = -1.2 - (p < 1 ? .35 * dep : 0); st.el = st.er = -(p < 1 ? 1.1 * dep : 0) + fail; st.alz = -.25; st.arz = .25; st.hx = -.35; }
    else { const q = p < 1 ? dep : 0; st.kl = st.kr = .15 + q * 1.4; st.hl = st.hr = -.1 - q * 1.2; st.by = -q * .36; st.al = st.ar = -1.5; st.el = st.er = -.1; st.lean = q * .38 + fail; }
  } else if (s.act === 'wave') { st.arz = 2.5; st.er = -.7 + Math.sin(t * 11) * .35; st.hx = -.06; }
  else if (s.act === 'chat') { st.ar = -.45 + Math.sin(t * 4 + s.seed) * .3; st.er = -1.1 + Math.sin(t * 5 + s.seed) * .3; st.al = -.1; st.el = -.5 + Math.sin(t * 3 + s.seed) * .2; st.hx = Math.sin(t * 3 + s.seed) * .06; st.hy = Math.sin(t * .8 + s.seed) * .25; }
  else if (s.act === 'ball') { st.ar = -.5; st.er = -.6 - Math.abs(Math.sin(t * 6 + s.seed)) * .4; st.kl = st.kr = .35; st.hl = st.hr = -.2; bob = -.04; st.lean = .15; }
  else if (s.act === 'sit') { st.hl = st.hr = -1.5; st.kl = st.kr = 1.5; st.by = -.46; st.al = st.ar = -.35; st.el = st.er = -.7; }
  else if (s.act === 'gym') { const q = (Math.sin(t * 3 + s.seed) + 1) / 2; st.kl = st.kr = .2 + q * 1.3; st.hl = st.hr = -.1 - q * 1.1; st.by = -q * .32; st.al = st.ar = -1.45; st.el = st.er = -.1; st.lean = q * .35; }
  else if (s.act === 'paint') { st.ar = -1.25 + Math.sin(t * 2.6 + s.seed) * .25; st.arz = .15 + Math.cos(t * 2.6 + s.seed) * .15; st.er = -.5; st.al = -.3; st.el = -1.2; st.hy = Math.sin(t * .6 + s.seed) * .2; }
  else if (s.act === 'play') { st.al = st.ar = -1.05; st.el = st.er = -.55; st.alz = -.15; st.arz = .15; st.hx = .12; bob = Math.abs(Math.sin(t * 7 + s.seed)) * .02; st.brz = Math.sin(t * 2 + s.seed) * .05; }
  else if (s.act === 'read') { st.al = st.ar = -.75; st.el = st.er = -1.35; st.alz = .2; st.arz = -.2; st.hx = .38; }
  else if (s.act === 'cook') { st.ar = -.85 + Math.sin(t * 4) * .15; st.arz = .35 + Math.cos(t * 4) * .2; st.er = -.9; st.al = -.6; st.el = -1; st.hx = .25; }
  else if (s.act === 'hold') { st.al = st.ar = -2.45; st.el = st.er = -1.1; st.alz = -.25; st.arz = .25; }
  else if (s.act === 'shoot') { st.al = st.ar = -2.95; st.el = st.er = -.1; st.alz = -.1; st.arz = .1; bob = .06; }
  else if (s.act === 'sell') { st.al = st.ar = -.3; st.el = st.er = -1.2; st.hy = Math.sin(t * .7 + s.seed) * .5; }
  else { const w = Math.sin(t * .4 + s.seed); bob = Math.sin(t * 2 + s.seed) * .005; st.hy = Math.sin(t * .5 + s.seed) * .35; st.brz = w * .03; st.kl = w > 0 ? .12 : 0; st.kr = w > 0 ? 0 : .12; }
  if (s.umb && RAIN && s.act !== 'dance' && s.act !== 'sit') { st.ar = -.55; st.er = -1.1; st.arz = .2; }
  const f = 1 - Math.exp(-dt * 14), j = (o, key, v) => { o[key] = lerp(o[key], v, f); };
  j(P.hipL.rotation, 'x', st.hl); j(P.hipR.rotation, 'x', st.hr); j(P.kneeL.rotation, 'x', st.kl); j(P.kneeR.rotation, 'x', st.kr);
  j(P.armL.rotation, 'x', st.al); j(P.armR.rotation, 'x', st.ar); j(P.armL.rotation, 'z', st.alz); j(P.armR.rotation, 'z', st.arz);
  j(P.elL.rotation, 'x', st.el); j(P.elR.rotation, 'x', st.er);
  j(P.head.rotation, 'x', st.hx); j(P.head.rotation, 'y', st.hy); j(av.body.rotation, 'z', st.brz); j(av.body.rotation, 'y', st.bry); j(av.body.rotation, 'x', st.lean);
  av.body.position.y = reduce ? st.by : lerp(av.body.position.y, bob + st.by, f);
  const blink = ((t + s.seed * 3.7) % 4.2) < .13; P.lidL.scale.y = P.lidR.scale.y = blink ? 2.1 : .9;
  P.umb.visible = !!(s.umb && RAIN && s.act !== 'dance' && s.act !== 'sit');
  P.ball.visible = s.act === 'ball' && !s.moving; if (P.ball.visible) P.ball.position.y = .18 + Math.abs(Math.sin(t * 6 + s.seed)) * .85;
}
function makeMarker(color) {
  const g = new T.Group(), mt = new T.MeshStandardMaterial({ color: C(color), emissive: C(color), emissiveIntensity: 1.3, roughness: .3 });
  const ring = new T.Mesh(G.ring, mt); ring.rotation.x = Math.PI / 2; g.add(ring);
  const orb = new T.Mesh(G.orb, mt); g.add(orb); g.userData.ring = ring; return g;
}

/* ---------------- habitants ---------------- */
const NAMES = ['Aïssatou', 'Mamadou', 'Fatoumata', 'Ibrahima', 'Kadiatou', 'Ousmane', 'Mariama', 'Alpha', 'Hawa', 'Sékou', 'Binta', 'Thierno', 'Djénabou', 'Lansana', 'Nènè', 'Abdoulaye', 'Khadija', 'Moussa', 'Aminata', 'Boubacar', 'Yasmine', 'Karim', 'Salimata', 'Cheick', 'Nafi', 'Idrissa', 'Rokia', 'Souleymane', 'Inès', 'Lucas'];
const HELLO = ['Salut !', 'Salam !', 'Bonjour !', 'I ni ce !', 'Jam waali ?', 'On jaraama !', 'Ça va ?', 'Wesh !'];
const LINES = ['Tu as vu L’Ordre de l’Aube, son nouveau jeu ?', 'Tu as joué à The Legend of Momo ?', 'Runaway, c’était son premier jeu !', 'Je lis Les Cinq Royaumes…', 'Momo Diak porte cinq forces !', 'La tour, c’est toute sa carrière', 'On fait un basket ?', 'Il parle aussi japonais !', 'Aux soirées Artnime, c’est lui aux platines !', 'L’université, c’est par là', 'Tu as vu la galerie photo ?', 'Il a présidé la communauté guinéenne de Fès', 'Tu as vu ses trophées ?', 'Il fait du basket et de la gym', 'Ses compétences sont au centre, là-bas', 'Attention aux pigeons !'];
const ICONS = ['heart', 'note', 'ball', 'book', 'pad', 'star'];
const TIPS = { maison: 'Passe à la Maison Diakhaby !', studio: 'Le studio de jeux vidéo est génial', bureau: 'Monte dans la tour d’affaires', biblio: 'La bibliothèque a son roman', galerie: 'Les photos sont à la galerie', trophees: 'Va voir la Salle des trophées !', competences: 'Regarde ses compétences' };
let HOUR = 12, NIGHT = 0, LIT = 0, RAIN = false, party = 0;
class Sim {
  constructor(o) {
    Object.assign(this, { x: 22.3, y: 10.5, look: randLook(), name: pick(NAMES), kind: 'npc', path: [], speed: 1.5 + Math.random() * .7, act: 'idle', timer: Math.random() * 3, phase: 0, moving: false, bubble: null, hidden: 0, seed: Math.random() * 10, chatWith: null, goal: null, rot: Math.random() * 6, umb: Math.random() < .7 ? pick(['#e5484d', '#1c6fd6', '#ffcf3f', '#8a4fff', '#17a2a2', '#20242c']) : null, scale: 1 }, o);
    ALLSIMS.push(this);
    this.av = makeAvatar(this.look, this.scale); scene.add(this.av.g); this.av.g.userData.sim = this; this.av.P.hit.userData.sim = this;
    if (this.umb) this.av.P.umbTop.material = M(this.umb, { side: T.DoubleSide });
  }
  setLook(L) { this.look = L; this.av.setLook(L); }
  say(b, dur = 2.8) { this.bubble = { ...b, t: dur, max: dur }; }
  go(p, goal) { this.path = route(this, p); this.goal = goal || null; this.act = 'walk'; this.chatWith = null; }
  update(dt, t) {
    if (this.bubble && (this.bubble.t -= dt) <= 0) this.bubble = null;
    if (this.hidden > 0) { this.hidden -= dt; if (this.hidden <= 0) { this.act = 'idle'; this.timer = .2; } }
    else if (this.path.length) {
      const p = this.path[0], dx = p.x - this.x, dy = p.y - this.y, d = Math.hypot(dx, dy), st = this.speed * dt;
      this.moving = true; this.phase += dt * this.speed * 4.4 / this.scale; this.face = Math.atan2(dx, dy);
      if (d <= st) { this.x = p.x; this.y = p.y; this.path.shift(); if (!this.path.length) { this.moving = false; this.arrive(); } }
      else { this.x += dx / d * st; this.y += dy / d * st; }
    } else if (!this.manual) {
      this.moving = false;
      if (this.kind === 'npc' || this.kind === 'res' || this.kind === 'mo') { this.timer -= dt; if (this.timer <= 0) this.think(); }
    }
    const g = this.av.g; g.visible = this.hidden <= 0;
    g.position.set(wx(this.x), this.yOff || 0, wz(this.y));
    if (this.face !== undefined) { let d = this.face - this.rot; d = Math.atan2(Math.sin(d), Math.cos(d)); this.rot += d * Math.min(1, dt * 9); }
    g.rotation.y = this.rot;
    if (g.visible) animate(this.av, this, dt, t);
  }
  arrive() {
    const g = this.goal; this.act = 'idle';
    if (this.kind === 'me') { if (g && g.open) cineOpen(g.open); return; }
    if (!g) { this.timer = 2 + Math.random() * 6; return; }
    if (g.type === 'door') { this.hidden = 5 + Math.random() * 12; this.act = 'in'; }
    else if (g.type === 'dance') { this.act = 'dance'; this.timer = 10 + Math.random() * 16; }
    else if (g.type === 'ball') { this.act = 'ball'; this.timer = 8 + Math.random() * 12; this.face = Math.atan2(COURT.cx - this.x, COURT.cy - this.y); }
    else if (g.type === 'act') { this.act = g.act; this.timer = 10 + Math.random() * 14; if (g.face !== undefined) this.face = g.face; }
    else if (g.type === 'sit') { this.act = 'sit'; this.timer = 8 + Math.random() * 14; this.face = g.face; }
    else this.timer = 3 + Math.random() * 7;
  }
  think() {
    this.yOff = 0;
    const r = Math.random(), late = HOUR >= 1 && HOUR < 5;
    if (party > 0 || (NIGHT > .5 && r < (EVENT === 'concert' ? .6 : .38) && !late)) return this.go({ x: 39.3 + Math.random() * 3.4, y: 35.3 + Math.random() * 2.4 }, { type: 'dance' });
    if (RAIN && r < .5) return this.go(pick(LOTS).door, { type: 'door' });
    if (EVENT === 'market' && r < .3) return this.go({ x: 44.1, y: 28 + Math.random() * 4 }, { type: 'hang' });
    if (!HP.on && !BB.on && r < (EVENT === 'match' ? .4 : .14)) return this.go({ x: COURT.x0 + .6 + Math.random() * 3.8, y: COURT.y0 + .6 + Math.random() * 2.8 }, { type: 'ball' });
    if (r < .3) { const z = pick(ACTS); const sp = pick(z.spots); if (!sims.some(o => o !== this && o.goal && o.goal.spot === sp && (o.act === z.act || o.path.length))) return this.go(sp, { type: 'act', act: z.act, face: z.face, spot: sp }); }
    if (r < .24) { const b = pick(BENCHES.filter(b => !sims.some(s => s.act === 'sit' && s.bench === b))); if (b) { this.bench = b; const off = .25; return this.go({ x: b.x - Math.sin(b.r) * off, y: b.y - Math.cos(b.r) * off }, { type: 'sit', face: b.r }); } }
    if (r < .46 || late) return this.go(pick(LOTS).door, { type: 'door' });
    if (r < .62) return this.go(pick([{ x: 28.2, y: 28.2 }, { x: 32.8, y: 28.2 }, { x: 32.6, y: 32.9 }, { x: 28.4, y: 33 }, { x: 34.4, y: 33.8 }, { x: 40.5, y: 33 }]), { type: 'hang' });
    this.go(randomNetPoint(), { type: 'hang' });
  }
}
const sims = [];
const me = new Sim({ kind: 'me', name: 'Visiteur', x: 16.5, y: 22.3, speed: 3.2, umb: '#62e04a' });
me.av.g.visible = false; me.hidden = 0;
const meMarker = makeMarker('#62e04a'); scene.add(meMarker);
const nNpc = small ? 20 : 28;
for (let i = 0; i < nNpc; i++) {
  const s = new Sim({ name: NAMES[i % NAMES.length] });
  const p = Math.random() < .3 ? { x: 25 + Math.random() * 5, y: 21.5 + Math.random() * 3.5 } : randomNetPoint();
  s.x = p.x; s.y = p.y; s.timer = Math.random() * 4; sims.push(s);
}
const dj = new Sim({ kind: 'dj', name: 'DJ Mohamed', x: STAGE.x + 1.3, y: STAGE.y + 1.3, look: { s: 4, h: 0, hc: 0, t: 7, b: 0, o: 4, g: 0 }, act: 'dance', umb: null });
dj.av.extra = { glasses: true, beard: true }; dj.setLook(dj.look); dj.av.P.phones.visible = true; dj.av.P.phones.material = M('#ff4fd8'); dj.yOff = 1.1; dj.face = -Math.PI * .75; dj.rot = dj.face;
dj.update = function (dt, t) { if (this.bubble && (this.bubble.t -= dt) <= 0) this.bubble = null; this.av.g.position.set(wx(this.x), 1.1, wz(this.y)); this.av.g.rotation.y = this.rot; this.act = (LIT > .2 || party > 0) ? 'dance' : 'chat'; animate(this.av, this, dt, t); };
const kids = [];
for (let i = 0; i < 4; i++) { const k = new Sim({ kind: 'kid', scale: .6, name: pick(NAMES), umb: null }); k.u = i / 4 * PLAYPATH.length; k.speed = .9 + Math.random() * .3; kids.push(k); }
function updateKid(k, dt, t) {
  if (k.bubble && (k.bubble.t -= dt) <= 0) k.bubble = null;
  const n = PLAYPATH.length, i = Math.floor(k.u) % n, f = k.u - Math.floor(k.u), a = PLAYPATH[i], b = PLAYPATH[(i + 1) % n];
  const seg = Math.hypot(b[0] - a[0], b[2] - a[2]) + Math.abs(b[1] - a[1]) + .3, slide = i === 3;
  k.u = (k.u + dt * (slide ? 2.2 : k.speed) / seg) % n;
  const x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), z = lerp(a[2], b[2], f);
  k.av.g.position.set(x, y, z); k.moving = !slide && i !== 0; k.phase += dt * 9; k.act = slide ? 'dance' : 'idle';
  const fc = Math.atan2(b[0] - a[0], b[2] - a[2]); let d = fc - k.rot; d = Math.atan2(Math.sin(d), Math.cos(d)); k.rot += d * Math.min(1, dt * 8); k.av.g.rotation.y = k.rot;
  if (slide && f < .05 && !k.bubble) k.say({ text: pick(['Youpi !', 'Wouhou !', 'Encore !']) }, 1.4);
  animate(k.av, k, dt, t); k.av.g.visible = !(RAIN && NIGHT < .5 && false);
}
/* animaux */
const critters = [];
function makeChicken(c) {
  const g = new T.Group(), body = mesh(new T.SphereGeometry(.22, 12, 10), M(c)); body.scale.set(1, .85, 1.3); body.position.y = .32; g.add(body);
  const head = new T.Group(); head.position.set(0, .5, .22); g.add(head);
  head.add(mesh(new T.SphereGeometry(.11, 10, 8), M(c)));
  const comb = mesh(new T.BoxGeometry(.03, .08, .1), M('#e5302d')); comb.position.set(0, .11, 0); head.add(comb);
  const beak = mesh(new T.ConeGeometry(.035, .09, 6), M('#ffb020')); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0, .12); head.add(beak);
  const tail = mesh(new T.ConeGeometry(.1, .25, 6), M(c)); tail.position.set(0, .45, -.28); tail.rotation.x = -.8; g.add(tail);
  for (const s of [-.07, .07]) { const l = mesh(new T.CylinderGeometry(.015, .015, .2, 4), M('#ffb020')); l.position.set(s, .1, 0); g.add(l); }
  g.userData.head = head; return g;
}
function makeCat(c) {
  const g = new T.Group(), body = mesh(new T.CylinderGeometry(.13, .13, .55, 10), M(c)); body.rotation.x = Math.PI / 2; body.position.y = .3; g.add(body);
  const head = mesh(new T.SphereGeometry(.14, 12, 10), M(c)); head.position.set(0, .42, .32); g.add(head);
  for (const s of [-.07, .07]) { const e = mesh(new T.ConeGeometry(.05, .1, 4), M(c)); e.position.set(s, .55, .3); g.add(e); }
  const tail = mesh(new T.CylinderGeometry(.025, .02, .45, 6), M(c)); tail.position.set(0, .5, -.35); tail.rotation.x = -.6; g.add(tail);
  for (const [a, b] of [[-.08, .18], [.08, .18], [-.08, -.18], [.08, -.18]]) { const l = mesh(new T.CylinderGeometry(.03, .03, .22, 5), M(c)); l.position.set(a, .11, b); g.add(l); }
  g.userData.head = head; g.userData.tail = tail; return g;
}
for (let i = 0; i < 9; i++) { const g = makeChicken(pick(['#f6f1e6', '#b5651d', '#8a4b1f', '#f6f1e6'])); const h = { x: 38.2, y: 42.2, w: 1.4, d: 2.4 }; critters.push({ g, kind: 'hen', home: h, x: h.x + Math.random() * h.w, y: h.y + h.d + .3 + Math.random() * .8, tx: 0, ty: 0, t: 0 }); scene.add(g); }
for (let i = 0; i < 3; i++) { const g = makeCat(pick(['#2a2a2a', '#d98b3a', '#9aa5b1'])); critters.push({ g, kind: 'cat', x: 36 + Math.random() * 4, y: 33.5 + Math.random() * 1, tx: 0, ty: 0, t: 0 }); scene.add(g); }
function updateCritter(c, dt, t) {
  c.t -= dt;
  if (c.t <= 0) {
    c.t = 2 + Math.random() * 5; c.pause = Math.random() < .4;
    if (c.kind === 'hen') { const h = c.home; c.tx = clamp(c.x + (Math.random() - .5) * 3, h.x - .5, h.x + h.w + .5); c.ty = clamp(c.y + (Math.random() - .5) * 1.5, h.y + h.d + .2, h.y + h.d + 1.3); }
    else { do { c.tx = 26.5 + Math.random() * 20; c.ty = 26.5 + Math.random() * 14; } while (!parkOK(c.tx, c.ty)); }
  }
  if (HP.on && c.kind === 'cat') { const inC = (x, y) => x > COURT.x0 - .8 && x < COURT.x1 + 1 && y > COURT.y0 - .8 && y < COURT.y1 + .8; if (inC(c.x, c.y)) { c.y = COURT.y1 + 1.3 + Math.random(); c.tx = c.x; c.ty = c.y; } if (inC(c.tx, c.ty)) c.pause = true; }
  const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy), sp = c.kind === 'hen' ? .7 : .9;
  const head = c.g.userData.head;
  if (!c.pause && d > .05) { c.x += dx / d * Math.min(d, sp * dt); c.y += dy / d * Math.min(d, sp * dt); c.g.rotation.y = Math.atan2(dx, dy); c.g.position.y = Math.abs(Math.sin(t * 14)) * .03; if (c.kind === 'hen') head.rotation.x = 0; }
  else if (c.kind === 'hen') head.rotation.x = Math.max(0, Math.sin(t * 6 + c.x)) * .9;
  else if (c.g.userData.tail) c.g.userData.tail.rotation.z = Math.sin(t * 2 + c.y) * .4;
  c.g.position.x = wx(c.x); c.g.position.z = wz(c.y);
}
/* pigeons de la place */
const pigeons = [];
function makePigeon() {
  const g = new T.Group(), grey = M(pick(['#7f8fae', '#8a96b0', '#6f7f9f', '#9aa3b8']), { roughness: .7 });
  const body = mesh(new T.SphereGeometry(.13, 12, 10), grey); body.scale.set(1, .85, 1.45); body.position.y = .17; g.add(body);
  const head = new T.Group(); head.position.set(0, .3, .15); g.add(head);
  head.add(mesh(new T.SphereGeometry(.065, 10, 8), M('#4d5a7a')));
  const neck = mesh(new T.SphereGeometry(.08, 10, 8), M('#5b4f9a', { roughness: .3, metalness: .3 })); neck.position.set(0, -.06, -.03); head.add(neck);
  const beak = mesh(new T.ConeGeometry(.018, .06, 6), M('#2a2a2a')); beak.rotation.x = Math.PI / 2; beak.position.set(0, -.005, .07); head.add(beak);
  const wings = []; for (const sd of [-1, 1]) { const w = mesh(new T.BoxGeometry(.03, .1, .26), grey); w.position.set(sd * .11, .2, -.02); g.add(w); wings.push(w); }
  const tail = mesh(new T.BoxGeometry(.12, .02, .14), M('#4d5a7a')); tail.position.set(0, .16, -.22); tail.rotation.x = -.3; g.add(tail);
  g.userData = { head, wings }; return g;
}
const PIGZONE = () => { let x, y; do { x = FOUNT.x - 2.8 + Math.random() * 5.6; y = FOUNT.y - 2.8 + Math.random() * 5.6; } while (Math.hypot(x - FOUNT.x, y - FOUNT.y) < FOUNT.r + .5); return { x, y }; };
for (let i = 0; i < 12; i++) { const g = makePigeon(), p0 = PIGZONE(); scene.add(g); pigeons.push({ g, x: p0.x, y: p0.y, tx: p0.x, ty: p0.y, t: Math.random() * 3, fly: 0, fx: 0, fy: 0, sx: 0, sy: 0 }); }
function updatePigeon(pg, dt, t, near) {
  const u = pg.g.userData;
  if (pg.fly > 0) {
    pg.fly -= dt; const k = 1 - pg.fly / 1.6;
    pg.x = lerp(pg.sx, pg.fx, k); pg.y = lerp(pg.sy, pg.fy, k); pg.g.position.y = Math.sin(Math.PI * k) * 3.2;
    u.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (.6 + Math.sin(t * 40) * .9); }); pg.g.rotation.y = Math.atan2(pg.fx - pg.sx, pg.fy - pg.sy);
    if (pg.fly <= 0) { pg.g.position.y = 0; u.wings.forEach(w => w.rotation.z = 0); pg.tx = pg.x; pg.ty = pg.y; }
  } else {
    if (near(pg.x, pg.y)) { const p0 = PIGZONE(); pg.fly = 1.6; pg.sx = pg.x; pg.sy = pg.y; pg.fx = p0.x; pg.fy = p0.y; return; }
    pg.t -= dt;
    if (pg.t <= 0) { pg.t = 1 + Math.random() * 3; pg.tx = clamp(pg.x + (Math.random() - .5) * 1.2, FOUNT.x - 2.9, FOUNT.x + 2.9); pg.ty = clamp(pg.y + (Math.random() - .5) * 1.2, FOUNT.y - 2.9, FOUNT.y + 2.9); if (Math.hypot(pg.tx - FOUNT.x, pg.ty - FOUNT.y) < FOUNT.r + .5) { pg.tx = pg.x; pg.ty = pg.y; } }
    const dx = pg.tx - pg.x, dy = pg.ty - pg.y, d = Math.hypot(dx, dy);
    if (d > .03) { pg.x += dx / d * Math.min(d, .55 * dt); pg.y += dy / d * Math.min(d, .55 * dt); pg.g.rotation.y = Math.atan2(dx, dy); u.head.position.z = .15 + Math.sin(t * 16) * .03; u.head.rotation.x = 0; }
    else u.head.rotation.x = Math.max(0, Math.sin(t * 5 + pg.x * 3)) * 1.1;
  }
  pg.g.position.x = wx(pg.x); pg.g.position.z = wz(pg.y);
}
/* oiseaux et papillons */
const flocks = [];
{
  const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -.6, 0, -.25, 0, 0, -.4, 0, 0, 0, .6, 0, -.25, 0, 0, -.4], 3)); wing.computeVertexNormals();
  const bm = new T.MeshBasicMaterial({ color: 0x1f2430, side: T.DoubleSide });
  for (let f = 0; f < 3; f++) { const grp = new T.Group(); const birds = []; for (let b = 0; b < 7; b++) { const m = new T.Mesh(wing.clone(), bm); m.position.set((b % 2 ? 1 : -1) * Math.ceil(b / 2) * 1.2, Math.random() * .6, -Math.ceil(b / 2) * 1.1); grp.add(m); birds.push(m); } scene.add(grp); flocks.push({ grp, birds, r: 50 + f * 25, h: 28 + f * 8, sp: .07 + f * .02, a: f * 2 }); }
}
const butterflies = [];
for (let i = 0; i < 14; i++) {
  const g = new T.Group(), c = pick(['#ffcf3f', '#ff8a3d', '#ffffff', '#8fd0ff', '#ff6fa8']);
  for (const s of [-1, 1]) { const w = new T.Mesh(new T.PlaneGeometry(.18, .14).translate(s * .09, 0, 0), new T.MeshBasicMaterial({ color: C(c), side: T.DoubleSide })); g.add(w); }
  g.userData = { x: rr(-40, 40), z: rr(-40, 40), p: Math.random() * 6 }; scene.add(g); butterflies.push(g);
}
const fireflyGeo = new T.BufferGeometry(); fireflyGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(90 * 3), 3));
const fireflies = new T.Points(fireflyGeo, new T.PointsMaterial({ map: glowTex, color: C('#e6ff80'), size: 1.1, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }));
const ffData = Array.from({ length: 90 }, () => ({ x: rr(2, 46), y: rr(2, 46), p: Math.random() * 6 })); scene.add(fireflies);

/* ---------------- 5 saisons ---------------- */
const SEASONS = {
  printemps: { fr: 'Printemps', en: 'Spring', ico: '🌸', tint: [1.0, 1.12, .92], amt: .45, snow: 0, p: { col: '#ffb7d5', size: .35, fall: .6, n: 1 } },
  ete: { fr: 'Été', en: 'Summer', ico: '☀️', tint: [1.12, 1.06, .72], amt: .4, snow: 0, p: null },
  automne: { fr: 'Automne', en: 'Autumn', ico: '🍂', tint: [2.1, 1.0, .35], amt: .9, snow: 0, p: { col: '#e8742a', size: .4, fall: 1.1, n: 1 } },
  hiver: { fr: 'Hiver', en: 'Winter', ico: '❄️', tint: [.85, .95, .98], amt: .45, snow: .85, p: { col: '#ffffff', size: .28, fall: 1.4, n: 1 } },
  pluies: { fr: 'Saison des pluies', en: 'Rainy season', ico: '🌧️', tint: [.72, 1.04, .78], amt: .55, snow: 0, p: null },
};
const SEASON_ORDER = ['printemps', 'ete', 'automne', 'hiver', 'pluies'];
let season = (() => { const m = new Date().getMonth(); return m <= 1 || m === 11 ? 'hiver' : m <= 4 ? 'printemps' : m <= 7 ? 'ete' : 'automne'; })();
const seasP = (() => { const n = small ? 500 : 1000, g = new T.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([rr(-45, 45), rr(0, 30), rr(-45, 45)], i * 3); g.setAttribute('position', new T.BufferAttribute(a, 3));
  const p = new T.Points(g, new T.PointsMaterial({ map: glowTex, color: C('#ffffff'), size: .3, transparent: true, depthWrite: false, opacity: .9 })); p.frustumCulled = false; p.visible = false; scene.add(p); return p; })();
function applySeason(announce) {
  const S0 = SEASONS[season]; SU.uSTint.value.set(...S0.tint); SU.uSTintAmt.value = S0.amt; SU.uSnow.value = S0.snow;
  if (S0.p) { seasP.material.color.set(C(S0.p.col)); seasP.material.size = S0.p.size; }
  seasP.visible = !!S0.p && !(season === 'hiver' && typeof LOCAL_WX !== 'undefined' && LOCAL_WX.ok && !LOCAL_WX.snow && !announce);
  if (season === 'pluies' && announce) { weather = 'pluie'; setWeatherBtn(); }
  if (season !== 'pluies' && announce && weather === 'pluie') { weather = 'clair'; setWeatherBtn(); }
  const b = $('bSeason'); if (b) { b.textContent = S0.ico; b.title = (LANG === 'en' ? 'Season: ' : 'Saison : ') + S0[LANG === 'en' ? 'en' : 'fr']; }
  if (announce) toast((LANG === 'en' ? 'Season: ' : 'Saison : ') + S0[LANG === 'en' ? 'en' : 'fr'], 'star');
}
function updateSeason(dt, t) {
  const S0 = SEASONS[season]; if (!S0.p || !seasP.visible) return;
  const a = seasP.geometry.attributes.position.array, cx = camT.x, cz = camT.z, f = S0.p.fall;
  for (let i = 0; i < a.length; i += 3) {
    a[i + 1] -= f * dt * (.7 + (i % 7) * .08); a[i] += Math.sin(t * .9 + i) * dt * (season === 'hiver' ? .3 : .9); a[i + 2] += Math.cos(t * .7 + i * .3) * dt * .5;
    if (a[i + 1] < 0 || Math.abs(a[i] - cx) > 46 || Math.abs(a[i + 2] - cz) > 46) { a[i] = cx + rr(-45, 45); a[i + 1] = rr(16, 30); a[i + 2] = cz + rr(-45, 45); }
  }
  seasP.geometry.attributes.position.needsUpdate = true;
}
$('bSeason').onclick = () => { season = SEASON_ORDER[(SEASON_ORDER.indexOf(season) + 1) % SEASON_ORDER.length]; applySeason(true); Music.blip(1); };
setTimeout(() => applySeason(false), 0);
/* climat réel du visiteur : position approximative (adresse IP) puis météo Open-Meteo, sans clé ni autorisation */
const LOCAL_WX = { ok: false };
async function localClimate() {
  if (FILM.on) return;
  const tj = (u, ms = 6000) => Promise.race([fetch(u).then(r => r.ok ? r.json() : null), new Promise(ok => setTimeout(() => ok(null), ms))]).catch(() => null);
  let geo = await tj('https://get.geojs.io/v1/ip/geo.json');
  if (!geo || !geo.latitude) return;
  const lat = +geo.latitude, lon = +geo.longitude;
  const w = await tj(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=weather_code,temperature_2m&timezone=auto`);
  if (!w || !w.current) return;
  const code = w.current.weather_code, temp = Math.round(w.current.temperature_2m);
  const snow = (code >= 71 && code <= 77) || code === 85 || code === 86, rain = !snow && ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95);
  weather = rain ? 'pluie' : code >= 2 || snow ? 'nuageux' : 'clair'; setWeatherBtn();
  const m = new Date().getMonth(), mm = lat < 0 ? (m + 6) % 12 : m;
  if (Math.abs(lat) < 23.5) season = rain ? 'pluies' : (mm >= 5 && mm <= 8 && lat > 5) ? 'pluies' : 'ete';
  else season = snow || temp <= 1 ? 'hiver' : mm <= 1 || mm === 11 ? 'hiver' : mm <= 4 ? 'printemps' : mm <= 7 ? 'ete' : 'automne';
  if (season === 'pluies' && !rain && code < 2) season = 'ete';
  applySeason(false);
  Object.assign(LOCAL_WX, { ok: true, city: geo.city || geo.region || '', temp, code, snow, rain }); applySeason(false);
  const en = LANG === 'en', st = rain ? (en ? 'rain' : 'pluie') : snow ? (en ? 'snow' : 'neige') : code >= 2 ? (en ? 'cloudy' : 'nuageux') : (en ? 'clear' : 'dégagé');
  toast((en ? 'Weather like in ' : 'Météo comme à ') + (LOCAL_WX.city || (en ? 'your place' : 'chez toi')) + ' : ' + temp + '°C, ' + st, 'star');
}
setTimeout(localClimate, 400);
/* fumée des cheminées */
const smokeGeo = new T.BufferGeometry(), smokeN = chimneys.length * 14; smokeGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(smokeN * 3), 3));
const smoke = new T.Points(smokeGeo, new T.PointsMaterial({ map: glowTex, color: C('#d9dde4'), size: 2.6, transparent: true, depthWrite: false, opacity: .35 })); scene.add(smoke);
/* pluie */
const rainN = small ? 1200 : 2400, rainGeo = new T.BufferGeometry(), rainArr = new Float32Array(rainN * 6);
for (let i = 0; i < rainN; i++) { const x = rr(-40, 40), y = rr(0, 40), z = rr(-40, 40); rainArr.set([x, y, z, x + .08, y + .7, z + .04], i * 6); }
rainGeo.setAttribute('position', new T.BufferAttribute(rainArr, 3));
const rain = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: 0xb8cce8, transparent: true, opacity: .5 })); rain.visible = false; rain.frustumCulled = false; scene.add(rain);

/* voitures, minibus, motos */
const headMat = new T.MeshStandardMaterial({ color: C('#fff8dc'), emissive: C('#fff1c0'), emissiveIntensity: .2 });
const tailMat = new T.MeshStandardMaterial({ color: C('#ff3030'), emissive: C('#ff2020'), emissiveIntensity: .3 });
const glassCar = new T.MeshStandardMaterial({ color: C('#16222f'), roughness: .08, metalness: .7 });
const chrome = new T.MeshStandardMaterial({ color: C('#d6dbe2'), roughness: .2, metalness: .9 });
function extr(pts, depth, bevel) {
  const sh = new T.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); sh.closePath();
  const g = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: !!bevel, bevelThickness: bevel || 0, bevelSize: bevel || 0, bevelSegments: 3, curveSegments: 4 });
  g.translate(0, 0, -depth / 2); g.rotateY(-Math.PI / 2); g.computeVertexNormals(); return g;
}
function wheel(r) {
  const w = new T.Group(), tire = mesh(new T.CylinderGeometry(r, r, .24, 20), M('#151515', { roughness: .9 })); tire.rotation.z = Math.PI / 2; w.add(tire);
  const rim = mesh(new T.CylinderGeometry(r * .6, r * .6, .26, 12), chrome); rim.rotation.z = Math.PI / 2; w.add(rim);
  for (let k = 0; k < 5; k++) { const sp = new T.Mesh(new T.BoxGeometry(.27, r * 1.05, .05), chrome); sp.rotation.x = k / 5 * Math.PI; w.add(sp); }
  return w;
}
function lightsFor(g, front, back, y, xs) { for (const x of xs) { const h = new T.Mesh(new T.BoxGeometry(.34, .14, .04), headMat); h.position.set(x, y, front); g.add(h); const t0 = new T.Mesh(new T.BoxGeometry(.32, .12, .04), tailMat); t0.position.set(x, y, back); g.add(t0); } }
function makeSedan(col, taxi) {
  const g = new T.Group(), paint = new T.MeshStandardMaterial({ color: C(col), roughness: .28, metalness: .45 });
  g.add(mesh(extr([[-2.1, .32], [2.1, .32], [2.16, .56], [2.06, .8], [1.2, .9], [-1.6, .93], [-2.08, .86], [-2.16, .56]], 1.62, .07), paint));
  g.add(mesh(extr([[1.17, .88], [.47, 1.34], [-.8, 1.36], [-1.52, .9]], 1.5, .035), glassCar, false));
  g.add(mesh(extr([[.47, 1.33], [-.8, 1.35], [-.82, 1.43], [.44, 1.41]], 1.54, .02), paint));
  const pil = mesh(new T.BoxGeometry(1.56, .45, .1), paint); pil.position.set(0, 1.12, -.2); g.add(pil);
  for (const z of [2.15, -2.15]) { const bm = mesh(new T.BoxGeometry(1.8, .12, .25), M('#2a2d33')); bm.position.set(0, .42, z); g.add(bm); }
  for (const s of [-1, 1]) { const mi = mesh(new T.BoxGeometry(.18, .1, .12), paint); mi.position.set(s * .92, 1.0, .9); g.add(mi); }
  if (taxi) { const st = mesh(new T.BoxGeometry(1.66, .16, 3.2), M('#2f9a4a')); st.position.y = .55; g.add(st); const sg = mesh(new T.BoxGeometry(.6, .2, .25), M('#ffffff')); sg.position.set(0, 1.55, -.2); g.add(sg); }
  lightsFor(g, 2.19, -2.19, .66, [-.6, .6]);
  const wh = []; for (const [x, z] of [[-.84, 1.3], [.84, 1.3], [-.84, -1.32], [.84, -1.32]]) { const w = wheel(.35); w.position.set(x, .35, z); g.add(w); wh.push(w); }
  return { g, wh, len: 4.4, r: .35 };
}
function makeBus(col) {
  const g = new T.Group(), paint = new T.MeshStandardMaterial({ color: C(col), roughness: .35, metalness: .3 });
  g.add(mesh(extr([[-2.7, .36], [2.7, .36], [2.76, .72], [2.62, 1.45], [2.3, 2.25], [-2.68, 2.3], [-2.76, .72]], 1.86, .08), paint));
  for (const s of [-1, 1]) { const w = mesh(new T.BoxGeometry(.05, .62, 4.2), glassCar, false); w.position.set(s * 1.01, 1.72, -.3); g.add(w); }
  const ws = mesh(new T.BoxGeometry(1.7, .7, .06), glassCar, false); ws.position.set(0, 1.82, 2.5); ws.rotation.x = -.45; g.add(ws);
  const band = mesh(new T.BoxGeometry(2.04, .18, 5.3), M('#e5484d')); band.position.y = 1.15; g.add(band);
  const rack = mesh(new T.BoxGeometry(1.7, .1, 3.6), M('#2a2d33')); rack.position.set(0, 2.46, -.3); g.add(rack);
  for (let k = 0; k < 3; k++) { const bag = mesh(new T.BoxGeometry(.6, .35, .7), M(['#c98d55', '#1c6fd6', '#7a4f8e'][k])); bag.position.set(-.45 + k * .45, 2.7, -1.4 + k * 1.1); g.add(bag); }
  lightsFor(g, 2.79, -2.79, .8, [-.7, .7]);
  const wh = []; for (const [x, z] of [[-.9, 1.75], [.9, 1.75], [-.9, -1.75], [.9, -1.75]]) { const w = wheel(.4); w.position.set(x, .4, z); g.add(w); wh.push(w); }
  return { g, wh, len: 5.6, r: .4 };
}
function makeMoto(col) {
  const g = new T.Group(), paint = new T.MeshStandardMaterial({ color: C(col), roughness: .3, metalness: .5 });
  const wh = []; for (const z of [.68, -.68]) { const w = new T.Group(); const t0 = mesh(new T.TorusGeometry(.3, .075, 10, 22), M('#151515', { roughness: .9 })); t0.rotation.y = Math.PI / 2; w.add(t0); const hub = mesh(new T.CylinderGeometry(.08, .08, .12, 10), chrome); hub.rotation.z = Math.PI / 2; w.add(hub); w.position.set(0, .37, z); g.add(w); wh.push(w); }
  const body = mesh(new T.BoxGeometry(.3, .32, 1.0), paint); body.position.set(0, .7, .05); g.add(body);
  const tank = mesh(new T.SphereGeometry(.2, 12, 8), paint); tank.scale.set(.9, .7, 1.4); tank.position.set(0, .85, .3); g.add(tank);
  const seat = mesh(new T.BoxGeometry(.28, .1, .8), M('#1d1d1d')); seat.position.set(0, .9, -.25); g.add(seat);
  const fork = mesh(new T.CylinderGeometry(.03, .03, .7, 6), chrome); fork.position.set(0, .7, .62); fork.rotation.x = .35; g.add(fork);
  const bar = mesh(new T.CylinderGeometry(.02, .02, .7, 6), chrome); bar.rotation.z = Math.PI / 2; bar.position.set(0, 1.08, .52); g.add(bar);
  const hl = new T.Mesh(new T.SphereGeometry(.08, 10, 8), headMat); hl.position.set(0, .95, .72); g.add(hl);
  const tl = new T.Mesh(new T.BoxGeometry(.14, .06, .04), tailMat); tl.position.set(0, .82, -.66); g.add(tl);
  makeAvatar.legacy = true; const rider = makeAvatar({ s: R2(6), h: 5, hc: R2(8), t: R2(10), b: R2(6), o: pick([0, 4]), g: 0 }); makeAvatar.legacy = false;
  rider.g.position.set(0, .3, -.15); g.add(rider.g);
  const P = rider.P; P.hipL.rotation.x = P.hipR.rotation.x = -1.25; P.kneeL.rotation.x = P.kneeR.rotation.x = 1.4; P.armL.rotation.x = P.armR.rotation.x = -1.1; P.elL.rotation.x = P.elR.rotation.x = -.3; rider.body.rotation.x = .25; P.hit.visible = false;
  return { g, wh, len: 2.1, r: .37, moto: true };
}
const VEH = [
  { ax: 'y', lane: 23.5, dir: 1, p: 3, mk: () => makeSedan('#f2c522', true) }, { ax: 'y', lane: 24.5, dir: -1, p: 25, mk: () => makeSedan('#c0392b') },
  { ax: 'x', lane: 24.5, dir: 1, p: 10, mk: () => makeBus('#f4f1e6') }, { ax: 'x', lane: 23.5, dir: -1, p: 30, mk: () => makeSedan('#1c6fd6') },
  { ax: 'y', lane: 23.5, dir: 1, p: 22, mk: () => makeMoto('#e5484d') }, { ax: 'x', lane: 24.5, dir: 1, p: -12, mk: () => makeSedan('#f2c522', true) },
  { ax: 'x', lane: 23.5, dir: -1, p: 8, mk: () => makeMoto('#20242c') }, { ax: 'y', lane: 24.5, dir: -1, p: 40, mk: () => makeSedan('#e9e9ec') },
];
const CARS = VEH;
for (const c of VEH) {
  const m = c.mk(); Object.assign(c, m);
  const pool = new T.Mesh(new T.PlaneGeometry(3.4, 6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glowTex, color: C('#fff0c0'), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); pool.position.set(0, .07, c.len / 2 + 2.6); c.g.add(pool);
  c.pool = pool; c.v = (c.moto ? 6 : 4.5) + Math.random() * 1.5; c.cur = c.v; scene.add(c.g);
}
// voitures garées devant les maisons
HOUSES.forEach((h, i) => { if (i % 2) return; const car = i % 4 ? makeSedan(pick(['#7a8a99', '#8e3b2f', '#3b5f8e'])) : makeBus('#ffd23f'); car.g.position.set(wx(h.x + h.w) + 2.2, 0, wz(h.y + h.d / 2)); car.g.rotation.y = 0; car.g.scale.setScalar(.92); scene.add(car.g); SOLIDX.push([h.x + h.w + .3, h.y + h.d / 2 - 1.3, h.x + h.w + 1.9, h.y + h.d / 2 + 1.3]); });

/* façades Downtown City MegaKit (Quaternius, CC0) : chaque bâtiment est rhabillé de vrais murs, fenêtres et corniches */
const KIT_STYLE = {
  maison: { g: ['Brick_BottomTrim'], up: ['Brick_Window_Square_Single', 'Brick_Plain_3'], door: 'DoorFrame_Wooden', col: 'Trim', cor: 'Cornice_Trim_Center', brick: [1.9, 1.62, 1.32] },
  studio: { g: ['Metal_FirstFloor_Window', 'Metal_FirstFloor_Wall'], up: ['Metal_Window_Half'], door: 'DoorFrame_Metal_Single', col: 'Metal', cor: 'Cornice_Metal_Center', metal: [.55, .58, .78] },
  bureau: { g: ['Metal_FullWindow'], up: ['Metal_FullWindow'], door: 'DoorFrame_Metal_Single', col: 'Metal', cor: 'Cornice_Metal_Center', metal: [.85, .95, 1.15] },
  biblio: { g: ['Brick_BottomTrim'], up: ['Brick_Window_Trim_Single'], door: 'DoorFrame_Trim', col: 'Trim', cor: 'Cornice_Trim_Center' },
  ecole: { g: ['Trim_FirstFloor_Wall'], up: ['Brick_RedWhite_DoubleWindow'], door: 'DoorFrame_Trim', col: 'Trim', cor: 'Cornice_Trim_Center' },
  trophees: { g: ['Trim_FirstFloor_Wall'], up: ['Trim_Window', 'Trim_Plain_3'], door: 'DoorFrame_Wooden', col: 'Trim', cor: 'Cornice_Trim_Center', trim: [1.08, 1.0, .86] },
  galerie: { g: ['Trim_FirstFloor_Window_001'], up: ['Trim_Window'], door: 'DoorFrame_Trim', col: 'Trim', cor: 'Cornice_Trim_Center', trim: [1.15, 1.15, 1.15] },
  cinema: { g: ['Metal_FirstFloor_Window', 'Metal_FirstFloor_Wall'], up: ['Metal_Plain_3'], door: 'DoorFrame_Metal_Single', col: 'Metal', cor: 'Cornice_Metal_Center', metal: [.62, .42, .62] },
  competences: { g: ['Trim_FirstFloor_Window_001', 'Brick_BottomTrim'], up: ['Brick_Window_CurvedDouble'], door: 'DoorFrame_Trim', col: 'Trim', cor: 'Cornice_Brick_Center' },
};
const KIT_W4 = ['Brick_RedWhite_DoubleWindow', 'Brick_Window_CurvedDouble', 'Brick_Inset_Window'];
function kitMerge(list) { // fusionne des géométries (position, normale, uv) déjà transformées
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(nv * 3), Nn = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let ov = 0, oi = 0;
  for (const g of list) {
    const c = g.attributes.position.count, pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv;
    for (let k = 0; k < c; k++) { const o3 = (ov + k) * 3; P[o3] = pa.getX(k); P[o3 + 1] = pa.getY(k); P[o3 + 2] = pa.getZ(k); if (na) { Nn[o3] = na.getX(k); Nn[o3 + 1] = na.getY(k); Nn[o3 + 2] = na.getZ(k); } if (ua) { U[(ov + k) * 2] = ua.getX(k); U[(ov + k) * 2 + 1] = ua.getY(k); } }
    if (g.index) { const ix = g.index.array; for (let k = 0; k < ix.length; k++) I[oi + k] = ix[k] + ov; oi += ix.length; } else { for (let k = 0; k < c; k++) I[oi + k] = ov + k; oi += c; }
    ov += c;
  }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(Nn, 3)); out.setAttribute('uv', new T.BufferAttribute(U, 2)); out.setIndex(new T.BufferAttribute(I, 1));
  out.computeBoundingSphere(); return out;
}
const KIT = { ready: false, parts: {}, mats: {} };
function kitPiece(name) { // [{geo, mat}] dans le repère de la pièce
  if (KIT.parts[name]) return KIT.parts[name];
  const root = KIT.src[name]; if (!root) return (KIT.parts[name] = []);
  const out = []; root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(root.matrixWorld).invert();
  root.traverse(o => { if (!o.isMesh) return; const m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld); out.push({ geo: o.geometry, mat: o.material, m }); });
  return (KIT.parts[name] = out);
}
function kitMat(src, st, lit) {
  const n = src.name || '';
  if (/FakeInterior/.test(n)) return lit ? litMat : KIT.dark;
  if (/Glass/.test(n)) return KIT.glass;
  const tint = /RedBrick/.test(n) ? st.brick : /MetalConcrete/.test(n) ? st.metal : /Trim/.test(n) ? st.trim : null;
  const key = n + (tint ? tint.join(',') : '');
  if (!KIT.mats[key]) { const m = new T.MeshStandardMaterial({ map: src.map, color: tint ? new T.Color(...tint) : new T.Color(1, 1, 1), roughness: .88, metalness: 0 }); m.name = n; seasonize(m, 'roof'); KIT.mats[key] = m; }
  return KIT.mats[key];
}
function kitify(b) {
  const st = KIT_STYLE[b.id]; if (!st || !b.G) return;
  const groups = new Map(), seed = mulberry(Math.round(b.x * 13 + b.y * 17)), sy = b.fh / 3, OUT = .205;
  const place = (name, fi, u, y, out, scy = sy, extraRot = 0) => {
    const [fx, fz, nz, nx] = b.faces[fi], M4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3();
    let ry; if (nz) { p.set(fx + u, y, fz + nz * out); ry = nz > 0 ? 0 : Math.PI; } else { p.set(fx + nx * out, y, fz - nx * u); ry = nx > 0 ? Math.PI / 2 : -Math.PI / 2; }
    q.setFromAxisAngle(new T.Vector3(0, 1, 0), ry + extraRot); M4.compose(p, q, new T.Vector3(1, scy, 1));
    const lit = seed() < .45;
    for (const pc of kitPiece(name)) { const mat = kitMat(pc.mat, st, lit), g = pc.geo.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(M4, pc.m)); if (!groups.has(mat)) groups.set(mat, []); groups.get(mat).push(g); }
  };
  const fl = b.fl, skipFace = b.mural ? b.mural.f : -1;
  b.faces.forEach(([, , , , len], fi) => {
    if (fi === skipFace) return;
    const n = Math.round(len / 2);
    for (let f = 0; f < fl; f++) {
      const y = .2 + f * b.fh; if (b.screen && fi === b.doorFace && f > 0) continue;
      let doorK = -1; if (fi === b.doorFace && f === 0) doorK = clamp(Math.round((b.doorU + len / 2 - 1) / 2), 0, n - 1);
      for (let k = 0; k < n; k++) {
        const u = -len / 2 + 1 + k * 2;
        if (k === doorK) { place(st.door, fi, u, y, OUT); continue; }
        const set = f === 0 ? st.g : st.up, nm = set[(k + f) % set.length];
        if (KIT_W4.includes(nm)) { if (k + 1 < n && k + 1 !== doorK) { place(nm, fi, u + 1, y, OUT); k++; continue; } place('Brick_Window_Trim_Single', fi, u, y, OUT); continue; }
        place(nm, fi, u, y, OUT);
      }
      if (f === fl - 1) for (let k = 0; k < n; k++) place(st.cor, fi, -len / 2 + 1 + k * 2, .2 + fl * b.fh, OUT - .005, b.rt === 'hip' ? .45 : .8);
    }
  });
  // colonnes d'angle
  const cx = b.W / 2 + .1, cz = b.D / 2 + .1;
  for (const [x, z] of [[cx, cz], [-cx, cz], [cx, -cz], [-cx, -cz]]) for (let f = 0; f < fl; f++) {
    const nm = st.col + '_Column_' + (f === 0 ? 'Bottom' : f === fl - 1 ? 'Top' : 'Center'), M4 = new T.Matrix4().compose(new T.Vector3(x, .2 + f * b.fh, z), new T.Quaternion(), new T.Vector3(1, sy, 1));
    for (const pc of kitPiece(nm)) { const mat = kitMat(pc.mat, st, false), g = pc.geo.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(M4, pc.m)); if (!groups.has(mat)) groups.set(mat, []); groups.get(mat).push(g); }
  }
  const K = new T.Group(); K.name = 'kit';
  for (const [mat, list] of groups) { const m = new T.Mesh(kitMerge(list), mat); m.castShadow = mat !== KIT.glass; m.receiveShadow = true; K.add(m); }
  b.G.add(K); b._kit = K;
  // l'ancien habillage disparaît, les éléments d'identité passent devant les nouveaux murs
  for (const m of [b._w, b._gl, b._lt]) if (m) m.visible = false;
  for (const m of b._fp) { const d = new T.Vector3(0, 0, 1).applyQuaternion(m.quaternion); m.position.addScaledVector(d, .3); }
  if (b._sign) { const d = new T.Vector3(0, 0, 1).applyQuaternion(b._sign.quaternion); b._sign.position.addScaledVector(d, .32); }
  if (b._neon) b._neon.scale.set((b.W + .95) / b.W, 1, (b.D + .95) / b.D);
}
if (T.GLTFLoader && !FILM.on) new T.GLTFLoader().load('models/megakit.glb', gl => {
  KIT.src = {}; gl.scene.children.forEach(c => { KIT.src[c.name] = c; });
  KIT.glass = new T.MeshStandardMaterial({ color: C('#1b2633'), roughness: .1, metalness: .6, transparent: true, opacity: .55 });
  KIT.dark = new T.MeshStandardMaterial({ color: C('#3a4250'), roughness: .6 });
  for (const b of LOTS) { try { kitify(b); } catch (e) { console.warn('kit', b.id, e); } }
  KIT.ready = true;
}, undefined, e => console.warn('megakit indisponible', e));
/* modèles 3D KayKit City Builder Bits (CC0, Kay Lousberg) : voitures, feux, mobilier, skyline */
if (T.GLTFLoader) new T.GLTFLoader().load('models/city.glb', gltf => {
  const lib = {}; gltf.scene.children.forEach(n => { lib[n.name] = n; });
  const inst = (name, sc, x, z, ry = 0, shadow = true) => { const src = lib[name]; if (!src) return null; const o = src.clone(true); o.scale.setScalar(sc); o.position.set(x, 0, z); o.rotation.y = ry; o.traverse(m => { if (m.isMesh) { m.castShadow = shadow; m.receiveShadow = true; } }); scene.add(o); return o; };
  // nouvelles voitures dans la circulation
  const add = (name, ax, lane, dir, p0) => { const o = inst(name, 4.6, 0, 0); if (!o) return; scene.remove(o); const g = new T.Group(); o.position.y = .28; g.add(o); const c = { ax, lane, dir, p: p0, g, wh: [], len: 4.4, r: .35 };
    const pool = new T.Mesh(new T.PlaneGeometry(3.4, 6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glowTex, color: C('#fff0c0'), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); pool.position.set(0, .07, c.len / 2 + 3); g.add(pool);
    c.pool = pool; c.v = 4.5 + Math.random() * 1.5; c.cur = c.v; scene.add(g); VEH.push(c); };
  add('car_police', 'x', 23.5, -1, 52); add('car_stationwagon', 'y', 24.5, -1, 62); add('car_hatchback', 'x', 24.5, 1, 36); add('car_sedan', 'y', 23.5, 1, -30);
  // feux tricolores au grand carrefour
  [[22.25, 22.25, Math.PI], [25.75, 22.25, Math.PI / 2], [25.75, 25.75, 0], [22.25, 25.75, -Math.PI / 2]].forEach(([x, y, r]) => inst('trafficlight_B', 4.6, wx(x), wz(y), r));
  // bouches d'incendie, poubelles, bennes
  [[22.3, 14], [25.7, 33], [22.3, 38], [12, 22.3], [36, 25.7], [40, 22.3]].forEach(([x, y]) => inst('firehydrant', 4.2, wx(x) + (x === 22.3 ? -.5 : x === 25.7 ? .5 : 0), wz(y) + (y === 22.3 ? -.5 : y === 25.7 ? .5 : 0)));
  [[19, 22.0], [30, 22.0], [44, 25.95], [9, 10.2], [33, 10.2]].forEach(([x, y]) => inst('trash_A', 4.5, wx(x), wz(y)));
  [[39.4, 41.4, 0], [2.6, 20.5, Math.PI / 2], [36.6, 11.2, 0]].forEach(([x, y, r]) => inst('dumpster', 4.4, wx(x), wz(y), r));
  // skyline du centre-ville au loin (côté nord-ouest), adoucie par la brume
  const bld = ['building_C', 'building_D', 'building_G', 'building_H', 'building_E', 'building_F'], r = mulberry(77);
  for (let k = 0; k < 26; k++) { const a = -2.35 + (k / 26) * 1.5 + (r() - .5) * .05, d = 118 + r() * 40; inst(bld[k % bld.length], 9 + r() * 5, Math.cos(a) * d, Math.sin(a) * d, r() * 6, false); }
  inst('watertower', 9, -72, 60, .4, false);
}, undefined, () => { });
function carPos(c) { return c.ax === 'y' ? { x: c.lane, y: c.p } : { x: c.p, y: c.lane }; }
const inBox = p => p.x > 22.4 && p.x < 25.6 && p.y > 22.4 && p.y < 25.6;
function updateCars(dt) {
  for (const c of VEH) {
    const half = c.len / 2 / S, nx = c.p + c.dir * (half + .9), ahead = c.ax === 'y' ? { x: c.lane, y: nx } : { x: nx, y: c.lane };
    const blocked = !inBox(carPos(c)) && inBox(ahead) && VEH.some(o => o !== c && o.ax !== c.ax && inBox(carPos(o)));
    const tooClose = VEH.some(o => o !== c && o.ax === c.ax && o.lane === c.lane && (o.p - c.p) * c.dir > 0 && (o.p - c.p) * c.dir < (o.len + c.len) / 2 / S + .8);
    const pedOnRoad = [me, ...sims].some(s => s.av.g.visible && Math.abs((c.ax === 'y' ? s.x - c.lane : s.y - c.lane)) < .6 && (c.ax === 'y' ? s.y - c.p : s.x - c.p) * c.dir > 0 && (c.ax === 'y' ? s.y - c.p : s.x - c.p) * c.dir < half + 1.8);
    c.cur = lerp(c.cur, blocked || tooClose || pedOnRoad ? 0 : c.v, Math.min(1, dt * 3));
    c.p += c.dir * c.cur * dt / S; if (c.p > N + 40) c.p = -40; if (c.p < -40) c.p = N + 40;
    const p = carPos(c); c.g.position.set(wx(p.x), 0, wz(p.y));
    c.g.rotation.y = c.ax === 'y' ? (c.dir > 0 ? 0 : Math.PI) : (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
    c.wh.forEach(w => w.rotation.x += c.cur * dt / c.r);
    if (c.moto) c.g.rotation.z = Math.sin(performance.now() / 700 + c.p) * .02;
    c.pool.material.opacity = LIT * .55;
  }
}

/* ---------------- heure, soleil, météo ---------------- */
let fast = false, fastBase = 0, fastStart = 0;
const TZ = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } })();
const CITY = TZ.split('/').pop().replace(/_/g, ' ');
const now = () => FILM.on ? new Date(2026, 11, 20, Math.floor(FILM.hour), Math.round((FILM.hour % 1) * 60)) : fast ? new Date(fastBase + (performance.now() - fastStart) * 240) : new Date();
const WEATHERS = ['clair', 'nuageux', 'pluie'];
let weather = 'clair'; // remplacé au démarrage par la météo réelle du visiteur (localClimate)
const SKYP = {
  night: { top: '#050b22', hor: '#1a2a4f', bot: '#0b1428' }, day: { top: '#2a76de', hor: '#c4e4ff', bot: '#8aa7c4' },
  warm: { top: '#3d4f96', hor: '#ffb07a', bot: '#6b5a6e' }, grey: { top: '#6d7c90', hor: '#c2cbd6', bot: '#8a95a3' },
};
const _c1 = new T.Color(), _c2 = new T.Color(), _v = new T.Vector3();
function mixP(a, b, t, k) { return _c1.set(SKYP[a][k]).lerp(_c2.set(SKYP[b][k]), t).clone(); }
function updateSky(t) {
  const d = now(); HOUR = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  const pr = clamp((HOUR - 6) / 13.2, 0, 1), el = Math.sin(Math.PI * pr) * 1.05 - .05, day = smooth(-.08, .2, el);
  const warm = Math.max(Math.exp(-((HOUR - 6.7) ** 2) / .8), Math.exp(-((HOUR - 18.8) ** 2) / 1)) * (weather === 'clair' ? 1 : .4);
  NIGHT = 1 - day; LIT = smooth(.25, .8, NIGHT) + (weather === 'pluie' ? .25 * day : 0); RAIN = weather === 'pluie';
  const cloudy = weather === 'clair' ? 0 : weather === 'nuageux' ? .45 : .8;
  const top = mixP('night', 'day', day, 'top').lerp(_c2.set(SKYP.warm.top), warm * .5).lerp(_c2.set(SKYP.grey.top), cloudy * day * .8);
  const hor = mixP('night', 'day', day, 'hor').lerp(_c2.set(SKYP.warm.hor), warm * .75).lerp(_c2.set(SKYP.grey.hor), cloudy * day * .8);
  const bot = mixP('night', 'day', day, 'bot');
  skyU.top.value.copy(top); skyU.hor.value.copy(hor); skyU.bot.value.copy(bot);
  scene.fog.color.copy(hor).convertSRGBToLinear(); scene.fog.near = RAIN ? 40 : 80 - 30 * NIGHT; scene.fog.far = RAIN ? 190 : 340 - 90 * NIGHT;
  const az = Math.PI * pr, ce = Math.cos(Math.max(el, .05));
  const sd = _v.set(Math.cos(az) * ce, Math.max(el, .05), Math.sin(az) * ce).normalize();
  skyU.sunDir.value.copy(sd); skyU.sunVis.value = day * (1 - cloudy * .9); skyU.sunCol.value.set(warm > .3 ? '#ffc890' : '#fff3d0');
  const tgt = camT;
  sunL.position.set(tgt.x + sd.x * 120, sd.y * 120, tgt.z + sd.z * 120); sunL.target.position.set(tgt.x, 0, tgt.z);
  sunL.intensity = 2.3 * day * (1 - cloudy * .65); sunL.color.set(warm > .2 ? '#ffd2a0' : '#fff4e0');
  sunL.castShadow = day > .05;
  moonL.position.set(tgt.x - sd.x * 100, 80, tgt.z - sd.z * 100); moonL.target.position.set(tgt.x, 0, tgt.z); moonL.intensity = .3 * NIGHT;
  hemi.intensity = .1 + .72 * day * (1 - cloudy * .2) + NIGHT * .06; hemi.color.set(day > .5 ? '#d6eaff' : '#5a74b8'); hemi.groundColor.set(day > .5 ? '#5a6a32' : '#1a2238');
  renderer.toneMappingExposure = .62 + .5 * day + (document.body.classList.contains('hp') ? .8 * (1 - day) : 0); // terrain éclairé pendant un match de nuit
  stars.material.opacity = NIGHT * (1 - cloudy * .8); stars.position.copy(camera.position);
  sky.position.copy(camera.position);
  moon.position.set(camera.position.x - sd.x * 700, 260 + 200 * NIGHT, camera.position.z - sd.z * 700); moon.material.opacity = NIGHT;
  for (const c of clouds) { c.position.x += c.userData.v * .016; if (c.position.x > 500) c.position.x = -500; c.material.opacity = (.35 + cloudy * .6); c.material.color.copy(_c1.set('#ffffff').lerp(_c2.set('#33415e'), NIGHT * .85).lerp(_c2.set('#ffc1a0'), warm * .5)); }
  litMat.emissiveIntensity = LIT * 1.3; lampHeadMat.emissiveIntensity = LIT * 2.2; glowPts.material.opacity = LIT * .9; pools.material.opacity = LIT * .8;
  headMat.emissiveIntensity = .2 + LIT * 2; tailMat.emissiveIntensity = .3 + LIT * 1.5;
  for (const m of signMats) m.emissiveIntensity = LIT * .55;
  for (const m of neonMats) m.emissiveIntensity = 1 + LIT * 1.2;
  fireflies.material.opacity = LIT * (RAIN ? 0 : 1);
  rain.visible = RAIN;
}

/* ---------------- caméra ---------------- */
const camT = new T.Vector3(wx(16.5), 0, wz(22.3));
const cam = { yaw: Math.PI / 4, pitch: .62, dist: 30, follow: false, ty: Math.PI / 4, tp: .62, td: 30 };
let cine = null, titleMode = true;
const camRay = new T.Raycaster(), _o = new T.Vector3(), _d = new T.Vector3(); let camEff = 30;
function placeCamera() {
  const cp = Math.cos(cam.pitch);
  _d.set(Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp);
  let dist = cam.dist;
  if (started && !titleMode && cam.dist < 34 && cam.pitch < .8) { _o.set(camT.x, camT.y + 1.4, camT.z); camRay.set(_o, _d); camRay.far = cam.dist; const h = camRay.intersectObjects(camBlock, false)[0]; if (h) dist = Math.max(5, h.distance - .8); }
  camEff = dist < camEff ? lerp(camEff, dist, .35) : lerp(camEff, dist, .08);
  camera.position.set(camT.x + _d.x * camEff, camT.y + 1.2 + _d.y * camEff, camT.z + _d.z * camEff);
  camera.lookAt(camT.x, camT.y + 1.2, camT.z);
}
function cineOpen(id) {
  const b = LOTS.find(l => l.id === id), sp = SPOTS[id];
  const p = b ? b.door : sp.zone ? { x: (sp.area[0] + sp.area[2]) / 2, y: (sp.area[1] + sp.area[3]) / 2 } : sp, yaw = b ? (b.face === 'y' ? .25 : b.face === 'n' ? Math.PI + .25 : Math.PI / 2 - .25) : Math.PI / 4;
  cine = { from: { x: camT.x, z: camT.z, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }, to: { x: wx(p.x), z: wz(p.y), yaw: nearAngle(cam.yaw, yaw), pitch: .32, dist: b ? 13 : 16 }, t: 0, dur: .9, then: () => openLot(id) };
  cam.follow = false;
}
const nearAngle = (cur, a) => cur + Math.atan2(Math.sin(a - cur), Math.cos(a - cur));

/* ---------------- interaction ---------------- */
const ray = new T.Raycaster(), ndc = new T.Vector2(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
function pickAt(cx0, cy0) {
  ndc.set(cx0 / innerWidth * 2 - 1, -(cy0 / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const simHits = ray.intersectObjects([...sims, ...kids, mo, chef, ...vendors, ...residents.values(), ...peers.values()].filter(s => s.av.g.visible).map(s => s.av.P.hit), false);
  const lotHit = ray.intersectObjects(hitBoxes, false)[0];
  const gp = new T.Vector3(); ray.ray.intersectPlane(ground, gp);
  return { sim: simHits[0] && (!lotHit || simHits[0].distance < lotHit.distance + 1) ? simHits[0].object.userData.sim : null, lot: lotHit ? lotHit.object.userData.lot : null, w: { x: tx(gp.x), y: tz(gp.z) } };
}
function inArea(p, a) { return p.x >= a[0] && p.x <= a[2] && p.y >= a[1] && p.y <= a[3]; }
let started = false, marker = null;
const destRing = new T.Mesh(new T.RingGeometry(.5, .7, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x8cff6a, transparent: true, opacity: .9, depthWrite: false })); destRing.visible = false; scene.add(destRing);
function goTo(id) {
  if (!started || BB.on || HP.on || CK.on || DN.on || GY.on) return;
  const b = LOTS.find(l => l.id === id), sp = SPOTS[id], target = b ? b.door : { x: sp.x, y: sp.y };
  cam.follow = true;
  if (Math.hypot(me.x - target.x, me.y - target.y) < .3) { cineOpen(id); return; }
  me.go(target, { open: id }); marker = target; Music.blip(1);
}
function walkTo(w) { cam.follow = true; const dest = inZone(w) ? w : inPark(w) && parkOK(w.x, w.y) ? w : snapLine(w).p; me.go(dest, null); marker = dest; }
const ptr = new Map(); let drag = null, pinch = null;
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: cam.dist, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; drag = null; }
  else drag = { x: e.clientX, y: e.clientY, moved: false, pan: e.button === 2 || e.shiftKey, yaw: cam.yaw, pitch: cam.pitch };
});
cv.addEventListener('pointermove', e => {
  if (ptr.has(e.pointerId)) ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && ptr.size === 2) {
    const [a, b] = [...ptr.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    cam.dist = clamp(pinch.dist * pinch.d / Math.hypot(a.x - b.x, a.y - b.y), 8, 120);
    panBy(mx - pinch.mx, my - pinch.my); pinch.mx = mx; pinch.my = my; return;
  }
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 7) drag.moved = true;
    if (drag.moved && started) {
      if (drag.pan) { panBy(e.movementX, e.movementY); }
      else { cam.yaw = drag.yaw - dx * .006; cam.pitch = clamp(drag.pitch + dy * .004, .18, 1.35); lastDrag = performance.now(); }
    }
    return;
  }
  if (e.pointerType === 'mouse' && started && $('lot').classList.contains('hide')) hoverAt(e.clientX, e.clientY);
});
function panBy(dx, dy) { cam.follow = false; const k = cam.dist * .0016, s = Math.sin(cam.yaw), c = Math.cos(cam.yaw); camT.x -= (dx * c + dy * s) * k; camT.z -= (-dx * s + dy * c) * k; camT.x = clamp(camT.x, -80, 80); camT.z = clamp(camT.z, -80, 80); }
let hoverLot = null, hoverT = 0;
function hoverAt(x, y) {
  const now0 = performance.now(); if (now0 - hoverT < 60) return; hoverT = now0;
  const h = pickAt(x, y), sp = !h.lot && Object.entries(SPOTS).find(([, s]) => inArea(h.w, s.area));
  const id = h.lot ? h.lot.id : null;
  if (hoverLot !== id) { if (hoverLot && lotOutlines[hoverLot]) lotOutlines[hoverLot].visible = false; hoverLot = id; if (id) lotOutlines[id].visible = true; }
  const label = h.sim ? h.sim.name : h.lot ? h.lot.name : sp ? sp[1].name : null, tip = $('tip');
  if (label) { tip.textContent = label; tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.classList.remove('hide'); cv.style.cursor = 'pointer'; }
  else { tip.classList.add('hide'); cv.style.cursor = drag ? 'grabbing' : 'grab'; }
}
const endPtr = e => {
  ptr.delete(e.pointerId);
  if (pinch) { if (ptr.size < 2) pinch = null; drag = null; return; }
  if (!drag || drag.moved || !started) { drag = null; return; }
  drag = null;
  const h = pickAt(e.clientX, e.clientY);
  if (h.sim) { talkTo(h.sim); return; }
  if (h.lot) { goTo(h.lot.id); return; }
  for (const [id, sp] of Object.entries(SPOTS)) if (inArea(h.w, sp.area)) { goTo(id); return; }
  if (Math.abs(h.w.x - CTR) < 25 && Math.abs(h.w.y - CTR) < 25) walkTo(h.w);
};
cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); drag = pinch = null; });
cv.addEventListener('wheel', e => { e.preventDefault(); cam.dist = clamp(cam.dist * (e.deltaY < 0 ? .9 : 1.1), 8, 120); }, { passive: false });
$('zIn').onclick = () => cam.dist = clamp(cam.dist * .8, 8, 90);
$('zOut').onclick = () => cam.dist = clamp(cam.dist * 1.25, 8, 120);
$('rL').onclick = () => cam.yaw += Math.PI / 4; $('rR').onclick = () => cam.yaw -= Math.PI / 4;
const keys = new Set();
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (HP.on && k === 'escape') { hpKey(e, true); return; }
  if (CK.on && k === 'escape') { ckKey(e, true); return; }
  if (k === 'escape') { if (!$('reader').classList.contains('hide')) { $('reader').classList.add('hide'); return; } if (!$('quests').classList.contains('hide')) { $('quests').classList.add('hide'); return; } if (!$('lot').classList.contains('hide')) { closeLot(); return; } if (!$('result').classList.contains('hide')) return; if (BB.on) { bbQuit(); return; } if (DN.on) { dnEnd(); return; } }
  if (typeof RX !== 'undefined' && RX.on) return;
  if (!$('reader').classList.contains('hide')) { if (k === 'arrowright') $('rdNext').click(); if (k === 'arrowleft') $('rdPrev').click(); return; }
  if (!started || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (DN.on) { const l = LANEK.findIndex(a => a.includes(k)); if (l >= 0) { e.preventDefault(); if (!e.repeat) dnHit(l); } return; }
  if (GY.on) return;
  if (HP.on) { hpKey(e, true); return; }
  if (CK.on) { ckKey(e, true); return; }
  if (BB.on) { if ((k === ' ' || k === 'enter') && !e.repeat && $('result').classList.contains('hide')) { e.preventDefault(); bbPress(); } return; }
  if (!$('lot').classList.contains('hide')) return;
  const onScene = e.target === document.body || e.target === cv;
  if ((k === 'enter' || k === ' ' || k === 'e') && nearAct && onScene) { e.preventDefault(); doAct(); return; }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k) && onScene) e.preventDefault();
  keys.add(k);
  const n = parseInt(e.key, 10); if (n >= 1 && n <= 9) goTo(TRAVEL[n - 1][0]);
  if (e.key === '+') cam.dist = clamp(cam.dist * .85, 8, 90); if (e.key === '-') cam.dist = clamp(cam.dist * 1.15, 8, 90);
});
addEventListener('blur', () => keys.clear());
addEventListener('keyup', e => { keys.delete(e.key.toLowerCase()); if (HP.on) hpKey(e, false); if (CK.on) ckKey(e, false); });
function talkTo(s) {
  if (s.kind === 'peer') { s.say({ icon: 'heart' }); me.say({ text: 'Salut ' + s.name + ' !' }); return; }
  if (s.kind === 'kid') { s.say({ text: pick(LANG === 'en' ? ['Come play!', 'Hi!', 'Look at the slide!'] : ['Viens jouer !', 'Coucou !', 'Regarde le toboggan !']) }); return; }
  if (s.kind === 'mo') { if (TOUR.on) return; s.path = []; s.act = 'wave'; s.timer = 8; s.face = Math.atan2(me.x - s.x, me.y - s.y); s.say({ text: tr('Salut ! Je suis Mohamed. Je te fais visiter mon quartier ?') }, 4); askTour(); return; }
  if (s.kind === 'staff') { s.say({ text: LANG === 'en' ? 'Smells good, right? Grab a seat!' : 'Ça sent bon, hein ? Installe-toi !' }, 2.8); return; }
  if (s.kind === 'vendor') { s.say({ text: LANG === 'en' ? 'Fresh mangoes today!' : 'Mangues fraîches aujourd’hui !' }, 2.6); return; }
  s.path = []; s.act = 'wave'; s.timer = 5; s.face = Math.atan2(me.x - s.x, me.y - s.y); s.hidden = 0; noteTalk();
  s.say({ text: pick(tHELLO()) + (LANG === 'en' ? ' I’m ' : ' Moi c’est ') + s.name + '.' }, 2.4);
  const k = pick(Object.keys(tTIPS()));
  setTimeout(() => s.say({ text: Math.random() < .5 ? tTIPS()[k] : pick(tLINES()) }, 3.4), 2400);
  me.say({ icon: 'heart' }, 1.5);
}

/* ---------------- étiquettes et bulles ---------------- */
const ICON_SVG = {
  heart: '<svg viewBox="0 0 24 24"><path fill="#e5484d" d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path fill="#8a4fff" d="M9 4v11.3A3.5 3.5 0 1 0 11 18V8h8V4z"/></svg>',
  ball: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#ff7a1a"/><path d="M3 12h18M12 3v18M6 5.5c3 3 3 10 0 13M18 5.5c-3 3-3 10 0 13" stroke="#7a3305" stroke-width="1.3" fill="none"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path fill="#5b3a8a" d="M4 4h7a2 2 0 0 1 2 2v14a3 3 0 0 0-3-2H4zm16 0h-5v16a3 3 0 0 1 3-2h2z"/></svg>',
  pad: '<svg viewBox="0 0 24 24"><path fill="#20242c" d="M7 7h10a5 5 0 0 1 0 10l-2-2H9l-2 2A5 5 0 0 1 7 7z"/><path fill="#62e04a" d="M7 10h1v2h2v1H8v2H7v-2H5v-1h2z"/><circle cx="16" cy="12" r="1.4" fill="#e5484d"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path fill="#ffcf3f" d="M12 2l3 7 7 .6-5.3 4.7 1.7 7.2L12 17.7 5.6 21.5l1.7-7.2L2 9.6 9 9z"/></svg>',
};
const tagLayer = $('tags'), tagPool = [];
let tagUsed = 0;
function tagEl(cls) { let el = tagPool[tagUsed]; if (!el) { el = document.createElement('div'); tagLayer.append(el); tagPool.push(el); } tagUsed++; el.className = cls; el.style.display = ''; return el; }
const _p = new T.Vector3();
function drawTags() {
  tagUsed = 0;
  if (!started) { for (const el of tagPool) el.style.display = 'none'; return; }
  const all = [me, mo, chef, ...vendors, ...sims, ...kids, ...residents.values(), ...peers.values(), dj];
  for (const s of all) {
    if (!s.av.g.visible) continue;
    const showTag = s.kind === 'peer' || s.kind === 'res' || s.kind === 'mo' && !HP.on;
    if (!s.bubble && !showTag) continue;
    _p.set(s.av.g.position.x, s.av.g.position.y + 1.95 * s.scale + (s === me ? .45 : 0), s.av.g.position.z);
    if (camera.position.distanceTo(_p) > 70) continue;
    _p.project(camera); if (_p.z > 1 || Math.abs(_p.x) > 1.1 || Math.abs(_p.y) > 1.1) continue;
    const x = (_p.x + 1) / 2 * innerWidth, y = (1 - _p.y) / 2 * innerHeight;
    if (showTag) { const el = tagEl('tag' + (s.kind === 'peer' ? ' peer' : s.kind === 'mo' ? ' gold' : '')); el.textContent = s.kind === 'res' ? s.name + (LANG === 'en' ? ' · resident' : ' · habitant') : s.name; el.style.transform = `translate(${x}px,${y + 6}px) translate(-50%,-50%)`; }
    if (s.bubble) {
      const b = s.bubble, el = tagEl('bub');
      if (b.text) el.textContent = b.text; else el.innerHTML = ICON_SVG[b.icon] || '';
      el.style.opacity = Math.min(1, b.t * 3, (b.max - b.t) * 6);
      el.style.transform = `translate(${x}px,${y - (showTag ? 16 : 6)}px) translate(-50%,-100%)`;
    }
  }
  for (let i = tagUsed; i < tagPool.length; i++) tagPool[i].style.display = 'none';
}

/* ---------------- barre des lieux ---------------- */
const IC = {
  home: '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>', brief: '<path d="M9 5h6v2h5v12H4V7h5zM11 7h2V6h-2z"/>', cap: '<path d="M12 4l11 5-11 5L1 9zM6 12v4c3 2 9 2 12 0v-4l-6 3z"/>',
  star: '<path d="M12 2l3 7 7 .6-5.3 4.7 1.7 7.2L12 17.7 5.6 21.5l1.7-7.2L2 9.6 9 9z"/>', pad: '<path d="M7 7h10a5 5 0 0 1 0 10l-2-2H9l-2 2A5 5 0 0 1 7 7zm0 3v2H5v1h2v2h1v-2h2v-1H8v-2zm9 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>',
  book: '<path d="M4 4h7a2 2 0 0 1 2 2v14a3 3 0 0 0-3-2H4zm16 0h-5v16a3 3 0 0 1 3-2h2z"/>', photo: '<path d="M4 6h4l2-2h4l2 2h4v13H4zm8 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>',
  ball: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1 2v7H4.1A8 8 0 0 1 11 4zm2 0a8 8 0 0 1 6.9 7H13zM4.1 13H11v7a8 8 0 0 1-6.9-7zM13 13h6.9A8 8 0 0 1 13 20z"/>', note: '<path d="M9 4v11.3A3.5 3.5 0 1 0 11 18V8h8V4z"/>',
  dumbbell: '<path d="M2 10h2V8h3v8H4v-2H2zm20 0h-2V8h-3v8h3v-2h2zM8 11h8v2H8z"/>', brush: '<path d="M20.7 3.3a1 1 0 0 0-1.4 0L10 12.6l1.4 1.4 9.3-9.3a1 1 0 0 0 0-1.4zM8.5 14.5c-1.7 0-3 1.3-3 3 0 1-.8 1.5-2 1.5 1 1.5 2.7 2 4 2 2.2 0 4-1.8 4-4 0-1.4-1.3-2.5-3-2.5z"/>', joy: '<path d="M11 2h2v7.1a3 3 0 1 1-2 0zM5 15h14a2 2 0 0 1 2 2v3H3v-3a2 2 0 0 1 2-2z"/>', flower: '<path d="M12 2a3 3 0 0 1 3 3 3 3 0 0 1 4.2 4.2A3 3 0 0 1 17 14a3 3 0 0 1-5 3 3 3 0 0 1-5-3 3 3 0 0 1-2.2-4.8A3 3 0 0 1 9 5a3 3 0 0 1 3-3zm0 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>', pot: '<path d="M4 10h16v2h-1v5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-5H4zm3-4c0-1 1-1 1-2s-1-1-1-2h1.5c0 1 1 1 1 2s-1 1-1 2zm4 0c0-1 1-1 1-2s-1-1-1-2h1.5c0 1 1 1 1 2s-1 1-1 2zm4 0c0-1 1-1 1-2s-1-1-1-2h1.5c0 1 1 1 1 2s-1 1-1 2z"/>',
  film: '<path d="M4 4h16v16H4zm2 2v2h2V6zm10 0v2h2V6zM6 10v2h2v-2zm10 0v2h2v-2zM6 14v2h2v-2zm10 0v2h2v-2zM10 6v12h4V6z"/>',
  cup: '<path d="M6 3h12v2h3v3a4 4 0 0 1-4 4h-.4A6 6 0 0 1 13 15.9V18h3v3H8v-3h3v-2.1A6 6 0 0 1 7.4 12H7a4 4 0 0 1-4-4V5h3zm0 4H5v1a2 2 0 0 0 1 1.7zm12 0v2.7A2 2 0 0 0 19 8V7z"/>'
};
// icônes dessinées dans Figma (fichier « Quartier Diakhaby — icônes »)
const FIGI = {"maison": "<path d=\"M3 10.5L12 3L21 10.5\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M5 9V20H19V9\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M10 20V14H14V20\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "bureau": "<path d=\"M5 7H19C20.1046 7 21 7.89543 21 9V18C21 19.1046 20.1046 20 19 20H5C3.89543 20 3 19.1046 3 18V9C3 7.89543 3.89543 7 5 7Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M8 7V5C8 4.46957 8.21071 3.96086 8.58579 3.58579C8.96086 3.21071 9.46957 3 10 3H14C14.5304 3 15.0391 3.21071 15.4142 3.58579C15.7893 3.96086 16 4.46957 16 5V7\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M3 13H21\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M11 12.5H13V14.5H11V12.5Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "ecole": "<path d=\"M2 9L12 4L22 9L12 14L2 9Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M6 11V16C9 18.5 15 18.5 18 16V11\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M22 9V15\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "competences": "<path d=\"M12 3L14.6 8.6L20.6 9.3L16.1 13.4L17.4 19.4L12 16.4L6.59999 19.4L7.89999 13.4L3.39999 9.3L9.39999 8.6L12 3Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "studio": "<path d=\"M6 8H18C19.0609 8 20.0783 8.42143 20.8284 9.17157C21.5786 9.92172 22 10.9391 22 12V14C22 14.6296 21.8019 15.2433 21.4337 15.7541C21.0656 16.2649 20.546 16.6469 19.9487 16.8461C19.3513 17.0452 18.7065 17.0513 18.1055 16.8635C17.5045 16.6758 16.9778 16.3037 16.6 15.8L15 14H9L7.4 15.8C7.02221 16.3037 6.49551 16.6758 5.8945 16.8635C5.2935 17.0513 4.64865 17.0452 4.05132 16.8461C3.45398 16.6469 2.93443 16.2649 2.56627 15.7541C2.19811 15.2433 2 14.6296 2 14V12C2 10.9391 2.42143 9.92172 3.17157 9.17157C3.92172 8.42143 4.93913 8 6 8Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M7 10.5V13.5M5.5 12H8.5\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M16 10.5V10.51M18 13V13.01\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "biblio": "<path d=\"M4 19V5C4 4.46957 4.21071 3.96086 4.58579 3.58579C4.96086 3.21071 5.46957 3 6 3H19V17H6C5.46957 17 4.96086 17.2107 4.58579 17.5858C4.21071 17.9609 4 18.4696 4 19Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M4 19C4 19.5304 4.21071 20.0391 4.58579 20.4142C4.96086 20.7893 5.46957 21 6 21H19V17\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M9 7H15M9 10.5H13\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "trophees": "<path d=\"M7 4H17V9C17 10.3261 16.4732 11.5979 15.5355 12.5355C14.5979 13.4732 13.3261 14 12 14C10.6739 14 9.40215 13.4732 8.46447 12.5355C7.52678 11.5979 7 10.3261 7 9V4Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M7 6H4.5C4.161 6.41038 3.96183 6.91825 3.93149 7.44968C3.90116 7.98111 4.04123 8.50834 4.33132 8.95464C4.62141 9.40093 5.04638 9.74299 5.54436 9.93101C6.04234 10.119 6.58733 10.1432 7.1 10M17 6H19.5C19.839 6.41038 20.0382 6.91825 20.0685 7.44968C20.0988 7.98111 19.9588 8.50834 19.6687 8.95464C19.3786 9.40093 18.9536 9.74299 18.4556 9.93101C17.9577 10.119 17.4127 10.1432 16.9 10\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M12 14V17.5\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M8 21H16L15 17.5H9L8 21Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "galerie": "<path d=\"M4 8H7L9 5H15L17 8H20V19H4V8Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M15.5 13C15.5 14.933 13.933 16.5 12 16.5C10.067 16.5 8.5 14.933 8.5 13C8.5 11.067 10.067 9.5 12 9.5C13.933 9.5 15.5 11.067 15.5 13Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "cinema": "<path d=\"M4 10H20V19C20 19.2652 19.8946 19.5196 19.7071 19.7071C19.5196 19.8946 19.2652 20 19 20H5C4.73478 20 4.48043 19.8946 4.29289 19.7071C4.10536 19.5196 4 19.2652 4 19V10Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M3.99999 10L3.39999 6.4L18.2 4L18.8 7.6L3.99999 10Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M8.2 5.6L9.5 8.8M13.2 4.8L14.5 8\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "terrain": "<path d=\"M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M3 12H21M12 3V21\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M5.60001 5.6C8.70001 9 8.70001 15 5.60001 18.4M18.4 5.6C15.3 9 15.3 15 18.4 18.4\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "scene": "<path d=\"M4 15V12C4 9.87827 4.84285 7.84344 6.34315 6.34315C7.84344 4.84285 9.87827 4 12 4C14.1217 4 16.1566 4.84285 17.6569 6.34315C19.1571 7.84344 20 9.87827 20 12V15\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M4.6 14H5.4C6.28366 14 7 14.7163 7 15.6V18.9C7 19.7837 6.28366 20.5 5.4 20.5H4.6C3.71634 20.5 3 19.7837 3 18.9V15.6C3 14.7163 3.71634 14 4.6 14Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M18.6 14H19.4C20.2837 14 21 14.7163 21 15.6V18.9C21 19.7837 20.2837 20.5 19.4 20.5H18.6C17.7163 20.5 17 19.7837 17 18.9V15.6C17 14.7163 17.7163 14 18.6 14Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "gym": "<path d=\"M6.5 7V17M17.5 7V17M3.5 9.5V14.5M20.5 9.5V14.5M6.5 12H17.5\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "atelier": "<path d=\"M12 3C9.61305 3 7.32387 3.94821 5.63604 5.63604C3.94821 7.32387 3 9.61305 3 12C3 14.3869 3.94821 16.6761 5.63604 18.364C7.32387 20.0518 9.61305 21 12 21C13.4 21 14 20.1 14 19.1C14 17.9 13 17.5 13 16.5C13 15.4 13.9 14.5 15.4 14.5H18C18.7956 14.5 19.5587 14.1839 20.1213 13.6213C20.6839 13.0587 21 12.2956 21 11.5C21 6.9 17 3 12 3Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M7.5 11.5V11.51M9.5 7.5V7.51M14.5 7V7.01M17 10.5V10.51\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "arcade": "<path d=\"M12 14V8.5\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M14.5 6C14.5 7.38071 13.3807 8.5 12 8.5C10.6193 8.5 9.5 7.38071 9.5 6C9.5 4.61929 10.6193 3.5 12 3.5C13.3807 3.5 14.5 4.61929 14.5 6Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M5 14H19C19.5304 14 20.0391 14.2107 20.4142 14.5858C20.7893 14.9609 21 15.4696 21 16V19C21 19.2652 20.8946 19.5196 20.7071 19.7071C20.5196 19.8946 20.2652 20 20 20H4C3.73478 20 3.48043 19.8946 3.29289 19.7071C3.10536 19.5196 3 19.2652 3 19V16C3 15.4696 3.21071 14.9609 3.58579 14.5858C3.96086 14.2107 4.46957 14 5 14Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M7 17H9.5\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "manga": "<path d=\"M4 5H20V16H11.5L7 20V16H4V5Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M12 8V11.2M12 13.4V13.41\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "cuisine": "<path d=\"M4 11H20V15C20 16.3261 19.4732 17.5979 18.5355 18.5355C17.5979 19.4732 16.3261 20 15 20H9C7.67392 20 6.40215 19.4732 5.46447 18.5355C4.52678 17.5979 4 16.3261 4 15V11Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M2 11H22\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M9 7.5C9 6.3 10.2 6.2 10.2 5M13.8 7.5C13.8 6.3 15 6.2 15 5\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "livre": "<path d=\"M6 3H14L19 8V21H6V3Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M14 3V8H19\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M9.5 13H15.5M9.5 16.5H13.5\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "tour": "<path d=\"M12 21C12 21 19 14.8 19 9.5C19 7.64348 18.2625 5.86301 16.9497 4.55025C15.637 3.2375 13.8565 2.5 12 2.5C10.1435 2.5 8.36301 3.2375 7.05025 4.55025C5.7375 5.86301 5 7.64348 5 9.5C5 14.8 12 21 12 21Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M14.5 9.5C14.5 10.8807 13.3807 12 12 12C10.6193 12 9.5 10.8807 9.5 9.5C9.5 8.11929 10.6193 7 12 7C13.3807 7 14.5 8.11929 14.5 9.5Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "quest": "<path d=\"M5 21V4\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M5 4H17L14.5 8L17 12H5\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "music": "<path d=\"M9 18V5.5L20 3.5V16\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M9 18C9 19.3807 7.88071 20.5 6.5 20.5C5.11929 20.5 4 19.3807 4 18C4 16.6193 5.11929 15.5 6.5 15.5C7.88071 15.5 9 16.6193 9 18Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M20 16C20 17.3807 18.8807 18.5 17.5 18.5C16.1193 18.5 15 17.3807 15 16C15 14.6193 16.1193 13.5 17.5 13.5C18.8807 13.5 20 14.6193 20 16Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>", "volume": "<path d=\"M4 9V15H8L13 19V5L8 9H4Z\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M16.2 9.2C16.9329 9.94771 17.3434 10.953 17.3434 12C17.3434 13.047 16.9329 14.0523 16.2 14.8M18.8 6.6C20.1935 8.05241 20.9715 9.98725 20.9715 12C20.9715 14.0128 20.1935 15.9476 18.8 17.4\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/>"};
const figSvg = (k, cls = '') => `<svg class="fi ${cls}" viewBox="0 0 24 24" fill="none" aria-hidden="true">${FIGI[k]}</svg>`;
const TRAVEL = [['maison', 'Maison', 'home', '#e5484d'], ['bureau', 'Carrière', 'brief', '#3a6fb0'], ['ecole', 'Université', 'cap', '#2a64c4'], ['competences', 'Compétences', 'star', '#e8742a'], ['studio', 'Jeux vidéo', 'pad', '#17a2a2'], ['biblio', 'Livre', 'book', '#6b44a8'], ['trophees', 'Trophées', 'cup', '#d9a521'], ['galerie', 'Photos', 'photo', '#e5484d'], ['cinema', 'Cinéma', 'film', '#b3261e'], ['terrain', 'Basket', 'ball', '#d0743f'], ['scene', 'Scène DJ', 'note', '#8a4fff'], ['gym', 'Gym', 'dumbbell', '#1f9e88'], ['atelier', 'Atelier', 'brush', '#d9488a'], ['arcade', 'Arcade', 'joy', '#6b44a8'], ['manga', 'Manga', 'flower', '#ff7aa8'], ['cuisine', 'Cuisine', 'pot', '#e8742a']];
function renderTravel() { $('travel').innerHTML = TRAVEL.map(([id, l, ic, c]) => `<button data-go="${id}" title="${tr(l)}"><span style="background:${c}">${FIGI[id] ? figSvg(id) : `<svg viewBox="0 0 24 24" fill="#fff">${IC[ic]}</svg>`}</span>${tr(l)}</button>`).join(''); }
for (const [id, k] of [['bQuest', 'quest'], ['bTour', 'tour'], ['bMusic', 'music']]) { const b = $(id); if (!b) continue; const sv = b.querySelector('svg'); if (sv) sv.outerHTML = figSvg(k); }
$('travel').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) goTo(b.dataset.go); });

/* ---------------- images en grand ---------------- */
const Z = { l: [], k: 0 };
function zoomShow() {
  const [src, cap] = Z.l[Z.k], im = $('zImg'); $('zoom').classList.remove('big', 'tall'); im.onload = () => $('zoom').classList.toggle('tall', im.naturalHeight > im.naturalWidth * 2);
  im.src = src; im.alt = cap; $('zCap').textContent = cap; $('zBox').scrollTo(0, 0); $('zoom').classList.toggle('solo', Z.l.length < 2);
}
function zoomOpen(l, k) { Z.l = l; Z.k = k; Z.from = document.activeElement; $('zoom').classList.remove('hide'); zoomShow(); $('zClose').focus({ preventScroll: true }); }
function zoomClose() { $('zoom').classList.add('hide'); $('zImg').removeAttribute('src'); if (Z.from) Z.from.focus({ preventScroll: true }); }
const zoomStep = d => { if (Z.l.length > 1) { Z.k = (Z.k + d + Z.l.length) % Z.l.length; zoomShow(); } };
$('lotBody').addEventListener('click', e => {
  const b = e.target.closest('[data-zoom]'); if (b) return zoomOpen([[b.dataset.zoom, b.dataset.cap]], 0);
  const im = e.target.closest('.gal img'); if (!im) return;
  const all = [...im.closest('.gal').querySelectorAll('img')];
  zoomOpen(all.map(x => { const c = x.closest('figure') && x.closest('figure').querySelector('figcaption'); return [x.getAttribute('src'), c ? c.textContent : x.alt]; }), all.indexOf(im));
});
$('zClose').onclick = zoomClose; $('zPrev').onclick = () => zoomStep(-1); $('zNext').onclick = () => zoomStep(1);
$('zImg').onclick = () => $('zoom').classList.toggle('big'); $('zBox').onclick = e => { if (e.target === $('zBox')) zoomClose(); };
addEventListener('keydown', e => { if ($('zoom').classList.contains('hide')) return; if (e.key === 'Escape') zoomClose(); else if (e.key === 'ArrowLeft') zoomStep(-1); else if (e.key === 'ArrowRight') zoomStep(1); else return; e.stopImmediatePropagation(); e.preventDefault(); }, true);

/* ---------------- fenêtres des lieux ---------------- */
const HERO = {
  maison: ['img/ph-07.jpg', '#ffb84d'], bureau: ['img/ph-19.jpg', '#6fb8ff'], ecole: ['img/ph-03.jpg', '#7cc8ff'], competences: ['img/ph-15.jpg', '#ffcf3f'],
  gym: [null, '#4fe0c0'], atelier: [null, '#ff8ac8'], arcade: ['img/ph-18.jpg', '#b896ff'], manga: ['img/ph-05.jpg', '#ff8ab4'], cuisine: [null, '#ffb84d'],
  studio: ['img/aube-hero.jpg', '#4ff0ff'], biblio: ['img/livre-020.jpg', '#b896ff'], trophees: ['img/gala-2025.jpg', '#ffcf4a'], galerie: ['img/officiel.jpg', '#ff8a8a'], livre: [null, '#ffcf4a'],
  terrain: [null, '#ff9a4d'], scene: ['img/dj-poster.jpg', '#ff6ad5'], cinema: ['img/momo-150.jpg', '#ffcf4a'],
};
let lastFocus = null, savedCam = null;
function openLot(id) {
  if (id === 'cinema') { noteVisit(id); openCinema(); return; }
  const b = LOTS.find(l => l.id === id) || SPOTS[id], tpl = (LANG === 'en' && document.getElementById('t-' + id + '-en')) || document.getElementById('t-' + id); if (!tpl || !b) return;
  noteVisit(id); const [ln, ls] = lotInfo(id);
  const [img, ac] = HERO[id] || [null, '#62e04a'];
  $('lotWin').style.setProperty('--ac', ac);
  $('lotHero').style.setProperty('--img', img ? `url("${img}")` : 'none');
  $('lotT').textContent = ln; $('lotS').textContent = ls;
  const body = $('lotBody'); body.replaceChildren(tpl.content.cloneNode(true)); $('lotScroll').scrollTop = 0;
  const gal = body.querySelector('#bookGal');
  if (gal) gal.innerHTML = ['000', '005', '010', '015', '020', '025', '030', '035', '040', '045'].map(n => `<figure><img loading="lazy" src="img/livre-${n}.jpg" alt="Illustration de chapitre du roman Les Cinq Royaumes"></figure>`).join('');
  body.querySelectorAll('[data-copy]').forEach(btn => btn.onclick = async () => { try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = 'Copié'; } catch { btn.textContent = 'Sélectionne l’adresse'; } });
  const pb = body.querySelector('#party'); if (pb) pb.onclick = () => { startParty(); closeLot(); };
  const bp = body.querySelector('#basketPlay'); if (bp) bp.onclick = bbStart;
  body.querySelectorAll('[data-hp]').forEach(b => b.onclick = () => { const [m, l] = b.dataset.hp.split(':'); hpStart(m, +l || 0); });
  { const r = body.querySelector('#hpRec'); if (r) { const w = [0, 1, 2].reduce((a, i) => a + +(lsGet('qd-hpw' + i) || 0), 0); r.textContent = hpT('Tes records : ', 'Your records: ') + `${hpT('3 points', '3-point')} ${lsGet('qd-hp3') || 0}/30 · ${hpT('duels gagnés', 'duels won')} ${w}`; } }
  const dp = body.querySelector('#dancePlay'); if (dp) dp.onclick = dnStart;
  const rb = body.querySelector('#readBtn'); if (rb) rb.onclick = openReader;
  const gp = body.querySelector('#gymPlay'); if (gp) gp.onclick = gymStart;
  { const l = body.querySelector('#ckList'); if (l) ckList(l); }
  const ap = body.querySelector('#arcadePlay'); if (ap) ap.onclick = rxStart;
  for (const [id, fn] of [['#atelierPlay', () => simonStart()], ['#mangaPlay', () => quizStart()], ['#cuisinePlay', () => ckStart()]]) { const b = body.querySelector(id); if (b) b.onclick = fn; }
  if (id === 'livre') wireGB(body);
  body.querySelectorAll('video').forEach(v => { v.addEventListener('play', () => Music.hush(true)); v.addEventListener('pause', () => Music.hush(false)); v.addEventListener('ended', () => Music.hush(false)); });
  lastFocus = document.activeElement;
  $('lot').classList.remove('hide'); $('lotX').focus(); Music.blip(1); Music.place = id; Music.duck(true);
  me.say({ icon: id === 'studio' ? 'pad' : id === 'biblio' ? 'book' : id === 'scene' ? 'note' : id === 'terrain' ? 'ball' : 'star' }, 2);
  document.querySelectorAll('#travel button').forEach(x => x.classList.toggle('on', x.dataset.go === id));
  $('tip').classList.add('hide');
}
function hideLot() { Music.place = null; Music.hush(false); $('lot').classList.add('hide'); $('lotBody').querySelectorAll('video').forEach(v => v.pause()); Music.duck(false); document.querySelectorAll('#travel button').forEach(x => x.classList.remove('on')); }
function closeLot() {
  $('lot').classList.add('hide'); $('lotBody').querySelectorAll('video').forEach(v => v.pause());
  Music.blip(-1); Music.duck(false); document.querySelectorAll('#travel button').forEach(x => x.classList.remove('on'));
  cam.follow = true; cine = { from: { x: camT.x, z: camT.z, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }, to: { x: wx(me.x), z: wz(me.y), yaw: cam.yaw, pitch: .62, dist: 30 }, t: 0, dur: .8 };
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
$('lotX').onclick = closeLot;
$('lot').addEventListener('click', e => { if (e.target.id === 'lot') closeLot(); });
function startParty() {
  quest('party'); party = 60; sims.forEach(s => { if (Math.random() < .8) { s.hidden = 0; s.think(); } });
  me.go({ x: 40.5, y: 36.2 }, null); marker = { x: 40.5, y: 36.2 }; dj.say({ text: LANG === 'en' ? 'Let’s party!' : 'Que la fête commence !' }, 3);
}


/* ---------------- salle de cinéma ---------------- */
function openCinema() {
  const R = $('cineRoom'), v = $('crVid'); R.classList.remove('hide', 'playing'); R.classList.add('closed'); Music.place = 'cinema'; Music.duck(true);
  $('travel').classList.add('hide'); document.body.classList.add('mg');
  setTimeout(() => R.classList.remove('closed'), 350); // les rideaux s'ouvrent
  $('crPlay').focus({ preventScroll: true });
}
function closeCinema() {
  const R = $('cineRoom'), v = $('crVid'); v.pause(); R.classList.add('hide'); R.classList.remove('playing'); Music.hush(false); Music.place = null; Music.duck(false);
  $('travel').classList.remove('hide'); document.body.classList.remove('mg');
}
$('crPlay').onclick = () => { const v = $('crVid'); $('cineRoom').classList.add('playing'); v.controls = true; v.play().catch(() => { }); };
$('crVid').addEventListener('play', () => { $('cineRoom').classList.add('playing'); Music.hush(true); });
$('crVid').addEventListener('pause', () => Music.hush(false));
$('crVid').addEventListener('ended', () => { Music.hush(false); $('cineRoom').classList.remove('playing'); $('crVid').controls = false; });
$('crClose').onclick = closeCinema;
document.querySelectorAll('.cr-prog button').forEach(b => b.onclick = () => {
  const v = $('crVid'); document.querySelectorAll('.cr-prog button').forEach(x => x.classList.toggle('on', x === b));
  v.pause(); v.src = b.dataset.src; v.poster = b.dataset.poster; $('crNow').textContent = tr('Séance : ') + b.textContent; v.controls = true; $('cineRoom').classList.add('playing'); v.play().catch(() => { });
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('cineRoom').classList.contains('hide')) closeCinema(); });
/* ---------------- musique ---------------- */
const Music = {
  ac: null, out: null, fx: null, on: true, step: 0, next: 0, mode: '', loop: 0, ducked: false, force: null, place: null, near: null, mel: [],
  start() {
    if (this.ac) return;
    try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    const ac = this.ac; this.master = ac.createGain(); this.master.gain.value = 0;
    const comp = ac.createDynamicsCompressor(); this.master.connect(comp); comp.connect(ac.destination);
    this.out = ac.createGain(); this.out.connect(this.master); // synthé (coupé quand un MP3 joue)
    this.fx = ac.createDelay(); this.fx.delayTime.value = .32; const fb = ac.createGain(); fb.gain.value = .28; const wet = ac.createGain(); wet.gain.value = .2;
    this.fx.connect(fb); fb.connect(this.fx); this.fx.connect(wet); wet.connect(this.out);
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.nb = nb; const rs = ac.createBufferSource(); rs.buffer = nb; rs.loop = true; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
    this.rainG = ac.createGain(); this.rainG.gain.value = 0; rs.connect(lp); lp.connect(this.rainG); this.rainG.connect(this.master); rs.start();
    this.next = ac.currentTime + .1; this.set(this.on); setInterval(() => this.tick(), 30);
    this.loadList();
  },
  set(on) { this.on = on; if (!this.ac) return; const g = this.master.gain, t = this.ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(on && !this.hushed ? (this.ducked ? .26 : .4) * this.vol * 1.25 : 0, t + .5); if (on && this.ac.state === 'suspended') this.ac.resume(); },
  duck(d) { this.ducked = d; if (this.on) this.set(true); },
  mtof: m => 440 * 2 ** ((m - 69) / 12),
  env(g, t, a, peak, dec) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + dec); },
  osc(type, f, t, dur, dest) { const o = this.ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(dest); o.start(t); o.stop(t + dur + .05); return o; },
  G(dest, fx) { const g = this.ac.createGain(); g.connect(dest || this.out); if (fx) g.connect(this.fx); return g; },
  noise(t, dur, type, freq, v, q) { const s = this.ac.createBufferSource(); s.buffer = this.nb; const f = this.ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q) f.Q.value = q; const g = this.G(); s.connect(f); f.connect(g); this.env(g, t, .002, v, dur); s.start(t, Math.random()); s.stop(t + dur + .1); },
  /* --- instruments --- */
  marimba(m, t, v = .2) { const g = this.G(0, 1); this.env(g, t, .006, v, .7); this.osc('sine', this.mtof(m), t, .8, g); const g2 = this.G(); this.env(g2, t, .003, v * .25, .12); this.osc('sine', this.mtof(m) * 4, t, .2, g2); },
  bell(m, t, v = .13) { for (const [r, a, dcy] of [[1, 1, 2.2], [2.76, .35, 1.2], [5.4, .12, .6]]) { const g = this.G(0, 1); this.env(g, t, .004, v * a, dcy); this.osc('sine', this.mtof(m) * r, t, dcy, g); } },
  epiano(m, t, v = .11, d = 1.8) { const f = this.mtof(m); for (const [r, a, dd] of [[1, 1, d], [2, .22, d * .5], [3.01, .07, .4], [1.003, .5, d * .9]]) { const g = this.G(0, 1); this.env(g, t, .008, v * a, dd); this.osc('sine', f * r, t, dd, g); } },
  piano(m, t, v = .12) { const f = this.mtof(m), fl = this.ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(4200, t); fl.frequency.exponentialRampToValueAtTime(900, t + 1.2); fl.connect(this.out); fl.connect(this.fx); for (const [ty, r, a] of [['triangle', 1, 1], ['sine', 2, .35], ['sine', 3, .12]]) { const g = this.G(fl); this.env(g, t, .004, v * a, 2.2); this.osc(ty, f * r, t, 2.3, g); } },
  vibes(m, t, v = .13) { const f = this.mtof(m), g = this.G(0, 1), trem = this.ac.createOscillator(), tg = this.ac.createGain(); trem.frequency.value = 5.5; tg.gain.value = v * .25; trem.connect(tg); tg.connect(g.gain); trem.start(t); trem.stop(t + 1.8); this.env(g, t, .004, v, 1.6); this.osc('sine', f, t, 1.7, g); const g2 = this.G(); this.env(g2, t, .002, v * .3, .1); this.osc('sine', f * 4, t, .15, g2); },
  trumpet(m, t, v = .07, d = .45) { const f = this.mtof(m), bp = this.ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 1.4; bp.connect(this.out); bp.connect(this.fx); const g = this.G(bp); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.setValueAtTime(v * .85, t + d * .7); g.gain.exponentialRampToValueAtTime(.0001, t + d + .15); const o = this.osc('sawtooth', f, t, d + .2, g); const vb = this.ac.createOscillator(), vg = this.ac.createGain(); vb.frequency.value = 5; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .012, t + d); vb.connect(vg); vg.connect(o.frequency); vb.start(t); vb.stop(t + d + .2); },
  sax(m, t, v = .07, d = .5) { const f = this.mtof(m), lp = this.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.linearRampToValueAtTime(2200, t + .08); lp.connect(this.out); lp.connect(this.fx); const g = this.G(lp); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + d + .2); this.osc('square', f, t, d + .25, g); const g2 = this.G(lp); g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(v * .6, t + .06); g2.gain.exponentialRampToValueAtTime(.0001, t + d + .2); this.osc('sawtooth', f * 1.003, t, d + .25, g2); },
  pad(ns, t, dur, v = .026) { const f = this.ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1100; f.connect(this.out); for (const m of ns) { const g = this.G(f); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .5); g.gain.linearRampToValueAtTime(0, t + dur); this.osc('triangle', this.mtof(m), t, dur, g); } },
  ubass(m, t, d = .5, v = .2) { const f = this.mtof(m), lp = this.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(this.out); const g = this.G(lp); this.env(g, t, .008, v, d); this.osc('triangle', f, t, d + .1, g); const g2 = this.G(lp); this.env(g2, t, .004, v * .4, .08); this.osc('sine', f * 2, t, .12, g2); },
  bass(m, t, d = .5, v = .16) { const g = this.G(); this.env(g, t, .01, v, d); this.osc('triangle', this.mtof(m), t, d + .1, g); },
  synbass(m, t, d = .25, v = .1) { const lp = this.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1500, t); lp.frequency.exponentialRampToValueAtTime(200, t + d); lp.connect(this.out); const g = this.G(lp); this.env(g, t, .004, v, d); this.osc('sawtooth', this.mtof(m), t, d + .1, g); },
  logdrum(m, t, v = .32) { const o = this.ac.createOscillator(), g = this.G(), f = this.mtof(m); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f, t + .06); o.connect(g); this.env(g, t, .004, v, .5); o.start(t); o.stop(t + .6); },
  pluck(m, t, v = .11, cut = 3200) { const ac = this.ac, f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(400, t + .35); f.connect(this.out); f.connect(this.fx); const g = this.G(f); this.env(g, t, .003, v, .45); this.osc('sawtooth', this.mtof(m), t, .5, g); },
  guitar(m, t, v = .1) { this.pluck(m, t, v, 2400); },
  koto(m, t, v = .12) { const f = this.mtof(m); for (const [ty, r, a, d] of [['triangle', 1, 1, .9], ['sine', 3, .2, .25]]) { const g = this.G(0, 1); this.env(g, t, .002, v * a, d); this.osc(ty, f * r, t, d, g); } },
  kalimba(m, t, v = .15) { const f = this.mtof(m); for (const [r, a, d] of [[1, 1, .9], [5.4, .18, .12]]) { const g = this.G(0, 1); this.env(g, t, .002, v * a, d); this.osc('sine', f * r, t, d, g); } },
  kora(m, t, v = .13) { const f = this.mtof(m), bp = this.ac.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.setValueAtTime(5000, t); bp.frequency.exponentialRampToValueAtTime(700, t + .6); bp.connect(this.out); bp.connect(this.fx); const g = this.G(bp); this.env(g, t, .002, v, 1.1); this.osc('triangle', f, t, 1.2, g); const g2 = this.G(bp); this.env(g2, t, .002, v * .3, .4); this.osc('sawtooth', f * 2, t, .45, g2); },
  flute(m, t, v = .06, d = .6) { const f = this.mtof(m), g = this.G(0, 1); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .09); g.gain.exponentialRampToValueAtTime(.0001, t + d + .3); const o = this.osc('sine', f, t, d + .35, g); const vb = this.ac.createOscillator(), vg = this.ac.createGain(); vb.frequency.value = 5.2; vg.gain.value = f * .008; vb.connect(vg); vg.connect(o.frequency); vb.start(t); vb.stop(t + d + .35); this.noise(t, .08, 'bandpass', 2500, v * .3, 2); },
  square(m, t, v = .05, d = .14) { const g = this.G(); this.env(g, t, .002, v, d); this.osc('square', this.mtof(m), t, d + .05, g); },
  harpsi(m, t, v = .07) { const f = this.ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 300; f.connect(this.out); f.connect(this.fx); const g = this.G(f); this.env(g, t, .002, v, .5); this.osc('sawtooth', this.mtof(m), t, .55, g); const g2 = this.G(f); this.env(g2, t, .002, v * .4, .3); this.osc('square', this.mtof(m) * 2, t, .35, g2); },
  brass(m, t, v = .06, d = .7) { const f = this.mtof(m), lp = this.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(2600, t + .12); lp.frequency.linearRampToValueAtTime(1400, t + d); lp.connect(this.out); lp.connect(this.fx); for (const dt of [1, 1.004, .996]) { const g = this.G(lp); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .07); g.gain.setValueAtTime(v * .8, t + d * .8); g.gain.exponentialRampToValueAtTime(.0001, t + d + .25); this.osc('sawtooth', f * dt, t, d + .3, g); } },
  strings(ns, t, dur, v = .02) { const lp = this.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(this.out); lp.connect(this.fx); for (const m of ns) for (const dt of [1, 1.005]) { const g = this.G(lp); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .6); g.gain.linearRampToValueAtTime(0, t + dur); this.osc('sawtooth', this.mtof(m) * dt, t, dur, g); } },
  /* --- percussions --- */
  kick(t, v = .45) { const g = this.G(), o = this.ac.createOscillator(); o.connect(g); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); this.env(g, t, .002, v, .25); o.start(t); o.stop(t + .3); },
  softKick(t, v = .22) { const g = this.G(), o = this.ac.createOscillator(); o.connect(g); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(42, t + .15); this.env(g, t, .004, v, .3); o.start(t); o.stop(t + .35); },
  hat(t, v = .06) { this.noise(t, .05, 'highpass', 7000, v); },
  ohat(t, v = .05) { this.noise(t, .22, 'highpass', 6500, v); },
  ride(t, v = .045) { this.noise(t, .35, 'bandpass', 5200, v, .8); const g = this.G(); this.env(g, t, .002, v * .25, .4); this.osc('square', 3150, t, .4, g); },
  brush(t, v = .05) { this.noise(t, .16, 'bandpass', 1800, v); },
  sweep(t, dur, v = .025) { const s = this.ac.createBufferSource(); s.buffer = this.nb; const f = this.ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2500; const g = this.G(); s.connect(f); f.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .6); g.gain.linearRampToValueAtTime(0, t + dur); s.start(t, Math.random()); s.stop(t + dur + .05); },
  snare(t, v = .12) { this.noise(t, .16, 'bandpass', 2200, v, .7); const g = this.G(); this.env(g, t, .002, v * .5, .08); this.osc('triangle', 190, t, .1, g); },
  clap(t, v = .1) { for (const dt of [0, .012, .024]) this.noise(t + dt, .1, 'bandpass', 1400, v, 1.2); },
  rim(t, v = .08) { const g = this.G(); this.env(g, t, .001, v, .04); this.osc('square', 1700, t, .05, g); },
  shaker(t, v = .03) { this.noise(t, .06, 'highpass', 5500, v); },
  clave(t, v = .1) { const g = this.G(); this.env(g, t, .001, v, .07); this.osc('sine', 2500, t, .08, g); },
  cowbell(t, v = .06) { const bp = this.ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 800; bp.connect(this.out); const g = this.G(bp); this.env(g, t, .001, v, .25); this.osc('square', 560, t, .3, g); this.osc('square', 845, t, .3, g); },
  timpani(m, t, v = .3) { const g = this.G(), o = this.ac.createOscillator(); o.connect(g); o.frequency.setValueAtTime(this.mtof(m) * 1.05, t); o.frequency.exponentialRampToValueAtTime(this.mtof(m), t + .1); this.env(g, t, .004, v, .9); o.start(t); o.stop(t + 1); },
  chipKick(t) { const g = this.G(), o = this.ac.createOscillator(); o.type = 'square'; o.connect(g); o.frequency.setValueAtTime(200, t); o.frequency.exponentialRampToValueAtTime(40, t + .08); this.env(g, t, .001, .08, .1); o.start(t); o.stop(t + .12); },
  chirp(t) { for (let k = 0; k < 2 + Math.floor(Math.random() * 3); k++) { const o = this.ac.createOscillator(), g = this.G(), s = t + k * .11, f = 2600 + Math.random() * 900; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(f * 1.45, s + .07); o.connect(g); this.env(g, s, .005, .022, .06); o.start(s); o.stop(s + .1); } },
  cricket(t) { for (let k = 0; k < 6; k++) { const g = this.G(); this.env(g, t + k * .035, .003, .011, .02); this.osc('sine', 4700, t + k * .035, .03, g); } },
  /* --- harmonie --- */
  Q: { maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], '7': [0, 4, 7, 10], m7b5: [0, 3, 6, 10], M: [0, 4, 7], m: [0, 3, 7], '6': [0, 4, 7, 9], m6: [0, 3, 7, 9], sus: [0, 5, 7, 10], m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14] },
  SC: { maj7: [0, 2, 4, 7, 9, 11], maj9: [0, 2, 4, 7, 9, 11], '6': [0, 2, 4, 7, 9], M: [0, 2, 4, 7, 9], m7: [0, 2, 3, 5, 7, 9, 10], m9: [0, 2, 3, 5, 7, 10], m6: [0, 2, 3, 5, 7, 9], m: [0, 3, 5, 7, 10], '7': [0, 2, 4, 7, 9, 10], sus: [0, 2, 5, 7, 9, 10], m7b5: [0, 3, 5, 6, 10] },
  SCALES: { pent: [0, 2, 4, 7, 9], minp: [0, 3, 5, 7, 10], blues: [0, 3, 5, 6, 7, 10], japan: [0, 1, 5, 7, 8], hira: [0, 2, 3, 7, 8], major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] },
  /* chaque style : progression d'un accord par mesure (racine MIDI + qualité) */
  STYLES: {
    // promenade : jazz selon l'heure et la météo
    morning: { name: ['Bossa du matin', 'Morning bossa'], bpm: 132, swing: 0, prog: [[50, 'm7'], [55, '7'], [48, 'maj7'], [45, 'm7'], [50, 'm7'], [55, '7'], [48, '6'], [48, '6']], bassS: 'bossa', drums: 'bossa', comp: 'bossa', compI: 'guitar', lead: 'flute', alt: 'vibes', dens: .38, birds: true },
    afternoon: { name: ['Swing de l’après-midi', 'Afternoon swing'], bpm: 138, swing: .62, prog: [[50, 'm7'], [55, '7'], [48, 'maj7'], [45, '7'], [50, 'm7'], [55, '7'], [52, 'm7'], [45, '7']], bassS: 'walk', drums: 'swing', comp: 'jazz', compI: 'piano', lead: 'trumpet', alt: 'vibes', dens: .5, birds: true },
    evening: { name: ['Jazz du soir', 'Evening jazz'], bpm: 96, swing: .6, prog: [[51, 'maj7'], [48, 'm7'], [53, 'm7'], [46, '7'], [55, 'm7'], [48, '7'], [53, 'm7'], [46, '7']], bassS: 'walk', drums: 'brushSwing', comp: 'jazz', compI: 'epiano', lead: 'sax', alt: 'epiano', dens: .42 },
    night: { name: ['Jazz de minuit', 'Midnight jazz'], bpm: 70, swing: .55, prog: [[50, 'm9'], [43, '7'], [48, 'maj9'], [45, 'm7b5'], [50, 'm9'], [43, '7'], [41, 'maj9'], [45, '7']], bassS: 'walk2', drums: 'ballad', comp: 'ballad', compI: 'piano', lead: 'piano', alt: 'sax', dens: .3, crickets: true },
    mellow: { name: ['Jazz modal (nuageux)', 'Modal jazz (cloudy)'], bpm: 112, swing: .58, prog: [[50, 'm7'], [50, 'm7'], [50, 'm7'], [50, 'm7'], [51, 'm7'], [51, 'm7'], [50, 'm7'], [50, 'm7']], bassS: 'walk', drums: 'brushSwing', comp: 'jazz', compI: 'piano', lead: 'vibes', alt: 'trumpet', dens: .38 },
    rain: { name: ['Jazz sous la pluie', 'Rainy-day jazz'], bpm: 74, swing: .5, prog: [[53, 'maj7'], [52, 'm7'], [50, 'm7'], [55, '7'], [53, 'maj7'], [57, 'm7'], [50, 'm9'], [55, 'sus']], bassS: 'root5', drums: 'lofi', comp: 'pad', compI: 'epiano', lead: 'epiano', alt: 'vibes', dens: .3 },
    // lieux
    maison: { name: ['Kora de la maison', 'House kora'], bpm: 96, swing: .2, prog: [[48, 'M'], [53, 'M'], [55, 'M'], [48, 'M']], scale: 'pent', bassS: 'root5', drums: 'shaker', comp: 'arp', compI: 'kora', lead: 'kalimba', alt: 'kora', dens: .35 },
    studio: { name: ['Chiptune du studio', 'Studio chiptune'], bpm: 140, swing: 0, prog: [[45, 'm'], [41, 'M'], [43, 'M'], [40, 'M']], scale: 'minp', bassS: 'chip', drums: 'chip', comp: 'arp', compI: 'square', lead: 'square', alt: 'square', dens: .6, oct: 12 },
    arcade: { name: ['Arcade 8 bits', '8-bit arcade'], bpm: 156, swing: 0, prog: [[48, 'M'], [45, 'm'], [53, 'M'], [55, 'M']], scale: 'pent', bassS: 'chip', drums: 'chip', comp: 'arp', compI: 'square', lead: 'square', alt: 'square', dens: .7, oct: 12 },
    bureau: { name: ['Lounge de la tour', 'Tower lounge'], bpm: 92, swing: .3, prog: [[53, 'maj9'], [50, 'm9'], [52, 'm7'], [57, 'm9']], bassS: 'root5', drums: 'lofi', comp: 'stabs', compI: 'epiano', lead: 'vibes', alt: 'epiano', dens: .3 },
    biblio: { name: ['Piano de la bibliothèque', 'Library piano'], bpm: 72, swing: 0, prog: [[48, 'maj7'], [45, 'm7'], [53, 'maj7'], [55, 'sus']], bassS: 'none', drums: 'none', comp: 'alberti', compI: 'piano', lead: 'piano', alt: 'piano', dens: .32 },
    livre: { name: ['Piano doux', 'Soft piano'], bpm: 76, swing: 0, prog: [[53, 'maj7'], [50, 'm7'], [46, 'maj7'], [48, 'sus']], bassS: 'none', drums: 'none', comp: 'alberti', compI: 'piano', lead: 'piano', alt: 'vibes', dens: .28 },
    ecole: { name: ['Étude baroque', 'Baroque study'], bpm: 100, swing: 0, prog: [[48, 'M'], [43, 'M'], [45, 'm'], [40, 'm'], [41, 'M'], [36, 'M'], [41, 'M'], [43, 'M']], scale: 'major', bassS: 'walk8', drums: 'none', comp: 'alberti', compI: 'harpsi', lead: 'harpsi', alt: 'flute', dens: .55 },
    trophees: { name: ['Fanfare des trophées', 'Awards fanfare'], bpm: 104, swing: 0, prog: [[48, 'M'], [53, 'M'], [55, 'M'], [48, 'M']], scale: 'major', bassS: 'root5', drums: 'march', comp: 'strings', compI: 'strings', lead: 'brass', alt: 'trumpet', dens: .45 },
    galerie: { name: ['Ambiance galerie', 'Gallery ambient'], bpm: 64, swing: 0, prog: [[50, 'maj9'], [47, 'm9'], [43, 'maj9'], [45, 'sus']], bassS: 'none', drums: 'none', comp: 'pad', compI: 'pad', lead: 'bell', alt: 'kalimba', dens: .2 },
    competences: { name: ['Électro des compétences', 'Skills electro'], bpm: 122, swing: 0, prog: [[45, 'm7'], [41, 'maj7'], [48, 'M'], [43, 'M']], scale: 'minp', bassS: 'pulse', drums: 'house', comp: 'arp', compI: 'pluck', lead: 'pluck', alt: 'bell', dens: .4 },
    terrain: { name: ['Boom bap du terrain', 'Court boom bap'], bpm: 90, swing: .45, prog: [[50, 'm9'], [50, 'm9'], [46, 'maj7'], [45, '7']], scale: 'minp', bassS: 'boom', drums: 'boombap', comp: 'stabs', compI: 'epiano', lead: 'epiano', alt: 'vibes', dens: .25 },
    scene: { name: ['Amapiano de la scène', 'Stage amapiano'], bpm: 112, swing: .15, prog: [[50, 'm9'], [46, 'maj7'], [48, 'm7'], [45, 'm7']], scale: 'minp', bassS: 'log', drums: 'amapiano', comp: 'stabs', compI: 'epiano', lead: 'marimba', alt: 'flute', dens: .35 },
    party: { name: ['Fête (afro house)', 'Party (afro house)'], bpm: 116, swing: 0, prog: [[53, 'M'], [50, 'm'], [46, 'M'], [48, 'M']], scale: 'pent', bassS: 'log', drums: 'house', comp: 'stabs', compI: 'epiano', lead: 'marimba', alt: 'pluck', dens: .55 },
    gym: { name: ['Workout', 'Workout'], bpm: 128, swing: 0, prog: [[45, 'm'], [45, 'm'], [41, 'M'], [43, 'M']], scale: 'minp', bassS: 'pulse', drums: 'house', comp: 'stabs', compI: 'pluck', lead: 'pluck', alt: 'brass', dens: .35 },
    atelier: { name: ['Lo-fi de l’atelier', 'Studio lo-fi'], bpm: 80, swing: .5, prog: [[53, 'maj9'], [52, 'm7'], [50, 'm9'], [55, 'sus']], bassS: 'root5', drums: 'lofi', comp: 'pad', compI: 'epiano', lead: 'epiano', alt: 'kalimba', dens: .3 },
    manga: { name: ['Lo-fi japonais', 'Japanese lo-fi'], bpm: 78, swing: .4, prog: [[50, 'm9'], [46, 'maj7'], [48, 'm7'], [45, 'm7']], scale: 'hira', bassS: 'root5', drums: 'lofi', comp: 'arp', compI: 'koto', lead: 'koto', alt: 'flute', dens: .35 },
    cinema: { name: ['Thème du cinéma', 'Cinema theme'], bpm: 84, swing: 0, prog: [[45, 'm'], [41, 'M'], [48, 'M'], [43, 'M']], scale: 'minor', bassS: 'root5', drums: 'march', comp: 'strings', compI: 'strings', lead: 'brass', alt: 'piano', dens: .3 },
    cuisine: { name: ['Rumba de la cuisine', 'Kitchen rumba'], bpm: 120, swing: .1, prog: [[48, 'M'], [53, 'M'], [55, '7'], [48, 'M']], scale: 'major', bassS: 'rumba', drums: 'highlife', comp: 'arp', compI: 'guitar', lead: 'guitar', alt: 'trumpet', dens: .4 },
  },
  get MODES() { return this.STYLES; },
  pickMode() {
    if (this.force) return this.force; if (party > 0) return 'party';
    const p = this.activity || this.place || this.near; if (p && this.STYLES[p]) return p;
    if (weather === 'pluie') return 'rain'; if (weather === 'nuageux' && NIGHT < .55) return 'mellow'; if (NIGHT > .55) return 'night';
    return HOUR < 11 ? 'morning' : HOUR < 17 ? 'afternoon' : 'evening';
  },
  /* où est le joueur ? zone d'intérêt ou porte d'un bâtiment */
  locate() {
    if (typeof me === 'undefined' || !me) return null;
    let best = null, bd = 1e9;
    for (const [id, z] of Object.entries(SPOTS)) {
      if (z.area) { const [x0, y0, x1, y1] = z.area; if (me.x > x0 - 1.5 && me.x < x1 + 1.5 && me.y > y0 - 1.5 && me.y < y1 + 1.5) return id; }
      const d = Math.hypot(me.x - z.x, me.y - z.y); if (d < 4 && d < bd) { bd = d; best = id; }
    }
    for (const b of LOTS) { const d = Math.min(Math.hypot(me.x - b.door.x, me.y - b.door.y), Math.hypot(me.x - (b.x + b.w / 2), me.y - (b.y + b.d / 2)) - Math.max(b.w, b.d) / 2); if (d < 3.2 && d < bd) { bd = d; best = b.id; } }
    return best;
  },
  chord(bar) { const St = this.STYLES[this.mode], c = St.prog[bar % St.prog.length]; return { r: c[0], q: c[1], iv: this.Q[c[1]], sc: St.scale ? this.SCALES[St.scale] : this.SC[c[1]] }; },
  compose(St) { // mélodie : phrases avec respirations
    const mel = [], L = St.prog.length * 8; let deg = 4;
    for (let s = 0; s < L; s++) {
      const inBar = s % 8, phraseEnd = (Math.floor(s / 8) % 2 === 1 && inBar >= 5);
      const p = phraseEnd ? .06 : inBar === 0 ? .8 : inBar % 2 === 0 ? St.dens : St.dens * .6;
      if (Math.random() < p) { deg += pick([-2, -1, -1, 1, 1, 2, 0, -3, 3]); deg = clamp(deg, 0, 11); mel.push({ d: deg, len: Math.random() < .25 ? 2 : 1 }); } else mel.push(null);
    }
    return mel;
  },
  pitch(c, deg, base) { const sc = c.sc, o = Math.floor(deg / sc.length), k = deg % sc.length; let m = c.r + sc[k] + 12 * o; while (m < base) m += 12; while (m > base + 17) m -= 12; return m; },
  voicing(c, lo = 55) { return c.iv.map(i => { let m = c.r + i; while (m < lo) m += 12; return m; }); },
  tick() {
    const ac = this.ac; if (!ac) return;
    this.rainG.gain.setTargetAtTime(RAIN && this.on ? .05 : 0, ac.currentTime, .5);
    if ((this._lt = (this._lt || 0) + 1) % 15 === 0) { const l = this.locate(); if (l === this._cand) { if (++this._cn >= 3) this.near = l; } else { this._cand = l; this._cn = 0; } }
    this.trackTick();
    if (!this.on || this.track || this.wantTrack || this.hushed) { this.next = ac.currentTime + .1; this.step = 0; return; }
    while (this.next < ac.currentTime + .2) {
      if (this.step === 0 || this.step % 8 === 0) { // changement de style à la mesure
        const m = this.pickMode();
        if (m !== this.mode) { this.mode = m; this.step = 0; this.mel = this.compose(this.STYLES[m]); this.label(); }
      }
      const St = this.STYLES[this.mode], L = St.prog.length * 8, s = this.step % L;
      if (s === 0 && this.step > 0) { this.loop++; if (this.loop % 2 === 0) this.mel = this.compose(St); }
      const spb = 60 / St.bpm / 2, bar = Math.floor(s / 8), b8 = s % 8, c = this.chord(bar), nc = this.chord(bar + 1);
      const t = this.next + (b8 % 2 ? spb * .33 * (St.swing || 0) : 0);
      this.drums(St.drums, b8, bar, t, spb);
      this.bassLine(St.bassS, b8, c, nc, t, spb);
      this.compPart(St, b8, bar, c, t, spb);
      const n = this.mel[s];
      if (n) { const inst = (this.loop % 4 === 3 && b8 % 4 === 0) ? St.alt : St.lead; this.play(inst, this.pitch(c, n.d, 64 + (St.oct || 0)), t, spb * (n.len + .4)); }
      if (b8 === 0) { if (St.birds && !RAIN && Math.random() < .3) this.chirp(t + Math.random() * spb * 6); if (St.crickets && Math.random() < .6) this.cricket(t + Math.random() * spb * 6); }
      this.next += spb; this.step++;
    }
  },
  play(inst, m, t, d) {
    if (inst === 'trumpet' || inst === 'sax' || inst === 'brass') return this[inst](m, t, inst === 'brass' ? .05 : .065, Math.max(.2, d));
    if (inst === 'flute') return this.flute(m, t, .055, Math.max(.25, d));
    if (inst === 'square') return this.square(m, t, .045, Math.min(.3, d));
    if (inst === 'pad' || inst === 'strings') return this.bell(m, t, .1);
    return this[inst](m, t);
  },
  drums(kind, b, bar, t, spb) {
    switch (kind) {
      case 'swing': if (b % 2 === 0) this.ride(t); if (b === 3 || b === 7) this.ride(t, .03); if (b === 2 || b === 6) this.hat(t, .035); if (Math.random() < .12) this.brush(t, .03); if (b === 0) this.softKick(t, .1); break;
      case 'brushSwing': if (b % 2 === 0) this.sweep(t, spb * 1.8, .02); if (b === 2 || b === 6) this.brush(t, .05); if (b === 3 || b === 7) this.ride(t, .022); break;
      case 'ballad': if (b === 0 || b === 4) this.sweep(t, spb * 3.5, .018); if (b === 2 || b === 6) this.brush(t, .035); if (b === 0 && bar % 2 === 0) this.softKick(t, .08); break;
      case 'bossa': this.shaker(t, b % 2 ? .02 : .03); if ([0, 3, 4, 7].includes(b)) this.softKick(t, .12); if (bar % 2 ? [2, 4].includes(b) : [0, 3, 6].includes(b)) this.rim(t, .05); break;
      case 'lofi': if (b === 0 || b === 5) this.softKick(t, .16); if (b === 4) this.snare(t, .06); if (b % 2 === 0) this.hat(t, .025); break;
      case 'boombap': if (b === 0 || b === 5 || (b === 3 && bar % 2)) this.kick(t, .32); if (b === 2 || b === 6) this.snare(t, .13); this.hat(t, b % 2 ? .025 : .04); break;
      case 'house': if (b % 2 === 0) this.kick(t, .36); if (b % 2) this.ohat(t, .03); if (b === 2 || b === 6) this.clap(t, .07); this.shaker(t, .015); break;
      case 'amapiano': if (b % 2 === 0) this.softKick(t, .2); this.shaker(t, b % 2 ? .02 : .028); if (b === 2 || b === 6) this.clap(t, .05); if (b === 7 || b === 3) this.rim(t, .04); break;
      case 'chip': if (b === 0 || b === 4) this.chipKick(t); if (b === 2 || b === 6) this.noise(t, .07, 'highpass', 2000, .05); if (b % 2) this.noise(t, .02, 'highpass', 8000, .02); break;
      case 'highlife': this.shaker(t, .022); if (b === 0 || b === 4) this.softKick(t, .15); if ([0, 3, 6].includes(b)) this.clave(t, .05); if (b === 2 || b === 6) this.cowbell(t, .03); break;
      case 'march': if (b === 0) this.timpani(36, t, .2); if (b === 4) this.timpani(43, t, .15); if (b % 2) this.snare(t, .035); if (b === 6) this.snare(t, .06); break;
      case 'shaker': this.shaker(t, b % 2 ? .016 : .024); if (b === 0) this.softKick(t, .1); break;
    }
  },
  bassLine(kind, b, c, nc, t, spb) {
    const root = (m) => { while (m > 47) m -= 12; while (m < 33) m += 12; return m; }, R0 = root(c.r);
    switch (kind) {
      case 'walk': case 'walk2': {
        if (kind === 'walk2' && b % 4) break;
        if (b % 2) break; const beat = b / 2, iv = c.iv;
        const n = beat === 0 ? R0 : beat === 3 ? root(nc.r) + pick([-1, 1]) : R0 + iv[pick([1, 2, 2, 3 % iv.length])] - (Math.random() < .3 ? 12 : 0);
        this.ubass(n, t, spb * (kind === 'walk2' ? 3.5 : 1.6), .2); break;
      }
      case 'walk8': if (b % 2 === 0) this.bass(R0 + [0, 7, 12, 7][b / 2], t, spb * 1.6, .12); break;
      case 'bossa': if (b === 0) this.ubass(R0, t, spb * 2.5, .18); if (b === 3) this.ubass(R0 + 7, t, spb, .15); if (b === 4) this.ubass(R0 + 7, t, spb * 2.5, .17); if (b === 7) this.ubass(R0, t, spb, .12); break;
      case 'root5': if (b === 0) this.ubass(R0, t, spb * 3, .18); if (b === 4) this.ubass(R0 + 7, t, spb * 2.5, .13); break;
      case 'boom': if (b === 0) this.ubass(R0, t, spb * 2.5, .22); if (b === 3) this.ubass(R0, t, spb, .16); if (b === 5) this.ubass(R0 + 12, t, spb * 1.5, .12); break;
      case 'log': if ([0, 3, 6].includes(b)) this.logdrum(R0 + (b === 6 ? 12 : 0), t, .28); if (b === 7 && Math.random() < .5) this.logdrum(R0 + 7, t, .2); break;
      case 'pulse': if (b % 2) this.synbass(R0 + (b === 7 ? 12 : 0), t, spb * .9, .09); break;
      case 'chip': this.square(R0 + (b % 2 ? 12 : 0), t, .04, spb * .8); break;
      case 'rumba': if ([0, 3, 4, 6].includes(b)) this.bass(R0 + [0, 0, 7, 4, 7, 0, 12, 0][b], t, spb * 1.2, .14); break;
    }
  },
  compPart(St, b, bar, c, t, spb) {
    const v = this.voicing(c, St.compI === 'kora' || St.compI === 'square' || St.compI === 'koto' ? 60 : 53);
    switch (St.comp) {
      case 'jazz': if ((b === 0 && Math.random() < .5) || b === 3 || (b === 6 && Math.random() < .4)) v.slice(1).forEach(n => St.compI === 'piano' ? this.piano(n, t, .045) : this.epiano(n, t, .04, .6)); break;
      case 'ballad': if (b === 0) v.forEach((n, i) => this.piano(n, t + i * .03, .05)); if (b === 5 && Math.random() < .5) v.slice(1).forEach(n => this.piano(n + 12, t, .03)); break;
      case 'bossa': if ([0, 3, 5].includes(b) || (bar % 2 && b === 6)) v.forEach(n => this.guitar(n, t, .035)); break;
      case 'pad': if (b === 0) this.pad(v, t, spb * 8, .022); break;
      case 'strings': if (b === 0) this.strings(v, t, spb * 8, .014); break;
      case 'stabs': if (b === 3 || b === 6) v.forEach(n => St.compI === 'pluck' ? this.pluck(n, t, .03) : this.epiano(n, t, .04, .35)); break;
      case 'arp': { const n = v[b % v.length] + (b >= 4 ? 12 : 0); this.play(St.compI, n, t, spb * .9); break; }
      case 'alberti': { const lo = this.voicing(c, 48), pat = [0, 2, 1, 2]; const n = lo[pat[b % 4] % lo.length]; this.play(St.compI, n, t, spb); break; }
    }
  },
  label() { if (typeof volUI === 'function' && !$('volPop').classList.contains('hide')) setTimeout(volUI, 0); const nb = $('bMusic'), St = this.STYLES[this.mode]; if (nb && St) nb.title = (LANG === 'en' ? 'Music: ' : 'Musique : ') + (this.track ? this.track.title : St.name[LANG === 'en' ? 1 : 0]); },
  /* --- playlist de morceaux (ex. créés avec Suno) : music/playlist.json --- */
  list: [], track: null, decks: [], played: {},
  async loadList() {
    try { const r = await fetch('music/playlist.json', { cache: 'no-cache' }); if (!r.ok) return; const j = await r.json(); this.list = (j.tracks || j || []).filter(x => x && x.src); } catch { this.list = []; }
  },
  pool(mode) { // en activité : son morceau ; partout ailleurs : uniquement Late-Lush Groove, en boucle
    const rd = typeof $ === 'function' && $('reader') && !$('reader').classList.contains('hide');
    const act = this.danceTrack ? 'scene' : this.activity || (rd ? 'livre' : null);
    const tag = act || 'promenade', l = this.list.filter(x => (x.tags || []).includes(tag));
    return l.length ? l : this.list.filter(x => (x.tags || []).includes('promenade'));
  },
  trackTick() {
    const ac = this.ac, now = ac.currentTime;
    if (!this.list.length) { this.wantTrack = false; return; }
    if (this.hushed || !this.on) { if (this.track && !this.track.el.paused) this.track.el.pause(); return; }
    if (this.track && this.track.el.paused && !this.track.stopping) this.track.el.play().catch(() => { });
    const mode = this.pickMode(), pool = this.pool(mode);
    if (this.track) {
      const tr0 = this.track, a = tr0.el, ended = a.ended || (a.duration && a.currentTime > a.duration - 1.5);
      if (ended) { this.pos[tr0.info.src] = 0; this.last = tr0.info; if (pool.length === 1 && !(tr0.info.tags || []).includes('promenade')) this.restUntil = now + 75; this.stopTrack(); }
      else if (!pool.includes(tr0.info) && !tr0.stopping) { this.pos[tr0.info.src] = a.currentTime; this.stopTrack(); }
      return;
    }
    const resting = now < this.restUntil && pool.length === 1 && pool[0] === this.last;
    this.wantTrack = pool.length > 0 && !resting;
    if (!this.wantTrack) { this.out.gain.setTargetAtTime(1, now, .6); return; }
    this.out.gain.setTargetAtTime(0, now, .3);
    if (now < this.gapUntil) return; // une seule musique à la fois : on attend que la précédente soit éteinte
    const fresh = pool.filter(x => x !== this.last), info = fresh.length ? pick(fresh) : pool[0];
    this.playTrack(info, this.pos[info.src] || 0);
  },
  activity: null, pos: {}, restUntil: 0, gapUntil: 0, last: null, wantTrack: false, hushed: false,
  playTrack(info, from = 0) {
    const ac = this.ac, a = new Audio(); a.src = info.src; a.preload = 'auto';
    const src = ac.createMediaElementSource(a), g = ac.createGain(); g.gain.value = 0; src.connect(g); g.connect(this.master);
    try { a.currentTime = from; } catch { }
    a.addEventListener('loadedmetadata', () => { if (from && Math.abs(a.currentTime - from) > 1) try { a.currentTime = from; } catch { } }, { once: true });
    g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(info.gain || .8, ac.currentTime + (from ? 2 : .8));
    a.play().catch(() => { });
    this.track = { el: a, g, info, title: info.title || 'Playlist', stopping: false }; this.label();
    return a;
  },
  stopTrack(fade = 1.4) {
    const tr0 = this.track; if (!tr0) return; this.track = null; tr0.stopping = true; const ac = this.ac;
    tr0.g.gain.cancelScheduledValues(ac.currentTime); tr0.g.gain.setValueAtTime(tr0.g.gain.value, ac.currentTime); tr0.g.gain.linearRampToValueAtTime(0, ac.currentTime + fade);
    this.gapUntil = ac.currentTime + fade + .3;
    setTimeout(() => { tr0.el.pause(); tr0.el.removeAttribute('src'); tr0.el.load(); }, fade * 1000 + 200);
    this.label();
  },
  hush(on) { // une vidéo joue : la musique se met en pause
    this.hushed = on; if (!this.ac) return;
    if (this.track) on ? this.track.el.pause() : this.track.el.play().catch(() => { });
    this.set(this.on);
  },
  vol: (() => { const v = parseFloat(localStorage.getItem('qd-vol')); return isNaN(v) ? .8 : v; })(),
  setVol(v) { this.vol = clamp(v, 0, 1); try { localStorage.setItem('qd-vol', this.vol); } catch { } if (this.ac) this.set(this.on); },
  blip(dir) { if (!this.ac || !this.on) return; const t = this.ac.currentTime + .01; this.marimba(dir > 0 ? 84 : 79, t, .11); this.marimba(dir > 0 ? 91 : 72, t + .07, .09); },
};
function volUI() { const v = Math.round(Music.vol * 100); $('volRange').value = v; $('volVal').textContent = v; $('volMute').setAttribute('aria-pressed', String(!Music.on)); $('bMusic').setAttribute('aria-pressed', String(Music.on && v > 0)); $('volTrack').textContent = Music.track ? '♪ ' + Music.track.title : (Music.STYLES[Music.mode] ? Music.STYLES[Music.mode].name[LANG === 'en' ? 1 : 0] : tr('Musique')); }
$('bMusic').onclick = e => { e.stopPropagation(); Music.start(); $('volPop').classList.toggle('hide'); volUI(); };
$('volPop').addEventListener('click', e => e.stopPropagation()); $('volPop').addEventListener('pointerdown', e => e.stopPropagation());
document.addEventListener('pointerdown', () => $('volPop').classList.add('hide'));
$('volRange').oninput = e => { Music.setVol(e.target.value / 100); if (!Music.on && Music.vol > 0) Music.set(true); volUI(); };
$('volDown').onclick = () => { Music.setVol(Music.vol - .1); volUI(); };
$('volUp').onclick = () => { Music.setVol(Music.vol + .1); if (!Music.on) Music.set(true); volUI(); };
$('volMute').onclick = () => { Music.set(!Music.on); volUI(); };
addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input,textarea,select')) return; if (e.key === 'm' || e.key === 'M') { Music.set(!Music.on); volUI(); } });
$('bSpeed').onclick = () => { if (!fast) { fastBase = Date.now(); fastStart = performance.now(); fast = true; } else fast = false; $('bSpeed').setAttribute('aria-pressed', String(fast)); $('bSpeed').title = fast ? 'Revenir à l’heure réelle' : 'Accélérer le temps'; };
const WICON = { clair: '<svg viewBox="0 0 24 24" fill="#ffcf3f"><circle cx="12" cy="12" r="5"/><g stroke="#ffcf3f" stroke-width="2" stroke-linecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>', nuageux: '<svg viewBox="0 0 24 24" fill="#dfe7f2"><path d="M7 18a4 4 0 0 1-.6-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1 0 9z"/></svg>', pluie: '<svg viewBox="0 0 24 24"><path fill="#c9d4e4" d="M7 14a4 4 0 0 1-.6-8A6 6 0 0 1 18 5a4.5 4.5 0 0 1 0 9z"/><path stroke="#6fb8ff" stroke-width="2" stroke-linecap="round" d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/></svg>' };
function setWeatherBtn() { $('bWeather').innerHTML = WICON[weather]; $('bWeather').title = 'Météo : ' + weather; }
$('bWeather').onclick = () => { weather = WEATHERS[(WEATHERS.indexOf(weather) + 1) % 3]; setWeatherBtn(); };
setWeatherBtn();
document.addEventListener('visibilitychange', () => { if (!Music.ac) return; document.hidden ? Music.ac.suspend() : Music.on && Music.ac.resume(); });

/* ---------------- horloge ---------------- */
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const phaseName = h => h < 5 ? 'nuit' : h < 12 ? 'matin' : h < 14 ? 'midi' : h < 18 ? 'après-midi' : h < 21.5 ? 'soir' : 'nuit';
const mood = h => party > 0 ? 'festif' : RAIN ? 'cosy' : h < 5 ? 'rêveur' : h < 10 ? 'en forme' : h < 18 ? 'inspiré' : h < 22 ? 'détendu' : 'rêveur';
const dial = $('dial').getContext('2d');
setInterval(() => {
  const d = now();
  $('tm').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const en = LANG === 'en', ev = eventLabel();
  const day = en ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()] : DAYS[d.getDay()];
  const ph = en ? { nuit: 'night', matin: 'morning', midi: 'noon', 'après-midi': 'afternoon', soir: 'evening' }[phaseName(HOUR)] : phaseName(HOUR);
  const wt = en ? { clair: 'clear', nuageux: 'cloudy', pluie: 'rain' }[weather] : weather;
  $('dy').textContent = `${day} · ${ph} · ${wt} · ${SEASONS[season][en ? 'en' : 'fr'].toLowerCase()}` + (ev ? ' · ' + ev : '') + (fast ? ' · ' + tr('accéléré') : '') + (CITY ? ` · ${tr('heure de')} ${CITY}` : '');
  const md = mood(HOUR); $('whoMood').textContent = (typeof traits !== 'undefined' && traits.length) ? traits.map(i => TRAITS[i][0] + ' ' + TRAITS[i][en ? 2 : 1]).join(' · ') : tr('Humeur : ') + (en ? { festif: 'festive', cosy: 'cosy', rêveur: 'dreamy', 'en forme': 'energetic', inspiré: 'inspired', détendu: 'relaxed' }[md] : md);
  const g = dial, W = 104; g.clearRect(0, 0, W, W); g.save(); g.beginPath(); g.arc(52, 52, 50, 0, 7); g.clip();
  const gr = g.createLinearGradient(0, 0, 0, W); gr.addColorStop(0, '#' + skyU.top.value.getHexString()); gr.addColorStop(.62, '#' + skyU.hor.value.getHexString()); gr.addColorStop(.62, '#2f5a30'); gr.addColorStop(1, '#203f22');
  g.fillStyle = gr; g.fillRect(0, 0, W, W);
  const a = Math.PI + (HOUR / 24) * Math.PI * 2 - Math.PI / 2, sx = 52 + Math.cos(a) * 34, sy = 64 + Math.sin(a) * 34;
  g.fillStyle = NIGHT > .5 ? '#f4f1e0' : '#ffd54a'; g.shadowColor = g.fillStyle; g.shadowBlur = 14; g.beginPath(); g.arc(sx, sy, 9, 0, 7); g.fill();
  g.restore(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(52, 52, 49, 0, 7); g.stroke();
}, 500);

/* ---------------- créateur d'avatar (rendu 3D dédié) ---------------- */
let look = { s: 3, h: 9, hc: 0, t: 0, b: 0, o: 6, g: 0 }, nick = '';
try { const sv = JSON.parse(localStorage.getItem('qd-avatar') || 'null'); if (sv) { look = okLook(sv.k) || look; nick = cleanName(sv.n); } } catch {}
const casR = new T.WebGLRenderer({ canvas: $('casCv'), antialias: true, alpha: true, preserveDrawingBuffer: true });
casR.outputEncoding = T.sRGBEncoding; casR.toneMapping = T.ACESFilmicToneMapping; casR.shadowMap.enabled = true; casR.setPixelRatio(Math.min(2, devicePixelRatio || 1));
const casS = new T.Scene(), casC = new T.PerspectiveCamera(30, 560 / 640, .1, 50);
casS.add(new T.HemisphereLight(0xdfefff, 0x2a3a5a, .8));
const key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(2, 4, 3); key.castShadow = true; casS.add(key);
const rim = new T.DirectionalLight(0x8cff6a, .9); rim.position.set(-3, 2, -3); casS.add(rim);
const pod = new T.Mesh(new T.CircleGeometry(1.1, 48).rotateX(-Math.PI / 2).translate(0, .09, 0), new T.ShadowMaterial({ opacity: .28 })); pod.position.y = -.09; pod.receiveShadow = true; casS.add(pod);
const podRing = new T.Mesh(new T.TorusGeometry(.95, .02, 8, 64), new T.MeshBasicMaterial({ color: 0x62e04a })); podRing.rotation.x = Math.PI / 2; podRing.position.y = .01; casS.add(podRing); podRing.material.visible = false;
const casSim = { seed: 1, act: 'idle', moving: false, phase: 0, umb: null };
let casAv = makeAvatar(look); casS.add(casAv.g);
let casYaw = .12, casDirty = true;
function sizeCas() { const c = $('casCv'), r = c.getBoundingClientRect(); if (r.width && r.height) { casR.setSize(r.width, r.height, false); casC.aspect = r.width / r.height; casC.updateProjectionMatrix(); } }
function renderCas(t, mode) {
  if (mode === 'head') { casC.position.set(0, 1.66, .68); casC.lookAt(0, 1.64, 0); }
  else if (mode === 'body') { casC.position.set(0, 1, 4.3); casC.lookAt(0, .88, 0); }
  else { const portrait = casC.aspect < .9, short = casR.domElement.clientHeight < 420; casC.position.set(0, 1.1, portrait ? 5.6 : short ? 6.4 : 4.9); casC.lookAt(0, .95, 0); }
  casR.render(casS, casC);
}
function thumbs() {
  const r0 = casR.getSize(new T.Vector2()), a0 = casC.aspect; casR.setSize(128, 128, false); casC.aspect = 1; casC.updateProjectionMatrix();
  const saved = { ...look }, yaw = casAv.g.rotation.y; casAv.g.rotation.y = .3; pod.visible = podRing.visible = false;
  const out = { h: [], o: [], g: [] };
  for (let h = 0; h < HAIRS.length; h++) { casAv.setLook({ ...saved, h }); renderCas(0, 'head'); out.h.push(casR.domElement.toDataURL('image/png')); }
  for (let o = 0; o < OUTS.length; o++) { casAv.setLook({ ...saved, o }); renderCas(0, 'body'); out.o.push(casR.domElement.toDataURL('image/png')); }
  for (let g = 0; g < 2; g++) { casAv.setLook({ ...saved, g }); renderCas(0, 'body'); out.g.push(casR.domElement.toDataURL('image/png')); }
  casAv.setLook(saved); casAv.g.rotation.y = yaw; pod.visible = podRing.visible = true;
  casR.setSize(r0.x, r0.y, false); casC.aspect = a0; casC.updateProjectionMatrix();
  return out;
}
function portrait() { const r0 = casR.getSize(new T.Vector2()), a0 = casC.aspect; casR.setSize(128, 128, false); casC.aspect = 1; casC.updateProjectionMatrix(); const y = casAv.g.rotation.y; casAv.g.rotation.y = .25; renderCas(0, 'head'); const u = casR.domElement.toDataURL('image/png'); casAv.g.rotation.y = y; casR.setSize(r0.x, r0.y, false); casC.aspect = a0; casC.updateProjectionMatrix(); return u; }
function swatches(el, arr, k) {
  el.innerHTML = arr.map((c, i) => `<button aria-pressed="false" data-i="${i}" style="background:${c}" aria-label="Couleur ${i + 1}"></button>`).join('');
  const sync = () => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === look[k])));
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; look[k] = +b.dataset.i; onLook(); }; return sync;
}
function renderTileNames() {
  const sets = [['tHair', LANG === 'en' ? HAIRS_EN : HAIRS], ['tOut', LANG === 'en' ? OUTS_EN : OUTS], ['tBody', LANG === 'en' ? ['Man', 'Woman'] : ['Homme', 'Femme']]];
  for (const [id, arr] of sets) $(id).querySelectorAll('button span').forEach((sp, i) => sp.textContent = arr[i]);
}
function tiles(el, names, k) {
  el.innerHTML = names.map((n, i) => `<button aria-pressed="false" data-i="${i}"><img alt=""><span>${n}</span></button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; look[k] = +b.dataset.i; onLook(); };
  return () => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === look[k])));
}
const syncs = [swatches($('sSkin'), SKIN, 's'), swatches($('sHairC'), HAIRC, 'hc'), swatches($('sTop'), TOPS, 't'), swatches($('sBot'), BOTS, 'b'), tiles($('tHair'), HAIRS, 'h'), tiles($('tOut'), OUTS, 'o'), tiles($('tBody'), ['Homme', 'Femme'], 'g')];
let thumbT = 0;
function onLook() {
  casAv.setLook(look); syncs.forEach(f => f()); saveLook();
  clearTimeout(thumbT); thumbT = setTimeout(() => { const th = thumbs(); $('tHair').querySelectorAll('img').forEach((im, i) => im.src = th.h[i]); $('tOut').querySelectorAll('img').forEach((im, i) => im.src = th.o[i]); $('tBody').querySelectorAll('img').forEach((im, i) => im.src = th.g[i]); }, 60);
}
function saveLook() { try { localStorage.setItem('qd-avatar', JSON.stringify({ n: nick, k: packLook(look) })); } catch {} }
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-selected', String(x === b)));
  document.querySelectorAll('[data-pane]').forEach(p => p.classList.toggle('hide', p.dataset.pane !== b.dataset.tab));
});
$('nick').value = nick; $('nick').addEventListener('input', () => { nick = cleanName($('nick').value); saveLook(); });
$('rnd').onclick = () => { look = randLook(); onLook(); };
// traits façon Sims
var TRAITS = [['⚽', 'Actif', 'Active'], ['💡', 'Créatif', 'Creative'], ['🧠', 'Génie', 'Genius'], ['😄', 'Joyeux', 'Cheerful'], ['🎵', 'Mélomane', 'Music lover'], ['🍲', 'Gourmand', 'Foodie'], ['📚', 'Rat de bibliothèque', 'Bookworm'], ['🤝', 'Sociable', 'Outgoing'], ['💪', 'Sûr de lui', 'Self-assured']];
var traits = (() => { try { const v = JSON.parse(localStorage.getItem('qd-traits') || '[]'); return Array.isArray(v) ? v.filter(i => Number.isInteger(i) && i >= 0 && i < TRAITS.length).slice(0, 3) : []; } catch { return []; } })();
function renderTraits() {
  const en = LANG === 'en';
  $('tGrid').innerHTML = TRAITS.map(([e, fr, eng], i) => `<button aria-pressed="${traits.includes(i)}" data-i="${i}"><b>${e}</b>${en ? eng : fr}</button>`).join('');
  for (let k = 0; k < 3; k++) { const el = $('hx' + k), i = traits[k]; el.textContent = i === undefined ? '?' : TRAITS[i][0]; el.classList.toggle('set', i !== undefined); el.title = i === undefined ? '' : TRAITS[i][en ? 2 : 1]; }
}
$('tGrid').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; traits = traits.includes(i) ? traits.filter(x => x !== i) : [...traits, i].slice(-3); try { localStorage.setItem('qd-traits', JSON.stringify(traits)); } catch { } renderTraits(); Music.blip(1); };
setTimeout(renderTraits, 0);
$('spL').onclick = () => casYaw += .8; $('spR').onclick = () => casYaw -= .8;
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ n: nick, k: packLook(look) }));
const restore = d => { if (d && d.k) { const L = okLook(d.k); if (L) look = L; } if (d && d.n) { nick = cleanName(d.n); $('nick').value = nick; } onLook(); };
if (hot?.ready) hot.ready(restore); else restore(hot?.data);

$('play').onclick = () => {
  Music.start(); $('title').classList.add('hide'); $('cas').classList.remove('hide'); sizeCas(); onLook(); $('nick').focus({ preventScroll: true });
};
addEventListener('resize', () => { if (!$('cas').classList.contains('hide')) sizeCas(); });
$('enter').onclick = () => {
  nick = cleanName($('nick').value) || (LANG === 'en' ? 'Visitor' : 'Visiteur');
  me.setLook({ ...look }); me.name = nick; saveLook();
  $('whoName').textContent = nick; $('mini').src = portrait();
  $('cas').classList.add('hide');
  ['who', 'clock', 'camc', 'travel', 'tools'].forEach(i => $(i).classList.remove('hide'));
  if (matchMedia('(pointer: coarse)').matches) $('joy').classList.remove('hide');
  setTimeout(() => toast(matchMedia('(pointer:coarse)').matches ? tr('Utilise le joystick pour marcher, glisse pour tourner la caméra.') : tr('Clique, ou utilise ZQSD / les flèches pour marcher. Glisse pour tourner la caméra.')), 2500);
  started = true; titleMode = false; me.av.g.visible = true;
  cine = { from: { x: camT.x, z: camT.z, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }, to: { x: wx(me.x), z: wz(me.y), yaw: nearAngle(cam.yaw, Math.PI / 4), pitch: .55, dist: 26 }, t: 0, dur: 2.2, then: () => { cam.follow = true; } };
  me.say({ text: tr(NIGHT > .5 ? 'Bonsoir ! Clique sur un bâtiment.' : 'Bonjour ! Clique sur un bâtiment.') }, 4.5);
  setTimeout(() => { mo.say({ text: (LANG === 'en' ? 'Hi ' : 'Salut ') + nick + ' ! ' + (LANG === 'en' ? 'Click me for a tour.' : 'Clique sur moi pour une visite.') }, 4.5); }, 1500);
  joinOnline(); cv.focus({ preventScroll: true });
};

/* ---------------- visiteurs en ligne et habitants ---------------- */
const peers = new Map(), residents = new Map();
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? clamp(v, -1, N + 1) : d);
function renderPeers() {
  const ul = $('peers'); ul.replaceChildren();
  const add = (n, cls) => { const li = document.createElement('li'); if (cls) li.className = cls; li.append(document.createElement('i'), document.createTextNode(n)); ul.append(li); };
  add(me.name + ' (toi)', 'me'); for (const p of peers.values()) add(p.name);
  if (residents.size) { const li = document.createElement('li'); li.textContent = residents.size + ' habitant' + (residents.size > 1 ? 's installés' : ' installé'); li.style.opacity = .8; ul.append(li); }
}
function dropSim(s) { scene.remove(s.av.g); }
async function joinOnline() {
  if (!window.claude || typeof window.claude.use !== 'function') return;
  (async () => {
    let db, uid = null;
    try { db = await claude.use('db'); } catch { return; } if (!db) return;
    try { const user = await claude.use('user'); uid = user ? await user.id() : null; } catch {}
    try {
      db.collection('residents').orderBy('at', 'desc').limit(24).onSnapshot(snap => {
        const seen = new Set();
        for (const d of snap.docs) {
          if (!d.exists || d.id === uid) continue;
          const v = d.data() || {}, L = okLook(v.k), n = cleanName(v.n); if (!L || !n) continue; seen.add(d.id);
          let s = residents.get(d.id); if (!s) { const p = randomNetPoint(); s = new Sim({ kind: 'res', x: p.x, y: p.y, look: L }); residents.set(d.id, s); }
          s.setLook(L); s.name = n;
        }
        for (const [k, s] of [...residents]) if (!seen.has(k)) { dropSim(s); residents.delete(k); }
        renderPeers();
      }, () => {});
    } catch {}
    GB.db = db; GB.uid = uid;
    try { db.collection('guestbook').orderBy('at', 'desc').limit(40).onSnapshot(snap => { GB.msgs = snap.docs.filter(d => d.exists).map(d => { const v = d.data() || {}; return { n: cleanName(v.n) || '…', m: String(v.m || '').slice(0, 160) }; }).filter(m => m.m); renderGB(); }, () => {}); } catch {}
    if (uid) { try { await db.doc('residents/' + uid).set({ n: me.name, k: packLook(me.look), at: Date.now() }); } catch {} }
  })();
  let room; try { room = await claude.use('room'); } catch { return; } if (!room) return;
  $('online').classList.remove('hide'); renderPeers();
  let lastSent = '';
  const send = () => { const st = { n: me.name, k: packLook(me.look), x: Math.round(me.x * 100) / 100, y: Math.round(me.y * 100) / 100 }; const key = JSON.stringify(st); if (key === lastSent) return; lastSent = key; room.presence({ av: st }).catch(() => {}); };
  send(); setInterval(send, 350);
  room.onPeers(ch => {
    const live = new Set();
    for (const p of ch.peers) {
      if (p.sameTab || p.kind !== 'viewer') continue;
      const av = p.presence && p.presence.av; if (!av || typeof av !== 'object') continue;
      const L = okLook(av.k), n = cleanName(av.n) || 'Visiteur'; if (!L) continue; live.add(p.peer);
      let s = peers.get(p.peer); const X = num(av.x, 22.3), Y = num(av.y, 22.3);
      if (!s) { s = new Sim({ kind: 'peer', x: X, y: Y, look: L, speed: 3.2, umb: '#5fc8ff' }); s.mk = makeMarker('#5fc8ff'); scene.add(s.mk); peers.set(p.peer, s); s.say({ text: 'Salut !' }); }
      s.setLook(L); s.name = n; s.tx = X; s.ty = Y;
    }
    for (const [k, s] of [...peers]) if (!live.has(k)) { dropSim(s); scene.remove(s.mk); peers.delete(k); }
    renderPeers();
  }, () => {});
}
function stepPeer(s, dt, t) {
  const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy);
  if (s.bubble && (s.bubble.t -= dt) <= 0) s.bubble = null;
  if (d > 6) { s.x = s.tx; s.y = s.ty; s.moving = false; }
  else if (d < .02) s.moving = false;
  else { const st = Math.min(d, 3.2 * dt); s.x += dx / d * st; s.y += dy / d * st; s.moving = true; s.phase += dt * 14; s.face = Math.atan2(dx, dy); }
  s.av.g.position.set(wx(s.x), 0, wz(s.y)); let a = (s.face || 0) - s.rot; a = Math.atan2(Math.sin(a), Math.cos(a)); s.rot += a * Math.min(1, dt * 9); s.av.g.rotation.y = s.rot;
  animate(s.av, s, dt, t); s.mk.position.set(wx(s.x), 2.15 + Math.sin(t * 2.4) * .08, wz(s.y)); s.mk.rotation.y = t * 2;
}

/* ---------------- vie sociale ---------------- */
let chatClock = 0;
function socialize() {
  if (HP.on) return;
  const idle = [...sims, ...residents.values()].filter(s => !s.path.length && s.hidden <= 0 && ['idle', 'chat'].includes(s.act));
  for (const s of idle) {
    if (s.chatWith) { if (Math.random() < .35) s.say(Math.random() < .5 ? { icon: pick(ICONS) } : { text: Math.random() < .5 ? pick(tHELLO()) : pick(tLINES()) }); continue; }
    const o = idle.find(q => q !== s && !q.chatWith && Math.hypot(q.x - s.x, q.y - s.y) < 1.6);
    if (o) { s.chatWith = o; o.chatWith = s; s.act = o.act = 'chat'; s.timer = o.timer = 6 + Math.random() * 5; s.face = Math.atan2(o.x - s.x, o.y - s.y); o.face = s.face + Math.PI; s.say({ text: pick(tHELLO()) }); }
  }
  for (const s of sims) if (s.chatWith && s.timer <= .3) s.chatWith = null;
  if (Math.random() < .1) { const s = pick(sims); if (s.hidden <= 0) s.say({ icon: NIGHT > .5 ? pick(['note', 'star', 'heart']) : pick(ICONS) }); }
  if ((LIT > .2 || party > 0) && Math.random() < .15) dj.say({ icon: 'note' }, 1.6);
}

/* ---------------- outils ---------------- */
const lsGet = k => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, String(v)); } catch {} };

/* ---------------- langues ---------------- */
let LANG = (() => { const v = lsGet('qd-lang'); if (v === 'fr' || v === 'en') return v; return /^fr/i.test(navigator.language || 'fr') ? 'fr' : 'en'; })();
const EN = {
  'Jouer': 'Play', 'Ingénieur · Entrepreneur · Formateur · Développeur de jeux vidéo · Auteur': 'Engineer · Entrepreneur · Trainer · Game developer · Author · DJ',
  'Le ciel suit ton heure locale · musique et sons activés': 'The sky follows your local time · music and sound on',
  'Crée ton avatar': 'Create your avatar', 'Il te représentera dans le quartier.': 'It will represent you in the neighbourhood.',
  'Prénom': 'Name', 'Visage': 'Look', 'Coiffure': 'Hair', 'Tenue': 'Outfit', 'Silhouette': 'Build', 'Teint': 'Skin tone', 'Coupe': 'Style', 'Couleur': 'Colour', 'Style': 'Style',
  'Couleur du haut': 'Top colour', 'Couleur du bas': 'Bottom colour', 'Ton prénom et ton avatar sont visibles par les autres visiteurs connectés.': 'Your name and avatar are visible to other signed-in visitors.',
  'Au hasard': 'Random', 'Entrer dans le quartier': 'Enter the neighbourhood', 'Dans le quartier en ce moment': 'In the neighbourhood right now', 'Ex. Aïcha': 'e.g. Aisha',
  'Maison': 'Home', 'Carrière': 'Career', 'Université': 'University', 'Compétences': 'Skills', 'Jeux vidéo': 'Games', 'Livre': 'Book', 'Trophées': 'Awards', 'Photos': 'Photos', 'Cinéma': 'Cinema', 'Ciné Diakhaby': 'Ciné Diakhaby', 'Séance : Le film du parcours': 'Now showing: the career film', 'Séance : ': 'Now showing: ', 'Quitter la salle': 'Leave the cinema', 'Lancer la séance': 'Start the screening', '1 min 38 · voix off · sous-titres': '1 min 38 · French voice-over · subtitles', 'Au programme': 'Programme', 'Le film du parcours': 'The career film', 'The Legend of Momo · bande-annonce': 'The Legend of Momo · trailer', 'L’Ordre de l’Aube · extrait de jeu': 'L’Ordre de l’Aube · gameplay', 'Runaway · coulisses': 'Runaway · behind the scenes', 'DJ set': 'DJ set', 'Musique': 'Music', 'Basket': 'Basketball', 'Scène DJ': 'DJ stage',
  'Quêtes': 'Quests', 'Gym': 'Gym', 'Atelier': 'Art studio', 'Arcade': 'Arcade', 'Manga': 'Manga', 'Cuisine': 'Cooking', 'Visiter': 'Visit', 'Visite guidée': 'Guided tour', 'Qualité': 'Quality', 'Entrer': 'Enter', 'Danser': 'Dance', 'Signer': 'Sign', 'Parler à': 'Talk to', "Livre d'or": 'Guestbook',
  'Paniers': 'Baskets', 'tir': 'shot', 'Viser': 'Aim', 'Tirer': 'Shoot', 'Record': 'Best', 'Panier parfait !': 'Swish!', 'Panier !': 'Basket!', 'Bravo !': 'Nice!', 'Quel tir !': 'What a shot!',
  'Lancers francs': 'Free throws', 'paniers': 'baskets', 'Suis le rythme !': 'Follow the beat!', 'Raté': 'Miss', 'Parfait !': 'Perfect!', 'Bien': 'Good', 'Battle de danse': 'Dance battle', 'Précision': 'Accuracy',
  'Rejouer': 'Play again', 'Quitter': 'Quit', 'Quête accomplie': 'Quest complete', 'Citoyen d’honneur du Quartier Diakhaby !': 'Honorary citizen of the Diakhaby neighbourhood!',
  'Suis-moi !': 'Follow me!', 'Étape suivante': 'Next stop', 'Terminer': 'Finish', 'Arrêter': 'Stop', 'Oui, avec plaisir': 'Yes, gladly', 'Non merci': 'No thanks', 'Merci de ta visite !': 'Thanks for visiting!',
  'Salut ! Je suis Mohamed. Je te fais visiter mon quartier ?': 'Hi! I’m Mohamed. Want a tour of my neighbourhood?',
  'Clique, ou utilise ZQSD / les flèches pour marcher. Glisse pour tourner la caméra.': 'Click, or use WASD / arrow keys to walk. Drag to turn the camera.', 'Utilise le joystick pour marcher, glisse pour tourner la caméra.': 'Use the joystick to walk, drag to turn the camera.',
  'Construction du quartier…': 'Building the neighbourhood…', 'Haute': 'High', 'Légère': 'Light', 'Marché': 'Market', 'Match de basket': 'Basketball game', 'Concert': 'Concert',
  'Humeur : ': 'Mood: ', 'Bonjour, je m’appelle…': 'Hello, my name is…', 'Ton prénom': 'Your first name', 'Sélectionner des traits': 'Choose traits', 'heure de': 'time in', 'accéléré': 'fast-forward', 'Bonjour ! Clique sur un bâtiment.': 'Hello! Click a building.', 'Bonsoir ! Clique sur un bâtiment.': 'Good evening! Click a building.',
  'Merci !': 'Thank you!', 'Réservé aux personnes connectées et invitées sur cette page.': 'Only for people signed in and invited to this page.', 'Écris un message.': 'Write a message.', 'Envoi impossible pour le moment.': 'Could not send right now.', 'Aucun message pour l’instant.': 'No messages yet.',
  'Page': 'Page', 'Entrée': 'Enter', 'Précédente': 'Previous', 'Suivante': 'Next', 'Chapitre suivant': 'Next chapter', 'Fermer': 'Close',
};
const tr = s => LANG === 'en' ? (EN[s] || s) : s;
const NAMES_EN = { maison: ['Diakhaby House', 'About · contact'], studio: ['Game studio', 'Runaway · Momo · L’Ordre de l’Aube'], bureau: ['Business tower', 'Career'], biblio: ['Library', 'The Five Kingdoms'], ecole: ['University', 'Education'], trophees: ['Hall of awards', 'Awards · community'], galerie: ['Photo gallery', 'In the field'], cinema: ['Cinema', 'Trailers · videos'], competences: ['Skills centre', 'Know-how'], terrain: ['Basketball court', 'Free-throw game'], scene: ['DJ stage', 'Music · dance game'], livre: ['Guestbook', 'Leave a message'], gym: ['Outdoor gym', 'Fitness'], atelier: ['Creative studio', 'Graphic design · animation'], arcade: ['Arcade', 'Video games'], manga: ['Artnime manga corner', 'Manga · anime'], cuisine: ['Outdoor kitchen', 'Cooking'] };
const lotInfo = id => { if (LANG === 'en' && NAMES_EN[id]) return NAMES_EN[id]; const b = LOTS.find(l => l.id === id) || SPOTS[id]; return b ? [b.name, b.sub] : [id, '']; };
const lotName = id => lotInfo(id)[0];
const HAIRS_EN = ['Short', 'Afro', 'Braids', 'Bun', 'Fade', 'Cap', 'Locs', 'Ponytail', 'Headscarf', 'Flat cap'];
const OUTS_EN = ['T-shirt & jeans', 'Boubou', 'Vest & shirt', 'Dress', 'Hoodie', 'Sport', 'Denim jacket'];
const HELLO_EN = ['Hi!', 'Salam!', 'Hello!', 'I ni ce!', 'Jam waali?', 'On jaraama!', 'How are you?', 'Hey!'];
const LINES_EN = ['Seen L’Ordre de l’Aube, his new game?', 'Have you played The Legend of Momo?', 'Runaway was his first game!', 'I’m reading The Five Kingdoms…', 'Momo Diak carries five forces!', 'The tower is his whole career', 'Fancy some basketball?', 'He speaks Japanese too!', 'At Artnime nights, he’s on the decks!', 'The university is that way', 'Seen the photo gallery?', 'He led the Guinean community in Fez', 'Seen his awards?', 'Watch out for the pigeons!', 'Try the free-throw game!'];
const TIPS_EN = { maison: 'Drop by the Diakhaby House!', studio: 'The game studio is great', bureau: 'Go up the business tower', biblio: 'The library has his novel', galerie: 'Photos are in the gallery', trophees: 'Go see the hall of awards!', competences: 'Check out his skills' };
const tHELLO = () => LANG === 'en' ? HELLO_EN : HELLO, tLINES = () => LANG === 'en' ? LINES_EN : LINES, tTIPS = () => LANG === 'en' ? TIPS_EN : TIPS;
function applyLang() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = tr(el.dataset.t); });
  document.querySelectorAll('[data-tp]').forEach(el => { el.placeholder = tr(el.dataset.tp); });
  document.querySelectorAll('.langBtn').forEach(b => b.textContent = LANG === 'fr' ? 'EN' : 'FR');
  renderTravel(); renderTileNames(); updateQBtn(); setQualBtn(); if (typeof TRAITS !== 'undefined' && TRAITS) renderTraits(); applySeason(false);
}
function setLang(l) { LANG = l; lsSet('qd-lang', l); applyLang(); }
document.querySelectorAll('.langBtn').forEach(b => b.onclick = () => setLang(LANG === 'fr' ? 'en' : 'fr'));

/* ---------------- Mohamed et la visite guidée ---------------- */
const mo = new Sim({ kind: 'mo', name: 'Mohamed Diakhaby', x: 17.8, y: 22.3, look: { s: 4, h: 0, hc: 0, t: 7, b: 0, o: 2, g: 0 }, umb: '#d9a521', speed: 1.7 });
mo.av.extra = { glasses: true, beard: true }; mo.setLook(mo.look);
mo.think = function () { if (TOUR.on || FILM.on) { this.timer = 1; return; } const b = pick(LOTS); this.go({ x: b.door.x + (b.face !== 'x' ? 1.2 : 0), y: b.door.y + (b.face === 'x' ? 1.2 : 0) }, { type: 'hang' }); };
const TOUR_STOPS = ['maison', 'bureau', 'ecole', 'competences', 'studio', 'biblio', 'trophees', 'galerie', 'scene'];
const TOUR_TXT = {
  fr: { maison: 'Ici, c’est chez moi. Ingénieur en informatique de gestion, je relie la technique, le visuel et le commercial.', bureau: 'Ma carrière : d’un stage à Fès jusqu’à la direction générale de VitalLink Technologie, à Conakry.', ecole: 'J’ai fait ma licence puis mon master en informatique de gestion à l’EPSIEL, à Fès.', competences: 'Code, design, gestion de projet, prise de parole… tout ce que je sais faire est rangé ici.', studio: 'J’ai créé trois jeux : Runaway, mon premier, The Legend of Momo, et le nouveau, L’Ordre de l’Aube.', biblio: 'Mon roman, Les Cinq Royaumes : l’histoire de Momo Diak, illustrée de 46 images.', trophees: 'Mes distinctions, et mon engagement à la tête de la communauté guinéenne de Fès.', galerie: 'Quelques moments sur le terrain, avec les équipes.', scene: 'Aux soirées du club Artnime, et seulement là, je passe derrière les platines. Mes autres passions ont chacune leur espace : la gym, l’atelier créatif, l’arcade, le coin manga et la cuisine. À toi de jouer !' },
  en: { maison: 'This is my home. As a business IT engineer, I bridge tech, visuals and sales.', bureau: 'My career: from an internship in Fez to CEO of VitalLink Technologie in Conakry.', ecole: 'I did my bachelor’s and master’s in business IT at EPSIEL, in Fez.', competences: 'Code, design, project management, public speaking… everything I can do lives here.', studio: 'I’ve made three games: Runaway, my first, The Legend of Momo, and the new one, L’Ordre de l’Aube.', biblio: 'My novel, The Five Kingdoms: the story of Momo Diak, with 46 illustrations.', trophees: 'My awards, and my time leading the Guinean community in Fez.', galerie: 'A few moments in the field, with the teams.', scene: 'At Artnime club nights, and only there, I get behind the decks. My other passions each have their own space: the gym, the creative studio, the arcade, the manga corner and the kitchen. Your turn to play!' },
};
let TOUR = { on: false, i: 0, state: '' };
const stopPos = id => { const b = LOTS.find(l => l.id === id); if (b) return { x: b.door.x + (b.face !== 'x' ? 1.1 : 0), y: b.door.y + (b.face === 'x' ? 1.1 : 0) }; const sp = SPOTS[id]; return { x: sp.x - (sp.zone ? 0 : 1), y: sp.y - (sp.zone ? 0 : .8) }; };
function askTour() { $('tourAsk').classList.remove('hide'); $('tourAskYes').focus(); }
$('tourAskYes').onclick = () => { $('tourAsk').classList.add('hide'); tourStart(); };
$('tourAskNo').onclick = () => { $('tourAsk').classList.add('hide'); mo.say({ text: LANG === 'en' ? 'Enjoy your visit!' : 'Bonne visite !' }); };
function tourStart() {
  if (BB.on) bbQuit(); if (HP.on) hpQuit(true); if (CK.on) ckQuit(true); if (DN.on) dnQuit();
  TOUR = { on: true, i: 0, state: 'walk' }; mo.hidden = 0; tourGo();
}
function tourGo() {
  const id = TOUR_STOPS[TOUR.i]; mo.go(stopPos(id), { type: 'tour' }); TOUR.state = 'walk';
  $('tourCard').classList.add('hide'); mo.say({ text: tr('Suis-moi !') }, 2); cam.follow = true;
}
function tourStep(dt) {
  if (!TOUR.on) return;
  if (!me.manual && !me.path.length && Math.hypot(me.x - mo.x, me.y - mo.y) > 2.4) { me.go({ x: mo.x, y: mo.y }, null); }
  if (TOUR.state === 'walk' && !mo.path.length && Math.hypot(me.x - mo.x, me.y - mo.y) < 3) {
    TOUR.state = 'talk'; const id = TOUR_STOPS[TOUR.i];
    mo.face = Math.atan2(me.x - mo.x, me.y - mo.y); mo.act = 'chat'; mo.timer = 999;
    $('tourStep').textContent = `${TOUR.i + 1} / ${TOUR_STOPS.length} · ${lotName(id)}`;
    $('tourTxt').textContent = TOUR_TXT[LANG][id];
    $('tourNext').textContent = TOUR.i === TOUR_STOPS.length - 1 ? tr('Terminer') : tr('Étape suivante');
    $('tourCard').classList.remove('hide');
  }
}
$('tourOpen').onclick = () => cineOpen(TOUR_STOPS[TOUR.i]);
$('tourNext').onclick = () => { if (!$('lot').classList.contains('hide')) hideLot(); TOUR.i++; if (TOUR.i >= TOUR_STOPS.length) tourEnd(true); else tourGo(); };
$('tourStop').onclick = () => tourEnd(false);
function tourEnd(done) { TOUR.on = false; mo.timer = 2; mo.act = 'idle'; $('tourCard').classList.add('hide'); mo.say({ text: tr('Merci de ta visite !') }, 3); if (done) quest('tour'); }

/* ---------------- quêtes et badges ---------------- */
const QUESTS = [['visit', 'Visiter les 8 lieux', 'Visit all 8 places'], ['tour', 'Faire la visite guidée avec Mohamed', 'Take the guided tour with Mohamed'], ['talk', 'Parler à 5 habitants', 'Talk to 5 residents'], ['basket', 'Marquer 3 paniers', 'Score 3 baskets'], ['dance', 'Faire un combo de 10 en danse', 'Get a 10 combo dancing'], ['party', 'Lancer la fête', 'Start the party'], ['pigeons', 'Faire s’envoler les pigeons', 'Make the pigeons fly off'], ['night', 'Voir le quartier de nuit', 'See the neighbourhood at night'], ['guest', 'Signer le livre d’or', 'Sign the guestbook']];
let QS = (() => { try { const v = JSON.parse(lsGet('qd-quests') || 'null'); if (v && Array.isArray(v.done)) return { done: v.done.filter(x => typeof x === 'string'), visited: Array.isArray(v.visited) ? v.visited : [], talked: +v.talked || 0 }; } catch {} return { done: [], visited: [], talked: 0 }; })();
const saveQS = () => lsSet('qd-quests', JSON.stringify(QS));
const qName = id => { const q = QUESTS.find(q => q[0] === id); return q ? (LANG === 'en' ? q[2] : q[1]) : id; };
function quest(id) {
  if (!started || QS.done.includes(id)) return; QS.done.push(id); saveQS();
  toast(tr('Quête accomplie') + ' : ' + qName(id), 'star'); Music.blip(1); setTimeout(() => Music.blip(1), 140); updateQBtn(); renderQuests();
  if (QS.done.length === QUESTS.length) setTimeout(() => { toast(tr('Citoyen d’honneur du Quartier Diakhaby !'), 'heart'); $('whoBadge').classList.remove('hide'); }, 1800);
}
function updateQBtn() { const b = $('bQuest'); if (b) b.querySelector('span').textContent = `${QS.done.length}/${QUESTS.length}`; if (QS.done.length === QUESTS.length) $('whoBadge').classList.remove('hide'); }
function renderQuests() {
  const ul = $('qList'); if (!ul) return; ul.replaceChildren();
  for (const [id] of QUESTS) {
    const li = document.createElement('li'), ok = QS.done.includes(id); li.className = ok ? 'ok' : '';
    const i = document.createElement('i'); i.textContent = ok ? '✓' : ''; li.append(i);
    let label = qName(id); if (id === 'visit' && !ok) label += ` (${new Set(QS.visited).size}/8)`; if (id === 'talk' && !ok) label += ` (${Math.min(QS.talked, 5)}/5)`;
    li.append(document.createTextNode(label)); ul.append(li);
  }
}
$('bQuest').onclick = () => { renderQuests(); $('quests').classList.toggle('hide'); };
$('qClose').onclick = () => $('quests').classList.add('hide');
function noteVisit(id) { if (!LOTS.some(l => l.id === id)) return; if (!QS.visited.includes(id)) { QS.visited.push(id); saveQS(); } if (QS.visited.length >= 8) quest('visit'); }
function noteTalk() { QS.talked++; saveQS(); if (QS.talked >= 5) quest('talk'); }

/* ---------------- livre d'or ---------------- */
const GBOOK = { x: 27.6, y: 27.4 };
SPOTS.livre = { name: "Livre d'or", sub: 'Laisse un message', x: GBOOK.x + .9, y: GBOOK.y + .2, area: [GBOOK.x - .6, GBOOK.y - .6, GBOOK.x + .6, GBOOK.y + .6] };
{
  const g = new T.Group(), wood = M('#8a5a2b', { roughness: .7 });
  for (const s of [-.7, .7]) { const p = mesh(new T.BoxGeometry(.1, 1.8, .1), wood); p.position.set(s, .9, 0); g.add(p); }
  const tex = canvasTex(512, 300, (c, w, h) => { c.fillStyle = '#5a3a1e'; c.fillRect(0, 0, w, h); c.fillStyle = '#f6ecd5'; c.fillRect(16, 16, w - 32, h - 32); c.fillStyle = '#3b2a14'; c.font = '700 64px Fredoka, Nunito, sans-serif'; c.textAlign = 'center'; c.fillText("Livre d'or", w / 2, 110); c.font = '600 34px Nunito, sans-serif'; c.fillText('Guestbook', w / 2, 170); c.fillStyle = '#e5484d'; c.beginPath(); c.arc(w / 2, 230, 22, 0, 7); c.fill(); });
  const board = mesh(new T.BoxGeometry(1.7, 1, .06), [wood, wood, wood, wood, new T.MeshStandardMaterial({ map: tex, roughness: .8 }), wood]); board.position.y = 1.55; g.add(board);
  g.position.set(wx(GBOOK.x), 0, wz(GBOOK.y)); g.rotation.y = Math.PI / 4; scene.add(g);
  const hb = new T.Mesh(new T.BoxGeometry(2, 2.4, 1), new T.MeshBasicMaterial({ visible: false })); hb.position.set(wx(GBOOK.x), 1.2, wz(GBOOK.y)); hb.userData.lot = { id: 'livre', name: "Livre d'or" }; scene.add(hb); hitBoxes.push(hb);
}
const GB = { db: null, uid: null, msgs: [], canWrite: null };
function renderGB() {
  const ul = $('gbList'); if (!ul) return; ul.replaceChildren();
  if (!GB.msgs.length) { const li = document.createElement('li'); li.className = 'meta'; li.textContent = tr('Aucun message pour l’instant.'); ul.append(li); return; }
  for (const m of GB.msgs) { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = m.n; const p = document.createElement('p'); p.textContent = m.m; li.append(b, p); ul.append(li); }
}
function wireGB(body) {
  renderGB(); const f = body.querySelector('#gbForm'); if (!f) return;
  const note = body.querySelector('#gbNote');
  if (!GB.db || !GB.uid) note.textContent = tr('Réservé aux personnes connectées et invitées sur cette page.');
  f.onsubmit = async e => {
    e.preventDefault(); const m = String(body.querySelector('#gbMsg').value || '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, 160);
    if (!m) { note.textContent = tr('Écris un message.'); return; }
    if (!GB.db || !GB.uid) { note.textContent = tr('Réservé aux personnes connectées et invitées sur cette page.'); return; }
    try { await GB.db.doc('guestbook/' + GB.uid).set({ n: me.name, m, at: Date.now() }); note.textContent = tr('Merci !'); body.querySelector('#gbMsg').value = ''; quest('guest'); }
    catch { note.textContent = tr('Envoi impossible pour le moment.'); }
  };
}
const openGuestbook = () => cineOpen('livre');

/* ---------------- événements selon l'heure ---------------- */
let EVENT = null;
const market = new T.Group(); scene.add(market);
const STALLS = [{ x: 45.6, y: 28.4 }, { x: 45.6, y: 30 }, { x: 45.6, y: 31.6 }];
{
  const fruits = [['#ff8a1a', .09], ['#ffd23f', .08], ['#e5302d', .07], ['#4fbf3a', .07], ['#7a3b8a', .07]];
  STALLS.forEach((st, i) => {
    const g = new T.Group(), X = wx(st.x), Z = wz(st.y), wood = M('#a8733f', { roughness: .8 }), cloth = ['#e5484d', '#1c6fd6', '#17a2a2'][i];
    const top = mesh(new T.BoxGeometry(1.2, .08, 2.4), wood); top.position.y = .85; g.add(top);
    for (const [dx, dz] of [[-.5, -1.1], [.5, -1.1], [-.5, 1.1], [.5, 1.1]]) { const p = mesh(new T.BoxGeometry(.07, 2.3, .07), wood); p.position.set(dx, 1.15, dz); g.add(p); }
    const aw = mesh(new T.BoxGeometry(1.6, .06, 2.7), new T.MeshStandardMaterial({ map: WAX[i % WAX.length], roughness: .9 })); aw.position.set(-.1, 2.3, 0); aw.rotation.z = .18; g.add(aw);
    const sk = mesh(new T.BoxGeometry(1.0, .15, 2.2), M('#d9c08a')); sk.position.y = .95; g.add(sk);
    for (let k = 0; k < 26; k++) { const [c, r] = fruits[(k + i) % fruits.length]; const f = mesh(new T.SphereGeometry(r, 8, 6), M(c, { roughness: .5 })); f.position.set(-.35 + Math.random() * .7, 1.08 + Math.random() * .06, -1 + Math.random() * 2); g.add(f); }
    g.position.set(X, 0, Z); market.add(g);
  });
}
const vendors = STALLS.map((st, i) => { const v = new Sim({ kind: 'vendor', name: NAMES[(i * 7) % NAMES.length], x: st.x + .9, y: st.y, look: { s: 3 + i % 3, h: [8, 0, 7][i], hc: i * 2, t: [5, 1, 3][i], b: 2, o: [1, 1, 3][i], g: i === 1 ? 0 : 1 }, umb: null }); v.face = v.rot = -Math.PI / 2; v.act = 'sell'; return v; });
const chef = new Sim({ kind: 'staff', name: 'Chef', x: 42.2, y: 44.3, look: { s: 2, h: 5, hc: 5, t: 6, b: 0, o: 0, g: 0 }, umb: null }); chef.face = chef.rot = Math.PI; chef.act = 'cook';
function updateEvent() {
  const h = HOUR; EVENT = h >= 7 && h < 13 ? 'market' : h >= 15 && h < 18 ? 'match' : h >= 20 && h < 23 ? 'concert' : null;
  market.visible = EVENT === 'market'; vendors.forEach(v => v.av.g.visible = EVENT === 'market');
}
const eventLabel = () => EVENT === 'market' ? tr('Marché') : EVENT === 'match' ? tr('Match de basket') : EVENT === 'concert' ? tr('Concert') : '';

/* ---------------- liseuse ---------------- */
let BOOK = null, bookPages = [], bookI = 0;
let bookIdx = null, bookCh = 1;
async function openReader(ch) {
  $('reader').classList.remove('hide'); $('rdClose').focus();
  if (!bookIdx) { try { bookIdx = await (await fetch('data/livre/index.json')).json(); } catch { bookIdx = []; } const sel = $('rdCh'); sel.replaceChildren(...bookIdx.map(c => { const o = document.createElement('option'); o.value = c.n; o.textContent = c.title; return o; })); }
  const saved = (lsGet('qd-book') || '1:0').split(':').map(Number);
  await loadChapter(typeof ch === 'number' ? ch : saved[0] || 1, typeof ch === 'number' ? 0 : saved[1] || 0);
}
async function loadChapter(n, page = 0) {
  bookCh = clamp(n, 1, Math.max(1, bookIdx.length)); $('rdCh').value = bookCh; $('rdPage').textContent = '…';
  try { BOOK = await (await fetch(`data/livre/${String(bookCh).padStart(2, '0')}.json`)).json(); } catch { try { BOOK = await (await fetch('data/chapitre1.json')).json(); } catch { $('rdPage').textContent = '—'; return; } }
  paginate(); bookI = page === -1 ? bookPages.length - 1 : clamp(page, 0, bookPages.length - 1); showPage();
}
function paginate() {
  const budget = innerWidth < 700 ? 620 : 1050; bookPages = [[{ img: BOOK.img, title: BOOK.title, ep: BOOK.epigraph }]]; let cur = [], n = 0;
  for (const b of BOOK.blocks) { const len = (b.p || b.h || '').length + (b.h ? 120 : 0); if (n + len > budget && cur.length) { bookPages.push(cur); cur = []; n = 0; } cur.push(b); n += len; }
  if (cur.length) bookPages.push(cur);
}
function showPage() {
  const el = $('rdPage'); el.replaceChildren();
  for (const b of bookPages[bookI]) {
    if (b.img) { const im = document.createElement('img'); im.src = b.img; im.alt = ''; im.loading = 'lazy'; const h = document.createElement('h3'); h.textContent = b.title; const q = document.createElement('p'); q.className = 'ep'; q.textContent = b.ep; el.append(im, h, q); continue; }
    const e = document.createElement(b.h ? 'h4' : 'p'); e.textContent = b.h || b.p; el.append(e);
  }
  $('rdNum').textContent = `${tr('Page')} ${bookI + 1} / ${bookPages.length}`;
  const last = bookCh >= bookIdx.length;
  $('rdPrev').disabled = bookI === 0 && bookCh === 1; $('rdNext').disabled = bookI === bookPages.length - 1 && last;
  $('rdNext').textContent = bookI === bookPages.length - 1 && !last ? tr('Chapitre suivant') : tr('Suivante');
  el.scrollTop = 0; lsSet('qd-book', bookCh + ':' + bookI);
}
$('rdPrev').onclick = () => { if (bookI > 0) { bookI--; showPage(); } else if (bookCh > 1) loadChapter(bookCh - 1, -1); };
$('rdNext').onclick = () => { if (bookI < bookPages.length - 1) { bookI++; showPage(); } else if (bookCh < bookIdx.length) loadChapter(bookCh + 1, 0); };
$('rdCh').onchange = e => loadChapter(+e.target.value, 0);
$('rdClose').onclick = () => $('reader').classList.add('hide');

/* ---------------- qualité ---------------- */
let QUAL = lsGet('qd-qual2') || 'auto', qualApplied = null, fpsAcc = { n: 0, t: 0, done: false };
function applyQual(q) {
  if (q === qualApplied) return; qualApplied = q; const light = q === 'light';
  renderer.setPixelRatio(Math.min(light ? 1.5 : 2, devicePixelRatio || 1)); resize();
  sunL.shadow.mapSize.set(light ? 1024 : 2048, light ? 1024 : 2048); if (sunL.shadow.map) { sunL.shadow.map.dispose(); sunL.shadow.map = null; }
  if (grassIM) grassIM.visible = !light; renderer.shadowMap.type = light ? T.PCFShadowMap : T.PCFSoftShadowMap;
  setQualBtn();
}
function setQualBtn() { const b = $('bQual'); if (b) { b.title = tr('Qualité') + ' : ' + tr(qualApplied === 'light' ? 'Légère' : 'Haute'); b.setAttribute('aria-pressed', String(qualApplied === 'light')); } }
$('bQual').onclick = () => { QUAL = qualApplied === 'light' ? 'high' : 'light'; lsSet('qd-qual2', QUAL); applyQual(QUAL); };
function autoQual(dt) { if (QUAL !== 'auto' || fpsAcc.done || !started) return; fpsAcc.n++; fpsAcc.t += dt; if (fpsAcc.t > 5) { fpsAcc.done = true; if (fpsAcc.n / fpsAcc.t < 22) applyQual('light'); } }
if (QUAL !== 'auto') applyQual(QUAL); else applyQual('high');

/* ---------------- déplacement libre ---------------- */
const SOLID = [...LOTS, ...HOUSES].map(b => [b.x - .3, b.y - .3, b.x + b.w + .3, b.y + b.d + .3]);
SOLID.push(...SOLIDX, ...STALLS.map(st => [st.x - .5, st.y - .8, st.x + .5, st.y + .8]), [GBOOK.x - .4, GBOOK.y - .4, GBOOK.x + .4, GBOOK.y + .4], [STAGE.x - .2, STAGE.y - .2, STAGE.x + STAGE.w + .2, STAGE.y + STAGE.d + .2], [PLAY.x - .9, PLAY.y - 1.1, PLAY.x + 3.2, PLAY.y + 2.4]);
function solidAt(x, y) {
  if (x < .3 || y < .3 || x > 47.7 || y > 47.7) return true;
  if (Math.hypot(x - FOUNT.x, y - FOUNT.y) < FOUNT.r + .35) return true;
  return SOLID.some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3]);
}
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
let lastDrag = 0;
const joy = { x: 0, y: 0, id: null };
{
  const base = $('joy'), knob = $('knob');
  const upd = e => { const r = base.getBoundingClientRect(), cx0 = r.left + r.width / 2, cy0 = r.top + r.height / 2, R0 = r.width / 2; let dx = (e.clientX - cx0) / R0, dy = (e.clientY - cy0) / R0; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } joy.x = dx; joy.y = dy; knob.style.transform = `translate(${dx * R0 * .55}px,${dy * R0 * .55}px)`; };
  base.addEventListener('pointerdown', e => { joy.id = e.pointerId; base.setPointerCapture(e.pointerId); upd(e); });
  base.addEventListener('pointermove', e => { if (e.pointerId === joy.id) upd(e); });
  const end = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; };
  base.addEventListener('pointerup', end); base.addEventListener('pointercancel', end);
}
function manualMove(dt) {
  let ix = 0, iz = 0;
  if (keys.has('z') || keys.has('w') || keys.has('arrowup')) iz += 1;
  if (keys.has('s') || keys.has('arrowdown')) iz -= 1;
  if (keys.has('q') || keys.has('a') || keys.has('arrowleft')) ix -= 1;
  if (keys.has('d') || keys.has('arrowright')) ix += 1;
  ix += joy.x; iz -= joy.y;
  let mag = Math.hypot(ix, iz); if (mag > 1) { ix /= mag; iz /= mag; mag = 1; }
  const can = started && !cine && $('lot').classList.contains('hide') && !BB.on && !HP.on && !CK.on && !DN.on && !RX.on && !GY.on && me.act !== 'gym';
  if (mag > .12 && can) {
    me.path = []; me.goal = null; marker = null;
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
    let vx = fx * iz + rx * ix, vz = fz * iz + rz * ix; const vm = Math.hypot(vx, vz) || 1; vx /= vm; vz /= vm;
    const run = keys.has('shift') || mag > .95 && joy.id !== null;
    const sp = (run ? 5.2 : 3.3) * mag * dt;
    const nx = me.x + vx * sp, ny = me.y + vz * sp;
    if (!solidAt(nx, me.y)) me.x = nx; if (!solidAt(me.x, ny)) me.y = ny;
    me.manual = true; me.moving = true; me.hidden = 0; me.act = 'walk'; me.phase += dt * (run ? 5.2 : 3.3) * 4.4 * mag; me.face = Math.atan2(vx, vz);
    cam.follow = true;
    if (performance.now() - lastDrag > 2500 && iz > -.3) cam.yaw += angDiff(me.face + Math.PI, cam.yaw) * Math.min(1, dt * 1.5 * mag);
  } else if (me.manual) { me.manual = false; me.moving = false; me.act = 'idle'; }
  if (!me.manual && me.path.length && me.moving && performance.now() - lastDrag > 2500 && !cine) cam.yaw += angDiff(me.face + Math.PI, cam.yaw) * Math.min(1, dt * .7);
}
/* bouton d'action près des lieux */
let nearAct = null, actT = 0;
function updateAct(dt) {
  if ((actT -= dt) > 0) return; actT = .15;
  const el = $('act'); let best = null, bd = 1e9;
  if (started && !cine && $('lot').classList.contains('hide') && !BB.on && !HP.on && !CK.on && !DN.on && !TOUR.on) {
    const cand = [...LOTS.map(b => ({ id: b.id, x: b.door.x, y: b.door.y, r: 1.8, name: lotName(b.id), verb: tr('Entrer') })),
      ...Object.entries(SPOTS).filter(([k]) => k !== 'livre').map(([k, sp]) => ({ id: k, x: sp.zone ? (sp.area[0] + sp.area[2]) / 2 : sp.x, y: sp.zone ? (sp.area[1] + sp.area[3]) / 2 : sp.y, r: sp.zone ? Math.max(sp.area[2] - sp.area[0], sp.area[3] - sp.area[1]) * .62 : k === 'terrain' ? 2.8 : 2.4, name: lotName(k), verb: tr(k === 'terrain' || k === 'arcade' ? 'Jouer' : k === 'scene' ? 'Danser' : 'Visiter') })),
      { id: 'livre', x: GBOOK.x, y: GBOOK.y, r: 1.6, name: tr("Livre d'or"), verb: tr('Signer') },
      { id: 'mohamed', x: mo.x, y: mo.y, r: 1.8, name: 'Mohamed', verb: tr('Parler à') }];
    for (const c of cand) { const d = Math.hypot(c.x - me.x, c.y - me.y); if (d < c.r && d < bd) { bd = d; best = c; } }
  }
  nearAct = best;
  if (best) { el.querySelector('b').textContent = best.verb + ' · ' + best.name; const kb = el.querySelector('kbd'); if (kb) kb.textContent = tr('Entrée'); el.classList.remove('hide'); } else el.classList.add('hide');
}
function doAct() {
  if (!nearAct) return; const id = nearAct.id;
  if (id === 'livre') openGuestbook(); else if (id === 'mohamed') talkTo(mo); else cineOpen(id);
}
$('act').onclick = doAct;
$('bTour').onclick = () => TOUR.on ? tourEnd(false) : tourStart();
if (matchMedia('(pointer: coarse)').matches) $('act').querySelector('kbd').remove();

/* ---------------- mini-jeu : lancers francs ---------------- */
let BB = { on: false };
const bbBall = new T.Mesh(G.ball, M('#e8701a', { roughness: .55 })); bbBall.castShadow = true; bbBall.visible = false; scene.add(bbBall);
const RIM = new T.Vector3(wx(COURT.x1 - .3) - .38, 3.05, wz(COURT.cy)), BOARDX = wx(COURT.x1 - .3) - .07, SHOOT = { x: COURT.x1 - 2.8, y: COURT.cy };
function bbStart() {
  Music.activity = 'terrain';
  hideLot(); BB = { on: true, phase: 'aim', shots: 0, made: 0, aim: 0, pow: 0, fly: null, streak: 0 };
  me.path = []; me.manual = false; me.x = SHOOT.x; me.y = SHOOT.y; me.face = me.rot = Math.PI / 2; me.act = 'hold'; me.hidden = 0;
  cam.follow = false; cine = { from: { x: camT.x, z: camT.z, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }, to: { x: wx(COURT.x1 - 1.7), z: RIM.z, yaw: nearAngle(cam.yaw, -Math.PI / 2 + .5), pitch: .24, dist: 7.6 }, t: 0, dur: 1 };
  document.body.classList.add('hp', 'mg'); $('bbUI').classList.remove('hide'); $('travel').classList.add('hide'); bbHud(); Music.blip(1);
}
function bbHud() {
  $('bbScore').textContent = `${tr('Paniers')} ${BB.made} / ${BB.shots} · ${tr('tir')} ${Math.min(BB.shots + 1, 10)}/10`;
  $('bbBtn').textContent = BB.phase === 'aim' ? tr('Viser') : BB.phase === 'power' ? tr('Tirer') : '…';
  $('bbBest').textContent = tr('Record') + ' : ' + (+(lsGet('qd-bb') || 0));
}
function bbPress() {
  if (!BB.on) return;
  if (BB.phase === 'aim') { BB.phase = 'power'; bbHud(); Music.blip(1); }
  else if (BB.phase === 'power') {
    BB.phase = 'fly'; bbHud();
    const S0 = new T.Vector3(wx(me.x) + .25, 2.2, wz(me.y)), Tt = 1.05, R0 = RIM.clone(); R0.x -= .07; R0.y += .1;
    const v = new T.Vector3((R0.x - S0.x) / Tt, (R0.y - S0.y) / Tt + 4.9 * Tt, (R0.z - S0.z) / Tt);
    const a = BB.aim * .08, cs = Math.cos(a), sn = Math.sin(a), hx = v.x * cs - v.z * sn, hz = v.x * sn + v.z * cs; v.x = hx; v.z = hz;
    v.multiplyScalar(1 + (BB.pow - .72) * .2);
    BB.fly = { p: S0, v, t: 0, scored: false, rim: false }; me.act = 'shoot'; setTimeout(() => { if (BB.on) me.act = 'idle'; }, 600);
  }
}
function bbStep(dt, t) {
  if (!BB.on) return;
  if (BB.phase === 'aim') BB.aim = Math.sin(t * 2.3);
  if (BB.phase === 'power') BB.pow = (Math.sin(t * 2.8 - Math.PI / 2) + 1) / 2;
  $('bbAimK').style.left = (50 + BB.aim * 46) + '%'; $('bbPowF').style.width = (BB.pow * 100) + '%';
  bbBall.visible = true;
  if (!BB.fly) { bbBall.position.set(wx(me.x) + .18, 2.25 + Math.sin(t * 3) * .02, wz(me.y)); return; }
  const F = BB.fly, n = 6, h = dt / n;
  for (let i = 0; i < n; i++) {
    const py = F.p.y; F.v.y -= 9.8 * h; F.p.addScaledVector(F.v, h);
    const dx = F.p.x - RIM.x, dz = F.p.z - RIM.z, L = Math.hypot(dx, dz) || 1e-4;
    const qx = RIM.x + dx / L * .23, qz = RIM.z + dz / L * .23, nx = F.p.x - qx, ny = F.p.y - RIM.y, nz = F.p.z - qz, d = Math.hypot(nx, ny, nz);
    if (d < .14) { const ux = nx / d, uy = ny / d, uz = nz / d, vn = F.v.x * ux + F.v.y * uy + F.v.z * uz; if (vn < 0) { F.v.x -= 1.55 * vn * ux; F.v.y -= 1.55 * vn * uy; F.v.z -= 1.55 * vn * uz; F.rim = true; } F.p.x = qx + ux * .14; F.p.y = RIM.y + uy * .14; F.p.z = qz + uz * .14; }
    if (F.p.x + .12 > BOARDX && F.v.x > 0 && Math.abs(F.p.z - RIM.z) < .9 && F.p.y > 2.95 && F.p.y < 4.1) { F.v.x *= -.55; F.p.x = BOARDX - .12; }
    if (!F.scored && py > RIM.y && F.p.y <= RIM.y && Math.hypot(F.p.x - RIM.x, F.p.z - RIM.z) < .2) { F.scored = true; bbScore(); }
    if (F.p.y < .12) { F.p.y = .12; F.v.y = -F.v.y * .6; F.v.x *= .8; F.v.z *= .8; }
  }
  F.t += dt; bbBall.position.copy(F.p); bbBall.rotation.x += dt * 8;
  if (F.t > 3) {
    BB.shots++; BB.fly = null;
    if (BB.shots >= 10) bbEnd(); else { BB.phase = 'aim'; me.act = 'hold'; bbHud(); }
  }
}
function bbScore() {
  BB.made++; BB.streak++; bbHud(); Music.blip(1); setTimeout(() => Music.blip(1), 120);
  toast(BB.fly && !BB.fly.rim ? tr('Panier parfait !') : tr('Panier !'));
  sims.filter(s => Math.hypot(s.x - me.x, s.y - me.y) < 7 && s.hidden <= 0).slice(0, 4).forEach(s => s.say({ text: pick([tr('Bravo !'), tr('Panier !'), tr('Quel tir !')]) }, 1.8));
  if (BB.made >= 3) quest('basket');
}
function bbEnd() {
  const best = Math.max(BB.made, +(lsGet('qd-bb') || 0)); lsSet('qd-bb', best);
  BB.phase = 'done'; bbBall.visible = false;
  showResult(tr('Lancers francs'), `${BB.made} / 10 ${tr('paniers')}`, `${tr('Record')} : ${best}`, bbStart, bbQuit);
}
function bbQuit() { document.body.classList.remove('hp', 'mg'); Music.activity = null; BB = { on: false }; bbBall.visible = false; $('bbUI').classList.add('hide'); $('result').classList.add('hide'); $('travel').classList.remove('hide'); me.act = 'idle'; cam.follow = true; cine = { from: { x: camT.x, z: camT.z, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }, to: { x: wx(me.x), z: wz(me.y), yaw: cam.yaw, pitch: .55, dist: 22 }, t: 0, dur: .8 }; }
$('bbBtn').onclick = bbPress; $('bbQuit').onclick = bbQuit;

/* ---------------- mini-jeu : danse rythmique ---------------- */
let DN = { on: false };
const LANEK = [['arrowleft', 'q', 'a'], ['arrowdown', 's'], ['arrowup', 'z', 'w'], ['arrowright', 'd']];
const clockNow = () => DN.el ? DN.el.currentTime : Music.ac ? Music.ac.currentTime : performance.now() / 1000;
let TOBINA = null;
async function dnStart() {
  hideLot(); Music.start(); Music.force = 'party';
  const info = Music.list.find(x => /tobina/i.test(x.src));
  let notes = [], el = null; const lanePick = (() => { let last = -1; return () => { let l; do { l = Math.floor(Math.random() * 4); } while (l === last && Math.random() < .6); last = l; return l; }; })();
  if (info && Music.ac) {
    try { if (!TOBINA) TOBINA = await (await fetch(info.beats)).json(); } catch { TOBINA = null; }
  }
  if (info && TOBINA && Music.ac) { // on danse sur « Tobina, Tobina », calé sur ses temps
    Music.danceTrack = true; Music.stopTrack(.25); Music.gapUntil = 0;
    const start = 29.5, from = 32, to = 73, bt = TOBINA.beats.filter(x => x >= from && x <= to);
    el = Music.playTrack(info, start); DN.el = el;
    bt.forEach((x, i) => { if (Math.random() < .78) notes.push({ t: x, l: lanePick(), hit: false, miss: false, el: null }); if (i < bt.length - 1 && i % 4 === 3 && Math.random() < .45) notes.push({ t: (x + bt[i + 1]) / 2, l: lanePick(), hit: false, miss: false, el: null }); });
  } else { // repli : la mélodie générée
    const spb = 60 / Music.MODES.party.bpm / 2;
    let T0; if (Music.ac) { Music.step = 0; Music.next = Music.ac.currentTime + .15; T0 = Music.next; } else T0 = clockNow() + .15;
    for (let n = 16; n < 16 + 160; n++) if (Math.random() < (n % 2 ? .18 : .7)) notes.push({ t: T0 + n * spb, l: lanePick(), hit: false, miss: false, el: null });
  }
  notes.sort((a, b) => a.t - b.t);
  DN = { on: true, el, notes, score: 0, combo: 0, max: 0, hits: 0, end: notes[notes.length - 1].t + 1.2 };
  party = 60; sims.forEach(s => { if (Math.random() < .7) { s.hidden = 0; s.think(); } });
  // le joueur danse face à la caméra, cadré à gauche de la piste (ou en haut sur téléphone)
  const Y = -Math.PI / 2 - .55, narrow = innerWidth < 760;
  me.path = []; me.manual = false; me.x = 41; me.y = 36.4; me.face = me.rot = Y; me.act = 'dance';
  const rx = Math.cos(Y), rz = -Math.sin(Y), off = narrow ? 0 : 2.2;
  cam.follow = false; camT.y = narrow ? -1.7 : -.3;
  cine = { from: { x: camT.x, z: camT.z, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }, to: { x: wx(me.x) + rx * off, z: wz(me.y) + rz * off, yaw: nearAngle(cam.yaw, Y), pitch: .18, dist: narrow ? 9 : 8.5 }, t: 0, dur: 1 };
  const lanes = $('dnLanes'); lanes.querySelectorAll('.note').forEach(n => n.remove());
  document.body.classList.add('mg'); $('dnUI').classList.remove('hide'); $('travel').classList.add('hide'); $('act').classList.add('hide'); dnHud(); dj.say({ text: info ? 'Tobina, tobina !' : tr('Suis le rythme !') }, 3);
}
function dnHud() { $('dnScore').textContent = `${DN.score} pts · combo ${DN.combo}`; }
function dnHit(l) {
  if (!DN.on) return; const now = clockNow();
  const rc = $('dnLanes').children[l]; rc.classList.remove('pr'); void rc.offsetWidth; rc.classList.add('pr');
  let best = null; for (const n of DN.notes) { if (n.l !== l || n.hit || n.miss) continue; const d = Math.abs(n.t - now); if (d < .17 && (!best || d < Math.abs(best.t - now))) best = n; }
  if (!best) { DN.combo = 0; dnFeed(tr('Raté'), '#ff6a6a'); dnHud(); return; }
  const d = Math.abs(best.t - now); best.hit = true; if (best.el) best.el.remove(); best.el = null; me.hit = { l, until: performance.now() / 1000 + .42 };
  const [pts, lab, col] = d < .06 ? [300, tr('Parfait !'), '#62e04a'] : d < .11 ? [150, tr('Bien'), '#ffcf4a'] : [60, 'OK', '#9fc6ff'];
  DN.combo++; DN.max = Math.max(DN.max, DN.combo); DN.hits++; DN.score += pts * (1 + Math.floor(DN.combo / 10) * .5); DN.score = Math.round(DN.score);
  dnFeed(lab + (DN.combo > 4 ? ' ×' + DN.combo : ''), col); dnHud();
  if (DN.combo >= 10) quest('dance');
  if (DN.combo % 10 === 0) sims.filter(s => s.act === 'dance').slice(0, 3).forEach(s => s.say({ icon: pick(['note', 'heart', 'star']) }, 1.5));
}
function dnFeed(txt, col) { const f = $('dnFeed'); f.textContent = txt; f.style.color = col; f.classList.remove('pop'); void f.offsetWidth; f.classList.add('pop'); }
function dnStep() {
  if (!DN.on) return; const now = clockNow(), lanes = $('dnLanes'), H = lanes.clientHeight - 56, lead = 1.5;
  for (const n of DN.notes) {
    if (n.hit || n.miss) continue;
    const dtn = n.t - now;
    if (dtn < -.17) { n.miss = true; if (n.el) n.el.remove(); n.el = null; DN.combo = 0; dnFeed(tr('Raté'), '#ff6a6a'); dnHud(); continue; }
    if (dtn > lead) continue;
    if (!n.el) { n.el = document.createElement('i'); n.el.className = 'note n' + n.l; n.el.textContent = '←↓↑→'[n.l]; lanes.children[n.l].append(n.el); }
    n.el.style.transform = `translateY(${H - dtn / lead * H}px)`;
  }
  if (now > DN.end) dnEnd();
}
function dnEnd() {
  dnStop();
  const acc = Math.round(DN.hits / DN.notes.length * 100), best = Math.max(DN.score, +(lsGet('qd-dn') || 0)); lsSet('qd-dn', best);
  DN.on = false;
  showResult(tr('Battle de danse'), `${DN.score} pts`, `${tr('Précision')} ${acc} % · combo max ${DN.max} · ${tr('Record')} : ${best}`, dnStart, dnQuit);
}
function dnStop() { document.body.classList.remove('mg'); DN.on = false; Music.force = null; Music.danceTrack = false; if (DN.el && Music.track && Music.track.el === DN.el) { Music.pos[Music.track.info.src] = 0; Music.stopTrack(1); } DN.el = null; camT.y = 0; }
function dnQuit() { dnStop(); $('dnUI').classList.add('hide'); $('result').classList.add('hide'); $('travel').classList.remove('hide'); me.act = 'idle'; cam.follow = true; cine = { from: { x: camT.x, z: camT.z, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }, to: { x: wx(me.x), z: wz(me.y), yaw: cam.yaw, pitch: .55, dist: 22 }, t: 0, dur: .8 }; }
[...$('dnLanes').children].forEach((el, i) => el.addEventListener('pointerdown', e => { e.preventDefault(); dnHit(i); }));
$('dnQuit').onclick = dnQuit;
function showResult(title, big, small0, again, quit) {
  $('resT').textContent = title; $('resB').textContent = big; $('resS').textContent = small0;
  $('result').classList.remove('hide'); $('resAgain').onclick = () => { $('result').classList.add('hide'); again(); }; $('resQuit').onclick = () => { $('result').classList.add('hide'); quit(); };
  $('resAgain').focus();
}
function toast(txt, icon) {
  const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = icon ? ICON_SVG[icon] || '' : ''; el.append(document.createTextNode(txt));
  $('toasts').append(el); setTimeout(() => el.classList.add('out'), 2600); setTimeout(() => el.remove(), 3200);
}

/* ---------------- basket : duel contre Mohamed et concours à 3 points ---------------- */
// Gestes de dribble et de tir : captures du CMU Graphics Lab (mocap.cs.cmu.edu), transférées sur nos personnages.
let HP = { on: false };
const HQ = { clips: null };
const H3 = 3.7, HX0 = wx(COURT.x0) + .5, HX1 = wx(COURT.x1) - .75, HZ0 = wz(COURT.y0) + .45, HZ1 = wz(COURT.y1) - .45, HTOP = RIM.x - 4.7;
const hpT = (fr, en) => LANG === 'en' ? en : fr;
const HLV = [ // Tranquille, Sérieux, En forme
  { sp: .8, trk: 3, sig: .13, jmp: .3, blk: .25, stl: .06, bite: .8, react: .5 },
  { sp: .92, trk: 5, sig: .085, jmp: .6, blk: .45, stl: .14, bite: .5, react: .38 },
  { sp: 1.02, trk: 8, sig: .055, jmp: .85, blk: .65, stl: .24, bite: .28, react: .28 }];
fetch('models/basket.json').then(r => r.json()).then(d => { HQ.raw = d.clips; }).catch(() => { });
// filets des deux paniers
const hpNets = [1, -1].map(s => {
  const X = s > 0 ? RIM.x : wx(COURT.x0 + .3) + .38, v = [], ring = (k, y) => { const r = lerp(.29, .17, k); return a => [Math.cos(a) * r, y, Math.sin(a) * r]; };
  for (let j = 0; j < 4; j++) { const A = ring(j / 4, -j * .11), B = ring((j + 1) / 4, -(j + 1) * .11); for (let i = 0; i < 12; i++) { const a = (i + (j % 2) * .5) / 12 * Math.PI * 2; v.push(...A(a), ...B(a + Math.PI / 12), ...A(a), ...B(a - Math.PI / 12)); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  const m = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#f6f6f6', transparent: true, opacity: .85 })); m.position.set(X, 3.04, RIM.z); scene.add(m); return m;
});
let hpNetT = 0;
const hpBalls = []; for (let i = 0; i < 9; i++) { const b = new T.Mesh(G.ball, M(i === 8 ? '#ffd23f' : '#e8701a', { roughness: .55 })); b.castShadow = true; b.visible = false; scene.add(b); hpBalls.push(b); }
const hpRack = new T.Group(); hpRack.visible = false; scene.add(hpRack);
hpRack.add(mesh(merge([box(.08, .8, .08, -.62, .4, 0, '#39424f'), box(.08, .8, .08, .62, .4, 0, '#39424f'), box(1.36, .05, .22, 0, .74, 0, '#5b6777')]), plasterMat));
const hpRB = [0, 1, 2, 3, 4].map(i => { const b = new T.Mesh(G.ball, M(i === 4 ? '#ffd23f' : '#e8701a', { roughness: .55 })); b.position.set(-.52 + i * .26, .89, 0); b.castShadow = true; hpRack.add(b); return b; });

/* --- animation : jambes, bras et tir mélangés --- */
function hpClips() {
  if (HQ.clips) return HQ.clips; const low = tr => /^(root|pelvis|thigh|calf|foot|ball)/.test(tr.name), c = {};
  for (const [k, n] of [['idle', 'Idle_Loop'], ['walk', 'Walk_Loop'], ['jog', 'Jog_Fwd_Loop'], ['low', 'Crouch_Idle_Loop'], ['dance', 'Dance_Loop']]) { const s = Q.clips[n]; c['L_' + k] = new T.AnimationClip('L_' + k, s.duration, s.tracks.filter(low)); c['U_' + k] = new T.AnimationClip('U_' + k, s.duration, s.tracks.filter(x => !low(x))); }
  for (const r of HQ.raw) {
    const tm = new Float32Array(r.n).map((_, i) => i / r.fps), tr = Object.entries(r.q).map(([b, q]) => new T.QuaternionKeyframeTrack(b + '.quaternion', tm, new Float32Array(q)));
    if (r.p) tr.push(new T.VectorKeyframeTrack('pelvis.position', tm, new Float32Array(r.p)));
    c[r.name] = new T.AnimationClip(r.name, (r.n - 1) / r.fps, tr); if (r.rel) { HQ.rel = r.rel[0]; HQ.cat = r.cat[0]; }
  }
  return (HQ.clips = c);
}
function hpEnter(av) {
  if (!av.q || !HQ.raw) return; const c = hpClips(); av.mixer.stopAllAction(); av.cur = null; av.hp = { mixer: av.mixer, a: {}, arm: 0 };
  for (const k in c) { const a = av.mixer.clipAction(c[k]); a.reset().play(); a.setEffectiveWeight(k === 'L_idle' || k === 'U_idle' ? 1 : 0); av.hp.a[k] = a; } av.hp.a.bbShoot.paused = true;
}
function hpLeave(av) { if (av && av.hp) { av.mixer.stopAllAction(); av.cur = null; av.hp = null; } }
function hpAim(B, sd, up, lo, w, ry) {
  const s = sd > 0 ? '_l' : '_r', ua = B['upperarm' + s], la = B['lowerarm' + s], hd = B['hand' + s]; if (!ua || w < .02) return;
  const R = v => _dir(v[0] * sd, v[1], v[2]).applyAxisAngle(_dir(0, 1, 0), ry);
  const q0 = ua.quaternion.clone(); aimBone(ua, la, R(up)); ua.quaternion.copy(q0.slerp(ua.quaternion, w));
  const q1 = la.quaternion.clone(); aimBone(la, hd, R(lo)); la.quaternion.copy(q1.slerp(la.quaternion, w));
}
function animateHoop(av, s, dt) {
  const P = s.hp; if (!av.hp || av.hp.mixer !== av.mixer) hpEnter(av); if (!av.hp) return;
  const A = av.hp.a, v = Math.hypot(P.vx, P.vz), d = dt * (HP.ts ?? 1), W = {};
  const back = P.vx * Math.sin(s.rot) + P.vz * Math.cos(s.rot) < -.3 ? -1 : 1;
  const L = P.joy > 0 ? 'dance' : v < .35 ? (P.def ? 'low' : 'idle') : v < 2.1 ? 'walk' : 'jog', full = P.sh || P.fol > 0 || P.fake > 0 || P.dk ? 1 : 0;
  A.L_walk.timeScale = back * clamp(v / 1.4, .7, 1.7); A.L_jog.timeScale = back * clamp(v / 3.2, .75, 1.5); A.U_walk.timeScale = A.L_walk.timeScale; A.U_jog.timeScale = A.L_jog.timeScale;
  A.bbDrib.timeScale = 1 + clamp(v / 9, 0, .45);
  W.bbShoot = full; if (L === 'low') { W.L_low = .4 * (1 - full); W.L_idle = .6 * (1 - full); } else W['L_' + L] = 1 - full; W[P.ball && !(P.joy > 0) ? 'bbDrib' : 'U_' + (L === 'low' ? 'idle' : L)] = 1 - full;
  const k = Math.min(1, d * (full ? 16 : 9)); let sl = 0, su = 0; const nw = {};
  for (const n in A) { const w = lerp(A[n].getEffectiveWeight(), W[n] || 0, k); nw[n] = w; if (n === 'bbShoot') { sl += w; su += w; } else if (n[0] === 'L') sl += w; else su += w; }
  for (const n in A) A[n].setEffectiveWeight(nw[n] / ((n === 'bbShoot' ? Math.max(sl, su) : n[0] === 'L' ? sl : su) || 1));
  // temps du geste de tir : montée pendant la charge, puis détente
  if (P.sh) A.bbShoot.time = lerp(17, 38, clamp(P.sh.c / .75, 0, 1)) / 30; else if (P.fol > 0) A.bbShoot.time = clamp(47 + (.62 - P.fol) * 30, 38, 66) / 30; else if (P.fake > 0) A.bbShoot.time = lerp(17, 34, Math.sin(clamp(P.fake / .34, 0, 1) * Math.PI)) / 30; else if (P.dk) A.bbShoot.time = 45 / 30;
  av.inner.rotation.set(0, 0, 0); av.inner.position.set(0, 0, 0); av.mixer.update(d);
  const g = P.y > .12 && !P.ball && !P.dk && !P.fol, aw = P.def && !full && !(P.joy > 0) ? 1 : 0; av.hp.arm = lerp(av.hp.arm, aw || g ? 1 : 0, Math.min(1, d * 10));
  if (av.hp.arm > .02) { av.inner.updateMatrixWorld(true); const u = g ? [.2, 1, .25] : [.8, .02, .5], l = g ? [.05, 1, .2] : [.42, .62, .6]; for (const sd of [1, -1]) hpAim(av.bones, sd, u, l, av.hp.arm, s.rot); }
  if (P.dk) { av.inner.updateMatrixWorld(true); hpAim(av.bones, -1, [.1, 1, .45], [.02, .85, .6], 1, s.rot); hpAim(av.bones, 1, [.7, .1, .3], [.5, .5, .4], 1, s.rot); }
}
/* --- sons --- */
function hpSnd(k) {
  if (!Music.ac || !Music.on) return; const t = Music.ac.currentTime + .005;
  if (k === 'bounce') { Music.noise(t, .07, 'lowpass', 240, .3); Music.noise(t, .03, 'bandpass', 900, .05); }
  else if (k === 'net') Music.noise(t, .24, 'highpass', 3200, .1);
  else if (k === 'rim') { Music.noise(t, .06, 'bandpass', 760, .22, 8); Music.noise(t, .16, 'bandpass', 1500, .08, 12); }
  else if (k === 'shoe') Music.noise(t, .06, 'bandpass', 2600, .05, 6);
  else if (k === 'hit') Music.noise(t, .09, 'lowpass', 500, .3);
  else if (k === 'crowd') { for (let i = 0; i < 9; i++) Music.clap(t + i * .13 + Math.random() * .05, .05); Music.noise(t, 1.3, 'bandpass', 900, .06, .8); }
}
/* --- ballon --- */
const hpW = new T.Vector3(), hpW2 = new T.Vector3();
function hpHand(P, side, out) { const b = P.s.av.bones && P.s.av.bones['hand_' + side]; if (b) b.getWorldPosition(out); else out.set(P.x + Math.sin(P.s.rot + (side === 'r' ? -.9 : .9)) * .4, 1.15 + P.y, P.z + Math.cos(P.s.rot + (side === 'r' ? -.9 : .9)) * .4); return out; }
function hpHeld(P, pos) { // position du ballon tenu ou dribblé ; rend vrai si le ballon est loin de la main
  const fx = Math.sin(P.s.rot), fz = Math.cos(P.s.rot);
  if (P.dk) { hpHand(P, 'r', hpW); pos.set(hpW.x + fx * .12, hpW.y + .14, hpW.z + fz * .12); return false; }
  if (P.sh || P.fake > 0 || HP.mode === 'three') { hpHand(P, 'r', hpW); hpHand(P, 'l', hpW2); pos.copy(hpW).add(hpW2).multiplyScalar(.5); pos.x += fx * .12; pos.z += fz * .12; pos.y += .12; return false; }
  hpHand(P, 'r', hpW); const a = P.s.av.hp && P.s.av.hp.a.bbDrib, t = a ? a.time : (performance.now() / 1000) % .9, u = (t - (HQ.rel || .07)) / ((HQ.cat || .47) - (HQ.rel || .07));
  const top = hpW.y - .13; let y = top, free = u > 0 && u < 1; if (free) y = .13 + (top - .13) * Math.pow(Math.abs(1 - 2 * u), .9);
  if (free && u > .5 && !(P.lu > .5)) hpSnd('bounce'); P.lu = free ? u : 0;
  pos.set(hpW.x + fx * .14, y, hpW.z + fz * .14); return free && u > .15 && u < .85;
}
function hpPhys(F, dt) { // vol, cercle, planche, sol ; F.ev reçoit ce qui s'est passé
  const n = 6, h = dt / n;
  for (let i = 0; i < n; i++) {
    const py = F.p.y; F.v.y -= 9.8 * h; F.p.addScaledVector(F.v, h);
    const dx = F.p.x - RIM.x, dz = F.p.z - RIM.z, L = Math.hypot(dx, dz) || 1e-4, qx = RIM.x + dx / L * .3, qz = RIM.z + dz / L * .3, nx = F.p.x - qx, ny = F.p.y - RIM.y, nz = F.p.z - qz, d = Math.hypot(nx, ny, nz);
    if (d < .15 && !F.scored) { const ux = nx / d, uy = ny / d, uz = nz / d, vn = F.v.x * ux + F.v.y * uy + F.v.z * uz; if (vn < 0) { F.v.x -= 1.5 * vn * ux; F.v.y -= 1.5 * vn * uy; F.v.z -= 1.5 * vn * uz; if (!F.rt || F.t - F.rt > .12) hpSnd('rim'); F.rt = F.t; F.rim = true; } F.p.x = qx + ux * .15; F.p.y = RIM.y + uy * .15; F.p.z = qz + uz * .15; }
    if (F.p.x + .13 > BOARDX && F.p.x < BOARDX + .1 && F.v.x > 0 && Math.abs(F.p.z - RIM.z) < .95 && F.p.y > 2.9 && F.p.y < 4.1) { F.v.x *= -.5; F.p.x = BOARDX - .13; F.rim = true; hpSnd('hit'); }
    if (!F.scored && py > RIM.y && F.p.y <= RIM.y && Math.hypot(F.p.x - RIM.x, F.p.z - RIM.z) < .24) { F.scored = true; F.v.x *= .25; F.v.z *= .25; F.v.y *= .55; hpNetT = .45; hpSnd('net'); }
    if (F.p.y < .13) { if (F.v.y < -1) hpSnd('bounce'); F.p.y = .13; F.v.y = -F.v.y * .62; F.v.x *= .82; F.v.z *= .82; F.hit = true; }
    if (F.p.x < HX0 - .6 && F.v.x < 0 || F.p.x > HX1 + 1.1 && F.v.x > 0) F.v.x *= -.6; if (F.p.z < HZ0 - .5 && F.v.z < 0 || F.p.z > HZ1 + .5 && F.v.z > 0) F.v.z *= -.6;
  }
  F.t += dt;
}
const hpDist = P => Math.hypot(P.x - RIM.x, P.z - RIM.z);
function hpLaunch(P, S0, e) { // e : erreur du geste (0 = parfait)
  const R0 = RIM.clone(); R0.y += .08; const d = Math.hypot(R0.x - S0.x, R0.z - S0.z), Tt = .74 + .075 * d;
  const v = new T.Vector3((R0.x - S0.x) / Tt, (R0.y - S0.y) / Tt + 4.9 * Tt, (R0.z - S0.z) / Tt); v.multiplyScalar(1 + e * .2);
  if (e) { const a = e * (Math.random() - .5) * .3, c = Math.cos(a), n = Math.sin(a), x = v.x * c - v.z * n; v.z = v.x * n + v.z * c; v.x = x; }
  return { p: S0.clone(), v, t: 0, scored: false, rim: false, by: P, pts: hpDist(P) > H3 - .08 ? 3 : 2, e };
}
/* --- joueurs --- */
const hpP = s => ({ s, x: 0, z: 0, vx: 0, vz: 0, y: 0, vy: 0, stun: 0, cd: 0, fake: 0, fol: 0, joy: 0, burst: 0, sh: null, dk: null, ball: false, def: false });
function hpPlace(P, x, z, face) { Object.assign(P, { x, z, vx: 0, vz: 0, y: 0, vy: 0, stun: 0, fake: 0, fol: 0, burst: 0, sh: null, dk: null }); if (face !== undefined) P.s.face = face; hpSync(P); }
function hpSync(P) { P.s.x = P.x / S + CTR; P.s.y = P.z / S + CTR; P.s.yOff = P.y; }
const hpFace = (P, x, z) => { P.s.face = Math.atan2(x - P.x, z - P.z); };
const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.0;
function hpStart(mode, lv) {
  if (!Q.ready || !HQ.raw) { toast(hpT('Le terrain se prépare, réessaie dans un instant', 'The court is getting ready, try again in a moment')); return; }
  if (HP.on) hpQuit(true); if (TOUR.on) tourEnd(false);
  Music.activity = 'terrain'; hideLot(); cine = null; marker = null; me.path = []; me.goal = null; me.manual = true; me.act = 'idle'; me.hidden = 0; keys.clear();
  HP = { on: true, mode, lv: lv || 0, L: HLV[lv || 0], ts: 1, a: false, me: hpP(me), fl: [], back: { x: me.x, y: me.y }, phase: 'intro', pt: 0 }; me.hp = HP.me;
  document.body.classList.add('hp'); $('hpUI').classList.remove('hide'); $('hpUI').dataset.mode = mode; $('travel').classList.add('hide'); $('act').classList.add('hide'); cam.follow = false;
  me.bubble = mo.bubble = null; hpEnter(me.av); hpCrowd(mode); hoopW.visible = hpNets[1].visible = false;
  if (mode === 'three') { HP.spot = 0; HP.left = 5; HP.pts = 0; HP.time = 45; HP.made = 0; hpSpot(true); }
  else { mo.path = []; mo.goal = null; mo.manual = true; mo.hidden = 0; mo.act = 'idle'; mo.chatWith = null; HP.mo = hpP(mo); mo.hp = HP.mo; hpEnter(mo.av); HP.sc = [0, 0]; HP.off = HP.me; hpCheck(HP.me); }
  const touch = matchMedia('(pointer: coarse)').matches;
  $('hpTip').textContent = mode === 'three' ? (touch ? hpT('Maintiens « Tirer », relâche dans le vert. Le ballon doré compte double.', 'Hold “Shoot”, release in the green. The gold ball counts double.') : hpT('Maintiens Espace, relâche dans le vert. Le ballon doré compte double.', 'Hold Space, release in the green. The gold ball counts double.'))
    : (touch ? hpT('Joystick pour courir. Maintiens « Tirer », relâche dans le vert. Fonce au panier pour dunker !', 'Joystick to run. Hold “Shoot”, release in the green. Drive to the rim to dunk!') : hpT('Flèches ou ZQSD pour courir · Espace : tirer ou contrer · E : feinte ou vol. Fonce au panier pour dunker !', 'Arrows or WASD to run · Space: shoot or block · E: fake or steal. Drive to the rim to dunk!'));
  $('hpTip').classList.remove('hide'); HP.tip = 7; hpHud();
}
function hpCrowd(mode) {
  const list = sims.slice().sort((a, b) => Math.hypot(a.x - COURT.cx, a.y - COURT.cy) - Math.hypot(b.x - COURT.cx, b.y - COURT.cy)).slice(0, 8); HP.crowd = list;
  list.forEach((s, i) => { s.path = []; s.goal = null; s.chatWith = null; s.hidden = 0; s.yOff = 0; s.manual = true; s.moving = false; const top = i % 2; s.x = COURT.cx - .1 + (i >> 1) * .72; s.y = top ? COURT.y0 - .4 : COURT.y1 + .4; s.face = s.rot = top ? 0 : Math.PI; if (mode === 'three') { s.x = COURT.x1 + .55 + (i % 2) * .3; s.y = COURT.y0 + .35 + (i + (i > 3 ? 1.1 : 0)) * .37; s.face = s.rot = -Math.PI / 2; } s.act = 'idle'; s.bubble = null; });
  sims.forEach(s => { if (!list.includes(s) && s.x > COURT.x0 - .3 && s.x < COURT.x1 + .3 && s.y > COURT.y0 - .3 && s.y < COURT.y1 + .3) { s.path = []; s.hidden = 6; s.act = 'in'; } });
}
function hpCheer(big) { hpSnd('crowd'); HP.crowd.forEach(s => { if (Math.random() < (big ? .95 : .6)) { s.act = Math.random() < .5 ? 'dance' : 'wave'; s.ch = big ? 3.2 : 1.8; } }); const s = pick(HP.crowd); if (s) s.say({ text: pick(big ? [hpT('Quel dunk !', 'What a dunk!'), hpT('Incroyable !', 'Unbelievable!')] : [tr('Bravo !'), tr('Quel tir !'), tr('Panier !')]) }, 1.8); }
function hpMsg(txt, sub, ms = 1300) { const el = $('hpMsg'); el.innerHTML = ''; const b = document.createElement('b'); b.textContent = txt; el.append(b); if (sub) { const i = document.createElement('span'); i.textContent = sub; el.append(i); } el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); clearTimeout(HP.mt); HP.mt = setTimeout(() => el.classList.remove('go'), ms); }
function hpHud() {
  if (HP.mode === 'three') { $('hpSc').innerHTML = `<b>${HP.pts}</b><small>pts</small>`; $('hpClk').textContent = Math.max(0, Math.ceil(HP.time)) + ' s'; $('hpA').textContent = tr('Tirer'); return; }
  const off = HP.off === HP.me; $('hpSc').innerHTML = `<small>${hpT('Toi', 'You')}</small><b>${HP.sc[0]}</b><i>–</i><b>${HP.sc[1]}</b><small>Mohamed</small>`;
  $('hpClk').textContent = HP.phase === 'play' && HP.off.ball ? Math.max(0, Math.ceil(HP.clk)) : ''; $('hpA').textContent = off ? tr('Tirer') : hpT('Contrer', 'Block'); $('hpB').textContent = off ? hpT('Feinte', 'Fake') : hpT('Voler', 'Steal'); $('hpUI').classList.toggle('def', !off);
}
function hpQuit(silent) {
  if (!HP.on) return; clearTimeout(HP.mt); Music.activity = null; HP.on = false; HP.ts = 1; for (const s of [me, mo]) { if (s.hp) { hpLeave(s.av); s.hp = null; s.yOff = 0; s.act = 'idle'; s.timer = 2; s.moving = false; s.manual = false; } }
  (HP.crowd || []).forEach(s => { s.manual = false; s.act = 'idle'; s.timer = 1 + Math.random() * 5; });
  hpBalls.forEach(b => b.visible = false); hpRack.visible = false; hoopW.visible = hpNets[1].visible = true; $('hpUI').classList.add('hide'); $('hpMeter').classList.add('hide'); $('hpMsg').classList.remove('go'); $('result').classList.add('hide'); document.body.classList.remove('hp'); $('travel').classList.remove('hide');
  me.x = COURT.x0 - .6; me.y = COURT.cy; if (solidAt(me.x, me.y)) { me.x = COURT.x0 + .4; } camT.y = 0;
  if (!silent) { cam.follow = true; cine = { from: { x: camT.x, z: camT.z, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }, to: { x: wx(me.x), z: wz(me.y), yaw: cam.yaw, pitch: .5, dist: 20 }, t: 0, dur: .8 }; }
}
/* --- concours à 3 points --- */
const HSPOT = [-62, -31, 0, 31, 62].map(a => { const r = 4.02, t = a * Math.PI / 180; return { x: RIM.x - Math.cos(t) * r, z: RIM.z + Math.sin(t) * r, a: t }; });
function hpSpot(first) {
  const s = HSPOT[HP.spot], P = HP.me; HP.left = 5;
  if (first) hpPlace(P, s.x, s.z, Math.atan2(RIM.x - s.x, RIM.z - s.z)), me.rot = me.face, P.ball = true, HP.phase = 'aim';
  else { HP.phase = 'run'; P.ball = false; hpSnd('shoe'); }
  const tx = Math.cos(s.a - Math.PI / 2), tz = -Math.sin(s.a - Math.PI / 2); hpRack.position.set(s.x + Math.sin(s.a) * 0 - Math.cos(s.a) * .35 + Math.sin(s.a) * .9, 0, s.z + Math.sin(s.a) * .35 + Math.cos(s.a) * .9); hpRack.rotation.y = s.a; hpRack.visible = true; hpRB.forEach(b => b.visible = true);
}
function hpThree(dt) {
  const P = HP.me;
  if (HP.phase === 'aim' || HP.phase === 'run' || HP.phase === 'next') { const o = Math.ceil(HP.time); HP.time -= dt; if (Math.ceil(HP.time) !== o) { hpHud(); if (HP.time < 5.5 && HP.time > 0) Music.blip(1); } if (HP.time <= 0 && !P.sh) { HP.phase = 'last'; HP.pt = 0; P.ball = false; hpMsg(hpT('Temps !', 'Time!')); } }
  if (HP.phase === 'run') { const s = HSPOT[HP.spot], dx = s.x - P.x, dz = s.z - P.z, d = Math.hypot(dx, dz), st = 4.4 * dt; if (d <= st) { P.x = s.x; P.z = s.z; P.vx = P.vz = 0; P.ball = true; HP.phase = 'aim'; hpFace(P, RIM.x, RIM.z); } else { P.vx = dx / d * 4.4; P.vz = dz / d * 4.4; P.x += P.vx * dt; P.z += P.vz * dt; hpFace(P, s.x, s.z); } }
  if (HP.phase === 'next' && (HP.pt -= dt) <= 0) { if (HP.left > 0) { P.ball = true; HP.phase = 'aim'; } else if (HP.spot < 4) { HP.spot++; hpSpot(); } else { HP.phase = 'last'; HP.pt = 0; P.ball = false; } }
  if (HP.phase === 'aim' && HP.a && !P.sh && P.fol <= .25) P.sh = { c: 0 };
  if (P.sh) { P.sh.c += dt / .85; if (!HP.a || P.sh.c > 1.1) { const g = .055; hpRelease(P, P.sh.c - .75, g); HP.left--; hpRB[4 - HP.left].visible = false; const F = HP.fl[HP.fl.length - 1]; F.gold = HP.left === 0; F.pts = F.gold ? 2 : 1; HP.phase = 'next'; HP.pt = .55; P.ball = false; } }
  P.fol = Math.max(0, P.fol - dt);
  if (HP.phase === 'last') { HP.pt += dt; if (!HP.fl.some(F => !F.done) || HP.pt > 3.5) { HP.phase = 'done'; const best = Math.max(HP.pts, +(lsGet('qd-hp3') || 0)); lsSet('qd-hp3', best); if (HP.made >= 3) quest('basket'); const lv = HP.pts >= 24 ? hpT('Légende du quartier !', 'Neighbourhood legend!') : HP.pts >= 16 ? hpT('Quelle adresse !', 'What a shooter!') : HP.pts >= 8 ? hpT('Bien joué !', 'Well played!') : hpT('Encore un essai ?', 'One more try?'); showResult(hpT('Concours à 3 points', '3-point contest'), HP.pts + ' / 30', `${lv} · ${tr('Record')} : ${best}`, () => hpStart('three'), () => hpQuit()); } }
}
function hpRelease(P, e, g) {
  const S0 = new T.Vector3(); hpHeld(P, S0); S0.y = Math.max(S0.y, 1.95 + P.y); const early = e < 0; P.sh = null; P.fol = .62; P.ball = false;
  const ok = Math.abs(e) <= g; if (ok) e = 0; else e = Math.sign(e) * Math.min(.36, Math.abs(e) - g + .1); const F = hpLaunch(P, S0, e); HP.fl.push(F); if (HP.fl.length > 8) HP.fl.shift();
  if (P === HP.me) { const m = $('hpGrade'); m.textContent = ok ? tr('Parfait !') : early ? hpT('Trop court', 'Too soon') : hpT('Trop long', 'Too late'); m.className = ok ? 'ok' : 'ko'; HP.gr = .9; }
  return F;
}
/* --- duel --- */
function hpCheck(att) { // remise en jeu
  const D = att === HP.me ? HP.mo : HP.me; HP.off = att; HP.fl = []; att.ball = true; att.def = false; D.ball = false; D.def = true; att.joy = D.joy = 0;
  hpPlace(att, HTOP, RIM.z, Math.PI / 2); hpPlace(D, HTOP + 1.7, RIM.z, -Math.PI / 2); HP.phase = 'check'; HP.pt = 1.1; HP.clk = 14; HP.ts = 1; HP.ai = { t: .3, tx: HTOP + .5, tz: RIM.z, n: 0, lx: att.x, lz: att.z, st: 1, jumped: false };
  hpMsg(att === HP.me ? hpT('À toi !', 'Your ball!') : hpT('Défends !', 'Defend!'), '', 1000); hpHud();
}
function hpMove(P, ix, iz, sp, dt) {
  if (P.stun > 0) { ix = iz = 0; } if (P.burst > 0) { P.burst -= dt; ix = P.bx; iz = P.bz; sp = 6.6; }
  const D = P === HP.me ? HP.mo : HP.me, dx = D.x - P.x, dz = D.z - P.z, d = Math.hypot(dx, dz) || 1; if (d < .95 && Math.abs(D.y - P.y) < .5 && !P.dk) { const into = (ix * dx + iz * dz) / d; if (into > 0) { ix -= dx / d * into * .85; iz -= dz / d * into * .85; } }
  const k = Math.min(1, dt * (P.y > .02 ? 1.5 : 10)); P.vx = lerp(P.vx, ix * sp, k); P.vz = lerp(P.vz, iz * sp, k); P.x += P.vx * dt; P.z += P.vz * dt;
  P.x = clamp(P.x, HX0, HX1); P.z = clamp(P.z, HZ0, HZ1);
  if (P.y > 0 || P.vy > 0) { P.vy -= 13 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; hpSnd('shoe'); } }
  P.stun = Math.max(0, P.stun - dt); P.cd = Math.max(0, P.cd - dt); P.fake = Math.max(0, P.fake - dt); P.fol = Math.max(0, P.fol - dt); P.joy = Math.max(0, P.joy - dt);
}
function hpJump(P) { if (P.y > 0 || P.stun > 0 || P.sh || P.dk) return; P.vy = 4.3; P.y = .01; P.air = 0; hpSnd('shoe'); }
function hpAct(P) { // feinte ou vol
  const D = P === HP.me ? HP.mo : HP.me, ai = P === HP.me ? HP.L : null; if (P.stun > 0 || P.cd > 0 || P.dk || HP.phase !== 'play') return;
  if (P.ball) {
    if (P.sh) { P.sh = null; P.fake = .34; P.cd = .5; return; }
    const v = Math.hypot(P.vx, P.vz); let bx = P.vx / (v || 1), bz = P.vz / (v || 1); if (v < .5) { bx = .35; bz = Math.random() < .5 ? .93 : -.93; } else if (Math.abs(bz) < .3) { bz = (P.z > D.z ? 1 : -1) * .75; bx *= .65; }
    P.bx = bx; P.bz = bz; P.burst = .24; P.cd = 1.5; hpSnd('shoe'); const near = Math.hypot(P.x - D.x, P.z - D.z) < 2;
    if (near && Math.random() < (ai ? ai.bite : .25)) { D.stun = ai ? .6 : .3; if (P === HP.me) { hpMsg(hpT('Passé !', 'Broke him!'), '', 700); } }
  } else if (HP.off !== P && HP.off.ball) {
    P.cd = .8; const d = Math.hypot(P.x - HP.off.x, P.z - HP.off.z), O = HP.off, pr = P === HP.me ? (O.free ? .6 : .22) : (O.free ? .8 : .35);
    if (d < 1.4 && !O.dk && !(O.sh && O.sh.c > .5) && Math.random() < pr) { hpSnd('hit'); hpMsg(P === HP.me ? hpT('Volé !', 'Stolen!') : hpT('Il te l’a pris !', 'He stole it!')); O.ball = false; O.sh = null; P.ball = true; HP.phase = 'turn'; HP.pt = .9; HP.nx = P; if (P === HP.me) hpCheer(); } else P.stun = P === HP.me ? .45 : .55;
  }
}
function hpShootStart(P) {
  if (P.sh || P.dk || P.stun > 0 || P.fol > 0 || P.y > 0 || !P.ball) return; const d = hpDist(P), tx = (RIM.x - P.x) / d, tz = (RIM.z - P.z) / d;
  if (d < 2.7 && d > .7 && P.vx * tx + P.vz * tz > 1.5 && P.x < RIM.x) { P.dk = { t: 0, x: P.x, z: P.z }; P.burst = 0; hpFace(P, RIM.x, RIM.z); hpSnd('shoe'); return; }
  P.sh = { c: 0 }; hpFace(P, RIM.x, RIM.z);
}
function hpBlocked(P) { // le défenseur est-il en l'air au bon endroit ?
  const D = P === HP.me ? HP.mo : HP.me; if (D.y < .16) return false; const dx = D.x - P.x, dz = D.z - P.z, d = Math.hypot(dx, dz), r = hpDist(P) || 1; if (d > 1.45 || (dx * (RIM.x - P.x) + dz * (RIM.z - P.z)) / (d * r) < .25) return false;
  return Math.random() < (D === HP.me ? .85 : HP.L.blk);
}
function hpSwat(P, S0) { const D = P === HP.me ? HP.mo : HP.me, a = Math.atan2(P.x - D.x, P.z - D.z) + (Math.random() - .5); P.sh = null; P.dk = null; P.ball = false; P.fol = .4; HP.phase = 'fly'; HP.pt = 0; HP.fl.push({ p: S0.clone(), v: new T.Vector3(Math.sin(a) * 4, 2.5, Math.cos(a) * 4), t: 0, scored: false, by: P, pts: 2, hit: true }); hpSnd('hit'); hpMsg(D === HP.me ? hpT('Contré !', 'Blocked!') : hpT('Contré par Mohamed !', 'Blocked by Mohamed!')); if (D === HP.me) hpCheer(); }
function hpScore(P, pts, dunk) {
  if (HP.phase === 'scored' || HP.phase === 'over') return; const i = P === HP.me ? 0 : 1; HP.sc[i] += pts; HP.phase = 'scored'; HP.pt = 1.7; P.joy = 1.5; hpCheer(dunk || i === 0 && pts === 3); if (i === 0) { HP.mine = (HP.mine || 0) + 1; if (HP.mine >= 3) quest('basket'); }
  hpMsg(dunk ? 'DUNK !' : pts === 3 ? hpT('3 points !', 'Three!') : tr('Panier !'), i ? hpT('pour Mohamed', 'for Mohamed') : hpT('pour toi', 'for you')); HP.nx = P === HP.me ? HP.mo : HP.me; hpHud();
  if (Math.random() < .6) mo.say({ text: i ? pick([hpT('Trop facile !', 'Too easy!'), hpT('Tu m’as laissé seul !', 'You left me open!'), hpT('Allez, à toi.', 'Go on, your turn.')]) : pick([hpT('Bien joué !', 'Nice one!'), hpT('Je ne l’ai pas vu venir…', 'Didn’t see that coming…'), hpT('D’accord, je m’y mets.', 'OK, now I’m serious.')]) }, 2);
}
function hpAI(dt) {
  const M0 = HP.mo, H = HP.me, L = HP.L, A = HP.ai; let ix = 0, iz = 0;
  if (M0.ball) { // attaque
    const d = hpDist(M0), gap = Math.hypot(M0.x - H.x, M0.z - H.z); A.t -= dt;
    if (M0.sh) { if (M0.sh.c >= .75) { let e = gauss() * L.sig * 1.9 + (Math.random() < .5 ? 1 : -1) * (gap < 1.5 && H.y > .1 ? .11 : gap < 1.1 ? .05 : 0); hpTry(M0, e, .05); } return [0, 0]; }
    if (A.t <= 0) {
      A.n++; const open = gap > 1.7 || H.stun > 0 || (H.x < M0.x - .3), late = HP.clk < 4 || A.n > 5;
      if (A.n > 1 && d < 5 && (late || (open && d < 4.6 && Math.random() < .75) || Math.random() < .12)) { if (d < 2.7 || (open && Math.random() < .6)) { A.rush = 1.3; A.t = 1.3; } else { M0.vx *= .3; M0.vz *= .3; hpShootStart(M0); A.t = 1; } }
      else { A.t = .45 + Math.random() * .55; const r = Math.random(); A.rush = 0; if (r < .4) { A.rush = A.t; } else { A.tx = clamp(M0.x + (Math.random() - .25) * 2.4, HTOP - .8, RIM.x - 1.6); A.tz = clamp(RIM.z + (Math.random() - .5) * 6, HZ0 + .3, HZ1 - .3); } if (gap < 1.7 && Math.random() < .4) hpAct(M0); }
    }
    if (A.rush > 0) { A.rush -= dt; A.tx = RIM.x - .6; A.tz = RIM.z + (M0.z > H.z ? .7 : -.7) * clamp(d - 1.6, 0, 1.6); if (d < 2.4 && !M0.dk) { const s0 = !!M0.sh; hpShootStart(M0); if (M0.dk || M0.sh) A.rush = 0; } }
    const dx = A.tx - M0.x, dz = A.tz - M0.z, m = Math.hypot(dx, dz); if (m > .2) { ix = dx / m; iz = dz / m; }
  } else if (HP.off === H) { // défense
    const k = Math.min(1, dt * L.trk); A.lx = lerp(A.lx, H.x, k); A.lz = lerp(A.lz, H.z, k); const d = Math.hypot(RIM.x - A.lx, RIM.z - A.lz) || 1, g = Math.min(d * .6, d > 4.6 ? 1.6 : 1.1), tx = A.lx + (RIM.x - A.lx) / d * g, tz = A.lz + (RIM.z - A.lz) / d * g, dx = tx - M0.x, dz = tz - M0.z, m = Math.hypot(dx, dz); if (m > .12) { const q = Math.min(1, m * 2); ix = dx / m * q; iz = dz / m * q; }
    const gap = Math.hypot(M0.x - H.x, M0.z - H.z); if (H.sh) { A.sh = (A.sh || 0) + dt; if (!A.jd && A.sh > L.react && gap < 2.1) { A.jd = true; if (Math.random() < L.jmp) hpJump(M0); } } else { A.sh = 0; A.jd = false; }
    if (H.dk && !A.dj) { A.dj = true; if (Math.random() < L.jmp * .7) hpJump(M0); } if (!H.dk) A.dj = false;
    A.st -= dt; if (A.st <= 0 && HP.phase === 'play') { A.st = .8; if (gap < 1.35 && H.ball && !H.sh && Math.random() < L.stl * (Math.hypot(H.vx, H.vz) < 1 ? 1.6 : .7)) hpAct(M0); }
  }
  return [ix, iz];
}
function hpTry(P, e, g) { const S0 = new T.Vector3(); hpHeld(P, S0); S0.y = Math.max(S0.y, 2); if (hpBlocked(P)) return hpSwat(P, S0); hpRelease(P, e, g); HP.phase = 'fly'; HP.pt = 0; if (HP.sc[P === HP.me ? 0 : 1] + HP.fl[HP.fl.length - 1].pts >= 11 && HP.fl[HP.fl.length - 1].e === 0) HP.ts = .4; }
function hpDunk(P, dt) {
  const K = P.dk; K.t += dt / .62; const u = Math.min(1, K.t), e = Math.min(1, u / .72), tx = RIM.x - .5, tz = RIM.z; P.x = lerp(K.x, tx, e); P.z = lerp(K.z, tz, e); P.y = K.t < .72 ? Math.sin(e * Math.PI / 2) * .98 : P.y; P.vx = P.vz = 0; hpFace(P, RIM.x + .5, RIM.z);
  if (!K.bt && u > .45) { K.bt = true; if (hpBlocked(P) && Math.random() < .55) { const S0 = new T.Vector3(); hpHeld(P, S0); hpSwat(P, S0); P.vy = 0; HP.phase = 'fly'; HP.pt = 0; return; } }
  if (!K.in && u >= .74) { K.in = true; P.ball = false; HP.fl.push({ p: new T.Vector3(RIM.x, RIM.y - .05, RIM.z), v: new T.Vector3(0, -5, 0), t: 0, scored: true, done: true, by: P }); hpNetT = .5; hpSnd('net'); hpSnd('rim'); hpScore(P, 2, true); }
  if (K.t > 1.25) { P.dk = null; P.vy = 0; }
}
function hpDuel(dt) {
  const H = HP.me, M0 = HP.mo; HP.pt -= dt; if (HP.phase === 'over') { return; }
  if (HP.phase === 'check' && HP.pt <= 0) { HP.phase = 'play'; hpHud(); }
  if (HP.phase === 'turn' && HP.pt <= 0) hpCheck(HP.nx);
  if (HP.phase === 'scored' && HP.pt <= 0) { if (Math.max(...HP.sc) >= 11) { HP.phase = 'over'; HP.ts = 1; hpOver(); return; } hpCheck(HP.nx); }
  const live = HP.phase === 'play' || HP.phase === 'fly';
  // commandes du visiteur
  let ix = 0, iz = 0; if (live) { const K = (...a) => a.some(k => keys.has(k)); if (K('z', 'w', 'arrowup')) ix += 1; if (K('s', 'arrowdown')) ix -= 1; if (K('q', 'a', 'arrowleft')) iz -= 1; if (K('d', 'arrowright')) iz += 1; ix -= joy.y; iz += joy.x; const m = Math.hypot(ix, iz); if (m > 1) { ix /= m; iz /= m; } }
  const press = HP.a && !HP.pa; HP.pa = HP.a;
  if (HP.phase === 'play' || HP.phase === 'fly') { if (press) { if (H.ball) hpShootStart(H); else hpJump(H); } }
  if (H.sh && HP.phase === 'play') { H.sh.c += dt / .85; ix *= .12; iz *= .12; const gap = Math.hypot(H.x - M0.x, H.z - M0.z), pr = gap < 1.5 ? (M0.y > .1 ? .035 : .018) : 0; H.sh.g = .085 - Math.max(0, hpDist(H) - 2) * .012 - pr; if (!HP.a || H.sh.c > 1.1) hpTry(H, H.sh.c - .75, Math.max(.022, H.sh.g)); }
  let a = [0, 0]; if (live) a = hpAI(dt); if (M0.sh) M0.sh.c += dt / .95;
  // ballon libre : chacun court dessus
  const loose = HP.phase === 'fly' && HP.fl.length ? HP.fl[HP.fl.length - 1] : null;
  if (loose && !loose.scored) { const l = loose.p, dx = l.x + loose.v.x * .25 - M0.x, dz = l.z + loose.v.z * .25 - M0.z, m = Math.hypot(dx, dz) || 1; if (loose.rim || loose.hit) a = [dx / m, dz / m]; }
  if (H.dk) hpDunk(H, dt); else hpMove(H, ix, iz, H.ball ? 3.8 : 4.1, dt);
  if (M0.dk) hpDunk(M0, dt); else hpMove(M0, a[0], a[1], (M0.ball ? 3.7 : 4) * HP.L.sp, dt);
  { const dx = H.x - M0.x, dz = H.z - M0.z, d = Math.hypot(dx, dz) || .01; if (d < .78 && !H.dk && !M0.dk && Math.abs(H.y - M0.y) < .6) { const p = (.78 - d) / d * .5; H.x += dx * p; H.z += dz * p; M0.x -= dx * p; M0.z -= dz * p; } }
  // orientation
  for (const P of [H, M0]) { if (P.dk || P.joy > 0) continue; const O = P === H ? M0 : H, v = Math.hypot(P.vx, P.vz); if (P.sh || P.fol > 0 || P.fake > 0) hpFace(P, RIM.x, RIM.z); else if (P.def && HP.off.ball) hpFace(P, O.x, O.z); else if (loose && v < .5) hpFace(P, loose.p.x, loose.p.z); else if (v > .5) P.s.face = Math.atan2(P.vx, P.vz); else if (P.ball) hpFace(P, RIM.x, RIM.z); }
  if (HP.phase === 'play' && HP.off.ball) { const o = Math.ceil(HP.clk); HP.clk -= dt; if (Math.ceil(HP.clk) !== o) hpHud(); if (HP.clk <= 0 && !HP.off.sh && !HP.off.dk) { hpMsg(hpT('Temps écoulé', 'Shot clock!')); HP.off.ball = false; HP.phase = 'turn'; HP.pt = 1; HP.nx = HP.off === H ? M0 : H; } }
  if (loose && loose.scored) { HP.ts = 1; hpScore(loose.by, loose.pts); }
  else if (loose) {
    if (loose.t > 1.1 && HP.ts < 1) HP.ts = 1;
    if (loose.t > .35 && (loose.rim || loose.hit)) for (const P of (Math.random() < .5 ? [H, M0] : [M0, H])) { if (P.stun > 0 || Math.hypot(P.x - loose.p.x, P.z - loose.p.z) > .75 || loose.p.y > 1.75 + P.y || loose.t < .35 + (P === loose.by ? .25 : 0)) continue; HP.fl = []; P.ball = true; HP.ts = 1; if (P === HP.off) { HP.phase = 'play'; HP.clk = Math.max(HP.clk, 7); HP.ai.n = 1; HP.ai.t = .3; hpMsg(hpT('Rebond !', 'Rebound!'), '', 700); } else { HP.phase = 'turn'; HP.pt = .8; HP.nx = P; hpMsg(P === H ? hpT('Tu récupères !', 'You got it!') : hpT('Mohamed récupère', 'Mohamed’s ball'), '', 800); } hpHud(); break; }
    if (HP.phase === 'fly' && loose.t > 7) { HP.phase = 'turn'; HP.pt = .3; HP.nx = HP.off === H ? M0 : H; }
  }
}
function hpOver() {
  const win = HP.sc[0] > HP.sc[1], k = 'qd-hpw' + HP.lv; if (win) lsSet(k, +(lsGet(k) || 0) + 1); (win ? HP.me : HP.mo).joy = 99; hpCheer(true); HP.crowd.forEach(s => { s.act = 'dance'; s.ch = 99; });
  mo.say({ text: win ? hpT('Respect. Tu m’as battu chez moi !', 'Respect. You beat me on my own court!') : hpT('Bien essayé ! On remet ça ?', 'Good try! Again?') }, 5); if (win && !lsGet('qd-hpbadge')) { lsSet('qd-hpbadge', 1); setTimeout(() => toast(hpT('Badge : a battu Mohamed au basket !', 'Badge: beat Mohamed at basketball!'), 'star'), 900); }
  const w = +(lsGet(k) || 0); setTimeout(() => { if (HP.on && HP.phase === 'over') showResult(win ? hpT('Victoire !', 'You win!') : hpT('Mohamed gagne', 'Mohamed wins'), `${HP.sc[0]} – ${HP.sc[1]}`, `${hpT('Niveau', 'Level')} : ${hpLv(HP.lv)} · ${hpT('victoires', 'wins')} : ${w}`, () => hpStart('duel', HP.lv), () => hpQuit()); }, 2200);
}
const hpLv = i => [hpT('Tranquille', 'Easy'), hpT('Sérieux', 'Serious'), hpT('Mohamed en forme', 'Mohamed on fire')][i];
/* --- boucle --- */
function hpStep(dt0) {
  if (hpNetT > 0) { hpNetT -= dt0; hpNets[0].scale.set(1 + Math.sin(hpNetT * 24) * .1, 1 + Math.sin(hpNetT * 18) * .22, 1 + Math.sin(hpNetT * 24) * .1); } else hpNets[0].scale.set(1, 1, 1);
  if (!HP.on) return; const dt = Math.min(dt0, .05) * HP.ts;
  if (HP.tip > 0 && (HP.tip -= dt0) <= 0) $('hpTip').classList.add('hide');
  if (HP.mode === 'three') hpThree(dt); else hpDuel(dt); if (!HP.on) return;
  for (const P of [HP.me, HP.mo]) if (P) { P.s.path = []; P.s.manual = true; P.s.hidden = 0; hpSync(P); }
  HP.crowd.forEach(s => { s.path = []; s.manual = true; s.hidden = 0; if (s.ch > 0 && (s.ch -= dt0) <= 0) s.act = 'idle'; });
  // ballons
  hpBalls.forEach(b => b.visible = false); let i = 0; const H = HP.me.ball ? HP.me : HP.mo && HP.mo.ball ? HP.mo : null;
  if (H) { const b = HP.mode === 'three' && HP.left === 1 ? hpBalls[8] : hpBalls[i++]; b.visible = true; H.free = hpHeld(H, b.position); b.rotation.x += dt * 7; }
  for (const F of HP.fl) {
    const was = F.scored; hpPhys(F, dt); if (HP.mode === 'three') { if (F.scored && !was) { HP.pts += F.pts; HP.made++; hpHud(); hpCheer(F.gold); hpMsg('+' + F.pts, '', 600); } if (F.hit || F.t > 3.2) F.done = true; if (F.t > 3.4) continue; }
    const b = F.gold ? hpBalls[8] : hpBalls[Math.min(7, i++)]; b.visible = true; b.position.copy(F.p); b.rotation.x -= dt * 9;
  }
  // caméra
  const P = HP.me, k = Math.min(1, dt0 * 3.2), wide = innerWidth / innerHeight > 1; let tx, tz, yaw, pitch, dist;
  if (HP.mode === 'three') { const dx = P.x - RIM.x, dz = P.z - RIM.z; tx = RIM.x + dx * .52; tz = RIM.z + dz * .52; yaw = Math.atan2(dx, dz) + .16; pitch = .2; dist = wide ? 7.4 : 7.8; camT.y = .75; }
  else { const O = HP.mo; tx = lerp((P.x + O.x) / 2, RIM.x, .2); tz = lerp((P.z + O.z) / 2, RIM.z, .45); yaw = -Math.PI / 2; pitch = wide ? .36 : .4; dist = wide ? 9.6 : 10.4; camT.y = wide ? .95 : .5; if (HP.ts < 1) dist *= .8; }
  cine = null; cam.follow = false; camT.x = lerp(camT.x, tx, k); camT.z = lerp(camT.z, tz, k); cam.yaw = lerp(cam.yaw, nearAngle(cam.yaw, yaw), k); cam.pitch = lerp(cam.pitch, pitch, k); cam.dist = lerp(cam.dist, dist, k);
  // jauge au-dessus du joueur
  const mt = $('hpMeter'); if (P.sh || HP.gr > 0) { mt.classList.remove('hide'); hpW.set(P.x, P.y + 2.25, P.z).project(camera); mt.style.transform = `translate(${((hpW.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - hpW.y) / 2 * innerHeight).toFixed(1)}px)`; const g = P.sh ? (HP.mode === 'three' ? .055 : Math.max(.022, P.sh.g || .06)) : 0; if (P.sh) { $('hpZone').style.left = (.75 - g) / 1.1 * 100 + '%'; $('hpZone').style.width = g * 2 / 1.1 * 100 + '%'; $('hpFill').style.width = Math.min(1, P.sh.c / 1.1) * 100 + '%'; $('hpGrade').textContent = ''; } HP.gr = Math.max(0, (HP.gr || 0) - dt0); } else mt.classList.add('hide');
}
{
  const A = $('hpA'), B = $('hpB'), up = e => { HP.a = false; A.classList.remove('on'); };
  A.addEventListener('pointerdown', e => { e.preventDefault(); A.setPointerCapture(e.pointerId); HP.a = true; A.classList.add('on'); }); A.addEventListener('pointerup', up); A.addEventListener('pointercancel', up); A.addEventListener('contextmenu', e => e.preventDefault());
  B.addEventListener('pointerdown', e => { e.preventDefault(); if (HP.on && HP.mode === 'duel') hpAct(HP.me); }); $('hpQuit').onclick = () => hpQuit(); addEventListener('blur', () => { HP.a = false; });
}
function hpKey(e, down) {
  const k = e.key.toLowerCase(); if (!$('result').classList.contains('hide')) return; if (down && k === 'escape') return hpQuit();
  if (k === ' ' || k === 'enter') { e.preventDefault(); if (!e.repeat) HP.a = down; } else if (down && !e.repeat && (k === 'e' || k === 'x') && HP.mode === 'duel') hpAct(HP.me); else if (down) { if (k.startsWith('arrow')) e.preventDefault(); keys.add(k); }
}

/* ---------------- gym : circuit développé couché, pompes, squats ---------------- */
let GYMT = 0;
const GY_EX = [
  { id: 'bench', fr: 'Développé couché', en: 'Bench press', x: 43.6, y: 5.05, rot: 0, cam: { yaw: Math.PI / 2 + .25, dist: 6.5, pitch: .35, tx: 43.6, ty: 4.6 } },
  { id: 'pushup', fr: 'Pompes', en: 'Push-ups', x: 42.8, y: 8.25, rot: Math.PI, cam: { yaw: Math.PI / 2 + .35, dist: 6.5, pitch: .3, tx: 42.8, ty: 7.8 } },
  { id: 'squat', fr: 'Squats', en: 'Squats', x: 44.2, y: 7.8, rot: Math.PI / 2 + .3, cam: { yaw: Math.PI / 2 + .3, dist: 6.5, pitch: .22, tx: 44.2, ty: 7.8 } },
];
const GY_REPS = 8;
let GY = { on: false };
const barbell = (() => { const g = new T.Group(), steel = new T.MeshStandardMaterial({ color: C('#c9ced6'), metalness: .8, roughness: .3 }), plate = new T.MeshStandardMaterial({ color: C('#151515'), roughness: .6 });
  const bar = new T.Mesh(new T.CylinderGeometry(.025, .025, 1.9, 8), steel); bar.rotation.z = Math.PI / 2; g.add(bar);
  for (const sx of [-.78, .78]) { const p = new T.Mesh(new T.CylinderGeometry(.24, .24, .07, 18), plate); p.rotation.z = Math.PI / 2; p.position.x = sx; p.castShadow = true; g.add(p); }
  g.visible = false; scene.add(g); return g; })();
function gymStart() {
  Music.activity = 'gym';
  hideLot(); Music.start(); me.path = []; me.manual = false; me.hidden = 0; GYMT = 1;
  document.body.classList.add('mg'); GY = { on: true, ex: 0, rep: 0, score: 0, perfect: 0, miss: 0, t0: performance.now(), cur: 0, dir: 1, speed: .9, zone: .22, busy: 0 };
  $('gyUI').classList.remove('hide'); $('travel').classList.add('hide'); $('act').classList.add('hide');
  gySetEx(0); $('gyGo').focus({ preventScroll: true });
}
function gySetEx(i) {
  const E = GY_EX[i]; GY.ex = i; GY.rep = 0; GY.zone = .24; GY.speed = .85 + i * .15;
  me.x = E.x; me.y = E.y; me.face = me.rot = E.rot; me.act = E.id; me.repT = -9; me.gyF = 0;
  if (me.av) me.av.g.position.set(wx(me.x), 0, wz(me.y));
  barbell.visible = E.id === 'bench';
  cam.follow = false; camT.y = -.6;
  cine = { from: { x: camT.x, z: camT.z, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }, to: { x: wx(E.cam.tx), z: wz(E.cam.ty), yaw: nearAngle(cam.yaw, E.cam.yaw), pitch: E.cam.pitch, dist: E.cam.dist }, t: 0, dur: .8 };
  gyHud(); toast((LANG === 'en' ? E.en : E.fr) + ' · ' + GY_REPS + ' ' + (LANG === 'en' ? 'reps' : 'répétitions'), 'star');
}
function gyHud() {
  const E = GY_EX[GY.ex]; $('gyName').textContent = `${LANG === 'en' ? E.en : E.fr} · ${GY.ex + 1}/3`; $('gyReps').textContent = `${GY.rep} / ${GY_REPS}`;
  $('gyScore').textContent = GY.score + ' pts'; const z = $('gyZone'); z.style.left = (50 - GY.zone * 50) + '%'; z.style.width = (GY.zone * 100) + '%';
  $('gyDots').innerHTML = GY_EX.map((e, k) => `<i class="${k < GY.ex ? 'ok' : k === GY.ex ? 'on' : ''}"></i>`).join('');
}
function gyPress() {
  if (!GY.on || GY.busy > 0 || cine) return;
  const d = Math.abs(GY.cur - .5) * 2; // 0 = centre
  const fb = $('gyFeed');
  if (d <= GY.zone) {
    const perfect = d < GY.zone * .35, pts = perfect ? 200 : 100; GY.score += pts; if (perfect) GY.perfect++;
    GY.rep++; me.repT = performance.now() / 1000; GY.busy = .75; GY.zone = Math.max(.1, GY.zone - .015); GY.speed += .05;
    fb.textContent = perfect ? (LANG === 'en' ? 'Perfect!' : 'Parfait !') : (LANG === 'en' ? 'Good rep' : 'Bonne répétition'); fb.style.color = perfect ? '#62e04a' : '#ffcf4a';
    Music.blip(1);
  } else { GY.miss++; GY.busy = .45; me.gyF = performance.now() / 1000; fb.textContent = GY.cur < .5 ? (LANG === 'en' ? 'Too early' : 'Trop tôt') : (LANG === 'en' ? 'Too late' : 'Trop tard'); fb.style.color = '#ff6a6a'; }
  fb.classList.remove('pop'); void fb.offsetWidth; fb.classList.add('pop'); gyHud();
  if (GY.rep >= GY_REPS) setTimeout(() => { if (!GY.on) return; if (GY.ex < GY_EX.length - 1) gySetEx(GY.ex + 1); else gyEnd(); }, 800);
}
function gyStep(dt, t) {
  if (!GY.on) return;
  GY.busy -= dt; GY.cur += GY.dir * GY.speed * dt; if (GY.cur > 1) { GY.cur = 1; GY.dir = -1; } if (GY.cur < 0) { GY.cur = 0; GY.dir = 1; }
  $('gyCur').style.left = (GY.cur * 100) + '%';
  if (barbell.visible) { const p = clamp((t - me.repT) / .7, 0, 1), up = p < 1 ? Math.sin(p * Math.PI) : 0; barbell.position.set(wx(43.6), .98 + .52 * up, wz(4.42)); }
}
function gyEnd() {
  const sec = Math.round((performance.now() - GY.t0) / 1000), acc = Math.round(GY_REPS * 3 / (GY_REPS * 3 + GY.miss) * 100);
  const best = Math.max(GY.score, +(lsGet('qd-gym') || 0)); lsSet('qd-gym', best); GY.on = false;
  showResult(LANG === 'en' ? 'Gym circuit' : 'Circuit de musculation', `${GY.score} pts`, `${LANG === 'en' ? 'Time' : 'Temps'} ${sec} s · ${LANG === 'en' ? 'Accuracy' : 'Précision'} ${acc} % · ${GY.perfect} ${LANG === 'en' ? 'perfect' : 'parfaits'} · ${tr('Record')} : ${best}`, gymStart, gyQuit);
}
function gyQuit() { Music.activity = null; document.body.classList.remove('mg'); GY.on = false; GYMT = 0; barbell.visible = false; $('gyUI').classList.add('hide'); $('result').classList.add('hide'); $('travel').classList.remove('hide'); me.act = 'idle'; me.x = 42.5; me.y = 10; camT.y = 0; cam.follow = true; cine = { from: { x: camT.x, z: camT.z, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }, to: { x: wx(me.x), z: wz(me.y), yaw: cam.yaw, pitch: .55, dist: 22 }, t: 0, dur: .8 }; }
$('gyGo').addEventListener('pointerdown', e => { e.preventDefault(); gyPress(); });
$('gyQuit').onclick = () => { GY.on = false; gyQuit(); };
addEventListener('keydown', e => { if (GY.on && (e.code === 'Space' || e.key === 'Enter')) { e.preventDefault(); e.stopPropagation(); gyPress(); } }, true);
/* ---------------- nouveaux jeux : atelier (mémoire des couleurs), manga (quiz), cuisine (recette) ---------------- */
let MG = { on: false };
const mgEN = () => LANG === 'en';
function mgOpen(title, act) {
  hideLot(); MG = { on: true, timers: [] }; Music.activity = act || null; document.body.classList.add('mg');
  $('mgTitle').textContent = title; $('mgInfo').textContent = ''; $('mgBody').innerHTML = ''; $('mgUI').classList.remove('hide');
}
function mgClose() { MG.on = false; (MG.timers || []).forEach(clearTimeout); clearInterval(MG.iv); Music.activity = null; document.body.classList.remove('mg'); $('mgUI').classList.add('hide'); }
function mgLater(fn, ms) { const id = setTimeout(() => MG.on && fn(), ms); MG.timers.push(id); }
function mgEnd(title, big, detail, again) { mgClose(); showResult(title, big, detail, again, () => {}); }
$('mgQuit').onclick = mgClose;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* atelier : mémoire des couleurs, comme un Simon aux couleurs du wax */
const SIMON_C = ['#e5484d', '#ffb020', '#1f9e88', '#3a6fb0'];
function simonStart() {
  mgOpen(mgEN() ? 'Colour memory' : 'Mémoire des couleurs');
  $('mgBody').innerHTML = `<p class="meta">${mgEN() ? 'Watch the colours light up, then repeat the sequence. It gets one colour longer each round.' : 'Regarde les couleurs s’allumer, puis refais la séquence. Elle s’allonge d’une couleur à chaque manche.'}</p><div class="pads">${SIMON_C.map((c, i) => `<button data-i="${i}" style="background:${c}" aria-label="${i + 1}"></button>`).join('')}</div>`;
  MG.seq = []; MG.pos = 0; MG.lock = true;
  $('mgBody').querySelectorAll('.pads button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); simonHit(+b.dataset.i); }));
  mgLater(simonRound, 700);
}
function simonFlash(i, ms = 380) { const b = $('mgBody').querySelectorAll('.pads button')[i]; if (!b) return; b.classList.add('on'); if (Music.ac && Music.on) Music.marimba([72, 76, 79, 84][i], Music.ac.currentTime + .01, .16); mgLater(() => b.classList.remove('on'), ms); }
function simonRound() {
  MG.seq.push(Math.floor(Math.random() * 4)); MG.pos = 0; MG.lock = true;
  $('mgInfo').textContent = (mgEN() ? 'Round ' : 'Manche ') + MG.seq.length;
  const step = Math.max(300, 620 - MG.seq.length * 25);
  MG.seq.forEach((c, k) => mgLater(() => simonFlash(c, step * .7), 300 + k * step));
  mgLater(() => { MG.lock = false; }, 300 + MG.seq.length * step);
}
function simonHit(i) {
  if (!MG.on || MG.lock) return; simonFlash(i, 200);
  if (i !== MG.seq[MG.pos]) {
    const lvl = MG.seq.length - 1, best = Math.max(lvl, +(lsGet('qd-simon') || 0)); lsSet('qd-simon', best); MG.lock = true;
    return mgLater(() => mgEnd(mgEN() ? 'Colour memory' : 'Mémoire des couleurs', lvl + (mgEN() ? ' colours' : ' couleurs'), (mgEN() ? 'Longest sequence remembered · Best: ' : 'Plus longue séquence retenue · Record : ') + best, simonStart), 350);
  }
  MG.pos++; if (MG.pos >= MG.seq.length) { MG.lock = true; mgLater(simonRound, 700); }
}

/* manga : quiz manga, animé et japonais */
const QUIZ = [
  ['Comment dit-on « merci » en japonais ?', 'How do you say “thank you” in Japanese?', ['Arigatō', 'Konnichiwa', 'Sayōnara', 'Sumimasen']],
  ['Que veut dire « konnichiwa » ?', 'What does “konnichiwa” mean?', [['Bonjour', 'Hello'], ['Au revoir', 'Goodbye'], ['Merci', 'Thank you'], ['Bonne nuit', 'Good night']]],
  ['Dans quel sens se lit traditionnellement un manga ?', 'Which way is a manga traditionally read?', [['De droite à gauche', 'Right to left'], ['De gauche à droite', 'Left to right'], ['De bas en haut', 'Bottom to top'], ['En spirale', 'In a spiral']]],
  ['Qui a créé One Piece ?', 'Who created One Piece?', ['Eiichirō Oda', 'Masashi Kishimoto', 'Akira Toriyama', 'Hayao Miyazaki']],
  ['Qui a créé Dragon Ball ?', 'Who created Dragon Ball?', ['Akira Toriyama', 'Eiichirō Oda', 'Rumiko Takahashi', 'Tite Kubo']],
  ['Qui a créé Naruto ?', 'Who created Naruto?', ['Masashi Kishimoto', 'Akira Toriyama', 'Eiichirō Oda', 'Hajime Isayama']],
  ['Quel studio a réalisé « Le Voyage de Chihiro » ?', 'Which studio made “Spirited Away”?', ['Studio Ghibli', 'Toei Animation', 'MAPPA', 'Kyoto Animation']],
  ['Dans Naruto, comment s’appelle le village caché de la Feuille ?', 'In Naruto, what is the Hidden Leaf Village called?', ['Konoha', 'Suna', 'Kiri', 'Kumo']],
  ['Un « sensei », c’est…', 'A “sensei” is…', [['Un professeur, un maître', 'A teacher, a master'], ['Un élève', 'A student'], ['Un plat de riz', 'A rice dish'], ['Un sabre', 'A sword']]],
  ['Combien de caractères de base compte l’alphabet hiragana ?', 'How many basic characters does hiragana have?', ['46', '26', '12', '100']],
  ['Quelle est la plus haute montagne du Japon ?', 'What is Japan’s highest mountain?', [['Le mont Fuji', 'Mount Fuji'], ['Le mont Aso', 'Mount Aso'], ['Le mont Takao', 'Mount Takao'], ['Le Kilimandjaro', 'Kilimanjaro']]],
  ['Que veut dire « sayōnara » ?', 'What does “sayōnara” mean?', [['Au revoir', 'Goodbye'], ['Bonjour', 'Hello'], ['S’il te plaît', 'Please'], ['Bon appétit', 'Enjoy your meal']]],
];
function quizStart() {
  mgOpen(mgEN() ? 'Artnime quiz' : 'Quiz Artnime');
  MG.qs = shuffle(QUIZ).slice(0, 8); MG.k = 0; MG.score = 0; quizShow();
}
function quizShow() {
  const q = MG.qs[MG.k], en = mgEN(), good = q[2][0], lab = o => Array.isArray(o) ? o[en ? 1 : 0] : o;
  $('mgInfo').textContent = `${MG.k + 1} / ${MG.qs.length} · ${MG.score} pts`;
  $('mgBody').innerHTML = `<p class="q">${en ? q[1] : q[0]}</p><div class="opts">${shuffle(q[2]).map(o => `<button data-ok="${o === good ? 1 : 0}">${lab(o)}</button>`).join('')}</div>`;
  $('mgBody').querySelectorAll('.opts button').forEach(b => b.onclick = () => {
    if (MG.answered) return; MG.answered = true; const ok = b.dataset.ok === '1';
    b.classList.add(ok ? 'ok' : 'ko'); if (!ok) $('mgBody').querySelector('[data-ok="1"]').classList.add('ok'); else { MG.score++; Music.blip && Music.blip(1.5); }
    mgLater(() => { MG.answered = false; MG.k++; if (MG.k < MG.qs.length) return quizShow(); const best = Math.max(MG.score, +(lsGet('qd-quiz') || 0)); lsSet('qd-quiz', best); mgEnd(en ? 'Artnime quiz' : 'Quiz Artnime', `${MG.score} / ${MG.qs.length}`, (en ? 'Right answers · Best: ' : 'Bonnes réponses · Record : ') + best, quizStart); }, 1000);
  });
}

/* ---------------- cuisine : cuisiner pour de vrai, 10 recettes de Guinée et du Maroc ---------------- */
// Ustensiles et aliments : KayKit Restaurant Bits (CC0) ; théière, tajine, mortier, plantain et brochettes modelés ici.
let CK = { on: false };
const CKX = wx(44.6), CKZ = wz(43.2), CKY = .95; // milieu du plan de travail
const ckKit = {}; let ckDecor = null;
const ckG = new T.Group(); ckG.position.set(CKX, CKY, CKZ); scene.add(ckG);
const ckStage = new T.Group(); ckG.add(ckStage);
const ckT = (f, e) => LANG === 'en' ? e : f;
/* étapes : t = geste ; ing = ingrédient ; col = couleur du plat après l'étape ; lv = niveau dans le récipient (0 à 1) */
const ST = {
  cut: (ing, f, e, n = 5) => ({ t: 'cut', ing, f, e, n }), pound: (f, e, n = 7) => ({ t: 'pound', f, e, n }),
  pour: (w, f, e, col, lv) => ({ t: 'pour', w, f, e, col, lv }), stir: (f, e, col) => ({ t: 'stir', f, e, col }),
  flip: (ing, f, e, n = 2) => ({ t: 'flip', ing, f, e, n }), fire: (f, e, col) => ({ t: 'fire', f, e, col }),
  pick: (f, e, o, col) => ({ t: 'pick', f, e, o, col }), tea: (f, e) => ({ t: 'tea', f, e }) };
const COOK = [
  { id: 'the', c: 'ma', f: 'Thé à la menthe de Fès', e: 'Fez mint tea', v: 'tea', s: [
    ST.pick('Quel thé choisis-tu ?', 'Which tea do you choose?', [['🍵', 'Thé vert en grains', 'Gunpowder green tea'], ['☕', 'Café moulu', 'Ground coffee'], ['🌼', 'Camomille', 'Chamomile'], ['🫖', 'Thé noir à la vanille', 'Vanilla black tea']]),
    ST.pour('water', 'Verse l’eau bouillante', 'Pour in the boiling water', '#b8862a', .8), ST.pick('On parfume avec quoi ?', 'What gives the aroma?', [['🌿', 'Menthe fraîche', 'Fresh mint'], ['🧅', 'Oignon', 'Onion'], ['🌶️', 'Piment', 'Chilli'], ['🥬', 'Salade', 'Lettuce']]),
    ST.pour('sugar', 'Ajoute le sucre', 'Add the sugar', '#c48f2c', .85), ST.fire('Laisse infuser à feu doux', 'Brew on low heat', '#b87a1e'), ST.tea('Sers de très haut pour faire mousser', 'Pour from high up to make it foam')] },
  { id: 'rizgras', c: 'gn', f: 'Riz gras', e: 'Riz gras (party rice)', v: 'pot', d: 'rice', dc: '#d9662a', s: [
    ST.cut('steak', 'Coupe la viande en dés', 'Dice the meat'), ST.pour('oil', 'Verse l’huile', 'Pour the oil', '#d9a43a', .12), ST.flip('steak', 'Fais dorer la viande', 'Brown the meat'), ST.cut('onion', 'Émince les oignons', 'Slice the onions'),
    ST.pick('Qu’est-ce qui donne la couleur rouge ?', 'What gives it the red colour?', [['🍅', 'Concentré de tomate', 'Tomato paste'], ['🍓', 'Fraises', 'Strawberries'], ['🧃', 'Bissap', 'Hibiscus'], ['🥕', 'Carotte seule', 'Just carrot']], '#c8401c'),
    ST.cut('carrot', 'Coupe les carottes', 'Cut the carrots'), ST.pour('rice', 'Verse le riz', 'Pour in the rice', '#d9662a', .75), ST.fire('Cuis à couvert, à feu doux', 'Cook covered, on low heat', '#d9662a')] },
  { id: 'arachide', c: 'gn', f: 'Sauce arachide', e: 'Peanut sauce', v: 'pot', d: 'sauce', dc: '#b5713a', s: [
    ST.cut('onion', 'Émince les oignons', 'Slice the onions'), ST.flip('steak', 'Fais revenir la viande', 'Brown the meat'), ST.cut('tomato', 'Coupe les tomates', 'Cut the tomatoes'), ST.pour('water', 'Ajoute l’eau', 'Add the water', '#b06a44', .6),
    ST.pick('Le secret de la sauce ?', 'The secret of the sauce?', [['🥜', 'Pâte d’arachide', 'Peanut paste'], ['🍫', 'Chocolat', 'Chocolate'], ['🧈', 'Beurre', 'Butter'], ['🍯', 'Miel', 'Honey']], '#b5713a'), ST.stir('Délaie bien la pâte', 'Stir until smooth', '#b5713a'), ST.fire('Laisse mijoter jusqu’à ce que l’huile remonte', 'Simmer until the oil rises', '#a8622e')] },
  { id: 'feuilles', c: 'gn', f: 'Sauce feuilles de manioc', e: 'Cassava leaf sauce', v: 'pot', d: 'sauce', dc: '#4f7a2c', s: [
    ST.pound('Pile les feuilles de manioc', 'Pound the cassava leaves'), ST.pour('water', 'Verse l’eau', 'Pour the water', '#6f8f4a', .55), ST.cut('onion', 'Émince les oignons', 'Slice the onions'),
    ST.pick('Quelle huile pour cette sauce ?', 'Which oil for this sauce?', [['🟠', 'Huile de palme rouge', 'Red palm oil'], ['🫒', 'Huile d’olive', 'Olive oil'], ['🥥', 'Lait de coco', 'Coconut milk'], ['🧴', 'Huile de noix', 'Walnut oil']], '#6a7a28'),
    ST.pick('Et pour le goût ?', 'And for flavour?', [['🐟', 'Poisson fumé', 'Smoked fish'], ['🧀', 'Fromage', 'Cheese'], ['🍋', 'Citron confit', 'Preserved lemon'], ['🥚', 'Œuf', 'Egg']]), ST.stir('Remue doucement', 'Stir gently', '#4f7a2c'), ST.fire('Laisse cuire longtemps', 'Let it cook slowly', '#4f7a2c')] },
  { id: 'alloco', c: 'gn', f: 'Alloco', e: 'Fried plantain (alloco)', v: 'pan', d: 'alloco', dc: '#e0922a', s: [
    ST.pick('Quelle banane faut-il ?', 'Which banana do you need?', [['🍌', 'Plantain bien mûr', 'Ripe plantain'], ['🟢', 'Banane dessert verte', 'Green dessert banana'], ['🥭', 'Mangue', 'Mango'], ['🥔', 'Pomme de terre', 'Potato']]), ST.cut('plantain', 'Coupe le plantain en rondelles', 'Slice the plantain', 6), ST.pour('oil', 'Verse l’huile', 'Pour the oil', '#e2b040', .5),
    ST.flip('plantain', 'Fais dorer, retourne au bon moment', 'Fry, flip at the right time', 3), ST.pour('salt', 'Sale juste ce qu’il faut', 'Salt it just right')] },
  { id: 'brochettes', c: 'gn', f: 'Brochettes de bœuf', e: 'Beef skewers', v: 'pan', d: 'skewer', dc: '#7a4322', s: [
    ST.cut('steak', 'Coupe la viande en cubes', 'Cube the meat', 6), ST.cut('onion', 'Coupe les oignons', 'Cut the onions'), ST.pour('spice', 'Assaisonne', 'Season it'), ST.pick('On enfile sur quoi ?', 'What do you thread them on?', [['🍢', 'Des piques en bois', 'Wooden skewers'], ['🥄', 'Des cuillères', 'Spoons'], ['🥢', 'Des baguettes', 'Chopsticks'], ['✏️', 'Des crayons', 'Pencils']]), ST.flip('skewer', 'Grille et retourne', 'Grill and flip', 3)] },
  { id: 'tajine', c: 'ma', f: 'Tajine de bœuf aux légumes', e: 'Beef and vegetable tagine', v: 'taj', d: 'tajine', dc: '#b06a2a', s: [
    ST.cut('onion', 'Émince les oignons', 'Slice the onions'), ST.pour('oil', 'Verse l’huile d’olive', 'Pour the olive oil', '#cfa030', .15), ST.flip('steak', 'Saisis la viande', 'Sear the meat'), ST.pour('spice', 'Ajoute le ras el hanout', 'Add the ras el hanout', '#b87a2a', .3), ST.cut('carrot', 'Coupe les carottes', 'Cut the carrots'), ST.cut('potato', 'Coupe les pommes de terre', 'Cut the potatoes'), ST.fire('Mets le chapeau et laisse mijoter', 'Put the lid on and simmer', '#b06a2a')] },
  { id: 'couscous', c: 'ma', f: 'Couscous aux légumes', e: 'Vegetable couscous', v: 'pot', d: 'couscous', dc: '#e6c468', s: [
    ST.cut('carrot', 'Coupe les carottes', 'Cut the carrots'), ST.cut('potato', 'Coupe les pommes de terre', 'Cut the potatoes'), ST.cut('tomato', 'Coupe les tomates', 'Cut the tomatoes'), ST.pour('water', 'Couvre d’eau', 'Cover with water', '#d08a3a', .6), ST.fire('Fais bouillir le bouillon', 'Bring the broth to the boil', '#cf7f30'), ST.pour('semolina', 'Verse la semoule', 'Pour the semolina', '#e6c468', .8), ST.stir('Égrène la semoule', 'Fluff the semolina', '#e6c468')] },
  { id: 'harira', c: 'ma', f: 'Harira', e: 'Harira soup', v: 'pot', d: 'soup', dc: '#c4562a', s: [
    ST.cut('onion', 'Émince les oignons', 'Slice the onions'), ST.cut('tomato', 'Coupe les tomates', 'Cut the tomatoes'), ST.pour('water', 'Verse l’eau', 'Pour the water', '#cf6a3a', .7),
    ST.pick('Quels légumes secs ?', 'Which pulses?', [['🫘', 'Lentilles et pois chiches', 'Lentils and chickpeas'], ['🌽', 'Maïs', 'Sweetcorn'], ['🥜', 'Arachides', 'Peanuts'], ['🍚', 'Riz gluant', 'Sticky rice']]), ST.fire('Laisse mijoter', 'Let it simmer', '#c4562a'), ST.stir('Lie la soupe avec la farine, sans grumeaux', 'Thicken with flour, no lumps', '#c4562a'),
    ST.pick('La touche finale ?', 'The final touch?', [['🌿', 'Coriandre et citron', 'Coriander and lemon'], ['🍫', 'Chocolat', 'Chocolate'], ['🧀', 'Fromage râpé', 'Grated cheese'], ['🍯', 'Caramel', 'Caramel']])] },
  { id: 'bissap', c: 'gn', f: 'Jus de bissap', e: 'Bissap (hibiscus drink)', v: 'pot', d: 'drink', dc: '#8e1238', s: [
    ST.pour('water', 'Verse l’eau', 'Pour the water', '#bcd8e4', .75), ST.pick('Quelle fleur ?', 'Which flower?', [['🌺', 'Fleurs d’hibiscus séchées', 'Dried hibiscus'], ['🌻', 'Tournesol', 'Sunflower'], ['🌹', 'Rose', 'Rose'], ['🌼', 'Camomille', 'Chamomile']], '#a01a44'), ST.fire('Fais infuser', 'Let it infuse', '#8e1238'), ST.pour('sugar', 'Sucre à ton goût', 'Sweeten to taste', '#8e1238', .8), ST.stir('Mélange pour dissoudre le sucre', 'Stir to dissolve the sugar', '#8e1238'), ST.pick('On sert comment ?', 'How is it served?', [['🧊', 'Glacé, avec de la menthe', 'Iced, with mint'], ['🔥', 'Bouillant, avec du sel', 'Boiling hot, with salt'], ['🥛', 'Avec du lait', 'With milk'], ['🧅', 'Avec de l’oignon', 'With onion']])] },
];
/* --- modèles --- */
const ckMt = (c, o = {}) => M(c, { roughness: .6, ...o });
const ckPart = (geo, mat, x = 0, y = 0, z = 0, r) => { const m = new T.Mesh(geo, typeof mat === 'string' ? ckMt(mat) : mat); m.position.set(x, y, z); if (r) m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; return m; };
const ckCyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n);
function ckK(name, k = .42) { const s = ckKit[name]; const g = new T.Group(); if (s) { const c = s.clone(true); c.position.set(0, 0, 0); c.scale.setScalar(k); c.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.add(c); } return g; }
const ckSteel = () => ckMt('#d5dbe2', { metalness: .75, roughness: .25 }), ckGlassM = new T.MeshStandardMaterial({ color: C('#dff3f0'), transparent: true, opacity: .35, roughness: .08, metalness: .1 });
function ckTeapot() { const g = new T.Group(), m = ckSteel(); const b = ckPart(new T.SphereGeometry(.115, 22, 16), m, 0, .12, 0); b.scale.set(1, .95, 1); g.add(b, ckPart(ckCyl(.07, .085, .02), m, 0, .012, 0), ckPart(new T.ConeGeometry(.07, .085, 20), m, 0, .258, 0), ckPart(new T.SphereGeometry(.015, 10, 8), m, 0, .305, 0)); const sp = new T.QuadraticBezierCurve3(new T.Vector3(.09, .1, 0), new T.Vector3(.17, .11, 0), new T.Vector3(.2, .225, 0)); g.add(ckPart(new T.TubeGeometry(sp, 10, .014, 8), m)); const hd = new T.CubicBezierCurve3(new T.Vector3(-.08, .2, 0), new T.Vector3(-.21, .25, 0), new T.Vector3(-.21, .07, 0), new T.Vector3(-.095, .08, 0)); g.add(ckPart(new T.TubeGeometry(hd, 12, .011, 8), m)); return g; }
function ckTajine() { const g = new T.Group(), c = '#b5552b'; g.add(ckPart(ckCyl(.25, .19, .07, 28), c, 0, .035, 0)); g.inner = .215; g.floor = .05; g.rim = .085; const lid = new T.Group(); const pts = [[.235, 0], [.225, .03], [.13, .13], [.055, .25], [.035, .31], [.05, .335], [.03, .355], [0, .357]].map(p => new T.Vector2(...p)); lid.add(ckPart(new T.LatheGeometry(pts, 28), ckMt(c, { side: T.DoubleSide }))); for (const [y, r] of [[.045, .212], [.15, .117]]) lid.add(ckPart(new T.TorusGeometry(r, .006, 6, 28), '#f2e4c4', 0, y, 0, [Math.PI / 2, 0, 0])); g.lid = lid; return g; }
function ckPlantain(st) { const g = new T.Group(); if (st < 1) { const c = new T.QuadraticBezierCurve3(new T.Vector3(-.17, .035, 0), new T.Vector3(0, .035, .09), new T.Vector3(.17, .035, 0)), t = ckPart(new T.TubeGeometry(c, 14, .036, 10), '#e8b92a'); g.add(t, ckPart(new T.SphereGeometry(.035, 10, 8), '#6b4a1c', -.17, .035, 0), ckPart(new T.SphereGeometry(.035, 10, 8), '#6b4a1c', .17, .035, 0)); } for (let i = 0; i < (st < 1 ? 0 : st < 2 ? 5 : 9); i++) g.add(ckPart(ckCyl(.036, .036, .018, 14), '#f0cf6a', -.15 + (i % 5) * .075, .012 + (i > 4 ? .02 : 0), (i % 2) * .05 - .02 + (i > 4 ? .04 : 0), [i % 3 ? .1 : 0, 0, .1])); if (st === 1) g.add(ckPart(ckCyl(.036, .03, .12, 12), '#e8b92a', .2, .036, 0, [0, 0, Math.PI / 2])); return g; }
function ckSkewer(col) { const g = new T.Group(); g.add(ckPart(ckCyl(.005, .005, .36, 6), '#d8b67c', 0, .03, 0, [Math.PI / 2, 0, 0])); for (let i = 0; i < 5; i++) { const b = ckPart(new T.BoxGeometry(.05, .045, .042), i % 2 ? '#e9dcc0' : col || '#b8473c', 0, .03, -.1 + i * .05); b.userData.meat = !(i % 2); g.add(b); } return g; }
function ckIng(n, st) { // st : 0 entier, 1 à moitié, 2 en morceaux
  if (n === 'plantain') return ckPlantain(st); const N = { onion: ['onion', 'onion_chopped', 'onion_rings'], tomato: ['tomato', 'tomato_slice', 'tomato_slices'], carrot: ['carrot', 'carrot_chopped', 'carrot_pieces'], potato: ['potato', 'potato_chopped', 'potato_chopped'], steak: ['steak', 'steak', 'steak_pieces'] }[n];
  const g = ckK('food_ingredient_' + N[st], .36); if (n === 'carrot' && st === 0) { g.children[0].rotation.z = -Math.PI / 2; g.children[0].position.set(0, .1, 0); } if (n === 'potato' && st === 0) { g.children[0].rotation.z = Math.PI / 2; g.children[0].position.y = .12; } if (n === 'tomato' && st === 1) { const h = ckK('food_ingredient_tomato', .3); h.position.x = -.12; g.children[0].position.x = .12; g.add(h); } return g;
}
const CKC = { onion: '#efe3c8', tomato: '#d8382a', carrot: '#f08a24', potato: '#ecc65a', steak: '#8f4a30', plantain: '#eebc3c' };
const CKP = { water: ['#9fd4ea', 'jug'], oil: ['#e8b93a', 'bottle'], sugar: ['#ffffff', 'bowl'], salt: ['#ffffff', 'jar'], spice: ['#c8641e', 'jar'], rice: ['#f7f0dc', 'bowl'], semolina: ['#ecc970', 'bowl'] };
function ckPourer(w) { const [c, k] = CKP[w], g = new T.Group(); if (k === 'jug') g.add(ckPart(ckCyl(.055, .07, .2, 18), ckGlassM, 0, .1, 0), ckPart(ckCyl(.05, .062, .15, 18), ckMt(c, { transparent: true, opacity: .75 }), 0, .085, 0), ckPart(new T.TorusGeometry(.05, .01, 8, 16, Math.PI), ckGlassM, -.07, .11, 0, [0, 0, Math.PI / 2])); else if (k === 'bottle') g.add(ckPart(ckCyl(.042, .042, .16, 16), ckMt(c, { transparent: true, opacity: .8, roughness: .2 }), 0, .08, 0), ckPart(ckCyl(.015, .04, .05, 14), ckMt(c, { transparent: true, opacity: .8 }), 0, .185, 0), ckPart(ckCyl(.016, .016, .03, 10), '#4c7a2e', 0, .222, 0)); else if (k === 'jar') { const j = ckK(w === 'salt' ? 'jar_D_small' : 'jar_B_medium', .26); g.add(j); } else { g.add(ckK('bowl_small', .3)); const m = ckPart(new T.SphereGeometry(.09, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, .06, 0); m.scale.y = .5; g.add(m); } g.col = c; return g; }
const ckDyn = []; // morceaux en vol
/* --- récipient --- */
function ckVessel(R) {
  let g; if (R.v === 'tea') { g = ckTeapot(); g.inner = 0; } else if (R.v === 'taj') g = ckTajine(); else { g = ckK(R.v === 'pan' ? 'pan_A' : 'pot_A', R.v === 'pan' ? .5 : .46); if (R.v === 'pot') g.children[0].scale.y = .36; g.inner = R.v === 'pan' ? .19 : .172; g.floor = R.v === 'pan' ? .035 : .04; g.rim = R.v === 'pan' ? .075 : .15; if (R.v === 'pan') g.children[0].rotation.y = -Math.PI * .75; }
  if (g.inner) { const l = ckPart(ckCyl(g.inner, g.inner * .97, .012, 28), new T.MeshStandardMaterial({ color: C('#d9a43a'), roughness: .35 })); l.visible = false; l.castShadow = false; g.add(l); g.liq = l; g.lv = 0; g.tlv = 0; g.tc = new T.Color(); g.bits = new T.Group(); g.add(g.bits); }
  if (R.v === 'pot') { g.lid = ckK('lid_A', .46); } return g;
}
function ckLiq(V, col, lv) { if (!V.liq) return; if (!V.liq.visible) { V.liq.visible = true; V.liq.material.color.set(C(col)); V.lv = 0; } V.tc.set(C(col)); if (lv !== undefined) V.tlv = Math.max(V.tlv, lv); }
function ckBits(V, col, n = 7) { if (!V.bits) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * V.inner * .78, b = ckPart(new T.DodecahedronGeometry(.017 + Math.random() * .01, 0), col, Math.cos(a) * r, 0, Math.sin(a) * r); b.userData = { a, r, dy: Math.random() * .012, col }; V.bits.add(b); while (V.bits.children.length > 44) V.bits.remove(V.bits.children[0]); } }
function ckHop(from, V, col, n = 7) { for (let i = 0; i < n; i++) { const m = ckPart(new T.DodecahedronGeometry(.02, 0), col, from.x + (Math.random() - .5) * .2, .08, from.z + (Math.random() - .5) * .1); ckStage.add(m); ckDyn.push({ m, a: m.position.clone(), b: new T.Vector3(V.position.x + (Math.random() - .5) * .15, V.position.y + .1, V.position.z + (Math.random() - .5) * .15), t: -i * .05 }); } CK.hop = setTimeout(() => CK.on && ckBits(V, col, n), 520); }
/* --- plat terminé --- */
function ckDish(R) {
  const g = new T.Group(), c = R.dc; const heap = (col, r, h, y = .04) => { const m = ckPart(new T.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), col, 0, y, 0); m.scale.y = h / r; g.add(m); return m; }; const bits = (cols, n, r, y, s = .022) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .5, q = r * (.35 + Math.random() * .65); g.add(ckPart(new T.DodecahedronGeometry(s, 0), cols[i % cols.length], Math.cos(a) * q, y(q), Math.sin(a) * q)); } };
  if (R.v === 'tea' || R.d === 'drink') { const col = R.v === 'tea' ? '#c98a22' : c; g.add(ckPart(ckCyl(.2, .19, .015, 28), ckMt('#d9b45a', { metalness: .7, roughness: .3 }), 0, .008, 0)); for (const [x, z] of R.v === 'tea' ? [[-.08, .06], [.09, .05], [0, -.09]] : [[-.07, 0], [.08, .02]]) { const h = R.v === 'tea' ? .1 : .15; g.add(ckPart(ckCyl(.036, .028, h, 16), ckGlassM, x, .016 + h / 2, z), ckPart(ckCyl(.031, .026, h * .8, 16), col, x, .02 + h * .4, z)); if (R.v === 'tea') g.add(ckPart(ckCyl(.031, .031, .01, 16), '#f3e3b8', x, .02 + h * .82, z)); for (let k = 0; k < 3; k++) g.add(ckPart(new T.SphereGeometry(.018, 8, 6), '#3f9a3a', x + (k - 1) * .016, .03 + h, z)); } return g; }
  if (R.d === 'tajine') { const t = ckTajine(); g.add(t); const l = ckPart(ckCyl(.2, .2, .012, 26), c, 0, .07, 0); g.add(l); bits(['#8f4a30', CKC.carrot, CKC.potato, CKC.onion], 20, .16, () => .09, .028); return g; }
  if (R.d === 'soup' || R.d === 'sauce') { g.add(ckK('bowl', .44)); g.add(ckPart(ckCyl(.165, .16, .012, 26), c, 0, .1, 0)); bits(R.id === 'harira' ? ['#e8c878', '#9a6a3a', CKC.tomato] : R.id === 'feuilles' ? ['#3f6a22', '#8f4a30'] : ['#8f4a30', CKC.onion, CKC.tomato], 14, .13, () => .11, .02); if (R.d === 'sauce') { const r = new T.Group(); r.add(ckK('plate_small' in ckKit ? 'plate_small' : 'plate', .3)); const h = ckPart(new T.SphereGeometry(.085, 18, 10, 0, 6.3, 0, 1.57), '#fbf6e8', 0, .03, 0); h.scale.y = .8; r.add(h); r.position.set(-.3, 0, .02); g.add(r); } return g; }
  g.add(ckK('plate', .46)); if (R.d === 'rice') { heap(c, .15, .1); bits(['#8f4a30', CKC.carrot, CKC.onion, '#8f4a30'], 16, .12, q => .05 + .1 * Math.sqrt(Math.max(0, 1 - (q / .15) ** 2)), .024); }
  else if (R.d === 'couscous') { heap(c, .165, .1); bits([CKC.carrot, CKC.potato, CKC.tomato], 18, .15, q => .045 + .1 * Math.sqrt(Math.max(0, 1 - (q / .165) ** 2)), .022); }
  else if (R.d === 'alloco') { for (let i = 0; i < 20; i++) { const a = i * 2.4, q = .13 * Math.sqrt(i / 20); g.add(ckPart(ckCyl(.034, .034, .016, 14), i % 3 ? c : '#c9741e', Math.cos(a) * q, .05 + (20 - i) * .0035, Math.sin(a) * q, [(i % 5) * .1, 0, (i % 4) * .1])); } }
  else for (let i = 0; i < 4; i++) { const s = ckSkewer(c); s.position.set(-.09 + i * .06, .03, 0); s.rotation.y = .08 * (i - 1.5); g.add(s); }
  return g;
}
/* --- corps : deux bras guidés vers les ustensiles --- */
function armIK(av, sd, tg, w) {
  const B = av.bones, s = sd > 0 ? '_l' : '_r', ua = B['upperarm' + s], la = B['lowerarm' + s], hd = B['hand' + s]; if (!ua || !hd || w < .02) return;
  const Sh = ua.getWorldPosition(new T.Vector3()), l1 = la.getWorldPosition(new T.Vector3()).distanceTo(Sh), l2 = hd.getWorldPosition(new T.Vector3()).distanceTo(la.getWorldPosition(new T.Vector3()));
  const D = tg.clone().sub(Sh), d = clamp(D.length(), .12, l1 + l2 - .005); D.normalize(); const ry = av.g.rotation.y, pole = new T.Vector3(sd * .75, -.8, -.25).applyAxisAngle(_dir(0, 1, 0), ry); pole.addScaledVector(D, -pole.dot(D)).normalize();
  const ca = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), E = D.clone().multiplyScalar(l1 * ca).addScaledVector(pole, l1 * Math.sqrt(1 - ca * ca)), F = D.clone().multiplyScalar(d).sub(E);
  const q0 = ua.quaternion.clone(); aimBone(ua, la, E); ua.quaternion.copy(q0.slerp(ua.quaternion, w)); const q1 = la.quaternion.clone(); aimBone(la, hd, F); la.quaternion.copy(q1.slerp(la.quaternion, w));
}
function animateCook(av, s, dt) {
  const K = av.ck || (av.ck = { q: null, w: 0, r: new T.Vector3(CKX + .2, 1.1, CKZ + .2), l: new T.Vector3(CKX - .2, 1.1, CKZ + .2) }), sp = av.bones.spine_02; if (K.q) sp.quaternion.copy(K.q);
  av.inner.rotation.set(0, 0, 0); av.inner.position.set(0, 0, 0); const mv = Math.abs(CK.vx || 0) > .12; qPlay(av, CK.phase === 'done' && CK.stars >= 3.5 ? 'Dance_Loop' : mv ? 'Walk_Loop' : 'Idle_Loop', .2, .9); av.mixer.update(dt); K.q = sp.quaternion.clone();
  const on = CK.phase !== 'done' && CK.hR ? 1 : 0; K.w = lerp(K.w, on, Math.min(1, dt * 8)); if (K.w < .02) return; sp.rotateX(.2 * K.w); av.inner.updateMatrixWorld(true); const k = Math.min(1, dt * 16); if (CK.hR) K.r.lerp(CK.hR, k); if (CK.hL) K.l.lerp(CK.hL, k); armIK(av, -1, K.r, K.w); armIK(av, 1, K.l, K.w);
}
/* --- sons --- */
function ckSnd(k) { if (!Music.ac || !Music.on) return; const t = Music.ac.currentTime + .005; if (k === 'chop') { Music.noise(t, .035, 'bandpass', 1900, .22, 1.4); Music.noise(t, .05, 'lowpass', 320, .2); } else if (k === 'thud') Music.noise(t, .1, 'lowpass', 200, .4); else if (k === 'sizz') Music.noise(t, .5, 'highpass', 4200, .06); else if (k === 'pour') Music.noise(t, .12, 'bandpass', 900 + Math.random() * 500, .05, 3); else if (k === 'bub') Music.noise(t, .05, 'bandpass', 420 + Math.random() * 300, .09, 6); else if (k === 'plop') Music.noise(t, .07, 'bandpass', 600, .16, 4); }
/* --- déroulé --- */
const ckBest = id => +(lsGet('qd-ck-' + id) || 0), ckStars = n => { let h = ''; for (let i = 1; i <= 5; i++) h += `<i class="${n >= i ? 'f' : n >= i - .5 ? 'h' : ''}">★</i>`; return `<span class="ckStars" aria-label="${n} / 5">${h}</span>`; };
function ckList(el) { el.innerHTML = COOK.map(r => `<button class="ckR" data-r="${r.id}"><small>${r.c === 'gn' ? ckT('Guinée', 'Guinea') : ckT('Maroc', 'Morocco')}</small><b>${ckT(r.f, r.e)}</b>${ckStars(ckBest(r.id))}</button>`).join(''); el.querySelectorAll('button').forEach(b => b.onclick = () => ckStart(b.dataset.r)); }
function ckStart(id) {
  if (!Q.ready || !ckKit.pot_A) { toast(ckT('La cuisine se prépare, réessaie dans un instant', 'The kitchen is getting ready, try again in a moment')); return; }
  if (CK.on) ckQuit(true); if (TOUR.on) tourEnd(false); hideLot(); cine = null; marker = null; me.path = []; me.goal = null; me.manual = true; me.hidden = 0; me.act = 'idle'; me.bubble = null; keys.clear(); Music.activity = 'cuisine';
  const R = COOK.find(r => r.id === id) || pick(COOK); CK = { on: true, R, i: -1, sc: [], phase: 'intro', pt: .9, cx: 0, x: 0, t: 0, back: { x: chef.x, y: chef.y } }; me.ck = true; if (me.av.ck) me.av.ck = null;
  ckStage.clear(); ckDyn.length = 0; CK.V = ckVessel(R); CK.V.position.set(0, .12, .02); ckStage.add(CK.V); CK.board = ckK('cuttingboard', .42); CK.board.position.set(.72, 0, .03); ckStage.add(CK.board); if (CK.V.lid) { CK.V.lid.position.set(-.34, 0, -.2); ckStage.add(CK.V.lid); }
  if (ckDecor) ckDecor.visible = true; chef.x = (CKX - 1.55) / S + CTR; chef.y = (CKZ + .55) / S + CTR; chef.act = 'idle'; chef.face = chef.rot = Math.PI * .72;
  document.body.classList.add('hp', 'mg'); $('ckUI').classList.remove('hide'); $('travel').classList.add('hide'); $('act').classList.add('hide'); cam.follow = false; $('ckName').textContent = ckT(R.f, R.e); $('ckFb').textContent = ''; $('ckPanel').innerHTML = ''; ckDots(); chef.say({ text: ckT('On y va, je te regarde !', 'Let’s go, I’m watching!') }, 2.4);
}
function ckDots() { $('ckDots').innerHTML = CK.R.s.map((_, i) => `<i class="${CK.sc[i] === undefined ? (i === CK.i ? 'c' : '') : CK.sc[i] > .75 ? 'g' : CK.sc[i] > .4 ? 'm' : 'b'}"></i>`).join(''); }
function ckQuit(silent) {
  if (!CK.on) return; clearTimeout(CK.hop); CK.on = false; me.ck = false; if (me.av.ck) { const s = me.av.bones && me.av.bones.spine_02; if (s && me.av.ck.q) s.quaternion.copy(me.av.ck.q); me.av.ck = null; } Music.activity = null; ckStage.clear(); ckDyn.length = 0; ckSteam.visible = false; $('ckUI').classList.add('hide'); $('result').classList.add('hide'); document.body.classList.remove('hp', 'mg'); $('travel').classList.remove('hide');
  chef.x = CK.back.x; chef.y = CK.back.y; chef.act = 'cook'; chef.face = chef.rot = Math.PI; me.manual = false; me.act = 'idle'; me.moving = false; me.y = 44.7; camT.y = 0; if (!silent) { cam.follow = true; cine = { from: { x: camT.x, z: camT.z, yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }, to: { x: wx(me.x), z: wz(me.y), yaw: cam.yaw, pitch: .5, dist: 16 }, t: 0, dur: .8 }; }
}
function ckNext() {
  { const O = CK.st; if (O && O.pcs) ckStage.remove(O.pcs); if (O && O.str) ckStage.remove(O.str); CK.board.visible = true; CK.lidOn = false; }
  CK.i++; if (CK.tool) { ckStage.remove(CK.tool); CK.tool = null; } if (CK.item) { ckStage.remove(CK.item); CK.item = null; } CK.st = null; CK.hold = false; ckDots(); $('ckFb').textContent = '';
  if (CK.i >= CK.R.s.length) return ckServe(); const s = CK.R.s[CK.i], X = CK.st = { s, t: 0, k: 0, v: 0, sc: 0, n: s.n || 1 }, V = CK.V, P = $('ckPanel'); CK.phase = 'play';
  $('ckStep').textContent = ckT(s.f, s.e); const btn = (txt) => `<button class="btn" id="ckGo">${txt}</button>`;
  const bar = (a, b) => `<div class="ckBar"><i style="left:${a * 100}%;width:${(b - a) * 100}%"></i><b></b></div>`;
  if (s.t === 'cut') { CK.cx = .72; X.stage = 0; CK.item = ckIng(s.ing, 0); CK.item.position.set(.72, .065, .03); ckStage.add(CK.item); CK.tool = ckK('knife', .3); ckStage.add(CK.tool); X.z = .4; X.w = .1; P.innerHTML = bar(.4, .6) + btn(ckT('Couper', 'Chop')) + `<small>${ckT('Touche quand le curseur passe dans le vert', 'Tap when the marker crosses the green')}</small>`; }
  if (s.t === 'pound') { CK.cx = .72; CK.board.visible = false; const m = CK.item = new T.Group(); m.add(ckPart(ckCyl(.13, .09, .2, 20), '#8a5a2b', 0, .1, 0), ckPart(ckCyl(.105, .105, .01, 20), '#5a3818', 0, .198, 0)); X.leaf = []; for (let i = 0; i < 10; i++) { const l = ckPart(new T.SphereGeometry(.045, 8, 6), i % 2 ? '#3f8a2e' : '#57a53c', (Math.random() - .5) * .12, .22 + i * .008, (Math.random() - .5) * .12); l.scale.set(1, .3, .6); l.rotation.y = i; m.add(l); X.leaf.push(l); } m.position.set(.72, 0, .03); ckStage.add(m); CK.tool = new T.Group(); CK.tool.add(ckPart(ckCyl(.024, .034, .46, 14), '#b07a42', 0, .23, 0)); ckStage.add(CK.tool); P.innerHTML = bar(.4, .6) + btn(ckT('Piler', 'Pound')) + `<small>${ckT('Garde le rythme : touche dans le vert', 'Keep the rhythm: tap in the green')}</small>`; }
  if (s.t === 'pour' || s.t === 'tea') { CK.cx = s.t === 'tea' ? -.72 : 0; X.a = .62 + Math.random() * .12; X.b = X.a + .13; if (s.t === 'tea') { V.visible = false; CK.tool = ckTeapot(); CK.item = new T.Group(); CK.item.add(ckPart(ckCyl(.05, .04, .13, 18), ckGlassM, 0, .065, 0)); X.fill = ckPart(ckCyl(.044, .036, .1, 18), '#c98a22', 0, .055, 0); X.foam = ckPart(ckCyl(.045, .045, .014, 18), '#f3e3b8', 0, .1, 0); CK.item.add(X.fill, X.foam); CK.item.position.set(-.72, 0, .03); ckStage.add(CK.item); } else CK.tool = ckPourer(s.w); ckStage.add(CK.tool); X.str = ckPart(ckCyl(.007, .005, 1, 8), new T.MeshStandardMaterial({ color: C(s.t === 'tea' ? '#c98a22' : CKP[s.w][0]), roughness: .3 })); X.str.visible = false; ckStage.add(X.str); P.innerHTML = bar(X.a, X.b) + btn(ckT('Maintenir pour verser', 'Hold to pour')) + `<small>${ckT('Relâche dans le vert', 'Release in the green')}</small>`; }
  if (s.t === 'stir') { CK.cx = 0; X.need = 4.5; CK.tool = new T.Group(); CK.tool.add(ckPart(ckCyl(.011, .011, .36, 10), '#b07a42', 0, .2, 0), (() => { const m = ckPart(new T.SphereGeometry(.035, 12, 8), '#b07a42', 0, .015, 0); m.scale.set(1, .5, 1.3); return m; })()); ckStage.add(CK.tool); X.ang = 0; X.w = 0; P.innerHTML = `<div class="ckRow"><div id="ckPad"><span></span><b id="ckKnob"></b></div><div class="ckSide"><div class="ckBar"><i style="left:32%;width:36%"></i><b></b></div><em id="ckPr"></em><small>${matchMedia('(pointer: coarse)').matches ? ckT('Tourne avec le doigt, ni trop vite ni trop lentement', 'Circle with your finger, not too fast, not too slow') : ckT('Tourne avec la souris, ou alterne ← et →', 'Circle with the mouse, or alternate ← and →')}</small></div></div>`; ckPadBind(); }
  if (s.t === 'flip') { CK.cx = 0; X.sp = .3; X.a = .64; X.b = .82; X.pcs = new T.Group(); for (let i = 0; i < (s.ing === 'skewer' ? 3 : 6); i++) { const a = i / 6 * 6.28, m = s.ing === 'skewer' ? ckSkewer() : s.ing === 'plantain' ? ckPart(ckCyl(.04, .04, .018, 14), '#f0cf6a') : ckPart(new T.BoxGeometry(.06, .04, .055), '#c9574e'); if (s.ing === 'skewer') m.position.set((i - 1) * .1, 0, 0); else m.position.set(Math.cos(a) * .1, 0, Math.sin(a) * .1); m.rotation.y = s.ing === 'skewer' ? 0 : a; m.traverse(o => { if (o.isMesh) o.material = o.material.clone(); }); X.pcs.add(m); } X.pcs.position.set(V.position.x, V.position.y + Math.max(V.floor + (CK.R.v === 'pot' ? .055 : .025), V.lv * (V.rim - V.floor) + V.floor + .012), V.position.z); ckStage.add(X.pcs); CK.tool = new T.Group(); CK.tool.add(ckPart(ckCyl(.008, .008, .3, 8), ckSteel(), 0, .17, 0), ckPart(new T.BoxGeometry(.06, .005, .07), ckSteel(), 0, .015, 0)); ckStage.add(CK.tool); P.innerHTML = `<div class="ckBar heat"><i style="left:64%;width:18%"></i><b></b></div>` + btn(ckT('Retourner', 'Flip')) + `<small>${ckT('Attends que ce soit doré, avant que ça brûle', 'Wait until golden, before it burns')}</small>`; }
  if (s.t === 'fire') { CK.cx = 0; X.v = .3; X.need = 6; X.a = .42; X.b = .66; if (V.lid) CK.lidOn = true; P.innerHTML = bar(X.a, X.b) + btn(ckT('Maintenir : plus de feu', 'Hold: more heat')) + `<small>${ckT('Garde la flamme dans le vert', 'Keep the flame in the green')} · <em id="ckPr"></em></small>`; }
  if (s.t === 'pick') { CK.cx = CK.cx || 0; X.o = shuffle(s.o.map((o, i) => ({ o, ok: i === 0 }))); P.innerHTML = `<div class="ckOpts">${X.o.map((q, i) => `<button data-i="${i}"><span>${q.o[0]}</span>${ckT(q.o[1], q.o[2])}</button>`).join('')}</div>`; P.querySelectorAll('.ckOpts button').forEach(b => b.onclick = () => ckPickO(b, +b.dataset.i)); }
  const g = $('ckGo'); if (g) { g.addEventListener('pointerdown', e => { e.preventDefault(); try { g.setPointerCapture(e.pointerId); } catch (_) { } ckPress(true); }); for (const n of ['pointerup', 'pointercancel']) g.addEventListener(n, () => ckPress(false)); g.addEventListener('contextmenu', e => e.preventDefault()); }
}
function ckPickO(b, i) { const X = CK.st; if (!X || CK.phase !== 'play') return; if (X.o[i].ok) { b.classList.add('ok'); const s = X.s; if (s.col) { ckLiq(CK.V, s.col, Math.max(CK.V.tlv || 0, .3)); } if (CK.V.bits && CK.R.v !== 'pan') ckBits(CK.V, s.col || '#4f8a3a', 6); ckSnd('plop'); ckDone(Math.max(0, 1 - X.k * .4)); } else if (!b.classList.contains('ko')) { b.classList.add('ko'); X.k++; Music.blip(-1); } }
function ckPress(dn) {
  if (CK.phase !== 'play' || !CK.st) { CK.hold = false; return; } const X = CK.st, s = X.s; if (dn && CK.hold) return; CK.hold = dn;
  if (dn && (s.t === 'cut' || s.t === 'pound') && !(X.lock > 0)) { const d = Math.abs(X.v - .5), q = d < .045 ? 1 : d < .1 ? .85 : d < .2 ? .45 : .1; X.sc += q; X.k++; X.hit = .2; X.lock = .16; X.q = q; ckSnd(s.t === 'cut' ? 'chop' : 'thud'); ckGrade(q); if (s.t === 'cut') { const st = X.k >= X.n ? 2 : X.k >= Math.ceil(X.n / 2) ? 1 : 0; if (st !== X.stage) { X.stage = st; ckStage.remove(CK.item); CK.item = ckIng(s.ing, st); CK.item.position.set(.72, .065, .03); ckStage.add(CK.item); } } else X.leaf.forEach((l, i) => { l.position.y -= .012; l.scale.multiplyScalar(.93); }); if (X.k >= X.n) { ckDone(X.sc / X.n, .35); if (s.t === 'cut') { const it = CK.item; setTimeout(() => { if (CK.on && CK.item === it) { ckStage.remove(it); if (CK.R.v !== 'pan') ckHop({ x: .72, z: .03 }, CK.V, CKC[s.ing]); } }, 420); } else setTimeout(() => CK.on && ckHop({ x: .72, z: .03 }, CK.V, '#3f7a28', 9), 380); } }
  if (dn && s.t === 'flip' && !(X.lock > 0)) { const v = X.v, q = v >= X.a && v <= X.b ? 1 : v > X.b ? Math.max(.1, 1 - (v - X.b) * 5) : Math.max(.05, 1 - (X.a - v) * 2.4); ckFlip(q); }
  if (!dn && (s.t === 'pour' || s.t === 'tea') && X.v > .04) { const m = (X.a + X.b) / 2, d = Math.abs(X.v - m), h = (X.b - X.a) / 2, q = d <= h ? 1 : Math.max(.05, 1 - (d - h) * 3.2); X.end = true; X.str.visible = false; ckGrade(q, X.v < X.a ? ckT('Pas assez', 'Not enough') : ckT('Trop !', 'Too much!')); ckDone(q); }
}
function ckFlip(q) { const X = CK.st; X.sc += q; X.k++; X.fl = .35; X.lock = .4; X.done = (X.done || 0) + 1; X.dk = Math.max(X.dk || 0, X.v); X.v = 0; X.sp += .05; ckSnd('sizz'); ckGrade(q, X.dk > .9 && q < .6 ? ckT('Ça brûle !', 'Burnt!') : ckT('Trop tôt', 'Too soon')); if (X.k >= X.n) ckDone(X.sc / X.n, .5); }
function ckGrade(q, bad) { const f = $('ckFb'); f.textContent = q >= .84 ? tr('Parfait !') : q >= .44 ? tr('Bien') : bad || tr('Raté'); f.className = q >= .84 ? 'g' : q >= .44 ? 'm' : 'b'; f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; if (q >= .84) Music.blip(1); }
function ckDone(q, wait = 0) { const X = CK.st, s = X.s; CK.sc[CK.i] = clamp(q, 0, 1); CK.phase = 'fb'; CK.pt = .75 + wait; if (s.t === 'pick') ckGrade(q, ckT('Pas du premier coup', 'Not first time')); if (s.t === 'pour') { if (s.col) ckLiq(CK.V, s.col, s.lv); } if (s.t === 'flip' && CK.V.bits && CK.R.v !== 'pan') setTimeout(() => CK.on && ckBits(CK.V, CKC[s.ing] || '#8f4a30', 8), 500); ckDots(); const g = $('ckGo'); if (g) g.disabled = true; CK.hold = false; }
function ckPadBind() {
  const p = $('ckPad'); let la = null; p.style.touchAction = 'none'; const mv = e => { if (la === null || !CK.st || CK.st.s.t !== 'stir') return; const r = p.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2), d = Math.atan2(Math.sin(a - la), Math.cos(a - la)); la = a; ckTurn(Math.abs(d), a); };
  p.addEventListener('pointerdown', e => { e.preventDefault(); try { p.setPointerCapture(e.pointerId); } catch (_) { } const r = p.getBoundingClientRect(); la = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); }); p.addEventListener('pointermove', mv); for (const n of ['pointerup', 'pointercancel']) p.addEventListener(n, () => la = null);
}
function ckTurn(d, a) { const X = CK.st; if (!X || CK.phase !== 'play') return; X.acc = (X.acc || 0) + d; if (a !== undefined) X.ta = a; }
function ckServe() {
  CK.phase = 'serve'; CK.pt = 1.5; CK.cx = -.72; $('ckStep').textContent = ckT('Le chef goûte…', 'The chef tastes it…'); $('ckPanel').innerHTML = ''; const d = CK.item = ckDish(CK.R); d.position.set(-.72, .001, .02); d.scale.setScalar(.01); CK.dish = d; ckStage.add(d); CK.V.visible = true; ckSnd('plop');
  const m = CK.sc.reduce((a, b) => a + b, 0) / CK.sc.length; CK.stars = Math.max(.5, Math.round(m * 10) / 2); if (m > .955) CK.stars = 5; else if (CK.stars === 5) CK.stars = 4.5;
}
function ckOver() {
  CK.phase = 'done'; const n = CK.stars, old = ckBest(CK.R.id); if (n > old) lsSet('qd-ck-' + CK.R.id, n); Music.blip(n >= 3 ? 1 : -1); if (n >= 4) hpSnd('crowd');
  const w = n >= 5 ? ckT('Parfait. Je t’embauche !', 'Perfect. You’re hired!') : n >= 4 ? ckT('Un délice ! On en redemande.', 'Delicious! We want more.') : n >= 3 ? ckT('C’est bon ! Encore un petit effort.', 'Tasty! Just a little more practice.') : n >= 2 ? ckT('Ça se mange… avec beaucoup d’eau.', 'Edible… with plenty of water.') : ckT('Hum… on va commander.', 'Hmm… let’s order in.'); $('ckStep').innerHTML = ckStars(n) + '<br>'; $('ckStep').append(w); chef.act = n >= 4 ? 'dance' : 'wave';
  const all = COOK.filter(r => ckBest(r.id) >= 4).length; if (all === COOK.length && !lsGet('qd-ckbadge')) { lsSet('qd-ckbadge', 1); toast(ckT('Badge : chef du quartier, 10 recettes réussies !', 'Badge: neighbourhood chef, all 10 recipes mastered!'), 'star'); }
  setTimeout(() => { if (!CK.on || CK.phase !== 'done') return; const R = CK.R; showResult(ckT(R.f, R.e), '', '', () => ckStart(R.id), () => { ckQuit(); setTimeout(() => openLot('cuisine'), 60); }); $('resB').innerHTML = ckStars(n); $('resS').textContent = `${w} ${ckT('Recettes à 4 étoiles et plus', 'Recipes with 4 stars or more')} : ${all}/${COOK.length}`; }, 1900);
}
const ckSteam = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(42), 3)); const p = new T.Points(g, new T.PointsMaterial({ map: glowTex, size: .16, color: '#ffffff', transparent: true, opacity: .32, depthWrite: false })); p.frustumCulled = false; p.visible = false; p.userData.s = Array.from({ length: 14 }, (_, i) => ({ u: i / 14, x: Math.random() - .5, z: Math.random() - .5 })); ckG.add(p); return p; })();
/* --- boucle --- */
function ckStep(dt0) {
  if (!CK.on) return; const dt = Math.min(dt0, .05), V = CK.V, W = (x, y, z) => new T.Vector3(CKX + x, CKY + y, CKZ + z); CK.t += dt; CK.pt -= dt; let hR = W(CK.x + .2, .2, .24), hL = W(CK.x - .2, .2, .24);
  if (CK.phase === 'intro' && CK.pt <= 0) ckNext(); else if (CK.phase === 'fb' && CK.pt <= 0) ckNext(); else if (CK.phase === 'serve') { const k = clamp((1.5 - CK.pt) / .4, 0, 1); CK.dish.scale.setScalar(Math.max(.01, 1 + Math.sin(k * Math.PI) * .15) * k + .001); if (CK.pt <= 0) ckOver(); hR = null; }
  const X = CK.st, P = $('ckPanel'), cur = P.querySelector('.ckBar b'), TL = CK.tool;
  if (X && X.s && CK.phase !== 'serve' && CK.phase !== 'done') {
    const s = X.s, play = CK.phase === 'play' && X === CK.st; X.t += dt; X.lock = Math.max(0, (X.lock || 0) - dt); X.hit = Math.max(0, (X.hit || 0) - dt);
    if (s.t === 'cut' || s.t === 'pound') { if (play) X.v = .5 + .5 * Math.sin(X.t * (s.t === 'cut' ? 3.1 : 3.8) + CK.i); const dn = X.hit > 0 ? Math.sin(X.hit / .2 * Math.PI) : 0;
      if (s.t === 'cut') { const kx = .72 - .13 + .26 * (X.k / X.n), ky = .3 - .2 * dn; TL.position.set(kx, ky, .16); TL.rotation.set(-1.45 + (1 - dn) * .35, 0, 0); hR = W(kx, ky + .02, .2); hL = W(kx - .17, .15, .12); } else { const ky = .3 - .17 * dn; TL.position.set(.72, ky - .06, .03); TL.rotation.set(.12, 0, 0); hR = W(.74, ky + .2, .08); hL = W(.7, ky + .12, .09); } }
    else if (s.t === 'pour' || s.t === 'tea') { const tea = s.t === 'tea'; if (play && CK.hold) { X.v = Math.min(1.02, X.v + dt * (tea ? .3 : .38)); if (Math.random() < dt * 9) ckSnd('pour'); if (X.v >= 1.01) ckPress(false); }
      const on = play && CK.hold, tx = tea ? -.72 : 0, top = tea ? .13 : V.position.y + (V.rim || .28); X.ti = lerp(X.ti || 0, on ? 1 : 0, Math.min(1, dt * 9)); const hh = tea ? .24 + .26 * Math.min(1, X.v * 1.6) * X.ti : .2; const k = s.w && CKP[s.w][1]; const off = tea ? .2 : k === 'jug' ? .16 : k === 'bottle' ? .2 : .12;
      TL.position.set(tx + off + .04, top + hh - (tea ? .1 : 0), .04); if (tea) TL.rotation.set(0, Math.PI, -X.ti * .62); else TL.rotation.set(0, 0, X.ti * (k === 'jar' ? 2.2 : 1.55)); hR = W(tx + off + (tea ? .2 : .06), top + hh + .02, .1); if (tea) hL = W(-.72 - .12, .1, .16);
      X.str.visible = on && X.ti > .5; if (X.str.visible) { const y1 = tea ? TL.position.y + .1 : TL.position.y + .02, y0 = tea ? .03 + X.v * .08 : V.position.y + (V.floor || .1); X.str.position.set(tx + (Math.random() - .5) * .004, (y1 + y0) / 2, .035); X.str.scale.set(s.w === 'oil' ? .7 : s.w && k !== 'jug' ? 2.2 : 1.1, y1 - y0, s.w && k === 'bowl' ? 2.2 : 1); }
      if (tea) { X.fill.scale.y = Math.max(.02, X.v); X.fill.position.y = .008 + X.v * .05; X.foam.visible = X.v > .1; X.foam.position.y = .012 + X.v * .1; } else if (play && V.liq && s.col) { if (X.v > .05) { const b = X.b0 === undefined ? (X.b0 = V.tlv || 0) : X.b0; ckLiq(V, s.col, 0); V.tlv = b + (s.lv - b) * Math.min(1, X.v / ((X.a + X.b) / 2)); } } }
    else if (s.t === 'stir') { const r = (X.acc || 0) / (dt || .016) / 6.283; X.acc = 0; X.w = lerp(X.w, r, Math.min(1, dt * 4)); X.v = clamp(X.w / 2.6, 0, 1); X.ang += Math.min(X.w, 3) * 6.283 * dt; if (play) { X.tt = (X.tt || 0) + dt; const ok = X.v > .32 && X.v < .68; if (ok) X.g = (X.g || 0) + dt; if (X.w > .15) X.k += dt; const pr = $('ckPr'); if (pr) pr.textContent = Math.min(100, Math.round((X.g || 0) / X.need * 100)) + ' %'; if (Math.random() < dt * X.w * 5) ckSnd('bub'); if (s.col) ckLiq(V, s.col, V.tlv); if ((X.g || 0) >= X.need || X.tt > 16) { const q = clamp((X.g || 0) / X.need, 0, 1) * clamp(1.25 - X.tt / 40 - (X.k - (X.g || 0)) / 14, .3, 1); ckGrade(q); ckDone(q); } } const rr = (V.inner || .1) * .55, a = X.ang; TL.position.set(Math.cos(a) * rr, V.position.y + (V.floor || .1) + .02, .02 + Math.sin(a) * rr); TL.rotation.set(.32 - Math.sin(a) * .2, 0, Math.cos(a) * .2); hR = W(Math.cos(a) * rr * .8 + .02, V.position.y + .36, .14 + Math.sin(a) * rr * .5); hL = W(-.24, V.position.y + .14, .14); const kn = $('ckKnob'); if (kn) kn.style.transform = `rotate(${a}rad) translateX(42px)`; if (V.bits) V.bits.rotation.y -= X.w * dt * 3; }
    else if (s.t === 'flip') { if (play && !(X.lock > 0)) { X.v += dt * X.sp; if (X.v >= 1.06) ckFlip(.05); } if (Math.random() < dt * 2.2) ckSnd('sizz'); X.fl = Math.max(0, (X.fl || 0) - dt); const u = 1 - X.fl / .35, c0 = C(s.ing === 'plantain' ? '#f0cf6a' : '#c9574e'), c1 = C(s.ing === 'plantain' ? '#d98a22' : '#8a4a26'), c2 = C('#1d1511'); X.pcs.children.forEach((m, i) => { const e = X.v, base = Math.min(1, (X.k / X.n) * .8 + e * .5), cc = c0.clone().lerp(c1, clamp(Math.max(base, e / .75), 0, 1)); if (e > .86) cc.lerp(c2, clamp((e - .86) * 4, 0, .9)); m.traverse(o => { if (o.isMesh && (s.ing !== 'skewer' || o.userData.meat)) o.material.color.copy(cc); }); m.position.y = X.fl > 0 ? Math.sin(u * Math.PI) * .13 : 0; m.rotation.x = X.fl > 0 ? u * Math.PI : 0; }); TL.position.set(.12, V.position.y + .07 + Math.sin(CK.t * 2) * .01 + (X.fl > 0 ? Math.sin(u * 3.14) * .1 : 0), .1); TL.rotation.set(.5, 0, -.5); hR = W(.27, V.position.y + .32, .2); hL = W(-.2, V.position.y + .12, .2); }
    else if (s.t === 'fire') { if (play) { X.vv = lerp(X.vv || 0, CK.hold ? .42 : -.34, Math.min(1, dt * 3.2)); X.v = clamp(X.v + (X.vv + Math.sin(X.t * 1.9) * .09) * dt, 0, 1); X.tt = (X.tt || 0) + dt; if (X.v > X.a && X.v < X.b) X.g = (X.g || 0) + dt; const pr = $('ckPr'); if (pr) pr.textContent = Math.max(0, Math.ceil(X.need + 1 - X.tt)) + ' s'; if (Math.random() < dt * 7 * X.v) ckSnd('bub'); if (s.col && V.liq && V.liq.visible) ckLiq(V, s.col, V.tlv); if (X.tt >= X.need + 1) { const q = clamp((X.g || 0) / (X.need * .86), 0, 1); ckGrade(q, X.v > X.b ? ckT('Trop fort', 'Too hot') : ckT('Pas assez chaud', 'Not hot enough')); ckDone(q); } } hR = W(.3, .1, .3); hL = W(-.22, .2, .24); if (V.liq) V.liq.position.x = Math.sin(CK.t * 30) * .001 * X.v; CK.fl = X.v; }
    else if (s.t === 'pick') { hR = W(CK.x + .16, .16, .24); hL = W(CK.x - .1, .32, .2); }
    if (cur) cur.style.left = clamp(X.v, 0, 1) * 100 + '%';
  }
  if (CK.phase === 'done') hR = hL = null; CK.hR = hR; CK.hL = hR ? hL : null;
  // liquide, morceaux, couvercle, flamme, vapeur
  if (V.liq) { V.lv = lerp(V.lv, V.tlv, Math.min(1, dt * 4)); const y = V.floor + V.lv * (V.rim - V.floor) * .86; V.liq.position.y = y; V.liq.material.color.lerp(V.tc, Math.min(1, dt * 2)); V.bits.children.forEach(b => { b.position.y = y + b.userData.dy + Math.sin(CK.t * 3 + b.userData.a * 4) * .003; }); }
  if (V.lid) { const on = CK.lidOn, k = Math.min(1, dt * 7), tj = CK.R.v === 'taj'; V.lid.position.x = lerp(V.lid.position.x, on ? 0 : tj ? -.34 : -.34, k); V.lid.position.y = lerp(V.lid.position.y, on ? V.position.y + V.rim + (tj ? -.012 : .005) + Math.abs(Math.sin(CK.t * 13)) * .006 : 0, k); V.lid.position.z = lerp(V.lid.position.z, on ? V.position.z : -.16, k); }
  for (let i = ckDyn.length - 1; i >= 0; i--) { const f = ckDyn[i]; f.t += dt / .45; const u = clamp(f.t, 0, 1); f.m.position.lerpVectors(f.a, f.b, u); f.m.position.y += Math.sin(u * Math.PI) * .28; f.m.rotation.x += dt * 9; if (f.t >= 1) { ckStage.remove(f.m); ckDyn.splice(i, 1); if (Math.random() < .5) ckSnd('plop'); } }
  const hot = X && X.s ? (X.s.t === 'fire' ? X.v : X.s.t === 'flip' ? .5 + X.v * .6 : V.liq && V.tlv > .4 ? .2 : 0) : 0; ckSteam.visible = hot > .05 || CK.phase === 'serve' || CK.phase === 'done'; if (ckSteam.visible) { const a = ckSteam.geometry.attributes.position, sx = CK.phase === 'serve' || CK.phase === 'done' ? -.72 : 0, sy = sx ? .12 : V.position.y + (V.rim || .28); ckSteam.userData.s.forEach((q, i) => { q.u = (q.u + dt * .5) % 1; a.setXYZ(i, sx + q.x * .2 + Math.sin(CK.t * 2 + i) * .03, sy + q.u * .55, .02 + q.z * .15); }); a.needsUpdate = true; ckSteam.material.opacity = .1 + .3 * Math.max(hot, .4); }
  if (ckFlame) { const h = CK.phase === 'play' || CK.phase === 'fb' ? (X && X.s && X.s.t === 'fire' ? .3 + X.v * 1.3 : .55) : 0; ckFlame.visible = h > 0; ckFlame.children.forEach((f, i) => { f.scale.set(1, h * (.8 + Math.sin(CK.t * 21 + i * 2) * .25), 1); }); }
  // cuisinier et caméra
  const px = CK.x; CK.x = lerp(CK.x, CK.cx, Math.min(1, dt * 4.5)); CK.vx = (CK.x - px) / (dt || .016); me.x = (CKX + CK.x + .02) / S + CTR; me.y = (CKZ + .62) / S + CTR; me.path = []; me.manual = true; me.moving = false; me.hidden = 0; me.yOff = 0; me.face = Math.PI; if (CK.phase !== 'done') me.act = 'idle'; chef.face = CK.phase === 'done' || CK.phase === 'serve' ? Math.PI * .62 : Math.PI * .72;
  const wide = innerWidth / innerHeight > 1, k = Math.min(1, dt0 * 3); cine = null; cam.follow = false; const cxx = CKX + CK.x * .85 - (wide ? .0 : 0) - (CK.phase === 'serve' || CK.phase === 'done' ? .2 : 0); camT.x = lerp(camT.x, cxx, k); camT.z = lerp(camT.z, CKZ + .12, k); camT.y = lerp(camT.y, wide ? -.3 : -.5, k); cam.yaw = lerp(cam.yaw, nearAngle(cam.yaw, Math.PI), k); cam.pitch = lerp(cam.pitch, .6, k); cam.dist = lerp(cam.dist, CK.phase === 'done' ? 3.3 : wide ? 2.95 : 2.75, k);
}
function ckKey(e, down) {
  const k = e.key.toLowerCase(); if (!$('result').classList.contains('hide')) return; if (down && k === 'escape') return ckQuit(); if (k === ' ' || k === 'enter') { e.preventDefault(); if (!e.repeat) ckPress(down); }
  if (down && !e.repeat && (k === 'arrowleft' || k === 'arrowright') && CK.st && CK.st.s && CK.st.s.t === 'stir') { e.preventDefault(); if (CK.lk !== k) { CK.lk = k; CK.st.kq = 1; ckTurn(Math.PI * .55); } }
  if (down && CK.st && CK.st.s && CK.st.s.t === 'pick') { const n = parseInt(k, 10); const b = $('ckPanel').querySelectorAll('.ckOpts button')[n - 1]; if (b) b.click(); }
}
let ckFlame = null; $('ckQuit').onclick = () => ckQuit(); addEventListener('blur', () => { if (CK.on && CK.hold) ckPress(false); });
if (T.GLTFLoader && !FILM.on) setTimeout(() => new T.GLTFLoader().load('models/cuisine.glb', gl => {
  gl.scene.children.slice().forEach(c => { ckKit[c.name] = c; c.rotation.set(0, 0, 0); });
  ckDecor = new T.Group(); ckG.add(ckDecor); const st = ckK('stove_single_countertop', .36); st.children[0].position.y = -.93 * .36; ckDecor.add(st);
  const pz = [['jar_A_medium', 1.28, -.22], ['jar_B_medium', 1.12, -.24], ['jar_C_medium', 1.32, -.02], ['bowl', -1.25, -.12]]; for (const [n, x, z] of pz) { const o = ckK(n, .32); o.position.set(x, 0, z); ckDecor.add(o); }
  for (const [n, x] of [['crate_tomatoes', -1.15], ['crate_onions', -.4], ['crate_carrots', .4], ['crate_potatoes', 1.15]]) { const o = ckK(n, .34); o.position.set(x, -CKY, -.82); ckDecor.add(o); }
  ckFlame = new T.Group(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, f = new T.Mesh(new T.ConeGeometry(.014, .06, 6), new T.MeshBasicMaterial({ color: i % 2 ? '#ff9a2e' : '#4aa8ff' })); f.position.set(Math.cos(a) * .085, .095, Math.sin(a) * .085 + .02); ckFlame.add(f); } ckFlame.visible = false; ckG.add(ckFlame);
}, undefined, e => console.warn('cuisine indisponible', e)), 1500);

/* ---------------- arcade : test de réflexes ---------------- */
let RX = { on: false };
function rxStart() {
  hideLot(); RX = { on: true, round: 0, times: [], state: 'wait', t0: 0, timer: null };
  $('rxUI').classList.remove('hide'); rxNext();
}
function rxNext() {
  const pad = $('rxPad'); clearTimeout(RX.timer);
  if (RX.round >= 5) return rxEnd();
  RX.state = 'wait'; pad.className = 'wait'; pad.textContent = LANG === 'en' ? 'Wait for green…' : 'Attends le vert…';
  RX.timer = setTimeout(() => { RX.state = 'go'; RX.t0 = performance.now(); pad.className = 'go'; pad.textContent = LANG === 'en' ? 'NOW!' : 'MAINTENANT !'; }, 900 + Math.random() * 2200);
  $('rxInfo').textContent = `${LANG === 'en' ? 'Round' : 'Manche'} ${RX.round + 1} / 5`;
}
function rxHit() {
  if (!RX.on) return; const pad = $('rxPad');
  if (RX.state === 'wait') { clearTimeout(RX.timer); RX.state = 'early'; pad.className = 'early'; pad.textContent = LANG === 'en' ? 'Too early! Tap to retry' : 'Trop tôt ! Touche pour recommencer'; return; }
  if (RX.state === 'early') { rxNext(); return; }
  if (RX.state === 'go') { const ms = Math.round(performance.now() - RX.t0); RX.times.push(ms); RX.round++; RX.state = 'shown'; pad.className = 'shown'; pad.textContent = ms + ' ms'; Music.blip(1); setTimeout(rxNext, 900); }
}
function rxEnd() {
  RX.on = false; $('rxUI').classList.add('hide');
  const avg = Math.round(RX.times.reduce((a, b) => a + b, 0) / RX.times.length), prev = +(lsGet('qd-rx') || 0), best = prev ? Math.min(prev, avg) : avg; lsSet('qd-rx', best);
  showResult(LANG === 'en' ? 'Reflex test' : 'Test de réflexes', avg + ' ms', (LANG === 'en' ? 'Average over 5 rounds · Best: ' : 'Moyenne sur 5 manches · Record : ') + best + ' ms', rxStart, () => {});
}
$('rxPad').addEventListener('pointerdown', e => { e.preventDefault(); rxHit(); });
$('rxQuit').onclick = () => { clearTimeout(RX.timer); RX.on = false; $('rxUI').classList.add('hide'); };
addEventListener('keydown', e => { if (RX.on && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); rxHit(); } });

applyLang();
/* ---------------- boucle ---------------- */
let last = performance.now();
const camEase = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function frame(nowT) {
  const dt = Math.min(.1, (nowT - last) / 1000); last = nowT; const t = nowT / 1000; U.uTime.value = t;
  if (party > 0) party -= dt;
  // caméra
  if (titleMode) { const a = t * .045; camT.set(Math.cos(a) * 12, 0, Math.sin(a) * 12); cam.yaw = a + Math.PI * .9; cam.pitch = .55; cam.dist = small ? 125 : 100; }
  else if (cine) {
    cine.t += dt / cine.dur; const e = camEase(Math.min(1, cine.t)), f = cine.from, to = cine.to;
    camT.x = lerp(f.x, to.x, e); camT.z = lerp(f.z, to.z, e); cam.yaw = lerp(f.yaw, to.yaw, e); cam.pitch = lerp(f.pitch, to.pitch, e); cam.dist = lerp(f.dist, to.dist, e);
    if (cine.t >= 1) { const th = cine.then; cine = null; th && th(); }
  } else if (cam.follow && started) { const k = Math.min(1, dt * 3.5); camT.x = lerp(camT.x, wx(me.x), k); camT.z = lerp(camT.z, wz(me.y), k); }
  manualMove(dt);
  placeCamera(); updateSky(t);
  // monde
  for (const s of sims) s.update(dt, t);
  for (const s of residents.values()) s.update(dt, t);
  for (const s of peers.values()) stepPeer(s, dt, t);
  if (started) me.update(dt, t);
  mo.update(dt, t); chef.update(dt, t); vendors.forEach(v => v.update(dt, t));
  zoneScreens.forEach((m, i) => m.emissive.setHSL((t * .08 + i * .23) % 1, .8, .5)); zoneLanterns.forEach(m => m.emissiveIntensity = .35 + LIT * 2.2); updateEvent(); tourStep(dt); updateAct(dt); bbStep(dt, t); hpStep(dt); ckStep(dt); dnStep(); gyStep(dt, t); updateSeason(dt, t); autoQual(dt);
  if (started && NIGHT > .6) quest('night');
  if (started && me.moving && pigeons.some(p => p.fly <= 0 && Math.hypot(p.x - me.x, p.y - me.y) < 1.3)) quest('pigeons');
  dj.update(dt, t); kids.forEach(k => updateKid(k, dt, t)); critters.forEach(c => updateCritter(c, dt, t)); updateCars(dt);
  { const movers = [me, ...sims, ...residents.values(), ...peers.values()].filter(s => s.moving && s.av.g.visible); const near = (x, y) => movers.some(s => Math.hypot(s.x - x, s.y - y) < 1.3); pigeons.forEach(p => updatePigeon(p, dt, t, near)); }
  if ((chatClock -= dt) <= 0) { chatClock = .5; socialize(); }
  meMarker.visible = started && me.av.g.visible && !BB.on && !HP.on && !CK.on && !DN.on && !GY.on; meMarker.position.set(wx(me.x), 2.15 + Math.sin(t * 2.4) * .08, wz(me.y)); meMarker.rotation.y = t * 2;
  destRing.visible = !!(marker && me.path.length); if (destRing.visible) { destRing.position.set(wx(marker.x), .08, wz(marker.y)); const s0 = 1 + Math.sin(t * 6) * .12; destRing.scale.set(s0, 1, s0); }
  // fontaine
  { const a = jetPts.geometry.attributes.position.array, [X, Z] = jetPts.userData.c;
    fountainJets.forEach((j, i) => { j.t = (j.t + dt * .55 * j.v) % 1; const r = j.t * 1.15 * j.v, h = 2.5 + j.t * 2.8 * j.v - j.t * j.t * 3.6; a[i * 3] = X + Math.cos(j.a) * r; a[i * 3 + 1] = Math.max(.62, h); a[i * 3 + 2] = Z + Math.sin(j.a) * r; });
    jetPts.geometry.attributes.position.needsUpdate = true; }
  // fumée
  { const a = smokeGeo.attributes.position.array; chimneys.forEach((c, ci) => { for (let k = 0; k < 14; k++) { const p = ((t * .18 + k / 14 + ci * .13) % 1), i = (ci * 14 + k) * 3; a[i] = c.x + p * 3 + Math.sin(t + k) * .3; a[i + 1] = c.y + p * 7; a[i + 2] = c.z + p * 1.2; } }); smokeGeo.attributes.position.needsUpdate = true; smoke.material.opacity = .28 * (1 - NIGHT * .5); }
  // lucioles, papillons, oiseaux
  if (LIT > .05) { const a = fireflyGeo.attributes.position.array; ffData.forEach((f, i) => { a[i * 3] = wx(f.x + Math.sin(t * .4 + f.p) * 1.2); a[i * 3 + 1] = .6 + Math.sin(t * 1.3 + f.p * 2) * .5 + 1; a[i * 3 + 2] = wz(f.y + Math.cos(t * .3 + f.p) * 1.2); }); fireflyGeo.attributes.position.needsUpdate = true; }
  butterflies.forEach((b, i) => { const u = b.userData; b.visible = NIGHT < .4 && !RAIN; if (!b.visible) return; b.position.set(u.x + Math.sin(t * .5 + u.p) * 4, 1 + Math.sin(t * 2 + u.p) * .5, u.z + Math.cos(t * .4 + u.p * 2) * 4); b.rotation.y = t * .5 + u.p; const fl = Math.sin(t * 22 + i) * 1.1; b.children[0].rotation.y = fl; b.children[1].rotation.y = -fl; });
  flocks.forEach(f => { f.grp.visible = NIGHT < .5 && !RAIN; f.a += dt * f.sp; f.grp.position.set(Math.cos(f.a) * f.r, f.h + Math.sin(f.a * 3) * 3, Math.sin(f.a) * f.r); f.grp.rotation.y = -f.a; f.birds.forEach((b, i) => { const p = b.geometry.attributes.position, fl = Math.sin(t * 9 + i) * .35; p.setY(1, fl); p.setY(4, fl); p.needsUpdate = true; }); });
  // drapeau, balançoire, gyrophare
  flags.forEach(fg => { const p = fg.attributes.position, b = fg.userData.base; for (let i = 0; i < p.count; i++) { const x = b[i * 3]; p.setZ(i, Math.sin(x * 2.4 - t * 4) * .14 * x); } p.needsUpdate = true; fg.computeVertexNormals(); });
  swing.rotation.x = Math.sin(t * 1.8) * .5;
  blinkers.forEach(b => b.visible = Math.sin(t * 3) > 0);
  // piste de danse et projecteurs
  const on = LIT > .2 || party > 0;
  danceTiles.forEach(d => { if (on) { d.m.emissive.setHSL(((d.i * 47 + d.j * 83 + Math.floor(t * 3) * 60) % 360) / 360, .9, .5); d.m.emissiveIntensity = 1.2; } else d.m.emissiveIntensity = 0; });
  spots.forEach((s, k) => { s.material.opacity = on ? .16 : 0; s.material.color.setHSL(((t * 60 + k * 90) % 360) / 360, 1, .6); s.rotation.x = Math.sin(t * 1.3 + k) * .5 - .2; s.rotation.z = Math.cos(t * 1.1 + k * 2) * .5 + .5; });
  if (fountainWater) fountainWater.material.opacity = .82 + Math.sin(t * 3) * .05;
  // pluie
  if (RAIN) { const a = rainArr; for (let i = 0; i < rainN; i++) { const o = i * 6; a[o + 1] -= dt * 26; a[o + 4] -= dt * 26; if (a[o + 1] < 0) { const x = rr(-40, 40), z = rr(-40, 40), y = 36 + rr(0, 8); a.set([x, y, z, x + .08, y + .7, z + .04], o); } } rainGeo.attributes.position.needsUpdate = true; rain.position.set(camT.x, 0, camT.z); }
  if (CINE && (t % 1) < dt) { const near = started && !document.hidden && camera.position.distanceTo(CINE.pos) < 75; if (near && !CINE.playing) { CINE.playing = true; CINE.vid.play().then(() => { CINE.mat.map = CINE.vt; CINE.mat.needsUpdate = true; }).catch(() => { CINE.playing = false; }); } else if (!near && CINE.playing) { CINE.playing = false; CINE.vid.pause(); } }
  const bloom = qualApplied === 'high' && LIT > .25;
  if (bloom) makeComposer();
  if (bloom && composer) { skyU.uLin.value = 1; bloomPass.strength = .35 + .55 * LIT; bloomPass.threshold = .7; composer.render(); }
  else { skyU.uLin.value = 0; renderer.render(scene, camera); }
  drawTags();
  if (!$('cas').classList.contains('hide')) { casAv.g.rotation.y = lerp(casAv.g.rotation.y, casYaw + Math.sin(t * .45) * .18, Math.min(1, dt * 5)); casSim.act = (t % 7) < 1.6 ? 'wave' : 'idle'; animate(casAv, casSim, dt, t); podRing.material.color.setHSL(.29, .75, .5 + Math.sin(t * 3) * .1); renderCas(t); }
  if (!frame.shown) { frame.shown = true; const ld = $('loader'); if (ld) { ld.classList.add('out'); setTimeout(() => ld.remove(), 700); } }
  if (!FILM.on) requestAnimationFrame(frame);
}
requestAnimationFrame(t => { last = t; frame(t); });
}
