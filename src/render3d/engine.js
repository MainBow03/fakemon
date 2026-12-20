// The 3D engine: renderer, camera with a fixed tilt that follows the player, lights, fog.
import * as THREE from 'three';
import { Post } from './post.js';
import { makeDome, makeProbes, DAY, ROOM } from './sky.js';

const PITCH = 0.9; // camera tilt (about 52 degrees)
const FOV = 30;

export class Engine {
  // quality: 'high' | 'medium' | 'off'  (off = plain drawing, no effects)
  constructor(canvas, { shadows = true, quality = 'high' } = {}) {
    this.canvas = canvas;
    this.quality = quality;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: quality === 'off', powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x9fd6f5);
    this.renderer.shadowMap.enabled = shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 220);
    this.time = 0;
    this.indoor = false;
    this.bounds = { w: 20, h: 20 };
    this.rig = { x: 0, z: 0, dist: 13, shiftY: 0, zoom: 1 };
    this.shake = 0;
    this.custom = null; // { fov, pos: Vector3, target: Vector3 } for the stage and the battle: replaces the follow camera
    this.screenCenter = null; // [cx, cy]: where the subject should appear on the screen (0..1), for the stage

    this.post = null;
    if (quality !== 'off') {
      try { this.post = new Post(this.renderer, quality); } catch (e) { console.warn('effects off:', e.message); this.post = null; }
    }
    this.probes = null;
    try { this.probes = makeProbes(this.renderer); } catch (e) { console.warn('no light probes:', e.message); }
    this.dome = makeDome({ ...DAY, sun: 0.9 });
    this.dome.scale.setScalar(150);
    this.scene.add(this.dome);

    this.hemi = new THREE.HemisphereLight(0xdff2ff, 0x7c9a5a, this.probes ? 0.28 : 1.35);
    this.sun = new THREE.DirectionalLight(0xfff0d2, 2.2);
    this.sun.castShadow = shadows;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -13; sc.right = 13; sc.top = 13; sc.bottom = -13; sc.near = 1; sc.far = 60;
    this.sun.shadow.bias = -0.0005;
    this.sun.shadow.normalBias = 0.04;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.resize();
  }

  setEnvironment(indoor, w, h, mood = null) {
    this.indoor = indoor;
    this.bounds = { w, h };
    const p = Boolean(this.probes);
    this.dome.visible = !indoor;
    this.scene.environment = p ? (indoor ? this.probes.room : this.probes.day) : null;
    this.scene.environmentIntensity = indoor ? 0.95 : 1.0;
    if (!indoor && mood === 'cave') {
      // a cave: no sky, dim cool light, warm lamps
      this.dome.visible = false;
      this.scene.environment = p ? this.probes.room : null;
      this.scene.environmentIntensity = 0.55;
      this.renderer.setClearColor(0x15141d);
      this.scene.fog = new THREE.Fog(0x15141d, 12, 34);
      this.hemi.color.set(0xc9c6ff);
      this.hemi.groundColor.set(0x4a4038);
      this.hemi.intensity = p ? 0.2 : 0.9;
      this.sun.color.set(0xffe0b0);
      this.sun.intensity = p ? 1.5 : 1.2;
    } else if (indoor) {
      this.renderer.setClearColor(0x14172a);
      this.scene.fog = null;
      this.hemi.color.set(0xfff4e0);
      this.hemi.groundColor.set(0x9a8a78);
      this.hemi.intensity = p ? 0.18 : 1.5;
      this.sun.color.set(0xfff0d8);
      this.sun.intensity = p ? 1.5 : 1.9;
    } else {
      this.renderer.setClearColor(0xcfe6f6);
      this.scene.fog = new THREE.Fog(0xcfe6f6, 36, 78);
      this.hemi.color.set(0xdff2ff);
      this.hemi.groundColor.set(0x7c9a5a);
      this.hemi.intensity = p ? 0.28 : 1.35;
      this.sun.color.set(0xfff0d2);
      this.sun.intensity = p ? 3.1 : 2.2;
    }
  }

  resize() {
    const w = Math.max(1, this.canvas.clientWidth || window.innerWidth);
    const h = Math.max(1, this.canvas.clientHeight || window.innerHeight);
    const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const pr = Math.min(window.devicePixelRatio || 1, this.post && coarse ? 1.5 : 2);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);
    if (this.post) this.post.setSize(w * pr, h * pr);
    this.camera.aspect = w / h;
    // how many tiles we want to see across the screen: more in landscape, fewer in portrait
    const a = this.camera.aspect;
    const tiles = 8.6 + Math.max(0, Math.min(1, (a - 0.5) / 1.1)) * 6.4;
    const hfov = 2 * Math.atan(Math.tan((FOV * Math.PI) / 360) * a);
    this.rig.dist = Math.max(9.5, Math.min(34, tiles / 2 / Math.tan(hfov / 2)));
    this.camera.updateProjectionMatrix();
  }

  // the part of the ground the camera sees (half width and half depth, in tiles)
  halfView() {
    const d = this.rig.dist * this.rig.zoom;
    const hz = (Math.tan((FOV * Math.PI) / 360) * d) / Math.sin(PITCH) * 0.92;
    const hx = Math.tan((FOV * Math.PI) / 360) * this.camera.aspect * d * 0.98;
    return { hx, hz };
  }

  // Ground seen at a given screen height, measured along z from the point the camera looks at
  // (ny: -1 = bottom edge of the screen, +1 = top edge). Positive = towards the camera (south).
  groundDz(ny) {
    const d = this.rig.dist * this.rig.zoom;
    const cy = Math.sin(PITCH) * d; const cz = Math.cos(PITCH) * d;
    let fy = 0.4 - cy; let fz = -cz;
    const fl = Math.hypot(fy, fz); fy /= fl; fz /= fl;
    const k = Math.tan((FOV * Math.PI) / 360) * ny;
    const ry = fy + -fz * k; const rz = fz + fy * k; // forward + up * k, with up = (-fz, fy) in the (y, z) plane
    if (ry >= -1e-4) return ny > 0 ? -60 : 60;
    return cz + (cy / -ry) * rz;
  }

  // The part of the screen where the player may be seen: not under the buttons of a phone, not under the text bar.
  safeBand() {
    const H = Math.max(1, this.canvas.clientHeight || window.innerHeight);
    const touch = typeof document !== 'undefined' && document.body.classList.contains('touch');
    const bottom = (touch ? Math.min(190, 0.34 * H) / H : 0) + 0.11; // fraction of the height, from the bottom
    return { low: -1 + 2 * bottom, high: 0.74 };
  }

  // Moves the camera towards (x, z). snap = jump there at once (a new map).
  follow(x, z, dt, snap = false) {
    const { hx } = this.halfView();
    const { w, h } = this.bounds;
    const m = this.indoor ? 0.6 : 1.2;
    const clamp = (v, size, half) => (size + 2 * m <= half * 2 ? size / 2 : Math.max(half - m, Math.min(size + m - half, v)));
    const tx = clamp(x, w, hx);
    // vertical: stop at the edge of the map (what the camera really sees, which is deeper in the distance than near us)...
    const south = this.groundDz(-1); const north = this.groundDz(1);
    let tz;
    if (h + 2 * m <= south - north) tz = h / 2;
    else tz = Math.max(-m - north, Math.min(h + m - south, z + this.rig.shiftY));
    // ...but never so far that the player slips off the bottom of the screen, or under the buttons
    const band = this.safeBand();
    tz = Math.min(Math.max(tz, z - this.groundDz(band.low)), z - this.groundDz(band.high));
    const k = snap ? 1 : 1 - Math.exp(-dt * 7);
    this.rig.x += (tx - this.rig.x) * k;
    this.rig.z += (tz - this.rig.z) * k;
  }

  apply(dt) {
    this.time += dt;
    if (this.custom) {
      const c = this.custom;
      if (this.camera.fov !== c.fov) { this.camera.fov = c.fov; this.camera.updateProjectionMatrix(); }
      const sx = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
      const sy = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
      this.shake = Math.max(0, this.shake - dt * 1.8);
      this.camera.position.set(c.pos.x + sx, c.pos.y + sy, c.pos.z);
      this.camera.lookAt(c.target.x + sx, c.target.y + sy, c.target.z);
      const W = this.canvas.clientWidth || window.innerWidth; const H = this.canvas.clientHeight || window.innerHeight;
      if (this.screenCenter) {
        const [cx, cy] = this.screenCenter;
        this.camera.setViewOffset(W, H, (0.5 - cx) * W, (0.5 - cy) * H, W, H);
      } else this.camera.clearViewOffset();
      this.sun.position.set(c.target.x - 6, 14, c.target.z + 8);
      this.sun.target.position.copy(c.target);
      this.sun.target.updateMatrixWorld();
      return;
    }
    if (this.camera.fov !== FOV) { this.camera.fov = FOV; this.camera.updateProjectionMatrix(); }
    this.camera.clearViewOffset();
    const r = this.rig;
    const d = r.dist * r.zoom;
    const sx = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const sy = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    this.shake = Math.max(0, this.shake - dt * 1.8);
    this.camera.position.set(r.x + sx, Math.sin(PITCH) * d + sy, r.z + Math.cos(PITCH) * d);
    this.camera.lookAt(r.x + sx, 0.4, r.z);
    this.sun.position.set(r.x - 7, 15, r.z + 8);
    this.sun.target.position.set(r.x, 0, r.z);
    this.sun.target.updateMatrixWorld();
  }

  render() {
    this.dome.position.copy(this.camera.position);
    if (this.post && this.post.rt) this.post.render(this.scene, this.camera, this.time);
    else this.renderer.render(this.scene, this.camera);
  }
}
