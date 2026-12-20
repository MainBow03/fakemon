// Le schermate degli oggetti: la domanda Sì/No, lo Zaino e il Negozio.
import { h, OptionList } from './dom.js';
import { ITEMS, ITEM_LIST, countOf, takeItem, addItem } from '../data/items.js';

// Una domanda con due o più risposte. Alla chiusura, this.result è l'indice scelto (-1 se hai annullato).
export class AskBox {
  constructor(game, question, options) {
    this.game = game;
    this.result = -1;
    this.list = new OptionList(options.map((label) => ({ label })), { className: 'menulist' });
    this.el = h('div', { class: 'screen' }, h('div', { class: 'panel askbox' }, h('div', { class: 'q' }, question), this.list.el));
  }

  update(dt, input) {
    const r = this.list.update(input);
    if (r === null) return null;
    this.result = r;
    return 'close';
  }
}

const coinsLabel = (state) => `${state.coins || 0} monete`;

// ---------------------------------------------------------------- Zaino
export class BagScreen {
  constructor(game, openParty) {
    this.game = game;
    this.hideHud = true;
    this.openParty = openParty; // (itemId, onDone) => apre la squadra per scegliere su chi usare l'oggetto
    this.index = 0;
    this.msg = '';
    this.el = h('div', { class: 'screen dim' });
    this.onClose = null;
    this.render();
  }

  get ids() {
    return ITEM_LIST.map((i) => i.id).filter((id) => countOf(this.game.state, id) > 0);
  }

  update(dt, input) {
    const ids = this.ids;
    const n = ids.length;
    if (this.index >= n) this.index = Math.max(0, n - 1);
    let dirty = false;
    if (n && input.pressed('up')) { this.index = (this.index + n - 1) % n; this.msg = ''; dirty = true; }
    if (n && input.pressed('down')) { this.index = (this.index + 1) % n; this.msg = ''; dirty = true; }
    if (this.picked !== undefined) { this.index = this.picked; this.picked = undefined; this.msg = ''; dirty = true; }
    if (input.pressed('confirm') || this.useNow) { this.useNow = false; this.use(); dirty = true; }
    if (input.pressed('cancel') || input.pressed('menu') || this.closing) return 'close';
    if (dirty) this.render();
    return null;
  }

  use() {
    const id = this.ids[this.index];
    if (!id) return;
    const it = ITEMS[id];
    if (it.tipo === 'cura') this.openParty(id, () => this.render());
    else this.msg = 'Si lancia solo durante una lotta, contro una creatura selvatica.';
  }

  render() {
    const st = this.game.state;
    const ids = this.ids;
    const slots = ids.map((id, i) => h('button', { class: 'slot item' + (i === this.index ? ' sel' : ''), onClick: () => { this.picked = i; } },
      h('span', { class: 'ico ' + ITEMS[id].tipo + (id === 'sfera_potenziata' ? ' pot' : '') }),
      h('div', { class: 't' }, h('div', null, ITEMS[id].nome), h('div', { class: 'l' }, h('span', null, '\u00D7' + countOf(st, id))))));
    if (!slots.length) slots.push(h('div', { class: 'muted', style: { padding: '10px', fontWeight: '800' } }, 'Lo zaino \u00E8 vuoto.'));
    const list = h('div', { class: 'panel blue list' }, h('div', { class: 'coins' }, '\u25CF ', coinsLabel(st)), slots);
    const id = ids[this.index];
    const detail = h('div', { class: 'panel detail' });
    if (id) {
      const it = ITEMS[id];
      detail.append(
        h('div', { class: 'nm' }, it.nome),
        h('div', { class: 'muted', style: { fontWeight: '800', margin: '4px 0 10px' } }, `Ne hai ${countOf(st, id)}`),
        h('div', { class: 'desc' }, it.desc),
        h('div', { style: { marginTop: '14px' } }, h('button', { class: 'btn2 primary', onClick: () => { this.useNow = true; } }, it.tipo === 'cura' ? 'Usa su una creatura' : 'Solo in lotta')),
      );
    }
    if (this.msg) detail.append(h('div', { class: 'note' }, this.msg));
    detail.append(h('button', { class: 'btn2 close', onClick: () => { this.closing = true; } }, 'Chiudi'));
    this.el.replaceChildren(h('div', { class: 'party bag' }, list, detail));
  }
}

