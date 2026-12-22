import { RPG_DECK_TAILLE } from './rpgDeckFormat.js';
import { RPG_PORTEURS_EQUIPEMENTS } from './rpgPorteursEquipements.js';
import { RPG_DECKS_DEBUTANTS } from './rpgDecksDebutants.js';
import { RPG_EQUIPEMENTS_RETIRES, equipementRetire } from './rpgEquipementsRetires.js';
import { RPG_SITES_LEGENDAIRES } from './rpgSitesLegendaires.js';
import { RPG_STRUCTURES } from './rpgStructures.js';
import { RPG_DRAGONS_CREATURES, RPG_DRAGONS_MAGIES } from './rpgDragons.js';
import { RPG_ASSOCIATIONS_SORTS } from './rpgAssociationsSorts.js';
import { RPG_SORTS_TRANSFERES, sortTransfere } from './rpgSortsTransferes.js';
/**
 * Catalogue de cartes de l’univers « Le Sablier ».
 *
 * Le duel utilise un jeu original de type TCG : les terrains génèrent du mana
 * coloré, les créatures et héros combattent, et les sorcelleries/magies rapides
 * résolvent leurs effets avant de rejoindre le cimetière. Les fiches portent coût,
 * élément, rareté, ligne de type, texte de règle et illustration locale.
 *
 * Les douze decks préconstruits sont partagés avec le MOBA et l’essai mana :
 * mêmes listes bicolores, mêmes synergies. Les decks personnels du joueur
 * et ses cartes de collection sont indépendants de ces préconstruits.
 */

import { RPG_ASCENSION_CARDS } from './rpgAscensionCards.js';
import { RPG_SORTS_INVOCATION } from './rpgSortsInvocation.js';
import { RPG_RENFORTS_FUNEBRES } from './rpgRenfortsFunebres.js';
import { RPG_ASCENSION_SUPPORT_CREATURES, RPG_ASCENSION_SUPPORT_SPELLS } from './rpgAscensionSupports.js';
export { RPG_ASCENSION_CARDS } from './rpgAscensionCards.js';

import { RPG_CORBEAU_CREATURES, RPG_CORBEAU_FIGURES, RPG_CORBEAU_MAGIES } from './rpgCorbeau.js';
import { RPG_SOLEIL_ROUGE_ARMES, RPG_SOLEIL_ROUGE_CREATURES, RPG_SOLEIL_ROUGE_JETONS, RPG_SOLEIL_ROUGE_MAGIES } from './rpgSoleilRouge.js';
import { RPG_TENEBRES_ARMES, RPG_TENEBRES_CREATURES, RPG_TENEBRES_JETONS, RPG_TENEBRES_MAGIES } from './rpgTenebres.js';
import { RPG_GEANTS_ODYSSEE_CREATURES, RPG_GEANTS_ODYSSEE_SET_ID } from './rpgGeantsOdyssee.js';
import {
  RPG_LETTRES_DE_MARQUE_ARMES,
  RPG_LETTRES_DE_MARQUE_CREATURES,
  RPG_LETTRES_DE_MARQUE_JETONS,
  RPG_LETTRES_DE_MARQUE_MAGIES,
} from './rpgLettresDeMarque.js';
import {
  RPG_TOUR_OUBLIEE_ARMES,
  RPG_TOUR_OUBLIEE_CARTES,
  RPG_TOUR_OUBLIEE_CREATURES,
  RPG_TOUR_OUBLIEE_JETONS,
  RPG_TOUR_OUBLIEE_MAGIES,
  estCarteOubliee,
} from './rpgTourOubliee.js';
import { RPG_DECKS_THEMATIQUES } from './rpgDecksThematiques.js';
import { composerDeck } from './rpgDeckComposer.js';
import { RPG_RECETTES_DECKS } from './rpgDeckRecipes.js';

export const CARD_RARITIES = {
  commune: { label: 'Commune', color: '#f1f3f5' },
  inhabituelle: { label: 'Inhabituelle', color: '#4d9aff' },
  rare: { label: 'Rare', color: '#e1b33f' },
  mythique: { label: 'Mythique', color: '#a875ed' },
};

/** Résout aussi l'alias anglais courant sans modifier les raretés du catalogue. */
export function cardRarityInfo(carte) {
  const requestedKey = carte?.rarity === 'uncommon' ? 'inhabituelle' : carte?.rarity;
  const key = Object.hasOwn(CARD_RARITIES, requestedKey) ? requestedKey : 'commune';
  return { key, ...CARD_RARITIES[key] };
}

/**
 * Les cinq éléments du duel, dans l'ordre canonique des couleurs : c'est
 * cet ordre qui nomme les combinaisons bicolores et tricolores, quel que soit
 * l'ordre dans lequel une carte déclare ses couleurs. Braise, Eau et Sable
 * composent Bab El ; la Neige arrive avec le Serment des Neuf Hivers ; les
 * Ténèbres viennent avec La Balance des Heures (banc d'essai sans terrains).
 */
export const RPG_ELEMENTS = ['braise', 'eau', 'sable', 'neige', 'tenebres'];

/** Une carte mythique emblématique par élément, pour illustrer les boosters du
 *  Souk. C'est une vitrine (son art existe dans `public/cards/`), pas un
 *  tirage : chaque rayon montre la même pour son élément, pour donner envie
 *  d'ouvrir le paquet. Les identifiants pointent vers des illustrations
 *  présentes. */
export const MYTHIQUE_VITRINE_PAR_ELEMENT = Object.freeze({
  braise: 'ifrit-des-ergs',
  eau: 'kraken',
  sable: 'salem',
  neige: 'pere-des-corbeaux',
  tenebres: 'la-devoreuse',
});

/**
 * Couleur du cadre : elle suit l'ÉLÉMENT de la carte, jamais sa rareté.
 * Les mythiques mono-élément brillent dans cette couleur ; les hybrides,
 * mythiques comprises, affichent chaque élément sur une portion du cadre.
 *
 * Chaque combinaison a son identité, y compris celles qui n'existent pas
 * encore dans le catalogue : ses couleurs se partagent le cadre en diagonale,
 * sans reflet animé.
 *
 */
export const CARD_FRAME_COLORS = {
  braise: { label: 'Braise', color: '#e0412a' },
  eau: { label: 'Eau', color: '#3f9fe8' },
  sable: { label: 'Sable', color: '#d8bc86' },
  neige: { label: 'Neige', color: '#a9e0f5' },
  tenebres: { label: 'Ténèbres', color: '#4b2e83' },
  'hybride-braise-eau': { label: 'Braise + Eau', color: '#a86ad6' },
  'hybride-braise-sable': { label: 'Braise + Sable', color: '#e2521f' },
  'hybride-braise-neige': { label: 'Braise + Neige', color: '#c98a86' },
  'hybride-braise-tenebres': { label: 'Braise + Ténèbres', color: '#8f3a72' },
  'hybride-eau-sable': { label: 'Eau + Sable', color: '#7fd4c8' },
  'hybride-eau-neige': { label: 'Eau + Neige', color: '#8fd4ef' },
  'hybride-eau-tenebres': { label: 'Eau + Ténèbres', color: '#6f6fd1' },
  'hybride-sable-neige': { label: 'Sable + Neige', color: '#dfeef0' },
  'hybride-sable-tenebres': { label: 'Sable + Ténèbres', color: '#a98cbf' },
  'hybride-neige-tenebres': { label: 'Neige + Ténèbres', color: '#9b8fd6' },
  'hybride-braise-eau-sable': { label: 'Braise + Eau + Sable', color: '#d8b45a' },
  'hybride-braise-eau-neige': { label: 'Braise + Eau + Neige', color: '#c9a6e0' },
  'hybride-braise-eau-tenebres': { label: 'Braise + Eau + Ténèbres', color: '#8a5fb0' },
  'hybride-braise-sable-neige': { label: 'Braise + Sable + Neige', color: '#e8b98a' },
  'hybride-braise-sable-tenebres': { label: 'Braise + Sable + Ténèbres', color: '#a4657e' },
  'hybride-braise-neige-tenebres': { label: 'Braise + Neige + Ténèbres', color: '#9b6f9a' },
  'hybride-eau-sable-neige': { label: 'Eau + Sable + Neige', color: '#a8e2dc' },
  'hybride-eau-sable-tenebres': { label: 'Eau + Sable + Ténèbres', color: '#7fa3b8' },
  'hybride-eau-neige-tenebres': { label: 'Eau + Neige + Ténèbres', color: '#7f8fd4' },
  'hybride-sable-neige-tenebres': { label: 'Sable + Neige + Ténèbres', color: '#a9a3c9' },
  'hybride-braise-eau-sable-neige': { label: 'Braise + Eau + Sable + Neige', color: '#e6d3a4' },
  'hybride-braise-eau-sable-tenebres': { label: 'Braise + Eau + Sable + Ténèbres', color: '#a67fb0' },
  'hybride-braise-eau-neige-tenebres': { label: 'Braise + Eau + Neige + Ténèbres', color: '#8f7fc4' },
  'hybride-braise-sable-neige-tenebres': { label: 'Braise + Sable + Neige + Ténèbres', color: '#b08aa8' },
  'hybride-eau-sable-neige-tenebres': { label: 'Eau + Sable + Neige + Ténèbres', color: '#8fb8c4' },
  'hybride-braise-eau-sable-neige-tenebres': { label: 'Braise + Eau + Sable + Neige + Ténèbres', color: '#bda3c9' },
};

/** Clé de repli : les cinq couleurs, si une combinaison inconnue apparaissait. */
const CARD_FRAME_FALLBACK_KEY = 'hybride-braise-eau-sable-neige-tenebres';

/** Ordre canonique des couleurs : la clé d'une hybride ne dépend pas de l'ordre déclaré. */
const CARD_FRAME_COLOR_ORDER = RPG_ELEMENTS;

/**
 * Une arme pour la présentation et les recherches d'armes : une carte
 * `kind: 'arme'` (le prototype), ou
 * une magie dont l'effet est « arme » (le Sabre maudit). Le moteur garde le
 * Sabre parmi les magies (ciblage, `porteur.armes`) ; la carte, elle, doit
 * porter le même cadre, la même ligne de type et les mêmes stats de porteur
 * que les autres armes.
 */
export function carteEstArme(carte) {
  return carte?.kind === 'arme' || carte?.effet?.type === 'arme';
}

/** Bonus porté par une arme (`{ atk, def }`), ou null si la carte n'est pas une arme. */
export function bonusArme(carte) {
  if (carte?.kind === 'arme') return carte.bonus ?? { atk: 0, def: 0 };
  if (carteEstArme(carte)) return { atk: carte.effet.atk ?? 0, def: carte.effet.def ?? 0 };
  return null;
}

/**
 * ── Le Lien ────────────────────────────────────────────────────────────────
 *
 * Une carte **liée** se joue toujours, à son coût imprimé — mais elle donne
 * plus quand son **ancre** est en jeu : la créature mythique dont elle porte
 * le nom, le masque, la lame ou le serment. Rien n'est jamais perdu quand
 * l'ancre dort au fond du paquet : la carte n'est jamais une carte morte, elle
 * est seulement une carte **ordinaire**.
 *
 * La fiche porte `lien` :
 *   - `ancre`   : l'identifiant de la carte mythique exigée **sur le champ du
 *                 lanceur** (créature, héros ou Site — tout ce qui tient une
 *                 place sur la rangée) ;
 *   - `bonus`   : pour une arme, le bonus de porteur **total** avec le lien
 *                 (`{ atk: 3, def: 1 }` remplace `{ atk: 2, def: 0 }`) ;
 *   - `effet`   : pour un sort, les champs qui **remplacent** ceux de l'effet
 *                 imprimé (`{ amount: 3 }` transforme 2 dégâts en 3) ;
 *   - `remplace` : pour une arme, les déclencheurs qu'il réécrit quand l'ancre
 *                 est là (le Masque du guetteur pioche alors **sans**
 *                 défausser : `{ porteurBlesseSorcier: { defausse: 0, … } }`) ;
 *   - `nominal` : `true` pour un **Lien de nom** — la paire n'ajoute aucun
 *                 chiffre, elle existe déjà par une autre règle. Le drapeau
 *                 est obligatoire pour qu'un Lien sans effet soit un choix
 *                 dit, jamais un bonus oublié ;
 *   - `cible` : une **cible supplémentaire** que le Lien exige (le Poids de
 *                 la Barbe Noire désigne en plus une créature adverse). La
 *                 fiche imprimée garde ses propres cibles ;
 *   - `debuff` : l'effet de malus appliqué à cette cible supplémentaire
 *                 (`{ atk, def }`, permanent comme la Lame de mer) ;
 *   - `donne` : les mots-clés prêtés au porteur d'une arme (le Sabre du
 *                 Berger donne un bouclier). Fusionné avec le `donne` imprimé
 *                 à l'attachement, il ne remplace rien ;
 *   - `porteur` : `true` pour un **Lien de porteur** — l'ancre doit être la
 *                 créature qui tient l'arme (le Sabre maudit ne mord que la
 *                 force entre les mains de la Flamme), et non simplement être
 *                 en jeu.
 *
 * Le Lien est toujours une **différence légère** : un cran, pas un
 * dédoublement. Une carte liée reste la même carte, un peu meilleure.
 *
 * Le texte imprimé dit **la différence seule**, jamais le rappel de l'effet
 * de base : « Avec <ancre> en jeu : <ce qui change>. » — par exemple
 * « Avec la Valkyrie des glaces en jeu : 3 dégâts au lieu de 2. »
 * `tests/rpg-liens.test.js` vérifie que chaque lien a une ancre mythique
 * existante et que son texte la nomme, pour qu'aucune fiche ne dérive de sa
 * mécanique.
 */
export function lienDeCarte(carte) {
  return carte?.lien?.ancre ? carte.lien : null;
}

/**
 * L'ancre est-elle sur le champ ? `cartesEnJeu` accepte des cartes ou des
 * entités.
 *
 * `porteurCarteId` sert aux Liens **de porteur** (`lien.porteur`, le Sabre
 * maudit sur la Flamme originelle) : l'ancre doit alors être la créature qui
 * porte l'arme, et non n'importe qui sur la rangée. Sans ce troisième
 * paramètre — un sort, une arme du prototype — la règle reste « l'ancre est
 * en jeu ».
 */
export function lienSatisfait(carte, cartesEnJeu = [], porteurCarteId = null) {
  const lien = lienDeCarte(carte);
  if (!lien) return false;
  if (lien.porteur) return Boolean(porteurCarteId) && porteurCarteId === lien.ancre;
  return (cartesEnJeu ?? []).some((entree) => {
    const id = typeof entree === 'string' ? entree : (entree?.carteId ?? entree?.id);
    if (id !== lien.ancre) return false;
    // Une entité à 0 PV est déjà morte : elle ne tient plus sa place. Un
    // identifiant nu (une carte, pas un état) n'a pas de PV et compte.
    if (entree && typeof entree === 'object' && Number(entree.pv) <= 0) return false;
    return true;
  });
}

/** L'effet d'un sort, renforcé par son lien quand l'ancre est en jeu. */
export function effetLie(carte, actif = false) {
  const effet = carte?.effet ?? null;
  if (!effet || !actif) return effet;
  const renfort = lienDeCarte(carte)?.effet;
  return renfort ? { ...effet, ...renfort } : effet;
}

/** Le bonus de porteur **total** d'une arme — celui du lien remplace l'imprimé. */
export function bonusArmeLie(carte, actif = false) {
  const base = carte?.bonus ?? (carteEstArme(carte)
    ? { atk: carte.effet?.atk ?? 0, def: carte.effet?.def ?? 0 }
    : { atk: 0, def: 0 });
  const renfort = lienDeCarte(carte)?.bonus;
  if (!actif || !renfort) return { atk: base.atk ?? 0, def: base.def ?? 0 };
  return { atk: renfort.atk ?? base.atk ?? 0, def: renfort.def ?? base.def ?? 0 };
}

/**
 * La carte telle que le moteur doit la lire **à cet instant** : une arme dont
 * l'ancre est en jeu rend sa fiche imprimée avec les déclencheurs réécrits par
 * `lien.remplace` (le Masque du guetteur pioche sans défausser). Renvoie la
 * fiche elle-même quand le Lien est muet, pour ne pas allouer inutilement
 * dans les chemins de combat.
 */
export function carteLiee(carte, actif = false) {
  const renfort = lienDeCarte(carte)?.remplace;
  if (!actif || !renfort) return carte;
  return { ...carte, ...renfort };
}

/** Un nombre signé pour l'affichage d'un changement de statistique :
 *  « +2 », « -2 », « 0 » — jamais « +-2 ». */
export function signeStat(valeur = 0) {
  const nombre = Number.isFinite(Number(valeur)) ? Number(valeur) : 0;
  return nombre > 0 ? `+${nombre}` : `${nombre}`;
}

/**
 * La modification d'attaque et de défense qu'une carte inflige à sa cible
 * (`{ atk, def }`), ou `null` quand elle n'en inflige aucune.
 *
 * C'est ce que la face d'une carte doit montrer pour qu'on lise son effet
 * d'un coup d'œil, comme les armes affichent le bonus de leur porteur : la
 * **Lame de mer** écrit `-2/-2`, l'**Embuscade** `-2/-2` sur toute la table
 * adverse, la vipère de verre `-2/0`, le Serment de la forge `+2/+1`. Sans
 * ce calcul, ces nombres ne vivaient que dans la ligne de règle — et les
 * faces de cartes n'impriment pas la règle.
 *
 * Les armes sont exclues : elles ont déjà leur bonus de porteur (`bonusArme`),
 * et les répéter ferait lire deux fois le même chiffre.
 */
export function modificationStats(carte) {
  if (!carte || carteEstArme(carte)) return null;
  const source = carte.effet ?? carte.arrivee ?? null;
  if (!source || !['buff', 'debuff'].includes(source.type)) return null;
  const atk = Number(source.atk) || 0;
  const def = Number(source.def) || 0;
  if (!atk && !def) return null;
  return { atk, def };
}

/** « -2/-2 », « +1/+1 » : la modification telle qu'elle s'écrit sur la carte. */
export function libelleModificationStats(carte) {
  const modif = modificationStats(carte);
  if (!modif) return null;
  return `${signeStat(modif.atk)}/${signeStat(modif.def)}`;
}

/**
 * Les deux familles de sorts, et leur signature visuelle.
 *
 * Le duel distingue la **Magie Rapide** — jouable en réponse, pendant le tour
 * adverse — de la **Sorcellerie**, qui attend son propre tour. Le mot était
 * déjà écrit sur la face (`cardTypeLine`), mais il ne se lisait que là : le
 * cadre, lui, ne dit que l'élément — une Braise rapide et un Djinn de Braise
 * portent le même anneau rouge — et au doigt les faces de jeu n'ont plus de
 * cadre du tout. Un sort ne se distinguait donc d'une créature ou d'un terrain
 * qu'en lisant la ligne de type, écrite en 6 px.
 *
 * Chaque famille garde ici sa teinte et son encre de référence pour le socle,
 * la ligne de type et le halo de jouabilité (voir `rpgSortSignature.jsx` et le
 * bloc « Les familles de sorts » de `rpg-battle.css`). Le sceau reprend la
 * teinte de sa famille avec une encre contrastée, et la distingue aussi par sa
 * forme et son sigle : losange et éclair jaunes pour la Magie Rapide, cercle
 * et étincelle violets pour la Sorcellerie. Il ne suit jamais l'élément de la
 * carte, y compris lorsqu'elle est hybride.
 */
export const RPG_SORT_FAMILIES = {
  rapide: { key: 'rapide', label: 'Magie Rapide', teinte: '#ffd619', encre: '#ffe9a0' },
  sorcellerie: { key: 'sorcellerie', label: 'Sorcellerie', teinte: '#b39ae0', encre: '#ece3ff' },
};

/**
 * La famille de sort d'une carte : `'rapide'`, `'sorcellerie'`, ou `null` pour
 * tout ce qui n'est pas un sort — créature, héros, terrain, et arme. Le Sabre
 * maudit est une magie pour le moteur, mais sa carte se présente comme une
 * arme : elle garde le cadre ordinaire de son élément et ne porte pas la
 * signature des sorts.
 */
export function magieFamille(carte) {
  if (carte?.kind !== 'magie' || carteEstArme(carte)) return null;
  return carte.instant ? 'rapide' : 'sorcellerie';
}

/** Le libellé, la teinte et l'encre de la famille de sort, ou `null` hors sort. */
export function magieFamilleInfo(carte) {
  const key = magieFamille(carte);
  return key ? { ...RPG_SORT_FAMILIES[key] } : null;
}

/** Répertoire des anciens motifs, conservé pour les descriptions. */
export const RPG_CARD_MOTIFS = {
  losange: { key: 'losange', label: 'Magie Rapide', motif: 'le losange taillé de la Magie Rapide' },
  etincelle: { key: 'etincelle', label: 'Sorcellerie', motif: 'l’étincelle de la Sorcellerie' },
  terrain: { key: 'terrain', label: 'Terrain', motif: 'les strates des assises' },
};

/** Les équipements portent la résille commune ; les autres n'ont pas de cadre. */
export function motifCarte() {
  return null;
}

/** Le libellé et le dessin du motif d'une carte, ou `null` pour un type sans motif. */
export function motifInfo(carte) {
  const key = motifCarte(carte);
  return key ? { ...RPG_CARD_MOTIFS[key] } : null;
}

/** La classe de motif d'une carte — le dessin gravé dans son cadre. */
export function cardMotifClass(carte) {
  const key = motifCarte(carte);
  return key ? `rpg-card--motif-${key}` : '';
}

/** Clé et couleur de cadre d'une carte : élément seul, ou combinaison multicolore. */
export function cardFrameInfo(carte) {
  const colors = cardColors(carte).slice().sort(
    (a, b) => CARD_FRAME_COLOR_ORDER.indexOf(a) - CARD_FRAME_COLOR_ORDER.indexOf(b),
  );
  const key = colors.length > 1
    ? `hybride-${colors.join('-')}`
    : (Object.hasOwn(CARD_FRAME_COLORS, colors[0]) ? colors[0] : 'sable');
  const known = Object.hasOwn(CARD_FRAME_COLORS, key) ? key : CARD_FRAME_FALLBACK_KEY;
  return { key: known, ...CARD_FRAME_COLORS[known] };
}

/** Les mythiques conservent leur couleur de cadre et leur motif propre. */
export function cardHasMythicFrame(carte) {
  return cardRarityInfo(carte).key === 'mythique';
}

/** Seuls les cadres mythiques mono-élément brillent : une hybride garde sa diagonale fixe. */
export function cardHasShinyFrame(carte) {
  return cardHasMythicFrame(carte) && !cardFrameInfo(carte).key.startsWith('hybride-');
}

/** Couleur du cadre : l'élément ou la combinaison, quelle que soit la rareté. */
export function cardFrameColor(carte) {
  return cardFrameInfo(carte).color;
}

/** Seuls les équipements portent un cadre, y compris les armes classées magie. */
export function carteEstCadree(carte) {
  return carteEstArme(carte) || carte?.kind === 'armure';
}

/** Classes de cadre des équipements ; la rareté reste indépendante. */
export function cardFrameClass(carte) {
  const classes = [];
  const sansCadre = !carteEstCadree(carte);
  if (!sansCadre) {
    classes.push(`rpg-card--frame-${cardFrameInfo(carte).key}`);
    if (cardHasShinyFrame(carte)) classes.push('rpg-card--frame-brillant');
  }
  // Le marqueur mythique sert aussi aux effets sur l'illustration : il reste
  // indépendant du cadre, réservé aux équipements.
  if (cardHasMythicFrame(carte)) classes.push('rpg-card--mythique');
  return classes.join(' ');
}

export const CARD_KIND_LABELS = {
  physique: 'Attaque',
  magie: 'Sort',
  soin: 'Soin',
  statut: 'Utilité',
  site: 'Site',
};

/**
 * Les créatures du duel — façon Magic : un coût en sable, ⚔ l'attaque,
 * 🛡 la défense, et parfois une capacité À L'ARRIVÉE ou QUAND ELLES
 * MEURENT. Set jouable : créatures, héros, terrains et sorts composent les decks.
 */
