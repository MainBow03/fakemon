// The rules of a battle, with no drawing at all.
//
// A Battle holds two sides (0 = you, 1 = the opponent). Each side has a team and one creature on the field.
// Every turn you give ONE action and get back a list of EVENTS ("Pippetal usa Foglietta!", "damage 9",
// "faint", "exp"...). The screen plays the events one by one with animations and text.
// The numbers are already final when the events come back: events only describe what happened.
//
//   damage = (power x attack x (0.4 x level + 2) / (50 x defence) + 2) x type x STAB (1.5) x random (0.85 - 1)
//   (the level factor keeps early fights from ending in one hit and late ones from dragging on)
//
// Later stages reuse this: trainer battles (a team of creatures), double battles and the co-op
// battles will add more creatures on the field; the event list stays the same.
import { SPECIES, nameOf, speciesOf, recalc, evolvesInto } from '../data/creatures.js';
import { MOVES } from '../data/moves.js';
import { typeMultiplier } from '../data/types.js';
import { ITEMS, catchChance, rollCatch, SHAKE_TEXT } from '../data/items.js';

export const MAX_LEVEL = 100;
export const STAGE_MAX = 6;
export const STAT_LABEL = { att: 'Attacco', dif: 'Difesa', vel: 'Velocit\u00E0' };
const STAT_ART = { att: 'L\u2019Attacco', dif: 'La Difesa', vel: 'La Velocit\u00E0' };
export const expForLevel = (lv) => lv ** 3;
export const stageMult = (s) => (s >= 0 ? (2 + s) / 2 : 2 / (2 - s));

// experience a creature gives when it is defeated (by stage 1 / 2 / 3)
const EXP_YIELD = [96, 180, 255];
export const expYield = (sp) => EXP_YIELD[Math.min(2, (sp.stadio || 1) - 1)];

// used when every move has run out of PP
const STRUGGLE = { id: 'lotta-disperata', nome: 'Lotta Disperata', tipo: 'Normale', kind: 'contatto', potenza: 40, precisione: 100, pp: 1, struggle: true };

// Brings the experience of a creature in line with its level (creatures made before experience existed).
export function ensureExp(c) {
  if (typeof c.exp !== 'number' || c.exp < expForLevel(c.lv)) c.exp = expForLevel(c.lv);
  return c;
}

// 0..1: how far a creature is between its level and the next one
export function expRatio(c) {
  if (c.lv >= MAX_LEVEL) return 1;
  const a = expForLevel(c.lv); const b = expForLevel(c.lv + 1);
  return Math.max(0, Math.min(1, (c.exp - a) / (b - a)));
}

export class Battle {
  // player: your team (modified in place). foe: array of creatures. kind: 'wild' | 'trainer'.
  constructor({ player, foe, kind = 'wild', trainer = null, rand = Math.random }) {
    this.rand = rand;
    this.kind = kind;
    this.trainer = trainer; // { name }
    this.sides = [
      { team: player, active: player.findIndex((c) => c.ps > 0), stages: this.freshStages() },
      { team: foe, active: 0, stages: this.freshStages() },
    ];
    player.forEach(ensureExp);
    this.phase = 'choose'; // choose | forceSwitch | over
    this.result = null; // won | lost | fled
    this.runs = 0;
    this.participants = new Set();
    this.leveled = new Set();
    this.events = [];
    this.participants.add(this.p.uid);
  }

  freshStages() {
    return { att: 0, dif: 0, vel: 0 };
  }

  get p() { return this.sides[0].team[this.sides[0].active]; }
  get f() { return this.sides[1].team[this.sides[1].active]; }
  active(side) { return this.sides[side].team[this.sides[side].active]; }
  alive(side) { return this.sides[side].team.filter((c) => c.ps > 0); }
  get canRun() { return this.kind === 'wild'; }

  label(side) {
    const c = this.active(side);
    if (side === 0) return nameOf(c);
    return this.kind === 'wild' ? `${nameOf(c)} selvatico` : `${nameOf(c)} di ${this.trainer.name}`;
  }

  labelOf(side, c) {
    if (side === 0) return nameOf(c);
    return this.kind === 'wild' ? `${nameOf(c)} selvatico` : `${nameOf(c)} di ${this.trainer.name}`;
  }

