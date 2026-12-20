// Il Deposito: qui lasci le creature che non stanno nella squadra (massimo 6) e le riprendi.
// Frecce su/giù scelgono la creatura, sinistra/destra cambiano colonna, Invio la sposta dall'altra parte.
import { h, hpBar } from './dom.js';
import { SPECIES, nameOf } from '../data/creatures.js';
import { MAX_TEAM, deposit, withdraw, canDeposit } from '../systems/party.js';

export class DepositScreen {
  constructor(game) {
    this.game = game;
    this.hideHud = true;
    this.col = 0; // 0 = squadra, 1 = deposito
    this.idx = [0, 0];
    this.msg = 'Sposta le creature con Invio.';
    this.el = h('div', { class: 'screen dim' });
    this.render();
  }

  lists() { return [this.game.state.team, this.game.state.box]; }

  update(dt, input) {
    const L = this.lists();
    let dirty = false;
    const n = L[this.col].length;
    if (n && input.pressed('up')) { this.idx[this.col] = (this.idx[this.col] + n - 1) % n; dirty = true; }
    if (n && input.pressed('down')) { this.idx[this.col] = (this.idx[this.col] + 1) % n; dirty = true; }
    if (input.pressed('left') && this.col !== 0) { this.col = 0; dirty = true; }
    if (input.pressed('right') && this.col !== 1) { this.col = 1; dirty = true; }
    if (this.picked) { this.col = this.picked[0]; this.idx[this.col] = this.picked[1]; this.picked = null; dirty = true; }
    if (input.pressed('confirm') || this.moveNow) { this.moveNow = false; this.move(); dirty = true; }
    if (input.pressed('cancel') || input.pressed('menu') || this.closing) return 'close';
    if (dirty) this.render();
    return null;
  }

  move() {
    const st = this.game.state;
    const i = this.idx[this.col];
    if (this.col === 0) {
      const c = st.team[i];
      if (!c) return;
      if (!canDeposit(st, i)) { this.msg = 'Deve restare in squadra almeno una creatura in grado di lottare!'; return; }
      deposit(st, i);
      this.msg = `${nameOf(c)} \u00E8 stato lasciato al Deposito.`;
    } else {
      const c = st.box[i];
      if (!c) return;
      if (!withdraw(st, i)) { this.msg = `La squadra \u00E8 al completo (${MAX_TEAM} creature)!`; return; }
      this.msg = `${nameOf(c)} si unisce alla squadra.`;
    }
    const n = this.lists()[this.col].length;
    this.idx[this.col] = Math.max(0, Math.min(this.idx[this.col], n - 1));
  }

  row(c, col, i) {
    const sp = SPECIES[c.specie];
    return h('button', { class: 'slot' + (this.col === col && this.idx[col] === i ? ' sel' : ''), onClick: () => { this.picked = [col, i]; } },
      h('img', { src: sp.immagine, alt: '' }),
      h('div', { class: 't' }, h('div', null, nameOf(c)), h('div', { class: 'l' }, h('span', null, 'Lv.' + c.lv), h('span', null, `${c.ps}/${c.stats.ps}`)), hpBar(c.ps / c.stats.ps)));
  }

  render() {
    const [team, box] = this.lists();
    const a = h('div', { class: 'panel blue list' + (this.col === 0 ? ' on' : '') }, h('div', { class: 'coins' }, `Squadra ${team.length}/${MAX_TEAM}`),
      team.map((c, i) => this.row(c, 0, i)));
    const b = h('div', { class: 'panel blue list' + (this.col === 1 ? ' on' : '') }, h('div', { class: 'coins' }, `Deposito (${box.length})`),
      box.length ? box.map((c, i) => this.row(c, 1, i)) : h('div', { class: 'muted', style: { padding: '10px', fontWeight: '800' } }, 'Il deposito \u00E8 vuoto.'));
    const foot = h('div', { class: 'panel depofoot' }, h('span', null, this.msg),
      h('button', { class: 'btn2 primary', onClick: () => { this.moveNow = true; } }, this.col === 0 ? 'Lascia al Deposito' : 'Porta in squadra'),
      h('button', { class: 'btn2', onClick: () => { this.closing = true; } }, 'Chiudi'));
    this.el.replaceChildren(h('div', { class: 'depo' }, a, b, foot));
  }
}