const RPG_CREATURE_CARDS_BASE = [
  {
    id: 'profanatrice-des-sanctuaires', name: 'Profanatrice des sanctuaires', art: 'profanatrice-des-sanctuaires',
    element: 'tenebres', cost: 3, atk: 2, def: 3, rarity: 'inhabituelle',
    typeLine: 'Créature — Humaine · Occultiste',
    activation: { nom: 'Profanation', cible: 'creature-adverse',
      effet: { type: 'destruction-site-legendaire', cible: 'site-legendaire', adversaireSeulement: true } },
    text: 'Effet activé — Détruisez un Site légendaire adverse, même avant son éveil, à partir de votre prochain tour et à la place de l’attaque. Recharge pendant deux tours de son camp.',
    flavor: 'Elle ne prie pas devant les sanctuaires. Elle écoute où la pierre cède.',
  },
  {
    id: 'demolisseur-des-reliques', name: 'Démolisseur des reliques', art: 'demolisseur-des-reliques',
    element: 'braise', cost: 4, atk: 3, def: 4, rarity: 'inhabituelle',
    typeLine: 'Créature — Humain · Guerrier',
    activation: { nom: 'Abattre le monument', cible: 'creature-adverse',
      effet: { type: 'destruction-site-legendaire', cible: 'site-legendaire', adversaireSeulement: true } },
    text: 'Effet activé — Détruisez un Site légendaire adverse, même avant son éveil, à partir de votre prochain tour et à la place de l’attaque. Recharge pendant deux tours de son camp.',
    flavor: 'Ce que les rois élèvent pour l’éternité, il le réduit à une seule nuit.',
  },
  ...RPG_ASCENSION_SUPPORT_CREATURES,
  ...RPG_RENFORTS_FUNEBRES,
  // Tireurs à distance, sans Défenseur : ils peuvent maintenant attaquer normalement.
  {
    id: 'archere-des-remparts-d-ocre', name: 'Archère des remparts d’ocre',
    element: 'sable', cost: 3, atk: 2, def: 4, rarity: 'commune',
    typeLine: 'Créature — Humaine · Archère',
    distance: true,
    activation: { nom: 'Tir des remparts', cible: 'creature-adverse', effet: { type: 'degats', amount: 2, cible: 'creature', adversaireSeulement: true, distanceSeulement: true, etourdissement: true } },
    text: 'À distance.',
    flavor: 'Depuis les tours d’ocre, aucune approche ne lui échappe.',
  },
  {
    id: 'vigie-des-glaces', name: 'Vigie des glaces',
    element: 'neige', cost: 4, atk: 3, def: 4, rarity: 'inhabituelle',
    typeLine: 'Créature — Humaine · Viking · Arbalétrière',
    distance: true,
    clairvoyance: true,
    text: 'À distance. Clairvoyance — Peut voir et viser les créatures infiltrées.',
    flavor: 'Dans le silence du col, le déclic de son arbalète suffit.',
  },
  {
    id: 'harponneur-des-digues', name: 'Harponneur des digues',
    element: 'eau', cost: 3, atk: 2, def: 3, rarity: 'commune',
    typeLine: 'Créature — Humain · Gardien',
    distance: true,
    arrivee: { type: 'soin', amount: 2 },
    text: 'À distance. À son arrivée : vous récupérez 2 PV.',
    flavor: 'La vague repousse les navires ; son harpon retient les intrus.',
  },
  {
    id: 'veilleuse-des-cendres', name: 'Veilleuse des cendres',
    element: 'braise', cost: 3, atk: 3, def: 1, rarity: 'inhabituelle',
    typeLine: 'Créature — Humaine · Éclaireuse',
    infiltration: true, coupCritique: { chance: 0.08, fois: 2 },
    text: 'Infiltration — Seules les créatures avec Infiltration ou Clairvoyance peuvent la viser en combat ; elle ignore les Défenseurs et frappe sans riposte, sauf face à Clairvoyance. Coup critique — 8 % de chances de doubler les dégâts de son attaque ; contre une créature déjà blessée, le coup critique est garanti.',
    flavor: 'Quand la fumée retombe, elle est déjà passée.',
  },
  {
    id: 'traqueur-des-dunes-muettes', name: 'Traqueur des dunes muettes',
    element: 'sable', cost: 2, atk: 1, def: 2, rarity: 'inhabituelle',
    typeLine: 'Créature — Humain · Éclaireur',
    infiltration: true, butin: true,
    text: 'Infiltration — Seules les créatures avec Infiltration ou Clairvoyance peuvent le viser en combat ; il ignore les Défenseurs et frappe sans riposte, sauf face à Clairvoyance. Butin — Quand il touche directement l’adversaire, son contrôleur gagne 1 or.',
    flavor: 'Le vent efface ses traces avant que la garde ne les voie.',
  },
  {
    id: 'ombre-des-hauts-fonds', name: 'Ombre des hauts-fonds',
    activation: { nom: 'Veille des hauts-fonds', cible: 'aucune', effet: { type: 'contresort', cible: 'sort' } },
    element: 'eau', cost: 3, atk: 2, def: 3, rarity: 'inhabituelle',
    typeLine: 'Créature — Éclaireur des abysses',
    infiltration: true, arrivee: { type: 'pioche', amount: 1 },
    text: 'Infiltration — Seules les créatures avec Infiltration ou Clairvoyance peuvent le viser en combat ; il ignore les Défenseurs et frappe sans riposte, sauf face à Clairvoyance. Quand il arrive : piochez une carte.',
    flavor: 'Le ressac couvre le bruit de ses pas.',
  },
  {
    id: 'gardien-de-la-porte-ardente', name: 'Gardien de la porte ardente',
    activation: { nom: 'Brise-lame', cible: 'creature', effet: { type: 'destruction-arme', cible: 'creature', pioche: 1 } },
    element: 'braise', cost: 3, atk: 2, def: 4, rarity: 'inhabituelle',
    typeLine: 'Créature — Humain · Gardien', defenseur: true,
    riposteAttaque: 1,
    contreAttaque: true,
    text: 'Défenseur. Quand une créature adverse l’attaque, il lui inflige 1 dégât en même temps que les blessures de combat, même si cette attaque le détruit. Contre-attaque — Elle riposte aux attaques à distance, à l’Attaque ciblée et aux effets de créature adverses sur leur source ; si la source de l’effet a quitté le jeu, elle frappe le sorcier adverse. Elle riposte même si elle esquive ou est détruite.',
    flavor: 'Derrière lui, le brasier veille sur les derniers vivants.',
  },
  {
    id: 'gardienne-des-portes-de-sable', name: 'Gardienne des portes de sable',
    activation: { nom: 'Sable étourdissant', cible: 'creature', effet: { type: 'degats', amount: 1, cible: 'creature', adversaireSeulement: true, atteintFond: true, etourdissement: true } },
    element: 'sable', cost: 2, atk: 1, def: 3, rarity: 'commune',
    typeLine: 'Créature — Humaine · Gardienne', defenseur: true,
    text: 'Défenseur.',
    flavor: 'La tempête tombe ; son bouclier demeure.',
  },
  {
    id: 'chercheuse-des-armes-ensevelies', name: 'Chercheuse des armes ensevelies',
    activation: { nom: 'Mémoire de l’armurerie', cible: 'creature-amie', sortAssocie: 'memoire-de-l-armurerie', effet: { type: 'equiper-cimetiere', cible: 'creature-amie' } },
    element: 'sable', colors: ['sable', 'braise'], colorCost: { sable: 1, braise: 1 },
    cost: 3, atk: 2, def: 2, rarity: 'inhabituelle',
    typeLine: 'Créature — Humaine · Éclaireuse',
    arrivee: { type: 'recherche-deck', typeCarte: 'arme' },
    text: 'Quand elle arrive : cherchez une carte Arme au hasard dans votre deck et ajoutez-la à votre main.',
    flavor: 'Sous le sable et les cendres, elle retrouve les lames oubliées.',
  },
  {
    id: 'vampire-des-braises', name: 'Vampire des braises', element: 'braise',
    activation: { nom: 'Trait de braise', cible: 'creature', effet: { type: 'degats', amount: 3, cible: 'creature' } },
    cost: 3, atk: 2, def: 2, rarity: 'inhabituelle', typeLine: 'Créature — Humain et Vampire',
    combat: { type: 'degats-creature-combattue', amount: 1, quand: ['attaque-bloquee', 'blocage'] },
    text: 'Quand elle est bloquée, elle inflige 1 dégât à chaque créature qui la bloque avant les blessures de combat. Quand elle bloque une créature, elle lui inflige aussi 1 dégât avant les blessures de combat.',
    flavor: 'La première étincelle précède toujours sa lame.',
  },
  {
    id: 'novice-des-cendres', name: 'Novice des cendres',
    element: 'braise', cost: 1, atk: 1, def: 1, rarity: 'commune',
    typeLine: 'Créature — Humain et Vampire', art: 'novice-des-cendres',
    volDeVie: true,
    text: 'Vol de vie — Quand il inflige des dégâts, son contrôleur gagne la moitié de ces dégâts en points de vie, arrondie à l’entier supérieur.',
    flavor: 'Une lanterne suffit à cacher ses crocs.',
  },
  {
    id: 'chasseuse-de-braise', name: 'Chasseuse de braise',
    element: 'braise', cost: 2, atk: 2, def: 2, rarity: 'inhabituelle',
    typeLine: 'Créature — Humaine et Vampire', art: 'chasseuse-de-braise',
    volDeVie: true,
    text: 'Vol de vie — Quand elle inflige des dégâts, son contrôleur gagne la moitié de ces dégâts en points de vie, arrondie à l’entier supérieur.',
    flavor: 'Elle suit les braises jusqu’au dernier souffle.',
  },
  {
    id: 'messagere-des-cendres', rapidite: true, name: 'Messagère des cendres',
    element: 'braise', cost: 1, atk: 1, def: 1, rarity: 'commune',
    typeLine: 'Créature — Humaine et Vampire', art: 'messagere-des-cendres',
    text: 'Rapidité.',
    flavor: 'Elle court plus vite que la fumée ne monte.',
  },
  {
    id: 'garde-du-voile', name: 'Garde du voile',
    activation: { nom: 'Écueil', cible: 'aucune', effet: { type: 'contresort', cible: 'creature' } },
    element: 'tenebres', cost: 3, atk: 0, def: 3, rarity: 'commune',
    typeLine: 'Créature — Humain et Vampire', art: 'garde-du-voile',
    defenseur: true,
    text: 'Défenseur — Ne peut pas attaquer ; les créatures adverses doivent le viser en priorité si elles le peuvent.',
    flavor: 'Derrière lui, même les ombres peuvent dormir.',
  },
  {
    id: 'rodeuse-des-tombes', name: 'Rôdeuse des tombes',
    activation: { nom: 'Pillage des tombes', cible: 'aucune', effet: { type: 'buff', cible: 'porteur', atk: 2, def: 0, infiltration: true, tours: 1, jusquaFinProchainTour: true } },
    element: 'tenebres', cost: 2, atk: 2, def: 1, rarity: 'inhabituelle',
    typeLine: 'Créature — Humaine et Vampire', art: 'rodeuse-des-tombes',
    infiltration: true,
    text: 'Infiltration — Invisible aux attaques sauf pour Infiltration ou Clairvoyance ; ignore les Défenseurs et frappe sans riposte, sauf face à Clairvoyance.',
    flavor: 'Elle traverse les mausolées sans éveiller un seul mort.',
  },
  {
    id: 'sentinelle-du-brasier', name: 'Sentinelle du brasier',
    activation: { nom: 'Veille du brasier', cible: 'aucune', effet: { type: 'contresort', cible: 'effet-creature' } },
    element: 'braise', cost: 2, atk: 1, def: 3, rarity: 'inhabituelle',
    typeLine: 'Créature — Humaine et Vampire', art: 'sentinelle-du-brasier',
    defenseur: true, volDeVie: true,
    text: 'Défenseur. Vol de vie.',
    flavor: 'Son feu protège aussi ceux qu’elle ne connaît pas.',
  },
  {
    id: 'voileuse-des-abysses', name: 'Voileuse des abysses',
    element: 'eau', cost: 2, atk: 0, def: 3, rarity: 'inhabituelle',
    typeLine: 'Créature — Esprit', art: 'voileuse-des-abysses',
    infiltration: true,
    activation: { nom: 'Silence des profondeurs', cible: 'aucune',
      effet: { type: 'contresort', cible: 'sort-ou-activation' } },
    text: 'Infiltration — Invisible aux attaques sauf pour Infiltration ou Clairvoyance ; ignore les Défenseurs et frappe sans riposte, sauf face à Clairvoyance.',
    flavor: 'Sous son voile, même les incantations retiennent leur souffle.',
  },
  {
    id: 'guetteuse-des-marees', distance: true, name: 'Guetteuse des marées', element: 'eau',
    // Effet activé — Parade de verre : un bouclier sur une alliée choisie, puis deux tours de recharge.
    activation: { nom: 'Parade de verre', cible: 'creature-amie', effet: { type: 'bouclier', amount: 1, cible: 'creature-amie' } },
    cost: 2, atk: 2, def: 2, rarity: 'inhabituelle', typeLine: 'Créature — Gardienne',
    arrivee: { type: 'exil-temporaire', cible: 'creature-amie', choisirCible: true },
    text: 'À son arrivée : retirez une autre créature alliée de la partie. Elle revient en jeu à la fin du tour.',
    flavor: 'La marée reprend ce qu’elle protège.',
  },
  {
    id: 'rempart-des-sables-eternels', name: 'Le Rempart des sables éternels',
    element: 'sable', cost: 4, atk: 3, def: 5, rarity: 'mythique',
    typeLine: 'Créature légendaire — Géant · Gardien',
    defenseur: true,
    activation: { nom: 'Rupture du rempart', niveauMinimum: 3, cible: 'aucune',
      defenseFinale: 1, perdBouclier: true,
      effet: { type: 'degats', cible: 'toutes-creatures', amount: 3, zoneAttaqueSource: true, exclutSites: true } },
    art: 'rempart-des-sables-eternels-niveau-1',
    evolution: { niveaux: [
      { atk: 3, def: 5, art: 'rempart-des-sables-eternels-niveau-1', defenseur: true },
      { atk: 4, def: 5, art: 'rempart-des-sables-eternels-niveau-2', defenseur: true,
        effetEvolution: { type: 'bouclier', cible: 'soi', amount: 1 } },
      { atk: 5, def: 6, art: 'rempart-des-sables-eternels', defenseur: true,
        effetEvolution: { type: 'buff', cible: 'creatures-alliees', bouclier: 1, inclutSource: true, ignoreProtectionAlliee: true, toutesVoies: true } },
    ] },
    text: 'Évolution — Au début de chacun de vos tours, gagne un niveau, jusqu’au niveau 3. Défenseur à tous les niveaux : ne peut pas attaquer. N1 : 3/5. N2 : 4/5 ; en atteignant ce niveau, reçoit un Bouclier. N3 : 5/6 ; en atteignant ce niveau, chacune de vos créatures, lui compris, reçoit un Bouclier, y compris dans les autres voies en Conquête. Ces effets ne se déclenchent qu’une fois par niveau atteint, pas à l’arrivée ni aux tours suivants au niveau 3. Les Boucliers ne se cumulent pas. N3 — Rupture du rempart : passe à 1 DEF (actuelle et maximale), perd son Bouclier, puis inflige 3 dégâts à chaque créature adverse dans sa zone d’attaque. Recharge pendant deux tours de son camp. Conserve Défenseur.',
    flavor: 'Tant que le rempart tient, la cité ne tombera pas.',
  },
  {
    id: 'sentinelle-des-sables', name: 'Sentinelle des sables',
    activation: { nom: 'Défi des sables', niveauMinimum: 3, cible: 'creature-adverse', effet: { type: 'combat', cible: 'creature', adversaireSeulement: true, zoneAttaque: true, atteintFond: true, bonusAvantCombat: { atk: 2, def: 2 } } },
    element: 'sable', colors: ['sable', 'tenebres'], colorCost: { sable: 1, tenebres: 1 },
    cost: 4, atk: 3, def: 2, rarity: 'inhabituelle',
    typeLine: 'Créature — Humain et Vampire',
    art: 'sentinelle-des-sables',
    evolution: { niveaux: [
      { atk: 3, def: 2, art: 'sentinelle-des-sables' },
      { atk: 4, def: 3, art: 'sentinelle-des-sables-niveau-2', contreAttaque: true },
      { atk: 5, def: 4, art: 'sentinelle-des-sables-niveau-3', contreAttaque: true },
    ] },
    text: 'Évolution — Au début de chacun de vos tours, gagne un niveau, jusqu’au niveau 3. N1 : 3/2, sans capacité activée. N2 : 4/3, gagne Contre-attaque. N3 : 5/4, conserve Contre-attaque et débloque Défi des sables : à la place de son attaque, gagne définitivement +2/+2, puis affronte une créature adverse ciblée dans sa zone d’attaque, même À distance derrière le front dans sa colonne. Chacune inflige à l’autre des dégâts égaux à son attaque. Recharge pendant deux tours de son camp. En Conquête, la cible doit être dans la même colonne physique.',
    flavor: 'Le désert attend que ses ennemis avancent.',
  },
  ...RPG_SOLEIL_ROUGE_CREATURES,
  ...RPG_TENEBRES_CREATURES,
  ...RPG_DRAGONS_CREATURES,
  ...RPG_PORTEURS_EQUIPEMENTS,
  // Le Chant des Géants : cycle de géants et gardien en armure Sable / Ténèbres.
  ...RPG_GEANTS_ODYSSEE_CREATURES,
  ...RPG_LETTRES_DE_MARQUE_CREATURES,
  ...RPG_SITES_LEGENDAIRES,
  ...RPG_STRUCTURES,
  {
    id: 'fennec-des-decombres', rapidite: true,
    name: 'Fennec des décombres',
    element: 'sable',
    cost: 2,
    atk: 3,
    def: 1,
    rarity: 'inhabituelle',
    typeLine: 'Créature — Fennec',
    butin: true, text: 'Rapidité. Butin — Quand cette créature touche directement l’adversaire, son contrôleur gagne 1 or.',
    flavor: 'Les éclats sifflent ; le Fennec a déjà choisi son prochain pas.',
  },
  // Trois petites bêtes du désert : une menace rapide, une carte à récupérer
  // et un poison qui persiste. Chacune coûte deux manas de Sable et possède son art.
  {
    id: 'gerboise-des-ruines', rapidite: true, name: 'Gerboise des ruines',
    element: 'sable', cost: 2, atk: 1, def: 1, rarity: 'commune',
    typeLine: 'Créature — Gerboise', art: 'gerboise-des-ruines',
    text: 'Rapidité.',
    flavor: 'Entre deux pierres, elle a déjà pris trois longueurs d’avance.',
  },
  {
    id: 'scarabee-des-sceaux', name: 'Scarabée des sceaux',
    element: 'sable', cost: 2, atk: 1, def: 1, rarity: 'inhabituelle',
    typeLine: 'Créature — Scarabée', art: 'scarabee-des-sceaux',
    destruction: { type: 'gain-or', amount: 1, pioche: 1 },
    text: 'Quand le Scarabée meurt : gagnez une pièce d’or et piochez une carte.',
    flavor: 'Il emporte la trace de ceux que le désert a effacés.',
  },
  {
    id: 'scorpion-du-seuil', name: 'Scorpion du seuil',
    element: 'sable', cost: 2, atk: 1, def: 2, rarity: 'inhabituelle',
    typeLine: 'Créature — Scorpion', art: 'scorpion-du-seuil',
    poison: { degats: 1, tours: 2 },
    text: 'Poison — Quand le Scorpion blesse une créature, elle perd 1 PV au début de chacun de ses deux prochains tours ; une nouvelle blessure renouvelle la durée sans cumuler les dégâts.',
    flavor: 'La piqûre est brève ; le désert prend son temps.',
  },
  {
    id: 'manticore-des-dunes', name: 'Manticore des dunes',
    element: 'sable', cost: 6, atk: 3, def: 6, rarity: 'rare',
    typeLine: 'Créature — Manticore', art: 'manticore-des-dunes',
    defenseur: true,
    poison: { degats: 1, tours: 2 },
    text: 'Défenseur. Poison — Quand la Manticore blesse une créature, la victime perd 1 PV au début de chacun de ses deux prochains tours ; une nouvelle blessure renouvelle la durée sans cumuler les dégâts.',
    flavor: 'Sous la pierre, son dard attend que le sable cesse de bouger.',
  },
  {
    id: 'chien-du-guet',
    name: 'Chien du guet',
    element: 'sable',
    cost: 2,
    atk: 2,
    def: 2,
    rarity: 'commune',
    typeLine: 'Créature — Chien', butin: true, text: 'Butin — Quand cette créature touche directement l’adversaire, son contrôleur gagne 1 or.',
    flavor: 'Il n’aboie pas. Il compte.',
  },
  {
    id: 'porteuse-de-cruches',
    activation: { nom: 'Haut-fond', cible: 'creature', effet: { type: 'debuff', atk: -1, def: -2, tours: 1 } },
    name: 'Porteuse de cruches',
    element: 'eau',
    cost: 2,
    atk: 0,
    def: 3,
    rarity: 'commune',
    typeLine: 'Créature — Habitante',
    arrivee: { type: 'soin', amount: 3 },
    text: 'Quand la Porteuse arrive : vous récupérez 3 points de vie.',
    flavor: 'Deux cruches pleines, une pour la soif, une pour la plaie.',
  },
  {
    id: 'guetteur-du-beffroi', distance: true,
    name: 'Guetteur du beffroi',
    element: 'sable',
    cost: 3,
    atk: 1,
    def: 3,
    rarity: 'commune',
    typeLine: 'Créature — Vigie',
    arrivee: { type: 'heures', compteurs: 2, effetFinal: [ { type: 'gain-or', amount: 1 }, { type: 'pioche', amount: 1 } ] }, text: 'Quand le Guetteur arrive : mettez 2 compteurs d’Heures sur lui. Au début de chacun de vos tours, retirez-en un ; quand le dernier est retiré, vous gagnez 1 pièce d’or et piochez une carte.',
    flavor: 'D’en haut, il voit la vague avant qu’elle ne se nomme.',
  },
  {
    id: 'vipere-de-verre',
    activation: { nom: 'Silence d’écume', cible: 'aucune', effet: { type: 'contresort', cible: 'effet-creature' } },
    name: 'Vipère de verre',
    element: 'eau',
    cost: 3,
    atk: 2,
    def: 1,
    rarity: 'rare',
    typeLine: 'Créature — Serpent',
    arrivee: { type: 'debuff', atk: -2, def: 0, cible: 'creature', empecheAttaque: true, tours: 1 }, text: 'Quand la Vipère arrive : choisissez une créature adverse — son venin lui retire 2 attaques et elle ne pourra pas attaquer jusqu’à la fin de son prochain tour.',
    flavor: 'Elle se brise, mais d’abord elle tranche.',
  },
  {
    id: 'traqueuse-du-givre-silencieux', name: 'Traqueuse du givre silencieux',
    element: 'neige', cost: 3, atk: 2, def: 3, rarity: 'inhabituelle',
    typeLine: 'Créature — Humain · Assassin', art: 'traqueuse-du-givre-silencieux',
    infiltration: true, gelEnInfiltration: true,
    text: 'Infiltration. Quand elle inflige des dégâts d’attaque à une créature alors qu’elle est infiltrée, elle la gèle.',
    flavor: 'On ne sent sa lame qu’au dégel.',
  },
  {
    id: 'assassin-des-braises-voilees', name: 'Assassin des braises voilées',
    element: 'braise', cost: 3, atk: 2, def: 1, rarity: 'inhabituelle',
    typeLine: 'Créature — Humain · Assassin', art: 'assassin-des-braises-voilees',
    infiltration: true, critiqueEnInfiltration: true,
    text: 'Infiltration. Quand il frappe une créature alors qu’il est infiltré, son coup critique est garanti (100 %).',
    flavor: 'Une étincelle suffit quand personne ne regarde.',
  },
  {
    id: 'geant-au-tyrannosaure', name: 'Géant au tyrannosaure',
    element: 'sable', colors: ['sable', 'braise'], colorCost: { sable: 1, braise: 1 },
    cost: 8, atk: 4, def: 8, rarity: 'mythique',
    typeLine: 'Créature — Géant · Guerrier', art: 'geant-au-tyrannosaure',
    arrivee: { type: 'equiper-arme', cible: 'soi', armeId: 'la-lance-d-ares' },
    text: 'Quand le Géant au tyrannosaure arrive en jeu, il s’équipe gratuitement d’une Lance d’Arès créée pour lui.',
    flavor: 'Sous son pas, les empires redeviennent poussière.',
  },
  {
    id: 'aksil-le-rempart-des-ergs', name: 'Aksil, le Rempart des ergs',
    element: 'sable', cost: 3, atk: 1, def: 4, rarity: 'rare',
    typeLine: 'Créature — Humain · Guerrier amazigh', art: 'aksil-le-rempart-des-ergs',
    defenseur: true,
    evolution: { niveaux: [
      { atk: 1, def: 4, art: 'aksil-le-rempart-des-ergs', defenseur: true },
      { atk: 2, def: 5, art: 'aksil-le-rempart-des-ergs-niveau-2', defenseur: true, contreAttaque: true },
      { atk: 4, def: 5, art: 'aksil-le-rempart-des-ergs-niveau-3', defenseur: false, contreAttaque: true, overkill: true, soinCompletEvolution: true },
    ] },
    text: 'Évolution — Au début de chacun de vos tours, gagne un niveau, jusqu’au niveau 3. Niveau 1 : 1/4 et Défenseur. Niveau 2 : 2/5, Défenseur et Contre-attaque. Niveau 3 : 4/5, Contre-attaque et Overkill ; perd Défenseur et se soigne entièrement une seule fois en atteignant ce niveau.',
    flavor: 'Il fut le rempart. Il devient la tempête qui le dépasse.',
  },
  {
    id: 'chasseur-des-epreuves', name: 'Chasseur des épreuves',
    element: 'sable', cost: 4, atk: 3, def: 4, rarity: 'rare',
    typeLine: 'Créature — Humain · Chasseur', art: 'chasseur-des-epreuves',
    croissanceSurvieCombat: { atk: 1, def: 1 },
    activation: { nom: 'Défi du chasseur', cible: 'creature',
      effet: { type: 'combat', cible: 'creature', adversaireSeulement: true } },
    text: 'Chaque fois que le Chasseur des épreuves se bat contre une créature et survit, il gagne +1/+1 de façon permanente.',
    flavor: 'Chaque cicatrice lui apprend à revenir.',
  },
  {
    id: 'dune-marchante',
    activation: { nom: 'Effondrement des dunes', cible: 'aucune', sacrificeSoi: true, effet: { type: 'degats', cible: 'toutes-creatures', amount: 1, toutesVoies: true, exclutSites: true } },
    name: 'Dune marchante',
    element: 'sable',
    cost: 4,
    atk: 2,
    def: 4,
    rarity: 'commune',
    defenseur: true,
    typeLine: 'Créature — Élémental', arrivee: { type: 'recherche-deck-categories', categories: ['Sorcellerie'] }, text: 'Défenseur. Quand la Dune arrive : cherchez une sorcellerie dans votre deck et ajoutez-la à votre main.',
    flavor: 'Le vent la déplace. Elle revient toujours devant la porte.',
  },
    {
      id: 'faussoyeur-des-dunes', name: 'Faussoyeur des dunes', element: 'sable', cost: 3, atk: 2, def: 2,
      rarity: 'inhabituelle', typeLine: 'Créature — Pillard', art: 'faussoyeur-des-dunes',
      butin: true,
      arrivee: { type: 'recyclage', cible: 'creature-cimetiere' },
      text: 'Butin — Quand cette créature touche directement l’adversaire, son contrôleur gagne 1 or. Quand le Faussoyeur arrive : renvoyez une créature de votre cimetière dans votre main. Ce retour depuis le cimetière ne rapporte pas d’or.',
      flavor: 'Ce que les dunes enterrent, il le déterre.',
    },
  {
    id: 'scribe-de-la-liste',
    activation: { nom: 'Comptes de la Liste', cible: 'aucune', effet: { type: 'gain-or', amount: 1 } },
    name: 'Scribe de la Liste',
    element: 'sable',
    cost: 3,
    atk: 1, def: 2,
    rarity: 'rare',
    typeLine: 'Créature — Scribe',
    destruction: { type: 'recyclage', cible: 'carte-cimetiere' }, text: 'Quand le Scribe meurt : renvoyez une carte de votre cimetière dans votre main. Ce retour depuis le cimetière ne rapporte pas d’or.',
    flavor: 'Sa mort est déjà notée. En double exemplaire.',
  },
  {
    id: 'sonneur-fele', distance: true,
    name: 'Sonneur fêlé',
    element: 'eau',
    cost: 3,
    atk: 2,
    def: 3,
    rarity: 'inhabituelle',
    typeLine: 'Créature — Sonneur',
    art: 'sonneur-fele',
    activation: { nom: 'Ressac', cible: 'creature', effet: { type: 'retour-main', cible: 'creature', adversaireSeulement: true, zoneAttaque: true, atteintFond: true } },
    text: 'Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
    flavor: 'Un seul coup de bâton sur le bronze fêlé, et l’écho chasse l’intrus.',
  },
  {
    id: 'veilleuse-des-citernes', distance: true,
    activation: { nom: 'Appel des marées', cible: 'aucune', sortAssocie: 'appel-des-marees', effet: { type: 'renfort-choisi', zone: 'deck', dessus: 3, element: 'eau', coutMax: 3, reste: 'dessous' } },
    name: 'Veilleuse des citernes',
    element: 'eau',
    cost: 3,
    atk: 2,
    def: 2,
    rarity: 'commune',
    typeLine: 'Créature — Gardienne',
    art: 'veilleuse-des-citernes',
    text: '',
    flavor: 'Elle garde les réserves, et la dernière porte.',
  },
  {
    id: 'faiseur-de-passage',
    name: 'Faiseur de passage',
    element: 'sable',
    cost: 2,
    atk: 2, def: 1,
    rarity: 'commune',
    typeLine: 'Créature — Éclaireur',
    art: 'faiseur-de-passage',
    arrivee: { type: 'donne', cible: 'allie', donne: { infiltration: true }, tours: 1 }, text: 'Quand le Faiseur arrive : une créature alliée ciblée gagne Infiltration jusqu’à la fin du tour.',
    flavor: 'Il trouve une porte là où les autres voient un mur.',
  },
  // ── Veilleurs du Désert : personnages originaux inspirés des peuples amazighs d’Algérie ──
  {
    id: 'tislit-des-aures', distance: true,
    name: 'Tislit, éclaireuse des Aurès',
    element: 'sable',
    cost: 1,
    atk: 1, def: 1,
    rarity: 'commune',
    typeLine: 'Créature — Amazighe chaouie',
    art: 'tislit-des-aures',
    coupCritique: { chance: 0.08, fois: 2 },
    text: 'À distance. Coup critique — 8 % de chances de doubler les dégâts de son attaque contre une créature ou l’adversaire ; contre une créature déjà blessée, il est garanti.',
    flavor: 'Elle connaît chaque sentier entre les cèdres et les crêtes.',
  },
  {
    id: 'tiziri-du-djurdjura',
    distance: true,
    name: 'Tiziri, voix du Djurdjura',
    element: 'sable',
    cost: 2,
    atk: 2, def: 1,
    rarity: 'commune',
    typeLine: 'Créature — Amazighe kabyle',
    art: 'tiziri-du-djurdjura',
    arrivee: { type: 'recherche-deck-categories', sortSeulement: true, coutMax: 3 },
    text: 'À distance — Son chant porte au-dessus de la mêlée. Quand Tiziri arrive en jeu : cherchez dans votre deck un sort de coût 3 ou moins et ajoutez-le à votre main.',
    flavor: 'Son chant rassemble les villages avant la tempête — et fait descendre l’eau des crêtes.',
  },
  {
    id: 'bouchra-guerriere-des-cretes', rapidite: true,
    name: 'Bouchra, guerrière des crêtes',
    element: 'sable',
    cost: 2,
    atk: 2,
    def: 1,
    rarity: 'mythique',
    typeLine: 'Créature légendaire — Guerrière amazighe',
    art: 'bouchra-guerriere-des-cretes',
    // La mythique bon marché du Sable : 2/1 pour deux manas, et rien pour se
    // couvrir. Elle descend la montagne avant tout le monde — sa chèvre de
    // guerre ne connaît pas le mal d'invocation (Rapidité) — et la pente la
    // rend insaisissable (Esquive, +8 points en plus des 8 % de base) : ce qu'elle ne pare pas, elle
    // l'évite. Son grand arc la tient **à distance** : deux cases de portée,
    // une place au fond, et pas de coup en retour d'un corps à corps. Perdre
    // l'Attaque ciblée ne l'a pas rapprochée de l'ennemi.
    // Le prix de cette vitesse est écrit dans sa défense : 1 PV, elle meurt
    // au premier échange qu'elle ne voit pas venir.
    distance: true,
    esquive: true,
    text: 'Rapidité. Esquive — 8 points de chance d’esquive supplémentaires, en plus des 8 % de base, contre une attaque ou un effet de créature adverse, notamment d’arrivée, de mort ou activé.',
    flavor: 'La chèvre connaît chaque pierre du sentier ; la flèche n’a plus qu’à choisir où frapper.',
  },
  {
    id: 'amani-des-ksour',
    // Effet activé — Festin des vaillants, sur une seule alliée choisie, puis deux tours de recharge.
    activation: { nom: 'Festin des vaillants', cible: 'creature-amie', effet: { type: 'soin-creatures', amount: 2, cible: 'creature-amie' } },
    name: 'Amani, gardienne des ksour',
    element: 'sable',
    cost: 4,
    atk: 2,
    def: 5,
    rarity: 'rare',
    typeLine: 'Créature — Amazighe mozabite',
    art: 'amani-des-ksour',
    defenseur: true,
    // Égide de la Gardienne — aura de voisinage, comme l'aura Sable de Tarek,
    // mais en défense : tant qu'Amani est en jeu, ses créatures ADJACENTES
    // gagnent +0/+1 (le moteur la tient dans `appliquerAuraAmani`). L'égide se
    // cumule par Amani voisine : une case vide coupe le voisinage, et une
    // Amani ne se protège jamais elle-même.
    aura: { type: 'buff-autres', atk: 0, def: 1, camps: 'camp' },
    text: 'Défenseur. Tant qu’Amani est en jeu, vos créatures adjacentes gagnent +0/+1.',
    flavor: 'Les portes de pierre tiennent parce que quelqu’un veille.',
  },
  {
    id: 'amayas-du-hoggar',
    name: 'Amayas, guide du Hoggar',
    element: 'sable',
    cost: 3,
    atk: 2,
    def: 2,
    rarity: 'commune',
    typeLine: 'Créature — Guide touareg',
    art: 'amayas-du-hoggar',
    // Le guide fait le point en arrivant : une carte lue, une carte laissée.
    arrivee: { type: 'pioche-defausse', pioche: 1, defausse: 1 },
    text: 'Quand Amayas arrive : piochez une carte, puis défaussez une carte.',
    flavor: 'Même perdu, il laisse une piste pour ceux qui suivent.',
  },
  // ── Djinns et sorcellerie du Brasier ──────────────────────────────────
  {
    id: 'ghul-des-cendres',
    name: 'Ghul des cendres',
    element: 'braise',
    cost: 1,
    atk: 1,
    def: 1,
    rarity: 'commune',
    typeLine: 'Créature — Djinn',
    art: 'ghul-des-cendres',
    destruction: { type: 'degats', amount: 1, cible: 'creature' },
    text: 'Quand le Ghul est détruit : 1 dégât à une créature adverse de votre choix.',
    flavor: 'Sous la cendre, quelque chose attend la nuit.',
  },
  {
    id: 'sahir-des-braises', distance: true,
    name: 'Sahir des braises',
    element: 'braise',
    cost: 3,
    atk: 2,
    def: 3,
    rarity: 'mythique',
    typeLine: 'Créature — Sahir',
    art: 'sahir-des-braises',
    activation: { nom: 'Appel des Djinns', cible: 'aucune', effet: { type: 'renfort-choisi', zone: 'deck', typeImprime: 'Djinn', coutMax: 4 } },
    text: 'À distance.',
    flavor: 'Il trace un cercle dans la poussière et écoute le vent répondre.'
  },
  {
    id: 'anqa-des-braises', distance: true,
    name: 'Anqa',
    element: 'braise',
    cost: 5,
    atk: 4,
    def: 4,
    rarity: 'mythique',
    typeLine: 'Créature légendaire — Oiseau de feu',
    art: 'anqa-des-braises',
    envol: true,
    destruction: { type: 'retour-apres-tours', tours: 4 },
    retourDeclenche: { type: 'degats-soin-creatures', degats: 1, soin: 1 },
    text: 'Envol — Ne peut être bloquée que par une créature avec Envol. Quand Anqa est détruite, elle revient après quatre tours. Quand elle revient en jeu après quatre tours, elle inflige 1 dégât à toutes les créatures adverses et soigne de 1 vos créatures.',
    flavor: 'Même la cendre sait où se cachent les braises.',
  },
  {
    // L'identifiant historique reste `ifrit-des-ergs` (collections, decks et
    // parties sauvegardées) ; seule la fiche change : l'Ifrit des ergs est
    // devenu l'Ifrit furtif, 5/3, et sa disparition en fin de tour se nomme
    // désormais le mot-clé Furtif (le moteur lit toujours `ephemere`).
    id: 'ifrit-des-ergs', rapidite: true, distance: true,
    // Effet activé — Brise-lame : l'arme équipée fond, une carte piochée, puis deux tours de recharge.
    activation: { nom: 'Brise-lame', cible: 'creature', effet: { type: 'destruction-arme', cible: 'creature', pioche: 1 } },
    name: 'Ifrit furtif',
    element: 'braise',
    cost: 5,
    atk: 5,
    def: 3,
    rarity: 'mythique',
    typeLine: 'Créature — Ifrit',
    art: 'ifrit-des-ergs',

    overkill: true,
    furtif: true,
    ephemere: true,
    text: 'Rapidité. Overkill — Quand il attaque et qu’on le bloque, l’excédent de sa force au-delà des bloqueurs perce jusqu’au sorcier adverse. Furtivité — Détruit à la fin du tour.',
    flavor: 'Les dunes rougissent avant même qu’il apparaisse.',
  },
  {
    id: 'djinn-des-braises-voilees', rapidite: true, distance: true,
    name: 'Djinn des braises voilées',
    element: 'braise', cost: 2, atk: 2, def: 1, rarity: 'rare',
    typeLine: 'Créature — Djinn', art: 'djinn-des-braises-voilees',
    infiltration: true, furtif: true, ephemere: true,
    text: 'Rapidité. Infiltration — Invisible aux attaques sauf pour Infiltration ou Clairvoyance ; frappe sans riposte, sauf face à Clairvoyance. Furtivité — Détruit à la fin du tour.',
    flavor: 'L’ombre frappe avant que la braise ne s’éteigne.',
  },
  {
    id: 'djinn-de-la-flamme-mourante', rapidite: true, distance: true,
    name: 'Djinn de la flamme mourante',
    element: 'braise', cost: 3, atk: 2, def: 2, rarity: 'rare',
    typeLine: 'Créature — Djinn', art: 'djinn-de-la-flamme-mourante',
    furtif: true, ephemere: true,
    arrivee: { type: 'pioche', amount: 1 },
    text: 'Rapidité. Furtivité — Détruit à la fin du tour. Quand il arrive : piochez une carte.',
    flavor: 'Dans sa dernière étincelle, une vérité subsiste.',
  },
  {
    id: 'djinn-des-cendres-vengeresses', distance: true,
    activation: { nom: 'Retour des cendres', cible: 'aucune', effet: { type: 'reanimation', typeImprime: 'Djinn', coutMax: 3, renfortAscension: true } },
    name: 'Djinn des cendres vengeresses',
    element: 'braise', cost: 4, atk: 3, def: 3, rarity: 'rare',
    typeLine: 'Créature — Djinn', art: 'djinn-des-cendres-vengeresses',
    mortAlliee: { type: 'degats-sorcier', amount: 1 },
    text: 'À chaque fois qu’une autre de vos créatures meurt, le Djinn inflige 1 dégât au sorcier adverse.',
    flavor: 'Chaque cendre de ses compagnons devient une étincelle de vengeance.',
  },
  {
    id: 'djinn-du-dernier-brasier', rapidite: true, distance: true,
    name: 'Djinn du dernier brasier',
    element: 'braise', cost: 4, atk: 4, def: 3, rarity: 'rare',
    typeLine: 'Créature — Djinn', art: 'djinn-du-dernier-brasier',
    overkill: true, furtif: true, ephemere: true,
    text: 'Rapidité. Overkill — Ses dégâts excédentaires traversent les bloqueurs jusqu’au sorcier adverse. Furtivité — Détruit à la fin du tour.',
    flavor: 'Il ne laisse derrière lui que la chaleur des ruines.',
  },
  {
    id: 'djinn-de-la-premiere-etincelle', rapidite: true, distance: true,
    name: 'Djinn de la première étincelle',
    element: 'braise', cost: 1, atk: 2, def: 1, rarity: 'rare',
    typeLine: 'Créature — Djinn', art: 'djinn-de-la-premiere-etincelle',
    furtif: true, ephemere: true,
    text: 'Rapidité. Furtivité — Détruit à la fin du tour.',
    flavor: 'Il frappe avant que le brasier ne prenne.',
  },
  {
    id: 'djinn-de-la-fleche-ardente', rapidite: true, distance: true,
    name: 'Djinn de la flèche ardente',
    element: 'braise', cost: 3, atk: 3, def: 1, rarity: 'rare',
    typeLine: 'Créature — Djinn', art: 'djinn-de-la-fleche-ardente',
    coupRapide: true, coupCritique: { chance: 0.08, fois: 2 }, furtif: true, ephemere: true,
    text: 'Rapidité. Attaque ciblée — S’il attaque et qu’une créature adverse est en jeu, il doit en choisir une et lui inflige ses dégâts d’attaque sans riposte ordinaire (sauf Contre-attaque explicite) ; 8 % de chances de rater à distance. Sinon, il peut attaquer le sorcier avec 100 % de chances de toucher. Furtivité — Détruit à la fin du tour. Coup critique — En combat, 8 % de chances de doubler les dégâts de son attaque ou de son blocage ; contre une créature déjà blessée, il est garanti.',
    flavor: 'Une flèche de feu, puis le silence.',
  },
  {
    id: 'djinn-des-ailes-de-cendre', rapidite: true,
    name: 'Djinn des ailes de cendre',
    element: 'braise', cost: 4, atk: 3, def: 2, rarity: 'rare',
    typeLine: 'Créature — Djinn', art: 'djinn-des-ailes-de-cendre',
    envol: true, furtif: true, ephemere: true,
    text: 'Rapidité. Envol — Ne peut être bloqué que par une créature avec Envol. Furtivité — Détruit à la fin du tour.',
    flavor: 'Dans son sillage, le ciel lui-même se consume.',
  },
  {
    id: 'braisier-du-souk',
    name: 'Braisier du souk',
    element: 'braise',
    cost: 3,
    atk: 1, def: 1,
    rarity: 'rare',
    typeLine: 'Créature — Souffleur',
    art: 'braisier-du-souk',
    activation: { nom: 'Braises du souk', cible: 'aucune', zoneCarteId: 'braisier-du-souk', effet: { type: 'degats', amount: 1, cible: 'toutes-creatures', etSorcier: 1 } },
    text: '',
    flavor: 'Une seule braise, et le marché se vide.',
  },
  {
    id: 'cavalier-amazigh-du-desert',
    name: 'Cavalier amazigh du Désert',
    element: 'sable',
    cost: 5,
    atk: 4,
    def: 4,
    rarity: 'rare',
    esquive: true,
    typeLine: 'Créature — Guerrier amazigh',
    art: 'cavalier-amazigh-du-desert', arrivee: { type: 'combat', cible: 'creature' },
    contreAttaque: true,
    text: 'Quand le Cavalier arrive : il se bat contre une créature adverse ciblée. Chacun inflige à l’autre un nombre de dégâts égal à son attaque. Contre-attaque — Elle riposte aux attaques à distance, à l’Attaque ciblée et aux effets de créature adverses sur leur source ; si la source de l’effet a quitté le jeu, elle frappe le sorcier adverse. Elle riposte même si elle esquive ou est détruite.',
    flavor: 'Sa monture blanche fend la poussière ; le sabre ouvre la route au milieu du tumulte.',
  },
  {
    id: 'djinn-de-foudre', rapidite: true, distance: true,
    name: 'Djinn de foudre',
    element: 'sable',
    colors: ['sable', 'braise'],
    colorCost: { sable: 1, braise: 1 },
    cost: 2,
    atk: 2,
    def: 1,
    rarity: 'inhabituelle',
    typeLine: 'Créature — Djinn',
    art: 'djinn-de-foudre',

    ephemere: true,
    text: 'Rapidité. Détruit à la fin du tour.',
    flavor: 'Il jaillit de l’orage sec avant que le tonnerre n’ait touché la dune.',
  },
  // ── Serment des Neuf Hivers : la Neige, ses valkyries, ses guerriers et ses drakkars ──
  // Récits du Nord : les figures du panthéon nordique n'y sont jamais nommées
  // « dieux » — elles portent des titres (le Père des corbeaux, le Maître du
  // marteau), comme on les appelait pour ne pas les appeler.
  {
    id: 'gardien-viking-du-fjord', name: 'Gardien viking du fjord',
    activation: { nom: 'Frappe du fjord', cible: 'creature', effet: { type: 'degats', amount: 2, cible: 'creature', gel: true } },
    element: 'neige', cost: 3, atk: 2, def: 4, rarity: 'inhabituelle',
    typeLine: 'Créature — Guerrier viking', defenseur: true, furie: 1,
    text: 'Défenseur. Furie 1 — Tant qu’il est blessé, il gagne +1/+0.',
    flavor: 'Sur la crête gelée, son bouclier est la dernière porte du fjord.',
  },
  {
    id: 'viking-des-neiges', name: 'Viking des neiges', element: 'neige',
    cost: 1, atk: 2, def: 1, rarity: 'commune',
    typeLine: 'Créature — Guerrier viking',
    text: '', flavor: 'Il marche le premier dans la neige fraîche.',
  },
  {
    id: 'ounes-le-berger-des-ames', name: 'Ounès, le Berger des âmes',
    element: 'tenebres', cost: 2, atk: 2, def: 1, rarity: 'rare',
    typeLine: 'Créature — Berger · Métamorphe', art: 'ounes-le-berger-des-ames', tribut: 1,
    activation: { nom: 'La Moisson des âmes', niveauMinimum: 3, cible: 'creature-adverse',
      effet: { type: 'exil', cible: 'creature', adversaireSeulement: true, coutMin: 5, exclutSites: true } },
    evolution: { niveaux: [
      { atk: 2, def: 1, art: 'ounes-le-berger-des-ames', tribut: 1 },
      { atk: 3, def: 2, art: 'ounes-le-berger-des-ames-niveau-2', tribut: 1, infiltration: true },
      { atk: 4, def: 3, art: 'ounes-le-berger-des-ames-niveau-3', tribut: 2, infiltration: true },
    ] },
    text: 'Évolution — Au début de chacun de vos tours, gagne un niveau, jusqu’au niveau 3. Niveau 1 : 2/1 et Tribut 1. Niveau 2 : 3/2, Tribut 1 et Infiltration. Niveau 3 : 4/3, Tribut 2 et Infiltration ; gagne La Moisson des âmes : exilez une créature adverse de coût 5 ou plus. L’effet se recharge pendant deux tours de son camp après utilisation. Tribut X — Quand il frappe directement le sorcier adverse, il gagne +X/+0 pour cette frappe ; quand il le touche, le sorcier perd X PV et vous en gagnez X.',
    flavor: 'Il cherchait ses brebis parmi les tombes. Les morts l’ont suivi à leur place.',
  },
  {
    id: 'haldor-elu-des-tempetes', name: 'Haldor, l’Élu des tempêtes', element: 'neige',
    colors: ['neige', 'tenebres'], colorCost: { neige: 1, tenebres: 1 },
    set: 'serment-des-neuf-hivers', cost: 3, atk: 1, def: 3, rarity: 'rare',
    typeLine: 'Créature — Guerrier viking', furie: 2,
    activation: { nom: 'Colère de la tempête', niveauMinimum: 3, cible: 'aucune',
      zoneCarteId: 'haldor-elu-des-tempetes',
      effet: { type: 'degats', cible: 'toutes-creatures', amount: 2, amountMax: 3, toutesVoies: true, exclutSites: true } },
    evolution: { niveaux: [
      { atk: 1, def: 3, art: 'haldor-elu-des-tempetes' },
      { atk: 2, def: 4, art: 'haldor-elu-des-tempetes-niveau-2', fauchage: true },
      { atk: 3, def: 5, art: 'haldor-elu-des-tempetes-niveau-3', fauchage: true, envol: true, tribut: 2 },
    ] },
    text: 'Furie 2. Évolution — Au début de chacun de vos tours, gagne un niveau, jusqu’au niveau 3. Niveau 1 : 1/3. Niveau 2 : 2/4 et Fauchage. Niveau 3 : 3/5, Fauchage, Envol et Tribut 2 ; gagne Colère de la tempête : inflige 2 ou 3 dégâts au hasard à chaque créature d’une rangée adverse au choix, avec un tirage indépendant par créature. Recharge pendant deux tours de son camp après utilisation. Conserve Furie 2 à tous les niveaux. Tribut 2 — Quand il frappe directement le sorcier adverse, il gagne +2/+0 pour cette frappe ; quand il le touche, le sorcier perd 2 PV et vous en gagnez 2.',
    flavor: 'Le fjord lui prête sa colère ; le ciel finit par lui prêter ses ailes.',
  },
  {
    id: 'archere-viking-du-givre', distance: true, name: 'Archère viking du givre', element: 'neige',
    activation: { nom: 'Salve de givre', cible: 'aucune', zoneCarteId: 'archere-viking-du-givre', effet: { type: 'degats', cible: 'toutes-creatures', amount: 1, exclutSites: true, gelChance: 0.16 } },
    cost: 4, atk: 2, def: 5, rarity: 'inhabituelle',
    typeLine: 'Créature — Archère viking',
    gelCombatChance: 0.16,
    text: 'Avant les dégâts de combat : 16 % de chances de geler chaque créature adverse qu’elle combat.',
    flavor: 'Ses flèches portent le froid des longs hivers.',
  },
  {
    id: 'eirik-du-premier-serment',
    name: 'Eirik du Premier Serment',
    element: 'neige',
    cost: 1,
    atk: 1,
    def: 1,
    rarity: 'mythique',
    typeLine: 'Créature légendaire — Guerrier viking',
    art: 'eirik-du-premier-serment',
    contreAttaque: true,
    coupCritique: { chance: 0.08, fois: 2 },
    // Compagnie viking — un effet de présence, du même genre que les auras :
    // +1/+1 par créature viking de SON camp en jeu, lui exclu. Seul sur la
    // table, Eirik reste donc le 1/1 imprimé ; chaque frère d'armes le fait
    // grandir (le moteur le tient dans `appliquerCompagnies`, rpgDuel.js).
    // Le type se lit sur la ligne de type imprimée, comme la Résonance — un
    // Viking adverse ne le nourrit pas.
    compagnie: { tribu: 'viking', atk: 1, def: 1 },
    text: 'Contre-attaque — Elle riposte aux attaques à distance, à l’Attaque ciblée et aux effets de créature adverses sur leur source ; si la source de l’effet a quitté le jeu, elle frappe le sorcier adverse. Elle riposte même si elle esquive ou est détruite. Compagnie — Tant qu’il est en jeu, Eirik gagne +1/+1 pour chaque autre créature viking de son camp. Coup critique — En combat, 8 % de chances de doubler les dégâts de son attaque ou de son blocage ; contre une créature déjà blessée, il est garanti.',
    flavor: 'Avant le jour, son pas résonne déjà sur la glace du fjord.',
  },
  {
    id: 'pourfendeur-des-djinns',
    name: 'Pourfendeur des djinns',
    element: 'sable', cost: 4, atk: 2, def: 4, rarity: 'rare',
    typeLine: 'Créature — Humain · Chevalier', art: 'pourfendeur-des-djinns',
    defenseur: true, contreAttaque: true,
    bonusContreType: { type: 'Djinn', atk: 2 },
    text: 'Défenseur. Contre-attaque. +2/+0 contre les Djinns.',
    flavor: 'Sa lame fend la fumée, et le désert tient bon.',
  },
  {
    id: 'guerrier-au-bouclier-rond',
    name: 'Guerrier au bouclier rond',
    element: 'neige',
    cost: 2,
    atk: 2,
    def: 3,
    rarity: 'commune',
    typeLine: 'Créature — Guerrier viking',
    art: 'guerrier-au-bouclier-rond',
    defenseur: true,
    aura: { type: 'buff-autres', atk: 0, def: 1, camps: 'camp' },
    text: 'Aura — Vos créatures alliées adjacentes gagnent +0/+1 tant que le Guerrier est en jeu. Défenseur.',
    flavor: 'Il ne recule pas : il glisse — et le coup reçu le durcit.',
  },
  {
    id: 'loup-des-neiges',
    activation: { nom: 'Butin de la meute', cible: 'aucune', effet: { type: 'gain-or', amount: 1 } },
    name: 'Loup des neiges',
    element: 'neige',
    cost: 2,
    atk: 2,
    def: 2,
    rarity: 'commune',
    typeLine: 'Créature — Loup',
    art: 'loup-des-neiges',
    furie: 1,
    text: 'Furie 1.',
    flavor: 'La meute court sur la croûte gelée sans la briser.',
  },
  {
    id: 'volva-soigneuse',
    distance: true,
    name: 'Völva soigneuse',
    set: 'serment-des-neuf-hivers',
    element: 'neige', cost: 3, atk: 2, def: 3,
    rarity: 'inhabituelle', typeLine: 'Créature — Guérisseuse viking',
    art: 'volva-soigneuse', furie: 2,
    // La Völva panse UNE blessure, la plus urgente : son arrivée désigne une
    // créature alliée — la sienne comprise (`cibleSoi`), sans quoi l'arrivée se
    // perdrait sur une table vide. Rien de plus : pas de soin de zone, ni à
    // l'arrivée ni quand sa Furie s'allume. Sa Furie, elle, reste entière :
    // +2 ATQ tant qu'elle saigne.
    arrivee: { type: 'soin-creatures', amount: 3, cible: 'creature-amie', choisirCible: true, cibleSoi: true },
    text: 'À distance — Elle soigne depuis l’arrière, hors de portée des lames. Quand la Völva arrive : une créature alliée ciblée — ou elle-même — récupère 3 PV. Furie 2.',
    flavor: 'Elle chante pour les vivants avant de compter les morts.',
  },
  {
    id: 'scalde-des-runes', distance: true,
    activation: { nom: 'Festin des vaillants', cible: 'aucune', sortAssocie: 'festin-des-vaillants', effet: { type: 'soin-creatures', amount: 2, etJoueur: 2 } },
    name: 'Scalde des runes',
    element: 'neige',
    cost: 3,
    atk: 1,
    def: 2,
    rarity: 'rare',
    typeLine: 'Créature — Scalde',
    art: 'scalde-des-runes',
    arrivee: { type: 'pioche', amount: 1 },
    text: 'Quand le Scalde arrive : piochez une carte.',
    flavor: 'Il grave le poème avant de le chanter.',
  },
  {
    id: 'valkyrie-au-corbeau',
    activation: { nom: 'Ralliement des neiges', cible: 'aucune', sortAssocie: 'ralliement-des-neiges', effet: { type: 'renfort-choisi', zone: 'main', coutExact: 5 } },
    name: 'Valkyrie au corbeau',
    element: 'neige',
    cost: 4,
    atk: 2, def: 4,
    rarity: 'rare',
    typeLine: 'Créature — Valkyrie viking',
    art: 'valkyrie-au-corbeau',
    furie: 2,
    envol: true,
    arrivee: { type: 'pioche', amount: 1, tribu: 'viking' },
    text: 'Furie 2. Envol — Ne peut être bloquée que par une créature avec Envol. Quand elle arrive : piochez une carte de type Viking au hasard dans votre deck.',
    flavor: 'Le corbeau tourne une fois, puis la mêlée se souvient de son nom.',
  },
  {
    id: 'berserk-des-trois-hivers',
    name: 'Berserk des trois hivers',
    element: 'neige',
    cost: 3,
    atk: 2, def: 4,
    rarity: 'rare',
    typeLine: 'Créature — Berserk viking',
    art: 'berserk-des-trois-hivers',
    furie: 2,
    fauchage: true,
    text: 'Fauchage. Furie 2.',
    flavor: 'Trois hivers de rage tenus dans un seul bras — et le sang ne fait que l’attiser.',
  },
  {
    id: 'jarl-au-marteau-de-guerre',
    activation: { nom: 'Défi du Jarl', cible: 'creature', sortAssocie: 'defi-du-jarl', effet: { type: 'combat', cible: 'creature', sourceCible: 'creature-amie' } },
    name: 'Jarl au marteau de guerre',
    element: 'neige',
    cost: 5,
    atk: 3, def: 5,
    rarity: 'rare',
    typeLine: 'Créature — Jarl viking',
    art: 'jarl-au-marteau-de-guerre',
    furie: 2,
    overkill: true,
    fauchage: true,
    text: 'Furie 2. Overkill. Fauchage — Quand il frappe une créature, il inflige aussi la moitié des dégâts, arrondie à l’inférieur, aux créatures adverses adjacentes à la cible sur la même rangée uniquement.',
    flavor: 'Le vieux chef ne crie pas : il encaisse, puis il avance.',
  },
  {
    id: 'valkyrie-des-glaces',
    name: 'Valkyrie des glaces',
    element: 'neige',
    cost: 6,
    atk: 5, def: 5,
    rarity: 'mythique',
    typeLine: 'Créature — Valkyrie viking',
    art: 'valkyrie-des-glaces',
    envol: true,
    bouclierInitial: true,
    // `inclutAllies` : le vent froid balaie la table entière, le camp de la
    // Valkyrie compris — mais `exclutSoi` l'épargne elle-même : son propre
    // souffle ne la blesse ni ne la gèle, contrairement à l'Ifrit al-Ahmar.
    arrivee: { type: 'degats', amount: 1, cible: 'toutes-creatures', inclutAllies: true, exclutSoi: true, gelChance: 0.08 },
    text: 'Envol — Ne peut être bloquée que par une créature avec Envol. Bouclier — Le premier effet de créature adverse qui l’atteint est bloqué, puis son bouclier tombe. Quand elle arrive : elle inflige 1 dégât à toutes les autres créatures, elle non comprise, et a 8 % de chances de geler chacune d’elles.',
    flavor: 'Elle choisit qui monte, et qui reste dans la neige.',
  },
  {
    id: 'geant-des-banquises',
    name: 'Géant des banquises',
    element: 'neige',
    cost: 6,
    atk: 5,
    def: 5,
    rarity: 'mythique',
    typeLine: 'Créature — Géant',
    art: 'geant-des-banquises',
    // Le souffle du Géant mord d'abord (1 dégât à chaque créature adverse),
    // puis fige les survivantes (`degats` lu par le case 'gel' du moteur).
    arrivee: { type: 'gel', cible: 'toutes-creatures', degats: 1 },
    text: 'Quand le Géant arrive : son souffle balaie la banquise — il inflige 1 dégât à chaque créature d’une rangée adverse au choix, et les survivantes sont gelées : ni attaque ni blocage jusqu’à la fin de leur prochain tour.',
    flavor: 'La banquise craque bien avant qu’il n’apparaisse.',
  },
  {
    id: 'drakkar-a-tete-de-dragon',
    activation: { nom: 'Mur de boucliers', cible: 'aucune', sortAssocie: 'mur-de-boucliers', effet: { type: 'buff', atk: 2, def: 0, overkill: true, tours: 1 } },
    name: 'Drakkar à tête de dragon',
    element: 'neige',
    cost: 5,
    atk: 2,
    def: 6,
    rarity: 'rare',
    typeLine: 'Créature — Navire viking',
    art: 'drakkar-a-tete-de-dragon',
    defenseur: true,
    nePeutPasAttaquer: true,
    destruction: { type: 'pioche', amount: 1 },
    text: 'Défenseur. Le Drakkar ne peut pas attaquer. Quand il est détruit : l’épave rend ses coffres — piochez une carte.',
    flavor: 'Quarante rameurs, une proue de dragon, et la brume qui s’ouvre.',
  },
  // ── Bêtes marines mythiques (deck Marée des abysses) ───────────────────
  {
    id: 'kraken',
    activation: { nom: 'Contresort des abîmes', cible: 'aucune', effet: { type: 'contresort', cible: 'carte' } },
    name: 'Le Kraken',
    element: 'eau',
    cost: 8,
    atk: 8,
    def: 7,
    rarity: 'mythique',
    typeLine: 'Créature légendaire — Bête marine',
    // Le Kraken coule un navire en arrivant : la cible doit porter le type
    // imprimé « Navire » (moteur : case 'destruction-navire').
    arrivee: { type: 'destruction-navire', cible: 'creature' },
    fauchage: true,
    text: 'Fauchage. Quand Le Kraken arrive : il détruit une créature adverse de type Navire ciblée.',
    flavor: 'Il ne laisse que des bateaux vides et des récits.',
  },
  {
    id: 'leviathan',
    name: 'Léviathan',
    element: 'eau',
    cost: 8,
    atk: 6,
    def: 6,
    rarity: 'mythique',
    typeLine: 'Créature légendaire — Bête marine',
    arrivee: { type: 'retour-main', cible: 'toutes-autres' }, text: 'Quand le Léviathan arrive : renvoyez toutes les créatures des deux rangées adverses dans la main de leur propriétaire. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
    flavor: 'Nul ne le dompte, et nul ne l’a jamais vu en entier.',
  },
  {
    id: 'bakunawa',
    activation: { nom: 'Le Routier', cible: 'aucune', sortAssocie: 'le-routier', effet: { type: 'pioche-defausse', pioche: 2, defausse: 1 } },
    name: 'Bakunawa',
    element: 'eau',
    cost: 4,
    atk: 3,
    def: 5,
    rarity: 'mythique',
    typeLine: 'Créature légendaire — Serpent lunaire',
    arrivee: { type: 'combat', cible: 'creature' }, text: 'Quand Bakunawa arrive : il se bat avec une créature adverse ciblée. Chacun inflige à l’autre un nombre de dégâts égal à son attaque.',
    flavor: 'Il avale tout ce qui brille sur la table.',
  },
  {
    id: 'jormungandr',
    activation: { nom: 'Déflection', cible: 'aucune', effet: { type: 'contresort', cible: 'effet-creature' } },
    name: 'Jörmungandr',
    element: 'eau',
    cost: 8,
    atk: 7,
    def: 6,
    rarity: 'mythique',
    typeLine: 'Créature légendaire — Serpent du monde',
    bouclierInitial: true,
    arrivee: { type: 'pioche-defausse', pioche: 3, defausse: 1 },
    text: 'Bouclier — Le premier effet de créature adverse qui l’atteint est bloqué, puis son bouclier tombe. Quand Jörmungandr arrive : piochez 3 cartes et défaussez une carte.',
    flavor: 'Il tient le monde dans sa queue. Il lâche prise pour frapper.',
  },
  // Le Corbeau des neuf nuits : la Neige retournée en Ténèbres (doc 22).
  ...RPG_CORBEAU_CREATURES,
  {
    id: 'garde-du-trone-givre', set: 'soldats-de-la-lune', name: 'Garde du trône givré',
    activation: { nom: 'Poigne de givre', cible: 'creature', effet: { type: 'degats', amount: 2, cible: 'creature', gel: true } },
    element: 'neige', colors: ['neige', 'tenebres'], colorCost: { neige: 1, tenebres: 1 },
    cost: 3, atk: 2, def: 4, rarity: 'inhabituelle',
    typeLine: 'Créature — Viking et Vampire', defenseur: true, furie: 1,
    text: 'Défenseur. Furie 1 — Tant qu’elle est blessée, elle gagne +1/+0.',
    flavor: 'Il ne cède pas le passage, même quand la glace se teinte de rouge.',
  },
  {
    id: 'general-du-croissant-noir', set: 'soldats-de-la-lune', name: 'Général du croissant noir',
    element: 'sable', colors: ['sable', 'tenebres'], colorCost: { sable: 1, tenebres: 1 },
    cost: 4, atk: 3, def: 2, rarity: 'rare', typeLine: 'Créature — Humain et Vampire',
    volDeVie: true, resonance: 1, resonanceTribu: 'vampire',
    text: 'Vol de vie — Vous gagnez la moitié des dégâts qu’elle inflige en points de vie, arrondie à l’entier supérieur. Résonance vampire — Tant qu’il est en jeu, tous les Vampires des deux camps, lui compris, gagnent +1/+1.',
    flavor: 'Il commande à voix basse ; les ombres transmettent ses ordres.',
  },
  {
    id: 'fleau-de-la-lune-noire', set: 'soldats-de-la-lune', name: 'Fléau de la lune noire',
    element: 'braise', colors: ['braise', 'tenebres'], colorCost: { braise: 1, tenebres: 1 },
    cost: 8, atk: 7, def: 7, rarity: 'mythique',
    typeLine: 'Créature légendaire — Humain et Vampire',
    volDeVie: true, overkill: true, resonance: 1, resonanceTribu: 'vampire',
    text: 'Vol de vie — Vous gagnez la moitié des dégâts qu’elle inflige en points de vie, arrondie à l’entier supérieur. Overkill — Les dégâts qui dépassent la défense des bloqueurs atteignent le sorcier adverse. Résonance vampire — Tant qu’il est en jeu, tous les Vampires des deux camps, lui compris, gagnent +1/+1.',
    flavor: 'Quand le ciel devient noir, son armée ne laisse que des cendres.',
  },
  {
    id: 'eclipse-silencieuse', infiltration: true, set: 'soldats-de-la-lune', name: 'Éclipse silencieuse',
    element: 'sable', colors: ['sable', 'tenebres'], colorCost: { sable: 1, tenebres: 1 },
    cost: 3, atk: 2, def: 2, rarity: 'inhabituelle', typeLine: 'Créature — Humain et Vampire',
    arrivee: { type: 'debuff', cible: 'creature', atk: -2, def: 0, tours: 1, jusquaFinTourAdverse: true, porteeGlobale: true },
    text: 'Infiltration — Seules les créatures avec Infiltration ou Clairvoyance peuvent la viser en combat ; elle ignore les Défenseurs et frappe sans riposte, sauf face à Clairvoyance. À son arrivée : une créature adverse ciblée gagne −2/+0 jusqu’à la fin du prochain tour.',
    flavor: 'La lumière s’éteint avant que la lame ne frappe.',
  },
  {
    id: 'gardienne-du-croissant', set: 'soldats-de-la-lune', name: 'Gardien au croissant',
    element: 'sable', colors: ['sable', 'tenebres'], colorCost: { sable: 1, tenebres: 1 },
    cost: 4, atk: 3, def: 2, rarity: 'inhabituelle', typeLine: 'Créature — Humain et Vampire',
    arrivee: { type: 'bouclier', amount: 1, cible: 'creature-amie', choisirCible: true, cibleSoi: true, bonusDef: 2 },
    text: 'À son arrivée : une créature alliée ciblée gagne +0/+2 et reçoit un bouclier qui bloque le prochain effet de créature adverse qui l’atteint.',
    flavor: 'Son croissant veille sur ceux qui n’ont plus de soleil.',
  },
  {
    id: 'traqueur-des-nuits-sans-lune', set: 'soldats-de-la-lune', name: 'Traqueur des nuits sans lune',
    element: 'eau', colors: ['eau', 'tenebres'], colorCost: { eau: 1, tenebres: 1 },
    cost: 4, atk: 2, def: 3, rarity: 'inhabituelle', typeLine: 'Créature — Humain et Vampire',
    arrivee: { type: 'renvoi-ou-destruction', cible: 'creature', coutRenvoiMin: 4, coutDestructionMax: 3 },
    text: 'À son arrivée : choisissez une créature adverse. Si elle coûte 4 ou plus, renvoyez-la dans la main de son propriétaire ; si elle coûte 3 ou moins, détruisez-la. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
    flavor: 'Nul ne voit le pas qui l’éloigne.',
  },
  {
    id: 'sorcier-du-ressac-noir', distance: true, set: 'soldats-de-la-lune', name: 'Sorcier du ressac noir',
    // Effet activé — Ressac : la créature ciblée retourne dans sa main, puis deux tours de recharge.
    activation: { nom: 'Marée de retour', cible: 'creature', effet: { type: 'retour-main', cible: 'creature' } },
    element: 'eau', colors: ['eau', 'tenebres'], colorCost: { eau: 1, tenebres: 1 },
    cost: 4, atk: 2, def: 2, rarity: 'rare', typeLine: 'Créature — Vampire et Sorcier',
    text: 'À son arrivée : renvoyez la première créature adverse admissible non-jeton de coût 3 ou moins dans la main de son propriétaire. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
    flavor: 'Il noie l’invocation avant qu’elle ne touche la rive.',
  },
  {
    id: 'sanguinaire-des-dunes', set: 'soldats-de-la-lune', name: 'Sanguinaire des dunes',
    element: 'braise', colors: ['braise', 'tenebres'], colorCost: { braise: 1, tenebres: 1 },
    cost: 3, atk: 3, def: 2, rarity: 'mythique', typeLine: 'Créature — Humain et Vampire',
    arrivee: { type: 'degats', amount: 1, amountSiBlessee: 2, cible: 'toutes-creatures' },
    coupCritique: { chance: 0.08, fois: 2 },
    text: 'À son arrivée : il inflige 1 dégât à chaque créature adverse, ou 2 dégâts à celles qui sont déjà blessées. Coup critique — En combat, 8 % de chances de doubler les dégâts de son attaque ou de son blocage ; contre une créature déjà blessée, il est garanti.',
    flavor: 'Dans le sable brûlant, la nuit a soif.',
  },
  {
    id: 'porte-etendard-de-leclipse', set: 'soldats-de-la-lune', name: 'Porte-étendard de l’éclipse',
    element: 'sable', colors: ['sable', 'tenebres'], colorCost: { sable: 1, tenebres: 1 },
    cost: 4, atk: 2, def: 3, rarity: 'inhabituelle', typeLine: 'Créature — Humain et Vampire',
    arrivee: { type: 'buff', atk: 0, def: 2, tours: 1, typeSeulement: 'Vampire', inclutSource: true },
    text: 'À son arrivée : vos Vampires gagnent +0/+2 jusqu’à la fin du tour.',
    flavor: 'Sous son étendard, les ombres tiennent bon.',
  },
  {
    id: 'veilleuse-de-la-lune-givree', distance: true, set: 'soldats-de-la-lune', name: 'Veilleuse de la lune givrée',
    element: 'neige', colors: ['neige', 'tenebres'], colorCost: { neige: 1, tenebres: 1 },
    cost: 3, atk: 2, def: 3, rarity: 'inhabituelle', typeLine: 'Créature — Viking et Vampire',
    arrivee: { type: 'gel', cible: 'creature' },
    text: 'À son arrivée : gelez une créature adverse ciblée ; elle ne peut ni attaquer ni bloquer jusqu’à la fin de son prochain tour.',
    flavor: 'Sa veille fige le dernier souffle de la nuit.',
  },
  {
    id: 'archonte-du-sablier-noir', distance: true, name: 'Archonte du sablier noir',
    element: 'sable', colors: ['sable', 'tenebres'], colorCost: { sable: 1, tenebres: 1 },
    cost: 5, atk: 3, def: 4, rarity: 'inhabituelle',
    typeLine: 'Créature — Humain et Vampire',
    activation: { nom: 'Orbe du chaos', cible: 'creature-adverse', reponseAttaque: true,
      effet: { type: 'degats', cible: 'creature', adversaireSeulement: true, amount: 3, atteintFond: true } },
    text: 'À distance. Réponse — Lorsqu’une créature adverse déclare une attaque : infligez 3 dégâts à une créature adverse ciblée en jeu, sans limite de portée. Recharge pendant deux tours de son camp après utilisation.',
    flavor: 'Il mesure les siècles au nombre des royaumes engloutis.',
  },
  {
    id: 'danseuse-des-ombres-de-dune', rapidite: true, name: 'Danseuse des ombres de dune',
    element: 'sable', colors: ['sable', 'tenebres'], colorCost: { sable: 1, tenebres: 1 },
    cost: 3, atk: 2, def: 2, rarity: 'inhabituelle',
    typeLine: 'Créature — Humain et Vampire',
    infiltration: true, volDeVie: true,
    text: 'Rapidité. Infiltration — Invisible aux attaques sauf pour Infiltration ou Clairvoyance ; frappe sans riposte, sauf face à Clairvoyance. Vol de vie — Chaque fois qu’elle inflige des dégâts, vous gagnez la moitié de ces dégâts en points de vie, arrondie à l’entier supérieur.',
    flavor: 'Ses pas ne laissent qu’une ombre dans le sable.',
  },
  {
    id: 'veilleur-du-dernier-crepuscule', name: 'Veilleur du dernier crépuscule',
    activation: { nom: 'Veille du crépuscule', cible: 'soi', reponseAttaque: true,
      effet: { type: 'redirection-attaque', def: 2 } },
    element: 'sable', colors: ['sable', 'tenebres'], colorCost: { sable: 1, tenebres: 1 },
    cost: 4, atk: 3, def: 3, rarity: 'inhabituelle',
    typeLine: 'Créature — Humain et Vampire',
    defenseur: true, contreAttaque: true,
    text: 'Défenseur. Contre-attaque — Elle riposte aux attaques à distance, à l’Attaque ciblée et aux effets de créature adverses sur leur source ; si la source de l’effet a quitté le jeu, elle frappe le sorcier adverse. Elle riposte même si elle esquive ou est détruite. Réponse — Lorsqu’une créature adverse À distance attaque une autre de vos créatures : redirigez cette attaque sur le Veilleur ; il gagne +0/+2 avant le combat, jusqu’à la fin du tour. Recharge pendant deux tours de son camp après utilisation.',
    flavor: 'Le dernier rayon s’éteint ; sa garde ne finit jamais.',
  },
  {
    // Le cavalier sans nom — la figure Eau + Ténèbres du registre effacé. Un
    // noyé dont on a gratté le nom : l'Eau le renvoie (Rebond d'une créature de
    // coût 4 ou moins, puis une carte piochée — la marée reprend et rapporte),
    // les Ténèbres le paient (Tribut, le prix du sang). Il chevauche hors de la
    // portée des lames (Envol). Le plafond de coût (`coutMax`) est honoré par
    // `cibleRespecteCoutMax` (pose, désignation différée, IA) ; la pioche part
    // même sans cible légale, comme le Courant de retour.
    id: 'le-cavalier-sans-nom', name: 'Le cavalier sans nom',
    activation: { nom: 'Brisure de verre', cible: 'aucune', effet: { type: 'degats', amount: 1, cible: 'toutes-creatures' } },
    element: 'eau', colors: ['eau', 'tenebres'], colorCost: { eau: 1, tenebres: 1 },
    cost: 6, atk: 5, def: 5, rarity: 'mythique',
    typeLine: 'Créature légendaire — Cavalier · Spectre',
    envol: true, tribut: 2,
    arrivee: { type: 'retour-main', cible: 'creature', coutMax: 4, pioche: 1 },
    text: 'Envol — Ne peut être bloqué que par une créature avec Envol. Tribut 2 — Quand cette créature frappe directement le sorcier adverse, elle gagne +2/+0 pour cette frappe. Quand elle le touche, il perd 2 PV et vous en gagnez 2. Quand Le cavalier sans nom arrive : renvoyez une créature adverse ciblée de coût 4 ou moins dans la main de son propriétaire, puis piochez une carte. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
    flavor: 'Nul n’a gravé son nom sur la pierre ; la marée, elle, se souvient de chaque noyé.',
  },
  // ── Les Cavaliers — le cycle des cinq montures (doc 27) ────────────────
  //
  // Un cavalier par binôme de couleurs, chacun dans la langue de ses deux
  // éléments (`05-concept-cartes.md`, §11). Trois d'entre eux ouvrent une
  // paire que le catalogue n'avait jamais peinte : Braise + Eau, Eau + Neige
  // et Sable + Neige. Dans ces cinq cartes, chaque couleur du Sablier monte
  // deux fois ; Le cavalier sans nom (Eau + Ténèbres) ajoute une diagonale.
  {
    // Braise + Eau — la vapeur : l'eau qui brûle puis repousse. La Braise
    // cuit à l'arrivée, l'Eau rend à la main ce qui vient le bloquer.
    id: 'le-cavalier-de-vapeur', name: 'Le cavalier de vapeur',
    element: 'braise', colors: ['braise', 'eau'], colorCost: { braise: 1, eau: 1 },
    cost: 4, atk: 3, def: 3, rarity: 'rare',
    typeLine: 'Créature — Cavalier · Élémental',
    arrivee: { type: 'degats', amount: 2, cible: 'creature' },
    combat: { type: 'retour-main', quand: 'blocage', cible: 'creature-combattue' },
    text: 'Quand Le cavalier de vapeur arrive : il inflige 2 dégâts à une créature adverse ciblée. Quand il bloque : après les blessures de combat, la créature qu’il bloque repart dans la main de son propriétaire. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
    flavor: 'Il traverse les rangs dans un souffle blanc ; ce qu’il touche ne revient pas.',
  },
  {
    // Eau + Neige — la mer qui prend. Le gel de zone du Géant des banquises,
    // sans sa morsure : une mythique de contrôle qui fige la table entière.
    id: 'le-cavalier-du-ressac-gele', name: 'Le cavalier du ressac gelé',
    element: 'eau', colors: ['eau', 'neige'], colorCost: { eau: 1, neige: 1 },
    cost: 6, atk: 4, def: 6, rarity: 'mythique',
    typeLine: 'Créature légendaire — Cavalier · Élémental',
    defenseur: true,
    arrivee: { type: 'gel', cible: 'toutes-creatures' },
    text: 'Défenseur. Quand Le cavalier du ressac gelé arrive : gelez toutes les créatures des deux rangées adverses ; elles ne peuvent ni attaquer ni bloquer jusqu’à la fin de leur prochain tour.',
    flavor: 'La vague s’est figée debout, et lui seul continue d’avancer.',
  },
  {
    id: 'griffon-des-dunes-gelees', name: 'Griffon des dunes gelées',
    element: 'sable', colors: ['sable', 'neige'], colorCost: { sable: 1, neige: 1 },
    cost: 5, atk: 4, def: 5, rarity: 'rare',
    typeLine: 'Créature — Griffon', art: 'griffon-des-dunes-gelees',
    defenseur: true, envol: true, volDeVie: true,
    text: 'Défenseur. Envol. Vol de vie.',
    flavor: 'Là où le sable gèle, ses ailes gardent le dernier passage.',
  },
  {
    // Sable + Neige — le sablier pris dans la glace. Les compteurs d'Heures
    // du Sable paient un renfort durable de toute la rangée (Neige : le corps).
    id: 'le-cavalier-des-dunes-gelees', name: 'Le cavalier des dunes gelées',
    element: 'sable', colors: ['sable', 'neige'], colorCost: { sable: 1, neige: 1 },
    cost: 4, atk: 2, def: 4, rarity: 'rare',
    typeLine: 'Créature — Cavalier · Élémental',
    arrivee: { type: 'heures', compteurs: 2, effetFinal: [
      { type: 'buff', cible: 'creatures-alliees', atk: 1, def: 1, inclutSource: true },
    ] },
    text: 'Quand Le cavalier des dunes gelées arrive : mettez 2 compteurs d’Heures sur lui. Au début de chacun de vos tours, retirez-en un ; quand le dernier part, chacune de vos créatures, lui compris, gagne +1/+1.',
    flavor: 'Sous sa monture, le sable a durci : il porte enfin le poids des heures.',
  },
  {
    // Sable + Ténèbres — la mort qui déclenche (Ténèbres) sur une horloge de
    // Sable : le mort revient, mais pas tout de suite. Le tuer n'achète que
    // trois tours de répit, et le Tribut le fait payer à chaque fois.
    id: 'le-cavalier-du-cimetiere', name: 'Le cavalier du cimetière',
    element: 'sable', colors: ['sable', 'tenebres'], colorCost: { sable: 1, tenebres: 1 },
    cost: 5, atk: 4, def: 4, rarity: 'rare',
    typeLine: 'Créature — Cavalier · Spectre',
    tribut: 2,
    destruction: { type: 'retour-apres-tours', tours: 3 },
    text: 'Tribut 2 — Quand cette créature frappe directement le sorcier adverse, elle gagne +2/+0 pour cette frappe. Quand elle le touche, il perd 2 PV et vous en gagnez 2. Quand Le cavalier du cimetière meurt : il revient en jeu au début du troisième tour suivant, si une place est libre.',
    flavor: 'La fosse ne le garde jamais : elle le renvoie, sellé.',
  },
  {
    // Braise + Ténèbres — les dégâts bruts de la Braise, payés par la mort
    // qui déclenche des Ténèbres. Une charge qu'il coûte cher de bloquer.
    id: 'le-cavalier-du-bucher', rapidite: true, name: 'Le cavalier du bûcher',
    element: 'braise', colors: ['braise', 'tenebres'], colorCost: { braise: 1, tenebres: 1 },
    cost: 5, atk: 4, def: 3, rarity: 'rare',
    typeLine: 'Créature — Cavalier · Spectre',

    coupCritique: { chance: 0.08, fois: 2 },
    destruction: { type: 'degats', amount: 2, cible: 'toutes-creatures' },
    text: 'Rapidité. Quand Le cavalier du bûcher meurt : le bûcher s’embrase et inflige 2 dégâts à chaque créature d’une rangée adverse. Coup critique — En combat, 8 % de chances de doubler les dégâts de son attaque ou de son blocage ; contre une créature déjà blessée, il est garanti.',
    flavor: 'On l’abat, et la nuit prend feu.',
  },
  {
    id: 'archer-du-pachyderme-ardent', distance: true,
    name: 'Archer du pachyderme ardent',
    element: 'sable', colors: ['sable', 'braise'], colorCost: { sable: 1, braise: 1 },
    cost: 6, atk: 4, def: 7, rarity: 'rare',
    typeLine: 'Créature — Humain · Archer',
    coupRapide: true,
    text: 'Attaque ciblée — Il peut viser une créature adverse : il lui inflige ses dégâts sans riposte ordinaire (sauf Contre-attaque explicite), avec 8 % de chances de rater à distance.',
    flavor: 'Sous ses flèches, le désert avance à pas de géant.',
  },
  {
    id: 'chevalier-sacre-des-braises', rapidite: true,
    name: 'Chevalier sacré des braises',
    element: 'sable', colors: ['sable', 'braise'], colorCost: { sable: 1, braise: 1 },
    cost: 4, atk: 4, def: 3, rarity: 'rare',
    typeLine: 'Créature — Humain · Chevalier',

    volDeVie: true,
    coupCritique: { chance: 0.08, fois: 2 },
    contreAttaque: true,
    text: 'Rapidité. Vol de vie — Quand il inflige des dégâts, son camp récupère la moitié de ces dégâts en PV, arrondie à l’entier supérieur. Coup critique — En combat, 8 % de chances de doubler les dégâts de son attaque ou de son blocage ; contre une créature déjà blessée, il est garanti. Contre-attaque — Elle riposte aux attaques à distance, à l’Attaque ciblée et aux effets de créature adverses sur leur source ; si la source de l’effet a quitté le jeu, elle frappe le sorcier adverse. Elle riposte même si elle esquive ou est détruite.',
    flavor: 'Sa lame embrase les ténèbres, et chaque victoire ranime les siens.',
  },
  {
    id: 'chevaliere-du-baton-sacre',
    name: 'Chevalière à l’arbalète',
    element: 'sable', colors: ['sable', 'braise'], colorCost: { sable: 1, braise: 1 },
    cost: 3, atk: 2, def: 3, rarity: 'inhabituelle',
    typeLine: 'Créature — Humaine · Chevalière',
    distance: true,
    coupCritique: { chance: 0.08, fois: 2 },
    bonusContreElement: { element: 'tenebres', amount: 1 },
    text: 'À distance — Elle tire à l’arbalète depuis la ligne du fond. Coup critique — En combat, 8 % de chances de doubler les dégâts de son attaque ou de son blocage ; contre une créature déjà blessée, il est garanti. +1 dégât contre les créatures Ténèbres.',
    flavor: 'Là où son frère se jette dans la bataille, elle tire depuis l’arrière.',
  },
  {
    id: 'empereur-du-colisee',
    name: 'L’Empereur du Colisée',
    element: 'sable', colors: ['sable', 'braise'], colorCost: { sable: 1, braise: 1 },
    cost: 6, atk: 5, def: 4, rarity: 'mythique',
    typeLine: 'Créature légendaire — Humain · Empereur',
    arrivee: { type: 'destruction-cible', cible: 'creature', portee: 'tous', coutMax: 4 },
    text: 'À son arrivée : détruisez une créature ciblée de coût 4 ou moins.',
    flavor: 'Dans l’arène, un seul geste de sa main décide du dernier souffle.',
  },
];

