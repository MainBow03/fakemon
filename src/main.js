// Starts the game and runs the main loop.
// The logic (World, Input, the screens) runs at a fixed 60 steps per second; the 3D view draws every frame.
import { Input, bindTouchButtons } from './systems/input.js';
import { World } from './systems/world.js';
import { DialogBox } from './ui/dialog.js';
import { Hud } from './ui/hud.js';
import { MAPS, START } from './data/maps.js';
import { makeCreature, SPECIES, STARTERS } from './data/creatures.js';
import { ENCOUNTERS, pickEncounter } from './data/encounters.js';
import { SCENES, TRAINERS, rivalChoice, starterScene } from './data/story.js';
import { cryText } from './systems/follower.js';
import { MainMenu, StarterCard } from './ui/menus.js';
import { AskBox, ShopScreen } from './ui/inventory.js';
import { DepositScreen } from './ui/deposit.js';
import { STARTING_ITEMS, STARTING_COINS, ITEMS, addItem } from './data/items.js';
import { healTeam, markCaught, markSeen } from './systems/party.js';
import { AvatarCreator } from './ui/creator.js';
import { GameView } from './render3d/view.js';
import { BattleScreen } from './battle/battle-screen.js';
import { cleanAvatar, loadAvatar, DEFAULT_AVATAR, DEFAULT_AVATAR_F } from './data/avatar.js';

const STEP = 1 / 60;

class Game {
  constructor(canvas) {
    const q = new URLSearchParams(location.search);
    this.query = q;
    this.view = new GameView(canvas, { lowfx: q.has('lowfx') });
    this.input = new Input();
    // everything that changes while you play: your team, what has already happened, how you look
    // team = fino a 6 creature; box = il deposito; items = lo zaino; seen / caught = per l'Enciclopedia
    this.state = {
      team: [], box: [], items: { ...STARTING_ITEMS }, coins: STARTING_COINS, seen: {}, caught: {},
      flags: {}, stepsSince: 0, avatar: null,
    };
    this.world = new World({ state: this.state });
    this.world.onGrassStep = () => this.onGrassStep();
    this.ui = document.getElementById('ui');
    this.modalsEl = document.getElementById('modals');
    this.dialog = new DialogBox(this.ui, this.input);
    this.hud = new Hud(this.ui, this);
    this.hud.setVisible(false);
    this.modals = []; // screens on top of the world: menu, team, starter card, creator, battle
    this.encounterRate = null; // tests can force a rate (1 = every step)
    this.fade = null; // { phase: 'out' | 'in', t, dur, warp }
    this.debug = q.has('debug');
    this.hud.debug.style.display = this.debug ? 'block' : 'none';
    this.fps = 60;
    this.manual = false; // tests stop the clock and call step() themselves
    this.elapsed = 0;
    this.lastDt = STEP;
    this.started = false;

    const test = ['map', 'x', 'y', 'starter', 'encounter', 'noCreator', 'genere'].some((k) => q.has(k)) && !q.has('newgame');
    this.state.avatar = this.avatarFromQuery() || loadAvatar() || DEFAULT_AVATAR;
    if (q.has('starter') && SPECIES[q.get('starter')]) this.giveStarter(q.get('starter'), { quiet: true });
    if (q.has('encounter')) this.encounterRate = Number(q.get('encounter'));
    if (test) this.startAdventure();
    else this.openModal(new AvatarCreator(this, { mode: 'new' }), () => this.startAdventure());
  }

  avatarFromQuery() {
    const g = this.query.get('genere');
    if (g === 'F' || g === 'M') return cleanAvatar(g === 'F' ? DEFAULT_AVATAR_F : DEFAULT_AVATAR);
    return null;
  }

  // The adventure begins (after the creator, or at once in test mode).
  startAdventure() {
    const q = this.query;
    const startMap = q.get('map') && MAPS[q.get('map')] ? q.get('map') : START.map;
    const sx = q.has('x') ? Number(q.get('x')) : startMap === START.map ? START.x : 1;
    const sy = q.has('y') ? Number(q.get('y')) : startMap === START.map ? START.y : 1;
    this.world.load(startMap, sx, sy, q.get('dir') || START.dir);
    this.started = true;
    this.hud.setVisible(true);
    this.showBanner();
  }

