// The things of stage 5 that are drawn with the same little pieces as the rest of the world:
// sand, bridges, rocks, caves, brambles, platforms, crops, the Fari, gates and switches, holes in the floor, the mill.
import * as THREE from 'three';
import { hash2 } from './models.js';
import { MAT } from './materials.js';

const ground = (m, col, cx, cz, mat, o = {}) => m.add('box', col, cx, -0.06, cz, 1.001, 0.12, 1.001, { m: mat, jitter: o.jitter ?? 0.02 });

export function drawSand(m, cx, cz, x, y) {
  ground(m, '#ead9a6', cx, cz, MAT.sand, { jitter: 0.03 });
}
export function sandDecor(p, cx, cz, x, y) {
  const r = hash2(x, y, 5);
  if (r < 0.1) p.add('ico0', '#f2d9d0', cx + (hash2(x, y, 6) - 0.5) * 0.6, 0.03, cz + (hash2(x, y, 7) - 0.5) * 0.6, 0.06, 0.03, 0.05);
  else if (r < 0.16) p.add('ico0', '#c9b88a', cx + (hash2(x, y, 6) - 0.5) * 0.6, 0.03, cz + (hash2(x, y, 7) - 0.5) * 0.6, 0.08, 0.04, 0.07);
}

export function drawCaveFloor(m, cx, cz, x, y) {
  ground(m, '#8f8576', cx, cz, MAT.stone, { jitter: 0.05 });
}
export function caveFloorDecor(p, cx, cz, x, y) {
  if (hash2(x, y, 9) < 0.18) p.add('ico0', '#7a7166', cx + (hash2(x, y, 4) - 0.5) * 0.7, 0.03, cz + (hash2(x, y, 5) - 0.5) * 0.7, 0.09, 0.05, 0.08, { jitter: 0.06 });
}

export function drawCobble(m, cx, cz, x, y) {
  ground(m, hash2(x, y, 2) < 0.5 ? '#cfc8b8' : '#c3bcab', cx, cz, MAT.cobble, { jitter: 0.03 });
}

export function addRocks(p, cx, cz, seed) {
  const n = 3;
  for (let k = 0; k < n; k++) {
    const a = hash2(seed, k, 1) * 6.28; const r = k === 0 ? 0 : 0.26;
    const s = k === 0 ? 0.4 : 0.22 + hash2(seed, k, 3) * 0.12;
    p.add('ico', '#8c8c94', cx + Math.cos(a) * r, s * 0.8, cz + Math.sin(a) * r, s, s * 0.85, s * 0.95, { jitter: 0.08, m: MAT.stone, ry: a });
  }
}

export function addCaveWall(p, cx, cz, seed, lantern) {
  const hgt = 1.15 + hash2(seed, 1, 2) * 0.9;
  p.add('box', '#5e574f', cx, hgt / 2, cz, 1.001, hgt, 1.001, { m: MAT.stone, jitter: 0.07 });
  p.add('ico', '#6b645b', cx + (hash2(seed, 3, 3) - 0.5) * 0.3, hgt + 0.08, cz + (hash2(seed, 4, 3) - 0.5) * 0.3, 0.46, 0.3, 0.46, { m: MAT.stone, jitter: 0.08, ry: seed });
  if (hash2(seed, 5, 6) < 0.35) p.add('ico', '#4f4942', cx + 0.2, 0.2, cz + 0.52, 0.2, 0.2, 0.12, { m: MAT.stone });
  return lantern && hash2(seed, 8, 8) < 0.5;
}
export function addLantern(p, glow, cx, cz) {
  p.add('cyl6', '#3a342c', cx, 1.18, cz + 0.52, 0.015, 0.34, 0.015);
  glow.add('ico', '#ffcf6a', cx, 1.0, cz + 0.52, 0.09, 0.11, 0.09);
  p.add('box', '#3a342c', cx, 1.13, cz + 0.52, 0.05, 0.02, 0.05);
}

export function addBramble(p, cx, cz, seed) {
  for (let k = 0; k < 6; k++) {
    const a = hash2(seed, k, 11) * 6.28; const r = k < 2 ? 0.05 : 0.27;
    const s = 0.28 + hash2(seed, k, 12) * 0.12;
    p.add('ico', k % 2 ? '#3d6b3a' : '#2f5a30', cx + Math.cos(a) * r, 0.3 + hash2(seed, k, 13) * 0.18, cz + Math.sin(a) * r, s, s * 0.9, s, { jitter: 0.06, m: MAT.leaf });
  }
  for (let k = 0; k < 9; k++) {
    const a = hash2(seed, k, 21) * 6.28; const r = 0.15 + hash2(seed, k, 22) * 0.28;
    p.add('cone', '#7a4a2a', cx + Math.cos(a) * r, 0.5 + hash2(seed, k, 23) * 0.2, cz + Math.sin(a) * r, 0.025, 0.16, 0.025, { rz: Math.cos(a) * 0.9, rx: Math.sin(a) * 0.9 });
  }
  for (let k = 0; k < 3; k++) {
    const a = hash2(seed, k, 31) * 6.28;
    p.add('ico0', '#a8325a', cx + Math.cos(a) * 0.3, 0.55, cz + Math.sin(a) * 0.3, 0.045, 0.045, 0.045);
  }
}