/**
 * Les créatures-jetons : des créatures **créées par l'effet d'une carte**,
 * jamais piochées, jamais payées, jamais dans un deck ni dans la collection.
 * Tarek dresse ainsi un chien de sable à son arrivée (`arrivee.type ===
 * 'jetons'`, moteur). Une fois en jeu, un jeton se comporte comme n'importe
 * quelle créature — il attaque, bloque et meurt comme elle — et possède un coût imprimé de 1 sans payer de mana à sa création : son illustration suit la direction artistique commune
 * (`RPG-CARD-ART.md`) et il n'entre jamais dans une main (voir
 * `renvoyerEnMain`, qui le fait disparaître au lieu de le renvoyer).
 */
export const RPG_JETON_CARDS = [
  ...RPG_SOLEIL_ROUGE_JETONS,
  ...RPG_TENEBRES_JETONS,
  ...RPG_LETTRES_DE_MARQUE_JETONS,
  {
    id: 'chien-de-sable', rapidite: true,
    name: 'Chien de sable',
    // Le pluriel du journal quand plusieurs chiens sont créés par un effet.
    pluriel: 'chiens de sable',
    element: 'sable',
    cost: 1,
    atk: 1,
    def: 1,
    rarity: 'commune',
    kind: 'creature',
    jeton: true,

    typeLine: 'Créature-jeton — Chien de sable',
    text: 'Un chien de sable créé par Tarek à son arrivée : 1/1 avec Rapidité, de coût 1.',
    flavor: 'Il se lève du sable comme la dune se lève du vent.',
  },
  {
    id: 'guepard', rapidite: true,
    name: 'Guépard',
    // Le pluriel du journal (« le roi Kusayla crée 1 guépard »).
    pluriel: 'guépards',
    element: 'sable',
    cost: 1,
    atk: 2,
    def: 1,
    rarity: 'commune',
    kind: 'creature',
    jeton: true,

    typeLine: 'Créature-jeton — Guépard',
    text: 'Un guépard créé par le roi Kusayla à son arrivée : 2/1 avec Rapidité, de coût 1.',
    flavor: 'Il ne suit pas le roi : il arrive avant lui.',
  },
  {
    id: 'serpent-des-citernes',
    name: 'Serpent des citernes',
    pluriel: 'serpents des citernes',
    element: 'eau',
    cost: 1,
    atk: 1,
    def: 1,
    rarity: 'commune',
    kind: 'creature',
    jeton: true,
    typeLine: 'Créature-jeton — Serpent',
    text: 'Un serpent des citernes appelé par le Bâton : 1/1.',
    flavor: 'Il garde les citernes sans relâche.',
  },
  {
    id: 'chien-zombie-des-salines',
    name: 'Chien zombie des salines',
    pluriel: 'chiens zombies des salines',
    element: 'sable',
    cost: 1,
    atk: 1,
    def: 1,
    rarity: 'commune',
    kind: 'creature',
    jeton: true,
    poison: { degats: 1, tours: 2 },
    typeLine: 'Créature-jeton — Chien zombie',
    text: 'Poison — Quand ce Chien blesse une créature, la victime perd 1 PV au début de chacun de ses deux prochains tours. Une nouvelle blessure renouvelle la durée sans cumuler les dégâts.',
    flavor: 'Le natron a blanchi ses crocs ; le poison, lui, n’a pas séché.',
  },
];