  // ------------------------------------------------------------- screens on top of the world
  openModal(m, onClose = null) {
    if (onClose) m.onClose = onClose;
    this.modals.push(m);
    this.modalsEl.append(m.el);
    if (m.mount) m.mount();
  }

  closeModal() {
    const m = this.modals.pop();
    m.el.remove();
    if (m.onClose) m.onClose();
  }

  get modal() {
    return this.modals[this.modals.length - 1] || null;
  }

  // ------------------------------------------------------------- story
  // Shows a list of { name, text } one after the other.
  runScene(steps, done = null) {
    let i = 0;
    const next = () => {
      if (i >= steps.length) { if (done) done(); return; }
      const s = steps[i++];
      const eff = typeof s.effect === 'string' ? s.effect : '';
      let text = s.text;
      if (eff === 'rivalTakes') this.rivalTakes();
      if (eff === 'refresh') { this.refreshMap(); this.world.refreshNpcs(); }
      if (eff.startsWith('give:')) {
        const [, id, n] = eff.split(':');
        addItem(this.state, id, Number(n));
        text = [...text, `Hai ricevuto ${n} ${ITEMS[id].nome}!`];
      }
      if (eff === 'battle') { this.startTrainer(TRAINERS[s.trainer]); return; } // the rest of the story goes on after the fight (see "then")
      if (text) this.dialog.open(text, { name: s.name, onClose: next }); else next();
    };
    next();
  }

  rivalTakes() {
    this.state.flags.rivalStarter = this.state.flags.rivalChoice;
    markSeen(this.state, this.state.flags.rivalChoice);
    this.refreshMap();
  }

  refreshMap() {
    const def = this.world.map.def;
    this.world.applyDynamic();
    if (def.adapt) def.adapt(this.world.map.cells, this.state);
  }

  giveStarter(id, { quiet = false } = {}) {
    const st = this.state;
    st.team.push(makeCreature(id, 5));
    markCaught(st, id);
    st.flags.starter = id;
    st.flags.labIntro = true;
    st.flags.rivalChoice = rivalChoice(id, STARTERS);
    this.world.follower.set(id);
    if (quiet) {
      st.flags.rivalStarter = st.flags.rivalChoice;
      return;
    }
    const p = this.world.player;
    this.world.placeFollower(p.tx, p.ty, p.dir);
    this.world.follower.sparkle = 0.35;
    this.refreshMap();
    this.runScene(starterScene(id, st.flags.rivalChoice));
  }

  handleAction(action) {
    if (action.action === 'starter') {
      if (this.state.flags.starter) return;
      this.openModal(new StarterCard(this, action.value, (yes) => { if (yes) this.giveStarter(action.value); }));
    }
    if (action.action === 'deposito') this.openModal(new DepositScreen(this));
    if (action.action === 'switch') this.pressSwitch(action);
    if (action.action === 'pickup') this.pickUp(action);
    if (action.action === 'hidden') this.hiddenCreature(action);
    if (action.action === 'faroPasso') this.faroPasso();
  }

  // a switch in the Voltara gym: opens the gates of its group (for good)
  pressSwitch(a) {
    const st = this.state;
    if (st.flags[`gate_${a.group}`]) { this.dialog.open('L\u2019interruttore è già premuto: i cancelli sono aperti.'); return; }
    st.flags[`gate_${a.group}`] = true;
    this.refreshMap();
    this.dialog.open(['Clic! L\u2019interruttore si illumina di verde.', 'Un ronzio attraversa la sala: i cancelli di corrente si spengono!']);
  }

  // something lying on the ground
  pickUp(a) {
    const st = this.state;
    if (st.flags[a.flag]) return;
    st.flags[a.flag] = true;
    addItem(st, a.item, a.n);
    this.refreshMap();
    this.dialog.open([a.text, `Hai ricevuto ${a.n} ${ITEMS[a.item].nome}!`]);
  }

