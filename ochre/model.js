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

// a data texture (bump, roughness): tiles, and is not colour managed
function surface(size, draw, rx = 1, ry = rx) {
  const t = paint(size, size, draw);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}
const noise = (from, spread) => (x, size = x.canvas.width) => {
  const img = x.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = img.data[i + 1] = img.data[i + 2] = from + Math.random() * spread;
    img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
};
const grain = surface(256, noise(90, 80), 1.6);
const brushed = surface(512, (x) => {
  x.fillStyle = '#d8d8d8';
  x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = 150 + Math.random() * 105;
    x.fillStyle = `rgb(${v},${v},${v})`;
    x.fillRect(Math.random() * 512 - 60, Math.random() * 512, 40 + Math.random() * 160, 1);
  }
});
const weave = surface(64, (x) => {
  x.fillStyle = '#8c8c8c';
  x.fillRect(0, 0, 64, 64);
  x.lineWidth = 11;
  x.strokeStyle = '#fff';
  for (let i = -64; i <= 128; i += 32) {
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke();
    x.beginPath(); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke();
  }
}, 110, 3);

// circuit board artwork: traces with 45 degree bends, vias and silkscreen
const boardArt = paint(2048, 660, (x) => {
  x.fillStyle = '#123a2b';
  x.fillRect(0, 0, 2048, 660);
  const rnd = (n) => Math.floor(Math.random() * n);
  x.lineCap = x.lineJoin = 'round';
  for (let i = 0; i < 190; i++) {
    let px = rnd(128) * 16;
    let py = rnd(41) * 16;
    x.strokeStyle = i % 4 ? '#2f7355' : '#4a9a73';
    x.lineWidth = i % 9 ? 3 : 6;
    x.beginPath();
    x.moveTo(px, py);
    const run = 60 + rnd(240);
    const bend = (rnd(2) ? 1 : -1) * (24 + rnd(60));
    x.lineTo((px += run), py);
    x.lineTo((px += Math.abs(bend)), (py += bend));
    x.lineTo(px + rnd(160), py);
    x.stroke();
    x.fillStyle = '#c99a49';
    x.beginPath(); x.arc(px, py, 6, 0, 7); x.fill();
    x.fillStyle = '#0d241b';
    x.beginPath(); x.arc(px, py, 2.5, 0, 7); x.fill();
  }
  x.fillStyle = 'rgba(236,244,232,.8)';
  x.font = "700 17px 'Inter Tight', system-ui, sans-serif";
  for (let i = 0; i < 68; i++) x.fillText(`SW${i + 1}`, 40 + (i % 16) * 126, 112 + Math.floor(i / 16) * 126);
  x.font = "900 30px 'Inter Tight', system-ui, sans-serif";
  x.fillText('OCHRE 65  REV 1.0', 1600, 640);
});

