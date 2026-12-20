// The first healthy creature of the team follows the player one tile behind.
//
// How it works: every time the player leaves a tile, that tile is put in a queue ("the trail").
// The follower walks the trail, so it always takes the same path as the player, also around
// corners and through doors. It walks and rests with small animations and key C makes it react.
import { TS } from './constants.js';
import { SPECIES } from '../data/creatures.js';

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// What a creature does when you press C. Specific creatures first, then one line per type.
const CRY_BY_ID = {
  pippetal: 'cinguetta dolcemente e agita le sue ali a petalo',
  blossowl: 'socchiude gli occhi e ventaglia le ali con eleganza',
  scintigre: 'fa le fusa e si struscia contro la tua gamba',
  fulmitigre: 'si stira e fa scoccare un piccolo arco elettrico',
  equamare: 'nitrisce allegro e scalpita sul posto',
  cubby: 'si rotola per terra e batte le manine a tempo',
  slowxin: 'sbadiglia e soffia una nuvoletta viola',
  glowgrub: 'fa brillare la coda come una piccola lanterna',
  fuliggio: 'sbatte le ali e solleva una nuvoletta di fuliggine dorata',
  venenotto: 'agita la coda macchiata di giallo',
};
const CRY_BY_TYPE = {
  Normale: 'ti guarda con occhi felici',
  Fuoco: 'sbuffa una nuvoletta di faville',
  Acqua: 'fa schizzare qualche goccia',
  Erba: 'agita le foglie con allegria',
  Elettro: 'crepita di scintille',
  Ghiaccio: 'fa tintinnare cristalli di brina',
  Veleno: 'sbuffa un vapore violaceo',
  Volante: 'batte le ali e cinguetta',
  Psico: 'ti guarda con occhi luminosi',
  Coleottero: 'agita le antenne',
  Roccia: 'batte una zampa sul terreno',
  Drago: 'lancia un verso acuto',
  Buio: 'ti osserva in silenzio, soddisfatto',
  Acciaio: 'fa tintinnare il suo corpo metallico',
  Folletto: 'volteggia lasciando scintille di luce',
  Lotta: 'tira due pugni a vuoto, pieno di grinta',
  Spettro: 'fluttua lasciando una scia di brividi',
};

export function cryText(speciesId, name) {
  const sp = SPECIES[speciesId];
  const what = CRY_BY_ID[speciesId] || CRY_BY_TYPE[sp.tipi[0]] || 'ti guarda';
  return `${name} ${what}!`;
}

export class Follower {
  constructor() {
    this.species = null;
    this.visible = true;
    this.tx = 0; this.ty = 0; this.px = 0; this.py = 0;
    this.moving = false; this.mx = 0; this.my = 0; this.t = 0; this.dur = 0.24;
    this.queue = [];
    this.face = 'left';
    this.time = 0;
    this.hop = 0; // seconds left of the "cry" jump
    this.hearts = [];
    this.sparkle = 0; // seconds left of the appear/disappear sparkle
    this.flipCache = new WeakMap();
  }

  get active() {
    return Boolean(this.species);
  }

  set(speciesId) {
    this.species = speciesId;
  }

  place(tx, ty, face = null) {
    this.tx = tx; this.ty = ty; this.px = tx * TS; this.py = ty * TS;
    this.moving = false; this.queue = [];
    if (face === 'left' || face === 'right') this.face = face;
  }

  // The player is leaving tile (tx, ty) and takes "dur" seconds to walk to the next one.
  trail(tx, ty, dur) {
    if (!this.species) return;
    this.queue.push({ tx, ty, dur });
    if (this.queue.length > 6) this.queue.shift();
  }

  // Makes the creature jump and show a heart. Returns false while it is already doing it.
  cry() {
    if (!this.species || this.hop > 0) return false;
    this.hop = 0.7;
    this.hearts.push({ t: 0 });
    return true;
  }

  // The creature vanishes (an encounter starts) or comes back.
  hide() {
    if (this.visible) { this.visible = false; this.sparkle = 0.35; }
  }

  show() {
    if (!this.visible) { this.visible = true; this.sparkle = 0.35; }
  }

  update(dt) {
    this.time += dt;
    if (this.hop > 0) this.hop = Math.max(0, this.hop - dt);
    if (this.sparkle > 0) this.sparkle = Math.max(0, this.sparkle - dt);
    for (const h of this.hearts) h.t += dt;
    this.hearts = this.hearts.filter((h) => h.t < 1);
    if (!this.species) return;

    let spare = dt;
    for (let guard = 0; guard < 8; guard++) {
      if (!this.moving) {
        const next = this.queue.shift();
        if (!next) return;
        if (next.tx === this.tx && next.ty === this.ty) continue;
        const dx = Math.sign(next.tx - this.tx);
        const dy = Math.sign(next.ty - this.ty);
        if (dx < 0) this.face = 'left';
        if (dx > 0) this.face = 'right';
        this.moving = true;
        this.mx = next.tx; this.my = next.ty; this.t = 0;
        // far behind (the player ran): catch up faster
        this.dur = this.queue.length >= 2 ? next.dur * 0.6 : next.dur;
        void dy;
      }
      this.t += spare / this.dur;
      if (this.t >= 1) {
        spare = (this.t - 1) * this.dur;
        this.tx = this.mx; this.ty = this.my;
        this.px = this.tx * TS; this.py = this.ty * TS;
        this.moving = false;
        continue;
      }
      this.px = (this.tx + (this.mx - this.tx) * this.t) * TS;
      this.py = (this.ty + (this.my - this.ty) * this.t) * TS;
      return;
    }
  }
}

export { DIRS };