  // a creature hiding in the fields: it appears until you catch it
  hiddenCreature(a) {
    const st = this.state;
    if (st.caught[a.specie] || st.flags[a.flag]) { this.dialog.open('Il grano ondeggia piano. Ora è tutto calmo.'); return; }
    this.dialog.open(a.found || a.text, { onClose: () => this.forceEncounter(a.specie, a.lv) });
  }

  // the small Faro on Sentiero 2: put out by the Cerchio, lit again by you
  faroPasso() {
    const st = this.state;
    if (st.flags.faro_passo) { this.dialog.open('Il Faro del Passo brilla di nuovo, caldo e tranquillo.'); return; }
    if (!(st.flags.tr_rec_passo_a && st.flags.tr_rec_passo_b)) {
      this.dialog.open(['Il Faro del Passo è spento. Sul vetro è incollato un sigillo a forma di luna.', 'Se lo strappi ora, le reclute del Cerchio che gironzolano qui intorno ti fermeranno. Prima occupati di loro!']);
      return;
    }
    st.flags.faro_passo = true;
    this.runScene(SCENES.faroPasso);
  }

  // The first creature of the team follows you: keep it in step after the team changes.
  syncFollower() {
    const lead = this.state.team[0];
    if (lead && this.world.follower.species !== lead.specie) this.world.follower.set(lead.specie);
  }

  // ------------------------------------------------------------- people you can talk to
  ask(question, options, done) {
    const m = new AskBox(this, question, options);
    this.openModal(m, () => done(m.result));
  }

  talkTo(talk) {
    if (talk.service === 'cura') return this.healService(talk);
    if (talk.service === 'negozio') return this.shopService(talk);
    if (talk.service === 'ristoro') return this.ristoroService(talk);
    if (talk.fight) return this.dialog.open(talk.text, { name: talk.name, onClose: () => this.startTrainer(talk.trainer) });
    const gift = talk.gift && !this.state.flags[talk.gift.flag] ? talk.gift : null;
    return this.dialog.open(talk.text, { name: talk.name, onClose: gift ? () => this.giveGift(gift, talk.name) : null });
  }

  giveGift(g, name) {
    const st = this.state;
    if (st.flags[g.flag]) return;
    st.flags[g.flag] = true;
    for (const [id, n] of Object.entries(g.items)) addItem(st, id, n);
    this.dialog.open(g.text, { name });
  }

  // the baker of Mulinetto: a free meal that heals the team
  ristoroService(talk) {
    const name = talk.name;
    this.dialog.open(talk.text, {
      name,
      onClose: () => this.ask('Vuoi una pagnotta calda per le tue creature?', ['S\u00EC, grazie', 'No, grazie'], (r) => {
        if (r !== 0) { this.dialog.open('Come vuoi! Il forno è acceso tutto il giorno.', { name }); return; }
        this.dialog.open('Arriva subito! Un attimo di pazienza\u2026', { name, onClose: () => this.healFlash(name, ['Ecco qui: pagnotta ai semi per tutti!', 'Le tue creature sono di nuovo in piena forma. Buon viaggio!']) });
      }),
    });
  }

  healService(talk) {
    const name = talk.name;
    this.dialog.open(talk.text, {
      name,
      onClose: () => this.ask('Vuoi che mi prenda cura delle tue creature?', ['S\u00EC, grazie', 'No, grazie'], (r) => {
        if (r !== 0) { this.dialog.open('Va bene! Il Centro cura \u00E8 sempre aperto, e il servizio \u00E8 gratuito.', { name }); return; }
        this.dialog.open('Perfetto! Lascia le tue creature a me per un momento\u2026', { name, onClose: () => this.healFlash(name) });
      }),
    });
  }

  // A white flash while the team is healed, then the nurse says it is done.
  healFlash(name, lines = ['Ecco fatto! Le tue creature sono in piena forma.', 'Ti aspettiamo presto!']) {
    this.hud.fade.style.background = '#ffffff';
    this.fade = {
      phase: 'out', t: 0, dur: 0.45, warp: null, hold: 0.7,
      then: () => healTeam(this.state),
      after: () => {
        this.hud.fade.style.background = '';
        this.dialog.open(lines, { name });
      },
    };
  }

