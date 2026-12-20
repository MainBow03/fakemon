// The 3D arena of a battle: the grass field, the two creatures, the team waiting on the side,
// and every animation (attacks of each type, hits, fainting, level up, evolution...).
// It has no rules: BattleScreen tells it what to play. Everything runs on the fixed game clock (tick).
import * as THREE from 'three';
import { surfaceMaterial } from '../render3d/materials.js';
import { Mesher, addTree, addFlowers, makeBlobShadow, hash2 } from '../render3d/models.js';
import { Fx } from '../render3d/fx.js';
import { creatureHeight } from '../render3d/worldview.js';
import { SPECIES } from '../data/creatures.js';
import { Script, ease, lerp } from './script.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SIZE = [2.0, 1.8]; // how big a creature is drawn: yours (near the camera), the opponent's

// How each type looks when it attacks: colours, the shape that flies, the shape of the impact.
const TYPE_FX = {
  Normale: { c: '#ffffff', c2: '#e9e2c8', head: 'star', trail: 'dot', hit: 'star' },
  Fuoco: { c: '#ff8a2a', c2: '#ffd34d', head: 'flame', trail: 'flame', hit: 'flame', add: true },
  Acqua: { c: '#5aa8ff', c2: '#bfe3ff', head: 'drop', trail: 'dot', hit: 'drop' },
  Erba: { c: '#6fd06a', c2: '#bff08a', head: 'leaf', trail: 'leaf', hit: 'leaf' },
  Elettro: { c: '#ffe14a', c2: '#ffffff', head: 'bolt', trail: 'spark', hit: 'bolt', add: true },
  Ghiaccio: { c: '#9fe6f0', c2: '#ffffff', head: 'shard', trail: 'star', hit: 'shard' },
  Veleno: { c: '#b45fd0', c2: '#e0a8f0', head: 'bubble', trail: 'bubble', hit: 'bubble' },
  Terra: { c: '#b8863f', c2: '#8a5f2a', head: 'rock', trail: 'dot', hit: 'rock' },
  Volante: { c: '#eaf5ff', c2: '#b9dcff', head: 'swirl', trail: 'leaf', hit: 'swirl' },
  Psico: { c: '#ff6fa3', c2: '#ffc1d9', head: 'ring', trail: 'ring', hit: 'ring', add: true },
  Coleottero: { c: '#b5c92a', c2: '#e6f06a', head: 'dot', trail: 'dot', hit: 'spark', swarm: true },
  Roccia: { c: '#a89a6a', c2: '#d9cc9a', head: 'rock', trail: 'dot', hit: 'rock', fall: true },
  Drago: { c: '#7a4bff', c2: '#c1a8ff', head: 'flame', trail: 'dot', hit: 'flame', add: true },
  Buio: { c: '#6a4a8a', c2: '#2a1a3a', head: 'dot', trail: 'ring', hit: 'ring' },
  Acciaio: { c: '#c9cfe0', c2: '#ffffff', head: 'shard', trail: 'spark', hit: 'spark' },
  Folletto: { c: '#ff9fd0', c2: '#fff0a8', head: 'star', trail: 'spark', hit: 'star', add: true },
  Lotta: { c: '#ff7a4a', c2: '#ffd9a8', head: 'star', trail: 'spark', hit: 'star', add: true },
  Spettro: { c: '#9b6bff', c2: '#e0ccff', head: 'flame', trail: 'ring', hit: 'ring', add: true },
};

// ------------------------------------------------------------------ one creature on the field
class Actor {
  constructor(view, side, mini = false) {
    this.view = view;
    this.side = side;
    this.mini = mini;
    this.group = new THREE.Group();
    this.sprite = new THREE.Sprite(new THREE.SpriteMaterial());
    this.sprite.center.set(0.5, 0);
    this.shadow = makeBlobShadow(1.5);
    this.group.add(this.shadow, this.sprite);
    this.group.visible = false;
    view.group.add(this.group);
    this.home = V();
    this.id = null;
    this.h = 1;
    this.flip = false;
    this.k = mini ? 0.5 : 1; // size factor
    this.reset();
  }

  reset() {
    this.x = 0; this.y = 0; this.z = 0; // offset from home
    this.sx = 1; this.sy = 1; this.rot = 0;
    this.flash = 0; this.alpha = 1; this.tint = 0;
    this.present = false;
    this.hp = 1;
    this.phase = Math.random() * 6;
    this.mood = 0; // 0 normal, 1 tired (low PS), 2 grey (fainted, on the bench)
    this.group.visible = false;
  }

  set(id) {
    this.id = id;
    const sp = SPECIES[id];
    this.sprite.material = this.view.textures.spriteMaterial(id);
    this.h = creatureHeight(sp) * (this.mini ? 1.15 : SIZE[this.side]);
    this.flip = this.side === 0 ? sp.volto === 'sinistra' : sp.volto === 'destra';
  }

  // where the middle of the body is, in the world (for projectiles and hits)
  chest(k = 0.55) {
    return V(this.home.x + this.x, this.home.y + this.y + this.h * this.sy * k, this.home.z + this.z);
  }

