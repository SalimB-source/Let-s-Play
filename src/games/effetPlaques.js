/**
 * Les pierres d'effets — la plaque d'emblème sur laquelle chaque pictogramme
 * du Sablier vient se poser.
 *
 * La grammaire est celle des emblèmes de héros : plus de trait doré posé à
 * même le texte, mais une **pierre taillée** — fond saturé, anneau en creux,
 * liseré sombre, et le symbole au centre (blanc, sauf l’étoile noire de l’Invocation spéciale).
 * Deux choses s'y lisent d'un coup d'œil, sans lire le mot :
 *
 * - **la forme dit la famille d'action** — le `diamant` pour ce qui frappe et
 *   se déplace (Assaut, Tempo), l'`hexagone` pour ce qui tient et dure
 *   (Garde, Ombre, Flux) ;
 * - **la pierre dit le registre** — braise pour le combat, or pour la garde,
 *   ténèbres pour ce qui ronge, émeraude pour les ressources, azur pour le
 *   tempo.
 *
 * Le dessin vit dans un carré de 32 unités : la pierre occupe les 32, le
 * pictogramme 12 (diamant) à 19 (hexagone) — les formes pointues laissent moins
 * de place au centre, et le trait garde la même épaisseur apparente partout
 * (voir `EPAISSEUR_SYMBOLE`).
 *
 * Rien ici ne dépend de React : la géométrie et le balisage se testent seuls
 * (`tests/rpg-effets-pierres.test.js`) et la page de revue
 * `scripts/effets-pierres-preview.mjs` les assemble sans navigateur.
 */

import { EFFET_ICONE } from './effetIcons.js';

/** Le côté du carré de dessin, en unités de `viewBox`. */
export const PLAQUE_COTE = 32;

/**
 * Les silhouettes, en unités du carré de 32. Toutes sont centrées sur (16, 16)
 * et symétriques : la moitié haute et la moitié basse se découpent donc sur
 * l'horizontale du milieu (voir `moitie`).
 */
export const PLAQUE_FORMES = Object.freeze({
  diamant: Object.freeze([[16, 1.6], [30.4, 16], [16, 30.4], [1.6, 16]]),
  // L'hexagone remplit son carré de plus près que le premier dessin : à 18 px
  // sur une face de carte, une pierre étroite se lisait comme un pois à côté
  // de son pictogramme. Il garde ses pointes haute et basse, mais s'ouvre
  // jusqu'aux bords (28 de large sur 30 de haut, contre 25 sur 28,8).
  hexagone: Object.freeze([[16, 1], [30, 8.5], [30, 23.5], [16, 31], [2, 23.5], [2, 8.5]]),
});

/**
 * Les pierres : `encre` borde, `creux` fait l'anneau, `fond` remplit. `lueur`
 * garde la teinte claire de la famille — les repères taillés ne s'en servent
 * plus depuis que le champ est franc, mais la palette reste complète.
 * Les valeurs sont volontairement sombres sur les bords — la carte du Sablier
 * est elle-même sombre, une pierre doit s'y détacher sans briller comme un
 * néon.
 */
export const PLAQUE_PIERRES = Object.freeze({
  bronze: Object.freeze({ encre: '#24180b', creux: '#523718', fond: '#93662f', lueur: '#d7ac68' }),
  braise: Object.freeze({ encre: '#1b0609', creux: '#5d1116', fond: '#a8282d', lueur: '#ff9c72' }),
  or: Object.freeze({ encre: '#1c1204', creux: '#5d3f13', fond: '#c1922c', lueur: '#ffe6a6' }),
  tenebres: Object.freeze({ encre: '#11061f', creux: '#331356', fond: '#7a3cb2', lueur: '#d9b4ff' }),
  emeraude: Object.freeze({ encre: '#03150f', creux: '#0a3a30', fond: '#1b8873', lueur: '#8ff0d2' }),
  // Un vert profond, distinct de l'émeraude bleutée des ressources.
  venin: Object.freeze({ encre: '#04140d', creux: '#0a3020', fond: '#155b38', lueur: '#79b992' }),
  azur: Object.freeze({ encre: '#05111d', creux: '#132c4a', fond: '#3a72ad', lueur: '#a9dcff' }),
});

