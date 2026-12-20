// The dialogue box at the bottom of the screen: typewriter text, speaker tag, page by page.
import { h } from './dom.js';

const CHARS_PER_SECOND = 55;
const PAGE_CHARS = 150;

// "text" is a string or an array of strings. Each string starts on a new page; long ones are cut at sentences.
export function paginate(text) {
  const list = Array.isArray(text) ? text : [text];
  const pages = [];
  for (const t of list) {
    if (t.length <= PAGE_CHARS) { pages.push(t); continue; }
    const parts = t.match(/[^.!?\u2026]+[.!?\u2026]*\s*/g) || [t];
    let cur = '';
    for (const p of parts) {
      if (cur && (cur + p).length > PAGE_CHARS) { pages.push(cur.trim()); cur = ''; }
      cur += p;
    }
    if (cur.trim()) pages.push(cur.trim());
  }
  return pages;
}

export class DialogBox {
  constructor(root, input) {
    this.active = false;
    this.pages = [];
    this.page = 0;
    this.shown = 0;
    this.name = null;
    this.onClose = null;
    this.input = input;
    this.textEl = h('span');
    this.whoEl = h('div', { class: 'who' });
    this.box = h('div', { class: 'panel box', onPointerdown: (e) => { e.preventDefault(); this.input.press('confirm', 'dialog-tap'); this.input.release('confirm', 'dialog-tap'); } },
      this.whoEl, this.textEl, h('span', { class: 'more' }, '\u25BC'));
    this.el = h('div', { id: 'dialog' }, this.box);
    root.append(this.el);
  }

  open(text, { name = null, onClose = null } = {}) {
    this.pages = paginate(text);
    this.page = 0;
    this.shown = 0;
    this.name = name;
    this.active = true;
    this.onClose = onClose;
    this.whoEl.textContent = name || '';
    this.whoEl.style.display = name ? 'block' : 'none';
    this.el.classList.add('on');
    this.el.classList.remove('done');
    this.textEl.textContent = '';
  }

  get pageLength() {
    return this.pages[this.page].length;
  }

  get pageDone() {
    return this.shown >= this.pageLength;
  }

  update(dt, input) {
    if (!this.active) return;
    if (!this.pageDone) {
      this.shown = Math.min(this.pageLength, this.shown + dt * CHARS_PER_SECOND);
      this.textEl.textContent = this.pages[this.page].slice(0, Math.floor(this.shown));
      if (this.pageDone) this.el.classList.add('done');
    }
    if (input.pressed('confirm') || input.pressed('cancel')) {
      if (!this.pageDone) {
        this.shown = this.pageLength;
        this.textEl.textContent = this.pages[this.page];
        this.el.classList.add('done');
      } else if (this.page < this.pages.length - 1) {
        this.page++;
        this.shown = 0;
        this.el.classList.remove('done');
      } else {
        this.active = false;
        this.el.classList.remove('on');
        if (this.onClose) this.onClose();
      }
    }
  }

  // show text without waiting for a key (battle messages): same box, closes by itself
  close() {
    this.active = false;
    this.el.classList.remove('on');
  }
}
