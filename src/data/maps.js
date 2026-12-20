// All the maps of the game, as plain data.
// To change a map you only edit this file: every character of "rows" is one 16x16 tile.
//
// Legend (see LEGEND below):  . grass   , flowers   " tall grass   = path   ~ water
//   T tree   b bush   f fence   s sign   _ floor   W wall   w window   h/o bed
//   S shelf   t table   p plant   r rug   m door mat
// Houses are not drawn with characters: they are listed in "buildings".
// Warps send the player to another map when he steps on the tile.

export const LEGEND = {
  '.': { tile: 'grass', variants: 3, grassy: true },
  ',': { tile: 'flowers', variants: 2, grassy: true },
  '"': { tile: 'tallgrass', tall: true },
  '=': { tile: 'path', variants: 3, edge: 'path' },
  '~': { tile: 'water', solid: true, edge: 'water' },
  T: { tile: 'tree', solid: true },
  b: { tile: 'bush', solid: true },
  f: { tile: 'fence', solid: true },
  s: { tile: 'sign', solid: true },
  _: { tile: 'floor' },
  W: { tile: 'iwall', solid: true },
  w: { tile: 'iwindow', solid: true },
  h: { tile: 'bed_head', solid: true },
  o: { tile: 'bed_foot', solid: true },
  S: { tile: 'shelf', solid: true },
  t: { tile: 'table', solid: true },
  p: { tile: 'plant', solid: true },
  r: { tile: 'rug' },
  m: { tile: 'mat' },
  // stage 5: beach, bridges, rocks, caves, fields, town squares
  ':': { tile: 'sand', variants: 2 },
  '-': { tile: 'bridge', over: true },
  '^': { tile: 'rock', solid: true },
  '#': { tile: 'cavewall', solid: true },
  c: { tile: 'cavefloor', variants: 2 },
  u: { tile: 'crops', solid: true },
  Y: { tile: 'mill', solid: true },
  Z: { tile: 'cobble', variants: 2 },
  // gyms: floor, brambles, platforms on the water, holes for the boulders, gates, switches
  x: { tile: 'gymfloor' },
  R: { tile: 'bramble', solid: true },
  P: { tile: 'platform', over: true },
  v: { tile: 'pit', solid: true, pit: true, dyn: true },
  g: { tile: 'gate', solid: true, dyn: true },
  y: { tile: 'switch', solid: true, dyn: true },
  F: { tile: 'faro_off', solid: true, dyn: true },
  // laboratory
  l: { tile: 'labfloor' },
  N: { tile: 'labwall_i', solid: true },
  n: { tile: 'labwin', solid: true },
  G: { tile: 'capsule_erba', solid: true },
  H: { tile: 'capsule_fuoco', solid: true },
  Q: { tile: 'capsule_acqua', solid: true },
  B: { tile: 'labtable', solid: true },
  M: { tile: 'console', solid: true },
  k: { tile: 'flasks', solid: true },
  a: { tile: 'labmat' },
};

// Where a new game begins.
export const START = { map: 'casa_eroe', x: 3, y: 2, dir: 'down' };

