// The game's creature table: the player's sheets (custom-creatures.js) plus everything
// a battle needs: base statistics, moves by level, capture rate, evolution level.
//
// Statistics are generated from two choices made for each line:
//  - the "total" of the stage (how strong the stage is),
//  - the "profile" (how the total is shared between PS, Attacco, Difesa, Velocità).
// To change one creature, edit PROFILE / the OVERRIDE list below.
import { CUSTOM_CREATURES, STARTER_LINES } from './custom-creatures.js';
import { MOVES, moveOf } from './moves.js';

// ---------------------------------------------------------------- base statistics
const PROFILES = {
  bilanciato: [1, 1, 1, 1],
  attaccante: [0.9, 1.35, 0.85, 1],
  difensore: [1.1, 0.8, 1.4, 0.7],
  veloce: [0.85, 1.05, 0.8, 1.4],
  massiccio: [1.5, 1, 1.1, 0.6],
};

// profile of every line (the key is the "linea" of the sheet); a species can override it
const LINE_PROFILE = {
  pippetal: 'veloce', scintigre: 'attaccante', equamare: 'bilanciato',
  amalgor: 'difensore', brinarpa: 'veloce', fuliggio: 'veloce', garupip: 'attaccante',
  cubby: 'massiccio', venenotto: 'massiccio', glowgrub: 'difensore',
  'gemmelfino-rubino': 'veloce', 'gemmelfino-zaffiro': 'attaccante',
  'gemmelfino-smeraldo': 'bilanciato', 'gemmelfino-ametista': 'massiccio',
  glyptor: 'difensore', gnawzz: 'veloce', lunorso: 'massiccio', miniral: 'difensore', wyrmpip: 'bilanciato',
  polpol: 'bilanciato', proceottero: 'bilanciato', peblo: 'difensore', plasty: 'attaccante', ruvel: 'difensore',
  snopuff: 'difensore', verdalith: 'massiccio', ranacappa: 'veloce', emberdillo: 'difensore', kragbrawl: 'attaccante', wispfang: 'veloce',
};
const OVERRIDE = {
  aurelis: 'bilanciato', kelpiade: 'veloce', toxidrake: 'attaccante', thundernax: 'veloce',
  zaffireus: 'attaccante', smeraldine: 'difensore', ametibruto: 'massiccio',
  vesperaely: 'veloce', korvaxis: 'attaccante', bearnear: 'attaccante', hydrashell: 'massiccio',
  zephyrax: 'attaccante',
  sporella: 'veloce', coleoraccon: 'attaccante', cragmar: 'difensore', sylvalith: 'massiccio', necrolith: 'veloce',
  nocturn: 'attaccante', ramocroco: 'bilanciato', gemmadre: 'bilanciato', pyroclasp: 'bilanciato', ignikylo: 'massiccio',
};

// total of the base statistics: [stage 1, stage 2, stage 3] for lines with 3 stages,
// [stage 1, final] for lines with 2 stages
const TOTALS = { 3: [310, 430, 530], 2: [300, 470], 1: [490] };

// level at which a stage evolves into the next one (a sheet can write its own with "evoLv")
const EVOLVE_LEVEL = { 3: [16, 36], 2: [24] };

// capture rate (0-255): the higher, the easier. Starters are rare on purpose.
const CATCH = { 3: [190, 120, 45], 2: [190, 60], 1: [75] };

// Which way the original picture looks. Used to mirror the little follower.
const FACING = {
  equamare: 'sinistra', ondapalo: 'sinistra', kelpiade: 'sinistra', scintigre: 'sinistra',
  voltsabre: 'sinistra', ametibruto: 'sinistra', 'gemmelfino-ametista': 'sinistra',
  'gemmelfino-rubino': 'sinistra', 'gemmelfino-smeraldo': 'destra', 'gemmelfino-zaffiro': 'sinistra',
  glowgrub: 'sinistra', rubidama: 'sinistra', smeraldine: 'destra', thundernax: 'sinistra',
  toxidrake: 'sinistra', venenotto: 'sinistra', voltpupa: 'sinistra', zaffireus: 'sinistra',
  glyptor: 'sinistra', gyrotenna: 'sinistra', gnawzz: 'sinistra', voltusk: 'sinistra',
  wyrmpip: 'sinistra', zephryn: 'sinistra', zephyrax: 'destra',
  proceottero: 'sinistra', coleoraccon: 'sinistra',
  verdalith: 'sinistra', emberdillo: 'sinistra', pyroclasp: 'sinistra', ignikylo: 'sinistra', gemmadre: 'sinistra', pyreviper: 'sinistra',
};

// Some creatures evolve in a different way depending on their sex: evolveIn is then { F: id, M: id }.
export const evolutionsOf = (sp) => (!sp.evolveIn ? [] : typeof sp.evolveIn === 'string' ? [sp.evolveIn] : Object.values(sp.evolveIn));
export const evolvesInto = (sp, sesso) => (typeof sp.evolveIn === 'string' || !sp.evolveIn ? sp.evolveIn : sp.evolveIn[sesso || 'F']);

const lineMembers = {};
for (const c of CUSTOM_CREATURES) (lineMembers[c.linea] ||= []).push(c);

