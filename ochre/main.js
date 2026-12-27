import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { M, lineMat, keys, paint, buildBoard, buildSwitch, buildCable } from './model.js?v=7';
import * as sfx from './sound.js?v=7';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const { clamp, lerp } = THREE.MathUtils;
const ease = (t) => t * t * (3 - 2 * t);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NAME = 'OCHRE';
const FLOOR = -0.25;

const canvas = $('#scene');
const touch = matchMedia('(pointer: coarse)').matches; // phones get a lighter render
// let the loader paint between the heavy steps (a timer, so it also runs in a hidden tab)
const step = async (percent) => {
  window.loaderStep?.(percent);
  await new Promise((done) => setTimeout(done, 60));
};
await step(66);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
} catch (e) {
  $('#fail').hidden = false;
  $('#loader').remove();
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 1.75));
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

await document.fonts.load("900 100px 'Inter Tight'").catch(() => {});
await document.fonts.load("700 40px 'Inter Tight'").catch(() => {});

await step(72);

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.background = new THREE.Color();
scene.fog = new THREE.Fog(0, 80, 150);
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 300);

/* ---------- finishes ---------- */
const FINISHES = {
  chalk: { brand: 0xbdb29d, deep: 0x302f2b, sun: 0.74, cap: 0xf6f1e6, mod: 0x55534d, logo: 0x34322c, accent: 0xc8432b, light: 0xff6a45, case: 0xd9d3c5, ink: '#241c12', capInk: 0x34322c, modInk: 0xf6f1e6 },
  midnight: { brand: 0x172a57, deep: 0x0b1330, sun: 1, cap: 0xf1e6d0, mod: 0x3b4766, logo: 0xf1e6d0, accent: 0xff7a2f, light: 0xff7a2f, case: 0x252b3b, ink: '#fbf0da', capInk: 0x1c2540, modInk: 0xf4f0e6 },
  terracotta: { brand: 0xa63d2a, deep: 0x3a1610, sun: 0.9, cap: 0xf5eadc, mod: 0x3b2320, logo: 0xf5eadc, accent: 0x23456e, light: 0x6fb4ff, case: 0x2b1b19, ink: '#fdf1e4', capInk: 0x3b2320, modInk: 0xf5eadc },
};
let finish = FINISHES.chalk;

/* ---------- light: a low sun through a window ---------- */
const gobo = paint(1024, 1024, (x) => {
  x.fillStyle = '#000';
  x.fillRect(0, 0, 1024, 1024);
  x.filter = 'blur(7px)';
  x.fillStyle = '#fff';
  for (let col = 0; col < 2; col++) for (let row = 0; row < 3; row++) x.fillRect(215 + col * 312, 130 + row * 262, 282, 232);
});
const sun = new THREE.SpotLight(0xffe9c4, 3.4, 0, 0.55, 0.25, 0);
sun.position.set(-24, 34, 16);
sun.target.position.set(1, 0, -5);
sun.map = gobo;
sun.castShadow = true;
sun.shadow.mapSize.setScalar(touch ? 1024 : 2048);
sun.shadow.camera.near = 10;
sun.shadow.camera.far = 100;
sun.shadow.bias = -0.0002;
sun.shadow.normalBias = 0.02;
sun.shadow.radius = 3;
const fill = new THREE.DirectionalLight(0xfff0dc, 0.7);
fill.position.set(8, 10, 12);
const under = new THREE.DirectionalLight(0xffffff, 2.2);
under.position.set(5, -12, 4);
under.visible = false;
scene.add(sun, sun.target, fill, under);

/* ---------- room: floor curving up into a wall ---------- */
const roomGeo = new THREE.PlaneGeometry(240, 120, 1, 240);
{
  const pos = roomGeo.attributes.position;
  const curveAt = -17;
  const radius = 6;
  for (let i = 0; i < pos.count; i++) {
    const d = 60 - pos.getY(i);
    const flat = 40 - curveAt;
    let y = FLOOR;
    let z = 40 - d;
    if (d > flat) {
      const a = Math.min((d - flat) / radius, Math.PI / 2);
      z = curveAt - Math.sin(a) * radius;
      y = FLOOR + radius * (1 - Math.cos(a)) + Math.max(0, d - flat - (Math.PI / 2) * radius);
    }
    pos.setXYZ(i, -pos.getX(i), y, z);
  }
  roomGeo.computeVertexNormals();
}
const room = new THREE.Mesh(roomGeo, new THREE.MeshStandardMaterial({ roughness: 0.95 }));
room.receiveShadow = true;
scene.add(room);

