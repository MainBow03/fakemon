// The battle screen: the plates with names and PS, the menus (Lotta, Squadra, Zaino, Fuga), the messages,
// and the story of a battle told with a script (see script.js). The rules live in battle.js, the 3D in battle-view.js.
//
//   new BattleScreen(game, wildCreature)                           a wild creature
//   new BattleScreen(game, { team: [...], trainer: { name } })     a trainer (rival, gym leaders... used in the next stages)
import { h, OptionList, hpBar, chips, typeChip } from '../ui/dom.js';
import { Battle, expRatio, evolve, STAT_LABEL } from './battle.js';
import { Script, lerp } from './script.js';
import { SPECIES, nameOf, speciesOf, evolvesInto } from '../data/creatures.js';
import { MOVES, KIND_LABEL } from '../data/moves.js';
import { ITEMS, BATTLE_ITEMS, countOf, takeItem } from '../data/items.js';
import { addCreature, markSeen, markCaught, isHurt } from '../systems/party.js';

const STAT_SHORT = { att: 'Att', dif: 'Dif', vel: 'Vel' };
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// The box with the name and the PS of one creature.
class Plate {
  constructor(side) {
    this.side = side;
    this.name = h('span', { class: 'nm' });
    this.sex = h('span', { class: 'sx' });
    this.lv = h('span', { class: 'lv' });
    this.bar = hpBar(1);
    this.bar.firstChild.style.transition = 'none';
    this.hpText = h('span', { class: 'hpn' });
    this.xp = h('div', { class: 'xp' }, h('i'));
    this.types = h('div', { class: 'tp' });
    this.stages = h('div', { class: 'stg' });
    this.tag = h('span', { class: 'tag' });
    this.el = h('div', { class: 'panel bplate ' + (side === 0 ? 'me' : 'foe') },
      h('div', { class: 'row1' }, h('span', { class: 'who' }, this.name, this.sex), this.lv),
      h('div', { class: 'row2' }, h('b', null, 'PS'), this.bar, side === 0 ? this.hpText : this.tag),
      side === 0 ? this.xp : null, this.types, this.stages);
    this.uid = null; this.ps = 0; this.max = 1; this.stage = { att: 0, dif: 0, vel: 0 };
  }

  show(c, tag = '') {
    const sp = speciesOf(c);
    this.uid = c.uid;
    this.name.textContent = nameOf(c);
    this.sex.textContent = c.sesso === 'F' ? ' \u2640' : ' \u2642';
    this.sex.className = 'sx ' + (c.sesso === 'F' ? 'f' : 'm');
    this.lv.textContent = 'Lv.' + c.lv;
    this.types.replaceChildren(chips(sp.tipi));
    this.tag.textContent = tag;
    this.max = c.stats.ps;
    this.setHp(c.ps);
    this.setXp(this.side === 0 ? expRatio(c) : 0, true);
    this.stage = { att: 0, dif: 0, vel: 0 };
    this.paintStages();
    this.el.classList.add('on');
  }

  hide() { this.el.classList.remove('on'); }

  setHp(ps) {
    this.ps = ps;
    this.bar.set(ps / this.max);
    this.bar.firstChild.style.width = clamp01(ps / this.max) * 100 + '%';
    this.hpText.textContent = `${Math.max(0, Math.round(ps))}/${this.max}`;
  }

  setXp(r, instant = false) {
    const i = this.xp.firstChild;
    i.style.transition = 'none';
    i.style.width = clamp01(r) * 100 + '%';
    void instant;
  }

  paintStages() {
    this.stages.replaceChildren(...Object.entries(this.stage).filter(([, v]) => v !== 0).map(([k, v]) =>
      h('span', { class: 'sg ' + (v > 0 ? 'up' : 'down') }, `${STAT_SHORT[k]} ${v > 0 ? '\u25B2' : '\u25BC'}${Math.abs(v)}`)));
  }
}

