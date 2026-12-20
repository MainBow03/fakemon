// The towns and little villages of stage 5: Frondalto, Mulinetto, Marenza, Scoglietto, Cavalume, Voltara.
import { Grid, npc, triggerColumn } from './mapkit.js';

// ---------------------------------------------------------------- shared pieces
const house = (x, y, o = {}) => ({ x, y, w: 5, roof: 'R', wall: 'home', door: 2, windows: [0, 4], ...o });
const centro = (x, y) => house(x, y, { roof: 'T', roofColor: ['#e0475b', '#b53347'], emblem: 'cura' });
const emporio = (x, y) => house(x, y, { roofColor: ['#3a74d8', '#2a56a8'], emblem: 'negozio' });
const palestra = (x, y, roofColor, gymColor, wallColor) => ({
  x, y, w: 7, roof: 'T', wall: 'home', door: 3, windows: [1, 5], roofColor, emblem: 'palestra', gymColor, wallColor,
});
const doorWarp = (b, to, tx, ty) => ({ x: b.x + b.door, y: b.y + 2, to, tx, ty, dir: 'up' });
const IN = { tx: 4, ty: 6 }; // where the shared Centro and Emporio put you

// what the guards say when a road is closed until you win the gym of the town
const BLOCK = {
  frondalto: ['Guardaboschi Aldo ti ferma: «Senza la Medaglia Radice non ti lascio uscire!»', 'Con i Fari spenti le creature selvatiche sono troppo agitate. Sfida Edera: la palestra è la grande casa col tetto verde.'],
  marenza: ['Un marinaio ti sbarra la strada: «La costa è pericolosa finché il Faro Maree è spento.»', 'Sfida Coralia nella palestra di Marenza: poi potrai proseguire!'],
  cavalume: ['Il lampionaio scuote la testa: «Per andare a Voltara serve la Medaglia Cuore di Pietra.»', 'Petra ti aspetta nella palestra di Cavalume.'],
  voltara: ['Il cancello a est è chiuso.', 'Un cartello dice: «Il Torneo della Potenza apre presto. Tornate a trovarci!»'],
};

