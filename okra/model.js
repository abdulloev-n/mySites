// The keyboard, the large switch and the cable, all built from code.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const mat = (color, roughness = 0.55, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

export function paint(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export const M = {
  cap: mat(0xf1e6d0, 0.62), mod: mat(0x33261d, 0.6), accent: mat(0x1d5c58, 0.45), case: mat(0x2b211b, 0.34, 0.8),
  plate: mat(0xc2c4c6, 0.3, 0.95), foam: mat(0x1b1c1e, 0.95), pcb: mat(0x14402f, 0.6), gold: mat(0xd9aa52, 0.28, 1),
  black: mat(0x202124, 0.4),
};
export const legendInk = {
  cap: new THREE.MeshBasicMaterial({ color: 0x33261d, transparent: true, depthWrite: false }),
  dark: new THREE.MeshBasicMaterial({ color: 0xf6ecd8, transparent: true, depthWrite: false }),
};
export const lineMat = new THREE.LineBasicMaterial({ color: 0xf6e7c4, transparent: true, opacity: 0, depthWrite: false });

const box = (w, h, d, m, r = 0.08) => {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, h / 2.2)), m);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
};
const outline = (parent, geo) => {
  const lines = new THREE.LineSegments(new THREE.EdgesGeometry(geo), lineMat);
  lines.visible = false;
  parent.add(lines);
  return lines;
};

/* ---------- layout: 65%, every row is 16 units wide ---------- */
const rows = [
  'Esc 1 2 3 4 5 6 7 8 9 0 - = Back:2 Del',
  'Tab:1.5 Q W E R T Y U I O P [ ] \\:1.5 PgUp',
  "Caps:1.75 A S D F G H J K L ; ' Enter:2.25 PgDn",
  'Shift:2.25 Z X C V B N M , . / Shift:1.75 ↑ End',
  'Ctrl:1.25 Win:1.25 Alt:1.25 _:6.25 Alt Fn Ctrl ← ↓ →',
];
export const keys = [];
rows.forEach((row, r) => {
  let x = -8;
  row.split(' ').forEach((token) => {
    const [label, w = 1] = token.split(':');
    keys.push({ label: label === '_' ? '' : label, w: +w, x: x + w / 2, z: r - 2, r });
    x += +w;
  });
});

function taper(g, w, h) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / h + 0.5;
    p.setX(i, p.getX(i) * (1 - (0.17 * t) / w));
    p.setZ(i, p.getZ(i) * (1 - 0.17 * t));
  }
  g.computeVertexNormals();
  return g;
}
const capGeometry = (w, h) => taper(new RoundedBoxGeometry(w - 0.07, h, 0.93, 4, 0.11), w, h);