  shopService(talk) {
    this.dialog.open(talk.text, {
      name: talk.name,
      onClose: () => this.openModal(new ShopScreen(this), () => this.dialog.open('Grazie e a presto!', { name: talk.name })),
    });
  }

  startTrainer(t) {
    const st = this.state;
    const list = typeof t.team === 'function' ? t.team(st) : t.team;
    const team = list.map((m) => makeCreature(m.specie, m.lv));
    st.stepsSince = 0;
    this.lastTrainer = t;
    this.world.follower.hide();
    const lose = typeof t.lose === 'function' ? t.lose(st) : t.lose;
    const screen = new BattleScreen(this, { trainer: { name: t.name, coins: t.coins, flag: t.flag, lose }, team });
    this.openModal(screen, () => this.afterBattle(screen));
  }

  // ------------------------------------------------------------- wild creatures
  onGrassStep() {
    const st = this.state;
    const zone = ENCOUNTERS[this.world.mapId];
    if (!st.team.length || !zone || !st.team.some((c) => c.ps > 0)) return;
    st.stepsSince++;
    if (st.stepsSince <= zone.safeSteps) return;
    const rate = this.encounterRate ?? zone.rate;
    if (Math.random() < rate) {
      const pick = pickEncounter(this.world.mapId);
      if (pick) this.world.pendingEncounter = makeCreature(pick.specie, pick.lv);
    }
  }

  // For tests and for fun: start an encounter right now.
  forceEncounter(specie, lv = 3) {
    this.world.pendingEncounter = makeCreature(specie, lv);
  }

  startEncounter(wild) {
    this.state.stepsSince = 0;
    this.world.follower.hide();
    const screen = new BattleScreen(this, wild);
    this.openModal(screen, () => this.afterBattle(screen));
  }

  // The battle screen has closed: back to the walk. A lost battle sends you home with your team healed.
  afterBattle(screen) {
    const st = this.state;
    const fought = this.lastTrainer; // only a trainer's fight can start a scene afterwards
    this.lastTrainer = null;
    this.world.follower.show();
    this.syncFollower();
    this.hud.setFade(1);
    this.fade = { phase: 'in', t: 0, dur: 0.35, warp: null };
    if (screen.result === 'lost') {
      healTeam(st);
      this.world.pendingWarp = null;
      this.world.load(START.map, START.x, START.y, START.dir);
      this.showBanner();
      this.dialog.open('Hai perso la lotta... Ti sei ripreso a casa e le tue creature sono guarite.');
    } else if (screen.result === 'won') {
      // people who were beaten may leave; a victory can start a scene (medal, the rival's words...)
      this.world.refreshNpcs();
      const then = fought && fought.then;
      if (then && SCENES[then]) this.runScene(SCENES[then]);
      else this.refreshMap();
    }
  }

  companionAction() {
    const f = this.world.follower;
    if (!f.active || !f.visible) return;
    if (f.cry()) {
      const c = this.state.team[0];
      this.dialog.open(cryText(c.specie, c.soprannome || SPECIES[c.specie].nome));
    }
  }

  showBanner() {
    const m = this.world.map;
    if (m.banner) this.hud.showBanner(m.name);
    else this.hud.hideBanner();
  }

