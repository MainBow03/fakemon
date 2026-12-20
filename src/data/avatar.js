// The player's look: everything the character creator can change.
// An avatar is a small plain object (see DEFAULT_AVATAR) that is easy to save later.
// "avatarToLook" turns it into the colours and shapes the 3D model needs.

export const SKINS = [
  { nome: 'Porcellana', c: '#fbe3d0' },
  { nome: 'Chiara', c: '#f4cba4' },
  { nome: 'Dorata', c: '#e1ae82' },
  { nome: 'Ambrata', c: '#c1885a' },
  { nome: 'Bruna', c: '#95613d' },
  { nome: 'Scura', c: '#5f3c26' },
];

export const HAIR_COLORS = [
  { nome: 'Nero', c: '#2b2430' }, { nome: 'Castano scuro', c: '#4a2e1c' }, { nome: 'Castano', c: '#6a3d20' },
  { nome: 'Biondo scuro', c: '#a8742f' }, { nome: 'Biondo', c: '#e2b755' }, { nome: 'Platino', c: '#f1e6b0' },
  { nome: 'Rosso', c: '#b8452a' }, { nome: 'Arancio', c: '#e0792a' }, { nome: 'Grigio', c: '#a9a9b5' },
  { nome: 'Bianco', c: '#f1f1f6' }, { nome: 'Blu', c: '#3a6ad0' }, { nome: 'Rosa', c: '#e87aa8' },
  { nome: 'Verde', c: '#3fae6a' }, { nome: 'Viola', c: '#8a55d0' },
];

export const TOP_COLORS = [
  { nome: 'Turchese', c: '#2fa7a2' }, { nome: 'Rosso', c: '#d9534a' }, { nome: 'Arancio', c: '#f28c38' },
  { nome: 'Giallo', c: '#f2c744' }, { nome: 'Verde', c: '#4fae6a' }, { nome: 'Verde bosco', c: '#2f7d4f' },
  { nome: 'Azzurro', c: '#5fb0e8' }, { nome: 'Blu', c: '#3a62c9' }, { nome: 'Viola', c: '#7a55d8' },
  { nome: 'Rosa', c: '#ee7fa8' }, { nome: 'Bianco', c: '#f4f4f8' }, { nome: 'Grigio', c: '#9aa2b4' },
  { nome: 'Nero', c: '#2c2f3c' }, { nome: 'Marrone', c: '#8a5a38' },
];

export const BOTTOM_COLORS = [
  { nome: 'Jeans', c: '#3a4a7a' }, { nome: 'Nero', c: '#2c2f3c' }, { nome: 'Grigio', c: '#7a8196' },
  { nome: 'Kaki', c: '#b49a62' }, { nome: 'Marrone', c: '#6b4a3a' }, { nome: 'Oliva', c: '#5f7a3a' },
  { nome: 'Rosso', c: '#b83e3e' }, { nome: 'Bordeaux', c: '#7a2f4a' }, { nome: 'Viola', c: '#6a4a9a' },
  { nome: 'Bianco', c: '#eceef5' }, { nome: 'Azzurro', c: '#6aa6d6' }, { nome: 'Rosa', c: '#e07aa0' },
];

export const SHOE_COLORS = [
  { nome: 'Bianco', c: '#f1ece0' }, { nome: 'Nero', c: '#2c2f3c' }, { nome: 'Rosso', c: '#d24b3e' },
  { nome: 'Blu', c: '#3a62c9' }, { nome: 'Giallo', c: '#f2c744' }, { nome: 'Verde', c: '#3fae6a' },
  { nome: 'Marrone', c: '#6b4a3a' }, { nome: 'Rosa', c: '#ee7fa8' }, { nome: 'Arancio', c: '#f28c38' },
  { nome: 'Viola', c: '#7a55d8' },
];

export const ACC_COLORS = [
  { nome: 'Rosso', c: '#d9534a' }, { nome: 'Arancio', c: '#f28c38' }, { nome: 'Giallo', c: '#f2c744' },
  { nome: 'Verde', c: '#4fae6a' }, { nome: 'Turchese', c: '#2fa7a2' }, { nome: 'Azzurro', c: '#5fb0e8' },
  { nome: 'Blu', c: '#3a62c9' }, { nome: 'Viola', c: '#7a55d8' }, { nome: 'Rosa', c: '#ee7fa8' },
  { nome: 'Bianco', c: '#f4f4f8' }, { nome: 'Nero', c: '#2c2f3c' }, { nome: 'Marrone', c: '#8a5a38' },
];

