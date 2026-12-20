// The screens that open on top of the world: main menu, team, "choose this creature?".
// Every screen has: el (its HTML), update(dt, input) -> 'close' when finished, and optionally tick(dt), onClose.
import { h, OptionList, chips, hpBar, typeChip, setBackgroundFor } from './dom.js';
import { SPECIES, nameOf, statsAt } from '../data/creatures.js';
import { MOVES, KIND_LABEL } from '../data/moves.js';
import { TYPES } from '../data/types.js';
import { AvatarCreator } from './creator.js';
import { BagScreen } from './inventory.js';
import { DexScreen } from './dex.js';
import { MedalsScreen } from './medals.js';
import { countOf, ITEMS } from '../data/items.js';
import { swapTeam, isHurt, useCureItem } from '../systems/party.js';

const STATS = [['ps', 'PS'], ['att', 'Attacco'], ['dif', 'Difesa'], ['vel', 'Velocit\u00E0']];
const firstSentence = (t) => t.split('. ')[0].replace(/\.?$/, '.');

export class MainMenu {
  constructor(game) {
    this.game = game;
    this.items = [
      { id: 'squadra', label: 'Squadra', disabled: !game.state.team.length },
      { id: 'aspetto', label: 'Aspetto' },
      { id: 'enciclopedia', label: 'Enciclopedia' },
      { id: 'zaino', label: 'Zaino' },
      { id: 'medaglie', label: 'Medaglie' },
      { id: 'salva', label: 'Salva', hint: 'tappa 9', disabled: true },
      { id: 'chiudi', label: 'Chiudi' },
    ];
    this.list = new OptionList(this.items, { className: 'menulist' });
    this.el = h('div', { class: 'screen' }, h('div', { class: 'panel mainmenu' }, h('h3', null, 'Menu'), this.list.el));
  }

  update(dt, input) {
    const menuKey = input.pressed('menu');
    const r = this.list.update(input);
    if (menuKey) return 'close';
    if (r === null) return null;
    const item = this.items[r];
    if (r === -1 || !item || item.id === 'chiudi') return 'close';
    if (item.id === 'squadra') this.game.openModal(new PartyScreen(this.game), () => this.game.syncFollower());
    if (item.id === 'zaino') this.game.openModal(new BagScreen(this.game, (id, done) => this.pickTarget(id, done)));
    if (item.id === 'enciclopedia') this.game.openModal(new DexScreen(this.game));
    if (item.id === 'medaglie') this.game.openModal(new MedalsScreen(this.game));
    if (item.id === 'aspetto') this.game.openModal(new AvatarCreator(this.game, { mode: 'edit' }));
    return null;
  }

  // Dallo Zaino: scegli su chi usare una pozione.
  pickTarget(itemId, done) {
    const it = ITEMS[itemId];
    const st = this.game.state;
    const screen = new PartyScreen(this.game, {
      title: `Su chi vuoi usare ${it.nome}?`,
      pick: (i) => useCureItem(st, itemId, st.team[i]),
    });
    this.game.openModal(screen, () => { this.game.syncFollower(); done(); });
  }
}

export class PartyScreen {
  // opts.pick(index) -> { ok, text }: la schermata serve a scegliere su chi usare un oggetto (opts.title è la domanda).
  constructor(game, opts = {}) {
    this.game = game;
    this.hideHud = true;
    this.opts = opts;
    this.index = 0;
    this.tab = 0; // 0 = info, 1 = mosse
    this.mode = 'browse'; // browse | actions | move
    this.menu = null;
    this.moveFrom = -1;
    this.msg = opts.title || '';
    this.el = h('div', { class: 'screen dim' });
    this.render();
  }