/**
 * Les Tours de défense sont de vraies créatures de collection : elles se
 * piochent, se jouent et figurent dans le catalogue. Elles ne sont pas des
 * jetons — aucune carte ne les crée directement — malgré leur ancienne place
 * à côté des jetons.
 */
export const RPG_TOUR_CARDS = [
  {
    id: 'tour-de-braise',
    name: 'Tour de Braise',
    element: 'braise',
    cost: 3,
    atk: 0,
    def: 4,
    rarity: 'commune',
    typeLine: 'Créature — Tour de défense',
    art: 'tour-de-braise',
    mur: true,
    doitBloquer: true,
    prioriteAttaqueRapide: true,
    defenseur: true,
    clairvoyance: true,
    arrivee: { type: 'degats', amount: 1, cible: 'creature' },
    combat: { type: 'degats-creature-combattue', amount: 1, quand: 'blocage', sourceType: 'capacite' },
    text: 'Mur — Ne peut ni attaquer ni être équipée ; doit bloquer si possible. Défenseur. Clairvoyance. Quand la Tour arrive : infligez 1 dégât à une créature adverse. Quand la Tour bloque une créature, elle lui inflige 1 dégât avant les blessures de combat.',
    flavor: 'Elle brûle ceux qui osent s’en approcher.',
  },
  {
    id: 'tour-des-flots',
    name: 'Tour des Flots',
    element: 'eau',
    cost: 3,
    atk: 0,
    def: 4,
    combat: { type: 'retour-main', quand: 'blocage', cible: 'creature-combattue' },
    rarity: 'commune',
    typeLine: 'Créature — Tour de défense',
    art: 'tour-des-flots',
    combat: { type: 'retour-main', quand: 'blocage', cible: 'creature-combattue' },
    mur: true,
    doitBloquer: true,
    prioriteAttaqueRapide: true,
    defenseur: true,
    clairvoyance: true,
    arrivee: { type: 'soin', amount: 2 },
    text: 'Mur — Ne peut ni attaquer ni être équipée ; doit bloquer si possible. Défenseur. Clairvoyance. Quand la Tour arrive : vous récupérez 2 points de vie. Quand elle bloque : après l’assignation des blessures de combat, elle renvoie l’attaquant dans la main de son propriétaire. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
    flavor: 'Les vagues se brisent contre ses fondations sans fin.',
  },
  {
    id: 'tour-de-sable',
    name: 'Tour de Sable',
    element: 'sable',
    cost: 4,
    atk: 1,
    def: 6,
    rarity: 'inhabituelle',
    typeLine: 'Créature — Tour de défense',
    art: 'tour-de-sable',
    mur: true,
    doitBloquer: true,
    prioriteAttaqueRapide: true,
    defenseur: true,
    clairvoyance: true,
    arrivee: { type: 'bouclier', amount: 1, cible: 'creature-amie', choisirCible: true, cibleSoi: true },
    text: 'Mur — Ne peut ni attaquer ni être équipée ; doit bloquer si possible. Défenseur. Clairvoyance. Quand la Tour arrive : une créature alliée ciblée reçoit un bouclier — le prochain effet de créature adverse qui l’atteint, même de zone, est bloqué.',
    flavor: 'Le désert lui-même se dresse en rempart.',
  },
  {
    id: 'tour-de-neige',
    name: 'Tour de Neige',
    element: 'neige',
    cost: 4,
    atk: 0,
    def: 3,
    rarity: 'rare',
    typeLine: 'Créature — Tour de défense',
    art: 'tour-de-neige',
    mur: true,
    doitBloquer: true,
    prioriteAttaqueRapide: true,
    defenseur: true,
    clairvoyance: true,
    arrivee: { type: 'gel', cible: 'creature' },
    text: 'Mur — Ne peut ni attaquer ni être équipée ; doit bloquer si possible. Défenseur. Clairvoyance. Quand la Tour arrive : une créature adverse ciblée est gelée et ne peut pas attaquer ou bloquer jusqu’à la fin du prochain tour.',
    flavor: 'Le froid l’enveloppe, et le temps s’arrête.',
  },
  {
    id: 'tour-des-tenebres',
    name: 'Tour des Ténèbres',
    element: 'tenebres',
    set: 'balance-des-heures',
    cost: 5,
    atk: 1,
    def: 5,
    rarity: 'mythique',
    typeLine: 'Créature — Tour de défense',
    art: 'tour-des-tenebres',
    mur: true,
    doitBloquer: true,
    prioriteAttaqueRapide: true,
    defenseur: true,
    clairvoyance: true,
    arrivee: { type: 'destruction-coutmax', coutMax: 2, cible: 'creatures-adverses' },
    text: 'Mur — Ne peut ni attaquer ni être équipée ; doit bloquer si possible. Défenseur. Clairvoyance. Quand la Tour arrive : les créatures adverses de coût 2 ou moins sont détruites.',
    flavor: 'L’ombre qu’elle projette étouffe toute lumière.',
  },
];

