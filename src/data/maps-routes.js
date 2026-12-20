// Sentiero 2, 3, 4 and 5: the roads between the towns (stage 5).
// Each route is drawn with the map kit (src/data/mapkit.js), then people and signs are listed.
import { Grid, trainer, npc, triggerColumn } from './mapkit.js';

const seeCerchio = 'Il Cerchio dell\u2019Eclissi';

// ------------------------------------------------------------------ Sentiero 2 (from Frondalto to Mulinetto)
function sentiero2() {
  const g = new Grid(34, 16, '.', 21);
  g.border('T', 2);
  g.sprinkle('T', 0.2, { x: 2, y: 2, w: 30, h: 12 });
  g.sprinkle(',', 0.07, { x: 2, y: 2, w: 30, h: 12 });
  g.rect(0, 7, 34, 2, '=');                 // the road
  g.path([[10, 7], [10, 5]], '=', 1);
  g.rect(3, 3, 8, 3, '"'); g.rect(3, 10, 9, 3, '"'); g.rect(22, 10, 8, 3, '"'); g.rect(24, 3, 6, 3, '"');
  g.blob(17, 4, 3, 2, 'Z');                 // the small clearing of the Faro del Passo
  g.set(17, 4, 'F');
  g.set(5, 6, 's'); g.set(30, 9, 's'); g.set(15, 5, 's');
  g.rect(17, 5, 1, 2, '=');
  g.set(14, 6, '.'); g.set(20, 9, '.'); g.set(6, 9, '.'); g.set(26, 6, '.');
  return {
    name: 'Sentiero 2',
    banner: true,
    rows: g.rows(),
    warps: [
      { x: 0, y: 7, to: 'frondalto', tx: 28, ty: 11, dir: 'left' },
      { x: 0, y: 8, to: 'frondalto', tx: 28, ty: 12, dir: 'left' },
      { x: 33, y: 7, to: 'mulinetto', tx: 1, ty: 9, dir: 'right' },
      { x: 33, y: 8, to: 'mulinetto', tx: 1, ty: 10, dir: 'right' },
    ],
    signs: [
      { x: 5, y: 6, text: ['SENTIERO 2', 'A ovest: Frondalto. A est: il paesino di Mulinetto.'] },
      { x: 30, y: 9, text: ['SENTIERO 2', 'A est: Mulinetto, dove il vento gira sempre.'] },
      { x: 15, y: 5, text: ['FARO DEL PASSO', 'Un piccolo Faro per i viandanti. Tenetelo acceso: le creature selvatiche lo rispettano.'] },
    ],
    faros: [{
      x: 17, y: 4, flag: 'faro_passo', action: 'faroPasso',
      text: (st) => (st.flags.faro_passo
        ? ['Il Faro del Passo brilla di nuovo, caldo e tranquillo.']
        : ['Il Faro del Passo è spento. Sul vetro è incollato un sigillo a forma di luna.']),
    }],
    npcs: [
      trainer({
        id: 'rec_passo_a', name: 'Recluta', look: 'recluta', x: 14, y: 6, dir: 'down', sight: 3,
        team: [{ specie: 'venenotto', lv: 8 }, { specie: 'fuliggio', lv: 8 }],
        intro: [`${seeCerchio}! Questo Faro non servirà più a nessuno.`, 'Se vuoi passare, devi prima battere me!'],
        lose: 'Ahi! Il Maestro non sarà contento\u2026',
        after: ['Io sono solo una recluta. Chiedi di me al Cerchio e ti diranno che ho paura del buio!', 'Va bene, va bene, tolgo i sigilli. Lasciami in pace!'],
      }),
      trainer({
        id: 'rec_passo_b', name: 'Recluta', look: 'reclutaF', x: 20, y: 9, dir: 'up', sight: 3,
        team: [{ specie: 'venenotto', lv: 9 }, { specie: 'gnawzz', lv: 8 }],
        intro: ['Ehi, tu! Hai visto cosa abbiamo fatto al Faro? Ora le creature saranno tutte nostre!', 'Fermati e lotta!'],
        lose: 'Non è possibile! Eravamo in vantaggio\u2026',
        after: ['Perché ci interessano i Fari? Non posso dirlo. Ordini del Maestro dell\u2019Eclissi.'],
      }),
      trainer({
        id: 'gil', name: 'Gil', look: 'escursionista', x: 6, y: 9, dir: 'up', sight: 3,
        team: [{ specie: 'polpol', lv: 7 }, { specie: 'cubby', lv: 7 }],
        intro: ['Un allenatore! Finalmente! Questa mattina ho incontrato solo scoiattoli.', 'Lotta con me!'],
        lose: 'Wow, vai forte! Anch\u2019io voglio un compagno come il tuo!',
        after: ['Se una lotta va male, ricordati che il Centro cura di Frondalto è a due passi.'],
      }),
      trainer({
        id: 'lara', name: 'Lara', look: 'sportiva', x: 26, y: 6, dir: 'down', sight: 3,
        team: [{ specie: 'ranacappa', lv: 8 }, { specie: 'fuliggio', lv: 8 }],
        intro: ['Corro dall\u2019alba e non ho ancora fatto una lotta! Facciamola adesso!'],
        lose: 'Mi hai battuta di velocità! Bravo!',
        after: ['Mulinetto è qui vicino. Hanno un forno che sforna pane buonissimo: vacci con la squadra stanca!'],
      }),
      npc({
        id: 'viaggiatore_s2', name: 'Viaggiatore', look: 'viandante', x: 12, y: 10, dir: 'up',
        text: ['Hai notato il Faro lassù? È spento da stamattina.', 'Dicono sia stata gente col mantello nero con una luna sul petto. Brutta storia.'],
      }),
    ],
  };
}

