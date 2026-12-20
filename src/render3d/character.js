// The 3D people of the game: the player (built from the avatar the player designed) and all the villagers.
// Everything is made of simple shapes: spheres, capsules, cylinders and boxes.
// This file holds the body, 40 hairstyles (20 per body type), and the accessories.
import * as THREE from 'three';

// ---------------------------------------------------------------- tiny toolkit
const G = {
  sph: new THREE.SphereGeometry(1, 16, 12),
  half: new THREE.SphereGeometry(1, 16, 9, 0, Math.PI * 2, 0, Math.PI / 2),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
  cylO: new THREE.CylinderGeometry(1, 1, 1, 16, 1, true),
  cone: new THREE.ConeGeometry(1, 1, 9),
  box: new THREE.BoxGeometry(1, 1, 1),
  tor: new THREE.TorusGeometry(1, 0.3, 8, 18),
  torThin: new THREE.TorusGeometry(1, 0.1, 6, 20),
  torThin: new THREE.TorusGeometry(1, 0.12, 6, 18),
  arc: new THREE.TorusGeometry(1, 0.1, 6, 16, Math.PI),
  cap: new THREE.CapsuleGeometry(1, 1, 4, 10),
};
const mats = {};
const lambert = (c, side) => (mats[c + (side ? 's' : '')] ||= new THREE.MeshLambertMaterial({ color: c, side: side ? THREE.DoubleSide : THREE.FrontSide }));

// puts a shape on a parent. size = radius for round shapes, half sizes are NOT used: sizes are full.
function part(parent, geo, color, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0, double = false) {
  const m = new THREE.Mesh(G[geo], lambert(color, double));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  parent.add(m);
  return m;
}