export class BattleScreen {
  constructor(game, foe) {
    this.game = game;
    this.input = game.input;
    this.view = game.view.battle;
    this.viewMode = 'battle';
    this.hideHud = true;
    const trainer = foe && foe.trainer ? foe.trainer : null;
    const foeTeam = trainer ? foe.team : [foe];
    this.team = game.state.team;
    this.battle = new Battle({ player: this.team, foe: foeTeam, kind: trainer ? 'trainer' : 'wild', trainer });
    this.trainer = trainer;
    this.result = null;
    this.closing = false;
    this.choice = undefined;
    this.menu = null;
    this.ticks = 0;

    // what the player has met (for the Enciclopedia)
    foeTeam.forEach((c) => markSeen(game.state, c.specie));

    this.plates = [new Plate(0), new Plate(1)];
    this.msgText = h('span');
    this.more = h('span', { class: 'more' }, '\u25BC');
    this.msg = h('div', { class: 'panel bmsg', onPointerdown: (e) => { e.preventDefault(); this.input.press('confirm', 'battle-tap'); this.input.release('confirm', 'battle-tap'); } }, this.msgText, this.more);
    this.menuEl = h('div', { class: 'panel blue bmenu' });
    this.bottom = h('div', { class: 'bbottom nomenu' }, this.plates[0].el, this.msg, this.menuEl);
    this.nums = h('div', { class: 'bnums' });
    this.gain = h('div', { class: 'panel bgain' });
    this.cover = h('div', { class: 'bcover' });
    this.el = h('div', { class: 'screen battle' }, this.plates[1].el, this.nums, this.bottom, this.gain, this.cover);

    const first = this.battle.p;
    this.view.begin({ player: first, foe: foeTeam[0], team: this.team });
    this.view.me.present = false; this.view.foe.present = false;
    this.script = new Script(this.main());
  }

  // ------------------------------------------------------------------ every frame
  tick(dt) {
    this.ticks++;
    this.view.dt = dt;
    this.script.tick(dt);
    this.view.tick(dt);
    if (this.ticks % 6 === 1) this.measure();
  }

  update(dt, input) {
    if (this.closing) return 'close';
    const m = this.menu;
    if (m) {
      const r = m.list.update(input);
      if (m.onMove) m.onMove(m.list.index);
      if (r !== null) m.pick(r);
    }
    return null;
  }

  // tells the 3D view how much of the screen is free above the menus
  measure() {
    const W = innerWidth; const H = innerHeight;
    const area = this.el.getBoundingClientRect();
    const bottom = this.bottom.getBoundingClientRect();
    const portrait = W / H < 0.9;
    let bottomEdge = bottom.top;
    const mine = this.plates[0].el.getBoundingClientRect();
    if (portrait && this.plates[0].el.classList.contains('on')) bottomEdge = Math.min(bottomEdge, mine.top);
    let top = 0;
    if (portrait) top = this.plates[1].el.getBoundingClientRect().bottom - 6;
    const free = Math.max(120, bottomEdge - 4 - top);
    this.view.setFrame(Math.min(1, free / H), (area.top + top + free / 2) / H);
  }

  // ------------------------------------------------------------------ helpers for the script
  * choose(setup) {
    this.choice = undefined;
    setup();
    yield () => this.choice !== undefined;
    const c = this.choice;
    this.choice = undefined;
    this.menu = null;
    this.menuEl.replaceChildren();
    this.bottom.classList.add('nomenu');
    return c;
  }

  setMenu(el, list, { pick, onMove = null }) {
    this.menuEl.replaceChildren(el);
    this.bottom.classList.remove('nomenu');
    this.menu = { list, pick, onMove };
  }

  setMsg(text) {
    this.msgText.textContent = text;
    this.msgText.className = '';
    this.more.style.display = 'none';
  }

  * say(text, { hold = false, wait = null, tone = null } = {}) {
    this.msgText.className = tone || '';
    this.msgText.textContent = '';
    this.more.style.display = 'none';
    const input = this.input;
    let shown = 0;
    while (shown < text.length) {
      shown = Math.min(text.length, shown + this.view.dt * 75);
      this.msgText.textContent = text.slice(0, Math.floor(shown));
      if (input.pressed('confirm')) shown = text.length;
      yield 'frame';
    }
    this.msgText.textContent = text;
    let left = hold ? Infinity : (wait ?? 0.45 + text.length * 0.013);
    if (hold) this.more.style.display = 'block';
    while (left > 0) {
      if (!hold) left -= this.view.dt;
      if (input.pressed('confirm')) break;
      yield 'frame';
    }
    this.more.style.display = 'none';
  }