// ================================================================= FRONDALTO (Erba)
function frondalto() {
  const g = new Grid(30, 24, '.', 11);
  g.border('T', 2);
  g.sprinkle('T', 0.5, { x: 2, y: 2, w: 5, h: 20 });
  g.sprinkle('T', 0.5, { x: 25, y: 2, w: 3, h: 8 });
  g.sprinkle('T', 0.35, { x: 2, y: 19, w: 26, h: 3 });
  g.sprinkle(',', 0.06, { x: 2, y: 2, w: 26, h: 20 });
  g.path([[14, 23], [14, 6]], '=', 2);
  g.path([[14, 11], [29, 11]], '=', 2);
  g.path([[7, 17], [14, 17]], '=', 2); g.path([[15, 17], [22, 17]], '=', 2);
  g.path([[5, 9], [14, 9]], '=', 2); g.path([[15, 9], [23, 9]], '=', 2);
  g.rect(11, 6, 8, 2, 'Z');
  g.rect(16, 13, 5, 3, '.'); g.sprinkle(',', 0.5, { x: 16, y: 13, w: 5, h: 3 });
  g.set(18, 14, 'F');
  g.set(13, 21, 's'); g.set(13, 8, 's'); g.set(20, 13, 's');
  g.set(12, 20, '.'); g.set(17, 19, '.'); g.set(19, 15, '.');
  const gym = palestra(11, 3, ['#4f9a45', '#3a7a34'], '#7ac74c', '#eef6e0');
  const bs = [gym, house(3, 6), house(21, 6), centro(5, 14), emporio(20, 14)];
  return {
    name: 'Frondalto',
    banner: true,
    rows: g.rows(),
    buildings: bs,
    warps: [
      { x: 14, y: 23, to: 'sentiero1', tx: 11, ty: 1, dir: 'down' },
      { x: 15, y: 23, to: 'sentiero1', tx: 12, ty: 1, dir: 'down' },
      doorWarp(gym, 'gym_foglia', 6, 13),
      doorWarp(bs[3], 'centro', IN.tx, IN.ty),
      doorWarp(bs[4], 'emporio', IN.tx, IN.ty),
      { x: 29, y: 11, to: 'sentiero2', tx: 1, ty: 7, dir: 'right', requires: 'flag:tr_edera', blockedText: BLOCK.frondalto, push: 'left' },
      { x: 29, y: 12, to: 'sentiero2', tx: 1, ty: 8, dir: 'right', requires: 'flag:tr_edera', blockedText: BLOCK.frondalto, push: 'left' },
    ],
    signs: [
      { x: 13, y: 21, text: ['FRONDALTO', 'La città dei boschi. Qui le radici sono più antiche delle case.'] },
      { x: 13, y: 8, text: ['PALESTRA DI FRONDALTO', 'Capopalestra: Edera. Tipo: Erba. Si entra con rispetto e senza spezzare i rami.'] },
      { x: 20, y: 13, text: ['FARO RADICE', 'Il primo Faro di Lumeria. Finché brilla, le creature del bosco restano calme.'] },
    ],
    faros: [{
      x: 18, y: 14, flag: 'tr_edera', color: '#7ac74c',
      text: (st) => (st.flags.tr_edera
        ? ['Il Faro Radice brilla di una luce verde e morbida. Le creature del bosco sono calme.']
        : ['Il Faro Radice è spento. Le sue radici di luce sono avvizzite: forse la capopalestra sa come riaccenderlo.']),
    }],
    npcs: [
      npc({
        id: 'aldo', name: 'Guardaboschi Aldo', look: 'contadino', x: 12, y: 20, dir: 'right',
        text: ['Benvenuto a Frondalto! Io sorveglio il bosco: qui le foglie parlano a chi sa ascoltare.', 'Se vuoi proseguire verso est devi prima battere Edera, la capopalestra. Senza la Medaglia Radice non ti lascio uscire!'],
      }),
      npc({
        id: 'mia', name: 'Mia', look: 'bambina', x: 17, y: 19, dir: 'down', wander: 2,
        text: ['Lo sai? Erba batte Acqua, Roccia e Terra. Ma Fuoco, Ghiaccio, Veleno, Volante e Coleottero battono Erba!', 'Io me lo ripeto ogni sera: è il mio incantesimo per diventare campionessa.'],
      }),
      npc({
        id: 'tullio', name: 'Vecchio Tullio', look: 'vecchio', x: 19, y: 15, dir: 'left',
        text: (st) => (st.flags.tr_edera
          ? ['Hai visto? Il Faro Radice è tornato a splendere! Edera sarà fiera di te.', 'Dicono che gli otto Fari siano legati tra loro come le radici di una grande foresta.']
          : ['Il Faro Radice illumina il bosco da quando ero bambino.', 'Ma da qualche tempo la sua luce si affievolisce. Edera dice che è colpa di gente che si aggira di notte\u2026']),
      }),
    ],
  };
}

