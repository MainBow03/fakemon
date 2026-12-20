// The overworld: loads a map, moves the player and the villagers tile by tile,
// handles collisions and doors/warps. It draws nothing: the 3D view (src/render3d) reads its data.
import { TS, mulberry32 } from './constants.js';
import { LEGEND, MAPS } from '../data/maps.js';
import { Follower } from './follower.js';

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };
const NAMES = Object.keys(DIRS);

const WALK_TIME = 0.24; // seconds per tile
const RUN_TIME = 0.13;
const NPC_TIME = 0.42;
const TURN_TIME = 0.09; // standing still, tap a direction: first only turn

const val = (v, st) => (typeof v === 'function' ? v(st) : v);

// A warp can ask for something: 'team' (you must have a creature) or 'flag:name' (something must have happened).
export function warpOpen(w, state) {
  if (!w.requires) return true;
  if (w.requires === 'team') return state.team.length > 0;
  if (w.requires.startsWith('flag:')) return Boolean(state.flags[w.requires.slice(5)]);
  return true;
}

const hash = (x, y) => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0);
};

// ---------------------------------------------------------------- map compiling
export function compileMap(id) {
  const def = MAPS[id];
  if (!def) throw new Error(`Mappa sconosciuta: "${id}"`);
  const h = def.rows.length;
  const w = def.rows[0].length;
  const cells = [];
  def.rows.forEach((row, y) => {
    if (row.length !== w) {
      throw new Error(`Mappa "${id}": la riga ${y} è lunga ${row.length} invece di ${w}`);
    }
    cells[y] = [];
    for (let x = 0; x < w; x++) {
      const L = LEGEND[row[x]];
      if (!L) throw new Error(`Mappa "${id}": carattere "${row[x]}" sconosciuto alla riga ${y}, colonna ${x}`);
      cells[y][x] = {
        tile: L.tile,
        variant: L.variants ? hash(x, y) % L.variants : 0,
        solid: Boolean(L.solid),
        tall: Boolean(L.tall),
        grassy: Boolean(L.grassy),
        edge: L.edge || null,
        water: L.tile === 'water',
        over: Boolean(L.over), // walkable tile drawn over the water (bridge, platform)
        pit: Boolean(L.pit), // a hole: a boulder can fall into it
        dyn: Boolean(L.dyn), // a tile that changes during the game (gate, switch, Faro, pit)
        warp: null,
        text: null,
        action: null,
        trigger: null,
      };
    }
  });

  // Houses
  for (const b of def.buildings || []) {
    const pal = b.roof;
    for (let i = 0; i < b.w; i++) {
      const part = i === 0 ? 'l' : i === b.w - 1 ? 'r' : 'm';
      const x = b.x + i;
      const set = (dy, tile, solid = true) => {
        cells[b.y + dy][x] = {
          tile, variant: 0, solid, tall: false, grassy: false, edge: null, water: false, over: false, pit: false, dyn: false,
          warp: null, text: null, action: null, trigger: null,
        };
      };
      set(0, `roof${pal}_t${part}`);
      set(1, `roof${pal}_b${part}`);
      const lab = b.wall === 'lab';
      if (i === b.door) {
        set(2, lab ? 'labdoor' : b.locked ? 'doorLocked' : 'door', Boolean(b.locked));
        if (b.locked) cells[b.y + 2][x].text = b.lockedText || 'Chiuso.';
      } else if ((b.windows || []).includes(i)) {
        set(2, lab ? 'labwindow' : 'window');
      } else {
        set(2, lab ? 'labwall' : 'wall');
      }
    }
  }

  // Warps, signs, other things you can read
  for (const wp of def.warps || []) cells[wp.y][wp.x].warp = wp;
  for (const s of def.signs || []) cells[s.y][s.x].text = s.text;
  for (const s of def.interacts || []) {
    if (s.action) cells[s.y][s.x].action = s;
    else cells[s.y][s.x].text = s.text;
  }
  // Triggers start a little scene when the player steps on the tile (see main.js)
  for (const t of def.triggers || []) cells[t.y][t.x].trigger = t;

  const dynCells = [];
  cells.forEach((row) => row.forEach((c) => { if (c.dyn) dynCells.push(c); }));
  return { id, name: def.name, banner: def.banner !== false, w, h, cells, def, dynCells };
}