// a walkable tile over the water. Rails along the sides that touch water.
export function addBridge(m, p, cx, cz, x, y, waterAt) {
  m.add('box', '#9a6c40', cx, -0.03, cz, 1.001, 0.1, 1.001, { m: MAT.wood, jitter: 0.03 });
  for (let k = 0; k < 4; k++) m.add('box', '#6e4a2a', cx, 0.0, cz - 0.375 + k * 0.25, 1.001, 0.006, 0.014);
  const post = (x0, z0) => p.add('cyl6', '#6e4a2a', x0, 0.3, z0, 0.045, 0.6, 0.045);
  const rail = (x0, z0, sx, sz) => p.add('box', '#8a6038', x0, 0.5, z0, sx, 0.045, sz, { m: MAT.wood });
  if (waterAt(x, y - 1)) { rail(cx, cz - 0.46, 1.0, 0.045); post(cx - 0.46, cz - 0.46); post(cx + 0.46, cz - 0.46); }
  if (waterAt(x, y + 1)) { rail(cx, cz + 0.46, 1.0, 0.045); post(cx - 0.46, cz + 0.46); post(cx + 0.46, cz + 0.46); }
  if (waterAt(x - 1, y)) { rail(cx - 0.46, cz, 0.045, 1.0); post(cx - 0.46, cz - 0.46); post(cx - 0.46, cz + 0.46); }
  if (waterAt(x + 1, y)) { rail(cx + 0.46, cz, 0.045, 1.0); post(cx + 0.46, cz - 0.46); post(cx + 0.46, cz + 0.46); }
}

export function addPlatform(m, cx, cz) {
  m.add('cyl', '#9fb0b8', cx, -0.04, cz, 0.47, 0.16, 0.47, { m: MAT.stone, jitter: 0.03 });
  m.add('cyl', '#c4d0d6', cx, 0.04, cz, 0.4, 0.03, 0.4, { m: MAT.tile });
  m.add('torus', '#7d8e96', cx, 0.045, cz, 0.42, 0.42, 0.14, { rx: Math.PI / 2 });
}

export function addCrops(m, p, cx, cz, x, y) {
  ground(m, '#7a5a3a', cx, cz, MAT.gravel, { jitter: 0.04 });
  const gold = hash2(Math.floor(x / 2), Math.floor(y / 3), 4) < 0.6;
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < 4; i++) {
      const px = cx - 0.36 + k * 0.24; const pz = cz - 0.36 + i * 0.24;
      const hh = 0.38 + hash2(x * 4 + k, y * 4 + i, 6) * 0.14;
      p.add('cone', gold ? '#d9b84a' : '#5fb04a', px, hh / 2, pz, 0.05, hh, 0.05, { rz: (hash2(x * 4 + k, y * 4 + i, 7) - 0.5) * 0.3 });
    }
  }
}

export function addPit(p, cx, cz) {
  p.add('box', '#5e554a', cx, 0.003, cz, 1.0, 0.008, 1.0);
  p.add('box', '#1b1612', cx, 0.007, cz, 0.84, 0.008, 0.84);
  p.add('box', '#070504', cx, 0.011, cz, 0.62, 0.008, 0.62);
}

// the Fari: a white and coloured tower with a lantern on top. `on` makes the lantern shine.
export function addFaro(p, glow, glass, cx, cz, on, color) {
  p.add('cyl6', '#9a958c', cx, 0.12, cz, 0.46, 0.24, 0.46, { m: MAT.stone });
  const bands = ['#f4f1ea', color, '#f4f1ea', color];
  const seg = [0.7, 0.6, 0.5, 0.42];
  const radii = [0.34, 0.3, 0.26, 0.23];
  let y = 0.24;
  bands.forEach((c, i) => {
    p.add('cyl', on || i % 2 === 0 ? c : (i % 2 ? '#8d8a85' : c), cx, y + seg[i] / 2, cz, radii[i], seg[i], radii[i], { m: MAT.plaster });
    y += seg[i];
  });
  p.add('cyl', '#3a3f4a', cx, y + 0.03, cz, 0.28, 0.06, 0.28);
  // the lantern room
  if (on) {
    glow.add('cyl', '#fff2b8', cx, y + 0.24, cz, 0.15, 0.32, 0.15);
    glass.add('sph', color, cx, y + 0.24, cz, 0.55, 0.55, 0.55);
  } else {
    glass.add('cyl', '#6f7a86', cx, y + 0.24, cz, 0.17, 0.34, 0.17);
    p.add('ico0', '#4a4f58', cx, y + 0.24, cz, 0.1, 0.1, 0.1);
  }
  p.add('cyl6', '#3a3f4a', cx, y + 0.5, cz, 0.22, 0.05, 0.22);
  p.add('cone', '#3a3f4a', cx, y + 0.66, cz, 0.2, 0.3, 0.2, { flat: false });
  p.add('ico0', on ? '#ffe28a' : '#6a6f78', cx, y + 0.86, cz, 0.05, 0.05, 0.05);
  // a ring of little stones around the base
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 6.28;
    p.add('ico0', '#a5a095', cx + Math.cos(a) * 0.48, 0.05, cz + Math.sin(a) * 0.48, 0.07, 0.05, 0.07);
  }
}