// ================================================================= MULINETTO (paesino: il mulino, i campi, il forno)
function mulinetto() {
  const g = new Grid(22, 18, '.', 14);
  g.border('T', 2);
  g.sprinkle(',', 0.1, { x: 2, y: 2, w: 18, h: 14 });
  g.rect(0, 9, 22, 2, '=');
  g.rect(3, 2, 7, 5, 'u'); g.path([[6, 3], [6, 8]], '.', 1); g.path([[6, 7], [6, 8]], '=', 1);
  g.rect(3, 12, 7, 5, 'u'); g.rect(7, 12, 1, 5, '.');
  g.path([[15, 6], [15, 8]], '=', 2);
  g.path([[15, 15], [18, 15], [18, 11]], '=', 2);
  g.set(18, 4, 'Y');
  g.set(12, 11, 's'); g.set(2, 8, 's');
  g.set(12, 8, '.'); g.set(11, 11, '.'); g.set(9, 8, '.');
  const forno = house(13, 3, { roofColor: ['#c4533f', '#9c3f30'], windows: [0, 4] });
  const casa = house(13, 12, { roofColor: ['#8a6bb8', '#6e5497'] });
  return {
    name: 'Mulinetto',
    banner: true,
    rows: g.rows(),
    buildings: [forno, casa],
    warps: [
      { x: 0, y: 9, to: 'sentiero2', tx: 32, ty: 7, dir: 'left' },
      { x: 0, y: 10, to: 'sentiero2', tx: 32, ty: 8, dir: 'left' },
      { x: 21, y: 9, to: 'sentiero3', tx: 1, ty: 7, dir: 'right' },
      { x: 21, y: 10, to: 'sentiero3', tx: 1, ty: 8, dir: 'right' },
    ],
    signs: [
      { x: 12, y: 11, text: ['MULINETTO', 'Pochi abitanti, tanto vento e il pane più buono di Lumeria.'] },
      { x: 2, y: 8, text: ['\u2190 SENTIERO 2', 'Verso Frondalto. Il Faro del Passo è a metà strada.'] },
    ],
    interacts: [
      {
        x: 8, y: 13, action: 'hidden', specie: 'gemmadre', lv: 15, flag: 'found_gemmadre',
        text: 'Il grano qui si muove anche senza vento\u2026',
        found: ['Qualcosa si muove tra le spighe! Il grano si apre\u2026'],
      },
      { x: 18, y: 4, text: ['Il mulino gira lento. Sul cartello c\u2019è scritto: «Macina grano dal tempo dei nonni».'] },
    ],
    npcs: [
      npc({
        id: 'spaventapasseri', name: 'Spaventapasseri', look: 'spaventapasseri', x: 6, y: 3, dir: 'down',
        text: (st) => (st.flags.talked_scarecrow
          ? ['Sì, sono ancora io. No, non ho mai spaventato un passero. Mi fanno compagnia!', 'Vuoi un consiglio? Nel campo qui sotto, il grano più alto nasconde qualcosa. Ma non te l\u2019ho detto io.']
          : ['Ehi! Sì, parlo. Perché, non ti sembra normale?', 'Sono qui da ventidue estati. Il contadino dice che sono un capolavoro. Io dico che ho solo tanta pazienza.']),
      }),
      npc({
        id: 'fornaia', name: 'Fornaia Rosetta', look: 'cuoca', x: 14, y: 6, dir: 'right', service: 'ristoro',
        text: ['Pane caldo di Mulinetto! Lo sforno ogni mattina con la farina del nostro mulino.', 'Chi arriva da lontano ha sempre un buco nello stomaco\u2026 e le sue creature anche!'],
      }),
      npc({
        id: 'contadino_mu', name: 'Contadino Nando', look: 'contadino', x: 11, y: 11, dir: 'up', wander: 1,
        text: ['Il mulino gira meglio quando c\u2019è vento da est. Stamattina c\u2019era una strana quiete\u2026', 'La gente col mantello nero ha spento il Faro del Passo: forse è per questo.'],
      }),
      npc({
        id: 'bimba_mu', name: 'Teresa', look: 'bambina', x: 9, y: 8, dir: 'down', wander: 2,
        text: ['Nel campo qui sotto una volta ho visto una creatura gigante che dormiva tra le spighe!', 'Nessuno mi crede. Tu mi credi, vero?'],
      }),
    ],
    pickups: [
      { x: 19, y: 13, item: 'pozione', n: 2, flag: 'pk_mulinetto', text: 'Dietro la casa c\u2019è un cestino di bacche: dentro hai trovato 2 Pozioni!' },
    ],
  };
}

