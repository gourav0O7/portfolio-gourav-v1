// =============================================================================
//  room.js — the homepage: Gourav's room, seen from inside
//
//  The room is modelled and lit in Blender (room-src/) and rendered from eight
//  spots as wide panoramas with a distance map each. Here every panorama is
//  pushed back out to its real distances, so the picture has depth: the camera
//  can move, look around and walk from one spot to the next. The monitor and
//  the TV are live.
//
//    monitor + pinned work → Work          photo wall → About
//    die-cast shelf        → Off the clock TV         → References
//    yellow trolley        → Toolkit       telephone  → Contact
//    dress form + degree   → NIFT
//
//  The text lives in the DOM ([data-room] sections) and opens in the drawer.
//  Without WebGL or with reduced motion, html.no-room shows a plain page.
//  Units are metres in the room's own axes: x right, y into the room, z up.
// =============================================================================
import * as THREE from 'three';

const canvas = document.querySelector('[data-room-canvas]');
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const RAD = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const loadImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(src)); i.src = src; });

/* ---------- the eight renders (same numbers as room-src/views.json) ---------- */
const VIEWS = {
  home: { pos: [0.3, -1.45, 1.42], yaw: -6, pitch: -2, lon: 200, lat: 98, gain: 1.12 },
  work: { pos: [-0.33, 0.85, 1.3], yaw: 0, pitch: 4, lon: 104, lat: 72 },
  off: { pos: [-1.35, -0.05, 1.3], yaw: -90, pitch: 0, lon: 104, lat: 72 },
  about: { pos: [1.72, 0.7, 1.8], yaw: 0, pitch: 8, lon: 104, lat: 72, gain: 1.15 },
  words: { pos: [1.75, 0.55, 1.15], yaw: 3, pitch: -2, lon: 104, lat: 72, gain: 1.25 },
  toolkit: { pos: [0.85, 0.55, 1.3], yaw: 10, pitch: -16, lon: 104, lat: 72, gain: 1.4 },
  contact: { pos: [0.5, 1.15, 1.28], yaw: 8, pitch: -22, lon: 104, lat: 72, gain: 1.2 },
  nift: { pos: [-1.5, 0.45, 1.55], yaw: -24, pitch: 0, lon: 104, lat: 72, gain: 1.4 },
};
/* what each object is called, where it stands (two corners), and where to aim once there */
const THINGS = {
  work:    { label: 'Work', hint: 'Monitor · 13 projects', boxes: [[-0.72, 2.0, 0.72, 0.1, 2.3, 1.32], [-1.72, 2.3, 1.28, 1.14, 2.45, 2.68]], aim: [-0.33, 2.13, 1.2], fov: 52 },
  about:   { label: 'About', hint: 'Photo wall · who I am', boxes: [[1.2, 2.3, 1.36, 2.56, 2.45, 2.6]], aim: [1.8, 2.4, 1.92], fov: 54 },
  off:     { label: 'Off the clock', hint: 'Shelf · die-cast cars', boxes: [[-2.75, -1.38, 0.02, -2.42, 1.28, 2.36]], aim: [-2.58, -0.05, 1.22], fov: 62 },
  words:   { label: 'References', hint: 'TV · what people say', boxes: [[1.22, 2.1, 0.5, 2.44, 2.3, 1.3]], aim: [1.8, 2.23, 0.98], fov: 50 },
  toolkit: { label: 'Toolkit', hint: 'Trolley · skills and résumé', boxes: [[0.78, 1.42, 0.02, 1.27, 1.84, 1.0]], aim: [1.02, 1.62, 0.66], fov: 54 },
  contact: { label: 'Contact', hint: 'Telephone · say hello', boxes: [[0.42, 1.7, 0.74, 0.78, 2.1, 0.98]], aim: [0.6, 1.92, 0.86], fov: 46 },
  nift:    { label: 'NIFT Kolkata', hint: 'Dress form · the college years', boxes: [[-2.5, 1.6, 0, -1.78, 2.2, 1.66], [-2.44, 2.3, 1.96, -1.9, 2.45, 2.36]], aim: [-2.18, 2.1, 1.5], fov: 56 },
};
const SHOTS = [
  { src: 'demand', name: 'Demand\nforecasting' }, { src: 'payment', name: 'Dual\npayment', tall: 1 }, { src: 'ds', name: 'Omniful design\nsystem' },
  { src: 'otp', name: 'Bulk OTP', tall: 1 }, { src: 'bisleri', name: 'Route\noptimization', tall: 1 },
];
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
  uniform vec4 uMon[2], uTel[2];
  uniform float uMix, uHasTV, uGlow, uLight, uAlpha, uGain;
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
    vec3 c = 1.0 - pow(1.0 - texture2D(uMap, vUv).rgb, vec3(uGain));       // open the exposure a little in the darker corners
    float m = smoothstep(0.12, 0.45, texture2D(uMask, vUv).r);
    if (m > 0.0) {
      vec2 a = onScreen(uMon[0], uMon[1]), b = onScreen(uTel[0], uTel[1]);
      if (inside(a) > 0.5) c = mix(c, mix(texture2D(uShotA, a).rgb, texture2D(uShotB, a).rgb, uMix) * 0.92, m);
      else if (inside(b) > 0.5 && uHasTV > 0.5) {
        vec3 v = texture2D(uTV, vec2(b.y, 1.0 - b.x)).rgb;      // the reel is stored on its side
        c = mix(c, v * 0.92, m);
      }
    }
    float g = max(boxed(uLo[0], uHi[0]), boxed(uLo[1], uHi[1])) * uGlow;
    c = mix(c, 1.0 - (1.0 - c) * (1.0 - c * 0.55) , g);
    float l = dot(c, vec3(0.3, 0.6, 0.1));
    c *= mix(vec3(0.10, 0.12, 0.2), vec3(1.0), clamp(uLight + smoothstep(0.55, 0.95, l) * 0.25, 0.0, 1.0));   // lights off → on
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
  function screenCard(img, s) {               // what the monitor shows: the real screen, and its name for the phone ones
    const c = document.createElement('canvas'); c.width = 1212; c.height = 684; const g = c.getContext('2d');
    if (!s.tall) { const k = Math.max(1212 / img.width, 684 / img.height); g.drawImage(img, 0, 0, img.width * k, img.height * k); return c; }
    g.fillStyle = '#141114'; g.fillRect(0, 0, 1212, 684);
    const h = 600, w = h * img.width / img.height; g.save(); g.beginPath(); g.roundRect ? g.roundRect(850, 42, w, h, 26) : g.rect(850, 42, w, h); g.clip(); g.drawImage(img, 850, 42, w, h); g.restore();
    g.fillStyle = '#ffd21f'; g.font = '900 104px "Archivo", sans-serif'; g.textBaseline = 'top';
    s.name.split('\n').forEach((t, i) => g.fillText(t, 70, 230 + i * 104));
    return c;
  }
  const black = tex(Object.assign(document.createElement('canvas'), { width: 4, height: 4 }));
  const shots = [];
  const shared = {
    uShotA: { value: black }, uShotB: { value: black }, uMix: { value: 0 }, uTV: { value: black }, uHasTV: { value: 0 },
    uMon: { value: [new THREE.Vector4(MONITOR[0], MONITOR[1], MONITOR[2], 0), new THREE.Vector4(MONITOR[3], MONITOR[4], 0, 0)] },
    uTel: { value: [new THREE.Vector4(TV[0], TV[1], TV[2], 0), new THREE.Vector4(TV[3], TV[4], 0, 0)] },
    uLo: { value: [new THREE.Vector3(9, 9, 9), new THREE.Vector3(9, 9, 9)] }, uHi: { value: [new THREE.Vector3(9, 9, 9), new THREE.Vector3(9, 9, 9)] },
    uGlow: { value: 0 }, uLight: { value: reduce ? 1 : 0 },
  };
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
      vertexShader: VS, fragmentShader: FS, transparent: true, side: THREE.DoubleSide,
      uniforms: { ...shared, uMap: { value: tex(img, true) }, uMask: { value: tex(maskImg) }, uEye: { value: new THREE.Vector3(...v.pos) }, uAlpha: { value: 1 }, uGain: { value: v.gain || 1 } },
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
  function stand(name) {
    const v = VIEWS[name], t = THINGS[name];
    if (!t) return { pos: v.pos.slice(), yaw: v.yaw, pitch: portrait() ? -3 : -4, fov: portrait() ? 66 : 58 };
    const d = t.aim.map((a, i) => a - v.pos[i]);
    return { pos: v.pos.slice(), yaw: Math.atan2(d[0], d[1]) / RAD, pitch: Math.atan2(d[2], Math.hypot(d[0], d[1])) / RAD, fov: portrait() ? Math.min(74, t.fov * 1.25) : t.fov };
  }
  const cur = stand('home');
  let from = null, to = cur, t0 = 0, dur = 1, active = 'home', prev = 'home';
  const look = { x: 0, y: 0, vx: 0, vy: 0 };          // where the visitor has dragged to, in degrees from the spot's own aim
  function fly(name) {
    if (name === active) { look.back = 1; return; }
    load(name).then(() => {
      if (want !== name) return;
      from = { pos: cur.pos.slice(), yaw: cur.yaw + look.x, pitch: cur.pitch + look.y, fov: cur.fov };
      look.x = look.y = look.vx = look.vy = 0; look.back = 0;
      to = stand(name); t0 = performance.now(); prev = active; active = name;
      dur = reduce ? 1 : prev === 'home' || name === 'home' ? 1700 : 1500;
      for (const k in spots) if (k !== prev && k !== name) spots[k].alpha = 0;
    }).catch((e) => console.warn('room view missing', e));
  }
  let want = 'home';
  function go(name) { want = name; root.classList.toggle('room-near', name !== 'home'); mark(name); fly(name); }

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight;
    if (!from) Object.assign(cur, stand(active));
  }
  addEventListener('resize', resize);

  /* ---- drag to look around ---- */
  const limits = () => {
    const v = VIEWS[active], hf = 2 * Math.atan(Math.tan(cur.fov * RAD / 2) * camera.aspect) / RAD, near = active === 'home' ? 1 : 0.32;
    const x = Math.max(4, (v.lon - hf) / 2 - 2) * near, y = Math.max(2, (v.lat - cur.fov) / 2 - 3) * (active === 'home' ? 0.8 : 0.5);
    return { x0: v.yaw - x - (active === 'home' ? cur.yaw : v.yaw), x1: v.yaw + x - (active === 'home' ? cur.yaw : v.yaw), y };
  };
  let drag = null, moved = 0;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; moved = 0; look.vx = look.vy = 0; look.back = 0; sweep = 0; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} root.classList.add('room-drag'); });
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
    if (k && k !== openKey) activate(k); else if (!k && active !== 'home') close();
  });

  /* ---- what is under the pointer ---- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9), ptr = { x: 0, y: 0, tx: 0, ty: 0 }, hit = new THREE.Vector3();
  const hits = Object.entries(THINGS).flatMap(([key, t]) => t.boxes.map((b) => ({ key, box: new THREE.Box3(new THREE.Vector3(b[0], b[2], -b[4]), new THREE.Vector3(b[3], b[5], -b[1])) })));
  const setNdc = (e) => ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  const tag = document.querySelector('.room-tag');
  addEventListener('pointermove', (e) => {
    setNdc(e); ptr.tx = ndc.x; ptr.ty = ndc.y;
    if (e.target !== canvas || e.pointerType === 'touch') ndc.set(9, 9);
    if (tag) tag.style.transform = `translate(${Math.min(e.clientX + 20, innerWidth - 220)}px, ${Math.min(e.clientY + 18, innerHeight - 70)}px)`;
  });
  document.addEventListener('pointerleave', () => ndc.set(9, 9));
  function pick() {
    if (Math.abs(ndc.x) > 1) return null;
    ray.setFromCamera(ndc, camera); let best = null, bd = 1e9;
    for (const h of hits) if (ray.ray.intersectBox(h.box, hit)) { const d = hit.distanceToSquared(ray.ray.origin); if (d < bd) { bd = d; best = h.key; } }
    return best;
  }
  let hovered = null, navHover = null, glow = 0;
  const buttons = [...document.querySelectorAll('.room-places [data-go]')];
  const mark = (key) => buttons.forEach((b) => { if (b.dataset.go === key) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  function setHover(k) {
    if (k === hovered) return;
    hovered = k; root.classList.toggle('room-hover', !!k && !navHover);
    if (k) {
      const t = THINGS[k]; glow = 0;
      for (let i = 0; i < 2; i++) { const b = t.boxes[i] || t.boxes[0]; shared.uLo.value[i].set(b[0], b[1], b[2]); shared.uHi.value[i].set(b[3], b[4], b[5]); }
      if (tag) tag.innerHTML = `<b>${t.label}</b><span>${t.hint}</span>`;
    }
    if (tag) tag.classList.toggle('is-on', !!k && !navHover && !openKey);
    buttons.forEach((b) => b.classList.toggle('is-hot', b.dataset.go === k));
  }
  buttons.forEach((b) => {
    b.addEventListener('mouseenter', () => { navHover = THINGS[b.dataset.go] ? b.dataset.go : null; if (navHover) load(navHover).catch(() => {}); });
    b.addEventListener('mouseleave', () => { navHover = null; });
  });

  /* ---- drawer: borrows the page's own section, and gives it back ---- */
  const drawer = document.querySelector('.room-drawer'), body = drawer.querySelector('.room-drawer__body'), closeBtn = drawer.querySelector('.room-drawer__close');
  const slots = new Map(); let openKey = null, opener = null;
  function putBack() {
    const sec = openKey && document.querySelector(`[data-room="${openKey}"]`), h = slots.get(openKey);
    if (sec && h) h.parent.insertBefore(sec, h.next);
    openKey = null;
  }
  function activate(key) {
    if (!THINGS[key]) { close(); return; }
    const sec = document.querySelector(`[data-room="${key}"]`);
    if (!openKey) opener = document.activeElement;
    putBack(); sweep = 0; go(key);
    slots.set(key, { parent: sec.parentNode, next: sec.nextSibling }); body.appendChild(sec);
    sec.querySelectorAll('.reveal').forEach((r) => r.classList.add('in'));
    body.scrollTop = 0; openKey = key; drawer.inert = false;
    drawer.classList.add('is-open'); root.classList.add('room-open');
    drawer.querySelector('.room-drawer__k').textContent = THINGS[key].hint.split(' · ')[0];
    history.replaceState(null, '', '#' + key);
    setTimeout(() => closeBtn.focus({ preventScroll: true }), 60);
  }
  function close() {
    if (openKey) {
      putBack(); drawer.classList.remove('is-open'); drawer.inert = true; root.classList.remove('room-open'); history.replaceState(null, '', location.pathname);
      if (opener && opener.focus) opener.focus({ preventScroll: true });
    }
    go('home');
  }
  drawer.inert = true;
  closeBtn.addEventListener('click', close);
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => activate(b.dataset.go)));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (openKey || /input|textarea/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') { look.vx = -70; sweep = 0; } if (e.key === 'ArrowRight') { look.vx = 70; sweep = 0; }
  });
  const alias = { 'all-work': 'work', all: 'work', capabilities: 'toolkit' };
  const keyOf = (h) => { const k = h.replace('#', ''); return THINGS[k] ? k : alias[k]; };
  addEventListener('hashchange', () => { const k = keyOf(location.hash); if (k && k !== openKey) activate(k); });

  /* ------------------------------------------------------------------------ */
  /*  loop                                                                     */
  /* ------------------------------------------------------------------------ */
  let last = performance.now(), born = 0, sweep = reduce ? 0 : 1, shift = 0, lift = 0, shotI = 0, shotT = 0;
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
      spots[active].alpha = smooth(0.42, 0.78, k);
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
      shared.uLight.value = on;
    }
    const sw = sweep ? (1 - ease(clamp((age - 0.6) / 3.2))) : 0;

    const par = small ? 0 : active === 'home' ? 1 : 0.45, br = reduce ? 0 : Math.sin(now / 2600) * 0.006;
    const yaw = (cur.yaw + look.x + ptr.x * 1.6 * par - sw * (portrait() ? 34 : 24)) * RAD, pitch = (cur.pitch + look.y + ptr.y * 1.1 * par + sw * 3) * RAD;
    const side = ptr.x * 0.07 * par + (look.x / 60) * (active === 'home' ? 0.12 : 0.05);
    const x = cur.pos[0] + Math.cos(cur.yaw * RAD) * side, y = cur.pos[1] - Math.sin(cur.yaw * RAD) * side - sw * 0.12, z = cur.pos[2] + ptr.y * 0.035 * par + br;
    camera.position.set(x, z, -y);
    camera.lookAt(x + Math.sin(yaw) * Math.cos(pitch), z + Math.sin(pitch), -(y + Math.cos(yaw) * Math.cos(pitch)));
    camera.fov = cur.fov; camera.aspect = innerWidth / innerHeight;
    // keep the object clear of the open drawer
    const wide = innerWidth > 860;
    shift += ((wide && openKey ? 0.22 : 0) - shift) * damp(3.4, dt); lift += ((!wide && openKey ? 0.29 : 0) - lift) * damp(3.4, dt);
    camera.setViewOffset(innerWidth, innerHeight, shift * innerWidth, lift * innerHeight, innerWidth, innerHeight);
    camera.updateMatrixWorld();

    setHover(from || drag || openKey ? null : navHover || pick());
    glow += ((hovered && !openKey ? 1 : 0) - glow) * damp(9, dt); shared.uGlow.value = glow;

    // the monitor goes through the work
    if (shots.length > 1) {
      shotT += dt; const k = smooth(3.2, 3.8, shotT);
      if (shotT >= 3.8) { shotT = 0; shotI = (shotI + 1) % shots.length; }
      shared.uShotA.value = shots[shotI]; shared.uShotB.value = shots[(shotI + 1) % shots.length]; shared.uMix.value = shotT === 0 ? 0 : k;
    }

    renderer.clear();
    const order = ['home', from ? prev : null, active].filter((k, i, a) => k && a.indexOf(k) === i && spots[k] && spots[k].ok);
    for (const k of order) {
      const s = spots[k]; s.u.uAlpha.value = k === 'home' || k === prev && from ? 1 : s.alpha;
      if (s.u.uAlpha.value <= 0) continue;
      renderer.clearDepth(); renderer.render(s.scene, camera);
    }
  }
  function loop(now) { if (!document.hidden) step(now); requestAnimationFrame(loop); }

  /* ---- go: the room first, then its screens, then the close-ups quietly ---- */
  resize();
  let pct = 0; const tick = bar ? setInterval(() => { pct += (92 - pct) * 0.08; bar.style.transform = `scaleX(${pct / 100})`; }, 60) : 0;
  await load('home');
  clearInterval(tick); if (bar) bar.style.transform = 'scaleX(1)';
  root.classList.add('room-ready');
  born = last = performance.now(); mark('home'); requestAnimationFrame(loop);
  const first = keyOf(location.hash); if (first) activate(first);
  (document.fonts ? document.fonts.load('900 104px "Archivo"').catch(() => {}) : Promise.resolve()).then(async () => {
    for (const s of SHOTS) { try { shots.push(tex(screenCard(await loadImage(`assets/cinema/${s.src}.webp`), s), true)); if (shots.length === 1) shared.uShotA.value = shared.uShotB.value = shots[0]; } catch (e) {} }
    for (const k of Object.keys(THINGS)) await load(k).catch(() => {});
  });
  window.__room = { activate, close, look, step, get active() { return active; }, get moving() { return !!from; }, spots, camera, shared };      // for tests
}

/* index.html decides room or plain page in <head>; this only handles failure */
if (canvas && root.classList.contains('room-on')) init().catch((e) => { console.warn(e); window.roomFail(); });