  update(dt) {
    if (!this.present) { this.group.visible = false; return; }
    this.group.visible = true;
    this.phase += dt * (this.mood === 1 ? 1.4 : 2.4);
    const tired = this.mood === 1;
    const bob = Math.sin(this.phase) * (tired ? 0.012 : 0.03) * this.h;
    const breathe = 1 + Math.sin(this.phase + 1.2) * (tired ? 0.03 : 0.018) - (tired ? 0.05 : 0);
    const m = this.sprite.material;
    const asp = this.view.textures.aspect(this.id);
    const sx = this.sx * (tired ? 1.03 : 1);
    this.sprite.scale.set(this.h * asp * sx, this.h * this.sy * breathe, 1);
    m.map = this.view.textures.pick(this.id, this.flip);
    this.group.position.set(this.home.x + this.x, this.home.y + this.y + bob, this.home.z + this.z);
    m.rotation = this.rot;
    m.opacity = this.alpha;
    const f = 1 + this.flash * 3;
    const g = this.mood === 2 ? 0.45 : 1;
    m.color.setRGB(f * g, f * g, f * g);
    const lift = clamp(this.y / 1.2, 0, 1);
    this.shadow.position.set(0, 0.03 - this.y - bob, 0);
    const ss = this.h * (this.mini ? 1.1 : 0.95) * (1 - lift * 0.35) * clamp(this.sy, 0.2, 1.2);
    this.shadow.scale.set(ss, ss, 1);
    this.shadow.material.opacity = this.alpha * (1 - lift * 0.4);
  }
}

export class BattleView {
  constructor(engine, textures) {
    this.engine = engine;
    this.textures = textures;
    this.group = new THREE.Group();
    this.group.visible = false;
    engine.scene.add(this.group);
    this.fx = new Fx(this.group);
    this.time = 0;
    this.dt = 1 / 60;
    this.scripts = [];
    this.intro = 1; // 1 = camera still sweeping in, 0 = settled
    this.frame = { h: 1, cy: 0.5 };
    this.actors = [new Actor(this, 0), new Actor(this, 1)];
    this.bench = [];
    this.arena = new THREE.Group();
    this.group.add(this.arena);
    this.buildArena();
    this.lowTimer = [0, 0];
  }

  get me() { return this.actors[0]; }
  get foe() { return this.actors[1]; }

