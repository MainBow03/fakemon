// The little stage where your character turns around while you design it.
import * as THREE from 'three';
import { surfaceMaterial } from './materials.js';
import { Mesher, addTree, addFlowers, makeBlobShadow } from './models.js';
import { makeCharacter, poseCharacter } from './character.js';

export class StageView {
  constructor(engine) {
    this.engine = engine;
    this.group = new THREE.Group();
    this.group.visible = false;
    engine.scene.add(this.group);
    this.dist = 4.6;
    this.height = 0.8;
    this.angle = 0;
    this.spin = true;
    this.time = 0;
    this.walkAmount = 0;
    this.holder = new THREE.Group();
    this.group.add(this.holder);
    this.character = null;

    const ground = new Mesher(); const props = new Mesher();
    ground.add('cyl', '#79cf68', 0, -0.2, 0, 9, 0.4, 9);
    ground.add('cyl', '#6bbf5b', 0, -0.2, 0, 8.4, 0.41, 8.4);
    // round platform
    props.add('cyl', '#e8d9b0', 0, 0.04, 0, 1.45, 0.16, 1.45, { flat: false });
    props.add('cyl', '#3a9fa0', 0, 0.125, 0, 1.2, 0.02, 1.2, { flat: false });
    props.add('torus', '#f2c744', 0, 0.135, 0, 1.2, 1.2, 1.2, { rx: Math.PI / 2, flat: false });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = 3.2 + (i % 3) * 1.1;
      const x = Math.cos(a) * r; const z = Math.sin(a) * r - 1;
      if (z > 1.2 && Math.abs(x) < 3.2) continue; // keep the front clear
      if (i % 2) addTree(props, x * 1.1, z - 1.6, i, true); else addFlowers(props, x, z, i);
    }
    for (let i = 0; i < 9; i++) addFlowers(props, -3 + i * 0.75, 2.3 + (i % 3) * 0.5, 50 + i);
    const gm = ground.build(); const pm = props.build();
    const mat = surfaceMaterial({ roughness: 0.9 });
    const g = new THREE.Mesh(gm, mat); g.receiveShadow = true;
    const p = new THREE.Mesh(pm, mat); p.castShadow = true; p.receiveShadow = true;
    this.group.add(g, p);
    this.shadow = makeBlobShadow(1.1);
    this.shadow.position.y = 0.155;
    this.holder.add(this.shadow);
    this.holder.position.y = 0.14;
  }

  show(v) {
    this.group.visible = v;
    if (v) {
      this.engine.setEnvironment(false, 20, 20);
      this.engine.scene.fog = null;
      this.engine.renderer.setClearColor(0xbfe6fa);
    }
  }

  setLook(look) {
    if (this.character) this.holder.remove(this.character);
    this.character = makeCharacter(look);
    this.character.scale.setScalar(1.27);
    this.holder.add(this.character);
  }

  // where on the screen the character should stand (0..1), and how far the camera is
  layout(cx, cy, dist) {
    this.engine.screenCenter = [cx, cy];
    this.dist = dist;
  }

  update(dt) {
    this.time += dt;
    if (this.spin) this.angle += dt * 0.7;
    if (this.character) {
      this.character.rotation.y = this.angle;
      poseCharacter(this.character, this.time * 5, this.walkAmount, this.time);
    }
    this.engine.custom = {
      fov: 30,
      pos: new THREE.Vector3(0, this.height + 0.5 + this.dist * 0.03, this.dist),
      target: new THREE.Vector3(0, this.height, 0),
    };
  }
}