  float(text, side, cls = '') {
    const p = this.view.screenPos(side, 0.95);
    const el = h('div', { class: 'bnum ' + cls, style: { left: p.x + 'px', top: p.y + 'px' } }, text);
    this.nums.append(el);
    setTimeout(() => el.remove(), 1200);
  }

  * hpTo(plate, to, dur = 0.55) {
    const from = plate.ps;
    let t = 0;
    while (t < dur) {
      t += this.view.dt;
      plate.setHp(lerp(from, to, Math.min(1, t / dur)));
      yield 'frame';
    }
    plate.setHp(to);
  }

  * xpTo(plate, to, dur = 0.7) {
    const i = plate.xp.firstChild;
    const from = parseFloat(i.style.width || '0') / 100;
    let t = 0;
    while (t < dur) {
      t += this.view.dt;
      i.style.width = lerp(from, to, Math.min(1, t / dur)) * 100 + '%';
      yield 'frame';
    }
    i.style.width = to * 100 + '%';
  }

  * coverTo(a, dur = 0.5) {
    const from = parseFloat(this.cover.style.opacity || '1');
    let t = 0;
    while (t < dur) {
      t += this.view.dt;
      this.cover.style.opacity = String(lerp(from, a, Math.min(1, t / dur)));
      yield 'frame';
    }
    this.cover.style.opacity = String(a);
  }

  // ------------------------------------------------------------------ the story of the battle
  * main() {
    const b = this.battle;
    this.cover.style.opacity = '1';
    yield 0.15;
    const foe0 = b.f;
    // the black cover opens while the opponent runs in
    this.view.spawn(() => this.coverTo(0, 0.6));
    const foeIntro = this.view.spawn(function* () { yield* this.introFoe(foe0.specie); });
    yield foeIntro;
    this.plates[1].show(foe0, this.trainer ? '' : 'selvatico');
    this.view.foe.hp = foe0.ps / foe0.stats.ps;
    if (this.trainer) yield* this.say(`${this.trainer.name} vuole lottare! Manda in campo ${nameOf(foe0)}!`);
    else yield* this.say(`\u00C8 apparso ${nameOf(foe0)} selvatico!`);
    // you send out your creature
    const me = b.p;
    this.plates[0].show(me);
    const pop = this.view.spawn(function* () { yield* this.sendPlayer(me.specie, me.ps / me.stats.ps); });
    yield* this.say(`Vai, ${nameOf(me)}!`, { wait: 0.35 });
    yield pop;

    while (b.phase !== 'over') {
      if (b.phase === 'forceSwitch') {
        const idx = yield* this.askParty({ forced: true });
        yield* this.play(b.forceSwitch(idx));
        continue;
      }
      const action = yield* this.askAction();
      if (action.item) takeItem(this.game.state, action.item); // the ball or the potion is used up
      yield* this.play(b.turn(action));
    }
    yield* this.finish();
  }

  // ------------------------------------------------------------------ asking what to do
  * askAction() {
    const b = this.battle;
    for (;;) {
      this.setMsg(`Cosa far\u00E0 ${nameOf(b.p)}?`);
      const main = yield* this.mainMenu();
      if (main === 0) {
        const mv = yield* this.moveMenu();
        if (mv === null) continue;
        return { type: 'move', index: mv };
      }
      if (main === 1) {
        const to = yield* this.askParty({ forced: false });
        if (to === null) continue;
        return { type: 'switch', to };
      }
      if (main === 2) {
        const act = yield* this.askBag();
        if (!act) continue;
        return act;
      }
      if (main === 3) {
        if (!b.canRun) { yield* this.say('Non puoi scappare da una lotta con un allenatore!'); continue; }
        return { type: 'run' };
      }
    }
  }