const flatPlane = (w, h, y, map, extra) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, ...extra }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = FLOOR + y;
  scene.add(m);
  return m;
};
const contact = flatPlane(22, 10, 0.01, paint(256, 128, (x) => {
  x.filter = 'blur(12px)';
  x.fillStyle = 'rgba(20,10,2,.62)';
  x.fillRect(32, 28, 192, 72);
}));
const glow = flatPlane(28, 15, 0.02, paint(256, 128, (x) => {
  x.filter = 'blur(22px)';
  x.fillStyle = '#fff';
  x.fillRect(46, 40, 164, 48);
}), { blending: THREE.AdditiveBlending, toneMapped: false });

await step(80);

/* ---------- model ---------- */
const { logo, occlusion, board, L, caps, leds, lines, extras, stagger, dropSwitches, popOf, popPads, dims } = buildBoard(scene);
const hiMat = new THREE.MeshStandardMaterial({ color: 0xffb000, emissive: 0xff9a00, emissiveIntensity: 0.45, roughness: 0.5 });
const big = buildSwitch(scene);
const setCable = buildCable(board);

await step(88);

/* ---------- giant name standing in the room ---------- */
const titleMat = new THREE.MeshBasicMaterial({
  transparent: true, depthWrite: false, toneMapped: false, fog: false,
  map: paint(2048, 512, (x) => {
    x.font = "900 470px 'Inter Tight', system-ui, sans-serif";
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillStyle = '#fff';
    x.fillText(NAME, 1024, 278, 2040);
  }),
});
const title = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.25), titleMat);
scene.add(title);

/* ---------- the story: one state per chapter ---------- */
const BASE = {
  cam: [0, 17, 25], at: [0, 1.4, 0], sx: 0, sy: 0, bg: 'brand', sun: 3.4, env: 0.5, fill: 0.7,
  spread: 0, lift: 0, hero: 0, open: 0, press: 0, xray: 0, leds: 0, night: 0, flat: 0,
  drop: 1, snap: 1, cable: 0, title: 0, yaw: 0, bare: 0, gap: 0, pop: 1, turn: 0, fit: 0, shift: 0,
};
const S = (o) => ({ ...BASE, ...o });
const travel = { cam: [0, 6, 19], at: [0, 3, 0], hero: 1, open: 0.12, sx: 0.04, yaw: 0.78, bg: 'deep', sun: 2.6 };
const print = { at: [0, 0.6, 0], sy: 0.05, bg: 'print', sun: 0, env: 0.2, fill: 0, xray: 1 };
const circuit = { sx: 0.08, bg: 'ink', sun: 1, env: 0.35, bare: 1, leds: 1 };
const paper = { at: [0, 1.2, 0], sx: 0.1, bg: 'paper', sun: 1.9, env: 0.55 };
const night = { at: [0, 1, 0], bg: 'night', sun: 0.35, env: 0.2, fill: 0.2, night: 1, leds: 1, cable: 1 };
const STORY = {
  hero: [S({ title: 1 })],
  layers: [
    S({ cam: [-10, 16, 38], at: [0, 2.6, 0] }),
    S({ cam: [-12, 16, 44], at: [0, 5.2, 0], spread: 1, gap: 0.8, sx: 0.025 }),
    S({ cam: [-13, 16, 44], at: [0, 5.2, 0], spread: 1, gap: 0.8, sx: 0.025 }),
    S({ cam: [-15, 16, 43], at: [0, 5.2, 0], spread: 1, gap: 0.8, sx: 0.025 }),
  ],
  keycaps: [S({ cam: [11, 13, 23], at: [2, 2, 0], sx: 0.14, sy: -0.04, lift: 0.2, spread: 0.3 }), S({ cam: [-11, 12, 23], at: [-1, 2.2, 0], sx: 0.14, sy: -0.04, lift: 1, spread: 0.3 })],
  switch: [S({ cam: [4, 7, 20], at: [0, 3, 0], hero: 1, sx: 0.2 }), S({ cam: [4, 7, 20], at: [0, 3, 0], hero: 1, open: 1, sx: 0.2, yaw: 1.6 })],
  travel: [S(travel), S({ ...travel, press: 1 })],
  sound: [S({ cam: [0, 21, 21], at: [0, 1, 0], sy: 0.01, bg: 'ink', sun: 1.6, env: 0.45, fill: 0.5 })],
  xray: [S({ ...print, cam: [-15, 19, 29] }), S({ ...print, cam: [13, 21, 29] })],
  board: [
    S({ ...circuit, cam: [-6, 23, 21], at: [0, 0.6, 0], pop: 0 }),
    S({ ...circuit, cam: [2, 20, 19], at: [0.5, 0.6, 0], pop: 1 }),
    S({ ...circuit, cam: [7, 19, 18], at: [1, 0.6, 0], pop: 1 }),
  ],
  build: [
    S({ ...paper, cam: [-9, 17, 23], drop: 0, snap: 0 }),
    S({ ...paper, cam: [-7, 17, 23], snap: 0 }),
    S({ ...paper, cam: [2, 18, 22] }),
    S({ ...paper, cam: [-17, 19, -23], at: [-3, 0.6, -3], sx: 0.08, cable: 1 }),
    S({ ...paper, cam: [0, 20, 22], cable: 1 }),
  ],
  night: [S({ ...night, cam: [-10, 11, 24] }), S({ ...night, cam: [10, 14, 22] })],
  finish: [S({ cam: [0, 15, 25], at: [0, 1, 0] })],
  type: [S({ cam: [0, 27, 15], at: [0, 0.6, 0], sy: -0.14 })],
  flat: [S({ cam: [0, 62, 9], at: [0, 0, 0], flat: 1, sun: 2.8 }), S({ cam: [0, 58, 20], at: [0, 0, 0], flat: 1, sun: 2.8 })],
  outro: [S({ cam: [-12, 15, 26], at: [0, 1, 0], sy: 0.12, cable: 1 })],
};