// ------------------------------------------------------------------ Sentiero 3 (from Mulinetto to Marenza)
function sentiero3() {
  const g = new Grid(34, 16, '.', 31);
  g.border('T', 2);
  g.sprinkle('T', 0.16, { x: 2, y: 2, w: 30, h: 12 });
  g.sprinkle(',', 0.08, { x: 2, y: 2, w: 30, h: 12 });
  g.path([[0, 7], [20, 7], [20, 10], [33, 10]], '=', 2);
  g.rect(5, 2, 9, 4, '"'); g.rect(22, 3, 8, 4, '"'); g.rect(24, 12, 8, 2, '"'); g.rect(3, 10, 5, 3, '"');
  g.blob(11, 12, 3, 2, '~');                // a pond
  g.set(13, 11, ':'); g.set(14, 12, ':'); g.set(8, 12, ':');
  g.set(4, 6, 's'); g.set(31, 9, 's');
  g.set(11, 10, '.'); g.set(12, 5, '.'); g.set(26, 8, '.'); g.set(28, 9, '.'); g.set(15, 9, '.'); g.set(19, 12, '.');
  g.set(30, 9, '.');
  return {
    name: 'Sentiero 3',
    banner: true,
    rows: g.rows(),
    warps: [
      { x: 0, y: 7, to: 'mulinetto', tx: 20, ty: 9, dir: 'left' },
      { x: 0, y: 8, to: 'mulinetto', tx: 20, ty: 10, dir: 'left' },
      { x: 33, y: 10, to: 'marenza', tx: 1, ty: 11, dir: 'right' },
      { x: 33, y: 11, to: 'marenza', tx: 1, ty: 12, dir: 'right' },
    ],
    signs: [
      { x: 4, y: 6, text: ['SENTIERO 3', 'A ovest: Mulinetto. A est: Marenza, la città sul mare.'] },
      { x: 31, y: 9, text: ['MARENZA \u2192', 'Si sente già il profumo del mare!'] },
    ],
    triggers: triggerColumn(30, 10, 11, 'rival2', 'rival2'),
    npcs: [
      { id: 'nico_s3', name: 'Nico', look: 'rivale', x: 30, y: 9, dir: 'down', show: (st) => !st.flags.rival2 && Boolean(st.flags.tr_edera) },
      trainer({
        id: 'orso', name: 'Pescatore Orso', look: 'pescatore', x: 11, y: 10, dir: 'right', sight: 3,
        team: [{ specie: 'gemmelfino-rubino', lv: 11 }, { specie: 'gemmelfino-zaffiro', lv: 12 }],
        intro: ['Shhh! Stai spaventando i pesci!', '\u2026Va bene, se vuoi fare rumore, facciamolo in lotta!'],
        lose: 'Mi hai fatto fuggire pure l\u2019ultimo pesce\u2026 ma ne è valsa la pena!',
        after: ['Il laghetto è pieno di gemmelfini. Scintillano come gioielli, al tramonto.'],
      }),
      trainer({
        id: 'giada', name: 'Giada', look: 'sportiva', x: 12, y: 5, dir: 'down', sight: 3,
        team: [{ specie: 'plasty', lv: 12 }, { specie: 'gnawzz', lv: 12 }, { specie: 'lunorso', lv: 13 }],
        intro: ['Ehi! Mi alleno col mio team da mattina a sera. Dimostrami che sei più forte!'],
        lose: 'Ho dato tutto\u2026 e non è bastato. Complimenti!',
        after: ['A Marenza la capopalestra usa creature d\u2019acqua. Porta qualcosa che le batta!'],
      }),
      trainer({
        id: 'rec_s3', name: 'Recluta', look: 'reclutaF', x: 26, y: 8, dir: 'down', sight: 3,
        team: [{ specie: 'venenotto', lv: 12 }, { specie: 'fuliggio', lv: 13 }],
        intro: ['Il Faro di Marenza sarà il prossimo a spegnersi!', 'E tu non ci fermerai!'],
        lose: 'Nooo! Il Maestro mi manderà a pulire la sala del trono\u2026',
        after: ['Sì, ho detto "sala del trono". Non ho detto niente, ok?'],
      }),
      npc({
        id: 'campeggiatrice_s3', name: 'Campeggiatrice', look: 'campeggiatrice', x: 16, y: 9, dir: 'left',
        text: ['Sto cercando un posto per la tenda. Questo prato è perfetto!', 'Occhio all\u2019erba alta qui a nord: ci sono creature da Lotta che amano fare a pugni.'],
      }),
    ],
  };
}