export const M = {
  cap: mat(0xf1e6d0, 0.68), mod: mat(0x33261d, 0.66), accent: mat(0x1d5c58, 0.55), case: mat(0x2b211b, 0.54, 0.72),
  plate: mat(0xc2c4c6, 0.36, 0.95), foam: mat(0x1b1c1e, 0.95), pcb: mat(0xffffff, 0.5), gold: mat(0xd9aa52, 0.28, 1),
  black: mat(0x202124, 0.4), clear: mat(0xe9eef2, 0.08), cable: mat(0xc8432b, 0.72),
};
for (const m of [M.cap, M.mod, M.accent]) Object.assign(m, { bumpMap: grain, bumpScale: 0.5 });
M.case.roughnessMap = M.plate.roughnessMap = brushed;
M.case.envMapIntensity = 0.95;
M.pcb.map = boardArt;
M.cable.map = M.cable.bumpMap = weave;
M.cable.bumpScale = 1.4;
// see-through switch housings keep their own opacity when the x-ray view fades the rest
Object.assign(M.clear, { transparent: true, depthWrite: false });
M.clear.userData.opacity = 0.42;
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
// a keycap lofted from rounded outlines: tapered walls, rolled edge and a dished top
const CAP_INSET = 0.13;
function capGeometry(w, h, dish = 0.05) {
  const hw = (w - 0.07) / 2;
  const hd = 0.465;
  const outline = (inset) => {
    const a = hw - inset;
    const b = hd - inset;
    const r = 0.14 - inset * 0.4;
    const along = Math.ceil(w * 6);
    const pts = [];
    const corner = (cx, cz, from) => {
      for (let i = 0; i <= 5; i++) {
        const t = from + (i / 5) * (Math.PI / 2);
        pts.push([cx + Math.cos(t) * r, cz + Math.sin(t) * r]);
      }
    };
    const edge = (z, dir) => {
      for (let i = 1; i < along; i++) pts.push([dir * (-(a - r) + (2 * (a - r) * i) / along), z]);
    };
    corner(a - r, b - r, 0);
    edge(b, -1);
    corner(-(a - r), b - r, Math.PI / 2);
    corner(-(a - r), -(b - r), Math.PI);
    edge(-b, 1);
    corner(a - r, -(b - r), Math.PI * 1.5);
    return pts;
  };
  const rimW = hw - CAP_INSET;
  const sag = (x) => -dish * Math.max(0, 1 - (x / rimW) ** 2);
  const pos = [];
  const uv = [];
  const add = (x, y, z) => { pos.push(x, y, z); uv.push(x * 0.9 + y, z * 0.9 + y); };
  // height, inset, how strongly the dish applies
  const levels = [[-h / 2, 0, 0], [-h / 2 + 0.05, 0.006, 0], [h / 2 - 0.08, 0.07, 0.8], [h / 2 - 0.035, 0.085, 1], [h / 2 - 0.008, 0.105, 1], [h / 2, CAP_INSET, 1]];
  const rings = levels.map(([y, inset, k]) => outline(inset).map(([x, z]) => [x, y + sag(x) * k, z]));
  const rim = outline(CAP_INSET);
  for (const s of [0.82, 0.58, 0.32, 0.1]) rings.push(rim.map(([x, z]) => [x * s, h / 2 + sag(x * s), z * s]));
  rings.forEach((ring) => ring.forEach((p) => add(...p)));
  const n = rim.length;
  const index = [];
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const a = i * n + j;
      const b = i * n + ((j + 1) % n);
      index.push(a, a + n, b, b, a + n, b + n);
    }
  }
  const centre = pos.length / 3;
  add(0, h / 2 - dish, 0);
  const last = (rings.length - 1) * n;
  for (let j = 0; j < n; j++) index.push(last + j, centre, last + ((j + 1) % n));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

