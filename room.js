// =============================================================================
//  room.js — the homepage as Gourav's studio, one explorable 3D room
//
//  Every object in the room opens a part of the site:
//    monitor on the desk  → Work        (featured cases + full index)
//    pinboard of photos   → About
//    shelf of die-cast    → Off the clock (Hot Wheels, the E30)
//    TV                   → References  (what people say)
//    wardrobe             → Toolkit     (skills, tools, résumé)
//    neon sign            → Contact
//    framed degree        → NIFT
//    basketball hoop      → just a hoop. Click it.
//  Gourav himself stands in the room as a point-mesh avatar that follows the
//  cursor; click his face and he says hello.
//
//  The text lives in the DOM ([data-room] sections). This file moves the
//  camera to the object and opens the drawer that holds that section.
//  Without WebGL or with reduced motion, html.no-room shows a plain page.
// =============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const canvas = document.querySelector('[data-room-canvas]');
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
function pixels(img) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  return g.getImageData(0, 0, c.width, c.height);
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
function box(w, h, d, m, x = 0, y = 0, z = 0) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true;
  return b;
}

/* ---------- palette: night studio, graphite walls, oak, one sage rug ---------- */
const C = {
  wall: 0x59605f, wall2: 0x4f5655, floor: 0x5a4433, oak: 0x8a6a4c, oakDark: 0x4c3a2b,
  black: 0x141518, steel: 0x9aa0a8, cork: 0xa47c55, rug: 0x5d6f63, paper: 0xece8df,
};

/* ---------- the avatar: Gourav's portrait as a point mesh ---------- */
const FACE_VS = /* glsl */`
  uniform float uTime, uBurst, uMouseStr, uPR, uSize;
  uniform vec3 uMouse;
  attribute vec3 aColor, aRnd; attribute float aSeed;
  varying vec3 vColor; varying float vA;
  void main() {
    vec3 p = position;
    p.z += sin(uTime * 1.4 + position.y * 6.0 + aSeed * 6.28) * 0.012;
    vec2 dv = p.xy - uMouse.xy;
    float inf = smoothstep(0.35, 0.0, length(dv)) * uMouseStr;
    p.z += inf * 0.25;
    p += aRnd * (1.5 + aSeed * 3.0) * uBurst * uBurst;
    float lum = dot(aColor, vec3(0.299, 0.587, 0.114));
    vColor = mix(aColor, vec3(lum) * vec3(0.92, 0.97, 1.05), 0.45) * 1.25 + inf * 0.25;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = max(uSize / max(-mv.z, 0.4), 1.6 * uPR);
    vA = 1.0 - uBurst * 0.6;
  }`;
const FACE_FS = /* glsl */`
  varying vec3 vColor; varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, vA);
  }`;
function buildAvatar(Cimg, Dimg, step, uniforms) {
  const W = Cimg.width, H = Cimg.height;
  const pos = [], col = [], rnd = [], seed = [];
  const s = 1.25 / W, e = 5;
  const solid = (x, y) => x >= 0 && y >= 0 && x < W && Dimg.data[(y * W + x) * 4 + 3] > 200;
  for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
    const i = (y * W + x) * 4;
    if (!solid(x, y) || !solid(x - e, y) || !solid(x + e, y) || !solid(x, y - e)) continue;   // trims the pale cut-out fringe
    pos.push((x - W / 2) * s, -(y - H / 2) * s, (Dimg.data[i] / 255) * 0.5);
    col.push(Cimg.data[i] / 255, Cimg.data[i + 1] / 255, Cimg.data[i + 2] / 255);
    const th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1);
    rnd.push(Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph));
    seed.push(Math.random());
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aRnd', new THREE.Float32BufferAttribute(rnd, 3));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
  return new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms, vertexShader: FACE_VS, fragmentShader: FACE_FS,
    transparent: true,
  }));
}