// phones: the board turns towards the long side of the screen and fills it.
// turn: rotation of the board; fit: how many world units the screen width shows;
// shift: how far the picture moves up (negative: down), as a share of the screen height
const PHONE = {
  hero: [1.38, 11.4, -0.035], layers: [0.3, 15.5, -0.12], keycaps: [1.2, 12, 0.02], switch: [0, 6, 0.07], travel: [0, 6, 0.07],
  sound: [1.38, 11, -0.01], xray: [1.2, 12.5, 0.01], board: [1.38, 11.2, 0.03], build: [1.33, 12.2, -0.04], night: [1.36, 11, 0.02],
  finish: [1.38, 11.4, 0], type: [1.38, 12.6, -0.22], flat: [0, 19.5, -0.06], outro: [1.33, 12, 0.1],
};
for (const [id, [turn, fit, shift]] of Object.entries(PHONE)) STORY[id] = STORY[id].map((state) => ({ ...state, turn, fit, shift }));
// on a phone the laid out parts stand in one column
const COLUMN = { caps: [0, -1.1, -13], switches: [0, -0.7, -6.5], plate: [0, -0.6, 0], pcb: [0, -0.35, 6.5], case: [0, 0, 13] };

const sections = $$('main > section');
let anchors = [];
function measure() {
  anchors = [];
  const vh = sections[0].querySelector('.pin').offsetHeight;
  sections.forEach((el) => {
    const states = STORY[el.id];
    const run = Math.max(0, el.offsetHeight - vh);
    states.forEach((state, i) => anchors.push({ y: el.offsetTop + (states.length > 1 ? (run * i) / (states.length - 1) : 0), state }));
  });
}

const SHADES = { ink: 0x14100c, print: 0x0f2350, paper: 0xd9ccb0, night: 0x070a16 };
const colorA = new THREE.Color();
const colorB = new THREE.Color();
const tint = new THREE.Color();
const bgColor = (name, target) => {
  if (name === 'brand') return target.set(finish.brand);
  if (name === 'deep') return target.set(finish.deep);
  return target.set(SHADES[name]);
};

const now = { color: new THREE.Color() };
function sample(y) {
  let i = 0;
  while (i < anchors.length - 2 && y >= anchors[i + 1].y) i++;
  const a = anchors[i];
  const b = anchors[i + 1];
  const t = ease(clamp((y - a.y) / Math.max(1, b.y - a.y), 0, 1));
  for (const key in BASE) {
    if (key === 'bg') continue;
    const va = a.state[key];
    const vb = b.state[key];
    now[key] = Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], t)) : lerp(va, vb, t);
  }
  now.color.copy(bgColor(a.state.bg, colorA)).lerp(bgColor(b.state.bg, colorB), t);
}