/** Retrouve une créature-jeton par son identifiant. */
export function jetonById(id) {
  return RPG_JETON_CARDS.find((card) => card.id === id)
    ?? RPG_TOUR_OUBLIEE_JETONS.find((card) => card.id === id)
    ?? null;
}

export function creatureById(id) {
  return RPG_CREATURE_CARDS.find((card) => card.id === id)
    ?? RPG_ASCENSION_CARDS.find((card) => card.id === id)
    ?? RPG_TOUR_CARDS.find((card) => card.id === id)
    ?? RPG_JETON_CARDS.find((card) => card.id === id)
    // Les créatures de la Tour Oubliée : jouées par la seule IA, jamais
    // collectionnables — elles n'entrent pas dans `RPG_DUEL_CARDS`.
    ?? RPG_TOUR_OUBLIEE_CREATURES.find((card) => card.id === id)
    ?? null;
}

/**
 * Les héros en cartes jouables (façon arpenteurs) : mêmes images 4:5 que
 * sur la table, stats à l'échelle du duel, une capacité d'arrivée chacun.
 * Ils ne sont pas dans la main de départ — ils vivent dans le paquet.
 */
export const RPG_HERO_CARDS = [
  {
    id: 'souverain-de-la-lune-noire', name: 'Souverain de la lune noire',
    activation: { nom: 'Réanimation', cible: 'aucune', sortAssocie: 'reanimation', effet: { type: 'reanimation' } },
    set: 'soldats-de-la-lune', element: 'sable', colors: ['sable', 'tenebres'],
    colorCost: { sable: 1, tenebres: 1 }, cost: 6, atk: 5, def: 5,
    rarity: 'mythique', kind: 'hero', typeLine: 'Créature légendaire — Humain et Vampire',
    volDeVie: true, envol: true,
    arrivee: { type: 'combat', cible: 'creature' },
    text: 'Envol — Il ne peut être bloqué que par une créature avec Envol. Vol de vie — Chaque fois qu’il inflige des dégâts, vous gagnez la moitié de ces dégâts en points de vie, arrondie à l’entier supérieur. Quand il arrive : il se bat contre une créature adverse ciblée ; chacun inflige à l’autre des dégâts égaux à son attaque.',
    flavor: 'Sous la lune noire, même le temps attend son duel.',
  },
  {
    id: 'salem', rapidite: true,
    name: 'SALEM',
    role: 'Le Sondeur',
    element: 'sable',
    cost: 2,
    atk: 1,
    def: 2,
    rarity: 'mythique',
    kind: 'hero',
    typeLine: 'Créature légendaire — Héros',
    activation: { nom: 'Le Sondeur', niveauMinimum: 3, cible: 'creature', effet: { type: 'degats', cible: 'creature', amount: 3, adversaireSeulement: true, etourdissement: true } },
    art: 'salem-niveau-1',
    evolution: { niveaux: [
      { atk: 1, def: 2, art: 'salem-niveau-1' },
      { atk: 2, def: 3, art: 'salem-niveau-2' },
      { atk: 3, def: 4, art: 'salem' },
    ] },
    text: 'Rapidité. Évolution — Au début de chacun de vos tours, gagne un niveau, jusqu’au niveau 3. Niveau 1 : 1/2. Niveau 2 : 2/3. Niveau 3 : 3/4. Conserve Rapidité à tous les niveaux. Le Sondeur est disponible uniquement au niveau 3.',
    flavor: 'On ne monte pas un étage condamné sans redescendre.',
  },
  {
    id: 'yamina',
    name: 'YAMINA',
    role: 'L’Horlogère',
    element: 'eau',
    cost: 3,
    atk: 2,
    def: 4,
    rarity: 'mythique',
    kind: 'hero',
    typeLine: 'Créature légendaire — Héros',
    arrivee: { type: 'soin-creatures', amount: 2, etJoueur: 5 },
    text: 'Quand Yamina arrive : soignez chacune de vos créatures de 2, et vous regagnez 5 PV.',
    flavor: 'Je compte avant de signer.',
  },
  {
    id: 'boualem',
    name: 'BOUALEM',
    role: 'Le Puisatier',
    element: 'eau',
    cost: 4,
    atk: 3,
    def: 4,
    rarity: 'mythique',
    kind: 'hero',
    typeLine: 'Créature légendaire — Héros',
    text: 'Une fois par partie, quand un effet adverse cible Boualem, il le contre : l’effet n’est pas annulé, il est relancé sur une nouvelle cible légale. C’est celui qui joue Boualem — jamais le contrôleur de l’effet — qui la choisit, parmi toutes les créatures de la table, y compris celles du lanceur. Sans cible légale, l’effet se dissipe.',
    flavor: 'Moi je fais monter ce qui aide.',
  },
  {
    id: 'feriel', rapidite: true,
    name: 'FÉRIEL',
    role: 'La Souffleuse de verre',
    element: 'braise',
    cost: 4,
    atk: 3, def: 2,
    rarity: 'mythique',
    kind: 'hero',
    typeLine: 'Créature légendaire — Héros',
    activation: { nom: 'Tempête de verre', niveauMinimum: 3, cible: 'creature-adverse',
      effet: { type: 'degats', amount: 4, secondAmount: 2, choixDegats: true, cible: 'creature', adversaireSeulement: true, exclutSites: true } },
    art: 'feriel',
    evolution: { niveaux: [
      { atk: 3, def: 2, art: 'feriel' },
      { atk: 4, def: 3, art: 'feriel-niveau-2', clairvoyance: true },
      { atk: 5, def: 4, art: 'feriel-niveau-3', clairvoyance: true },
    ] },
    text: 'Évolution — Au début de chacun de vos tours, gagne un niveau, jusqu’au niveau 3. N1 : 3/2, Rapidité. N2 : 4/3, gagne Clairvoyance. N3 : 5/4, conserve Clairvoyance et gagne Tempête de verre : à la place de son attaque, inflige 4 dégâts à une créature adverse à portée ou 2 dégâts à chacune de deux créatures adverses distinctes. Recharge pendant deux tours de son camp après utilisation. En Conquête, la cible unique reste dans sa colonne physique et le choix de deux cibles reste limité aux voies partagées. Clairvoyance voit les infiltrés en combat, pas avec les effets activés.',
    flavor: 'Le verre se souvient du feu.',
  },
  {
    id: 'tarek',
    name: 'TAREK',
    role: 'Le Porteur',
    element: 'sable',
    cost: 3,
    atk: 2,
    def: 3,
    rarity: 'mythique',
    kind: 'hero',
    typeLine: 'Créature légendaire — Héros',
    // Aura de voisinage : seules les créatures Sable des deux cases qui
    // entourent Tarek reçoivent le bonus ; Tarek ne se renforce plus lui-même.
    aura: { type: 'buff-element', element: 'sable', atk: 1, def: 1, camps: 'camp' },
    evolution: { niveaux: [
      { atk: 2, def: 3, art: 'tarek-niveau-1' },
      { atk: 3, def: 4, art: 'tarek-niveau-2' },
      { atk: 4, def: 5, art: 'tarek', effetEvolution: { type: 'jetons', jeton: 'chien-de-sable', nombre: 2, prioriteGaucheDroite: true } },
    ] },
    art: 'tarek-niveau-1',
    text: 'Évolution — Au début de chacun de vos tours, gagne un niveau, jusqu’au niveau 3. Niveau 1 : 2/3. Niveau 2 : 3/4. Niveau 3 : 4/5 ; en atteignant ce niveau, invoque gratuitement deux chiens de sable 1/1 de coût 1 avec Rapidité, de préférence un à sa gauche et un à sa droite ; sinon sur les autres cases libres autorisées. Tant que Tarek est en jeu, vos créatures Sable adjacentes gagnent +1/+1.',
    flavor: 'Il frappe avec ce qu’il porte.',
  },
  {
    id: 'tin-hinan',
    name: 'Tin Hinan, mère des pistes',
    role: 'Matriarche touarègue',
    element: 'sable',
    cost: 5,
    atk: 3,
    def: 3,
    rarity: 'mythique',
    kind: 'hero',
    typeLine: 'Créature légendaire — Matriarche touarègue',
    art: 'tin-hinan-des-pistes',
    arrivee: { type: 'infiltration', cible: 'autres-allies', tours: 1 },
    text: 'Quand Tin Hinan arrive : vos autres créatures gagnent Infiltration jusqu’à la fin du tour.',
    flavor: 'Dans la mémoire des pistes, elle ouvre la route et rassemble les siens.',
  },
  {
    id: 'kusayla-roi-des-imazighen',
    name: 'Le roi Kusayla',
    role: 'Le Roi de Tahouda',
    // Le roi de la lumière couchante : le Sable de sa terre, les Ténèbres de la
    // nuit où il frappe. Payer 5 manas exige donc au moins un Sable et un
    // Ténèbres (voir `cardColorCost`), et son cadre se partage en deux.
    element: 'sable',
    colors: ['sable', 'tenebres'],
    colorCost: { sable: 1, tenebres: 1 },
    cost: 5,
    atk: 5,
    def: 3,
    rarity: 'mythique',
    kind: 'hero',
    typeLine: 'Créature légendaire — Roi amazigh',
    art: 'kusayla-roi-des-imazighen',
    // Le roi awraba qui arrêta l’invasion à Tahouda : il rend les coups qu’on
    // lui porte (Contre-attaque), ajoute 8 points de chance d’Esquive aux 8 % de base, et
    // son guépard entre avec lui (jeton).
    contreAttaque: true,
    esquive: true,
    arrivee: { type: 'jetons', jeton: 'guepard', nombre: 1 },
    text: 'Le guépard du roi — Quand Kusayla arrive : un guépard 2/1 avec Rapidité de coût 1 entre en jeu sans payer de mana. Esquive — 8 points de chance d’esquive supplémentaires, en plus des 8 % de base, contre une attaque ou un effet de créature adverse, notamment d’arrivée, de mort ou activé. Contre-attaque — Elle riposte aux attaques à distance, à l’Attaque ciblée et aux effets de créature adverses sur leur source ; si la source de l’effet a quitté le jeu, elle frappe le sorcier adverse. Elle riposte même si elle esquive ou est détruite.',
    flavor: 'Il laissa l’envahisseur s’engager dans le défilé, puis referma les dunes sur lui — et son fauve courait déjà devant.',
  },
  {
    id: 'ifrit-al-ahmar',
    activation: { nom: 'Confluence des étincelles', cible: 'aucune', sortAssocie: 'confluence-des-etincelles', effet: { type: 'renfort-choisi', zone: 'main', typeImprime: 'Djinn', coutMax: 3, nombre: 2, automatique: true } },
    name: 'Ifrit al-Ahmar, seigneur des braises',
    role: 'Souverain des cendres',
    element: 'braise',
    cost: 5,
    atk: 3,
    def: 6,
    protection: { contre: 'eau' },
    rarity: 'mythique',
    kind: 'hero',
    typeLine: 'Créature légendaire — Djinn · Démon · Minotaure',
    art: 'ifrit-al-ahmar',
    // Le seigneur des braises ne brûle plus la table en arrivant : il garde
    // seulement son souffle de crit et sa résonance de djinn. Il souffle de
    // loin — **à distance**, comme avant l'Attaque ciblée qu'il a perdue.
    distance: true,
    coupCritique: { chance: 0.08, fois: 2 },
    resonance: 2, resonanceDefense: 0, resonanceTribu: 'djinn', resonanceExclutSource: true,
    text: 'Bouclier d’Eau — Bloque le prochain effet adverse d’arrivée, de mort ou activé d’Eau, puis se brise. Résonance djinn — Les autres Djinns des deux camps gagnent +2/+0 tant qu’il est en jeu. Coup critique — En combat, 8 % de chances de doubler les dégâts de son attaque ou de son blocage ; contre une créature déjà blessée, il est garanti.',
    flavor: 'Une ancienne histoire de feu, racontée sans fin au bord des dunes.',
  },
  // ── Serment des Neuf Hivers : les figures du Nord, jamais nommées « dieux » ──
  {
    id: 'pere-des-corbeaux',
    activation: { nom: 'Tempête de foudre et de givre', cible: 'aucune', sortAssocie: 'tempete-de-foudre-et-de-givre', effet: { type: 'degats', amount: 3, cible: 'toutes-autres' } },
    name: 'LE PÈRE DES CORBEAUX',
    role: 'Celui qui sait',
    element: 'neige',
    cost: 6,
    atk: 3,
    def: 5,
    rarity: 'mythique',
    kind: 'hero',
    typeLine: 'Créature légendaire — Héros',
    art: 'pere-des-corbeaux',
    envol: true,
    // Ses corbeaux portent ses coups : il reste **à distance**, deux cases et
    // le fond, même sans l'Attaque ciblée qu'il a perdue.
    distance: true,
    tenacite: true,
    arrivee: { type: 'exil', cible: 'creature', coutMax: 4 },
    text: 'Envol — Ne peut être bloqué que par une créature avec Envol. Tenacité — Une fois par partie, quand il meurt (sauf exilé ou sacrifié), il revient en jeu au début de votre prochain tour avec 1 point de défense. Quand il arrive : ses corbeaux emportent une créature de coût 4 ou moins — elle est exilée, retirée de la partie.',
    flavor: 'Il a donné un œil pour savoir, et ne l’a jamais regretté.',
  },
  {
    id: 'maitre-du-marteau',
    activation: { nom: 'Éclair du marteau', cible: 'creature', effet: { type: 'degats', amount: 3, cible: 'creature' } },
    name: 'LE MAÎTRE DU MARTEAU',
    role: 'Le Tonnerre',
    element: 'neige',
    cost: 6,
    atk: 5,
    def: 5,
    rarity: 'mythique',
    kind: 'hero',
    typeLine: 'Créature légendaire — Héros',
    art: 'maitre-du-marteau',
    furie: 3,
    // La Furie du Tonnerre ne frappe pas seulement plus fort : tant qu'elle
    // tient, le Maître gagne aussi Overkill et Envol (voir `furieGains` dans
    // `rpgDuel.js`). Ces deux mots-clés ne sont donc pas imprimés à part.
    furieGains: { overkill: true, envol: true },
    tenacite: true,
    // « son marteau frappe » : 3 dégâts à une créature **ou** au sorcier
    // adverse. La cible se désigne sur la table, comme pour un Trait de braise.
    arrivee: { type: 'degats', amount: 3, cible: 'creature', cibles: ['creature', 'sorcier'] },
    contreAttaque: true,
    text: 'Quand il arrive : son marteau frappe — 3 dégâts à une créature ou au sorcier adverse, au choix. Furie 3. Tant que sa Furie est active, il gagne aussi Overkill et Envol. Tenacité — Une fois par partie, quand il meurt (sauf exilé ou sacrifié), il revient en jeu au début de votre prochain tour avec 1 point de défense ; son effet d’arrivée se déclenche alors de nouveau. Contre-attaque — Elle riposte aux attaques à distance, à l’Attaque ciblée et aux effets de créature adverses sur leur source ; si la source de l’effet a quitté le jeu, elle frappe le sorcier adverse. Elle riposte même si elle esquive ou est détruite.',
    flavor: 'Le tonnerre n’est pas un bruit : c’est un rendez-vous — et son marteau, lui, retrouve toujours sa main.',
  },
  {
    id: 'dame-des-neuf-mondes',
    name: 'LA DAME DES NEUF MONDES',
    role: 'La Gardienne du foyer',
    element: 'neige',
    cost: 4,
    atk: 2,
    def: 5,
    rarity: 'mythique',
    kind: 'hero',
    typeLine: 'Créature légendaire — Héros',
    art: 'dame-des-neuf-mondes',
    // Elle tient le fil des maisons depuis l'autre rive : **à distance**,
    // comme quand son Attaque ciblée la rangeait déjà au fond.
    distance: true,
    arrivee: { type: 'soin', amount: 8 },
    text: 'Quand elle arrive : vous récupérez 8 points de vie.',
    flavor: 'Elle tient le fil de toutes les maisons à la fois.',
  },
  {
    id: 'serpent-du-monde',
    name: 'LE SERPENT DU MONDE',
    role: 'Celui qui entoure',
    element: 'neige',
    cost: 6,
    atk: 5,
    def: 6,
    rarity: 'mythique',
    kind: 'hero',
    typeLine: 'Créature légendaire — Serpent',
    art: 'serpent-du-monde',
    bouclierInitial: true,
    overkill: true,
    // La mue du monde : chaque camp vide sa main au cimetière, puis pioche
    // trois cartes neuves (moteur : case 'mue-mondiale').
    arrivee: { type: 'mue-mondiale', pioche: 3 },
    text: 'Quand le Serpent du monde arrive : chaque joueur défausse toute sa main, puis pioche 3 cartes. Bouclier — Le premier effet de créature adverse qui l’atteint est bloqué, puis son bouclier tombe. Overkill — Quand il attaque et qu’on le bloque, l’excédent de sa force au-delà des bloqueurs perce jusqu’au sorcier adverse.',
    flavor: 'Il mord sa propre queue dans la glace, et le monde tient debout.',
  },
  // Le Père des corbeaux retourné : la figure hybride de la Tour du Corbeau.
  ...RPG_CORBEAU_FIGURES,
];

