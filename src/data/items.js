// Gli oggetti del gioco: cosa fanno e quanto costano (in monete).
//   tipo 'cura'  -> ridà PS a una creatura (anche in lotta)
//   tipo 'sfera' -> serve a catturare una creatura selvatica (solo in lotta); "mult" rende la cattura più facile
export const ITEMS = {
  pozione: {
    id: 'pozione', nome: 'Pozione', tipo: 'cura', cura: 20, prezzo: 100,
    desc: 'Una pozione alle bacche: ridà 20 PS a una creatura.',
  },
  superpozione: {
    id: 'superpozione', nome: 'Superpozione', tipo: 'cura', cura: 60, prezzo: 250,
    desc: 'Una pozione concentrata di bacche e miele: ridà 60 PS a una creatura.',
  },
  sfera: {
    id: 'sfera', nome: 'Sfera', tipo: 'sfera', mult: 1, prezzo: 60,
    desc: 'Una sfera per catturare le creature selvatiche. Più la creatura è ferita, più è facile.',
  },
  sfera_potenziata: {
    id: 'sfera_potenziata', nome: 'Sfera potenziata', tipo: 'sfera', mult: 2, prezzo: 150,
    desc: 'Una sfera con un nucleo luminoso: cattura molto più facilmente di una Sfera normale.',
  },
};

export const ITEM_LIST = Object.values(ITEMS);

// Cosa hai quando inizi una nuova partita (così puoi provare subito la cattura).
export const STARTING_ITEMS = { pozione: 3, sfera: 5, sfera_potenziata: 1 };
export const STARTING_COINS = 300;

// Gli oggetti che puoi usare dentro una lotta, nell'ordine in cui compaiono nello Zaino.
export const BATTLE_ITEMS = ['pozione', 'superpozione', 'sfera', 'sfera_potenziata'];

// Quante ne hai.
export const countOf = (state, id) => (state.items && state.items[id]) || 0;

export function addItem(state, id, n = 1) {
  state.items ||= {};
  state.items[id] = (state.items[id] || 0) + n;
}

// Toglie n oggetti. Restituisce false se non ne hai abbastanza.
export function takeItem(state, id, n = 1) {
  if (countOf(state, id) < n) return false;
  state.items[id] -= n;
  if (state.items[id] <= 0) delete state.items[id];
  return true;
}

// ---------------------------------------------------------------- la cattura
// Probabilità di catturare: tasso della specie (0..255, come "cattura" nei dati) x (1 - 0,66 x PS attuali / PS massimi) x sfera.
export function catchChance(creature, sp, ball) {
  const rate = (sp.cattura ?? 100) / 255;
  const hp = creature.ps / creature.stats.ps;
  const p = rate * (1 - 0.66 * hp) * (ball.mult || 1);
  return Math.max(0.02, Math.min(1, p));
}

// Il lancio: la sfera si scuote fino a 3 volte; ogni scossa ha probabilità p^(1/3) di riuscire, quindi catturi
// la creatura con probabilità p. Restituisce quante volte si è scossa e se è riuscita.
export function rollCatch(p, rand = Math.random) {
  const q = Math.cbrt(p);
  let shakes = 0;
  while (shakes < 3 && rand() < q) shakes++;
  return { shakes, caught: shakes === 3 };
}

export const SHAKE_TEXT = [
  'Oh no! La creatura è uscita dalla sfera!',
  'Uffa! Sembrava fatta!',
  'Accidenti! Ci è mancato pochissimo!',
];