// ================================================================= MARENZA (Acqua)
function marenza() {
  const g = new Grid(32, 24, '.', 12);
  g.border('T', 2);
  g.sprinkle('T', 0.2, { x: 2, y: 2, w: 28, h: 6 });
  g.sprinkle(',', 0.06, { x: 2, y: 2, w: 28, h: 14 });
  g.rect(0, 19, 32, 5, '~'); g.rect(0, 17, 32, 2, ':'); g.sprinkle(':', 0.4, { on: '~', x: 0, y: 19, w: 32, h: 1 });
  g.path([[0, 11], [15, 11]], '=', 2);
  g.path([[14, 5], [14, 16]], '=', 2);
  g.path([[15, 10], [31, 10]], '=', 2);
  g.path([[6, 9], [6, 11]], '=', 2); g.path([[24, 9], [24, 10]], '=', 2);
  g.path([[5, 16], [14, 16]], '=', 2); g.path([[15, 16], [22, 16]], '=', 2);
  g.rect(12, 5, 7, 2, 'Z');
  g.rect(14, 19, 2, 4, '-');                     // the pier
  g.blob(27, 15, 3, 2, ':'); g.set(27, 15, 'F');
  g.set(10, 15, 's'); g.set(13, 8, 's'); g.set(25, 14, 's');
  g.set(10, 18, ':'); g.set(20, 18, ':');
  const gym = palestra(12, 2, ['#3a74d8', '#2a56a8'], '#6390f0', '#e6eefc');
  const bs = [gym, centro(4, 6), emporio(22, 6), house(3, 13), house(20, 13)];
  return {
    name: 'Marenza',
    banner: true,
    rows: g.rows(),
    buildings: bs,
    warps: [
      { x: 0, y: 11, to: 'sentiero3', tx: 32, ty: 10, dir: 'left' },
      { x: 0, y: 12, to: 'sentiero3', tx: 32, ty: 11, dir: 'left' },
      doorWarp(gym, 'gym_acqua', 7, 13),
      doorWarp(bs[1], 'centro', IN.tx, IN.ty),
      doorWarp(bs[2], 'emporio', IN.tx, IN.ty),
      { x: 31, y: 10, to: 'sentiero4', tx: 1, ty: 7, dir: 'right', requires: 'flag:tr_coralia', blockedText: BLOCK.marenza, push: 'left' },
      { x: 31, y: 11, to: 'sentiero4', tx: 1, ty: 8, dir: 'right', requires: 'flag:tr_coralia', blockedText: BLOCK.marenza, push: 'left' },
    ],
    signs: [
      { x: 10, y: 15, text: ['MARENZA', 'La città sul mare. Il Faro Maree guida le barche e calma le onde.'] },
      { x: 13, y: 8, text: ['PALESTRA DI MARENZA', 'Capopalestra: Coralia. Tipo: Acqua. Si entra con i piedi asciutti (non si resta così a lungo).'] },
      { x: 25, y: 14, text: ['FARO MAREE', 'Quando brilla, il mare è tranquillo come uno specchio.'] },
    ],
    faros: [{
      x: 27, y: 15, flag: 'tr_coralia', color: '#6390f0',
      text: (st) => (st.flags.tr_coralia
        ? ['Il Faro Maree splende di una luce azzurra. Le onde sono calme e i pescatori sono tornati al lavoro.']
        : ['Il Faro Maree è spento. Il mare è nervoso e le barche restano ormeggiate. Coralia saprà cosa fare.']),
    }],
    npcs: [
      npc({
        id: 'salvo', name: 'Marinaio Salvo', look: 'marinaio', x: 10, y: 14, dir: 'down', wander: 2,
        text: ['Il mare oggi è inquieto: senza il Faro Maree acceso, le maree fanno come vogliono!', 'Coralia dice che con la Medaglia giusta il Faro tornerà a splendere. Io le credo.'],
      }),
      npc({
        id: 'artista_ma', name: 'Pittrice Lia', look: 'artista', x: 20, y: 18, dir: 'down',
        text: ['Sto dipingendo il mare. Ma cambia colore ogni minuto, è impossibile!', 'Il blu del Faro Maree è il mio preferito. Quando si riaccenderà, lo dipingerò per prima cosa.'],
      }),
      npc({
        id: 'pescatore_ma', name: 'Pescatore Gino', look: 'pescatore', x: 14, y: 22, dir: 'down',
        text: ['Pesco da qui da quarant\u2019anni. Mai preso un pesce, ma che tranquillità!', 'Se vuoi catturare una creatura d\u2019acqua, cerca nell\u2019erba vicino alla riva: preferiscono stare vicino al bagnasciuga.'],
      }),
      npc({
        id: 'ragazzo_ma', name: 'Marco', look: 'bimbo', x: 9, y: 14, dir: 'right', wander: 1,
        text: ['La capopalestra Coralia è fortissima! Ma le sue creature soffrono Erba ed Elettro.', 'Io lo so perché mi sono allenato per tre anni a guardarla da fuori.'],
      }),
    ],
    pickups: [
      { x: 3, y: 18, item: 'sfera', n: 2, flag: 'pk_marenza', text: 'Una conchiglia luccica sulla sabbia\u2026 dentro c\u2019erano 2 Sfere dimenticate da un turista!' },
    ],
  };
}

