// All the moves. Every move has a type, a power, an accuracy (in %), PP and a "kind":
//   contatto  = the creature hits from close by (it dashes forward in battle)
//   distanza  = a projectile or a beam
//   stato     = no damage: it changes statistics or heals
// Names are original. Each type has 4 damaging moves of growing power (tiers 1 to 4).

export const TIERS = [
  { potenza: 40, precisione: 100, pp: 35 },
  { potenza: 60, precisione: 100, pp: 25 },
  { potenza: 80, precisione: 90, pp: 15 },
  { potenza: 100, precisione: 85, pp: 10 },
];

// type -> four [name, kind]
const BY_TYPE = {
  Normale: [['Zampata', 'contatto'], ['Spallata', 'contatto'], ['Carica Furiosa', 'contatto'], ['Impatto Titanico', 'contatto']],
  Fuoco: [['Favilla', 'distanza'], ['Soffio Rovente', 'distanza'], ['Artiglio Infuocato', 'contatto'], ['Ondata di Brace', 'distanza']],
  Acqua: [['Spruzzo', 'distanza'], ['Getto Impetuoso', 'distanza'], ['Tuffo Spumeggiante', 'contatto'], ['Maremoto', 'distanza']],
  Erba: [['Foglietta', 'distanza'], ['Turbine Floreale', 'distanza'], ['Frusta di Liane', 'contatto'], ['Fioritura Solare', 'distanza']],
  Elettro: [['Scintilla Rapida', 'distanza'], ['Arco Voltaico', 'distanza'], ['Zanna Voltaica', 'contatto'], ['Tempesta Folgorante', 'distanza']],
  Ghiaccio: [['Brinata', 'distanza'], ['Lancia di Gelo', 'distanza'], ['Artigliata Glaciale', 'contatto'], ['Bufera Cristallina', 'distanza']],
  Veleno: [['Sbuffo Tossico', 'distanza'], ['Fiele Corrosivo', 'distanza'], ['Morso Velenoso', 'contatto'], ['Onda Velenosa', 'distanza']],
  Terra: [['Manata di Fango', 'contatto'], ['Sabbia Turbinante', 'distanza'], ['Artiglio Tellurico', 'contatto'], ['Scossa Tellurica', 'distanza']],
  Volante: [['Colpo d\u2019Ala', 'contatto'], ['Planata Tagliente', 'contatto'], ['Raffica', 'distanza'], ['Picchiata Celeste', 'contatto']],
  Psico: [['Impulso Mentale', 'distanza'], ['Onda Psichica', 'distanza'], ['Sfera Astrale', 'distanza'], ['Tempesta Mentale', 'distanza']],
  Coleottero: [['Pungiglione', 'contatto'], ['Morso Chitinoso', 'contatto'], ['Nube di Sciame', 'distanza'], ['Assalto dello Sciame', 'contatto']],
  Roccia: [['Sassata', 'distanza'], ['Valanga di Sassi', 'distanza'], ['Pugno di Roccia', 'contatto'], ['Frana Colossale', 'distanza']],
  Drago: [['Soffio Draconico', 'distanza'], ['Artiglio Draconico', 'contatto'], ['Coda Draconica', 'contatto'], ['Furia dell\u2019Antico Drago', 'distanza']],
  Buio: [['Ombra Rapida', 'contatto'], ['Morso Notturno', 'contatto'], ['Marea d\u2019Ombre', 'distanza'], ['Eclissi Totale', 'distanza']],
  Acciaio: [['Lamina', 'contatto'], ['Colpo Ferroso', 'contatto'], ['Raggio Argentato', 'distanza'], ['Martello Corazzato', 'contatto']],
  Folletto: [['Brillio', 'distanza'], ['Incanto Lunare', 'distanza'], ['Bacio Incantato', 'contatto'], ['Esplosione Fatata', 'distanza']],
  Lotta: [['Pugno Diretto', 'contatto'], ['Calcio Rotante', 'contatto'], ['Sfera d\u2019Urto', 'distanza'], ['Furia Marziale', 'contatto']],
  Spettro: [['Sussurro Spettrale', 'distanza'], ['Lanterna Fatua', 'distanza'], ['Presa d\u2019Anima', 'contatto'], ['Danza dei Defunti', 'distanza']],
};

export const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const MOVES = {};

for (const [tipo, list] of Object.entries(BY_TYPE)) {
  list.forEach(([nome, tipoMossa], i) => {
    const t = TIERS[i];
    const id = slug(nome);
    MOVES[id] = { id, nome, tipo, tier: i + 1, kind: tipoMossa, potenza: t.potenza, precisione: t.precisione, pp: t.pp };
  });
}

// Status moves (no damage). "effetto" is read by the battle system (stage 3).
const STATUS = [
  { nome: 'Ruggito Fiero', effetto: { bersaglio: 'avversario', stat: 'att', stadi: -1 }, desc: 'Abbassa l\u2019Attacco dell\u2019avversario.' },
  { nome: 'Sguardo Fisso', effetto: { bersaglio: 'avversario', stat: 'dif', stadi: -1 }, desc: 'Abbassa la Difesa dell\u2019avversario.' },
  { nome: 'Posa Difensiva', effetto: { bersaglio: 'se', stat: 'dif', stadi: 1 }, desc: 'Alza la propria Difesa.' },
  { nome: 'Scatto Leggero', effetto: { bersaglio: 'se', stat: 'vel', stadi: 1 }, desc: 'Alza la propria Velocità.' },
  { nome: 'Concentrazione', effetto: { bersaglio: 'se', stat: 'att', stadi: 1 }, desc: 'Alza il proprio Attacco.' },
  { nome: 'Respiro Profondo', effetto: { bersaglio: 'se', cura: 0.5 }, desc: 'Recupera metà dei PS massimi.' },
];
STATUS.forEach((s) => {
  const id = slug(s.nome);
  MOVES[id] = { id, nome: s.nome, tipo: 'Normale', tier: 0, kind: 'stato', potenza: 0, precisione: 100, pp: 20, effetto: s.effetto, desc: s.desc };
});

export const KIND_LABEL = { contatto: 'Contatto', distanza: 'Distanza', stato: 'Stato' };

// Move of a type and tier (1-4), used to build learnsets.
export function moveOf(tipo, tier) {
  return slug(BY_TYPE[tipo][tier - 1][0]);
}
