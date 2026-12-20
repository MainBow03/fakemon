// The four gyms of stage 5. Each one has its own puzzle:
//   Foglia: brambles to walk around    Acqua: platforms over the water
//   Roccia: boulders to push into holes   Elettro: switches that open the gates
import { Grid, trainer } from './mapkit.js';
import { LEADERS } from './gyms.js';

const mats = (g, y) => { const m = Math.floor(g.w / 2); g.rect(0, y, g.w, 1, 'W'); g.set(m - 1, y, 'm'); g.set(m, y, 'm'); return [{ x: m - 1, y, to: '@back' }, { x: m, y, to: '@back' }]; };

// leaders: sight 0 (they only fight when you talk to them)
const leader = (key, x, y, look) => {
  const L = LEADERS[key];
  return trainer({
    id: L.id, name: L.name, look, x, y, dir: 'down', sight: 0, coins: L.coins, team: L.team,
    intro: L.intro, lose: L.lose, after: L.after, then: L.then, leader: true,
  });
};

// ------------------------------------------------------------------ Foglia (Erba)
function gymFoglia() {
  const g = new Grid(13, 15, 'x', 1);
  g.rect(0, 0, 13, 1, 'W');
  const warps = mats(g, 14);
  // three hedges of brambles, each with an opening on the other side: you walk a zigzag
  g.rect(0, 3, 12, 1, 'R'); g.rect(1, 6, 12, 1, 'R'); g.rect(0, 9, 12, 1, 'R'); g.rect(1, 12, 12, 1, 'R');
  g.set(2, 5, 'R'); g.set(3, 5, 'R'); g.set(9, 8, 'R'); g.set(10, 8, 'R'); g.set(8, 2, 'R'); g.set(4, 1, 'R');
  return {
    name: 'Palestra di Frondalto',
    indoor: true,
    banner: true,
    theme: { wall: '#e9f2dc', band: '#4f9a45', floor: '#cfe4b4', gym: '#7ac74c' },
    rows: g.rows(),
    warps,
    signs: [],
    interacts: [
      { x: 3, y: 14, text: ['PALESTRA DI FRONDALTO', 'Capopalestra: Edera. Tipo: Erba.', 'I rovi pungono: cammina intorno alle siepi, seguendo il sentiero a zig-zag.'] },
    ],
    npcs: [
      trainer({
        id: 'apprendista_foglia', name: 'Apprendista Fabio', look: 'escursionista', x: 6, y: 10, dir: 'down', sight: 1,
        team: [{ specie: 'polpol', lv: 8 }, { specie: 'ranacappa', lv: 9 }],
        intro: ['Edera è la mia maestra! Ho imparato tutto da lei: pazienza, radici e pugni di foglie!', 'Dimostra di meritare di salire!'],
        lose: 'Maestra, scusami! Non l\u2019ho fermato\u2026',
        after: ['Vai su, la maestra ti aspetta in fondo. Fai attenzione ai rovi!'],
      }),
      leader('edera', 6, 1, 'edera'),
    ],
  };
}

// ------------------------------------------------------------------ Acqua: platforms across a pool
function gymAcqua() {
  const g = new Grid(15, 15, '~', 2);
  g.rect(0, 12, 15, 2, 'x');
  g.rect(4, 1, 7, 2, 'x');
  const warps = mats(g, 14);
  // the way: a chain of platforms (P). Side stubs are dead ends with a trainer.
  const way = [[7, 11], [7, 10], [7, 9], [6, 9], [5, 9], [4, 9], [4, 8], [4, 7], [5, 7], [6, 7], [7, 7], [8, 7], [9, 7], [10, 7], [11, 7], [10, 6], [10, 5], [10, 4], [10, 3]];
  for (const [x, y] of way) g.set(x, y, 'P');
  for (const [x, y] of [[3, 9], [12, 7], [11, 5], [8, 6]]) g.set(x, y, 'P');
  return {
    name: 'Palestra di Marenza',
    indoor: true,
    banner: true,
    theme: { wall: '#e3edfb', band: '#3a74d8', floor: '#cfe0f4', gym: '#6390f0' },
    rows: g.rows(),
    warps,
    interacts: [
      { x: 4, y: 14, text: ['PALESTRA DI MARENZA', 'Capopalestra: Coralia. Tipo: Acqua.', 'Per arrivare da Coralia salta di pedana in pedana. Se cadi\u2026 beh, è solo acqua!'] },
    ],
    npcs: [
      trainer({
        id: 'nuotatrice_acqua', name: 'Nuotatrice Lisa', look: 'nuotatrice', x: 3, y: 9, dir: 'right', sight: 4,
        team: [{ specie: 'gemmelfino-zaffiro', lv: 14 }, { specie: 'gemmelfino-ametista', lv: 15 }],
        intro: ['Ben arrivato nella mia piscina! Qui tutti nuotano. O almeno ci provano!', 'Prima di Coralia devi superare me!'],
        lose: 'Mi hai fatto andare a fondo\u2026 con eleganza!',
        after: ['Per arrivare dalla capopalestra segui le pedane. Non c\u2019è fretta: l\u2019acqua aspetta.'],
      }),
      trainer({
        id: 'marinaio_acqua', name: 'Marinaio Tito', look: 'marinaio', x: 12, y: 7, dir: 'left', sight: 4,
        team: [{ specie: 'gemmelfino-rubino', lv: 15 }, { specie: 'kragbrawl', lv: 15 }],
        intro: ['Ohé! Nessuno passa da queste pedane senza una lotta con Tito!'],
        lose: 'Il mio equipaggio è affondato\u2026',
        after: ['Coralia è alla fine. Dicono che le sue creature seguano il ritmo delle onde.'],
      }),
      leader('coralia', 7, 1, 'coralia'),
    ],
  };
}

