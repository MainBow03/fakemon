// La squadra (massimo 6 creature) e il deposito (tutte le altre).
// Tutte le funzioni lavorano sullo stato del gioco: state.team, state.box, state.seen, state.caught.
import { MOVES } from '../data/moves.js';
import { ITEMS, takeItem, countOf } from '../data/items.js';

export const MAX_TEAM = 6;

export function ensureParty(state) {
  state.team ||= [];
  state.box ||= [];
  state.seen ||= {};
  state.caught ||= {};
  return state;
}

export const markSeen = (state, id) => { (state.seen ||= {})[id] = true; };
export const markCaught = (state, id) => { markSeen(state, id); (state.caught ||= {})[id] = true; };

// Una creatura appena catturata: va in squadra se c'è posto, altrimenti nel deposito. Restituisce 'team' o 'box'.
export function addCreature(state, c) {
  ensureParty(state);
  markCaught(state, c.specie);
  if (state.team.length < MAX_TEAM) { state.team.push(c); return 'team'; }
  state.box.push(c);
  return 'box';
}

// In squadra deve restare almeno una creatura in grado di lottare.
export function canDeposit(state, index) {
  const rest = state.team.filter((_, i) => i !== index);
  return rest.some((c) => c.ps > 0);
}

export function deposit(state, index) {
  if (!canDeposit(state, index)) return false;
  const [c] = state.team.splice(index, 1);
  state.box.push(c);
  return true;
}

export function withdraw(state, index) {
  if (state.team.length >= MAX_TEAM || !state.box[index]) return false;
  const [c] = state.box.splice(index, 1);
  state.team.push(c);
  return true;
}

// Scambia due creature della squadra (per cambiare chi va in campo per primo).
export function swapTeam(state, i, j) {
  const t = state.team;
  if (i === j || !t[i] || !t[j]) return false;
  [t[i], t[j]] = [t[j], t[i]];
  return true;
}

export const isHurt = (c) => c.ps > 0 && c.ps < c.stats.ps;

// Ridà PS (non rialza una creatura esausta). Restituisce quanti PS ha recuperato.
export function healCreature(c, amount) {
  if (c.ps <= 0) return 0;
  const to = Math.min(c.stats.ps, c.ps + amount);
  const gained = to - c.ps;
  c.ps = to;
  return gained;
}

// Cura tutta la squadra: PS e PP al massimo, anche le esauste.
export function healTeam(state) {
  state.team.forEach((c) => {
    c.ps = c.stats.ps;
    c.mosse.forEach((m) => { m.pp = MOVES[m.id].pp; });
  });
}

// Usa un oggetto di cura su una creatura FUORI dalla lotta. Restituisce { ok, text }.
export function useCureItem(state, itemId, creature) {
  const it = ITEMS[itemId];
  if (!it || it.tipo !== 'cura') return { ok: false, text: 'Non si può usare qui.' };
  if (countOf(state, itemId) < 1) return { ok: false, text: `Non hai più ${it.nome}.` };
  if (creature.ps <= 0) return { ok: false, text: 'Non ha effetto su una creatura esausta.' };
  if (creature.ps >= creature.stats.ps) return { ok: false, text: 'I PS sono già al massimo.' };
  takeItem(state, itemId);
  const n = healCreature(creature, it.cura);
  return { ok: true, text: `${it.nome} usata: +${n} PS!`, gained: n };
}
