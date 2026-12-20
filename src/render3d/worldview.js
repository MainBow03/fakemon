// Builds the 3D scene of the current map and keeps it in step with the game logic.
// The logic (src/systems/world.js) knows nothing about 3D: this file only reads its data.
import * as THREE from 'three';
import {
  Mesher, hash2, C, addTree, addBush, addFlowers, addFence, addSign, addHouse, addBed, addShelf, addTable,
  addPlant, addRug, addMat, addConsole, addFlasks, addLabTable, addCapsule, makeBlobShadow,
} from './models.js';
import {
  drawSand, sandDecor, drawCaveFloor, caveFloorDecor, drawCobble, addRocks, addCaveWall, addLantern, addBramble, addBridge,
  addPlatform, addCrops, addPit, addFaro, addGate, addSwitch, addItemBall, addMillTower, makeMillBlades, makeBoulder,
} from './models-world.js';
import { makeCharacter, poseCharacter } from './character.js';
import { LOOKS } from './looks.js';
import { Fx } from './fx.js';
import { surfaceMaterial, MAT } from './materials.js';
import { makeWaterMaterial } from './water.js';
import { TS } from '../systems/constants.js';
import { avatarToLook } from '../data/avatar.js';
import { SPECIES } from '../data/creatures.js';
import { TYPES } from '../data/types.js';

const ANGLE = { down: 0, up: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 };
const CAPSULE_MON = { capsule_erba: 'pippetal', capsule_fuoco: 'scintigre', capsule_acqua: 'equamare' };
const CAPSULE_COLOR = { capsule_erba: TYPES.Erba.color, capsule_fuoco: TYPES.Fuoco.color, capsule_acqua: TYPES.Acqua.color };

const GRASS = ['#62ad52', '#62ad52', '#62ad52'];
const PATH = ['#ecd49b', '#e5cb90', '#f0d9a6'];

// height of a creature picture in the world, from its stage and size
export function creatureHeight(sp) {
  if (!sp) return 0.7;
  const byStage = [0.62, 0.86, 1.1][Math.min(2, (sp.stadio || 1) - 1)];
  if (!sp.altezza) return byStage;
  return Math.max(0.55, Math.min(1.15, 0.45 + 0.42 * Math.sqrt(sp.altezza)));
}

function waterTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#4fa9ea';
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.lineWidth = 4; g.lineCap = 'round';
  const wave = (x, y, w) => {
    for (const ox of [-128, 0, 128]) {
      g.beginPath();
      g.moveTo(x + ox, y);
      g.quadraticCurveTo(x + ox + w / 4, y - 7, x + ox + w / 2, y);
      g.quadraticCurveTo(x + ox + (3 * w) / 4, y + 7, x + ox + w, y);
      g.stroke();
    }
  };
  wave(10, 24, 50); wave(70, 56, 44); wave(20, 92, 56); wave(84, 112, 36);
  g.strokeStyle = 'rgba(30,90,170,0.25)'; g.lineWidth = 3;
  wave(50, 8, 40); wave(0, 70, 40); wave(60, 76, 30);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// one clump of grass blades: 5 thin cones, darker at the root
function tuftGeometry() {
  const parts = [];
  const blades = [[0, 0, 0.42, 0, 0], [0.05, 0.02, 0.34, 0.25, -0.15], [-0.05, 0.03, 0.36, -0.22, 0.12], [0.02, -0.05, 0.3, 0.1, 0.3], [-0.03, -0.04, 0.38, -0.12, -0.28]];
  for (const [x, z, h, rx, rz] of blades) {
    const g = new THREE.ConeGeometry(0.045, h, 4, 1).toNonIndexed();
    g.translate(0, h / 2, 0);
    g.rotateX(rx); g.rotateZ(rz);
    g.translate(x, 0, z);
    const pos = g.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const lo = new THREE.Color('#3f9a45'); const hi = new THREE.Color('#8fe074');
    for (let i = 0; i < pos.count; i++) {
      const k = Math.max(0, Math.min(1, pos.getY(i) / 0.42));
      const c = lo.clone().lerp(hi, k);
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.deleteAttribute('uv');
    parts.push(g);
  }
  return parts;
}

const darken = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return `#${c.getHexString()}`; };