  * mainMenu() {
    return yield* this.choose(() => {
      const list = new OptionList([{ label: 'Lotta' }, { label: 'Squadra' }, { label: 'Zaino' }, { label: 'Fuga' }], { cols: 2, cancel: false, className: 'bgrid' });
      this.setMenu(list.el, list, { pick: (i) => { this.choice = i; } });
    });
  }

  * moveMenu() {
    const b = this.battle;
    const c = b.p;
    if (!b.hasPp(0)) return 'struggle';
    const detail = h('div', { class: 'mvdetail' });
    const items = c.mosse.map((m) => {
      const mv = MOVES[m.id];
      return {
        disabled: m.pp <= 0,
        content: h('span', { class: 'mvbtn' }, h('span', { class: 'mn' }, mv.nome), h('span', { class: 'mm' }, typeChip(mv.tipo), h('span', { class: 'pp' }, `PP ${m.pp}/${mv.pp}`))),
      };
    });
    const choice = yield* this.choose(() => {
      const list = new OptionList(items, { cols: 2, className: 'bgrid moves' });
      const back = h('button', { class: 'btn2 backbtn', onClick: () => { this.choice = -1; } }, 'Indietro');
      const wrap = h('div', { class: 'mvwrap' }, list.el, h('div', { class: 'mvfoot' }, detail, back));
      let last = -1;
      const refresh = (i) => {
        if (i === last) return; last = i;
        const m = c.mosse[i]; if (!m) return;
        const mv = MOVES[m.id];
        const eff = b.effectiveness(mv, 0);
        const bits = [mv.kind === 'stato' ? (mv.desc || 'Mossa di stato') : `${KIND_LABEL[mv.kind]} \u00B7 Potenza ${mv.potenza} \u00B7 Prec. ${mv.precisione}`];
        let tag = null;
        if (eff !== null && this.game.state.settings?.hints !== false) {
          if (eff === 0) tag = h('b', { class: 'eff none' }, 'Nessun effetto');
          else if (eff >= 2) tag = h('b', { class: 'eff good' }, eff >= 4 ? 'Efficacissima!' : 'Superefficace');
          else if (eff < 1) tag = h('b', { class: 'eff bad' }, 'Poco efficace');
        }
        detail.replaceChildren(...[h('span', null, bits[0]), tag ? ' ' : null, tag].filter(Boolean));
      };
      this.setMenu(wrap, list, { pick: (i) => { this.choice = i; }, onMove: refresh });
      refresh(list.index);
    });
    return choice === -1 ? null : choice;
  }

  // Your bag during a fight. Returns an action ({ type: 'ball' | 'item', ... }) or null if you went back.
  * askBag() {
    const st = this.game.state;
    const b = this.battle;
    for (;;) {
      const ids = BATTLE_ITEMS.filter((id) => countOf(st, id) > 0);
      if (!ids.length) { yield* this.say('Il tuo zaino \u00E8 vuoto!'); return null; }
      this.setMsg('Quale oggetto vuoi usare?');
      const detail = h('div', { class: 'mvdetail' });
      const items = ids.map((id) => ({
        content: h('span', { class: 'mvbtn' }, h('span', { class: 'mn' }, ITEMS[id].nome), h('span', { class: 'mm' }, h('span', { class: 'pp' }, `\u00D7${countOf(st, id)}`))),
      }));
      const r = yield* this.choose(() => {
        const list = new OptionList(items, { cols: 2, className: 'bgrid moves' });
        const back = h('button', { class: 'btn2 backbtn', onClick: () => { this.choice = -1; } }, 'Indietro');
        const wrap = h('div', { class: 'mvwrap' }, list.el, h('div', { class: 'mvfoot' }, detail, back));
        let last = -1;
        const refresh = (i) => { if (i === last) return; last = i; detail.textContent = ITEMS[ids[i]]?.desc || ''; };
        this.setMenu(wrap, list, { pick: (i) => { this.choice = i; }, onMove: refresh });
        refresh(list.index);
      });
      if (r === -1) return null;
      const id = ids[r];
      const it = ITEMS[id];
      if (it.tipo === 'sfera') {
        if (b.kind !== 'wild') { yield* this.say('Non puoi catturare la creatura di un altro allenatore!'); continue; }
        return { type: 'ball', item: id };
      }
      const to = yield* this.askParty({ forced: false, potion: true });
      if (to === null) continue;
      return { type: 'item', item: id, target: to };
    }
  }