  emit(t, data = {}) {
    const e = { t, ...data };
    this.events.push(e);
    return e;
  }

  // ------------------------------------------------------------ helpers for the screen
  moveFor(side, index) {
    if (index === 'struggle') return STRUGGLE;
    return MOVES[this.active(side).mosse[index].id];
  }

  // x2, x1, x0.5, x0 of a move against the creature on the other side
  effectiveness(moveId, side = 0) {
    const mv = typeof moveId === 'string' ? MOVES[moveId] : moveId;
    if (!mv || mv.kind === 'stato') return null;
    return typeMultiplier(mv.tipo, speciesOf(this.active(1 - side)).tipi);
  }

  hasPp(side) {
    return this.active(side).mosse.some((m) => m.pp > 0);
  }

  // ------------------------------------------------------------ the foe decides
  chooseFoeAction() {
    const user = this.f; const target = this.p;
    const usable = user.mosse.map((m, i) => ({ m, i, mv: MOVES[m.id] })).filter((x) => x.m.pp > 0);
    if (!usable.length) return { type: 'move', index: 'struggle' };
    const tipiT = speciesOf(target).tipi; const tipiU = speciesOf(user).tipi;
    const stg = this.sides[1].stages; const stgT = this.sides[0].stages;
    const hp = user.ps / user.stats.ps;
    const trainer = this.kind === 'trainer';
    const scored = usable.map((x) => {
      const mv = x.mv; let w;
      if (mv.kind === 'stato') {
        const e = mv.effetto;
        if (e.cura) w = hp < 0.45 ? 16 : 0;
        else if (e.bersaglio === 'se') w = stg[e.stat] < 1 ? (trainer ? 3 : 1.5) : 0; // buffs: once, not over and over
        else w = stgT[e.stat] > -1 ? (trainer ? 3 : 1.5) : 0;
      } else {
        const mult = typeMultiplier(mv.tipo, tipiT);
        const stab = tipiU.includes(mv.tipo) ? 1.3 : 1;
        w = mult === 0 ? 0 : (mv.potenza / 10) * mult * stab * (mv.precisione / 100);
        if (trainer) w = w * w / 8; // trainers lean harder on their best move
      }
      return { x, w };
    });
    let total = scored.reduce((n, s) => n + s.w, 0);
    if (total <= 0) { scored.forEach((s) => { s.w = 1; }); total = scored.length; }
    let r = this.rand() * total;
    for (const s of scored) { r -= s.w; if (r <= 0) return { type: 'move', index: s.x.i }; }
    return { type: 'move', index: scored[scored.length - 1].x.i };
  }

  speedOf(side) {
    return this.active(side).stats.vel * stageMult(this.sides[side].stages.vel);
  }

  // ------------------------------------------------------------ one turn
  // action: { type: 'move', index } | { type: 'switch', to } | { type: 'run' }
  //       | { type: 'ball', item } (lancia una sfera)  | { type: 'item', item, target } (usa una pozione su team[target])
  turn(action) {
    if (this.phase !== 'choose') throw new Error('Non \u00E8 il momento di scegliere un\u2019azione');
    this.events = [];
    this.fainted = false;
    const mine = { side: 0, ...action };
    const theirs = { side: 1, ...this.chooseFoeAction() };

    if (mine.type === 'switch') this.switchIn(0, mine.to, { voluntary: true });
    if (mine.type === 'run') {
      if (this.tryRun()) return this.finishTurn();
    }
    if (mine.type === 'ball') {
      if (this.kind !== 'wild') {
        // la creatura di un altro allenatore non si ruba: nessun turno perso
        this.emit('msg', { text: 'Non puoi catturare la creatura di un altro allenatore!', tone: 'bad' });
        return this.events;
      }
      this.throwBall(mine.item);
      if (this.phase === 'over') return this.finishTurn();
    }
    if (mine.type === 'item') this.useItem(mine.item, mine.target);
    const order = [mine, theirs].filter((a) => a.type === 'move');
    order.sort((a, b) => (this.speedOf(b.side) - this.speedOf(a.side)) || (this.rand() - 0.5));
    for (const a of order) {
      if (this.phase === 'over' || this.fainted) break; // whoever acts second is out of the turn once something fainted
      this.useMove(a.side, a.index);
    }
    return this.finishTurn();
  }