// ================================================================= SCOGLIETTO (paesino di pescatori)
function scoglietto() {
  const g = new Grid(22, 18, '.', 13);
  g.border('T', 2);
  g.sprinkle(',', 0.08, { x: 2, y: 2, w: 18, h: 9 });
  g.rect(0, 12, 22, 6, '~'); g.rect(0, 11, 22, 1, ':'); g.sprinkle(':', 0.35, { on: '~', x: 0, y: 12, w: 22, h: 1 });
  g.rect(0, 8, 22, 2, '=');
  g.path([[5, 6], [5, 8]], '=', 2); g.path([[14, 6], [14, 8]], '=', 2); g.set(4, 7, 'f');
  g.rect(9, 12, 2, 5, '-'); g.rect(11, 15, 5, 1, '-');
  g.set(2, 10, 's'); g.set(12, 10, 's');
  g.set(8, 10, '.'); g.set(16, 10, '.'); g.set(4, 11, ':'); g.set(15, 11, ':'); g.set(12, 13, '~');
  const case1 = house(3, 3, { roofColor: ['#3a9fa0', '#2a7a7a'] });
  const case2 = house(12, 3, { roofColor: ['#e8a43a', '#b87a22'] });
  return {
    name: 'Scoglietto',
    banner: true,
    rows: g.rows(),
    buildings: [case1, case2],
    warps: [
      { x: 0, y: 8, to: 'sentiero4', tx: 32, ty: 7, dir: 'left' },
      { x: 0, y: 9, to: 'sentiero4', tx: 32, ty: 8, dir: 'left' },
      { x: 21, y: 8, to: 'sentiero5', tx: 1, ty: 9, dir: 'right' },
      { x: 21, y: 9, to: 'sentiero5', tx: 1, ty: 10, dir: 'right' },
    ],
    signs: [
      { x: 2, y: 10, text: ['SCOGLIETTO', 'Villaggio di pescatori. Reti stese, barche pronte e storie fino a notte.'] },
      { x: 12, y: 10, text: ['\u2192 GROTTA SUSSURRANTE', 'Verso Cavalume. Portate una lanterna e almeno qualche Pozione!'] },
    ],
    interacts: [
      { x: 4, y: 7, text: 'Reti stese ad asciugare. Sanno ancora di mare e di sale.' },
    ],
    npcs: [
      {
        ...npc({
          id: 'vecchio_sc', name: 'Vecchio Marino', look: 'vecchio', x: 8, y: 10, dir: 'right',
          text: (st) => (st.flags.gift_scoglietto
            ? ['Le Sfere servono a tutti i viaggiatori. Anche a quelli che non lo sanno ancora!']
            : ['Ehi, giovane! Ti vedo con una squadra bella tosta.', 'Io ho navigato mezza Lumeria e le creature mi hanno salvato più di una volta. Prendi, ti servirà là dentro nella grotta!']),
        }),
        gift: { flag: 'gift_scoglietto', items: { sfera: 5, sfera_potenziata: 1 }, text: 'Hai ricevuto 5 Sfere e 1 Sfera potenziata!' },
      },
      npc({
        id: 'giudice', name: 'Giulia', look: 'bambina', x: 16, y: 10, dir: 'left',
        text: (st) => {
          const n = st.team.length; const best = Math.max(0, ...st.team.map((c) => c.lv || 0));
          const j = n >= 5 ? 'Squadra quasi piena! Mi piacciono i team grandi.' : n >= 3 ? 'Tre o quattro compagni: una buona squadra, direi.' : 'Solo pochi compagni? Dovresti catturarne altri!';
          const l = best >= 20 ? `Il tuo più forte è al livello ${best}: wow!` : best >= 12 ? `Il tuo più forte è al livello ${best}. Niente male!` : `Il tuo più forte è al livello ${best}. Hai ancora tanta strada!`;
          return ['Io sono il giudice ufficiale delle squadre di Scoglietto! Fammi vedere\u2026', j, l, 'Voto: 8 e mezzo. Anzi, 9! Se mi dai un biscotto, 10.'];
        },
      }),
      npc({
        id: 'artista_sc', name: 'Reginetta', look: 'artista', x: 7, y: 7, dir: 'down', wander: 1,
        text: ['Sto cercando ispirazione. Quella scogliera laggiù sembra una creatura addormentata!', 'Tu che dici? Anch\u2019io la vedo sempre dopo la terza fetta di torta.'],
      }),
      npc({
        id: 'pescatore_sc', name: 'Pescatore Remo', look: 'pescatore', x: 12, y: 15, dir: 'down',
        text: ['Sul pontile ci sono posti per sedersi in silenzio. In fondo, a volte, qualcuno dimentica qualcosa!'],
      }),
    ],
    pickups: [
      { x: 10, y: 16, item: 'sfera_potenziata', n: 1, flag: 'pk_scoglietto', text: 'In fondo al pontile, dentro una cassetta, c\u2019era una Sfera potenziata!' },
    ],
  };
}