  // The list of your creatures. Returns the index in the team, or null if you changed your mind.
  // potion: choosing who to heal (any creature that is hurt and not out), not who to send out.
  * askParty({ forced, potion = false }) {
    const b = this.battle;
    if (potion && !this.team.some(isHurt)) { yield* this.say('Le tue creature sono tutte in forma!'); return null; }
    this.setMsg(potion ? 'Su chi vuoi usarla?' : forced ? 'Quale creatura mandi in campo?' : 'Chi vuoi mandare in campo?');
    const team = this.team;
    const items = team.map((c, i) => {
      const sp = SPECIES[c.specie];
      const active = i === b.sides[0].active;
      return {
        disabled: potion ? !isHurt(c) : (c.ps <= 0 || active),
        content: h('span', { class: 'prow' },
          h('img', { src: sp.immagine, alt: '' }),
          h('span', { class: 'pt' }, h('span', { class: 'pn' }, nameOf(c), h('small', null, ` Lv.${c.lv}`), active ? h('em', null, ' in campo') : (c.ps <= 0 ? h('em', null, ' esausta') : null)),
            hpBar(c.ps / c.stats.ps), h('span', { class: 'ph' }, `${c.ps}/${c.stats.ps}`))),
      };
    });
    const r = yield* this.choose(() => {
      const list = new OptionList(items, { cols: team.length > 3 ? 2 : 1, cancel: !forced, className: 'bgrid party' });
      const wrap = h('div', { class: 'pwrap' }, list.el, forced ? null : h('button', { class: 'btn2 backbtn', onClick: () => { this.choice = -1; } }, 'Indietro'));
      this.setMenu(wrap, list, { pick: (i) => { this.choice = i; } });
    });
    return r === -1 ? null : r;
  }

  // Which move to forget to make room for a new one. Returns an index, or null for "don't learn it".
  * askForget(c, moveId) {
    const mv = MOVES[moveId];
    this.setMsg(`Quale mossa vuoi dimenticare per imparare ${mv.nome}?`);
    const items = c.mosse.map((m) => {
      const x = MOVES[m.id];
      return { content: h('span', { class: 'mvbtn' }, h('span', { class: 'mn' }, x.nome), h('span', { class: 'mm' }, typeChip(x.tipo), h('span', { class: 'pp' }, x.kind === 'stato' ? 'Stato' : `Pot ${x.potenza}`))) };
    });
    items.push({ content: h('span', { class: 'mvbtn' }, h('span', { class: 'mn' }, `Non imparare ${mv.nome}`)) });
    const r = yield* this.choose(() => {
      const list = new OptionList(items, { cols: 2, cancel: false, className: 'bgrid moves' });
      this.setMenu(list.el, list, { pick: (i) => { this.choice = i; } });
    });
    return r >= c.mosse.length ? null : r;
  }