export function heroById(id) {
  return RPG_HERO_CARDS.find((card) => card.id === id)
    ?? RPG_TOUR_OUBLIEE_CREATURES.find((card) => card.id === id && card.kind === 'hero')
    ?? null;
}

/** Toute carte jouable du duel : créature ou héros. */
export function duelCardById(id) {
  return creatureById(id) ?? heroById(id);
}

/*
 * Les sept decks du jeu sont composés en fin de fichier à partir de recettes
 * et du catalogue. Ils gardent leurs mécaniques de signature, leurs mythiques
 * de signature et un quota global de rares ; le composeur complète les places restantes
 * par puissance. Le reste des cartes de ces paliers reste à obtenir au Souk.
 */

/**
 * Illustrations provisoires : une carte dont le plein art n'est pas encore
 * peint peut être déclarée ici — elle affiche alors un recadrage étalonné d'une
 * illustration existante (direction artistique : `RPG-CARD-ART.md`). La liste
 * est vide : toutes les cartes hors terrain du Serment des Neuf Hivers, Eirik
 * compris, le Glacier et sa variante ont leur peinture dédiée. Chaque entrée doit
 * disparaître le jour où la peinture originale remplace le fichier
 * `public/cards/<id>.jpg`.
 */
export const RPG_ART_PROVISOIRE = [];

/**
 * Raretés d'exception : une seule copie par deck. Les raretés du Sablier sont
 * celles de Magic — commune, inhabituelle, rare, mythique — et seule la
 * mythique est unique.
 */
export const CARD_UNIQUE_RARITIES = ['mythique'];

/** Exemplaires autorisés dans un deck : terrains illimités, raretés d'exception
 *  et chaque arme à un exemplaire, tout le reste à deux. */
export function cardCopyLimit(card) {
  if (card?.kind === 'terrain') return Infinity;
  if (carteEstArme(card)) return 1;
  return CARD_UNIQUE_RARITIES.includes(card?.rarity) ? 1 : 2;
}

/** Cartes conservées dans les archives, mais incompatibles avec le mana automatique. */
/**
 * Les raretés que **l'étal du Souk vend à l'unité** (doc 13, D10). La commune en
 * est absente, et ce n'est pas un oubli : sa seconde copie ne s'achète nulle
 * part, donc on ne la compte pas — le playset suit la seule possession
 * (`carteEnPlayset`, `rpgCollection.js`). Le prix, lui, se lit côté Souk.
 */
export const RARETES_A_LETAL = Object.freeze(['inhabituelle', 'rare', 'mythique']);

/** Une carte est-elle vendable à l'unité ? Le format sans terrain d'abord. */
export const carteVendueALUnite = (carte) => carteJouableSansTerrain(carte)
  && RARETES_A_LETAL.includes(carte.rarity);

export const RPG_CARTES_HORS_FORMAT = Object.freeze([...RPG_SORTS_TRANSFERES, ...RPG_EQUIPEMENTS_RETIRES]);
export const carteJouableSansTerrain = (carte) => Boolean(carte && carte.kind !== 'terrain' && !carte.ascension
  && !RPG_CARTES_HORS_FORMAT.includes(carte.id));

/**
 * Conversion déterministe des anciennes recettes. Ne modifie jamais la source.
 * Les cartes ajoutées respectent l'identité et les quotas ; avec une collection,
 * seules les cartes possédées peuvent compléter un ancien deck maison.
 *
 * `limiteDe` remplace le plafond de copies (le quota de rareté par défaut) : la
 * réparation des decks maison y passe par le stock possédé (doc 13, D10), pour ne
 * jamais réintroduire une copie que le joueur n'a pas payée.
 */
export function convertirDeckSansTerrain(ids, collection = null, limiteDe = cardCopyLimit) {
  const resultat = ids.filter((id) => carteJouableSansTerrain(cardById(id)));
  const couleurs = [...new Set(resultat.flatMap((id) => cardColors(id)))];
  if (!couleurs.length) couleurs.push('sable');
  const comptes = {};
  const retenues = resultat.filter((id) => {
    comptes[id] = (comptes[id] ?? 0) + 1;
    return comptes[id] <= limiteDe(cardById(id));
  }).slice(0, RPG_DECK_TAILLE);
  const candidats = RPG_DUEL_CARDS.filter((carte) => carteJouableSansTerrain(carte)
    && cardColors(carte).every((c) => couleurs.includes(c))
    && (!collection || collection.includes(carte.id)))
    .sort((a, b) => (a.cost ?? Infinity) - (b.cost ?? Infinity) || a.id.localeCompare(b.id));
  // D'abord les cartes de la recette, puis les renforts du catalogue.
  const ordre = [...new Set([...retenues, ...candidats.map((c) => c.id)])];
  for (const id of ordre) {
    if (collection && !collection.includes(id)) continue;
    while (retenues.length < RPG_DECK_TAILLE && retenues.filter((c) => c === id).length < limiteDe(cardById(id))) retenues.push(id);
    if (retenues.length === RPG_DECK_TAILLE) break;
  }
  return retenues;
}

/** Format commun : vingt cartes, zéro terrain, une à deux couleurs. */
export function rpgValiderDeck(deck) {
  if (!Array.isArray(deck) || deck.length !== RPG_DECK_TAILLE) return { ok: false, raison: '20 cartes exigées' };
  const comptes = {};
  const couleurs = new Set();
  for (const id of deck) {
    const carte = cardById(id);
    if (equipementRetire(id)) return { ok: false, raison: `${carte?.name ?? id} est retiré du jeu : remplacez cette carte.` };
    if (sortTransfere(id)) return { ok: false, raison: `${carte?.name ?? id} est devenu une capacité de créature : remplacez cette carte.` };
    if (!carteJouableSansTerrain(carte)) return { ok: false, raison: `carte hors format : ${id}` };
    cardColors(carte).forEach((c) => couleurs.add(c));
    comptes[id] = (comptes[id] ?? 0) + 1;
    if (comptes[id] > cardCopyLimit(carte)) return { ok: false, raison: `${id} ${carte.rarity} en ${comptes[id]} exemplaires (${cardCopyLimit(carte)} max)` };
  }
  if (couleurs.size < 1 || couleurs.size > 2) return { ok: false, raison: '1 à 2 couleurs exigées' };
  return { ok: true, terrains: 0 };
}

/**
 * Les terrains — façon Magic : piochés, posés (UN par tour), engagés pour
 * produire un mana de leur couleur. Montagne → braise, Mer → eau,
 * Désert → sable.
 */
/** Les terrains sont retirés du jeu : plus aucune carte de ce type. */
export const RPG_TERRAIN_CARDS = Object.freeze([]);

export function terrainById(id) {
  return RPG_TERRAIN_CARDS.find((card) => card.id === id) ?? null;
}

/**
 * Les magies — les sorts du set : payées en or, résolues puis
 * consommées. Comme à Magic, certaines ciblent les créatures,
 * d'autres (parfois) les sorciers.
 */
const RPG_MAGIE_CARDS_ARCHIVES = [
  ...RPG_ASCENSION_SUPPORT_SPELLS,
  ...RPG_SORTS_INVOCATION,
  ...RPG_DRAGONS_MAGIES,
  {
    id: 'chute-des-cieux', name: 'Chute des cieux',
    element: 'sable', kind: 'magie', cost: 2, rarity: 'inhabituelle',
    typeLine: 'Sorcellerie — Sable',
    cibles: ['creature', 'creature-amie'],
    effet: { type: 'destruction-cible', cible: 'creature', envolSeulement: true },
    text: 'Détruisez une créature ciblée avec Envol. Son propriétaire récupère la moitié de son coût imprimé en or, arrondie à l’inférieur.',
    flavor: 'Même le ciel doit rendre au désert ce qui lui appartient.',
  },
  {
    id: 'memoire-de-l-armurerie', cost: 4, name: 'Mémoire de l’armurerie', element: 'sable', kind: 'magie',
    typeLine: 'Sorcellerie — Sable',  rarity: 'rare', cibles: ['creature-amie'],
    effet: { type: 'equiper-cimetiere', cible: 'creature-amie' },
    text: 'Équipez une créature alliée ciblée avec une arme de votre cimetière.',
    flavor: 'Les armes oubliées attendent une main nouvelle.',
  },
  ...RPG_CORBEAU_MAGIES,
  ...RPG_SOLEIL_ROUGE_MAGIES,
  ...RPG_TENEBRES_MAGIES,
  ...RPG_LETTRES_DE_MARQUE_MAGIES,
  {
    id: 'trait-de-braise',
    name: 'Trait de braise',
    element: 'braise',
    kind: 'magie',
    typeLine: 'Magie Rapide — Braise',
    art: 'trait-de-braise',

    rarity: 'commune',
    instant: true,
    cibles: ['creature', 'sorcier'],
    effet: { type: 'degats', amount: 3, cible: 'creature' },
    // Le Lien de la Lionne : le trait devient son souffle — 4 dégâts, le
    // chiffre exact qu'elle imprime à l'arrivée. La braise se répond.
    lien: { ancre: 'lionne-du-midi-ardent', effet: { amount: 4 } },
    text: '3 dégâts à une créature ou un sorcier ciblés. Avec La Lionne du midi ardent en jeu : 4 dégâts au lieu de 3.',
    flavor: 'Une étincelle suffit, au souk.',
  },
  {
    id: 'brise-lame',
    name: 'Brise-lame',
    element: 'braise',
    kind: 'magie',
    typeLine: 'Magie Rapide — Braise',
    art: 'brise-lame',

    rarity: 'inhabituelle',
    instant: true,
    cibles: ['creature'],
    // Nouvelle réponse Braise à l'équipement : la cible doit porter une arme
    // (prototype `entite.arme` ou Sabre maudit `entite.armes`). La pioche
    // reste acquise même si l'Esquive annule la destruction.
    effet: { type: 'destruction-arme', cible: 'creature', pioche: 1 },
    // Le Lien du serpent : les écailles d'Orochi brisent l'acier sans se
    // refermer — la lame tombe, et le lanceur pioche une carte de plus.
    lien: { ancre: 'orochi', effet: { pioche: 2 } },
    text: 'Magie Rapide — Détruisez une arme équipée à une créature adverse, puis piochez une carte. Avec Orochi en jeu : 2 cartes piochées au lieu d’une.',
    flavor: 'Le fer retourne au feu ; la main qui le tenait reste vide.',
  },
  {
    id: 'eau-de-la-source', cost: 2,
    name: 'Eau de la source',
    element: 'eau',
    kind: 'magie',
    typeLine: 'Sorcellerie — Eau',
    art: 'eau-de-la-source',

    rarity: 'commune',
    cibles: ['soi'],
    effet: { type: 'soin', amount: 4 },
    lien: { ancre: 'source-de-bimini', effet: { amount: 6 } },
    text: 'Vous récupérez 4 points de vie. Avec La Source de Bimini en jeu : 6 PV au lieu de 4.',
    flavor: 'Elle a le goût d’avant le sable.',
  },
  {
    id: 'rapport-du-greffier', cost: 3,
    name: 'Rapport du greffier',
    element: 'sable',
    kind: 'magie',
    typeLine: 'Sorcellerie — Sable',
    art: 'rapport-du-greffier',

    rarity: 'commune',
    cibles: ['soi'],
    effet: { type: 'pioche', amount: 2 },
    text: 'Piochez deux cartes.',
    flavor: 'Toute demande reçoit sa réponse. Écrite deux fois.',
  },
  {
    id: 'lame-de-mer', cost: 4,
    name: 'Lame de mer',
    element: 'eau',
    kind: 'magie',
    typeLine: 'Sorcellerie — Eau',
    art: 'lame-de-mer',

    rarity: 'commune',
    cibles: ['creature'],
    // `exilEnMourant` : si la créature ne survit pas à la morsure, elle est
    // exilée au lieu de rejoindre le cimetière (case 'debuff' du moteur).
    effet: { type: 'debuff', atk: -3, def: -3, cible: 'creature', exilEnMourant: true },
    // Le Lien des Mâchoires : la lame mord un cran plus profond — -4/-4.
    // L'exil, lui, ne change pas : ce qui tombe sous la morsure disparaît.
    lien: { ancre: 'seigneur-des-machoires', effet: { atk: -4, def: -4 } },
    text: 'La Lame de mer donne -3/-3 à une créature ciblée. Si sa défense tombe en dessous de 1, elle est détruite et exilée au lieu de rejoindre le cimetière. Avec Le Seigneur des mâchoires en jeu : -4/-4 au lieu de -3/-3.',
    flavor: 'La vague coupe plus propre que le couteau.',
  },
  {
    id: 'rempart-de-dunes',
    name: 'Rempart de dunes',
    element: 'sable',
    kind: 'magie',
    typeLine: 'Magie Rapide — Sable',
    art: 'rempart-de-dunes',
    instant: true,

    rarity: 'commune',
    cibles: ['soi'],
    // Le mur de sable ne grandit pas les siens : il les tient debout le temps
    // de l’échange. `tours: 1` = le bonus ne dépasse pas le tour pendant lequel
    // il a été joué (carnet `bonusTemporaires` du moteur, soldé à `rpgFinDeTour`).
    effet: { type: 'buff', atk: 0, def: 3, tours: 1 },
    // Le Lien des Ailes d'or : la Dame prête sa lumière. Le rempart garde sa
    // taille (+0/+3), mais chaque créature touchée reçoit en plus un bouclier
    // — la parade anti-sort du jeu, celle qu'elle porte elle-même.
    lien: { ancre: 'dame-aux-ailes-d-or', effet: { bouclier: 1 } },
    text: 'Magie Rapide — Vos créatures gagnent +0/+3 jusqu’à la fin du tour. Avec La Dame aux ailes d’or en jeu : un bouclier en plus, sur chaque créature.',
    flavor: 'Le vent bâtit plus vite que les maçons, et il emporte aussi vite.',
  },
  {
    id: 'tempete-de-sable', cost: 5,
    name: 'Tempête de sable',
    element: 'sable',
    kind: 'magie',
    typeLine: 'Sorcellerie — Sable',
    art: 'tempete-de-sable',

    rarity: 'rare',
    cibles: ['toutes'],
    effet: { type: 'degats', amount: 3, cible: 'toutes-creatures' },
    // Le Lien du Zénith renforce les dégâts sans toucher à la rangée visée.
    lien: { ancre: 'faucon-du-zenith', effet: { amount: 4 } },
    text: 'Sorcellerie — Inflige 3 dégâts à chaque créature d’une rangée adverse au choix. Avec Le Faucon du zénith en jeu : 4 dégâts au lieu de 3.',
    flavor: 'Le ciel se couche. Personne n’est invité.',
  },
  {
    id: 'parade-du-verre',
    name: 'Parade de verre',
    element: 'eau',
    kind: 'magie',
    typeLine: 'Magie Rapide — Protection',
    art: 'parade-du-verre',
    instant: true,

    rarity: 'rare',
    cibles: ['creature-amie'],
    effet: { type: 'bouclier', amount: 1, cible: 'creature-amie' },
    text: 'Magie Rapide — Une créature alliée reçoit un bouclier : le prochain sort ou effet de créature adverse qui l’atteint est bloqué, même un sort de zone.',
    flavor: 'Une seconde de verre suffit à dévier le coup.',
  },
  {
    id: 'brisure-de-verre',
    name: 'Brisure de verre',
    element: 'eau',
    kind: 'magie',
    typeLine: 'Magie Rapide — Eau',
    art: 'brisure-de-verre',
    instant: true,

    rarity: 'rare',
    cibles: ['toutes'],
    effet: { type: 'degats', amount: 1, cible: 'toutes-creatures' },
    text: 'Magie Rapide — Infligez 1 dégât à chaque créature d’une rangée adverse au choix.',
    flavor: 'Le verre se fend en mille éclats, jamais au hasard.',
  },
    {
      id: 'ecueil', name: 'Écueil', element: 'eau', kind: 'magie',
      typeLine: 'Magie Rapide — Eau', art: 'ecueil', instant: true,  rarity: 'commune',
      cibles: ['soi'],
      effet: { type: 'contresort', cible: 'creature' },
      text: 'Magie Rapide — Contrez une créature adverse.',
      flavor: 'Elle heurte le récif avant même la côte.',
    },
    {
      id: 'reanimation', cost: 6, name: 'Réanimation', element: 'sable', kind: 'magie',
      typeLine: 'Sorcellerie — Sable', art: 'reanimation',  rarity: 'rare',
      cibles: ['soi'],
      effet: { type: 'reanimation' },
      text: 'Choisissez une créature de votre cimetière et invoquez-la spécialement.',
      flavor: 'Le sable rend tout, tôt ou tard.',
    },
  {
    id: 'nuage-de-cendres', cost: 5,
    name: 'Nuage de cendres',
    element: 'braise',
    kind: 'magie',
    typeLine: 'Sorcellerie — Sihr de braise',
    art: 'nuage-de-cendres',

    rarity: 'rare',
    cibles: ['toutes'],
    // Le nuage ne se dissipe pas à la première bourrasque : `echo` est la
    // seconde vague, qui tombe au début du prochain tour du lanceur — après
    // le tour adverse, sur ce qu'il y a alors à brûler (voir `degatsEchos`).
    effet: { type: 'degats', amount: 2, cible: 'toutes-creatures', echo: { amount: 1, tours: 1 } },
    // Le Lien de la tempête : Susanoo ne change pas la seconde vague, il
    // alourdit la première — le nuage tombe plus dru quand le kami est là.
    lien: { ancre: 'susanoo', effet: { amount: 3 } },
    text: 'Sorcellerie — 2 dégâts à toutes les créatures adverses, puis 1 autre dégât au début de votre tour suivant. Avec Susanoo en jeu : 3 dégâts à la première vague, au lieu de 2.',
    flavor: 'Le vent tourne ; la poussière devient un voile brûlant.',
  },
  {
    id: 'vent-rouge', cost: 4,
    name: 'Vent rouge',
    element: 'braise',
    colors: ['braise', 'sable'],

    kind: 'magie',
    typeLine: 'Sorcellerie — Sable et Braise',
    art: 'vent-rouge',

    rarity: 'rare',
    cibles: ['toutes'],
    effet: { type: 'degats', amount: 2, cible: 'toutes-creatures' },
    lien: { ancre: 'daimyo-du-soleil-rouge', effet: { amount: 3 } },
    text: 'Une rafale chargée de sable et de braises inflige 2 dégâts à chaque créature d’une rangée adverse au choix. Avec Daimyō du Soleil rouge en jeu : 3 dégâts au lieu de 2.',
    flavor: 'La poussière rougit, puis le vent l’emporte.',
  },
  // ── Serment des Neuf Hivers : le combat physique et le combat magique ──
  {
    id: 'eclair-du-marteau',
    name: 'Éclair du marteau',
    element: 'neige',
    kind: 'magie',
    typeLine: 'Magie Rapide — Neige',
    art: 'eclair-du-marteau',
    instant: true,

    rarity: 'commune',
    cibles: ['creature', 'sorcier'],
    effet: { type: 'degats', amount: 3, cible: 'creature' },
    text: 'Magie Rapide — 3 dégâts à une créature ou un sorcier ciblés.',
    flavor: 'Le ciel se fend ; le marteau a parlé.',
  },
  {
    id: 'mur-de-boucliers', cost: 3,
    name: 'Mur de boucliers',
    element: 'neige',
    kind: 'magie',
    typeLine: 'Sorcellerie — Neige',
    art: 'mur-de-boucliers',

    rarity: 'commune',
    cibles: ['soi'],
    effet: { type: 'buff', atk: 2, def: 0, overkill: true, tours: 1 },
    text: 'Vos créatures gagnent +2/+0 et Overkill jusqu’à la fin du tour.',
    flavor: 'Épaule contre épaule, le clan devient une muraille.',
  },
  {
    id: 'festin-des-vaillants', cost: 3,
    name: 'Festin des vaillants',
    element: 'neige',
    kind: 'magie',
    typeLine: 'Sorcellerie — Neige',
    art: 'festin-des-vaillants',

    rarity: 'commune',
    cibles: ['soi'],
    effet: { type: 'soin-creatures', amount: 2, etJoueur: 2 },
    // Le Lien du Premier Serment : on mange plus, on tient plus longtemps.
    // Le festin rend 3 au lieu de 2 — aux créatures comme au sorcier.
    lien: { ancre: 'eirik-du-premier-serment', effet: { amount: 3, etJoueur: 3 } },
    text: 'Soignez chacune de vos créatures de 2 et récupérez 2 points de vie. Avec Eirik du Premier Serment en jeu : 3 PV au lieu de 2, aux créatures comme à vous.',
    flavor: 'On boit au souvenir de ceux qui ne reviendront pas.',
  },
  {
    id: 'brume-du-fjord', cost: 3,
    name: 'Brume du fjord',
    element: 'neige',
    kind: 'magie',
    typeLine: 'Sorcellerie — Neige',
    art: 'brume-du-fjord',

    rarity: 'rare',
    cibles: ['toutes'],
    effet: { type: 'degats', amount: 1, cible: 'toutes-creatures', gelChance: 0.08 },
    text: 'Sorcellerie — 1 dégât à chaque créature d’une rangée adverse au choix ; chacune a 8 % de chances d’être gelée.',
    flavor: 'La brume mord d’abord les chevilles ; le froid prend le reste.',
  },
  {
    id: 'hurlement-du-blizzard', cost: 5,
    name: 'Hurlement du blizzard',
    element: 'neige',
    kind: 'magie',
    typeLine: 'Sorcellerie — Neige',
    art: 'hurlement-du-blizzard',

    rarity: 'rare',
    cibles: ['toutes'],
    effet: { type: 'degats', amount: 2, cible: 'toutes-creatures', gelChance: 0.08 },
    // Le Lien du Géant : le hurlement gagne un cran — 3 dégâts. La chance de
    // gel ne bouge pas : c'est le souffle qui grandit, pas le froid.
    lien: { ancre: 'geant-des-banquises', effet: { amount: 3 } },
    text: 'Sorcellerie — 2 dégâts à chaque créature d’une rangée adverse au choix ; chacune a 8 % de chances d’être gelée. Avec Géant des banquises en jeu : 3 dégâts au lieu de 2.',
    flavor: 'Le vent hurle si fort que la neige devient des lames.',
  },
  // ── Le lot du gel : magies rapides et sorcelleries du Serment ────────────
  // Six sorts de contrôle du combat, illustrés en fresque (direction propre
  // au lot, voir RPG-CARD-ART.md). Les trois premiers répondent à l'instant ;
  // les trois autres préparent l'échange ou le concluent. Le gel (`gel`) tient
  // jusqu'à la fin du prochain tour du contrôleur de la créature figée ; la
  // brume (`brouillard`) annule les dégâts de combat du tour en cours ; le
  // blocage forcé (`blocage-force`) jette la créature marquée sur la prochaine
  // attaque du lanceur.
  {
    id: 'poigne-de-givre',
    name: 'Poigne de givre',
    element: 'neige',
    kind: 'magie',
    typeLine: 'Magie Rapide — Neige',
    art: 'poigne-de-givre',

    rarity: 'commune',
    instant: true,
    cibles: ['creature'],
    effet: { type: 'degats', amount: 2, cible: 'creature', gel: true },
    // Le Lien du givre : la poigne serre un cran plus fort. Le gel, lui, ne
    // s'achète pas au détail — il reste tel quel.
    lien: { ancre: 'valkyrie-des-glaces', effet: { amount: 3 } },
    text: 'Magie Rapide — Une créature adverse ciblée subit 2 dégâts et ne peut ni attaquer ni bloquer jusqu’à la fin de son prochain tour. Avec Valkyrie des glaces en jeu : 3 dégâts au lieu de 2.',
    flavor: 'Le froid tient l’acier plus fermement que la main.',
  },
  {
    id: 'grand-voile-blanc',
    name: 'Grand Voile blanc',
    element: 'neige',
    kind: 'magie',
    typeLine: 'Magie Rapide — Neige',
    art: 'grand-voile-blanc',

    rarity: 'rare',
    instant: true,
    cibles: ['soi'],
    effet: { type: 'brouillard' },
    text: 'Magie Rapide — Aucune créature ne peut infliger de dégâts de combat ce tour.',
    flavor: 'Le voile descend, et les coups s’égarent dans le blanc.',
  },
  {
    id: 'appat-de-la-meute',
    name: 'Appât de la meute',
    element: 'neige',
    kind: 'magie',
    typeLine: 'Magie Rapide — Neige',
    art: 'appat-de-la-meute',

    rarity: 'inhabituelle',
    instant: true,
    cibles: ['creature'],
    effet: { type: 'debuff', cible: 'creature', atk: -2, def: 0, minimum: 0, tours: 1 },
    text: 'Magie Rapide — La créature adverse ciblée gagne -2/+0 jusqu’à la fin du tour (son attaque ne descend pas sous 0).',
    flavor: 'La meute choisit sa proie ; la proie n’a pas son mot à dire.',
  },
  {
    id: 'verglas', cost: 6,
    name: 'Verglas',
    element: 'neige',
    kind: 'magie',
    typeLine: 'Sorcellerie — Neige',
    art: 'verglas',

    rarity: 'rare',
    cibles: ['toutes'],
    effet: { type: 'degats', amount: 2, cible: 'toutes-creatures', gel: true },
    text: 'Sorcellerie — Les créatures adverses subissent 2 dégâts et ne peuvent ni attaquer ni bloquer jusqu’à la fin de leur prochain tour.',
    flavor: 'D’abord la grêle, puis le silence : le fjord se couvre de statues.',
  },
  {
    id: 'defi-du-jarl', cost: 2,
    name: 'Défi du Jarl',
    element: 'neige',
    kind: 'magie',
    typeLine: 'Sorcellerie — Neige',
    art: 'defi-du-jarl',

    rarity: 'rare',
    cibles: ['creature-amie', 'creature'],
    effet: { type: 'combat', cible: 'creature', sourceCible: 'creature-amie' },
    text: 'Sorcellerie — Une créature alliée ciblée se bat avec une créature adverse ciblée : chacune subit des dégâts égaux à l’attaque de l’autre.',
    flavor: 'Refuser le défi, c’est déjà mourir.',
  },
  {
    id: 'embuscade', cost: 4,
    name: 'Embuscade',
    element: 'neige',
    kind: 'magie',
    typeLine: 'Sorcellerie — Neige',
    art: 'embuscade',

    rarity: 'rare',
    cibles: ['toutes'],
    effet: {
      type: 'buff', atk: -2, def: -2, minimum: 1,
      cible: 'creatures-adverses', tours: 1,
    },
    text: 'Sorcellerie — Les créatures adverses gagnent -2/-2 jusqu’à la fin du tour, sans descendre sous 1/1.',
    flavor: 'Le cercle se referme ; le froid et la peur affaiblissent la garde.',
  },
  // ── Le Grand Hiver : le froid qui ne choisit pas son camp ───────────────
  // `cible: 'toutes-autres'` frappe la table ENTIÈRE — les deux camps, sans
  // exception ni source épargnée. C'est la leçon du Serment : un hiver ne
  // demande pas de quel côté du fjord on se bat. Le sort tue les petites
  // créatures des deux camps ; il ne se lance que quand ce compte-là penche.
  {
    id: 'grand-hiver', cost: 3,
    name: 'Le Grand Hiver',
    element: 'neige',
    kind: 'magie',
    typeLine: 'Sorcellerie — Neige',
    art: 'grand-hiver',

    rarity: 'rare',
    cibles: ['toutes'],
    effet: { type: 'degats', amount: 1, cible: 'toutes-autres' },
    text: 'Sorcellerie — 1 dégât à chaque créature d’une rangée au choix, alliée ou adverse.',
    flavor: 'Le froid ne demande jamais de quel camp vous êtes.',
  },
  {
    id: 'tempete-de-foudre-et-de-givre', cost: 6,
    name: 'Tempête de foudre et de givre',
    element: 'neige',
    colors: ['neige', 'braise'],

    kind: 'magie',
    typeLine: 'Sorcellerie — Neige et Braise',
    art: 'tempete-de-foudre-et-de-givre',

    rarity: 'rare',
    cibles: ['toutes'],
    effet: { type: 'degats', amount: 3, cible: 'toutes-autres' },
    text: 'Sorcellerie — Inflige 3 dégâts à chaque créature d’une rangée au choix, alliée ou adverse.',
    flavor: 'Le ciel se fend, et nul camp n’échappe à l’orage.',
  },
  // ── Contresorts (deck Marée des abysses) ───────────────────────────────
  // Un contresort répond à l'annonce du sorcier : il annule la carte annoncée.
  {
    id: 'contresort-des-abimes',
    name: 'Contresort des abîmes',
    element: 'eau',
    kind: 'magie',
    typeLine: 'Magie Rapide — Eau',
    art: 'contresort-des-abimes',
    instant: true,

    rarity: 'commune',
    cibles: ['soi'],
    effet: { type: 'contresort', cible: 'carte' },
    text: 'Magie Rapide — Contre la carte annoncée par le sorcier : créature ou sort.',
    flavor: 'Le fond ne rend jamais ce qu’il a englouti.',
  },
  {
    id: 'silence-decume',
    name: 'Silence d’écume',
    element: 'eau',
    kind: 'magie',
    typeLine: 'Magie Rapide — Eau',
    art: 'silence-decume',
    instant: true,

    rarity: 'commune',
    cibles: ['soi'],
    effet: { type: 'contresort', cible: 'sort' },
    text: 'Magie Rapide — Contre la magie rapide ou la sorcellerie annoncée par l’adversaire.',
    flavor: 'Sous le dôme d’écume, la foudre elle-même se brise en silence.',
  },
  {
    id: 'maree-contraire',
    name: 'Déflection',
    element: 'eau',
    kind: 'magie',
    typeLine: 'Magie Rapide — Eau',
    art: 'maree-contraire',
    instant: true,

    rarity: 'rare',
    cibles: ['soi'],
    effet: { type: 'contresort', cible: 'sort', pioche: 1 },
    // Le Lien du Serpent du monde : le contre est le même, la marée rend deux
    // cartes au lieu d'une — le serpent remonte le courant dans l'autre sens.
    lien: { ancre: 'jormungandr', effet: { pioche: 2 } },
    text: 'Magie Rapide — Contre un sort annoncé par le sorcier, puis piochez une carte. Avec Jörmungandr en jeu : 2 cartes piochées au lieu d’une.',
    flavor: 'Le sorcier assis n’esquive pas le sort : il l’écoute revenir.',
  },
  // ── Renvoi en main (deck Marée des abysses) ────────────────────────────
  // L'effet « retour-main » du moteur : la créature visée quitte la table
  // sans mourir et retourne dans la main de son propriétaire. Ni cimetière,
  // ni capacité de destruction — mais elle devra être repayée.
  {
    id: 'ressac',
    name: 'Ressac',
    element: 'eau',
    kind: 'magie',
    typeLine: 'Magie Rapide — Eau',
    instant: true,

    rarity: 'commune',
    cibles: ['creature'],
    effet: { type: 'retour-main', cible: 'creature' },
    text: 'Magie Rapide — Renvoyez une créature adverse ciblée dans la main de son propriétaire. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
    flavor: 'La mer reprend toujours ce qui s’avance trop près du bord.',
  },
  {
    id: 'courant-de-retour', cost: 4,
    name: 'Courant de retour',
    element: 'eau',
    kind: 'magie',
    typeLine: 'Sorcellerie — Eau',

    rarity: 'rare',
    cibles: ['creature'],
    effet: { type: 'retour-main', cible: 'creature', pioche: 1 },
    // Le Lien du Léviathan : le petit frère de la grande marée. Le renvoi est
    // le même, la carte qu'on en rapporte est une de plus.
    lien: { ancre: 'leviathan', effet: { pioche: 2 } },
    text: 'Sorcellerie — Renvoyez une créature adverse ciblée dans la main de son propriétaire, puis piochez une carte. Avec Léviathan en jeu : 2 cartes piochées au lieu d’une. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
    flavor: 'Ce que la vague emporte, le courant vous le raconte à l’oreille.',
  },
  {
    id: 'voile-de-la-lune-noire', set: 'soldats-de-la-lune', name: 'Voile de la lune noire',
    element: 'sable', colors: ['sable', 'tenebres'],
    kind: 'magie', typeLine: 'Magie Rapide — Sable et Ténèbres',
     rarity: 'inhabituelle', instant: true,
    cibles: ['creature-amie'], effet: { type: 'bouclier', amount: 1, cible: 'creature-amie' },
    text: 'Magie Rapide — Une créature alliée ciblée reçoit un bouclier : le prochain sort ou effet de créature adverse qui l’atteint, même de zone, est bloqué.',
    flavor: 'La nuit protège ceux qui veillent sous son croissant.',
  },
  {
    id: 'ressac-de-la-lune-noire', cost: 7, set: 'soldats-de-la-lune', name: 'Ressac de la lune noire',
    element: 'eau', colors: ['eau', 'tenebres'],
    kind: 'magie', typeLine: 'Sorcellerie — Eau et Ténèbres',
     rarity: 'inhabituelle', cibles: ['toutes-autres'],
    effet: { type: 'retour-main', cible: 'toutes-autres', exclutType: 'Vampire' },
    text: 'Sorcellerie — Renvoyez toutes les créatures d’une rangée au choix, alliée ou adverse, sauf les Vampires, dans la main de leur propriétaire. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
    flavor: 'À la marée noire, même les conquérants font retraite.',
  },

];