  update(dt) {
    this.elapsed += dt;
    for (const m of this.modals) if (m.tick) m.tick(dt);
    const input = this.input;
    const world = this.world;
    const live = this.started;
    if (input.pressed('debug')) {
      this.debug = !this.debug;
      this.hud.debug.style.display = this.debug ? 'block' : 'none';
    }

    if (this.fade) {
      this.updateFade(dt);
      if (live) world.update(dt, input, true);
    } else if (this.dialog.active) {
      this.dialog.update(dt, input);
      if (live) world.update(dt, input, true);
    } else if (this.modal) {
      const m = this.modal;
      const r = m.update(dt, input);
      if (r === 'close') this.closeModal();
      if (live) world.update(dt, input, true);
    } else if (live) {
      world.update(dt, input, false);
      if (world.pendingWarp) {
        this.fade = { phase: 'out', t: 0, dur: 0.22, warp: world.pendingWarp };
      } else if (world.pendingBlock) {
        const b = world.pendingBlock;
        world.pendingBlock = null;
        this.dialog.open(b.text, { onClose: () => world.pushBack(b.push) });
      } else if (world.pendingTrainer) {
        const npc = world.pendingTrainer;
        world.pendingTrainer = null;
        const intro = typeof npc.trainer.intro === 'function' ? npc.trainer.intro(this.state) : npc.trainer.intro;
        this.dialog.open(intro, { name: npc.name, onClose: () => this.startTrainer(npc.trainer) });
      } else if (world.pendingTrigger) {
        const t = world.pendingTrigger;
        world.pendingTrigger = null;
        this.state.flags[t.flag] = true;
        this.world.refreshNpcs();
        this.runScene(SCENES[t.script]);
      } else if (world.pendingEncounter) {
        const wild = world.pendingEncounter;
        world.pendingEncounter = null;
        this.startEncounter(wild);
      } else if (input.pressed('confirm')) {
        const talk = world.interact();
        if (talk && talk.action) this.handleAction(talk.action);
        else if (talk) this.talkTo(talk);
      } else if (input.pressed('companion')) {
        this.companionAction();
      } else if (input.pressed('menu')) {
        this.openModal(new MainMenu(this));
      }
    }
    input.endFrame();
  }

  updateFade(dt) {
    const f = this.fade;
    f.t += dt;
    this.hud.setFade(f.phase === 'out' ? f.t / f.dur : f.phase === 'hold' ? 1 : 1 - f.t / f.dur);
    if (f.t < f.dur) return;
    if (f.phase === 'out') {
      const w = f.warp;
      if (w) {
        let { to, tx, ty, dir } = w;
        if (to === '@back') { // out of a building: back to the door you came through
          const r = this.world.returnTo || { map: START.map, x: START.x, y: START.y, dir: START.dir };
          ({ map: to, x: tx, y: ty, dir } = r);
        }
        this.world.load(to, tx, ty, dir);
        this.showBanner();
      }
      if (f.then) f.then();
      if (f.hold) this.fade = { phase: 'hold', t: 0, dur: f.hold, warp: null, after: f.after };
      else this.fade = { phase: 'in', t: 0, dur: 0.22, warp: null, after: f.after };
    } else if (f.phase === 'hold') {
      this.fade = { phase: 'in', t: 0, dur: 0.4, warp: null, after: f.after };
    } else {
      this.fade = null;
      this.hud.setFade(0);
      if (f.after) f.after();
    }
  }

  render(dt = this.lastDt) {
    const vm = this.modal && this.modal.viewMode ? this.modal.viewMode : (this.started ? 'world' : 'none');
    if (this.view.mode !== vm) this.view.setMode(vm);
    this.hud.setVisible(this.started && !(this.modal && this.modal.hideHud));
    this.view.update(dt, this);
    this.hud.update(dt);
    if (this.debug) {
      const p = this.world.player;
      this.hud.debug.textContent = this.started ? `${this.world.mapId} ${p.tx},${p.ty} ${p.dir}  squadra ${this.state.team.length}  ${Math.round(this.fps)}fps` : 'creatore';
    }
  }

  // For tests: advance the game by n steps without waiting for the clock.
  step(n = 1) {
    for (let i = 0; i < n; i++) this.update(STEP);
    this.render(Math.min(0.2, n * STEP));
  }
}

// ----------------------------------------------------------------- start-up
const canvas = document.getElementById('game');
const game = new Game(canvas);
window.game = game;

const touch = matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch');
document.body.classList.toggle('touch', touch);
bindTouchButtons(game.input);
game.view.engine.resize();

let last = performance.now();
let acc = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!game.manual) {
    acc += dt;
    while (acc >= STEP) {
      game.update(STEP);
      acc -= STEP;
    }
    game.fps = game.fps * 0.9 + (1 / Math.max(dt, 0.001)) * 0.1;
    game.lastDt = dt;
    game.render(dt);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
document.getElementById('loading')?.remove();
document.body.dataset.ready = '1';
