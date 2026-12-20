// How each character looks: colours and a few style flags. The 3D model is built from these.
export const LOOKS = {
  eroe: {
    skin: '#f6cfa8', skinD: '#e0ae84', hair: '#6a3d20', hairL: '#8a5a38',
    top: '#2fa7a2', topD: '#23807c', scarf: '#f28c38',
    pants: '#3a4a7a', pantsD: '#2c3960', shoes: '#f1ece0', bag: '#b9783a', style: 'short',
  },
  mamma: {
    skin: '#f6cfa8', skinD: '#e0ae84', hair: '#8a4b2a', hairL: '#a96a43',
    top: '#e8725f', topD: '#c4533f', pants: '#7a5a8a', pantsD: '#5f456d',
    shoes: '#6b4a3a', style: 'long', skirt: true,
  },
  nonna: {
    skin: '#f1c6a0', skinD: '#d9a77c', hair: '#dcdce6', hairL: '#f5f5fa',
    top: '#8a6bb8', topD: '#6e5497', pants: '#6e5497', pantsD: '#56417a',
    shoes: '#5a4630', style: 'bun', skirt: true,
  },
  bimbo: {
    skin: '#f6cfa8', skinD: '#e0ae84', hair: '#3a2a1a', hairL: '#55402a',
    top: '#f2c744', topD: '#cfa22c', pants: '#4a8a4a', pantsD: '#356a38',
    shoes: '#d24b3e', style: 'cap', cap: '#e24b4b', capD: '#b83838',
  },
  ricercatrice: {
    skin: '#f1c6a0', skinD: '#d9a77c', hair: '#2f3a5a', hairL: '#46557f',
    top: '#f7f7fa', topD: '#cdd3e0', pants: '#3a4a7a', pantsD: '#2c3960',
    shoes: '#4a3a3a', style: 'long', coat: true,
  },
  professoressa: {
    skin: '#f1c6a0', skinD: '#d9a77c', hair: '#b9b3c9', hairL: '#d8d3e6',
    top: '#f7f7fa', topD: '#cdd3e0', pants: '#5a4a7a', pantsD: '#46385f',
    shoes: '#4a3a3a', style: 'bun', coat: true,
  },
  rivale: {
    skin: '#f1c6a0', skinD: '#d9a77c', hair: '#d9822b', hairL: '#f0a64a',
    top: '#7a55d8', topD: '#5d3fb0', scarf: '#f7f7fa',
    pants: '#2f3a5a', pantsD: '#232c46', shoes: '#d24b3e', style: 'short', bag: '#3a4a7a',
  },
  viandante: {
    skin: '#e8b88e', skinD: '#cf9a70', hair: '#3a2a1a', hairL: '#55402a',
    top: '#6a8a3a', topD: '#51692b', pants: '#6a5a46', pantsD: '#51442f',
    shoes: '#3e3128', style: 'hat', cap: '#d8b96a', capD: '#b3944c', bag: '#8a5a38',
  },
  infermiera: {
    skin: '#f6cfa8', skinD: '#e0ae84', hair: '#f08aa8', hairL: '#f7b0c6',
    top: '#fdf1f4', topD: '#e8c9d3', pants: '#e0475b', pantsD: '#b53347',
    shoes: '#f1ece0', style: 'bun', coat: true,
  },
  commesso: {
    skin: '#e8b88e', skinD: '#cf9a70', hair: '#3a2a1a', hairL: '#55402a',
    top: '#3a74d8', topD: '#2a56a8', pants: '#3a4a7a', pantsD: '#2c3960',
    shoes: '#f1ece0', style: 'cap', cap: '#f2c744', capD: '#cfa22c',
  },
  allenatrice: {
    skin: '#f1c6a0', skinD: '#d9a77c', hair: '#8a3a2a', hairL: '#b2573f',
    top: '#e8725f', topD: '#c4533f', scarf: '#f7f7fa',
    pants: '#2f6a5a', pantsD: '#225044', shoes: '#f1ece0', style: 'long', bag: '#3a4a7a',
  },
};