// ---------------------------------------------------------------- entities
function makeEntity(def, isPlayer = false) {
  return {
    id: def.id || 'player',
    name: def.name || null,
    look: def.look || 'eroe',
    tx: def.x, ty: def.y,
    px: def.x * TS, py: def.y * TS,
    dir: def.dir || 'down',
    moving: false, mx: def.x, my: def.y, t: 0, dur: WALK_TIME,
    parity: 0,
    text: def.text || null,
    gift: def.gift || null, // { flag, items, text }: something this person gives you once
    service: def.service || null, // 'cura' | 'negozio': parla e si apre il servizio (vedi main.js)
    trainer: def.trainer || null, // un allenatore: { name, flag, coins, team, intro, after, sight }
    wander: def.wander || 0,
    home: { x: def.x, y: def.y },
    wait: 1 + Math.random() * 2,
    turnTimer: 0,
    isPlayer,
  };
}

export class World {
  constructor({ state, seed = 12345 }) {
    this.state = state;
    this.follower = new Follower();
    this.pendingBlock = null; // { text, push }: a warp that is closed until the team is not empty
    this.pendingTrigger = null;
    this.pendingTrainer = null; // an opponent has seen the player
    this.pendingEncounter = null; // set by the game when a wild creature appears
    this.rand = mulberry32(seed);
    this.compiled = {};
    this.time = 0;
    this.effects = [];
    this.pendingWarp = null;
    this.grassSteps = 0;
    this.onGrassStep = null; // later: wild creature encounters hook in here
    this.map = null;
    this.player = null;
    this.npcs = [];
    this.props = []; // boulders you can push
    this.returnTo = null; // where the door of a building leads back to (set when you go inside)
  }

  // ------------------------------------------------------------ loading
  load(id, x, y, dir = 'down') {
    // going through the door of a building: remember the way out (the same house plan can stand in any town)
    if (this.map && this.player && !this.map.def.indoor && MAPS[id] && MAPS[id].indoor) {
      this.returnTo = { map: this.mapId, x: this.player.tx, y: this.player.ty + 1, dir: 'down' };
    }
    // a map with boulders is built again every time: the puzzle starts from the beginning
    if (MAPS[id] && MAPS[id].props) delete this.compiled[id];
    this.compiled[id] ||= compileMap(id);
    this.map = this.compiled[id];
    this.mapId = id;
    this.props = (this.map.def.props || []).map((p, i) => ({
      id: `${p.kind || 'boulder'}${i}`, kind: p.kind || 'boulder', tx: p.x, ty: p.y, px: p.x * TS, py: p.y * TS,
      moving: false, mx: p.x, my: p.y, t: 0, dur: WALK_TIME, parity: 0, fill: false,
    }));
    this.applyDynamic();
    if (this.map.def.adapt) this.map.def.adapt(this.map.cells, this.state);
    this.npcs = (this.map.def.npcs || []).filter((n) => !n.show || n.show(this.state)).map((n) => makeEntity(n));
    const keepLook = this.player ? this.player.look : 'eroe';
    this.player = makeEntity({ x, y, dir, look: keepLook }, true);
    this.pendingWarp = null;
    this.pendingBlock = null;
    this.pendingTrigger = null;
    this.pendingTrainer = null;
    this.pendingEncounter = null;
    this.effects = [];
    this.placeFollower(x, y, dir);
  }

  // Gates, switches and Fari change with what has happened (flags): called every time the map loads or is refreshed.
  applyDynamic() {
    const { cells, def } = this.map;
    const st = this.state;
    const dyn = (c) => { if (!c.dyn) { c.dyn = true; this.map.dynCells.push(c); } return c; };
    for (const g of def.gates || []) {
      const open = Boolean(st.flags[`gate_${g.group}`]);
      const c = dyn(cells[g.y][g.x]);
      c.tile = open ? 'gate_open' : 'gate'; c.solid = !open;
    }
    for (const sw of def.switches || []) {
      const on = Boolean(st.flags[`gate_${sw.group}`]);
      const c = dyn(cells[sw.y][sw.x]);
      c.tile = on ? 'switch_on' : 'switch'; c.solid = true;
      c.action = { action: 'switch', group: sw.group, label: sw.label };
    }
    for (const f of def.faros || []) {
      const on = Boolean(st.flags[f.flag]);
      const c = dyn(cells[f.y][f.x]);
      c.tile = on ? 'faro_on' : 'faro_off'; c.solid = true; c.color = f.color || '#ffd34d';
      c.text = f.text;
      c.action = f.action ? { action: f.action, value: f.value } : null;
    }
    // things lying on the ground (taken once: the flag remembers it)
    for (const p of def.pickups || []) {
      const c = dyn(cells[p.y][p.x]);
      if (!c.under) c.under = c.tile;
      if (st.flags[p.flag]) { c.tile = c.under; c.solid = false; c.action = null; } else { c.tile = 'item'; c.solid = true; c.action = { action: 'pickup', ...p }; }
    }
  }