// 20 hairstyles for each body. "id" is the name of the model in src/render3d/hair.js.
export const HAIRSTYLES = {
  M: [
    ['m_corto', 'Corto classico'], ['m_spettinato', 'Spettinato'], ['m_riccio', 'Riccio'], ['m_ciuffo', 'Ciuffo'],
    ['m_rasato', 'Rasato'], ['m_cresta', 'Cresta'], ['m_afro', 'Afro'], ['m_spazzola', 'Spazzola'],
    ['m_lunghi', 'Lunghi'], ['m_codino', 'Codino'], ['m_manbun', 'Chignon'], ['m_laterale', 'Frangia laterale'],
    ['m_punte', 'A punte'], ['m_scodella', 'A scodella'], ['m_riga', 'Con la riga'], ['m_treccine', 'Treccine'],
    ['m_indietro', 'All\u2019indietro'], ['m_ricci_lunghi', 'Ricci lunghi'], ['m_frangione', 'Frangione'], ['m_undercut', 'Undercut'],
  ],
  F: [
    ['f_caschetto', 'Caschetto'], ['f_lisci', 'Lunghi lisci'], ['f_codaalta', 'Coda alta'], ['f_duecodini', 'Due codini'],
    ['f_chignon', 'Chignon'], ['f_treccia', 'Treccia'], ['f_duetrecce', 'Due trecce'], ['f_pixie', 'Corto sbarazzino'],
    ['f_mossi', 'Lunghi mossi'], ['f_ricci', 'Ricci voluminosi'], ['f_frangetta', 'Frangetta'], ['f_duechignon', 'Due chignon'],
    ['f_codalaterale', 'Coda laterale'], ['f_asimmetrico', 'Asimmetrico'], ['f_afro', 'Afro'], ['f_codabassa', 'Coda bassa'],
    ['f_mezzacoda', 'Mezza coda'], ['f_onde', 'Onde corte'], ['f_corona', 'Corona di trecce'], ['f_lunghissimi', 'Lunghissimi'],
  ],
};

export const ACCESSORIES = {
  testa: [
    ['nessuno', 'Nessuno'], ['bandana', 'Bandana'], ['fascia', 'Fascia'], ['cappellino', 'Cappellino'],
    ['esploratore', 'Cappello da esploratore'], ['berretto', 'Berretto di lana'], ['cuffie', 'Cuffie'],
    ['fiocco', 'Fiocco'], ['corona', 'Corona di fiori'], ['occhialini', 'Occhialini sulla fronte'],
  ],
  viso: [
    ['nessuno', 'Nessuno'], ['occhiali', 'Occhiali tondi'], ['sole', 'Occhiali da sole'], ['cerotto', 'Cerotto'], ['lentiggini', 'Lentiggini'],
  ],
  collo: [
    ['nessuno', 'Nessuno'], ['sciarpa', 'Sciarpa'], ['sciarpalunga', 'Sciarpa lunga'], ['foulard', 'Foulard'],
    ['papillon', 'Papillon'], ['cravatta', 'Cravatta'], ['collana', 'Collana'], ['poncho', 'Mantella'],
  ],
  schiena: [
    ['nessuno', 'Nessuno'], ['zaino', 'Zaino'], ['tracolla', 'Borsa a tracolla'],
  ],
};

export const DEFAULT_AVATAR = {
  genere: 'M', pelle: 1, capelli: 0, coloreCapelli: 2,
  testa: 0, coloreTesta: 0, viso: 0, collo: 1, coloreCollo: 1, schiena: 1, coloreSchiena: 11,
  top: 0, bottom: 0, scarpe: 0,
};

export const DEFAULT_AVATAR_F = {
  genere: 'F', pelle: 1, capelli: 2, coloreCapelli: 3,
  testa: 7, coloreTesta: 8, viso: 0, collo: 0, coloreCollo: 0, schiena: 1, coloreSchiena: 11,
  top: 9, bottom: 7, scarpe: 0,
};