/**
 * Les familles : une forme, une pierre. Ajouter un registre d'effets, c'est
 * ajouter une ligne ici — jamais toucher au dessin des pierres.
 */
export const PLAQUE_FAMILLES = Object.freeze({
  assaut: Object.freeze({ forme: 'hexagone', pierre: 'braise', libelle: 'Assaut' }),
  tempo: Object.freeze({ forme: 'hexagone', pierre: 'azur', libelle: 'Tempo' }),
  garde: Object.freeze({ forme: 'hexagone', pierre: 'or', libelle: 'Garde' }),
  ombre: Object.freeze({ forme: 'hexagone', pierre: 'tenebres', libelle: 'Ombre' }),
  flux: Object.freeze({ forme: 'hexagone', pierre: 'emeraude', libelle: 'Flux' }),
});

/**
 * Chaque clé d'`EFFET_ICONE` rejoint une famille. L'ordre de lecture est celui
 * du duel : ce qui frappe, ce qui protège, ce qui ronge, ce qui nourrit, ce
 * qui bouge.
 */
const CLES_PAR_FAMILLE = Object.freeze({
  assaut: Object.freeze([
    'degats', 'debuff', 'coupCritique', 'coupRapide', 'traque', 'traquePirates', 'overkill', 'fauchage',
    'furie', 'honneur', 'abordage', 'prise', 'destruction-cible', 'destruction-totale',
    'destruction-navire', 'destruction-arme', 'destruction-site-legendaire',
  ]),
  garde: Object.freeze([
    'protection', 'protectionSorts', 'protectionSortsContre', 'bouclier', 'bouclier-lumiere',
    'tenacite', 'defenseur', 'blocage', 'aura', 'banniere', 'buff', 'resonance', 'natureSauvage', 'compagnie',
  ]),
  ombre: Object.freeze([
    'malediction', 'poison', 'poisonActif', 'degradation', 'degradationActive', 'volDeVie', 'furtif', 'infiltration', 'exil', 'reanimation', 'renfort-ascension', 'renfort-choisi', 'contresort', 'silence',
    'transfert', 'tribut', 'defausse', 'defausse-adverse', 'defaussePaquet', 'mue-mondiale',
    'empeche-blocage', 'empeche-attaque', 'cale',
  ]),
  flux: Object.freeze([
    'pioche', 'pioche-defausse', 'recherche', 'recherche-deck', 'butin', 'cargaison',
    'manaEngagement', 'regeneration', 'soin', 'soin-creatures', 'recyclage', 'heures', 'jetons', 'lien',
  ]),
  tempo: Object.freeze([
    'rapidite', 'envol', 'esquive', 'clairvoyance', 'contreAttaque', 'reactionTourAdverse', 'retour-main',
    'retour-apres-tours',
  ]),
});

/** La famille d'une clé, `null` quand la clé n'est pas répertoriée. */
export const PLAQUE_FAMILLE_EFFET = Object.freeze(
  Object.entries(CLES_PAR_FAMILLE).reduce((table, [famille, cles]) => {
    for (const cle of cles) table[cle] = famille;
    return table;
  }, {}),
);

/**
 * Le repli quand une clé n'est pas répertoriée (une nouvelle clé d'effet) :
 * c'est le symbole qui décide, jamais une teinte au hasard. Un symbole inconnu
 * tombe sur la garde — l'or, l'encre la plus neutre du jeu.
 */
