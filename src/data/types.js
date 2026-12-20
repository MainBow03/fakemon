// The 18 types of the game and the effectiveness chart.
//
// Everything here is plain data. To change a relation, edit the CHART below:
//   each type lists the types it hits for double damage (x2), half damage (x0.5)
//   and the types it cannot hurt at all (x0).
// A move that hits a creature with two types multiplies both results (x4, x1, x0.25...).
//
// The 8 gym types are Erba, Acqua, Roccia, Elettro, Fuoco, Ghiaccio, Volante and Buio.
// The other 10 (Normale, Veleno, Terra, Psico, Coleottero, Drago, Acciaio, Folletto, Lotta, Spettro) belong
// to wild creatures, the Cerchio dell'Eclissi and the Torneo della Potenza.
// Terra was added in stage 3, when the sheets of Lunear and Hydrashell asked for it;
// Lotta and Spettro were added right after, for Plasty, Sporella and Necrolith.

export const TYPES = {
  Normale:    { color: '#a8a77a', dark: '#6d6d4e', light: '#d3d2a8' },
  Fuoco:      { color: '#ee8130', dark: '#9c531f', light: '#f7b27a' },
  Acqua:      { color: '#6390f0', dark: '#445e9c', light: '#a2bdf8' },
  Erba:       { color: '#7ac74c', dark: '#4e8234', light: '#abe088' },
  Elettro:    { color: '#f7d02c', dark: '#a1871d', light: '#fae27f' },
  Ghiaccio:   { color: '#96d9d6', dark: '#638d8d', light: '#c7ecea' },
  Veleno:     { color: '#a33ea1', dark: '#682a65', light: '#c97fc7' },
  Terra:      { color: '#d9a24a', dark: '#8d6425', light: '#ebc88a' },
  Volante:    { color: '#a98ff3', dark: '#6d5e9c', light: '#cdbff8' },
  Psico:      { color: '#f95587', dark: '#a13959', light: '#fb92b2' },
  Coleottero: { color: '#a6b91a', dark: '#6d7815', light: '#cbd860' },
  Roccia:     { color: '#b6a136', dark: '#786824', light: '#d5c76f' },
  Drago:      { color: '#6f35fc', dark: '#4924a4', light: '#a07bfd' },
  Buio:       { color: '#705746', dark: '#49392f', light: '#a28a79' },
  Acciaio:    { color: '#b7b7ce', dark: '#787887', light: '#d9d9e8' },
  Folletto:   { color: '#d685ad', dark: '#8b5871', light: '#e8b3cf' },
  Lotta:      { color: '#c22e28', dark: '#7d1f1b', light: '#d67873' },
  Spettro:    { color: '#735797', dark: '#493963', light: '#a292bc' },
};

export const TYPE_NAMES = Object.keys(TYPES);
export const GYM_TYPES = ['Erba', 'Acqua', 'Roccia', 'Elettro', 'Fuoco', 'Ghiaccio', 'Volante', 'Buio'];

// attacker: [hits x2, hits x0.5, cannot hurt]
const CHART = {
  Normale:    [[], ['Roccia', 'Acciaio'], ['Spettro']],
  Fuoco:      [['Erba', 'Ghiaccio', 'Coleottero', 'Acciaio'], ['Fuoco', 'Acqua', 'Roccia', 'Drago'], []],
  Acqua:      [['Fuoco', 'Roccia', 'Terra'], ['Acqua', 'Erba', 'Drago'], []],
  Erba:       [['Acqua', 'Roccia', 'Terra'], ['Fuoco', 'Erba', 'Veleno', 'Volante', 'Coleottero', 'Drago', 'Acciaio'], []],
  Elettro:    [['Acqua', 'Volante'], ['Elettro', 'Erba', 'Drago'], ['Terra']],
  Ghiaccio:   [['Erba', 'Volante', 'Drago', 'Terra'], ['Fuoco', 'Acqua', 'Ghiaccio', 'Acciaio'], []],
  Veleno:     [['Erba', 'Folletto'], ['Veleno', 'Terra', 'Roccia', 'Spettro'], ['Acciaio']],
  Terra:      [['Fuoco', 'Elettro', 'Veleno', 'Roccia', 'Acciaio'], ['Erba', 'Coleottero'], ['Volante']],
  Volante:    [['Erba', 'Coleottero', 'Lotta'], ['Elettro', 'Roccia', 'Acciaio'], []],
  Psico:      [['Veleno', 'Lotta'], ['Psico', 'Acciaio'], ['Buio']],
  Coleottero: [['Erba', 'Psico', 'Buio'], ['Fuoco', 'Veleno', 'Volante', 'Acciaio', 'Folletto', 'Lotta', 'Spettro'], []],
  Roccia:     [['Fuoco', 'Ghiaccio', 'Volante', 'Coleottero'], ['Terra', 'Acciaio', 'Lotta'], []],
  Drago:      [['Drago'], ['Acciaio'], ['Folletto']],
  Buio:       [['Psico', 'Spettro'], ['Buio', 'Folletto', 'Lotta'], []],
  Acciaio:    [['Ghiaccio', 'Roccia', 'Folletto'], ['Fuoco', 'Acqua', 'Elettro', 'Acciaio'], []],
  Folletto:   [['Drago', 'Buio', 'Lotta'], ['Fuoco', 'Veleno', 'Acciaio'], []],
  Lotta:      [['Normale', 'Ghiaccio', 'Roccia', 'Buio', 'Acciaio'], ['Veleno', 'Volante', 'Psico', 'Coleottero', 'Folletto'], ['Spettro']],
  Spettro:    [['Spettro', 'Psico'], ['Buio'], ['Normale']],
};