  // ------------------------------------------------------------------ playing the events of a turn
  * play(events) {
    const b = this.battle;
    const v = this.view;
    for (let i = 0; i < events.length; i++) {
      const e = events[i]; const next = events[i + 1];
      switch (e.t) {
        case 'use': {
          yield* this.say(e.text, { wait: 0.22 });
          const base = MOVES[e.move] || {};
          const mv = { id: e.move, tipo: e.tipo, kind: e.kind, potenza: base.potenza || 40 };
          if (e.kind === 'stato') yield* v.useStatus(e.side, mv);
          else yield* v.attack(e.side, mv, { miss: Boolean(next && next.t === 'miss') });
          break;
        }
        case 'miss':
        case 'noEffect':
          yield* this.say(e.text);
          break;
        case 'msg':
          yield* this.say(e.text, { tone: e.tone });
          break;
        case 'damage':
        case 'recoil': {
          const plate = this.plates[e.side];
          const act = v.actors[e.side];
          const reaction = v.spawn(function* () { yield* this.hit(e.side, { mult: e.mult ?? 1, ratio: e.amount / e.maxPs }); });
          this.float(`-${e.amount}`, e.side, e.mult > 1 ? 'big' : e.mult < 1 ? 'small' : '');
          if (e.t === 'recoil') yield* this.say(e.text, { wait: 0.1 });
          yield* this.hpTo(plate, e.to);
          act.hp = e.to / e.maxPs;
          yield reaction;
          break;
        }
        case 'stat': {
          const up = e.stadi > 0;
          const fx = e.stadi !== 0 ? v.spawn(function* () { yield* this.stat(e.side, up); }) : null;
          if (e.stadi !== 0) {
            const pl = this.plates[e.side];
            pl.stage[e.stat] += e.stadi;
            pl.paintStages();
          }
          yield* this.say(e.text, { wait: 0.35 });
          if (fx) yield fx;
          break;
        }
        case 'heal': {
          const fx = v.spawn(function* () { yield* this.heal(e.side); });
          yield* this.hpTo(this.plates[e.side], e.to, 0.7);
          v.actors[e.side].hp = e.to / e.maxPs;
          yield* this.say(e.text, { wait: 0.3 });
          yield fx;
          break;
        }
        case 'faint': {
          const fx = v.spawn(function* () { yield* this.faint(e.side); });
          yield* this.say(e.text, { wait: 0.5 });
          yield fx;
          if (e.side === 0) this.plates[0].hide();
          break;
        }
        case 'switchOut':
          yield* this.say(e.text, { wait: 0.2 });
          if (e.side === 0) yield* v.recallPlayer();
          break;
        case 'send': {
          if (e.side === 0) {
            this.plates[0].show(e.creature);
            v.setBench(this.team, e.creature);
            v.me.hp = e.ps / e.maxPs;
            const pop = v.spawn(function* () { yield* this.sendPlayer(e.creature.specie, e.ps / e.maxPs); });
            yield* this.say(e.text, { wait: 0.3 });
            yield pop;
          } else {
            this.plates[1].show(e.creature, '');
            v.foe.hp = e.ps / e.maxPs;
            const pop = v.spawn(function* () { yield* this.sendFoe(e.creature.specie); });
            yield* this.say(e.text, { wait: 0.3 });
            yield pop;
            markSeen(this.game.state, e.creature.specie);
          }
          break;
        }
        case 'item':
          yield* this.say(e.text, { wait: 0.3 });
          break;
        case 'throw': {
          yield* this.say(e.text, { wait: 0.3 });
          const foe = b.f;
          const plate = this.plates[1];
          yield* v.catchBall(e.item, e.shakes, e.caught, {
            onOpen: () => plate.hide(),
            onEscape: () => { plate.show(foe, ''); plate.setHp(foe.ps); v.foe.hp = foe.ps / foe.stats.ps; },
          });
          break;
        }
        case 'caught': {
          const c = e.creature;
          const first = !this.game.state.caught?.[c.specie];
          const where = addCreature(this.game.state, c);
          this.caught = c;
          yield* this.say(where === 'team' ? `${nameOf(c)} si unisce alla tua squadra!` : `La squadra \u00E8 al completo: ${nameOf(c)} va al Deposito del Centro cura.`, { hold: !first });
          if (first) yield* this.say(`${SPECIES[c.specie].nomeCompleto} \u00E8 stato registrato nell\u2019Enciclopedia!`, { hold: true });
          break;
        }
        case 'run':
          yield* this.say(e.text);
          if (e.ok) yield* v.runAway();
          break;
        case 'exp': {
          const onPlate = this.plates[0].uid === e.creature.uid;
          yield* this.say(e.text, { wait: 0.3 });
          if (onPlate) {
            this.xpTail = e.r1; this.levelsLeft = e.levels;
            yield* this.xpTo(this.plates[0], e.levels > 0 ? 1 : e.r1, 0.8);
          }
          break;
        }
        case 'level': {
          const onPlate = this.plates[0].uid === e.creature.uid;
          const pl = this.plates[0];
          if (onPlate) {
            const fx = v.spawn(function* () { yield* this.levelUp(0); });
            pl.lv.textContent = 'Lv.' + e.lv;
            pl.max = e.maxPs;
            pl.setHp(e.ps);
            yield* this.say(e.text, { wait: 0.3 });
            yield fx;
            pl.setXp(0);
            this.levelsLeft--;
            if (this.levelsLeft <= 0) yield* this.xpTo(pl, this.xpTail ?? 0, 0.5);
          } else yield* this.say(e.text, { wait: 0.3 });
          yield* this.showGain(e);
          break;
        }
        case 'learn':
          yield* this.say(e.text, { hold: true });
          break;
        case 'learnAsk': {
          const c = e.creature; const mv = MOVES[e.move];
          yield* this.say(`${nameOf(c)} vuole imparare ${mv.nome}, ma conosce gi\u00E0 quattro mosse.`, { hold: true });
          const idx = yield* this.askForget(c, e.move);
          yield* this.say(b.resolveLearn(c, e.move, idx), { hold: true });
          break;
        }
        default:
          break;
      }
    }
  }