// an electric gate: two posts with an arc between them while it is closed
export function addGate(p, glow, cx, cz, open) {
  [-0.44, 0.44].forEach((s) => {
    p.add('cyl6', '#2a2d3d', cx + s, 0.45, cz, 0.06, 0.9, 0.06);
    p.add('ico', open ? '#6a6f80' : '#ffe27a', cx + s, 0.95, cz, 0.08, 0.08, 0.08);
  });
  if (!open) {
    for (let k = 0; k < 3; k++) glow.add('box', '#9ad7ff', cx, 0.3 + k * 0.28, cz, 0.84, 0.03, 0.03);
  }
  p.add('box', '#5a5f70', cx, 0.04, cz, 1.0, 0.04, 0.2);
}

export function addSwitch(p, glow, cx, cz, on) {
  p.add('box', '#5a5f70', cx, 0.25, cz, 0.7, 0.5, 0.6, { m: MAT.stone });
  p.add('box', '#2a2d3d', cx, 0.54, cz, 0.6, 0.06, 0.5);
  glow.add('cyl', on ? '#6dff9a' : '#ff6a5a', cx, 0.62, cz, 0.16, 0.08, 0.16);
  p.add('cyl6', '#e8c43a', cx - 0.22, 0.58, cz + 0.2, 0.025, 0.06, 0.025);
}

// something lying on the ground that you can pick up: a ball with a little glow
export function addItemBall(p, glow, cx, cz) {
  p.add('ico', '#f2f2f6', cx, 0.17, cz, 0.15, 0.15, 0.15, { flat: false });
  p.add('half', '#e0475b', cx, 0.17, cz, 0.152, 0.152, 0.152, { flat: false });
  p.add('torus', '#2a2d3d', cx, 0.17, cz, 0.15, 0.15, 0.06, { rx: Math.PI / 2 });
  glow.add('ico0', '#fff6c8', cx, 0.2, cz + 0.14, 0.03, 0.03, 0.03);
  glow.add('torus', '#ffe9a0', cx, 0.03, cz, 0.22, 0.22, 0.05, { rx: Math.PI / 2 });
}

export function addMillTower(p, cx, cz) {
  p.add('cyl', '#e8dcc0', cx, 0.9, cz, 0.62, 1.8, 0.62, { m: MAT.plaster });
  p.add('cyl', '#a99a76', cx, 0.1, cz, 0.7, 0.2, 0.7, { m: MAT.stone });
  p.add('cone', '#a24a36', cx, 2.15, cz, 0.74, 0.8, 0.74, { m: MAT.roof, flat: false });
  p.add('box', '#7a5a38', cx, 0.45, cz + 0.6, 0.4, 0.8, 0.06);
  p.add('box', '#fff', cx, 1.2, cz + 0.6, 0.2, 0.26, 0.04);
}

// the sails of the mill: a group that the view turns
export function makeMillBlades(cx, cz) {
  const g = new THREE.Group();
  g.position.set(cx, 1.75, cz + 0.72);
  const wood = new THREE.MeshStandardMaterial({ color: '#8a6038', roughness: 0.9 });
  const cloth = new THREE.MeshStandardMaterial({ color: '#f1ead6', roughness: 0.95, side: THREE.DoubleSide });
  for (let k = 0; k < 4; k++) {
    const arm = new THREE.Group();
    arm.rotation.z = (k * Math.PI) / 2;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.7, 0.05), wood);
    bar.position.y = 0.85; arm.add(bar);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.2), cloth);
    sail.position.set(0.26, 0.95, 0.03); arm.add(sail);
    g.add(arm);
  }
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), wood);
  g.add(hub);
  g.userData.spin = 0.55;
  return g;
}

export function makeBoulder(seed = 1) {
  const geo = new THREE.IcosahedronGeometry(0.42, 2);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const k = 1 + (hash2(Math.round(v.x * 40), Math.round(v.y * 40) + seed, Math.round(v.z * 40)) - 0.5) * 0.22;
    pos.setXYZ(i, v.x * k, v.y * 0.9 * k, v.z * k);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#8b857c', roughness: 0.96, flatShading: true }));
  mesh.castShadow = true; mesh.receiveShadow = true;
  const g = new THREE.Group();
  mesh.position.y = 0.37;
  g.add(mesh);
  return g;
}
