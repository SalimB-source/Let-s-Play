import { CARD_FRAME_COLORS, RPG_ELEMENTS, cardColors, cardRarityInfo, carteEstArme } from './rpgCards.js';

/**
 * Le dessin « Sablier » : l'illustration occupe la chambre haute, le nom passe
 * au col, et le texte se pose sur le sable de la chambre basse. Sur la table,
 * la même silhouette encadre l'illustration entière, sans texte.
 *
 * Le dessin est un SVG percé, posé sur l'illustration existante. Il est mis en
 * cache par couleur, rareté et forme : cent cartes partagent quelques images.
 */
const RARETES = {
  commune: '#dfe5ea', inhabituelle: '#4fd08b', rare: '#3f9bff', epique: '#b56bff', mythique: '#ffb52e',
};
const REPLI = '#c9a15a';
const NUIT = '#0d0808';

const EXTERIEUR = {
  droit: 'M36 8H464Q492 8 492 36V589Q492 617 464 617H36Q8 617 8 589V36Q8 8 36 8Z',
  ecu: 'M36 8H464Q492 8 492 36V540L250 617 8 540V36Q8 8 36 8Z',
};
// Fenêtre de la chambre haute, partagée par les deux dessins écrits : 428 × 321 unités.
const CHAMBRE_HAUTE = 'M36 34H464V235C464 293 426 320 338 339H162C74 320 36 293 36 235Z';
const CHAMBRE_BASSE = {
  droit: 'M162 356H338C426 376 464 400 464 446V591H36V446C36 400 74 376 162 356Z',
  ecu: 'M162 356H338C426 376 464 400 464 446V521L250 589 36 521V446C36 400 74 376 162 356Z',
};
const BANDEAU = 'M4 320 30 306H470L496 320V360L470 374H30L4 360Z';

/* La petite vignette, en 4:5. */
const CARTE = {
  hauteur: 625, exterieur: EXTERIEUR, haute: CHAMBRE_HAUTE, basse: CHAMBRE_BASSE, bandeau: BANDEAU,
  reflet: 'M36 204C40 237 74 257 128 273H36ZM464 204C460 237 426 257 372 273H464Z',
  dunes: 'M20 625V566C130 558 200 524 250 494 300 524 370 558 480 566V625Z', filet: 'M247 356h6v146h-6z',
  losange: 'M250 360 264 378 250 396 236 378Z', eclat: 'M250 363 261 378H250Z',
};
/* La carte écrite, en 3:4 : aperçu, boosters, Souk, catalogue, deck. Les 42 unités gagnées vont toutes à la chambre
   haute, donc à l'illustration ; le bandeau et le sable gardent leur taille. */
const CARTE_HAUTE = {
  hauteur: 667,
  exterieur: {
    droit: 'M36 8H464Q492 8 492 36V631Q492 659 464 659H36Q8 659 8 631V36Q8 8 36 8Z',
    ecu: 'M36 8H464Q492 8 492 36V582L250 659 8 582V36Q8 8 36 8Z',
  },
  haute: CHAMBRE_HAUTE,
  basse: {
    droit: 'M162 398H338C426 418 464 442 464 488V633H36V488C36 442 74 418 162 398Z',
    ecu: 'M162 398H338C426 418 464 442 464 488V563L250 631 36 563V488C36 442 74 418 162 398Z',
  },
  bandeau: 'M4 362 30 348H470L496 362V402L470 416H30L4 402Z',
  reflet: 'M36 204C40 237 74 257 128 273H36ZM464 204C460 237 426 257 372 273H464Z',
  dunes: 'M20 667V608C130 600 200 566 250 536 300 566 370 600 480 608V667Z', filet: 'M247 398h6v146h-6z',
  losange: 'M250 402 264 420 250 438 236 420Z', eclat: 'M250 405 261 420H250Z',
};
const FENETRE_TABLE = {
  droit: 'M30 30H470V276C470 312 456 330 438 346 456 362 470 380 470 416V595H30V416C30 380 44 362 62 346 44 330 30 312 30 276Z',
  ecu: 'M30 30H470V276C470 312 456 330 438 346 456 362 470 380 470 416V523L250 593 30 523V416C30 380 44 362 62 346 44 330 30 312 30 276Z',
};

