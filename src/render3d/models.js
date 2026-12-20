// Low-poly models, all built from a handful of primitives (boxes, cylinders, blobs).
// Nothing here loads a file: every tree, house and character is made by the code.
//
// A "Mesher" collects many small coloured pieces and merges them into ONE geometry,
// so a whole map is drawn with just a few draw calls.
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';
import { MAT } from './materials.js';

export const hash2 = (x, y, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296; // 0..1
};

// ---------------------------------------------------------------- unit primitives
const UNIT = {
  box: () => new THREE.BoxGeometry(1, 1, 1),
  cyl: () => new THREE.CylinderGeometry(1, 1, 1, 10, 1),
  cyl6: () => new THREE.CylinderGeometry(1, 1, 1, 6, 1),
  cone: () => new THREE.ConeGeometry(1, 1, 9, 1),
  ico: () => new THREE.IcosahedronGeometry(1, 1),
  ico0: () => new THREE.IcosahedronGeometry(1, 0),
  sph: () => new THREE.SphereGeometry(1, 16, 12),
  half: () => new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  torus: () => new THREE.TorusGeometry(1, 0.28, 8, 18),
  quad: () => new THREE.PlaneGeometry(1, 1),
};
const cacheFlat = {};
const cacheSmooth = {};
function unit(key, flat) {
  const cache = flat ? cacheFlat : cacheSmooth;
  if (!cache[key]) {
    let g = UNIT[key]();
    if (g.index) g = g.toNonIndexed();
    if (flat) g.computeVertexNormals();
    g.deleteAttribute('uv');
    cache[key] = g;
  }
  return cache[key];
}

const _mat = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();

export function matrix(x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) {
  _e.set(rx, ry, rz, 'YXZ');
  _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(_v.set(x, y, z), _q, _s.set(sx, sy, sz));
}

export class Mesher {
  constructor() {
    this.list = [];
  }

  // key: box | cyl | cyl6 | cone | ico | ico0 | sph | half | torus | quad
  // position (x, y, z) is the CENTRE of the piece; (sx, sy, sz) its size (radius for round pieces).
  add(key, color, x, y, z, sx = 1, sy = sx, sz = sx, o = {}) {
    const g = unit(key, o.flat !== false).clone();
    g.applyMatrix4(matrix(x, y, z, sx, sy, sz, o.ry || 0, o.rx || 0, o.rz || 0));
    this.paint(g, color, o.jitter, o.m || 0);
    this.list.push(g);
    return this;
  }

  // m = number of the surface pattern (MAT in materials.js), written in every vertex
  paint(g, color, jitter = 0, m = 0) {
    const c = new THREE.Color(color);
    if (jitter) c.offsetHSL(0, 0, (Math.random() - 0.5) * jitter);
    const n = g.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    g.setAttribute('aMat', new THREE.BufferAttribute(new Float32Array(n).fill(m), 1));
  }

  // An already built geometry (non indexed, with normals), painted in one colour.
  addGeometry(g, color, x = 0, y = 0, z = 0, ry = 0, jitter = 0, m = 0) {
    const c = g.clone();
    c.applyMatrix4(matrix(x, y, z, 1, 1, 1, ry));
    this.paint(c, color, jitter, m);
    this.list.push(c);
    return this;
  }

  get empty() {
    return this.list.length === 0;
  }

  static mergeRaw(list) {
    const g = mergeGeometries(list, false);
    g.computeBoundingSphere();
    return g;
  }

  build() {
    if (!this.list.length) return null;
    const g = mergeGeometries(this.list, false);
    g.computeBoundingSphere();
    return g;
  }
}