const clampIdx = (v, n) => Math.max(0, Math.min(n - 1, Number.isFinite(v) ? Math.floor(v) : 0));

// Makes sure an avatar loaded from anywhere (the address, a save file) is complete and in range.
export function cleanAvatar(a) {
  const base = a && a.genere === 'F' ? DEFAULT_AVATAR_F : DEFAULT_AVATAR;
  const o = { ...base, ...(a || {}) };
  o.genere = o.genere === 'F' ? 'F' : 'M';
  o.pelle = clampIdx(o.pelle, SKINS.length);
  o.capelli = clampIdx(o.capelli, HAIRSTYLES[o.genere].length);
  o.coloreCapelli = clampIdx(o.coloreCapelli, HAIR_COLORS.length);
  o.testa = clampIdx(o.testa, ACCESSORIES.testa.length);
  o.viso = clampIdx(o.viso, ACCESSORIES.viso.length);
  o.collo = clampIdx(o.collo, ACCESSORIES.collo.length);
  o.schiena = clampIdx(o.schiena, ACCESSORIES.schiena.length);
  o.coloreTesta = clampIdx(o.coloreTesta, ACC_COLORS.length);
  o.coloreCollo = clampIdx(o.coloreCollo, ACC_COLORS.length);
  o.coloreSchiena = clampIdx(o.coloreSchiena, ACC_COLORS.length);
  o.top = clampIdx(o.top, TOP_COLORS.length);
  o.bottom = clampIdx(o.bottom, BOTTOM_COLORS.length);
  o.scarpe = clampIdx(o.scarpe, SHOE_COLORS.length);
  return o;
}

export function randomAvatar(rand = Math.random) {
  const genere = rand() < 0.5 ? 'M' : 'F';
  const pick = (n) => Math.floor(rand() * n);
  return cleanAvatar({
    genere, pelle: pick(SKINS.length), capelli: pick(20), coloreCapelli: pick(HAIR_COLORS.length),
    testa: rand() < 0.5 ? 0 : pick(ACCESSORIES.testa.length), coloreTesta: pick(ACC_COLORS.length),
    viso: rand() < 0.6 ? 0 : pick(ACCESSORIES.viso.length),
    collo: rand() < 0.4 ? 0 : pick(ACCESSORIES.collo.length), coloreCollo: pick(ACC_COLORS.length),
    schiena: pick(ACCESSORIES.schiena.length), coloreSchiena: pick(ACC_COLORS.length),
    top: pick(TOP_COLORS.length), bottom: pick(BOTTOM_COLORS.length), scarpe: pick(SHOE_COLORS.length),
  });
}

const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('');
};

// What the 3D character builder needs.
export function avatarToLook(avatar) {
  const a = cleanAvatar(avatar);
  const skin = SKINS[a.pelle].c;
  const hair = HAIR_COLORS[a.coloreCapelli].c;
  const top = TOP_COLORS[a.top].c;
  const bottom = BOTTOM_COLORS[a.bottom].c;
  const acc = (slot, colorKey) => {
    const id = ACCESSORIES[slot][a[slot]][0];
    return id === 'nessuno' ? null : { id, color: ACC_COLORS[a[colorKey]].c };
  };
  return {
    female: a.genere === 'F',
    skin, skinD: shade(skin, 0.86),
    hair, hairL: shade(hair, 1.25),
    hairId: HAIRSTYLES[a.genere][a.capelli][0],
    top, topD: shade(top, 0.8),
    pants: bottom, pantsD: shade(bottom, 0.8),
    skirt: a.genere === 'F',
    shoes: SHOE_COLORS[a.scarpe].c,
    headAcc: acc('testa', 'coloreTesta'),
    faceAcc: ACCESSORIES.viso[a.viso][0] === 'nessuno' ? null : { id: ACCESSORIES.viso[a.viso][0], color: '#2a2d3d' },
    neckAcc: acc('collo', 'coloreCollo'),
    backAcc: acc('schiena', 'coloreSchiena'),
  };
}

const KEY = 'lumeria.avatar';
export function loadAvatar() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? cleanAvatar(JSON.parse(raw)) : null;
  } catch { return null; }
}
export function saveAvatar(a) {
  try { localStorage.setItem(KEY, JSON.stringify(cleanAvatar(a))); } catch { /* private mode: fine */ }
}