const FAMILLE_PAR_SYMBOLE = Object.freeze({
  'i-degats': 'assaut',
  'i-coup-critique': 'assaut',
  'i-coup-rapide': 'assaut',
  'i-traque': 'assaut',
  'i-overkill': 'assaut',
  'i-furie': 'assaut',
  'i-abordage': 'assaut',
  'i-honneur': 'assaut',
  'i-protection': 'garde',
  'i-bouclier': 'garde',
  'i-tenacite': 'garde',
  'i-defenseur': 'garde',
  'i-blocage': 'garde',
  'i-aura': 'garde',
  'i-resonance': 'garde',
  'i-malediction': 'ombre',
  'i-poison': 'ombre',
  'i-vol-de-vie': 'ombre',
  'i-furtif': 'ombre',
  'i-infiltration': 'ombre',
  'i-contresort': 'ombre',
  'i-silence': 'ombre',
  'i-transfert': 'ombre',
  'i-defausse': 'ombre',
  'i-reanimation': 'ombre',
  'i-pioche': 'flux',
  'i-paquet': 'flux',
  'i-recherche': 'flux',
  'i-butin': 'flux',
  'i-cargaison': 'flux',
  'i-mana': 'flux',
  'i-soin': 'flux',
  'i-recyclage': 'flux',
  'i-heures': 'flux',
  'i-lien': 'flux',
  'i-rapidite': 'tempo',
  'i-envol': 'tempo',
  'i-clairvoyance': 'tempo',
  'i-esquive': 'tempo',
  'i-contre-attaque': 'tempo',
  'i-invocation-speciale': 'tempo',
  'i-rebond': 'tempo',
  'i-exil': 'ombre',
});

/** Exceptions de couleur par pictogramme : les alias d'un même effet (Bouclier
 * de lumière, Recherche de deck, retour différé…) partagent leur teinte.
 * La famille et les couleurs des autres pierres restent inchangées. */
const PIERRE_SPECIALE_PAR_SYMBOLE = Object.freeze({
  'i-poison': 'venin',
  'i-rapidite': 'braise',
  'i-contre-attaque': 'braise',
  'i-rebond': 'braise',
  'i-vol-de-vie': 'braise',
  'i-exil': 'braise',
  'i-defenseur': 'bronze',
  'i-bouclier': 'tenebres',
  'i-invocation-speciale': 'or',
  'i-recherche': 'azur',
});

/** La taille du symbole dans le carré de 32 : les pointes laissent moins de place. */
const SYMBOLE_PAR_FORME = Object.freeze({ diamant: 16, hexagone: 16 });

/**
 * L'épaisseur du biseau, forme par forme. L'hexagone ouvre largement son champ
 * (70 % de la silhouette) : c'est lui qui porte le plus de couleur. Le diamant,
 * dont les quatre pointes rognent le centre, garde un champ plus resserré —
 * sans quoi le pictogramme déborderait sur son contour.
 */
const BISEAU_PAR_FORME = Object.freeze({
  diamant: Object.freeze({ anneau: 0.92, champ: 0.84 }),
  hexagone: Object.freeze({ anneau: 0.9, champ: 0.8 }),
});

/** Fin liseré doré, même teinte que le losange des armes. */
const OR_CONTOUR = '#d4b57a';
const CONTOUR = 0.8;

/** Trait affiné à 1,75 unité de pierre : les détails restent ouverts sans
 * perdre le contraste blanc sur la pierre de couleur. */
const EPAISSEUR_CIBLE = 1.75;

/** Le halo d'encre qui double le pictogramme : 1 unité de pierre de plus,
 * pour que le blanc se détache aussi des pierres claires (or, sable, azur). */
const CONTOUR_SYMBOLE = 1;

/** L'épaisseur de trait qui garde le même poids apparent, quelle que soit la forme. */
/** L'épaisseur de trait qui garde le même poids apparent, quelle que soit la forme. */
export const EPAISSEUR_SYMBOLE = Object.freeze(
  Object.entries(SYMBOLE_PAR_FORME).reduce((table, [forme, taille]) => {
    // Les symboles sont tracés sur 24 unités ; réduits à `taille`, un trait de
    // 1,75 unités de symbole ne pèse plus que 1,75 × taille / 24 à l'écran —
    // d'où la compensation pour viser `EPAISSEUR_CIBLE` sur la pierre.
    table[forme] = Math.round((EPAISSEUR_CIBLE * 24 / taille) * 100) / 100;
    return table;
  }, {}),
);

/** Le halo sombre du pictogramme, forme par forme — même poids apparent : le
 * trait blanc, plus `CONTOUR_SYMBOLE` unités de pierre de chaque côté. */
export const HALO_SYMBOLE = Object.freeze(
  Object.entries(EPAISSEUR_SYMBOLE).reduce((table, [forme]) => {
    table[forme] = Math.round(((EPAISSEUR_CIBLE + CONTOUR_SYMBOLE) * 24 / SYMBOLE_PAR_FORME[forme]) * 100) / 100;
    return table;
  }, {}),
);

