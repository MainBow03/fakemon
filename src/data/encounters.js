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