// A gable roof: ridge along X, width w (x), depth d (z), rise h. Origin at the centre of the base.
export function roofGeometry(w, d, h) {
  const x0 = -w / 2; const x1 = w / 2; const z0 = -d / 2; const z1 = d / 2;
  const P = (x, y, z) => [x, y, z];
  const tris = [
    // front slope (towards +z)
    [P(x0, 0, z1), P(x1, 0, z1), P(x1, h, 0)], [P(x0, 0, z1), P(x1, h, 0), P(x0, h, 0)],
    // back slope
    [P(x1, 0, z0), P(x0, 0, z0), P(x0, h, 0)], [P(x1, 0, z0), P(x0, h, 0), P(x1, h, 0)],
    // gables
    [P(x0, 0, z0), P(x0, 0, z1), P(x0, h, 0)], [P(x1, 0, z1), P(x1, 0, z0), P(x1, h, 0)],
    // underside
    [P(x0, 0, z1), P(x0, 0, z0), P(x1, 0, z0)], [P(x0, 0, z1), P(x1, 0, z0), P(x1, 0, z1)],
  ];
  const pos = new Float32Array(tris.length * 9);
  tris.forEach((t, i) => t.forEach((p, j) => pos.set(p, i * 9 + j * 3)));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------- colours
export const C = {
  trunk: '#8a5a35', trunkD: '#6f4528',
  leaves: ['#4db35a', '#3fa14e', '#5cc063', '#46a85a'],
  bush: '#2f9150', berry: '#e0475b',
  wood: '#b98652', woodD: '#8f6339', plank: '#d4a86a',
  cream: '#f4e7c9', creamD: '#e0cfa6',
  stone: '#b9bcc6', soil: '#8a6a45',
  roofR: '#d9534a', roofRD: '#b23e37', roofT: '#3a9fa0', roofTD: '#2b7c7e',
  glass: '#bfe6f7', glassD: '#7fc2e3',
  flower: ['#ff7a9c', '#fff4a8', '#ffffff', '#b99cff', '#ffb35c'],
};

// ---------------------------------------------------------------- outdoor props
export function addTree(m, x, z, seed, big = false) {
  const r = (n) => hash2(Math.round(x * 7), Math.round(z * 7), seed + n);
  const k = (big ? 1.25 : 1) * (0.92 + r(1) * 0.3);
  const h = 0.95 * k;
  const lean = (r(5) - 0.5) * 0.08;
  m.add('cyl6', C.trunk, x, h / 2, z, 0.13 * k, h, 0.13 * k, { ry: r(2) * 3, rz: lean, m: MAT.bark });
  m.add('cone', C.trunkD, x, 0.1, z, 0.24 * k, 0.26, 0.24 * k, { flat: true, m: MAT.bark }); // root flare
  for (let i = 0; i < 3; i++) { // a few roots
    const a = r(30 + i) * 6.28;
    m.add('cone', C.trunkD, x + Math.cos(a) * 0.15 * k, 0.04, z + Math.sin(a) * 0.15 * k, 0.05 * k, 0.28 * k, 0.05 * k, { rz: Math.cos(a) * 1.25, rx: -Math.sin(a) * 1.25, m: MAT.bark });
  }
  m.add('cyl6', C.trunkD, x + 0.1 * k, h * 0.85, z, 0.045 * k, 0.5 * k, 0.045 * k, { rz: -0.9, m: MAT.bark }); // a branch
  const base = new THREE.Color(C.leaves[Math.floor(r(3) * C.leaves.length)]);
  // many soft clumps of leaves, darker below and lighter above
  const clumps = big ? 11 : 8;
  for (let i = 0; i < clumps; i++) {
    const a = r(40 + i) * 6.28; const rad = (0.15 + r(60 + i) * 0.4) * k; const up = (i / clumps);
    const cy = h + (0.15 + up * 0.95) * k; const sz = (0.52 - up * 0.2 + r(80 + i) * 0.14) * k;
    const col = base.clone().offsetHSL((r(100 + i) - 0.5) * 0.03, 0, -0.1 + up * 0.17);
    m.add('ico', '#' + col.getHexString(), x + Math.cos(a) * rad, cy, z + Math.sin(a) * rad, sz, sz * 0.82, sz, { flat: false, ry: r(120 + i) * 3, m: MAT.leaf });
  }
  m.add('ico', '#' + base.clone().offsetHSL(0, 0, 0.08).getHexString(), x, h + 1.25 * k, z, 0.4 * k, 0.34 * k, 0.4 * k, { flat: false, m: MAT.leaf });
}

export function addBush(m, x, z, seed) {
  const r = (n) => hash2(Math.round(x * 7), Math.round(z * 7), seed + n);
  m.add('ico', C.bush, x, 0.26, z, 0.48, 0.34, 0.48, { jitter: 0.03, ry: r(1) * 3, flat: false, m: MAT.leaf });
  m.add('ico', '#3aa05c', x + 0.18, 0.2, z + 0.1, 0.28, 0.22, 0.28, { jitter: 0.03, flat: false, m: MAT.leaf });
  m.add('ico', '#2f9455', x - 0.2, 0.18, z - 0.08, 0.26, 0.2, 0.26, { jitter: 0.03, flat: false, m: MAT.leaf });
  for (let i = 0; i < 4; i++) {
    const a = r(10 + i) * 6.28;
    m.add('ico0', C.berry, x + Math.cos(a) * 0.32, 0.3 + r(20 + i) * 0.15, z + Math.sin(a) * 0.32, 0.055, 0.055, 0.055);
  }
}

export function addFlowers(m, x, z, seed) {
  const r = (n) => hash2(Math.round(x * 7), Math.round(z * 7), seed + n);
  const col = C.flower[Math.floor(r(1) * C.flower.length)];
  const col2 = C.flower[Math.floor(r(2) * C.flower.length)];
  for (let i = 0; i < 5; i++) {
    const fx = x + (r(10 + i) - 0.5) * 0.8;
    const fz = z + (r(20 + i) - 0.5) * 0.8;
    m.add('cyl6', '#4a9a44', fx, 0.09, fz, 0.012, 0.18, 0.012);
    m.add('ico0', i % 2 ? col : col2, fx, 0.2, fz, 0.06, 0.04, 0.06);
    m.add('ico0', '#ffd34d', fx, 0.225, fz, 0.025, 0.02, 0.025);
  }
}

export function addFence(m, x, z, left, right) {
  m.add('cyl6', C.wood, x, 0.28, z, 0.05, 0.56, 0.05);
  if (left || right) {
    const x0 = left ? x - 0.5 : x;
    const x1 = right ? x + 0.5 : x;
    m.add('box', C.plank, (x0 + x1) / 2, 0.42, z, x1 - x0, 0.07, 0.04);
    m.add('box', C.plank, (x0 + x1) / 2, 0.22, z, x1 - x0, 0.07, 0.04);
  } else {
    m.add('box', C.plank, x, 0.42, z, 0.04, 0.07, 0.6);
    m.add('box', C.plank, x, 0.22, z, 0.04, 0.07, 0.6);
  }
}

export function addSign(m, x, z) {
  m.add('cyl6', C.woodD, x, 0.3, z, 0.04, 0.6, 0.04);
  m.add('box', C.plank, x, 0.62, z + 0.02, 0.62, 0.34, 0.06);
  m.add('box', C.woodD, x, 0.62, z + 0.055, 0.5, 0.025, 0.01);
  m.add('box', C.woodD, x, 0.55, z + 0.055, 0.42, 0.025, 0.01);
  m.add('box', C.woodD, x, 0.69, z + 0.055, 0.46, 0.025, 0.01);
}

// A house: footprint (w x 3 tiles), front wall facing the camera (+z). door = tile index of the door.
export function addHouse(m, glass, glow, b) {
  const lab = b.wall === 'lab';
  const x0 = b.x; const w = b.w;
  const zFront = b.y + 2.86;
  const depth = 2.86;
  const cx = x0 + w / 2;
  const cz = b.y + depth / 2;
  const wallH = lab ? 1.7 : 1.55;
  const wallC = lab ? '#eef3f6' : C.cream;
  const trim = lab ? '#3a9fa0' : C.creamD;
  // body
  m.add('box', wallC, cx, wallH / 2, cz, w - 0.1, wallH, depth, { m: MAT.plaster });
  m.add('box', lab ? trim : '#b9a894', cx, 0.17, cz + 0.02, w - 0.02, 0.34, depth + 0.08, { m: lab ? MAT.plain : MAT.brick }); // stone base
  // roof
  const roofCol = b.roofColor ? b.roofColor[0] : b.roof === 'T' ? C.roofT : C.roofR;
  const roofDark = b.roofColor ? b.roofColor[1] : b.roof === 'T' ? C.roofTD : C.roofRD;
  const rg = roofGeometry(w + 0.7, depth + 0.7, lab ? 1.0 : 1.2);
  m.addGeometry(rg, roofCol, cx, wallH, cz, 0, 0, MAT.roof);
  m.add('box', roofDark, cx, wallH + 0.04, zFront + 0.33, w + 0.7, 0.1, 0.1); // eave edge
  if (!lab) {
    m.add('box', '#b88c64', x0 + w * 0.75, wallH + 0.95, b.y + 0.9, 0.34, 0.75, 0.34); // chimney
    m.add('box', '#7a5a40', x0 + w * 0.75, wallH + 1.34, b.y + 0.9, 0.44, 0.08, 0.44);
  } else {
    // a little dome and an antenna on top of the laboratory
    m.add('half', '#dfeef5', cx - w * 0.2, wallH + 0.95, cz, 0.55, 0.45, 0.55, { flat: false });
    m.add('cyl6', '#8fa4ae', cx + w * 0.25, wallH + 1.25, cz, 0.03, 1.0, 0.03);
    m.add('ico0', '#e0475b', cx + w * 0.25, wallH + 1.78, cz, 0.07, 0.07, 0.07);
  }
  // door, windows
  for (let i = 0; i < w; i++) {
    const wx = x0 + i + 0.5;
    if (i === b.door) {
      const dc = lab ? '#2f7d86' : b.locked ? '#7a4a2c' : '#a2663a';
      m.add('box', '#5b3a22', wx, 0.62, zFront + 0.02, 0.98, 1.24, 0.1); // frame
      m.add('box', dc, wx, 0.58, zFront + 0.075, 0.8, 1.14, 0.06);
      m.add('ico0', '#ffd34d', wx + 0.27, 0.58, zFront + 0.12, 0.045, 0.045, 0.045);
      m.add('box', C.stone, wx, 0.04, zFront + 0.32, 1.0, 0.08, 0.5); // step
      if (b.emblem) {
        // a little plaque over the door: a red cross for the Centro cura, a coin for the Emporio
        m.add('box', '#ffffff', wx, 1.4, zFront + 0.07, 0.78, 0.24, 0.06);
        m.add('box', '#2a2d3d', wx, 1.4, zFront + 0.045, 0.82, 0.28, 0.03);
        if (b.emblem === 'cura') {
          glow.add('box', '#e0475b', wx, 1.4, zFront + 0.105, 0.2, 0.07, 0.01);
          glow.add('box', '#e0475b', wx, 1.4, zFront + 0.105, 0.07, 0.2, 0.01);
        } else {
          glow.add('ico0', '#f2c744', wx, 1.4, zFront + 0.11, 0.11, 0.11, 0.02);
          glow.add('box', '#3a74d8', wx - 0.28, 1.4, zFront + 0.105, 0.1, 0.05, 0.01);
          glow.add('box', '#3a74d8', wx + 0.28, 1.4, zFront + 0.105, 0.1, 0.05, 0.01);
        }
      }
      if (lab) {
        m.add('box', '#2f7d86', wx, 0.58, zFront + 0.078, 0.02, 1.14, 0.06);
        glow.add('box', '#bfe9f2', wx - 0.2, 0.9, zFront + 0.115, 0.22, 0.34, 0.01);
        glow.add('box', '#bfe9f2', wx + 0.2, 0.9, zFront + 0.115, 0.22, 0.34, 0.01);
      }
    } else if ((b.windows || []).includes(i)) {
      m.add('box', '#fff', wx, 0.95, zFront + 0.02, 0.78, 0.7, 0.08);
      glass.add('box', C.glass, wx, 0.95, zFront + 0.065, 0.62, 0.54, 0.02);
      m.add('box', '#fff', wx, 0.95, zFront + 0.075, 0.04, 0.54, 0.02);
      m.add('box', '#fff', wx, 0.95, zFront + 0.075, 0.62, 0.04, 0.02);
      m.add('box', '#c98f5a', wx, 0.55, zFront + 0.15, 0.82, 0.07, 0.2); // flower box
      for (let k = 0; k < 4; k++) m.add('ico0', C.flower[(k + i) % 5], wx - 0.27 + k * 0.18, 0.64, zFront + 0.16, 0.06, 0.05, 0.06);
    }
  }
}

// ---------------------------------------------------------------- indoor props (all take the tile centre)
export function addBed(m, x, z, head) {
  if (head) {
    m.add('box', C.woodD, x, 0.34, z - 0.42, 0.98, 0.68, 0.08); // headboard
    m.add('box', C.wood, x, 0.2, z, 0.96, 0.22, 1.0);
    m.add('box', '#f7f7fb', x, 0.34, z - 0.02, 0.84, 0.1, 1.0);
    m.add('box', '#ffffff', x, 0.43, z - 0.18, 0.62, 0.12, 0.34, { flat: false });
    m.add('box', '#5b8ad0', x, 0.4, z + 0.32, 0.88, 0.1, 0.4);
  } else {
    m.add('box', C.woodD, x, 0.25, z + 0.44, 0.98, 0.5, 0.08);
    m.add('box', C.wood, x, 0.2, z, 0.96, 0.22, 1.0);
    m.add('box', '#f7f7fb', x, 0.34, z, 0.84, 0.1, 1.0);
    m.add('box', '#5b8ad0', x, 0.4, z + 0.02, 0.9, 0.1, 0.98);
    m.add('box', '#7aa3e6', x, 0.455, z - 0.1, 0.9, 0.02, 0.2);
  }
}

export function addShelf(m, x, z, seed) {
  m.add('box', C.woodD, x, 0.8, z + 0.1, 0.96, 1.6, 0.72);
  for (let r = 0; r < 4; r++) {
    const y = 0.22 + r * 0.38;
    m.add('box', C.wood, x, y - 0.18, z + 0.12, 0.88, 0.04, 0.62);
    let bx = x - 0.4;
    while (bx < x + 0.38) {
      const bw = 0.06 + hash2(Math.round(bx * 9), r, seed) * 0.07;
      const bh = 0.2 + hash2(Math.round(bx * 9), r + 5, seed) * 0.12;
      const col = ['#d9534a', '#4a7fd9', '#e6c34a', '#4fae6a', '#a56bd0', '#f08a3a'][Math.floor(hash2(Math.round(bx * 9), r + 9, seed) * 6)];
      m.add('box', col, bx + bw / 2, y - 0.14 + bh / 2, z + 0.4, bw, bh, 0.22);
      bx += bw + 0.012;
    }
  }
}

export function addTable(m, x, z, item) {
  m.add('box', C.wood, x, 0.62, z, 1.0, 0.08, 0.84);
  for (const [dx, dz] of [[-0.42, -0.34], [0.42, -0.34], [-0.42, 0.34], [0.42, 0.34]]) m.add('box', C.woodD, x + dx, 0.29, z + dz, 0.07, 0.58, 0.07);
  if (item) m.add('box', '#fffbea', x + 0.05, 0.67, z, 0.3, 0.015, 0.4, { ry: 0.2 });
}

export function addPlant(m, x, z) {
  m.add('cyl', '#c9754a', x, 0.2, z, 0.2, 0.4, 0.2);
  m.add('cyl', '#5b3a22', x, 0.4, z, 0.17, 0.02, 0.17);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26;
    m.add('ico', '#3f9b4e', x + Math.cos(a) * 0.14, 0.62 + (i % 2) * 0.12, z + Math.sin(a) * 0.14, 0.2, 0.26, 0.2, { jitter: 0.06 });
  }
}

