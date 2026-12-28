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
 * l'attaque, les pouvoirs ⚡ (`rpgConseilPouvoirs.js`), l'étal amélioré, le renouvellement, puis l'épargne. La créature à
 * acheter ou à faire attaquer vient de `rpgConseilCreatures.js`, qui l'explique.
 *
 * Réglage mesuré sur 400 duels, 80 par deck de départ : un joueur qui suit
 * l'entraîneur les gagne tous, le plus souvent en 4 à 8 de ses tours.
 */
import { cardById } from './rpgCards.js';
import { conseilAchat, conseilArme, pouvoirPratique } from './rpgConseilCreatures.js';
import { rpgRefusAmeliorerEtal, rpgRefusAmeliorerStructure, rpgRefusRenouvelerEtal } from './rpgDuel.js';
import { RPG_ETAL_NIVEAUX, RPG_ETAL_PRIX_AMELIORATION, RPG_ETAL_PRIX_RENOUVELLEMENT, RPG_ETAL_TAILLE, rpgEtalEpuise, rpgEtalSuivantUtile, rpgNiveauEtal, rpgPlacesLibresEtal } from './rpgEtal.js';
import { rpgProchainRevenuOr } from './rpgRevenuOr.js';
import { rpgNiveauStructure, rpgOrDuNiveau, rpgPrixAmelioration } from './rpgStructuresNiveaux.js';

export const PREMIER_DUEL = Object.freeze({ etageId: 'listes-1', pvGardien: 12, orBonus: 3, coutPouvoir: 3 });

/** L'étage se joue allégé tant que le joueur n'a encore vaincu personne. */
export function estPremierDuel(etageId, progression) {
  return etageId === PREMIER_DUEL.etageId && !(progression?.etagesVaincus?.length > 0);
}

/** Le premier étal propose toujours une créature abordable dont le pouvoir ⚡ se
 * pratique. S'il en manque une, elle échange sa place dans le paquet avec la carte
 * la plus chère : le joueur garde exactement les mêmes cartes. */
function garantirPouvoir({ main, deck }) {
  const convient = (id) => {
    const carte = cardById(id);
    return ['creature', 'hero'].includes(carte?.kind) && (carte.cost ?? 0) <= PREMIER_DUEL.coutPouvoir && pouvoirPratique(carte);
  };
  const place = deck.findIndex(convient);
  if (!main.length || place < 0 || main.some(convient)) return;
  const cout = (id) => cardById(id)?.cost ?? 0;
  const chere = main.reduce((a, id, i) => (cout(id) > cout(main[a]) ? i : a), 0);
  [main[chere], deck[place]] = [deck[place], main[chere]];
}

/** Allège un duel neuf. La marque voyage avec l'état, donc avec sa sauvegarde. */
export function preparerPremierDuel(duel) {
  duel.premierDuel = true;
  duel.sorcier.pv = PREMIER_DUEL.pvGardien;
  duel.sorcier.pvMax = PREMIER_DUEL.pvGardien;
  duel.joueur.or = (duel.joueur.or ?? 0) + PREMIER_DUEL.orBonus;
  garantirPouvoir(duel.joueur);
  return duel;
}

const estCreature = (id) => ['creature', 'hero'].includes(cardById(id)?.kind);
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
    achat: conseilAchat(duel, jouable, cote),
    arme: conseilArme(duel, jouable, cote),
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
    etalEpuise: !camp.main.length && rpgEtalEpuise(camp),
    pvGardien: adverse.pv,
    gardienIntact: adverse.pv >= (adverse.pvMax ?? adverse.pv),
  };
}

/** La prochaine chose utile : { id, titre, texte, cible }. `cible` nomme l'élément
 * à éclairer (`rpgEntraineur.js`), `carte` ou `entite` précise laquelle, `traits`
 * explique ses capacités. `null` : rien à conseiller. */
