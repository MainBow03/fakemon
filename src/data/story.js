// The little scenes of the story (stage 2: the laboratory). Texts are in Italian.
// A scene is a list of steps: { name, text } shown one after the other.
import { SPECIES } from './creatures.js';
import { typeMultiplier } from './types.js';

export const SCENES = {
  labIntro: [
    { name: 'Prof.ssa Elmira', text: ['Eccoti finalmente! Io sono la professoressa Elmira e studio le creature di Lumeria.', 'Sei in perfetto orario: Nico ti aspetta da un\u2019ora!'] },
    { name: 'Nico', text: ['Prof, ora posso scegliere? Ho già deciso da stamattina!'] },
    { name: 'Prof.ssa Elmira', text: [
      'Ancora un attimo, Nico. Qui sul tavolo ci sono tre creature appena nate: una Erba, una Fuoco e una Acqua.',
      'Una di loro diventerà il tuo compagno di viaggio. Avvicinati al tavolo, guarda bene le sfere e parlaci per sceglierla.',
    ] },
    { name: 'Nico', text: ['Scegli pure per primo! Tanto io prenderò quella giusta contro la tua.'] },
  ],
};

// The rival takes the starter that is strong against the player's one.
export function rivalChoice(starterId, starters) {
  const mine = SPECIES[starterId].tipi;
  let best = null;
  let bestScore = -1;
  for (const id of starters) {
    if (id === starterId) continue;
    const score = typeMultiplier(SPECIES[id].tipi[0], mine) - typeMultiplier(mine[0], SPECIES[id].tipi);
    if (score > bestScore) { best = id; bestScore = score; }
  }
  return best;
}

export function starterScene(starterId, rivalId) {
  const mine = SPECIES[starterId];
  const his = SPECIES[rivalId];
  return [
    { name: null, text: [`Hai scelto ${mine.nome}!`, `${mine.nome} ti guarda con fiducia e si mette al tuo fianco. Da ora ti seguirà ovunque: prova a premere C per farlo reagire.`] },
    { name: 'Nico', text: [`Allora io prendo ${his.nome}! ${his.tipi[0]} contro ${mine.tipi[0]}: lo sapevo che vincevo io!`, 'Ci vediamo sul sentiero. Chi arriva per primo alla prossima città ha già vinto!'], effect: 'rivalTakes' },
    { name: 'Prof.ssa Elmira', text: ['Prendetevi cura delle vostre creature: sono i vostri compagni, non degli strumenti.', 'Il Sentiero 1 inizia a nord del villaggio. Nell\u2019erba alta vivono creature selvatiche: cammina piano e osserva.'] },
  ];
}
