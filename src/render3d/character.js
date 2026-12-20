// The 3D people of the game: the player (built from the avatar the player designed) and all the villagers.
// Everything is made of simple shapes: spheres, capsules, cylinders and boxes.
// This file holds the body, 40 hairstyles (20 per body type), and the accessories.
import * as THREE from 'three';

// ---------------------------------------------------------------- tiny toolkit
const G = {
  sph: new THREE.SphereGeometry(1, 22, 16),
  sphHi: new THREE.SphereGeometry(1, 40, 28),
  head: null,
  half: new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
  cylO: new THREE.CylinderGeometry(1, 1, 1, 16, 1, true),
  cone: new THREE.ConeGeometry(1, 1, 9),
  box: new THREE.BoxGeometry(1, 1, 1),
  tor: new THREE.TorusGeometry(1, 0.3, 8, 18),
  torThin: new THREE.TorusGeometry(1, 0.12, 8, 28),
  arc: new THREE.TorusGeometry(1, 0.1, 6, 16, Math.PI),
  cap: new THREE.CapsuleGeometry(1, 1, 6, 14),
};

// ---------------------------------------------------------------- materials
// Skin has a soft sheen and a glow of its own (light under the skin), cloth has a fine sheen and a faint grain,
// hair is made of strands: a striped texture gives it both colour variation and a tiny relief that catches the light.
function smoothSeams(g) {
  g.computeVertexNormals();
  const pos = g.attributes.position; const nor = g.attributes.normal; const map = new Map();
  for (let i = 0; i < pos.count; i++) {
    const k = `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`;
    (map.get(k) || map.set(k, []).get(k)).push(i);
  }
  for (const ids of map.values()) {
    if (ids.length < 2) continue;
    const v = new THREE.Vector3();
    ids.forEach((i) => v.add(new THREE.Vector3(nor.getX(i), nor.getY(i), nor.getZ(i))));
    v.normalize();
    ids.forEach((i) => nor.setXYZ(i, v.x, v.y, v.z));
  }
  return g;
}
// a head: a sphere whose lower half narrows into a chin
function headGeometry() {
  const g = new THREE.SphereGeometry(1, 48, 34);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i); let y = pos.getY(i); let z = pos.getZ(i);
    const t = Math.min(1, Math.max(0, (0.15 - y) / 1.15)); const tt = Math.pow(t, 1.4);
    x *= 1 - 0.34 * tt; z *= 1 - 0.1 * tt;
    if (y < 0) y *= 1.13;
    pos.setXYZ(i, x, y, z);
  }
  return smoothSeams(g);
}
const mats = {};
function noiseCanvas(size, grain) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); const img = x.createImageData(size, size);
  const v = (i, j) => { const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return h - Math.floor(h); };
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const g = Math.floor(grain);
    const fx = (i / size) * g; const fy = (j / size) * g;
    const ix = Math.floor(fx); const iy = Math.floor(fy); const tx = fx - ix; const ty = fy - iy;
    const sx = tx * tx * (3 - 2 * tx); const sy = ty * ty * (3 - 2 * ty);
    const w = (a, b) => v(((ix + a) % g + g) % g, ((iy + b) % g + g) % g);
    const n = (w(0, 0) * (1 - sx) + w(1, 0) * sx) * (1 - sy) + (w(0, 1) * (1 - sx) + w(1, 1) * sx) * sy;
    const k = Math.floor(120 + 135 * n); const o = (j * size + i) * 4;
    img.data[o] = img.data[o + 1] = img.data[o + 2] = k; img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return c;
}
const texCache = {};
function noiseBump(size, grain, rep) {
  const key = `n${size}_${grain}_${rep}`;
  if (!texCache[key]) { const t = new THREE.CanvasTexture(noiseCanvas(size, grain)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); texCache[key] = t; }
  return texCache[key];
}
function strandCanvas() {
  const w = 128; const h = 128;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < w; i++) {
    const g = x.createLinearGradient(0, 0, 0, h);
    const a = 90 + rnd() * 150; const b = 90 + rnd() * 150; const m = 90 + rnd() * 150;
    const col = (k) => `rgb(${k | 0},${k | 0},${k | 0})`;
    g.addColorStop(0, col(a)); g.addColorStop(0.5, col(m)); g.addColorStop(1, col(b));
    x.fillStyle = g; x.fillRect(i, 0, 1 + (rnd() < 0.3 ? 1 : 0), h);
  }
  return c;
}
let strandTexMap; let strandTexBump;
function strands() {
  if (!strandTexMap) {
    const cv = strandCanvas();
    strandTexMap = new THREE.CanvasTexture(cv); strandTexMap.colorSpace = THREE.SRGBColorSpace;
    strandTexBump = new THREE.CanvasTexture(cv);
    [strandTexMap, strandTexBump].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); });
  }
  return [strandTexMap, strandTexBump];
}
const lighten = (hex, k) => new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), k);
const cache = (key, make) => (mats[key] ||= make());