function baseStats(c, size) {
  const total = TOTALS[size][c.stadio - 1];
  const w = PROFILES[OVERRIDE[c.id] || LINE_PROFILE[c.linea] || 'bilanciato'];
  const mean = w.reduce((a, b) => a + b, 0) / 4;
  const [ps, att, dif, vel] = w.map((k) => Math.max(20, Math.round((total / 4) * (k / mean))));
  return { ps, att, dif, vel };
}

// ---------------------------------------------------------------- learnsets
const STATUS_BY_PROFILE = {
  attaccante: 'ruggito-fiero', difensore: 'posa-difensiva', veloce: 'scatto-leggero',
  bilanciato: 'sguardo-fisso', massiccio: 'posa-difensiva',
};

function learnset(c, profile) {
  const [t1, t2] = c.tipi;
  const second = t2 || t1;
  const list = [
    [1, moveOf('Normale', 1)],
    [1, moveOf(t1, 1)],
    [5, STATUS_BY_PROFILE[profile]],
    [9, moveOf(second, 1)],
    [14, moveOf(t1, 2)],
    [20, t2 ? moveOf(t2, 2) : moveOf('Normale', 2)],
    [26, 'concentrazione'],
    [28, moveOf(t1, 3)],
    [34, 'respiro-profondo'],
    [40, t2 ? moveOf(t2, 3) : moveOf('Normale', 3)],
    [48, moveOf(t1, 4)],
    [55, t2 ? moveOf(t2, 4) : moveOf('Normale', 4)],
  ];
  // never list the same move twice
  const seen = new Set();
  return list.filter(([, m]) => !seen.has(m) && seen.add(m)).map(([lv, move]) => ({ lv, move }));
}

// ---------------------------------------------------------------- the table
export const SPECIES = {};
for (const c of CUSTOM_CREATURES) {
  const size = Math.max(...lineMembers[c.linea].map((m) => m.stadio)) >= 3 ? 3 : 2;
  const profile = OVERRIDE[c.id] || LINE_PROFILE[c.linea] || 'bilanciato';
  SPECIES[c.id] = {
    ...c,
    nomeCompleto: c.forma ? `${c.nome} ${c.forma}` : c.nome,
    base: baseStats(c, size),
    profilo: profile,
    mosse: learnset(c, profile),
    cattura: CATCH[size][c.stadio - 1],
    evoLv: c.evolveIn ? (c.evoLv ?? EVOLVE_LEVEL[size][c.stadio - 1]) : null,
    volto: FACING[c.id] || 'fronte',
    starter: STARTER_LINES.includes(c.linea) && c.stadio === 1,
  };
}

for (const sp of Object.values(SPECIES)) {
  for (const { move } of sp.mosse) {
    if (!MOVES[move]) throw new Error(`Creatura ${sp.id}: mossa sconosciuta "${move}"`);
  }
  for (const e of evolutionsOf(sp)) if (!SPECIES[e]) throw new Error(`Creatura ${sp.id}: evoluzione sconosciuta "${e}"`);
}

export const SPECIES_LIST = Object.values(SPECIES).sort((a, b) => a.n - b.n || a.id.localeCompare(b.id));
export const STARTERS = ['pippetal', 'scintigre', 'equamare'];

// ---------------------------------------------------------------- stats at a level
// Same shape as the classic formula: stats grow about linearly with the level.
export function statAt(base, lv, isHp = false) {
  const core = Math.floor((2 * base * lv) / 100);
  return isHp ? core + lv + 10 : core + 5;
}

export function statsAt(species, lv) {
  const b = species.base;
  return { ps: statAt(b.ps, lv, true), att: statAt(b.att, lv), dif: statAt(b.dif, lv), vel: statAt(b.vel, lv) };
}

// The last four moves a creature of this level has learnt.
export function movesAt(species, lv) {
  return species.mosse.filter((m) => m.lv <= lv).slice(-4).map((m) => m.move);
}

// ---------------------------------------------------------------- creature instances
let nextUid = 1;

// A real creature of the player or of an opponent.
export function makeCreature(id, lv, extra = {}) {
  const sp = SPECIES[id];
  if (!sp) throw new Error(`Creatura sconosciuta: "${id}"`);
  const stats = statsAt(sp, lv);
  const moves = movesAt(sp, lv).map((m) => ({ id: m, pp: MOVES[m].pp }));
  return {
    uid: nextUid++, specie: id, soprannome: null, lv, exp: lv ** 3, sesso: Math.random() < 0.5 ? 'F' : 'M',
    ps: stats.ps, stats, mosse: moves, ...extra,
  };
}

export function nameOf(creature) {
  return creature.soprannome || SPECIES[creature.specie].nomeCompleto;
}

export function speciesOf(creature) {
  return SPECIES[creature.specie];
}

// Recomputes the statistics after a level change, keeping the PS lost so far.
export function recalc(creature) {
  const sp = SPECIES[creature.specie];
  const lost = creature.stats.ps - creature.ps;
  creature.stats = statsAt(sp, creature.lv);
  creature.ps = Math.max(1, creature.stats.ps - lost);
  return creature;
}