const canal = (hex, i) => Number.parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
/** Mélange deux couleurs `#rrggbb` ; `part` est la proportion de la première. */
export const meler = (a, b, part) => `#${[0, 1, 2]
  .map((i) => Math.round(canal(a, i) * part + canal(b, i) * (1 - part)).toString(16).padStart(2, '0')).join('')}`;

export function couleursSablier(carte) {
  const presentes = cardColors(carte);
  const couleurs = RPG_ELEMENTS.filter((element) => presentes.includes(element))
    .map((element) => CARD_FRAME_COLORS[element].color);
  return couleurs.length ? [couleurs[0], couleurs.at(-1)] : [REPLI, REPLI];
}

export const degrade = (id, arrets, axe = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${axe}>${arrets
  .map(([place, couleur]) => `<stop offset="${place}" stop-color="${couleur}"/>`).join('')}</linearGradient>`;
const OR = degrade('or', [[0, '#fff0b8'], [0.22, '#d9a648'], [0.5, '#80551d'], [0.74, '#e6bb62'], [1, '#6d4516']], 'x1="0" y1="0" x2="1" y2="1"');
// Une arme est forgée : corps et filets d'acier poli. Le bandeau, la pièce d'or
// et le parchemin gardent leurs couleurs, pour ne pas la croire grisée.
const ACIER = degrade('fond', [[0, '#f2f6f9'], [0.12, '#a9b3bc'], [0.26, '#69737d'], [0.4, '#c9d2d9'], [0.5, '#eef3f6'], [0.62, '#8b96a0'], [0.8, '#4e5862'], [0.92, '#9ea9b3'], [1, '#5d6771']], 'x1="0" y1="0" x2="1" y2="1"');
const ARGENT = degrade('or', [[0, '#ffffff'], [0.25, '#b4bec7'], [0.5, '#57616b'], [0.75, '#dbe2e8'], [1, '#6c7680']], 'x1="0" y1="0" x2="1" y2="1"');
// Une créature mythique, en aperçu et sur le plateau : le métal est poli dans la couleur de
// l'élément. Le chrome se lit à ses reflets : un éclat blanc étroit, puis une
// ligne d'horizon sombre et nette, deux fois sur la diagonale. Une hybride
// passe d'une couleur à l'autre au milieu.
export const refletsChrome = (couleur, debut) => [
  [0, meler(couleur, '#0a0710', 0.7)], [0.05, couleur], [0.085, meler(couleur, '#ffffff', 0.2)], [0.11, '#ffffff'], [0.135, meler(couleur, '#ffffff', 0.45)],
  [0.22, couleur], [0.29, meler(couleur, '#0a0710', 0.62)], [0.31, meler(couleur, '#0a0710', 0.28)],
  [0.34, meler(couleur, '#ffffff', 0.35)], [0.37, meler(couleur, '#ffffff', 0.8)], [0.44, couleur], [0.5, meler(couleur, '#0a0710', 0.7)],
].map(([place, teinte]) => [Number((debut + place).toFixed(3)), teinte]);
const chrome = ([a, b]) => degrade('fond', [...refletsChrome(a, 0), ...refletsChrome(b, 0.5)], 'x1="0" y1="0" x2="1" y2="1"');
const trait = (d, epaisseur, dore) => `<path d="${d}" fill="none" stroke="${NUIT}" stroke-width="${epaisseur + dore}"/><path d="${d}" fill="none" stroke="url(#or)" stroke-width="${dore}"/>`;
export const svg = (contenu, hauteur = 625) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 ${hauteur}" preserveAspectRatio="none">${contenu}</svg>`;

function dessinCarte([a, b], rarete, forme, arme, format, chromee = false) {
  const exterieur = format.exterieur[forme];
  const basse = format.basse[forme];
  return svg(`<defs>${arme ? ARGENT + ACIER : OR + (chromee ? chrome([a, b]) : degrade('fond', [[0, meler(a, '#120d12', 0.66)], [1, meler(b, '#0c090c', 0.36)]], 'x1="0" y1="0" x2="1" y2="1"'))}${degrade('sable', [[0, '#f8e9c4'], [1, '#dfbd80']])}${degrade('nom', [[0, meler(a, '#1b1213', 0.34)], [1, meler(b, '#1b1213', 0.34)]], 'x1="0" y1="0" x2="1" y2="0"')}<clipPath id="bas"><path d="${basse}"/></clipPath></defs>`
    + `<path d="${exterieur}${format.haute}" fill="url(#fond)" fill-rule="evenodd"/>`
    + `<path d="${format.reflet}" fill="${arme ? '#ffffff' : meler(a, '#ffffff', 0.86)}" opacity=".28"/>`
    + trait(exterieur, 6, 8) + trait(format.haute, 6, 5)
    + `<path d="${basse}" fill="url(#sable)"/><g clip-path="url(#bas)" fill="#c08a3e"><path d="${format.dunes}" opacity=".24"/><path d="${format.filet}" opacity=".26"/></g>`
    + trait(basse, 6, 5)
    + `<path d="${format.bandeau}" fill="url(#nom)" stroke="${NUIT}" stroke-width="11"/><path d="${format.bandeau}" fill="none" stroke="url(#or)" stroke-width="5"/>`
    + `<path d="${format.losange}" fill="${rarete}" stroke="#1a0f08" stroke-width="5"/><path d="${format.eclat}" fill="#fff" opacity=".5"/>`, format.hauteur);
}

function dessinTable([a, b], rarete, forme, arme, chromee = false) {
  const exterieur = EXTERIEUR[forme];
  const fenetre = FENETRE_TABLE[forme];
  return svg(`<defs>${arme ? ARGENT + ACIER : OR + (chromee ? chrome([a, b]) : degrade('fond', [[0, a], [1, b]], 'x1="0" y1="0" x2="1" y2="1"'))}</defs>`
    + `<path d="${exterieur}${fenetre}" fill="url(#fond)" fill-rule="evenodd"/>`
    + trait(exterieur, 6, 9) + trait(fenetre, 7, 6)
    + [[34, 1], [466, -1]].map(([x, sens]) => `<path d="M${x} 324 ${x + 13 * sens} 346 ${x} 368 ${x - 13 * sens} 346Z" fill="${rarete}" stroke="#1a0f08" stroke-width="5"/>`).join(''));
}

/** La seule partie colorée du cadre : le reflet qui passe ne touche ni
 * l'illustration, ni le bandeau du nom, ni le parchemin. */
const zoneColoreeTable = (forme) => svg(`<path d="${EXTERIEUR[forme]}${FENETRE_TABLE[forme]}" fill="#fff" fill-rule="evenodd"/>`);
const zoneColoree = (forme, format) => svg(`<mask id="z"><path d="${format.exterieur[forme]}" fill="#fff"/><path d="${format.haute}${format.basse[forme]}${format.bandeau}" stroke="#000" stroke-width="10"/></mask>`
  + `<path d="${format.exterieur[forme]}" fill="#fff" mask="url(#z)"/>`, format.hauteur);

const cache = new Map();
export const enUrl = (dessin) => `url("data:image/svg+xml,${encodeURIComponent(dessin)}")`;
/** Les cadres chromés d'une créature mythique ou d'une Structure avancée, en
 * aperçu (3:4) et sur la table, et les zones où court le reflet. */
export function cadreChrome(carte, { ecu = false } = {}) {
  const couleurs = couleursSablier(carte);
  const forme = ecu ? 'ecu' : 'droit';
  const rarete = RARETES[cardRarityInfo(carte).key] ?? RARETES.commune;
  const cle = ['chrome', ...couleurs, rarete, forme].join('|');
  if (!cache.has(cle)) {
    cache.set(cle, {
      carte: enUrl(dessinCarte(couleurs, rarete, forme, false, CARTE_HAUTE, true)), zone: enUrl(zoneColoree(forme, CARTE_HAUTE)),
      table: enUrl(dessinTable(couleurs, rarete, forme, false, true)), zoneTable: enUrl(zoneColoreeTable(forme)),
    });
  }
  return cache.get(cle);
}
/** Les dessins d'une carte, prêts pour `background-image`. */
export function cadresSablier(carte, { ecu = false } = {}) {
  const couleurs = couleursSablier(carte);
  const rarete = RARETES[cardRarityInfo(carte).key] ?? RARETES.commune;
  const forme = ecu ? 'ecu' : 'droit';
  const arme = carteEstArme(carte);
  const cle = [...couleurs, rarete, forme, arme].join('|');
  if (!cache.has(cle)) {
    cache.set(cle, { carte: enUrl(dessinCarte(couleurs, rarete, forme, arme, CARTE)), haute: enUrl(dessinCarte(couleurs, rarete, forme, arme, CARTE_HAUTE)), table: enUrl(dessinTable(couleurs, rarete, forme, arme)) });
  }
  return cache.get(cle);
}

// L'encadré de sable, en unités du dessin. Le texte se pose entre les deux
// médaillons ; un écu perd une ligne à cause de sa pointe.
const LARGEUR = { stats: 292, seul: 380 };
const HAUTEUR = { droit: 176, ecu: 142 };
const CHASSE = 0.42;
// L'icône devant le titre d'un effet occupe la place de trois lettres.
const ICONE_EFFET = '\u25a0'.repeat(3);
const TITRES_A_ICONE = new Set(['Arrivée', 'Pose', 'Mort', 'Évolue', 'Réponse']);

/** Les retours à la ligne du navigateur : un mot qui dépasse passe à la suivante. */
function nombreDeLignes(mots, parLigne) {
  let lignes = 1;
  let place = 0;
  for (const mot of mots) {
    if (place && place + 1 + mot.length > parLigne) { lignes += 1; place = mot.length; }
    else place += (place ? 1 : 0) + mot.length;
  }
  return lignes;
}

/** Le corps du texte, en centièmes de la largeur de la carte : le plus grand qui tient. */
export function corpsTexte({ motsCles, regles, activation }, { ecu = false, stats = true } = {}) {
  const largeur = stats ? LARGEUR.stats : LARGEUR.seul;
  const hauteur = HAUTEUR[ecu ? 'ecu' : 'droit'];
  const contenu = [{ texte: motsCles }, ...regles, activation ? { titre: 'Réponse', texte: activation.texte } : {}].filter(({ texte }) => texte);
  const aIcone = ({ titre }) => TITRES_A_ICONE.has(titre);
  const lignes = contenu.map((ligne) => `${aIcone(ligne) ? ICONE_EFFET : ''}${ligne.titre ? `${ligne.titre} : ` : ''}${ligne.texte}`.split(' '));
  // Un effet à icône s'écarte des lignes voisines.
  const ecart = contenu.slice(1).reduce((n, ligne, i) => n + (aIcone(ligne) || aIcone(contenu[i]) ? 0.55 : 0.16), 0);
  for (let corps = 31; corps > 16; corps -= 1) {
    const parLigne = Math.floor(largeur / (corps * CHASSE));
    const total = lignes.reduce((n, mots) => n + nombreDeLignes(mots, parLigne), 0);
    if (total * corps * 1.08 + ecart * corps <= hauteur) return corps / 5;
  }
  return 16 / 5;
}

/** Le corps du nom : une seule ligne dans le bandeau, capitales larges comprises. */
export const corpsNom = (nom) => Math.min(31, 440 / (Math.max(1, nom.length) * 0.69)) / 5;