  update(dt, input) {
    const st = this.game.state;
    const team = st.team;
    const n = team.length;
    let dirty = false;
    if (this.closing) return 'close';

    if (this.mode === 'actions') {
      const r = this.menu.update(input);
      if (r !== null) { this.chooseAction(r); dirty = true; }
      if (dirty) this.render();
      return null;
    }

    if (input.pressed('up') && n) { this.index = (this.index + n - 1) % n; dirty = true; }
    if (input.pressed('down') && n) { this.index = (this.index + 1) % n; dirty = true; }
    if (this.picked !== undefined) { this.index = this.picked; this.picked = undefined; dirty = true; }

    if (this.mode === 'move') {
      if (input.pressed('confirm') || this.confirmNow) {
        this.confirmNow = false;
        if (this.index !== this.moveFrom) {
          swapTeam(st, this.moveFrom, this.index);
          this.msg = `${nameOf(team[this.index])} e ${nameOf(team[this.moveFrom])} si sono scambiati di posto.`;
        } else this.msg = '';
        this.mode = 'browse';
        dirty = true;
      } else if (input.pressed('cancel') || input.pressed('menu')) {
        this.mode = 'browse';
        this.index = this.moveFrom;
        this.msg = '';
        dirty = true;
      }
      if (dirty) this.render();
      return null;
    }

    if (input.pressed('left') && this.tab !== 0) { this.tab = 0; dirty = true; }
    if (input.pressed('right') && this.tab !== 1) { this.tab = 1; dirty = true; }
    if ((input.pressed('confirm') || this.confirmNow) && n) {
      this.confirmNow = false;
      if (this.opts.pick) {
        const res = this.opts.pick(this.index);
        this.msg = res ? res.text : '';
      } else this.openActions();
      dirty = true;
    }
    if (input.pressed('cancel') || input.pressed('menu')) return 'close';
    if (dirty) this.render();
    return null;
  }

  openActions() {
    const c = this.game.state.team[this.index];
    const canPotion = countOf(this.game.state, 'pozione') > 0 && isHurt(c);
    this.actionIds = ['sposta', 'pozione', 'indietro'];
    this.menu = new OptionList([
      { label: 'Sposta', disabled: this.game.state.team.length < 2 },
      { label: 'Usa Pozione', hint: `\u00D7${countOf(this.game.state, 'pozione')}`, disabled: !canPotion },
      { label: 'Indietro' },
    ], { className: 'menulist' });
    this.mode = 'actions';
  }

  chooseAction(r) {
    const id = r === -1 ? 'indietro' : this.actionIds[r];
    this.mode = 'browse';
    this.msg = '';
    if (id === 'sposta') {
      this.mode = 'move';
      this.moveFrom = this.index;
      this.msg = `Scegli dove mettere ${nameOf(this.game.state.team[this.index])}: Invio per scambiare, Esc per annullare.`;
    } else if (id === 'pozione') {
      const res = useCureItem(this.game.state, 'pozione', this.game.state.team[this.index]);
      this.msg = res.text;
    }
  }

