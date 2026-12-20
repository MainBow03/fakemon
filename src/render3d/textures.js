// Creature pictures as textures. The HD cut-outs live in assets/custom/<id>.webp.
// While a picture loads, a soft grey blob stands in, so nothing ever pops in as a black box.
import * as THREE from 'three';
import { SPECIES } from '../data/creatures.js';
import { TYPES } from '../data/types.js';

function blobTexture(color) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 70, 6, 64, 64, 54);
  grd.addColorStop(0, color);
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.beginPath();
  g.ellipse(64, 70, 50, 44, 0, 0, Math.PI * 2);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class CreatureTextures {
  constructor() {
    this.loader = new THREE.TextureLoader();
    this.entries = {};
    this.pending = 0;
  }

  entry(id) {
    let e = this.entries[id];
    if (e) return e;
    const sp = SPECIES[id];
    const color = sp ? (TYPES[sp.tipi[0]] || TYPES.Normale).color : '#cccccc';
    e = { id, tex: blobTexture(color), aspect: 1, ready: false, materials: [] };
    this.entries[id] = e;
    if (sp) {
      this.pending++;
      this.loader.load(sp.immagine, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        e.tex = tex;
        // A Sprite ignores a negative scale, so a mirrored picture is a second texture with its u axis reversed.
        e.texFlip = tex.clone();
        e.texFlip.repeat.x = -1;
        e.texFlip.offset.x = 1;
        e.texFlip.needsUpdate = true;
        e.aspect = tex.image.width / tex.image.height;
        e.ready = true;
        for (const m of e.materials) { m.map = tex; m.needsUpdate = true; }
        this.pending--;
      }, undefined, () => { this.pending--; });
    }
    return e;
  }

  // A sprite material that follows the picture (blob first, HD picture when it has loaded).
  spriteMaterial(id) {
    const e = this.entry(id);
    const m = new THREE.SpriteMaterial({ map: e.tex, transparent: true, alphaTest: 0.06, depthWrite: true, fog: true });
    e.materials.push(m);
    return m;
  }

  // The picture to draw: the original, or its mirror image.
  pick(id, flip) {
    const e = this.entry(id);
    return flip && e.texFlip ? e.texFlip : e.tex;
  }

  aspect(id) {
    return this.entry(id).aspect;
  }

  preload(ids) {
    ids.forEach((id) => this.entry(id));
  }

  settled() {
    return this.pending === 0;
  }
}
