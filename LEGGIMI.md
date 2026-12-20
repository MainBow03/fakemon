# Lumeria — tappa 4: cattura e gestione

Un gioco di creature in 3D low-poly, tutto in HTML + JavaScript. Non serve installare nulla (la libreria 3D è già dentro, nella cartella `vendor/`).

## Come si avvia

Il gioco usa moduli JavaScript, quindi **non si apre con doppio clic** su `index.html`. Serve un piccolo server locale. Scegli uno dei tre modi:

1. **VS Code** (il più facile): installa l'estensione *Live Server*, apri la cartella, clic destro su `index.html` → *Open with Live Server*.
2. **Node.js**: apri un terminale nella cartella e scrivi `npx serve` (poi apri l'indirizzo che compare).
3. **Python**: apri un terminale nella cartella e scrivi `python3 -m http.server 8000`, poi vai su `http://localhost:8000`.

La **galleria** è in `galleria.html` (stesso indirizzo, al posto di `index.html`): mostra le tue 73 creature con statistiche, mosse, evoluzioni e dove si trovano. Il pulsante **Tabella dei tipi** mostra la tabella dei 18 tipi, con il motivo di ogni relazione.

## Comandi

| Azione | Tastiera | Telefono |
|---|---|---|
| Muoversi | Frecce o WASD | croce direzionale |
| Parlare / confermare | Z, Invio o Spazio | tasto A |
| Indietro | X o Esc | tasto B |
| Correre | tieni premuto X (o Maiusc) | tieni premuto B |
| Verso del compagno | C | tasto C |
| Menu (squadra, zaino, Enciclopedia, aspetto) | M, Tab o Esc | tasto ☰ |
| Info di debug | F3 oppure `?debug=1` nell'indirizzo | — |

## Cosa provare

1. **Nuova partita**: si apre il **creatore del personaggio**: maschio o femmina, 6 tonalità di pelle, 20 acconciature per ciascuno, accessori (cappelli, bandane, occhiali, sciarpe, zaini…) e colori di abiti e scarpe. Con *Casuale* ne esce uno a sorte. Lo puoi cambiare quando vuoi dal menu → *Aspetto*.
2. Esci di casa e vai nel **laboratorio** (la casa grande a destra nel villaggio). Scegli il compagno tra Pippetal, Scintigre ed Equamare: il rivale prende quello forte contro il tuo.
3. Passa al **Sentiero 1** e cammina nell'erba alta: compaiono creature selvatiche e parte la **lotta**.
4. In lotta: *Lotta* (scegli la mossa: sotto ogni mossa vedi tipo, potenza, PP e se è **superefficace** o **poco efficace** contro l'avversario), *Squadra* (cambia creatura), *Zaino* (Pozioni e Sfere; le Sfere si lanciano solo contro le creature selvatiche), *Fuga*.
5. Vinci → **Punti Esperienza**, **livelli**, nuove **mosse** (se ne hai già 4 scegli quale dimenticare) e **evoluzione**. Le creature in panchina stanno a bordo campo e fanno piccole animazioni. Se tutta la squadra è esausta torni a casa.
6. La tua creatura **ti segue** nel mondo; premi **C** per farle fare il verso. Si evolve anche lei.
7. **Cattura** (novità della tappa 4): contro una creatura selvatica apri *Zaino* → *Sfera* o *Sfera potenziata* e lanciala. Più la creatura è ferita, più è facile; la Sfera potenziata raddoppia le probabilità. La Sfera trema fino a tre volte: se resta chiusa, è tua. Le creature degli altri allenatori non si catturano.
8. **Squadra** di massimo 6: dal menu → *Squadra* vedi statistiche e mosse, e con *Sposta* cambi l'ordine (la prima è quella che ti segue). Se sei già a 6, la creatura catturata va nel **Deposito**.
9. **Centro cura** (tetto rosso, a Primalba): l'infermiera cura tutta la squadra, gratis. Dentro c'è anche il terminale **Deposito**, per spostare creature tra squadra e deposito.
10. **Emporio** (tetto blu, a Primalba): compri Pozioni (100 monete), Sfere (60) e Sfere potenziate (150). Inizi con 300 monete e altre ne guadagni sconfiggendo gli **allenatori** (Teo e Marta sul Sentiero 1: ti vedono e ti sfidano appena entri nella loro linea di vista).
11. **Pozione**: ridona 20 PS, in lotta o dal menu → *Zaino*.
12. **Enciclopedia** (menu → *Enciclopedia*): l'elenco numerato di tutte le creature; quelle viste mostrano sagoma, tipi e descrizione, quelle catturate anche altezza e peso.
13. **Evoluzione**: quando una creatura raggiunge il suo livello parte la scena di trasformazione; premi **X** o **Esc** per fermarla (potrà evolversi al livello successivo).

## Prove rapide (parametri nell'indirizzo)

- `?starter=scintigre` parte già con quel compagno (anche `pippetal`, `equamare`).
- `?genere=F` oppure `?genere=M` sceglie l'aspetto di partenza.
- `?starter=` accetta anche una creatura qualsiasi (per esempio `?starter=emberdillo`).
- `?encounter=1` incontro quasi a ogni passo nell'erba (valore da 0 a 1).
- `?map=sentiero1&x=14&y=22&dir=up` parte da quella mappa e posizione.
- `?newgame=1` forza la schermata del creatore.
- Si possono unire: `index.html?starter=equamare&map=sentiero1&encounter=1`.

## I tipi (18)

Normale, Fuoco, Acqua, Erba, Elettro, Ghiaccio, Veleno, **Terra**, Volante, Psico, Coleottero, Roccia, Drago, Buio, Acciaio, Folletto, **Lotta**, **Spettro**. Le **8 palestre** useranno Erba, Acqua, Roccia, Elettro, Fuoco, Ghiaccio, Volante e Buio; gli altri servono alle creature, al team cattivo e al Torneo della Potenza.

La tabella è in `src/data/types.js` (oggetto `EFFECTIVENESS`) e ogni relazione ha il suo motivo in `REASONS`. **Dimmi quali cambiare** e li aggiorno.

## Il danno

`danno = (potenza × attacco × (0,4 × livello + 2) / (50 × difesa) + 2) × tipo × STAB (1,5) × casuale (0,85–1)`

Più sale il livello, più fanno male le mosse; sul Sentiero 1 le creature selvatiche sono volutamente deboli.

## Come è fatto

```
index.html              la pagina del gioco
galleria.html           creature e tabella dei tipi
vendor/                la libreria 3D (Three.js)
src/main.js             avvio, ciclo del gioco, squadra, incontri, scene
src/systems/            input.js (tastiera e touch), world.js (mappe e movimento),
                        follower.js (la creatura che ti segue), party.js (squadra e deposito)
src/render3d/           il mondo e la lotta in 3D: view.js, worldview.js, stage.js,
                        character.js e looks.js (il personaggio), textures.js (le tue immagini),
                        fx.js (effetti)
src/battle/             battle.js (le regole), script.js (la sequenza dei messaggi),
                        battle-screen.js (menu e testi), battle-view.js (l'arena 3D)
src/ui/                 creator.js, dialog.js, hud.js, menus.js, dom.js,
                        inventory.js (Zaino e Emporio), dex.js (Enciclopedia), deposit.js
src/data/               maps.js, types.js, moves.js, creatures.js (stat e crescita),
                        custom-creatures.js (le tue schede), avatar.js (il creatore),
                        encounters.js, items.js (oggetti, prezzi, cattura), story.js
assets/custom/          le immagini in HD delle tue 73 creature
```

Per cambiare o aggiungere una mappa basta modificare `src/data/maps.js`. Per ritoccare una creatura: `src/data/custom-creatures.js` (scheda) e `src/data/creatures.js` (come cresce).

## Note

- Nel gioco si dice "creature" ed "Enciclopedia", mai il nome di altri giochi.
- In lotta le creature (tue e avversarie) sono le tue immagini in HD, come nel mondo.
- I nomi delle abilità nelle tue schede sono conservati come dati ma **non vengono mostrati**: molti coincidono con nomi ufficiali di un altro gioco e verranno rinominati.
- Il nome del rivale ("Nico") è provvisorio.
- Gyrotenna evolve in due creature diverse a seconda del sesso (femmina Vesperaely, maschio Korvaxis).
- Le creature generate dal codice per arrivare a 50+ arrivano alla tappa 8: le tue 73 bastano per la prima avventura.
- Nuove schede (20 dicembre): linea Ghiaccio/Buio (#055–#057), Verdalith (#060), le due linee delle rane Erba (#061–#063) e Fuoco/Terra (#064–#066), Kragbrawl (#067), Wispfang e Pyreviper (#068–#069). Kragbrawl non aveva numero: gli ho dato il #067. Fuliggio e Fulignoc, che avevano #055/#056, sono diventati #070/#071.
- Altezza e peso di Snopuff, Snorkuff, Nocturn e Kragbrawl non erano sulle schede: li ho inventati io, cambiali in `custom-creatures.js` se vuoi.
- I livelli di evoluzione delle schede sono rispettati: Pyroclasp a 22, Ignikylo a 38, Pyreviper a 30. Dove la scheda non li dice vale 16 e 36.
- Le creature ora guardano davvero l'avversario: in lotta la tua si gira verso di lui (prima il verso era calcolato ma non applicato).
- Non c'è ancora il salvataggio: arriva nella tappa 9.
- Prossima tappa: storia e palestre 1–4.