export const MAPS = {
  // ------------------------------------------------------------------ village
  primalba: {
    name: 'Villaggio Primalba',
    banner: true,
    rows: [
      'TTTTTTTTTTTTT==TTTTTTTTTTTTT', //  0
      'TTT..........==...........TT', //  1
      'TT..........s==,,.........TT', //  2
      'TT.T.....,,,.==,,.......T.TT', //  3
      'TTT......,,,.==...........TT', //  4
      'TT...........==...........TT', //  5
      'TT.......b...==...........TT', //  6
      'TT.......b...==.....=.....TT', //  7
      'TT....=......==.....=...T.TT', //  8
      'TTT...================...TTT', //  9
      'TTT,,.....b.s==.........,.TT', // 10
      'TT.,.....,.,.==.,.......,.TT', // 11
      'TT.T......,..==.b,........TT', // 12
      'TT........s..==.s.......T.TT', // 13
      'TT.......,...==...........TT', // 14
      'TT..ff=ff..,.==.,.ff=ff...TT', // 15
      'TT,,..=...,..==..,..=.b.,.TT', // 16
      'TT....================....TT', // 17
      'TT...................~~~~~TT', // 18
      'TT..TT.....TT...TT...~~~~~TT', // 19
      'TT...................~~~~~TT', // 20
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTT', // 21
    ],
    buildings: [
      // x, y = top-left corner of the roof. The wall row is the third row (y + 2).
      { x: 4, y: 5, w: 5, roof: 'R', wall: 'home', door: 2, windows: [0, 4] },
      { x: 17, y: 4, w: 7, roof: 'T', wall: 'lab', door: 3, windows: [1, 5] },
      // Emporio (negozio) e Centro cura: stesse case di prima, ora con la porta aperta, il tetto colorato e l'insegna
      { x: 4, y: 12, w: 5, roof: 'R', wall: 'home', door: 2, windows: [0, 4], roofColor: ['#3a74d8', '#2a56a8'], emblem: 'negozio' },
      { x: 18, y: 12, w: 5, roof: 'T', wall: 'home', door: 2, windows: [0, 4], roofColor: ['#e0475b', '#b53347'], emblem: 'cura' },
    ],
    warps: [
      {
        x: 13, y: 0, to: 'sentiero1', tx: 9, ty: 30, dir: 'up', requires: 'team',
        blockedText: ['Aspetta! Non puoi uscire dal villaggio da solo.', 'Passa prima dal laboratorio della professoressa Elmira: ti darà un compagno di viaggio.'],
      },
      {
        x: 14, y: 0, to: 'sentiero1', tx: 10, ty: 30, dir: 'up', requires: 'team',
        blockedText: ['Aspetta! Non puoi uscire dal villaggio da solo.', 'Passa prima dal laboratorio della professoressa Elmira: ti darà un compagno di viaggio.'],
      },
      { x: 6, y: 7, to: 'casa_eroe', tx: 4, ty: 6, dir: 'up' },
      { x: 20, y: 6, to: 'laboratorio', tx: 6, ty: 8, dir: 'up' },
      { x: 6, y: 14, to: 'emporio', tx: 4, ty: 6, dir: 'up' },
      { x: 20, y: 14, to: 'centro', tx: 4, ty: 6, dir: 'up' },
    ],
    signs: [
      { x: 12, y: 2, text: ['SENTIERO 1 \u2191', 'Verso nord: erba alta e creature selvatiche. Non partire senza un compagno!'] },
      { x: 12, y: 10, text: ['VILLAGGIO PRIMALBA', 'Dove il vento porta le storie.'] },
      { x: 15, y: 13, text: ['CENTRO CURA \u2192', 'Le tue creature sono stanche? Qui le curiamo gratis.'] },
      { x: 10, y: 13, text: ['\u2190 EMPORIO', 'Pozioni e sfere per ogni avventuriero.'] },
    ],
    npcs: [
      {
        id: 'lina', name: 'Lina', look: 'ricercatrice', x: 19, y: 8, dir: 'right',
        show: (st) => !st.flags.labIntro,
        text: [
          'Ciao! Sono Lina, l\u2019assistente della professoressa Elmira.',
          'La professoressa studia le creature di Lumeria. Ha detto che oggi qualcuno di speciale passerà dal laboratorio\u2026 forse proprio tu!',
          'Entra pure: la porta è la più grande del villaggio, quella con il tetto azzurro.',
        ],
      },
      {
        id: 'pino', name: 'Pino', look: 'bimbo', x: 10, y: 12, dir: 'down', wander: 3,
        text: (st) => (st.team.length ? [
          'Wow, hai una creatura tutta tua! E ti segue ovunque!',
          'Dai, premi il tasto C: dicono che ognuna reagisca a modo suo. La mia, quando ce l\u2019avrò, farà sicuramente qualcosa di buffo!',
        ] : [
          'Ehi! Lo sai che a nord del villaggio c\u2019è un sentiero con l\u2019erba altissima?',
          'Dicono che lì dentro si nascondano le creature selvatiche! Io ci andrò appena sarò grande.',
        ]),
      },
      {
        id: 'ortensia', name: 'Nonna Ortensia', look: 'nonna', x: 9, y: 16, dir: 'left',
        text: [
          'Che bella giornata! I fiori di Primalba sbocciano sempre quando parte un nuovo allenatore.',
          'Un tempo anch\u2019io giravo per tutta Lumeria. Ora mi accontento del mio giardino!',
        ],
      },
    ],
  },

  // ------------------------------------------------------------------ route 1
  sentiero1: {
    name: 'Sentiero 1',
    banner: true,
    rows: [
      'TTTTTTTTTTT==TTTTTTT', //  0
      'TT.........==.....TT', //  1
      'TT......b.s==...T.TT', //  2
      'TT.,.,.....==..T..TT', //  3
      'TT..,......=="""".TT', //  4
      'TT.T.......=="""".TT', //  5
      'TTT..."""""=="""".TT', //  6
      'TT...."""""=="""".TT', //  7
      'TT...."""""=="""".TT', //  8
      'TT.T.."""""=="""".TT', //  9
      'TTT..."""""=="""".TT', // 10
      'TTT..."""""==.....TT', // 11
      'TT.........==.,...TT', // 12
      'TT....,.,..==..,..TT', // 13
      'TT.~~~~~.====....TTT', // 14
      'TT.~~~~~.====....TTT', // 15
      'TTT~~~~~.==...b...TT', // 16
      'TTT~~~~~.==.......TT', // 17
      'TT.......=="""""..TT', // 18
      'TT.,....,=="""""..TT', // 19
      'TT..,...,=="""""T.TT', // 20
      'TT,.....b=="""""..TT', // 21
      'TT...""""=="""""..TT', // 22
      'TT...""""==.......TT', // 23
      'TTT..""""==.......TT', // 24
      'TT.T.""""==....,..TT', // 25
      'TT...""""==.....,.TT', // 26
      'TT...""""==.......TT', // 27
      'TT..b....==...,,..TT', // 28
      'TT..,..,.==....,.TTT', // 29
      'TT,,....s==.....T.TT', // 30
      'TTTTTTTTT==TTTTTTTTT', // 31
    ],
    warps: [
      { x: 9, y: 31, to: 'primalba', tx: 13, ty: 1, dir: 'down' },
      { x: 10, y: 31, to: 'primalba', tx: 14, ty: 1, dir: 'down' },
      { x: 11, y: 0, to: 'frondalto', tx: 14, ty: 22, dir: 'up' },
      { x: 12, y: 0, to: 'frondalto', tx: 15, ty: 22, dir: 'up' },
    ],
    // Nico waits at the end of the route: stepping on this line starts the scene (once)
    triggers: Array.from({ length: 17 }, (_, i) => ({ x: 2 + i, y: 4, flag: 'rival1', script: 'rival1' })),
    signs: [
      { x: 10, y: 2, text: ['FRONDALTO \u2191', 'La città dei boschi: palestra, Centro cura ed Emporio. Un Faro veglia sulla strada.'] },
      { x: 8, y: 30, text: ['SENTIERO 1', 'A sud: Villaggio Primalba.'] },
    ],
    npcs: [
      {
        id: 'teo', name: 'Teo', look: 'bimbo', x: 8, y: 12, dir: 'right',
        trainer: {
          name: 'Teo', flag: 'tr_teo', coins: 120, sight: 4,
          team: [{ specie: 'cubby', lv: 3 }, { specie: 'gnawzz', lv: 3 }],
          intro: ['Ehi, tu! Ti ho visto con quella creatura!', 'Io mi sto allenando da una settimana. Facciamo una lotta!'],
          lose: 'Accidenti, sei forte! Devo allenarmi ancora\u2026',
          after: ['Mi alleno da una settimana e ho perso lo stesso! Tu sì che hai talento.', 'Con le monete delle lotte puoi comprare Pozioni e Sfere all\u2019Emporio di Primalba.'],
        },
      },
      {
        id: 'marta', name: 'Marta', look: 'allenatrice', x: 14, y: 6, dir: 'left',
        trainer: {
          name: 'Marta', flag: 'tr_marta', coins: 180, sight: 4,
          team: [{ specie: 'lunorso', lv: 4 }, { specie: 'fuliggio', lv: 3 }, { specie: 'cubby', lv: 4 }],
          intro: ['Aspetta! Chi attraversa l\u2019erba alta deve passare da me!', 'Tre creature contro le tue: ci stai?'],
          lose: 'Wow! Allora la strada \u00E8 tua. Buon viaggio!',
          after: ['Se una creatura \u00E8 ferita, usa una Pozione: ridona 20 PS.', 'Ma ricorda: in lotta con gli allenatori non si catturano le loro creature!'],
        },
      },
      { id: 'nico_s1', name: 'Nico', look: 'rivale', x: 11, y: 3, dir: 'down', show: (st) => !st.flags.rival1 && Boolean(st.flags.rivalStarter) },
      {
        id: 'viandante', name: 'Viandante', look: 'viandante', x: 7, y: 21, dir: 'right',
        text: [
          'Ehilà! Vedi quell\u2019erba alta? Lì si nascondono le creature selvatiche.',
          'Se ci cammini dentro possono saltare fuori all\u2019improvviso. Meglio avere un compagno al tuo fianco!',
        ],
      },
    ],
  },

  // ------------------------------------------------------------------ your house
  casa_eroe: {
    name: 'Casa tua',
    indoor: true,
    banner: false,
    rows: [
      'WWwWWWWwWW', // 0
      '_h_SS___p_', // 1
      '_o________', // 2
      '______tt__', // 3
      '____rrr___', // 4
      '____rrr___', // 5
      '__________', // 6
      'WWWWmmWWWW', // 7
    ],
    warps: [
      { x: 4, y: 7, to: 'primalba', tx: 6, ty: 8, dir: 'down' },
      { x: 5, y: 7, to: 'primalba', tx: 6, ty: 8, dir: 'down' },
    ],
    interacts: [
      { x: 1, y: 1, text: 'Il tuo letto. Niente sonnellini oggi: c\u2019è un\u2019avventura che ti aspetta!' },
      { x: 1, y: 2, text: 'Il tuo letto. Niente sonnellini oggi: c\u2019è un\u2019avventura che ti aspetta!' },
      { x: 3, y: 1, text: 'Una libreria piena di atlanti di Lumeria e vecchie guide sulle creature.' },
      { x: 4, y: 1, text: 'Una libreria piena di atlanti di Lumeria e vecchie guide sulle creature.' },
      { x: 6, y: 3, text: 'Sul tavolo c\u2019è un biglietto di mamma: «Passa dalla prof.ssa Elmira prima di partire!»' },
      { x: 7, y: 3, text: 'Sul tavolo c\u2019è un biglietto di mamma: «Passa dalla prof.ssa Elmira prima di partire!»' },
      { x: 8, y: 1, text: 'Una pianta rigogliosa. Mamma la annaffia ogni mattina.' },
    ],
    npcs: [
      {
        id: 'mamma', name: 'Mamma', look: 'mamma', x: 8, y: 3, dir: 'left',
        text: [
          'Buongiorno, tesoro! Hai dormito bene?',
          'Oggi è un giorno speciale: la professoressa Elmira vuole vederti al laboratorio. Ha detto che è una cosa importante!',
          'Vai pure, ma torna per cena. E mi raccomando: resta sempre sul sentiero!',
        ],
      },
    ],
  },
  // ------------------------------------------------------------------ Centro cura
  centro: {
    name: 'Centro cura',
    indoor: true,
    banner: true,
    rows: [
      'WWwWWWWwWW', // 0
      '_p__SS__Mp', // 1
      '_ttt_ttt__', // 2
      '__________', // 3
      '___rrrr___', // 4
      '__p____p__', // 5
      '__________', // 6
      'WWWWmmWWWW', // 7
    ],
    warps: [
      { x: 4, y: 7, to: '@back' },
      { x: 5, y: 7, to: '@back' },
    ],
    interacts: [
      { x: 8, y: 1, action: 'deposito' },
      { x: 4, y: 1, text: 'Scaffali con garze, bacche essiccate e boccette di sciroppo.' },
      { x: 5, y: 1, text: 'Scaffali con garze, bacche essiccate e boccette di sciroppo.' },
      { x: 1, y: 1, text: 'Una pianta curata con amore. Fa respirare meglio anche le creature.' },
      { x: 9, y: 1, text: 'Una pianta curata con amore. Fa respirare meglio anche le creature.' },
      { x: 2, y: 5, text: 'Una pianta curata con amore. Fa respirare meglio anche le creature.' },
      { x: 7, y: 5, text: 'Una pianta curata con amore. Fa respirare meglio anche le creature.' },
      { x: 1, y: 2, text: 'Il bancone del Centro cura. Sopra c\u2019è un cartello: «Servizio gratuito per tutti gli allenatori».' },
      { x: 2, y: 2, text: 'Il bancone del Centro cura. Sopra c\u2019è un cartello: «Servizio gratuito per tutti gli allenatori».' },
      { x: 3, y: 2, text: 'Il bancone del Centro cura. Sopra c\u2019è un cartello: «Servizio gratuito per tutti gli allenatori».' },
      { x: 5, y: 2, text: 'Una macchina con una culla morbida e tante lucine: è qui che le creature si riposano.' },
      { x: 6, y: 2, text: 'Una macchina con una culla morbida e tante lucine: è qui che le creature si riposano.' },
      { x: 7, y: 2, text: 'Una macchina con una culla morbida e tante lucine: è qui che le creature si riposano.' },
    ],
    npcs: [
      {
        id: 'infermiera', name: 'Infermiera Rosa', look: 'infermiera', x: 4, y: 2, dir: 'down', service: 'cura',
        text: ['Benvenuto al Centro cura!', 'Qui le creature stanche tornano come nuove. E non ti costa niente!'],
      },
      {
        id: 'visitatore', name: 'Signora Gemma', look: 'nonna', x: 2, y: 4, dir: 'right', wander: 1,
        text: [
          'Il terminale a destra è il Deposito: se la squadra è piena, le creature catturate in più finiscono lì.',
          'In squadra puoi portarne al massimo sei. Scegli bene i compagni!',
        ],
      },
    ],
  },

  // ------------------------------------------------------------------ Emporio
  emporio: {
    name: 'Emporio',
    indoor: true,
    banner: true,
    rows: [
      'WWwWWWWwWW', // 0
      '_SS_SS_SSp', // 1
      '_ttt_ttt__', // 2
      '__________', // 3
      '__rr______', // 4
      '_p___S____', // 5
      '__________', // 6
      'WWWWmmWWWW', // 7
    ],
    warps: [
      { x: 4, y: 7, to: '@back' },
      { x: 5, y: 7, to: '@back' },
    ],
    interacts: [
      { x: 1, y: 1, text: 'Scaffali pieni di bacche, bende e barattoli di miele. Per comprare, parla con il commesso!' },
      { x: 2, y: 1, text: 'Scaffali pieni di bacche, bende e barattoli di miele. Per comprare, parla con il commesso!' },
      { x: 4, y: 1, text: 'Pozioni in fila, ordinate per colore. Quelle blu sono le più richieste.' },
      { x: 5, y: 1, text: 'Pozioni in fila, ordinate per colore. Quelle blu sono le più richieste.' },
      { x: 7, y: 1, text: 'Sfere di ogni tipo, tutte lucidate. Quelle col nucleo luminoso sono le più forti.' },
      { x: 8, y: 1, text: 'Sfere di ogni tipo, tutte lucidate. Quelle col nucleo luminoso sono le più forti.' },
      { x: 9, y: 1, text: 'Una pianta con un cartellino: «Non è in vendita».' },
      { x: 1, y: 5, text: 'Una pianta con un cartellino: «Non è in vendita».' },
      { x: 5, y: 5, text: 'Uno scaffale di scorta, chiuso a chiave.' },
      { x: 1, y: 2, text: 'Il bancone dell\u2019Emporio.' },
      { x: 2, y: 2, text: 'Il bancone dell\u2019Emporio.' },
      { x: 3, y: 2, text: 'Il bancone dell\u2019Emporio.' },
      { x: 5, y: 2, text: 'Il bancone dell\u2019Emporio.' },
      { x: 6, y: 2, text: 'Il bancone dell\u2019Emporio.' },
      { x: 7, y: 2, text: 'Il bancone dell\u2019Emporio.' },
    ],
    npcs: [
      {
        id: 'commesso', name: 'Commesso Bruno', look: 'commesso', x: 4, y: 2, dir: 'down', service: 'negozio',
        text: ['Benvenuto all\u2019Emporio!', 'Pozioni per curare, sfere per catturare: dai un\u2019occhiata. Le monete le guadagni battendo gli allenatori!'],
      },
      {
        id: 'cliente', name: 'Cliente', look: 'viandante', x: 7, y: 4, dir: 'left', wander: 1,
        text: ['Io prendo sempre qualche Sfera in più prima di entrare nell\u2019erba alta.', 'Se la creatura è ferita, si cattura molto più facilmente!'],
      },
    ],
  },

  // ------------------------------------------------------------------ the laboratory
  laboratorio: {
    name: 'Laboratorio di Elmira',
    indoor: true,
    banner: true,
    rows: [
      'NNnNNNNNNNNnNN', //  0
      'lkklMMMMllkklk', //  1
      'llllllllllllll', //  2
      'llllBGHQBlllll', //  3
      'llllllllllllll', //  4
      'llllllllllllll', //  5
      'llllllllllllll', //  6
      'llllllllllllll', //  7
      'llllllllllllll', //  8
      'NNNNNNaaNNNNNN', //  9
    ],
    warps: [
      { x: 6, y: 9, to: 'primalba', tx: 20, ty: 7, dir: 'down' },
      { x: 7, y: 9, to: 'primalba', tx: 20, ty: 7, dir: 'down' },
    ],
    // stepping on one of these starts the introduction (once)
    triggers: Array.from({ length: 14 }, (_, i) => ({ x: i, y: 7, flag: 'labIntro', script: 'labIntro' })),
    interacts: [
      { x: 5, y: 3, action: 'starter', value: 'pippetal' },
      { x: 6, y: 3, action: 'starter', value: 'scintigre' },
      { x: 7, y: 3, action: 'starter', value: 'equamare' },
      { x: 1, y: 1, text: 'Provette e boccette piene di liquidi colorati. Meglio non toccare niente!' },
      { x: 2, y: 1, text: 'Provette e boccette piene di liquidi colorati. Meglio non toccare niente!' },
      { x: 11, y: 1, text: 'Un armadio pieno di boccette etichettate con nomi di bacche e radici.' },
      { x: 12, y: 1, text: 'Un armadio pieno di boccette etichettate con nomi di bacche e radici.' },
      { x: 5, y: 1, text: 'Lo schermo mostra una mappa di Lumeria con otto luci: i Fari. Sono tutte accese.' },
      { x: 6, y: 1, text: 'Lo schermo mostra una mappa di Lumeria con otto luci: i Fari. Sono tutte accese.' },
      { x: 7, y: 1, text: 'Appunti della professoressa: «Le creature sono più calme vicino ai Fari. Perché?»' },
      { x: 8, y: 1, text: 'Appunti della professoressa: «Le creature sono più calme vicino ai Fari. Perché?»' },
    ],
    // runs every time the map is loaded: empty pedestals for the starters already taken
    adapt(cells, st) {
      const taken = { pippetal: 5, scintigre: 6, equamare: 7 };
      for (const id of [st.flags.starter, st.flags.rivalStarter]) {
        const x = taken[id];
        if (!x) continue;
        cells[3][x].tile = 'capsule_empty';
        cells[3][x].action = null;
        cells[3][x].text = 'Il piedistallo è vuoto: la creatura che c\u2019era ha già trovato il suo allenatore.';
      }
    },
    npcs: [
      {
        id: 'elmira', name: 'Prof.ssa Elmira', look: 'professoressa', x: 10, y: 4, dir: 'left',
        text: (st) => (st.flags.starter ? [
          'Come va con il tuo nuovo compagno? Tienilo d\u2019occhio: le creature sono molto sensibili all\u2019umore dell\u2019allenatore.',
          'A nord del villaggio inizia il Sentiero 1. Nell\u2019erba alta vivono creature selvatiche: cammina piano e osserva.',
        ] : [
          'Avvicinati al tavolo e guarda con calma le tre sfere. Quando senti che una di loro è quella giusta, sceglila!',
          'Ricorda: Erba batte Acqua, Acqua batte Fuoco e Fuoco batte Erba.',
        ]),
      },
      {
        id: 'lina_lab', name: 'Lina', look: 'ricercatrice', x: 2, y: 5, dir: 'right',
        show: (st) => st.flags.labIntro,
        text: (st) => (st.flags.starter ? [
          'Siete già una bella squadra! Dal prossimo allenamento potrai anche catturare creature selvatiche.',
          'Io intanto aggiorno l\u2019Enciclopedia: ogni creatura che incontri viene registrata lì.',
        ] : [
          'Io ho già scelto la mia preferita, ma non te la dico! La scelta deve essere tua.',
        ]),
      },
      {
        id: 'nico', name: 'Nico', look: 'rivale', x: 11, y: 6, dir: 'up',
        text: (st) => (st.flags.rivalStarter ? [
          'Ci vediamo sul sentiero! Chi arriva per primo alla prossima città vince!',
        ] : [
          'Allora? Scegli! Io prendo quella che batte la tua, così partiamo ad armi pari\u2026 cioè no, io parto in vantaggio!',
        ]),
      },
    ],
  },
};

// The towns, routes and gyms of stage 5 live in their own file.
import { WORLD_MAPS } from './maps-world.js';
Object.assign(MAPS, WORLD_MAPS);