const legend = (text) =>
  paint(256, 256, (x) => {
    x.scale(2, 2);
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
    const dish = k.label ? 0.05 : -0.03; // the space bar bulges instead
    const cap = new THREE.Mesh(capGeometry(k.w, h, dish), accent ? M.accent : mod ? M.mod : M.cap);
    cap.castShadow = cap.receiveShadow = true;
    cap.position.set(k.x, 1.08 + h / 2, k.z);
    if (k.label) {
      const ink = (mod || accent ? legendInk.dark : legendInk.cap).clone();
      ink.map = legend(k.label);
      // the print follows the dish of the key
      const print = new THREE.PlaneGeometry(0.64, 0.64, 10, 1).rotateX(-Math.PI / 2);
      const p = print.attributes.position;
      const rimW = (k.w - 0.07) / 2 - CAP_INSET;
      for (let i = 0; i < p.count; i++) p.setY(i, -dish * Math.max(0, 1 - (p.getX(i) / rimW) ** 2));
      const top = new THREE.Mesh(print, ink);
      top.position.y = h / 2 + 0.006;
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
    instanced(L.switches, new RoundedBoxGeometry(0.54, 0.2, 0.54, 2, 0.05), M.clear, 0.98),
    instanced(L.switches, new THREE.BoxGeometry(0.28, 0.22, 0.09), M.accent, 1.12),
    instanced(L.switches, new THREE.BoxGeometry(0.09, 0.22, 0.28), M.accent, 1.12),
    instanced(L.switches, new THREE.BoxGeometry(0.05, 0.16, 0.05).translate(-0.14, 0, -0.16), M.gold, 0.49),
    instanced(L.switches, new THREE.BoxGeometry(0.05, 0.16, 0.05).translate(0.16, 0, -0.08), M.gold, 0.49),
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
  // one capacitor per socket, then the controller next to the port
  pads.push(instanced(L.pcb, new THREE.BoxGeometry(0.1, 0.07, 0.2).translate(0.38, 0, 0), M.gold, 0.445, -0.18));
  extras.push(pads[2]);
  const chip = new THREE.Group();
  chip.add(box(0.62, 0.1, 0.42, M.black, 0.02));
  for (let i = 0; i < 8; i++) {
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.02, 0.1), M.plate);
      leg.position.set(-0.245 + i * 0.07, -0.035, side * 0.25);
      chip.add(leg);
    }
  }
  chip.position.set(-5.5, 0.46, -2.3);
  L.pcb.add(chip);
  extras.push(chip);
  // screws hold the plate down
  const screw = (group, x, y, z) => {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.05, 20), M.plate);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.052, 0.03), M.black);
    head.add(slot);
    head.position.set(x, y, z);
    group.add(head);
    extras.push(head);
  };
  [-7.9, 0, 7.9].forEach((x) => [-2.45, 2.45].forEach((z) => screw(L.plate, x, 0.73, z)));
  // soft occlusion on the plate under every key
  const occlusion = new THREE.Mesh(
    new THREE.PlaneGeometry(16.2, 5.2),
    new THREE.MeshBasicMaterial({
      transparent: true, depthWrite: false,
      map: paint(1024, 330, (x) => {
        x.filter = 'blur(7px)';
        x.fillStyle = 'rgba(0,0,0,.55)';
        keys.forEach((k) => x.fillRect((k.x - k.w / 2 + 8.1) * 63.2 + 3, (k.z - 0.47 + 2.6) * 63.4, k.w * 63.2 - 6, 60));
      }),
    }),
  );
  occlusion.rotation.x = -Math.PI / 2;
  occlusion.position.y = 0.714;
  L.plate.add(occlusion);
  extras.push(occlusion);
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
  [[16.5, 0.05, 0, -2.6], [16.5, 0.05, 0, 2.6], [0.05, 5.2, -8.1, 0], [0.05, 5.2, 8.1, 0]].forEach(([w, d, x, z]) => {
    const edge = box(w, 0.04, d, M.plate, 0.015);
    edge.position.set(x, 1.055, z);
    L.case.add(edge);
    extras.push(edge);
  });
  [-7.7, 7.7].forEach((x) => [-2.35, 2.35].forEach((z) => screw(L.case, x, -0.12, z)));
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
  // the wordmark printed straight onto the underside, same letterforms as the header
  const mark = (draw) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: paint(1024, 308, (x) => {
    x.scale(1024 / 120, 1024 / 120);
    draw(x);
  }) });
  const logo = mark((x) => {
    x.strokeStyle = '#fff';
    x.lineWidth = 6;
    const o = new Path2D();
    o.roundRect(3, 17, 14, 14, 5.5);
    x.stroke(o);
    ['M40 19.5C38.5 17.8 37 17 34 17H32C28.5 17 26 19.5 26 23V25C26 28.5 28.5 31 32 31H34C37 31 38.5 30.2 40 28.5',
      'M47 4V34M47 23C47 19.5 49.5 17 53 17H55C58.5 17 61 19.5 61 23V34',
      'M69 14V34M69 24C69 19.5 72 17 76 17H79',
      'M85 24H99V23C99 19.5 96.5 17 93 17H91C87.5 17 85 19.5 85 23V25C85 28.5 87.5 31 91 31H94C96 31 97.5 30.5 98.5 29.5',
    ].forEach((d) => x.stroke(new Path2D(d)));
  });
  const cursor = mark((x) => { x.fillStyle = '#e0503c'; x.fillRect(106, 28, 13, 6); });
  for (const m of [logo, cursor]) {
    const print = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4 * (308 / 1024)), m);
    print.rotation.x = Math.PI / 2;
    print.position.set(0, -0.108, 0);
    L.case.add(print);
    extras.push(print);
  }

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

  return { logo, occlusion, board, L, caps, leds, lines, extras, stagger, dropSwitches, popOf, popPads, dims };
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
  const leaves = [0.5, 0.66].map((x) => {
    const leaf = box(0.04, 0.62, 0.34, M.gold, 0.015);
    leaf.position.set(x, 0.62, 0);
    leaf.rotation.z = x > 0.6 ? 0.12 : -0.04;
    return leaf;
  });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.35, 24), base.material);
  post.position.y = 0.45;
  const pins = [-0.4, 0.4].map((x) => {
    const pin = box(0.12, 0.6, 0.06, M.gold, 0.02);
    pin.position.set(x, -0.6, 0);
    return pin;
  });
  const groups = [part(2.7, cap), part(1.35, collar, dome), part(0.15, stemBase, stemA, stemB), part(-1.05, spring), part(-2.3, base, post, ...leaves, ...pins)];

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
  const cable = new THREE.Mesh(geo, M.cable);
  cable.castShadow = true;
  const plug = new THREE.Group();
  const shell = box(0.86, 0.4, 0.78, M.case, 0.14);
  const tip = box(0.56, 0.2, 0.34, M.plate, 0.09);
  tip.position.z = 0.5;
  const relief = [0.24, 0.22, 0.2].map((r, i) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.13, 20), i % 2 ? M.black : M.plate);
    ring.rotation.x = Math.PI / 2;
    ring.position.z = -0.45 - i * 0.14;
    ring.castShadow = true;
    return ring;
  });
  plug.add(shell, tip, ...relief);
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
