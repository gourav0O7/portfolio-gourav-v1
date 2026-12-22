// =============================================================================
//  room.js — the homepage: Gourav's room, seen from inside
//
//  The room is modelled and lit in Blender (room-src/) and rendered from twelve
//  spots as wide panoramas with a distance map each. Here every panorama is
//  pushed back out to its real distances, so the picture has depth: the camera
//  can move, look around and walk from one spot to the next. The monitor and
//  the TV are live, and so are the canvas on the easel, the record and the dog.
//
//    monitor + pinned work → Work          photo wall → About
//    TV → References                       yellow trolley → Toolkit
//    dress form + degree → NIFT            telephone → Contact
//    shelf, dog → Off the clock          easel → paint, turntable → records, lamp → lights
//
//  Walking up to something opens its scene in stage.js: words over the room and
//  a camera aim per beat. The text itself lives in index.html ([data-room]).
//  Without WebGL or with reduced motion, html.no-room shows a plain page.
//  Units are metres in the room's own axes: x right, y into the room, z up.
// =============================================================================
import * as THREE from 'three';
import { createStage, projects } from './stage.js?v=4';
import { createPlayer, drawLabel, RECORDS } from './records.js?v=1';
import { createPaint, OILS, BRUSHES } from './paint.js?v=1';
import { MOVES } from './assets/room/moves.js?v=1';

const canvas = document.querySelector('[data-room-canvas]');
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const RAD = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(src)); i.src = src; });

/* ---------- the twelve renders (same numbers as room-src/views.json) ---------- */
const VIEWS = {
  home: { pos: [0.3, -1.45, 1.42], yaw: -6, pitch: -2, lon: 200, lat: 98, gain: 1.28 },
  work: { pos: [-0.33, 0.85, 1.3], yaw: 0, pitch: 4, lon: 104, lat: 72 },
  off: { pos: [-1.35, -0.05, 1.3], yaw: -90, pitch: 0, lon: 104, lat: 72, gain: 1.12, tint: [1.08, 1, 0.9] },
  about: { pos: [1.72, 0.7, 1.8], yaw: 0, pitch: 8, lon: 104, lat: 72, gain: 1.15 },
  words: { pos: [1.75, 0.55, 1.15], yaw: 3, pitch: -2, lon: 104, lat: 72, gain: 1.25 },
  toolkit: { pos: [0.85, 0.55, 1.3], yaw: 10, pitch: -16, lon: 104, lat: 72, gain: 1.4 },
  contact: { pos: [0.5, 1.15, 1.28], yaw: 8, pitch: -22, lon: 104, lat: 72, gain: 1.4, tint: [1.08, 1, 0.92] },
  nift: { pos: [-1.45, 0.3, 1.5], yaw: -38, pitch: -4, lon: 104, lat: 72, gain: 1.2 },
  paint: { pos: [-1.42, 0.72, 1.34], yaw: -32, pitch: -8, lon: 104, lat: 72, gain: 1.1 },
  player: { pos: [-1.06, 1.3, 1.24], yaw: -8, pitch: -26, lon: 104, lat: 72, gain: 1.4 },
  e30: { pos: [-1.86, -0.12, 2.4], yaw: -90, pitch: -6, lon: 104, lat: 60, gain: 1.4, tint: [1.1, 1, 0.88] },
  dog: { pos: [-0.2, -0.05, 0.82], yaw: -28, pitch: -20, lon: 104, lat: 72, gain: 1.4, tint: [1.16, 1, 0.82] },
};
/* what each object is called and where it stands (two corners); `beat` opens a scene part-way in, `act` does something on the spot */
const THINGS = {
  work:    { label: 'Work', hint: 'Monitor · 13 projects', boxes: [[-0.72, 2.0, 0.78, 0.1, 2.3, 1.32], [-1.72, 2.3, 1.34, 1.14, 2.45, 2.68]] },
  about:   { label: 'About', hint: 'Photo wall · who I am', boxes: [[1.2, 2.3, 1.36, 2.56, 2.45, 2.6]] },
  off:     { label: 'Off the clock', hint: 'Shelf · die-cast cars', boxes: [[-2.75, -1.38, 0.02, -2.42, 1.28, 2.42]] },
  paint:   { label: 'Painting', hint: 'Easel · the canvas is wet', boxes: [[-2.3, 1.42, 0.5, -1.72, 1.95, 2.0], [-1.8, 1.1, 0, -1.42, 1.5, 0.9]] },
  records: { label: 'Records', hint: 'Turntable · put one on', boxes: [[-1.42, 1.76, 0.75, -0.93, 2.18, 0.98], [-1.42, 1.74, 0, -0.56, 2.14, 0.36]] },
  lamp:    { label: 'Lamp', hint: 'Lights off', act: 'lamp', boxes: [[-0.96, 1.98, 0.76, -0.62, 2.32, 1.36]] },
  dog:     { label: 'Good boy', hint: 'Asleep, for now', beat: ['off', 'dog'], boxes: [[-1.42, 0.78, 0, -0.4, 1.62, 0.32]] },
  words:   { label: 'References', hint: 'TV · what people say', boxes: [[1.22, 2.1, 0.5, 2.44, 2.3, 1.3]] },
  toolkit: { label: 'Toolkit', hint: 'Trolley · skills and résumé', boxes: [[0.78, 1.42, 0.02, 1.27, 1.84, 1.0]] },
  contact: { label: 'Contact', hint: 'Telephone · say hello', boxes: [[0.42, 1.7, 0.74, 0.78, 2.1, 0.98]] },
  nift:    { label: 'NIFT Kolkata', hint: 'Dress form · the college years', boxes: [[-2.68, 1.16, 0, -2.18, 1.68, 1.68], [-2.44, 2.3, 1.96, -1.9, 2.45, 2.36]] },
};
/* printed by room-src/build_room.py: the easel's canvas (corner, along, up) and the middle of the record */
const CANVAS = [[-2.2186, 1.4985, 0.8214], [0.5196, 0.3, 0], [-0.0594, 0.103, 0.7506]], RECORD = [-1.2148, 1.9611, 0.8762];
const RUG = [-1.62, 0.4, 3.02, 0.5];            // where the name is woven in: left, near edge, width, depth
const MONITOR = [-0.33, 2.1282, 1.089, 0.606, 0.342], TV = [1.84, 2.2115, 0.932, 1.096, 0.6165];   // centre x y z, width, height

