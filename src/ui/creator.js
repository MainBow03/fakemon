// The character creator. Shown at the start of a new game (and from the menu, "Aspetto").
// A 3D preview turns on the stage while you choose: body, 20 hairstyles, accessories, colours.
import { h } from './dom.js';
import {
  SKINS, HAIR_COLORS, TOP_COLORS, BOTTOM_COLORS, SHOE_COLORS, ACC_COLORS, HAIRSTYLES, ACCESSORIES,
  DEFAULT_AVATAR, DEFAULT_AVATAR_F, cleanAvatar, randomAvatar, avatarToLook, loadAvatar, saveAvatar,
} from '../data/avatar.js';

const TABS = ['Corpo', 'Capelli', 'Accessori', 'Vestiti'];

export class AvatarCreator {
  constructor(game, { mode = 'new' } = {}) {
    this.game = game;
    this.mode = mode;
    this.viewMode = 'stage';
    this.hideHud = true;
    this.original = game.state.avatar ? cleanAvatar({ ...game.state.avatar }) : null;
    this.avatar = cleanAvatar({ ...(game.state.avatar || loadAvatar() || DEFAULT_AVATAR) });
    this.tab = 0;
    this.focus = 0; // 0 = tab bar, 1..n = rows, n + 1 = the two buttons at the bottom
    this.foot = 1;
    this.done = false;
    this.cancelled = false;
    this.rowsEl = h('div', { class: 'rows' });
    this.tabsEl = h('div', { class: 'tabs' });
    this.footEl = h('div', { class: 'foot' });
    this.titleEl = h('div', { class: 'panel title' }, mode === 'new' ? 'Nuova partita' : 'Aspetto');
    this.side = h('div', { class: 'panel side' },
      h('h2', null, mode === 'new' ? 'Crea il tuo personaggio' : 'Cambia il tuo aspetto', h('small', null, 'Frecce: scegli \u00B7 \u2190 \u2192 cambia \u00B7 Invio conferma')),
      this.tabsEl, this.rowsEl, this.footEl);
    const turn = (d) => () => { game.view.stage.spin = false; game.view.stage.angle += d; };
    this.turnEl = h('div', { class: 'turn' },
      h('button', { class: 'btn2', title: 'Ruota a sinistra', onClick: turn(-0.8) }, '\u21BA'),
      h('button', { class: 'btn2', title: 'Ruota a destra', onClick: turn(0.8) }, '\u21BB'),
      h('button', { class: 'btn2', title: 'Rotazione automatica', onClick: () => { game.view.stage.spin = !game.view.stage.spin; } }, '\u25B6'),
      h('button', { class: 'btn2', title: 'Cammina', onClick: () => { const s = game.view.stage; s.walkAmount = s.walkAmount ? 0 : 1; } }, '\uD83D\uDEB6'));
    this.el = h('div', { class: 'screen creator' }, this.titleEl, this.turnEl,
      h('div', { class: 'help' }, 'Trascina le frecce o tocca i colori. Puoi cambiare aspetto in qualsiasi momento dal Menu.'), this.side);
    this.render();
    this.preview();
  }

  // ------------------------------------------------------------------ the rows of each tab
  rowsOf() {
    const a = this.avatar;
    const g = a.genere;
    const choice = (key, label, list, colorKey) => ({
      kind: 'choice', key, label, count: list.length,
      get: () => a[key], set: (i) => { a[key] = i; },
      name: () => list[a[key]][1] || list[a[key]], colorKey,
    });
    const swatch = (key, label, colors) => ({
      kind: 'swatch', key, label, count: colors.length, colors,
      get: () => a[key], set: (i) => { a[key] = i; }, name: () => colors[a[key]].nome,
    });
    if (this.tab === 0) {
      return [
        { kind: 'sex', key: 'genere', label: 'Personaggio', count: 2, get: () => (g === 'M' ? 0 : 1), set: (i) => this.setGender(i === 0 ? 'M' : 'F'), name: () => (g === 'M' ? 'Maschio' : 'Femmina') },
        swatch('pelle', 'Tonalit\u00E0 della pelle', SKINS),
      ];
    }
    if (this.tab === 1) {
      return [
        choice('capelli', 'Pettinatura', HAIRSTYLES[g]),
        swatch('coloreCapelli', 'Colore dei capelli', HAIR_COLORS),
      ];
    }
    if (this.tab === 2) {
      const rows = [choice('testa', 'Testa', ACCESSORIES.testa)];
      if (a.testa) rows.push(swatch('coloreTesta', 'Colore (testa)', ACC_COLORS));
      rows.push(choice('viso', 'Viso', ACCESSORIES.viso));
      rows.push(choice('collo', 'Collo', ACCESSORIES.collo));
      if (a.collo) rows.push(swatch('coloreCollo', 'Colore (collo)', ACC_COLORS));
      rows.push(choice('schiena', 'Schiena', ACCESSORIES.schiena));
      if (a.schiena) rows.push(swatch('coloreSchiena', 'Colore (schiena)', ACC_COLORS));
      return rows;
    }
    return [
      swatch('top', g === 'M' ? 'Maglia' : 'Top', TOP_COLORS),
      swatch('bottom', g === 'M' ? 'Pantaloni' : 'Gonna', BOTTOM_COLORS),
      swatch('scarpe', 'Scarpe', SHOE_COLORS),
    ];
  }