/* ── Une nuance par effet ────────────────────────────────────────────────────
   Le registre donne l'ancre (braise, or, ténèbres, émeraude, azur), mais deux
   effets d'une même famille ne doivent pas se confondre : quinze Assauts tous
   du même rouge ne se reconnaissaient qu'en lisant le pictogramme. Chaque clé
   reçoit donc **sa** nuance, déduite de sa place dans sa famille : la teinte
   pivote de part et d'autre de l'ancre, la lumière monte ou descend d'un cran,
   et la parité décale encore l'un des deux — deux effets voisins diffèrent
   toujours sur les deux axes à la fois. La famille reste lisible (on reste dans
   les rouges, les ors, les verts), chaque effet devient identifiable. */

/** `#rrggbb` → `{ h, s, l }` (h en degrés, s et l en 0–1). */
function versHsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const v = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, v, b);
  const min = Math.min(r, v, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((v - b) / d + (v < b ? 6 : 0)) / 6;
  else if (max === v) h = ((b - r) / d + 2) / 6;
  else h = ((r - v) / d + 4) / 6;
  return { h: h * 360, s, l };
}

const borne = (valeur, min, max) => Math.min(max, Math.max(min, valeur));

/** `{ h, s, l }` → `#rrggbb`. */
function versHex({ h, s, l }) {
  const teinte = ((h % 360) + 360) % 360 / 360;
  const saturation = borne(s, 0, 1);
  const lumiere = borne(l, 0, 1);
  if (saturation === 0) {
    const gris = Math.round(lumiere * 255).toString(16).padStart(2, '0');
    return `#${gris}${gris}${gris}`;
  }
  const q = lumiere < 0.5 ? lumiere * (1 + saturation) : lumiere + saturation - lumiere * saturation;
  const p = 2 * lumiere - q;
  const canal = (t) => {
    const u = ((t % 1) + 1) % 1;
    if (u < 1 / 6) return p + (q - p) * 6 * u;
    if (u < 1 / 2) return q;
    if (u < 2 / 3) return p + (q - p) * (2 / 3 - u) * 6;
    return p;
  };
  const octet = (valeur) => Math.round(borne(valeur, 0, 1) * 255).toString(16).padStart(2, '0');
  return `#${octet(canal(teinte + 1 / 3))}${octet(canal(teinte))}${octet(canal(teinte - 1 / 3))}`;
}

/** Décale une couleur en teinte (degrés) et en lumière (points de %). */
export function decaler(hex, degres, lumiere = 0) {
  const { h, s, l } = versHsl(hex);
  return versHex({ h: h + degres, s, l: l + lumiere / 100 });
}

/** Couleurs fixes des familles, avec les exceptions de couleur demandées. */
export function teinteEffet(cle) {
  const { famille, pierre, symbole } = plaqueEffet(cle);
  if (PIERRE_SPECIALE_PAR_SYMBOLE[symbole]) return PLAQUE_PIERRES[pierre];
  const registre = { assaut: 'braise', tempo: 'azur', garde: 'azur',
    ombre: 'tenebres', flux: 'tenebres' }[famille];
  return PLAQUE_PIERRES[registre] ?? PLAQUE_PIERRES.braise;
}

/**
 * Les teintes des éléments — la pastille de couleur et le disque de coût
 * prennent la même pierre que les effets, en hexagone et en losange.
 */
export const ELEMENT_TEINTES = Object.freeze({
  braise: '#a8282d',
  eau: '#2f6fae',
  sable: '#c1922c',
  neige: '#4f9fc4',
  tenebres: '#6b3fa0',
});

/** La palette d'une plaque nue, à partir d'une couleur de base. */
export function palettePlaque(base) {
  return Object.freeze({
    encre: decaler(base, 0, -34),
    creux: decaler(base, 0, -18),
    fond: base,
    lueur: decaler(base, 0, 22),
  });
}

const arrondi = (nombre) => Math.round(nombre * 100) / 100;

/** Les points d'un polygone, prêts pour l'attribut `points`. */
export const pointsSvg = (points) => points.map(([x, y]) => `${arrondi(x)},${arrondi(y)}`).join(' ');