const legend = (text) =>
  paint(128, 128, (x) => {
    x.fillStyle = '#fff';
    x.font = `700 ${text.length > 1 ? 30 : 54}px 'Inter Tight', system-ui, sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(text, 64, 66, 120);
  });

function instanced(group, geo, m, y, dz = 0) {
  const mesh = new THREE.InstancedMesh(geo, m, keys.length);
  mesh.userData = { y, dz };
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  group.add(mesh);
  place(mesh);
  return mesh;
}
const tmp = new THREE.Object3D();
function place(mesh, lift) {
  const { y, dz } = mesh.userData;
  keys.forEach((k, i) => {
    tmp.position.set(k.x, y + (lift ? lift(k) : 0), k.z + dz);
    tmp.updateMatrix();
    mesh.setMatrixAt(i, tmp.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
}

export function buildBoard(scene) {
  const board = new THREE.Group();
  scene.add(board);
  const layer = () => { const g = new THREE.Group(); board.add(g); return g; };
  const L = { caps: layer(), switches: layer(), plate: layer(), pcb: layer(), case: layer() };
  const extras = []; // hidden in the x-ray view
  const lines = [];

  /* keycaps */
  const heights = [0.56, 0.5, 0.45, 0.47, 0.5];
  const caps = keys.map((k) => {
    const accent = k.label === 'Esc' || k.label === 'Enter';
    const mod = !accent && (k.label.length > 1 || '←↓→↑'.includes(k.label)) && k.label !== '';
    const h = heights[k.r];
    const cap = new THREE.Mesh(capGeometry(k.w, h), accent ? M.accent : mod ? M.mod : M.cap);
    cap.castShadow = cap.receiveShadow = true;
    cap.position.set(k.x, 1.08 + h / 2, k.z);
    if (k.label) {
      const ink = (mod || accent ? legendInk.dark : legendInk.cap).clone();
      ink.map = legend(k.label);
      const top = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.66), ink);
      top.rotation.x = -Math.PI / 2;
      top.position.y = h / 2 + 0.004;
      top.userData.kind = mod || accent ? 'dark' : 'cap';
      cap.add(top);
      extras.push(top);
    }
    lines.push(outline(cap, taper(new THREE.BoxGeometry(k.w - 0.07, h, 0.93), k.w, h)));
    cap.userData = { x: k.x, y: cap.position.y, z: k.z, w: k.w, label: k.label, rest: cap.position.y, dip: 0 };
    L.caps.add(cap);
    return cap;
  });

  /* switches */
  const switches = [
    instanced(L.switches, new RoundedBoxGeometry(0.66, 0.34, 0.66, 2, 0.05), M.black, 0.72),
    instanced(L.switches, new RoundedBoxGeometry(0.54, 0.18, 0.54, 2, 0.04), M.black, 0.97),
    instanced(L.switches, new THREE.BoxGeometry(0.28, 0.22, 0.09), M.accent, 1.12),
    instanced(L.switches, new THREE.BoxGeometry(0.09, 0.22, 0.28), M.accent, 1.12),
  ];
  const switchEdge = new THREE.BoxGeometry(0.66, 0.5, 0.66);
  keys.forEach((k) => {
    const l = outline(L.switches, switchEdge);
    l.position.set(k.x, 0.8, k.z);
    lines.push(l);
  });

  /* plate, circuit board, leds */
  const slab = (group, y, m) => {
    const s = box(16.2, 0.1, 5.2, m, 0.03);
    s.position.y = y;
    group.add(s);
    lines.push(outline(s, new THREE.BoxGeometry(16.2, 0.1, 5.2)));
  };
  slab(L.plate, 0.66, M.plate);
  slab(L.pcb, 0.36, M.pcb);
  const pads = [
    instanced(L.pcb, new THREE.BoxGeometry(0.5, 0.05, 0.34), M.foam, 0.43, 0.14),
    instanced(L.pcb, new THREE.CylinderGeometry(0.055, 0.055, 0.05, 12), M.gold, 0.44, -0.26),
  ];
  extras.push(...pads);
  for (let i = 0; i < 11; i++) {
    const trace = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.012, 0.018), M.gold);
    trace.position.set(0, 0.416, -2.45 + i * 0.49);
    L.pcb.add(trace);
    extras.push(trace);
  }
  const leds = instanced(L.pcb, new THREE.BoxGeometry(0.84, 0.02, 0.84), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0.425);
  leds.castShadow = false;
  keys.forEach((_, i) => leds.setColorAt(i, new THREE.Color(0)));
  leds.visible = false;

  /* case, port, feet, badge */
  const pan = box(16.7, 0.3, 5.7, M.case, 0.12);
  pan.position.y = 0.05;
  L.case.add(pan);
  lines.push(outline(pan, new THREE.BoxGeometry(16.7, 0.3, 5.7)));
  [[16.7, 0.28, 0, -2.71], [16.7, 0.28, 0, 2.71], [0.28, 5.14, -8.21, 0], [0.28, 5.14, 8.21, 0]].forEach(([w, d, x, z]) => {
    const wall = box(w, 0.95, d, M.case, 0.1);
    wall.position.set(x, 0.58, z);
    L.case.add(wall);
    lines.push(outline(wall, new THREE.BoxGeometry(w, 0.95, d)));
  });
  const port = box(1.1, 0.3, 0.08, M.plate, 0.04);
  port.position.set(-5.5, 0.55, -2.86);
  const slot = box(0.8, 0.13, 0.04, M.foam, 0.02);
  slot.position.set(-5.5, 0.55, -2.91);
  L.case.add(port, slot);
  [[-7.2, -2], [7.2, -2], [-7.2, 2], [7.2, 2]].forEach(([x, z]) => {
    const foot = box(1.5, 0.16, 0.5, M.foam, 0.08);
    foot.position.set(x, -0.16, z);
    L.case.add(foot);
  });
  const badge = box(5, 0.05, 1.8, M.plate, 0.02);
  badge.position.set(0, -0.11, 0);
  const print = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 1.15),
    new THREE.MeshBasicMaterial({
      transparent: true,
      map: paint(512, 128, (x) => {
        x.fillStyle = '#17181a';
        x.font = "900 70px 'Inter Tight', system-ui, sans-serif";
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText('OCHRE 65', 256, 66);
      }),
    }),
  );
  print.rotation.x = Math.PI / 2;
  print.position.set(0, -0.14, 0);
  L.case.add(badge, print);

  /* switches fall into place: d runs 0..1 */
  const stagger = (d, k) => {
    const t = THREE.MathUtils.clamp(d * 1.9 - (k.x + 8) / 18, 0, 1);
    return (1 - t * t * (3 - 2 * t)) * 9;
  };
  let lastDrop = 1;
  const dropSwitches = (d) => {
    if (Math.abs(d - lastDrop) < 0.001) return;
    lastDrop = d;
    switches.forEach((s) => place(s, d >= 0.999 ? null : (k) => stagger(d, k)));
    L.switches.visible = d > 0.001;
  };

  /* sockets drop onto the board one column after another: p runs 0..1 */
  const popOf = (p, k) => {
    const t = THREE.MathUtils.clamp(p * 1.35 - ((k.x + 8) / 16) * 0.95 - k.r * 0.02, 0, 0.3) / 0.3;
    return t * t * (3 - 2 * t);
  };
  let lastPop = 1;
  const popPads = (p) => {
    if (Math.abs(p - lastPop) < 0.001) return;
    lastPop = p;
    pads.forEach((mesh) => {
      const { y, dz } = mesh.userData;
      keys.forEach((k, i) => {
        const e = popOf(p, k);
        tmp.position.set(k.x, y + (1 - e) * 2.4, k.z + dz);
        tmp.scale.setScalar(Math.max(e, 0.001));
        tmp.updateMatrix();
        mesh.setMatrixAt(i, tmp.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
    tmp.scale.setScalar(1);
  };

  /* dimension lines, kept clear of the drawing */
  const dims = new THREE.Group();
  const dim = (a, b, tick) => {
    const pts = [a, b, a.map((v, i) => v - tick[i]), a.map((v, i) => v + tick[i]), b.map((v, i) => v - tick[i]), b.map((v, i) => v + tick[i])];
    dims.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p))), lineMat));
  };
  dim([-8.35, -0.1, 4.4], [8.35, -0.1, 4.4], [0, 0, 0.45]);
  dim([9.9, -0.1, -2.85], [9.9, -0.1, 2.85], [0.45, 0, 0]);
  dim([-9.9, -0.1, 2.85], [-9.9, 1.6, 2.85], [0.45, 0, 0]);
  board.add(dims);

  return { board, L, caps, leds, lines, extras, stagger, dropSwitches, popOf, popPads, dims };
}

/* ---------- one large switch ---------- */
export function buildSwitch(scene) {
  const hero = new THREE.Group();
  scene.add(hero);
  const stemMat = mat(0x1d5c58, 0.4);
  const capMat = mat(0x1d5c58, 0.45);
  const clear = new THREE.MeshPhysicalMaterial({ color: 0xf4f6f8, roughness: 0.12, transmission: 0.85, thickness: 0.3, transparent: true });
  const part = (y, ...meshes) => {
    const g = new THREE.Group();
    g.add(...meshes);
    g.userData.y = y;
    hero.add(g);
    return g;
  };
  const cap = new THREE.Mesh(capGeometry(1, 0.6), capMat);
  cap.scale.setScalar(1.9);
  cap.castShadow = true;
  const collar = box(1.7, 0.16, 1.7, clear);
  const dome = box(1.36, 0.55, 1.36, clear);
  dome.position.y = 0.3;
  const stemA = box(0.6, 0.7, 0.18, stemMat, 0.03);
  const stemB = box(0.18, 0.7, 0.6, stemMat, 0.03);
  const stemBase = box(1, 0.3, 1, stemMat);
  stemA.position.y = stemB.position.y = 0.45;
  class Helix extends THREE.Curve {
    getPoint(t, out = new THREE.Vector3()) {
      const a = t * Math.PI * 2 * 7;
      return out.set(Math.cos(a) * 0.34, t * 1.15 - 0.575, Math.sin(a) * 0.34);
    }
  }
  const spring = new THREE.Mesh(new THREE.TubeGeometry(new Helix(), 360, 0.042, 8), M.gold);
  spring.castShadow = true;
  const base = box(1.75, 0.7, 1.75, M.black.clone(), 0.1);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.35, 24), base.material);
  post.position.y = 0.45;
  const pins = [-0.4, 0.4].map((x) => {
    const pin = box(0.12, 0.6, 0.06, M.gold, 0.02);
    pin.position.set(x, -0.6, 0);
    return pin;
  });
  const groups = [part(2.7, cap), part(1.35, collar, dome), part(0.15, stemBase, stemA, stemB), part(-1.05, spring), part(-2.3, base, post, ...pins)];

  // open: 0 closed, 1 exploded. press: 0 released, 1 bottomed out.
  function pose(open, press) {
    // closed positions keep the parts nested; press moves cap, stem and spring
    const closed = [1.25, 0.55, 0.25, -0.25, -0.75];
    groups.forEach((g, i) => { g.position.y = THREE.MathUtils.lerp(closed[i], g.userData.y, open); });
    const d = press * 0.55;
    groups[0].position.y -= d;
    groups[2].position.y -= d;
    spring.scale.y = 1 - press * 0.42;
    groups[3].position.y -= d * 0.45;
  }
  return { hero, pose, stemMat, capMat };
}

/* ---------- usb cable ---------- */
export function buildCable(parent) {
  const curve = new THREE.CatmullRomCurve3([
    [-24, 0.2, -13], [-16, 0.2, -11], [-9, 0.3, -9], [-5.5, 0.55, -6], [-5.5, 0.55, -3.6],
  ].map((p) => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, 160, 0.19, 10);
  const cable = new THREE.Mesh(geo, M.accent);
  cable.castShadow = true;
  const plug = box(0.95, 0.42, 1, M.plate, 0.12);
  parent.add(cable, plug);
  const total = geo.index.count;
  return (t) => {
    cable.visible = plug.visible = t > 0.001;
    geo.setDrawRange(0, Math.floor((total * t) / 60) * 60);
    plug.position.copy(curve.getPointAt(Math.min(t, 1)));
    plug.position.z += 0.35;
    plug.rotation.y = Math.atan2(curve.getTangentAt(Math.min(t, 1)).x, curve.getTangentAt(Math.min(t, 1)).z);
  };
}