export function conseilPremierDuel(s) {
  // Des textes courts : le panneau se tient au milieu de la table.
  const dire = (id, titre, texte, cible, plus) => ({ id, titre, texte, cible, ...plus });
  if (s.reponse) return dire('reponse', 'Le gardien agit', 'Il joue une carte ou un effet. Touchez « Laisser passer » pour continuer.', 'passer');
  if (s.finAdverse) return dire('reponse', 'À vous de jouer', 'Le gardien a fini son tour. Touchez « Passer » pour commencer le vôtre.', 'passer');
  if (!s.monTour) return null;
  if (s.armeChoisie) return dire('porter', 'Choisissez le porteur',
    'Touchez la créature qui portera cette arme, ou le vide pour annuler.', 'porteurs');

  // Un pouvoir ou une attaque commencés se terminent avant tout le reste.
  const p = s.pouvoir; const a = s.attaque;
  if (s.visee === 'rangee') return dire('pouvoir-rangee', 'Choisissez une rangée',
    `Touchez la rangée éclairée.${p ? ` ${p.raison}` : ''}`, 'rangee', { zone: p?.zone ?? { camp: 'sorcier', ligne: 'front' } });
  if (s.visee === 'activer') return dire('pouvoir-activer', 'Lancez le pouvoir', 'Touchez « Activer », ou une autre rangée pour changer.', 'activer');
  if (s.visee === 'seconde') return p?.secondeId && s.premiereCible === p.cibleId
    ? dire('pouvoir-cible', `Puis ${p.secondeNom}`, 'Touchez cette seconde créature : les dégâts se partagent.', 'visees', { entite: p.secondeId })
    : dire('pouvoir-cible', 'Confirmez la cible', 'Retouchez la même créature pour qu’elle prenne tous les dégâts.', 'visees', { entite: s.premiereCible });
  if (s.visee === 'cible') return p?.cibleId
    ? dire('pouvoir-cible', `Visez ${p.cibleNom}`, `Touchez cette créature. ${p.raison}`, 'visees', { entite: p.cibleId })
    : dire('pouvoir-cible', 'Choisissez une cible', 'Touchez une des créatures éclairées.', 'visees');
  if (s.cibles) {
    if (a) return a.cibleId
      ? dire('cible', `Attaquez ${a.cibleNom}`, `Touchez cette créature. ${a.raison}`, 'adverses', { entite: a.cibleId })
      : dire('cible', 'Frappez le gardien', `Touchez le gardien. ${a.raison}${a.victoire ? '' : ' À 0 PV, vous gagnez.'}`, 'gardien');
    return s.cibles.directe
      ? dire('cible', 'Choisissez votre cible', 'Touchez le gardien : à 0 PV, vous gagnez.', 'gardien')
      : dire('cible', 'Choisissez votre cible', 'Une créature protège le gardien. Touchez celle marquée « Prioritaire » pour la combattre.', 'adverses');
  }
  if (p?.conseillee && s.menuPouvoir === p.entiteId) return dire('eclair', 'Lancez son pouvoir', `Touchez l’éclair ⚡ sur sa carte. ${p.raison}`, 'eclair');
  if (a && s.menuOuvert) return dire('epees', 'À l’attaque', `Touchez les épées ⚔ pour attaquer.${a.pouvoir
    ? ` Quand l’éclair ⚡ est là, il lance son pouvoir « ${a.pouvoir} ».` : ''}`, 'epees');
  if (p?.conseillee && !a?.victoire) return dire('pouvoir', `Le pouvoir ${/^[aeiouyàâéèêëîïôûü]/i.test(p.nom) ? 'd’' : 'de '}${p.nom}`,
    `Touchez cette créature, puis son éclair ⚡ pour agir. ${p.raison}`, 'pretes', { entite: p.entiteId, traits: p.traits });
  if (a?.conseillee) return dire('attaquer', s.gardienIntact ? 'Première attaque' : `Attaquez avec ${a.nom}`,
    `Touchez ${a.nom}. ${a.raison}`, 'pretes', { entite: a.attaquantId });

  // Le NIV.2 ne coûte qu'une pièce et se rembourse au tour suivant.
  if (s.peutStructure && s.niveauStructure === 1) return dire('structure', 'Gagnez plus d’or',
    `Touchez votre Structure « NIV.1 », puis « NIV.2 » (${s.prixStructure} or) : elle rapporte ${s.gainStructure} or de plus par tour.`, 'structure');
  const acheter = () => dire('acheter', `Achetez ${s.achat.nom}`,
    `Touchez la carte éclairée (${s.achat.cout} or). ${s.achat.pourquoi}`, 'creature', { carte: s.achat.id, traits: s.achat.traits });
  if (s.achat && (!s.creatures || s.creaturesAdverses > s.creatures)) return acheter();

  // Deux créatures suffisent pour tenir : l'or peut préparer la suite.
  if (s.peutEtal && (s.creatures >= 2 || s.etalEpuise)) return dire('etal', 'Des créatures plus fortes',
    `Touchez « Améliorer » (${RPG_ETAL_PRIX_AMELIORATION} or). De nouvelles cartes arrivent, jusqu’au coût ${s.coutMaxSuivant}, au lieu de ${s.coutMax}.`, 'etal');
  if (s.etalAVoir && s.peutRenouveler) return dire('renouveler', 'Découvrez vos nouvelles cartes',
    `Touchez « Renouveler » (${RPG_ETAL_PRIX_RENOUVELLEMENT} or) : ${RPG_ETAL_TAILLE} autres cartes arrivent, jusqu’au coût ${s.coutMax}.`, 'renouveler');
  const investir = () => dire('structure', 'Investissez',
    `Touchez votre Structure, puis « NIV.${s.niveauStructure + 1} » : ${pieces(s.gainStructure)} de plus à chaque tour.`, 'structure');
  // Sans ce NIV.3, un duel qui dure tourne à l'avantage du gardien, qui investit.
  if (s.peutStructure && s.creatures && s.niveauStructure === 2) return investir();
  if (s.achat) return acheter();
  if (s.arme) return dire('arme', `Équipez ${s.arme.nom}`,
    `Touchez cette arme (${s.arme.cout} or), puis la créature qui la portera.${s.arme.gains ? ` Elle lui donne ${s.arme.gains}.` : ''}`,
    'arme', { carte: s.arme.id, traits: s.arme.traits });
  if (s.peutRenouveler && (s.placesLibres >= 2 || !s.creatureEnVente)) return dire('renouveler', 'Remplissez votre étal',
    `Il ne se remplit pas tout seul. Touchez « Renouveler » (${RPG_ETAL_PRIX_RENOUVELLEMENT} or) pour voir ${RPG_ETAL_TAILLE} autres cartes.`, 'renouveler');
  if (s.peutStructure) return investir();
  // Une créature prête mais mal placée reste au camp : le dire évite un sacrifice.
  const reserve = a ? ` ${a.nom} reste en réserve : attaquer maintenant lui coûterait trop.` : '';
  return dire('fin', s.or ? 'Gardez votre or' : 'Passez la main', s.or
    ? `Touchez « Fin du tour ». Vous gardez ${pieces(s.or)} et en recevrez ${s.prochainOr} de plus.${reserve}`
    : `Touchez « Fin du tour ». Vous recevrez ${pieces(s.prochainOr)} au prochain.${reserve}`, 'fin');
}
