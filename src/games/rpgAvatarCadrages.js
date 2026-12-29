/** Cadrages des visages dans les peintures canoniques, sans toucher aux cartes
 * ni aux sprites du récit. [centreX, centreY, côté] : centres en fractions de
 * l’image, côté en fraction de sa plus petite dimension. Les personnages
 * décentrés, casques et museaux ont chacun leur cadrage explicite. */
export const RPG_AVATAR_CADRAGES = Object.freeze(Object.fromEntries(Object.entries({
  amani: [.52, .34, .34],
  boualem: [.63, .25, .30],
  'corsaire-barbe-rousse': [.50, .27, .46],
  'corsaire-mousse': [.47, .24, .38],
  'corsaire-negociant': [.50, .19, .34],
  'corsaire-rais': [.52, .30, .42],
  'dernier-fennec': [.38, .45, .38],
  devoreur: [.55, .32, .72],
  'djinn-souk': [.67, .52, .28],
  feriel: [.50, .20, .34],
  'garde-fjord': [.48, .23, .43],
  guetteur: [.58, .29, .37],
  'horloger-zenith': [.48, .23, .30],
  'ifrit-ergs': [.48, .26, .38],
  mahieddine: [.51, .28, .61],
  'maitre-hivers': [.52, .37, .60],
  marchand: [.53, .46, .42],
  'meute-neiges': [.62, .58, .57],
  nageuse: [.51, .24, .48],
  'necro-chacal': [.33, .49, .34],
  'necro-devoreuse': [.50, .42, .76],
  'necro-ouvrier': [.51, .25, .40],
  'necro-peseuse': [.50, .22, .32],
  pecheur: [.53, .29, .34],
  puisatier: [.46, .25, .59],
  'reine-etals': [.53, .16, .34],
  salem: [.48, .24, .34],
  'samurai-ashigaru': [.52, .25, .46],
  'samurai-daimyo': [.55, .29, .29],
  'samurai-kenshi': [.49, .45, .30],
  'samurai-ronin': [.49, .30, .33],
  scribe: [.49, .27, .57],
  sonneur: [.48, .42, .28],
  tarek: [.47, .21, .32],
  'valkyrie-fjord': [.56, .29, .30],
  yamina: [.52, .23, .36],
  'sylve-eclaireuse': [.50, .29, .36],
  'sylve-gardiennes': [.50, .30, .38],
  'sylve-ancien': [.50, .25, .60],
  'canopee-meute': [.50, .29, .46],
  'canopee-chasse': [.50, .28, .34],
  'canopee-tyran': [.50, .28, .56],
  'sous-bois-troupeau': [.50, .28, .46],
  'sous-bois-rempart': [.50, .31, .56],
  'sous-bois-roi': [.50, .23, .55],
}).map(([id, cadrage]) => [id, Object.freeze(cadrage)])));

/** Carré entier borné à l’image source : aucun bord vide ajouté au visage. */
export function recadrageVisage(id, largeur, hauteur) {
  const cadrage = RPG_AVATAR_CADRAGES[id];
  if (!cadrage || !Number.isFinite(largeur) || !Number.isFinite(hauteur) || largeur < 1 || hauteur < 1) {
    throw new Error(`Cadrage de visage invalide : ${id}`);
  }
  const [cx, cy, proportion] = cadrage;
  const cote = Math.max(1, Math.round(Math.min(largeur, hauteur) * proportion));
  return {
    largeur: cote,
    hauteur: cote,
    x: Math.max(0, Math.min(largeur - cote, Math.round(cx * largeur - cote / 2))),
    y: Math.max(0, Math.min(hauteur - cote, Math.round(cy * hauteur - cote / 2))),
  };
}
