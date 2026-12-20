// The little scenes of the story (stage 2: the laboratory). Texts are in Italian.
// A scene is a list of steps: { name, text } shown one after the other.
import { SPECIES } from './creatures.js';
import { typeMultiplier } from './types.js';
import { GYMS, medalName } from './gyms.js';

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

// ---------------------------------------------------------------- stage 5: rival, Cerchio, medals
// The species of the rival's starter at a given level (it evolves along its line).
export function evolveTo(id, lv) {
  let cur = id;
  for (let i = 0; i < 3; i++) {
    const sp = SPECIES[cur];
    if (sp && sp.evolveIn && sp.evoLv && lv >= sp.evoLv) cur = sp.evolveIn; else break;
  }
  return cur;
}
const rivalPick = (st) => st.flags.rivalStarter || st.flags.rivalChoice || 'scintigre';
const rivalMon = (st, lv) => ({ specie: evolveTo(rivalPick(st), lv), lv });

// Fights that start from a scene (the rival). The fight is remembered by "flag" only when you win.
export const TRAINERS = {
  rival1: {
    name: 'Nico', flag: 'tr_nico1', coins: 220, then: 'rival1Win',
    team: (st) => [rivalMon(st, 8), { specie: 'gnawzz', lv: 7 }],
    lose: 'Accidenti! Ho perso\u2026 ma la prossima volta ti batto!',
  },
  rival2: {
    name: 'Nico', flag: 'tr_nico2', coins: 450, then: 'rival2Win',
    team: (st) => [rivalMon(st, 15), { specie: 'fuliggio', lv: 14 }, { specie: 'peblo', lv: 14 }],
    lose: 'Uffa! Ti ho sottovalutato\u2026',
  },
  rival3: {
    name: 'Nico', flag: 'tr_nico3', coins: 900, then: 'rival3Win',
    team: (st) => [rivalMon(st, 25), { specie: 'kragbrawl', lv: 24 }, { specie: 'matrioshale', lv: 24 }, { specie: 'wispfang', lv: 24 }],
    lose: 'Non ci credo! Ma non finisce qui!',
  },
};

// a medal scene: the leader speaks, you get the medal, the Faro lights up
const medalScene = (gymId, leaderLines, afterLines) => {
  const g = GYMS.find((x) => x.id === gymId);
  return [
    { name: g.capo, text: leaderLines },
    { name: null, text: [`Hai ottenuto la ${medalName(g)}!`, `Il Faro ${g.faro} si sta riaccendendo: vai a vederlo, fuori dalla palestra!`], effect: 'refresh' },
    ...(afterLines ? [{ name: g.capo, text: afterLines }] : []),
  ];
};

Object.assign(SCENES, {
  rival1: [
    { name: 'Nico', text: ['Eccoti! Ti ho aspettato qui un\u2019ora intera!', 'Là avanti c\u2019è Frondalto, con la prima palestra. Chi vince la prima Medaglia parte in vantaggio per tutto il viaggio!', 'Facciamo una lotta e vediamo chi dei due è già pronto!'] },
    { effect: 'battle', trainer: 'rival1' },
  ],
  rival1Win: [
    { name: 'Nico', text: ['Argh! Okay, okay, hai vinto tu. Per ora!', 'Tieni, ti regalo qualche Pozione. Non dirlo a nessuno, ho una reputazione da difendere!', 'Ci vediamo a Frondalto: la palestra è mia!'], effect: 'give:pozione:3' },
    { effect: 'refresh' },
  ],
  rival2: [
    { name: 'Nico', text: ['Ehi, ehi! Ho sentito che hai battuto Edera! Anch\u2019io, ovviamente.', 'Marenza è qui vicino: la seconda palestra è d\u2019acqua. Ma prima voglio vedere cosa hai imparato sul Sentiero!'] },
    { effect: 'battle', trainer: 'rival2' },
  ],
  rival2Win: [
    { name: 'Nico', text: ['Uff\u2026 la mia squadra è cresciuta, ma la tua di più.', 'Ho incontrato gente col mantello nero con una luna sul petto. Chiedevano dei Fari. Stai attento, eh?'] },
    { effect: 'refresh' },
  ],
  rival3: [
    { name: 'Nico', text: ['Fermo lì! Sapevo che saresti arrivato fin qui.', 'La Medaglia Cuore di Pietra è tua e la mia pure. A Voltara c\u2019è la quarta palestra: tutto o niente!', 'Lotta con me un\u2019ultima volta prima dello stadio!'] },
    { effect: 'battle', trainer: 'rival3' },
  ],
  rival3Win: [
    { name: 'Nico', text: ['Fantastico. Davvero.', 'Mi è arrivata una lettera da mio fratello Dario. Dice che sta "indagando" sui Fari, e di non fidarmi di nessuno. Boh, sarà uno scherzo.', 'Vado avanti io a Voltara! Tu prenditela comoda\u2026 no, in realtà muoviti!'] },
    { effect: 'refresh' },
  ],
  faroPasso: [
    { name: null, text: ['Strappi via il sigillo a forma di luna dal vetro del Faro.', 'Una luce calda si accende dentro la lanterna: il Faro del Passo brilla di nuovo!'], effect: 'refresh' },
    { name: null, text: ['Le creature selvatiche sul sentiero sembrano subito più tranquille.'] },
  ],
  viperaWin: [
    { name: 'Vipera', text: ['Tsk\u2026 il veleno non ti ha fermato. Per questa volta.', 'Ricorda il mio nome. E ricorda anche questo: il Maestro dell\u2019Eclissi non dimentica mai chi si mette sulla sua strada.'] },
    { name: null, text: ['Vipera lancia una sfera di fumo e sparisce nel buio della grotta.'], effect: 'refresh' },
  ],
  medal_foglia: medalScene('foglia',
    ['Le tue radici sono profonde. Ecco: la Medaglia Radice, prova di aver conquistato la palestra di Frondalto.'],
    ['Un consiglio da una vecchia amica del bosco: sul Sentiero 2 c\u2019è un piccolo Faro, il Faro del Passo, spento da gente col mantello nero.', 'Se riesci a fermarli, riaccendilo tu stesso. Buon viaggio!']),
  medal_acqua: medalScene('acqua',
    ['Un\u2019onda perfetta! Prendi la Medaglia Maree: il mare ti riconosce.'],
    ['A est la costa porta a Scoglietto, e dopo c\u2019è una lunga grotta. I Fari legano tutta Lumeria: se si spengono, qualcosa si risveglia.', 'Stai attento. E torna a trovarmi!']),
  medal_roccia: medalScene('roccia',
    ['Neanche una crepa\u2026 Prendi la Medaglia Cuore di Pietra, te la sei guadagnata.'],
    ['A est c\u2019è Voltara, la città-stadio. Il suo capopalestra, Saetta, ti farà ballare!']),
  medal_elettro: [
    ...medalScene('elettro',
      ['Che scarica! Prendi la Medaglia Folgore: sei elettrizzante, davvero!'],
      ['Ora hai quattro Medaglie. Questo significa una sola cosa\u2026']),
    { name: 'Annunciatore', text: ['Attenzione, allenatori di Lumeria!', 'Il Torneo della Potenza aprirà presto i cancelli di Voltara. Chi ha conquistato quattro Medaglie è invitato a iscriversi!'] },
    { name: null, text: ['Fine della Tappa 5! Hai conquistato le prime quattro Medaglie.', 'Il Torneo della Potenza ti aspetta nella prossima tappa.'] },
  ],
});
