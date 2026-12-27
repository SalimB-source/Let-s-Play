/**
 * Le premier duel d'un nouveau joueur — src/games/rpgPremierDuel.js
 *
 * C'est le vrai premier étage de la Conquête, allégé : le gardien a moins de
 * vie et le joueur commence avec quelques pièces. La victoire compte donc comme
 * toute autre, et la suite de la tour s'enchaîne.
 *
 * Un entraîneur suit la table tant que ce duel dure. À chaque instant il propose
 * une seule action, dit ce qu'elle rapporte et désigne l'élément à toucher. Il
 * enseigne ainsi, dans l'ordre où elles deviennent utiles : la Structure, l'achat,
 * l'attaque, l'étal amélioré, le renouvellement, puis l'épargne.
 *
 * Réglage mesuré sur 400 duels, 80 par deck de départ : un joueur qui suit
 * l'entraîneur, achète au hasard et vise le gardien en gagne 98 sur 100, le plus
 * souvent en 5 à 7 de ses tours.
 */
import { cardById, carteEstArme } from './rpgCards.js';
import { rpgRefusAmeliorerEtal, rpgRefusAmeliorerStructure, rpgRefusRenouvelerEtal } from './rpgDuel.js';
import { RPG_ETAL_NIVEAUX, RPG_ETAL_PRIX_AMELIORATION, RPG_ETAL_PRIX_RENOUVELLEMENT, RPG_ETAL_TAILLE, rpgEtalSuivantUtile, rpgNiveauEtal, rpgPlacesLibresEtal } from './rpgEtal.js';
import { rpgProchainRevenuOr } from './rpgRevenuOr.js';
import { rpgNiveauStructure, rpgOrDuNiveau, rpgPrixAmelioration } from './rpgStructuresNiveaux.js';

export const PREMIER_DUEL = Object.freeze({ etageId: 'listes-1', pvGardien: 12, orBonus: 3 });

/** L'étage se joue allégé tant que le joueur n'a encore vaincu personne. */
export function estPremierDuel(etageId, progression) {
  return etageId === PREMIER_DUEL.etageId && !(progression?.etagesVaincus?.length > 0);
}

/** Allège un duel neuf. La marque voyage avec l'état, donc avec sa sauvegarde. */
export function preparerPremierDuel(duel) {
  duel.premierDuel = true;
  duel.sorcier.pv = PREMIER_DUEL.pvGardien;
  duel.sorcier.pvMax = PREMIER_DUEL.pvGardien;
  duel.joueur.or = (duel.joueur.or ?? 0) + PREMIER_DUEL.orBonus;
  return duel;
}

const estCreature = (id) => ['creature', 'hero'].includes(cardById(id)?.kind);
const estArme = (id) => carteEstArme(cardById(id));
const pieces = (n) => `${n} pièce${n > 1 ? 's' : ''} d’or`;

/** Ce que l'entraîneur lit de la table. `jouable(id)` dit si une carte de l'étal
 * peut être achetée maintenant : l'écran et une simulation ont chacun leur réponse. */
export function situationPremierDuel(duel, jouable, cote = 'joueur') {
  const camp = duel[cote];
  const adverse = duel[cote === 'joueur' ? 'sorcier' : 'joueur'];
  const vivantes = (c) => c.creatures.filter((e) => estCreature(e.carteId)).length;
  const niveauEtal = rpgNiveauEtal(camp);
  const ancienCout = RPG_ETAL_NIVEAUX[niveauEtal - 2]?.coutMax ?? Infinity;
  const niveauStructure = rpgNiveauStructure(camp.structure);
  return {
    or: camp.or ?? 0,
    prochainOr: rpgProchainRevenuOr(duel, cote),
    creatures: vivantes(camp),
    creaturesAdverses: vivantes(adverse),
    peutAcheter: camp.main.some((id) => estCreature(id) && jouable(id)),
    peutEquiper: camp.main.some((id) => estArme(id) && jouable(id)),
    placesLibres: rpgPlacesLibresEtal(duel, cote),
    creatureEnVente: camp.main.some(estCreature),
    niveauStructure,
    prixStructure: rpgPrixAmelioration(camp.structure),
    gainStructure: rpgOrDuNiveau(niveauStructure + 1) - rpgOrDuNiveau(niveauStructure),
    peutStructure: !rpgRefusAmeliorerStructure(duel, cote),
    coutMaxSuivant: RPG_ETAL_NIVEAUX[niveauEtal]?.coutMax ?? null,
    coutMax: RPG_ETAL_NIVEAUX[niveauEtal - 1].coutMax,
    peutEtal: niveauEtal === 1 && !rpgRefusAmeliorerEtal(duel, cote) && rpgEtalSuivantUtile(camp),
    peutRenouveler: !rpgRefusRenouvelerEtal(duel, cote),
    // L'étal vient d'être amélioré, mais ses cartes sont encore les anciennes.
    etalAVoir: niveauEtal > 1 && !camp.main.some((id) => (cardById(id)?.cost ?? 0) > ancienCout),
    pvGardien: adverse.pv,
    gardienIntact: adverse.pv >= (adverse.pvMax ?? adverse.pv),
  };
}