export function addRug(m, x, z) {
  m.add('box', '#c9454f', x, 0.012, z, 1.0, 0.024, 1.0);
}

export function addMat(m, x, z, col = '#8a5a3a') {
  m.add('box', col, x, 0.012, z, 0.96, 0.024, 0.9);
  m.add('box', '#d8b27a', x, 0.026, z, 0.7, 0.004, 0.6);
}

export function addConsole(m, glow, x, z) {
  m.add('box', '#dfe6ec', x, 0.36, z + 0.1, 0.98, 0.72, 0.6);
  m.add('box', '#4a5870', x, 0.78, z + 0.12, 0.9, 0.08, 0.5, { rx: -0.2 });
  m.add('box', '#2a3445', x, 1.1, z - 0.12, 0.86, 0.62, 0.08);
  glow.add('box', '#7fe3ff', x, 1.1, z - 0.07, 0.74, 0.5, 0.01);
  glow.add('box', '#c8f6ff', x - 0.2, 1.2, z - 0.065, 0.2, 0.03, 0.005);
  glow.add('box', '#c8f6ff', x + 0.1, 1.05, z - 0.065, 0.36, 0.03, 0.005);
  glow.add('box', '#ffd34d', x + 0.3, 0.84, z + 0.2, 0.05, 0.02, 0.05);
}