let aspect = 1;
const narrow = () => aspect < 0.9;
const farness = () => Math.max(1, 1.45 / aspect);
// how much further than designed the camera stands: on phones it is set by what must fit the width
const lifted = (s, cam, at) => (narrow() ? [cam[0], at[1] + (cam[1] - at[1]) * (1 + 0.45 * clamp(s.turn, 0, 1)), cam[2]] : cam);
const reach = (s, cam, at) => (narrow() ? s.fit / (2 * Math.hypot(...cam.map((v, i) => v - at[i])) * Math.tan(THREE.MathUtils.degToRad(14)) * aspect) : farness());

// where each layer lands when everything is laid out side by side
const FLAT = { caps: [-9.2, -1.1, -7], switches: [9.2, -0.7, -7], plate: [-9.2, -0.6, 0], pcb: [9.2, -0.35, 0], case: [0, 0, 7] };
const LIFT = { caps: 5.5, switches: 3.8, plate: 2.4, pcb: 1.2, case: 0 };
const at = new THREE.Vector3();

function apply(time) {
  const s = now;
  scene.background.copy(s.color);
  scene.fog.color.copy(s.color);
  // narrow screens stand further back, so the fog has to move with them
  const eyeAt = lifted(s, s.cam, s.at);
  const away = reach(s, eyeAt, s.at);
  scene.fog.near = 80 * away;
  scene.fog.far = 150 * away;
  room.material.color.copy(s.color);
  sun.intensity = s.sun * finish.sun;
  fill.intensity = s.fill;
  scene.environmentIntensity = s.env;
  room.visible = s.xray < 0.5;

  // the board steps aside while the large switch is on stage
  const gone = ease(clamp(s.hero * 1.5, 0, 1));
  board.position.x = -gone * 75;
  board.visible = gone < 0.99;
  big.hero.visible = s.hero > 0.05;
  big.hero.scale.setScalar(ease(s.hero) * 1.05 + 0.001);
  big.hero.position.y = 3;
  big.hero.rotation.y = 0.6 + s.yaw;
  big.pose(s.open, s.press);

  for (const name in L) {
    const f = (narrow() ? COLUMN : FLAT)[name];
    L[name].position.set(f[0] * s.flat, LIFT[name] * s.spread * (1 + s.gap) * (1 - s.flat) + f[1] * s.flat, f[2] * s.flat);
  }
  dropSwitches(s.drop);
  popPads(s.pop);
  dims.visible = s.xray > 0.01;
  L.switches.visible = s.drop > 0.001;
  for (const name of ['caps', 'switches', 'plate']) {
    L[name].position.y += s.bare * 30;
    L[name].visible = name === 'switches' ? L[name].visible && s.bare < 0.6 : s.bare < 0.6;
  }
  L.caps.visible &&= s.snap > 0.001;
  caps.forEach((cap) => {
    const u = cap.userData;
    const waveY = Math.sin(u.x * 0.55 + u.z * 0.9) * 0.5 + 0.8;
    u.rest = u.y + s.lift * waveY * 1.5 + (s.snap < 0.999 ? stagger(s.snap, u) : 0);
    cap.position.y = u.rest - u.dip;
    cap.rotation.x = s.lift * u.z * 0.07;
  });
  setCable(s.cable);
  // the shade under the keys belongs to an assembled board only
  const seated = clamp(1 - s.spread * 5, 0, 1) * clamp(s.snap * 8 - 7, 0, 1) * clamp(1 - s.lift * 4, 0, 1);
  occlusion.material.opacity = seated * (1 - s.bare);

  // x-ray: solids fade, edges appear
  const see = s.xray > 0.01;
  for (const m of Object.values(M)) {
    const own = m.userData.opacity ?? 1;
    const clear = see || own < 1;
    if (m.transparent !== clear) {
      m.transparent = clear;
      m.depthWrite = !clear;
      m.needsUpdate = true;
    }
    m.opacity = own * (1 - s.xray * 0.96);
  }
  lineMat.opacity = s.xray * 0.85;
  lines.forEach((l) => { l.visible = see; });
  extras.forEach((e) => { e.visible = s.xray < 0.5; });

  // leds: a slow wave plus rings from every key that was pressed
  leds.visible = s.leds > 0.01 && s.xray < 0.5;
  if (leds.visible) {
    leds.position.y = s.night * 0.34;
    leds.material.opacity = s.leds;
    keys.forEach((k, i) => {
      let level = 0.18 + 0.32 * Math.max(0, Math.sin(k.x * 0.55 - time * 0.0022));
      ripples.forEach((r) => {
        const age = (time - r.t) / 1000;
        const ring = Math.abs(Math.hypot(k.x - r.x, k.z - r.z) - age * 12);
        if (ring < 1.2 && age >= 0) level += (1 - ring / 1.2) * Math.max(0, 1 - age / 1.4);
      });
      leds.setColorAt(i, tint.set(finish.light).multiplyScalar(Math.min(1.6, level * (1 + s.night * 1.6)) * popOf(s.pop, k)));
    });
    leds.instanceColor.needsUpdate = true;
  }
  glow.material.color.set(finish.light);
  glow.material.opacity = s.night * 0.85;
  M.plate.emissive.set(finish.light).multiplyScalar(s.night * 0.55);
  glow.visible = s.night > 0.01;
  contact.visible = gone < 0.3 && s.flat < 0.05 && s.xray < 0.5;

  // colours follow the chosen finish
  M.cap.color.set(finish.cap);
  M.mod.color.set(finish.mod);
  M.accent.color.set(finish.accent);
  M.case.color.set(finish.case);
  M.cable.color.set(finish.accent);
  logo.color.set(finish.logo);
  big.capMat.color.set(finish.accent);
  big.stemMat.color.set(finish.accent);
  caps.forEach((cap) => {
    const top = cap.children.find((o) => o.userData.kind);
    if (!top) return;
    top.material.color.set(top.userData.kind === 'dark' ? finish.modInk : finish.capInk);
    if (s.night > 0) top.material.color.lerp(colorA.set(finish.light).lerp(colorB.set(0xffffff), 0.5), s.night);
  });

  // camera; the view offset slides the subject on screen without changing perspective
  at.set(...s.at);
  camera.position.set(...eyeAt).sub(at).multiplyScalar(away).add(at);
  board.rotation.y = narrow() ? s.turn : 0;
  camera.lookAt(at);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const sx = narrow() ? 0 : s.sx;
  const sy = narrow() ? s.shift : s.sy;
  camera.setViewOffset(w, h, -sx * w, sy * h, w, h);

  titleMat.opacity = s.title;
  titleMat.color.set(finish.ink);
  title.visible = s.title > 0.01;
}