  finishTurn() {
    if (this.phase !== 'over') {
      if (this.p.ps <= 0) {
        if (this.alive(0).length) { this.phase = 'forceSwitch'; this.emit('forceSwitch'); } else this.over('lost');
      } else this.phase = 'choose';
    }
    return this.events;
  }

  // After your creature is defeated you pick the next one.
  forceSwitch(to) {
    if (this.phase !== 'forceSwitch') throw new Error('Nessun cambio richiesto');
    this.events = [];
    this.switchIn(0, to, { voluntary: false });
    this.phase = 'choose';
    return this.events;
  }

  switchIn(side, to, { voluntary }) {
    const s = this.sides[side];
    const out = this.active(side);
    if (voluntary && out.ps > 0) this.emit('switchOut', { side, text: side === 0 ? `Basta cos\u00EC, ${nameOf(out)}! Torna qui!` : `${this.trainer.name} richiama ${nameOf(out)}.` });
    s.active = to;
    s.stages = this.freshStages();
    const c = this.active(side);
    if (side === 0) this.participants.add(c.uid);
    this.emit('send', {
      side, index: to, creature: c, ps: c.ps, maxPs: c.stats.ps,
      text: side === 0 ? `Vai, ${nameOf(c)}!` : `${this.trainer.name} manda in campo ${nameOf(c)}!`,
    });
  }

  // ------------------------------------------------------------ objects
  // Lancia una sfera alla creatura selvatica. Il risultato è già deciso: l'evento 'throw' dice quante volte
  // si scuote la sfera (0-3) e se la cattura riesce; la schermata lo racconta con l'animazione.
  throwBall(itemId) {
    const it = ITEMS[itemId];
    const foe = this.f;
    const p = catchChance(foe, speciesOf(foe), it);
    const { shakes, caught } = rollCatch(p, this.rand);
    this.emit('throw', { item: itemId, shakes, caught, p, text: `Hai lanciato una ${it.nome}!` });
    if (caught) {
      this.emit('msg', { text: `Presa! Hai catturato ${nameOf(foe)}!`, tone: 'good' });
      this.emit('caught', { creature: foe });
      this.caughtCreature = foe;
      this.over('caught');
    } else {
      this.emit('msg', { text: SHAKE_TEXT[shakes] });
    }
  }

  // Una pozione su una creatura della tua squadra (anche una in panchina).
  useItem(itemId, target) {
    const it = ITEMS[itemId];
    const c = this.sides[0].team[target];
    if (!it || it.tipo !== 'cura' || !c || c.ps <= 0 || c.ps >= c.stats.ps) {
      this.emit('msg', { text: 'Non ha alcun effetto.' });
      return;
    }
    this.emit('item', { item: itemId, text: `Usi ${it.nome} su ${nameOf(c)}!` });
    const from = c.ps;
    c.ps = Math.min(c.stats.ps, c.ps + it.cura);
    const gain = c.ps - from;
    if (target === this.sides[0].active) this.emit('heal', { side: 0, amount: gain, from, to: c.ps, maxPs: c.stats.ps, text: `${nameOf(c)} recupera ${gain} PS!` });
    else this.emit('msg', { text: `${nameOf(c)} recupera ${gain} PS!` });
  }

  tryRun() {
    if (!this.canRun) {
      this.emit('run', { ok: false, text: 'Non puoi scappare da una lotta con un allenatore!' });
      return false;
    }
    this.runs++;
    const f = Math.floor((this.p.stats.vel * stageMult(this.sides[0].stages.vel) * 128) / Math.max(1, this.speedOf(1))) + 30 * this.runs;
    if (f > 255 || this.rand() * 256 < f) {
      this.emit('run', { ok: true, text: 'Sei scappato senza problemi!' });
      this.over('fled');
      return true;
    }
    this.emit('run', { ok: false, text: 'Non riesci a scappare!' });
    return false;
  }