  // After a scene or a battle some people appear or leave (their "show" function says who is here).
  refreshNpcs() {
    const next = [];
    for (const d of this.map.def.npcs || []) {
      if (d.show && !d.show(this.state)) continue;
      next.push(this.npcs.find((n) => n.id === d.id) || makeEntity(d));
    }
    this.npcs = next;
  }

  propAt(x, y) {
    return this.props.find((p) => (p.tx === x && p.ty === y) || (p.moving && p.mx === x && p.my === y)) || null;
  }

  // Push a boulder one tile. Returns false when it cannot move (wall, person, another boulder...).
  pushProp(p, dir, dur) {
    if (p.moving) return false;
    const [dx, dy] = DIRS[dir];
    const x = p.tx + dx; const y = p.ty + dy;
    const c = this.cell(x, y);
    if (!c || c.warp || c.text || c.action || c.trigger || c.over || c.water) return false;
    if (c.solid && !c.pit) return false;
    if (this.entityAt(x, y) || this.propAt(x, y)) return false;
    p.moving = true; p.mx = x; p.my = y; p.t = 0; p.dur = dur; p.fill = Boolean(c.pit);
    return true;
  }

  // The follower appears on the tile behind the player (or under him when there is a wall).
  placeFollower(x, y, dir) {
    const f = this.follower;
    if (!f.active) return;
    const [dx, dy] = DIRS[OPPOSITE[dir]];
    const c = this.cell(x + dx, y + dy);
    const free = c && !c.solid && !this.npcs.some((n) => n.tx === x + dx && n.ty === y + dy);
    f.place(free ? x + dx : x, free ? y + dy : y, dir === 'left' || dir === 'right' ? dir : null);
  }

  cell(x, y) {
    if (x < 0 || y < 0 || x >= this.map.w || y >= this.map.h) return null;
    return this.map.cells[y][x];
  }

  entities() {
    return [this.player, ...this.npcs];
  }

  // The entity standing on (or walking into) a tile.
  entityAt(x, y, except = null) {
    for (const e of this.entities()) {
      if (e === except) continue;
      if (e.tx === x && e.ty === y) return e;
      if (e.moving && e.mx === x && e.my === y) return e;
    }
    return null;
  }

  canEnter(x, y, self) {
    const c = this.cell(x, y);
    if (!c || c.solid) return false;
    if (this.propAt(x, y)) return false;
    return !this.entityAt(x, y, self);
  }

  // ------------------------------------------------------------ movement
  startMove(e, dir, dur) {
    const [dx, dy] = DIRS[dir];
    e.dir = dir;
    const nx = e.tx + dx; const ny = e.ty + dy;
    const prop = this.propAt(nx, ny);
    if (prop) {
      if (!e.isPlayer || !this.pushProp(prop, dir, dur)) return false; // only the player pushes boulders
    } else if (!this.canEnter(nx, ny, e)) return false;
    if (e.isPlayer) this.follower.trail(e.tx, e.ty, dur);
    e.moving = true;
    e.mx = e.tx + dx;
    e.my = e.ty + dy;
    e.t = 0;
    e.dur = dur;
    return true;
  }

  // Moves an entity forward in time. Returns the leftover time if it reached its tile.
  advance(e, dt) {
    e.t += dt / e.dur;
    if (e.t >= 1) {
      const left = (e.t - 1) * e.dur;
      e.t = 1;
      e.tx = e.mx;
      e.ty = e.my;
      e.px = e.tx * TS;
      e.py = e.ty * TS;
      e.moving = false;
      e.parity ^= 1;
      return left;
    }
    e.px = (e.tx + (e.mx - e.tx) * e.t) * TS;
    e.py = (e.ty + (e.my - e.ty) * e.t) * TS;
    return -1;
  }

  arrive(e) {
    const c = this.cell(e.tx, e.ty);
    if (!c) return;
    if (c.tall) {
      this.effects.push({ type: 'grass', x: e.tx * TS, y: e.ty * TS, t: 0 });
      this.grassSteps++;
      if (this.onGrassStep) this.onGrassStep(e.tx, e.ty);
    }
    if (!e.isPlayer) return;
    if (c.warp) {
      if (!warpOpen(c.warp, this.state)) {
        this.pendingBlock = { text: val(c.warp.blockedText, this.state) || 'Non puoi passare.', push: c.warp.push || 'down' };
      } else {
        this.pendingWarp = c.warp;
      }
    }
    if (c.trigger && !this.state.flags[c.trigger.flag] && (!c.trigger.when || c.trigger.when(this.state))) this.pendingTrigger = c.trigger;
    this.checkTrainers(e);
  }