/* ---------- shaders ---------- */
const VS = /* glsl */`
  attribute vec3 position; attribute vec2 uv;
  uniform mat4 projectionMatrix, viewMatrix;
  varying vec2 vUv; varying vec3 vP;
  void main() { vUv = uv; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position.x, position.z, -position.y, 1.0); }`;
const FS = /* glsl */`
  precision highp float;
  uniform sampler2D uMap, uMask, uShotA, uShotB, uTV;
  uniform vec3 uEye, uLo[2], uHi[2];
  uniform vec4 uMon[2], uTel[2]; uniform vec3 uInk, uTint;
  uniform float uMix, uHasTV, uGlow, uLight, uAlpha, uGain, uTime, uFocus, uAper, uNameOn, uMoveMix, uMoveOn, uSpin, uRec, uTol;
  uniform sampler2D uName, uPaint, uThick, uMove, uLabel;
  uniform vec3 uCvO, uCvU, uCvV, uDisc, uCam;
  uniform vec4 uRug, uMoveBox, uMoveA, uMoveB;
  uniform vec2 uTexel, uRes;
  varying vec2 vUv; varying vec3 vP;
  // where this pixel's sight line meets an upright screen facing the room
  vec2 onScreen(vec4 a, vec4 b) {
    vec3 d = vP - uEye; if (d.y <= 0.0) return vec2(-1.0);
    vec3 p = uEye + d * ((a.y - uEye.y) / d.y);
    return vec2((p.x - a.x) / b.x + 0.5, (p.z - a.z) / b.y + 0.5);
  }
  float inside(vec2 u) { vec2 s = step(vec2(0.0), u) * step(u, vec2(1.0)); return s.x * s.y; }
  float boxed(vec3 lo, vec3 hi) { vec3 q = max(lo - vP, vP - hi); return 1.0 - smoothstep(-0.02, 0.05, max(q.x, max(q.y, q.z))); }
  void main() {
    vec3 dir = vP - uEye;
    // leaves and curtain breathe a little
    vec2 uv = vUv; float leaf = smoothstep(1.85, 2.1, vP.x) * smoothstep(1.15, 1.35, vP.y) * smoothstep(0.55, 1.2, vP.z) * (1.0 - smoothstep(2.0, 2.2, vP.y));
    uv += leaf * vec2(sin(uTime * 0.9 + vP.z * 4.0 + vP.x * 6.0), 0.5 * sin(uTime * 0.7 + vP.x * 7.0)) * uTexel * 3.2;
    // focus: what you came to see is sharp, the rest falls off
    float coc = clamp(abs(1.0 / max(distance(vP, uCam), 0.15) - 1.0 / uFocus) * uAper, 0.0, 3.0);
    vec3 c = texture2D(uMap, uv, coc * 0.55).rgb;
#ifdef FOCUS
    if (coc > 0.25) {
      vec2 r = uTexel * (exp2(coc) - 1.0) * 1.5; vec3 b = c;
      for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854 + 0.3; b += texture2D(uMap, uv + vec2(cos(a), sin(a)) * r * (i / 2 * 2 == i ? 1.0 : 0.55), coc * 0.7).rgb; }
      c = b / 9.0;
    }
#endif
    // the part of the picture that moves: the dog, or the tone arm
    if (uMoveOn > 0.0) {
      vec2 q = (vec2(vUv.x, 1.0 - vUv.y) - uMoveBox.xy) / uMoveBox.zw;
      if (inside(q) > 0.5) {
        vec2 e = smoothstep(vec2(0.0), vec2(0.05), q) * smoothstep(vec2(0.0), vec2(0.05), 1.0 - q); vec2 k = clamp(q, 0.004, 0.996);
        vec3 a = texture2D(uMove, uMoveA.xy + k * uMoveA.zw).rgb, b = texture2D(uMove, uMoveB.xy + k * uMoveB.zw).rgb;
        c = mix(c, mix(a, b, uMoveMix), e.x * e.y * uMoveOn);
      }
    }
    c = 1.0 - pow(1.0 - c, uTint * uGain);       // open the exposure a little in the darker corners
    // the name, woven into the rug
    if (uNameOn > 0.0 && vP.z < 0.06) {
      vec2 q = (vP.xy - uRug.xy) / uRug.zw;
      if (inside(q) > 0.5) { float t = texture2D(uName, q).a, l0 = dot(c, vec3(0.3, 0.6, 0.1)); c = mix(c, uInk * (l0 * 1.35 + 0.02), t * uNameOn * smoothstep(0.1, 0.3, l0)); }
    }
    // the canvas on the easel: colour, and thick paint that catches the lamp
    {
      vec3 n = cross(uCvU, uCvV); float dn = dot(n, dir), t = dot(n, uCvO - uEye) / dn; vec3 p = uEye + dir * t, w = p - uCvO;
      vec2 q = vec2(dot(w, uCvU) / dot(uCvU, uCvU), dot(w, uCvV) / dot(uCvV, uCvV));
      if (t > 0.0 && abs(t - 1.0) < uTol && inside(q) > 0.5 && dn < 0.0) {
        vec2 px = vec2(1.0 / 640.0, 1.0 / 811.0) * 1.3; float hx = texture2D(uThick, q + vec2(px.x, 0.0)).r - texture2D(uThick, q - vec2(px.x, 0.0)).r, hy = texture2D(uThick, q + vec2(0.0, px.y)).r - texture2D(uThick, q - vec2(0.0, px.y)).r;
        vec3 o = texture2D(uPaint, q).rgb; float lit = dot(c, vec3(0.33)), rise = clamp(-hy * 1.5 - hx * 0.5, -0.6, 0.9) * (uTol > 0.5 ? 1.0 : 0.45);
        c = o * (c * 0.75 + lit * 0.45) * (1.0 + rise * 0.62) + pow(max(rise, 0.0), 2.0) * 0.5 * lit;
      }
    }
    // the record turns
    if (uRec > 0.0 && dir.z < 0.0) {
      vec3 p = uEye + dir * ((uDisc.z - uEye.z) / dir.z); vec2 q = p.xy - uDisc.xy; float r = length(q);
      if (r < 0.149 && abs(vP.z - uDisc.z) < 0.035) {
        float s = sin(uSpin), k = cos(uSpin); vec2 a = mat2(k, -s, s, k) * q; float an = atan(a.y, a.x);
        if (r < 0.0502 && r > 0.004) { vec4 lb = texture2D(uLabel, a / 0.1004 + 0.5); c = mix(c, lb.rgb * dot(c, vec3(0.42)), lb.a); }
        else if (r > 0.054) { c *= 1.0 + 0.16 * sin(an * 2.0 + r * 30.0) * smoothstep(0.054, 0.08, r); c += smoothstep(0.9992, 1.0, sin(an * 3.0 + r * 70.0)) * 0.05; }
      }
    }
    float m = smoothstep(0.35, 0.65, texture2D(uMask, vUv).r);
    if (m > 0.0) {
      vec2 a = (onScreen(uMon[0], uMon[1]) - 0.5) * 0.985 + 0.5, b = (onScreen(uTel[0], uTel[1]) - 0.5) * 0.99 + 0.5;   // a hair oversize, so none of the rendered picture shows round the edge
      if (inside(a) > 0.5) c = mix(c, mix(texture2D(uShotA, a).rgb, texture2D(uShotB, a).rgb, uMix) * (uRec > 0.0 ? 0.12 : 0.92), m);
      else if (inside(b) > 0.5 && uHasTV > 0.5) {
        vec3 v = texture2D(uTV, vec2(b.y, 1.0 - b.x)).rgb;      // the reel is stored on its side
        c = mix(c, v * 0.92, m);
      }
    }
    float g = max(boxed(uLo[0], uHi[0]), boxed(uLo[1], uHi[1])) * uGlow;
    c = mix(c, 1.0 - (1.0 - c) * (1.0 - c * 0.55) , g);
    float l = dot(c, vec3(0.3, 0.6, 0.1));
    c *= mix(vec3(0.10, 0.12, 0.2), vec3(1.0), clamp(uLight + smoothstep(0.55, 0.95, l) * 0.25, 0.0, 1.0));   // lights off → on
    // the lens and the film
    vec2 g2 = gl_FragCoord.xy / uRes - 0.5; c *= 1.0 - dot(g2, g2) * 0.42;
    float nz = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5; c += nz * 0.045 * (0.35 + l) * (1.0 - l * 0.6);
    gl_FragColor = vec4(c, uAlpha);
  }`;