// ================================================================= CAVALUME (Roccia)
function cavalume() {
  const g = new Grid(28, 22, '#', 15);
  g.rect(1, 2, 26, 18, 'c');
  g.rect(0, 10, 2, 2, 'c'); g.rect(26, 10, 2, 2, 'c');
  g.rect(8, 8, 12, 6, 'Z');
  g.path([[0, 10], [8, 10]], '=', 2); g.path([[19, 10], [27, 10]], '=', 2);
  g.path([[14, 5], [14, 8]], '=', 2);
  g.path([[5, 8], [5, 10]], '=', 2); g.path([[22, 8], [22, 10]], '=', 2);
  g.path([[5, 17], [13, 17], [13, 14]], '=', 2); g.path([[22, 17], [14, 17]], '=', 2);
  g.sprinkle('^', 0.06, { on: 'c', x: 2, y: 3, w: 24, h: 16 });
  g.set(8, 4, '#'); g.set(9, 4, '#'); g.set(10, 4, '#'); g.set(8, 5, '^'); g.set(10, 5, '^'); g.set(9, 5, 'F');
  g.set(9, 6, 'c');
  g.set(12, 14, 's'); g.set(6, 12, 's'); g.set(2, 14, 's');
  for (const [x, y] of [[24, 9], [24, 12], [25, 9], [12, 6], [16, 6], [3, 19], [24, 19], [18, 14]]) g.set(x, y, 'c');
  const gym = palestra(11, 2, ['#8a7a58', '#6e6046'], '#b6a136', '#e9e2cc');
  const bs = [gym, centro(3, 5), emporio(20, 5), house(3, 14, { roofColor: ['#8a6b4a', '#6e5238'] }), house(20, 14, { roofColor: ['#7a7a8a', '#5f5f6e'] })];
  return {
    name: 'Cavalume',
    banner: true,
    mood: 'cave',
    rows: g.rows(),
    buildings: bs,
    warps: [
      { x: 0, y: 10, to: 'sentiero5', tx: 34, ty: 9, dir: 'left' },
      { x: 0, y: 11, to: 'sentiero5', tx: 34, ty: 10, dir: 'left' },
      doorWarp(gym, 'gym_roccia', 7, 14),
      doorWarp(bs[1], 'centro', IN.tx, IN.ty),
      doorWarp(bs[2], 'emporio', IN.tx, IN.ty),
      { x: 27, y: 10, to: 'voltara', tx: 1, ty: 12, dir: 'right', requires: 'flag:tr_petra', blockedText: BLOCK.cavalume, push: 'left' },
      { x: 27, y: 11, to: 'voltara', tx: 1, ty: 13, dir: 'right', requires: 'flag:tr_petra', blockedText: BLOCK.cavalume, push: 'left' },
    ],
    signs: [
      { x: 12, y: 14, text: ['CAVALUME', 'La città nella roccia. Mille lanterne per non perdersi nel buio.'] },
      { x: 6, y: 12, text: ['\u2190 GROTTA SUSSURRANTE', 'Verso Scoglietto. Non fate rumore: il sussurro vi risponde.'] },
      { x: 2, y: 14, text: ['PALESTRA DI CAVALUME', 'Capopalestra: Petra. Tipo: Roccia. Caschi consigliati, ma non obbligatori.'] },
    ],
    triggers: triggerColumn(24, 10, 11, 'rival3', 'rival3').map((t) => ({ ...t, when: (st) => Boolean(st.flags.tr_petra) })),
    faros: [{
      x: 9, y: 5, flag: 'tr_petra', color: '#e8b43a',
      text: (st) => (st.flags.tr_petra
        ? ['Il Faro Cuore di Pietra brilla di una luce calda e dorata. Le pareti della città sembrano più vive.']
        : ['Il Faro Cuore di Pietra è spento. Le pareti della grotta sono fredde e silenziose.']),
    }],
    npcs: [
      { id: 'nico_cav', name: 'Nico', look: 'rivale', x: 24, y: 9, dir: 'down', show: (st) => !st.flags.rival3 && Boolean(st.flags.tr_petra) },
      npc({
        id: 'lampionaio', name: 'Lampionaio Gigi', look: 'minatore', x: 12, y: 12, dir: 'right', wander: 2,
        text: ['Ogni sera accendo le mille lanterne di Cavalume. Una alla volta, a mano!', 'Il Faro Cuore di Pietra dà luce a tutte. Quando si spegne, mi tocca lavorare il doppio.'],
      }),
      npc({
        id: 'sapiente_cav', name: 'Prof. Silvano', look: 'sapiente', x: 16, y: 6, dir: 'down',
        text: ['Studio le rocce da quarant\u2019anni. Questa grotta ha una forma che ricorda un orecchio gigante.', 'Per questo il sussurro: la roccia ascolta tutto quello che le si dice!'],
      }),
      npc({
        id: 'bimbo_cav', name: 'Sasso', look: 'bimbo', x: 18, y: 14, dir: 'up', wander: 1,
        text: ['Mi chiamano Sasso perché non mi muovo mai. Oggi però mi sono mosso!', 'Petra batte tutti con la sua pazienza. Le creature Roccia sono lente ma durissime: io le adoro.'],
      }),
    ],
    pickups: [
      { x: 25, y: 9, item: 'pozione', n: 3, flag: 'pk_cavalume', text: 'Vicino alla parete c\u2019è una cassetta del minatore: dentro hai trovato 3 Pozioni!' },
    ],
  };
}

