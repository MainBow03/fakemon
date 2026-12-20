// A small kit to draw maps with code: instead of typing every character of a map, you say
// "a rectangle of trees here, a path from this point to that point, 20 flowers somewhere".
// The result is still plain rows of characters (the same format as src/data/maps.js).
import { mulberry32 } from '../systems/constants.js';

export class Grid {
  constructor(w, h, fill = '.', seed = 1) {
    this.w = w; this.h = h;
    this.g = Array.from({ length: h }, () => Array(w).fill(fill));
    this.rand = mulberry32(seed);
  }

  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  get(x, y) { return this.inside(x, y) ? this.g[y][x] : null; }
  set(x, y, c) { if (this.inside(x, y)) this.g[y][x] = c; return this; }

  rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c);
    return this;
  }

  // only the outline of a rectangle
  frame(x, y, w, h, c) {
    for (let i = x; i < x + w; i++) { this.set(i, y, c); this.set(i, y + h - 1, c); }
    for (let j = y; j < y + h; j++) { this.set(x, j, c); this.set(x + w - 1, j, c); }
    return this;
  }

  hline(y, x0, x1, c) { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) this.set(x, y, c); return this; }
  vline(x, y0, y1, c) { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) this.set(x, y, c); return this; }

  // a path through points [[x, y], ...]: straight pieces, first along x then along y, `width` tiles thick
  path(points, c = '=', width = 2) {
    const dot = (x, y) => { for (let a = 0; a < width; a++) for (let b = 0; b < width; b++) this.set(x + a, y + b, c); };
    for (let k = 0; k < points.length - 1; k++) {
      let [x, y] = points[k]; const [tx, ty] = points[k + 1];
      while (x !== tx) { dot(x, y); x += Math.sign(tx - x); }
      while (y !== ty) { dot(x, y); y += Math.sign(ty - y); }
      dot(tx, ty);
    }
    return this;
  }

  // an ellipse (a pond, a clearing)
  blob(cx, cy, rx, ry, c, only = null) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1 && (!only || only.includes(this.get(x, y)))) this.set(x, y, c);
      }
    }
    return this;
  }

  // n random tiles inside a rectangle, replacing only the characters in `on`
  scatter(c, n, { on = '.', x = 0, y = 0, w = this.w, h = this.h } = {}) {
    let tries = n * 30;
    while (n > 0 && tries-- > 0) {
      const px = x + Math.floor(this.rand() * w); const py = y + Math.floor(this.rand() * h);
      if (on.includes(this.get(px, py))) { this.set(px, py, c); n--; }
    }
    return this;
  }

  // fills every `on` tile of a rectangle with probability p
  sprinkle(c, p, { on = '.', x = 0, y = 0, w = this.w, h = this.h } = {}) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (on.includes(this.get(i, j)) && this.rand() < p) this.set(i, j, c);
    return this;
  }

  border(c, t = 1) {
    for (let k = 0; k < t; k++) this.frame(k, k, this.w - 2 * k, this.h - 2 * k, c);
    return this;
  }

  rows() { return this.g.map((r) => r.join('')); }
}

// Everything a trainer needs, in one line. coins grow with the strongest creature.
// flag: tr_<id>  (this is what remembers that you won)
export function trainer(o) {
  const top = Math.max(...(Array.isArray(o.team) ? o.team.map((m) => m.lv) : [10]));
  return {
    id: o.id, name: o.name, look: o.look, x: o.x, y: o.y, dir: o.dir || 'down', ...(o.show ? { show: o.show } : {}),
    trainer: {
      name: o.name, flag: `tr_${o.id}`, coins: o.coins ?? Math.round(top * 14), sight: o.sight ?? 4, team: o.team,
      intro: o.intro, lose: o.lose, after: o.after, ...(o.then ? { then: o.then } : {}), ...(o.leader ? { leader: o.leader } : {}),
    },
  };
}

// A person who only talks.
export function npc(o) {
  return { id: o.id, name: o.name, look: o.look, x: o.x, y: o.y, dir: o.dir || 'down', wander: o.wander || 0, text: o.text, ...(o.show ? { show: o.show } : {}), ...(o.service ? { service: o.service } : {}) };
}

// A row of triggers (a line the player cannot cross without starting the scene)
export const triggerLine = (y, x0, x1, flag, script) => Array.from({ length: x1 - x0 + 1 }, (_, i) => ({ x: x0 + i, y, flag, script }));
export const triggerColumn = (x, y0, y1, flag, script) => Array.from({ length: y1 - y0 + 1 }, (_, i) => ({ x, y: y0 + i, flag, script }));