  render() {
    const team = this.game.state.team;
    const slots = [];
    for (let i = 0; i < 6; i++) {
      const c = team[i];
      if (!c) { slots.push(h('div', { class: 'slot empty' })); continue; }
      const sp = SPECIES[c.specie];
      const cls = 'slot' + (i === this.index ? ' sel' : '') + (this.mode === 'move' && i === this.moveFrom ? ' moving' : '');
      slots.push(h('button', { class: cls, onClick: () => { this.picked = i; } },
        h('img', { src: sp.immagine, alt: '' }),
        h('div', { class: 't' }, h('div', null, nameOf(c), c.ps <= 0 ? h('em', { class: 'ko' }, ' esausta') : null), h('div', { class: 'l' }, h('span', null, 'Lv.' + c.lv), h('span', null, `${c.ps}/${c.stats.ps}`)), hpBar(c.ps / c.stats.ps))));
    }
    const list = h('div', { class: 'panel blue list' }, slots);
    const c = team[this.index];
    const detail = h('div', { class: 'panel detail' });
    if (!c) detail.append(h('p', { class: 'muted' }, 'Nessuna creatura in squadra.'));
    else {
      const sp = SPECIES[c.specie];
      const portrait = h('div', { class: 'portrait' }, h('img', { src: sp.immagine, alt: nameOf(c) }));
      setBackgroundFor(portrait, sp.tipi[0]);
      detail.append(
        h('div', { class: 'top' }, portrait, h('div', { style: { flex: 1, minWidth: 0 } },
          h('div', { class: 'nm' }, nameOf(c), ' ', h('span', { class: 'muted', style: { fontSize: '0.6em' } }, c.sesso === 'F' ? '\u2640' : '\u2642')),
          h('div', { class: 'muted', style: { fontWeight: 800, margin: '2px 0 6px' } }, `Lv.${c.lv} \u00B7 ${sp.categoria}`),
          chips(sp.tipi),
          h('div', { style: { fontWeight: 800, margin: '8px 0 3px' } }, `PS ${c.ps}/${c.stats.ps}`),
          hpBar(c.ps / c.stats.ps))),
        h('div', { class: 'tabs' },
          h('button', { class: this.tab === 0 ? 'on' : '', onClick: () => { this.tab = 0; this.render(); } }, 'Info'),
          h('button', { class: this.tab === 1 ? 'on' : '', onClick: () => { this.tab = 1; this.render(); } }, 'Mosse'),
          h('span', { class: 'muted', style: { alignSelf: 'center', fontWeight: 800 } }, '\u2190 \u2192'),
          this.opts.pick ? null : h('button', { class: 'act', onClick: () => { this.confirmNow = true; } }, 'Azioni')),
      );
      if (this.tab === 0) {
        STATS.forEach(([k, label]) => {
          const max = k === 'ps' ? 60 + c.lv * 2 : 20 + c.lv * 1.4;
          detail.append(h('div', { class: 'stat' }, h('span', null, label), h('span', null, c.stats[k]), statBar(c.stats[k] / max)));
        });
        detail.append(h('div', { class: 'desc' }, firstSentence(sp.descrizione)));
      } else {
        c.mosse.forEach((m) => {
          const mv = MOVES[m.id];
          const info = mv.kind === 'stato' ? `Stato \u00B7 PP ${m.pp}/${mv.pp}` : `${KIND_LABEL[mv.kind]} \u00B7 Pot ${mv.potenza} \u00B7 Prec ${mv.precisione} \u00B7 PP ${m.pp}/${mv.pp}`;
          detail.append(h('div', { class: 'mv' }, h('div', null, h('div', { style: { fontWeight: 800 } }, mv.nome), h('div', { class: 'info' }, info)), typeChip(mv.tipo)));
        });
      }
    }
    if (this.msg) detail.append(h('div', { class: 'note' }, this.msg));
    detail.append(h('button', { class: 'btn2 close', onClick: () => { this.closing = true; } }, 'Chiudi'));
    const kids = [list, detail];
    if (this.mode === 'actions') kids.push(h('div', { class: 'panel actionbox' }, h('h3', null, nameOf(c)), this.menu.el));
    if (this.mode === 'move') kids.push(h('div', { class: 'panel actionbox movebox' }, h('button', { class: 'btn2 primary', onClick: () => { this.confirmNow = true; } }, 'Metti qui')));
    this.el.replaceChildren(h('div', { class: 'party' }, ...kids));
  }
}

function statBar(r) {
  const el = h('div', { class: 'bar' }, h('i', { style: { width: Math.max(4, Math.min(100, r * 100)) + '%', background: '#5fa8ff' } }));
  return el;
}

export class StarterCard {
  constructor(game, speciesId, onResult) {
    this.game = game;
    this.sp = SPECIES[speciesId];
    this.onResult = onResult;
    const stats = statsAt(this.sp, 5);
    const col = TYPES[this.sp.tipi[0]];
    const pic = h('div', { class: 'pic' }, h('img', { src: this.sp.immagine, alt: this.sp.nome }));
    setBackgroundFor(pic, this.sp.tipi[0]);
    this.list = new OptionList([{ label: 'S\u00EC, lei!' }, { label: 'No' }], { cols: 2 });
    this.el = h('div', { class: 'starter' },
      h('div', { class: 'row' }, pic,
        h('div', { class: 'panel info', style: { borderColor: col.dark } },
          h('div', { class: 'nm' }, this.sp.nome, h('span', { class: 'muted', style: { fontSize: '0.5em' } }, 'Lv. 5')),
          h('div', { style: { margin: '6px 0 4px' } }, chips(this.sp.tipi)),
          h('div', { class: 'muted', style: { fontWeight: 800, marginBottom: '10px' } }, this.sp.categoria),
          STATS.map(([k, label]) => h('div', { class: 'stat' }, h('span', null, label), h('span', null, stats[k]), statBar(stats[k] / (k === 'ps' ? 40 : 25)))),
          h('div', { class: 'desc', style: { marginTop: '8px', color: '#4a3510' } }, firstSentence(this.sp.descrizione)))),
      h('div', { class: 'panel ask' }, h('div', { class: 'q' }, `Vuoi ${this.sp.nome} come tuo primo compagno?`), h('div', { class: 'btns' }, this.list.el)),
    );
  }

  update(dt, input) {
    const r = this.list.update(input);
    if (r === null) return null;
    this.onResult(r === 0);
    return 'close';
  }
}