// ================================================================= VOLTARA (Elettro, la città-stadio)
function voltara() {
  const g = new Grid(32, 24, '.', 16);
  g.border('T', 2);
  g.sprinkle(',', 0.06, { x: 2, y: 2, w: 28, h: 20 });
  g.rect(6, 7, 20, 10, 'Z');
  g.path([[0, 12], [6, 12]], '=', 2); g.path([[26, 12], [31, 12]], '=', 2);
  g.path([[15, 5], [15, 7]], '=', 2);
  g.path([[5, 8], [5, 12]], '=', 2); g.path([[26, 8], [26, 12]], '=', 2);
  g.path([[26, 20], [16, 20], [16, 17]], '=', 2);
  g.set(9, 5, 's'); g.set(22, 18, 's'); g.set(2, 14, 's');
  g.set(11, 10, 'F');
  const gym = palestra(12, 2, ['#e8c43a', '#b99a22'], '#f7d02c', '#fbf3d0');
  const bs = [gym, centro(3, 5), emporio(24, 5), house(24, 17, { roofColor: ['#7a55d8', '#5d3fb0'] })];
  return {
    name: 'Voltara',
    banner: true,
    rows: g.rows(),
    buildings: bs,
    warps: [
      { x: 0, y: 12, to: 'cavalume', tx: 26, ty: 10, dir: 'left' },
      { x: 0, y: 13, to: 'cavalume', tx: 26, ty: 11, dir: 'left' },
      doorWarp(gym, 'gym_elettro', 8, 15),
      doorWarp(bs[1], 'centro', IN.tx, IN.ty),
      doorWarp(bs[2], 'emporio', IN.tx, IN.ty),
      { x: 31, y: 12, to: 'voltara', tx: 30, ty: 12, dir: 'left', requires: 'flag:torneo_aperto', blockedText: BLOCK.voltara, push: 'left' },
      { x: 31, y: 13, to: 'voltara', tx: 30, ty: 13, dir: 'left', requires: 'flag:torneo_aperto', blockedText: BLOCK.voltara, push: 'left' },
    ],
    signs: [
      { x: 9, y: 5, text: ['PALESTRA DI VOLTARA', 'Capopalestra: Saetta. Tipo: Elettro. Vietato toccare i cavi, anche se sembrano caramelle.'] },
      { x: 22, y: 18, text: ['VOLTARA', 'La città-stadio. Qui ogni lotta è uno spettacolo, e ogni lampione ha un cuore di fulmine.'] },
      { x: 2, y: 14, text: ['\u2190 CAVALUME', 'Verso la città nella roccia.'] },
    ],
    faros: [{
      x: 11, y: 10, flag: 'tr_saetta', color: '#f7d02c',
      text: (st) => (st.flags.tr_saetta
        ? ['Il Faro Folgore manda scariche di luce blu sul cielo della città. Lo stadio è in festa!']
        : ['Il Faro Folgore è spento. Le luci dello stadio tremolano: senza di lui, Voltara è a metà potenza.']),
    }],
    npcs: [
      npc({
        id: 'guardia_vo', name: 'Guardia dello stadio', look: 'guardia', x: 26, y: 13, dir: 'left',
        text: (st) => (st.flags.tr_saetta
          ? ['Hai battuto Saetta! Sei uno dei pochi che ce l\u2019ha fatta.', 'Il cancello a est porta al Torneo della Potenza. Apre tra poco: tieniti pronto!']
          : ['Il cancello a est è chiuso al pubblico finché non c\u2019è il Torneo della Potenza.', 'Se vuoi essere ammesso, devi prima conquistare la Medaglia Folgore!']),
      }),
      npc({
        id: 'ingegnere_vo', name: 'Ingegnere Ada', look: 'ingegnere', x: 14, y: 14, dir: 'up', wander: 1,
        text: ['Io curo la rete elettrica di Voltara: 4000 lampioni, 8 faretti, 1 Faro e infinite grane!', 'Quando il Faro Folgore è spento, i lampioni lampeggiano. Sembra una discoteca per creature.'],
      }),
      npc({
        id: 'sportivo_vo', name: 'Tifosa Zoe', look: 'sportiva', x: 20, y: 12, dir: 'left',
        text: ['Qui facciamo il tifo per tutti! Anche per chi perde. Specialmente per chi perde!', 'Saetta usa creature Elettro: Terra le ferma del tutto. Ricordalo!'],
      }),
      npc({
        id: 'bimbo_vo', name: 'Fulvio', look: 'bimbo', x: 8, y: 14, dir: 'right', wander: 2,
        text: ['Saetta indossa le cuffie perché dice che la musica carica le sue creature.', 'Io la penso come lui: con la musica giusta, tutto va meglio!'],
      }),
    ],
  };
}

export const TOWN_MAPS = {
  frondalto: frondalto(), mulinetto: mulinetto(), marenza: marenza(), scoglietto: scoglietto(), cavalume: cavalume(), voltara: voltara(),
};