/**
 * Les armes — le cinquième type de cartes du duel (quatre armes d’origine,
 * une par élément, puis le lot du Sable).
 *
 * Une arme se joue depuis la main, payée en mana comme un sort, et s'attache
 * directement à une créature alliée (héros et jetons compris) : le porteur
 * gagne le bonus `bonus` (+attaque/+défense) et, selon l'arme, le mot-clé
 * `donne` (esquive, coupRapide…) ou l'effet déclenché `declenche`, tant qu'il la
 * porte. Une seule arme par créature : en attacher une seconde envoie la
 * première au cimetière. Quand le porteur quitte la table — détruit, renvoyé
 * en main — l'arme tombe avec lui, au cimetière. Le moteur vit dans
 * `rpgDuel.js` (`rpgJouerArme`), l'IA dans `rpgAI.js`.
 *
 * Les effets sont étagés par rareté, comme le reste du set : la commune
 * confère Infiltration à son porteur, les rares un effet propre à
 * leur élément (Envol pour la Lance, les serpents appelés du Bâton), la
 * mythique une immunité doublée de Rapidité.
 *
 * **Les déclencheurs du porteur** (lot du Sable, `docs/rpg/14-equipements-du-sable.md`) :
 * une arme peut en outre porter un effet qui part avec son porteur —
 * `porteurAttaque` (quand il attaque), `porteurBlesseCreature` /
 * `porteurBlesseSorcier` / `porteurBlesse` (quand il inflige des blessures de
 * combat), `porteurMeurt` (quand il meurt, arme comprise). `armeVivante`
 * permet de la jouer sans créature : elle crée son propre porteur.
 *
 * **Le prix de l'attachement** — `blessurePorteur` : l'arme blesse la créature
 * au moment où elle s'attache (la Hache de la banquise, 1 dégât), avant ses
 * propres bonus. Un porteur qui succombe à cette morsure ne porte rien :
 * l'arme tombe au cimetière avec lui. Et `donne.bouclier` accorde au porteur
 * une parade anti-sort qui suit l'arme — elle s'en va si l'arme est remplacée.
 */
const RPG_ARME_CARDS_ARCHIVES = [
  {
    id: 'la-lance-d-ares', name: 'La Lance d’Arès', art: 'la-lance-d-ares',
    element: 'sable', colors: ['sable', 'braise'], colorCost: { sable: 1, braise: 1 },
    kind: 'arme', cost: 5, rarity: 'mythique', typeLine: 'Arme — Lance',
    bonus: { atk: 4, def: 0 }, donne: { overkill: true, volDeVie: true },
    text: 'Arme — Le porteur gagne +4/+0, Overkill et Vol de vie.',
    flavor: 'L’or boit le sang ; la guerre ne connaît pas la satiété.',
  },
  {
    id: 'cape-de-feu', name: 'Cape de feu', art: 'cape-de-feu',
    element: 'braise', kind: 'arme', cost: 3,
    porteeArme: 'melee', typeLine: 'Arme — Cape', rarity: 'rare',
    bonus: { atk: 0, def: 0 }, degatsArcDebutTour: 1,
    text: 'Arme (Mêlée) — Au début de votre tour, inflige 1 dégât aux créatures adverses situées une case devant le porteur, dans l’axe et sur les deux diagonales. Ne touche ni les côtés ni l’arrière.',
    flavor: 'Chaque aube ranime les cendres de ceux qui l’ont approchée.',
  },
  {
    id: 'armure-de-defi', name: 'Armure de défi', art: 'armure-de-defi',
    element: 'sable', kind: 'arme', cost: 4,
    porteeArme: 'melee', typeLine: 'Arme — Armure', rarity: 'rare',
    bonus: { atk: 0, def: 2 }, epines: 1, forceAttaqueDebutTourAdverse: true,
    text: 'Arme (Mêlée) — +0/+2. Quand le porteur est attaqué, inflige 1 dégât à l’attaquant. Au début du tour adverse, chaque ennemi pouvant l’attaquer le fait automatiquement et consomme son attaque.',
    flavor: 'Son défi résonne plus fort que l’instinct de survie.',
  },
  {
    id: 'hache-du-faucheur',
    name: 'Hache du faucheur', art: 'hache-du-faucheur',
    element: 'neige', kind: 'arme', cost: 3,
    porteeArme: 'melee', typeLine: 'Arme — Hache', rarity: 'inhabituelle',
    bonus: { atk: 2, def: 0 },
    donne: { fauchage: true },
    text: 'Arme (Mêlée) — Le porteur gagne +2/+0 et Fauchage : quand il frappe une créature, il inflige aussi la moitié des dégâts, arrondie à l’inférieur, aux créatures adverses adjacentes à la cible sur la même rangée uniquement.',
    flavor: 'Une seule lame. Toute une rangée qui ploie.',
  },
  ...RPG_SOLEIL_ROUGE_ARMES,
  ...RPG_TENEBRES_ARMES,
  ...RPG_LETTRES_DE_MARQUE_ARMES,
  {
    id: 'armure-d-epines',
    name: 'Armure d’épines',
    element: 'terre',
    kind: 'arme',
    cost: 3,
    typeLine: 'Arme — Armure',
    rarity: 'inhabituelle',
    bonus: { atk: 0, def: 2 },
    epines: 2,
    text: 'Arme — Le porteur gagne +0/+2. Inflige 2 dégâts à toute créature qui attaque la créature équipée.',
    flavor: 'Frapper cette cuirasse, c’est s’embrocher soi-même.',
  },
  {
    id: 'casque-d-epines',
    name: 'Casque d’épines',
    element: 'terre',
    kind: 'arme',
    cost: 2,
    typeLine: 'Arme — Casque',
    rarity: 'commune',
    bonus: { atk: 0, def: 1 },
    epines: 1,
    text: 'Arme — Le porteur gagne +0/+1. Inflige 1 dégât à toute créature qui attaque la créature équipée.',
    flavor: 'Même un coup de tête coûte cher à l’assaillant.',
  },
  {
    id: 'cape-de-soin',
    name: 'Cape de soin',
    element: 'eau',
    kind: 'arme',
    cost: 3,
    typeLine: 'Arme — Cape',
    rarity: 'inhabituelle',
    bonus: { atk: 0, def: 1 },
    soinPorteurTour: 2,
    activation: {
      nom: 'Voile apaisant',
      cible: 'allie',
      effet: { type: 'soin', amount: 2 },
    },
    text: 'Arme — Le porteur gagne +0/+1 et récupère 2 PV au début de votre tour. Activé : soigne 2 PV à une créature alliée. Recharge pendant deux tours de son camp après utilisation.',
    flavor: 'Tissée d’algues argentées et de rosée, elle referme les plaies.',
  },
  {
    id: 'marteau-du-tonnerre', name: 'Marteau du tonnerre',
    element: 'neige', kind: 'arme', cost: 4,
    typeLine: 'Arme — Marteau', rarity: 'mythique',
    bonus: { atk: 0, def: 0 },
    activation: { nom: 'Coup de tonnerre', cible: 'tous',
      effet: { type: 'degats', cible: 'creature', amount: 3, degatsAdjacents: 1 } },
    text: 'Arme — Inflige 3 dégâts à la créature ciblée et 1 dégât à chaque créature adjacente, alliée ou adverse. Recharge pendant deux tours de son camp après utilisation. En Conquête, les créatures de la même voie sont adjacentes.',
    flavor: 'La foudre frappe une fois ; le tonnerre atteint tous les voisins.',
  },
  {
    id: 'takouba-des-pistes',
    name: 'Takouba des pistes',
    element: 'sable',
    kind: 'arme', cost: 2,
    porteeArme: 'melee',
    typeLine: 'Arme — Takouba',

    rarity: 'commune',
    bonus: { atk: 2, def: 1 },
    donne: { infiltration: true },
    lien: { ancre: 'tin-hinan', bonus: { atk: 3, def: 1 } },
    text: 'Arme (Mêlée) — Le porteur gagne +2/+1 et Infiltration. Avec Tin Hinan, mère des pistes en jeu : +3/+1 au lieu de +2/+1.',
    flavor: 'Une lame sinueuse pour les pistes qui ne pardonnent pas.',
  },
  {
    id: 'baton-des-citernes',
    name: 'Bâton des citernes',
    element: 'eau',
    kind: 'arme', cost: 4,
    porteeArme: 'melee',
    typeLine: 'Arme — Bâton',

    rarity: 'rare',
    bonus: { atk: 0, def: 3 },
    arrivee: { type: 'jetons', jeton: 'serpent-des-citernes', remplirChamp: true },
    text: 'Arme (Mêlée) — Le porteur gagne +0/+3. À l’arrivée, créez un Serpent 1/1 sur chaque emplacement allié libre.',
    flavor: 'Il soulève les serpents des citernes comme des rubans de soie — puis les lâche, furieux, entre l’ennemi et vous.',
  },
  {
    id: 'armure-de-cendres',
    name: 'Armure de cendres',
    element: 'braise',
    kind: 'arme', cost: 2,
    typeLine: 'Arme — Armure',

    rarity: 'mythique',
    bonus: { atk: 0, def: 2 },
    reactionAttaque: { type: 'bris-degats', amount: 4 },
    text: 'Arme — Le porteur gagne +0/+2. Quand une créature attaque le porteur, avant les blessures de combat, cette armure se brise et inflige 4 dégâts à la créature attaquante.',
    flavor: 'Forgée dans le cratère même : aucune flamme ne mord deux fois cet acier-là.',
  },
  {
    id: 'lance-de-givre',
    name: 'Lance de givre',
    element: 'neige',
    kind: 'arme', cost: 1,
    porteeArme: 'melee',
    typeLine: 'Arme — Lance',

    rarity: 'rare',
    bonus: { atk: 1, def: 0 },
    porteurAvantDegats: { type: 'gel', chance: 0.08 },
    text: 'Arme (Mêlée) — Le porteur gagne +1/+0. Avant les dégâts, 8 % de chances de geler chaque créature combattue.',
    flavor: 'Portée par le vent du fjord, elle frappe du ciel.',
  },
  {
    id: 'hache-de-la-banquise',
    name: 'Hache de la banquise',
    element: 'neige',
    kind: 'arme', cost: 2,
    porteeArme: 'melee',
    typeLine: 'Arme — Hache',

    rarity: 'commune',
    bonus: { atk: 3, def: 0 },
    blessurePorteur: 1,
    text: 'Arme (Mêlée) — À l’attachement, inflige 1 dégât au porteur, puis lui donne +3/+0.',
    flavor: 'Le manche de glace mord la main avant de mordre l’ennemi.',
  },

  // ── Le lot des Veilleurs : dix équipements du Sable ────────────────────
  // Dessiné dans l'esprit des Equipment de Magic (la Jitte d'Umezawa,
  // Skullclamp, les Épées de X et Y, l'Arme vivante) et traduit dans la
  // grammaire du Sablier. Voir `docs/rpg/14-equipements-du-sable.md` : le
  // lot entier, ses briques moteur et sa réserve.
  {
    id: 'sandales-de-tislit',
    name: 'Sandales de Tislit',
    element: 'sable',
    kind: 'arme', cost: 1,
    typeLine: 'Arme — Bottes',

    rarity: 'commune',
    bonus: { atk: 0, def: 1 },
    donne: { envol: true },
    text: 'Arme — Le porteur gagne +0/+1 et Envol.',
    flavor: 'Elle part avant la question, portée par les ailes du vent.',
  },
  {
    id: 'cuirasse-de-sel',
    name: 'Cuirasse de sel',
    element: 'sable',
    kind: 'arme', cost: 2,
    typeLine: 'Arme — Armure',

    rarity: 'commune',
    bonus: { atk: 0, def: 2 },
    donne: { esquive: true, reductionDegatsDistance: 1 },
    arrivee: { type: 'soin-creatures', cible: 'creature-amie', amount: 1 },
    // Le Lien de Bouchra : la cuirasse couvre un cran de plus (+0/+4), rien
    // de plus — le texte ne dit que la différence. Le CUMUL d'Esquive
    // (8 % de base + 8 % imprimés + 8 % de l’arme = 24 % sur la guerrière) est une règle générale du
    // mot-clé, portée par la fiche de base et par `recalculerEsquive`.
    lien: { ancre: 'bouchra-guerriere-des-cretes', bonus: { atk: 0, def: 4 } },
    text: 'Arme (À distance) — Le porteur gagne +0/+2 et Esquive. Chaque coup d’une créature À distance lui inflige 1 dégât de moins. À l’arrivée : soigne son porteur de 1 PV. Avec Bouchra, guerrière des crêtes en jeu : +0/+4 au lieu de +0/+2.',
    flavor: 'Le sel tient mieux que le fer quand le fer chauffe.',
  },
  {
    id: 'javelot-du-beffroi',
    name: 'Javelot du beffroi',
    element: 'sable',
    kind: 'arme', cost: 1,
    porteeArme: 'distance',
    typeLine: 'Arme — Javelot',

    rarity: 'commune',
    bonus: { atk: 2, def: 0 },
    text: 'Arme (À distance) — Le porteur gagne +2/+0.',
    flavor: 'Il ne vise pas l’homme. Il vise la fenêtre derrière lui.',
  },
  {
    id: 'licou-du-chien-de-sable',
    name: 'Licou du chien de sable',
    element: 'sable',
    kind: 'arme', cost: 1,
    porteeArme: 'melee',
    typeLine: 'Arme — Licou',

    rarity: 'inhabituelle',
    bonus: { atk: 1, def: -1 },
    porteurMeurt: { type: 'pioche', amount: 1 },
    text: 'Arme (Mêlée) — Le porteur gagne +1/−1. Quand le porteur meurt, piochez une carte.',
    flavor: 'Il tirait bien. Il tire encore, d’une certaine façon.',
  },
  {
    id: 'harnais-du-mehari',
    name: 'Harnais du méhari',
    element: 'sable',
    kind: 'arme', cost: 1,
    porteeArme: 'melee',
    typeLine: 'Arme — Harnais',

    rarity: 'inhabituelle',
    bonus: { atk: 1, def: 2 },
    porteurAttaque: { type: 'sable', amount: 1 },
    text: 'Arme (Mêlée) — Le porteur gagne +1/+2. Quand le porteur attaque : gagnez 1 mana de sable.',
    flavor: 'Le méhari connaît le puits d’avant la soif.',
  },
  {
    id: 'masque-du-guetteur',
    name: 'Masque du guetteur',
    element: 'sable',
    kind: 'arme', cost: 1,
    porteeArme: 'melee',
    typeLine: 'Arme — Masque',

    rarity: 'rare',
    bonus: { atk: 1, def: 1 },
    porteurBlesseSorcier: { type: 'pioche-defausse', pioche: 1, defausse: 1 },
    lien: {
      ancre: 'passeur-au-masque-de-chacal',
      bonus: { atk: 2, def: 2 },
      remplace: { porteurBlesseSorcier: { type: 'pioche-defausse', pioche: 1, defausse: 0 } },
    },
    text: 'Arme (Mêlée) — Le porteur gagne +1/+1. Ses blessures au sorcier font piocher puis défausser une carte. Avec Le Passeur au masque de chacal en jeu : +2/+2, sans défausse.',
    flavor: 'Il ne rapporte pas ce qu’il a vu. Il rapporte ce qui manquait.',
  },
  {
    id: 'jitte-d-amayas',
    name: 'Jitte d’Amayas',
    element: 'sable',
    kind: 'arme', cost: 2,
    porteeArme: 'melee',
    typeLine: 'Arme — Jitte',

    rarity: 'rare',
    bonus: { atk: 1, def: 1 },
    donne: { bouclier: 1 },
    text: 'Arme (Mêlée) — Le porteur gagne +1/+1 et un bouclier.',
    flavor: 'Le guide pare d’un geste ce que la nuit envoie.',
  },
  {
    id: 'lame-des-ergs',
    name: 'Lame des ergs',
    element: 'sable',
    kind: 'arme', cost: 3,
    porteeArme: 'melee',
    typeLine: 'Arme — Khopesh',

    rarity: 'rare',
    bonus: { atk: 2, def: 1 },
    // Arme vivante (Batterskull) : jouable la main vide, elle fait naître le
    // chien de sable qui la portera (`rpgJouerArme` accepte `cibleId: null`).
    armeVivante: { jeton: 'chien-de-sable', nombre: 1 },
    // Le Lien du Berger : sous Tarek, la lame ne grandit pas — elle couvre.
    // Le porteur reçoit en plus la parade anti-sort du jeu (`lien.donne`),
    // sans qu'un seul de ses chiffres imprints ne bouge.
    lien: { ancre: 'tarek', donne: { bouclier: 1 } },
    text: 'Arme (Mêlée) — Arme vivante : jouable sans cible, elle crée alors un Chien de sable 1/1 porteur. +2/+1. Avec TAREK en jeu : le porteur reçoit un bouclier.',
    flavor: 'Le désert n’attend pas qu’on lui trouve un bras.',
  },
  {
    id: 'takouba-de-tin-hinan',
    name: 'Takouba de Tin Hinan',
    element: 'sable',
    kind: 'arme', cost: 4,
    porteeArme: 'melee',
    typeLine: 'Arme — Takouba',

    rarity: 'mythique',
    bonus: { atk: 2, def: 2 },
    porteurMeurt: { type: 'gain-or', amount: 1 },
    text: 'Arme (Mêlée) — Le porteur gagne +2/+2. À la mort du porteur : gagnez 1 or.',
    flavor: 'La mère des pistes ne ferme jamais la porte : elle la laisse derrière elle.',
  },
  {
    id: 'sphere-de-rotation',
    name: 'Sphère de rotation',
    element: 'eau',
    colors: ['eau', 'sable'],
    kind: 'arme', cost: 2,
    porteeArme: 'distance',
    typeLine: 'Arme — Boule d\'acier',

    rarity: 'rare',
    bonus: { atk: 1, def: 2 },
    donne: { bouclier: 1 },
    // Quand le porteur se bat avec une créature : 8 % de chances de la
    // renvoyer dans la main de son propriétaire AVANT d'assigner les dégâts
    // de combat (référence JoJo). Le moteur gère ce déclenchement pré-dégâts
    // dans `rpgLancerAttaque` (avant `appliquerDegatsDeCombatSimultanes`).
    porteurAvantDegats: { type: 'retour-main', cible: 'creature', chance: 0.08 },
    text: 'Arme (À distance) — Le porteur gagne +1/+2 et un Bouclier. Quand il combat une créature : 8 % de chances de la renvoyer en main avant les dégâts. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
    flavor: 'Une boule d\'acier verte qui tourne rapidement sur elle-même dans le creux d\'une main.',
  },
  {
    id: 'arc-long-des-dunes',
    name: 'Arc long des dunes',
    element: 'sable',
    kind: 'arme', cost: 2,
    porteeArme: 'distance',
    typeLine: 'Arme — Arc (À distance)',
    rarity: 'commune',
    bonus: { atk: 2, def: 0 },
    donne: { coupRapide: true },
    text: 'Arme (À distance) — Le porteur gagne +2/+0 et Attaque ciblée.',
    flavor: 'Taillé dans l’acacia sec, il porte plus loin que la vue.',
  },
  {
    id: 'carquois-de-braise',
    name: 'Carquois de braise',
    element: 'braise',
    kind: 'arme', cost: 1,
    porteeArme: 'distance',
    typeLine: 'Arme — Carquois (À distance)',
    rarity: 'inhabituelle',
    bonus: { atk: 1, def: 0 },
    donne: { coupCritique: { chance: 0.08, fois: 2 } },
    text: 'Arme (À distance) — Le porteur gagne +1/+0 et Coup critique (8 % de chances de doubler les dégâts, garanti contre une créature déjà blessée).',
    flavor: 'Chaque flèche garde la chaleur du foyer.',
  },
  {
    id: 'arbalete-de-precision',
    name: 'Arbalète de précision',
    element: 'sable',
    kind: 'arme', cost: 2,
    porteeArme: 'distance',
    typeLine: 'Arme — Arbalète (À distance)',
    rarity: 'rare',
    bonus: { atk: 2, def: 1 },
    immanquable: true,
    text: 'Arme (À distance) — Le porteur gagne +2/+1. Ses attaques ne peuvent pas rater.',
    flavor: 'Un cran d’acier, une mire de laiton : le vent ne compte plus.',
  },
  {
    id: 'arc-de-givre',
    name: 'Arc de givre',
    element: 'neige',
    kind: 'arme', cost: 2,
    porteeArme: 'distance',
    typeLine: 'Arme — Arc (À distance)',
    rarity: 'rare',
    bonus: { atk: 1, def: 1 },
    porteurAvantDegats: { type: 'affaiblissement', chance: 0.08 },
    text: 'Arme (À distance) — Le porteur gagne +1/+1. Avant les dégâts, 8 % de chances de donner −1 ATQ à chaque créature combattue jusqu’à la fin du tour.',
    flavor: 'La corde ne vibre pas : elle cristallise l’air.',
  },
  {
    id: 'lunette-du-guetteur', name: 'Lunette du guetteur',
    element: 'sable', kind: 'arme', cost: 2, rarity: 'rare',
    typeLine: 'Arme — Lunette', bonus: { atk: 0, def: 1 },
    donne: { clairvoyance: true },
    arrivee: { type: 'pioche-defausse', pioche: 1, defausse: 1 },
    text: 'Arme — Le porteur gagne +0/+1 et Clairvoyance. À l’arrivée : piochez puis défaussez une carte.',
    flavor: 'Même dans la brume, son œil trouve la silhouette cachée.',
  },
  {
    id: 'sabre-du-croissant-noir', set: 'soldats-de-la-lune', name: 'Sabre du croissant noir',
    element: 'sable', colors: ['sable', 'tenebres'],
    kind: 'arme', cost: 2,
    porteeArme: 'melee', typeLine: 'Arme — Sabre',  rarity: 'inhabituelle',
    bonus: { atk: 2, def: 0 }, donne: { volDeVie: true },
    text: 'Arme (Mêlée) — Le porteur gagne +2/+0 et Vol de vie.',
    flavor: 'Sa lame traverse la nuit avant que le sable ne retombe.',
  },
  {
    id: 'lance-de-la-lune-givree', set: 'soldats-de-la-lune', name: 'Lance de la lune givrée',
    element: 'neige', colors: ['neige', 'tenebres'],
    kind: 'arme', cost: 3, typeLine: 'Arme — Lance',  rarity: 'inhabituelle',
    bonus: { atk: 1, def: 1 }, donne: { coupRapide: true, bouclier: 1 }, coupRapideImmanquable: true, immanquable: true,
    text: 'Arme — Le porteur gagne +1/+1, un bouclier et Attaque ciblée ; ses attaques touchent toujours.',
    flavor: 'Sa pointe attend l’instant où le dernier souffle gèle.',
  },

];