  // ------------------------------------------------------------ using a move
  useMove(side, index) {
    const user = this.active(side); const target = this.active(1 - side);
    let mv;
    if (index === 'struggle' || !user.mosse.some((m) => m.pp > 0)) mv = STRUGGLE;
    else {
      const slot = user.mosse[index];
      if (!slot || slot.pp <= 0) mv = STRUGGLE;
      else { mv = MOVES[slot.id]; slot.pp--; }
    }
    const who = this.label(side);
    if (mv.struggle) this.emit('msg', { text: `${who} non ha pi\u00F9 mosse da usare!` });
    this.emit('use', { side, move: mv.id, kind: mv.kind, tipo: mv.tipo, text: `${who} usa ${mv.nome}!` });

    if (this.rand() * 100 >= mv.precisione) {
      this.emit('miss', { side, text: `L\u2019attacco di ${who} \u00E8 fallito!` });
      return;
    }

    if (mv.kind === 'stato') { this.statusMove(side, mv); return; }

    const mult = typeMultiplier(mv.tipo, speciesOf(target).tipi);
    if (mult === 0) {
      this.emit('noEffect', { side, text: `Non ha effetto su ${this.label(1 - side)}...` });
      return;
    }
    const atk = user.stats.att * stageMult(this.sides[side].stages.att);
    const def = target.stats.dif * stageMult(this.sides[1 - side].stages.dif);
    const stab = speciesOf(user).tipi.includes(mv.tipo) ? 1.5 : 1;
    const rnd = 0.85 + this.rand() * 0.15;
    const raw = ((mv.potenza * atk * (0.4 * user.lv + 2)) / (50 * def) + 2) * mult * stab * rnd;
    const amount = Math.max(1, Math.floor(raw));
    this.damage(1 - side, amount, { by: side, move: mv, mult });
    if (mult > 1) this.emit('msg', { text: '\u00C8 superefficace!', tone: 'good' });
    else if (mult < 1) this.emit('msg', { text: 'Non \u00E8 molto efficace...', tone: 'bad' });
    if (mv.struggle && user.ps > 0) {
      const rec = Math.max(1, Math.floor(user.stats.ps / 4));
      const from = user.ps;
      user.ps = Math.max(0, user.ps - rec);
      this.emit('recoil', { side, amount: from - user.ps, from, to: user.ps, maxPs: user.stats.ps, text: `${who} si fa male per il contraccolpo!` });
      if (user.ps <= 0) this.faint(side);
    }
  }

  // Takes PS from the creature of "side" and records it. Returns true if it fainted.
  damage(side, amount, extra = {}) {
    const c = this.active(side);
    const from = c.ps;
    c.ps = Math.max(0, c.ps - amount);
    const mv = extra.move;
    this.emit('damage', {
      side, amount: from - c.ps, from, to: c.ps, maxPs: c.stats.ps,
      move: mv ? mv.id : null, kind: mv ? mv.kind : null, tipo: mv ? mv.tipo : null, mult: extra.mult ?? 1, by: extra.by,
    });
    if (c.ps <= 0) { this.faint(side); return true; }
    return false;
  }

  statusMove(side, mv) {
    const e = mv.effetto;
    const user = this.active(side);
    if (e.cura) {
      const tgt = this.active(side);
      const from = tgt.ps;
      tgt.ps = Math.min(tgt.stats.ps, tgt.ps + Math.ceil(tgt.stats.ps * e.cura));
      const gain = tgt.ps - from;
      if (gain <= 0) this.emit('msg', { text: `I PS di ${this.label(side)} sono gi\u00E0 al massimo!` });
      else this.emit('heal', { side, amount: gain, from, to: tgt.ps, maxPs: tgt.stats.ps, text: `${this.label(side)} recupera dei PS!` });
      return;
    }
    const tSide = e.bersaglio === 'se' ? side : 1 - side;
    const stages = this.sides[tSide].stages;
    const before = stages[e.stat];
    const now = Math.max(-STAGE_MAX, Math.min(STAGE_MAX, before + e.stadi));
    const up = e.stadi > 0;
    const name = this.label(tSide);
    if (now === before) {
      this.emit('stat', { side: tSide, stat: e.stat, stadi: 0, text: `${STAT_ART[e.stat]} di ${name} non pu\u00F2 ${up ? 'aumentare' : 'diminuire'} di pi\u00F9!` });
      return;
    }
    stages[e.stat] = now;
    this.emit('stat', { side: tSide, stat: e.stat, stadi: now - before, text: `${STAT_ART[e.stat]} di ${name} ${up ? 'aumenta' : 'diminuisce'}!` });
    void user;
  }