// ------------------------------------------------------------------ Sentiero 4 (the coast, from Marenza to Scoglietto)
function sentiero4() {
  const g = new Grid(34, 16, '.', 41);
  g.border('T', 2);
  g.sprinkle('T', 0.12, { x: 2, y: 2, w: 30, h: 5 });
  g.sprinkle(',', 0.08, { x: 2, y: 2, w: 30, h: 7 });
  g.rect(0, 9, 34, 7, '~');                 // the sea
  g.rect(0, 9, 34, 1, ':'); g.rect(2, 10, 30, 1, ':');
  g.sprinkle(':', 0.4, { on: '~', x: 0, y: 10, w: 34, h: 2 });
  g.rect(0, 7, 34, 2, '=');
  g.rect(22, 4, 8, 3, '"'); g.rect(4, 3, 8, 3, '"'); g.rect(8, 9, 6, 1, '"');
  g.rect(16, 5, 4, 5, '~');                 // a bay crossed by a bridge
  g.rect(16, 7, 4, 2, '-');
  g.rect(2, 11, 3, 1, ':');
  g.set(4, 6, 's'); g.set(30, 6, 's');
  g.rect(0, 9, 2, 1, ':'); g.rect(32, 9, 2, 1, ':');
  g.set(10, 8, '=');
  g.set(24, 6, '.'); g.set(10, 6, '.'); g.set(28, 9, ':');
  return {
    name: 'Sentiero 4',
    banner: true,
    rows: g.rows(),
    warps: [
      { x: 0, y: 7, to: 'marenza', tx: 30, ty: 10, dir: 'left' },
      { x: 0, y: 8, to: 'marenza', tx: 30, ty: 11, dir: 'left' },
      { x: 33, y: 7, to: 'scoglietto', tx: 1, ty: 8, dir: 'right' },
      { x: 33, y: 8, to: 'scoglietto', tx: 1, ty: 9, dir: 'right' },
    ],
    signs: [
      { x: 4, y: 6, text: ['SENTIERO 4', 'A ovest: Marenza. A est: Scoglietto, villaggio di pescatori.'] },
      { x: 30, y: 6, text: ['SCOGLIETTO \u2192', 'Pesce fresco ogni giorno. Portate pazienza: la strada è lunga!'] },
    ],
    npcs: [
      trainer({
        id: 'nina', name: 'Nina', look: 'nuotatrice', x: 10, y: 10, dir: 'up', sight: 3,
        team: [{ specie: 'gemmelfino-ametista', lv: 15 }, { specie: 'gemmelfino-smeraldo', lv: 16 }],
        intro: ['L\u2019acqua è il mio mondo! Vieni a tuffarti nella mia lotta!'],
        lose: 'Sono stata travolta dall\u2019onda\u2026 la tua!',
        after: ['Dall\u2019altra parte della baia ci sono i ponti. Se vedi una schiuma bianca, sono gemmelfini.'],
      }),
      trainer({
        id: 'baldo', name: 'Marinaio Baldo', look: 'marinaio', x: 24, y: 6, dir: 'down', sight: 3,
        team: [{ specie: 'gemmelfino-rubino', lv: 16 }, { specie: 'kragbrawl', lv: 17 }],
        intro: ['Ohé di terra! Ho navigato sette mari e battuto sette sfidanti. Tocca a te essere l\u2019ottavo!'],
        lose: 'Perfino un vecchio lupo di mare deve inchinarsi\u2026',
        after: ['Le maree sono la mia bussola. Il Faro di Marenza le governa: guai se si spegne!'],
      }),
      trainer({
        id: 'rec_s4', name: 'Recluta', look: 'recluta', x: 28, y: 9, dir: 'up', sight: 3,
        team: [{ specie: 'venenotto', lv: 17 }, { specie: 'wispfang', lv: 17 }],
        intro: ['Ssst! Non dovevi vedermi qui. Ora devo darti una lezione!'],
        lose: 'Il mantello mi è scivolato\u2026 e anche la lotta.',
        after: ['Il Maestro dice che i Fari nascondono qualcosa. Io dico che è matto. Ma non dirglielo!'],
      }),
    ],
  };
}

