// The medals screen: the eight gyms of Lumeria, with a round medal for each one you have won.
import { h } from './dom.js';
import { GYMS, medalName } from '../data/gyms.js';
import { TYPES } from '../data/types.js';

export class MedalsScreen {
  constructor(game) {
    this.game = game;
    this.hideHud = true;
    const st = game.state;
    const won = GYMS.filter((g) => st.flags[g.flag]).length;
    const cards = GYMS.map((g) => {
      const has = Boolean(st.flags[g.flag]);
      const t = TYPES[g.tipo];
      return h('div', { class: 'medal' + (has ? ' has' : ''), style: { '--mc': g.color, '--md': t ? t.dark : '#444' } },
        h('div', { class: 'medal-disc' }, has ? h('span', { text: g.tipo[0] }) : h('span', { text: '?' })),
        h('b', { text: has ? medalName(g) : 'Medaglia ???' }),
        h('small', { text: has ? `${g.citta} \u2022 ${g.capo}` : g.later ? 'Ancora da scoprire' : `${g.citta} \u2022 ${g.capo}` }),
      );
    });
    this.el = h('div', { class: 'screen dim' }, h('div', { class: 'panel medals' },
      h('h3', { text: `Medaglie (${won}/8)` }),
      h('div', { class: 'medal-grid' }, cards),
      h('p', { class: 'hint', text: 'Ogni Medaglia porta il nome del Faro che hai riacceso. Premi X o Esc per chiudere.' }),
    ));
  }

  update(dt, input) {
    if (input.pressed('cancel') || input.pressed('menu') || input.pressed('confirm')) return 'close';
    return null;
  }
}
