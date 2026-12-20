// L'Enciclopedia: tutte le creature in ordine di numero. Quelle incontrate mostrano immagine e tipo,
// quelle catturate anche la descrizione. Le altre sono "???".
import { h, chips, setBackgroundFor } from './dom.js';
import { SPECIES_LIST } from '../data/creatures.js';

const num = (n) => '#' + String(n).padStart(3, '0');

export class DexScreen {
  constructor(game) {
    this.game = game;
    this.hideHud = true;
    this.index = 0;
    this.el = h('div', { class: 'screen dim' });
    this.build();
  }

  status(sp) {
    const st = this.game.state;
    if (st.caught && st.caught[sp.id]) return 2;
    if (st.seen && st.seen[sp.id]) return 1;
    return 0;
  }

  update(dt, input) {
    const n = SPECIES_LIST.length;
    let moved = false;
    if (input.pressed('up')) { this.index = (this.index + n - 1) % n; moved = true; }
    if (input.pressed('down')) { this.index = (this.index + 1) % n; moved = true; }
    if (input.pressed('left')) { this.index = Math.max(0, this.index - 6); moved = true; }
    if (input.pressed('right')) { this.index = Math.min(n - 1, this.index + 6); moved = true; }
    if (this.picked !== undefined) { this.index = this.picked; this.picked = undefined; moved = true; }
    if (input.pressed('cancel') || input.pressed('menu') || this.closing) return 'close';
    if (moved) this.select();
    return null;
  }

  build() {
    const seen = SPECIES_LIST.filter((s) => this.status(s) >= 1).length;
    const caught = SPECIES_LIST.filter((s) => this.status(s) === 2).length;
    this.rows = SPECIES_LIST.map((sp, i) => {
      const s = this.status(sp);
      return h('button', { class: 'slot dexrow' + (s === 0 ? ' unseen' : ''), onClick: () => { this.picked = i; } },
        h('img', { src: sp.immagine, alt: '' }),
        h('div', { class: 't' }, h('div', null, s ? sp.nomeCompleto : '???'), h('div', { class: 'l' }, h('span', null, num(sp.n)), h('span', { class: 'ball' + (s === 2 ? ' on' : '') }))));
    });
    const list = h('div', { class: 'panel blue list' }, h('div', { class: 'coins' }, `Viste ${seen} \u00B7 Catturate ${caught} \u00B7 su ${SPECIES_LIST.length}`), this.rows);
    this.detail = h('div', { class: 'panel detail' });
    this.listEl = list;
    this.el.replaceChildren(h('div', { class: 'party dex' }, list, this.detail));
    this.select();
  }

  select() {
    this.rows.forEach((r, i) => r.classList.toggle('sel', i === this.index));
    this.rows[this.index].scrollIntoView({ block: 'nearest' });
    const sp = SPECIES_LIST[this.index];
    const s = this.status(sp);
    const d = this.detail;
    d.replaceChildren();
    const portrait = h('div', { class: 'portrait' + (s === 0 ? ' unseen' : '') }, h('img', { src: sp.immagine, alt: s ? sp.nomeCompleto : '???' }));
    setBackgroundFor(portrait, s ? sp.tipi[0] : 'Normale');
    d.append(...[
      h('div', { class: 'top' }, portrait, h('div', { style: { flex: 1, minWidth: 0 } },
        h('div', { class: 'muted', style: { fontWeight: '800' } }, num(sp.n)),
        h('div', { class: 'nm' }, s ? sp.nomeCompleto : '???'),
        s ? h('div', { class: 'muted', style: { fontWeight: '800', margin: '2px 0 6px' } }, sp.categoria) : null,
        s ? chips(sp.tipi) : null)),
      s === 0 ? h('div', { class: 'desc' }, 'Non hai ancora incontrato questa creatura.') : null,
      s >= 1 ? h('div', { class: 'stat2' }, h('span', null, s === 2 ? 'Catturata \u2713' : 'Vista, non ancora catturata'), s === 2 ? h('span', null, `Altezza ${sp.altezza}`) : null, s === 2 ? h('span', null, `Peso ${sp.peso}`) : null) : null,
      s >= 1 ? h('div', { class: 'desc' }, sp.descrizione) : null,
      h('button', { class: 'btn2 close', onClick: () => { this.closing = true; } }, 'Chiudi'),
    ].filter(Boolean));
  }
}
