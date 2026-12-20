// Small helpers to build the interface out of HTML elements.
import { TYPES } from '../data/types.js';

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

export function typeChip(tipo) {
  const t = TYPES[tipo] || TYPES.Normale;
  return h('span', { class: 'chip', style: { background: t.color, textShadow: `0 1px 0 ${t.dark}` } }, tipo);
}

export const chips = (tipi) => h('span', { style: { display: 'inline-flex', gap: '5px', flexWrap: 'wrap' } }, tipi.map(typeChip));

export function hpBar(ratio) {
  const el = h('div', { class: 'bar' }, h('i'));
  const set = (r) => {
    const k = Math.max(0, Math.min(1, r));
    el.firstChild.style.width = (k * 100).toFixed(1) + '%';
    el.classList.toggle('mid', k <= 0.5 && k > 0.2);
    el.classList.toggle('low', k <= 0.2);
  };
  set(ratio);
  el.set = set;
  return el;
}

// A list of buttons you can drive with the keyboard (up/down/left/right, confirm, cancel) or with a tap.
// update(input) returns the picked index, -1 for cancel, or null.
export class OptionList {
  constructor(items, { cols = 1, className = '', cancel = true } = {}) {
    this.items = items;
    this.cols = cols;
    this.cancel = cancel;
    this.index = Math.max(0, items.findIndex((i) => !i.disabled));
    this.pending = null;
    this.el = h('div', { class: className, style: cols > 1 ? { display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '8px' } : {} });
    this.buttons = items.map((it, i) => {
      const b = h('button', {
        class: 'opt' + (it.className ? ' ' + it.className : '') + (it.disabled ? ' off' : ''),
        style: Object.assign({ margin: cols > 1 ? '0' : undefined }, it.style || {}),
        onClick: () => { if (!it.disabled) { this.index = i; this.pending = i; this.paint(); } },
        onPointerenter: () => { if (!it.disabled) { this.index = i; this.paint(); } },
      }, it.content || it.label, it.hint ? h('small', null, it.hint) : null);
      this.el.append(b);
      return b;
    });
    this.paint();
  }

  paint() {
    this.buttons.forEach((b, i) => b.classList.toggle('sel', i === this.index));
  }

  move(d) {
    const n = this.items.length;
    let i = this.index;
    for (let k = 0; k < n; k++) {
      i = (i + d + n) % n;
      if (!this.items[i].disabled) break;
    }
    this.index = i;
    this.paint();
  }

  update(input) {
    if (this.pending !== null) { const p = this.pending; this.pending = null; return p; }
    const c = this.cols;
    if (input.pressed('up')) this.move(c > 1 ? (this.index >= c ? -c : 0) : -1);
    else if (input.pressed('down')) this.move(c > 1 ? (this.index + c < this.items.length ? c : 0) : 1);
    else if (input.pressed('left')) this.move(c > 1 ? (this.index % c ? -1 : 0) : 0);
    else if (input.pressed('right')) this.move(c > 1 ? (this.index % c < c - 1 && this.index + 1 < this.items.length ? 1 : 0) : 0);
    if (input.pressed('confirm') && !this.items[this.index].disabled) return this.index;
    if (this.cancel && input.pressed('cancel')) return -1;
    return null;
  }
}

export function setBackgroundFor(el, tipo) {
  const t = TYPES[tipo] || TYPES.Normale;
  el.style.background = `linear-gradient(180deg, ${t.light} 0%, ${t.light} 55%, ${t.color} 100%)`;
}
