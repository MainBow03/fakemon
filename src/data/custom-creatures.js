// The creatures designed by the player: the text of his sheets, kept as he wrote it.
// The blue dragon line (Wyrmpip, Zephryn, Zephyrax, #042-#044) had no sheet: it was written by Claude
// at his request, with original names.
// src/data/creatures.js adds the game data (statistics, moves, capture rate) on top of this.
// Gemmelfino has four forms: each one is its own entry (same number 15) with a "forma".
// Fuliggio and Fulignoc were #008/#009 on the sheet, which clashed with Ondapalo and
// Kelpiade, and then #010/#011, which the sheet of Proceottero and Coleoraccon uses; they were #055/#056
// until the sheet of Snopuff, Snorkuff and Nocturn took those numbers: they are #070/#071 now.
// Kragbrawl's sheet had no number ("#[N° Dex]"): it is #067.
//
// Numbers (n) are the ones written on the original sheets: the gaps are intentional,
// the other creatures will fill them.
//
// "abilita" keeps the ability names exactly as written on the sheets. Several of them are
// the names of another game's abilities, so the game will NOT show them: they will be
// renamed when abilities are added.

export const CUSTOM_CREATURES = [
  {
    n: 1, id: 'pippetal', nome: 'Pippetal', tipi: ['Erba'], categoria: 'Bocciolpiuma',
    altezza: 0.4, peso: 3.5, abilita: { normale: 'Erbaiuto', speciale: 'Sincronia' },
    descrizione:
      'Allegro e vivace, Pippetal si rannicchia dentro le sue ali simili a grandi petali rosa per mimetizzarsi nei campi fioriti. Il grosso ciuffo sulla testa assorbe la luce del sole, facendolo sentire sempre pieno di energia. Quando è felice, cinguetta dolcemente diffondendo nell\u2019aria un lieve profumo primaverile che calma le altre creature.',
    linea: 'pippetal', stadio: 1, evolveIn: 'blossowl', immagine: 'assets/custom/pippetal.webp',
  },
  {
    n: 2, id: 'blossowl', nome: 'Blossowl', tipi: ['Erba'], categoria: 'Piumafiore',
    altezza: 0.9, peso: 14.2, abilita: { normale: 'Erbaiuto', speciale: 'Sincronia' },
    descrizione:
      'Con l\u2019evoluzione sviluppa un carattere pacato, cortese ed elegante. Tiene quasi sempre gli occhi socchiusi e si muove con passi leggeri, utilizzando le sue ali sfumate di rosa e verde come un ventaglio per lanciare raffiche di petali affilati. Ama appollaiarsi sui rami più alti al tramonto, intrecciando i suoi petali per proteggere il proprio nido.',
    linea: 'pippetal', stadio: 2, evolveIn: 'aurelis', immagine: 'assets/custom/blossowl.webp',
  },
  {
    n: 3, id: 'aurelis', nome: 'Aurelis', tipi: ['Erba', 'Psico'], categoria: 'Oracolo Floreale',
    altezza: 1.6, peso: 38.6, abilita: { normale: 'Erbaiuto', speciale: 'Magispecchio' },
    descrizione:
      'Raggiunta la piena maturità, i petali sulla sua testa si allungano come nastri vibranti intrisi di energia mentale. Le sue ali si strutturano in un regale mantello di foglie sovrapposte, capace di planare senza emettere alcun suono. Con uno sguardo sereno ma penetrante, percepisce le emozioni di chi gli sta intorno e libera scie luminose che rasserenano la mente degli alleati.',
    linea: 'pippetal', stadio: 3, evolveIn: null, immagine: 'assets/custom/aurelis.webp',
  },
  {
    n: 4, id: 'scintigre', nome: 'Scintigre', tipi: ['Fuoco'], categoria: 'Cucciolofiamma',
    altezza: 0.5, peso: 7.4, abilita: { normale: 'Aiutofuoco', speciale: 'Statico' },
    descrizione:
      'Piccolo felino vivace e coraggioso, vive nei pressi di altopiani rocciosi riscaldati dal sole. Il soffice collare che gli circonda il collo si accende di piccole fiammelle quando è emozionato o si prepara a giocare. I ciuffi gialli nelle orecchie accumulano lievi cariche statiche che lo fanno rizzare leggermente ogni volta che avverte un temporale in arrivo.',
    linea: 'scintigre', stadio: 1, evolveIn: 'fulmitigre', immagine: 'assets/custom/scintigre.webp',
  },
  {
    n: 5, id: 'fulmitigre', nome: 'Fulmitigre', tipi: ['Fuoco', 'Elettro'], categoria: 'Scintilla',
    altezza: 1.2, peso: 32.0, abilita: { normale: 'Aiutofuoco', speciale: 'Elettrocarica' },
    descrizione:
      'Assumendo una postura bipede, sviluppa artigli affilati percorsi da scariche elettriche costanti. La pelliccia gialla sulle orecchie si allunga fino a intrecciarsi sopra la folta cresta scura, generando un arco elettrico continuo che potenzia i suoi riflessi. Agile e orgoglioso, ama sfidare avversari più grandi per mettere alla prova la propria velocità.',
    linea: 'scintigre', stadio: 2, evolveIn: 'voltsabre', immagine: 'assets/custom/fulmitigre.webp',
  },
  {
    n: 6, id: 'voltsabre', nome: 'Voltsabre', tipi: ['Fuoco', 'Elettro'], categoria: 'Smilodonte',
    altezza: 2.3, peso: 154, abilita: { normale: 'Elettrocarica', speciale: 'Solarfiammata' },
    descrizione:
      'Stadio finale. Assorbe le tempeste di fulmini nel suo immenso manto, rilasciando artigliate elettriche che fondono l\u2019acciaio. Le sue zanne emanano una tensione devastante capace di folgorare e incenerire all\u2019istante.',
    linea: 'scintigre', stadio: 3, evolveIn: null, immagine: 'assets/custom/voltsabre.webp',
  },
  {
    n: 7, id: 'equamare', nome: 'Equamare', tipi: ['Acqua'], categoria: 'Pony d\u2019Acqua',
    altezza: 0.5, peso: 8.4, abilita: { normale: 'Acquaiuto', speciale: 'Idrovelox' },
    descrizione:
      'Un piccolo e vivace pony d\u2019acqua che vive lungo i ruscelli e le coste. Il morbido collare di schiuma marina e il piccolo corno di cristallo accumulano energia acquatica. È incredibilmente agile, capace di galoppare sulla superficie dell\u2019acqua lasciando dietro di sé una scia di bollicine giocose.',
    linea: 'equamare', stadio: 1, evolveIn: 'ondapalo', immagine: 'assets/custom/equamare.webp',
  },
  {
    n: 8, id: 'ondapalo', nome: 'Ondapalo', tipi: ['Acqua'], categoria: 'Destriero Fluviale',
    altezza: 1.1, peso: 26.0, abilita: { normale: 'Acquaiuto', speciale: 'Idrovelox' },
    descrizione:
      'Crescendo, sviluppa una profonda connessione con le correnti e i flussi magici. Le linee d\u2019acqua che scorrono dal suo collare alle zampe gli consentono di canalizzare e controllare i vortici d\u2019acqua. Più fiero e veloce, galoppa con impeto tra le onde e le rapide senza mai stancarsi.',
    linea: 'equamare', stadio: 2, evolveIn: 'kelpiade', immagine: 'assets/custom/ondapalo.webp',
  },
  {
    n: 9, id: 'kelpiade', nome: 'Kelpiade', tipi: ['Acqua', 'Folletto'], categoria: 'Mito Marino',
    altezza: 1.8, peso: 72.5, abilita: { normale: 'Acquaiuto', speciale: 'Grazia Fatata' },
    descrizione:
      'Raggiunta la piena maturità, la sua essenza si fonde con la magia fatata. Il corno e la criniera scintillano di energia arcana con riflessi rosa e azzurri, mentre la maestosa coda genera onde incantate in grado di purificare le acque. Creatura leggendaria, si dice compaia solo nelle notti di luna piena per proteggere i santuari oceanici.',
    linea: 'equamare', stadio: 3, evolveIn: null, immagine: 'assets/custom/kelpiade.webp',
  },
  {
    n: 33, id: 'amalgor', nome: 'Amalgor', tipi: ['Normale'], categoria: 'Viscolega',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Il suo corpo gelatinoso trattiene tracce di minerali che iniziano a solidificarsi sul dorso formando un guscio ancora sottile. La piccola protuberanza sul lato sinistro del collo è dotata di una propria espressione vivace e reagisce alle emozioni della testa principale.',
    linea: 'amalgor', stadio: 1, evolveIn: 'gemelga', immagine: 'assets/custom/amalgor.webp',
  },
  {
    n: 34, id: 'gemelga', nome: 'Gemelga', tipi: ['Normale', 'Acciaio'], categoria: 'Duolega',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Con l\u2019evoluzione, la protuberanza cresce fino a diventare una seconda testa del tutto autonoma, mentre il metallo si fonde permanentemente con la massa vischiosa creando una corazza resistente su capi e dorso. Le due teste cooperano costantemente e coordinano il movimento delle due code per mantenere l\u2019equilibrio.',
    linea: 'amalgor', stadio: 2, evolveIn: null, immagine: 'assets/custom/gemelga.webp',
  },
  {
    n: 53, id: 'brinarpa', nome: 'Brinarpa', tipi: ['Ghiaccio', 'Folletto'], categoria: 'Gelaccordo',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Un piccolo spirito dei ghiacci dal carattere vivace e gioioso, avvolto in una folta pelliccia candida e coronato da corna traslucide di brina. Porta sempre con sé un\u2019arpa scolpita nel ghiaccio perenne: pizzicandone le corde di gelo produce rintocchi cristallini che richiamano nevicate leggere e incantano chi si avventura tra le vette innevate.',
    linea: 'brinarpa', stadio: 1, evolveIn: 'glaciaria', immagine: 'assets/custom/brinarpa.webp',
  },
  {
    n: 54, id: 'glaciaria', nome: 'Glaciaria', tipi: ['Ghiaccio', 'Folletto'], categoria: 'Gelosinfonia',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Con l\u2019evoluzione il suo manto innevato si tinge di un rosa magico e luminoso, mentre la postura diventa elegante, imponente e decisa. Le corna di cristallo si ramificano e la sua arpa di ghiaccio si fonde in un\u2019unica armatura scenografica di punte gelide e corde vibranti: ogni accordo risuona come una bufera fatata capace di ammaliare e congelare qualsiasi avversario.',
    linea: 'brinarpa', stadio: 2, evolveIn: null, immagine: 'assets/custom/glaciaria.webp',
  },
  {
    n: 70, id: 'fuliggio', nome: 'Fuliggio', tipi: ['Volante'], categoria: 'Lanuggine',
    altezza: 0.3, peso: 1.2, abilita: { normale: 'Polvombra', speciale: 'Sguardo Buio' },
    descrizione:
      'Si sposta trasportato dalle correnti notturne, fluttuando silenzioso grazie al suo corpo leggerissimo. Quando sbatte le ali, solleva una soffice nube di fuliggine dorata per confondere chi si avvicina troppo. È molto comune nei primissimi percorsi al calare del crepuscolo.',
    linea: 'fuliggio', stadio: 1, evolveIn: 'fulignoc', immagine: 'assets/custom/fuliggio.webp',
  },
  {
    n: 71, id: 'fulignoc', nome: 'Fulignoc', tipi: ['Volante', 'Buio'], categoria: 'Fuliggine Notturna',
    altezza: 1.3, peso: 28.5, abilita: { normale: 'Polvombra', speciale: 'Sguardo Buio' },
    descrizione:
      'Stadio finale. Solca i cieli notturni planando in assoluto silenzio, rilasciando dalle ali una scia di fuliggine lucente che confonde le prede. Molto fiero, si posa sulle cime degli alberi per sorvegliare il suo territorio. Le grandi ali mostrano motivi ocellati viola e oro, come gli occhi vigili di un rapace.',
    linea: 'fuliggio', stadio: 2, evolveIn: null, immagine: 'assets/custom/fulignoc.webp',
  },
  {
    n: 15, id: 'gemmelfino-rubino', nome: 'Gemmelfino', forma: 'Rubino', tipi: ['Acqua'], categoria: 'Delfinogemma',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Questa giocosa creatura vive in branchi vicino alle scogliere sottomarine ricche di minerali. La gemma incastonata sulla sua fronte si sviluppa fin dalla nascita e cambia colore e proprietà a seconda delle correnti minerali in cui nuota da piccolo. Nonostante le diverse tonalità, tutte le varianti di Gemmelfino hanno lo stesso carattere curioso e amano saltare fuori dall\u2019acqua per riflettere la luce del sole.',
    linea: 'gemmelfino-rubino', stadio: 1, evolveIn: 'rubidama', immagine: 'assets/custom/gemmelfino-rubino.webp',
  },
  {
    n: 15, id: 'gemmelfino-zaffiro', nome: 'Gemmelfino', forma: 'Zaffiro', tipi: ['Acqua'], categoria: 'Delfinogemma',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Questa giocosa creatura vive in branchi vicino alle scogliere sottomarine ricche di minerali. La gemma incastonata sulla sua fronte si sviluppa fin dalla nascita e cambia colore e proprietà a seconda delle correnti minerali in cui nuota da piccolo. Nonostante le diverse tonalità, tutte le varianti di Gemmelfino hanno lo stesso carattere curioso e amano saltare fuori dall\u2019acqua per riflettere la luce del sole.',
    linea: 'gemmelfino-zaffiro', stadio: 1, evolveIn: 'zaffireus', immagine: 'assets/custom/gemmelfino-zaffiro.webp',
  },
  {
    n: 15, id: 'gemmelfino-smeraldo', nome: 'Gemmelfino', forma: 'Smeraldo', tipi: ['Acqua'], categoria: 'Delfinogemma',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Questa giocosa creatura vive in branchi vicino alle scogliere sottomarine ricche di minerali. La gemma incastonata sulla sua fronte si sviluppa fin dalla nascita e cambia colore e proprietà a seconda delle correnti minerali in cui nuota da piccolo. Nonostante le diverse tonalità, tutte le varianti di Gemmelfino hanno lo stesso carattere curioso e amano saltare fuori dall\u2019acqua per riflettere la luce del sole.',
    linea: 'gemmelfino-smeraldo', stadio: 1, evolveIn: 'smeraldine', immagine: 'assets/custom/gemmelfino-smeraldo.webp',
  },
  {
    n: 15, id: 'gemmelfino-ametista', nome: 'Gemmelfino', forma: 'Ametista', tipi: ['Acqua'], categoria: 'Delfinogemma',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Questa giocosa creatura vive in branchi vicino alle scogliere sottomarine ricche di minerali. La gemma incastonata sulla sua fronte si sviluppa fin dalla nascita e cambia colore e proprietà a seconda delle correnti minerali in cui nuota da piccolo. Nonostante le diverse tonalità, tutte le varianti di Gemmelfino hanno lo stesso carattere curioso e amano saltare fuori dall\u2019acqua per riflettere la luce del sole.',
    linea: 'gemmelfino-ametista', stadio: 1, evolveIn: 'ametibruto', immagine: 'assets/custom/gemmelfino-ametista.webp',
  },
  {
    n: 16, id: 'rubidama', nome: 'Rubidama', tipi: ['Acqua', 'Psico'], categoria: 'Graziafino',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Stile Elegante (dalla forma Rubino). Si muove tra le onde con una leggiadria ipnotica, lasciando scie di luce rosata che calmano anche gli animi più agitati. La corona di rubino sulla fronte amplifica i suoi poteri psichici, permettendole di comunicare telepaticamente con i branchi lontani e di danzare sull\u2019acqua senza creare quasi nessuna increspatura.',
    linea: 'gemmelfino-rubino', stadio: 2, evolveIn: null, immagine: 'assets/custom/rubidama.webp',
  },
  {
    n: 17, id: 'zaffireus', nome: 'Zaffireus', tipi: ['Acqua', 'Ghiaccio'], categoria: 'Sovraglacio',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Stile Maestoso (dalla forma Zaffiro). Re incontestato delle correnti polari, fende i mari ghiacciati con le sue creste di zaffiro cristallino affilate come il diamante. Il solo battito della sua coda può congelare istantaneamente la superficie dell\u2019acqua intorno a lui, creando piattaforme di ghiaccio scintillante su cui riposare al chiaro di luna.',
    linea: 'gemmelfino-zaffiro', stadio: 2, evolveIn: null, immagine: 'assets/custom/zaffireus.webp',
  },
  {
    n: 18, id: 'smeraldine', nome: 'Smeraldine', tipi: ['Acqua'], categoria: 'Vanitoso',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Stile Pretenzioso (dalla forma Smeraldo). Convinto di essere la creatura più preziosa degli oceani, trascorre ore a specchiarsi nelle acque calme per ammirare la propria corona di smeraldi. Rifiuta di nuotare in acque torbide o insieme a creature che ritiene poco raffinate, e se un allenatore non lo elogia a sufficienza, si volta con sdegno schizzandolo con la coda.',
    linea: 'gemmelfino-smeraldo', stadio: 2, evolveIn: null, immagine: 'assets/custom/smeraldine.webp',
  },
  {
    n: 19, id: 'ametibruto', nome: 'Ametibruto', tipi: ['Acqua', 'Roccia'], categoria: 'Corazzamare',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Stile Bruto (dalla forma Ametista). Nato dalla pressione degli abissi, ha ricoperto il proprio corpo di una pesante armatura di ametista attraversata da venature minerali e cristalli violacei. È un nuotatore testardo e implacabile che ama caricare a testa bassa le scogliere sottomarine e i relitti solo per mettere alla prova la durezza del suo corno di ametista.',
    linea: 'gemmelfino-ametista', stadio: 2, evolveIn: null, immagine: 'assets/custom/ametibruto.webp',
  },
  {
    n: 25, id: 'garupip', nome: 'Garupip', tipi: ['Volante'], categoria: 'Pulcino Solare',
    altezza: 0.4, peso: 3.2, abilita: null,
    descrizione:
      'Piccolo e fiero, porta già sulla fronte e sul petto i segni dorati tipici dei guardiani del cielo. La gemma incastonata sul collare si scalda quando è pronto a spiccare i primi brevi voli, mentre le piume rosse e gialle brillano come piccole braci. Ama salutare l\u2019alba cinguettando dalle cime più alte dei templi antichi.',
    linea: 'garupip', stadio: 1, evolveIn: 'aureon', immagine: 'assets/custom/garupip.webp',
  },
  {
    n: 26, id: 'aureon', nome: 'Aureon', tipi: ['Fuoco', 'Volante'], categoria: 'Ala Ardente',
    altezza: 1.1, peso: 24.5, abilita: null,
    descrizione:
      'Evoluzione di Garupip. Le sue ali si sono allungate notevolmente, permettendogli di cavalcare le correnti calde e di colpire con raffiche di piume incandescenti. Il carattere si fa audace e combattivo: allena i suoi artigli afferrando e sollevando rocce riscaldate dal sole, mentre le decorazioni dorate sulle zampe risuonano a ogni atterraggio.',
    linea: 'garupip', stadio: 2, evolveIn: 'garudax', immagine: 'assets/custom/aureon.webp',
  },
  {
    n: 27, id: 'garudax', nome: 'Garudax', tipi: ['Fuoco', 'Volante'], categoria: 'Guardiano Celeste',
    altezza: 1.9, peso: 68.0, abilita: null,
    descrizione:
      'Stadio finale. Un maestoso guerriero alato avvolto in un\u2019armatura naturale di piume cremisi e placche dorate incastonate di gemme rubino. Le sue ali spiegate possono disperdere le nubi più dense e generare venti infuocati capaci di proteggere intere vallate. Considerato un simbolo di giustizia e coraggio, discende dalle vette solo per difendere i deboli e sfidare gli avversari più temibili.',
    linea: 'garupip', stadio: 3, evolveIn: null, immagine: 'assets/custom/garudax.webp',
  },
  {
    n: 40, id: 'cubby', nome: 'Cubby', tipi: ['Normale'], categoria: 'Cucciopanda',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Una creatura piccola, estremamente gioiosa e paffuta che adora rotolarsi per ore senza curarsi di nulla. Sulla fronte presenta un piccolo segno naturale a forma di teschio, timido presagio delle tossine latenti che matureranno solo in età adulta. Sotto le zampe e le manine ha dei cerchietti viola concentrici con cui ama battere il ritmo quando è felice.',
    linea: 'cubby', stadio: 1, evolveIn: 'slowxin', immagine: 'assets/custom/cubby.webp',
  },
  {
    n: 41, id: 'slowxin', nome: 'Slowxin', tipi: ['Normale', 'Veleno'], categoria: 'Pigropanda',
    altezza: null, peso: null, abilita: null,
    descrizione:
      'Crescendo è diventato un gigante rotondo, pacifico e perennemente rilassato. Adora riposare seduto emettendo pigramente sbuffi di vapore viola dal profumo soporifero e tossico. Le striature a zigzag sul corpo e sulla pancia regolano il rilascio controllato delle tossine, ma preferisce di gran lunga sonnecchiare piuttosto che lottare.',
    linea: 'cubby', stadio: 2, evolveIn: null, immagine: 'assets/custom/slowxin.webp',
  },
  {
    n: 45, id: 'venenotto', nome: 'Venenotto', tipi: ['Veleno'], categoria: 'Bavatossica',
    altezza: 0.6, peso: 14.5, abilita: { normale: 'Velenopunto', speciale: 'Pelosesso / Melma' },
    descrizione:
      'Goffo e curioso, si trascina lungo le rive fangose lasciando dietro di sé una scia di saliva lucida e leggermente corrosiva. Le macchie gialle sulla schiena e sulla spessa coda fungono da segnale di avvertimento naturale: se spaventato, si gonfia e agita la coda per scoraggiare i predatori, anche se raramente attacca per primo.',
    linea: 'venenotto', stadio: 1, evolveIn: 'toxidrake', immagine: 'assets/custom/venenotto.webp',
  },
  {
    n: 46, id: 'toxidrake', nome: 'Toxidrake', tipi: ['Veleno', 'Drago'], categoria: 'Aculeo Drago',
    altezza: 1.4, peso: 48.0, abilita: { normale: 'Velenopunto', speciale: 'Pelè / Sottopelle Tossica' },
    descrizione:
      'Evolvendosi, il suo corpo si allunga diventando più agile e imponente, pur restando saldamente ancorato a quattro zampe. Le sacche sotto la gola immagazzinano un veleno denso e giallastro che viene poi convogliato fino alla sfera luminosa sulla punta della coda. Le sue creste auricolari membranose si aprono per intimidire i rivali e disperdere nell\u2019aria vapori tossici dal tipico odore acre.',
    linea: 'venenotto', stadio: 2, evolveIn: null, immagine: 'assets/custom/toxidrake.webp',
  },
  {
    n: 47, id: 'glowgrub', nome: 'Glowgrub', tipi: ['Coleottero'], categoria: 'Larva',
    altezza: 0.3, peso: 3.2, abilita: null,
    descrizione:
      'Minuscola larva dal carapace scuro e l\u2019addome morbido, accumula una debole carica statica strofinandosi tra le foglie secche e il muschio. La punta della sua coda è una vescicola bioluminescente color ambra che si illumina debolmente al buio, permettendogli di segnalare la propria posizione al branco e scoraggiare i predatori notturni.',
    linea: 'glowgrub', stadio: 1, evolveIn: 'voltpupa', immagine: 'assets/custom/glowgrub.webp',
  },
  {
    n: 48, id: 'voltpupa', nome: 'Voltpupa', tipi: ['Coleottero', 'Elettro'], categoria: 'Condensatore',
    altezza: 0.7, peso: 14.8, abilita: null,
    descrizione:
      'Stadio intermedio di transizione. Il carapace si è indurito percorrendosi di venature luminose che fungono da veri e propri circuiti biologici. Le sue antenne si sono piegate a saetta per captare l\u2019elettricità atmosferica, mentre la coda si è chiusa in una gabbia chitinosa che trattiene energia pura. Le piccole ali traslucide vibrano già di impazienza in attesa della metamorfosi finale.',
    linea: 'glowgrub', stadio: 2, evolveIn: 'thundernax', immagine: 'assets/custom/voltpupa.webp',
  },
  {
    n: 49, id: 'thundernax', nome: 'Thundernax', tipi: ['Coleottero', 'Elettro'], categoria: 'Tempesta',
    altezza: 1.4, peso: 42.5, abilita: null,
    descrizione:
      'Evoluzione finale. Padrone dei cieli tempestosi, batte quattro ampie ali iridate attraversate da scariche dorate che ionizzano l\u2019aria circostante. La gabbia energetica sulla coda funziona come una potente bobina di scarico, capace di rilasciare fulmini concentrati con precisione chirurgica mentre si lancia in picchiata con le sue mandibole elettrificate.',
    linea: 'glowgrub', stadio: 3, evolveIn: null, immagine: 'assets/custom/thundernax.webp',
  },
  {
    n: 28, id: "glyptor", nome: "Glyptor", tipi: ["Coleottero"], categoria: "Coleottero-Rovina",
    altezza: null, peso: null, abilita: null,
    descrizione:
      "I glifi dorati sul dorso vibrano vicino alle rovine; le sfere apicali delle antenne leggono l’umidità e le radici profonde.",
    linea: "glyptor", stadio: 1, evolveIn: "gyrotenna", immagine: "assets/custom/glyptor.webp",
  },
  {
    n: 29, id: "gyrotenna", nome: "Gyrotenna", tipi: ["Coleottero"], categoria: "Coleottero-Sfera",
    altezza: null, peso: null, abilita: null,
    descrizione:
      "Intreccia le antenne in una sfera giroscopica su cui rotola; quando riesce a richiuderla del tutto, scatta l’evoluzione. Diventa una femmina (Vesperaely) o un maschio (Korvaxis) a seconda del sesso.",
    linea: "glyptor", stadio: 2, evolveIn: { F: 'vesperaely', M: 'korvaxis' }, immagine: "assets/custom/gyrotenna.webp",
  },
  {
    n: 30, id: "vesperaely", nome: "Vesperaely", tipi: ["Coleottero", "Folletto"], categoria: "Coleottero-Dama",
    altezza: null, peso: null, abilita: null,
    descrizione:
      "Emerge dalla chiusura con nastri d’oro e riflessi cangianti che placano le creature vicine. Femmina (♀).",
    linea: "glyptor", stadio: 3, evolveIn: null, immagine: "assets/custom/vesperaely.webp",
  },
  {
    n: 31, id: "korvaxis", nome: "Korvaxis", tipi: ["Coleottero", "Acciaio"], categoria: "Coleottero-Araldo",
    altezza: null, peso: null, abilita: null,
    descrizione:
      "Slanciato e silenzioso, pattuglia i boschi con il corno a forcella e la corazza blu-acciaio. Maschio (♂).",
    linea: "glyptor", stadio: 3, evolveIn: null, immagine: "assets/custom/korvaxis.webp",
  },
  {
    n: 58, id: "gnawzz", nome: "Gnawzz", tipi: ["Normale"], categoria: "Roditore",
    altezza: 0.4, peso: 4.2, abilita: { normale: "Raccolta", speciale: "Statico" },
    descrizione:
      "Mite e curioso, Gnawzz trascorre le giornate accumulando semi e ghiande nei tronchi cavi. La sua caratteristica coda a zig-zag funge da antenna naturale che vibra impercettibilmente quando si avvicinano temporali o forti scariche atmosferiche. Se accarezzato contropelo, la sua pelliccia morbida rilascia una lieve scossa statica del tutto innocua.",
    linea: "gnawzz", stadio: 1, evolveIn: "voltusk", immagine: "assets/custom/gnawzz.webp",
  },
  {
    n: 59, id: "voltusk", nome: "Voltusk", tipi: ["Normale", "Elettro"], categoria: "Ambrascossa",
    altezza: 0.8, peso: 16.5, abilita: { normale: "Statico", speciale: "Guancegonfie" },
    descrizione:
      "Nonostante l’energia elettrica immagazzinata nelle striature dorate del manto e nella punta della coda, Voltusk conserva un’indole pacifica e socievole. Controlla con estrema precisione il proprio potenziale statico, rilasciando elettricità solo quando è costretto a difendere la propria tana. Nelle notti serene si raduna in piccoli gruppi, dove il contatto tra le loro code illumina leggermente il sottobosco.",
    linea: "gnawzz", stadio: 2, evolveIn: null, immagine: "assets/custom/voltusk.webp",
  },
  {
    n: 20, id: "lunorso", nome: "Lunorso", tipi: ["Normale"], categoria: "Cucciolo",
    altezza: 0.4, peso: 6.8, abilita: null,
    descrizione:
      "Piccolo e vivace cucciolo dalla pelliccia morbida marrone chiaro con orecchie e codina rosso acceso. Sulla fronte porta un piccolo simbolo a mezzaluna e stella che brilla lievemente quando è di buon umore, mentre i cuscinetti e le unghiette rosate lo aiutano ad arrampicarsi e a giocare tra i sentieri. È affettuoso e curioso, perfetto per esplorare le prime aree di gioco.",
    linea: "lunorso", stadio: 1, evolveIn: "lunear", immagine: "assets/custom/lunorso.webp",
  },
  {
    n: 21, id: "lunear", nome: "Lunear", tipi: ["Normale"], categoria: "Pellicciafolta",
    altezza: 0.9, peso: 22.4, abilita: null,
    descrizione:
      "Crescendo, la sua corporatura si fa più robusta e la pelliccia si allunga, mostrando sfumature e bordi rossastri lungo il manto che richiamano il colore di orecchie e coda. Le unghie si fanno più spesse e evidenti, dandogli maggiore presa sul terreno durante gli scontri. Mantiene il simbolo sulla fronte e un carattere determinato ma leale verso il proprio allenatore.",
    linea: "lunorso", stadio: 2, evolveIn: "bearnear", immagine: "assets/custom/lunear.webp",
  },
  {
    n: 22, id: "bearnear", nome: "Bearnear", tipi: ["Normale", "Terra"], categoria: "Orso Terrestre",
    altezza: 1.6, peso: 74.0, abilita: null,
    descrizione:
      "Si dice che la sua forza nasca dal legame profondo con la terra che calpesta fin da cucciolo. Nelle notti di luna piena, il simbolo sulla sua fronte brilla intensamente mentre il manto scarlatto assorbe il calore del sottosuolo. Con le spalle e gli avambracci corazzati da spesse placche di roccia, Bearnear batte le zampe a terra scatenando onde sismiche capaci di spaccare il terreno sotto i piedi degli avversari. Nonostante l’aspetto temibile e gli artigli naturali affilati come scalpelli, protegge con ferocia incrollabile il proprio territorio e chi si è guadagnato la sua fiducia.",
    linea: "lunorso", stadio: 3, evolveIn: null, immagine: "assets/custom/bearnear.webp",
  },
  {
    n: 50, id: "miniral", nome: "Miniral", tipi: ["Roccia"], categoria: "Guscio",
    altezza: 0.4, peso: 18.0, abilita: null,
    descrizione:
      "Piccola tartaruga dal carapace compatto e liscio che tiene quasi sempre il capo ritirato sotto la visiera di pietra. Gli occhi violacei scrutano l’ambiente con calma; se minacciato, si appiattisce al suolo diventando indistinguibile da un masso levigato.",
    linea: "miniral", stadio: 1, evolveIn: "matrioshale", immagine: "assets/custom/miniral.webp",
  },
  {
    n: 51, id: "matrioshale", nome: "Matrioshale", tipi: ["Roccia"], categoria: "Stratificato",
    altezza: 1.1, peso: 68.5, abilita: null,
    descrizione:
      "Tre stadi di carapace di tonalità affini ma distinte sono fusi biologicamente in una struttura a matrioska priva di arti esterni nei livelli superiori. I due volti incastonati sul dorso condividono i sensi con la base per amplificare la vigilanza.",
    linea: "miniral", stadio: 2, evolveIn: "hydrashell", immagine: "assets/custom/matrioshale.webp",
  },
  {
    n: 52, id: "hydrashell", nome: "Hydrashell", tipi: ["Roccia", "Terra"], categoria: "Tricipite",
    altezza: 1.9, peso: 185.0, abilita: null,
    descrizione:
      "La fusione a matrioska si dispiega in tre colli distinti coronati da calotte litiche ereditate dai rispettivi strati. Ogni testa sorveglia un settore diverso dell’orizzonte, permettendo a Hydrashell di avanzare lento ma inarrestabile su qualsiasi terreno.",
    linea: "miniral", stadio: 3, evolveIn: null, immagine: "assets/custom/hydrashell.webp",
  },
  {
    n: 42, id: "wyrmpip", nome: "Wyrmpip", tipi: ["Drago"], categoria: "Draghetto Alapinna",
    altezza: 0.6, peso: 9.2, abilita: { normale: "Cresta Fremente", speciale: "Brezza Salina" },
    descrizione:
      "Curioso e sempre di buon umore, Wyrmpip agita la coda a pinna come un timone per tenersi in equilibrio mentre impara a camminare. Le crestine azzurre sul capo captano le correnti d’aria: quando soffia il vento di montagna, drizza il ciuffo e si lascia sollevare in brevi balzi. Ama stendersi al sole sulle rocce calde vicino ai ruscelli.",
    linea: "wyrmpip", stadio: 1, evolveIn: "zephryn", immagine: "assets/custom/wyrmpip.webp",
  },
  {
    n: 43, id: "zephryn", nome: "Zephryn", tipi: ["Drago", "Volante"], categoria: "Drago Brezza",
    altezza: 1.4, peso: 38.0, abilita: { normale: "Cresta Fremente", speciale: "Brezza Salina" },
    descrizione:
      "Con l’evoluzione le sue ali membranose si aprono del tutto e gli permettono di planare per ore sfruttando le correnti ascensionali. Ha uno sguardo attento e quasi solenne: dall’alto sorveglia i sentieri e avvisa i viaggiatori delle tempeste in arrivo con un grido acuto. Le creste sul capo si colorano di un azzurro più intenso nei giorni di vento.",
    linea: "wyrmpip", stadio: 2, evolveIn: "zephyrax", immagine: "assets/custom/zephryn.webp",
  },
  {
    n: 44, id: "zephyrax", nome: "Zephyrax", tipi: ["Drago", "Volante"], categoria: "Drago Tempesta",
    altezza: 2.3, peso: 142.0, abilita: { normale: "Cresta Fremente", speciale: "Occhio del Ciclone" },
    descrizione:
      "Colosso alato dalle ampie ali blu notte, domina i cieli sopra le vette dove nascono i temporali. La corazza di placche azzurre gli protegge il petto e gli permette di tuffarsi nelle nubi più cariche senza esitare. Si racconta che con un solo battito d’ali sposti le nuvole e riapra il cielo sopra i villaggi che protegge.",
    linea: "wyrmpip", stadio: 3, evolveIn: null, immagine: "assets/custom/zephyrax.webp",
  },

  // ---- batch 5: Erba/Spettro, Coleottero/Procione, Roccia/Erba, Lotta, Roccia/Spettro
  {
    n: 12, id: "polpol", nome: "Polpol", tipi: ["Erba"], categoria: "Polline",
    altezza: 0.3, peso: 0.8, abilita: { normale: "Clorofilla", speciale: "Spargispora" },
    descrizione:
      "Piccolo e allegro, si lascia trasportare dalle brezze primaverili grazie alla soffice nuvola di polline dorato che avvolge il suo capo. Quando è felice, il germoglio sulla sua testa vibra rilasciando granelli scintillanti che aiutano i fiori vicini a sbocciare.",
    linea: "polpol", stadio: 1, evolveIn: "polspore", immagine: "assets/custom/polpol.webp",
  },
  {
    n: 13, id: "polspore", nome: "Polspore", tipi: ["Erba"], categoria: "Soffio",
    altezza: 0.7, peso: 4.2, abilita: { normale: "Clorofilla", speciale: "Spargispora" },
    descrizione:
      "La sua nuvola di polline si è separata in due voluminosi ciuffi fluttuanti che le permettono di danzare a mezz\u2019aria. Agitando le foglie sulle braccia, solleva vortici di semi piumosi e polline profumato per orientarsi e sfuggire ai predatori.",
    linea: "polpol", stadio: 2, evolveIn: "sporella", immagine: "assets/custom/polspore.webp",
  },
  {
    n: 14, id: "sporella", nome: "Sporella", tipi: ["Erba", "Spettro"], categoria: "Spora Tetro",
    altezza: 1.1, peso: 9.5, abilita: { normale: "Spargispora", speciale: "Corpofunesto" },
    descrizione:
      "Si aggira silenziosa nei boschi avvolti dalla nebbia, usando la luce spettrale del fiore sul capo per attirare i viandanti smarriti. Il suo polline corrotto assorbe lentamente la vitalità di chi lo respira: si dice che i suoi sorrisi gentili appartengano alle anime imprigionate nelle sue radici, costrette a danzare con lei per l\u2019eternità.",
    linea: "polpol", stadio: 3, evolveIn: null, immagine: "assets/custom/sporella.webp",
  },
  {
    n: 10, id: "proceottero", nome: "Proceottero", tipi: ["Coleottero", "Normale"], categoria: "Procione Insetto",
    altezza: 0.4, peso: 6.8, abilita: { normale: "Raccolta", speciale: "Aiutinsetto" },
    descrizione:
      "Vive nel sottobosco dei primi percorsi, scavando tra le foglie in cerca di bacche e piccoli semi grazie alle agili zampe anteriori. Quando si sente minacciato, si appallottola mostrando la robusta corazza striata sul dorso o agita le antenne piumate emettendo un ticchettio secco per confondere i nemici.",
    linea: "proceottero", stadio: 1, evolveIn: "coleoraccon", immagine: "assets/custom/proceottero.webp",
  },
  {
    n: 11, id: "coleoraccon", nome: "Coleoraccon", tipi: ["Coleottero", "Buio"], categoria: "Corazzanotte",
    altezza: 1.1, peso: 34.5, abilita: { normale: "Aiutinsetto", speciale: "Arroganza" },
    descrizione:
      "Si evolve da Proceottero assumendo una postura bipede e una spessa corazza chitinosa con ali traslucide nascoste sotto le elitre. Cacciatore astuto e territoriale, si muove al crepuscolo usando gli arti insettoidi e la tenaglia sulla punta della coda per afferrare e immobilizzare la preda prima che possa reagire.",
    linea: "proceottero", stadio: 2, evolveIn: null, immagine: "assets/custom/coleoraccon.webp",
  },
  {
    n: 35, id: "peblo", nome: "Peblo", tipi: ["Roccia"], categoria: "Ciottolo",
    altezza: 0.5, peso: 21.0, abilita: null,
    descrizione:
      "Nato da frammenti di roccia calcarea e terriccio fertile, Peblo trascorre le giornate seduto nei prati montani a prendere il sole. Sulla sua schiena spuntano già minuscoli ciuffi di muschio secco, segno del suo legame latente con la natura. È estremamente pacifico e rotola giù dai pendii solo quando si entusiasma.",
    linea: "peblo", stadio: 1, evolveIn: "cragmar", immagine: "assets/custom/peblo.webp",
  },
  {
    n: 36, id: "cragmar", nome: "Cragmar", tipi: ["Roccia"], categoria: "Frana",
    altezza: 1.2, peso: 88.5, abilita: null,
    descrizione:
      "Il suo corpo si è irrobustito sviluppando un secondo paio di braccia massicce, perfette per spostare macigni e scavare terrazzamenti nella roccia viva. Ama esibire la propria forza battendo i pugni al petto, provocando piccoli smottamenti che fanno germogliare nuovi semi tra le sue fessure.",
    linea: "peblo", stadio: 2, evolveIn: "sylvalith", immagine: "assets/custom/cragmar.webp",
  },
  {
    n: 37, id: "sylvalith", nome: "Sylvalith", tipi: ["Roccia", "Erba"], categoria: "Bastione Silvestre",
    altezza: 2.1, peso: 195.0, abilita: null,
    descrizione:
      "La pietra chiara si scurisce in una corazza color carbone ricoperta da un rigoglioso prato in miniatura. Le due braccia inferiori si sono fuse con antiche radici viventi e muschio fiorito, raggiungendo un totale di sei arti dalla forza devastante. I suoi occhi verde scuro vegliano sui boschi montani: quando rimane immobile, viene scambiato per un\u2019altura sacra.",
    linea: "peblo", stadio: 3, evolveIn: null, immagine: "assets/custom/sylvalith.webp",
  },
  {
    n: 38, id: "plasty", nome: "Plasty", tipi: ["Lotta"], categoria: "Involucro",
    altezza: 0.6, peso: 9.5, abilita: null,
    descrizione:
      "La sua pelle delicatissima secerne una bio-pellicola polimerica naturale che, a contatto con l\u2019aria, si solidifica in una membrana trasparente ed elastica. Plasty avvolge testa, pugni e piedi in questo involucro per proteggersi da spore e sbalzi termici. Quando corre o tira pugni giocosi, le sacche d\u2019aria intrappolate emettono un caratteristico scoppiettio.",
    linea: "plasty", stadio: 1, evolveIn: "packorion", immagine: "assets/custom/plasty.webp",
  },
  {
    n: 39, id: "packorion", nome: "Packorion", tipi: ["Lotta"], categoria: "Schermato",
    altezza: 1.5, peso: 64.0, abilita: null,
    descrizione:
      "La sua pelle vira verso un tono verde-blu ardesia, con motivi concentrici che regolano la pressione interna della bio-pellicola. Avvolge il capo in un mantello-scudo traslucido e rinforza i pugni con spesse sacche d\u2019aria multistrato: quando colpisce, l\u2019aria compressa agisce come un pistone pneumatico, raddoppiando la forza dell\u2019impatto senza subire contraccolpi.",
    linea: "plasty", stadio: 2, evolveIn: null, immagine: "assets/custom/packorion.webp",
  },
  {
    n: 23, id: "ruvel", nome: "Ruvel", tipi: ["Roccia"], categoria: "Statuetta",
    altezza: 0.6, peso: 18.5, abilita: null,
    descrizione:
      "Nato da un\u2019antica scultura di tempio ricoperta di muschio e piccole crepe, Ruvel vaga tra le rovine sorridendo con curiosità. Dalle fessure del corpo e dagli occhi a spirale filtra una tenue luce azzurrina che anima la pietra e gli permette di far levitare piccoli sassolini come giocattoli. Nonostante l\u2019aspetto fragile, la sua scorza rocciosa è dura come il granito.",
    linea: "ruvel", stadio: 1, evolveIn: "necrolith", immagine: "assets/custom/ruvel.webp",
  },
  {
    n: 24, id: "necrolith", nome: "Necrolith", tipi: ["Roccia", "Spettro"], categoria: "Relitto Etereo",
    altezza: 1.4, peso: 32.0, abilita: null,
    descrizione:
      "Quando il tempo spezza l\u2019ultimo legame con la sua base di pietra, l\u2019energia antica racchiusa in Ruvel si trasforma in una fiamma spettrale viola. Necrolith fluttua silenzioso sulle rovine, circondato da frammenti di roccia e anelli scolpiti che usa come scudi o proiettili. Si dice che le crepe luminose sul suo petto e sul volto custodiscano l\u2019eco delle preghiere dimenticate del santuario.",
    linea: "ruvel", stadio: 2, evolveIn: null, immagine: "assets/custom/necrolith.webp",
  },
  // ---- sheets of 20 December: ice/dark line, Verdalith, the armadillo line, Kragbrawl, the two frog lines, the spectral serpents
  {
    n: 55, id: 'snopuff', nome: 'Snopuff', tipi: ['Ghiaccio'], categoria: 'Palladineve',
    altezza: 0.4, peso: 4.5, abilita: null,
    descrizione:
      'Una piccola e vivace creatura composta interamente di neve fresca e soffice, coronata da minuscoli cristalli di ghiaccio azzurro. Rotola allegra lungo i pendii innevati accumulando brina per mantenere la sua forma tondeggiante. Molto socievole, se minacciata si mimetizza istantaneamente sotto i banchi di neve.',
    linea: 'snopuff', stadio: 1, evolveIn: 'snorkuff', immagine: 'assets/custom/snopuff.webp',
  },
  {
    n: 56, id: 'snorkuff', nome: 'Snorkuff', tipi: ['Ghiaccio', 'Buio'], categoria: 'Brinaluna',
    altezza: 0.8, peso: 22.0, abilita: null,
    descrizione:
      'Evoluzione di Snopuff. Sviluppa una maschera e corna di ghiaccio scuro e indaco con motivi lunari. Pur mantenendo una forma compatta e tondeggiante, impara a muoversi silenziosamente tra le ombre delle foreste innevate, avvolta in una nebbia stellata che confonde gli avversari nelle notti polari.',
    linea: 'snopuff', stadio: 2, evolveIn: 'nocturn', immagine: 'assets/custom/snorkuff.webp',
  },
  {
    n: 57, id: 'nocturn', nome: 'Nocturn', tipi: ['Ghiaccio', 'Buio'], categoria: 'Notteglaciale',
    altezza: 1.9, peso: 31.0, abilita: null,
    descrizione:
      'Un\u2019entit\u00E0 elegante e imponente, priva di arti inferiori, che levita avvolta in un regale mantello d\u2019ombra costellato di luci. Le sue ampie ali di cristallo scuro congelano l\u2019aria al loro passaggio, permettendole di governare le bufere notturne con solenne e misteriosa maest\u00E0.',
    linea: 'snopuff', stadio: 3, evolveIn: null, immagine: 'assets/custom/nocturn.webp',
  },
  {
    n: 60, id: 'verdalith', nome: 'Verdalith', tipi: ['Erba', 'Roccia'], categoria: 'Muschiocorazza',
    altezza: 1.9, peso: 215.0, abilita: { normale: 'Guscioscudo', speciale: 'Rigenerenergia' },
    descrizione:
      'Placido e longevo, trascorre intere stagioni sonnecchiando nei boschi antichi, permettendo a muschio, erba e piccoli arbusti di radicare sul suo pesante carapace di pietra. Le larghe orecchie a foglia si muovono lentamente per captare l\u2019umidit\u00E0 dell\u2019aria. Quando \u00E8 completamente fermo, molte creature pi\u00F9 piccole lo scambiano per una collinetta rocciosa e costruiscono il nido tra le sue placche dorsali.',
    linea: 'verdalith', stadio: 1, evolveIn: null, immagine: 'assets/custom/verdalith.webp',
  },
  {
    n: 61, id: 'ranacappa', nome: 'Ranacappa', tipi: ['Erba'], categoria: 'Mantofoglia',
    altezza: 0.4, peso: 5.2, abilita: { normale: 'Erbaiuto', speciale: 'Sguardo Minerale' },
    descrizione:
      'Vive nel sottobosco pi\u00F9 umido, proteggendosi dai predatori grazie al cappuccio ricavato da una foglia gigante. Quando si sente minacciata, si mimetizza tra il fango e le radici, lasciando spuntare solo il germoglio sulla testa per percepire le vibrazioni del terreno. \u00C8 curiosa e giocherellona, e adora raccogliere piccoli sassolini colorati.',
    linea: 'ranacappa', stadio: 1, evolveIn: 'ramocroco', immagine: 'assets/custom/ranacappa.webp',
  },
  {
    n: 62, id: 'ramocroco', nome: 'Ramocroco', tipi: ['Erba'], categoria: 'Sciamano',
    altezza: 1.0, peso: 18.5, abilita: { normale: 'Erbaiuto', speciale: 'Sguardo Minerale' },
    descrizione:
      'Con l\u2019evoluzione impara a convogliare l\u2019energia della terra attraverso un bastone di puro cristallo sotterraneo, che modella lui stesso tramite la linfa vitale. Muove il bastone in aria tracciando spirali per risvegliare le piante sopite o far tremare il suolo. Si dice che non si separi mai dal suo scettro, considerandolo un\u2019estensione della propria anima.',
    linea: 'ranacappa', stadio: 2, evolveIn: 'gemmadre', immagine: 'assets/custom/ramocroco.webp',
  },
  {
    n: 63, id: 'gemmadre', nome: 'Gemmadre', tipi: ['Erba', 'Terra'], categoria: 'Eremita Minerale',
    altezza: 1.7, peso: 68.0, abilita: { normale: 'Erbaiuto', speciale: 'Sintesi Cristallina' },
    descrizione:
      'Leggenda narra che, raggiunta la maturit\u00E0, l\u2019antico bastone di cristallo si sia fuso interamente con la creatura, cristallizzando gradualmente la sua stessa chioma fogliare dall\u2019alto verso il basso. Le gemme incastonate nei suoi arti le permettono di manipolare i minerali sotterranei con la mente. Silenziosa e solenne, vigila sui santuari naturali assorbendo l\u2019energia vitale della terra per proteggere l\u2019intero ecosistema.',
    linea: 'ranacappa', stadio: 3, evolveIn: null, immagine: 'assets/custom/gemmadre.webp',
  },
  {
    n: 64, id: 'emberdillo', nome: 'Emberdillo', tipi: ['Fuoco'], categoria: 'Braciarmadillo',
    altezza: 0.5, peso: 14.2, abilita: { normale: 'Aiutofuoco', speciale: 'Corposcudo' },
    descrizione:
      'Il suo carapace \u00E8 formato da placche di argilla cotta al sole, ancora lisce e leggere, che gli permettono di rotolare agilmente sulle dune roventi. La fiamma sulla punta della coda arde pi\u00F9 intensamente quando si sente in pericolo o quando assorbe il calore del terreno. Se spaventato, si appallottola trasformandosi in una piccola sfera incandescente.',
    linea: 'emberdillo', stadio: 1, evolveIn: 'pyroclasp', evoLv: 22, immagine: 'assets/custom/emberdillo.webp',
  },
  {
    n: 65, id: 'pyroclasp', nome: 'Pyroclasp', tipi: ['Fuoco', 'Terra'], categoria: 'Crostamagma',
    altezza: 1.0, peso: 58.0, abilita: { normale: 'Corpofiamma', speciale: 'Sottoterra' },
    descrizione:
      'Crescendo, le placche centrali del guscio si fondono con la roccia basaltica e iniziano a creparsi, lasciando intravedere vene di magma fuso che irradiano calore costante. La punta della coda si \u00E8 solidificata in una mazza di pietra vulcanica sempre in fiamme, usata per scavare cunicoli profondi vetrificando la sabbia al passaggio.',
    linea: 'emberdillo', stadio: 2, evolveIn: 'ignikylo', evoLv: 38, immagine: 'assets/custom/pyroclasp.webp',
  },
  {
    n: 66, id: 'ignikylo', nome: 'Ignikylo', tipi: ['Fuoco', 'Terra'], categoria: 'Corazzavulcano',
    altezza: 1.7, peso: 215.0, abilita: { normale: 'Solidroccia', speciale: 'Corpofiamma' },
    descrizione:
      'Un vero e proprio baluardo vivente delle terre aride e vulcaniche. La corazza dorsale \u00E8 irta di spuntoni d\u2019ossidiana e attraversata da fessure incandescenti che eruttano vapore e scintille. Il corno sul muso e i bracciali rocciosi frantumano massi enormi, mentre la pesante mazza infuocata in cima alla coda scatena onde d\u2019urto sismiche e lingue di fuoco.',
    linea: 'emberdillo', stadio: 3, evolveIn: null, immagine: 'assets/custom/ignikylo.webp',
  },
  {
    n: 67, id: 'kragbrawl', nome: 'Kragbrawl', tipi: ['Lotta', 'Buio'], categoria: 'Rissoso',
    altezza: 1.6, peso: 98.0, abilita: { normale: 'Ferropugno', speciale: 'Arroganza' },
    descrizione:
      'Un attaccabrighe instancabile che vive nei bassifondi e nei sentieri di montagna pi\u00F9 impervi, dove sfida a mani nude qualsiasi avversario gli sbarri la strada. Avvolge gli avambracci con spesse bende scure per proteggere le nocche prima di lanciarsi nella mischia e sfoggia la macchia a X sul petto come un trofeo. Quando fiuta la vittoria, il suo ghigno sprezzante nasconde sempre un colpo scorretto pronto a ribaltare lo scontro.',
    linea: 'kragbrawl', stadio: 1, evolveIn: null, immagine: 'assets/custom/kragbrawl.webp',
  },
  {
    n: 68, id: 'wispfang', nome: 'Wispfang', tipi: ['Fuoco', 'Spettro'], categoria: 'Fuocofatuo',
    altezza: 0.6, peso: 1.8, abilita: { normale: 'Levitazione', speciale: 'Fuocardore' },
    descrizione:
      'Fluttua silenziosamente nei pressi di vecchi santuari abbandonati, alimentando le piccole fiammelle lilla che gli danzano attorno alla coda con la malinconia dei luoghi dimenticati. Le sue scaglie eteree sono fresche al tatto come la nebbia notturna, ma un morso delle sue zanne minuscole lascia un bruciore spettrale che non si scalda al sole. Quando \u00E8 curioso, si avvolge a spirale a mezz\u2019aria inclinando la testa e facendo brillare i grandi occhi ambrati.',
    linea: 'wispfang', stadio: 1, evolveIn: 'pyreviper', evoLv: 30, immagine: 'assets/custom/wispfang.webp',
  },
  {
    n: 69, id: 'pyreviper', nome: 'Pyreviper', tipi: ['Fuoco', 'Spettro'], categoria: 'Spiraeterea',
    altezza: 2.1, peso: 12.4, abilita: { normale: 'Levitazione', speciale: 'Fuocardore' },
    descrizione:
      'Una volta evoluto, il suo corpo si allunga in un nastro sinuoso di squame pallide e fumo violaceo, costantemente avvolto da lingue di fuoco fatuo. Le fiamme fredde sulla punta della lingua bifida e lungo il dorso bruciano l\u2019energia vitale invece della materia, trasformando ogni suo passaggio in una scia di cenere luminescente. Si muove nell\u2019oscurit\u00E0 senza emettere alcun suono, ipnotizzando i viaggiatori smarriti con il bagliore dorato dello sguardo.',
    linea: 'wispfang', stadio: 2, evolveIn: null, immagine: 'assets/custom/pyreviper.webp',
  },

];

// The three evolution lines with three stages are the starters (see the story).
export const STARTER_LINES = ['pippetal', 'scintigre', 'equamare'];