  // The little table with what grew at a level up.
  * showGain(e) {
    const g = e.gain; const s = e.stats;
    this.gain.replaceChildren(
      h('div', { class: 'gt' }, `${nameOf(e.creature)} Lv.${e.lv}`),
      ...[['ps', 'PS'], ['att', 'Attacco'], ['dif', 'Difesa'], ['vel', 'Velocit\u00E0']].map(([k, label]) =>
        h('div', { class: 'gr' }, h('span', null, label), h('b', null, s[k]), h('em', null, g[k] > 0 ? `+${g[k]}` : '')))
    );
    this.gain.classList.add('on');
    yield* this.say('Le statistiche sono cresciute!', { hold: true });
    this.gain.classList.remove('on');
  }

  // ------------------------------------------------------------------ the end
  * finish() {
    const b = this.battle;
    const v = this.view;
    this.result = b.result;
    this.menuEl.replaceChildren();
    this.bottom.classList.add('nomenu');
    if (b.result === 'won') {
      this.plates[1].hide();
      yield* v.victory();
      if (this.trainer) {
        const t = this.trainer; const st = this.game.state;
        yield* this.say(`Hai sconfitto ${t.name}!`, { hold: true });
        if (t.lose) yield* this.say(t.lose, { hold: true });
        if (t.coins) {
          st.coins = (st.coins || 0) + t.coins;
          yield* this.say(`${t.name} ti d\u00E0 ${t.coins} monete!`, { hold: true });
        }
        if (t.flag) st.flags[t.flag] = true;
      }
      // evolutions
      for (const c of b.evolutions()) yield* this.evolution(c);
    } else if (b.result === 'lost') {
      yield* this.say('Non hai pi\u00F9 creature in grado di lottare!', { hold: true });
    }
    yield* this.coverTo(1, 0.4);
    this.closing = true;
  }

  * evolution(c) {
    const v = this.view;
    const sp = speciesOf(c);
    const into = evolvesInto(sp, c.sesso);
    const before = nameOf(c);
    this.plates[0].hide();
    if (v.me.id !== c.specie || !v.me.present) {
      v.me.set(c.specie); v.me.present = true; v.me.mood = 0; v.me.hp = 1;
    }
    yield* this.say(`Che cosa succede? ${before} si sta evolvendo! (Premi X o Esc per fermarlo)`, { wait: 1.5 });
    const done = yield* v.evolve(0, into, { cancel: () => this.input.pressed('cancel') });
    if (!done) {
      this.plates[0].show(c);
      yield* this.say(`${before} ha smesso di evolversi. Potr\u00E0 farlo al prossimo livello.`, { hold: true });
      return;
    }
    evolve(c);
    markCaught(this.game.state, c.specie);
    this.plates[0].show(c);
    yield* this.say(`${before} si \u00E8 evoluto in ${SPECIES[c.specie].nomeCompleto}!`, { hold: true });
    this.evolved = true;
  }
}