/** Le même polygone, réduit vers le centre du carré. */
export function reduire(points, facteur, centre = PLAQUE_COTE / 2) {
  return points.map(([x, y]) => [
    centre + (x - centre) * facteur,
    centre + (y - centre) * facteur,
  ]);
}

/**
 * La moitié d'un polygone convexe au-dessus (ou au-dessous) de l'horizontale
 * `y` : c'est la facette claire du dessus et l'ombre du dessous. Les arêtes
 * coupées reçoivent leur point d'intersection, la silhouette reste donc close.
 */
export function moitie(points, { y = PLAQUE_COTE / 2, cote = 'haut' } = {}) {
  const dedans = ([, py]) => (cote === 'haut' ? py <= y : py >= y);
  const moitie = [];
  for (let index = 0; index < points.length; index += 1) {
    const debut = points[index];
    const fin = points[(index + 1) % points.length];
    const debutDedans = dedans(debut);
    if (debutDedans) moitie.push(debut);
    if (debutDedans !== dedans(fin)) {
      const part = (y - debut[1]) / (fin[1] - debut[1]);
      moitie.push([debut[0] + (fin[0] - debut[0]) * part, y]);
    }
  }
  return moitie;
}

/**
 * La pierre d'une clé d'effet : `{ cle, symbole, famille, forme, pierre }`.
 * Accepte une clé du vocabulaire (`butin`) comme un id de symbole (`i-butin`).
 */
export function plaqueEffet(cle) {
  const symbole = cle?.startsWith('i-') ? cle : (EFFET_ICONE[cle] ?? 'i-degats');
  const cleReperee = cle?.startsWith('i-')
    ? Object.keys(EFFET_ICONE).find((candidate) => EFFET_ICONE[candidate] === cle) ?? null
    : cle;
  const famille = PLAQUE_FAMILLE_EFFET[cleReperee] ?? FAMILLE_PAR_SYMBOLE[symbole] ?? 'garde';
  const { forme, pierre } = PLAQUE_FAMILLES[famille];
  // Le même symbole prend la même pierre sur la fiche, la face et dans le
  // journal, même lorsqu'on l'appelle par son id de sprite. Dégradation
  // reprend explicitement le dessin de Poison, mais sur une pierre rouge.
  return { cle: cleReperee, symbole, famille, forme, pierre: ['degradation', 'degradationActive'].includes(cleReperee) ? 'braise' : PIERRE_SPECIALE_PAR_SYMBOLE[symbole] ?? pierre };
}

/**
 * Le contenu d'une pierre, en balisage SVG (sans l'élément `<svg>`).
 *
 * Le fond est volontairement **simple** : la silhouette dorée donne le
 * fin liseré, l'anneau en creux la marche du biseau, et le champ la couleur
 * pleine. Rien d'autre — ni moitié éclaircie, ni ombre basse, ni filet
 * intérieur : à la taille d'une carte (18 à 40 px), ces trois couches se
 * mélangeaient en une tache et salissaient la couleur de l'effet. Une pierre,
 * c'est une silhouette, un ourlet et un champ franc. Le pictogramme vient en
 * dernier, au-dessus de tout.
 *
 * `protectionContre` teinte la pierre de l'élément repoussé (le Sable, sans
 * teinte, garde la pierre de sa famille).
 */