  // A trainer who has not been beaten yet sees you if you step into the line he is looking along.
  checkTrainers(p) {
    if (this.pendingWarp || !this.state.team.some((c) => c.ps > 0)) return;
    for (const n of this.npcs) {
      const t = n.trainer;
      if (!t || this.state.flags[t.flag]) continue;
      const [dx, dy] = DIRS[n.dir];
      for (let d = 1; d <= (t.sight ?? 3); d++) {
        const x = n.tx + dx * d; const y = n.ty + dy * d;
        const c = this.cell(x, y);
        if (!c || c.solid) break;
        if (p.tx === x && p.ty === y) { this.pendingTrainer = n; return; }
      }
    }
  }

  // After a "closed" warp the player is sent back one tile.
  pushBack(dir) {
    this.startMove(this.player, dir, WALK_TIME);
  }

  update(dt, input, frozen = false) {
    this.time += dt;
    this.updatePlayer(dt, input, frozen);
    this.updateNpcs(dt, frozen);
    this.updateProps(dt);
    this.follower.update(dt);
    for (const f of this.effects) f.t += dt;
    this.effects = this.effects.filter((f) => f.t < 0.5);
  }

  updateProps(dt) {
    for (const p of this.props) {
      if (!p.moving) continue;
      if (this.advance(p, dt) >= 0 && p.fill) {
        const c = this.cell(p.tx, p.ty);
        c.tile = 'gymfloor'; c.solid = false; c.pit = false;
        this.props = this.props.filter((q) => q !== p);
        this.effects.push({ type: 'dust', x: p.tx * TS, y: p.ty * TS, t: 0 });
      }
    }
  }

  updatePlayer(dt, input, frozen) {
    const p = this.player;
    let chained = false;
    let spare = dt;
    if (p.moving) {
      const left = this.advance(p, dt);
      if (left < 0) return;
      this.arrive(p);
      if (this.pendingWarp || this.pendingBlock || this.pendingTrigger || this.pendingTrainer || this.pendingEncounter) return;
      chained = true;
      spare = left;
    }
    if (frozen) return;

    const want = input.heldDir();
    if (!want) { p.turnTimer = 0; return; }
    if (p.dir !== want) {
      p.dir = want;
      if (!chained) p.turnTimer = TURN_TIME;
    }
    if (p.turnTimer > 0) {
      p.turnTimer -= dt;
      if (p.turnTimer > 0) return;
    }
    const run = input.isDown('run');
    if (this.startMove(p, want, run ? RUN_TIME : WALK_TIME)) {
      const left = this.advance(p, spare);
      if (left >= 0) this.arrive(p);
    }
  }

  updateNpcs(dt, frozen) {
    for (const n of this.npcs) {
      if (n.moving) {
        this.advance(n, dt);
        continue;
      }
      if (frozen || !n.wander) continue;
      n.wait -= dt;
      if (n.wait > 0) continue;
      n.wait = 1 + this.rand() * 2.4;
      const dir = NAMES[Math.floor(this.rand() * 4)];
      const [dx, dy] = DIRS[dir];
      const nx = n.tx + dx;
      const ny = n.ty + dy;
      n.dir = dir;
      const c = this.cell(nx, ny);
      const near = Math.max(Math.abs(nx - n.home.x), Math.abs(ny - n.home.y)) <= n.wander;
      if (near && c && !c.warp && !c.text && this.canEnter(nx, ny, n)) this.startMove(n, dir, NPC_TIME);
    }
  }

  // ------------------------------------------------------------ talking
  // Returns { name, text } when the player is facing something he can read or talk to.
  interact() {
    const p = this.player;
    if (p.moving) return null;
    const [dx, dy] = DIRS[p.dir];
    const fx = p.tx + dx;
    const fy = p.ty + dy;
    const npc = this.entityAt(fx, fy, p);
    if (npc && (npc.text || npc.service || npc.trainer)) {
      npc.dir = OPPOSITE[p.dir];
      npc.wait = 3;
      const tr = npc.trainer;
      if (tr && !this.state.flags[tr.flag]) return { name: npc.name, text: val(tr.intro, this.state), npc: npc.id, trainer: tr, fight: true };
      const raw = tr ? tr.after : npc.text;
      const text = val(raw, this.state);
      return { name: npc.name, text, npc: npc.id, service: npc.service, gift: npc.gift || null };
    }
    const c = this.cell(fx, fy);
    if (c && c.action) return { name: null, action: c.action };
    if (c && c.text) return { name: null, text: typeof c.text === 'function' ? c.text(this.state) : c.text };
    return null;
  }
}