export class WorldView {
  constructor(engine, textures) {
    this.engine = engine;
    this.textures = textures;
    this.group = new THREE.Group();
    this.group.visible = false;
    engine.scene.add(this.group);
    this.statics = new THREE.Group();
    this.dynamics = new THREE.Group();
    this.group.add(this.statics, this.dynamics);
    this.fx = new Fx(this.group);
    this.uTime = { value: 0 };
    this.chars = new Map(); // entity -> { root, phase, walk, angle }
    this.sig = null;
    this.mapKey = null;
    this.followerObj = null;
    this.seenEffects = new WeakSet();
    this.time = 0;
    this.heartsSeen = new WeakSet();
    this.sparkleDone = 0;

    this.waterTex = waterTexture();
    this.mats = {
      ground: surfaceMaterial({ roughness: 0.95, bump: 0.8 }),
      props: surfaceMaterial({ roughness: 0.88, bump: 0.7 }),
      glass: surfaceMaterial({ roughness: 0.06, transparent: true, opacity: 0.4, envMapIntensity: 2.2 }),
      glow: new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.9, 1.9, 1.9), toneMapped: false }),
      water: makeWaterMaterial(this.uTime),
      tuft: new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.85 }),
    };
    this.mats.tuft.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 1.3;
          float sw = sin(uTime * 2.3 + ph) * 0.07 + sin(uTime * 1.1 + ph * 2.0) * 0.04;
          transformed.x += sw * position.y * 2.2;
          transformed.z += sw * 0.5 * position.y * 2.2;`);
    };
    this.tuftGeo = null;
  }

  show(v) {
    this.group.visible = v;
  }

  // ------------------------------------------------------------------ building the map
  clearGroup(g) {
    for (const o of [...g.children]) {
      g.remove(o);
      if (o.geometry && !o.userData.keepGeo) o.geometry.dispose();
    }
  }

  signatureOf(world) {
    let s = world.mapId;
    if (world.map.def.indoor && !world.map.def.theme) {
      for (const row of world.map.cells) for (const c of row) if (c.tile.startsWith('capsule')) s += c.tile[8];
    }
    // gates, switches, Fari, holes and things on the ground change while you play: draw the map again when they do
    for (const c of world.map.dynCells) s += `|${c.tile}`;
    return s;
  }

  build(world) {
    const { w, h, cells, def } = world.map;
    const indoor = Boolean(def.indoor);
    this.engine.setEnvironment(indoor, w, h, def.mood);
    this.clearGroup(this.statics);
    this.clearGroup(this.dynamics);
    this.propObjs = new Map();
    this.fx.clear();
    const ground = new Mesher(); const props = new Mesher(); const glass = new Mesher(); const glow = new Mesher();
    const tufts = [];
    const waterTiles = [];
    const T = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : cells[y][x]);
    const isWater = (x, y) => Boolean(T(x, y) && T(x, y).water);
    const j = (a, x, y, s = 0) => a[Math.floor(hash2(x, y, s) * a.length)];

    if (!indoor) {
      // a wide meadow around the map, so no hole shows at the edge (not under it: there is water)
      const cave = def.mood === 'cave';
      const big = 60; const m = cave ? '#2c2822' : '#6fc45d'; const MO = { m: cave ? MAT.stone : MAT.grass };
      ground.add('box', m, w / 2, -1, -big / 2, w + 2 * big, 2, big, MO);
      ground.add('box', m, w / 2, -1, h + big / 2, w + 2 * big, 2, big, MO);
      ground.add('box', m, -big / 2, -1, h / 2, big, 2, h, MO);
      ground.add('box', m, w + big / 2, -1, h / 2, big, 2, h, MO);
    }

    // the colour of the walls inside depends on the building
    const PALETTE = { Lab: ['#e3edf1', '#3a9fa0'], Centro: ['#fbe6e9', '#e0475b'], Emporio: ['#e4ecfa', '#3a74d8'] };
    const [wallC, wallBand] = def.theme ? [darken(def.theme.wall, 0.68), darken(def.theme.band, 0.72)] : (PALETTE[Object.keys(PALETTE).find((k) => def.name.startsWith(k))] || ['#f3dfba', '#c9955f']);
    const floorCol = def.theme ? darken(def.theme.floor, 0.56) : '#d9a766';
    const waterAt = (x, y) => Boolean(T(x, y) && T(x, y).water);
    const bed = (cx, cz) => ground.add('box', '#cdb685', cx, -0.52, cz, 1.001, 0.3, 1.001, { m: MAT.sand });

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const c = cells[y][x];
        const cx = x + 0.5; const cz = y + 0.5;
        const seed = y * 131 + x;
        const tile = c.tile === 'item' ? c.under : c.tile; // a thing on the ground: draw the ground first
        switch (tile) {
          case 'grass': case 'flowers': case 'tallgrass': case 'tree': case 'bush': case 'fence': case 'sign': {
            const col0 = c.tile === 'tallgrass' ? '#4fa046' : j(GRASS, x, y);
            const col = def.mood === 'cave' ? darken(col0, 0.55) : col0; // moss in the dark
            ground.add('box', col, cx, -0.06, cz, 1.001, 0.12, 1.001, { jitter: 0.012, m: MAT.grass });
            const near = isWater(x - 1, y) || isWater(x + 1, y) || isWater(x, y - 1) || isWater(x, y + 1);
            if (near) ground.add('box', '#a47e52', cx, -0.3, cz, 1.001, 0.36, 1.001, { m: MAT.sand });
            if (c.tile === 'flowers') addFlowers(props, cx, cz, seed);
            else if (c.tile === 'tallgrass') tufts.push([cx, cz]);
            else if (c.tile === 'tree') addTree(props, cx, cz, seed, x === 0 || y === 0 || x === w - 1 || y === h - 1);
            else if (c.tile === 'bush') addBush(props, cx, cz, seed);
            else if (c.tile === 'fence') addFence(props, cx, cz, T(x - 1, y)?.tile === 'fence', T(x + 1, y)?.tile === 'fence');
            else if (c.tile === 'sign') addSign(props, cx, cz);
            else if (c.tile === 'grass' && hash2(x, y, 7) < 0.4) {
              for (let k = 0; k < 3; k++) {
                const gx = cx + (hash2(x, y, 10 + k) - 0.5) * 0.8; const gz = cz + (hash2(x, y, 20 + k) - 0.5) * 0.8;
                props.add('cone', '#5fb852', gx, 0.06, gz, 0.035, 0.14, 0.035, { rz: (hash2(x, y, 30 + k) - 0.5) * 0.6 });
              }
            }
            break;
          }
          case 'path': {
            ground.add('box', j(PATH, x, y), cx, -0.075, cz, 1.001, 0.13, 1.001, { jitter: 0.008, m: MAT.gravel });
            if (hash2(x, y, 3) < 0.25) props.add('ico0', '#d3b97e', cx + (hash2(x, y, 4) - 0.5) * 0.7, 0.02, cz + (hash2(x, y, 5) - 0.5) * 0.7, 0.07, 0.03, 0.07);
            break;
          }
          case 'water': {
            ground.add('box', '#cdb685', cx, -0.52, cz, 1.001, 0.3, 1.001, { m: MAT.sand });
            waterTiles.push([x, y]);
            break;
          }
          // ---------------- interiors
          case 'floor': case 'rug': case 'mat': case 'labfloor': case 'labmat': {
            const lab = c.tile.startsWith('lab');
            const checker = (x + y) % 2 === 0;
            const col = lab ? '#e9f0f3' : floorCol;
            void checker;
            ground.add('box', col, cx, -0.05, cz, 1.001, 0.1, 1.001, { m: lab ? MAT.tile : MAT.wood });
            if (c.tile === 'rug') addRug(props, cx, cz);
            if (c.tile === 'mat') addMat(props, cx, cz, '#8a5a3a');
            if (c.tile === 'labmat') addMat(props, cx, cz, '#3a9fa0');
            break;
          }
          case 'iwall': case 'iwindow': case 'labwall_i': case 'labwin': {
            const win = c.tile === 'iwindow' || c.tile === 'labwin';
            const south = y === h - 1;
            const hh = south ? 0.5 : 1.9;
            ground.add('box', '#9a8a78', cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.wood });
            props.add('box', wallC, cx, hh / 2, cz, 1.001, hh, 1.001, { m: MAT.plaster });
            if (!south) {
              props.add('box', wallBand, cx, 0.32, cz + 0.015, 1.001, 0.64, 1.0);
              props.add('box', wallBand, cx, hh + 0.04, cz, 1.04, 0.08, 1.04);
              if (win) {
                props.add('box', '#ffffff', cx, 1.18, cz + 0.505, 0.86, 0.86, 0.04);
                glow.add('box', '#9ad7f5', cx, 1.18, cz + 0.527, 0.7, 0.7, 0.01);
                props.add('box', '#ffffff', cx, 1.18, cz + 0.53, 0.05, 0.7, 0.012);
                props.add('box', '#ffffff', cx, 1.18, cz + 0.53, 0.7, 0.05, 0.012);
              }
            } else {
              props.add('box', wallBand, cx, hh + 0.04, cz, 1.04, 0.08, 1.04);
            }
            break;
          }
          case 'bed_head': ground.add('box', '#d9a766', cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.wood }); addBed(props, cx, cz, true); break;
          case 'bed_foot': ground.add('box', '#d9a766', cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.wood }); addBed(props, cx, cz, false); break;
          case 'shelf': ground.add('box', '#d9a766', cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.wood }); addShelf(props, cx, cz - 0.1, seed); break;
          case 'table': ground.add('box', '#d9a766', cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.wood }); addTable(props, cx, cz, x === 6); break;
          case 'plant': ground.add('box', '#d9a766', cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.wood }); addPlant(props, cx, cz); break;
          case 'console': ground.add('box', '#e9f0f3', cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.tile }); addConsole(props, glow, cx, cz); break;
          case 'flasks': ground.add('box', '#e9f0f3', cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.tile }); addFlasks(props, cx, cz, seed); break;
          case 'labtable': ground.add('box', '#e9f0f3', cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.tile }); addLabTable(props, cx, cz); break;
          case 'capsule_erba': case 'capsule_fuoco': case 'capsule_acqua': case 'capsule_empty': {
            ground.add('box', '#e9f0f3', cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.tile });
            const empty = c.tile === 'capsule_empty';
            addCapsule(props, glass, glow, cx, cz, empty ? '#9aa6b0' : CAPSULE_COLOR[c.tile], empty);
            if (!empty) this.addCapsuleCreature(CAPSULE_MON[c.tile], cx, cz);
            break;
          }
          // ---------------- stage 5
          case 'sand': drawSand(ground, cx, cz, x, y); sandDecor(props, cx, cz, x, y); break;
          case 'cavefloor': drawCaveFloor(ground, cx, cz, x, y); caveFloorDecor(props, cx, cz, x, y); break;
          case 'cobble': drawCobble(ground, cx, cz, x, y); break;
          case 'gymfloor': ground.add('box', (x + y) % 2 ? floorCol : darken(floorCol, 0.9), cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.tile }); break;
          case 'rock':
            if (def.indoor) ground.add('box', floorCol, cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.tile });
            else ground.add('box', def.mood === 'cave' ? '#8f8576' : '#62ad52', cx, -0.06, cz, 1.001, 0.12, 1.001, { m: def.mood === 'cave' ? MAT.stone : MAT.grass });
            addRocks(props, cx, cz, seed);
            break;
          case 'cavewall': {
            ground.add('box', '#6e675e', cx, -0.06, cz, 1.001, 0.12, 1.001, { m: MAT.stone });
            // only the walls you can see (next to a floor) are drawn tall: the rest of the rock is flat and cheap
            const open = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]].some(([dx, dy]) => T(x + dx, y + dy) && T(x + dx, y + dy).tile !== 'cavewall');
            if (open) {
              if (addCaveWall(props, cx, cz, seed, def.mood === 'cave' && T(x, y + 1) && !T(x, y + 1).solid)) addLantern(props, glow, cx, cz);
            }
            break;
          }
          case 'crops': addCrops(ground, props, cx, cz, x, y); break;
          case 'bramble':
            ground.add('box', def.indoor ? floorCol : '#62ad52', cx, -0.05, cz, 1.001, 0.1, 1.001, { m: def.indoor ? MAT.tile : MAT.grass });
            addBramble(props, cx, cz, seed);
            break;
          case 'pit': ground.add('box', floorCol, cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.tile }); addPit(props, cx, cz); break;
          case 'gate': case 'gate_open':
            ground.add('box', floorCol, cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.tile });
            addGate(props, glow, cx, cz, tile === 'gate_open');
            break;
          case 'switch': case 'switch_on':
            ground.add('box', floorCol, cx, -0.05, cz, 1.001, 0.1, 1.001, { m: MAT.tile });
            addSwitch(props, glow, cx, cz, tile === 'switch_on');
            break;
          case 'faro_off': case 'faro_on':
            drawCobble(ground, cx, cz, x, y);
            addFaro(props, glow, glass, cx, cz, tile === 'faro_on', c.color || '#ffd34d');
            break;
          case 'mill': {
            ground.add('box', '#62ad52', cx, -0.06, cz, 1.001, 0.12, 1.001, { m: MAT.grass });
            addMillTower(props, cx, cz);
            this.dynamics.add(makeMillBlades(cx, cz));
            break;
          }
          case 'bridge': bed(cx, cz); waterTiles.push([x, y]); addBridge(ground, props, cx, cz, x, y, waterAt); break;
          case 'platform': bed(cx, cz); waterTiles.push([x, y]); addPlatform(ground, cx, cz); break;
          default:
            // the tiles under houses (roof, wall, door, window): grass below the building
            ground.add('box', /^(roof|wall|window|door|lab)/.test(c.tile) ? '#7bd36a' : '#ff00ff', cx, -0.06, cz, 1.001, 0.12, 1.001, { m: MAT.grass });
        }
        if (c.tile === 'item') addItemBall(props, glow, cx, cz);
      }
    }

    // houses
    for (const b of def.buildings || []) addHouse(props, glass, glow, b);

    // side walls of rooms
    if (indoor) {
      const col = wallC;
      props.add('box', col, -0.12, 0.65, h / 2, 0.24, 1.3, h + 0.5);
      props.add('box', col, w + 0.12, 0.65, h / 2, 0.24, 1.3, h + 0.5);
      props.add('box', wallBand, -0.12, 1.34, h / 2, 0.3, 0.08, h + 0.5);
      props.add('box', wallBand, w + 0.12, 1.34, h / 2, 0.3, 0.08, h + 0.5);
    }

    const add = (mesher, mat, cast, receive) => {
      const g = mesher.build();
      if (!g) return;
      const m = new THREE.Mesh(g, mat);
      m.castShadow = cast; m.receiveShadow = receive;
      this.statics.add(m);
    };
    add(ground, this.mats.ground, false, true);
    add(props, this.mats.props, true, true);
    add(glass, this.mats.glass, false, false);
    add(glow, this.mats.glow, false, false);

    // water surface: every corner knows where it is inside its tile and which neighbours are land,
    // so the shader can draw a thin foam line exactly along the shore (even in a narrow stream)
    if (waterTiles.length) {
      const pos = []; const loc = []; const mask = [];
      const isLand = (tx, ty) => { const c = T(tx, ty); return Boolean(c && !c.water && !c.over); };
      for (const [x, y] of waterTiles) {
        const y0 = -0.17;
        let mk = 0;
        [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dy], i) => { if (isLand(x + dx, y + dy)) mk += 1 << i; });
        const q = [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]];
        for (const [u, v] of q) { pos.push(x + u, y0, y + v); loc.push(u, v); mask.push(mk); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('aLoc', new THREE.Float32BufferAttribute(loc, 2));
      g.setAttribute('aMask', new THREE.Float32BufferAttribute(mask, 1));
      const m = new THREE.Mesh(g, this.mats.water);
      m.renderOrder = 1;
      this.statics.add(m);
    }

    // tall grass, drawn with instancing
    if (tufts.length) {
      if (!this.tuftGeo) {
        const parts = tuftGeometry();
        this.tuftGeo = parts;
      }
      const per = 7;
      const geoms = this.tuftGeo.map((g) => g.clone());
      const merged = geoms.length ? Mesher.mergeRaw(geoms) : null;
      const im = new THREE.InstancedMesh(merged, this.mats.tuft, tufts.length * per);
      const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion(); const e = new THREE.Euler();
      const p = new THREE.Vector3(); const s = new THREE.Vector3(); const color = new THREE.Color();
      let n = 0;
      tufts.forEach(([cx, cz], ti) => {
        for (let k = 0; k < per; k++) {
          const ox = (hash2(ti, k, 1) - 0.5) * 0.92; const oz = (hash2(ti, k, 2) - 0.5) * 0.92;
          e.set(0, hash2(ti, k, 3) * 6.28, 0);
          q.setFromEuler(e);
          const sc = 0.8 + hash2(ti, k, 4) * 0.55;
          m4.compose(p.set(cx + ox, 0, cz + oz), q, s.set(sc, sc * (0.9 + hash2(ti, k, 5) * 0.4), sc));
          im.setMatrixAt(n, m4);
          const v = 0.82 + hash2(ti, k, 6) * 0.35;
          im.setColorAt(n, color.setRGB(v, v, v));
          n++;
        }
      });
      im.castShadow = false; im.receiveShadow = false;
      im.userData.keepGeo = false;
      im.frustumCulled = false;
      this.statics.add(im);
    }
    this.fx.group.renderOrder = 10;
  }

  addCapsuleCreature(id, x, z) {
    const sp = SPECIES[id];
    const mat = this.textures.spriteMaterial(id);
    mat.side = THREE.DoubleSide;
    const s = new THREE.Sprite(mat);
    const hgt = 0.56;
    s.center.set(0.5, 0);
    s.userData = { hgt, id, base: 0.34, phase: x * 3 + z };
    s.position.set(x, 0.34, z);
    this.dynamics.add(s);
    void sp;
  }

  // ------------------------------------------------------------------ characters
  lookFor(e, state) {
    if (e.isPlayer) return avatarToLook(state.avatar);
    return LOOKS[e.look] || LOOKS.eroe;
  }

  charFor(e, state) {
    let c = this.chars.get(e);
    if (!c) {
      const root = makeCharacter(this.lookFor(e, state));
      const holder = new THREE.Group();
      holder.add(root);
      const shadow = makeBlobShadow(0.7);
      holder.add(shadow);
      this.dynamics.add(holder);
      c = { holder, root, phase: Math.random() * 6, walk: 0, angle: ANGLE[e.dir] || 0, key: e.isPlayer ? JSON.stringify(state.avatar) : '' };
      this.chars.set(e, c);
    }
    return c;
  }

  // call after the avatar changed (the creator, the menu)
  refreshPlayer() {
    for (const [e, c] of this.chars) {
      if (e.isPlayer) { this.dynamics.remove(c.holder); this.chars.delete(e); }
    }
  }

  // ------------------------------------------------------------------ every frame
  sync(world, state, dt) {
    this.time += dt;
    this.uTime.value = this.time;
    const key = world.mapId;
    const sig = this.signatureOf(world);
    const snap = key !== this.mapKey;
    if (sig !== this.sig) {
      this.sig = sig;
      this.mapKey = key;
      this.chars.clear();
      this.followerObj = null;
      this.build(world);
    }
    this.waterTex.offset.x = (this.time * 0.035) % 1;
    this.waterTex.offset.y = (this.time * 0.02) % 1;

    // people
    const alive = new Set(world.entities());
    for (const [e, c] of this.chars) if (!alive.has(e)) { this.dynamics.remove(c.holder); this.chars.delete(e); }
    for (const e of alive) {
      const c = this.charFor(e, state);
      const x = e.px / TS + 0.5; const z = e.py / TS + 0.5;
      c.holder.position.set(x, 0, z);
      const target = ANGLE[e.dir] ?? 0;
      let d = target - c.angle;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      c.angle += d * Math.min(1, dt * 16);
      c.root.rotation.y = c.angle;
      const moving = e.moving ? 1 : 0;
      c.walk += (moving - c.walk) * Math.min(1, dt * 14);
      c.phase += dt * (e.dur && e.dur < 0.2 ? 17 : 11) * (0.2 + c.walk * 0.8);
      poseCharacter(c.root, c.phase, c.walk, this.time);
    }

    this.syncProps(world);
    for (const o of this.dynamics.children) if (o.userData.spin) o.rotation.z += o.userData.spin * dt;
    this.syncFollower(world, dt);
    this.syncEffects(world);
    this.fx.update(dt);

    // capsule creatures float a little
    for (const o of this.dynamics.children) {
      if (o.isSprite && o.userData.hgt) {
        o.position.y = o.userData.base + Math.sin(this.time * 2 + o.userData.phase) * 0.025;
        const asp = this.textures.aspect(o.userData.id);
        o.scale.set(o.userData.hgt * asp, o.userData.hgt, 1);
      }
    }

    const p = world.player;
    this.engine.follow(p.px / TS + 0.5, p.py / TS + 0.5, dt, snap);
  }

  // the boulders you can push
  syncProps(world) {
    for (const [p, o] of this.propObjs) {
      if (!world.props.includes(p)) { this.dynamics.remove(o.holder); this.propObjs.delete(p); }
    }
    for (const p of world.props) {
      let o = this.propObjs.get(p);
      if (!o) {
        const holder = makeBoulder(p.tx * 7 + p.ty);
        this.dynamics.add(holder);
        o = { holder, lx: p.px, ly: p.py };
        this.propObjs.set(p, o);
      }
      o.holder.position.set(p.px / TS + 0.5, 0, p.py / TS + 0.5);
      const rock = o.holder.children[0];
      rock.rotation.x += ((p.py - o.ly) / TS) * 2.4;
      rock.rotation.z -= ((p.px - o.lx) / TS) * 2.4;
      o.lx = p.px; o.ly = p.py;
    }
  }

  syncFollower(world, dt) {
    const f = world.follower;
    if (!f.active) {
      if (this.followerObj) { this.dynamics.remove(this.followerObj.holder); this.followerObj = null; }
      return;
    }
    if (!this.followerObj || this.followerObj.id !== f.species) {
      if (this.followerObj) this.dynamics.remove(this.followerObj.holder);
      const holder = new THREE.Group();
      const mat = this.textures.spriteMaterial(f.species);
      mat.side = THREE.DoubleSide;
      const sprite = new THREE.Sprite(mat);
      sprite.center.set(0.5, 0);
      holder.add(sprite);
      const shadow = makeBlobShadow(0.6);
      holder.add(shadow);
      this.dynamics.add(holder);
      this.followerObj = { id: f.species, holder, sprite, shadow, lastSparkle: 0, hearts: 0 };
    }
    const o = this.followerObj;
    const sp = SPECIES[f.species];
    const hgt = creatureHeight(sp);
    const asp = this.textures.aspect(f.species);
    const x = f.px / TS + 0.5; const z = f.py / TS + 0.5;
    let bob = 0; let sq = 1;
    if (f.moving) bob = Math.abs(Math.sin(f.t * Math.PI * 2)) * 0.09;
    else sq = 1 + Math.sin(f.time * 4.5) * 0.018;
    if (f.hop > 0) bob += Math.abs(Math.sin((1 - f.hop / 0.7) * Math.PI * 2)) * 0.4;
    o.holder.position.set(x, 0, z);
    o.holder.visible = f.visible;
    o.sprite.position.y = bob;
    const flip = (sp.volto === 'sinistra' && f.face === 'right') || (sp.volto === 'destra' && f.face === 'left');
    o.sprite.scale.set(hgt * asp, hgt * sq, 1);
    o.sprite.material.map = this.textures.pick(f.species, flip);
    const air = Math.min(1, bob / 0.4);
    o.shadow.scale.set(0.7 * (1 - air * 0.3), 0.7 * (1 - air * 0.3), 1);
    // hearts and sparkles
    for (const hr of f.hearts) {
      if (!this.heartsSeen.has(hr)) {
        this.heartsSeen.add(hr);
        this.fx.spawn('heart', new THREE.Vector3(x + 0.15, hgt + 0.15, z), { vel: new THREE.Vector3(0.1, 0.9, 0), life: 0.95, size0: 0.28, size1: 0.4 });
        this.fx.spawn('heart', new THREE.Vector3(x - 0.18, hgt * 0.8, z), { vel: new THREE.Vector3(-0.12, 0.7, 0), life: 0.85, size0: 0.18, size1: 0.28, delay: 0.12 });
      }
    }
    if (f.sparkle > 0.3 && o.lastSparkle <= 0.3) {
      this.fx.burst('spark', new THREE.Vector3(x, hgt * 0.5, z), 9, { speed: 1.5, up: 1, life: 0.55, size0: 0.22, size1: 0.05, color: 0xfff2a8 });
    }
    o.lastSparkle = f.sparkle;
  }

  syncEffects(world) {
    for (const e of world.effects) {
      if (this.seenEffects.has(e)) continue;
      this.seenEffects.add(e);
      if (e.type === 'dust') {
        const x = e.x / TS + 0.5; const z = e.y / TS + 0.5;
        this.fx.burst('spark', new THREE.Vector3(x, 0.15, z), 12, { speed: 1.3, up: 0.8, life: 0.6, size0: 0.28, size1: 0.06, color: 0xd9d0bd });
      }
      if (e.type === 'grass') {
        const x = e.x / TS + 0.5; const z = e.y / TS + 0.5;
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * 6.28 + Math.random();
          this.fx.spawn('leaf', new THREE.Vector3(x, 0.2, z), {
            vel: new THREE.Vector3(Math.cos(a) * 0.9, 1.5 + Math.random(), Math.sin(a) * 0.9),
            grav: -5, life: 0.55, size0: 0.14, size1: 0.1, color: i % 2 ? 0x7be05e : 0xb6f08a, spin: 6,
          });
        }
      }
    }
  }

  // world position of the player, used by the camera and by effects of other views
  playerPosition(world) {
    const p = world.player;
    return new THREE.Vector3(p.px / TS + 0.5, 0, p.py / TS + 0.5);
  }
}