const matStd = (c, side, rough = 0.72) => cache(`s${c}${side ? 'd' : ''}${rough}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0, side: side ? THREE.DoubleSide : THREE.FrontSide }));
const matSkin = (c) => cache(`k${c}`, () => new THREE.MeshPhysicalMaterial({
  color: c, roughness: 0.52, metalness: 0, sheen: 0.25, sheenRoughness: 0.5, sheenColor: lighten(c, 0.4),
  emissive: new THREE.Color(c).multiplyScalar(0.1), bumpMap: noiseBump(128, 24, 3), bumpScale: 0.25,
}));
const matCloth = (c, side) => cache(`c${c}${side ? 'd' : ''}`, () => new THREE.MeshPhysicalMaterial({
  color: c, roughness: 0.88, metalness: 0, sheen: 0.22, sheenRoughness: 0.6, sheenColor: lighten(c, 0.3),
  bumpMap: noiseBump(128, 32, 2), bumpScale: 0.12, side: side ? THREE.DoubleSide : THREE.FrontSide,
}));
const matHair = (c) => cache(`h${c}`, () => {
  const [map, bump] = strands();
  return new THREE.MeshPhysicalMaterial({ color: c, map, bumpMap: bump, bumpScale: 1.6, roughness: 0.4, metalness: 0, sheen: 1, sheenRoughness: 0.35, sheenColor: lighten(c, 0.5) });
});
const matGloss = (c, rough = 0.25) => cache(`g${c}${rough}`, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.2 }));
const matBasic = (c) => cache(`b${c}`, () => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
const lambert = matStd; // old name, still used by the accessories

// puts a shape on a parent. size = radius for round shapes, half sizes are NOT used: sizes are full.
function part(parent, geo, color, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0, double = false) {
  const m = new THREE.Mesh(G[geo], matStd(color, double, 0.7));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  parent.add(m);
  return m;
}
// same, but with a ready material (and a geometry that is a THREE.BufferGeometry or a key of G)
function mesh(parent, geo, mat, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0, shadow = true) {
  const m = new THREE.Mesh(typeof geo === 'string' ? G[geo] : geo, mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz);
  m.castShadow = shadow;
  parent.add(m);
  return m;
}
// smooth tapered limb piece and smooth surfaces of revolution (torso, skirt, coat)
const limbGeos = {};
function taper(r0, r1, len) {
  const k = `${r0}_${r1}_${len}`;
  return (limbGeos[k] ||= new THREE.CylinderGeometry(r0, r1, len, 20, 1));
}
function revolve(profile, zs = 0.62, segs = 32) {
  const curve = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y)));
  const g = new THREE.LatheGeometry(curve.getPoints(profile.length * 5), segs);
  g.scale(1, 1, zs);
  return g;
}

// ---------------------------------------------------------------- hair
// Each style is a function that adds pieces to the head (centre of the head = 0,0,0, face towards +z).
// h.S(x,y,z,rx,ry,rz) a sphere, h.K(...) a capsule, h.B(...) a box, h.C(...) a cylinder, h.N(...) a cone.
// "light" pieces use the lighter shade of the hair colour. h.hat is true when a hat covers the top.
function hairKit(head, c, hat) {
  const col = (l) => (l ? c.hairL : c.hair);
  const hp = (geo, l, x, y, z, rx, ry, rz, rot) => {
    const m = part(head, geo, col(l), x, y, z, rx, ry, rz, ...rot);
    m.material = matHair(col(l));
    return m;
  };
  return {
    hat,
    c,
    S: (x, y, z, rx, ry = rx, rz = rx, l = false, rot = [0, 0, 0]) => hp('sph', l, x, y, z, rx, ry, rz, rot),
    K: (x, y, z, rx, ry, rz, l = false, rot = [0, 0, 0]) => hp('cap', l, x, y, z, rx, ry, rz, rot),
    B: (x, y, z, rx, ry, rz, l = false, rot = [0, 0, 0]) => hp('box', l, x, y, z, rx, ry, rz, rot),
    C: (x, y, z, rx, ry, rz, l = false, rot = [0, 0, 0]) => hp('cyl', l, x, y, z, rx, ry, rz, rot),
    N: (x, y, z, rx, ry, rz, l = false, rot = [0, 0, 0]) => hp('cone', l, x, y, z, rx, ry, rz, rot),
    T: (x, y, z, r, t, l = false, rot = [Math.PI / 2, 0, 0]) => hp('tor', l, x, y, z, r, r, t, rot),
    H: (x, y, z, rx, ry, rz, l = false) => hp('half', l, x, y, z, rx, ry, rz, [0, 0, 0]),
    tie: (x, y, z, color = '#e8e8f0', r = 0.05) => part(head, 'sph', color, x, y, z, r, r * 0.9, r),
  };
}

// scalp: the cap of hair over the head. s = size factor, low = how far down it comes
const scalp = (h, s = 1, y = 0.05, l = false) => h.H(0, y, -0.01, 0.285 * s, 0.265 * s, 0.275 * s, l);
const nape = (h, ry = 0.2, y = -0.04, z = -0.1) => h.S(0, y, z, 0.268, ry, 0.19);
const sides = (h, ry = 0.14, y = -0.02) => { h.S(-0.245, y, -0.07, 0.045, ry * 0.8, 0.12); h.S(0.245, y, -0.07, 0.045, ry * 0.8, 0.12); };
const FRraw = {
  straight: (h) => h.S(0, 0.135, 0.155, 0.225, 0.09, 0.105),
  side: (h) => { h.S(0.07, 0.14, 0.16, 0.2, 0.09, 0.1, false, [0, 0, -0.28]); h.S(-0.15, 0.1, 0.195, 0.09, 0.075, 0.07); },
  curtain: (h) => { h.S(-0.1, 0.135, 0.17, 0.13, 0.1, 0.09, false, [0, 0, 0.45]); h.S(0.1, 0.135, 0.17, 0.13, 0.1, 0.09, false, [0, 0, -0.45]); },
  long: (h) => h.S(0, 0.085, 0.19, 0.245, 0.125, 0.09),
  tuft: (h) => h.S(0, 0.215, 0.115, 0.12, 0.1, 0.14, true),
  none: () => {},
};
const FR = Object.fromEntries(Object.entries(FRraw).map(([k, fn]) => [k, (h) => { if (!h.hat) fn(h); }]));

const HAIR = {
  // ------------------------------------------------ male
  m_corto: (h) => { scalp(h); nape(h, 0.16, 0); FR.straight(h); sides(h, 0.09, 0.02); },
  m_spettinato: (h) => {
    scalp(h); nape(h, 0.15, 0); FR.side(h);
    [[0.1, 0.27, 0.08], [-0.1, 0.28, -0.04], [0.02, 0.3, 0.02], [-0.17, 0.23, 0.08], [0.18, 0.22, -0.05]].forEach(([x, y, z], i) => h.N(x, y, z, 0.07, 0.11, 0.07, i % 2 === 0, [0.15 * (i - 2), 0, (i - 2) * -0.2]));
  },
  m_riccio: (h) => {
    scalp(h, 1.02); nape(h, 0.15, 0.0);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.283; const y = 0.2 + (i % 3) * 0.04;
      h.S(Math.cos(a) * 0.19, y, Math.sin(a) * 0.19 - 0.02, 0.1, 0.09, 0.1, i % 2 === 0);
    }
    h.S(0, 0.34, 0, 0.12, 0.09, 0.12);
    h.S(0, 0.15, 0.2, 0.17, 0.07, 0.07);
  },
  m_ciuffo: (h) => { scalp(h); nape(h, 0.16, 0); sides(h, 0.09, 0.02); h.top(() => { h.S(0, 0.27, 0.13, 0.17, 0.1, 0.15, true, [0.55, 0, 0]); h.S(0, 0.3, 0.03, 0.14, 0.09, 0.14); }); },
  m_rasato: (h) => { h.H(0, 0.04, -0.005, 0.272, 0.255, 0.262); },
  m_cresta: (h) => {
    h.H(0, 0.04, -0.005, 0.272, 0.255, 0.262);
    h.top(() => { for (let i = 0; i < 6; i++) h.N(0, 0.3 + (i === 2 || i === 3 ? 0.07 : 0), 0.17 - i * 0.07, 0.06, 0.22, 0.07, i % 2 === 0, [0, 0, 0]); });
  },
  m_afro: (h) => { h.top(() => h.S(0, 0.17, -0.13, 0.4, 0.37, 0.35), () => { scalp(h, 1.12); h.S(0, 0.13, -0.1, 0.34, 0.3, 0.3); }); FR.straight(h); },
  m_spazzola: (h) => { scalp(h); nape(h, 0.14, 0.01); sides(h, 0.08, 0.03); h.top(() => h.C(0, 0.275, -0.005, 0.235, 0.1, 0.235, true)); },
  m_lunghi: (h) => { scalp(h); nape(h, 0.3, -0.12, -0.12); h.K(-0.22, -0.15, -0.02, 0.07, 0.12, 0.09); h.K(0.22, -0.15, -0.02, 0.07, 0.12, 0.09); FR.curtain(h); },
  m_codino: (h) => { scalp(h); nape(h, 0.16, 0); FR.straight(h); h.S(0, 0.08, -0.29, 0.07); h.K(0, -0.06, -0.3, 0.07, 0.15, 0.07, true); h.tie(0, 0.05, -0.28, '#d9534a', 0.04); },
  m_manbun: (h) => { scalp(h); nape(h, 0.16, 0); FR.straight(h); h.top(() => { h.S(0, 0.33, -0.1, 0.12, 0.11, 0.12, true); h.tie(0, 0.26, -0.1, '#2c2f3c', 0.045); }); },
  m_laterale: (h) => { scalp(h); nape(h, 0.18, -0.01); sides(h, 0.1, 0.01); FR.side(h); h.S(-0.1, 0.07, 0.21, 0.13, 0.1, 0.07, false, [0, 0, 0.3]); },
  m_punte: (h) => {
    scalp(h, 0.99); nape(h, 0.15, 0);
    h.top(() => { for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; h.N(Math.cos(a) * 0.17, 0.27, Math.sin(a) * 0.17 - 0.02, 0.07, 0.17, 0.07, i % 2 === 0, [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]); } h.N(0, 0.32, -0.02, 0.08, 0.2, 0.08); });
  },
  m_scodella: (h) => { scalp(h, 1.04, 0.02); nape(h, 0.2, -0.05); sides(h, 0.13, -0.04); FR.straight(h); h.S(0, 0.1, 0.18, 0.24, 0.12, 0.1); },
  m_riga: (h) => { scalp(h); nape(h, 0.17, -0.01); sides(h, 0.1, 0.01); h.S(0.1, 0.17, 0.12, 0.17, 0.1, 0.15, true, [0, 0, -0.3]); h.S(-0.13, 0.15, 0.1, 0.12, 0.09, 0.14, false, [0, 0, 0.3]); },
  m_treccine: (h) => {
    scalp(h, 1.01); nape(h, 0.15, 0); FR.straight(h);
    for (let i = 0; i < 8; i++) {
      const a = 0.9 + (i / 7) * 4.5; const x = Math.cos(a) * 0.26; const z = Math.sin(a) * 0.2 - 0.02;
      h.K(x, -0.1, z, 0.04, 0.17, 0.04, i % 2 === 0, [0, 0, Math.cos(a) * 0.12]);
    }
  },
  m_indietro: (h) => { scalp(h, 1.01, 0.05, false); nape(h, 0.22, -0.04, -0.12); h.top(() => h.S(0, 0.2, -0.1, 0.24, 0.12, 0.25, true)); h.S(0, 0.12, 0.17, 0.2, 0.05, 0.08, true); },
  m_ricci_lunghi: (h) => {
    scalp(h, 1.03); nape(h, 0.22, -0.1);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; h.S(Math.cos(a) * 0.23, -0.02 - (i % 3) * 0.1, Math.sin(a) * 0.2 - 0.04, 0.085, 0.085, 0.085, i % 2 === 0); }
    for (let i = 0; i < 6; i++) h.S(Math.cos(i * 1.05) * 0.17, 0.22, Math.sin(i * 1.05) * 0.17, 0.09, 0.08, 0.09, i % 2 === 0);
    FR.curtain(h);
  },
  m_frangione: (h) => { scalp(h); nape(h, 0.17, -0.01); FR.long(h); },
  m_undercut: (h) => { h.H(0, 0.04, -0.005, 0.272, 0.255, 0.262); h.top(() => { h.S(0, 0.24, 0.02, 0.19, 0.14, 0.22, true, [0.15, 0, 0]); h.S(0, 0.15, 0.17, 0.15, 0.07, 0.09); }); },

  // ------------------------------------------------ female
  f_caschetto: (h) => { scalp(h); nape(h, 0.22, -0.06); sides(h, 0.2, -0.07); FR.straight(h); },
  f_lisci: (h) => { scalp(h); nape(h, 0.3, -0.14, -0.12); h.K(-0.235, -0.2, -0.03, 0.06, 0.2, 0.12); h.K(0.235, -0.2, -0.03, 0.06, 0.2, 0.12); FR.side(h); },
  f_codaalta: (h) => { scalp(h); nape(h, 0.14, 0.02); FR.curtain(h); h.top(() => { h.S(0, 0.24, -0.2, 0.09); h.K(0, 0.0, -0.3, 0.08, 0.2, 0.08, true, [0.25, 0, 0]); h.tie(0, 0.24, -0.2, '#d9534a', 0.05); }); },
  f_duecodini: (h) => {
    scalp(h); nape(h, 0.14, 0.02); FR.straight(h);
    [-1, 1].forEach((s) => { h.S(s * 0.27, 0.12, -0.06, 0.07); h.K(s * 0.34, -0.06, -0.06, 0.07, 0.2, 0.07, true, [0, 0, s * 0.2]); h.tie(s * 0.28, 0.1, -0.06, '#ee7fa8', 0.05); });
  },
  f_chignon: (h) => { scalp(h); nape(h, 0.16, 0); FR.curtain(h); h.top(() => { h.S(0, 0.32, -0.1, 0.14, 0.13, 0.14, true); h.tie(0, 0.25, -0.1, '#e8e8f0', 0.05); }); },
  f_treccia: (h) => {
    scalp(h); nape(h, 0.2, -0.04); FR.side(h);
    for (let i = 0; i < 5; i++) h.S(i % 2 ? 0.02 : -0.02, -0.08 - i * 0.12, -0.26 - i * 0.02, 0.085 - i * 0.005, 0.075, 0.075, i % 2 === 0);
    h.tie(0, -0.7, -0.35, '#d9534a', 0.05);
  },
  f_duetrecce: (h) => {
    scalp(h); nape(h, 0.14, 0.01); FR.curtain(h);
    [-1, 1].forEach((s) => { for (let i = 0; i < 5; i++) h.S(s * (0.27 + (i % 2) * 0.015), -0.05 - i * 0.115, 0.03 - i * 0.012, 0.07, 0.07, 0.07, i % 2 === 0); h.tie(s * 0.27, -0.64, -0.03, '#5fb0e8', 0.045); });
  },
  f_pixie: (h) => { scalp(h, 0.99); nape(h, 0.13, 0.03); FR.side(h); h.S(-0.25, -0.03, -0.06, 0.04, 0.1, 0.1); h.S(0.25, -0.03, -0.06, 0.04, 0.1, 0.1); h.top(() => [[-0.1, 0.27, 0], [0.1, 0.27, -0.05], [0, 0.29, 0.07]].forEach(([x, y, z], i) => h.N(x, y, z, 0.06, 0.1, 0.06, i === 1, [0, 0, x * 3]))); },
  f_mossi: (h) => {
    scalp(h); nape(h, 0.3, -0.14, -0.12); FR.side(h);
    for (let i = 0; i < 5; i++) { h.S(-0.24 + (i % 2) * 0.02, -0.04 - i * 0.1, -0.02, 0.07, 0.09, 0.1, i % 2 === 0); h.S(0.24 - (i % 2) * 0.02, -0.04 - i * 0.1, -0.02, 0.07, 0.09, 0.1, i % 2 === 1); }
    for (let i = 0; i < 4; i++) h.S((i % 2 ? 0.08 : -0.08), -0.14 - i * 0.1, -0.2, 0.15, 0.08, 0.07, i % 2 === 0);
  },
  f_ricci: (h) => {
    scalp(h, 1.04); nape(h, 0.2, -0.04);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; h.S(Math.cos(a) * 0.27, 0.06 + ((i % 4) - 1.5) * 0.09, Math.sin(a) * 0.24 - 0.04, 0.105, 0.105, 0.105, i % 2 === 0); }
    for (let i = 0; i < 6; i++) h.S(Math.cos(i * 1.05) * 0.16, 0.27, Math.sin(i * 1.05) * 0.16, 0.1, 0.09, 0.1, i % 2 === 1);
    h.S(0, 0.17, 0.2, 0.2, 0.06, 0.07);
  },
  f_frangetta: (h) => { scalp(h); nape(h, 0.3, -0.14, -0.12); h.K(-0.235, -0.2, -0.03, 0.06, 0.2, 0.12); h.K(0.235, -0.2, -0.03, 0.06, 0.2, 0.12); h.S(0, 0.09, 0.185, 0.235, 0.075, 0.095); h.S(-0.15, 0.0, 0.19, 0.06, 0.1, 0.07); h.S(0.15, 0.0, 0.19, 0.06, 0.1, 0.07); },
  f_duechignon: (h) => { scalp(h); nape(h, 0.15, 0.02); FR.curtain(h); h.top(() => [-1, 1].forEach((s) => { h.S(s * 0.17, 0.3, -0.02, 0.1, 0.1, 0.1, true); h.tie(s * 0.14, 0.24, -0.02, '#f2c744', 0.04); })); },
  f_codalaterale: (h) => { scalp(h); nape(h, 0.14, 0.02); FR.side(h); h.S(0.25, 0.1, -0.1, 0.07); h.K(0.32, -0.08, -0.1, 0.075, 0.2, 0.075, true, [0, 0, 0.2]); h.tie(0.26, 0.09, -0.1, '#ee7fa8', 0.05); },
  f_asimmetrico: (h) => { scalp(h); nape(h, 0.2, -0.04); h.K(0.24, -0.16, 0.0, 0.07, 0.17, 0.12); h.S(-0.25, -0.02, -0.03, 0.055, 0.1, 0.14); FR.side(h); },
  f_afro: (h) => { h.top(() => h.S(0, 0.18, -0.14, 0.43, 0.39, 0.36), () => { scalp(h, 1.12); h.S(0, 0.13, -0.1, 0.35, 0.3, 0.32); }); h.S(0, 0.16, 0.17, 0.2, 0.06, 0.08, true); },
  f_codabassa: (h) => { scalp(h); nape(h, 0.2, -0.04); FR.curtain(h); h.S(0, -0.18, -0.26, 0.07); h.K(0, -0.4, -0.28, 0.075, 0.22, 0.075, true); h.tie(0, -0.2, -0.26, '#2fa7a2', 0.05); },
  f_mezzacoda: (h) => {
    scalp(h); nape(h, 0.3, -0.14, -0.12); h.K(-0.235, -0.2, -0.03, 0.06, 0.2, 0.12); h.K(0.235, -0.2, -0.03, 0.06, 0.2, 0.12); FR.curtain(h);
    h.top(() => { h.S(0, 0.22, -0.18, 0.09, 0.09, 0.09, true); h.tie(0, 0.2, -0.17, '#d9534a', 0.045); });
  },
  f_onde: (h) => {
    scalp(h); nape(h, 0.2, -0.03); FR.side(h);
    for (let i = 0; i < 6; i++) { const a = 1.6 + (i / 5) * 3.2 + Math.PI; h.S(Math.cos(a) * 0.27, -0.02 + (i % 2) * 0.05, Math.sin(a) * 0.2 - 0.03, 0.08, 0.1, 0.1, i % 2 === 0); }
    h.S(0, -0.1, -0.26, 0.2, 0.1, 0.07, true);
  },
  f_corona: (h) => {
    scalp(h); nape(h, 0.16, 0.0); FR.curtain(h);
    h.T(0, 0.14, -0.01, 0.262, 0.5, true, [Math.PI / 2 - 0.12, 0, 0]); h.top(() => h.S(0, 0.27, -0.12, 0.11, 0.1, 0.1, true));
    for (let i = 0; i < 4; i++) h.S(i % 2 ? 0.02 : -0.02, -0.1 - i * 0.1, -0.24, 0.08, 0.07, 0.07, i % 2 === 0);
  },
  f_lunghissimi: (h) => {
    scalp(h); nape(h, 0.52, -0.3, -0.13); h.K(-0.24, -0.3, -0.03, 0.06, 0.3, 0.12); h.K(0.24, -0.3, -0.03, 0.06, 0.3, 0.12);
    h.S(-0.11, 0.135, 0.17, 0.14, 0.1, 0.09, false, [0, 0, 0.5]); h.S(0.11, 0.135, 0.17, 0.14, 0.1, 0.09, false, [0, 0, -0.5]);
  },
};

// "top(fn, fnHat)": run fn only when there is no hat (or fnHat when there is one)
function addTop(h) {
  h.top = (fn, fnHat) => { if (!h.hat) fn(); else if (fnHat) fnHat(); };
  return h;
}

// ---------------------------------------------------------------- head accessories
function headAccessory(head, acc, c) {
  const col = acc.color;
  const dark = '#2a2d3d';
  switch (acc.id) {
    case 'bandana':
      part(head, 'half', col, 0, 0.07, -0.005, 0.298, 0.27, 0.29);
      part(head, 'tor', shadeHex(col, 1.18), 0, 0.075, 0, 0.292, 0.292, 0.13, Math.PI / 2 - 0.08, 0, 0);
      part(head, 'sph', col, 0, 0.1, -0.3, 0.06);
      part(head, 'box', col, -0.045, 0.03, -0.335, 0.055, 0.15, 0.015, 0, 0, 0.35);
      part(head, 'box', col, 0.045, 0.03, -0.335, 0.055, 0.15, 0.015, 0, 0, -0.35);
      [-0.1, 0, 0.1].forEach((x) => part(head, 'sph', '#ffffff', x, 0.27, 0.12 - Math.abs(x) * 0.6, 0.022));
      break;
    case 'fascia':
      part(head, 'tor', col, 0, 0.115, 0, 0.29, 0.29, 0.2, Math.PI / 2 - 0.12, 0, 0);
      break;
    case 'cappellino':
      part(head, 'half', col, 0, 0.045, -0.012, 0.298, 0.27, 0.292);
      part(head, 'cyl', shadeHex(col, 0.85), 0, 0.065, 0.255, 0.17, 0.02, 0.15, 0.1, 0, 0);
      part(head, 'sph', shadeHex(col, 0.85), 0, 0.32, 0, 0.03);
      break;
    case 'esploratore':
      part(head, 'cyl', col, 0, 0.1, 0, 0.5, 0.022, 0.5);
      part(head, 'half', col, 0, 0.1, 0, 0.31, 0.27, 0.31);
      part(head, 'cyl', '#6b4a3a', 0, 0.125, 0, 0.318, 0.05, 0.318);
      break;
    case 'berretto':
      part(head, 'half', col, 0, 0.02, -0.01, 0.31, 0.34, 0.31);
      part(head, 'cyl', '#ffffff', 0, 0.105, 0, 0.318, 0.1, 0.318);
      part(head, 'sph', '#ffffff', 0, 0.37, 0, 0.075);
      break;
    case 'cuffie':
      part(head, 'arc', col, 0, 0.0, 0, 0.3, 0.3, 0.42);
      [-1, 1].forEach((s) => { part(head, 'cyl', col, s * 0.3, -0.01, 0, 0.12, 0.07, 0.12, 0, 0, Math.PI / 2); part(head, 'cyl', dark, s * 0.335, -0.01, 0, 0.085, 0.03, 0.085, 0, 0, Math.PI / 2); });
      break;
    case 'fiocco':
      part(head, 'sph', col, 0.13, 0.215, 0.12, 0.085, 0.05, 0.035, 0, 0.3, 0.55);
      part(head, 'sph', col, 0.27, 0.19, 0.12, 0.085, 0.05, 0.035, 0, 0.3, -0.55);
      part(head, 'sph', shadeHex(col, 0.8), 0.2, 0.205, 0.135, 0.04);
      break;
    case 'corona':
      part(head, 'torThin', '#4fae6a', 0, 0.15, 0, 0.275, 0.275, 0.3, Math.PI / 2 - 0.1, 0, 0);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283 + 0.3;
        const x = Math.cos(a) * 0.285; const z = Math.sin(a) * 0.285;
        part(head, 'sph', ['#ffffff', '#ff7a9c', '#ffd34d', '#b99cff'][i % 4], x, 0.15 + z * 0.1, z, 0.06, 0.05, 0.06);
        part(head, 'sph', '#ffd34d', x * 1.08, 0.155 + z * 0.1, z * 1.08, 0.02);
      }
      break;
    case 'cappuccio':
      // the hood of the Cerchio dell'Eclissi: covers the back and the top of the head, leaves the face free
      part(head, 'half', col, 0, 0.0, -0.045, 0.345, 0.37, 0.35);
      part(head, 'tor', shadeHex(col, 1.2), 0, 0.02, 0.02, 0.305, 0.305, 0.17, Math.PI / 2 - 0.3, 0, 0);
      part(head, 'cone', col, 0, -0.27, -0.2, 0.32, 0.4, 0.17, -0.3, 0, 0);
      break;
    case 'occhialini':
      part(head, 'torThin', '#6b4a3a', 0, 0.165, 0, 0.292, 0.292, 0.3, Math.PI / 2 - 0.2, 0, 0);
      [-1, 1].forEach((s) => { part(head, 'cyl', col, s * 0.1, 0.205, 0.26, 0.075, 0.04, 0.075, Math.PI / 2 - 0.15, 0, 0); part(head, 'cyl', '#bfe6f7', s * 0.1, 0.207, 0.285, 0.055, 0.03, 0.055, Math.PI / 2 - 0.15, 0, 0); });
      break;
    default:
  }
  void c;
}
const COVERS = new Set(['bandana', 'cappellino', 'esploratore', 'berretto', 'cappuccio']);

function faceAccessory(head, acc, c) {
  switch (acc.id) {
    case 'occhiali':
      [-1, 1].forEach((s) => part(head, 'torThin', '#2a2d3d', s * 0.1, 0.012, 0.246, 0.08, 0.08, 0.5, 0, 0, 0));
      part(head, 'box', '#2a2d3d', 0, 0.02, 0.255, 0.05, 0.012, 0.012);
      [-1, 1].forEach((s) => part(head, 'box', '#2a2d3d', s * 0.17, 0.02, 0.17, 0.012, 0.012, 0.19, 0, -s * 0.05, 0));
      break;
    case 'sole':
      [-1, 1].forEach((s) => part(head, 'box', '#1d1f2a', s * 0.1, 0.012, 0.246, 0.135, 0.085, 0.02, 0, 0, s * -0.08));
      part(head, 'box', '#1d1f2a', 0, 0.03, 0.25, 0.07, 0.014, 0.014);
      [-1, 1].forEach((s) => part(head, 'box', '#1d1f2a', s * 0.19, 0.03, 0.16, 0.014, 0.014, 0.2));
      [-1, 1].forEach((s) => part(head, 'box', 'rgba(255,255,255,0.9)', s * 0.07, 0.03, 0.258, 0.03, 0.012, 0.005, 0, 0, 0.5));
      break;
    case 'cerotto':
      part(head, 'box', '#f3d9bd', 0.02, -0.04, 0.252, 0.085, 0.032, 0.012, 0, 0, 0.45);
      part(head, 'box', '#e6bf9a', 0.02, -0.04, 0.259, 0.03, 0.03, 0.004, 0, 0, 0.45);
      break;
    case 'lentiggini':
      [[-0.09, -0.06], [-0.13, -0.05], [-0.11, -0.085], [0.09, -0.06], [0.13, -0.05], [0.11, -0.085], [-0.03, -0.045], [0.03, -0.045]]
        .forEach(([x, y]) => part(head, 'sph', c.freckle, x, y, 0.222 - Math.abs(x) * 0.25, 0.018, 0.018, 0.01));
      break;
    default:
  }
}

// ---------------------------------------------------------------- neck and back accessories (on the body)
function neckAccessory(body, acc) {
  const col = acc.color;
  switch (acc.id) {
    case 'sciarpa':
      part(body, 'tor', col, 0, 0.7, 0, 0.145, 0.145, 0.16, Math.PI / 2, 0, 0);
      part(body, 'box', col, 0.09, 0.6, 0.13, 0.065, 0.2, 0.03, 0, 0, 0.1);
      part(body, 'box', '#ffffff', 0.09, 0.51, 0.13, 0.066, 0.025, 0.031, 0, 0, 0.1);
      break;
    case 'sciarpalunga':
      part(body, 'tor', col, 0, 0.7, 0, 0.15, 0.15, 0.2, Math.PI / 2, 0, 0);
      part(body, 'box', col, 0.08, 0.5, 0.135, 0.075, 0.42, 0.03, 0, 0, 0.06);
      part(body, 'box', col, -0.04, 0.45, 0.14, 0.075, 0.32, 0.03, 0, 0, -0.05);
      part(body, 'box', '#ffffff', 0.08, 0.3, 0.136, 0.076, 0.03, 0.031, 0, 0, 0.06);
      part(body, 'box', '#ffffff', -0.04, 0.3, 0.14, 0.076, 0.03, 0.031, 0, 0, -0.05);
      break;
    case 'foulard':
      part(body, 'tor', col, 0, 0.7, 0, 0.14, 0.14, 0.12, Math.PI / 2, 0, 0);
      part(body, 'cone', col, 0, 0.6, 0.12, 0.13, 0.17, 0.035, 0, 0, Math.PI);
      part(body, 'sph', '#ffffff', 0, 0.63, 0.14, 0.015);
      break;
    case 'papillon':
      part(body, 'cone', col, -0.065, 0.69, 0.14, 0.055, 0.1, 0.03, 0, 0, -Math.PI / 2);
      part(body, 'cone', col, 0.065, 0.69, 0.14, 0.055, 0.1, 0.03, 0, 0, Math.PI / 2);
      part(body, 'sph', col, 0, 0.69, 0.14, 0.03);
      break;
    case 'cravatta':
      part(body, 'sph', col, 0, 0.69, 0.145, 0.04);
      part(body, 'box', col, 0, 0.59, 0.152, 0.06, 0.2, 0.014);
      part(body, 'cone', col, 0, 0.465, 0.152, 0.04, 0.07, 0.014, 0, 0, Math.PI);
      break;
    case 'collana':
      part(body, 'torThin', '#d9d9e8', 0, 0.66, 0.02, 0.15, 0.15, 0.5, Math.PI / 2 + 0.55, 0, 0);
      part(body, 'sph', col, 0, 0.555, 0.14, 0.04, 0.05, 0.025);
      break;
    case 'poncho':
      part(body, 'cylO', col, 0, 0.55, 0, 0.3, 0.3, 0.27, 0, 0, 0, true).scale.set(0.26, 0.34, 0.24);
      body.children[body.children.length - 1].geometry = new THREE.CylinderGeometry(0.58, 1, 1, 18, 1, true);
      part(body, 'tor', col, 0, 0.72, 0, 0.16, 0.16, 0.2, Math.PI / 2, 0, 0);
      break;
    default:
  }
}

function backAccessory(body, acc) {
  const col = acc.color;
  if (acc.id === 'zaino') {
    part(body, 'box', col, 0, 0.5, -0.2, 0.25, 0.3, 0.13);
    part(body, 'box', '#ffffff', 0, 0.44, -0.27, 0.15, 0.1, 0.02, 0, 0, 0).material = lambert(shadeHex(col, 0.8));
    part(body, 'cyl', shadeHex(col, 0.85), 0, 0.66, -0.2, 0.12, 0.065, 0.12, 0, 0, Math.PI / 2);
    [-1, 1].forEach((s) => part(body, 'box', shadeHex(col, 0.75), s * 0.1, 0.55, 0.0, 0.035, 0.26, 0.3, 0, 0, 0).position.z = -0.05);
  } else if (acc.id === 'tracolla') {
    part(body, 'box', shadeHex(col, 0.85), 0.01, 0.5, 0.145, 0.035, 0.52, 0.012, 0, 0, 0.62);
    part(body, 'box', shadeHex(col, 0.85), 0.01, 0.5, -0.145, 0.035, 0.52, 0.012, 0, 0, -0.62);
    part(body, 'box', col, -0.23, 0.33, 0.02, 0.09, 0.2, 0.25);
    part(body, 'box', shadeHex(col, 0.8), -0.285, 0.36, 0.02, 0.012, 0.08, 0.1);
  }
}

function shadeHex(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('');
}

// ---------------------------------------------------------------- old style names -> new look
export function normalizeLook(L) {
  if (L.hairId) return L;
  const o = { ...L };
  const female = L.female ?? Boolean(L.skirt || L.style === 'long' || L.style === 'bun');
  o.female = female;
  o.hairId = { short: 'm_corto', long: 'f_lisci', bun: 'f_chignon', cap: 'm_corto', hat: 'm_corto' }[L.style] || 'm_corto';
  if (L.style === 'cap') o.headAcc = { id: 'cappellino', color: L.cap };
  if (L.style === 'hat') o.headAcc = { id: 'esploratore', color: L.cap };
  if (L.scarf) o.neckAcc = { id: 'sciarpa', color: L.scarf };
  if (L.bag) o.backAcc = { id: 'zaino', color: L.bag };
  return o;
}

// ---------------------------------------------------------------- the character
// The model looks towards +z; whoever uses it rotates "root". Size: about 1.45 tiles tall, a little under five heads.
// Joints: shoulder (arm group), elbow (forearm group), hip (leg group), knee (shin group). poseCharacter bends them.
const SCALE = 0.92;
const irisFor = (hair) => {
  const c = new THREE.Color(hair); const hsl = {}; c.getHSL(hsl);
  if (hsl.l > 0.62) return ['#3f7fb0', '#8fc4e6'];
  const n = Math.floor((hsl.h * 1000 + hsl.l * 77) % 7);
  if (n === 3) return ['#4a7a4e', '#9fcf8c'];
  if (n === 5) return ['#6b4a2a', '#c49a62'];
  return ['#4a2c18', '#8a5a34'];
};

function buildFace(head, L, female, skinMat) {
  const dark = '#241a18';
  const hairDark = shadeHex(L.hair || '#3a2a1a', 0.78);
  const [iris, irisIn] = irisFor(L.hair || '#3a2a1a');
  // skull and jaw in one smooth shape, with a real chin
  G.head ||= headGeometry();
  mesh(head, 'head', skinMat, 0, 0.02, 0, 0.256, 0.25, 0.248);
  // ears
  [-1, 1].forEach((s) => {
    mesh(head, 'sph', skinMat, s * 0.248, -0.02, -0.01, 0.03, 0.052, 0.036, 0, 0, s * 0.12);
    mesh(head, 'sph', matSkin(shadeHex(L.skin, 0.9)), s * 0.254, -0.02, 0.0, 0.016, 0.036, 0.02, 0, 0, s * 0.12, false);
  });
  const eyes = [];
  [-1, 1].forEach((s) => {
    const eg = new THREE.Group();
    eg.position.set(s * 0.088, -0.005, 0.205);
    eg.rotation.y = s * 0.2;
    head.add(eg);
    mesh(eg, 'sph', matGloss('#f3f0ec', 0.18), 0, 0, 0, 0.044, 0.034, 0.03, 0, 0, 0, false);
    mesh(eg, 'sph', matGloss(iris, 0.2), 0, 0, 0.018, 0.027, 0.027, 0.014, 0, 0, 0, false);
    mesh(eg, 'sph', matGloss(irisIn, 0.2), 0, -0.004, 0.0215, 0.017, 0.015, 0.008, 0, 0, 0, false);
    mesh(eg, 'sph', matStd('#0b0b10', false, 0.3), 0, 0, 0.026, 0.0115, 0.0115, 0.006, 0, 0, 0, false);
    mesh(eg, 'sph', matBasic('#ffffff'), s * -0.009 + 0.004, 0.01, 0.0305, 0.0058, 0.0058, 0.004, 0, 0, 0, false);
    mesh(eg, 'sph', matBasic('#e8f2ff'), s * 0.009, -0.011, 0.029, 0.0028, 0.0028, 0.002, 0, 0, 0, false);
    eyes.push(eg);
    // upper lid line (lashes) and a lower hint
    const lid = female ? 0.014 : 0.009;
    mesh(head, 'arc', matStd(dark, false, 0.5), s * 0.09, -0.002, 0.226, 0.049, 0.037, lid * 6, 0.12, s * 0.2, 0, false);
    mesh(head, 'sph', matSkin(shadeHex(L.skin, 0.93)), s * 0.09, 0.027, 0.222, 0.05, 0.012, 0.02, 0.15, s * 0.2, 0, false);
    if (female) {
      mesh(head, 'box', matStd(dark, false, 0.5), s * 0.136, 0.018, 0.208, 0.026, 0.006, 0.006, 0, s * 0.5, s * -0.45, false);
    }
    // brows
    mesh(head, 'cap', matHair(hairDark), s * 0.093, 0.066, 0.226, 0.0105, 0.037, 0.0095, 0.1, s * 0.15, Math.PI / 2 - s * (female ? 0.12 : 0.05), false);
    // soft cheek colour
    const bl = mesh(head, 'sph', new THREE.MeshStandardMaterial({ color: '#e8908c', roughness: 1, transparent: true, opacity: 0.16, depthWrite: false }), s * 0.145, -0.068, 0.184, 0.05, 0.03, 0.012, 0.1, s * -0.6, 0, false);
    bl.renderOrder = 2;
  });
  // nose
  mesh(head, 'sph', skinMat, 0, 0.005, 0.236, 0.017, 0.04, 0.018, -0.2, 0, 0, false);
  mesh(head, 'sph', skinMat, 0, -0.044, 0.246, 0.02, 0.018, 0.019, 0, 0, 0, false);
  [-1, 1].forEach((s) => {
    mesh(head, 'sph', skinMat, s * 0.02, -0.047, 0.238, 0.014, 0.013, 0.013, 0, 0, 0, false);
    mesh(head, 'sph', matStd('#7a4a40', false, 0.8), s * 0.0105, -0.056, 0.246, 0.0065, 0.004, 0.005, 0, 0, 0, false);
  });
  // mouth: a small smile and two lips
  const lip = shadeHex(L.skin, 0.74);
  const lipCol = female ? mixHex(lip, '#d4505e', 0.5) : mixHex(lip, '#b86058', 0.35);
  mesh(head, 'sph', matGloss(lipCol, 0.4), 0, -0.1, 0.2255, 0.036, 0.0095, 0.012, -0.1, 0, 0, false);
  mesh(head, 'sph', matGloss(lipCol, 0.35), 0, -0.121, 0.222, 0.031, 0.011, 0.012, 0.2, 0, 0, false);
  mesh(head, 'arc', matStd('#5a2e2c', false, 0.6), 0, -0.1, 0.2275, 0.04, 0.016, 0.07, 0.0, 0, Math.PI, false);
  return eyes;
}
function mixHex(a, b, t) { return '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString(); }

export function makeCharacter(raw) {
  const L = normalizeLook(raw);
  const root = new THREE.Group();
  const body = new THREE.Group(); // bobs while walking
  body.scale.setScalar(SCALE);
  root.add(body);
  const female = Boolean(L.female);
  const skinMat = matSkin(L.skin);
  const topMat = matCloth(L.top);
  const topDMat = matCloth(L.topD || shadeHex(L.top, 0.8));
  const pantsMat = matCloth(L.pants);
  const hipY = 0.68;

  // ---------- legs
  const mkLeg = (x) => {
    const g = new THREE.Group();
    g.position.set(x, hipY, 0);
    const legMat = L.skirt ? skinMat : pantsMat;
    mesh(g, taper(0.07, 0.056, 0.34), legMat, 0, -0.165, 0, 1, 1, 1);
    mesh(g, 'sph', legMat, 0, -0.005, 0, 0.07, 0.07, 0.07);
    const knee = new THREE.Group();
    knee.position.set(0, -0.33, 0);
    g.add(knee);
    mesh(knee, 'sph', legMat, 0, 0, 0, 0.056, 0.056, 0.056);
    mesh(knee, taper(0.055, 0.04, 0.27), legMat, 0, -0.135, 0, 1, 1, 1);
    // shoe: rounded upper, sole, a lace tongue
    const shoe = new THREE.Group();
    shoe.position.set(0, -0.285, 0);
    knee.add(shoe);
    if (L.skirt) mesh(knee, taper(0.046, 0.043, 0.1), matCloth('#f4f4f6'), 0, -0.225, 0, 1, 1, 1);
    mesh(shoe, 'sph', matGloss(L.shoes, 0.55), 0, -0.012, 0.032, 0.05, 0.04, 0.1);
    mesh(shoe, 'sph', matGloss(L.shoes, 0.55), 0, -0.02, -0.03, 0.044, 0.036, 0.05);
    mesh(shoe, 'sph', matStd('#ece8df', false, 0.6), 0, -0.046, 0.026, 0.05, 0.017, 0.108);
    mesh(shoe, 'sph', matStd('#f6f3ea', false, 0.7), 0, 0.012, 0.045, 0.026, 0.012, 0.045, -0.5, 0, 0, false);
    body.add(g);
    g.userData.knee = knee;
    return g;
  };
  const legL = mkLeg(-0.082);
  const legR = mkLeg(0.082);

  // ---------- pelvis, torso, skirt or coat
  mesh(body, 'sphHi', L.skirt ? matCloth(L.pants) : pantsMat, 0, 0.67, 0, 0.13, 0.075, 0.082);
  const shoulderX = female ? 0.178 : 0.192;
  if (L.coat) {
    const coat = matCloth(L.top);
    mesh(body, revolve([[0.27, 0.36], [0.235, 0.5], [0.175, 0.7], [0.158, 0.8], [0.17, 0.92], [0.185, 0.98], [0.16, 1.05], [0.1, 1.085], [0.082, 1.1]], 0.7), coat, 0, 0, 0);
    mesh(body, 'box', matCloth(shadeHex(L.top, 0.9)), 0, 0.78, 0.098, 0.012, 0.52, 0.012);
    [-1, 1].forEach((s) => {
      mesh(body, 'box', matCloth(shadeHex(L.top, 0.94)), s * 0.07, 0.95, 0.118, 0.1, 0.2, 0.014, 0, 0, s * 0.45);
      mesh(body, 'box', topDMat, s * 0.14, 0.62, 0.125, 0.08, 0.075, 0.012);
    });
  } else if (L.skirt) {
    mesh(body, revolve([[0.135, 0.64], [0.12, 0.74], [0.135, 0.86], [0.152, 0.95], [0.162, 1.0], [0.14, 1.045], [0.095, 1.075], [0.072, 1.1]], 0.62), topMat, 0, 0, 0);
    mesh(body, revolve([[0.238, 0.46], [0.218, 0.52], [0.172, 0.62], [0.126, 0.74]], 0.86), matCloth(L.pants, true), 0, 0, 0);
    mesh(body, 'torThin', matCloth(shadeHex(L.pants, 1.18)), 0, 0.462, 0, 0.228, 0.228 * 0.86, 0.1, Math.PI / 2, 0, 0);
    mesh(body, 'torThin', matCloth(shadeHex(L.pants, 0.8)), 0, 0.738, 0, 0.12, 0.12 * 0.86, 0.12, Math.PI / 2, 0, 0);
  } else {
    mesh(body, revolve([[0.152, 0.57], [0.154, 0.64], [0.15, 0.7], [0.14, 0.8], [0.16, 0.9], [0.185, 0.97], [0.17, 1.03], [0.105, 1.07], [0.078, 1.1]], 0.62), topMat, 0, 0, 0);
  }
  // a badge on the chest: the crescent moon of the Cerchio dell'Eclissi
  if (L.emblem === 'luna') {
    const z = L.coat ? 0.128 : 0.12;
    mesh(body, 'sph', matBasic('#f3df8a'), -0.045, 0.93, z, 0.034, 0.034, 0.011, 0, 0, 0, false);
    mesh(body, 'sph', matBasic(shadeHex(L.top, 0.98)), -0.03, 0.94, z + 0.006, 0.03, 0.03, 0.011, 0, 0, 0, false);
  }
  // collar and neck
  mesh(body, taper(0.052, 0.058, 0.12), skinMat, 0, 1.115, 0, 1, 1, 1);
  if (!L.coat) mesh(body, 'torThin', topDMat, 0, 1.085, 0.004, 0.086, 0.086 * 0.8, 0.22, Math.PI / 2 - 0.12, 0, 0);
  else mesh(body, 'torThin', matCloth('#ffffff'), 0, 1.082, 0.004, 0.096, 0.096 * 0.8, 0.3, Math.PI / 2 - 0.1, 0, 0);

  // ---------- arms
  const mkArm = (x, s) => {
    const g = new THREE.Group();
    g.position.set(x, 0.985, 0);
    g.rotation.z = s * 0.05;
    const sleeve = L.coat ? matCloth(L.top) : topMat;
    mesh(g, 'sph', sleeve, 0, 0, 0, 0.05, 0.05, 0.05);
    mesh(g, taper(0.049, 0.042, 0.25), sleeve, 0, -0.125, 0, 1, 1, 1);
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.25, 0);
    g.add(elbow);
    mesh(elbow, 'sph', sleeve, 0, 0, 0, 0.042, 0.042, 0.042);
    mesh(elbow, taper(0.041, 0.034, 0.22), sleeve, 0, -0.11, 0, 1, 1, 1);
    mesh(elbow, taper(0.036, 0.036, 0.03), L.coat ? sleeve : topDMat, 0, -0.215, 0, 1, 1, 1);
    // hand
    mesh(elbow, 'sph', skinMat, 0, -0.262, 0.004, 0.032, 0.046, 0.026);
    mesh(elbow, 'cap', skinMat, s * -0.026, -0.245, 0.016, 0.0125, 0.018, 0.0125, 0.3, 0, s * -0.4);
    body.add(g);
    g.userData.elbow = elbow;
    return g;
  };
  const armL = mkArm(-shoulderX, -1);
  const armR = mkArm(shoulderX, 1);

  // ---------- head
  const head = new THREE.Group();
  head.position.set(0, 1.325, 0);
  head.scale.setScalar(0.68);
  body.add(head);
  const eyes = buildFace(head, L, female, skinMat);

  // hair and head accessories
  const hat = L.headAcc && COVERS.has(L.headAcc.id);
  const h = addTop(hairKit(head, { ...L, freckle: shadeHex(L.skin, 0.6) }, Boolean(hat)));
  (HAIR[L.hairId] || HAIR.m_corto)(h);
  if (L.headAcc) headAccessory(head, L.headAcc, L);
  if (L.faceAcc) faceAccessory(head, L.faceAcc, h.c);

  // neck and back accessories were drawn for a chunkier body: they sit on a scaled holder
  const acc = new THREE.Group();
  acc.scale.setScalar(0.62);
  acc.position.set(0, 0.66, -0.005);
  body.add(acc);
  if (L.neckAcc) neckAccessory(acc, L.neckAcc);
  if (L.backAcc) backAccessory(acc, L.backAcc);

  root.userData = { body, legL, legR, armL, armR, head, eyes, kneeL: legL.userData.knee, kneeR: legR.userData.knee, elbowL: armL.userData.elbow, elbowR: armR.userData.elbow, blink: Math.random() * 5 };
  return root;
}

// Walking animation: phase advances while moving; walk = 0 when standing still.
export function poseCharacter(root, phase, walk, time) {
  const { body, legL, legR, armL, armR, head, eyes, kneeL, kneeR, elbowL, elbowR, blink } = root.userData;
  const sn = Math.sin(phase); const cs = Math.cos(phase);
  const s = sn * 0.62 * walk;
  legL.rotation.x = s;
  legR.rotation.x = -s;
  kneeL.rotation.x = Math.max(0, -cs) * 0.95 * walk + 0.02;
  kneeR.rotation.x = Math.max(0, cs) * 0.95 * walk + 0.02;
  armL.rotation.x = -s * 0.85;
  armR.rotation.x = s * 0.85;
  elbowL.rotation.x = -(0.1 + walk * (0.22 + Math.max(0, sn) * 0.5));
  elbowR.rotation.x = -(0.1 + walk * (0.22 + Math.max(0, -sn) * 0.5));
  const breathe = Math.sin(time * 1.9) * (1 - walk);
  body.position.y = Math.abs(sn) * 0.04 * walk + breathe * 0.004;
  body.rotation.y = sn * 0.07 * walk;
  body.rotation.z = Math.sin(phase) * 0.018 * walk;
  head.rotation.z = Math.sin(phase * 0.5) * 0.03 * walk;
  head.rotation.y = -body.rotation.y * 0.7 + Math.sin(time * 0.6 + blink) * 0.06 * (1 - walk);
  head.rotation.x = 0.02 + Math.sin(phase * 2) * 0.012 * walk;
  // blink
  const t = (time + blink) % 4.3;
  const closed = t > 4.1 ? 1 - Math.abs((t - 4.2) / 0.1) : 0;
  const sy = 1 - 0.92 * Math.max(0, closed);
  eyes[0].scale.y = sy; eyes[1].scale.y = sy;
}