  // ---------------------------------------------------------------- the field
  buildArena() {
    const ground = new Mesher(); const props = new Mesher();
    ground.add('cyl', '#79cf68', 0, -0.3, 0, 70, 0.6, 70);
    for (let i = 0; i < 46; i++) {
      const a = hash2(i, 3, 1) * 6.283; const r = 3 + hash2(i, 5, 2) * 34;
      const x = Math.cos(a) * r; const z = Math.sin(a) * r - 6;
      const rad = 1.4 + hash2(i, 7, 3) * 3.2;
      ground.add('cyl', i % 2 ? '#6bbf5b' : '#86d874', x, 0.0 + (i % 5) * 0.002, z, rad, 0.02, rad, { flat: false });
    }
    // the two platforms (your side is sand, the opponent's is a bit of meadow)
    props.add('cyl', '#e6d7a8', -2.3, 0.04, 1.7, 1.55, 0.14, 1.55, { flat: false });
    props.add('cyl', '#d8c48f', -2.3, 0.12, 1.7, 1.25, 0.02, 1.25, { flat: false });
    props.add('cyl', '#e6d7a8', 2.4, 0.04, -2.0, 1.8, 0.14, 1.8, { flat: false });
    props.add('cyl', '#d8c48f', 2.4, 0.12, -2.0, 1.45, 0.02, 1.45, { flat: false });
    // tufts of tall grass around the opponent
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.283 + 0.2;
      const r = 1.95 + hash2(i, 9, 4) * 0.3;
      const x = 2.4 + Math.cos(a) * r; const z = -2.0 + Math.sin(a) * r * 0.9;
      const col = ['#3fa14e', '#4db35a', '#5cc063'][i % 3];
      for (let j = 0; j < 3; j++) props.add('cone', col, x + (j - 1) * 0.14, 0.3, z + (j % 2) * 0.1, 0.09, 0.7 + hash2(i, j, 5) * 0.3, 0.09, { rz: (j - 1) * 0.25 });
    }
    // trees all around, none in front of the camera
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 6.283 + hash2(i, 1, 6) * 0.2;
      const r = 9 + hash2(i, 2, 7) * 7;
      const x = Math.cos(a) * r + 0.5; const z = Math.sin(a) * r - 3;
      if (z > 3.5 && Math.abs(x) < 9) continue;
      addTree(props, x, z, i, hash2(i, 4, 8) > 0.5);
    }
    for (let i = 0; i < 12; i++) addFlowers(props, -5 + i * 0.95, 4 + (i % 3) * 0.6, 40 + i);
    for (let i = 0; i < 9; i++) addFlowers(props, -7 + i * 1.8, -6 - (i % 3), 70 + i);
    // far hills and clouds
    props.add('half', '#6dbb5a', -12, -0.6, -24, 11, 6, 8, { flat: false });
    props.add('half', '#5aa84e', 6, -0.6, -27, 15, 8, 9, { flat: false });
    props.add('half', '#7ccb66', 22, -0.6, -22, 9, 5, 7, { flat: false });
    props.add('half', '#62b055', -28, -0.6, -18, 10, 6, 7, { flat: false });
    for (let i = 0; i < 7; i++) {
      const x = -26 + i * 9 + hash2(i, 1, 9) * 4; const y = 11 + hash2(i, 2, 9) * 5; const z = -30 + hash2(i, 3, 9) * 6;
      props.add('ico', '#ffffff', x, y, z, 2.4, 1.0, 1.5, { jitter: 0.02 });
      props.add('ico', '#f6fbff', x + 1.8, y - 0.3, z + 0.3, 1.8, 0.8, 1.2, { jitter: 0.02 });
      props.add('ico', '#f6fbff', x - 1.8, y - 0.4, z - 0.2, 1.6, 0.7, 1.1, { jitter: 0.02 });
    }
    const mat = surfaceMaterial({ roughness: 0.9 });
    const g = new THREE.Mesh(ground.build(), mat); g.receiveShadow = true;
    const p = new THREE.Mesh(props.build(), mat); p.castShadow = true; p.receiveShadow = true;
    this.arena.add(g, p);
  }

  show(v) {
    this.group.visible = v;
    if (v) {
      this.engine.setEnvironment(false, 20, 20);
      this.engine.scene.fog = new THREE.Fog(0xcfeafa, 34, 78);
      this.engine.renderer.setClearColor(0xbfe6fa);
    } else {
      this.fx.clear();
    }
  }

  // ---------------------------------------------------------------- setting up a battle
  begin({ player, foe, team = [] }) {
    this.scripts = [];
    this.fx.clear();
    this.intro = 1;
    this.introT = 0;
    this.actors.forEach((a) => a.reset());
    this.me.set(player.specie);
    this.foe.set(foe.specie);
    this.me.hp = player.ps / player.stats.ps;
    this.foe.hp = foe.ps / foe.stats.ps;
    this.layout();
    this.setBench(team, player);
  }

  // The rest of your team waits on the left, small, and reacts to the fight.
  setBench(team, active) {
    this.bench.forEach((b) => this.group.remove(b.group));
    this.bench = [];
    const others = team.filter((c) => c !== active);
    others.forEach((c, i) => {
      const b = new Actor(this, 0, true);
      b.set(c.specie);
      b.uid = c.uid;
      b.slot = i;
      b.present = true;
      b.mood = c.ps <= 0 ? 2 : 0;
      b.phase = i * 1.3;
      this.bench.push(b);
    });
    this.layout();
  }

  // Positions depend on the screen shape: wide screens spread the two sides out, tall ones bring them closer.
  layout() {
    const W = this.engine.canvas.clientWidth || innerWidth; const H = this.engine.canvas.clientHeight || innerHeight;
    const aspect = W / H;
    const wide = clamp((aspect - 0.5) / 1.1, 0, 1);
    this.wide = wide;
    const sp = lerp(0.55, 1, wide); const dz = lerp(1.3, 1, wide);
    this.me.home.set(-2.3 * sp, 0.12, 1.7 * dz);
    this.foe.home.set(2.4 * sp, 0.12, -2.0 * dz);
    this.bench.forEach((b, i) => {
      b.home.set(this.me.home.x - 1.55 * sp - (i % 3) * 0.5 * sp, 0.05, this.me.home.z - 1.0 - Math.floor(i / 3) * 1.0 + (i % 3) * 0.35);
      b.flip = SPECIES[b.id].volto === 'sinistra';
    });
  }

  setFrame(h, cy) {
    this.frameTarget = { h, cy };
    if (!this.frameSet) { this.frame.h = h; this.frame.cy = cy; this.frameSet = true; }
  }

  // ---------------------------------------------------------------- every tick
  spawn(genFn) {
    const s = new Script(genFn.call(this));
    this.scripts.push(s);
    return s;
  }

  tick(dt) {
    this.dt = dt;
    this.time += dt;
    for (const s of this.scripts) s.tick(dt);
    this.scripts = this.scripts.filter((s) => !s.done);
    for (const a of this.actors) {
      a.mood = a.present && a.hp > 0 && a.hp <= 0.25 ? 1 : (a.mood === 2 ? 2 : 0);
      a.update(dt);
    }
    for (const b of this.bench) b.update(dt);
    // a drop of sweat now and then when a creature is nearly out of PS
    this.actors.forEach((a, i) => {
      if (a.mood === 1) {
        this.lowTimer[i] -= dt;
        if (this.lowTimer[i] <= 0) {
          this.lowTimer[i] = 1.6;
          const p = a.chest(0.95); p.x += (a.flip ? -1 : 1) * a.h * 0.25;
          this.fx.spawn('sweat', p, { life: 0.9, size0: 0.22, size1: 0.2, vel: V(0.1, -0.3, 0), grav: -0.3, color: 0xffffff });
        }
      }
    });
    this.fx.update(dt);
    this.updateCamera(dt);
  }

  updateCamera(dt) {
    const e = this.engine;
    const W = e.canvas.clientWidth || innerWidth; const H = e.canvas.clientHeight || innerHeight;
    const aspect = W / H;
    if (Math.abs(aspect - (this.lastAspect || 0)) > 0.001) { this.lastAspect = aspect; this.layout(); }
    if (this.frameTarget) {
      const f = 1 - Math.exp(-dt * 5); // the menus change height: the camera follows smoothly
      this.frame.h += (this.frameTarget.h - this.frame.h) * f;
      this.frame.cy += (this.frameTarget.cy - this.frame.cy) * f;
    }
    this.introT = Math.min(1.8, (this.introT || 0) + dt);
    const k = ease.inOut(Math.min(1, this.introT / 1.8));
    const fov = 32;
    const tan = Math.tan((fov * Math.PI) / 360);
    const needW = (this.foe.home.x - this.me.home.x) + 3.4 + (this.bench.length ? 1.2 : 0);
    const needH = 4.4;
    const d = Math.max(needW / (2 * tan * aspect), needH / (2 * tan * this.frame.h), 6.8);
    const target = V((this.me.home.x + this.foe.home.x) / 2 - (this.bench.length ? 0.35 : 0), 1.0, (this.me.home.z + this.foe.home.z) / 2 + 0.3);
    const pitch = 0.29 + 0.35 * (1 - k);
    const yaw = (1 - k) * 0.9 + Math.sin(this.time * 0.25) * 0.012;
    const dist = d * (1 + 0.28 * (1 - k));
    const pos = V(target.x + Math.sin(yaw) * Math.cos(pitch) * dist, target.y + Math.sin(pitch) * dist, target.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    e.custom = { fov, pos, target };
    e.screenCenter = [0.5, this.frame.cy];
  }

  // where the head of a creature is on the screen (CSS pixels), to put numbers there
  screenPos(side, k = 1.0) {
    const a = this.actors[side];
    const v = a.chest(k);
    v.project(this.engine.camera);
    const W = this.engine.canvas.clientWidth; const H = this.engine.canvas.clientHeight;
    return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H };
  }

  // ---------------------------------------------------------------- small helpers for animations
  * tw(dur, fn, easing = ease.inOut) {
    let t = 0;
    while (t < dur) {
      t += this.dt;
      fn(easing(Math.min(1, t / dur)));
      yield 'frame';
    }
    fn(1);
  }

  puff(pos, n = 6, color = 0xe8e2cf, size = 0.45) {
    this.fx.burst('dot', pos, n, { color, life: 0.6, size0: size * 0.6, size1: size * 1.5, speed: 0.9, up: 0.5, flat: true, fade: 0.7 });
  }

  // ---------------------------------------------------------------- appearing and leaving
  * introFoe(id) {
    const a = this.foe;
    a.set(id); a.present = true; a.alpha = 1;
    a.x = 6; a.y = 0; a.sy = 1; a.sx = 1;
    yield* this.tw(0.9, (k) => { a.x = 6 * (1 - k); a.y = Math.abs(Math.sin(k * Math.PI * 3)) * 0.35 * (1 - k); }, ease.out);
    a.x = 0; a.y = 0;
    // lands with a squash and a puff of dust
    yield* this.tw(0.18, (k) => { a.sy = 1 - 0.14 * Math.sin(k * Math.PI); a.sx = 1 + 0.1 * Math.sin(k * Math.PI); });
    this.puff(a.chest(0.05), 8);
    this.engine.shake = 0.06;
  }

  * sendFoe(id) {
    const a = this.foe;
    a.set(id); a.present = true; a.alpha = 1; a.x = 0; a.y = 0; a.z = 0; a.sy = 1; a.rot = 0; a.mood = 0;
    yield* this.popIn(a);
  }

  // "Pop": appears from a flash of light
  * popIn(a) {
    a.present = true; a.alpha = 1;
    this.fx.spawn('ring', a.chest(0.4), { color: 0xffffff, life: 0.5, size0: 0.3, size1: 2.4, additive: true, fade: 0.8 });
    this.fx.burst('spark', a.chest(0.5), 12, { color: 0xffffff, life: 0.7, size0: 0.28, size1: 0.05, speed: 2.0, up: 0.8, additive: true });
    yield* this.tw(0.5, (k) => {
      const s = ease.back(k);
      a.sx = Math.max(0.02, s); a.sy = Math.max(0.02, s);
      a.flash = 1 - k;
    }, ease.linear);
    a.sx = 1; a.sy = 1; a.flash = 0;
  }

  * sendPlayer(id, hp = 1) {
    const a = this.me;
    a.set(id); a.hp = hp; a.x = 0; a.y = 0; a.z = 0; a.rot = 0; a.mood = 0;
    yield* this.popIn(a);
    // a small happy hop
    yield* this.hop(a, 0.35, 1);
  }

  * recallPlayer() {
    const a = this.me;
    this.fx.spawn('ring', a.chest(0.4), { color: 0xffffff, life: 0.4, size0: 2.2, size1: 0.2, additive: true, fade: 0.4 });
    yield* this.tw(0.4, (k) => { a.sx = 1 - 0.97 * k; a.sy = 1 - 0.97 * k; a.flash = k; }, ease.in);
    a.present = false; a.sx = 1; a.sy = 1; a.flash = 0;
  }

  * hop(a, height = 0.5, times = 1) {
    for (let i = 0; i < times; i++) {
      yield* this.tw(0.4, (k) => { a.y = Math.sin(k * Math.PI) * height; a.sy = 1 + 0.08 * Math.sin(k * Math.PI); }, ease.linear);
      a.y = 0;
      yield* this.tw(0.12, (k) => { a.sy = 1 - 0.1 * Math.sin(k * Math.PI); a.sx = 1 + 0.07 * Math.sin(k * Math.PI); }, ease.linear);
      a.sx = 1; a.sy = 1;
    }
  }

  // ---------------------------------------------------------------- attacking
  // kind: contatto | distanza | stato. Ends when the attack arrives (or just misses).
  * attack(side, move, { miss = false } = {}) {
    const a = this.actors[side]; const t = this.actors[1 - side];
    const fx = TYPE_FX[move.tipo] || TYPE_FX.Normale;
    const toward = t.home.clone().sub(a.home); toward.y = 0;
    const dist = toward.length(); toward.normalize();
    const dir = side === 0 ? 1 : -1;
    if (move.kind === 'contatto') {
      // lean back, then dash into the target
      yield* this.tw(0.28, (k) => { a.x = -toward.x * 0.35 * k; a.z = -toward.z * 0.35 * k; a.sy = 1 - 0.1 * k; a.sx = 1 + 0.06 * k; }, ease.out);
      const reach = dist - 1.05 * (miss ? -0.6 : 1);
      const from = { x: a.x, z: a.z };
      yield* this.tw(0.17, (k) => { a.x = lerp(from.x, toward.x * reach, k); a.z = lerp(from.z, toward.z * reach, k); a.sy = 1; a.sx = 1; a.y = Math.sin(k * Math.PI) * 0.15; }, ease.in);
      if (miss) this.spawn(function* dodge() { yield* this.dodge(t, side); });
      else this.impact(fx, t.chest(0.5), 1, move);
      this.spawn(function* back() {
        const f = { x: a.x, z: a.z };
        yield* this.tw(0.36, (k) => { a.x = lerp(f.x, 0, k); a.z = lerp(f.z, 0, k); a.y = 0; }, ease.inOut);
      });
      return;
    }
    // ranged: charge up, then send something flying
    const mouth = a.chest(0.62); mouth.x += dir * a.h * 0.25 * (a.flip ? -1 : 1) * 0;
    yield* this.tw(0.12, (k) => { a.sy = 1 - 0.08 * k; }, ease.out);
    const charge = (move.potenza >= 80 ? 0.5 : 0.32);
    this.fx.burst('dot', mouth, 9, { color: new THREE.Color(fx.c2).getHex(), life: charge, size0: 0.14, size1: 0.02, speed: 0.001, up: 0, additive: true });
    for (let i = 0; i < 9; i++) {
      const ang = (i / 9) * 6.283; const r = 0.85;
      const p = mouth.clone().add(V(Math.cos(ang) * r, Math.sin(ang) * r * 0.8, 0));
      const to = mouth.clone().sub(p).multiplyScalar(1 / charge);
      this.fx.spawn('dot', p, { color: new THREE.Color(fx.c).getHex(), life: charge, size0: 0.22, size1: 0.05, vel: to, additive: true, fade: 0.2 });
    }
    yield* this.tw(charge, (k) => { a.sy = 0.92 + 0.12 * k; a.sx = 1 - 0.04 * k; a.x = -toward.x * 0.15 * k; a.z = -toward.z * 0.15 * k; }, ease.linear);
    const start = a.chest(0.62);
    const end = t.chest(0.5);
    if (miss) { end.x += (side === 0 ? 1.6 : -1.6); end.y += 0.9; end.z -= 0.6; this.spawn(function* dodge() { yield* this.dodge(t, side); }); }
    a.sx = 1; a.sy = 1;
    this.spawn(function* back() {
      const f = { x: a.x, z: a.z };
      yield* this.tw(0.3, (k) => { a.x = lerp(f.x, 0, k); a.z = lerp(f.z, 0, k); }, ease.out);
    });
    if (fx.fall) yield* this.rockFall(fx, end, move, miss);
    else yield* this.projectile(fx, start, end, move, miss);
    if (!miss) this.impact(fx, end, move.potenza >= 80 ? 1.4 : 1, move);
  }

  * projectile(fx, start, end, move, miss) {
    const dur = clamp(start.distanceTo(end) / 11, 0.32, 0.62);
    const color = new THREE.Color(fx.c).getHex();
    const color2 = new THREE.Color(fx.c2).getHex();
    const size = move.potenza >= 80 ? 0.8 : 0.58;
    const n = fx.swarm ? 6 : 1;
    const heads = [];
    for (let i = 0; i < n; i++) {
      const spread = fx.swarm ? 1 : 0;
      heads.push({ it: this.fx.spawn(fx.head, start, { color, life: 99, size0: fx.swarm ? 0.22 : size, size1: fx.swarm ? 0.22 : size, additive: fx.add, fade: 0, spin: fx.head === 'swirl' ? 9 : (fx.head === 'ring' ? 0 : 0), rot: fx.head === 'bolt' ? 0.3 : 0 }), off: i * 1.1, spread });
    }
    let t = 0;
    const p = V();
    while (t < dur) {
      t += this.dt;
      const k = Math.min(1, t / dur);
      p.lerpVectors(start, end, ease.in(k) * 0.35 + k * 0.65);
      for (const h of heads) {
        const arc = Math.sin(k * Math.PI) * 0.55 + (h.spread ? Math.sin(t * 22 + h.off) * 0.22 : 0);
        h.it.s.position.set(p.x + (h.spread ? Math.cos(t * 17 + h.off) * 0.2 : 0), p.y + arc, p.z);
        if (fx.head === 'ring') { const s = size * (0.6 + k * 1.1); h.it.s.scale.set(s, s, 1); }
        if (fx.head === 'bolt') h.it.s.material.rotation = Math.sin(t * 50) * 0.5;
      }
      if (fx.trail) {
        this.fx.spawn(fx.trail, heads[0].it.s.position, {
          color: color2, life: 0.32, size0: size * 0.55, size1: 0.02, additive: fx.add, fade: 0.9,
          vel: V((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, 0), spin: fx.trail === 'leaf' ? 6 : 0,
        });
      }
      yield 'frame';
    }
    for (const h of heads) this.fx.kill(h.it);
    void miss;
  }

  * rockFall(fx, end, move, miss) {
    const color = new THREE.Color(fx.c).getHex();
    const n = move.potenza >= 80 ? 6 : 4;
    const stones = [];
    for (let i = 0; i < n; i++) {
      const off = V((i - (n - 1) / 2) * 0.35 + (miss ? 1.8 : 0), 4 + i * 0.5, (i % 2) * 0.2);
      stones.push({ it: this.fx.spawn('rock', end.clone().add(off), { color, life: 99, size0: 0.5, size1: 0.5, fade: 0, spin: 3 }), off, lag: i * 0.07 });
    }
    let t = 0; const dur = 0.5 + n * 0.07;
    while (t < dur) {
      t += this.dt;
      for (const s of stones) {
        const k = clamp((t - s.lag) / 0.5, 0, 1);
        s.it.s.position.set(end.x + s.off.x, end.y + s.off.y * (1 - ease.in(k)) - (k >= 1 ? 0 : 0), end.z + s.off.z);
        if (k >= 1 && !s.hit) { s.hit = true; this.puff(s.it.s.position.clone(), 3, 0xb8a98a, 0.3); this.fx.kill(s.it); }
      }
      yield 'frame';
    }
    stones.forEach((s) => this.fx.kill(s.it));
  }

  impact(fx, pos, power, move) {
    const color = new THREE.Color(fx.c).getHex(); const color2 = new THREE.Color(fx.c2).getHex();
    const n = Math.round(9 * power);
    this.fx.spawn('ring', pos, { color, life: 0.4, size0: 0.3, size1: 1.8 * power, additive: true, fade: 0.8 });
    this.fx.burst(fx.hit, pos, n, { color, life: 0.7, size0: 0.4, size1: 0.1, speed: 2.1 * power, up: 1.0, grav: -2.2, spin: 2, additive: fx.add });
    this.fx.burst('star', pos, 5, { color: color2, life: 0.45, size0: 0.35, size1: 0.1, speed: 1.4, up: 0.6, additive: true });
    void move;
  }

  * dodge(t, attackerSide) {
    const dir = attackerSide === 0 ? 1 : -1;
    yield* this.tw(0.22, (k) => { t.x = dir * 0.9 * k; t.y = Math.sin(k * Math.PI) * 0.35; }, ease.out);
    yield* this.tw(0.3, (k) => { t.x = dir * 0.9 * (1 - k); }, ease.inOut);
    t.x = 0; t.y = 0;
  }

  // a creature using a move that does not hurt (it concentrates)
  * useStatus(side, move) {
    const a = this.actors[side];
    const fx = TYPE_FX[move.tipo] || TYPE_FX.Normale;
    yield* this.tw(0.2, (k) => { a.sy = 1 - 0.1 * k; }, ease.out);
    this.fx.burst('spark', a.chest(0.5), 6, { color: new THREE.Color(fx.c2).getHex(), life: 0.5, size0: 0.25, size1: 0.05, speed: 0.9, up: 0.7, additive: true });
    yield* this.tw(0.22, (k) => { a.sy = 0.9 + 0.14 * Math.sin(k * Math.PI * 0.5) + 0.0 * k; a.y = Math.sin(k * Math.PI) * 0.15; }, ease.out);
    a.sy = 1; a.y = 0;
  }

  // ---------------------------------------------------------------- being hit
  * hit(side, { mult = 1, ratio = 0.2 } = {}) {
    const a = this.actors[side];
    const strong = mult > 1 ? 1.4 : mult < 1 ? 0.5 : 1;
    this.engine.shake = Math.max(this.engine.shake, (0.08 + clamp(ratio, 0, 1) * 0.35) * strong);
    a.flash = 1;
    const dir = side === 0 ? -1 : 1;
    const dur = 0.5 + (mult > 1 ? 0.1 : 0);
    let t = 0;
    while (t < dur) {
      t += this.dt;
      const k = t / dur;
      a.x = Math.sin(t * 55) * 0.16 * strong * (1 - k) + dir * 0.0;
      a.flash = Math.max(0, 1 - t * 7);
      a.alpha = t > 0.15 && Math.floor(t * 18) % 2 === 0 && k < 0.8 ? 0.25 : 1;
      yield 'frame';
    }
    a.x = 0; a.flash = 0; a.alpha = 1;
    this.benchReact(side === 0 ? 'wince' : 'cheer');
  }

  // the team on the side: they cheer when you hit well and wince when you are hit
  benchReact(what) {
    this.bench.forEach((b, i) => {
      if (b.mood === 2) return;
      this.spawn(function* react() {
        yield i * 0.08;
        if (what === 'cheer') {
          yield* this.tw(0.4, (k) => { b.y = Math.sin(k * Math.PI) * 0.35; }, ease.linear);
          b.y = 0;
        } else if (what === 'wince') {
          yield* this.tw(0.3, (k) => { b.sy = 1 - 0.1 * Math.sin(k * Math.PI); b.x = Math.sin(k * 40) * 0.04; }, ease.linear);
          b.sy = 1; b.x = 0;
        } else if (what === 'victory') {
          for (let j = 0; j < 3; j++) { yield* this.tw(0.38, (k) => { b.y = Math.sin(k * Math.PI) * 0.5; }, ease.linear); }
          b.y = 0;
        }
      });
    });
  }

  * faint(side) {
    const a = this.actors[side];
    this.puff(a.chest(0.1), 8, 0xcfc8b0, 0.5);
    yield* this.tw(0.75, (k) => {
      a.sy = Math.max(0.02, 1 - k); a.sx = 1 + 0.25 * k; a.alpha = 1 - Math.max(0, k - 0.55) / 0.45; a.rot = side === 0 ? -0.15 * k : 0.15 * k;
    }, ease.in);
    this.fx.burst('dot', a.chest(0.05), 6, { color: 0xe8e2cf, life: 0.5, size0: 0.3, size1: 0.6, speed: 0.8, up: 0.3, flat: true });
    a.present = false; a.sx = 1; a.sy = 1; a.alpha = 1; a.rot = 0;
    if (side === 0) this.benchReact('wince');
  }

  // ---------------------------------------------------------------- feelings and states
  * stat(side, up) {
    const a = this.actors[side];
    const color = up ? 0x66e08a : 0xff6a5a;
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.4;
      const p = a.chest(up ? 0.1 : 0.95).add(V(x, 0, 0.1));
      this.fx.spawn(up ? 'arrowUp' : 'arrowDown', p, { color, life: 1.0, size0: 0.32, size1: 0.28, vel: V(0, up ? 1.3 : -1.1, 0), delay: i * 0.1, fade: 0.5 });
    }
    this.fx.spawn('ring', a.chest(0.45), { color, life: 0.7, size0: 0.4, size1: 2.0, additive: true, fade: 0.7 });
    yield* this.tw(0.55, (k) => { a.tint = k; a.sy = 1 + (up ? 0.06 : -0.06) * Math.sin(k * Math.PI); }, ease.linear);
    a.sy = 1;
    yield 0.35;
  }

  * heal(side) {
    const a = this.actors[side];
    for (let i = 0; i < 10; i++) {
      const p = a.chest(0.1).add(V((Math.random() - 0.5) * a.h * 0.9, 0, (Math.random() - 0.5) * 0.4));
      this.fx.spawn(i % 3 === 0 ? 'heart' : 'spark', p, { color: i % 3 === 0 ? 0xffffff : 0x8cffa8, life: 1.0, size0: 0.28, size1: 0.15, vel: V(0, 0.9 + Math.random() * 0.5, 0), delay: i * 0.07, additive: i % 3 !== 0, fade: 0.5 });
    }
    yield* this.tw(0.9, (k) => { a.sy = 1 + 0.04 * Math.sin(k * Math.PI * 3); }, ease.linear);
    a.sy = 1;
  }

  * levelUp(side = 0) {
    const a = this.actors[side];
    for (let i = 0; i < 3; i++) this.fx.spawn('ring', a.chest(0.1 + i * 0.25), { color: 0xffd34d, life: 0.8, size0: 0.4, size1: 2.2, additive: true, delay: i * 0.18, fade: 0.7 });
    this.fx.burst('star', a.chest(0.6), 14, { color: 0xffe27a, life: 1.0, size0: 0.4, size1: 0.1, speed: 1.9, up: 1.8, grav: -2.5, spin: 3, additive: true, stagger: 0.02 });
    yield* this.hop(a, 0.55, 2);
  }

  * victory() {
    const a = this.me;
    this.fx.burst('star', a.chest(1.0), 12, { color: 0xffe27a, life: 1.1, size0: 0.4, size1: 0.1, speed: 1.6, up: 2.0, grav: -3, spin: 3, additive: true });
    this.benchReact('victory');
    yield* this.hop(a, 0.65, 3);
  }

  // Runs away to the left, out of the picture.
  * runAway() {
    const a = this.me;
    yield* this.tw(0.7, (k) => { a.x = -7 * k; a.y = Math.abs(Math.sin(k * Math.PI * 5)) * 0.25; }, ease.in);
    a.present = false; a.x = 0; a.y = 0;
  }

  // The evolution: a glow, a flicker between the old and the new, then a burst.
  // Returns true when it ends, false if "cancel()" said yes before the creature changed (the glow fades out).
  * evolve(side, newId, { cancel = null } = {}) {
    const a = this.actors[side];
    const old = a.id;
    for (let i = 0; i < 3; i++) this.fx.spawn('ring', a.chest(0.5), { color: 0xffffff, life: 1.0, size0: 2.8, size1: 0.2, additive: true, delay: i * 0.45, fade: 0.3 });
    // flicker: white silhouette growing faster
    let t = 0; const dur = 2.6; let swapped = false;
    while (t < dur) {
      t += this.dt;
      const k = t / dur;
      a.flash = Math.min(1, k * 1.6);
      const flick = Math.sin(k * k * 60);
      a.sx = a.sy = 1 + 0.08 * flick * k;
      if (!swapped && cancel && t > 0.25 && k < 0.68 && cancel()) {
        const f0 = a.flash;
        yield* this.tw(0.5, (q) => { a.flash = f0 * (1 - q); a.sx = a.sy = 1; }, ease.out);
        a.flash = 0; a.sx = a.sy = 1;
        this.fx.spawn('ring', a.chest(0.5), { color: 0xffffff, life: 0.5, size0: 2.0, size1: 0.3, additive: true, fade: 0.6 });
        return false;
      }
      if (!swapped && k > 0.7) { swapped = true; a.set(newId); }
      if (Math.random() < 0.3) this.fx.spawn('spark', a.chest(0.5).add(V((Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.6, 0.3)), { color: 0xffffff, life: 0.5, size0: 0.3, size1: 0.05, additive: true });
      yield 'frame';
    }
    a.sx = a.sy = 1;
    this.fx.spawn('ring', a.chest(0.5), { color: 0xffffff, life: 0.7, size0: 0.4, size1: 4.0, additive: true, fade: 0.8 });
    this.fx.burst('star', a.chest(0.5), 20, { color: 0xffffff, life: 1.1, size0: 0.45, size1: 0.1, speed: 2.4, up: 1.2, grav: -1.5, spin: 3, additive: true });
    yield* this.tw(0.8, (k) => { a.flash = 1 - k; a.sy = 1 + 0.1 * Math.sin(k * Math.PI); }, ease.out);
    a.flash = 0; a.sy = 1;
    void old;
    return true;
  }

  // ---------------------------------------------------------------- catching
  makeBall(itemId) {
    const strong = itemId === 'sfera_potenziata';
    const R = 0.32;
    const mat = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
    const g = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(strong ? '#3a6fe0' : '#e0475b'));
    const lower = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#f4f1ea'));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 1.0, R * 0.1, 8, 28), mat(strong ? '#ffd34d' : '#2b2b3a'));
    ring.rotation.x = Math.PI / 2;
    const button = new THREE.Mesh(new THREE.SphereGeometry(R * 0.24, 12, 8), mat(strong ? '#fff3b0' : '#ffffff'));
    button.position.set(0, 0, R * 0.99);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(R * 0.1, 8, 6), mat(strong ? '#ffd34d' : '#2b2b3a'));
    cap.position.set(0, 0, R * 1.18);
    g.add(upper, lower, ring, button, cap);
    g.userData.parts = [upper, lower, ring, button, cap];
    return g;
  }

  disposeBall(ball) {
    this.group.remove(ball);
    for (const m of ball.userData.parts) { m.geometry.dispose(); m.material.dispose(); }
  }

  // The throw: the ball flies to the opponent, swallows it, drops, shakes "shakes" times, then clicks (caught)
  // or pops open (it gets out). hooks.onOpen() runs when the creature goes into the ball, hooks.onEscape() when it gets out.
  * catchBall(itemId, shakes, caught, hooks = {}) {
    const foe = this.foe;
    const ball = this.makeBall(itemId);
    this.group.add(ball);
    const start = this.me.chest(0.75);
    const target = foe.chest(0.6);
    ball.position.copy(start);
    // 1. the throw
    yield* this.tw(0.8, (k) => {
      ball.position.lerpVectors(start, target, k);
      ball.position.y += Math.sin(k * Math.PI) * 1.5;
      ball.rotation.z = -k * Math.PI * 7;
    }, ease.linear);
    ball.rotation.z = 0;
    // 2. it opens and the creature is sucked in
    if (hooks.onOpen) hooks.onOpen();
    this.fx.spawn('ring', target, { color: 0xffffff, life: 0.5, size0: 0.4, size1: 2.6, additive: true, fade: 0.8 });
    this.fx.burst('spark', target, 14, { color: 0xffffff, life: 0.7, size0: 0.3, size1: 0.05, speed: 2.0, up: 0.6, additive: true });
    this.engine.shake = Math.max(this.engine.shake, 0.04);
    yield* this.tw(0.55, (k) => {
      foe.sx = Math.max(0.02, 1 - k); foe.sy = Math.max(0.02, 1 - k); foe.flash = Math.min(1, k * 2.6);
      ball.scale.setScalar(1 + 0.25 * Math.sin(k * Math.PI));
      ball.position.y = target.y - k * 0.1;
    }, ease.in);
    foe.present = false; foe.sx = 1; foe.sy = 1; foe.flash = 0;
    ball.scale.setScalar(1);
    // 3. it falls and bounces on the ground
    const from = ball.position.clone();
    const gx = foe.home.x; const gz = foe.home.z; const gy = foe.home.y + 0.29;
    yield* this.tw(0.55, (k) => {
      ball.position.set(lerp(from.x, gx, k), lerp(from.y, gy, ease.bounce(k)), lerp(from.z, gz, k));
      ball.rotation.z = -k * Math.PI * 2;
    }, ease.linear);
    ball.rotation.z = 0;
    yield 0.55;
    // 4. it shakes
    for (let i = 0; i < shakes; i++) {
      yield* this.tw(0.62, (k) => {
        const sw = Math.sin(k * Math.PI * 2) * (1 - 0.2 * k);
        ball.rotation.z = sw * 0.5;
        ball.position.x = gx + sw * 0.05;
      }, ease.linear);
      ball.rotation.z = 0; ball.position.x = gx;
      yield 0.5;
    }
    // 5. the end
    if (caught) {
      yield 0.15;
      this.fx.spawn('ring', ball.position, { color: 0xffe27a, life: 0.7, size0: 0.3, size1: 2.0, additive: true, fade: 0.7 });
      this.fx.burst('star', ball.position, 14, { color: 0xffe27a, life: 1.0, size0: 0.4, size1: 0.1, speed: 1.8, up: 1.6, grav: -2.0, spin: 3, additive: true });
      yield* this.tw(0.4, (k) => { const s = 1 + 0.18 * Math.sin(k * Math.PI); ball.scale.set(s, 1 - 0.1 * Math.sin(k * Math.PI), s); }, ease.linear);
      ball.scale.setScalar(1);
      yield 0.6;
      this.disposeBall(ball);
    } else {
      this.fx.spawn('ring', ball.position, { color: 0xffffff, life: 0.5, size0: 0.3, size1: 2.4, additive: true, fade: 0.8 });
      this.fx.burst('spark', ball.position, 12, { color: 0xffffff, life: 0.6, size0: 0.3, size1: 0.05, speed: 2.0, up: 0.8, additive: true });
      this.disposeBall(ball);
      foe.present = true;
      if (hooks.onEscape) hooks.onEscape();
      yield* this.popIn(foe);
    }
  }
}