/** La prochaine chose utile : { id, titre, texte, cible }. `cible` nomme l'élément
 * que la feuille de style met en lumière. `null` : rien à conseiller. */
export function conseilPremierDuel(s) {
  // Deux lignes au plus sur un téléphone : au-delà, l'aide cache les PV du gardien.
  const dire = (id, titre, texte, cible = null) => ({ id, titre, texte, cible });
  if (s.reponse) return dire('reponse', 'Le gardien agit', 'Il joue une carte ou un effet. Touchez « Laisser passer » pour continuer.', 'passer');
  if (!s.monTour) return null;

  // Une attaque commencée se termine avant tout le reste.
  if (s.cibles) return s.cibles.directe
    ? dire('cible', 'Choisissez votre cible', s.cibles.cibles.length
      ? 'Touchez le gardien : à 0 PV, vous gagnez. Vous pouvez aussi combattre une de ses créatures.'
      : 'Touchez le gardien : à 0 PV, vous gagnez.', 'gardien')
    : dire('cible', 'Choisissez votre cible', 'Une créature protège le gardien. Touchez celle marquée « Prioritaire » pour la combattre.', 'adverses');
  if (s.peutAttaquer && s.menuOuvert) return dire('epees', 'À l’attaque', 'Touchez les épées ⚔ pour attaquer.', 'epees');
  if (s.peutAttaquer) return dire('attaquer', s.gardienIntact ? 'Première attaque' : 'À l’attaque', s.voieLibre
    ? `La voie est libre. Touchez votre créature : elle frappera le gardien, qui a ${s.pvGardien} PV.`
    : 'Touchez une créature prête, puis choisissez sa cible.');

  // Le lvl 2 ne coûte qu'une pièce et se rembourse au tour suivant.
  if (s.peutStructure && s.niveauStructure === 1) return dire('structure', 'Gagnez plus d’or',
    `Touchez votre Structure « lvl 1 », puis « lvl 2 » (${s.prixStructure} or) : elle rapporte ${s.gainStructure} or de plus par tour.`, 'structure');
  if (s.peutAcheter && !s.creatures) return dire('acheter', 'Achetez une créature',
    'Touchez une créature de l’étal : elle arrive aussitôt et attaquera à votre prochain tour.', 'creatures');
  if (s.peutAcheter && s.creaturesAdverses > s.creatures) return dire('acheter', 'Tenez la table',
    'Le gardien a plus de créatures que vous. Achetez-en une pour vous défendre.', 'creatures');

  // Deux créatures suffisent pour tenir : l'or peut préparer la suite.
  if (s.peutEtal && s.creatures >= 2) return dire('etal', 'Des créatures plus fortes',
    `Touchez « Améliorer » (${RPG_ETAL_PRIX_AMELIORATION} or). Votre étal proposera des cartes jusqu’au coût ${s.coutMaxSuivant}, au lieu de ${s.coutMax}.`, 'etal');
  if (s.etalAVoir && s.peutRenouveler) return dire('renouveler', 'Découvrez vos nouvelles cartes',
    `Touchez « Renouveler » (${RPG_ETAL_PRIX_RENOUVELLEMENT} or) : ${RPG_ETAL_TAILLE} autres cartes arrivent, jusqu’au coût ${s.coutMax}.`, 'renouveler');
  const investir = () => dire('structure', 'Investissez',
    `Touchez votre Structure, puis « lvl ${s.niveauStructure + 1} » : ${pieces(s.gainStructure)} de plus à chaque tour.`, 'structure');
  // Sans ce lvl 3, un duel qui dure tourne à l'avantage du gardien, qui investit.
  if (s.peutStructure && s.creatures && s.niveauStructure === 2) return investir();
  if (s.peutAcheter) return dire('acheter', 'Renforcez votre camp',
    'Achetez une autre créature : chacune peut attaquer à chaque tour.', 'creatures');
  if (s.peutEquiper) return dire('arme', 'Armez une créature',
    'Touchez une arme de l’étal, puis une créature entourée de pointillés pour la porter.', 'armes');
  if (s.peutRenouveler && (s.placesLibres >= 2 || !s.creatureEnVente)) return dire('renouveler', 'Remplissez votre étal',
    `Il ne se remplit pas tout seul. Touchez « Renouveler » (${RPG_ETAL_PRIX_RENOUVELLEMENT} or) pour voir ${RPG_ETAL_TAILLE} autres cartes.`, 'renouveler');
  if (s.peutStructure) return investir();
  return dire('fin', s.or ? 'Gardez votre or' : 'Passez la main', s.or
    ? `Touchez « Fin du tour ». Vous gardez ${pieces(s.or)} et en recevrez ${s.prochainOr} de plus.`
    : `Touchez « Fin du tour ». Vous recevrez ${pieces(s.prochainOr)} au prochain.`, 'fin');
}
