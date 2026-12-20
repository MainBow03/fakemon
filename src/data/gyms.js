// The gyms, their leaders and the medals (stage 5: the first four gyms; the other four come in stage 7).
// Everything here is data. To make a gym easier or harder change the levels of "team".

// One entry per gym: type, town, leader, the Faro it watches over, and the flag that remembers the win.
export const GYMS = [
  { id: 'foglia', tipo: 'Erba', citta: 'Frondalto', capo: 'Edera', faro: 'Radice', flag: 'tr_edera', color: '#7ac74c' },
  { id: 'acqua', tipo: 'Acqua', citta: 'Marenza', capo: 'Coralia', faro: 'Maree', flag: 'tr_coralia', color: '#6390f0' },
  { id: 'roccia', tipo: 'Roccia', citta: 'Cavalume', capo: 'Petra', faro: 'Cuore di Pietra', flag: 'tr_petra', color: '#b6a136' },
  { id: 'elettro', tipo: 'Elettro', citta: 'Voltara', capo: 'Saetta', faro: 'Folgore', flag: 'tr_saetta', color: '#f7d02c' },
  { id: 'fuoco', tipo: 'Fuoco', citta: 'Ardenza', capo: 'Ignazio', faro: 'Brace', flag: 'tr_ignazio', color: '#ee8130', later: true },
  { id: 'ghiaccio', tipo: 'Ghiaccio', citta: 'Cimabianca', capo: 'Brina', faro: 'Gelo', flag: 'tr_brina', color: '#96d9d6', later: true },
  { id: 'volante', tipo: 'Volante', citta: 'Altoventi', capo: 'Aliseo', faro: 'Venti', flag: 'tr_aliseo', color: '#a98ff3', later: true },
  { id: 'buio', tipo: 'Buio', citta: 'Vecchiombra', capo: 'Ebano', faro: 'Crepuscolo', flag: 'tr_ebano', color: '#705746', later: true },
];

export const medalsOf = (st) => GYMS.filter((g) => st.flags[g.flag]);
export const medalName = (g) => `Medaglia ${g.faro}`;

// The leaders: team (species and level), dialogue before and after, coins, and the scene that follows the win.
export const LEADERS = {
  edera: {
    id: 'edera', name: 'Edera', coins: 600, then: 'medal_foglia',
    team: [{ specie: 'ranacappa', lv: 10 }, { specie: 'verdalith', lv: 12 }],
    intro: [
      'Benvenuto nella palestra di Frondalto! Io sono Edera, custode del Faro Radice.',
      'Il nostro bosco ascolta chi sa aspettare e punisce chi ha fretta. Vediamo che tipo sei!',
    ],
    lose: 'Le tue radici sono profonde, allenatore. Hai vinto con onore.',
    after: ['Il Faro Radice è tornato a splendere grazie a te.', 'Sul Sentiero 2 si aggira gente col mantello nero. Fai attenzione: hanno già spento un Faro.'],
  },
  coralia: {
    id: 'coralia', name: 'Coralia', coins: 900, then: 'medal_acqua',
    team: [{ specie: 'gemmelfino-zaffiro', lv: 16 }, { specie: 'gemmelfino-smeraldo', lv: 17 }, { specie: 'ondapalo', lv: 18 }],
    intro: [
      'Io sono Coralia, capopalestra di Marenza e guardiana del Faro Maree.',
      'Il mare è calmo solo con chi lo ascolta. Mostrami come ti muovi tra le onde!',
    ],
    lose: 'Un\u2019onda perfetta! Mi hai travolta.',
    after: ['Il Faro Maree splende di nuovo: grazie! Ora le barche possono salpare.', 'Verso Scoglietto trovi la costa e poi una grotta lunga e scura. Portati delle Pozioni!'],
  },
  petra: {
    id: 'petra', name: 'Petra', coins: 1200, then: 'medal_roccia',
    team: [{ specie: 'matrioshale', lv: 22 }, { specie: 'ruvel', lv: 23 }, { specie: 'cragmar', lv: 24 }],
    intro: [
      'Io sono Petra. A Cavalume si costruisce con pazienza: un sasso alla volta.',
      'Hai spinto i miei massi, vediamo se spingi bene anche le tue creature!',
    ],
    lose: 'Nemmeno una crepa\u2026 hai la pazienza di una montagna.',
    after: ['Il Faro Cuore di Pietra illumina la città. Grazie.', 'A Voltara troverai un capopalestra molto diverso da me: scariche, musica e tanto rumore!'],
  },
  saetta: {
    id: 'saetta', name: 'Saetta', coins: 1600, then: 'medal_elettro',
    team: [{ specie: 'voltpupa', lv: 27 }, { specie: 'voltusk', lv: 28 }, { specie: 'fulmitigre', lv: 29 }, { specie: 'thundernax', lv: 30 }],
    intro: [
      'Wooo! Benvenuto nello stadio di Voltara! Io sono Saetta!',
      'Qui ogni lotta è uno spettacolo: tieni il ritmo, o ti friggo!',
    ],
    lose: 'Che scarica! Mi hai fulminato!',
    after: ['Il Faro Folgore è tornato a splendere! Il pubblico è in delirio.', 'Con quattro Medaglie puoi partecipare al Torneo della Potenza!'],
  },
};