export function addFlasks(m, x, z, seed) {
  m.add('box', '#dfe6ec', x, 0.5, z + 0.05, 1.0, 1.0, 0.78);
  m.add('box', '#c3ccd6', x, 1.01, z + 0.05, 1.04, 0.04, 0.82);
  const cols = ['#ff7a9c', '#7fe3ff', '#b6f06b', '#ffd34d', '#c79bff'];
  for (let i = 0; i < 3; i++) {
    const c = cols[Math.floor(hash2(Math.round(x * 3) + i, Math.round(z * 3), seed) * cols.length)];
    const fx = x - 0.28 + i * 0.28;
    m.add('cyl', '#e8f4f8', fx, 1.2, z + 0.05, 0.09, 0.32, 0.09, { flat: false });
    m.add('cyl', c, fx, 1.15, z + 0.05, 0.075, 0.2, 0.075, { flat: false });
    m.add('cyl', '#8a5a3a', fx, 1.38, z + 0.05, 0.05, 0.05, 0.05);
  }
}

export function addLabTable(m, x, z) {
  m.add('box', '#e9eef2', x, 0.45, z, 1.0, 0.1, 0.9);
  m.add('box', '#c3ccd6', x, 0.2, z, 0.9, 0.4, 0.8);
  m.add('cyl', '#e8f4f8', x + 0.2, 0.62, z, 0.1, 0.24, 0.1, { flat: false });
  m.add('cyl', '#ffd34d', x + 0.2, 0.58, z, 0.085, 0.14, 0.085, { flat: false });
}