// ---------------------------------------------------------------- hair
// Each style is a function that adds pieces to the head (centre of the head = 0,0,0, face towards +z).
// h.S(x,y,z,rx,ry,rz) a sphere, h.K(...) a capsule, h.B(...) a box, h.C(...) a cylinder, h.N(...) a cone.
// "light" pieces use the lighter shade of the hair colour. h.hat is true when a hat covers the top.
function hairKit(head, c, hat) {
  const col = (l) => (l ? c.hairL : c.hair);
  return {
    hat,
    c,
    S: (x, y, z, rx, ry = rx, rz = rx, l = false, rot = [0, 0, 0]) => part(head, 'sph', col(l), x, y, z, rx, ry, rz, ...rot),
    K: (x, y, z, rx, ry, rz, l = false, rot = [0, 0, 0]) => part(head, 'cap', col(l), x, y, z, rx, ry, rz, ...rot),
    B: (x, y, z, rx, ry, rz, l = false, rot = [0, 0, 0]) => part(head, 'box', col(l), x, y, z, rx, ry, rz, ...rot),
    C: (x, y, z, rx, ry, rz, l = false, rot = [0, 0, 0]) => part(head, 'cyl', col(l), x, y, z, rx, ry, rz, ...rot),
    N: (x, y, z, rx, ry, rz, l = false, rot = [0, 0, 0]) => part(head, 'cone', col(l), x, y, z, rx, ry, rz, ...rot),
    T: (x, y, z, r, t, l = false, rot = [Math.PI / 2, 0, 0]) => part(head, 'tor', col(l), x, y, z, r, r, t, ...rot),
    H: (x, y, z, rx, ry, rz, l = false) => part(head, 'half', col(l), x, y, z, rx, ry, rz),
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
    case 'occhialini':
      part(head, 'torThin', '#6b4a3a', 0, 0.165, 0, 0.292, 0.292, 0.3, Math.PI / 2 - 0.2, 0, 0);
      [-1, 1].forEach((s) => { part(head, 'cyl', col, s * 0.1, 0.205, 0.26, 0.075, 0.04, 0.075, Math.PI / 2 - 0.15, 0, 0); part(head, 'cyl', '#bfe6f7', s * 0.1, 0.207, 0.285, 0.055, 0.03, 0.055, Math.PI / 2 - 0.15, 0, 0); });
      break;
    default:
  }
  void c;
}
const COVERS = new Set(['bandana', 'cappellino', 'esploratore', 'berretto']);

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
// The model looks towards +z; whoever uses it rotates "root". Size: about 1.15 tiles tall.
export function makeCharacter(raw) {
  const L = normalizeLook(raw);
  const root = new THREE.Group();
  const body = new THREE.Group(); // bobs while walking
  root.add(body);
  const female = Boolean(L.female);
  const legY = 0.3;

  const mkLeg = (x) => {
    const g = new THREE.Group();
    g.position.set(x, legY, 0);
    if (L.skirt) part(g, 'cyl', L.skin, 0, -0.14, 0, 0.062, 0.28, 0.062);
    else part(g, 'cyl', L.pants, 0, -0.14, 0, 0.078, 0.28, 0.078);
    part(g, 'box', L.shoes, 0, -0.27, 0.035, 0.13, 0.075, 0.2);
    if (L.skirt) part(g, 'cyl', '#ffffff', 0, -0.21, 0, 0.066, 0.05, 0.066);
    body.add(g);
    return g;
  };
  const legL = mkLeg(-0.088);
  const legR = mkLeg(0.088);

  // torso
  const tw = female ? 0.15 : 0.17;
  if (L.coat) {
    part(body, 'cyl', L.top, 0, 0.45, 0, 0.2, 0.34, 0.16);
    part(body, 'cyl', L.top, 0, 0.27, 0, 0.26, 0.26, 0.2).geometry = new THREE.CylinderGeometry(0.78, 1, 1, 14);
  } else {
    part(body, 'cap', L.top, 0, 0.51, 0, tw, 0.13, 0.135);
    if (L.skirt) {
      const sk = part(body, 'cyl', L.pants, 0, 0.35, 0, 0.225, 0.2, 0.215);
      sk.geometry = new THREE.CylinderGeometry(0.62, 1, 1, 16);
      part(body, 'tor', shadeHex(L.pants, 1.15), 0, 0.255, 0, 0.225, 0.225, 0.04, Math.PI / 2, 0, 0);
    } else {
      part(body, 'cyl', L.pants, 0, 0.37, 0, 0.145, 0.1, 0.12);
    }
  }
  if (female && !L.coat) part(body, 'cyl', shadeHex(L.top, 0.85), 0, 0.43, 0, 0.155, 0.02, 0.13);

  const mkArm = (x) => {
    const g = new THREE.Group();
    g.position.set(x, 0.66, 0);
    part(g, 'cap', L.top, 0, -0.1, 0, 0.055, 0.1, 0.055);
    part(g, 'sph', L.skin, 0, -0.245, 0, 0.052);
    body.add(g);
    return g;
  };
  const armL = mkArm(-0.23);
  const armR = mkArm(0.23);

  // head
  const head = new THREE.Group();
  head.position.set(0, 0.97, 0);
  body.add(head);
  part(head, 'sph', L.skin, 0, 0, 0, 0.27, 0.25, 0.25);
  [-1, 1].forEach((s) => {
    part(head, 'sph', '#2a2d3d', s * 0.1, 0.0, 0.225, 0.034, 0.046, 0.02);
    part(head, 'sph', '#ffffff', s * 0.1 + 0.01, 0.015, 0.243, 0.012, 0.014, 0.01);
    part(head, 'sph', '#f4a3a0', s * 0.17, -0.07, 0.2, 0.04, 0.025, 0.012);
    part(head, 'sph', L.skin, s * 0.265, -0.01, 0, 0.04);
    if (female) part(head, 'box', '#2a2d3d', s * 0.1 + s * 0.03, 0.045, 0.235, 0.05, 0.01, 0.01, 0, 0, s * -0.3); // lashes
  });
  part(head, 'box', '#c76a5a', 0, -0.09, 0.235, 0.05, 0.012, 0.01);

  // hair
  const hat = L.headAcc && COVERS.has(L.headAcc.id);
  const h = addTop(hairKit(head, { ...L, freckle: shadeHex(L.skin, 0.6) }, Boolean(hat)));
  (HAIR[L.hairId] || HAIR.m_corto)(h);
  if (L.headAcc) headAccessory(head, L.headAcc, L);
  if (L.faceAcc) faceAccessory(head, L.faceAcc, h.c);
  if (L.neckAcc) neckAccessory(body, L.neckAcc);
  if (L.backAcc) backAccessory(body, L.backAcc);

  root.userData = { body, legL, legR, armL, armR, head };
  return root;
}

// Walking animation: phase advances while moving; walk = 0 when standing still.
export function poseCharacter(root, phase, walk, time) {
  const { body, legL, legR, armL, armR, head } = root.userData;
  const s = Math.sin(phase) * 0.7 * walk;
  legL.rotation.x = s;
  legR.rotation.x = -s;
  armL.rotation.x = -s * 0.9;
  armR.rotation.x = s * 0.9;
  body.position.y = Math.abs(Math.sin(phase)) * 0.045 * walk + Math.sin(time * 2.2) * 0.008 * (1 - walk);
  head.rotation.z = Math.sin(phase * 0.5) * 0.04 * walk;
}