// ---------------------------------------------------------------- stage 5: the people of the towns and the routes
// These looks are written in full (hairId, headAcc...), the way the player's avatar is.
const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('');
};
function look(o) {
  const skin = o.skin || '#f1c6a0';
  return {
    female: false, skirt: false, coat: false, shoes: '#4a3a3a',
    ...o,
    skin, skinD: shade(skin, 0.86),
    hairL: shade(o.hair, 1.25),
    topD: shade(o.top, 0.8),
    pantsD: shade(o.pants, 0.8),
  };
}
const acc = (id, color) => ({ id, color });

Object.assign(LOOKS, {
  // the Cerchio dell'Eclissi: dark cloaks with a moon on the chest
  recluta: look({ hairId: 'm_undercut', hair: '#1b1a2c', top: '#2c2746', pants: '#1d1b30', shoes: '#14121f', coat: true, headAcc: acc('cappuccio', '#2c2746'), emblem: 'luna', skin: '#e8b88e' }),
  reclutaF: look({ female: true, hairId: 'f_pixie', hair: '#2a1a3a', top: '#2c2746', pants: '#1d1b30', shoes: '#14121f', coat: true, headAcc: acc('cappuccio', '#2c2746'), emblem: 'luna' }),
  vipera: look({ female: true, hairId: 'f_lunghissimi', hair: '#7b2f9a', top: '#3a2459', pants: '#241639', shoes: '#14121f', coat: true, emblem: 'luna', neckAcc: acc('sciarpalunga', '#b24bd0'), skin: '#f6cfa8', faceAcc: acc('sole', '#2a2d3d') }),
  // gym leaders
  edera: look({ female: true, hairId: 'f_treccia', hair: '#3f8a3a', top: '#6bbf59', pants: '#3f6a3a', skirt: true, shoes: '#6b4a3a', headAcc: acc('corona', '#4fae6a'), backAcc: acc('tracolla', '#8a5a38'), skin: '#f6cfa8' }),
  coralia: look({ female: true, hairId: 'f_codaalta', hair: '#2a8fd0', top: '#f7f7fa', pants: '#2f7fd8', skirt: true, shoes: '#f1ece0', headAcc: acc('occhialini', '#f2c744'), neckAcc: acc('foulard', '#2f7fd8'), skin: '#e0ae84' }),
  petra: look({ female: true, hairId: 'f_caschetto', hair: '#5a4a3a', top: '#c8a24a', pants: '#5a4a3a', coat: false, shoes: '#3e3128', headAcc: acc('bandana', '#a8742f'), backAcc: acc('zaino', '#7a5a38'), skin: '#d9a77c' }),
  saetta: look({ hairId: 'm_punte', hair: '#f2c744', top: '#2a2d3d', pants: '#3a3f58', shoes: '#f2c744', headAcc: acc('cuffie', '#f2c744'), faceAcc: acc('sole', '#2a2d3d'), coat: true, skin: '#e8b88e' }),
  // the people of the routes and towns
  pescatore: look({ hairId: 'm_spazzola', hair: '#c9c3b6', top: '#3a74d8', pants: '#6a5a46', shoes: '#3e3128', headAcc: acc('esploratore', '#e8d6a0'), skin: '#d9a77c' }),
  contadino: look({ hairId: 'm_corto', hair: '#7a5a38', top: '#c4533f', pants: '#3a4a7a', shoes: '#5a4630', headAcc: acc('esploratore', '#e8c96a'), skin: '#e0ae84' }),
  contadina: look({ female: true, hairId: 'f_duetrecce', hair: '#a96a43', top: '#f2e8c8', pants: '#8a4b3a', skirt: true, shoes: '#5a4630', headAcc: acc('bandana', '#e0475b'), skin: '#f1c6a0' }),
  escursionista: look({ hairId: 'm_ciuffo', hair: '#3a2a1a', top: '#e8725f', pants: '#5a6a3a', shoes: '#5a4630', headAcc: acc('cappellino', '#6a8a3a'), backAcc: acc('zaino', '#e0a43a'), skin: '#e8b88e' }),
  sportiva: look({ female: true, hairId: 'f_codaalta', hair: '#e8725f', top: '#f7f7fa', pants: '#e0475b', skirt: true, shoes: '#f7f7fa', headAcc: acc('fascia', '#e0475b'), skin: '#e0ae84' }),
  nuotatrice: look({ female: true, hairId: 'f_onde', hair: '#2f3a5a', top: '#2fa7a2', pants: '#2f6a8a', skirt: true, shoes: '#f1ece0', headAcc: acc('occhialini', '#2fa7a2'), skin: '#d9a77c' }),
  marinaio: look({ hairId: 'm_riga', hair: '#2a2d3d', top: '#f7f7fa', pants: '#2f3a5a', shoes: '#2a2d3d', neckAcc: acc('cravatta', '#3a74d8'), headAcc: acc('berretto', '#2f3a5a'), skin: '#e8b88e' }),
  minatore: look({ hairId: 'm_rasato', hair: '#3a2a1a', top: '#e8b43a', pants: '#5a5a66', shoes: '#3e3128', headAcc: acc('esploratore', '#f2c744'), backAcc: acc('zaino', '#7a5a38'), skin: '#d9a77c' }),
  ingegnere: look({ hairId: 'm_laterale', hair: '#f2c744', top: '#f7f7fa', pants: '#3a4a7a', shoes: '#2a2d3d', coat: true, faceAcc: acc('occhiali', '#2a2d3d'), skin: '#f1c6a0' }),
  cuoca: look({ female: true, hairId: 'f_chignon', hair: '#8a4b2a', top: '#f7f7fa', pants: '#e8725f', skirt: true, shoes: '#6b4a3a', headAcc: acc('fascia', '#f7f7fa'), skin: '#f6cfa8' }),
  vecchio: look({ hairId: 'm_scodella', hair: '#dcdce6', top: '#6a8a3a', pants: '#6a5a46', shoes: '#5a4630', neckAcc: acc('sciarpa', '#c4533f'), headAcc: acc('berretto', '#8a6bb8'), skin: '#e0ae84' }),
  bambina: look({ female: true, hairId: 'f_duecodini', hair: '#e8a43a', top: '#e8725f', pants: '#f7f7fa', skirt: true, shoes: '#d24b3e', headAcc: acc('fiocco', '#e0475b'), skin: '#f6cfa8' }),
  guardia: look({ hairId: 'm_corto', hair: '#2a2d3d', top: '#2f3a5a', pants: '#2a2d3d', shoes: '#14121f', coat: true, headAcc: acc('cappellino', '#2f3a5a'), skin: '#e0ae84' }),
  spaventapasseri: look({ hairId: 'm_spettinato', hair: '#e8c96a', top: '#a8742f', pants: '#6a5a46', shoes: '#5a4630', headAcc: acc('esploratore', '#c9a24a'), neckAcc: acc('foulard', '#c4533f'), skin: '#d9b27a' }),
  artista: look({ female: true, hairId: 'f_mezzacoda', hair: '#c8409a', top: '#7a55d8', pants: '#3a4a7a', skirt: true, shoes: '#f2c744', headAcc: acc('berretto', '#e0475b'), neckAcc: acc('sciarpalunga', '#f2c744'), skin: '#f1c6a0' }),
  sapiente: look({ hairId: 'm_ricci_lunghi', hair: '#9a9ab0', top: '#8a6bb8', pants: '#3a3f58', shoes: '#2a2d3d', coat: true, faceAcc: acc('occhiali', '#2a2d3d'), skin: '#e8b88e' }),
  campeggiatrice: look({ female: true, hairId: 'f_treccia', hair: '#3a2a1a', top: '#4f9a45', pants: '#6a5a46', skirt: false, shoes: '#5a4630', headAcc: acc('cappellino', '#e0a43a'), backAcc: acc('zaino', '#e0475b'), skin: '#e0ae84' }),
});