/* ---------- textures drawn on canvas ---------- */
const floorTex = () => canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#5a4433'; g.fillRect(0, 0, w, h);
  const pw = w / 8;
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 4; j++) {
      const off = (i % 2) * h / 8, y0 = j * h / 4 + off;
      const l = 0.86 + Math.random() * 0.22;
      g.fillStyle = `rgb(${90 * l | 0},${68 * l | 0},${51 * l | 0})`;
      g.fillRect(i * pw + 1, y0 + 1, pw - 2, h / 4 - 2);
      g.strokeStyle = 'rgba(0,0,0,0.08)';
      for (let k = 0; k < 6; k++) { g.beginPath(); const x = i * pw + Math.random() * pw; g.moveTo(x, y0); g.bezierCurveTo(x + 6, y0 + 60, x - 6, y0 + 140, x + 3, y0 + h / 4); g.stroke(); }
    }
  }
});
const corkTex = () => canvasTex(512, 320, (g, w, h) => {
  g.fillStyle = '#a47c55'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '70,45,25' : '220,180,130'},${Math.random() * 0.35})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
});
const neonTex = () => canvasTex(1024, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.font = '600 104px "Archivo", "Arial Narrow", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(190,225,255,1)'; g.shadowBlur = 36;
  g.fillStyle = '#e9f5ff';
  for (let i = 0; i < 3; i++) g.fillText('OPEN FOR WORK', w / 2, h / 2);
});
const diplomaTex = () => canvasTex(400, 300, (g, w, h) => {
  g.fillStyle = '#efe9dc'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#b9ab8c'; g.lineWidth = 6; g.strokeRect(18, 18, w - 36, h - 36);
  g.fillStyle = '#3b352b'; g.textAlign = 'center';
  g.font = '600 24px Georgia, serif'; g.fillText('Bachelor of Design', w / 2, 110);
  g.font = '15px Georgia, serif'; g.fillText('National Institute of Fashion Technology', w / 2, 150);
  g.fillText('Kolkata · 2022', w / 2, 176);
  g.fillStyle = '#8c2f2f'; g.beginPath(); g.arc(w / 2, 232, 18, 0, 7); g.fill();
});
const wardrobeTex = () => canvasTex(512, 1024, (g, w, h) => {
  g.fillStyle = '#d9d4ca'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 4;
  g.strokeRect(20, 20, w / 2 - 30, h - 40); g.strokeRect(w / 2 + 10, 20, w / 2 - 30, h - 40);
  g.fillStyle = '#2a2a2a'; g.font = '600 30px "JetBrains Mono", monospace'; g.textAlign = 'center';
  g.fillText('TOOLKIT', w / 2, h * 0.18);
});