// ------------------------------------------------------------------ Roccia: two holes to fill with boulders
function gymRoccia() {
  const g = new Grid(15, 16, 'x', 3);
  g.rect(0, 0, 15, 1, 'W');
  const warps = mats(g, 15);
  g.rect(0, 3, 15, 1, '^'); g.set(7, 3, 'v');
  g.rect(0, 9, 15, 1, '^'); g.set(3, 9, 'v');
  g.set(1, 5, '^'); g.set(13, 7, '^'); g.set(11, 12, '^'); g.set(9, 13, '^');
  return {
    name: 'Palestra di Cavalume',
    indoor: true,
    banner: true,
    theme: { wall: '#ece4cd', band: '#a8742f', floor: '#d6c9a4', gym: '#b6a136' },
    rows: g.rows(),
    warps,
    props: [
      { kind: 'boulder', x: 7, y: 6 }, { kind: 'boulder', x: 5, y: 12 }, { kind: 'boulder', x: 12, y: 5 }, { kind: 'boulder', x: 11, y: 13 },
    ],
    interacts: [
      { x: 4, y: 15, text: ['PALESTRA DI CAVALUME', 'Capopalestra: Petra. Tipo: Roccia.', 'Spingi i massi nei buchi del pavimento per aprirti la strada. Se un masso si incastra, esci e rientra: tutto torna come prima.'] },
    ],
    npcs: [
      trainer({
        id: 'minatore_roccia', name: 'Minatore Gino', look: 'minatore', x: 11, y: 6, dir: 'left', sight: 5,
        team: [{ specie: 'miniral', lv: 20 }, { specie: 'peblo', lv: 21 }],
        intro: ['Hai spostato i massi? Bravo. Ma adesso devi spostare anche me!'],
        lose: 'Mi hai frantumato come un sasso\u2026 ma che bella lotta!',
        after: ['Petra è un tipo tosto: non ride mai. Eccetto quando perde. Poi ride a crepapelle.'],
      }),
      leader('petra', 7, 1, 'petra'),
    ],
  };
}

// ------------------------------------------------------------------ Elettro: switches and gates
function gymElettro() {
  const g = new Grid(17, 17, 'x', 4);
  g.rect(0, 0, 17, 1, 'W');
  const warps = mats(g, 16);
  g.rect(0, 10, 17, 1, 'W'); g.rect(7, 10, 3, 1, 'g');
  g.rect(0, 5, 17, 1, 'W'); g.rect(7, 5, 3, 1, 'g');
  g.set(15, 12, 'y'); g.set(1, 7, 'y');
  g.set(3, 13, 'W'); g.set(13, 8, 'W');
  return {
    name: 'Palestra di Voltara',
    indoor: true,
    banner: true,
    theme: { wall: '#f7f0cf', band: '#e8c43a', floor: '#e6e1c8', gym: '#f7d02c' },
    rows: g.rows(),
    warps,
    gates: [
      { x: 7, y: 10, group: 'a' }, { x: 8, y: 10, group: 'a' }, { x: 9, y: 10, group: 'a' },
      { x: 7, y: 5, group: 'b' }, { x: 8, y: 5, group: 'b' }, { x: 9, y: 5, group: 'b' },
    ],
    switches: [{ x: 15, y: 12, group: 'a' }, { x: 1, y: 7, group: 'b' }],
    interacts: [
      { x: 4, y: 16, text: ['PALESTRA DI VOLTARA', 'Capopalestra: Saetta. Tipo: Elettro.', 'I cancelli di corrente si aprono solo con gli interruttori: cercali in ogni stanza e premi A.'] },
    ],
    npcs: [
      trainer({
        id: 'elettricista', name: 'Elettricista Dino', look: 'ingegnere', x: 4, y: 12, dir: 'right', sight: 5,
        team: [{ specie: 'voltpupa', lv: 24 }, { specie: 'voltusk', lv: 25 }],
        intro: ['Attento a dove metti i piedi: qui è tutto sotto tensione!', 'Per passare devi battere me, poi premere l\u2019interruttore laggiù!'],
        lose: 'Salto dei fusibili! Che botta!',
        after: ['L\u2019interruttore è a destra. Dopo il cancello, la stanza successiva è più pericolosa.'],
      }),
      trainer({
        id: 'tifosa_elettro', name: 'Tifosa Gaia', look: 'sportiva', x: 12, y: 7, dir: 'left', sight: 5,
        team: [{ specie: 'fulmitigre', lv: 26 }, { specie: 'voltpupa', lv: 26 }],
        intro: ['Sono la più grande fan di Saetta! Se vuoi sfidarlo, devi passare sul mio cadavere\u2026 cioè, sulla mia lotta!'],
        lose: 'Non è giusto! Ma sei stato forte, ti perdono.',
        after: ['L\u2019interruttore è nell\u2019angolo a sinistra. Poi Saetta ti aspetta in fondo!'],
      }),
      leader('saetta', 8, 1, 'saetta'),
    ],
  };
}

export const GYM_MAPS = { gym_foglia: gymFoglia(), gym_acqua: gymAcqua(), gym_roccia: gymRoccia(), gym_elettro: gymElettro() };
