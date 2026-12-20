// Wild creatures hiding in the tall grass of each map.
// "rate" is the chance that a step in tall grass starts an encounter (0.1 = about 1 step in 10).
// "voci": which creature, level range [min, max] and "peso" (how common it is).
export const ENCOUNTERS = {
  sentiero1: {
    rate: 0.14,
    safeSteps: 3, // no encounter in the first steps after the previous one
    voci: [
      // The first route is gentle: mostly Normale creatures, a few others (and only at the lowest levels),
      // so that each of the three starters can win with the right move.
      { specie: 'cubby', lv: [2, 4], peso: 28 },
      { specie: 'gnawzz', lv: [2, 4], peso: 28 },
      { specie: 'lunorso', lv: [3, 4], peso: 14 },
      { specie: 'fuliggio', lv: [2, 3], peso: 10 },
      { specie: 'glowgrub', lv: [2, 2], peso: 7 },
      { specie: 'glyptor', lv: [2, 2], peso: 5 },
      { specie: 'venenotto', lv: [3, 3], peso: 8 },
    ],
  },
  // Sentiero 2 (Frondalto -> Mulinetto): the first gym is behind you, the woods are lively.
  sentiero2: {
    rate: 0.13,
    safeSteps: 3,
    voci: [
      { specie: 'polpol', lv: [8, 11], peso: 24 },
      { specie: 'ranacappa', lv: [9, 11], peso: 18 },
      { specie: 'garupip', lv: [8, 10], peso: 18 },
      { specie: 'lunorso', lv: [8, 11], peso: 14 },
      { specie: 'glowgrub', lv: [8, 10], peso: 12 },
      { specie: 'venenotto', lv: [9, 11], peso: 8 },
      { specie: 'snopuff', lv: [9, 10], peso: 4 },
      { specie: 'verdalith', lv: [10, 11], peso: 2 },
    ],
  },
  // Sentiero 3 (Mulinetto -> Marenza): fields and riverbanks.
  sentiero3: {
    rate: 0.13,
    safeSteps: 3,
    voci: [
      { specie: 'equamare', lv: [11, 13], peso: 8 },
      { specie: 'gemmelfino-zaffiro', lv: [12, 14], peso: 5 },
      { specie: 'gemmelfino-smeraldo', lv: [12, 14], peso: 5 },
      { specie: 'garupip', lv: [11, 14], peso: 16 },
      { specie: 'miniral', lv: [11, 14], peso: 16 },
      { specie: 'peblo', lv: [11, 14], peso: 14 },
      { specie: 'glyptor', lv: [11, 13], peso: 14 },
      { specie: 'plasty', lv: [12, 14], peso: 10 },
      { specie: 'cubby', lv: [12, 14], peso: 10 },
      { specie: 'emberdillo', lv: [13, 14], peso: 2 },
    ],
  },
  // Sentiero 4 (Marenza -> Scoglietto): the coast, lots of water creatures.
  sentiero4: {
    rate: 0.12,
    safeSteps: 3,
    voci: [
      { specie: 'gemmelfino-ametista', lv: [15, 18], peso: 10 },
      { specie: 'gemmelfino-rubino', lv: [15, 18], peso: 10 },
      { specie: 'gemmelfino-zaffiro', lv: [15, 18], peso: 8 },
      { specie: 'gemmelfino-smeraldo', lv: [15, 18], peso: 8 },
      { specie: 'equamare', lv: [14, 17], peso: 10 },
      { specie: 'brinarpa', lv: [16, 18], peso: 8 },
      { specie: 'garupip', lv: [14, 17], peso: 14 },
      { specie: 'proceottero', lv: [16, 18], peso: 12 },
      { specie: 'amalgor', lv: [16, 18], peso: 8 },
      { specie: 'wyrmpip', lv: [16, 17], peso: 3 },
    ],
  },
  // Sentiero 5, the cave (Scoglietto -> Cavalume): rock and dark.
  sentiero5: {
    rate: 0.11,
    safeSteps: 4,
    voci: [
      { specie: 'miniral', lv: [19, 22], peso: 20 },
      { specie: 'peblo', lv: [19, 22], peso: 18 },
      { specie: 'ruvel', lv: [20, 23], peso: 14 },
      { specie: 'fuliggio', lv: [19, 22], peso: 12 },
      { specie: 'glowgrub', lv: [19, 22], peso: 12 },
      { specie: 'venenotto', lv: [20, 23], peso: 10 },
      { specie: 'gnawzz', lv: [20, 22], peso: 8 },
      { specie: 'kragbrawl', lv: [22, 23], peso: 3 },
      { specie: 'wispfang', lv: [22, 23], peso: 3 },
    ],
  },
};

export function pickEncounter(mapId, rand = Math.random) {
  const zone = ENCOUNTERS[mapId];
  if (!zone) return null;
  const total = zone.voci.reduce((n, v) => n + v.peso, 0);
  let r = rand() * total;
  for (const v of zone.voci) {
    r -= v.peso;
    if (r <= 0) return { specie: v.specie, lv: v.lv[0] + Math.floor(rand() * (v.lv[1] - v.lv[0] + 1)) };
  }
  return null;
}

// Where a creature can be found (for the gallery).
export function zonesOf(id) {
  return Object.entries(ENCOUNTERS).filter(([, z]) => z.voci.some((v) => v.specie === id)).map(([m]) => m);
}