// Capsule that holds a creature: base + dome of glass
export function addCapsule(m, glass, glow, x, z, color, empty) {
  m.add('cyl', '#8fa4ae', x, 0.14, z, 0.42, 0.28, 0.42);
  m.add('cyl', '#c3ccd6', x, 0.3, z, 0.36, 0.06, 0.36);
  m.add('torus', color, x, 0.34, z, 0.37, 0.37, 0.37, { rx: Math.PI / 2, flat: false });
  glass.add('cyl', '#dff3fa', x, 0.82, z, 0.33, 0.95, 0.33, { flat: false });
  glass.add('half', '#dff3fa', x, 1.3, z, 0.33, 0.33, 0.33, { flat: false });
  if (!empty) glow.add('cyl', color, x, 0.37, z, 0.3, 0.02, 0.3, { flat: false });
}

// a blurred dark disc used as a shadow below characters and creatures
let shadowTex = null;
export function shadowTexture() {
  if (shadowTex) return shadowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  grd.addColorStop(0, 'rgba(20,30,20,0.55)');
  grd.addColorStop(0.6, 'rgba(20,30,20,0.28)');
  grd.addColorStop(1, 'rgba(20,30,20,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  shadowTex = new THREE.CanvasTexture(c);
  shadowTex.colorSpace = THREE.SRGBColorSpace;
  return shadowTex;
}

export function makeBlobShadow(size = 0.6) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.set(size, size, 1);
  m.position.y = 0.02;
  m.renderOrder = 1;
  return m;
}
