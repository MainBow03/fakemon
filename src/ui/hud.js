// What is always on the screen while you walk: place name, your first creature, a menu button, the fade.
import { h, hpBar } from './dom.js';
import { SPECIES, nameOf } from '../data/creatures.js';

export class Hud {
  constructor(root, game) {
    this.game = game;
    this.banner = h('div', { id: 'banner', class: 'panel' });
    this.img = h('img', { alt: '' });
    this.nm = h('span');
    this.lv = h('span', { class: 'muted' });
    this.bar = hpBar(1);
    this.card = h('div', { id: 'partycard', class: 'panel' }, this.img, h('div', { style: { flex: 1 } }, h('div', { class: 'nm' }, this.nm, this.lv), this.bar));
    this.menuBtn = h('button', { id: 'menubtn', class: 'btn2', onPointerdown: (e) => { e.preventDefault(); game.input.press('menu', 'hud'); game.input.release('menu', 'hud'); } }, '\u2630 Menu');
    this.hint = h('div', { id: 'hint' }, h('b', null, 'Frecce'), ' o ', h('b', null, 'WASD'), ' per muoverti \u00B7 ', h('b', null, 'Z'), ' / ', h('b', null, 'Invio'), ' per parlare \u00B7 tieni ', h('b', null, 'X'), ' per correre \u00B7 ', h('b', null, 'C'), ' compagno \u00B7 ', h('b', null, 'Esc'), ' menu');
    this.fade = h('div', { id: 'fade' });
    this.debug = h('div', { id: 'debug' });
    this.el = h('div', { id: 'hud' }, this.banner, this.card, this.menuBtn, this.hint, this.fade, this.debug);
    root.append(this.el);
    this.last = '';
    this.bannerT = -1;
  }

  setVisible(v) {
    this.el.style.display = v ? '' : 'none';
  }

  showBanner(text) {
    this.banner.textContent = text;
    this.banner.classList.add('show');
    this.bannerT = 2.6;
  }

  hideBanner() {
    this.banner.classList.remove('show');
    this.bannerT = -1;
  }

  update(dt) {
    if (this.bannerT > 0) { this.bannerT -= dt; if (this.bannerT <= 0) this.banner.classList.remove('show'); }
    const c = this.game.state.team[0];
    const key = c ? `${c.uid}|${c.lv}|${c.ps}|${c.stats.ps}|${c.soprannome}` : '';
    if (key === this.last) return;
    this.last = key;
    this.card.classList.toggle('on', Boolean(c));
    if (!c) return;
    this.img.src = SPECIES[c.specie].immagine;
    this.nm.textContent = nameOf(c);
    this.lv.textContent = 'Lv.' + c.lv;
    this.bar.set(c.ps / c.stats.ps);
  }

  setFade(a) {
    this.fade.style.opacity = String(Math.max(0, Math.min(1, a)));
  }
}