  setGender(g) {
    if (this.avatar.genere === g) return;
    const keep = this.avatar;
    const base = g === 'F' ? DEFAULT_AVATAR_F : DEFAULT_AVATAR;
    // new body: new default hairstyle, everything else (colours, accessories) stays
    this.avatar = cleanAvatar({ ...keep, genere: g, capelli: base.capelli });
  }

  // ------------------------------------------------------------------ drawing the panel
  render() {
    this.rows = this.rowsOf();
    const nrows = this.rows.length;
    if (this.focus > nrows + 1) this.focus = nrows + 1;
    this.tabsEl.replaceChildren(...TABS.map((t, i) => h('button', {
      class: (i === this.tab ? 'on ' : '') + (this.focus === 0 && i === this.tab ? 'sel' : ''),
      onClick: () => { this.tab = i; this.focus = 0; this.render(); },
    }, t)));
    this.rowsEl.replaceChildren(...this.rows.map((r, i) => this.rowEl(r, i + 1)));
    this.footEl.replaceChildren(
      h('button', { class: 'btn2' + (this.focus === nrows + 1 && this.foot === 0 ? ' sel' : ''), onClick: () => this.randomize() }, '\uD83C\uDFB2 Casuale'),
      h('button', { class: 'btn2 primary' + (this.focus === nrows + 1 && this.foot === 1 ? ' sel' : ''), onClick: () => this.finish() }, this.mode === 'new' ? 'Inizia l\u2019avventura!' : 'Fatto'),
    );
    const sel = this.rowsEl.querySelector('.rw.sel');
    if (sel) sel.scrollIntoView({ block: 'nearest' });
  }

  rowEl(r, idx) {
    const focused = this.focus === idx;
    const set = (i) => { r.set(i); this.focus = idx; this.render(); this.preview(); };
    const wrap = (d) => set((r.get() + d + r.count) % r.count);
    let body;
    if (r.kind === 'choice') {
      body = h('div', { class: 'pick' },
        h('button', { class: 'arrow', onClick: () => wrap(-1) }, '\u25C0'),
        h('div', { class: 'name' }, r.name()),
        h('button', { class: 'arrow', onClick: () => wrap(1) }, '\u25B6'));
    } else if (r.kind === 'sex') {
      body = h('div', { class: 'sex' },
        h('button', { class: r.get() === 0 ? 'on' : '', onClick: () => set(0) }, '\u2642 Maschio'),
        h('button', { class: r.get() === 1 ? 'on' : '', onClick: () => set(1) }, '\u2640 Femmina'));
    } else {
      body = h('div', { class: 'swatches' }, r.colors.map((c, i) => h('button', {
        class: 'sw' + (i === r.get() ? ' on' : ''), title: c.nome, style: { background: c.c }, onClick: () => set(i),
      })));
    }
    const value = r.kind === 'choice' ? `${r.get() + 1}/${r.count}` : r.kind === 'swatch' ? r.name() : '';
    return h('div', { class: 'rw' + (focused ? ' sel' : '') }, h('div', { class: 'lb' }, h('span', null, r.label), h('span', { class: 'v' }, value)), body);
  }

  preview() {
    this.game.view.stage.setLook(avatarToLook(this.avatar));
  }

  randomize() {
    this.avatar = randomAvatar();
    this.render();
    this.preview();
  }

  finish() {
    this.done = true;
  }

  // ------------------------------------------------------------------ keyboard
  update(dt, input) {
    // keep the character in the free part of the screen
    const W = innerWidth; const H = innerHeight;
    const portrait = W / H < 0.8 || W < 700;
    if (portrait) this.game.view.stage.layout(0.5, 0.23, 8.2);
    else this.game.view.stage.layout((W - Math.min(430, W * 0.46)) / 2 / W, 0.5, 6.2);

    if (this.done) return this.close(true);
    if (input.pressed('cancel') && this.mode === 'edit') return this.close(false);
    const n = this.rows.length;
    let dirty = false;
    if (input.pressed('up')) { this.focus = (this.focus + n + 1) % (n + 2); dirty = true; }
    if (input.pressed('down')) { this.focus = (this.focus + 1) % (n + 2); dirty = true; }
    const dx = (input.pressed('right') ? 1 : 0) - (input.pressed('left') ? 1 : 0);
    if (dx) {
      if (this.focus === 0) { this.tab = (this.tab + dx + TABS.length) % TABS.length; dirty = true; } else if (this.focus <= n) {
        const r = this.rows[this.focus - 1];
        r.set((r.get() + dx + r.count) % r.count);
        dirty = true;
        this.preview();
        this.rows = this.rowsOf();
        if (this.focus > this.rows.length) this.focus = this.rows.length;
      } else { this.foot = this.foot ? 0 : 1; dirty = true; }
    }
    if (input.pressed('confirm')) {
      if (this.focus === 0) { this.tab = (this.tab + 1) % TABS.length; dirty = true; } else if (this.focus <= n) { this.focus = Math.min(n + 1, this.focus + 1); dirty = true; } else if (this.foot === 0) this.randomize();
      else return this.close(true);
    }
    if (dirty) this.render();
    return null;
  }

  close(save) {
    const g = this.game;
    if (save) {
      g.state.avatar = cleanAvatar(this.avatar);
      saveAvatar(g.state.avatar);
    } else if (this.original) g.state.avatar = this.original;
    g.view.world.refreshPlayer();
    g.view.stage.spin = true;
    g.view.stage.walkAmount = 0;
    this.saved = save;
    return 'close';
  }
}