export function pierreEffet(cle, { protectionContre = null } = {}) {
  const plaque = plaqueEffet(cle);
  const silhouette = PLAQUE_FORMES[plaque.forme];
  // Trois couleurs de type ; le pictogramme distingue les effets du même type.
  const pierre = teinteEffet(cle);
  const biseau = BISEAU_PAR_FORME[plaque.forme];
  const anneau = reduire(silhouette, biseau.anneau);
  const champ = reduire(silhouette, biseau.champ);

  const symbole = SYMBOLE_PAR_FORME[plaque.forme];
  const marge = arrondi((PLAQUE_COTE - symbole) / 2);
  // L'étoile noire contraste avec le fond doré de l'Invocation spéciale.
  const couleurSymbole = plaque.symbole === 'i-invocation-speciale' ? '#000000' : '#ffffff';
  return [
    `<polygon points="${pointsSvg(silhouette)}" fill="${OR_CONTOUR}" stroke="${OR_CONTOUR}" stroke-width="${CONTOUR}" stroke-linejoin="round"/>`,
    `<polygon points="${pointsSvg(anneau)}" fill="${pierre.creux}"/>`,
    `<polygon points="${pointsSvg(champ)}" fill="${pierre.fond}"/>`,
    // Le halo d'encre passe avant le symbole : il le sépare du champ
    // quand la pierre est claire, et le fait lire d'un coup d'œil à 16 px.
    `<use href="#${plaque.symbole}" x="${marge}" y="${marge}" width="${symbole}" height="${symbole}" color="${pierre.encre}" fill="none" stroke="${pierre.encre}" stroke-opacity=".55" stroke-width="${HALO_SYMBOLE[plaque.forme]}" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<use href="#${plaque.symbole}" x="${marge}" y="${marge}" width="${symbole}" height="${symbole}" color="${couleurSymbole}" fill="none" stroke="${couleurSymbole}" stroke-width="${EPAISSEUR_SYMBOLE[plaque.forme]}" stroke-linecap="round" stroke-linejoin="round"/>`,
  ].filter(Boolean).join('');
}

/**
 * Une plaque **nue** : la même pierre — silhouette dorée, anneau, champ —
 * mais sans pictogramme. C'est elle qui porte la pastille de couleur (hexagone) et
 * le losange de coût : les trois repères d'une carte se lisent donc dans la
 * même grammaire, à la même taille, et seule la silhouette dit ce qu'on
 * regarde.
 *
 * `bases` : une couleur, ou deux pour un coût hybride — le champ reçoit alors
 * un dégradé diagonal d'une couleur à l'autre.
 */
export function plaqueNue({ forme = 'hexagone', bases = [ELEMENT_TEINTES.braise] } = {}) {
  const silhouette = PLAQUE_FORMES[forme];
  const biseau = BISEAU_PAR_FORME[forme];
  const anneau = reduire(silhouette, biseau.anneau);
  const champ = reduire(silhouette, biseau.champ);
  const couleurs = (bases.length ? bases : [ELEMENT_TEINTES.braise]).slice(0, 2);
  const pierre = palettePlaque(couleurs[0]);
  const idDegrade = `plaque-${couleurs.join('').replace(/#/g, '')}`;
  const champSvg = couleurs.length > 1
    ? `<defs><linearGradient id="${idDegrade}" x1="0" y1="1" x2="1" y2="0">`
      + `<stop offset="0" stop-color="${couleurs[0]}"/>`
      + `<stop offset="1" stop-color="${couleurs[1]}"/>`
      + '</linearGradient></defs>'
      + `<polygon points="${pointsSvg(champ)}" fill="url(#${idDegrade})"/>`
    : `<polygon points="${pointsSvg(champ)}" fill="${pierre.fond}"/>`;
  return [
    `<polygon points="${pointsSvg(silhouette)}" fill="${OR_CONTOUR}" stroke="${OR_CONTOUR}" stroke-width="${CONTOUR}" stroke-linejoin="round"/>`,
    `<polygon points="${pointsSvg(anneau)}" fill="${pierre.creux}"/>`,
    champSvg,
  ].join('');
}

/**
 * La pierre complète, `<svg>` compris — pour un balisage écrit à la main
 * (page de revue, HTML figé). React passe par le même `pierreEffet`.
 */
export function plaqueSvg(cle, { size = 18, classe = '', titre = '', protectionContre = null } = {}) {
  const plaque = plaqueEffet(cle);
  const aria = titre ? ` role="img" aria-label="${titre}"` : ' aria-hidden="true"';
  const classes = `rpg-effet-icone${classe ? ` ${classe}` : ''}`;
  return `<svg class="${classes}" width="${size}" height="${size}" viewBox="0 0 ${PLAQUE_COTE} ${PLAQUE_COTE}" preserveAspectRatio="xMidYMid meet" data-plaque="${plaque.famille}" data-forme="${plaque.forme}" data-pierre="${plaque.pierre}" data-symbole="${plaque.symbole}"${protectionContre ? ` data-protection-contre="${protectionContre}"` : ''}${aria}>${pierreEffet(cle, { protectionContre })}</svg>`;
}