/* ========================================================================== */
async function init() {
  const small = innerWidth < 860 || matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2));
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;      // the renders are finished pictures: pass them through
  renderer.setClearColor(0x050305, 1);
  renderer.autoClear = false;
  const camera = new THREE.PerspectiveCamera(56, innerWidth / innerHeight, 0.05, 40);
  const loader = document.querySelector('.room-load'), bar = loader && loader.querySelector('i');

  /* ---- live screens ---- */
  const tex = (img, mips) => {
    const t = new THREE.Texture(img); t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true;
    t.generateMipmaps = !!mips; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
    if (mips) t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
  };
  function screenCard(img, p) {                // what the monitor shows: the real screen, or the project's name when there is none to show
    const c = document.createElement('canvas'); c.width = 1212; c.height = 684; const g = c.getContext('2d'), tall = img && img.height > img.width;
    if (img && !tall) { const k = Math.max(1212 / img.width, 684 / img.height); g.drawImage(img, 0, 0, img.width * k, img.height * k); return c; }
    const on = !!p.href; g.fillStyle = tall ? '#141114' : on ? '#ffd21f' : '#1c1617'; g.fillRect(0, 0, 1212, 684);
    if (tall) { const h = 600, w = h * img.width / img.height; g.save(); g.beginPath(); g.roundRect ? g.roundRect(850, 42, w, h, 26) : g.rect(850, 42, w, h); g.clip(); g.drawImage(img, 850, 42, w, h); g.restore(); }
    const room = tall ? 720 : 1080, lines = []; let px = 132;
    g.fillStyle = tall ? '#ffd21f' : on ? '#171214' : '#f2f0ea'; g.textBaseline = 'alphabetic';
    for (;; px -= 6) {                         // largest size at which every line fits
      g.font = `900 ${px}px "Archivo", sans-serif`; lines.length = 0; let l = '';
      p.name.split(' ').forEach((w) => { const t = l ? l + ' ' + w : w; if (g.measureText(t).width > room && l) { lines.push(l); l = w; } else l = t; }); lines.push(l);
      if (px < 60 || (lines.length <= 4 && lines.every((t) => g.measureText(t).width <= room))) break;
    }
    lines.forEach((t, i) => g.fillText(t, 66, 684 - 62 - (lines.length - 1 - i) * px * 0.94));
    return c;
  }
  const black = tex(Object.assign(document.createElement('canvas'), { width: 4, height: 4 }));
  const shots = [];
  const shared = {
    uShotA: { value: black }, uShotB: { value: black }, uMix: { value: 0 }, uTV: { value: black }, uHasTV: { value: 0 },
    uMon: { value: [new THREE.Vector4(MONITOR[0], MONITOR[1], MONITOR[2], 0), new THREE.Vector4(MONITOR[3], MONITOR[4], 0, 0)] },
    uTel: { value: [new THREE.Vector4(TV[0], TV[1], TV[2], 0), new THREE.Vector4(TV[3], TV[4], 0, 0)] },
    uLo: { value: [new THREE.Vector3(9, 9, 9), new THREE.Vector3(9, 9, 9)] }, uHi: { value: [new THREE.Vector3(9, 9, 9), new THREE.Vector3(9, 9, 9)] },
    uGlow: { value: 0 }, uLight: { value: reduce ? 1 : 0 }, uTime: { value: 0 }, uFocus: { value: 3 }, uAper: { value: 0 }, uCam: { value: new THREE.Vector3() }, uRes: { value: new THREE.Vector2(1, 1) },
    uName: { value: black }, uNameOn: { value: 0 }, uRug: { value: new THREE.Vector4(...RUG) }, uInk: { value: new THREE.Vector3(1.0, 0.76, 0.07) },
    uPaint: { value: black }, uThick: { value: black }, uCvO: { value: new THREE.Vector3(...CANVAS[0]) }, uCvU: { value: new THREE.Vector3(...CANVAS[1]) }, uCvV: { value: new THREE.Vector3(...CANVAS[2]) },
    uLabel: { value: black }, uDisc: { value: new THREE.Vector3(...RECORD) }, uSpin: { value: 0 },
  };
  /* ---- the painting, the record's label, the name on the rug ---- */
  const oil = createPaint(); shared.uPaint.value = tex(oil.color, true); shared.uThick.value = tex(oil.thick, true);
  const label = document.createElement('canvas'); label.width = label.height = 256; shared.uLabel.value = tex(label, true);
  function weave() {                            // set to the exact size of its patch, whatever the font does
    const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const g = c.getContext('2d'), t = 'Gourav Sharma'; g.font = '900 400px "Archivo", sans-serif'; if ('fontStretch' in g) g.fontStretch = 'expanded'; if ('letterSpacing' in g) g.letterSpacing = '-18px';
    const m = g.measureText(t), a = m.actualBoundingBoxAscent, b = m.actualBoundingBoxDescent, w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft; g.setTransform(2020 / w, 0, 0, 496 / (a + b), 14, 8); g.fillText(t, m.actualBoundingBoxLeft, a);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 5200; i++) { g.globalAlpha = Math.random() * 0.35; g.fillRect(Math.random() * 2048, Math.random() * 512, 2 + Math.random() * 7, 1.5); }      // wool, not vinyl
    shared.uName.value = tex(c, true);
  }
  const video = document.createElement('video');
  Object.assign(video, { src: 'assets/hero-reel.mp4', muted: true, loop: true, playsInline: true, autoplay: true });
  video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
  video.addEventListener('playing', () => {
    if (shared.uHasTV.value) return;
    const t = new THREE.VideoTexture(video); t.colorSpace = THREE.NoColorSpace; shared.uTV.value = t; shared.uHasTV.value = 1;
  });
  video.play().catch(() => {});

  /* ---- a spot: one panorama pushed out to its real distances ---- */
  const spots = {};
  function buildMesh(v, img, depthImg, maskImg) {
    const W = depthImg.width - 1, H = depthImg.height - 1;
    const c = document.createElement('canvas'); c.width = W + 1; c.height = H + 1;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(depthImg, 0, 0);
    const d = g.getImageData(0, 0, W + 1, H + 1).data;
    const pos = new Float32Array((W + 1) * (H + 1) * 3), uv = new Float32Array((W + 1) * (H + 1) * 2), idx = new Uint32Array(W * H * 6);
    for (let j = 0, n = 0; j <= H; j++) {
      const la = (v.pitch + v.lat / 2 - v.lat * j / H) * RAD;
      for (let i = 0; i <= W; i++, n++) {
        const lo = (v.yaw - v.lon / 2 + v.lon * i / W) * RAD, r = (d[n * 4] * 256 + d[n * 4 + 1]) / 6000;
        pos[n * 3] = v.pos[0] + Math.sin(lo) * Math.cos(la) * r; pos[n * 3 + 1] = v.pos[1] + Math.cos(lo) * Math.cos(la) * r; pos[n * 3 + 2] = v.pos[2] + Math.sin(la) * r;
        uv[n * 2] = i / W; uv[n * 2 + 1] = 1 - j / H;
      }
    }
    for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = j * (W + 1) + i, b = a + W + 1; idx.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
    const m = new THREE.Mesh(geo, new THREE.RawShaderMaterial({
      vertexShader: VS, fragmentShader: (small ? '' : '#define FOCUS\n') + FS, transparent: true, side: THREE.DoubleSide,
      uniforms: { ...shared, uMap: { value: tex(img, true) }, uMask: { value: tex(maskImg) }, uEye: { value: new THREE.Vector3(...v.pos) }, uAlpha: { value: 1 }, uGain: { value: v.gain || 1 }, uTint: { value: new THREE.Vector3(...(v.tint || [1, 1, 1])) }, uTexel: { value: new THREE.Vector2(1 / img.width, 1 / img.height) }, uTol: { value: v === VIEWS.paint ? 0.9 : 0.16 }, uRec: { value: v === VIEWS.player || v === VIEWS.paint ? 1 : 0 },
        uMove: { value: black }, uMoveBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uMoveA: { value: new THREE.Vector4() }, uMoveB: { value: new THREE.Vector4() }, uMoveMix: { value: 0 }, uMoveOn: { value: 0 } },
    }));
    m.frustumCulled = false;
    const scene = new THREE.Scene(); scene.add(m);
    return { scene, u: m.material.uniforms };
  }
  const size = small ? '-m' : '';
  function load(name) {
    if (spots[name]) return spots[name].ready;
    const s = spots[name] = { v: VIEWS[name], alpha: 0 }, p = `assets/room/${name}`;
    s.ready = Promise.all([loadImage(`${p}${size}.webp`), loadImage(`${p}-depth.png`), loadImage(`${p}-mask.png`)]).then(([a, b, c]) => {
      Object.assign(s, buildMesh(s.v, a, b, c)); renderer.initTexture(s.u.uMap.value); s.ok = true; return s;
    });
    return s.ready;
  }

  /* ------------------------------------------------------------------------ */
  /*  camera: one place to stand per object, plus the middle of the room       */
  /* ------------------------------------------------------------------------ */
  const portrait = () => innerWidth / innerHeight < 0.8;
  function stand(name, b) {                    // a render to stand in, and (for a beat) where to look from there
    const v = VIEWS[name];
    if (!b) return { pos: v.pos.slice(), yaw: portrait() ? -18 : v.yaw, pitch: portrait() ? -17 : -16.5, fov: portrait() ? 66 : 58, focus: 3.4 };
    const d = b.aim.map((a, i) => a - v.pos[i]);
    return { pos: v.pos.slice(), yaw: Math.atan2(d[0], d[1]) / RAD, pitch: Math.atan2(d[2], Math.hypot(d[0], d[1])) / RAD, fov: portrait() ? Math.min(72, b.fov * 1.55) : b.fov, focus: Math.hypot(...d) };
  }
  const cur = stand('home');
  let from = null, to = cur, t0 = 0, dur = 1, active = 'home', prev = 'home', beat = null, zoom = 0;
  const look = { x: 0, y: 0, vx: 0, vy: 0 };          // where the visitor has dragged to, in degrees from the spot's own aim
  function fly(name, b) {
    const id = ++want;
    load(name).then(() => {
      if (want !== id) return;
      from = { pos: cur.pos.slice(), yaw: cur.yaw + look.x, pitch: cur.pitch + look.y, fov: cur.fov };
      cur.focus = stand(name, b).focus; look.x = look.y = look.vx = look.vy = 0; look.back = 0;
      const same = name === active; beat = b || null;
      to = stand(name, b); t0 = performance.now(); if (!same) { prev = active; active = name; } else if (spots[name].alpha < 1) spots[name].alpha = 1;
      dissolve = !same; dur = reduce ? 1 : same ? 1100 : prev === 'home' || name === 'home' ? 1700 : 1500;
      for (const k in spots) if (k !== prev && k !== name) spots[k].alpha = 0;
    }).catch((e) => console.warn('room view missing', e));
  }
  let want = 0, dissolve = false;

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false); renderer.getDrawingBufferSize(shared.uRes.value); root.classList.toggle('room-rug', !portrait()); camera.aspect = innerWidth / innerHeight;
    if (!from) Object.assign(cur, stand(active, beat));
  }
  addEventListener('resize', resize);

  /* ---- drag to look around ---- */
  const limits = () => {
    const v = VIEWS[active], hf = 2 * Math.atan(Math.tan(cur.fov * RAD / 2) * camera.aspect) / RAD, near = active === 'home' ? 1 : 0.32;
    const x = Math.max(4, (v.lon - hf) / 2 - 2) * near, y = Math.max(2, (v.lat - cur.fov) / 2 - 3) * (active === 'home' ? 0.8 : 0.5);
    return { x0: v.yaw - x - (active === 'home' ? cur.yaw : v.yaw), x1: v.yaw + x - (active === 'home' ? cur.yaw : v.yaw), y };
  };
  let drag = null, moved = 0;
  /* ---- a brush, when the pointer is on the canvas and that is what you came for ---- */
  const cv = { o: new THREE.Vector3(...CANVAS[0]), u: new THREE.Vector3(...CANVAS[1]), v: new THREE.Vector3(...CANVAS[2]) }; cv.n = cv.u.clone().cross(cv.v);
  function onCanvas(e, loose) {
    if (!stage.key || stage.beat.use !== 'paint' || from) return null;
    setNdc(e); ray.setFromCamera(ndc, camera); const o = ray.ray.origin, d = ray.ray.direction, O = new THREE.Vector3(o.x, -o.z, o.y), D = new THREE.Vector3(d.x, -d.z, d.y), t = cv.o.clone().sub(O).dot(cv.n) / D.dot(cv.n), w = O.addScaledVector(D, t).sub(cv.o);
    const u = w.dot(cv.u) / cv.u.lengthSq(), v = w.dot(cv.v) / cv.v.lengthSq(); return t > 0 && (loose || (u > 0 && u < 1 && v > 0 && v < 1)) ? [u, v] : null;
  }
  let painting = false, painted = 0;
  canvas.addEventListener('pointerdown', (e) => {
    const p = onCanvas(e); if (!p) return; painting = true; oil.down(...p); try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!painting) { root.classList.toggle('room-brush', !!onCanvas(e)); return; }
    (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat(e).forEach((q) => { const p = onCanvas(q, true); if (p) oil.move(...p); });
  });
  const lay = () => { if (painting) { painting = false; painted = performance.now(); oil.up(); } };
  canvas.addEventListener('pointerup', lay); canvas.addEventListener('pointercancel', lay);
  canvas.addEventListener('pointerdown', (e) => { if (painting) return; drag = { x: e.clientX, y: e.clientY }; moved = 0; look.vx = look.vy = 0; look.back = 0; sweep = 0; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} root.classList.add('room-drag'); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const k = cur.fov / innerHeight, dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
    look.x -= dx * k; look.y += dy * k; look.vx = -dx * k * 60; look.vy = dy * k * 60;
    if (moved > 40) root.classList.add('room-dragged');           // they have found it: drop the hint
  });
  const drop = () => { drag = null; root.classList.remove('room-drag'); };
  canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('pointerup', (e) => {
    const click = drag && moved < 9; drop();
    if (!click) return;
    setNdc(e); const k = pick();
    if (k && THINGS[k].act === 'lamp') { lit = !lit; THINGS.lamp.hint = lit ? 'Lights off' : 'Lights on'; hovered = null; }
    else if (k === 'dog' && stage.key && stage.beat.use === 'dog') pet = performance.now();
    else if (k === 'records' && stage.key === 'records') player.toggle();
    else if (stage.key === 'work' && k === 'work') { if (stage.beat.href) stage.el.querySelector('[data-dive]').click(); }
    else if (k) activate(k);
  });

  /* ---- what is under the pointer ---- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9), ptr = { x: 0, y: 0, tx: 0, ty: 0 }, hit = new THREE.Vector3();
  const hits = Object.entries(THINGS).flatMap(([key, t]) => t.boxes.map((b) => ({ key, box: new THREE.Box3(new THREE.Vector3(b[0], b[2], -b[4]), new THREE.Vector3(b[3], b[5], -b[1])) })));
  const setNdc = (e) => ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  let hovered = null;
  const tag = document.querySelector('.room-tag'), at = { x: 0, y: 0 };
  const tagTo = () => { if (tag) tag.style.transform = `translate(${Math.min(at.x + 20, innerWidth - 230)}px, ${hovered === 'dog' ? Math.max(8, at.y - 128) : Math.min(at.y + 18, innerHeight - 70)}px)`; };      // above the dog, so it never hides its face
  addEventListener('pointermove', (e) => {
    setNdc(e); ptr.tx = ndc.x; ptr.ty = ndc.y;
    if (e.target !== canvas || e.pointerType === 'touch') ndc.set(9, 9);
at.x = e.clientX; at.y = e.clientY; tagTo();
  });
  document.addEventListener('pointerleave', () => ndc.set(9, 9));
  function pick() {
    if (Math.abs(ndc.x) > 1) return null;
    ray.setFromCamera(ndc, camera); let best = null, bd = 1e9;
    for (const h of hits) if (ray.ray.intersectBox(h.box, hit)) { const d = hit.distanceToSquared(ray.ray.origin); if (d < bd) { bd = d; best = h.key; } }
    return best;
  }
  let navHover = null, glow = 0;
  const buttons = [...document.querySelectorAll('.room-places [data-go]')];
  const mark = (key) => buttons.forEach((b) => { if (b.dataset.go === key) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  function setHover(k) {
    if (k === hovered) return;
    hovered = k; tagTo(); root.classList.toggle('room-hover', !!k && !navHover);
    if (k) {
      const t = THINGS[k]; glow = 0;
      for (let i = 0; i < 2; i++) { const b = t.boxes[i] || t.boxes[0]; shared.uLo.value[i].set(b[0], b[1], b[2]); shared.uHi.value[i].set(b[3], b[4], b[5]); }
      if (tag) tag.innerHTML = `<b>${t.label}</b><span>${t.hint}</span>`;
    }
    if (tag) tag.classList.toggle('is-on', !!k && !navHover && !(stage.key === 'work' && k === 'work'));
    buttons.forEach((b) => b.classList.toggle('is-hot', b.dataset.go === k));
  }
  buttons.forEach((b) => {
    b.addEventListener('mouseenter', () => { navHover = THINGS[b.dataset.go] ? b.dataset.go : null; if (navHover) load(navHover).catch(() => {}); });
    b.addEventListener('mouseleave', () => { navHover = null; });
  });

  /* ---- the hands: brushes, records ---- */
  let lit = true, pet = -1e9, wake = 0, wag = 0, arm = 0, spin = 0;
  const player = createPlayer(sound), soundBtn = document.querySelector('.room-sound');
  function sound() {
    const r = RECORDS[player.track]; drawLabel(label, player.track); shared.uLabel.value.needsUpdate = true;
    if (soundBtn) { soundBtn.textContent = player.playing ? `Pause “${r.name}”` : player.failed ? 'The record would not play' : 'Play a record'; soundBtn.setAttribute('aria-pressed', player.playing); }
    document.querySelectorAll('[data-disc]').forEach((b) => b.setAttribute('aria-pressed', player.playing && +b.dataset.disc === player.track));
  }
  if (soundBtn) soundBtn.addEventListener('click', () => player.toggle());
  function tool() {
    document.querySelectorAll('[data-oil]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.oil === oil.oil)); document.querySelectorAll('[data-brush]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.brush === oil.brush));
    const d = [14, 26, 46][oil.brush], c = `rgb(${OILS[oil.oil].c})`; canvas.style.setProperty('--brush', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${d}' height='${d}'><circle cx='${d / 2}' cy='${d / 2}' r='${d / 2 - 1.5}' fill='${c}' fill-opacity='.75' stroke='white' stroke-width='1.5'/></svg>`)}") ${d / 2} ${d / 2}, crosshair`);
  }
  document.querySelector('.room-stage').addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if (d.disc) player.toggle(+d.disc);
    if (d.oil) { oil.oil = +d.oil; tool(); } if (d.brush) { oil.brush = +d.brush; tool(); }
    if (d.paint === 'clean') oil.clean();
    if (d.paint === 'save') { const a = document.createElement('a'); a.download = 'painted-in-gouravs-room.png'; a.href = oil.color.toDataURL('image/png'); a.click(); }
  });
  document.querySelector('.room-stage').addEventListener('input', (e) => { if (e.target.dataset.volume != null) player.setVolume(e.target.value / 100); });

  /* ---- walking up to something: stage.js sets the words, this moves the camera ---- */
  const stage = createStage({
    onBeat(key, b, i) {
      sweep = 0; root.classList.add('room-near', 'room-open'); mark(key); fly(b.view, b);
      if (b.shot != null) showShot(b.shot);
      history.replaceState(null, '', '#' + (b.id || key));
      if (b.use === 'paint') setTimeout(tool, 0); if (b.use === 'record') setTimeout(() => { sound(); const v = document.querySelector('[data-volume]'); if (v) v.value = player.volume * 100; }, 0); root.classList.remove('room-brush');
      const n = stage && stage.S[key][i + 1]; if (n) load(n.view).catch(() => {});
    },
    busy: (end) => painting || (!!end && performance.now() - painted < 400),
    onClose: () => close(),
    onDive(href) {                              // into the monitor, then on to the case study
      if (reduce) { location.href = href; return; }
      zoom = 0.0001; setTimeout(() => { location.href = href; }, 820);
    },
  });
  addEventListener('pageshow', (e) => { if (e.persisted) { zoom = 0; stage.undive(); } });
  function activate(k) {                      // an object, a beat's own name, or an old link
    const t = THINGS[k], at = stage.find(t && t.beat ? t.beat[1] : k); if (!at) { close(); return; }
    if (stage.key === at[0] && stage.i === at[1]) { look.back = 1; return; }
    const fresh = !stage.key; stage.show(...at); if (fresh) setTimeout(stage.focus, 60);
  }
  function close() {
    if (stage.key) { stage.hide(); root.classList.remove('room-open'); history.replaceState(null, '', location.pathname); }
    zoom = 0; root.classList.remove('room-near'); mark('home'); if (active !== 'home' || from) fly('home'); else look.back = 1;
  }
  document.querySelectorAll('.room-places [data-go]').forEach((b) => b.addEventListener('click', () => activate(b.dataset.go)));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (stage.key || /input|textarea/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') { look.vx = -70; sweep = 0; } if (e.key === 'ArrowRight') { look.vx = 70; sweep = 0; }
  });
  const alias = { 'all-work': 'work', all: 'work', capabilities: 'toolkit' };
  const keyOf = (h) => { const k = h.replace('#', ''); return stage.find(k) ? k : alias[k]; };
  addEventListener('hashchange', () => { const k = keyOf(location.hash); if (k) activate(k); });

  /* ------------------------------------------------------------------------ */
  /*  loop                                                                     */
  /* ------------------------------------------------------------------------ */
  /* ---- moving parts: small crops of the same panorama, in one sheet per view (room-src/render_moves.py) ---- */
  async function loadMoves(view) {
    const m = MOVES[view]; if (!m || !spots[view] || !spots[view].ok) return; const im = await loadImage(`assets/room/${view}-${m.what}${size}.webp`).catch(() => null); if (!im) return;
    const u = spots[view].u, t = tex(im); t.flipY = false; u.uMove.value = t; u.uMoveBox.value.set(...m.box); spots[view].m = m;
  }
  function frame(view, a, b, k, on) {
    const s = spots[view]; if (!s || !s.m) return; const { cols, rows } = s.m, at = (v, i) => v.set((i % cols) / cols, Math.floor(i / cols) / rows, 1 / cols, 1 / rows); at(s.u.uMoveA.value, a); at(s.u.uMoveB.value, b); s.u.uMoveMix.value = k; s.u.uMoveOn.value = on;
  }
  let dogOn = 0;
  function liveDog(now, dt) {                    // breathing; lifts its head when you come near, wags when you stroke it
    const near = hovered === 'dog' || (stage.key && stage.beat.use === 'dog' && !from && pick() === 'dog'), petted = now - pet < 3600, up = near || petted;
    wake = clamp(wake + (up ? dt / 0.9 : -dt / 1.6)); wag += dt * (petted ? 2.1 : 0.9); dogOn = Math.min(1, dogOn + dt); let a, b, k;
    if (wake <= 0) { const p = (0.5 - 0.5 * Math.cos(now / 620)) * 3; a = Math.floor(Math.min(2.999, p)); b = a + 1; k = p - a; }
    else if (wake < 1 || !(petted || wag % 4 < 2)) { const p = wake * 10; a = Math.floor(Math.min(9.999, p)); k = p - a; b = a + 4; a = a ? a + 3 : 1; }
    else { const p = (wag * 6) % 6; a = 14 + Math.floor(p); b = 14 + (Math.floor(p) + 1) % 6; k = p % 1; }
    frame('home', a, b, k, dogOn); frame('dog', a, b, k, dogOn);
  }
  function liveRecord(dt) {
    spin -= dt * 3.4907 * player.speed; shared.uSpin.value = spin; arm += ((player.playing ? 1 : 0) - arm) * damp(4, dt);
    const p = player.progress * 2, a = Math.floor(Math.min(1.999, p)); frame('player', a, a + 1, smooth(0.35, 0.65, p - a), smooth(0.05, 0.95, arm));
    const c = cur.pos, d = Math.hypot(c[0] - RECORD[0], c[1] - RECORD[1], c[2] - RECORD[2]); player.setNear(clamp(1.15 - d / 4.6, 0.12, 1));
  }
  /* ---- dust in the lamplight ---- */
  const dust = (() => {
    const n = small ? 40 : 110, p = new Float32Array(n * 3), r = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = -2.2 + Math.random() * 4; p[i * 3 + 1] = -0.6 + Math.random() * 2.7; p[i * 3 + 2] = 0.4 + Math.random() * 1.7; r[i] = Math.random(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('r', new THREE.BufferAttribute(r, 1));
    const m = new THREE.RawShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: shared.uTime, uLight: shared.uLight, uRes: shared.uRes },
      vertexShader: `attribute vec3 position; attribute float r; uniform mat4 projectionMatrix, viewMatrix; uniform float uTime; uniform vec2 uRes; varying float a;
        void main() { float t = uTime * (0.02 + r * 0.03) + r * 40.0; vec3 p = position + vec3(sin(t * 1.7) * 0.22, cos(t * 1.3) * 0.2, sin(t + r * 9.0) * 0.18); vec4 e = viewMatrix * vec4(p.x, p.z, -p.y, 1.0); gl_Position = projectionMatrix * e;
          a = (0.25 + 1.1 * exp(-3.0 * distance(p, vec3(-0.7, 2.0, 1.1)))) * smoothstep(0.35, 0.9, -e.z) * (0.4 + 0.6 * sin(t * 7.0 + r * 60.0)); gl_PointSize = clamp((0.0016 + r * 0.0022) * uRes.y / -e.z, 1.0, 7.0); }`,
      fragmentShader: `precision mediump float; varying float a; uniform float uLight; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.82, 0.58) * max(a, 0.0) * uLight * 0.4 * smoothstep(0.5, 0.1, d), 1.0); }` });
    const q = new THREE.Points(g, m); q.frustumCulled = false; const sc = new THREE.Scene(); sc.add(q); return sc;
  })();
  let last = performance.now(), born = 0, sweep = reduce ? 0 : 1, shift = 0, lift = 0, shotA = 0, shotB = -1, shotK = 0, shotT = 0, ready = 0;
  function showShot(i) { shotT = 0; if (i === (shotB >= 0 ? shotB : shotA) || !shots[i]) { wantShot = i; return; } if (shotB >= 0) { shotA = shotB; shared.uShotA.value = shots[shotA]; } shotB = i; shotK = 0; wantShot = i; shared.uShotB.value = shots[i]; shared.uMix.value = 0; }
  let wantShot = 0;
  const lerp = (a, b, k) => a + (b - a) * k, damp = (r, dt) => (reduce ? 1 : 1 - Math.exp(-dt * r));
  function step(now) {
    const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
    const age = (now - born) / 1000;

    // walk between spots, dissolving from one render to the next on the way
    if (from) {
      const k = clamp((now - t0) / dur), e = ease(k);
      const turn = ((to.yaw - from.yaw + 540) % 360) - 180;
      for (let i = 0; i < 3; i++) cur.pos[i] = lerp(from.pos[i], to.pos[i], e);
      cur.yaw = from.yaw + turn * e; cur.pitch = lerp(from.pitch, to.pitch, e); cur.fov = lerp(from.fov, to.fov, e);
      spots[active].alpha = dissolve ? smooth(0.42, 0.78, k) : 1;
      if (k >= 1) { from = null; Object.assign(cur, to); }
    } else if (spots[active] && spots[active].ok) spots[active].alpha = 1;

    // looking around
    if (!from) {
      const L = limits();
      if (!drag) { look.x += look.vx * dt; look.y += look.vy * dt; look.vx *= Math.exp(-dt * 4); look.vy *= Math.exp(-dt * 4); }
      if (look.back) { look.x *= Math.exp(-dt * 5); look.y *= Math.exp(-dt * 5); }
      const cx = clamp(look.x, L.x0, L.x1), cy = clamp(look.y, -L.y, L.y), give = drag ? 0.25 : 1 - Math.exp(-dt * 12);
      look.x += (cx - look.x) * give; look.y += (cy - look.y) * give;
    }
    ptr.x += (ptr.tx - ptr.x) * damp(3, dt); ptr.y += (ptr.ty - ptr.y) * damp(3, dt);

    // lights come on, and the first look sweeps across the room
    if (!reduce) {
      const on = age < 0.5 ? 0 : age < 0.58 ? 0.55 : age < 0.7 ? 0.12 : age < 0.76 ? 0.7 : age < 0.86 ? 0.3 : lerp(0.3, 1, smooth(0.86, 1.8, age));
      if (age < 1.8) shared.uLight.value = on; else shared.uLight.value += ((lit ? 1 : 0.06) - shared.uLight.value) * damp(9, dt);
    }
    const sw = sweep ? (1 - ease(clamp((age - 0.6) / 3.2))) : 0;

    const par = small ? 0 : active === 'home' ? 1 : 0.45, br = reduce ? 0 : Math.sin(now / 2600) * 0.006;
    const yaw = (cur.yaw + look.x + ptr.x * 1.6 * par - sw * (portrait() ? 34 : 24)) * RAD, pitch = (cur.pitch + look.y + ptr.y * 1.1 * par + sw * 3) * RAD;
    const side = ptr.x * 0.07 * par + (look.x / 60) * (active === 'home' ? 0.12 : 0.05);
    const x = cur.pos[0] + Math.cos(cur.yaw * RAD) * side, y = cur.pos[1] - Math.sin(cur.yaw * RAD) * side - sw * 0.12, z = cur.pos[2] + ptr.y * 0.035 * par + br;
    camera.position.set(x, z, -y); shared.uCam.value.set(x, y, z); shared.uTime.value = now / 1000 % 1000;
    { const h = active === 'home' || (stage.key && stage.beat.use === 'paint'); shared.uAper.value += ((h ? 0.6 : 2.4) - shared.uAper.value) * damp(3, dt); shared.uFocus.value += ((cur.focus || 3) - shared.uFocus.value) * damp(from ? 2 : 4, dt); }
    shared.uNameOn.value += ((portrait() ? 0 : active === 'home' ? 1 : 0.0) - shared.uNameOn.value) * damp(5, dt);
    if (oil.dirty) { oil.dirty = false; shared.uPaint.value.needsUpdate = shared.uThick.value.needsUpdate = true; }
    liveDog(now, dt); liveRecord(dt);
    camera.lookAt(x + Math.sin(yaw) * Math.cos(pitch), z + Math.sin(pitch), -(y + Math.cos(yaw) * Math.cos(pitch)));
    camera.fov = cur.fov; camera.aspect = innerWidth / innerHeight;
    // keep the object clear of the lettering, and push into the monitor on the way to a case study
    const at = stage.key ? stage.beat.at : '', wide = innerWidth > 860;
    shift += ((wide ? { left: -0.2, right: 0.2 }[at] || 0 : 0) - shift) * damp(3.4, dt); lift += ((!at ? 0 : wide ? (at === 'low' ? 0.13 : 0) : 0.2) - lift) * damp(3.4, dt);
    if (zoom) { zoom = Math.min(1, zoom + dt / 0.8); const z = ease(zoom); camera.fov = lerp(cur.fov, 7, z); }
    const q = 1 - ease(clamp(zoom)); camera.setViewOffset(innerWidth, innerHeight, shift * q * innerWidth, lift * q * innerHeight, innerWidth, innerHeight);
    camera.updateMatrixWorld();

    { let k = from || drag ? null : navHover || pick(); if (stage.key && k && k !== 'work' && (THINGS[k].beat ? THINGS[k].beat[1] === stage.beat.id : k === stage.key)) k = null; setHover(k); }
    glow += ((hovered && hovered !== 'dog' && !(stage.key === 'work' && hovered === 'work') ? 1 : 0) - glow) * damp(9, dt); shared.uGlow.value = glow;

    // the monitor: whatever project is being read, or a slow run through the ones with screens
    if (shotB >= 0) {
      shotK = Math.min(1, shotK + dt / 0.45); shared.uMix.value = smooth(0, 1, shotK);
      if (shotK >= 1) { shotA = shotB; shotB = -1; shared.uShotA.value = shots[shotA] || black; shared.uMix.value = 0; }
    } else if (stage.key !== 'work' && ready > 1 && (shotT += dt) > 3.2) showShot((shotA + 1) % ready);

    if (window.__room && window.__room.skip) return;      // tests step the clock without drawing
    renderer.clear();
    const order = ['home', from ? prev : null, active].filter((k, i, a) => k && a.indexOf(k) === i && spots[k] && spots[k].ok);
    for (const k of order) {
      const s = spots[k]; s.u.uAlpha.value = k === 'home' || k === prev && from ? 1 : s.alpha;
      if (s.u.uAlpha.value <= 0) continue;
      renderer.clearDepth(); renderer.render(s.scene, camera);
    }
    if (!reduce) renderer.render(dust, camera);
  }
  function loop(now) { if (!document.hidden) step(now); requestAnimationFrame(loop); }

  /* ---- go: the room first, then its screens, then the close-ups quietly ---- */
  resize();
  let pct = 0; const tick = bar ? setInterval(() => { pct += (92 - pct) * 0.08; bar.style.transform = `scaleX(${pct / 100})`; }, 60) : 0;
  await load('home');
  clearInterval(tick); if (bar) bar.style.transform = 'scaleX(1)';
  root.classList.add('room-ready');
  born = last = performance.now(); mark('home'); loadMoves('home'); requestAnimationFrame(loop);
  const first = keyOf(location.hash); if (first) activate(first);
  (document.fonts ? document.fonts.load('900 104px "Archivo"').catch(() => {}) : Promise.resolve()).then(async () => {
    const list = projects(), pics = list.filter((p) => p.img).length;
    for (let i = 0; i < list.length; i++) {
      const im = list[i].img ? await loadImage(list[i].img).catch(() => null) : null;
      shots[i] = tex(screenCard(im, list[i]), true); if (i < pics) ready = i + 1;
      if (!i) shared.uShotA.value = shared.uShotB.value = shots[0];
      if (i && i === wantShot && stage.key === 'work') showShot(i);
    }
    weave(); sound();
    for (const k of Object.keys(VIEWS)) { await load(k).catch(() => {}); if (MOVES[k] && k !== 'home') await loadMoves(k); }
  });
  window.__room = { player, oil, get wake() { return wake; }, stage, activate, close, look, step, get active() { return active; }, get moving() { return !!from; }, spots, camera, shared };      // for tests
}

/* index.html decides room or plain page in <head>; this only handles failure */
if (canvas && root.classList.contains('room-on')) init().catch((e) => { console.warn(e); window.roomFail(); });