function placeTitle() {
  const eye = new THREE.PerspectiveCamera(28, aspect, 0.1, 300);
  const target = new THREE.Vector3(...BASE.at);
  const from = lifted(STORY.hero[0], BASE.cam, BASE.at);
  eye.position.set(...from).sub(target).multiplyScalar(reach(STORY.hero[0], from, BASE.at)).add(target);
  eye.lookAt(target);
  eye.updateMatrixWorld();
  const dist = eye.position.distanceTo(target) + 5;
  const dir = new THREE.Vector3(0, 0.5, 0.5).unproject(eye).sub(eye.position).normalize();
  title.position.copy(eye.position).addScaledVector(dir, dist);
  title.quaternion.copy(eye.quaternion);
  title.scale.setScalar(2 * dist * Math.tan(THREE.MathUtils.degToRad(14)) * aspect * 0.94);
}

/* ---------- labels pinned to 3D points ---------- */
const tags = $$('.tag').map((el) => ({ el, at: el.dataset.at.split(',').map(Number), layer: el.dataset.layer, scene: el.dataset.scene }));
const point = new THREE.Vector3();
function pinTags() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const layerStep = active === 'layers' ? Math.min(4, Math.floor(clamp((progressOf('layers') - 0.3) / 0.68, 0, 0.999) * 5)) : -1;
  let layerIndex = 0;
  tags.forEach((t) => {
    const inLayers = t.scene === 'layers';
    const mine = inLayers ? layerIndex++ : -1;
    const ready = t.scene === active && !narrow() && (!inLayers || now.spread > 0.85) && !exploring;
    t.el.classList.toggle('show', ready);
    if (!ready) return;
    point.set(...t.at).add(L[t.layer].position).project(camera);
    const x = ((point.x + 1) / 2) * w;
    const py = ((1 - point.y) / 2) * h;
    if (inLayers) {
      // names line up in one column; a leader runs back to each layer
      const column = Math.max(x + 40, w * 0.76);
      t.el.style.setProperty('--line', `${column - x - 12}px`);
      t.el.classList.toggle('current', mine === layerStep);
    }
    t.el.style.transform = `translate(${x}px, ${py}px)`;
  });
}

/* ---------- pressing keys ---------- */
const down = new Set();
const ripples = [];
function press(cap) {
  if (down.has(cap)) return;
  down.add(cap);
  sfx.play(cap.userData.w);
  ripples.push({ x: cap.userData.x, z: cap.userData.z, t: performance.now() });
  if (ripples.length > 8) ripples.shift();
}
function release(cap) {
  if (down.delete(cap)) sfx.play(cap.userData.w, true);
}
const tap = (cap) => { press(cap); setTimeout(() => release(cap), 120); };