// One-line reasons shown in the chart explanation (also used by the gallery).
export const REASONS = {
  'Acqua>Fuoco': 'l\u2019acqua spegne le fiamme',
  'Fuoco>Erba': 'il fuoco brucia le piante',
  'Erba>Acqua': 'le radici assorbono l\u2019acqua',
  'Elettro>Acqua': 'l\u2019acqua conduce la corrente',
  'Elettro>Volante': 'i fulmini colpiscono chi sta in alto',
  'Ghiaccio>Erba': 'il gelo secca le piante',
  'Ghiaccio>Volante': 'le ali si coprono di brina',
  'Roccia>Fuoco': 'la roccia soffoca le braci',
  'Roccia>Volante': 'una pietra lanciata abbatte chi vola',
  'Volante>Erba': 'il vento strappa foglie e petali',
  'Buio>Psico': 'il buio confonde la mente',
  'Psico>Veleno': 'la mente scaccia il veleno',
  'Drago>Drago': 'solo un drago regge un drago',
  'Folletto>Drago': 'la magia fatata doma i draghi',
  'Acciaio>Ghiaccio': 'il metallo spezza il ghiaccio',
  'Terra>Fuoco': 'la terra soffoca le fiamme',
  'Terra>Elettro': 'la terra scarica ogni corrente',
  'Terra>Volante': 'chi vola non tocca terra: nessun danno',
  'Acqua>Terra': 'l\u2019acqua trasforma la terra in fango',
  'Erba>Terra': 'le radici spaccano il terreno',
  'Ghiaccio>Terra': 'il gelo crepa il suolo',
  'Elettro>Terra': 'la terra assorbe ogni scarica: nessun danno',
  'Lotta>Normale': 'un pugno ben piazzato sfonda ogni guardia',
  'Lotta>Roccia': 'la forza bruta spacca la pietra',
  'Lotta>Spettro': 'i pugni attraversano un fantasma: nessun danno',
  'Normale>Spettro': 'un colpo normale attraversa un fantasma: nessun danno',
  'Spettro>Spettro': 'solo un fantasma tocca un fantasma',
  'Spettro>Normale': 'gli spiriti attraversano ciò che è ordinario: nessun danno',
  'Spettro>Psico': 'gli spettri sconvolgono la mente',
};

const table = {};
for (const a of TYPE_NAMES) {
  table[a] = {};
  for (const d of TYPE_NAMES) table[a][d] = 1;
  const [up, down, none] = CHART[a];
  up.forEach((d) => { table[a][d] = 2; });
  down.forEach((d) => { table[a][d] = 0.5; });
  none.forEach((d) => { table[a][d] = 0; });
}

export const EFFECTIVENESS = table;

// Multiplier of a move of type "moveType" against a creature with the given types.
export function typeMultiplier(moveType, defenderTypes) {
  let m = 1;
  for (const d of defenderTypes) m *= (table[moveType] && table[moveType][d]) ?? 1;
  return m;
}

// Types that hit "types" for double damage (used by the rival to pick a starter).
export function weaknessesOf(types) {
  return TYPE_NAMES.filter((a) => typeMultiplier(a, types) > 1);
}

// Sanity check used by the tests: every type name in CHART exists.
export function validateChart() {
  const bad = [];
  for (const [a, lists] of Object.entries(CHART)) {
    if (!TYPES[a]) bad.push(a);
    lists.flat().forEach((d) => { if (!TYPES[d]) bad.push(a + '>' + d); });
  }
  return bad;
}