/* ========================================================================== */
async function init() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { throw new Error('no webgl'); }
  const small = innerWidth < 760;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;           // the room is still: redraw shadows only when something moves
  renderer.shadowMap.needsUpdate = true;
  renderer.setClearColor(0x0b0c0f, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 80);

  /* ---- lights ---- */
  scene.add(new THREE.HemisphereLight(0xc3cbe0, 0x4a3d32, 1.5));
  const key = new THREE.DirectionalLight(0xe6e9f5, 1.5);       // moonlight through an unseen window
  key.position.set(5, 8, 5); key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 });
  key.shadow.bias = -0.0008; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  scene.add(key);
  const lamp = new THREE.PointLight(0xffd9a8, 7, 6, 1.6);       // desk lamp, warm
  lamp.position.set(-2.1, 1.75, -2.25); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.002; lamp.shadow.normalBias = 0.04;
  scene.add(lamp);
  const glow = new THREE.PointLight(0xbfd8ff, 3, 4, 2);          // monitor + neon spill
  glow.position.set(-0.6, 1.5, -1.6); scene.add(glow);
  const tvGlow = new THREE.PointLight(0xc8d6ff, 2, 3.5, 2);
  tvGlow.position.set(-3.2, 1.3, 1.6); scene.add(tvGlow);

  /* ---- shell: floor slab + two walls, a diorama floating in the dark ---- */
  const room = new THREE.Group(); scene.add(room);
  const ft = floorTex(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(1, 1);
  const floor = box(8, 0.3, 6.4, mat(0xffffff, { map: ft, roughness: 0.65 }), 0, -0.15, 0);
  room.add(floor);
  room.add(box(8, 3.4, 0.25, mat(C.wall), 0, 1.7, -3.325));
  room.add(box(0.25, 3.4, 6.65, mat(C.wall2), -4.125, 1.7, -0.075));
  room.add(box(8, 0.12, 0.04, mat(C.oakDark), 0, 0.06, -3.18));        // skirting
  room.add(box(0.04, 0.12, 6.4, mat(C.oakDark), -3.98, 0.06, 0));
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.02, 64), mat(C.rug, { roughness: 1 }));
  rug.position.set(0.6, 0.01, 0.6); rug.scale.set(1.25, 1, 0.85); rug.receiveShadow = true; room.add(rug);

  const hot = [];                    // clickable groups
  const mk = (key2, label, hint) => { const g = new THREE.Group(); g.userData = { key: key2, label, hint }; room.add(g); hot.push(g); return g; };

  /* ---- desk + monitor (Work) ---- */
  const desk = new THREE.Group(); room.add(desk);
  const oak = mat(C.oak, { roughness: 0.55 }), black = mat(C.black, { roughness: 0.5 });
  desk.add(box(2.6, 0.07, 0.95, oak, -1.2, 0.78, -2.6));
  for (const [x, z] of [[-2.42, -3.0], [0.02, -3.0], [-2.42, -2.2], [0.02, -2.2]]) desk.add(box(0.06, 0.78, 0.06, black, x, 0.39, z));
  const work = mk('work', 'Work', '13 projects');
  work.add(box(0.12, 0.32, 0.06, black, -1.0, 0.97, -2.9));               // stand
  work.add(box(0.36, 0.02, 0.24, black, -1.0, 0.825, -2.85));
  work.add(box(1.36, 0.8, 0.05, black, -1.0, 1.42, -2.82));                 // bezel
  const shots = ['demand', 'payment', 'otp', 'bisleri', 'ds'];
  const texLoader = new THREE.TextureLoader();
  const shotTex = shots.map((n) => { const t = texLoader.load(`assets/cinema/${n}.webp`); t.colorSpace = THREE.SRGBColorSpace; return t; });
  const screenMat = new THREE.MeshBasicMaterial({ map: shotTex[0], toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.72), screenMat);
  screen.position.set(-1.0, 1.42, -2.79); work.add(screen);
  work.add(box(0.9, 0.025, 0.28, mat(0x2b2d31), -1.0, 0.83, -2.3));         // keyboard
  // lamp
  const lampG = new THREE.Group(); room.add(lampG);
  lampG.add(box(0.2, 0.03, 0.2, black, -2.2, 0.83, -2.75));
  const arm = box(0.025, 0.75, 0.025, black, -2.2, 1.2, -2.75); arm.rotation.z = 0.25; lampG.add(arm);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.2, 24, 1, true), mat(C.black, { side: THREE.DoubleSide }));
  shade.position.set(-2.1, 1.62, -2.6); shade.rotation.x = 0.5; lampG.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfff1d6 }));
  bulb.position.set(-2.1, 1.56, -2.55); lampG.add(bulb);
  // chair
  const chair = new THREE.Group(); chair.position.set(-0.35, 0, -1.55); chair.rotation.y = -0.5; room.add(chair);
  chair.add(box(0.55, 0.07, 0.55, mat(0x33363d), 0, 0.5, 0));
  chair.add(box(0.55, 0.6, 0.06, mat(0x33363d), 0, 0.85, 0.26));
  chair.add(box(0.05, 0.45, 0.05, black, 0, 0.25, 0));
  chair.add(box(0.6, 0.03, 0.06, black, 0, 0.03, 0)); chair.add(box(0.06, 0.03, 0.6, black, 0, 0.03, 0));
  // mug + notebook
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 20), mat(C.paper)); mug.position.set(-1.68, 0.87, -2.42); mug.castShadow = true; room.add(mug);
  room.add(box(0.32, 0.02, 0.22, mat(0x1d2a4a), -1.95, 0.825, -2.3));

  /* ---- neon sign (Contact) ---- */
  const contact = mk('contact', 'Contact', 'Open for work');
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.475), new THREE.MeshBasicMaterial({ map: neonTex(), transparent: true, toneMapped: false, depthWrite: false }));
  neon.position.set(-1.0, 2.55, -3.165); contact.add(neon);
  contact.add(box(2.0, 0.5, 0.02, mat(0x1b1d20), -1.0, 2.55, -3.19)); // backing board

  /* ---- framed degree (NIFT) ---- */
  const nift = mk('nift', 'NIFT Kolkata', 'The college years');
  nift.add(box(0.62, 0.48, 0.04, mat(C.black), -3.0, 2.15, -3.18));
  const dip = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.4), mat(0xffffff, { map: diplomaTex() }));
  dip.position.set(-3.0, 2.15, -3.155); nift.add(dip);

  /* ---- pinboard of photos (About) ---- */
  const about = mk('about', 'About', 'Who I am');
  about.add(box(1.7, 1.05, 0.04, mat(C.oakDark), 1.15, 1.75, -3.18));
  const cork = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.95), mat(0xffffff, { map: corkTex() }));
  cork.position.set(1.15, 1.75, -3.155); about.add(cork);
  const pins = [[0.62, 2.0, -0.08], [1.05, 1.98, 0.06], [1.5, 2.02, -0.05], [0.8, 1.5, 0.07], [1.25, 1.5, -0.04], [1.68, 1.52, 0.09]];
  pins.forEach(([x, y, r], i) => {
    const t = texLoader.load(`assets/profile/0${i + 1}.jpg`); t.colorSpace = THREE.SRGBColorSpace;
    const pol = new THREE.Group(); pol.position.set(x, y, -3.145 + i * 0.0015); pol.rotation.z = r;
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.36), mat(C.paper));
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.27), mat(0xffffff, { map: t }));
    photo.position.set(0, 0.025, 0.001);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), mat(0xd23b3b)); pin.position.set(0, 0.15, 0.01);
    pol.add(frame, photo, pin); about.add(pol);
  });

  /* ---- wardrobe (Toolkit) ---- */
  const kit = mk('toolkit', 'Toolkit', 'Skills, tools & résumé');
  const wPaint = mat(0x9d988c, { roughness: 0.7 });
  kit.add(box(1.3, 2.5, 0.7, [wPaint, wPaint, wPaint, wPaint, mat(0xb9b2a4, { map: wardrobeTex(), roughness: 0.7 }), wPaint], 3.05, 1.25, -2.85));
  kit.add(box(0.03, 0.3, 0.03, mat(C.steel, { metalness: 0.8, roughness: 0.3 }), 2.98, 1.3, -2.48));
  kit.add(box(0.03, 0.3, 0.03, mat(C.steel, { metalness: 0.8, roughness: 0.3 }), 3.12, 1.3, -2.48));

  /* ---- shelf of die-cast cars (Off the clock) ---- */
  const off = mk('off', 'Off the clock', 'Hot Wheels & the E30');
  const sideM = mat(C.oakDark);
  off.add(box(0.03, 2.2, 1.9, sideM, -3.97, 1.1, -0.9));                   // back
  off.add(box(0.36, 2.2, 0.04, sideM, -3.8, 1.1, -1.83), box(0.36, 2.2, 0.04, sideM, -3.8, 1.1, 0.03));
  const shelfM = mat(C.oak, { roughness: 0.5 });
  const carCols = [0xc9372c, 0x2f6fd6, 0xe8c547, 0x1d1d1f, 0xe7e7e7, 0x3aa262, 0xff7a1a, 0x8a3fd1, 0x9fb3c8];
  // a 1:64 coupe: side profile extruded across its width
  const profile = (pts, w) => {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.004, bevelSegments: 2 });
    return g.translate(0, 0, -w / 2);
  };
  const carGeo = profile([[-0.07, 0.012], [0.07, 0.012], [0.071, 0.027], [0.034, 0.034], [0.012, 0.053], [-0.03, 0.053], [-0.05, 0.036], [-0.071, 0.035]], 0.052);
  const glassGeo = profile([[0.029, 0.036], [0.011, 0.0495], [-0.028, 0.0495], [-0.044, 0.037]], 0.0545);
  const wheelGeo = new THREE.CylinderGeometry(0.0145, 0.0145, 0.066, 18), glassM = mat(0x0e1116, { roughness: 0.15, metalness: 0.3 });
  [0.35, 0.85, 1.35, 1.85].forEach((y, si) => {
    off.add(box(0.36, 0.03, 1.82, shelfM, -3.8, y, -0.9));
    if (si === 3) return;
    for (let k = 0; k < 6; k++) {
      const car = new THREE.Group();
      const cc = carCols[(si * 6 + k * 5) % carCols.length];
      car.add(new THREE.Mesh(carGeo, mat(cc, { metalness: 0.45, roughness: 0.28 })), new THREE.Mesh(glassGeo, glassM));
      for (const wx of [-0.042, 0.044]) { const w = new THREE.Mesh(wheelGeo, black); w.position.set(wx, 0.014, 0); w.rotation.x = Math.PI / 2; car.add(w); }
      car.children.forEach((m) => { m.castShadow = true; });
      car.position.set(-3.75, y + 0.015, -1.65 + k * 0.29); car.rotation.y = 0.75; car.scale.setScalar(1.55);
      off.add(car);
    }
  });

  /* ---- TV on a low cabinet (References) ---- */
  const tv = mk('words', 'References', 'What people say');
  tv.add(box(0.5, 0.45, 1.8, mat(C.oak, { roughness: 0.55 }), -3.75, 0.225, 1.55));
  tv.add(box(0.06, 0.85, 1.48, black, -3.9, 1.35, 1.55));
  const video = document.createElement('video');
  Object.assign(video, { src: 'assets/hero-reel.mp4', muted: true, loop: true, playsInline: true, autoplay: true, crossOrigin: 'anonymous' });
  video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
  let tvMap = null;
  video.addEventListener('canplay', () => { if (!tvMap) { tvMap = new THREE.VideoTexture(video); tvMap.colorSpace = THREE.SRGBColorSpace; tvScreen.material.map = tvMap; tvScreen.material.color.set(0xffffff); tvScreen.material.needsUpdate = true; } }, { once: true });
  video.play().catch(() => {});
  // the reel is stored on its side, so the plane is turned to stand it up
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.4).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1b2030, toneMapped: false }));
  tvScreen.position.set(-3.865, 1.35, 1.55); tvScreen.rotation.y = Math.PI / 2; tv.add(tvScreen);
  // speaker + plant on the cabinet
  tv.add(box(0.18, 0.3, 0.18, black, -3.75, 0.6, 2.3));
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.2, 20), mat(0xd6cfc2)); pot.position.set(-3.7, 0.55, 0.8); pot.castShadow = true; room.add(pot);
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(0x3f6b45)); leaf.scale.set(0.6, 1.6, 0.25);
    const a = i / 7 * 6.28; leaf.position.set(-3.7 + Math.cos(a) * 0.07, 0.78, 0.8 + Math.sin(a) * 0.07); leaf.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); leaf.castShadow = true; room.add(leaf);
  }

  /* ---- basketball hoop (a toy) ---- */
  const hoop = mk('hoop', 'Hoop', 'Take a shot');
  hoop.add(box(0.04, 0.6, 0.85, mat(0xf2f2f2), -3.97, 2.6, -0.9 + 1.0 + 1.25));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 8, 32), mat(0xd9481e, { metalness: 0.3 }));
  rim.rotation.x = Math.PI / 2; rim.position.set(-3.76, 2.42, 1.35); hoop.add(rim);
  const net = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.25, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.6 }));
  net.position.set(-3.76, 2.29, 1.35); hoop.add(net);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), mat(0xc4581f, { roughness: 0.7 }));
  ball.castShadow = true; ball.position.set(-3.2, 0.12, 2.6); room.add(ball);

  /* ---- the avatar ---- */
  const [cImg, dImg] = await Promise.all([loadImage('assets/face/color.webp'), loadImage('assets/face/depth.png')]);
  const faceU = { uTime: { value: 0 }, uBurst: { value: 0 }, uMouse: { value: new THREE.Vector3(9, 9, 0) }, uMouseStr: { value: 0 }, uPR: { value: renderer.getPixelRatio() }, uSize: { value: 1 } };
  const me = mk('me', 'Gourav', 'Say hi');
  const avatar = buildAvatar(pixels(cImg), pixels(dImg), small ? 3 : 2, faceU);
  const head = new THREE.Group(); head.position.set(1.0, 1.42, 0.55); head.scale.setScalar(1.15); head.add(avatar); me.add(head);
  avatar.position.z = -0.25;
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.12, 48), mat(0x1a1c21, { roughness: 0.4, metalness: 0.2 }));
  plinth.position.set(1.0, 0.06, 0.55); plinth.receiveShadow = true; plinth.castShadow = true; me.add(plinth);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.006, 8, 64), new THREE.MeshBasicMaterial({ color: 0xcfe3ff, toneMapped: false }));
  ring.rotation.x = Math.PI / 2; ring.position.set(1.0, 0.125, 0.55); me.add(ring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 1.0, 32, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec2 vUv; void main(){ gl_FragColor = vec4(0.75,0.85,1.0, (1.0 - vUv.y) * 0.12); }',
  }));
  beam.position.set(1.0, 0.62, 0.55); me.add(beam);
  const hitMe = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.5, 0.6), new THREE.MeshBasicMaterial({ visible: false }));
  hitMe.position.copy(head.position); me.add(hitMe);

  /* ---- dust in the lamp light ---- */
  const dN = small ? 90 : 180, dp = new Float32Array(dN * 3);
  for (let i = 0; i < dN; i++) { dp[i * 3] = (Math.random() - 0.5) * 7.6; dp[i * 3 + 1] = Math.random() * 3.2; dp[i * 3 + 2] = (Math.random() - 0.5) * 6; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffefd8, size: 0.01, transparent: true, opacity: 0.3, depthWrite: false }));
  room.add(dust);

  /* ---- picking: one invisible box per object (cheap, and easier to hit) ---- */
  const hits = [];
  hot.forEach((g) => {
    g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(g === me ? hitMe : g).expandByScalar(0.03);
    const c = b.getCenter(new THREE.Vector3()), d = b.getSize(new THREE.Vector3());
    const h = new THREE.Mesh(new THREE.BoxGeometry(d.x, d.y, d.z), new THREE.MeshBasicMaterial());
    h.position.copy(c); h.updateMatrixWorld(true); h.userData.owner = g;     // never added to the scene
    hits.push(h);
    // own materials, so hovering one object never lights another
    g.traverse((o) => { if (o.material && o.material.isMeshStandardMaterial) o.material = o.material.clone(); });
  });

  /* ---- real models, loaded after first paint ---- */
  const gltf = new GLTFLoader();
  function placeModel(url, size, pos, rotY, parent) {
    gltf.load(url, (g) => {
      const m = g.scene;
      m.rotation.y = rotY;
      const b = new THREE.Box3().setFromObject(m), s = new THREE.Vector3(); b.getSize(s);
      const k = size / Math.max(s.x, s.y, s.z); m.scale.setScalar(k);
      const b2 = new THREE.Box3().setFromObject(m), c = new THREE.Vector3(); b2.getCenter(c);
      m.position.set(pos[0] - c.x, pos[1] - b2.min.y, pos[2] - c.z);
      m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      parent.add(m); renderer.shadowMap.needsUpdate = true;
    }, undefined, () => {});
  }
  setTimeout(() => {
    placeModel('assets/bmw_m3_e30.glb', 0.62, [-3.76, 1.865, -0.9], 0.5, off);   // top shelf, the pride of it
    placeModel('assets/commodore64.glb', 0.42, [-0.14, 0.815, -2.65], -0.25, room);               // on the desk
  }, 600);

  /* ------------------------------------------------------------------------ */
  /*  camera: a home shot, and one close-up per object                        */
  /* ------------------------------------------------------------------------ */
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const SHOTS = {
    home:    { pos: small ? V(13.6, 9.9, 18.3) : V(10.4, 6.9, 12.1), look: small ? V(-0.6, 1.0, -0.6) : V(-0.5, 1.15, -0.4) },
    work:    { pos: V(-0.8, 1.75, 0.7), look: V(-1.0, 1.35, -2.8) },
    contact: { pos: V(0.4, 2.0, 1.4), look: V(-1.0, 2.3, -3.2) },
    nift:    { pos: V(-2.2, 2.0, -1.0), look: V(-3.0, 2.12, -3.2) },
    about:   { pos: V(1.6, 1.75, 0.5), look: V(1.15, 1.75, -3.2) },
    toolkit: { pos: V(2.0, 1.6, 2.4), look: V(3.0, 1.3, -2.8) },
    off:     { pos: V(-0.7, 2.0, -0.3), look: V(-3.8, 1.55, -0.9) },
    words:   { pos: V(-0.8, 1.45, 1.3), look: V(-3.9, 1.3, 1.55) },
    hoop:    { pos: V(0.2, 1.8, 3.2), look: V(-3.8, 2.3, 1.3) },
    me:      { pos: V(2.9, 1.8, 5.2), look: V(1.0, 1.5, 0.55) },
  };
  // phones: step back, the bottom sheet leaves only a strip for the object
  if (small) for (const k in SHOTS) if (k !== 'home') SHOTS[k].pos.sub(SHOTS[k].look).multiplyScalar(1.45).add(SHOTS[k].look);
  const cur = { pos: SHOTS.home.pos.clone(), look: SHOTS.home.look.clone() };
  let from = null, to = SHOTS.home, tStart = 0, tDur = 1, active = 'home', backT = 0;
  camera.position.copy(cur.pos); camera.lookAt(cur.look);
  function fly(name) {
    const s = SHOTS[name] || SHOTS.home;
    from = { pos: cur.pos.clone(), look: cur.look.clone() };
    to = s; tStart = performance.now(); tDur = reduce ? 1 : (name === 'home' || active === 'home' ? 1400 : 1100);
    active = name;
    root.classList.toggle('room-near', name !== 'home');
    clearTimeout(backT);
    if (name === 'me' || name === 'hoop') backT = setTimeout(() => { if (active === name) fly('home'); }, 5200);   // no drawer to close: wander back
  }

  /* ---- resize ---- */
  let homeShift = 0, shift = 0;           // horizontal lens shift, as a fraction of the width
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 46 : 32;
    homeShift = w > 860 ? -0.15 : 0;
    camera.updateProjectionMatrix();
    // dot size in world units (a little under the grid pitch), projected to pixels
    faceU.uSize.value = 0.0062 * (small ? 1.5 : 1) * h * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * Math.PI / 360));
  }
  resize(); addEventListener('resize', resize);

  /* ------------------------------------------------------------------------ */
  /*  pointer: hover, tag, parallax, avatar gaze                               */
  /* ------------------------------------------------------------------------ */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9), ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const tag = document.querySelector('.room-tag');
  let hovered = null, legendHover = null;
  addEventListener('pointermove', (e) => {
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ptr.tx = ndc.x; ptr.ty = ndc.y;
    if (e.target !== canvas) ndc.set(9, 9);          // over the interface, not the room
    if (tag) tag.style.transform = `translate(${e.clientX + 18}px, ${e.clientY + 14}px)`;
  });
  canvas.addEventListener('pointerleave', () => ndc.set(9, 9));
  function pick() {
    ray.setFromCamera(ndc, camera);
    const found = ray.intersectObjects(hits, false);
    return found.length ? found[0].object.userData.owner : null;
  }
  function setHover(g) {
    if (g === hovered) return;
    if (hovered) glowGroup(hovered, 0);
    hovered = g;
    if (g) glowGroup(g, 1);
    root.classList.toggle('room-hover', !!g);
    if (tag) {
      tag.classList.toggle('is-on', !!g && !legendHover);
      if (g) tag.innerHTML = `<b>${g.userData.label}</b><span>${g.userData.hint}</span>`;
    }
    document.querySelectorAll('.room-legend button').forEach((b) => b.classList.toggle('is-hot', !!g && b.dataset.go === g.userData.key));
  }
  function glowGroup(g, on) {
    g.traverse((o) => {
      const m = o.material;
      if (!m || !m.emissive) return;
      if (on) { o.userData.e = m.emissive.getHex(); m.emissive.set(0x3a4250); }
      else if (o.userData.e !== undefined) m.emissive.setHex(o.userData.e);
    });
  }

  /* ---- click ---- */
  let downAt = null;
  canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8) return;
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    const g = pick();
    if (!g) { if (active !== 'home') close(); return; }
    activate(g.userData.key);
  });

  /* ---- bubble over the avatar ---- */
  const bubble = document.querySelector('.room-bubble');
  const LINES = ["Hey, I'm Gourav. Click anything in my room.", 'The monitor has the work. The shelf has the cars.', 'Yes, that is a real E30 up there. Well, 1:64.', 'Try the hoop.', "Ok, you found me. Let's build something."];
  let line = 0, bubbleUntil = performance.now() + 5200;
  if (bubble) bubble.textContent = LINES[0];
  function sayHi() {
    line = (line + 1) % LINES.length;
    if (bubble) bubble.textContent = LINES[line];
    bubbleUntil = performance.now() + 4200;
    burstAt = performance.now();
  }
  let burst = 0, burstAt = -1e4;

  /* ---- hoop ---- */
  let shot = null, score = 0, tries = 0;
  const scoreEl = document.querySelector('.room-score');
  function shoot() {
    if (shot) return;
    tries++;
    const make = Math.random() < 0.7 || tries === 1;
    shot = { t0: performance.now(), a: V(0.6, 1.3, 2.6), b: make ? V(-3.76, 2.42, 1.35) : V(-3.7, 2.5, 1.62), make };
  }

  /* ---- drawer ---- */
  const drawer = document.querySelector('.room-drawer');
  const drawerBody = drawer && drawer.querySelector('.room-drawer__body');
  const home = new Map();
  let openKey = null;
  function activate(key2) {
    if (key2 === 'hoop') { fly('hoop'); shoot(); closeDrawer(); return; }
    if (key2 === 'me') { fly('me'); sayHi(); closeDrawer(); return; }
    fly(key2);
    openDrawer(key2);
  }
  function openDrawer(key2) {
    const sec = document.querySelector(`[data-room="${key2}"]`);
    if (!drawer || !sec) return;
    if (openKey) putBack(openKey);
    home.set(key2, { parent: sec.parentNode, next: sec.nextSibling });
    drawerBody.appendChild(sec);
    sec.querySelectorAll('.reveal').forEach((r) => r.classList.add('in'));
    drawerBody.scrollTop = 0;
    openKey = key2;
    drawer.classList.add('is-open'); root.classList.add('room-open');
    drawer.querySelector('.room-drawer__k').textContent = (hot.find((g) => g.userData.key === key2) || { userData: { label: '' } }).userData.label;
    history.replaceState(null, '', '#' + key2);
    setTimeout(() => drawer.querySelector('.room-drawer__close').focus({ preventScroll: true }), 50);
  }
  function putBack(key2) {
    const sec = document.querySelector(`[data-room="${key2}"]`), h = home.get(key2);
    if (sec && h) h.parent.insertBefore(sec, h.next);
  }
  function closeDrawer() {
    if (!openKey) return;
    putBack(openKey); openKey = null;
    drawer.classList.remove('is-open'); root.classList.remove('room-open');
    history.replaceState(null, '', location.pathname);
  }
  function close() { closeDrawer(); fly('home'); }
  drawer && drawer.querySelector('.room-drawer__close').addEventListener('click', close);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); activate(b.dataset.go); }));
  document.querySelectorAll('.room-legend button').forEach((b) => {
    b.addEventListener('mouseenter', () => { legendHover = hot.find((g) => g.userData.key === b.dataset.go); });
    b.addEventListener('mouseleave', () => { legendHover = null; });
  });
  // deep links: index.html#work etc.
  const deep = location.hash.slice(1);
  const navLinks = { 'all-work': 'work', contact: 'contact', words: 'words', capabilities: 'toolkit' };
  const startKey = SHOTS[deep] ? deep : navLinks[deep];
  if (startKey && startKey !== 'home') setTimeout(() => activate(startKey), 900);
  addEventListener('hashchange', () => { const k = location.hash.slice(1); const kk = SHOTS[k] ? k : navLinks[k]; if (kk && kk !== openKey) activate(kk); });
  /* ------------------------------------------------------------------------ */
  /*  loop                                                                     */
  /* ------------------------------------------------------------------------ */
  const clock = new THREE.Clock();
  let shotIdx = 0, nextShot = 3, intro = 0;
  const tmpV = new THREE.Vector3();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    intro = reduce ? 1 : clamp(t / 2.2);

    // camera
    if (from) {
      const k = ease(clamp((performance.now() - tStart) / tDur));
      cur.pos.lerpVectors(from.pos, to.pos, k); cur.look.lerpVectors(from.look, to.look, k);
      if (k >= 1) from = null;
    }
    ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 3)); ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 3));
    const par = active === 'home' ? 0.6 : 0.12;
    const introK = ease(intro);
    tmpV.copy(cur.pos);
    if (active === 'home') tmpV.add(V(-2.2 * (1 - introK), 1.6 * (1 - introK), 3.5 * (1 - introK)));
    tmpV.x += ptr.x * par; tmpV.y += ptr.y * par * 0.5;
    camera.position.copy(tmpV);
    // lens shift: the room sits right of the name at home, left of the open drawer in a close-up
    const want = innerWidth <= 860 ? 0 : openKey ? 0.23 : active === 'home' ? homeShift : 0;
    shift += (want - shift) * (reduce ? 1 : 1 - Math.exp(-dt * 4));
    const lift = innerWidth <= 860 && openKey ? 0.31 : 0;      // phones: object above the bottom sheet
    camera.setViewOffset(innerWidth, innerHeight, shift * innerWidth, lift * innerHeight, innerWidth, innerHeight);
    camera.lookAt(cur.look);

    // hover (only when not over the UI)
    setHover(from ? null : legendHover || pick());

    // monitor slideshow
    nextShot -= dt;
    if (nextShot <= 0) { shotIdx = (shotIdx + 1) % shotTex.length; screenMat.map = shotTex[shotIdx]; nextShot = 3; }

    // avatar faces the camera and follows the cursor
    const faceYaw = Math.atan2(camera.position.x - 1.0, camera.position.z - 0.55) * 0.85;
    head.rotation.y += (faceYaw + ptr.x * 0.5 - head.rotation.y) * (1 - Math.exp(-dt * 4));
    head.rotation.x += ((-ptr.y * 0.18) - head.rotation.x) * (1 - Math.exp(-dt * 4));
    head.position.y = 1.42 + Math.sin(t * 1.1) * 0.025;
    faceU.uTime.value = t;
    burst = clamp(1 - (performance.now() - burstAt) / 650);
    faceU.uBurst.value = Math.sin(burst * Math.PI) * 0.35 + (1 - introK) * 0.9;
    faceU.uMouseStr.value += ((hovered === me ? 1 : 0) - faceU.uMouseStr.value) * 0.1;
    if (hovered === me) {
      ray.setFromCamera(ndc, camera);
      const pl = new THREE.Plane(new THREE.Vector3(0, 0, 1).applyQuaternion(head.quaternion), -head.position.dot(new THREE.Vector3(0, 0, 1).applyQuaternion(head.quaternion)));
      const hit = new THREE.Vector3(); if (ray.ray.intersectPlane(pl, hit)) { avatar.worldToLocal(hit); faceU.uMouse.value.copy(hit); }
    }
    ring.material.color.setScalar(0.65 + Math.sin(t * 2) * 0.2);

    // the bubble rides above the avatar
    if (bubble) {
      const on = performance.now() < bubbleUntil && !openKey;
      bubble.classList.toggle('is-on', on);
      if (on) {
        tmpV.set(1.0, 2.35, 0.55).project(camera);
        bubble.style.transform = `translate(${(tmpV.x + 1) / 2 * innerWidth}px, ${Math.max(68 + bubble.offsetHeight + 16, (1 - tmpV.y) / 2 * innerHeight)}px) translate(-50%, -100%)`;
      }
    }

    // ball
    if (shot) renderer.shadowMap.needsUpdate = true;
    if (shot && !shot.drop) {
      const k = clamp((performance.now() - shot.t0) / 900);
      ball.position.lerpVectors(shot.a, shot.b, k); ball.position.y += Math.sin(k * Math.PI) * 1.4;
      ball.rotation.x -= dt * 8;
      if (k >= 1) {
        if (shot.make) { score++; net.scale.y = 1.3; }
        if (scoreEl) { scoreEl.textContent = `${score} / ${tries}${shot.make ? ' · nice' : ' · rim'}`; scoreEl.classList.add('is-on'); clearTimeout(scoreEl._t); scoreEl._t = setTimeout(() => scoreEl.classList.remove('is-on'), 2200); }
        shot = { drop: performance.now(), from: ball.position.clone() };
      }
    }
    if (shot && shot.drop) {
      const k = clamp((performance.now() - shot.drop) / 700);
      ball.position.set(shot.from.x + k * 0.6, Math.max(0.12, shot.from.y - k * k * 2.6), shot.from.z + k * 0.5);
      if (k >= 1) shot = null;
    }
    net.scale.y += (1 - net.scale.y) * 0.1;

    // dust drifts
    dust.rotation.y = t * 0.01;
    lamp.intensity = 7 + Math.sin(t * 7) * 0.05;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // expose for tests
  window.__room = { activate, close, fly, get active() { return active; } };
}

/* ---------- start (last, so every const above exists) ---------- */
// index.html decides room or plain page in <head>; this only handles failure.
if (canvas && root.classList.contains('room-on')) {
  init().catch((e) => { console.warn(e); root.classList.remove('room-on'); root.classList.add('no-room'); });
}