const named = { '-': 'Minus', '=': 'Equal', '[': 'BracketLeft', ']': 'BracketRight', '\\': 'Backslash', ';': 'Semicolon', "'": 'Quote', ',': 'Comma', '.': 'Period', '/': 'Slash',
  Esc: 'Escape', Back: 'Backspace', Del: 'Delete', Tab: 'Tab', PgUp: 'PageUp', PgDn: 'PageDown', Caps: 'CapsLock', Enter: 'Enter', End: 'End', Win: 'MetaLeft',
  '↑': 'ArrowUp', '↓': 'ArrowDown', '←': 'ArrowLeft', '→': 'ArrowRight', '': 'Space' };
const byCode = new Map();
caps.forEach((cap) => {
  const { label } = cap.userData;
  let code = named[label];
  if (/^[A-Z]$/.test(label)) code = 'Key' + label;
  if (/^[0-9]$/.test(label)) code = 'Digit' + label;
  if (['Shift', 'Ctrl', 'Alt'].includes(label)) {
    const base = label === 'Ctrl' ? 'Control' : label;
    code = byCode.has(base + 'Left') ? base + 'Right' : base + 'Left';
  }
  if (code) byCode.set(code, cap);
});

const ray = new THREE.Raycaster();
function hit(e) {
  if (!board.visible) return null;
  ray.setFromCamera(new THREE.Vector2((e.clientX / canvas.clientWidth) * 2 - 1, 1 - (e.clientY / canvas.clientHeight) * 2), camera);
  const found = ray.intersectObjects([L.case, L.plate, L.caps], true).find((f) => f.object.isMesh);
  let o = found?.object;
  while (o && o.parent !== L.caps) o = o.parent;
  return o || null;
}
let held = null;
addEventListener('pointerdown', (e) => {
  sfx.unlock();
  if (e.target.closest('button, a')) return;
  held = hit(e);
  if (held) press(held);
});
const letGo = () => { if (held) release(held); held = null; };
addEventListener('pointerup', letGo);
addEventListener('pointercancel', letGo);
addEventListener('keydown', (e) => {
  sfx.unlock();
  if (e.ctrlKey || e.metaKey) return;
  // only swallow scroll keys where the visitor is meant to type
  const playing = exploring || active === 'type' || active === 'sound';
  if (playing && !e.target.closest?.('button') && (e.code === 'Space' || e.code.startsWith('Arrow'))) e.preventDefault();
  const cap = byCode.get(e.code);
  if (cap && !e.repeat) press(cap);
  // a focused button keeps Space and Enter; letters still count
  if (active === 'type' && !(e.target.closest?.('button') && (e.key === ' ' || e.key === 'Enter'))) typed(e.key);
});
addEventListener('keyup', (e) => { const cap = byCode.get(e.code); if (cap) release(cap); });
addEventListener('blur', () => down.clear());

/* ---------- typing test ---------- */
const SENTENCE = 'slow mornings make the best keystrokes';
const line = $('#sentence');
let index = 0;
let began = 0;
let marked = null;
const capFor = (ch) => byCode.get(ch === ' ' ? 'Space' : 'Key' + ch.toUpperCase());
// the key to press next lights up on the 3D board
function markNext() {
  if (marked) marked.material = marked.userData.material;
  marked = active === 'type' && index < SENTENCE.length ? capFor(SENTENCE[index]) : null;
  if (marked) {
    marked.userData.material ||= marked.material;
    marked.material = hiMat;
  }
  dirty = true;
}
function drawSentence() {
  line.innerHTML = SENTENCE.split(' ').map((word, w, all) => {
    const start = all.slice(0, w).join(' ').length + (w ? 1 : 0);
    const chars = [...word + (w < all.length - 1 ? ' ' : '')].map((ch, i) => {
      const at = start + i;
      return `<span class="${at < index ? 'done' : at === index ? 'next' : ''}">${ch === ' ' ? '&nbsp;' : ch}</span>`;
    });
    return `<span class="word">${chars.join('')}</span>`;
  }).join('<wbr>');
  $('#progress').style.width = `${(index / SENTENCE.length) * 100}%`;
  const done = index >= SENTENCE.length;
  $('#status').textContent = done ? 'Done. Press Enter or Restart to try again.'
    : index ? `Next key: ${SENTENCE[index] === ' ' ? 'Space' : SENTENCE[index].toUpperCase()}` : 'Start with S. The timer begins with your first key.';
}
function restart() {
  index = 0;
  began = 0;
  $('#wpm').textContent = '–';
  drawSentence();
  markNext();
}
function typed(key) {
  if (key === 'Enter' && index >= SENTENCE.length) return restart();
  if (key.length !== 1 || index >= SENTENCE.length) return;
  if (key.toLowerCase() !== SENTENCE[index]) {
    line.classList.remove('miss');
    void line.offsetWidth;
    line.classList.add('miss');
    return;
  }
  if (!began) began = performance.now();
  index++;
  const minutes = (performance.now() - began) / 60000;
  if (index > 4) $('#wpm').textContent = Math.min(300, Math.round(index / 5 / minutes));
  drawSentence();
  markNext();
}
$('#restart').addEventListener('click', (e) => { e.currentTarget.blur(); restart(); });
// phones have no hardware keyboard, so the sentence can be tapped out
line.addEventListener('click', () => {
  if (index >= SENTENCE.length) return restart();
  const ch = SENTENCE[index];
  typed(ch);
  tap(capFor(ch));
});