// ---------------------------------------------------------------- Negozio
export class ShopScreen {
  constructor(game, shopName = 'Emporio') {
    this.game = game;
    this.hideHud = true;
    this.shopName = shopName;
    this.index = 0;
    this.qty = 1;
    this.msg = 'Cosa ti serve?';
    this.el = h('div', { class: 'screen dim' });
    this.render();
  }

  update(dt, input) {
    const n = ITEM_LIST.length;
    let dirty = false;
    if (input.pressed('up')) { this.index = (this.index + n - 1) % n; this.qty = 1; dirty = true; }
    if (input.pressed('down')) { this.index = (this.index + 1) % n; this.qty = 1; dirty = true; }
    if (input.pressed('left')) { this.addQty(-1); dirty = true; }
    if (input.pressed('right')) { this.addQty(1); dirty = true; }
    if (this.picked !== undefined) { this.index = this.picked; this.qty = 1; this.picked = undefined; dirty = true; }
    if (this.qtyDelta) { this.addQty(this.qtyDelta); this.qtyDelta = 0; dirty = true; }
    if (input.pressed('confirm') || this.buyNow) { this.buyNow = false; this.buy(); dirty = true; }
    if (input.pressed('cancel') || input.pressed('menu') || this.closing) return 'close';
    if (dirty) this.render();
    return null;
  }

  get item() { return ITEM_LIST[this.index]; }

  addQty(d) {
    const max = Math.max(1, Math.min(99, Math.floor((this.game.state.coins || 0) / this.item.prezzo)));
    this.qty = Math.max(1, Math.min(max, this.qty + d));
  }

  buy() {
    const st = this.game.state;
    const it = this.item;
    const cost = it.prezzo * this.qty;
    if ((st.coins || 0) < cost) { this.msg = 'Non hai abbastanza monete!'; return; }
    st.coins -= cost;
    addItem(st, it.id, this.qty);
    this.msg = `Hai comprato ${this.qty} \u00D7 ${it.nome}. Grazie!`;
    this.qty = 1;
    this.addQty(0);
  }

  render() {
    const st = this.game.state;
    const slots = ITEM_LIST.map((it, i) => h('button', { class: 'slot item' + (i === this.index ? ' sel' : ''), onClick: () => { this.picked = i; } },
      h('span', { class: 'ico ' + it.tipo + (it.id === 'sfera_potenziata' ? ' pot' : '') }),
      h('div', { class: 't' }, h('div', null, it.nome), h('div', { class: 'l' }, h('span', null, `${it.prezzo} monete`), h('span', null, `ne hai ${countOf(st, it.id)}`)))));
    const list = h('div', { class: 'panel blue list' }, h('div', { class: 'coins' }, '\u25CF ', coinsLabel(st)), slots);
    const it = this.item;
    const total = it.prezzo * this.qty;
    const detail = h('div', { class: 'panel detail' },
      h('div', { class: 'nm' }, it.nome),
      h('div', { class: 'muted', style: { fontWeight: '800', margin: '4px 0 10px' } }, `${it.prezzo} monete ciascuna \u00B7 ne hai ${countOf(st, it.id)}`),
      h('div', { class: 'desc' }, it.desc),
      h('div', { class: 'qty' },
        h('button', { class: 'btn2', onClick: () => { this.qtyDelta = -1; } }, '\u2039'),
        h('b', null, `\u00D7 ${this.qty}`),
        h('button', { class: 'btn2', onClick: () => { this.qtyDelta = 1; } }, '\u203A'),
        h('span', { class: 'total' }, `Totale: ${total} monete`)),
      h('div', { style: { marginTop: '12px' } }, h('button', { class: 'btn2 primary', onClick: () => { this.buyNow = true; } }, 'Compra')),
      h('div', { class: 'note' }, this.msg),
      h('div', { class: 'muted', style: { marginTop: '8px', fontSize: '12px', fontWeight: '700' } }, '\u2191\u2193 oggetto \u00B7 \u2190\u2192 quantit\u00E0 \u00B7 Invio compra \u00B7 Esc esci'),
      h('button', { class: 'btn2 close', onClick: () => { this.closing = true; } }, 'Esci'));
    this.el.replaceChildren(h('div', { class: 'party bag' }, list, detail));
  }
}

export { takeItem };