export const RPG_ARME_CARDS = RPG_ARME_CARDS_ARCHIVES.filter(carte => !equipementRetire(carte.id));

export function armeById(id) {
  return RPG_ARME_CARDS_ARCHIVES.find((card) => card.id === id)
    ?? RPG_TOUR_OUBLIEE_ARMES.find((card) => card.id === id)
    ?? null;
}

/** Ajouter les effets sans toucher aux arrivées, morts, statistiques ou évolutions.
 * Une activation existante reste prioritaire (notamment Kagutsuchi). */
export const RPG_CREATURE_CARDS = RPG_CREATURE_CARDS_BASE.map((carte) => {
  const sortId = Object.keys(RPG_ASSOCIATIONS_SORTS).find(id => RPG_ASSOCIATIONS_SORTS[id] === carte.id);
  if (!sortId) return carte;
  const sort = RPG_MAGIE_CARDS_ARCHIVES.find(c => c.id === sortId);
  if (!sort) throw new Error(`Sort archivé manquant : ${sortId}`);
  const effet = structuredClone(sort.effet);
  const cible = ['creature', 'creature-amie'].includes(effet.cible) ? effet.cible : 'aucune';
  return { ...carte, activation: {
    nom: sort.name, cible, effet, ...(sort.prixPv ? { prixPv: sort.prixPv } : {}),
    ...carte.activation, sortAssocie: sortId, transfertSort: true,
    ...(sort.lien ? { lienSort: structuredClone(sort.lien), texteLienSort: sort.text.match(/Avec [^.]+\./u)?.[0] ?? '' } : {}),
  } };
});

export const RPG_MAGIE_CARDS = RPG_MAGIE_CARDS_ARCHIVES.filter((carte) => !sortTransfere(carte.id));

/** Le catalogue complet du duel, avec un type unifié pour les filtres d’interface. */
export const RPG_DUEL_CARDS = [
  ...[...RPG_CREATURE_CARDS, ...RPG_TOUR_CARDS].map((card) => ({ ...card, kind: card.kind ?? 'creature' })),
  ...RPG_HERO_CARDS,
  ...RPG_TERRAIN_CARDS,
  ...RPG_MAGIE_CARDS,
  ...RPG_ARME_CARDS,
];

export function magieById(id) {
  return RPG_MAGIE_CARDS_ARCHIVES.find((card) => card.id === id)
    ?? RPG_TOUR_OUBLIEE_MAGIES.find((card) => card.id === id)
    ?? null;
}

/**
 * Le catalogue indexé par identifiant : les cartes jouables et les
 * **créatures-jetons** — que `cardById` doit savoir peindre (elles apparaissent
 * sur la table) sans qu’elles entrent pour autant dans `RPG_DUEL_CARDS`, donc
 * ni dans la collection ni dans l’atelier de decks.
 */
const CATALOG = new Map(
  [
    ...RPG_DUEL_CARDS,
    ...RPG_ARME_CARDS_ARCHIVES.filter(carte => equipementRetire(carte.id)),
    // Les fiches retirées restent lisibles pour les sauvegardes et les échos.
    ...RPG_MAGIE_CARDS_ARCHIVES.filter((carte) => sortTransfere(carte.id)),
    ...RPG_ASCENSION_CARDS,
    ...RPG_JETON_CARDS,
    // Le set de la Tour Oubliée est **connu du moteur mais hors catalogue** :
    // `cardById` doit pouvoir le peindre et lire ses textes, tandis que
    // `RPG_DUEL_CARDS` — le vivier du Souk, la collection, l'atelier de decks,
    // l'essai mana et le PvP — l'ignore complètement.
    ...RPG_TOUR_OUBLIEE_CARTES,
    ...RPG_TOUR_OUBLIEE_JETONS,
  ].map((card) => [card.id, card]),
);

/** Créature portant un effet d'arrivée, de mort ou activé. */
export function carteAvecEffetCreature(carteOuId) {
  const carte = typeof carteOuId === 'string' ? cardById(carteOuId) : carteOuId;
  return Boolean(carte && ['creature', 'hero'].includes(carte.kind ?? 'creature') && !carte.jeton
    && (carte.arrivee || carte.destruction || carte.activation || carte.honneur || carte.cargaison || carte.tenacite));
}

/** Filtre partagé des recherches à l'arrivée : mêmes choix dans les deux
 * moteurs et leurs interfaces. Les anciennes magies retirées restent exclues. */
export function carteAdmissibleRechercheDeck(carteOuId, effet = {}) {
  const carte = typeof carteOuId === 'string' ? cardById(carteOuId) : carteOuId;
  if (!carte || (Number.isFinite(effet.coutMax) && carte.cost > effet.coutMax)) return false;
  if (effet.sortSeulement) return carte.kind === 'magie' && !sortTransfere(carte.id);
  if (effet.effetCreature) return carteAvecEffetCreature(carte);
  return (effet.categories ?? []).some(categorie => categorie === 'Sorcellerie'
    ? carte.kind === 'magie' && !sortTransfere(carte.id) && magieFamille(carte) === 'sorcellerie'
    : (carte.typeLine ?? '').includes(categorie));
}

/** Retrouve une carte du catalogue par son id. */
export function cardById(id) {
  return CATALOG.get(id) ?? null;
}

/**
 * Cette carte appartient-elle au set secret de la Tour Oubliée ? Les cartes
 * oubliées sont peintes et jouées comme les autres, mais elles ne sont ni
 * collectionnables, ni vendables, ni jouables par le joueur, ni admises en PvP.
 */
export function carteEstOubliee(cardOrId) {
  const id = typeof cardOrId === 'string' ? cardOrId : cardOrId?.id;
  return Boolean(id) && estCarteOubliee(id);
}

const RPG_CARD_COLORS = new Set(RPG_ELEMENTS);

/** Identité chromatique d’une carte (une ou plusieurs couleurs). */
export function cardColors(cardOrId) {
  const card = typeof cardOrId === 'string' ? cardById(cardOrId) : cardOrId;
  const configured = Array.isArray(card?.colors) && card.colors.length ? card.colors : [card?.element];
  return [...new Set(configured.filter((color) => RPG_CARD_COLORS.has(color)))];
}

/** Bandes nettes, une par élément, pour les coûts hybrides.
 *  L'ordre suit le même canon que le cadre de la carte (braise, eau, sable,
 *  neige) : la couleur du coût et celle de la carte se lisent dans le même
 *  sens — la première couleur en haut à gauche, séparée de la suivante par la
 *  diagonale qui monte du coin bas-gauche au coin haut-droit. Une carte mono
 *  n'a pas besoin de ce dégradé. */
export function cardHybridGradient(cardOrId) {
  const couleurs = cardColors(cardOrId).slice().sort(
    (a, b) => CARD_FRAME_COLOR_ORDER.indexOf(a) - CARD_FRAME_COLOR_ORDER.indexOf(b),
  );
  if (couleurs.length < 2) return null;
  const part = 100 / couleurs.length;
  const bandes = couleurs.map((couleur, index) => {
    const teinte = CARD_FRAME_COLORS[couleur]?.color ?? CARD_FRAME_COLORS.sable.color;
    return `${teinte} ${Math.round(index * part)}% ${Math.round((index + 1) * part)}%`;
  });
  // Même diagonale que le cadre (`to bottom right` dans `rpg-battle.css`) :
  // les mots-clés de coin passent par les coins quelle que soit la forme de
  // la pastille, là où un angle fixe ne les atteint que sur un carré.
  return `linear-gradient(to bottom right, ${bandes.join(', ')})`;
}

/** Groupe renforcé par une source de Résonance. Le groupe est le **type
 *  imprimé** sur la carte (`resonanceTribu`, ex. « samourai », « viking ») :
 *  la Résonance ne se lit ni sur le nom, ni sur la couleur. L'élément reste
 *  accepté en secours pour une carte dont le type ne dirait rien. */
export function cardResonanceGroup(card) {
  return card?.resonanceTribu ?? card?.resonanceElement ?? card?.element;
}

/** Libellé d'un groupe de Résonance, tel qu'il se lit dans les journaux et les
 *  descriptions : le nom d'un élément, ou le type imprimé au singulier. */
export function resonanceGroupLabel(group) {
  const elements = { braise: 'Braise', eau: 'Eau', sable: 'Sable', neige: 'Neige', tenebres: 'Ténèbres' };
  if (elements[group]) return elements[group];
  const tribus = { samourai: 'Samouraï', viking: 'Viking' };
  return tribus[group] ?? String(group ?? '').charAt(0).toUpperCase() + String(group ?? '').slice(1);
}

/** Un type tribal se lit dans les sous-types imprimés après le tiret de la
 *  ligne de type — jamais dans le nom de la carte ni dans sa couleur. */
export function cardHasPrintedType(cardOrId, type) {
  const card = typeof cardOrId === 'string' ? cardById(cardOrId) : cardOrId;
  if (!card || !type) return false;
  const normaliser = (texte) => String(texte).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const sousTypes = (card.typeLine ?? '').split('—').slice(1).join(' ').split(/[\s·]+/);
  return sousTypes.some((sousType) => normaliser(sousType) === normaliser(type));
}

/** Une résonance tribale suit le TYPE imprimé, jamais le nom ni la couleur. */
export function cardReceivesResonance(cardOrId, group) {
  const card = typeof cardOrId === 'string' ? cardById(cardOrId) : cardOrId;
  if (!card || ['terrain', 'magie', 'site'].includes(card.kind)) return false;
  if (RPG_ELEMENTS.includes(group)) return cardColors(card).includes(group);
  return cardHasPrintedType(card, group);
}

/** Pips colorés exigés. Les cartes mono gardent leur règle historique. */
export function cardColorCost(cardOrId) {
  const card = typeof cardOrId === 'string' ? cardById(cardOrId) : cardOrId;
  if (card?.kind === 'magie' || card?.kind === 'arme') return {};
  if (card?.colorCost && typeof card.colorCost === 'object') {
    return Object.fromEntries(Object.entries(card.colorCost)
      .filter(([color, amount]) => RPG_CARD_COLORS.has(color) && Number.isInteger(amount) && amount > 0));
  }
  return Number(card?.cost) > 0 && RPG_CARD_COLORS.has(card?.element)
    ? { [card.element]: 1 }
    : {};
}

/**
 * Les couleurs que la carte **demande à payer** — ses pips, à défaut son
 * identité — dans l'ordre canonique du cadre (braise, eau, sable, neige).
 * Le disque de coût et la pastille de couleur d'une carte en main s'y
 * accrochent : la couleur qu'on lit sur la carte est celle de son coût, dans
 * le même sens que les bandes de son cadre.
 */
export function cardCostColors(cardOrId) {
  const card = typeof cardOrId === 'string' ? cardById(cardOrId) : cardOrId;
  const exigences = Object.keys(cardColorCost(card));
  const couleurs = exigences.length ? exigences : cardColors(card);
  return couleurs.slice().sort(
    (a, b) => CARD_FRAME_COLOR_ORDER.indexOf(a) - CARD_FRAME_COLOR_ORDER.indexOf(b),
  );
}

/** Couleurs que peut produire un terrain lorsqu’il est engagé. */
export function terrainManaColors(cardOrId) {
  const card = typeof cardOrId === 'string' ? cardById(cardOrId) : cardOrId;
  if (card?.kind !== 'terrain') return [];
  const configured = Array.isArray(card.manaColors) && card.manaColors.length
    ? card.manaColors
    : card?.element === 'hybride' ? cardColors(card) : [card?.element];
  return [...new Set(configured.filter((color) => RPG_CARD_COLORS.has(color)))];
}

/** Ligne de type imprimée sur la face de chaque carte du duel. */
export function cardTypeLine(card) {
  if (!card) return 'Carte inconnue';
  if (card.typeLine) return card.typeLine;
  if (card.kind === 'hero') return 'Créature légendaire — Héros';
  if (card.kind === 'creature') return 'Créature — Habitants de Bab El';
  if (card.kind === 'terrain') return `Terrain — ${card.name}`;
  if (card.kind === 'magie') return card.instant ? 'Magie Rapide' : 'Sorcellerie';
  if (carteEstArme(card)) return 'Arme';
  return 'Carte';
}

/**
 * Chaque nouvelle carte du duel doit avoir son image full art locale, sans
 * cadre ni texte (voir RPG-CARD-ART.md). `art` ne sert qu’aux exceptions
 * explicitement mappées ; sinon l’identifiant de carte est le nom du fichier.
 */
export function cardArtId(cardOrId) {
  const card = typeof cardOrId === 'string' ? cardById(cardOrId) : cardOrId;
  return card?.art ?? card?.id ?? cardOrId;
}

/** Le sable à payer pour poser une carte. */
export function cardCost(card) {
  return card?.cost == null ? null : Number(card.cost) || 0;
}

/**
 * Draft : trois cartes hors collection, biaisées vers les éléments de
 * l'équipe, dont on en choisira une. Même graine, même offre.
 */
export function rpgDraftOffer(rng, collection = []) {
  const pool = RPG_CREATURE_CARDS.filter((card) => !collection.includes(card.id));
  const offer = [];
  while (offer.length < 3 && pool.length) {
    const index = Math.floor(rng() * pool.length);
    offer.push(pool.splice(index, 1)[0].id);
  }
  return offer;
}

/** Les listes construites du catalogue commun. Le composeur et les anciennes
 * recettes restent disponibles pour les decks maison et les archives de
 * campagne ; elles ne déterminent plus les huit préconstruits joués. */
export const CATALOGUE_DU_COMPOSEUR = {
  cartes: RPG_DUEL_CARDS.filter(carteJouableSansTerrain),
  couleursDe: cardColors,
  limiteDe: cardCopyLimit,
};

/** Archives de règles conservées pour les duels de test et les scripts historiques.
 * Les vrais préconstruits (catalogue, essais, campagne) utilisent RPG_DECKS_THEMATIQUES. */
/** Veilleurs du Désert — Butin et équipements, avec la Takouba de Tin Hinan comme seule mythique. */
export const RPG_DECK_JOUEUR_BASE = composerDeck(RPG_RECETTES_DECKS['veilleurs-du-desert'], CATALOGUE_DU_COMPOSEUR);

/** Cour des Djinns — cendres, Harakiri et retour différé d'Anqa. */
export const RPG_DECK_SORCIER_BASE = composerDeck(RPG_RECETTES_DECKS['cour-des-djinns'], CATALOGUE_DU_COMPOSEUR);

/** Sentiers de cendre — Pétra, mana bicolore et frappe rapide de Fériel. */
export const RPG_DECK_HYBRIDE_BASE = composerDeck(RPG_RECETTES_DECKS['sentiers-de-cendre'], CATALOGUE_DU_COMPOSEUR);

/** Marée des abysses — contresorts, rebonds et Léviathan comme unique mythique. */
export const RPG_DECK_MAREE_BASE = composerDeck(RPG_RECETTES_DECKS['maree-des-abysses'], CATALOGUE_DU_COMPOSEUR);

/** Serment des Neuf Hivers — Furie, gel et les figures mythiques du Nord. */
export const RPG_DECK_NEIGE_BASE = composerDeck(RPG_RECETTES_DECKS['serment-des-neuf-hivers'], CATALOGUE_DU_COMPOSEUR);

/** Serment du Soleil rouge — Harakiri, Résonance samouraï et le Daimyō. */
export const RPG_DECK_SOLEIL_ROUGE_BASE = composerDeck(RPG_RECETTES_DECKS['serment-du-soleil-rouge'], CATALOGUE_DU_COMPOSEUR);

/** La Balance des Heures — Prix, Tribut et morts qui déclenchent, avec La Dévoreuse comme seule mythique. */
export const RPG_DECK_TENEBRES_BASE = composerDeck(RPG_RECETTES_DECKS['balance-des-heures'], CATALOGUE_DU_COMPOSEUR);

/** Les Lettres de Marque — Abordage, Cale et Cargaison, avec La Barbe-Rousse comme seule mythique. */
export const RPG_DECK_LETTRES_DE_MARQUE_BASE = composerDeck(RPG_RECETTES_DECKS['lettres-de-marque'], CATALOGUE_DU_COMPOSEUR);

/** Les anciens IDs restent les clés de sauvegarde des duels, tutoriels et
 * campagnes. Chaque boîtier d'IA joue désormais exactement l'un des huit
 * paquets thématiques bicolores, sans jamais remplacer un deck maison. */
const ARCHETYPES_HISTORIQUES = [
  { id: 'veilleurs-du-desert', role: 'joueur', terrain: 'desert', theme: 'sable' },
  { id: 'cour-des-djinns', role: 'adversaire', terrain: 'montagne', theme: 'sahir' },
  { id: 'sentiers-de-cendre', role: 'joueur', terrain: 'petra', theme: 'vampires' },
  { id: 'maree-des-abysses', role: 'joueur', terrain: 'mer', theme: 'sources' },
  { id: 'serment-des-neuf-hivers', role: 'joueur', terrain: 'glacier', theme: 'vikings' },
  { id: 'serment-du-soleil-rouge', role: 'joueur', terrain: 'montagne-du-soleil-rouge', theme: 'lionne' },
  { id: 'balance-des-heures', role: 'joueur', terrain: null, theme: 'papyrus' },
  { id: 'lettres-de-marque', role: 'joueur', terrain: null, theme: 'corsaires' },
];
export const RPG_DECKS_ARCHETYPES = ARCHETYPES_HISTORIQUES.map((ancien) => {
  const theme = RPG_DECKS_THEMATIQUES.find((deck) => deck.id === ancien.theme);
  const art = theme.cardIds.find((id) => cardById(id)?.rarity === 'mythique') ?? theme.cardIds[0];
  return { id: ancien.id, name: theme.name, role: ancien.role,
    element: 'hybride', elements: theme.elements, terrain: ancien.terrain,
    boxArt: art, archetype: theme.elements.join(' + '),
    affrontement: `Affrontez ${theme.name}.`,
    description: theme.description, cardIds: theme.cardIds };
});

/** Cinq préconstruits gratuits. Les anciennes listes restent exclusivement
 * disponibles pour les scénarios et les duels historiques. */
export const RPG_DECKS_PRECONSTRUITS = RPG_DECKS_DEBUTANTS;
export const RPG_DECKS = [];