/* ---------- sound lab ---------- */
const wave = $('#wave').getContext('2d');
const samples = new Uint8Array(2048);
function drawWave() {
  const { width, height } = wave.canvas;
  wave.clearRect(0, 0, width, height);
  if (sfx.analyser) sfx.analyser.getByteTimeDomainData(samples);
  else samples.fill(128);
  wave.beginPath();
  for (let i = 0; i < samples.length; i += 4) {
    const x = (i / samples.length) * width;
    const y = height / 2 + ((samples[i] - 128) / 128) * height * 1.3;
    if (i) wave.lineTo(x, y);
    else wave.moveTo(x, y);
  }
  wave.strokeStyle = document.body.style.getPropertyValue('--ink');
  wave.lineWidth = 3;
  wave.stroke();
}

/* ---------- finish picker ---------- */
$$('[data-finish]').forEach((b) =>
  b.addEventListener('click', (e) => {
    if (e.detail) b.blur();
    finish = FINISHES[b.dataset.finish];
    $$('[data-finish]').forEach((o) => o.setAttribute('aria-pressed', o === b));
    active = '';
    dirty = true;
  }),
);

/* ---------- 360 view ---------- */
const controls = new OrbitControls(camera, canvas);
controls.enabled = false;
controls.enablePan = false;
controls.enableDamping = true;
const views = { front: [0, 26, 17], back: [-9, 9, -27], under: [3, -27, 11] };
let exploring = false;
// the camera flies to a view along an arc around the board, never through it
let flight = null;
function look(name, instant = false) {
  const far = narrow() ? 1.4 : farness();
  controls.target.set(0, 0.6, 0);
  controls.minDistance = 14 * far;
  controls.maxDistance = 45 * far;
  const goal = new THREE.Vector3(...views[name]).multiplyScalar(far);
  if (instant || still) {
    flight = null;
    camera.position.copy(goal);
    controls.update();
    return;
  }
  const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
  const to = new THREE.Spherical().setFromVector3(goal.sub(controls.target));
  // turn the short way round
  const turn = THREE.MathUtils.euclideanModulo(to.theta - from.theta + Math.PI, Math.PI * 2) - Math.PI;
  flight = { from, to, turn, start: performance.now() };
}
function fly(time) {
  const t = clamp((time - flight.start) / 1600, 0, 1);
  const e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  const { from, to, turn } = flight;
  camera.position.setFromSphericalCoords(lerp(from.radius, to.radius, e), lerp(from.phi, to.phi, e), from.theta + turn * e).add(controls.target);
  camera.lookAt(controls.target);
  if (t === 1) flight = null;
}
// dragging takes over from a flight
controls.addEventListener('start', () => { flight = null; });
function setExploring(on) {
  exploring = on;
  controls.enabled = on;
  flight = null;
  document.documentElement.classList.toggle('exploring', on);
  $('#views').hidden = !on;
  $('#hint').hidden = !on;
  $('#explore').textContent = on ? 'Back to story' : 'Touch it · 360°';
  under.visible = on;
  if (on) {
    sample(0);
    now.title = 0;
    apply(performance.now());
    camera.clearViewOffset();
    room.visible = contact.visible = false;
    paintInk(finish.ink);
    look('front', true);
    pinTags();
  }
  active = '';
  dirty = true;
}
$('#explore').addEventListener('click', (e) => { e.currentTarget.blur(); setExploring(!exploring); });
$$('[data-view]').forEach((b) => b.addEventListener('click', () => { b.blur(); look(b.dataset.view); }));
$('#mute').addEventListener('click', (e) => {
  sfx.state.on = !sfx.state.on;
  e.currentTarget.blur();
  e.currentTarget.textContent = sfx.state.on ? 'Sound on' : 'Sound off';
  e.currentTarget.setAttribute('aria-pressed', sfx.state.on);
});