// ------------------------------------------------------------------ Sentiero 5 (the Grotta Sussurrante, from Scoglietto to Cavalume)
function sentiero5() {
  const g = new Grid(36, 20, '#', 51);
  const spine = [[1, 9], [8, 9], [8, 5], [14, 5], [14, 12], [22, 12], [22, 8], [30, 8], [30, 10], [34, 10]];
  g.path(spine, 'c', 2);
  g.rect(0, 9, 3, 2, 'c'); g.rect(33, 9, 3, 2, 'c');
  g.rect(5, 12, 5, 4, 'c'); g.rect(9, 2, 7, 4, 'c'); g.rect(17, 14, 6, 4, 'c'); g.rect(24, 3, 5, 4, 'c');
  g.rect(27, 7, 7, 6, 'c');                  // the last chamber, where Vipera waits
  g.rect(10, 3, 5, 2, '"'); g.rect(18, 15, 4, 2, '"'); g.rect(6, 13, 3, 2, '"'); g.rect(25, 4, 3, 2, '"');
  g.rect(15, 9, 2, 3, '"');
  g.sprinkle('^', 0.12, { on: 'c', x: 1, y: 1, w: 34, h: 18 });
  g.path(spine, 'c', 1);                      // the rocks never close the way: the middle line of the path is always free
  g.rect(1, 9, 2, 2, 'c'); g.rect(33, 9, 2, 2, 'c'); g.rect(28, 8, 5, 3, 'c');
  g.set(2, 8, 's'); g.set(33, 8, 's');
  for (const [x, y] of [[8, 7], [14, 8], [14, 9], [22, 10], [13, 12], [22, 14], [26, 5], [31, 9]]) g.set(x, y, 'c');
  return {
    name: 'Grotta Sussurrante',
    banner: true,
    mood: 'cave',
    rows: g.rows(),
    warps: [
      { x: 0, y: 9, to: 'scoglietto', tx: 20, ty: 8, dir: 'left' },
      { x: 0, y: 10, to: 'scoglietto', tx: 20, ty: 9, dir: 'left' },
      { x: 35, y: 9, to: 'cavalume', tx: 1, ty: 10, dir: 'right' },
      { x: 35, y: 10, to: 'cavalume', tx: 1, ty: 11, dir: 'right' },
    ],
    signs: [
      { x: 2, y: 8, text: ['GROTTA SUSSURRANTE', 'Se senti un sussurro, è solo l\u2019eco. Di solito.'] },
      { x: 33, y: 8, text: ['\u2192 CAVALUME', 'La città nella roccia, illuminata da mille lanterne.'] },
    ],
    npcs: [
      trainer({
        id: 'tina_minatrice', name: 'Minatore Tito', look: 'minatore', x: 8, y: 7, dir: 'down', sight: 3,
        team: [{ specie: 'miniral', lv: 20 }, { specie: 'peblo', lv: 20 }],
        intro: ['Fermo! Qui si lavora! Se vuoi passare devi battere il capocantiere, cioè me!'],
        lose: 'Mi hai demolito come un muro di sabbia!',
        after: ['Le creature Roccia sono dure ma lente. Una buona mossa d\u2019Acqua o d\u2019Erba le sistema.'],
      }),
      trainer({
        id: 'rec_s5a', name: 'Recluta', look: 'recluta', x: 14, y: 9, dir: 'down', sight: 3,
        team: [{ specie: 'venenotto', lv: 21 }, { specie: 'kragbrawl', lv: 21 }],
        intro: ['Il Cerchio ha occhi dappertutto, anche nelle grotte. Ora ti ho visto!'],
        lose: 'La grotta mi ha inghiottito\u2026 mi aspetta una lunga ritirata.',
        after: ['Più avanti c\u2019è Vipera. Lei non perdona. Io ti ho avvertito!'],
      }),
      trainer({
        id: 'sonia', name: 'Ingegnere Sonia', look: 'ingegnere', x: 22, y: 14, dir: 'up', sight: 3,
        team: [{ specie: 'glyptor', lv: 21 }, { specie: 'ruvel', lv: 22 }],
        intro: ['Sto misurando l\u2019eco della grotta! Se mi disturbi, devi pagare con una lotta!'],
        lose: 'Misure sballate\u2026 ma almeno ho imparato qualcosa su di te.',
        after: ['L\u2019eco di qui è strana. Sembra che qualcuno parli sotto terra\u2026'],
      }),
      trainer({
        id: 'rec_s5b', name: 'Recluta', look: 'reclutaF', x: 26, y: 5, dir: 'down', sight: 3,
        team: [{ specie: 'fuliggio', lv: 22 }, { specie: 'wispfang', lv: 22 }],
        intro: ['Siamo vicini a Vipera! Non ti lascio proseguire!'],
        lose: 'Vipera mi sgriderà di sicuro\u2026',
        after: ['Vipera è dietro l\u2019angolo. Occhio ai veleni!'],
      }),
      trainer({
        id: 'vipera', name: 'Vipera', look: 'vipera', x: 31, y: 9, dir: 'left', sight: 4,
        team: [{ specie: 'venenotto', lv: 22 }, { specie: 'fulignoc', lv: 23 }, { specie: 'venenotto', lv: 24 }],
        coins: 600, then: 'viperaWin', show: (st) => !st.flags.tr_vipera,
        intro: [
          'Eccoti, piccolo allenatore. Ti ho sentito arrivare da tre chiacchiere di recluta.',
          `Mi chiamo Vipera, luogotenente del Cerchio dell\u2019Eclissi. Il Faro del Passo era solo un assaggio.`,
          'I Fari custodiscono una forza antica. Il nostro Maestro la vuole\u2026 e tu non la avrai.',
        ],
        lose: 'Tsk\u2026 il veleno non ti ha fermato. Per questa volta.',
        after: ['Il Maestro ha già deciso il prossimo passo. Non puoi fermarlo.'],
      }),
    ],
  };
}

export const ROUTE_MAPS = { sentiero2: sentiero2(), sentiero3: sentiero3(), sentiero4: sentiero4(), sentiero5: sentiero5() };