  // ------------------------------------------------------------ fainting, experience, level
  faint(side) {
    const c = this.active(side);
    this.fainted = true;
    this.emit('faint', { side, text: side === 1 && this.kind === 'wild' ? `${this.label(1)} \u00E8 esausto!` : `${this.label(side)} \u00E8 esausto!` });
    if (side === 1) {
      this.giveExp(c);
      const next = this.sides[1].team.findIndex((x) => x.ps > 0);
      if (next < 0) { this.over('won'); return; }
      // a trainer sends the next creature right away
      this.sides[1].active = next;
      this.sides[1].stages = this.freshStages();
      const n = this.active(1);
      this.participants = new Set([this.p.uid]);
      this.emit('send', { side: 1, index: next, creature: n, ps: n.ps, maxPs: n.stats.ps, text: `${this.trainer.name} manda in campo ${nameOf(n)}!` });
    }
  }

  giveExp(defeated) {
    const sp = speciesOf(defeated);
    const winners = this.sides[0].team.filter((c) => c.ps > 0 && this.participants.has(c.uid) && c.lv < MAX_LEVEL);
    if (!winners.length) return;
    const total = (expYield(sp) * defeated.lv) / 5 * (this.kind === 'trainer' ? 1.5 : 1);
    const each = Math.max(1, Math.floor(total / winners.length));
    for (const c of winners) this.addExp(c, each);
  }

  addExp(c, amount) {
    const r0 = expRatio(c);
    c.exp += amount;
    const ev = this.emit('exp', { creature: c, amount, r0, r1: r0, levels: 0, text: `${nameOf(c)} ha guadagnato ${amount} Punti Esperienza!` });
    const sp = speciesOf(c);
    while (c.lv < MAX_LEVEL && c.exp >= expForLevel(c.lv + 1)) {
      const old = { ...c.stats };
      c.lv++;
      recalc(c);
      this.leveled.add(c.uid);
      ev.levels++;
      const gain = { ps: c.stats.ps - old.ps, att: c.stats.att - old.att, dif: c.stats.dif - old.dif, vel: c.stats.vel - old.vel };
      this.emit('level', { creature: c, lv: c.lv, gain, stats: { ...c.stats }, ps: c.ps, maxPs: c.stats.ps, text: `${nameOf(c)} \u00E8 salito al livello ${c.lv}!` });
      for (const m of sp.mosse.filter((x) => x.lv === c.lv)) this.learn(c, m.move);
    }
    ev.r1 = expRatio(c);
  }

  learn(c, moveId) {
    if (c.mosse.some((m) => m.id === moveId)) return;
    const mv = MOVES[moveId];
    if (c.mosse.length < 4) {
      c.mosse.push({ id: moveId, pp: mv.pp });
      this.emit('learn', { creature: c, move: moveId, text: `${nameOf(c)} ha imparato ${mv.nome}!` });
    } else {
      this.emit('learnAsk', { creature: c, move: moveId });
    }
  }

  // The answer to a "learnAsk": replace the move at index "replace", or null to skip. Returns the text to show.
  resolveLearn(c, moveId, replace) {
    const mv = MOVES[moveId];
    if (replace === null || replace === undefined || replace < 0) return `${nameOf(c)} non ha imparato ${mv.nome}.`;
    const old = MOVES[c.mosse[replace].id];
    c.mosse[replace] = { id: moveId, pp: mv.pp };
    return `${nameOf(c)} ha dimenticato ${old.nome} e ha imparato ${mv.nome}!`;
  }

  over(result) {
    this.phase = 'over';
    this.result = result;
    this.emit('end', { result });
  }

  // ------------------------------------------------------------ after the battle
  // Creatures that have reached the level where they evolve (only those that grew in this battle).
  evolutions() {
    if (this.result !== 'won') return [];
    return this.sides[0].team.filter((c) => {
      const sp = speciesOf(c);
      return this.leveled.has(c.uid) && sp.evolveIn && sp.evoLv && c.lv >= sp.evoLv && c.ps > 0;
    });
  }
}

// The creature becomes the next stage of its line. Returns { from, to }.
export function evolve(c) {
  const sp = speciesOf(c);
  const to = evolvesInto(sp, c.sesso);
  const from = c.specie;
  c.specie = to;
  recalc(c);
  return { from, to };
}

export const nameOfSpecies = (id) => SPECIES[id].nomeCompleto;