/* ---------- chapter text ---------- */
let active = '';
const progressOf = (id) => {
  const el = document.getElementById(id);
  return clamp((y - el.offsetTop) / Math.max(1, el.offsetHeight - innerHeight), 0, 1);
};
const INK = { paper: '#2a1b0e', ink: '#fbf0da', print: '#f3ead2', night: '#e8fffb', deep: '#fbf0da' };
function paintInk(ink) {
  document.body.style.setProperty('--ink', ink);
  document.body.style.setProperty('--on', ink.startsWith('#2') ? '#f8f3e8' : '#20160c');
}
function chapter() {
  const mid = scrollY + innerHeight / 2;
  const el = sections.findLast((s) => s.offsetTop <= mid) || sections[0];
  if (el.id !== active) {
    active = el.id;
    dirty = true;
    sections.forEach((s) => s.classList.toggle('in', s === el));
    paintInk(INK[STORY[active][0].bg] || finish.ink);
    markNext();
    $('#count').textContent = String(sections.indexOf(el) + 1).padStart(2, '0');
  }
  $('#bar').style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
}

let passed = false;
const curve = $('#force');
function chapterDetails() {
  if (active === 'travel') {
    const t = now.press;
    const x = 24 + t * 280;
    $('#mm').textContent = (t * 4).toFixed(1);
    // find the point of the curve that sits at this travel
    let lo = 0;
    let hi = curve.getTotalLength();
    for (let n = 0; n < 16; n++) {
      const half = (lo + hi) / 2;
      if (curve.getPointAtLength(half).x < x) lo = half;
      else hi = half;
    }
    $('#dot').setAttribute('cx', x);
    $('#dot').setAttribute('cy', curve.getPointAtLength(lo).y);
    $('#clip').setAttribute('width', x);
    const over = t >= 0.5;
    if (over && !passed) sfx.play(1);
    passed = over;
    $('.curve').classList.toggle('on', over);
  }
  if (active === 'build') {
    const el = $('#build');
    const p = clamp((y - el.offsetTop) / Math.max(1, el.offsetHeight - innerHeight), 0, 1);
    const step = Math.min(3, Math.floor(p * 4));
    $$('#steps li').forEach((li, i) => {
      li.classList.toggle('current', i === step);
      li.classList.toggle('done', i < step || p > 0.98);
    });
    $$('#build h3').forEach((h, i) => h.classList.toggle('current', i === step));
  }
}

/* ---------- loop ---------- */
let y = scrollY;
let last = 0;
let dirty = true;
function resize() {
  aspect = canvas.clientWidth / canvas.clientHeight;
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  placeTitle();
  measure();
  active = '';
  dirty = true;
}
addEventListener('resize', resize);
resize();

drawSentence();
sample(y);
apply(0);
await step(94);
// shaders compile off the main thread before the first real frame
await renderer.compileAsync(scene, camera);
renderer.render(scene, camera);
await step(98);
renderer.setAnimationLoop((time) => {
  const k = 1 - Math.exp(-Math.min(time - last, 250) / 150);
  last = time;
  let moving = false;
  caps.forEach((cap) => {
    const u = cap.userData;
    const goal = down.has(cap) ? 0.2 : 0;
    if (Math.abs(goal - u.dip) < 0.001) return;
    u.dip = lerp(u.dip, goal, 0.5);
    cap.position.y = u.rest - u.dip;
    moving = true;
  });
  if (exploring) {
    if (flight) fly(performance.now());
    else controls.update();
    renderer.render(scene, camera);
    return;
  }
  chapter();
  if (active === 'sound') drawWave();
  const settled = Math.abs(scrollY - y) < 0.5;
  const lit = now.leds > 0.01 && !still;
  if (settled && !dirty && !moving && !lit) return;
  y = still || settled ? scrollY : lerp(y, scrollY, k);
  dirty = false;
  sample(y);
  apply(time);
  chapterDetails();
  renderer.render(scene, camera);
  pinTags();
});

document.body.classList.add('ready');
